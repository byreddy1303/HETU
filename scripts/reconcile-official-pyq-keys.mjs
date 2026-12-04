#!/usr/bin/env node
// Read-only by default. --write applies reviewed key fields and paper identities.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  OFFICIAL_KEY_REVIEW,
  OFFICIAL_KEY_COUNTS,
  INDEPENDENT_KEY_REVIEW,
  REVIEWED_ANSWER_OVERRIDES
} from './pyq-answer-overrides.mjs';
import { PYQ_BANK_VERSION } from './pyq-taxonomy.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (file) => JSON.parse(readFileSync(path.join(root, file), 'utf8'));
const write = (file, data, pretty = false) =>
  writeFileSync(path.join(root, file), JSON.stringify(data, null, pretty ? 2 : undefined) + '\n');
const manifest = read('public/pyq/manifest.json');
const payloads = manifest.subjects.map((s) => ({
  file: `public${s.file}`,
  data: read(`public${s.file}`)
}));
const byId = new Map(payloads.flatMap(({ data }) => data.questions.map((q) => [q.id, q])));
const refiled = new Map(INDEPENDENT_KEY_REVIEW.papers.flatMap((paper) =>
  paper.rows.filter((row) => row.archiveBookSlug).map((row) => [row.id, paper.bookSlug])
));
const changes = [];
const officialChanges = [];
for (const paper of [...OFFICIAL_KEY_REVIEW.papers, ...INDEPENDENT_KEY_REVIEW.papers]) {
  const bookSlug = paper.bookSlug ?? 'gate-cse';
  const originalQuestionCount = paper.questionCount ?? 65;
  const maxSlot = bookSlug === 'gate-cse' ? originalQuestionCount : 100;
  const withheld = paper.withheld ?? [];
  const coverage = [...paper.rows, ...withheld];
  const archiveSubset = paper.coverage === 'archived-subset';
  const coverageById = new Map(coverage.map((row) => [row.id, row]));
  const slot = (row) => `${row.number}${/^[a-z]$/.test(row.printedPart) ? row.printedPart : ''}`;
  const paperSlots = [...paper.rows, ...withheld.filter((row) => {
    const canonical = coverageById.get(row.duplicateOf);
    if (canonical && !canonical.duplicateOf && slot(canonical) === slot(row)) return false;
    if (row.number != null || !row.supportingSourceUrl?.startsWith('https://')) return true;
    if (row.sourceMatch === 'unmatched' && row.archiveNumber === byId.get(row.id)?.number) return false;
    return !(archiveSubset && byId.has(row.duplicateOf));
  })];
  if (archiveSubset) {
    const archiveUids = [...byId.values()].filter((q) =>
      (refiled.get(q.id) ?? q.bookSlug) === bookSlug && q.year === paper.year && q.set === paper.set
    ).map((q) => q.id);
    const reviewedUids = new Set(coverage.map((row) => row.id));
    if (reviewedUids.size !== archiveUids.length || archiveUids.some((uid) => !reviewedUids.has(uid)))
      throw new Error(`Incomplete archive review: ${bookSlug}/${paper.year}/${paper.set}`);
  }
  if (
    (!paper.rows.length &&
      (!withheld.length || !paper.questionPaperUrl?.startsWith('https://') ||
        !/^[0-9a-f]{64}$/.test(paper.questionPaperSha256))) ||
    new Set(paperSlots.map(archiveSubset ? slot : (row) => row.number)).size !== paperSlots.length ||
    paperSlots.some((r) => !Number.isInteger(r.number) || r.number < 1 || r.number > maxSlot) ||
    (bookSlug === 'gate-cse' && !archiveSubset &&
      (coverage.length !== originalQuestionCount ||
        coverage.reduce((sum, r) => sum + r.marks, 0) !== (paper.totalMarks ?? 100)))
  )
    throw new Error(`Invalid evidence coverage: ${paper.year}/${paper.set}`);
  for (const row of paper.rows) {
    const q = byId.get(row.id);
    const matchesSourcePaper = q?.year === paper.year && q?.set === paper.set;
    const matchesArchivedPaper = row.paperLabel &&
      q?.year === (row.archiveYear ?? paper.year) && q?.set === row.archiveSet;
    if (
      !q ||
      (q.bookSlug !== bookSlug && q.bookSlug !== row.archiveBookSlug) ||
      (!matchesSourcePaper && !matchesArchivedPaper) ||
      q.number !== row.archiveNumber ||
      createHash('sha256').update(q.html).digest('hex') !== row.contentSha256
    )
      throw new Error(
        `Source identity/content changed: ${row.id}; review the master-paper mapping`
      );
    const override = REVIEWED_ANSWER_OVERRIDES[row.id];
    const expected = {
      type: override.type,
      answer: override.answer,
      tolerance: override.tolerance,
      marks: row.marks,
      answerStatus: override.answerStatus,
      answerAlternatives: override.answerAlternatives,
      ...(override.choices ? { choices: override.choices } : {}),
      ...(override.source.kind === 'independent_paper_review' && { answerSource: override.source }),
      ...override.paperIdentity
    };
    const changed = Object.keys(expected).filter(
      (field) => JSON.stringify(q[field]) !== JSON.stringify(expected[field])
    );
    if (changed.length) {
      const change = {
        id: q.id,
        paper: q.paperLabel,
        masterNumber: row.number,
        fields: changed,
        before: Object.fromEntries(changed.map((f) => [f, q[f]])),
        after: Object.fromEntries(changed.map((f) => [f, expected[f]]))
      };
      changes.push(change);
      if (override.source.kind === 'pdf_answer_key') officialChanges.push(change);
    }
    if (process.argv.includes('--write'))
      Object.assign(q, expected, { answerSource: override.source });
  }
}
if (process.argv.includes('--write')) {
  for (const { file, data } of payloads) {
    data.bankVersion = PYQ_BANK_VERSION;
    write(file, data);
  }
  manifest.bankVersion = PYQ_BANK_VERSION;
  manifest.verifiedPdfMarkMetadata = {
    ...manifest.verifiedPdfMarkMetadata,
    questionCount: OFFICIAL_KEY_COUNTS.total,
    oneMarkCount: OFFICIAL_KEY_COUNTS.oneMark,
    twoMarkCount: OFFICIAL_KEY_COUNTS.twoMark
  };
  // The archive is useful, but older partial/descriptive papers are not certified complete.
  const verifiedYears = OFFICIAL_KEY_REVIEW.papers
    .filter((paper) => (paper.bookSlug ?? 'gate-cse') === 'gate-cse')
    .map((paper) => paper.year);
  manifest.books.find((b) => b.slug === 'gate-cse').description =
    `CSE PYQs from 1990–2026. Older archives include partial coverage and written questions. Keys for ${Math.min(...verifiedYears)}–${Math.max(...verifiedYears)} were reconciled with official PDFs.`;
  const countStatuses = (rows) =>
    Object.fromEntries(
      ['available', 'ambiguous', 'marks-to-all', 'unsupported'].map((status) => [
        status,
        rows.filter((q) => q.answerStatus === status).length
      ])
    );
  manifest.answerStatuses = countStatuses([...byId.values()]);
  for (const book of manifest.books)
    book.answerStatuses = countStatuses([...byId.values()].filter((q) => q.bookSlug === book.slug));
  write('public/pyq/manifest.json', manifest, true);
  const provenance = read('public/pyq/provenance.json');
  provenance.bankVersion = PYQ_BANK_VERSION;
  provenance.verifiedPdfMarkMetadata = manifest.verifiedPdfMarkMetadata;
  write('public/pyq/provenance.json', provenance, true);
  // Preserve the actual correction ledger on an idempotent second run.
  const ledgerFile = 'references/pyq-official-key-corrections.json';
  const prior = existsSync(path.join(root, ledgerFile)) ? read(ledgerFile).changes : [];
  const combined = [...prior.filter((c) => !officialChanges.some((n) => n.id === c.id)), ...officialChanges];
  if (officialChanges.length)
    write(
      'references/pyq-official-key-corrections.json',
      {
        reviewedOn: OFFICIAL_KEY_REVIEW.lastUpdatedOn ?? OFFICIAL_KEY_REVIEW.retrievedOn,
        bankVersion: PYQ_BANK_VERSION,
        checked: OFFICIAL_KEY_COUNTS.total,
        changes: combined
      },
      true
    );
}
console.log(
  JSON.stringify(
    {
      checked: OFFICIAL_KEY_COUNTS.total,
      independentlyChecked: Object.keys(REVIEWED_ANSWER_OVERRIDES).length - OFFICIAL_KEY_COUNTS.total,
      changedQuestions: changes.length,
      typeChanges: changes.filter((r) => r.fields.includes('type')).length,
      numericRangeChanges: changes.filter((r) => r.fields.includes('tolerance')).length,
      markChanges: changes.filter((r) => r.fields.includes('marks')).length
    },
    null,
    2
  )
);
if (changes.length && !process.argv.includes('--write')) process.exitCode = 1;
