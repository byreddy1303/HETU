from datetime import UTC, date, datetime, timedelta

import pytest
from fastapi import HTTPException
from pydantic import ValidationError

from app.db.models import Record, User
from app.services import study_goal as goal_service
from app.services.pyq_catalog import active_bank
from app.services.records import require_collection

START = date(2026, 12, 12)
GOAL = {
    "title": "GATE CSE 2010–2026, three times by 20 January",
    "from_year": 2010,
    "to_year": 2026,
    "starts_on": "2026-12-12",
    "ends_on": "2027-01-20",
    "phases": [
        {"starts_on": "2026-12-12", "ends_on": "2026-12-30"},
        {"starts_on": "2026-12-31", "ends_on": "2027-01-11"},
        {"starts_on": "2027-01-12", "ends_on": "2027-01-20"},
    ],
    "excluded_subjects": ["compiler-design"],
    "excluded_topics": ["group-theory"],
    "subject_order": [
        "discrete-mathematics",
        "engineering-mathematics",
        "digital-logic",
        "data-structure",
        "c-programming",
        "other-optional",
        "algorithms",
        "coa",
        "operating-systems",
        "computer-networks",
        "databases",
        "theory-of-computation",
    ],
    "practice_until": "2026-12-28",
    "mocks": [
        {"on": "2026-12-29", "paper_id": "gate-cse-2026-set-1"},
        {"on": "2026-12-30", "paper_id": "gate-cse-2026-set-2"},
    ],
}


def at(day: date, hour: int = 10) -> str:
    """An attempt time in India (UTC+5:30) on ``day``."""
    return (
        datetime(day.year, day.month, day.day, hour, tzinfo=UTC) - timedelta(hours=5, minutes=30)
    ).isoformat()


def attempt(uid, day, *, correct=True, sure="high", seconds=60, decision="MARK"):
    return {
        "question_uid": uid,
        "attempted_at": at(day),
        "mark_decision": decision,
        "mark_correct": correct if decision != "SKIP" else None,
        "confidence": sure,
        "time_spent_sec": seconds,
        "selected_answer": "A",
    }


async def setup(db, attempts=()):
    db.add_all([User(id="owner"), User(id="other")])
    await db.flush()
    await goal_service.save_goal(db, "owner", goal_service.GoalDraft.model_validate(GOAL))
    await add_attempts(db, attempts)


async def stream(db):
    goal = goal_service.GoalDraft.model_validate(GOAL)
    return (await goal_service.build_plan(db, "owner", goal)).subject_stream


async def add_attempts(db, attempts):
    for index, data in enumerate(attempts):
        db.add(
            Record(
                owner_id="owner",
                collection="pyq_attempts",
                external_id=f"attempt-{index}",
                data=data,
            )
        )
    await db.flush()


def plan_uids():
    goal = goal_service.GoalDraft.model_validate(GOAL)
    questions, left_out = goal_service.goal_questions(goal)
    return goal, questions, left_out


def test_goal_covers_gate_cse_without_excluded_subjects_and_topics():
    _, questions, left_out = plan_uids()
    assert len(questions) == 1629
    assert {q.book_slug for q in questions} == {"gate-cse"}
    assert all(2010 <= q.year <= 2026 for q in questions)
    assert not any(q.subject_slug == "compiler-design" for q in questions)
    assert not any(q.topic_slug == "group-theory" for q in questions)
    assert not any(
        q.subject_slug == "discrete-mathematics" and "group-theory" in q.subtopics
        for q in questions
    )
    # A group-theory tag on a question of another subject is not a group-theory question.
    assert any("group-theory" in q.subtopics for q in questions)
    assert left_out == {"excluded": 116, "no_reliable_key": 10}


def test_goal_dates_must_line_up():
    broken = {**GOAL, "phases": [GOAL["phases"][0], GOAL["phases"][2]]}
    with pytest.raises(ValidationError):
        goal_service.GoalDraft.model_validate(broken)
    early_mock = {**GOAL, "mocks": [{"on": "2026-12-20", "paper_id": "gate-cse-2026-set-1"}]}
    with pytest.raises(ValidationError):
        goal_service.GoalDraft.model_validate(early_mock)


@pytest.mark.asyncio
async def test_no_goal_and_private_collection(db):
    db.add(User(id="owner"))
    await db.flush()
    assert await goal_service.status(db, "owner") == {"goal": None}
    with pytest.raises(HTTPException):
        require_collection(goal_service.COLLECTION)


@pytest.mark.asyncio
async def test_first_day_plan_pace_and_sets(db):
    await setup(db)
    view = await goal_service.status(db, "owner", START)
    assert view["state"] == "active"
    assert view["goal"]["total"] == 1629
    assert view["days_left"] == 40
    assert [row["done"] for row in view["passes"]] == [0, 0, 0]
    assert view["pace"]["state"] == "on-pace"
    assert view["today_progress"]["target"] == 86
    assert view["today_progress"]["focus"] == {
        "kind": "subjects",
        "style": "learn",
        "subjects": ["Discrete Mathematics"],
        "mock": None,
    }
    main = view["next"]["main"]
    assert len(main["question_uids"]) == 30
    assert main["subjects"] == ["Discrete Mathematics"]
    assert len(view["next"]["aptitude"]["question_uids"]) == 15
    sealed = {
        uid for paper in active_bank().manifest["benchmarkPapers"] for uid in paper["questionUids"]
    }
    assert not sealed & set(main["question_uids"])
    assert [mock["paper_id"] for mock in view["next"]["mocks"]] == [
        "gate-cse-2026-set-1",
        "gate-cse-2026-set-2",
    ]
    assert view["review"] is None
    # Two days without work: behind by the planned practice load.
    later = await goal_service.status(db, "owner", START + timedelta(days=2))
    assert later["pace"]["state"] == "behind"
    assert later["pace"]["gap"] == -177
    assert later["today_progress"]["target"] == 96


