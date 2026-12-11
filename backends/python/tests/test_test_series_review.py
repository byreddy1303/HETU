"""Triage and topic confirmation for imported tests. Synthetic fixtures only."""

import json

import pytest
from fastapi import FastAPI
from httpx import ASGITransport, AsyncClient

from app.api.deps import get_current_user
from app.api.routes import test_series as routes
from app.core.config import Settings, get_settings
from app.core.security import Identity
from app.db.session import get_db
from app.services import pyq_catalog
from app.services.records import upsert_records
from app.services.recovery import confirmed_test_topic
from tests.test_local_test_bank import local_question
from tests.test_pyq_catalog import sample_question

OWNER = "local_user"
UID = "local-test-series-demo:t1:q001"
OFFICIAL = "gate:demo:9"
MANIFEST = {
    "bankVersion": "v1",
    "subjects": [
        {
            "slug": "algorithms",
            "label": "Algorithms",
            "topics": [
                {"slug": "sorting", "label": "Sorting"},
                {"slug": "graph-algorithms", "label": "Graph Algorithms"},
            ],
        },
        {
            "slug": "databases",
            "label": "Databases",
            "topics": [{"slug": "sql", "label": "SQL"}],
        },
    ],
}


def build_app(monkeypatch, tmp_path, db):
    monkeypatch.setenv("ENVIRONMENT", "local")
    monkeypatch.setenv("REBUILD_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(routes, "_INDEX_CACHE", None)
    imported = local_question(
        id=UID,
        topicInference={"basis": "nearest-official", "confidence": 0.42, "neighbours": [OFFICIAL]},
    )
    official = sample_question(id=OFFICIAL, topic="Graph Algorithms", topicSlug="graph-algorithms")
    bank = pyq_catalog.build_catalog(
        manifest=MANIFEST, questions=[official, imported], conflicting_ids=set()
    )
    monkeypatch.setattr(pyq_catalog, "load_catalog", lambda: bank)
    root = tmp_path / "test-series"
    root.mkdir()
    index = {
        "version": 1,
        "tests": [{"key": "demo/t1", "series": "demo", "testId": "t1", "questionUids": [UID]}],
    }
    (root / "tests.json").write_text(json.dumps(index))
    app = FastAPI()
    app.include_router(routes.router, prefix="/test-series")

    async def identity():
        return Identity(user_id=OWNER)

    async def database():
        yield db

    settings = Settings(environment="local", database_url="sqlite+aiosqlite://")
    app.dependency_overrides[get_current_user] = identity
    app.dependency_overrides[get_settings] = lambda: settings
    app.dependency_overrides[get_db] = database
    return app


def client(app):
    return AsyncClient(transport=ASGITransport(app=app), base_url="http://127.0.0.1")


async def seed(db, *, attempt_id="attempt-1", correct=False, decision="MARK", book=None, item=None):
    await upsert_records(
        db,
        collection="pyq_attempts",
        owner_id=OWNER,
        items=[
            {
                "id": attempt_id,
                "user_id": OWNER,
                "pyq_session_id": "session-1",
                "question_uid": UID,
                "subject": "Algorithms",
                "mark_decision": decision,
                "mark_correct": correct,
                "question_snapshot": {
                    "book_slug": book or "local-test-series-demo",
                    "topic": "Sorting",
                },
            }
        ],
    )
    if item is not None:
        await upsert_records(
            db,
            collection="learning_items",
            owner_id=OWNER,
            items=[
                {
                    "id": "item-1",
                    "user_id": OWNER,
                    "source_kind": "pyq",
                    "question_uid": UID,
                    "subject": "Algorithms",
                    "topic": "Sorting",
                    "recovery_state": "active",
                    "scheduled_date": "2026-12-04",
                    "reason_flags": ["wrong"],
                    "lapse_count": 0,
                    "successful_retrieval_count": 0,
                    **item,
                }
            ],
        )
    await db.commit()


async def triage(http, decision, attempt_id="attempt-1"):
    return await http.post(
        f"/test-series/attempts/{attempt_id}/triage",
        json={"test_key": "demo/t1", "decision": decision},
    )


@pytest.mark.asyncio
async def test_silly_and_disputed_answers_leave_reattempts_until_retriaged(
    monkeypatch, tmp_path, db
):
    await seed(db, item={})
    async with client(build_app(monkeypatch, tmp_path, db)) as http:
        held = await triage(http, "silly")
        assert held.status_code == 200, held.text
        body = held.json()
        assert body["triage"]["queue"] == "held" and body["triage"]["decision"] == "silly"
        assert body["item"]["recovery_state"] == "paused"
        assert body["item"]["reason_flags"] == ["wrong", "test-triage-silly"]

        disputed = (await triage(http, "key-disputed")).json()
        assert disputed["triage"]["queue"] == "held"
        assert disputed["item"]["reason_flags"] == ["wrong", "test-triage-key-disputed"]

        restored = (await triage(http, "concept")).json()
        assert restored["triage"]["queue"] == "queued"
        assert restored["item"]["recovery_state"] == "active"
        assert "test_triage_resume_state" not in restored["item"]
        assert restored["triage"]["version"] == 3

        review = (await http.get("/test-series/tests/demo/t1/review")).json()
        assert [row["decision"] for row in review["triage"]] == ["concept"]


@pytest.mark.asyncio
async def test_practised_questions_are_never_hidden(monkeypatch, tmp_path, db):
    await seed(db, item={"lapse_count": 1})
    async with client(build_app(monkeypatch, tmp_path, db)) as http:
        body = (await triage(http, "silly")).json()
        assert body["triage"]["queue"] == "kept"
        assert body["item"]["recovery_state"] == "active"


@pytest.mark.asyncio
async def test_only_missed_imported_answers_take_triage(monkeypatch, tmp_path, db):
    await seed(db, attempt_id="right", correct=True)
    await seed(db, attempt_id="official", book="gate-cse")
    await seed(db, attempt_id="no-item")
    async with client(build_app(monkeypatch, tmp_path, db)) as http:
        assert (await triage(http, "concept", "right")).status_code == 422
        assert (await triage(http, "concept", "official")).status_code == 422
        assert (await triage(http, "concept", "missing")).status_code == 404
        bad = await http.post(
            "/test-series/attempts/no-item/triage",
            json={"test_key": "demo/t1", "decision": "lazy"},
        )
        assert bad.status_code == 422
        # Holding something that is not queued records the triage only.
        held = (await triage(http, "silly", "no-item")).json()
        assert held["triage"]["queue"] == "not-in-queue" and held["item"] is None


@pytest.mark.asyncio
async def test_topic_suggestions_confirmation_and_undo(monkeypatch, tmp_path, db):
    await seed(db, item={})
    async with client(build_app(monkeypatch, tmp_path, db)) as http:
        review = (await http.get("/test-series/tests/demo/t1/review")).json()
        info = review["topicSuggestions"][UID]
        assert info["confidence"] == 0.42 and info["basis"] == "nearest-official"
        assert [s["topicSlug"] for s in info["suggestions"]] == ["sorting", "graph-algorithms"]
        assert review["topics"] == []

        confirmed = await http.put(
            f"/test-series/topics/{UID}",
            json={"test_key": "demo/t1", "subject_slug": "databases", "topic_slug": "sql"},
        )
        assert confirmed.status_code == 200, confirmed.text
        body = confirmed.json()
        assert body["confirmation"]["topic"] == "SQL"
        assert body["confirmation"]["inferred_topic_slug"] == "sorting"
        assert body["item"]["subject"] == "Databases" and body["item"]["topic"] == "SQL"
        assert await confirmed_test_topic(db, OWNER, UID) == ("Databases", "SQL")

        listed = (await http.get("/test-series/tests/demo/t1/review")).json()["topics"]
        assert [row["topic_slug"] for row in listed] == ["sql"]

        invalid = await http.put(
            f"/test-series/topics/{UID}",
            json={"test_key": "demo/t1", "subject_slug": "databases", "topic_slug": "nope"},
        )
        assert invalid.status_code == 422

        undone = await http.delete(f"/test-series/topics/{UID}?test_key=demo/t1")
        assert undone.status_code == 200 and undone.json()["cleared"] is True
        assert undone.json()["item"]["topic"] == "Sorting"
        assert await confirmed_test_topic(db, OWNER, UID) is None
