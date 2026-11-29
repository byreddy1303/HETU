# PYQ practice reliability audit

Audited 29 November 2026. Bank: `gate-and-cs-exams-1990-2026-v14-official-2020-2026`.

The bank has 4,334 distinct records across 11 books and 298 paper groups. All 47 expected GATE CSE year/set labels from 1990 through 2026 are present. Presence is separate from a complete original-paper transcription or a trustworthy answer key.

## What was checked

- All records: unique IDs, manifest counts, nonempty question text, valid recorded marks, local image availability, mathematical rendering, and selectable keyed options.
- All 706 referenced images are present locally. Every question passes the math-rendering and option-accessibility audit. These tests cannot prove that an equation or diagram was transcribed faithfully.
- The 34 CSE papers from 2003–2026 match expected question counts, question slots and total marks. The 13 older papers remain unverified for completeness.
- All 715 question types, keys and marks from the 11 CSE papers in 2020–2026 were reconciled with downloaded official keys. PDF URLs, SHA-256 hashes, key pages, printed numbers, normalized slots and bank-content hashes are recorded in the evidence fixture. Scanned 2021 key pages were transcribed and visually checked.
- All 4,043 GATE-derived records have marks. Older allocations include archive/rule evidence; this does not mean every allocation was checked against an original paper.

## Corrections installed by this change

The correction ledger contains 211 changed records. That includes numerical representation and tolerance normalization, not 211 independently wrong mathematical answers.

- Corrected 24 question types: 17 MCQ → MSQ, two MSQ → MCQ, two MCQ → NAT, one NAT → MCQ, and two questions → marks-to-all. This fixes input controls and negative-mark rules.
- Corrected four additional MCQ option keys after checking the keyed question and option order.
- Reconciled 183 numerical tolerance fields (180 differ in accepted range or type-dependent interpretation). Included exact values, inclusive decimal endpoints and disjoint accepted intervals.
- Supported an MCQ that accepts either of two options, while still requiring one selected option; supported an MSQ with two separately accepted sets.
- Kept alternative keys and numerical intervals in immutable attempt snapshots and their displayed receipts/history. Frontend and backend grading use the same rules.
- Fixed a damaged TIFR GS CS 2023 question 15 transcription from official PDF page 11: missing complement/superscript notation and invalid math markup. Its answer was retained.

The builder consumes the official overrides, so rebuilding from the archive will not silently restore these known errors. The reconciliation command checks content identity before applying a key.

## Remaining gaps

| Area | Status |
| --- | --- |
| CSE 1990–2002 | 13 paper groups; completeness and written portions need original-paper reconciliation |
| CSE 2003–2019 | Structural checks pass; answers were not freshly reconciled against official keys in this audit |
| All question text and diagrams | Rendering checked across the bank; a complete visual comparison with original papers is still outstanding |
| Supplemental marks | 261 missing: TIFR 65, CMI 122, ISRO 45, IIIT-H PGEE 8, UGC NET 21 |
| Conflicting archive keys | Four rows across two duplicate pairs remain excluded from automatic grading |
| Supplemental collections | Often filtered for CS/GATE overlap; do not treat them as complete original papers |
| Explanations | A stored key is not a worked solution; worked explanations for every question were not verified |

The quarantined pairs are the 1998 interrupt-handling rows (`es:gate-cse:g3z3rCFxZY6lWpJR`, `es:gate-cse:tgmtl2rqUXbgmFB0`) and the 2001 program-relocation rows (`es:gate-cse:dz6IpID2jG8YtJBH`, `es:gate-cse:QLXk6o3rDR5I8HYS`). Each pair has conflicting archive keys. No key or missing mark was guessed.

There are ten exact-content duplicate groups and 82 archive-number collision groups. Some numbering reflects section parts or archive listing positions. Existing content deduplication and quarantine rules remain in force.

## CSE paper inventory

“Structure” means count/slot/total checks; “Keys reviewed” is the fresh official-key review scope. Available objective keys exclude bonus, written, unsupported and quarantined questions.

