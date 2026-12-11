# rebuild design system: direction B, "Exam hall"

The look for the rebuild app (GATE CS preparation, local desktop app). It is calm, clear and dense
enough for daily work. The GATE exam states are the one bold element. Every screen follows this
file. `.ux-profile.md` holds the taste, accessibility and voice rules; the redesign plan is
`docs/redesign-b-handoff.md`.

**Status, 2026-12-11.** Fonts and colours are live. The three font families are named once, in
`src/index.css` (`--font-display`, `--font-sans`, `--font-mono`). The colours are the `--color-*`
variables in `src/study-theme.css` (light and dark), which apply at `:root`, so dialogs outside the
shell use them too. Tailwind maps every token to a class (`bg-bg-raised`, `text-text-muted`,
`border-border-control`, `text-accent-text`, `bg-subject-1` …). New code uses those names, never
raw hex values.

**Token names in code:** `bg` = background, `bg-raised` = surface, `bg-overlay` = sunken,
`border-hover` and `line` = line, `control` = control border, `text-muted` = secondary,
`text-faint` = tertiary, `accent-faint` = accent tint, `accent-contrast` = label on accent,
`success` / `danger` / `guess` = correct / wrong / marked, `subject-1` to `subject-5`.

## Colour

Each colour has one job. Light and dark are both required. Every text pair below was checked for
contrast; check any new pair before using it.

### Neutrals and accent

| Token            | Light     | Dark      | Role                                                             |
| ---------------- | --------- | --------- | ---------------------------------------------------------------- |
| `bg`             | `#F5F6F8` | `#0A0C10` | Page background                                                  |
| `surface`        | `#FFFFFF` | `#111418` | Cards, sidebar, dialogs                                          |
| `sunken`         | `#EEF0F3` | `#171B21` | Wells, the active nav item, notes, disabled controls             |
| `border`         | `#E3E6EB` | `#232831` | Card and section hairlines (decorative)                          |
| `line`           | `#CBD2DC` | `#343B47` | Stronger rules: table headers, dividers between groups           |
| `control-border` | `#7D879A` | `#646C7B` | Inputs, checkboxes and other controls (at least 3:1 on every bg) |
| `text`           | `#0F172A` | `#E8EBF0` | Headings, body, question text                                    |
| `text-secondary` | `#475569` | `#A6AFBD` | Meta lines, dates, descriptions                                  |
| `text-tertiary`  | `#5E6B7E` | `#8892A3` | Hints and the smallest captions (still at least 4.5:1)           |
| `accent`         | `#2F55E4` | `#7C9CFF` | Primary buttons, focus ring, selected state, links               |
| `accent-label`   | `#FFFFFF` | `#0B1433` | Text and icons on an accent fill                                 |
| `accent-hover`   | `#2A4FD6` | `#9BB3FF` | Primary button hover                                             |
| `accent-text`    | `#2A4FD6` | `#7C9CFF` | Accent-coloured text on light backgrounds                        |
| `accent-tint`    | `#E8EDFD` | `#19213A` | Selected rows, the "Next up" well, soft highlights               |

Checked: white on accent 5.93:1, on accent hover 6.59:1; dark label on accent 6.93:1, on hover
8.85:1; accent text on tint 5.63:1 (dark 6.10:1); tertiary on background 5.00:1 and on sunken 4.74:1
(dark 5.88:1 and 5.50:1). Focus ring against background: 5.49:1 light, 7.51:1 dark.

### Status

Status is always shape or a word as well as colour, never colour alone.

In code each status token serves as both text and fill, so the theme uses the text values below
(light `#17693A`, `#A8271B`, `#5B3BB0`; dark `#5BD596`, `#FF8679`, `#B497FF`). They pass 4.5:1 as
text on every background and tint, and under their labels. The lighter fills are for large shapes
only, such as the exam palette marks, if a screen needs them.

| Status  | Fill (light / dark)   | Label on fill     | Text on tint (light)   | Dark text on tint      |
| ------- | --------------------- | ----------------- | ---------------------- | ---------------------- |
| Correct | `#1D8448` / `#43C982` | white / `#06210F` | `#17693A` on `#E2F0E6` | `#5BD596` on `#14302A` |
| Wrong   | `#CF3A2C` / `#FF6E60` | white / `#2A0A07` | `#A8271B` on `#FBE4E0` | `#FF8679` on `#3A1C24` |
| Marked  | `#7650D1` / `#B497FF` | white / `#1B1036` | `#5B3BB0` on `#ECE6FA` | n/a                    |

