import copy
import json

from app.services.local_test_bank import local_test_bank_path, merge_local_test_bank
from app.services import pyq_catalog
from tests.test_pyq_catalog import sample_question


def test_local_file_is_never_read_in_hosted_mode(monkeypatch, tmp_path):
    monkeypatch.setenv("REBUILD_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("ENVIRONMENT", "production")
    assert local_test_bank_path() is None
    monkeypatch.setenv("ENVIRONMENT", "local")
    assert local_test_bank_path() == tmp_path / "test-series-bank.json"


def test_private_book_is_separate_from_official_metadata():
    official = sample_question()
    imported = sample_question(id="local:1", bookSlug="local-test-series-example")
    manifest = {
        "bankVersion": "test", "books": [{"slug": "gate-cse", "count": 1}],
        "subjects": [{"slug": "algorithms", "count": 1, "topics": [{"slug": "sorting", "count": 1}]}],
        "benchmarkPapers": [{"questionUids": [official["id"]]}],
    }
    original = copy.deepcopy(manifest)
    questions = [official]
    merged = merge_local_test_bank(manifest, questions, {"books": [
        {"slug": "local-test-series-example", "label": "Example", "questions": [imported]}
    ]})
    assert manifest == original
    assert merged["books"][0]["count"] == 1
    assert merged["books"][1]["sourceClass"] == "user-import"
    assert merged["subjects"][0]["count"] == 2
    assert merged["benchmarkPapers"] == original["benchmarkPapers"]
    assert len(questions) == merged["questionCount"] == 2


def test_local_catalog_reloads_when_private_bank_changes(monkeypatch, tmp_path):
    monkeypatch.setenv("ENVIRONMENT", "local")
    monkeypatch.setenv("REBUILD_DATA_DIR", str(tmp_path))
    monkeypatch.setattr(pyq_catalog, "_CACHED", None)
    monkeypatch.setattr(pyq_catalog, "_LOCAL_STAMP", None)
    before = pyq_catalog.load_catalog()
    imported = sample_question(id="local:reload", bookSlug="local-test-series-reload")
    (tmp_path / "test-series-bank.json").write_text(json.dumps({"books": [
        {"slug": "local-test-series-reload", "label": "Reload", "questions": [imported]}
    ]}))
    after = pyq_catalog.load_catalog()
    assert after.version != before.version
    assert after.question_count == before.question_count + 1
    assert after.by_uid["local:reload"].book_slug == "local-test-series-reload"
    assert pyq_catalog.load_catalog() is after


def local_question(**overrides):
    question = sample_question(
        id="local-test-series-demo:t1:q001",
        bookSlug="local-test-series-demo",
        set=None,
        paperLabel="Demo Series · Topic Test 1",
        html='<p><img src="/v1/test-series/assets/demo/t1/q001.png" alt="Question 1"></p>',
        sourceUrl="",
        answerSource={"kind": "test-series-key", "verified": False},
    )
    question.update(overrides)
    return question


def test_local_question_admission_needs_a_gradeable_key():
    from app.services.local_test_bank import local_question_practice_ready as ready

    assert ready(local_question())
    assert ready(local_question(type="MSQ", answer=["A", "C"]))
    assert ready(local_question(type="NAT", choices=None, answer=2.5))
    assert ready(local_question(marks=2, wrongAnswerPenaltyThirds=2))
    assert not ready(sample_question())  # official books never use this path
    assert not ready(local_question(answerStatus="unsupported", answer=None))
    assert not ready(local_question(marks=3))
    assert not ready(local_question(wrongAnswerPenaltyThirds=4))
    assert not ready(local_question(html="  "))
    assert not ready(local_question(answer="E"))
    assert not ready(local_question(type="MSQ", answer="A"))
    assert not ready(local_question(type="NAT", choices=None, answer="2.5"))
    assert not ready(local_question(type="NAT", choices=None, answer=float("nan")))


def test_local_books_are_playable_while_official_stays_verified_only():
    official = sample_question()
    local = local_question(marks=2, wrongAnswerPenaltyThirds=2)
    bank = pyq_catalog.build_catalog(
        manifest={"bankVersion": "v1"}, questions=[official, local], conflicting_ids=set()
    )
    assert bank.by_uid[official["id"]].practice_ready is False
    playable = bank.by_uid[local["id"]]
    assert playable.practice_ready and playable.practice_html == local["html"]
    payload = pyq_catalog.question_payload(playable)
    assert payload["practiceReady"] and payload["wrongAnswerPenaltyThirds"] == 2
    assert payload["html"] == local["html"] and payload["number"] == "1"


def test_transfers_never_draw_from_test_series(monkeypatch):
    from tests.test_pyq_catalog import install_catalog

    source = sample_question(id="gate:test:source", html="<p>Source</p>")
    coaching = local_question(html="<p>Coaching</p>")
    install_catalog(monkeypatch, [source, coaching])
    bank = pyq_catalog.load_catalog()
    assert pyq_catalog.transfer_candidate(bank.by_uid[source["id"]], excluded_uids=set()) is None
    official = sample_question(id="gate:test:other", html="<p>Other</p>")
    install_catalog(monkeypatch, [source, coaching, official])
    bank = pyq_catalog.load_catalog()
    picked = pyq_catalog.transfer_candidate(bank.by_uid[source["id"]], excluded_uids=set())
    assert picked is not None and picked.question_uid == official["id"]


def test_local_books_keep_their_own_description():
    from app.services.pyq_verification import practice_manifest

    manifest = {
        "bankVersion": "v1",
        "books": [],
        "subjects": [],
        "benchmarkPapers": [],
    }
    questions = []
    merged = merge_local_test_bank(
        manifest,
        questions,
        {
            "books": [
                {
                    "slug": "local-test-series-demo",
                    "label": "Demo Series",
                    "shortLabel": "Demo",
                    "description": "Imported demo tests.",
                    "source": "x" * 301,
                    "playAs": "tests",
                    "questions": [local_question()],
                }
            ]
        },
    )
    book = merged["books"][0]
    assert (book["shortLabel"], book["description"]) == ("Demo", "Imported demo tests.")
    assert book["source"] == "Local test screenshots"
    assert book["playAs"] == "tests"
    other = merge_local_test_bank(
        manifest,
        [],
        {"books": [{"slug": "local-test-series-x", "label": "X", "playAs": "book",
                    "questions": [local_question(id="x:1", bookSlug="local-test-series-x")]}]},
    )
    assert "playAs" not in other["books"][0]
    bank = pyq_catalog.build_catalog(manifest=merged, questions=questions, conflicting_ids=set())
    served = practice_manifest(bank)
    assert served["books"][0]["description"] == "Imported demo tests."
    assert served["practiceQuestionUids"] == [local_question()["id"]]


def test_test_series_folder_is_local_only(monkeypatch, tmp_path):
    from app.services.local_test_bank import local_test_series_dir

    monkeypatch.setenv("REBUILD_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("ENVIRONMENT", "production")
    assert local_test_series_dir() is None
    monkeypatch.setenv("ENVIRONMENT", "local")
    assert local_test_series_dir() == tmp_path / "test-series"
