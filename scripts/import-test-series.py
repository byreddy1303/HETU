#!/usr/bin/env python3
"""Import Gate Portal coaching tests into rebuild's LOCAL test-series bank.

Python standard library only. Nothing is uploaded: images are cloned into the
desktop data folder, OCR runs on-device through Apple Vision
(``scripts/test-series-ocr.swift``), and topics are inferred offline from
rebuild's labelled official bank.

    python3 scripts/import-test-series.py --source "<Gate Portal folder>" \
        [--data-dir DIR] [--dry-run] [--skip-ocr] [--force] [--retag]

Writes (never into git):
  <data>/test-series-bank.json            books merged with any existing local books
  <data>/test-series/tests.json           test index served by /v1/test-series/tests
  <data>/test-series/import-report.json   counts, anomalies, tagging and duplicate checks
  <data>/test-series/assets/...           question and solution images (APFS clones)
  <data>/test-series/ocr-cache.json       OCR text keyed by image sha256

The bank file is deterministic: rebuild pins exam sessions to a hash of it, so a
re-run with unchanged inputs leaves it byte-for-byte alone, and existing topic
tags are kept unless --retag is given.
"""

from __future__ import annotations

import argparse
import ctypes
import ctypes.util
import hashlib
import html as html_lib
import json
import math
import os
import re
import shutil
import sqlite3
import subprocess
import sys
import threading
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from datetime import UTC, datetime
from itertools import pairwise
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
BANK_DIR = REPO / "backends" / "python" / "app" / "data" / "pyq"
OCR_SOURCE = REPO / "scripts" / "test-series-ocr.swift"
API = "http://127.0.0.1:8765"

SERIES_ORDER = ("go", "me", "pw", "zeal")
SERIES_LABELS = {"go": "GO Classes", "me": "MADE EASY", "pw": "PW", "zeal": "Zeal"}
BOOK_PREFIX = "local-test-series-"
BOOK_SLUGS = {series: f"{BOOK_PREFIX}{series}" for series in SERIES_ORDER}
QUESTION_YEAR = 2026
OCR_ENGINE = "apple-vision-accurate-v1"

# PW's PYQ papers duplicate rebuild's official bank; they are only used to calibrate
# the duplicate detector.
EXCLUDED_TEST = re.compile(r"^gate-pyq-test-")
RESERVED_UNTIL = "2027-01-01"
RESERVED = {
    "go": {"all-india-mock-test-5-set-1", "all-india-mock-test-5-set-2", "all-india-mock-test-6"},
    "me": {"mock-level-test-3-full-syllabus-gate-2026-cs", "mock-level-test-4-full-syllabus-gate-2026-cs"},
    "pw": {"gbg-09-complete-gate-syllabus", "gbg-11-complete-gate-syllabus"},
    "zeal": {"test-id-76-aimt-3-2026", "test-id-80-aimt-4-2026", "test-id-79-mock-12-2026"},
}

GA = "general-aptitude"
TECHNICAL = (
    "discrete-mathematics", "engineering-mathematics", "digital-logic", "coa", "c-programming",
    "data-structure", "algorithms", "theory-of-computation", "compiler-design",
    "operating-systems", "databases", "computer-networks",
)
SUBJECT_ORDER = (GA, *TECHNICAL)
SUBJECT_SCOPE = {
    "algorithms": ["algorithms"],
    "c programming": ["c-programming"],
    "c-programming": ["c-programming"],
    "co and architecture": ["coa"],
    "computer organization and architecture": ["coa"],
    "compiler design": ["compiler-design"],
    "computer networks": ["computer-networks"],
    "data structures": ["data-structure"],
    "data structures and algorithms": ["data-structure", "algorithms"],
    "programming and data structures": ["c-programming", "data-structure"],
    "database": ["databases"],
    "databases": ["databases"],
    "digital logic": ["digital-logic"],
    "discrete mathematics": ["discrete-mathematics", "engineering-mathematics"],
    "engineering mathematics": ["engineering-mathematics", "discrete-mathematics"],
    "general aptitude": [GA],
    "operating system": ["operating-systems"],
    "operating systems": ["operating-systems"],
    "theory of computation": ["theory-of-computation"],
}

ACRONYMS = {
    "GATE", "AIMT", "DM", "DSA", "OS", "CN", "TOC", "COA", "DL", "DBMS", "CD", "GBG", "SWT",
    "TWT", "MST", "CS", "CO", "PYQ", "IP", "DA", "II", "III", "IV",
}
SMALL_WORDS = {"and", "of", "the", "in", "for", "with", "to", "on"}

STOPWORDS = frozenset("""
about above after again against all also among and any are because been before being below
between both but can cannot consider considered could does doing done each either following
for from given has have having here how into its itself just let may might more most must
not now of off once only other our out over own same shall should since some such than
that the their them then there these they this those through under until upon very was
were what when where whether which while who whom why will with would you your yes true
false correct incorrect statement statements option options answer choose select below
above figure shown show find value number
""".split())

TOP_K = 10
WEAK_SIMILARITY = 0.08
FULL_CONFIDENCE_SIMILARITY = 0.3
DF_CAP = 0.25
TEST_PRIOR_WEIGHT = 0.5
MIN_DUPLICATE_TOKENS = 8
LATEX_COMMAND = re.compile(r"\\[A-Za-z]+")
WORD = re.compile(r"[a-z][a-z0-9]+")
TAG = re.compile(r"<[^>]+>")


# --------------------------------------------------------------------------- utilities
def canonical_hash(value) -> str:
    """Mirror app.services.pyq_catalog.canonical_hash (the bankVersion suffix)."""
    encoded = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(encoded.encode()).hexdigest()


def file_sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def write_json_atomic(path: Path, value, *, compact: bool = False) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(f".{path.name}.tmp-{os.getpid()}")
    text = (json.dumps(value, ensure_ascii=False, separators=(",", ":")) if compact
            else json.dumps(value, ensure_ascii=False, indent=1))
    tmp.write_text(text + "\n")
    os.replace(tmp, path)


