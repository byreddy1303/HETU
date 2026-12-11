import { apiRequest } from '@/lib/fastapi-client';
import { backendConfig } from '@/lib/backend-config';
import type { PyqQuestion } from '@/lib/pyq';
import { guardPyqQuestionIntegrity } from '@/lib/pyq-integrity';
import { aggregatePyqAttemptScores } from '@/lib/pyq-session';
import type { PyqAttemptRow, PyqSessionRow, PyqTestSeriesSessionInfo } from '@/types';

/** Local coaching tests imported by scripts/import-test-series.py. The index,
 * questions and images are served only by the desktop app's local backend. */

export type TestSeriesKind =
  'full-length' | 'topic' | 'subject' | 'multi-subject' | 'demo' | 'other';

export interface TestSeriesSummary {
  key: string;
  series: string;
  seriesLabel: string;
  testId: string;
  title: string;
  shortTitle: string;
  group: string;
  kind: TestSeriesKind;
  subjectLabel: string;
  /** Subjects the questions may be tagged to (tagging scope). */
  subjectSlugs: string[];
  /** Subjects the test is about; empty for mixed papers and mocks. */
  focusSubjectSlugs?: string[];
  durationMin: number;
  questionCount: number;
  sourceQuestionCount: number;
  maxMarks: number;
  sourceMaxMarks: number;
  fullLength: boolean;
  hasSolutions: boolean;
  solutionCount: number;
  keyComplete: boolean;
  bookSlug: string;
  sections: { name: string; questionCount: number }[];
  omittedQuestions: { number: number; reason: string }[];
  anomalies: string[];
  reserved: boolean;
  reservedUntil: string | null;
  /** Every question resolves to a playable bank question. */
  available: boolean;
  /** Reserved and today is before the reserve date. */
  reservedNow: boolean;
}

export interface TestSeriesIndex {
  version: number;
  source: string;
  generatedAt: string;
  bankVersion: string;
  tests: TestSeriesSummary[];
}

export interface TestSeriesDetail extends Omit<
  TestSeriesSummary,
  'sections' | 'available' | 'reservedNow'
> {
  questionUids: string[];
  sections: { name: string; questionUids: string[] }[];
}

export interface TestSeriesPaper {
  bankVersion: string;
  test: TestSeriesDetail;
  questions: PyqQuestion[];
}

export type TestSeriesStatus = 'new' | 'in-progress' | 'attempted';

export interface TestSeriesProgress {
  status: TestSeriesStatus;
  /** The active or paused session to resume, newest first. */
  openSession: PyqSessionRow | null;
  completedCount: number;
  firstScore: number | null;
  bestScore: number | null;
  lastCompletedAt: string | null;
}

const SERIES_RE = /^[a-z]{1,20}$/;
const TEST_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,119}$/;

export function parseTestSeriesKey(key: string): { series: string; testId: string } | null {
  const [series, testId, ...rest] = key.split('/');
  if (rest.length || !series || !testId) return null;
  if (!SERIES_RE.test(series) || !TEST_ID_RE.test(testId)) return null;
  return { series, testId };
}

export function loadTestSeriesIndex(): Promise<TestSeriesIndex> {
  return apiRequest<TestSeriesIndex>('/v1/test-series/tests');
}

/** One test's questions in paper order. Reserved tests need an explicit
 * `allowReserved`; resuming a session that is already open passes it too. */
export async function loadTestSeriesPaper(
  key: string,
  options: { allowReserved?: boolean } = {}
): Promise<TestSeriesPaper> {
  const parsed = parseTestSeriesKey(key);
  if (!parsed) throw new Error('That test key is not valid.');
  const query = options.allowReserved ? '?allow_reserved=true' : '';
  const payload = await apiRequest<TestSeriesPaper>(
    `/v1/test-series/tests/${encodeURIComponent(parsed.series)}/${encodeURIComponent(parsed.testId)}/questions${query}`
  );
  const questions = payload.questions.map(guardPyqQuestionIntegrity);
  const ids = questions.map((question) => question.id);
  if (
    ids.length !== payload.test.questionUids.length ||
    ids.some((id, index) => id !== payload.test.questionUids[index])
  ) {
    throw new Error('This test changed while loading. Refresh and try again.');
  }
  return { ...payload, questions };
}

/** Frozen per-session copy of what the exam screen and result page need. */
export function testSeriesSessionInfo(test: TestSeriesDetail): PyqTestSeriesSessionInfo {
  const sections: Record<string, string> = {};
  for (const section of test.sections) {
    for (const uid of section.questionUids) sections[uid] = section.name;
  }
  return {
    key: test.key,
    series: test.series,
    seriesLabel: test.seriesLabel,
    shortTitle: test.shortTitle,
    fullLength: test.fullLength,
    durationMin: test.durationMin,
    maxMarks: test.maxMarks,
    sections
  };
}

