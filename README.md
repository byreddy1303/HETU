# rebuild

## Backend

The current development target is the **local desktop app**: Electron, the Python/FastAPI backend in [backends/python](backends/python), and a personal SQLite database. The desktop app and local stdio MCP read the same workspace. PostgreSQL remains the storage mode for older hosted deployments; hosted access/deployment instructions below describe that separate mode.

The local foundation release adds one daily queue shared by Dashboard and Do now, budgeted recovery launches, live refresh after external SQLite commits, and visible verified-backup health. See [local foundation release](docs/local-foundation-release.md) for the architecture, verification gates, and remaining work.

Build the self-contained local app on an Apple Silicon Mac with `npm install` followed by `npm run desktop:pack`. Desktop mode supplies its loopback API configuration at build time and bundles a pinned Python runtime; no hosted account or private frontend environment file is required. The verified packaging target is macOS arm64. The local workspace lives at `~/Library/Application Support/rebuild/rebuild.db`; use `REBUILD_DATA_DIR` for an isolated installation or test workspace.

Local-first, multi-user GATE PYQ analysis app. Captures every PYQ decision as an immutable performance event, offers optional structured Journal analysis (pattern / trigger / root cause), schedules spaced re-attempts, supports focused one-to-one buddy study, and surfaces one weekly upstream weakness. An optional Telegram bot can deliver one daily study-only digest.

Built for GATE 2027 CS, targeting AIR <100.

## Quick start (development)

```bash
npm install
cp .env.example .env.local        # fill required environment variables

npm run dev                       # app at http://localhost:5173
```

Open `http://localhost:5173/dev/primitives` to preview the design system in dev.

## First-time user journey

1. Visit `/request-access` — asks for name, email, purpose.
2. Owner (you) receives an email; approves from **Settings → Access requests**.
3. Approval creates an invite; requester receives a one-time link that expires in 7 days.
4. Sign-in via magic link or Google OAuth. Dashboard opens with a walkthrough.
5. First session → answer or skip PYQs → optionally analyse mistakes → re-attempts populate automatically.

The **first person to sign up becomes the owner** (bootstrap in the initial database migration). Every account after that must arrive via invite. Public sign-up is blocked at the database trigger; there is no way around it from the client.

## Access flow (production)

```
outsider →  /request-access                              (public form)
         →  edge fn "request-access"                     (validates + rate-limits)
         →  account_requests row (pending)               (RLS: owner-only reads)
         →  Resend mail to OWNER_EMAIL                   (with admin panel link)

owner    →  Settings → Access requests → Approve          (owner-only card)
         →  edge fn "approve-request"                    (JWT-authenticated)
         →  approve_account_request() atomic RPC          (creates invite)
         →  Resend mail to requester                     (with invite URL)

requester →  invite URL → /auth?invite=<token>            (magic link + token in metadata)
          →  trigger validates token                     (server-side)
          →  auth.users row created                      (account exists)
          →  handle_new_user() provisions profile        (public.users row)
```

Owner concept: `public.is_owner(uid)` returns true when `uid` matches the earliest-created `public.users` row. All owner-only surfaces (admin card, approve/decline edge functions) rely on this.

## Isolation

Each account's data is fully separate:

- **Server**: RLS policies on every user-owned table (`user_id = auth.uid()` on select/insert/update/delete).
- **Client**: on sign-out, `wipeLocalState()` (see `src/lib/isolation.ts`) drops all RAM caches, resets zustand stores, and sweeps every `air.*` localStorage key. Non-app keys are left alone.
- **Verified by** `src/__tests__/isolation.test.ts`.

## Docs

- [`DEPLOY.md`](./DEPLOY.md) — Production deployment walkthrough (Supabase + Vercel + Resend).
- [`ANDROID.md`](./ANDROID.md) — Android APK/AAB builds, signing, device QA, and release workflow.
- [`docs/closed-learning-loop-plan.md`](./docs/closed-learning-loop-plan.md) — All 31 Planner/PYQ/recovery recommendations, implementation status, and verification evidence.
- [`docs/closed-loop-release.md`](./docs/closed-loop-release.md) — Migration order, device acceptance gates, backup v3, and conflict recovery.

## Core philosophy

The tool compresses your mistake surface. It does not replace your reasoning.

- Every PYQ decision—correct, wrong, skipped, or uncertain—is recorded once as immutable performance evidence. Journal analysis is optional and never gates readiness evidence.
- Scorable questions use the official GATE rules for 1/2-mark MCQ, MSQ, and NAT items. Integer-thirds arithmetic avoids rounding drift; incomplete type/mark metadata remains visibly unscorable.
- Exam mode includes structurally complete GATE CSE 2026 Set 1 and Set 2 benchmark papers in official order: 65 questions, 100 marks, and one 180-minute countdown. Regular practice protects unseen benchmark questions by default so a sealed paper remains available for an authentic first attempt.
- An automatic PYQ full-paper outcome becomes qualified readiness evidence only when the paper was unseen, timed, closed book, unpaused, fully visited, active for a credible duration, and 100% exactly scorable. External mocks must explicitly confirm the corresponding paper and test conditions. Every compromise remains an inspectable supporting-evidence reason rather than being inferred from the score.
- Readiness uses the official GATE 2027 section blueprint (15 marks General Aptitude, 13 Engineering Mathematics, 72 core CS) and computes its mock outcome range from qualified full-paper evidence only. Supporting and excluded runs remain visible for diagnosis; numeric AIR prediction remains disabled until prospectively validated.
- Weak practice and exam answers automatically enter one canonical recovery schedule, whether or not Journal analysis is written. Blind retrieval uses Again/Hard/Good/Easy grading, explicit hints/defer, durable sprints, remediation, and fresh transfer checks. Waiting at D30 is not mastery evidence.
- Planner uses entered capacity, protected buffer, review debt, and evidence priorities to propose an approved day. Typed PYQ blocks carry exact launch prescriptions and outcome receipts; copy, templates, recurrence, rollover, and mobile agenda preserve learner control.
- Recommended PYQ presets use reproducible seeds, exact preflight counts, reserved-paper protection, searchable session history, and actionable confidence/pace cohorts.
- Buddy chat lets you discuss and share a stripped question snapshot without exposing outcomes, patterns, or root causes.
- Buddy message alerts are an explicit per-device opt-in and work on installed phone PWAs, desktop browsers, and configured Android builds.
- Weekly, you write ONE upstream weakness to fix that week; the dashboard turns your own tags into small, actionable learning notes.
- No streaks, gamified reward loops, marketing alerts, or third-party analytics. Buddy alerts and Telegram delivery are explicit opt-ins.