def png_size(path: Path) -> tuple[int, int] | None:
    with path.open("rb") as handle:
        header = handle.read(24)
    if len(header) < 24 or header[:8] != b"\x89PNG\r\n\x1a\n" or header[12:16] != b"IHDR":
        return None
    return int.from_bytes(header[16:20], "big"), int.from_bytes(header[20:24], "big")


def local_request(path: str, timeout: float = 5):
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))  # stay on loopback
    with opener.open(urllib.request.Request(API + path), timeout=timeout) as response:
        return json.load(response)


# --------------------------------------------------------------------------- normalization
def title_case(text: str) -> str:
    def word(match: re.Match) -> str:
        token = match.group(0)
        if token.upper() in ACRONYMS:
            return token.upper()
        lower = token.lower()
        if lower in SMALL_WORDS and match.start() > 0:
            return lower
        return lower[:1].upper() + lower[1:]

    return re.sub(r"[A-Za-z]+", word, re.sub(r"\s+", " ", text).strip())


def short_title(series: str, title: str) -> str:
    """Drop institute boilerplate and normalize casing for display."""
    raw = re.sub(r"\s+", " ", title).strip()
    if series == "go":
        parts = [p.strip() for p in raw.split("|") if p.strip() and "GO CLASSES" not in p.upper()]
        return " · ".join(title_case(p) for p in parts) or title_case(raw)
    if series == "zeal":
        match = re.search(r"TEST ID\s*-\s*(\d+)\s*-?\s*\[\s*(.*?)\s*\]", raw, re.I)
        if not match:
            return title_case(raw)
        inner = _tidy_dashes(re.sub(r"[-\s]*\b20\d\d\b[-\s]*", " ", match.group(2)))
        return f"{title_case(inner)} · #{int(match.group(1))}"
    if series == "me":
        head, tail = _split_me(raw)
        head, tail = _tidy_dashes(head), _tidy_dashes(tail)
        return " · ".join(title_case(p) for p in (head, tail) if p)
    if series == "pw":
        code, sep, rest = raw.partition(":")
        return f"{title_case(code)} · {title_case(rest)}" if sep and rest.strip() else title_case(raw)
    return title_case(raw)


def _tidy_dashes(text: str) -> str:
    """'TEST - 1', 'TEST-1', 'TEST - FULL', 'ARCHITECTURE1' → spaced words."""
    text = re.sub(r"\s*-\s*(?=\d)|\s+-\s+", " ", text)
    text = re.sub(r"(?<=[A-Za-z]{3})(\d+)$", r" \1", text.strip())
    return re.sub(r"\s+", " ", text).strip(" -")


def _split_me(raw: str) -> tuple[str, str]:
    """'<kind> TEST-n PART|FULL SYLLABUS GATE 2026 CS <subject>' → (kind/number, subject)."""
    parts = re.split(r"\s*\b(?:PART|FULL)\s+SYLLABUS\s+GATE\s+20\d\d\s+CS\b\s*", raw, maxsplit=1, flags=re.I)
    return parts[0], parts[1] if len(parts) > 1 else ""


def subject_scope(section: str, subject: str) -> tuple[list[str], bool]:
    """Allowed bank subjects for a question, and whether the test named them."""
    if section == "General Aptitude":
        return [GA], True
    scope = SUBJECT_SCOPE.get(re.sub(r"\s+", " ", subject).strip().lower())
    return (list(scope), True) if scope else (list(TECHNICAL), False)


COMBINED_SUBJECTS = frozenset(
    {"data structures and algorithms", "programming and data structures"}
)


def focus_subjects(subject: str) -> list[str]:
    """Subjects a test is *about*, for filtering; empty for mixed papers and mocks.

    Scopes like Discrete Mathematics also admit Engineering Mathematics for
    tagging, but the test is still a Discrete Mathematics test.
    """
    name = re.sub(r"\s+", " ", subject).strip().lower()
    scope = SUBJECT_SCOPE.get(name)
    if not scope:
        return []
    # Only a combined name ("Data Structures And Algorithms") is about every
    # subject in its scope; a single subject's scope adds related subjects.
    return list(scope) if name in COMBINED_SUBJECTS else scope[:1]


def gate_marks(question: dict) -> tuple[int | None, list[str]]:
    """GATE marks; penalties are always derived (MCQ thirds, MSQ/NAT none)."""
    pos, neg, kind = question.get("pos"), question.get("neg") or 0, question.get("type")
    if pos not in (1, 2):
        return None, [f"unsupported marks {pos!r}"]
    marks = int(pos)
    issues = []
    if kind == "MCQ" and abs(float(neg) - marks / 3) > 0.011:
        issues.append(f"source penalty {neg:g} for a {marks}-mark MCQ; GATE rule (-{marks}/3) applied")
    if kind in ("MSQ", "NAT") and float(neg) != 0:
        issues.append(f"source penalty {neg:g} on {kind}; GATE rule (no penalty) applied")
    return marks, issues


