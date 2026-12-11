"""Fail-closed admission to fresh practice; archives and immutable history remain intact."""
from __future__ import annotations

import copy
import hashlib
from html import escape
import json
import os
import re
from collections import Counter
from pathlib import Path

REVIEW_FIELDS = (
    "id", "year", "set", "number", "type", "marks", "answerStatus", "answer",
    "tolerance", "answerAlternatives", "choices", "subject", "subjectSlug", "topic", "topicSlug",
)


def valid_score_thirds(value: object) -> bool:
    """Accept exact integer or quarter units in the stored thirds scale."""
    return type(value) is int or (type(value) is float and (value * 4).is_integer())


def normalized_scoring_marks(marks: int | None, penalty: int | float | None = None) -> int | None:
    if type(marks) is not int or not 1 <= marks <= 100:
        return None
    if penalty is None:
        return marks if marks in (1, 2) else None
    return marks if valid_score_thirds(penalty) and 0 <= penalty <= 3 * marks else None


def reviewed_practice_content(question: dict, review: dict | None, static_dir: Path | None) -> str | None:
    if not isinstance(review, dict) or review.get("status") != "source-verified":
        return None
    if question.get("bookSlug", "gate-cse") != review.get("bookSlug", "gate-cse"):
        return None
    if not isinstance(review.get("question"), dict) or not isinstance(question.get("html"), str):
        return None
    if any(question.get(key) != review["question"].get(key) for key in REVIEW_FIELDS):
        return None
    answer_source = question.get("answerSource")
    independent = isinstance(answer_source, dict) and answer_source.get("kind") == "independent_paper_review"
    if (independent or "answerSource" in review) and answer_source != review.get("answerSource"):
        return None
    if hashlib.sha256(question["html"].encode()).hexdigest() != review.get("archiveContentSha256"):
        return None
    if question.get("answerStatus") not in ("available", "marks-to-all"):
        return None
    image = review.get("image", "")
    if not isinstance(image, str) or not image.startswith("/pyq/images/official/") or ".." in image:
        return None
    # A missing/corrupt source image must never turn into a blank practice prompt.
    if static_dir is None:
        return None
    if any(type(review.get(key)) is not int or review[key] <= 0 for key in ("width", "height", "masterNumber")):
        return None
    modern_cse = question.get("bookSlug", "gate-cse") == "gate-cse" and question["year"] >= 2010
    max_slot = 65 if modern_cse else 100
    for key in ("printedNumber", "paperOrder"):
        if key in review and (type(review.get(key)) is not int or not 1 <= review[key] <= max_slot):
            return None
    printed_part = review.get("printedPart", "")
    if "printedPart" in review and (
        "printedNumber" not in review or not isinstance(printed_part, str)
        or not re.fullmatch(r"[a-z]|\.[1-9][0-9]?", printed_part)
    ):
        return None
    penalty = review.get("wrongAnswerPenaltyThirds")
    if "wrongAnswerPenaltyThirds" in review and penalty is None:
        return None
    if normalized_scoring_marks(question.get("marks"), penalty) is None:
        return None
    prerequisite = review.get("linkedPrerequisiteUid")
    if prerequisite is not None and (
        question["type"] != "MCQ" or question["answerStatus"] != "available"
        or not isinstance(prerequisite, str) or not prerequisite or prerequisite == question["id"]
        or "paperOrder" not in review
    ):
        return None
    clarification = review.get("clarification")
    if clarification is not None and (not isinstance(clarification, str) or not clarification.strip()):
        return None
    path = static_dir / image.lstrip("/")
    try:
        intact = path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == review.get("imageSha256")
    except OSError:
        intact = False
    if not intact:
        return None
    prompt = (f'<figure class="pyq-official-question"><img src="{image}" '
              f'alt="Official question {review.get("printedNumber", review["masterNumber"])}{printed_part}" '
              f'width="{review["width"]}" height="{review["height"]}" /></figure>')
    if clarification:
        prompt += f'<p><strong>Clarification.</strong> {escape(clarification)}</p>'
    return prompt


def load_practice_reviews(data_dir: Path) -> dict[str, dict]:
    path = data_dir / "practice-verification.json"
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text())
        rows = data.get("questions", [])
        if not isinstance(rows, list):
            return {}
        return {row["id"]: row for row in rows if isinstance(row, dict) and isinstance(row.get("id"), str)}
    except (ValueError, OSError, AttributeError):
        return {}


def practice_static_dir() -> Path:
    return Path(os.environ.get("STATIC_DIR") or Path(__file__).resolve().parents[4] / "public")


def practice_manifest(bank) -> dict:
    """Only advertise counts and books that can actually be started safely."""
    manifest = copy.deepcopy(bank.manifest)
    ready = [q for q in bank.questions if q.practice_ready]
    def subjects(source, rows):
        result = []
        for subject in source:
            chosen = [q for q in rows if q.subject_slug == subject["slug"]]
            if not chosen:
                continue
            subject["count"] = len(chosen)
            counts = Counter(q.topic_slug for q in chosen)
            subject["topics"] = [{**t, "count": counts[t["slug"]]} for t in subject["topics"] if counts[t["slug"]]]
            result.append(subject)
        return result
    books = []
    for book in manifest["books"]:
        chosen = [q for q in ready if q.book_slug == book["slug"]]
        if not chosen:
            continue
        book["count"] = len(chosen)
        years = Counter(q.year for q in chosen)
        book["firstYear"], book["lastYear"] = min(years), max(years)
        book["years"] = [{"year": year, "count": count} for year, count in sorted(years.items())]
        book["answerStatuses"] = dict(Counter(q.answer_status for q in chosen))
        book["subjects"] = subjects(book["subjects"], chosen)
        if book.get("sourceClass") == "user-import":
            books.append(book)
            continue
        book["description"] = (
            "Source questions with checked grading, including independently worked answers."
            if any(isinstance(q.answer_source, dict) and q.answer_source.get("kind") == "independent_paper_review"
                   for q in chosen)
            else "Official paper questions with checked answer keys and marks."
        )
        books.append(book)
    manifest["books"] = books
    manifest["subjects"] = subjects(manifest["subjects"], ready)
    manifest["questionCount"] = len(ready)
    years = Counter(q.year for q in ready)
    manifest["years"] = [{"year": year, "count": count} for year, count in sorted(years.items())]
    if years:
        manifest["firstYear"], manifest["lastYear"] = min(years), max(years)
    manifest["answerStatuses"] = dict(Counter(q.answer_status for q in ready))
    ids = {q.question_uid for q in ready}
    manifest["benchmarkPapers"] = [p for p in manifest.get("benchmarkPapers", []) if set(p["questionUids"]).issubset(ids)]
    manifest["practiceQuestionUids"] = sorted(ids)
    manifest["practicePolicy"] = "source-verified-only-v1"
    return manifest
