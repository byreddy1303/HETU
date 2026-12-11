"""The learner's review of an imported coaching test: triage and topic confirmation.

* **Triage** answers "why did I miss this?" for a wrong or skipped answer. Only
  a concept gap or an untaught topic is worth re-attempting, so a silly slip or
  a key the learner disputes holds the question out of the re-attempt queue
  (``recovery_state = "paused"``), and choosing again restores it. Items that
  already carry practice evidence are never hidden.
* **Topic confirmation** replaces the importer's guessed topic for one question.
  It is a record of its own, and the re-attempt item takes the confirmed labels
  now and on every later capture (see ``recovery.confirmed_test_topic``).

Submitted attempts are never changed.
"""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Literal

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.models import Record
from app.services.local_test_bank import is_local_book
from app.services.pyq_catalog import CatalogBank, CatalogQuestion
from app.services.records import delete_record, to_api, upsert_records
from app.services.recovery import (
    TEST_TOPIC_CONFIRMATIONS,
    capture_attempt,
    owned,
    owner_lock,
    sync_reattempt_schedule,
    write,
)

TRIAGE = "test_series_triage"
TriageDecision = Literal["concept", "silly", "not-studied", "key-disputed"]
#: Decisions that keep the question out of re-attempts.
HOLD_DECISIONS = frozenset({"silly", "key-disputed"})
FLAG_PREFIX = "test-triage-"
RESUME_STATE = "test_triage_resume_state"


def now_iso() -> str:
    return datetime.now(UTC).isoformat()


async def live_record(
    db: AsyncSession, owner_id: str, collection: str, external_id: str
) -> Record | None:
    return await db.scalar(
        select(Record).where(
            Record.owner_id == owner_id,
            Record.collection == collection,
            Record.external_id == external_id,
            Record.deleted_at.is_(None),
        )
    )


async def learning_item_for(db: AsyncSession, owner_id: str, question_uid: str) -> Record | None:
    return await db.scalar(
        select(Record).where(
            Record.owner_id == owner_id,
            Record.collection == "learning_items",
            Record.deleted_at.is_(None),
            Record.data["question_uid"].as_string() == question_uid,
        )
    )


def _has_practice_evidence(data: dict) -> bool:
    return bool(data.get("successful_retrieval_count") or data.get("lapse_count"))


def triaged_learning_item(data: dict, decision: str) -> tuple[dict, str]:
    """Apply a triage decision to a re-attempt item; return it and the queue effect."""
    flags = [f for f in data.get("reason_flags", []) if not f.startswith(FLAG_PREFIX)]
    flags.append(f"{FLAG_PREFIX}{decision}")
    updated = {**data, "reason_flags": flags}
    state = data.get("recovery_state")
    held_by_triage = state == "paused" and RESUME_STATE in data
    if decision in HOLD_DECISIONS:
        if held_by_triage:
            return updated, "held"
        if state in {"paused", "mastered"}:
            return updated, "not-due"
        if _has_practice_evidence(data):
            return updated, "kept"  # Real practice evidence exists; never hide it.
        return {**updated, "recovery_state": "paused", RESUME_STATE: state}, "held"
    if held_by_triage:
        restored = {key: value for key, value in updated.items() if key != RESUME_STATE}
        restored["recovery_state"] = data[RESUME_STATE] or "active"
        return restored, "queued"
    return updated, ("not-due" if state in {"paused", "mastered"} else "queued")


async def triage_attempt(
    db: AsyncSession, *, owner_id: str, attempt_id: str, decision: str, test_key: str
) -> dict:
    await owner_lock(db, owner_id)
    attempt = (await owned(db, owner_id, "pyq_attempts", attempt_id)).data
    snapshot = attempt.get("question_snapshot") or {}
    if not is_local_book(str(snapshot.get("book_slug") or "")):
        raise HTTPException(422, "Only answers from imported tests take this triage")
    if attempt.get("mark_correct") is not False and attempt.get("mark_decision") != "SKIP":
        raise HTTPException(422, "Only wrong or skipped answers are triaged")
    question_uid = attempt["question_uid"]
    item = await learning_item_for(db, owner_id, question_uid)
    if item is None and decision not in HOLD_DECISIONS:
        # Capture normally happens at submit; repair a missed capture here.
        await capture_attempt(db, owner_id=owner_id, attempt_id=attempt_id)
        item = await learning_item_for(db, owner_id, question_uid)
    queue = "not-in-queue"
    saved_item = None
    reattempts: list[dict] = []
    if item is not None:
        data, queue = triaged_learning_item(item.data, decision)
        if data != item.data:
            saved_item = await write(db, owner_id, "learning_items", data, item)
            reattempts = await sync_reattempt_schedule(db, owner_id, saved_item)
        else:
            saved_item = item
    current = await live_record(db, owner_id, TRIAGE, attempt_id)
    [record] = await upsert_records(
        db,
        collection=TRIAGE,
        owner_id=owner_id,
        items=[
            {
                "id": attempt_id,
                **({"expected_version": current.version} if current else {}),
                "attempt_id": attempt_id,
                "pyq_session_id": attempt.get("pyq_session_id"),
                "question_uid": question_uid,
                "test_key": test_key,
                "decision": decision,
                "queue": queue,
                "decided_at": now_iso(),
            }
        ],
    )
    return {
        "triage": to_api(record),
        "item": to_api(saved_item) if saved_item is not None else None,
        "reattempts": reattempts,
    }