function sessionScore(session: PyqSessionRow, attempts: readonly PyqAttemptRow[]): number {
  const own = attempts.filter((attempt) => attempt.pyq_session_id === session.id);
  return aggregatePyqAttemptScores(own).scoreThirds / 3;
}

/** Status and scores for every test from local sessions; abandoned runs do not count. */
export function testSeriesProgress(
  sessions: readonly PyqSessionRow[],
  attempts: readonly PyqAttemptRow[]
): Map<string, TestSeriesProgress> {
  const byKey = new Map<string, PyqSessionRow[]>();
  for (const session of sessions) {
    const key = session.config.testSeries?.key;
    if (!key || session.config.mode !== 'exam') continue;
    byKey.set(key, [...(byKey.get(key) ?? []), session]);
  }
  const attemptsBySession = new Map<string, PyqAttemptRow[]>();
  for (const attempt of attempts) {
    if (!attempt.pyq_session_id) continue;
    const list = attemptsBySession.get(attempt.pyq_session_id);
    if (list) list.push(attempt);
    else attemptsBySession.set(attempt.pyq_session_id, [attempt]);
  }
  const progress = new Map<string, TestSeriesProgress>();
  for (const [key, rows] of byKey) {
    const open = rows
      .filter((row) => row.status === 'active' || row.status === 'paused')
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    const completed = rows
      .filter((row) => row.status === 'completed')
      .sort((a, b) =>
        (a.completed_at ?? a.updated_at).localeCompare(b.completed_at ?? b.updated_at)
      );
    const scores = completed.map((row) => sessionScore(row, attemptsBySession.get(row.id) ?? []));
    progress.set(key, {
      status: open.length ? 'in-progress' : completed.length ? 'attempted' : 'new',
      openSession: open[0] ?? null,
      completedCount: completed.length,
      firstScore: scores.length ? scores[0] : null,
      bestScore: scores.length ? Math.max(...scores) : null,
      lastCompletedAt: completed.length
        ? (completed[completed.length - 1].completed_at ??
          completed[completed.length - 1].updated_at)
        : null
    });
  }
  return progress;
}

export const EMPTY_TEST_SERIES_PROGRESS: TestSeriesProgress = {
  status: 'new',
  openSession: null,
  completedCount: 0,
  firstScore: null,
  bestScore: null,
  lastCompletedAt: null
};

/** Marks in thirds print as at most two decimals: 33.67, −0.33, 12. */
export function formatTestMarks(marks: number): string {
  const rounded = Math.round(marks * 100) / 100;
  const text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, '');
  return text.replace(/^-/, '−');
}

