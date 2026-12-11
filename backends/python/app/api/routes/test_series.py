"""Local-only test-series index, ordered question sets and imported images.

Everything here reads the desktop data folder (``$HETU_DATA_DIR/test-series``)
written by ``scripts/import-test-series.py``. The content is the learner's own
paid coaching material, so these routes exist only in the local workspace.
"""

from __future__ import annotations

import json
import re
from datetime import date
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse

from app.api.deps import CurrentUser
from app.api.routes.local_learning_engine import require_local_workspace
from app.services.local_test_bank import is_local_book, local_test_series_dir
from app.services.pyq_catalog import CatalogBank, active_bank, question_payload

router = APIRouter(dependencies=[Depends(require_local_workspace)])

SERIES_RE = re.compile(r"[a-z]{1,20}")
TEST_ID_RE = re.compile(r"[A-Za-z0-9][A-Za-z0-9_.-]{0,119}")
ASSET_RE = re.compile(r"[qs]\d{3}\.png")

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
    key = f"{series}/{test_id}"
    entry = next(
        (t for t in load_test_index()["tests"] if isinstance(t, dict) and t.get("key") == key), None
    )
    if entry is None:
        raise HTTPException(404, "Unknown test")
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
