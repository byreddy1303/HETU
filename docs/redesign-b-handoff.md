# Handoff: rebuild redesign, direction B ("Exam hall")

Written 2026-12-11 to start this work in a new chat. Read [AGENTS.md](../AGENTS.md) first; its rules
come before anything here.

**Paste this to start the new chat:**

> Read docs/redesign-b-handoff.md and AGENTS.md, then continue the direction B redesign. Start by
> confirming the step 1 settings with me.

## 1. Where things stand

- The user chose **direction B, "Exam hall"**, and said they like the **"B · Today (light)"** board
  most. Build that look in the app, not directions A or C.
- The design canvas with all directions and screens is a claude.ai artifact:
  https://claude.ai/artifact/TERw3kvxSKs8ThNHeL8tws (slug `d46da393-969d-4b2d-9403-e81a524f5282`).
  It is made from a type, so read it with `list_files` and `read_file`. `Today.dc.html` is the Today
  screen (props `direction` A/B/C and `mode` light/dark); `TodayB.dc.html` shows it as B, light.
- `main` is at `bb58e7a` and clean. Nothing for the redesign is committed yet. A Geist install was
  started and then reverted, so step 3 begins with installing the fonts.
- The user added seven design plugins to their account (section 3). They are used as working
  checklists for every step below.
- Step 2 (a review of the current Today screen) is done; the findings are in section 5.
- Waiting on the user: their OK on the step 1 settings in section 4. Last question asked:
  "Should I write these settings into .ux-profile.md and AGENTS.md, add a DESIGN.md for B, and then
  build the new sidebar and Today screen?"

## 2. Rules that matter for this work

- Local HETU only. Never use the hosted site, cloud account or remote connector.
- Verify UI changes on a **copy** of the data folder (section 7), never the live data.
- Never commit paid coaching content (test images, OCR text, `tests.json`, `test-series-bank.json`),
  the local database or private study data. Only code and docs go into git.
- Mockups, canvases and screenshots shared outside this Mac use synthetic content only: no paid
  question text and no learner's name.
- Work on `main` in this checkout (no worktree, no other branch). After each finished change, run the
  checks, commit and `git push origin main`.
- Ask before every reinstall of `/Applications/rebuild.app`. One OK covers one reinstall.
- Never answer a drill, change historical attempts or open a sealed exam. During an active or paused
  exam the coaching hold stays on.

## 3. The design plugins and how to use them

Enabled on the account: **frontend-design**, **Design**, **UI Design Review**, **Website Design**,
**VectorLab UI/UX Skills**, **Superdesign** and **Figma**.

In the old chat, only Figma loaded; `/reload-plugins` did not load the other six. First check the new
chat's skill list (for example `frontend-design:frontend-design` or `ui-design-review:ui-review`). If
they are listed, call them with the Skill tool. If not, the desktop app keeps a copy of every plugin
on this Mac, and the `SKILL.md` files can be read and followed directly:

```bash
R=$(ls -d "$HOME/Library/Application Support/Claude/local-agent-mode-sessions"/*/*/rpm | head -1)
for p in "$R"/plugin_*; do
  echo "$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["name"])' "$p/.claude-plugin/plugin.json")  $p"
done
find "$R" -name SKILL.md | sort
```

How each one fits:

| Step                | Skills                                                                                                                                                                                                                                                                       | What it gives rebuild                                                                   |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1. Set the rules    | VectorLab `setup/setup-ui-ux-skills`; Website Design `web-design-system`; Design `design-system`                                                                                                                                                                             | `.ux-profile.md`, a short `## UI/UX skills` block in AGENTS.md, and a `DESIGN.md` for B |
| 2. Review           | UI Design Review `ui-review`; Design `design-critique` and `accessibility-review`; VectorLab `audit/ux-audit` and `visual-taste/anti-slop`                                                                                                                                   | A ranked fix list per screen (done for Today, section 5)                                |
| 3. Build            | `frontend-design`; VectorLab `interaction/page-patterns`, `visual-taste/viewports`, `interaction/surfaces`, `interaction/keyboard`, `feedback/empty-states`, `feedback/loaders`, `voice/errors`, `voice/labels`, `voice/verbs`, `animation/reduced-motion`; Design `ux-copy` | The B screens: sidebar and Today first                                                  |
| 4. Polish and check | UI Design Review `ui-polish`; Design `accessibility-review`; VectorLab `ux-audit`                                                                                                                                                                                            | Fixes checked at 375 and 1440 px, light and dark, keyboard only                         |

