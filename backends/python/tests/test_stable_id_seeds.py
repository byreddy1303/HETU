"""Saved records are keyed by IDs derived from fixed seeds. These values must never change:
a different seed gives every existing record a new ID, and the app then saves duplicates."""

from app.services import learning_library, memory_learning_engine, practice_coach, skill_coach


def test_learning_library_ids_are_stable() -> None:
    assert (
        learning_library.stable_id("concept", "graph-theory")
        == "9651222d-c677-5258-8531-c8b4ddae3a00"
    )


def test_memory_learning_engine_ids_are_stable() -> None:
    assert memory_learning_engine._id("item", "abc") == "03f7b8a0-5474-54bc-9f14-596687285773"


def test_practice_coach_ids_are_stable() -> None:
    assert practice_coach.identity("pack", "abc") == "pack:450f7af8-5910-55e8-8ad6-a305cddc47f8"


def test_skill_coach_ids_are_stable() -> None:
    assert skill_coach.identity("skill", "abc") == "skill:1c661ebf-a0ba-5fe1-adc5-2b872ba48824"