## Bundled question bank

Bank version `gate-and-cs-exams-1990-2026-v11-verified-pdf-marks` contains 4,334 unique questions in 11 explicit books. GATE CSE Core remains the default 2,911-question book; the other 1,423 questions are opt-in depth or overlap collections:

| Book | Questions | Difficulty band |
| --- | ---: | --- |
| GATE CSE Core | 2,911 | GATE |
| GATE IT Archive | 360 | GATE |
| GATE DA/AI · CSE Overlap | 89 | GATE |
| Cross-Branch Digital Logic | 259 | GATE |
| Cross-Branch Engineering Mathematics | 424 | GATE |
| ISRO Scientist/Engineer CS | 45 | Mixed |
| IIIT-H PGEE · Audited Sample | 8 | Mixed |
| TIFR GS Computer Science | 65 | Above GATE |
| CMI MSc/PhD CS · Objective | 122 | Above GATE |
| UGC NET CS · Filtered Overlap | 21 | Mixed |
| GO Classes COA Topic Tests | 30 | GATE |

A book's `sourceClass` describes its source paper or collection; it does not certify every stored answer or mark. Each question's `answerSource` records row-level provenance. The audit currently finds 3,938 standard MCQ/MSQ/NAT rows plus two `MARKS_TO_ALL` rows that are GATE-rule-evaluable from stored metadata. Of those, only 130 rows have official PDF-answer-key-verified marks (60 one-mark and 70 two-mark); tag-derived marks remain useful for practice scoring but are not labelled officially verified.

The PYQ catalog stays in version-controlled JSON, not Neon. The API reads its
bundled copy; only user attempts, their historical snapshots and other durable
user data belong in PostgreSQL. After changing the bank, run
`backends/python/scripts/sync_pyq_bank_data.py` to refresh the API bundle.
See [PYQ storage policy and cleanup](DEPLOY.md#pyq-storage-policy-and-neon-cleanup)
for the safe migration order and free-tier storage caveats.

The bank tooling is intentionally explicit:

```bash
npm run pyq:import:supplemental  # rebuild audited supplemental source JSON (requires pdftotext)
npm run pyq:build                # rebuild the immutable subject shards and manifest
npm run pyq:classify             # reapply the locked taxonomy classifier
npm run pyq:audit                # verify counts, images, provenance, scoring metadata, and official scope
```

## Stack

React 18 + Vite + TypeScript · Tailwind · Zustand · React Query · PostgreSQL (Python/FastAPI backend) · Web Push/VAPID · Firebase Cloud Messaging for native Android · Telegram Bot API · Resend.

Total monthly cost at low volumes: ₹0. See `DEPLOY.md` for the scaling thresholds where paid tiers kick in.

## Testing

```bash
npm run typecheck        # strict TypeScript
npm run lint             # ESLint (0 warnings tolerated)
npm run test             # Vitest — analysis, isolation, Buddy, tips, sync, reattempt ladder
npm run pyq:audit        # independent GATE 2027 taxonomy + mark-provenance audit
npm run test:e2e         # Playwright — local routes, Planner persistence, PYQ → recovery
```

The Playwright suite covers local-sandbox route navigation, approved Planner capacity surviving
refresh, and PYQ → blind recovery with repeated pause/resume. It does not yet prove hosted
multi-device or physical Android behavior. Run `npm run plan:check` and the database checks in the
release guide before each implementation handoff; no repository CI workflow is currently checked in.

## Deploy

Full walkthrough is in [`DEPLOY.md`](./DEPLOY.md). Short version — every backend CLI call is wrapped in one script:

```bash
# One-time: sign up on Supabase and Resend.
cp .deploy.env.example .deploy.env       # fill every value; .deploy.env is gitignored
supabase login                           # interactive; opens a browser
bash scripts/deploy.sh                   # links, pushes migrations, deploys edge functions, sets secrets
```

For the frontend, deploy the built app to Vercel:

```bash
npx vercel link
npx vercel env add VITE_SUPABASE_URL production
npx vercel env add VITE_SUPABASE_ANON_KEY production
npx vercel env add VITE_APP_URL production
npx vercel env add VITE_TELEGRAM_BOT_USERNAME production
npx vercel env add VITE_WEB_PUSH_PUBLIC_KEY production
npx vercel --prod
```

After the first Vercel deploy, put the resulting URL into `.deploy.env` as `VITE_APP_URL` and re-run `bash scripts/deploy.sh` so invite emails link to your real domain.

## Android

rebuild ships from the same codebase as a Capacitor Android app. Create `.env.capacitor.local` from the template, then run:

```bash
npm run android:apk
```

See [`ANDROID.md`](./ANDROID.md) before distributing a build; release APKs/AABs must be signed and tested on a physical device.

## License

Private. Not for redistribution.
