"""Local-only test-series index, ordered question sets and imported images.

Everything here reads the desktop data folder (``$REBUILD_DATA_DIR/test-series``)
written by ``scripts/import-test-series.py``. The content is the learner's own
paid coaching material, so these routes exist only in the local workspace.

Key disputes are the learner's own corrections to a coaching answer key. They
are stored as records and only ever produce a separate *adjusted* score: the
bank, the submitted attempts and their frozen scores are never changed.
"""

from __future__ import annotations

import json
import math
import re
from datetime import UTC, date, datetime
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from pydantic import Field, model_validator
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import CurrentUser, DbDep
from app.api.routes.local_learning_engine import require_local_workspace
from app.db.models import Record
from app.schemas import StrictModel
from app.services.local_test_bank import is_local_book, local_test_series_dir
from app.services.pyq_catalog import (
    CatalogBank,
    CatalogQuestion,
    active_bank,
    question_payload,
)
from app.services.records import delete_record, to_api, upsert_records
from app.services.test_series_review import (
    TriageDecision,
    clear_topic,
    confirm_topic,
    test_review_records,
    topic_suggestions,
    triage_attempt,
)

router = APIRouter(dependencies=[Depends(require_local_workspace)])

SERIES_RE = re.compile(r"[a-z]{1,20}")
TEST_ID_RE = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,119}")
ASSET_RE = re.compile(r"[qs]\d{3}\.png")
TEST_KEY_RE = re.compile(r"[a-z]{1,20}/[A-Za-z0-9][A-Za-z0-9_.-]{0,119}")
DISPUTES = "test_series_key_disputes"
DEFAULT_CHOICES = ("A", "B", "C", "D")

_INDEX_CACHE: tuple[tuple[str, int, int], dict] | None = None


def _series_root() -> Path:
    root = local_test_series_dir()
    if root is None:
        raise HTTPException(404, "Test series are available only in the local desktop workspace")
    return root


def load_test_index() -> dict:
    global _INDEX_CACHE
    path = _series_root() / "tests.json"
    try:
        stat = path.stat()
    except OSError as exc:
        raise HTTPException(404, "No test series has been imported yet") from exc
    stamp = (str(path), stat.st_mtime_ns, stat.st_size)
    if _INDEX_CACHE and _INDEX_CACHE[0] == stamp:
        return _INDEX_CACHE[1]
    try:
        data = json.loads(path.read_text())
    except (OSError, ValueError) as exc:
        raise HTTPException(
            503, "The test-series index is unreadable; re-run the importer"
        ) from exc
    if not isinstance(data, dict) or not isinstance(data.get("tests"), list):
        raise HTTPException(503, "The test-series index is malformed; re-run the importer")
    _INDEX_CACHE = (stamp, data)
    return data


def _test_entry(key: str) -> dict:
    entry = next(
        (t for t in load_test_index()["tests"] if isinstance(t, dict) and t.get("key") == key), None
    )
    if entry is None:
        raise HTTPException(404, "Unknown test")
    return entry


def _playable(bank: CatalogBank, uids: object) -> bool:
    if not isinstance(uids, list) or not uids:
        return False
    for uid in uids:
        question = bank.by_uid.get(uid) if isinstance(uid, str) else None
        if question is None or not question.practice_ready or not is_local_book(question.book_slug):
            return False
    return True


def _reserved_now(entry: dict, today: date) -> bool:
    until = entry.get("reservedUntil")
    if not entry.get("reserved"):
        return False
    try:
        return today < date.fromisoformat(until)
    except (TypeError, ValueError):
        return True  # A malformed date keeps the reservation closed.


def _summary(entry: dict, bank: CatalogBank, today: date) -> dict:
    sections = entry.get("sections") if isinstance(entry.get("sections"), list) else []
    return {
        **{key: value for key, value in entry.items() if key not in ("questionUids", "sections")},
        "sections": [
            {"name": s.get("name"), "questionCount": len(s.get("questionUids") or [])}
            for s in sections
            if isinstance(s, dict)
        ],
        "available": _playable(bank, entry.get("questionUids")),
        "reservedNow": _reserved_now(entry, today),
    }


@router.get("/tests")
async def list_tests(identity: CurrentUser) -> dict:
    del identity
    index = load_test_index()
    bank = active_bank()
    today = date.today()
    return {
        "version": index.get("version"),
        "source": index.get("source"),
        "generatedAt": index.get("generatedAt"),
        "bankVersion": bank.version,
        "tests": [
            _summary(entry, bank, today) for entry in index["tests"] if isinstance(entry, dict)
        ],
    }


