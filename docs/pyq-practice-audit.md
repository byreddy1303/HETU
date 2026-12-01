# PYQ practice reliability audit

Audited 29 November–2 December 2026. Bank: `gate-and-cs-exams-1990-2026-v16-checked-practice-topics`.

The bank has 4,334 distinct records across 11 books and 298 paper groups. All 47 expected GATE CSE year/set labels from 1990 through 2026 are present. Presence is separate from a complete original-paper transcription or a trustworthy answer key.

## Checked practice collection

Fresh practice now uses only 715 source-reviewed questions from all 11 GATE CSE papers in 2020–2026. There are 713 ordinary questions and two official marks-to-all questions. Every paper has 65 questions and 100 marks. All 11 can be used as full papers; ordinary practice excludes the two bonus questions. The existing 2026 mock reserve remains protected.

Each checked prompt displays a lossless crop of the official paper, preserving formulae, diagrams, tables, options and page continuations. The review records the source PDF digest, page rectangles, image digest and exact question/key/mark fields. Crop boundaries were visually inspected and checked for cut text and omitted source lines. OCR was used only to locate labels on the scanned 2021 papers; displayed content is original paper pixels.

The primary topic pass checked the 605 technical questions against their prompts and the 110 aptitude entries against their paper section. It corrected 47 subject or topic assignments. Examples include IPv4 fragmentation under Network Layer, B+ trees under database indexing, and liveness analysis under compiler optimization. The API uses the checked primary topic for similar-question selection instead of the imported free-form tags. Each current label is locked in the admission records.

The local API filters subject lists, search, counts and recommendations to these approved records. Changed content, choices, keys, marks or missing/corrupt images fail admission. Direct submissions and recovery answers are also checked. Older paused sets with unchecked questions are withheld from the resume list; saved attempts and session membership are retained. Recovery loads the current checked prompt before accepting another response.

The other 3,619 bundled records remain in the archive, pending source review. Unreviewed private imports are likewise excluded from new checked practice, without deleting their files or history. This is a bounded review, not a claim that the entire historical archive is error-free.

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
| Question text and diagrams | Official paper crops checked for 2020–2026; the remaining archive is withheld from new practice |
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

- `npm run pyq:practice:audit`: checks all 715 admission records, source identities and image hashes. `scripts/audit-pyq-practice.py --pdf-dir <source-directory> --render-dir <scratch-directory>` reproduces the paper crops from recorded rectangles.
- `backends/python/tests/test_pyq_verification.py`: rejects missing evidence, changed content/keys/marks and missing/corrupt images; checks all 11 paper totals and archive retention.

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
- [Source crop coordinates and hashes](../references/pyq-source-layouts.json)
- [Primary topic corrections and rationale](../references/pyq-practice-topic-corrections.json)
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
- The backend suite passed 298 tests and skipped ten environment-dependent tests. The desktop suite passed 26 tests.
- Five browser scenarios passed against a disposable local SQLite API. They covered an alternate MCQ answer, an alternate MSQ set, a disjoint NAT range, an inclusive decimal boundary and a complete paper containing an official bonus question.
- The original 715 images reproduced byte for byte from the recorded source rectangles.

Start a new practice set to use the corrected bank. Old sessions and receipts retain their recorded bank version and historical evidence. This audit does not certify every older or supplemental key, mark, worked explanation, or original-paper transcription.
