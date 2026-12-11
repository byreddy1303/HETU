"""Run only against a disposable database with migrations already applied."""

import asyncio
import importlib.util
import os
from datetime import UTC, date, datetime, timedelta
from pathlib import Path
from urllib.parse import urlsplit
from uuid import uuid4

import pytest
from alembic.migration import MigrationContext
from alembic.operations import Operations
from fastapi import HTTPException
from sqlalchemy import MetaData, Table, select, text
from sqlalchemy.exc import DBAPIError
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.db.models import EntityRevision, Record, RecordRevision, User
from app.services import recovery
from app.services.learning_evidence import EvidenceLinkDraft, link_evidence
from app.services.learning_library import (
    CaptureRequest,
    ConceptLinkDraft,
    capture_learning,
    learning_detail,
    link_concepts,
)
from app.services.records import patch_record, upsert_records
from app.services.revision_pack import PackDraft, save_pack

URL = os.getenv("REBUILD_TEST_DATABASE_URL")
if URL:
    parsed = urlsplit(URL)
    if parsed.hostname not in {"127.0.0.1", "localhost"} or parsed.path != "/rebuild_test":
        raise pytest.UsageError("Safety integration tests require local disposable rebuild_test")
pytestmark = pytest.mark.skipif(not URL, reason="Requires disposable migrated PostgreSQL")


