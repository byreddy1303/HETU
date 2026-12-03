#!/usr/bin/env node
// Whole-bank structural inventory. Source review is reported separately from
// availability: an existing key or a 100-mark total does not prove correctness.
import { verifiedPdfAnswerKeyMark } from './pyq-marks.mjs';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { INDEPENDENT_ANSWER_OVERRIDES, OFFICIAL_KEY_REVIEW } from './pyq-answer-overrides.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => JSON.parse(readFileSync(path.join(root, p), 'utf8'));
const manifest = read('public/pyq/manifest.json');
const reviewed = new Set(OFFICIAL_KEY_REVIEW.papers.flatMap((p) => p.rows.map((r) => r.id)));
const quarantine = new Set(read('src/data/pyq-key-conflicts.json').flatMap((c) => c.ids));
const errors = [];
const questions = manifest.subjects.flatMap((subject) => {
  const data = read(`public${subject.file}`);
  if (data.bankVersion !== manifest.bankVersion || data.questions.length !== subject.count)
    errors.push(`Manifest mismatch: ${subject.slug}`);
  return data.questions;
});
const objective = (q) =>
  ['MCQ', 'MSQ', 'NAT'].includes(q.type) &&
  q.answerStatus === 'available' &&
  q.answer != null &&
  !quarantine.has(q.id);
