"""Private desktop question books, kept outside the bundled/public PYQ bank."""

from __future__ import annotations

import copy
import math
import os
from collections import Counter
from pathlib import Path

from app.services.pyq_verification import normalized_scoring_marks

LOCAL_BOOK_PREFIX = "local-test-series-"
DEFAULT_DESCRIPTION = "Imported local test questions. Uses the source-provided answer key."
DEFAULT_SOURCE = "Local test screenshots"
_CHOICE_LETTERS = frozenset("ABCDEFGH")


def is_local_book(slug: object) -> bool:
    return isinstance(slug, str) and slug.startswith(LOCAL_BOOK_PREFIX)


def _local_data_dir() -> Path | None:
    if os.environ.get("ENVIRONMENT") != "local" or not os.environ.get("REBUILD_DATA_DIR"):
        return None
    return Path(os.environ["REBUILD_DATA_DIR"])


def local_test_bank_path() -> Path | None:
    data_dir = _local_data_dir()
    return data_dir / "test-series-bank.json" if data_dir else None


def local_test_series_dir() -> Path | None:
    """Imported test index and images; never read outside the desktop workspace."""
    data_dir = _local_data_dir()
    return data_dir / "test-series" if data_dir else None


def _letters(value: object) -> list[str] | None:
    values = value if isinstance(value, list) else [value]
    if not values or any(not isinstance(v, str) or v not in _CHOICE_LETTERS for v in values):
        return None
    return values


def local_question_practice_ready(question: dict) -> bool:
    """Admit a private book question whose source key can be scored as-is.

    Local books are the learner's own imported material: they are labelled as
    unverified, but must still have a complete, gradeable key and GATE marks.
    """
    if not is_local_book(question.get("bookSlug")):
        return False
    html = question.get("html")
    if not isinstance(html, str) or not html.strip() or question.get("answerStatus") != "available":
        return False
    marks = question.get("marks")
    if type(marks) is not int or marks not in (1, 2):
        return False
    if "wrongAnswerPenaltyThirds" in question and normalized_scoring_marks(
        marks, question["wrongAnswerPenaltyThirds"]
    ) is None:
        return False
    kind, answer, choices = question.get("type"), question.get("answer"), question.get("choices")
    if kind in ("MCQ", "MSQ"):
        letters = _letters(answer)
        return (
            letters is not None and isinstance(choices, list) and set(letters) <= set(choices)
            and (kind == "MCQ" or isinstance(answer, list))
        )
    if kind == "NAT":
        return type(answer) in (int, float) and math.isfinite(answer)
    return False


def _book_text(book: dict, key: str, default: str) -> str:
    value = book.get(key)
    return value.strip() if isinstance(value, str) and 0 < len(value.strip()) <= 300 else default


def merge_local_test_bank(manifest: dict, questions: list[dict], extra: dict) -> dict:
    """Add separately labelled books without modifying official book metadata."""
    result = copy.deepcopy(manifest)
    existing_books = {book["slug"] for book in result["books"]}
    existing_ids = {question["id"] for question in questions}
    for book in extra.get("books", []):
        slug = book["slug"]
        if not is_local_book(slug) or slug in existing_books:
            raise ValueError("Local test books need unique local-test-series- identities")
        existing_books.add(slug)
        items = book["questions"]
        if not items:
            raise ValueError("A local test book must contain questions")
        for question in items:
            if question["id"] in existing_ids or question.get("bookSlug") != slug:
                raise ValueError("Local question identity conflicts with the catalog")
            existing_ids.add(question["id"])
        subjects = []
        for subject_slug in dict.fromkeys(q["subjectSlug"] for q in items):
            selected = [q for q in items if q["subjectSlug"] == subject_slug]
            topics = Counter(q["topicSlug"] for q in selected)
            subject = {
                "slug": subject_slug, "label": selected[0]["subject"],
                "count": len(selected), "file": f"{subject_slug}.json",
                "topics": [
                    {"slug": topic, "label": next(q["topic"] for q in selected if q["topicSlug"] == topic), "count": count}
                    for topic, count in topics.items()
                ],
            }
            subjects.append(subject)
            combined = next((s for s in result["subjects"] if s["slug"] == subject_slug), None)
            if combined is None:
                result["subjects"].append(copy.deepcopy(subject))
            else:
                combined["count"] += len(selected)
                for topic in subject["topics"]:
                    found = next((t for t in combined["topics"] if t["slug"] == topic["slug"]), None)
                    if found:
                        found["count"] += topic["count"]
                    else:
                        combined["topics"].append(copy.deepcopy(topic))
        years = Counter(q["year"] for q in items)
        statuses = {status: sum(q["answerStatus"] == status for q in items)
                    for status in ("available", "ambiguous", "marks-to-all", "unsupported")}
        result["books"].append({
            "slug": slug, "label": book["label"],
            "shortLabel": _book_text(book, "shortLabel", "Test Series"),
            "description": _book_text(book, "description", DEFAULT_DESCRIPTION),
            "difficultyFloor": "mixed", "sourceClass": "user-import",
            "source": _book_text(book, "source", DEFAULT_SOURCE), "sourceUrl": "",
            # Whole-series books are played one test at a time from the Tests page.
            **({"playAs": "tests"} if book.get("playAs") == "tests" else {}),
            "count": len(items), "firstYear": min(years), "lastYear": max(years),
            "answerStatuses": statuses,
            "years": [{"year": year, "count": count} for year, count in sorted(years.items())],
            "subjects": subjects,
        })
        questions.extend(items)
    result["questionCount"] = len(questions)
    years = Counter(q["year"] for q in questions)
    result["years"] = [{"year": year, "count": count} for year, count in sorted(years.items())]
    result["firstYear"], result["lastYear"] = min(years), max(years)
    result["answerStatuses"] = dict(Counter(q["answerStatus"] for q in questions))
    return result