| Paper | Questions | Recorded marks | Available objective keys | Structure | Keys reviewed |
| --- | ---: | ---: | ---: | --- | ---: |
| GATE CSE 1990 | 36 | 82 | 15 | Unverified | 0 |
| GATE CSE 1991 | 21 | 43 | 9 | Unverified | 0 |
| GATE CSE 1992 | 24 | 49 | 15 | Unverified | 0 |
| GATE CSE 1993 | 36 | 69 | 29 | Unverified | 0 |
| GATE CSE 1994 | 36 | 65 | 33 | Unverified | 0 |
| GATE CSE 1995 | 51 | 95 | 49 | Unverified | 0 |
| GATE CSE 1996 | 56 | 105 | 54 | Unverified | 0 |
| GATE CSE 1997 | 57 | 117 | 52 | Unverified | 0 |
| GATE CSE 1998 | 57 | 91 | 44 | Unverified | 0 |
| GATE CSE 1999 | 51 | 86 | 49 | Unverified | 0 |
| GATE CSE 2000 | 44 | 71 | 44 | Unverified | 0 |
| GATE CSE 2001 | 54 | 95 | 48 | Unverified | 0 |
| GATE CSE 2002 | 48 | 77 | 48 | Unverified | 0 |
| GATE CSE 2003 | 90 | 150 | 89 | Pass | 0 |
| GATE CSE 2004 | 90 | 150 | 90 | Pass | 0 |
| GATE CSE 2005 | 90 | 150 | 89 | Pass | 0 |
| GATE CSE 2006 | 85 | 150 | 85 | Pass | 0 |
| GATE CSE 2007 | 85 | 150 | 85 | Pass | 0 |
| GATE CSE 2008 | 85 | 150 | 84 | Pass | 0 |
| GATE CSE 2009 | 60 | 100 | 60 | Pass | 0 |
| GATE CSE 2010 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2011 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2012 | 65 | 100 | 63 | Pass | 0 |
| GATE CSE 2013 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2014 Set 1 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2014 Set 2 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2014 Set 3 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2015 Set 1 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2015 Set 2 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2015 Set 3 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2016 Set 1 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2016 Set 2 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2017 Set 1 | 65 | 100 | 64 | Pass | 0 |
| GATE CSE 2017 Set 2 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2018 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2019 | 65 | 100 | 65 | Pass | 0 |
| GATE CSE 2020 | 65 | 100 | 64 | Pass | 65 |
| GATE CSE 2021 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2021 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2022 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2023 | 65 | 100 | 64 | Pass | 65 |
| GATE CSE 2024 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2024 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2025 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2025 Set 2 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2026 Set 1 | 65 | 100 | 65 | Pass | 65 |
| GATE CSE 2026 Set 2 | 65 | 100 | 65 | Pass | 65 |

## Reproducible checks

- `npm run pyq:readiness`: complete per-paper inventory and local assets; `-- --write` refreshes `references/pyq-readiness-audit.json`.
- `npm run pyq:keys:audit`: compares the bank to the independent official-key fixture, fails on identity drift or differing keys/types/marks.
- `node scripts/audit-pyq-practice.mjs`: provenance mappings, duplicate keys and quarantine coverage.
- `npm run pyq:marks:audit` and `npm run pyq:audit`: mark-evidence and taxonomy checks.
- `src/__tests__/pyq-official-keys.test.ts` and `backends/python/tests/test_pyq_official_keys.py`: all 715 key rows, every MSQ selection, numerical boundaries/gaps, bonus marks and snapshot preservation.
- `src/__tests__/pyq-bank-render-audit.test.ts`: rendering and keyed-option access for all 4,334 records.
- `tests/local-skills/pyq-official-grading.spec.ts`: real browser → disposable SQLite API → saved receipt checks. Never submits an answer in the learner’s workspace.

## Evidence files

- [Per-paper inventory](../references/pyq-readiness-audit.json)
- [Official source-key fixture](../references/pyq-official-keys/2020-2026.json)
- [Before/after correction ledger](../references/pyq-official-key-corrections.json)
- [Provenance and duplicate audit](../references/pyq-practice-audit.json)
- [Historical mark-evidence ledger](../public/pyq/marks-audit.json)

## Official sources

- [GATE 2020 CS key](https://gate2024.iisc.ac.in/wp-content/uploads/2020/cs_2020.pdf)
- [GATE 2021 CS1 key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2021/cs_merged_2021.pdf)
- [GATE 2021 CS2 key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2021/cs_merged_2021.pdf)
- [GATE 2022 CS key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2022/cs_2022.pdf)
- [GATE 2023 CS key](https://gate2026.iitg.ac.in/doc/download/Answer_keys2023/CS_ANS_GATE2023.pdf)
- [GATE 2024 CS1 key](https://gate2024.iisc.ac.in/wp-content/uploads/2024/CS1FinalAnswerKey.pdf)
- [GATE 2024 CS2 key](https://gate2024.iisc.ac.in/wp-content/uploads/2024/CS2FinalAnswerKey.pdf)
- [GATE 2025 CS1 key](https://gate2025.iitr.ac.in/doc/2025/2025_Key/CS1_Keys.pdf)
- [GATE 2025 CS2 key](https://gate2025.iitr.ac.in/doc/2025/2025_Key/CS2_Keys.pdf)
- [GATE 2026 CS1 key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS1_Keys.pdf)
- [GATE 2026 CS2 key](https://gate2026.iitg.ac.in/doc/download/2026/Keys/CS2_Keys.pdf)

Source downloads stay in ignored local scratch storage; only their provenance and extracted key evidence are committed. Learner records, private databases and saved answers are not included.

## Validation and local installation

- TypeScript checking and the macOS desktop build passed.
- 254 frontend tests passed across 36 files, including the complete bank rendering audit. Twelve backend tests passed.
- Four browser scenarios passed against a disposable local SQLite API: alternate MCQ answer, alternate MSQ set, disjoint NAT range and inclusive decimal boundary. The first browser harness needed its current fast-answer confirmation step and the final display expectation was corrected against the source key; these were test-harness adjustments.
- Installed and relaunched `/Applications/rebuild.app`; readiness reports local storage. Frontend bank files and installed backend grading code match the tested build.
- Verified all nine existing session records have identical hashes before and after installation. Historical attempts were not rewritten. A local application/database backup was retained outside version control.

Start a new practice set to use the corrected bank. Old sessions and receipts retain their recorded bank version and historical evidence. This audit does not certify every older or supplemental key, mark, worked explanation, or original-paper transcription.