Leave out **Superdesign**, **Figma** and the optional **UXKIN** library unless the user asks: they send
screens or code to outside services. The Design plugin also lists Slack, Linear, Notion and similar
connectors; they are not needed.

Points from these skills that apply directly:

- `frontend-design` lists the commonest "AI-made" tells: all-caps labels above headings, meta text
  joined with " · ", a "→" on buttons, a big number with a small label, monospace for small labels,
  identical rounded cards with the same soft shadow, gradient washes. Spend boldness in one place.
- `ui-review`: render it for real (phone 375, tablet 768, desktop 1440, light and dark, keyboard
  only, every state), then report must fix / should fix / nice to have, and fix only what the user
  picks.
- VectorLab: name the page pattern before writing markup, pass 375 and 1280 px, run `ux-audit`
  before finishing UI work.
- Words: plain verbs and sentence case; a button says what happens; errors say what happened and how
  to fix it; an empty screen points to the next action.

## 4. Step 1: settings proposed to the user (not yet approved)

For VectorLab's setup (it interviews one section at a time and leads with the recommended answer):

- **Look:** Stripe (clear type, calm depth, clean data tables), the closest of its reference styles
  to B.
- **Bans:** VectorLab's default list (glass blur, rainbow buttons, cartoon empty states, decorative
  pills on static text, icons in inputs) plus the tells listed in section 3.
- **Accessibility:** WCAG 2.1 AA.
- **Voice:** warm and plain, like a calm coach before an exam.
- **Icons:** Lucide (`lucide-react` is already used everywhere).

The setup writes `.ux-profile.md` at the repo root and adds a `## UI/UX skills` block to AGENTS.md
(there is no CLAUDE.md). Then write `DESIGN.md` (Website Design's format: colour roles, type scale,
spacing, radius, shadows, components with their states, light and dark) from section 6, and put the
same values into the CSS variables and the Tailwind theme.

## 5. Step 2: review of the current Today screen (2026-12-11)

Checked on the data copy at 1440×900 and 375×812, light and dark, keyboard only.

Must fix:

1. **The main task is buried.** With an exam open, Resume exam sits below the phase card and four
   target tiles: at the fold on desktop and more than a screen down on a phone. "Start retrieval" is
   also a filled button, so two main buttons compete.