def normalize_key(question: dict) -> tuple[dict, list[str]]:
    """Map a Gate Portal key onto rebuild's answer/tolerance shape."""
    kind = question.get("type")
    issues = []
    if question.get("type_orig") and question["type_orig"] != kind:
        issues.append(f"source changed type from {question['type_orig']} to {kind}")
    out = {
        "type": kind,
        "choices": ["A", "B", "C", "D"] if kind in ("MCQ", "MSQ") else None,
        "answer": None,
        "tolerance": None,
        "answerStatus": "unsupported",
    }
    ans = question.get("ans")
    if kind not in ("MCQ", "MSQ", "NAT"):
        return out, issues + [f"unsupported type {kind!r}"]
    if ans is None or ans == [] or ans == "":
        return out, issues + ["missing answer key"]
    if kind in ("MCQ", "MSQ"):
        values = ans if isinstance(ans, list) else [ans]
        letters = sorted({str(v).strip().upper() for v in values})
        if not letters or any(letter not in out["choices"] for letter in letters):
            return out, issues + [f"unreadable key {ans!r}"]
        if kind == "MCQ":
            out["answer"] = letters[0] if len(letters) == 1 else letters
            if len(letters) > 1:
                issues.append(f"MCQ key accepts {len(letters)} options ({','.join(letters)})")
        else:
            out["answer"] = letters
    else:
        if isinstance(ans, bool) or not isinstance(ans, (int, float)) or not math.isfinite(ans):
            return out, issues + [f"unreadable NAT key {ans!r}"]
        out["answer"] = ans
        rng = question.get("rng")
        if isinstance(rng, list) and len(rng) == 2 and all(isinstance(v, (int, float)) for v in rng):
            low, high = float(rng[0]), float(rng[1])
            if low < high:
                out["tolerance"] = {"ranges": [[rng[0], rng[1]]]}
                if not low <= float(ans) <= high:
                    issues.append(f"NAT key {ans:g} lies outside its range {low:g}–{high:g}")
            elif low != float(ans):
                issues.append(f"NAT range {low:g} differs from key {ans:g}; key used")
    out["answerStatus"] = "available"
    return out, issues


# --------------------------------------------------------------------------- text index
def tokens(text: str) -> list[str]:
    words = [w for w in WORD.findall(LATEX_COMMAND.sub(" ", text.lower())) if len(w) > 2 and w not in STOPWORDS]
    return words + [f"{a}_{b}" for a, b in pairwise(words)]


def html_text(fragment: str) -> str:
    return html_lib.unescape(TAG.sub(" ", fragment or ""))


class TfidfIndex:
    """Sublinear TF-IDF with an inverted index; common features skip postings only."""

    def __init__(self, documents: list[list[str]], df_cap: float = DF_CAP):
        self.size = len(documents)
        df: Counter[str] = Counter()
        for doc in documents:
            df.update(set(doc))
        self.idf = {term: math.log((self.size + 1) / (count + 1)) + 1 for term, count in df.items()}
        self.unseen_idf = math.log(self.size + 1) + 1
        cap = df_cap * self.size
        self.postings: dict[str, list[tuple[int, float]]] = defaultdict(list)
        self.lengths = []
        for index, doc in enumerate(documents):
            vector = self.vector(doc)
            self.lengths.append(len(doc))
            for term, weight in vector.items():
                if df[term] <= cap:
                    self.postings[term].append((index, weight))

    def vector(self, doc: list[str]) -> dict[str, float]:
        counts = Counter(doc)
        weights = {t: (1 + math.log(c)) * self.idf.get(t, self.unseen_idf) for t, c in counts.items()}
        norm = math.sqrt(sum(w * w for w in weights.values()))
        return {t: w / norm for t, w in weights.items()} if norm else {}

    def scores(self, vector: dict[str, float], skip: int | None = None) -> dict[int, float]:
        result: dict[int, float] = defaultdict(float)
        for term, weight in vector.items():
            for doc, doc_weight in self.postings.get(term, ()):
                result[doc] += weight * doc_weight
        if skip is not None:
            result.pop(skip, None)
        return result


class OfficialBank:
    def __init__(self, bank_dir: Path = BANK_DIR):
        manifest = json.loads((bank_dir / "manifest.json").read_text())
        self.subject_labels = {s["slug"]: s["label"] for s in manifest["subjects"]}
        self.topic_labels = {(s["slug"], t["slug"]): t["label"] for s in manifest["subjects"] for t in s["topics"]}
        self.largest_topic = {
            s["slug"]: max(s["topics"], key=lambda t: (t["count"], t["slug"]))["slug"] for s in manifest["subjects"]
        }
        rows = []
        for subject in manifest["subjects"]:
            if subject["slug"] not in SUBJECT_ORDER:
                continue
            payload = json.loads((bank_dir / "subjects" / Path(subject["file"]).name).read_text())
            rows.extend(payload["questions"])
        rows.sort(key=lambda q: q["id"])
        self.questions = rows
        self.by_id = {q["id"]: q for q in rows}
        self.docs = [tokens(html_text(q["html"])) for q in rows]
        self.index = TfidfIndex(self.docs)

    def topic_label(self, subject: str, topic: str) -> str:
        return self.topic_labels.get((subject, topic), topic.replace("-", " ").title())


def topic_votes(bank: OfficialBank, scores: dict[int, float], allowed: list[str]) -> tuple[list, dict]:
    """Top neighbours in scope and normalized (subject, topic) vote shares."""
    allowed_set = set(allowed)
    hits = sorted(
        ((sim, bank.questions[doc]["id"], doc) for doc, sim in scores.items()
         if sim > 0 and bank.questions[doc]["subjectSlug"] in allowed_set),
        key=lambda hit: (-hit[0], hit[1]),
    )[:TOP_K]
    votes: dict[tuple[str, str], float] = defaultdict(float)
    for sim, _uid, doc in hits:
        question = bank.questions[doc]
        votes[(question["subjectSlug"], question["topicSlug"])] += sim
    total = sum(votes.values())
    return hits, ({key: value / total for key, value in votes.items()} if total else {})


def pick_topic(votes: dict, allowed: list[str]) -> tuple[str, str, float] | None:
    """Winning subject by summed vote, then the winning topic inside it."""
    if not votes:
        return None
    by_subject: dict[str, float] = defaultdict(float)
    for (subject, _topic), share in votes.items():
        by_subject[subject] += share
    order = {slug: i for i, slug in enumerate(allowed)}
    subject = min(by_subject, key=lambda s: (-by_subject[s], order.get(s, 99), s))
    topics = {t: v for (s, t), v in votes.items() if s == subject}
    topic = min(topics, key=lambda t: (-topics[t], t))
    return subject, topic, topics[topic] / by_subject[subject]