def topic_labels(bank: CatalogBank) -> dict[tuple[str, str], tuple[str, str]]:
    """(subject slug, topic slug) → (subject label, topic label) from the manifest."""
    labels: dict[tuple[str, str], tuple[str, str]] = {}
    for subject in bank.manifest.get("subjects") or []:
        if not isinstance(subject, dict) or not subject.get("slug"):
            continue
        for topic in subject.get("topics") or []:
            if isinstance(topic, dict) and topic.get("slug"):
                labels[(subject["slug"], topic["slug"])] = (
                    str(subject.get("label") or subject["slug"]),
                    str(topic.get("label") or topic["slug"]),
                )
    return labels


def _topic(subject_slug: str, topic_slug: str, subject: str, topic: str) -> dict:
    return {
        "subjectSlug": subject_slug,
        "topicSlug": topic_slug,
        "subject": subject,
        "topic": topic,
    }


def topic_suggestions(bank: CatalogBank, question: CatalogQuestion) -> dict:
    """The assigned topic first, then distinct topics of the nearest official questions."""
    assigned = _topic(question.subject_slug, question.topic_slug, question.subject, question.topic)
    inference = question.topic_inference or {}
    suggestions = [assigned]
    seen = {(question.subject_slug, question.topic_slug)}
    for uid in inference.get("neighbours") or []:
        neighbour = bank.by_uid.get(uid) if isinstance(uid, str) else None
        if neighbour is None or (neighbour.subject_slug, neighbour.topic_slug) in seen:
            continue
        seen.add((neighbour.subject_slug, neighbour.topic_slug))
        suggestions.append(
            _topic(neighbour.subject_slug, neighbour.topic_slug, neighbour.subject, neighbour.topic)
        )
        if len(suggestions) == 3:
            break
    confidence = inference.get("confidence")
    return {
        "assigned": assigned,
        "suggestions": suggestions,
        "confidence": confidence if isinstance(confidence, int | float) else None,
        "basis": inference.get("basis") if isinstance(inference.get("basis"), str) else None,
    }


async def confirm_topic(
    db: AsyncSession,
    *,
    owner_id: str,
    bank: CatalogBank,
    question: CatalogQuestion,
    test_key: str,
    subject_slug: str,
    topic_slug: str,
) -> dict:
    assigned = (question.subject_slug, question.topic_slug)
    labels = topic_labels(bank)
    if (subject_slug, topic_slug) == assigned:
        subject, topic = question.subject, question.topic
    elif (subject_slug, topic_slug) in labels:
        subject, topic = labels[(subject_slug, topic_slug)]
    else:
        raise HTTPException(422, "Choose a topic from the syllabus")
    await owner_lock(db, owner_id)
    current = await live_record(db, owner_id, TEST_TOPIC_CONFIRMATIONS, question.question_uid)
    [record] = await upsert_records(
        db,
        collection=TEST_TOPIC_CONFIRMATIONS,
        owner_id=owner_id,
        items=[
            {
                "id": question.question_uid,
                **({"expected_version": current.version} if current else {}),
                "question_uid": question.question_uid,
                "test_key": test_key,
                "subject_slug": subject_slug,
                "topic_slug": topic_slug,
                "subject": subject,
                "topic": topic,
                "inferred_subject_slug": question.subject_slug,
                "inferred_topic_slug": question.topic_slug,
                "confirmed_at": now_iso(),
            }
        ],
    )
    item = await _relabel_item(db, owner_id, question.question_uid, subject, topic)
    return {"confirmation": to_api(record), "item": item}


async def clear_topic(db: AsyncSession, *, owner_id: str, question: CatalogQuestion) -> dict:
    await owner_lock(db, owner_id)
    current = await live_record(db, owner_id, TEST_TOPIC_CONFIRMATIONS, question.question_uid)
    if current is not None:
        await delete_record(
            db,
            collection=TEST_TOPIC_CONFIRMATIONS,
            owner_id=owner_id,
            external_id=question.question_uid,
            expected_version=current.version,
        )
    item = await _relabel_item(
        db, owner_id, question.question_uid, question.subject, question.topic
    )
    return {"id": question.question_uid, "cleared": current is not None, "item": item}


async def _relabel_item(
    db: AsyncSession, owner_id: str, question_uid: str, subject: str, topic: str
) -> dict | None:
    item = await learning_item_for(db, owner_id, question_uid)
    if item is None:
        return None
    if item.data.get("subject") == subject and item.data.get("topic") == topic:
        return to_api(item)
    saved = await write(
        db, owner_id, "learning_items", {**item.data, "subject": subject, "topic": topic}, item
    )
    return to_api(saved)


async def test_review_records(
    db: AsyncSession, owner_id: str, test_key: str, uids: list[str]
) -> dict:
    """Disputes and topic confirmations by question, triage by attempt, for one test."""

    async def rows(collection: str, clause) -> list[dict]:
        found = await db.scalars(
            select(Record).where(
                Record.owner_id == owner_id,
                Record.collection == collection,
                Record.deleted_at.is_(None),
                clause,
            )
        )
        return sorted((to_api(row) for row in found), key=lambda r: r["id"])

    by_uid = Record.external_id.in_(uids) if uids else Record.external_id.is_(None)
    return {
        "disputes": await rows("test_series_key_disputes", by_uid),
        "topics": await rows(TEST_TOPIC_CONFIRMATIONS, by_uid),
        "triage": await rows(TRIAGE, Record.data["test_key"].as_string() == test_key),
    }