@pytest.mark.asyncio
async def test_drop_pyq_catalog_preserves_all_user_data_and_history():
    from app.services.pyq_catalog import prepare_catalog_rows
    from tests.test_pyq_catalog import sample_question

    def migration(filename):
        path = Path(__file__).resolve().parents[1] / "alembic" / "versions" / filename
        spec = importlib.util.spec_from_file_location(path.stem, path)
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module

    create_catalog = migration("202609280002_pyq_catalog.py")
    drop_catalog = migration("202609280004_drop_pyq_catalog.py")

    async def snapshot(connection):
        tables = await connection.scalars(
            text("SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename")
        )
        return {
            name: list(
                await connection.scalars(
                    text(
                        f'SELECT to_jsonb(t)::text FROM public."{name}" t '
                        'ORDER BY to_jsonb(t)::text COLLATE "C"'
                    )
                )
            )
            for name in tables
            if name not in {"pyq_banks", "pyq_catalog_questions"}
        }

    engine = create_async_engine(URL)
    try:
        async with engine.connect() as connection:
            # PostgreSQL rolls back the test's DDL and fixture writes together.
            transaction = await connection.begin()
            try:
                assert await connection.scalar(text("SELECT to_regclass('pyq_banks')")) is None
                owner = str(uuid4())
                await connection.execute(User.__table__.insert().values(id=owner))
                await connection.execute(
                    Record.__table__.insert().values(
                        owner_id=owner,
                        collection="pyq_attempts",
                        external_id="retained-attempt",
                        data={"question_uid": "gate:test:1", "bank_version": "v1"},
                    )
                )
                before = await snapshot(connection)

                def apply(sync_connection, module):
                    with Operations.context(MigrationContext.configure(sync_connection)):
                        module.upgrade()

                await connection.run_sync(apply, create_catalog)

                def seed(sync_connection):
                    metadata = MetaData()
                    banks = Table("pyq_banks", metadata, autoload_with=sync_connection)
                    questions = Table(
                        "pyq_catalog_questions", metadata, autoload_with=sync_connection
                    )
                    sync_connection.execute(
                        banks.insert().values(
                            version="v1",
                            manifest={},
                            question_count=1,
                            source_hash="test-source-hash",
                            active=True,
                        )
                    )
                    row = prepare_catalog_rows([sample_question()], set())[0][0]
                    sync_connection.execute(questions.insert().values(bank_version="v1", **row))

                await connection.run_sync(seed)
                assert await connection.scalar(text("SELECT count(*) FROM pyq_banks")) == 1
                assert (
                    await connection.scalar(text("SELECT count(*) FROM pyq_catalog_questions"))
                ) == 1
                await connection.run_sync(apply, drop_catalog)
                assert await connection.scalar(text("SELECT to_regclass('pyq_banks')")) is None
                assert (
                    await connection.scalar(text("SELECT to_regclass('pyq_catalog_questions')"))
                ) is None
                assert await snapshot(connection) == before
                # User-data rejection triggers must survive this catalog-only cleanup.
                triggers = set(
                    await connection.scalars(
                        text(
                            "SELECT tgname FROM pg_trigger "
                            "WHERE NOT tgisinternal AND tgrelid = 'records'::regclass"
                        )
                    )
                )
                assert {"reject_delete", "reject_truncate", "retain_record_revision"} <= triggers
            finally:
                await transaction.rollback()
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_recovery_concurrent_sessions_answers_and_stale_position(monkeypatch):
    engine = create_async_engine(URL)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    owner = str(uuid4())
    instant = datetime(2026, 10, 10, 10, tzinfo=UTC)
    monkeypatch.setattr(recovery, "now_utc", lambda: instant)
    try:
        async with factory() as db:
            db.add(User(id=owner, profile={"timezone": "Asia/Kolkata"}))
            await db.commit()
            await upsert_records(
                db,
                owner_id=owner,
                collection="questions",
                items=[
                    {
                        "id": "recovery-question",
                        "subject": "Algorithms",
                        "subtopic": "Sorting",
                        "source_ref": "Other · MCQ",
                        "question_text": "Select a sorting invariant.",
                        "answer_text": "B",
                        "target_time_sec": 90,
                    }
                ],
            )
            await db.commit()
            await recovery.schedule_question(db, owner_id=owner, question_id="recovery-question")
            await db.commit()
        monkeypatch.setattr(recovery, "now_utc", lambda: instant + timedelta(days=3))

        async def start():
            async with factory() as db:
                result = await recovery.start_session(
                    db,
                    owner_id=owner,
                    draft=recovery.SessionStart(idempotency_key="pg-recovery-start"),
                    app_url="https://rebuild.test",
                )
                await db.commit()
                return result

        first, second = await asyncio.gather(start(), start())
        assert first["session"]["id"] == second["session"]["id"]
        assert sorted([first["idempotent_replay"], second["idempotent_replay"]]) == [False, True]
        session = first["session"]
        draft = recovery.RecoveryAnswer(
            idempotency_key="pg-recovery-answer",
            expected_version=1,
            expected_index=0,
            item_id=session["item_ids"][0],
            answer="B",
            confidence="medium",
            duration_ms=80000,
            duration_source="reported",
        )

        async def answer():
            async with factory() as db:
                result = await recovery.record_answer(
                    db,
                    owner_id=owner,
                    session_id=session["id"],
                    draft=draft,
                    app_url="https://rebuild.test",
                )
                await db.commit()
                return result

        one, two = await asyncio.gather(answer(), answer())
        assert one["item"]["version"] == two["item"]["version"] == 2
        assert (
            one["item"]["successful_retrieval_count"]
            == two["item"]["successful_retrieval_count"]
            == 1
        )
        assert sorted([one["idempotent_replay"], two["idempotent_replay"]]) == [False, True]
        async with factory() as db:
            events = list(
                await db.scalars(
                    select(Record).where(
                        Record.owner_id == owner,
                        Record.collection == "learning_events",
                        Record.data["event_type"].as_string() == "retrieval_good",
                    )
                )
            )
            assert len(events) == 1
            with pytest.raises(HTTPException) as stale:
                await recovery.record_answer(
                    db,
                    owner_id=owner,
                    session_id=session["id"],
                    draft=draft.model_copy(update={"idempotency_key": "pg-other-key"}),
                    app_url="https://rebuild.test",
                )
            assert stale.value.status_code == 409
            await db.rollback()
            item = await recovery.owned(db, owner, "learning_items", session["item_ids"][0])
            revisions = list(
                await db.scalars(select(RecordRevision).where(RecordRevision.record_id == item.id))
            )
            assert [row.version for row in revisions] == [1, 2]
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_revision_pack_concurrent_snapshot_creation_and_replay():
    engine = create_async_engine(URL)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    owner = str(uuid4())
    try:
        async with factory() as db:
            db.add(User(id=owner))
            await db.commit()
            await upsert_records(
                db,
                owner_id=owner,
                collection="formulas",
                items=[
                    {
                        "id": "pg-pack-formula",
                        "name": "Original formula",
                        "next_review": "2026-10-09",
                    }
                ],
            )
            await db.commit()
        draft = PackDraft(idempotency_key=f"pg-pack-{owner}", as_of=date(2026, 10, 9))

        async def save():
            async with factory() as db:
                receipt = await save_pack(
                    db, owner_id=owner, draft=draft, app_url="https://rebuild.test"
                )
                await db.commit()
                return receipt

        first, second = await asyncio.gather(save(), save())
        assert first["id"] == second["id"]
        assert sorted([first["idempotent_replay"], second["idempotent_replay"]]) == [False, True]
        assert first["snapshot"] == second["snapshot"]
        async with factory() as db:
            record = await db.scalar(
                select(Record).where(
                    Record.owner_id == owner,
                    Record.collection == "revision_packs",
                    Record.external_id == first["id"],
                )
            )
            revisions = (
                await db.scalars(
                    select(RecordRevision).where(RecordRevision.record_id == record.id)
                )
            ).all()
            assert len(revisions) == 1 and revisions[0].version == 1
            await patch_record(
                db,
                owner_id=owner,
                collection="formulas",
                external_id="pg-pack-formula",
                expected_version=1,
                patch={"name": "Later formula"},
            )
            await db.commit()
        replay = await save()
        assert replay["snapshot"] == first["snapshot"]
        assert "Original formula" in replay["snapshot"]["text"]
        assert "Later formula" not in replay["snapshot"]["text"]
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_concurrent_writers_and_database_guards():
    engine = create_async_engine(URL)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    owner = str(uuid4())
    try:
        async with factory() as db:
            db.add(User(id=owner))
            await db.commit()
            user = await db.get(User, owner)
            user.profile = {"study_target": 120}
            await db.commit()
            history = list(
                await db.scalars(
                    select(EntityRevision)
                    .where(EntityRevision.entity == "users", EntityRevision.entity_id == owner)
                    .order_by(EntityRevision.id)
                )
            )
            assert len(history) == 2
            assert history[0].snapshot["profile"] == {}
            assert history[1].snapshot["profile"] == {"study_target": 120}

        async def create():
            async with factory() as db:
                rows = await upsert_records(
                    db,
                    collection="questions",
                    owner_id=owner,
                    items=[{"id": "q", "answer": "original"}],
                )
                await db.commit()
                return rows[0].id

        first, second = await asyncio.gather(create(), create())
        assert first == second

        async def update(value):
            async with factory() as db:
                try:
                    await patch_record(
                        db,
                        collection="questions",
                        owner_id=owner,
                        external_id="q",
                        patch={"answer": value},
                        expected_version=1,
                    )
                    await db.commit()
                    return 200
                except HTTPException as exc:
                    await db.rollback()
                    return exc.status_code

        assert sorted(await asyncio.gather(update("a"), update("b"))) == [200, 409]
        async with factory() as db:
            revisions = list(
                await db.scalars(
                    select(RecordRevision)
                    .where(RecordRevision.record_id == first)
                    .order_by(RecordRevision.version)
                )
            )
            assert len(revisions) == 2
            assert revisions[0].snapshot["answer"] == "original"
        for sql in (
            "DELETE FROM records WHERE owner_id = :owner",
            "DELETE FROM users WHERE id = :owner",
            "DELETE FROM record_revisions WHERE owner_id = :owner",
            "UPDATE record_revisions SET version=99 WHERE owner_id = :owner",
            "UPDATE records SET data='{}'::jsonb WHERE owner_id = :owner",
            "TRUNCATE records CASCADE",
            "TRUNCATE entity_revisions",
        ):
            async with factory() as db:
                with pytest.raises(DBAPIError):
                    await db.execute(text(sql), {"owner": owner})
                await db.rollback()
        async with factory() as db:
            assert await db.scalar(select(Record).where(Record.id == first)) is not None
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_concept_links_use_postgres_identity_locks_and_revision_history():
    engine = create_async_engine(URL)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    owner = str(uuid4())
    try:
        async with factory() as db:
            db.add(User(id=owner))
            await db.commit()
            saved = await capture_learning(
                db,
                owner_id=owner,
                request=CaptureRequest(
                    idempotency_key=f"postgres-capture-{owner}",
                    sources=[{"kind": "manual", "title": "Disposable relationship test"}],
                    insights=[
                        {
                            "subject": "Test subject",
                            "topic": "Prerequisites",
                            "concept": "Foundations",
                            "core_idea": "Foundation concept.",
                            "full_explanation": "Foundation explanation.",
                        },
                        {
                            "subject": "Test subject",
                            "topic": "Applications",
                            "concept": "Derived method",
                            "core_idea": "Derived concept.",
                            "full_explanation": "Derived explanation.",
                        },
                    ],
                ),
                app_url="https://rebuild.example.test",
            )
            foundation_id, derived_id = saved["concept_ids"]
            relationship = ConceptLinkDraft(
                idempotency_key=f"postgres-link-{owner}",
                source_concept_id=foundation_id,
                target_concept_id=derived_id,
                relation="prerequisite_for",
                rationale="The derived method depends on this foundation.",
            )
            created = await link_concepts(db, owner_id=owner, draft=relationship)
            await db.commit()
            revised = await link_concepts(
                db,
                owner_id=owner,
                draft=relationship.model_copy(
                    update={
                        "idempotency_key": f"postgres-link-revision-{owner}",
                        "expected_version": 1,
                        "rationale": "This prerequisite supports the derived method.",
                    }
                ),
            )
            await db.commit()
            assert revised["version"] == 2
            relation_record = await db.scalar(
                select(Record).where(
                    Record.collection == "concept_relations",
                    Record.owner_id == owner,
                    Record.external_id == created["id"],
                )
            )
            assert relation_record is not None
            history = list(
                await db.scalars(
                    select(RecordRevision)
                    .where(RecordRevision.record_id == relation_record.id)
                    .order_by(RecordRevision.version)
                )
            )
            assert [row.version for row in history] == [1, 2]
            assert (
                history[0].snapshot["rationale"] == "The derived method depends on this foundation."
            )
            detail = await learning_detail(db, owner_id=owner, concept_id=derived_id)
            assert detail["links"][0]["other_concept"]["id"] == foundation_id
            assert (
                detail["links"][0]["rationale"] == "This prerequisite supports the derived method."
            )
            await db.commit()
    finally:
        await engine.dispose()