**GATE exam states** use the same hues, each with its own shape and word: _Answered_ (correct green,
filled), _Not answered_ (wrong red, filled), _Marked for review_ (marked purple, filled), _Answered
and marked_ (marked purple with a small green tick), _Not visited_ (sunken with a `line` border). In
the exam the colours mean answered or not; right and wrong appear only in the debrief.

### Subjects

Light `#257DE0 #F47230 #00B894 #F2A600 #EE7FAC`; dark `#338CED #E76624 #00A888 #D28E05 #E24D8B`.
Each subject keeps the same colour on every screen. These are for dots, bars and chart series only,
always next to the subject's name: most are under 3:1 on white, so they never carry text and never
stand alone.

**Ink colours** (`ink-cobalt`, `ink-teal`, `ink-violet`, `ink-rose`, `ink-marigold`, `ink-slate`)
are older accents used as text in about 50 places. They stay, darkened in light mode so each reaches
4.5:1 on background, surface and sunken: cobalt matches the accent, teal `#17705F`, violet
`#7650D1`, rose `#B83368`, marigold `#8A5A0B` (also `warn`).

## Typography

**Families.** Geist (`'Geist Variable'`) for headings, interface and question text. Geist Mono
(`'Geist Mono Variable'`) only for code, keyboard keys and timers. Never use mono for small labels.
Both are loaded locally from Fontsource; nothing is fetched from the web.

**Weights.** 400 body, 500 for emphasis in running text, 600 for headings, buttons and the active
nav item. Headings use letter-spacing −0.025em. Every number uses tabular figures
(`font-variant-numeric: tabular-nums`).

**Scale.** Seven sizes. Body is 16 px, secondary 14 px and meta 12 px, and nothing is smaller;
headings step up from there. Lists, table cells, form values and question text are body or
secondary, never meta. Line height tightens as size grows: 1.1–1.25 for headings, 1.5–1.6 for body.