const LOCAL_ASSET_SRC = /(<img\b[^>]*?\bsrc=)(["'])(\/v1\/test-series\/assets\/)/gi;

/** Imported question images are served by the local backend. When the UI runs
 * on another origin (the Vite dev server), point them at the backend. */
export function resolveTestSeriesAssetUrls(html: string, apiUrl = backendConfig.apiUrl): string {
  if (!/^https?:\/\//.test(apiUrl) || !html.includes('/v1/test-series/assets/')) return html;
  return html.replace(
    LOCAL_ASSET_SRC,
    (_match, prefix: string, quote: string, path: string) => `${prefix}${quote}${apiUrl}${path}`
  );
}

export interface TestSeriesFilters {
  search: string;
  series: string;
  kind: string;
  subject: string;
  status: string;
}

export const DEFAULT_TEST_SERIES_FILTERS: TestSeriesFilters = {
  search: '',
  series: 'all',
  kind: 'all',
  subject: 'all',
  status: 'all'
};

export function filterTestSeries(
  tests: readonly TestSeriesSummary[],
  filters: TestSeriesFilters,
  progress: ReadonlyMap<string, TestSeriesProgress>
): TestSeriesSummary[] {
  const words = filters.search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return tests.filter((test) => {
    if (filters.series !== 'all' && test.series !== filters.series) return false;
    if (filters.kind !== 'all' && test.kind !== filters.kind) return false;
    if (
      filters.subject !== 'all' &&
      !(test.focusSubjectSlugs ?? test.subjectSlugs).includes(filters.subject)
    ) {
      return false;
    }
    const status = progress.get(test.key)?.status ?? 'new';
    if (
      filters.status === 'reserved'
        ? !test.reservedNow
        : filters.status !== 'all' && status !== filters.status
    ) {
      return false;
    }
    if (!words.length) return true;
    const haystack =
      `${test.title} ${test.shortTitle} ${test.seriesLabel} ${test.subjectLabel} ${test.group}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

export const TEST_SERIES_KIND_LABELS: Record<TestSeriesKind, string> = {
  'full-length': 'Full length',
  subject: 'Subject',
  topic: 'Topic',
  'multi-subject': 'Multi-subject',
  demo: 'Demo',
  other: 'Other'
};

export function hasActiveTestSeriesFilters(filters: TestSeriesFilters): boolean {
  return (Object.keys(DEFAULT_TEST_SERIES_FILTERS) as (keyof TestSeriesFilters)[]).some(
    (key) => filters[key].trim() !== DEFAULT_TEST_SERIES_FILTERS[key]
  );
}

export interface TestSeriesGroup {
  /** "mocks", "mixed", or a subject slug. */
  id: string;
  label: string;
  tests: TestSeriesSummary[];
  doneCount: number;
  /** The run to resume, or the first untaken open test in group order. */
  next: TestSeriesSummary | null;
  /** `next` is a run already in progress. */
  nextIsOpen: boolean;
}

export interface OrganizedTestSeries {
  /** Tests with an open run, newest first. They also stay in their group. */
  continueTests: TestSeriesSummary[];
  mocks: TestSeriesGroup;
  subjects: TestSeriesGroup[];
  mixed: TestSeriesGroup;
}

/** Short focused tests come before whole-subject tests within a subject. */
const KIND_ORDER: Record<TestSeriesKind, number> = {
  topic: 0,
  demo: 1,
  subject: 2,
  'multi-subject': 3,
  other: 4,
  'full-length': 5
};

function groupOf(
  id: string,
  label: string,
  tests: TestSeriesSummary[],
  progress: ReadonlyMap<string, TestSeriesProgress>
): TestSeriesGroup {
  const status = (test: TestSeriesSummary) => progress.get(test.key)?.status ?? 'new';
  const open = tests.find((test) => status(test) === 'in-progress');
  return {
    id,
    label,
    tests,
    doneCount: tests.filter((test) => status(test) === 'attempted').length,
    next:
      open ??
      tests.find((test) => status(test) === 'new' && test.available && !test.reservedNow) ??
      null,
    nextIsOpen: open !== undefined
  };
}

/** Turn the flat index into a short list: mocks, one group per subject in
 * syllabus order, and mixed papers. A test belongs to exactly one group; a
 * combined-subject test (e.g. DS and Algorithms) sits under its first subject. */
export function organizeTestSeries(
  tests: readonly TestSeriesSummary[],
  progress: ReadonlyMap<string, TestSeriesProgress>,
  subjectOrder: readonly { slug: string; label: string }[] = []
): OrganizedTestSeries {
  const mocks: TestSeriesSummary[] = [];
  const mixed: TestSeriesSummary[] = [];
  const bySubject = new Map<string, TestSeriesSummary[]>();
  for (const test of tests) {
    const focus = test.focusSubjectSlugs ?? [];
    if (test.kind === 'full-length') mocks.push(test);
    else if (['topic', 'subject', 'demo'].includes(test.kind) && focus.length > 0) {
      bySubject.set(focus[0], [...(bySubject.get(focus[0]) ?? []), test]);
    } else mixed.push(test);
  }
  const rank = new Map(subjectOrder.map((subject, position) => [subject.slug, position]));
  const labels = new Map(subjectOrder.map((subject) => [subject.slug, subject.label]));
  const subjects = [...bySubject]
    .sort(
      ([a], [b]) =>
        (rank.get(a) ?? Number.MAX_SAFE_INTEGER) - (rank.get(b) ?? Number.MAX_SAFE_INTEGER) ||
        a.localeCompare(b)
    )
    .map(([slug, rows]) =>
      groupOf(
        slug,
        labels.get(slug) ?? slug.replace(/-/g, ' '),
        // Stable sort keeps the source order (series, then number) inside a kind.
        [...rows].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]),
        progress
      )
    );
  const continueTests = tests
    .filter((test) => progress.get(test.key)?.status === 'in-progress')
    .sort((a, b) =>
      (progress.get(b.key)?.openSession?.updated_at ?? '').localeCompare(
        progress.get(a.key)?.openSession?.updated_at ?? ''
      )
    );
  return {
    continueTests,
    mocks: groupOf('mocks', 'Full-length mocks', mocks, progress),
    subjects,
    mixed: groupOf('mixed', 'Mixed practice', mixed, progress)
  };
}