@pytest.mark.asyncio
async def test_passes_count_answered_days_from_the_start(db):
    await setup(db)
    first, second, third, fourth = (await stream(db))[:4]
    day2 = START + timedelta(days=1)
    await add_attempts(
        db,
        [
            attempt(first, START),
            attempt(first, day2),
            attempt(first, day2, correct=False),
            attempt(second, START, decision="SKIP"),
            attempt(third, START - timedelta(days=1)),
            attempt(fourth, START, correct=False, sure="high", seconds=40),
        ],
    )
    view = await goal_service.status(db, "owner", day2)
    assert [row["done"] for row in view["passes"]] == [2, 1, 0]
    assert view["passes"][1]["gained_today"] == 1
    assert view["today_progress"]["answered"] == 1
    assert view["today_progress"]["other_passes"] == 1
    assert view["yesterday"]["answered"] == 2
    assert view["yesterday"]["skipped"] == 1
    assert view["yesterday"]["wrong"] == 1
    assert first not in view["next"]["main"]["question_uids"]
    assert second in view["next"]["main"]["question_uids"]


@pytest.mark.asyncio
async def test_retry_topics_and_reasons(db):
    await setup(db)
    wrong, unsure, sure = (await stream(db))[:3]
    topic = active_bank().by_uid[wrong].topic
    assert {active_bank().by_uid[uid].topic for uid in (unsure, sure)} == {topic}
    await add_attempts(
        db,
        [
            attempt(wrong, START, correct=False),
            attempt(unsure, START, correct=True, sure="medium"),
            attempt(sure, START, correct=True, sure="high"),
        ],
    )
    db.add(
        Record(
            owner_id="owner",
            collection="questions",
            external_id="mistake",
            data={"source_pyq_attempt_id": "attempt-0", "root_cause": "computation"},
        )
    )
    await db.flush()
    view = await goal_service.status(db, "owner", START + timedelta(days=2))
    assert set(view["retry"]) == {wrong, unsure}
    assert view["topics"][0]["topic"] == topic
    assert view["topics"][0]["reasons"] == {"computation": 1}
    assert view["topics"][0]["wrong"] == 1
    # One day later is too soon for a re-try.
    assert (await goal_service.status(db, "owner", START + timedelta(days=1)))["retry"] == []


@pytest.mark.asyncio
async def test_review_is_validated_saved_and_tracked(db):
    await setup(db)
    uid = (await stream(db))[0]
    sealed = active_bank().manifest["benchmarkPapers"][0]["questionUids"][0]
    draft = {
        "day": "2026-12-13",
        "covers": "2026-12-12",
        "summary": "A first day of Discrete Mathematics.",
        "topics": [
            {
                "subject": "Discrete Mathematics",
                "topic": "Graph Theory",
                "why": "Two wrong answers, both marked Concept.",
                "basis": "your-reasons",
            }
        ],
        "question_uids": [uid],
    }
    for bad in (["not-a-question"], [sealed]):
        with pytest.raises(HTTPException) as error:
            await goal_service.save_review(
                db,
                "owner",
                goal_service.ReviewDraft.model_validate({**draft, "question_uids": bad}),
            )
        assert error.value.status_code == 422
    with pytest.raises(ValidationError):
        goal_service.ReviewDraft.model_validate({**draft, "covers": "2026-12-14"})
    await goal_service.save_review(db, "owner", goal_service.ReviewDraft.model_validate(draft))
    view = await goal_service.status(db, "owner", date(2026, 12, 13))
    assert view["review"]["summary"] == draft["summary"]
    assert view["review"]["question_uids_left"] == [uid]
    assert (await goal_service.status(db, "owner", date(2026, 12, 12)))["review"] is None
    other = await goal_service.status(db, "other", date(2026, 12, 13))
    assert other == {"goal": None}


@pytest.mark.asyncio
async def test_exam_hold_hides_coaching_and_blocks_reviews(db):
    await setup(db)
    db.add(
        Record(
            owner_id="owner",
            collection="pyq_sessions",
            external_id="exam",
            data={"status": "paused", "config": {"mode": "exam"}},
        )
    )
    await db.flush()
    view = await goal_service.status(db, "owner", START)
    assert view["held_for_exam"] is True
    assert view["next"] is None and view["topics"] == [] and view["review"] is None
    assert [row["total"] for row in view["passes"]] == [1629, 1629, 1629]
    with pytest.raises(HTTPException) as error:
        await goal_service.review_context(db, "owner")
    assert error.value.status_code == 409


@pytest.mark.asyncio
async def test_a_seen_benchmark_paper_joins_practice(db):
    paper = active_bank().manifest["benchmarkPapers"][0]
    await setup(db, [attempt(paper["questionUids"][0], START)])
    view = await goal_service.status(db, "owner", START)
    assert [mock["paper_id"] for mock in view["next"]["mocks"]] == ["gate-cse-2026-set-2"]
    plan = await goal_service.build_plan(db, "owner", goal_service.GoalDraft.model_validate(GOAL))
    assert not set(paper["questionUids"]) & plan.sealed