@pytest.mark.asyncio
async def test_evidence_links_concurrent_receipts_and_revisions():
    engine = create_async_engine(URL)
    factory = async_sessionmaker(engine, expire_on_commit=False)
    owner = str(uuid4())
    try:
        async with factory() as db:
            db.add(User(id=owner))
            await db.commit()
            saved = await capture_learning(
                db,
                owner_id=owner,
                app_url="https://rebuild.test",
                request=CaptureRequest.model_validate(
                    {
                        "idempotency_key": "pg-evidence-concept",
                        "sources": [{"kind": "manual", "title": "Probability study"}],
                        "insights": [
                            {
                                "subject": "Probability",
                                "topic": "Bayes",
                                "concept": "Normalization",
                                "core_idea": "Divide by the evidence.",
                                "full_explanation": "Normalize prior times likelihood.",
                            }
                        ],
                    }
                ),
            )
            await upsert_records(
                db,
                collection="formulas",
                owner_id=owner,
                items=[{"id": "formula", "name": "Bayes rule", "expression": "P(H|E)"}],
            )
            await db.commit()
        draft = EvidenceLinkDraft(
            idempotency_key="pg-evidence-connection",
            source_concept_id=saved["concept_ids"][0],
            target_collection="formulas",
            target_record_id="formula",
            rationale="Formula for the saved explanation.",
        )

        async def create():
            async with factory() as db:
                result = await link_evidence(db, owner_id=owner, draft=draft)
                await db.commit()
                return result

        first, second = await asyncio.gather(create(), create())
        assert first["id"] == second["id"]
        assert sorted([first["idempotent_replay"], second["idempotent_replay"]]) == [False, True]

        async def revise(suffix):
            async with factory() as db:
                try:
                    result = await link_evidence(
                        db,
                        owner_id=owner,
                        draft=draft.model_copy(
                            update={
                                "idempotency_key": f"pg-evidence-edit-{suffix}",
                                "expected_version": 1,
                                "rationale": f"Updated rationale {suffix}",
                            }
                        ),
                    )
                    await db.commit()
                    return result["version"]
                except HTTPException as exc:
                    await db.rollback()
                    return exc.status_code

        assert sorted(await asyncio.gather(revise("a"), revise("b"))) == [2, 409]
        async with factory() as db:
            replay = await link_evidence(db, owner_id=owner, draft=draft)
            assert replay["version"] == 1
            detail = await learning_detail(db, owner_id=owner, concept_id=draft.source_concept_id)
            assert detail["evidence_links"][0]["version"] == 2
            assert detail["evidence_links"][0]["evidence"]["title"] == "Bayes rule"
            row = await db.scalar(
                select(Record).where(
                    Record.owner_id == owner, Record.collection == "concept_relations"
                )
            )
            revisions = (
                await db.scalars(select(RecordRevision).where(RecordRevision.record_id == row.id))
            ).all()
            assert {item.version for item in revisions} == {1, 2}
    finally:
        await engine.dispose()