NUMBER = re.compile(r"(?<![a-z])\d+(?:\.\d+)?")


def same_numbers(ocr: str, official: str) -> bool:
    """Same wording AND the same numbers: an exact copy rather than a variant.

    Tokens ignore bare numbers, so coaching variants of a PYQ with changed
    values look identical to the text index.
    """
    first, second = set(NUMBER.findall(ocr.lower())), set(NUMBER.findall(official.lower()))
    if not first and not second:
        return True
    return len(first & second) / len(first | second) >= 0.8


def keys_disagree(item: dict, official: dict) -> bool:
    """Compare keys only where both are gradeable and of the same type."""
    if official.get("answerStatus") != "available" or official.get("type") != item["type"]:
        return False
    if item["type"] == "NAT":
        try:
            value = float(item["answer"])
            answers = official["answer"] if isinstance(official["answer"], list) else [official["answer"]]
            answers = [float(a) for a in answers]
        except (TypeError, ValueError):
            return False
        tolerance = official.get("tolerance") or {}
        ranges = tolerance.get("ranges")
        if ranges:
            return not any(float(low) - 1e-9 <= value <= float(high) + 1e-9 for low, high in ranges)
        slack = float(tolerance.get("abs") or 0) + 1e-9
        return not any(abs(value - a) <= slack for a in answers)
    def letters(value):
        return sorted({str(v).strip().upper() for v in (value if isinstance(value, list) else [value])})
    if item["type"] == "MCQ":
        return not set(letters(item["answer"])) & set(letters(official["answer"]))
    alternatives = official.get("answerAlternatives") or [official["answer"]]
    return all(letters(item["answer"]) != letters(a) for a in alternatives)


def leave_one_out_accuracy(bank: OfficialBank) -> dict:
    """Topic accuracy on the official bank itself, subject known."""
    total = correct = 0
    for doc, question in enumerate(bank.questions):
        if question["subjectSlug"] == GA or len(bank.docs[doc]) < 3:
            continue
        vector = bank.index.vector(bank.docs[doc])
        _hits, votes = topic_votes(bank, bank.index.scores(vector, skip=doc), [question["subjectSlug"]])
        choice = pick_topic(votes, [question["subjectSlug"]])
        total += 1
        correct += bool(choice and choice[1] == question["topicSlug"])
    return {"evaluated": total, "topicAccuracy": round(correct / total, 4) if total else None}


# --------------------------------------------------------------------------- assets and OCR
_LIBC = ctypes.CDLL(ctypes.util.find_library("c"), use_errno=True)
_CLONEFILE = getattr(_LIBC, "clonefile", None)


def place_asset(source: Path, target: Path) -> str:
    """APFS clone (no extra disk) when possible, else a plain copy."""
    if target.is_file() and target.stat().st_size == source.stat().st_size:
        return "kept"
    target.parent.mkdir(parents=True, exist_ok=True)
    tmp = target.with_name(f".{target.name}.tmp-{os.getpid()}")
    tmp.unlink(missing_ok=True)
    method = "copied"
    if _CLONEFILE is not None and _CLONEFILE(os.fsencode(source), os.fsencode(tmp), 0) == 0:
        method = "cloned"
    else:
        shutil.copyfile(source, tmp)
    os.replace(tmp, target)
    return method


def ensure_ocr_tool(tools_dir: Path) -> Path:
    digest = hashlib.sha256(OCR_SOURCE.read_bytes()).hexdigest()[:8]
    exe = tools_dir / f"test-series-ocr-{digest}"
    if exe.is_file():
        return exe
    swiftc = shutil.which("swiftc")
    if not swiftc:
        raise RuntimeError("swiftc was not found. Install the Xcode command line tools, or re-run with --skip-ocr.")
    tools_dir.mkdir(parents=True, exist_ok=True)
    tmp = exe.with_name(exe.name + f".tmp-{os.getpid()}")
    subprocess.run([swiftc, "-O", str(OCR_SOURCE), "-o", str(tmp)], check=True)
    os.replace(tmp, exe)
    return exe