| Name        | Size / line height | Use                                                          |
| ----------- | ------------------ | ------------------------------------------------------------ |
| `title`     | 38 / 44            | Page title (Today's greeting, "Mistakes")                    |
| `hero`      | 30 / 36            | The hero card title                                          |
| `heading`   | 24 / 30            | Section headings, the brand name                             |
| `subhead`   | 18 / 22            | Card and group titles                                        |
| `body`      | 16 / 24            | Question text and options, list titles, form values, buttons |
| `secondary` | 14 / 22            | Nav items, dates, descriptions, meta lines, "Next up" (600)  |
| `meta`      | 12 / 16            | Timestamps, chart ticks and keyboard hints only              |

The board's 15, 13 and 22 px sizes map to body, secondary and heading.

Sentence case everywhere: no all-caps labels. Lines of reading text stay under 75 characters.

## Spacing

One 4 px scale: 4, 8, 12, 16, 20, 24, 32, 40, 48. The board's in-between values round to it.

- Main area: padding 32 top, 40 sides, 40 bottom; 20 between sections.
- Sidebar: 240 px wide, padding 24 / 16.
- Cards: padding 24. The hero card uses 24 top and bottom, 32 at the sides (24 all round below
  600 px).
- Two-column areas wrap below a 340 px minimum column.
- Reading width: question text and explanations max 720 px.

## Shape and depth

**Radius:** `sm` 6 (chips, small toggles), `md` 10 (buttons, inputs, nav items, rows), `lg` 14 (inner
cards and wells), `xl` 20 (page-level cards such as the hero). Circles for status marks and rings.
No other radii.

**Depth:** borders first. Cards are `surface` with a 1 px `border` and no shadow (`shadow-card` is
`none`). One shadow, `shadow-lift`, for things that float (menus, dialogs, toasts, the ⌘K panel):
`0 12px 32px rgb(15 23 42 / 7%), 0 2px 6px rgb(15 23 42 / 5%)`, kept under 8% opacity in light
mode. In dark mode it is `0 12px 32px rgb(0 0 0 / 40%)`, soft and wide, and floating panels keep
their `line` border. Dialogs sit on the `scrim` colour at 50%. No glass panels or gradients.

## Components

**Buttons**, 40 px tall (46 px for the one primary action on a screen), radius `md`, label `body` at
600, an optional 16 px icon on the left, never an arrow after the text.

| Kind      | Rest                                  | Hover               | Disabled                     |
| --------- | ------------------------------------- | ------------------- | ---------------------------- |
| Primary   | `accent` fill, `accent-label` text    | `accent-hover` fill | `sunken` fill, tertiary text |
| Secondary | `surface`, 1 px `line` border, `text` | `sunken` fill       | Same, tertiary text          |
| Quiet     | No fill, `accent-text`                | `accent-tint` fill  | Tertiary text                |

One primary button per screen area. Labels start with a verb ("Start re-attempts", "Resume exam").

**Focus:** a 2 px `accent` ring with a 2 px offset on every interactive element, keyboard only
(`:focus-visible`).

**Targets:** every control at least 44 × 44 px, including nav items and icon buttons (pad the hit
area if the visible shape is smaller).

**Inputs:** 40 px tall, radius `md`, `surface` fill, 1 px `control-border`, visible label above,
placeholder only for format hints. Errors appear under the field in wrong-text colour with an icon.

**Sidebar and nav:** `surface` with a 1 px `border` on the right (in dark mode the sidebar uses
`background`). From the top: the brand and a collapse button (Ctrl+B); a 44 px "Search sections"
button (`sunken`, ⌘K hint) that opens ⌘K; the five places (Today, Practice, Mistakes, Tests,
Progress); then, at the foot, the exam countdown card (`sunken`, radius `lg`, "57 days to GATE" in `body` 600 over the date in `secondary`, linking to the planner) and Settings. Everything else
is in ⌘K. Items are 44 px, radius `md`, `secondary` text in 500 with a 16 px Lucide icon; the
active item is `sunken` (dark: `surface` with a `border` ring) with `text` colour, 600 weight and
an `accent` icon. Hover states change instantly. While the sidebar is open the top bar hides its
own search and countdown, and shows them again when the sidebar is collapsed. The local app shows
no account row. On phones the same five places sit in a bottom tab bar, plus More.

**Today** (Pattern 4, dashboard): the page header, then "Next up" (radius 20, padding 24/28):
the label in `accent-text`, the time picker, the action's title at `hero` size, one `meta` line,
the page's only filled button (46 px, radius 12, 16 px 600) and "Why this?". An open exam shows
as a calm note on `sunken` with an info icon, never as an error. Below, two cards side by side
from 340 px each: "Today's plan" (phase sentence, phase timeline, four rows: a 20 px ring that
fills `success` with a tick when done, a `body` title, a `secondary` line and one outlined 44 px
action) and "Can I still finish?" (still unseen, needed per day and the last seven days as a
short list, then a sentence and "Change daily goal"). The balanced-session builder is a collapsed
row at the end.

**Practice focus view** (Pattern 3, a form as a wizard): while a practice set is open in the one
question view, the sidebar, top bars and phone tabs step aside. A white bar holds "Save and exit",
the set name over "Question N of M", one 28 px mark per question (right is a green square with a
tick, wrong a red circle with a cross, skipped a dashed square with a dash, the current one an
accent ring) and the timer; it stays on screen, and on a phone the marks give way to the count. The question sits in
a 760 px column: one `secondary` meta line, the question at 18/30, then the choices as 56 px rows
(letter badge, option text, key number) or letter buttons when the options are part of an image.
"How sure are you?" asks Sure, Unsure or Guess (Q, W, E) before the answer is checked; Check answer
is the only filled button and stays clickable, saying what is missing. After the check the rows say
"Key" and "Your answer", the receipt lists the answer, the key, the marks and how sure, and a miss
asks "What went wrong? One key is enough." with five reasons on keys 1 to 5 and an optional fix line.
Return checks or goes on, S skips (saved at once), C opens the calculator.

**Cards and lists:** one card style (above). Lists are rows inside a card with 1 px `border`
dividers; the Mistakes and Tests lists may be denser (40 px rows) and move with the arrow keys.

**Progress:** bars are 4 px (quiet) or 10 px (segmented: correct, marked, wrong, unanswered, each
with a legend). Rings are for time left only.

## Icons and imagery

Lucide (`lucide-react`) only: 16 px in lists and buttons, 20 px in the phone tab bar, stroke 1.65 to
1.7, always `aria-hidden` next to a visible label. No illustrations, emoji or stock images. Question
figures are shown as they are.

## Mockups and examples

Mockups, canvases and screenshots shared outside this Mac use synthetic content only: no paid
question text and no learner's name.