2. **A normal state looks like an error.** The exam hold shows as red text ("Repair focus could not
   load. Finish your saved exam before opening coaching or starting another check."). The backend's
   409 from `skill_coach.py` is the hold working as designed. Show the calm note from the B board
   instead.
3. **Tap targets are too small on a phone.** 28 controls are under 44×44 px (search 36, theme toggle
   32, countdown chip 31 tall, tile buttons 34 tall, "Change daily goal" 20 tall, "Why this?" 24
   tall).
4. **Contrast in light mode.** The red "re-attempts due" labels are 3.8:1; "Debrief before new work"
   4.2:1 and the exam date 4.3:1, all at 11–12.5 px. Dark mode passed.

Should fix:

5. **Too much on one screen.** 29 controls; the page is 2.3 screens tall on desktop and 4.2 on a
   phone (phase card, four tiles, pace text, the queue, the subject list, a balanced-session panel,
   three "Keep learning" cards, shortcuts). Today should show the next step and today's plan; the
   subject list belongs on Progress.
6. **No type or shape system.** 15 font sizes, most text 11–12.5 px, and 10 different corner radii.
7. **Generic look.** 8 all-caps labels, a "→" on 9 buttons, 11 " · " strings, "READY FOR PYQS"
   pills, and three gradient-tinted "Keep learning" cards. The B board repeats some of these (" · "
   strings, the big countdown number, small monospace labels); drop them in DESIGN.md.

Nice to have:

8. The phone tab bar has seven items and the phase timeline labels get cut off.

Already good: a clear 2 px focus ring, no sideways scrolling on a phone, real and specific numbers.

## 6. Direction B values (contrast checked with the dataviz validator)

**Type:** Geist for headings, UI and questions (headings 600, letter-spacing −0.025em) and Geist Mono
where code or keys need it; tabular numbers for figures. Fontsource family names: `'Geist Variable'`
and `'Geist Mono Variable'`.

| Role                  | Light                                         | Dark                       |
| --------------------- | --------------------------------------------- | -------------------------- |
| Background            | `#F5F6F8`                                     | `#0A0C10`                  |
| Surface (cards)       | `#FFFFFF`                                     | `#111418`                  |
| Sunken                | `#EEF0F3`                                     | `#171B21`                  |
| Border                | `#E3E6EB`                                     | `#232831`                  |
| Line (stronger rule)  | `#CBD2DC`                                     | `#343B47`                  |
| Text                  | `#0F172A`                                     | `#E8EBF0`                  |
| Text, secondary       | `#475569`                                     | `#A6AFBD`                  |
| Text, tertiary        | `#5E6B7E`                                     | `#8892A3`                  |
| Accent (fill)         | `#2F55E4`, white label                        | `#7C9CFF`, label `#0B1433` |
| Accent text           | `#2A4FD6`                                     | —                          |
| Accent tint           | `#E8EDFD`                                     | `#19213A`                  |
| Sidebar / active item | `#FFFFFF` with `#E3E6EB` hairline / `#EEF0F3` | — / `#171B21`              |

Status (shape and colour, never colour alone):

| Status  | Light                                                           | Dark                                                         |
| ------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| Correct | fill `#1D8448` (white text 4.72:1); text `#17693A` on `#E2F0E6` | fill `#43C982` (text `#06210F`); text `#5BD596` on `#14302A` |
| Wrong   | fill `#CF3A2C`; text `#A8271B` on `#FBE4E0`                     | fill `#FF6E60`; text `#FF8679` on `#3A1C24`                  |
| Marked  | fill `#7650D1`; text `#5B3BB0` on `#ECE6FA`                     | fill `#B497FF` (text `#1B1036`)                              |

Subject families, in this fixed order: light `#257DE0 #F47230 #00B894 #F2A600 #EE7FAC`; dark
`#338CED #E76624 #00A888 #D28E05 #E24D8B`.

Checked pairs that passed: light accent text on tint 5.63:1, tertiary text on background 5.00:1 and
on sunken 4.74:1; dark 6.10, 5.88 and 5.50. Validate any new pair before using it.

**The B · Today (light) board:**

- **Sidebar, 240 px:** white with a 1 px `#E3E6EB` right border, padding 22/14. Brand mark and
  "rebuild" in Geist 22 px. A 40 px "Search or jump" button (radius 10, sunken background, ⌘K hint).
  Nav items 42 px tall, radius 10, 15 px; the active item has the sunken background, text colour,
  600 weight and an accent icon. A countdown card at the bottom (sunken, radius 14, exam date, days
  left, a 4 px accent progress bar), then Settings.
- **Main area:** padding 30/40/36, gap 20. Date (14 px, secondary) above a 38 px greeting, with a
  40 px "Plan my day" secondary button on the right.
- **Hero card** (surface, 1 px border, radius 20, padding 24/28): "Next up" (13 px 600, accent text),
  a 30 px title, a 14 px meta line, a 10 px segmented progress bar (correct / marked / wrong /
  unanswered) with a legend, the primary "Resume exam" button (46 px, radius 12, 16 px 600, play
  icon, "or press Return"), a 140 px ring showing time left, and a calm note on the sunken
  background: "Practice packs wait while an exam is open, so your score stays honest. They unlock
  when you submit."
- **Below, two columns (min 340 px):** "Today's plan" rows (status ring, 15 px title, 13 px meta,
  subject dot, time on the right) and a "Re-attempt ladder". Use the real stages from
  `src/lib/recovery-engine.ts` (D3, D10, D30, Transfer, Mastered); the board's D1–D30 labels were
  illustrative.

## 7. Code map

- **Today (local mode):** `src/router.tsx` loads `src/components/dashboard/LocalStudyDesk.tsx` for
  the index route. It renders `PageHeader`, `MissionBoard`, `TodayActions`, `CoverageMap`
  ("Where the marks are"), `DailyPracticePlan` inside a details panel, "Keep learning" cards and
  shortcuts.
  - `src/components/progress/MissionBoard.tsx`: phase card, four target tiles, pace line. Styles in
    `src/components/progress/study-signals.css`.
  - `src/components/dashboard/TodayActions.tsx`: "Next up", time budget, the exam hold message, the
    first action and the queue.
  - Exam hold: `backends/python/app/services/skill_coach.py` (409),
    `learning_concept_bridge.py` (`exam_in_progress`, `held_for_exam`), `daily_brief.py`.
- **Shell:** `src/components/layout/Nav.tsx` (items from `src/lib/local-navigation.ts`, plus a Tools
  group), `Shell.tsx` (topbar, ⌘K search, Ctrl+B), `TopRightControls.tsx` (countdown chip, sync
  state, theme toggle), `WorkspaceSearch.tsx`.
- **Theme layers**, later ones win: `src/index.css`, `src/workspace.css`, `src/study-theme.css`
  (imported after index.css in `src/main.tsx`; it sets the current light and dark variables), and
  `src/components/layout/workspace-shell.css` (sidebar and topbar). Also `src/lib/theme.ts`
  (`THEME_COLORS`) and `tailwind.config.js` (colours map to `rgb(var(--color-*) / <alpha-value>)`;
  fonts `display`, `sans`, `mono`; radii sm 6, default 10, lg 16).
- **Old fonts** (Bricolage Grotesque, Schibsted Grotesk, Azeret Mono) are imported at the top of
  `src/index.css` and named directly in about 30 places: `study-theme.css`, `workspace.css`,
  `workflow-surfaces.css`, `supporting-surfaces.css`, `study-signals.css`, `pyq-library.css`,
  `workspace-shell.css` and `src/components/dashboard/SurfaceTrendChart.tsx`. `landing.css` is the
  marketing page.
- About 1,000 `text-[Npx]` classes are spread through the app. A type-scale codemod is a later,
  separate step.

## 8. Build order for the first pass

1. `npm install @fontsource-variable/geist @fontsource-variable/geist-mono`; swap the font imports
   and Tailwind font families; replace the hard-coded old font names.
2. Put the B values into `study-theme.css`, `theme.ts` and Tailwind, light and dark.
3. Restyle the sidebar like the board; keep the current nav items (moving to five items is a later
   phase; tell the user).
4. Rebuild Today in the B layout with the real data and actions, fixing findings 1–7.
5. Check at 375 and 1440 px, light and dark, keyboard only; run `ux-audit` and the accessibility
   check.
6. `npm run test`, `npm run lint`, `npm run typecheck`, `npx prettier --check` on changed files.
7. Commit and `git push origin main`. Then ask about reinstalling.

Later phases: exam hall and result, Practice and Mistakes, Progress, the five-item navigation, the
type-scale codemod.

## 9. Running the preview on a data copy

```bash
# 1. Copy the live data folder into this chat's scratchpad (read-only access to the live DB).
D="<scratchpad>/hetu-data"; L="$HOME/Library/Application Support/hetu"
mkdir -p "$D" && sqlite3 "file:$L/hetu.db?mode=ro" ".backup '$D/hetu.db'"
cp "$L/test-series-bank.json" "$D/" && rsync -a "$L/test-series/" "$D/test-series/"

# 2. Backend on port 8799 against the copy (run in the background).
cd backends/python && env -u PYTHONHOME HETU_DATA_DIR="$D" ENVIRONMENT=local MAINTENANCE_MODE=false \
  DATABASE_URL="sqlite+aiosqlite:///$D/hetu.db" APP_URL=http://127.0.0.1:8799 API_URL=http://127.0.0.1:8799 \
  CORS_ORIGINS=http://127.0.0.1:8799,http://localhost:5173,http://127.0.0.1:5173 TRUSTED_HOSTS=localhost,127.0.0.1 \
  CLERK_SECRET_KEY= CLERK_JWT_KEY= CLERK_WEBHOOK_SECRET= MCP_RESOURCE_URL= CLERK_OAUTH_ISSUER= \
  UPSTASH_REDIS_REST_URL= UPSTASH_REDIS_REST_TOKEN= KV_REST_API_URL= KV_REST_API_TOKEN= \
  R2_ACCOUNT_ID= R2_ACCESS_KEY_ID= R2_SECRET_ACCESS_KEY= R2_BUCKET= R2_PUBLIC_BASE_URL= SENTRY_DSN= \
  PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 \
  .venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8799 --no-proxy-headers

# 3. Vite against that backend (run in the background), then open http://localhost:5173/
env VITE_BACKEND=fastapi VITE_LOCAL_MODE=true VITE_API_URL=http://127.0.0.1:8799 \
  VITE_CLERK_PUBLISHABLE_KEY= npx vite --port 5173 --strictPort
```

The copy has an open exam, so Today shows the exam hold. Do not resume or submit it there.

## 10. Reinstalling the desktop app (only after the user says yes)

1. Check for an active or paused exam in the live database (read-only) and say so to the user.
2. Back up the live database:
   `sqlite3 "$L/hetu.db" ".backup '$L/backups/hetu_before_<change>_<timestamp>.db'"`.
3. Build: `npm run desktop:pack` (output: `release/mac-arm64/rebuild.app`).
4. Quit the app: `osascript -e 'tell application "/Applications/rebuild.app" to quit'` and wait until
   it has exited.
5. Move the old app to `$L/app-backups/rebuild-before-<change>-<date>.app`, then
   `ditto release/mac-arm64/rebuild.app /Applications/rebuild.app`.
6. `open /Applications/rebuild.app` and wait until `http://127.0.0.1:8765/health/ready` reports
   `"storage":"local"`.
