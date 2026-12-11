#!/usr/bin/env bash
# Back up the coaching test series and a snapshot of the study database to the PRIVATE
# repository byreddy1303/rebuild-backup. Never point this at the public code repository.
#
# The backup's git folder lives in the data folder (github-backup.git) and reads the files in
# place, so the 18,000 question images are not copied a second time.
set -euo pipefail

DATA="${REBUILD_DATA_DIR:-$HOME/Library/Application Support/rebuild}"
REMOTE="${REBUILD_BACKUP_REMOTE:-https://github.com/byreddy1303/rebuild-backup.git}"
GITDIR="$DATA/github-backup.git"
backup_git() { git --git-dir="$GITDIR" --work-tree="$DATA" "$@"; }

[ -d "$DATA/test-series" ] || { echo "No test series in $DATA; nothing backed up." >&2; exit 1; }
[ -f "$DATA/rebuild.db" ] || { echo "No rebuild.db in $DATA; nothing backed up." >&2; exit 1; }

# Refuse anything but a private repository.
repo="${REMOTE#https://github.com/}"
repo="${repo%.git}"
if [ "$(gh repo view "$repo" --json visibility --jq .visibility)" != "PRIVATE" ]; then
  echo "$repo is not private; stopping so the tests are not published." >&2
  exit 1
fi

if [ ! -d "$GITDIR" ]; then
  git init -q --bare "$GITDIR"
  git --git-dir="$GITDIR" config core.bare false
  git --git-dir="$GITDIR" config http.postBuffer 524288000
  git --git-dir="$GITDIR" remote add origin "$REMOTE"
  git --git-dir="$GITDIR" symbolic-ref HEAD refs/heads/main
fi
# Only these paths of the data folder are ever added.
cat > "$GITDIR/info/exclude" <<'EOF'
/*
!/test-series/
!/test-series-bank.json
!/study-snapshot/
!/BACKUP-README.md
EOF

# A self-contained, verified copy of the study database (no -wal file needed).
mkdir -p "$DATA/study-snapshot"
rm -f "$DATA/study-snapshot/rebuild.db" "$DATA/study-snapshot/rebuild.db-wal" "$DATA/study-snapshot/rebuild.db-shm"
sqlite3 "$DATA/rebuild.db" ".backup '$DATA/study-snapshot/rebuild.db'"
sqlite3 "$DATA/study-snapshot/rebuild.db" "PRAGMA journal_mode=DELETE;" > /dev/null
[ "$(sqlite3 "$DATA/study-snapshot/rebuild.db" 'PRAGMA integrity_check;')" = "ok" ] || {
  echo "The database snapshot failed its integrity check; nothing pushed." >&2
  exit 1
}
rm -f "$DATA/study-snapshot/rebuild.db-wal" "$DATA/study-snapshot/rebuild.db-shm"

cat > "$DATA/BACKUP-README.md" <<'EOF'
# rebuild backup (private)

This repository is a backup of the local rebuild desktop data. Keep it private: it holds paid
coaching tests and personal study records.

- `test-series/` and `test-series-bank.json`: the imported coaching test series (questions,
  answer keys, OCR text and question images).
- `study-snapshot/rebuild.db`: a verified copy of the study database (attempts, mistakes, notes,
  progress) at the time of the commit.
- The GATE past-paper questions are in the code repository under `public/pyq/`.

## Restore

1. Quit the rebuild app.
2. Copy `test-series/` and `test-series-bank.json` into
   `~/Library/Application Support/rebuild/`.
3. To restore study records, first move the current `rebuild.db` (and any `rebuild.db-wal`,
   `rebuild.db-shm`) aside, then copy `study-snapshot/rebuild.db` in as `rebuild.db`.
4. Open the app and check that it reports local storage.
EOF

backup_git add -A
if backup_git diff --cached --quiet; then
  echo "Backup already up to date."
else
  backup_git commit -q -m "Backup $(date '+%Y-%m-%d %H:%M')"
  echo "Committed: $(backup_git log --oneline -1)"
fi
backup_git push -q origin main
echo "Pushed to $repo ($(backup_git ls-files | wc -l | tr -d ' ') files)."