@router.get("/tests/{series}/{test_id}/questions")
async def test_questions(
    series: str,
    test_id: str,
    identity: CurrentUser,
    allow_reserved: bool = Query(default=False),
) -> dict:
    """One test's questions in paper order, without loading whole subjects."""
    del identity
    if not SERIES_RE.fullmatch(series) or not TEST_ID_RE.fullmatch(test_id):
        raise HTTPException(404, "Unknown test")
    entry = _test_entry(f"{series}/{test_id}")
    if _reserved_now(entry, date.today()) and not allow_reserved:
        raise HTTPException(423, f"This test is reserved until {entry.get('reservedUntil')}")
    bank = active_bank()
    if not _playable(bank, entry.get("questionUids")):
        raise HTTPException(
            409, "This test's questions are not in the current bank; re-run the importer"
        )
    return {
        "bankVersion": bank.version,
        "test": entry,
        "questions": [question_payload(bank.by_uid[uid]) for uid in entry["questionUids"]],
    }


@router.get("/assets/{series}/{test_id}/{filename}")
async def test_asset(
    series: str, test_id: str, filename: str, identity: CurrentUser
) -> FileResponse:
    del identity
    if not (
        SERIES_RE.fullmatch(series)
        and TEST_ID_RE.fullmatch(test_id)
        and ASSET_RE.fullmatch(filename)
    ):
        raise HTTPException(404, "Unknown test image")
    base = (_series_root() / "assets").resolve()
    path = (base / series / test_id / filename).resolve()
    if not path.is_relative_to(base) or not path.is_file():
        raise HTTPException(404, "Unknown test image")
    return FileResponse(
        path, media_type="image/png", headers={"Cache-Control": "private, max-age=86400"}
    )


class KeyDisputeDraft(StrictModel):
    """The learner's corrected key for one imported question. Exactly one of
    ``corrected_answer``, ``corrected_range`` or ``marks_to_all`` is given."""

    test_key: str = Field(min_length=3, max_length=141)
    corrected_answer: str | list[str] | float | None = None
    corrected_range: tuple[float, float] | None = None
    marks_to_all: bool = False
    note: str = Field(default="", max_length=2000)

    @model_validator(mode="after")
    def one_correction(self) -> KeyDisputeDraft:
        given = [
            self.corrected_answer is not None,
            self.corrected_range is not None,
            self.marks_to_all,
        ]
        if sum(given) != 1:
            raise ValueError("Give exactly one corrected answer, range, or marks-to-all")
        return self


def _disputed_question(bank: CatalogBank, test_key: str, question_uid: str) -> CatalogQuestion:
    if not TEST_KEY_RE.fullmatch(test_key):
        raise HTTPException(404, "Unknown test")
    entry = _test_entry(test_key)
    question = bank.by_uid.get(question_uid)
    if (
        question is None
        or question_uid not in (entry.get("questionUids") or [])
        or not is_local_book(question.book_slug)
    ):
        raise HTTPException(404, "This question is not part of that imported test")
    return question


def _normalized_correction(question: CatalogQuestion, draft: KeyDisputeDraft) -> dict:
    """Validate the correction against the question type; return stored fields."""
    if draft.marks_to_all:
        return {"corrected_answer": None, "corrected_range": None, "marks_to_all": True}
    kind = question.question_type
    if draft.corrected_range is not None:
        low, high = draft.corrected_range
        if kind != "NAT" or not (math.isfinite(low) and math.isfinite(high)) or low > high:
            raise HTTPException(422, "A range needs a numeric question and low ≤ high")
        return {"corrected_answer": None, "corrected_range": [low, high], "marks_to_all": False}
    answer = draft.corrected_answer
    if kind == "NAT":
        if isinstance(answer, bool) or not isinstance(answer, int | float):
            raise HTTPException(422, "A numeric question needs a number")
        if not math.isfinite(answer):
            raise HTTPException(422, "A numeric question needs a finite number")
        return {"corrected_answer": answer, "corrected_range": None, "marks_to_all": False}
    choices = [c.upper() for c in (question.choices or DEFAULT_CHOICES)]
    letters = [answer] if isinstance(answer, str) else answer
    if not isinstance(letters, list) or not letters:
        raise HTTPException(422, "Choose at least one option")
    letters = sorted({str(letter).strip().upper() for letter in letters})
    if any(letter not in choices for letter in letters):
        raise HTTPException(422, "Choose options that the question offers")
    if kind == "MCQ":
        if len(letters) != 1:
            raise HTTPException(422, "A single-answer question takes one option")
        return {"corrected_answer": letters[0], "corrected_range": None, "marks_to_all": False}
    if kind == "MSQ":
        return {"corrected_answer": letters, "corrected_range": None, "marks_to_all": False}
    raise HTTPException(422, "This question type cannot be disputed")