const scoreable = (q) => objective(q) && (
  [1, 2].includes(q.marks) ||
  (q.marks != null && verifiedPdfAnswerKeyMark(q.answerSource) === q.marks)
);
const ga = (q) => q.subjectSlug === 'general-aptitude' || /^GA[-_\s]*\d+/i.test(q.number);
const groups = new Map();
const images = new Set();
for (const q of questions) {
  const key = `${q.bookSlug}|${q.paperLabel}`;
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(q);
  if (!q.html?.trim()) errors.push(`Empty question: ${q.id}`);
  if (q.marks != null && (!Number.isInteger(q.marks) || q.marks <= 0))
    errors.push(`Invalid mark: ${q.id}`);
  for (const match of q.html.matchAll(/<img[^>]*src=["']([^"']+)/gi)) {
    images.add(match[1]);
    if (!match[1].startsWith('/pyq/images/') || !existsSync(path.join(root, 'public', match[1])))
      errors.push(`Missing/nonlocal image: ${q.id}: ${match[1]}`);
  }
}
if (
  questions.length !== manifest.questionCount ||
  new Set(questions.map((q) => q.id)).size !== questions.length
)
  errors.push('Question total or unique IDs mismatch');
const papers = [...groups.values()]
  .map((rows) => {
    const q = rows[0];
    const expected =
      q.bookSlug !== 'gate-cse' || q.year < 2003
        ? null
        : q.year <= 2005
          ? { questions: 90, marks: 150 }
          : q.year <= 2008
            ? { questions: 85, marks: 150 }
            : q.year === 2009
              ? { questions: 60, marks: 100 }
              : { questions: 65, marks: 100 };
    const markSum = rows.reduce((sum, r) => sum + (r.marks ?? 0), 0);
    let missingSlots = null;
    let duplicateSlots = null;
    if (expected) {
      const slots = rows.map((r) => {
        const n = Number(r.number.match(/\d+/)?.[0]);
        if (q.year === 2005 && n >= 81) return `CS:${r.number.toLowerCase().replace('-', '')}`;
        if (q.year < 2010) return `CS:${n}`;
        return ga(r) ? `GA:${q.year <= 2013 ? n - 55 : n}` : `CS:${n}`;
      });
      const expectedSlots =
        q.year === 2005
          ? [
              ...Array.from({ length: 80 }, (_, i) => `CS:${i + 1}`),
              ...Array.from({ length: 5 }, (_, i) => [`CS:${i + 81}a`, `CS:${i + 81}b`]).flat()
            ]
          : q.year < 2010
            ? Array.from({ length: expected.questions }, (_, i) => `CS:${i + 1}`)
            : [
                ...Array.from({ length: 10 }, (_, i) => `GA:${i + 1}`),
                ...Array.from({ length: 55 }, (_, i) => `CS:${i + 1}`)
              ];
      missingSlots = expectedSlots.filter((s) => !slots.includes(s));
      duplicateSlots = [...new Set(slots.filter((s, i) => slots.indexOf(s) !== i))];
    }
    const coverage = expected
      ? rows.length === expected.questions &&
        markSum === expected.marks &&
        !missingSlots.length &&
        !duplicateSlots.length
        ? 'structure-complete'
        : 'needs-review'
      : q.bookSlug === 'gate-cse'
        ? 'legacy-coverage-unverified'
        : 'supplemental-or-filtered';
    return {
      book: q.bookSlug,
      paper: q.paperLabel,
      year: q.year,
      set: q.set,
      questionCount: rows.length,
      marksRepresented: markSum,
      expected,
      coverage,
      missingSlots,
      duplicateSlots,
      availableObjectiveKeys: rows.filter(objective).length,
      standardScorableQuestions: rows.filter(scoreable).length,
      unavailableObjectiveKeyIds: rows.filter((r) => !objective(r)).map((r) => r.id),
      missingMarkIds: rows.filter((r) => r.marks == null).map((r) => r.id),
      officialKeysReviewedThisAudit: rows.filter((r) => reviewed.has(r.id)).length,
      independentlyWorkedKeys: rows.filter((r) => Object.hasOwn(INDEPENDENT_ANSWER_OVERRIDES, r.id)).length
    };
  })
  .sort((a, b) => a.book.localeCompare(b.book) || a.year - b.year || (a.set ?? 0) - (b.set ?? 0));
const expectedCseLabels = Array.from({ length: 37 }, (_, i) => 1990 + i).flatMap((year) => {
  const sets = [2014, 2015].includes(year)
    ? 3
    : [2016, 2017, 2021, 2024, 2025, 2026].includes(year)
      ? 2
      : 0;
  return sets
    ? Array.from({ length: sets }, (_, i) => `GATE CSE ${year} Set ${i + 1}`)
    : [`GATE CSE ${year}`];
});
const report = {
  auditedOn: '2026-12-03',
  bankVersion: manifest.bankVersion,
  counts: {
    questions: questions.length,
    books: manifest.books.length,
    paperGroups: papers.length,
    csePapers: papers.filter((p) => p.book === 'gate-cse').length,
    missingCsePaperLabels: expectedCseLabels.filter(
      (label) => !papers.some((p) => p.book === 'gate-cse' && p.paper === label)
    ),
    locallyPresentImages: images.size,
    availableObjectiveKeys: questions.filter(objective).length,
    standardScorableQuestions: questions.filter(scoreable).length,
    missingMarks: questions.filter((q) => q.marks == null).length,
    quarantinedRows: quarantine.size,
    officialKeysReviewedThisAudit: reviewed.size,
    independentlyWorkedKeys: Object.keys(INDEPENDENT_ANSWER_OVERRIDES).length
  },
  errors,
  papers,
  limits: [
    'Structure-complete checks counts, slots and marks, not every word, option or diagram against the original paper.',
    `Independent source-key reconciliation covers ${reviewed.size} questions across CSE and reviewed supplemental collections.`,
    'Older CSE and filtered supplemental collections must not be called complete official papers without original-paper reconciliation.',
    'Available objective keys and stored integrity labels do not certify independent answer correctness.',
    'Missing supplemental marks and quarantined conflicts are retained explicitly; no values were guessed.'
  ]
};
if (process.argv.includes('--write'))
  writeFileSync(
    path.join(root, 'references/pyq-readiness-audit.json'),
    JSON.stringify(report, null, 2) + '\n'
  );
console.log(
  JSON.stringify(
    {
      ...report.counts,
      structuralErrors: errors.length,
      cseCoverage: papers
        .filter((p) => p.book === 'gate-cse')
        .reduce((a, p) => ((a[p.coverage] = (a[p.coverage] ?? 0) + 1), a), {})
    },
    null,
    2
  )
);
if (errors.length || report.counts.missingCsePaperLabels.length) process.exitCode = 1;