def run_ocr(exe: Path, jobs: list[tuple[str, Path]], cache: dict, cache_path: Path) -> dict:
    """One warm Vision process; paths in on stdin, JSON lines out."""
    by_path = {str(path): digest for digest, path in jobs}
    stats = Counter()
    process = subprocess.Popen([str(exe)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, bufsize=1)

    def feed():
        try:
            for _digest, path in jobs:
                process.stdin.write(f"{path}\n")
        finally:
            process.stdin.close()

    writer = threading.Thread(target=feed, daemon=True)
    writer.start()
    for line in process.stdout:
        try:
            row = json.loads(line)
        except ValueError:
            stats["bad-output"] += 1
            continue
        digest = by_path.get(row.get("path"))
        if digest is None:
            continue
        if "text" in row:
            cache["items"][digest] = row["text"]
            stats["recognized"] += 1
        else:
            stats["errors"] += 1
        done = stats["recognized"] + stats["errors"]
        if done % 500 == 0:
            write_json_atomic(cache_path, cache, compact=True)
            print(f"  OCR {done}/{len(jobs)}", file=sys.stderr)
    writer.join()
    if process.wait() != 0:
        stats["exit-status"] = process.returncode
    write_json_atomic(cache_path, cache, compact=True)
    return dict(stats)


# --------------------------------------------------------------------------- sessions
def current_bank_version(bank_path: Path, base_version: str | None) -> str | None:
    """The bankVersion the backend serves for this file (None if the base is unknown)."""
    if base_version is None:
        return None
    if not bank_path.is_file():
        return base_version
    return f"{base_version}-local-{canonical_hash(json.loads(bank_path.read_text()))[:12]}"


def sessions_pinned_to_current_bank(db_path: Path, bank_path: Path, base_version: str | None) -> list[str]:
    """Active/paused PYQ sessions that a bank change would invalidate.

    Sessions already pinned to an older bank are stale regardless, so only the
    exact current version counts. Without a known base version, any session
    built on this bank file counts (conservative).
    """
    current = current_bank_version(bank_path, base_version)
    if current is not None:
        pinned = lambda version: version == current  # noqa: E731
    elif bank_path.is_file():
        suffix = "-local-" + canonical_hash(json.loads(bank_path.read_text()))[:12]
        pinned = lambda version: version.endswith(suffix)  # noqa: E731
    else:
        pinned = lambda version: "-local-" not in version  # noqa: E731
    connection = sqlite3.connect(db_path.resolve().as_uri() + "?mode=ro", uri=True)
    try:
        rows = connection.execute(
            "select external_id, json_extract(data, '$.bank_version') from records "
            "where collection = 'pyq_sessions' and deleted_at is null "
            "and json_extract(data, '$.status') in ('active', 'paused')"
        ).fetchall()
    finally:
        connection.close()
    return sorted(uid for uid, version in rows if isinstance(version, str) and pinned(version))


# --------------------------------------------------------------------------- import
def load_tests(source: Path) -> tuple[list[dict], list[dict], list[str]]:
    tests, calibration, problems = [], [], []
    for series in SERIES_ORDER:
        for meta_path in sorted((source / "data" / series).glob("*/meta.json")):
            meta = json.loads(meta_path.read_text())
            folder = meta_path.parent
            if meta.get("series") != series or meta.get("id") != folder.name:
                problems.append(f"{series}/{folder.name}: meta.json series/id do not match its folder")
                continue
            questions = sorted(meta.get("questions") or [], key=lambda q: q["n"])
            if len(questions) != meta.get("total_q") or [q["n"] for q in questions] != list(range(1, len(questions) + 1)):
                problems.append(f"{series}/{folder.name}: question count/numbering does not match total_q")
                continue
            missing = [q["n"] for q in questions if not (folder / f"q{q['n']:03d}.png").is_file()]
            if missing:
                problems.append(f"{series}/{folder.name}: missing question images {missing}")
                continue
            entry = {"series": series, "folder": folder, "meta": meta, "questions": questions}
            (calibration if series == "pw" and EXCLUDED_TEST.match(folder.name) else tests).append(entry)
    return tests, calibration, problems


def existing_bank(path: Path) -> dict:
    if not path.is_file():
        return {"books": []}
    data = json.loads(path.read_text())
    if not isinstance(data, dict) or not isinstance(data.get("books"), list):
        raise RuntimeError(f"{path} is not a test-series bank")
    return data


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--source", required=True, type=Path, help="Gate Portal folder (contains data/)")
    parser.add_argument("--data-dir", type=Path, help="rebuild data folder (default: $REBUILD_DATA_DIR or the macOS app folder)")
    parser.add_argument("--dry-run", action="store_true", help="write nothing; cached OCR only")
    parser.add_argument("--skip-ocr", action="store_true", help="tag by test subject only")
    parser.add_argument("--force", action="store_true", help="write even if a paused/active session uses the current bank")
    parser.add_argument("--retag", action="store_true", help="recompute topics for questions already in the bank")
    parser.add_argument("--duplicate-threshold", type=float, default=0.8)
    args = parser.parse_args(argv)

    data_dir = (args.data_dir or Path(os.environ.get("REBUILD_DATA_DIR") or
                Path.home() / "Library" / "Application Support" / "rebuild")).expanduser()
    db_path = data_dir / "rebuild.db"
    if not db_path.is_file():
        raise RuntimeError(f"No rebuild database at {db_path}; point --data-dir at the desktop data folder")
    try:
        health = local_request("/health/ready")
    except (OSError, ValueError, urllib.error.URLError):
        health = None
    if health is not None and health.get("checks", {}).get("storage") != "local":
        raise RuntimeError("The API on 127.0.0.1:8765 is not a local workspace; refusing to continue")
    base_version = None
    if health is not None:
        try:
            base_version = re.sub(r"-local-[0-9a-f]{12}$", "", local_request("/v1/pyq/manifest", timeout=30)["bankVersion"])
        except (OSError, ValueError, KeyError, TypeError, urllib.error.URLError):
            base_version = None

    source = args.source.expanduser()
    series_dir = data_dir / "test-series"
    bank_path = data_dir / "test-series-bank.json"
    cache_path = series_dir / "ocr-cache.json"
    tests, calibration_tests, load_problems = load_tests(source)
    if load_problems:
        raise RuntimeError("Source data problems:\n  " + "\n  ".join(load_problems))

    # Assets ------------------------------------------------------------------
    asset_stats = Counter()
    if not args.dry_run:
        for entry in tests:
            target_dir = series_dir / "assets" / entry["series"] / entry["folder"].name
            for question in entry["questions"]:
                for prefix in ("q", "s"):
                    image = entry["folder"] / f"{prefix}{question['n']:03d}.png"
                    if image.is_file():
                        asset_stats[place_asset(image, target_dir / image.name)] += 1

    # OCR ---------------------------------------------------------------------
    cache = {"engine": OCR_ENGINE, "items": {}}
    if cache_path.is_file():
        loaded = json.loads(cache_path.read_text())
        if loaded.get("engine") == OCR_ENGINE and isinstance(loaded.get("items"), dict):
            cache = loaded
    digests: dict[Path, str] = {}
    for entry in tests + calibration_tests:
        for question in entry["questions"]:
            image = entry["folder"] / f"q{question['n']:03d}.png"
            digests[image] = file_sha256(image)
    ocr_stats: dict = {"cached": sum(d in cache["items"] for d in digests.values())}
    if not args.skip_ocr and not args.dry_run:
        pending = sorted({d: p for p, d in digests.items() if d not in cache["items"]}.items(), key=lambda j: str(j[1]))
        if pending:
            print(f"OCR: {len(pending)} images (one Vision process)…", file=sys.stderr)
            ocr_stats.update(run_ocr(ensure_ocr_tool(series_dir / ".tools"), pending, cache, cache_path))
    ocr_text = {path: cache["items"].get(digest) for path, digest in digests.items()}
    ocr_stats["missing"] = sum(text is None for text in ocr_text.values())

    # Tagging -----------------------------------------------------------------
    bank = OfficialBank()
    old_bank = existing_bank(bank_path)
    old_questions = {q["id"]: q for b in old_bank["books"] if b.get("slug") in BOOK_SLUGS.values() for q in b["questions"]}
    rows = []  # one per imported question, before topic choice
    for entry in tests:
        series, folder, meta = entry["series"], entry["folder"], entry["meta"]
        for question in entry["questions"]:
            image = folder / f"q{question['n']:03d}.png"
            text = ocr_text.get(image) or ""
            doc = tokens(text)
            vector = bank.index.vector(doc) if doc else {}
            scores = bank.index.scores(vector) if vector else {}
            allowed, named = subject_scope(question.get("section", ""), meta.get("subject", ""))
            hits, votes = topic_votes(bank, scores, allowed) if allowed != [GA] else ([], {(GA, GA): 1.0})
            best_any = max(scores.items(), key=lambda item: (item[1], -item[0]), default=(None, 0.0))
            rows.append({
                "entry": entry, "question": question, "doc": doc, "allowed": allowed, "named": named,
                "hits": hits, "votes": votes, "best_any": best_any,
            })

    # Test-level prior for Topic Wise tests: most of a topic test shares one or two topics.
    prior_changes = 0
    by_test = defaultdict(list)
    for row in rows:
        by_test[id(row["entry"])].append(row)
    for test_rows in by_test.values():
        group = test_rows[0]["entry"]["meta"].get("group", "")
        own = {id(row): pick_topic(row["votes"], row["allowed"]) for row in test_rows}
        for row in test_rows:
            row["choice"], row["prior"] = own[id(row)], False
        if "Topic Wise" not in group:
            continue
        prior: dict[tuple[str, str], float] = defaultdict(float)
        for row in test_rows:
            for key, share in row["votes"].items():
                prior[key] += share
        total = sum(prior.values())
        if not total:
            continue
        for row in test_rows:
            if not row["votes"] or row["allowed"] == [GA]:
                continue
            combined = {key: row["votes"].get(key, 0.0) + TEST_PRIOR_WEIGHT * prior.get(key, 0.0) / total
                        for key in set(row["votes"]) | {k for k in prior if k[0] in row["allowed"]}}
            choice = pick_topic(combined, row["allowed"])
            if choice and own[id(row)] and choice[:2] != own[id(row)][:2]:
                row["choice"], row["prior"] = choice, True
                prior_changes += 1

    # Finalize topics, fallbacks, duplicates ---------------------------------
    basis_counts = Counter()
    duplicates, key_checks = [], []
    for test_rows in by_test.values():
        confident = Counter()
        for row in test_rows:
            choice = row["choice"]
            best = row["hits"][0][0] if row["hits"] else 0.0
            if row["allowed"] == [GA]:
                basis = "section" if row["question"].get("section") == "General Aptitude" else "test-subject"
                row["final"] = (GA, GA, 1.0, basis, best)
            elif choice:
                basis = "test-subject+nearest-official" if row["named"] else "nearest-official"
                if best < WEAK_SIMILARITY:
                    basis = "weak-match"
                confidence = choice[2] * min(1.0, best / FULL_CONFIDENCE_SIMILARITY)
                row["final"] = (choice[0], choice[1], confidence, basis, best)
                if confidence >= 0.3:
                    confident[(choice[0], choice[1])] += 1
            else:
                row["final"] = None
        for row in test_rows:
            if row["final"] is None:
                allowed = set(row["allowed"])
                common = sorted(((n, k) for k, n in confident.items() if k[0] in allowed), key=lambda x: (-x[0], x[1]))
                subject, topic = common[0][1] if common else (row["allowed"][0], bank.largest_topic[row["allowed"][0]])
                row["final"] = (subject, topic, 0.0, "fallback", 0.0)
            basis_counts[row["final"][3] + ("+test-prior" if row["prior"] else "")] += 1
            doc_index, sim = row["best_any"]
            row["duplicate"] = None
            if doc_index is not None and sim >= args.duplicate_threshold and len(row["doc"]) >= MIN_DUPLICATE_TOKENS:
                official = bank.questions[doc_index]
                row["duplicate"] = (official["id"], sim)

    # Near-duplicates across the imported series (same index method, OCR text).
    imported_index = TfidfIndex([row["doc"] for row in rows], df_cap=0.05)
    for index, row in enumerate(rows):
        row["near"] = []
        if len(row["doc"]) < MIN_DUPLICATE_TOKENS:
            continue
        scores = imported_index.scores(imported_index.vector(row["doc"]), skip=index)
        row["near"] = sorted(
            (other for other, sim in scores.items()
             if sim >= args.duplicate_threshold and rows[other]["entry"] is not row["entry"]
             and len(rows[other]["doc"]) >= MIN_DUPLICATE_TOKENS),
        )[:3]

    # Calibration: PW's PYQ papers should look like duplicates of the official bank.
    calibration = []
    for entry in calibration_tests:
        for question in entry["questions"]:
            doc = tokens(ocr_text.get(entry["folder"] / f"q{question['n']:03d}.png") or "")
            if len(doc) >= MIN_DUPLICATE_TOKENS:
                scores = bank.index.scores(bank.index.vector(doc))
                calibration.append(max(scores.values(), default=0.0))
    calibration.sort()

    def percentile(p: float):
        return round(calibration[min(len(calibration) - 1, int(p * len(calibration)))], 4) if calibration else None

    # Build books and the test index -----------------------------------------
    books = {series: [] for series in SERIES_ORDER}
    index_tests, anomalies, missing_keys, missing_solutions = [], [], [], []
    uid_of = {}
    for row in rows:
        entry, question = row["entry"], row["question"]
        uid_of[id(row)] = f"{BOOK_SLUGS[entry['series']]}:{entry['folder'].name}:q{question['n']:03d}"
    retained = 0
    for row in rows:
        entry, question = row["entry"], row["question"]
        series, folder, meta = entry["series"], entry["folder"], entry["meta"]
        uid = uid_of[id(row)]
        short = short_title(series, meta["title"])
        key, key_issues = normalize_key(question)
        marks, mark_issues = gate_marks(question)
        if marks is None:
            key["answerStatus"] = "unsupported"
        number = question["n"]
        asset_base = f"/v1/test-series/assets/{series}/{folder.name}"
        size = png_size(folder / f"q{number:03d}.png")
        dims = f' width="{size[0]}" height="{size[1]}"' if size else ""
        has_solution = (folder / f"s{number:03d}.png").is_file()
        subject, topic, confidence, basis, best = row["final"]
        inference = {
            "basis": basis + ("+test-prior" if row["prior"] else ""),
            "confidence": round(confidence, 4),
            "similarity": round(best, 4),
            "neighbours": [hit[1] for hit in row["hits"][:3]],
        }
        previous = old_questions.get(uid)
        if previous and not args.retag and previous.get("topicInference"):
            subject, topic = previous["subjectSlug"], previous["topicSlug"]
            inference = previous["topicInference"]
            retained += 1
        item = {
            "id": uid,
            "bookSlug": BOOK_SLUGS[series],
            "year": QUESTION_YEAR,
            "set": None,
            "number": str(number),
            "paperLabel": f"{SERIES_LABELS[series]} · {short}",
            "subject": bank.subject_labels[subject],
            "subjectSlug": subject,
            "topic": bank.topic_label(subject, topic),
            "topicSlug": topic,
            "subtopics": [topic, "test-series", series],
            "marks": marks,
            "type": key["type"],
            **({"choices": key["choices"]} if key["choices"] else {}),
            "answer": key["answer"],
            "tolerance": key["tolerance"],
            "answerStatus": key["answerStatus"],
            "html": (f'<p><img src="{html_lib.escape(asset_base)}/q{number:03d}.png" alt="Question {number}"'
                     f'{dims} class="ts-question-image"></p>'),
            "sourceUrl": "",
            "answerSource": {
                "kind": "test-series-key",
                "verified": False,
                "series": series,
                "testId": folder.name,
                "sourceRef": f"{SERIES_LABELS[series]} · {short} · Q{question['label']}",
                "solutionImage": f"{asset_base}/s{number:03d}.png" if has_solution else None,
            },
            "topicInference": inference,
        }
        if row["duplicate"]:
            official = bank.by_id[row["duplicate"][0]]
            exact = same_numbers(ocr_text.get(folder / f"q{number:03d}.png") or "", html_text(official["html"]))
            item["duplicateOfficialUid"] = official["id"]
            item["duplicateKind"] = "exact" if exact else "variant"
            duplicates.append({"uid": uid, "official": official["id"], "kind": item["duplicateKind"],
                               "similarity": round(row["duplicate"][1], 4)})
            if exact and key["answerStatus"] == "available" and keys_disagree(item, official):
                key_checks.append({"uid": uid, "official": official["id"], "sourceKey": item["answer"],
                                   "officialKey": official.get("answer"),
                                   "note": "same wording and numbers; options may be reordered, check by hand"})
        if row["near"]:
            item["nearDuplicateUids"] = sorted(uid_of[id(rows[other])] for other in row["near"])
        row["item"] = item
        row["issues"] = key_issues + mark_issues
        books[series].append(item)
        if key["answerStatus"] != "available":
            missing_keys.append(uid)
        if not has_solution:
            missing_solutions.append(uid)

    for test_rows in by_test.values():
        entry = test_rows[0]["entry"]
        series, folder, meta = entry["series"], entry["folder"], entry["meta"]
        playable = [row for row in test_rows if row["item"]["answerStatus"] == "available" and row["item"]["marks"]]
        test_anomalies = [f"Q{row['question']['n']}: {issue}" for row in test_rows for issue in row["issues"]]
        omitted = [{"number": row["question"]["n"], "reason": "; ".join(row["issues"]) or "not playable"}
                   for row in test_rows if row not in playable]
        source_marks = sum(row["item"]["marks"] or 0 for row in test_rows)
        full_length = len(test_rows) == 65
        if full_length and source_marks != 100:
            test_anomalies.append(f"full-length paper totals {source_marks} marks, not 100")
        if meta.get("max_marks") is not None and abs(float(meta["max_marks"]) - source_marks) > 0.01:
            test_anomalies.append(f"declared max marks {meta['max_marks']:g} differ from question total {source_marks}")
        sections: dict[str, list[str]] = {}
        for row in playable:
            sections.setdefault(row["question"].get("section") or "Technical", []).append(row["item"]["id"])
        group = meta.get("group") or ""
        kind = ("full-length" if full_length else "topic" if "Topic Wise" in group else "subject" if "Subject Wise" in group
                else "multi-subject" if "Multi Subject" in group else "demo" if "Demo" in group else "other")
        reserved = folder.name in RESERVED[series]
        subject_slugs = sorted({row["item"]["subjectSlug"] for row in playable}, key=SUBJECT_ORDER.index)
        short = short_title(series, meta["title"])
        index_tests.append({
            "key": f"{series}/{folder.name}",
            "series": series,
            "seriesLabel": SERIES_LABELS[series],
            "testId": folder.name,
            "title": meta["title"],
            "shortTitle": short,
            "group": group,
            "kind": kind,
            "subjectLabel": title_case(meta.get("subject") or ""),
            "subjectSlugs": subject_slugs,
            "focusSubjectSlugs": focus_subjects(meta.get("subject") or ""),
            "durationMin": meta.get("duration"),
            "questionCount": len(playable),
            "sourceQuestionCount": len(test_rows),
            "maxMarks": sum(row["item"]["marks"] for row in playable),
            "sourceMaxMarks": source_marks,
            "fullLength": full_length,
            "hasSolutions": any(row["item"]["answerSource"]["solutionImage"] for row in test_rows),
            "solutionCount": sum(bool(row["item"]["answerSource"]["solutionImage"]) for row in test_rows),
            "keyComplete": len(playable) == len(test_rows),
            "bookSlug": BOOK_SLUGS[series],
            "questionUids": [row["item"]["id"] for row in playable],
            "sections": [{"name": name, "questionUids": uids} for name, uids in sections.items()],
            "omittedQuestions": omitted,
            "anomalies": test_anomalies,
            "reserved": reserved,
            "reservedUntil": RESERVED_UNTIL if reserved else None,
        })
        if test_anomalies:
            anomalies.append({"key": f"{series}/{folder.name}", "issues": test_anomalies})

    found_reserved = {t["key"] for t in index_tests if t["reserved"]}
    expected_reserved = {f"{s}/{t}" for s, ids in RESERVED.items() for t in ids}
    reserved_missing = sorted(expected_reserved - found_reserved)
    if reserved_missing:
        print(f"Warning: reserved tests not found in the source: {reserved_missing}", file=sys.stderr)

    # Merge into the bank -----------------------------------------------------
    kept_books = [b for b in old_bank["books"] if b.get("slug") not in BOOK_SLUGS.values()]
    new_books = [
        {
            "slug": BOOK_SLUGS[series],
            "label": f"{SERIES_LABELS[series]} Test Series",
            "shortLabel": SERIES_LABELS[series],
            "description": (f"{SERIES_LABELS[series]} coaching tests imported from Gate Portal. "
                            "Answer keys are the institute's and are not independently verified."),
            "source": "Gate Portal (local import)",
            "playAs": "tests",
            "questions": books[series],
        }
        for series in SERIES_ORDER if books[series]
    ]
    new_bank = {**{k: v for k, v in old_bank.items() if k != "books"}, "books": kept_books + new_books}
    changed = not bank_path.is_file() or canonical_hash(old_bank) != canonical_hash(new_bank)
    blocking = sessions_pinned_to_current_bank(db_path, bank_path, base_version) if changed else []

    question_count = sum(len(b["questions"]) for b in new_books)
    report = {
        "generatedAt": datetime.now(UTC).isoformat(timespec="seconds"),
        "source": str(source),
        "dryRun": args.dry_run,
        "counts": {
            "tests": len(index_tests),
            "questions": question_count,
            "playable": sum(t["questionCount"] for t in index_tests),
            "byBook": {b["slug"]: len(b["questions"]) for b in new_books},
            "keptBooks": {b["slug"]: len(b["questions"]) for b in kept_books},
            "fullLength": sum(t["fullLength"] for t in index_tests),
        },
        "assets": dict(asset_stats),
        "ocr": ocr_stats,
        "missingKeys": missing_keys,
        "missingSolutions": {"count": len(missing_solutions),
                             "tests": sorted({u.split(":")[1] for u in missing_solutions})},
        "anomalies": anomalies,
        "anomalyQuestionCount": sum(len(row["issues"]) > 0 for row in rows),
        "tagging": {
            "basis": dict(sorted(basis_counts.items())),
            "topicWisePriorChanges": prior_changes,
            "retainedFromPreviousImport": retained,
            "officialLeaveOneOut": leave_one_out_accuracy(bank),
        },
        "duplicates": {
            "threshold": args.duplicate_threshold,
            "ofOfficial": duplicates,
            "exactCopies": sum(d["kind"] == "exact" for d in duplicates),
            "keyMismatchWithOfficial": key_checks,
            "acrossSeries": sum(bool(row["near"]) for row in rows),
            "calibrationPwPyq": {"questions": len(calibration), "p05": percentile(0.05), "p25": percentile(0.25),
                                 "median": percentile(0.5),
                                 "atOrAboveThreshold": sum(s >= args.duplicate_threshold for s in calibration)},
        },
        "reserved": sorted(found_reserved),
        "reservedMissing": reserved_missing,
        "bank": {"changed": changed, "baseVersion": base_version, "blockingSessions": blocking},
    }

    summary = {k: report[k] for k in ("counts", "assets", "ocr")}
    summary.update({
        "missingKeys": len(missing_keys), "missingSolutions": len(missing_solutions),
        "anomalyQuestions": report["anomalyQuestionCount"], "tagging": report["tagging"],
        "duplicatesOfOfficial": len(duplicates), "exactCopiesOfOfficial": report["duplicates"]["exactCopies"],
        "keyMismatches": len(key_checks),
        "nearDuplicatesAcrossSeries": report["duplicates"]["acrossSeries"],
        "calibration": report["duplicates"]["calibrationPwPyq"], "bank": report["bank"],
        "reserved": len(found_reserved), "reservedMissing": reserved_missing,
    })
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    if args.dry_run:
        return 0
    if blocking and not args.force:
        raise RuntimeError(f"{len(blocking)} active/paused PYQ session(s) use the current bank and would be "
                           f"invalidated: {blocking}. Finish them first, or re-run with --force.")

    write_json_atomic(series_dir / "import-report.json", report)
    write_json_atomic(series_dir / "tests.json", {
        "version": 1, "generatedAt": report["generatedAt"], "source": "gate-portal", "tests": index_tests,
    })
    if changed:
        if bank_path.is_file():
            stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
            backup = data_dir / "backups" / f"test-series-bank-before-portal-import-{stamp}.json"
            backup.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(bank_path, backup)
            print(f"Backed up the previous bank to {backup}", file=sys.stderr)
        write_json_atomic(bank_path, new_bank, compact=True)
        print(f"Wrote {bank_path}", file=sys.stderr)
    else:
        print("Bank unchanged; left as is.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (RuntimeError, OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f"import-test-series: {error}", file=sys.stderr)
        raise SystemExit(1) from None
