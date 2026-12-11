#!/usr/bin/env python3
"""Morning review helper for the study goal. It talks only to the desktop app on this Mac.

  goal_review.py status                 print the goal's live status (JSON)
  goal_review.py context [--day DATE]   print what a review reads: status and one day's answers
  goal_review.py save FILE              save a review written from that context, then verify it
  goal_review.py set-goal FILE          save or replace the goal definition

If the app is not running it is opened in the background first. The address must be this Mac's
own loopback address, and the app must report local storage.
"""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

BASE = os.environ.get("REBUILD_API_URL", "http://127.0.0.1:8765").rstrip("/")
APP = Path(os.environ.get("REBUILD_APP", "/Applications/rebuild.app"))
LOOPBACK = {"127.0.0.1", "localhost", "::1"}


class Failure(Exception):
    pass


def request(path: str, body: dict | None = None, method: str | None = None, timeout: int = 60):
    data = None if body is None else json.dumps(body).encode()
    req = urllib.request.Request(
        BASE + path,
        data=data,
        method=method or ("POST" if body is not None else "GET"),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as response:
            return json.loads(response.read() or b"null")
    except urllib.error.HTTPError as error:
        detail = error.read().decode(errors="replace")
        try:
            detail = json.loads(detail).get("detail", detail)
        except (ValueError, AttributeError):
            pass
        raise Failure(f"{error.code}: {detail}") from error


def ready() -> dict | None:
    try:
        return request("/health/ready", timeout=5)
    except (Failure, OSError):
        return None


def ensure_app(wait_seconds: int = 120) -> None:
    if urlsplit(BASE).hostname not in LOOPBACK:
        raise Failure(f"{BASE} is not this Mac's local app; refusing to continue")
    health = ready()
    if health is None and sys.platform == "darwin" and APP.is_dir():
        subprocess.run(["open", "-g", str(APP)], check=False)
        deadline = time.monotonic() + wait_seconds
        while health is None and time.monotonic() < deadline:
            time.sleep(3)
            health = ready()
    if health is None:
        raise Failure("The rebuild app is not running and could not be opened")
    if (health.get("checks") or {}).get("storage") != "local":
        raise Failure("The app did not report local storage; nothing was read or saved")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("status")
    context = commands.add_parser("context")
    context.add_argument("--day", help="the study day to look back on (default: yesterday)")
    save = commands.add_parser("save")
    save.add_argument("file", type=Path)
    goal = commands.add_parser("set-goal")
    goal.add_argument("file", type=Path)
    args = parser.parse_args(argv)

    try:
        ensure_app()
        if args.command == "status":
            result = request("/v1/study-goal")
        elif args.command == "context":
            suffix = f"?day={args.day}" if args.day else ""
            result = request(f"/v1/study-goal/review-context{suffix}", timeout=120)
        elif args.command == "set-goal":
            result = request("/v1/study-goal", json.loads(args.file.read_text()), method="PUT")
        else:
            draft = json.loads(args.file.read_text())
            saved = request("/v1/study-goal/reviews", draft)
            review = saved.get("review") or {}
            if review.get("day") != draft.get("day"):
                raise Failure("The review was sent but the app does not show it")
            result = {
                "saved": review["day"],
                "topics": len(review.get("topics") or []),
                "questions": len(review.get("question_uids") or []),
            }
    except Failure as error:
        print(f"goal_review: {error}", file=sys.stderr)
        return 2
    json.dump(result, sys.stdout, ensure_ascii=False, indent=1)
    print()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
