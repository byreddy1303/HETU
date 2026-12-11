"""Importer normalization on synthetic fixtures only (never real test content)."""

import importlib.util
import json
import sqlite3
from pathlib import Path

import pytest

from app.services import pyq_catalog
from app.services.local_test_bank import merge_local_test_bank

ROOT = Path(__file__).resolve().parents[3]
PNG = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x03\x8f\x00\x00\x00\xab" + bytes(8)


@pytest.fixture(scope="module")
def importer():
    path = ROOT / "scripts" / "import-test-series.py"
    spec = importlib.util.spec_from_file_location("import_test_series", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


@pytest.mark.parametrize(
    ("question", "answer", "tolerance", "status"),
    [
        ({"type": "MCQ", "ans": ["b"]}, "B", None, "available"),
        ({"type": "MCQ", "ans": ["C", "A"]}, ["A", "C"], None, "available"),
        ({"type": "MSQ", "ans": ["D", "A"]}, ["A", "D"], None, "available"),
        ({"type": "MSQ", "ans": ["B"]}, ["B"], None, "available"),
        ({"type": "NAT", "ans": 7, "rng": [7.0, 7.0]}, 7, None, "available"),
        (
            {"type": "NAT", "ans": 2.5, "rng": [2.4, 2.6]},
            2.5,
            {"ranges": [[2.4, 2.6]]},
            "available",
        ),
        ({"type": "MCQ"}, None, None, "unsupported"),
        ({"type": "MCQ", "ans": ["E"]}, None, None, "unsupported"),
        ({"type": "NAT", "ans": True}, None, None, "unsupported"),
    ],
)
def test_answer_keys_map_to_rebuild_shapes(importer, question, answer, tolerance, status):
    key, _issues = importer.normalize_key(question)
    assert (key["answer"], key["tolerance"], key["answerStatus"]) == (answer, tolerance, status)
    assert ("choices" in key and key["choices"] is None) == (question["type"] == "NAT")


def test_source_quirks_are_reported(importer):
    _key, issues = importer.normalize_key({"type": "MCQ", "type_orig": "NAT", "ans": ["A", "B"]})
    assert any("type" in i for i in issues) and any("accepts 2" in i for i in issues)
    _key, issues = importer.normalize_key({"type": "NAT", "ans": 9, "rng": [1, 2]})
    assert any("outside" in i for i in issues)


def test_gate_marking_rules_replace_source_penalties(importer):
    assert importer.gate_marks({"type": "MCQ", "pos": 2.0, "neg": 0.66}) == (2, [])
    assert importer.gate_marks({"type": "MCQ", "pos": 2.0, "neg": 0.67}) == (2, [])
    assert importer.gate_marks({"type": "MCQ", "pos": 1.0, "neg": 0.33}) == (1, [])
    marks, issues = importer.gate_marks({"type": "MCQ", "pos": 1.0, "neg": 0})
    assert marks == 1 and "GATE rule" in issues[0]
    marks, issues = importer.gate_marks({"type": "MSQ", "pos": 2.0, "neg": 0.66})
    assert marks == 2 and "no penalty" in issues[0]
    assert importer.gate_marks({"type": "NAT", "pos": 3.0, "neg": 0})[0] is None


@pytest.mark.parametrize(
    ("series", "title", "short"),
    [
        (
            "go",
            "GO CLASSES CS TEST SERIES 2026 | GRAPH THEORY | TOPIC WISE TEST 9",
            "Graph Theory · Topic Wise Test 9",
        ),
        (
            "go",
            "GO CLASSES CS 2026 | ALL INDIA MOCK TEST 9 (SET 2)",
            "All India Mock Test 9 (Set 2)",
        ),
        ("zeal", "TEST ID - 99 [TOC TEST - 7] - 2026", "TOC Test 7 · #99"),
        ("zeal", "TEST ID - 98 - [ROUND 3 DL + COA] - 2026", "Round 3 DL + COA · #98"),
        (
            "me",
            "TOPICWISE TEST-40 PART SYLLABUS GATE 2026 CS THEORY OF COMPUTATION-3",
            "Topicwise Test 40 · Theory of Computation 3",
        ),
        ("me", "EXPERT LEVEL TEST-9 FULL SYLLABUS GATE 2026 CS", "Expert Level Test 9"),
        ("pw", "SWT 99 : OPERATING SYSTEM", "SWT 99 · Operating System"),
    ],
)
def test_titles_drop_institute_boilerplate(importer, series, title, short):
    assert importer.short_title(series, title) == short


def test_focus_subjects_name_what_a_test_is_about(importer):
    assert importer.focus_subjects("Discrete Mathematics") == ["discrete-mathematics"]
    assert importer.focus_subjects("Data Structures And Algorithms") == [
        "data-structure",
        "algorithms",
    ]
    assert importer.focus_subjects("CO And Architecture") == ["coa"]
    assert importer.focus_subjects("Mock GATE") == []


def test_subject_scope(importer):
    assert importer.subject_scope("General Aptitude", "Algorithms") == (["general-aptitude"], True)
    assert importer.subject_scope("Technical", "Co And Architecture") == (["coa"], True)
    assert importer.subject_scope("Technical", "Database") == (["databases"], True)
    scope, named = importer.subject_scope("Technical", "Mock GATE")
    assert not named and "general-aptitude" not in scope and "other-optional" not in scope


def test_bank_hash_matches_the_backend_version_suffix(importer):
    value = {"books": [{"slug": "local-test-series-x", "questions": [{"answer": 2.5, "t": "é"}]}]}
    assert importer.canonical_hash(value) == pyq_catalog.canonical_hash(value)


def test_similarity_and_votes_are_deterministic(importer):
    docs = [importer.tokens(t) for t in ("deadlock banker safe state", "tcp window congestion")]
    index = importer.TfidfIndex(docs, df_cap=1.0)
    same = index.scores(index.vector(importer.tokens("Deadlock: banker's safe state")))
    assert same[0] == pytest.approx(1.0) and 1 not in same
    reordered = index.scores(index.vector(importer.tokens("banker deadlock safe state")))
    assert 0 < reordered[0] < 1  # same words, different bigrams
    votes = {("os", "b-topic"): 0.5, ("os", "a-topic"): 0.5}
    assert importer.pick_topic(votes, ["os"]) == ("os", "a-topic", 0.5)


def make_db(path: Path, sessions: list[tuple[str, str, str]]) -> None:
    connection = sqlite3.connect(path)
    connection.execute(
        "create table records (external_id text, collection text, data text, deleted_at text)"
    )
    for uid, status, version in sessions:
        data = json.dumps({"status": status, "bank_version": version})
        connection.execute("insert into records values (?, 'pyq_sessions', ?, null)", (uid, data))
    connection.commit()
    connection.close()


def test_session_guard_counts_only_sessions_on_the_current_bank(importer, tmp_path):
    bank = tmp_path / "test-series-bank.json"
    bank.write_text(json.dumps({"books": []}))
    current = importer.current_bank_version(bank, "base-v2")
    make_db(
        tmp_path / "rebuild.db",
        [
            ("live", "paused", current),
            ("stale", "paused", current.replace("base-v2", "base-v1")),
            ("done", "completed", current),
        ],
    )
    assert importer.sessions_pinned_to_current_bank(tmp_path / "rebuild.db", bank, "base-v2") == [
        "live"
    ]
    suffix_only = importer.sessions_pinned_to_current_bank(tmp_path / "rebuild.db", bank, None)
    assert suffix_only == ["live", "stale"]


def synthetic_source(root: Path) -> Path:
    folder = root / "data" / "go" / "algorithms-topic-wise-test-99"
    folder.mkdir(parents=True)
    meta = {
        "series": "go",
        "id": folder.name,
        "title": "GO CLASSES CS TEST SERIES 2026 | ALGORITHMS | TOPIC WISE TEST 99",
        "group": "Topic Wise",
        "subject": "Algorithms",
        "duration": 10,
        "max_marks": 3.0,
        "total_q": 2,
        "has_key": True,
        "has_solutions": True,
        "computed_marks": 3.0,
        "questions": [
            {
                "n": 1,
                "label": 1,
                "section": "Technical",
                "type": "MCQ",
                "pos": 1.0,
                "neg": 0.33,
                "ans": ["B"],
                "sol": True,
            },
            {
                "n": 2,
                "label": 2,
                "section": "Technical",
                "type": "NAT",
                "pos": 2.0,
                "neg": 0.0,
                "ans": 2.5,
                "rng": [2.4, 2.6],
            },
        ],
    }
    (folder / "meta.json").write_text(json.dumps(meta))
    for name in ("q001.png", "q002.png", "s001.png"):
        (folder / name).write_bytes(PNG)
    return root


def test_import_writes_playable_books_and_is_idempotent(importer, tmp_path, monkeypatch):
    monkeypatch.setattr(importer, "local_request", lambda *a, **k: (_ for _ in ()).throw(OSError()))
    source = synthetic_source(tmp_path / "portal")
    data = tmp_path / "data"
    data.mkdir()
    make_db(data / "rebuild.db", [])
    kept = {
        "slug": "local-test-series-own",
        "label": "Own",
        "questions": [
            {
                **pyq_catalog_question(),
                "id": "local-test-series-own:q1",
                "bookSlug": "local-test-series-own",
            }
        ],
    }
    (data / "test-series-bank.json").write_text(json.dumps({"books": [kept]}))
    args = ["--source", str(source), "--data-dir", str(data), "--skip-ocr"]

    assert importer.main([*args, "--dry-run"]) == 0
    assert not (data / "test-series").exists()

    assert importer.main(args) == 0
    bank = json.loads((data / "test-series-bank.json").read_text())
    assert [b["slug"] for b in bank["books"]] == ["local-test-series-own", "local-test-series-go"]
    first, second = bank["books"][1]["questions"]
    assert first["id"] == "local-test-series-go:algorithms-topic-wise-test-99:q001"
    assert (first["answer"], first["marks"], first["subjectSlug"]) == ("B", 1, "algorithms")
    assert 'width="911" height="171"' in first["html"]
    assert first["answerSource"]["solutionImage"].endswith("/s001.png")
    assert second["tolerance"] == {"ranges": [[2.4, 2.6]]} and "choices" not in second
    assert second["answerSource"]["solutionImage"] is None
    index = json.loads((data / "test-series" / "tests.json").read_text())
    test = index["tests"][0]
    assert test["key"] == "go/algorithms-topic-wise-test-99" and test["kind"] == "topic"
    assert test["questionUids"] == [first["id"], second["id"]] and test["maxMarks"] == 3
    assets = data / "test-series" / "assets" / "go" / "algorithms-topic-wise-test-99"
    assert sorted(p.name for p in assets.iterdir()) == ["q001.png", "q002.png", "s001.png"]

    manifest = {"bankVersion": "v", "books": [], "subjects": [], "benchmarkPapers": []}
    questions = []
    merged = merge_local_test_bank(manifest, questions, bank)
    catalog = pyq_catalog.build_catalog(manifest=merged, questions=questions, conflicting_ids=set())
    assert (
        catalog.by_uid[first["id"]].practice_ready and catalog.by_uid[second["id"]].practice_ready
    )

    before = (data / "test-series-bank.json").stat().st_mtime_ns
    assert importer.main(args) == 0
    assert (data / "test-series-bank.json").stat().st_mtime_ns == before
    assert not list((data / "backups").glob("*.json"))[1:]  # one backup, from the first write


def pyq_catalog_question():
    from tests.test_pyq_catalog import sample_question

    return sample_question(set=None, sourceUrl="", answerSource={"kind": "user-screenshot-key"})