async def _live_dispute(db: AsyncSession, owner_id: str, question_uid: str) -> Record | None:
    return await db.scalar(
        select(Record).where(
            Record.collection == DISPUTES,
            Record.owner_id == owner_id,
            Record.external_id == question_uid,
            Record.deleted_at.is_(None),
        )
    )


@router.get("/tests/{series}/{test_id}/review")
async def test_review(series: str, test_id: str, identity: CurrentUser, db: DbDep) -> dict:
    """The learner's saved review of one test (key disputes, triage, confirmed
    topics) and the topic suggestions for each of its questions."""
    if not SERIES_RE.fullmatch(series) or not TEST_ID_RE.fullmatch(test_id):
        raise HTTPException(404, "Unknown test")
    key = f"{series}/{test_id}"
    uids = [uid for uid in _test_entry(key).get("questionUids") or [] if isinstance(uid, str)]
    bank = active_bank()
    return {
        **(await test_review_records(db, identity.user_id, key, uids)),
        "topicSuggestions": {
            uid: topic_suggestions(bank, bank.by_uid[uid]) for uid in uids if uid in bank.by_uid
        },
    }


class TriageDraft(StrictModel):
    test_key: str = Field(min_length=3, max_length=141)
    decision: TriageDecision


@router.post("/attempts/{attempt_id}/triage")
async def triage(attempt_id: str, draft: TriageDraft, identity: CurrentUser, db: DbDep) -> dict:
    """Why a wrong or skipped answer was missed; decides whether it is re-attempted."""
    if not TEST_KEY_RE.fullmatch(draft.test_key):
        raise HTTPException(404, "Unknown test")
    _test_entry(draft.test_key)
    result = await triage_attempt(
        db,
        owner_id=identity.user_id,
        attempt_id=attempt_id,
        decision=draft.decision,
        test_key=draft.test_key,
    )
    await db.commit()
    return result


class TopicDraft(StrictModel):
    test_key: str = Field(min_length=3, max_length=141)
    subject_slug: str = Field(min_length=1, max_length=80)
    topic_slug: str = Field(min_length=1, max_length=120)


@router.put("/topics/{question_uid}")
async def save_topic(
    question_uid: str, draft: TopicDraft, identity: CurrentUser, db: DbDep
) -> dict:
    """Confirm the topic of one imported question; it replaces the importer's guess."""
    bank = active_bank()
    question = _disputed_question(bank, draft.test_key, question_uid)
    result = await confirm_topic(
        db,
        owner_id=identity.user_id,
        bank=bank,
        question=question,
        test_key=draft.test_key,
        subject_slug=draft.subject_slug,
        topic_slug=draft.topic_slug,
    )
    await db.commit()
    return result


@router.delete("/topics/{question_uid}")
async def undo_topic(
    question_uid: str,
    identity: CurrentUser,
    db: DbDep,
    test_key: str = Query(min_length=3, max_length=141),
) -> dict:
    """Go back to the importer's topic for this question."""
    question = _disputed_question(active_bank(), test_key, question_uid)
    result = await clear_topic(db, owner_id=identity.user_id, question=question)
    await db.commit()
    return result


@router.put("/disputes/{question_uid}")
async def save_dispute(
    question_uid: str, draft: KeyDisputeDraft, identity: CurrentUser, db: DbDep
) -> dict:
    """Record (or replace) the learner's corrected key. Attempts stay unchanged."""
    question = _disputed_question(active_bank(), draft.test_key, question_uid)
    correction = _normalized_correction(question, draft)
    current = await _live_dispute(db, identity.user_id, question_uid)
    [row] = await upsert_records(
        db,
        collection=DISPUTES,
        owner_id=identity.user_id,
        items=[
            {
                "id": question_uid,
                **({"expected_version": current.version} if current is not None else {}),
                "question_uid": question_uid,
                "test_key": draft.test_key,
                "question_type": question.question_type,
                "source_answer": question.answer,
                "source_tolerance": question.tolerance,
                **correction,
                "note": draft.note.strip(),
                "updated_at": datetime.now(UTC).isoformat(),
            }
        ],
    )
    await db.commit()
    return to_api(row)


@router.delete("/disputes/{question_uid}")
async def withdraw_dispute(question_uid: str, identity: CurrentUser, db: DbDep) -> dict:
    """Withdraw a dispute; the record keeps its history. Repeating it is harmless."""
    current = await _live_dispute(db, identity.user_id, question_uid)
    if current is not None:
        await delete_record(
            db,
            collection=DISPUTES,
            owner_id=identity.user_id,
            external_id=question_uid,
            expected_version=current.version,
        )
        await db.commit()
    return {"id": question_uid, "withdrawn": current is not None}
