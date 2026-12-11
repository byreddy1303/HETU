import { describe, expect, it } from 'vitest';
import { createPyqExamConfig, finalizePyqExam, setPyqExamResponse } from '@/lib/pyq-exam';
import type { PyqQuestion } from '@/lib/pyq';
import { createPyqSessionRow } from '@/lib/pyq-session';
import {
  DEFAULT_TEST_SERIES_FILTERS,
  filterTestSeries,
  formatTestMarks,
  hasActiveTestSeriesFilters,
  organizeTestSeries,
  parseTestSeriesKey,
  resolveTestSeriesAssetUrls,
  testSeriesProgress,
  testSeriesSessionInfo,
  type TestSeriesDetail,
  type TestSeriesSummary
} from '@/lib/test-series';
import type { PyqAttemptRow, PyqSessionConfig, PyqSessionRow } from '@/types';

// Synthetic fixtures only: no imported coaching content belongs in tests.
const START_MS = Date.parse('2026-12-01T04:30:00.000Z');

const baseConfig: PyqSessionConfig = {
  subjectSlug: 'all',
  topicSlug: 'all',
  fromYear: 2026,
  toYear: 2026,
  type: 'all',
  order: 'oldest',
  count: 'all'
};

function question(id: string, answer: string, marks: 1 | 2 = 1): PyqQuestion {
  return {
    id,
    year: 2026,
    set: 1,
    number: id,
    paperLabel: 'Sample series test',
    subject: 'Algorithms',
    subjectSlug: 'algorithms',
    topic: 'Sorting',
    topicSlug: 'sorting',
    subtopics: [],
    marks,
    type: 'MCQ',
    answer,
    tolerance: null,
    answerStatus: 'available',
    html: `<p>${id}</p>`,
    sourceUrl: '',
    answerSource: null,
    bookSlug: 'local-test-series-zz'
  };
}

function summary(overrides: Partial<TestSeriesSummary> = {}): TestSeriesSummary {
  return {
    key: 'zz/sample-test-1',
    series: 'zz',
    seriesLabel: 'Sample Series',
    testId: 'sample-test-1',
    title: 'SAMPLE TEST 1 ALGORITHMS',
    shortTitle: 'Sample Test 1',
    group: 'Subject Wise',
    kind: 'subject',
    subjectLabel: 'Algorithms',
    subjectSlugs: ['algorithms', 'data-structure'],
    focusSubjectSlugs: ['algorithms'],
    durationMin: 30,
    questionCount: 2,
    sourceQuestionCount: 2,
    maxMarks: 3,
    sourceMaxMarks: 3,
    fullLength: false,
    hasSolutions: true,
    solutionCount: 2,
    keyComplete: true,
    bookSlug: 'local-test-series-zz',
    sections: [{ name: 'Technical', questionCount: 2 }],
    omittedQuestions: [],
    anomalies: [],
    reserved: false,
    reservedUntil: null,
    available: true,
    reservedNow: false,
    ...overrides
  };
}

const detail: TestSeriesDetail = {
  ...summary(),
  questionUids: [
    'local-test-series-zz:sample-test-1:q001',
    'local-test-series-zz:sample-test-1:q002'
  ],
  sections: [
    { name: 'General Aptitude', questionUids: ['local-test-series-zz:sample-test-1:q001'] },
    { name: 'Technical', questionUids: ['local-test-series-zz:sample-test-1:q002'] }
  ]
};

/** A finished run of the sample test with the given responses. */
function finishedRun(
  id: string,
  responses: string[],
  completedMs: number
): { session: PyqSessionRow; attempts: PyqAttemptRow[] } {
  const questions = [question('q1', 'A'), question('q2', 'B', 2)];
  const config = createPyqExamConfig(
    { ...baseConfig, mode: 'exam', testSeries: testSeriesSessionInfo(detail) },
    questions.map((item) => item.id),
    { durationSec: 1800 },
    completedMs - 60_000
  );
  let session: PyqSessionRow = {
    ...createPyqSessionRow(
      'user-1',
      'bank-1',
      config,
      questions,
      new Date(completedMs - 60_000).toISOString()
    ),
    id
  };
  questions.forEach((item, index) => {
    if (responses[index]) {
      session = setPyqExamResponse(session, item, responses[index], completedMs - 30_000);
    }
  });
  const finalized = finalizePyqExam({
    userId: 'user-1',
    session,
    questions,
    bankVersion: 'bank-1',
    reason: 'manual',
    nowMs: completedMs
  });
  return { session: finalized.session, attempts: finalized.attempts };
}

describe('test series keys and display', () => {
  it('accepts only "<series>/<test id>" keys', () => {
    expect(parseTestSeriesKey('zz/sample-test-1')).toEqual({
      series: 'zz',
      testId: 'sample-test-1'
    });
    for (const bad of ['zz', 'zz/', '/x', 'ZZ/x', 'zz/../x', 'zz/a/b', 'zz/.hidden']) {
      expect(parseTestSeriesKey(bad)).toBeNull();
    }
  });

  it('prints third-mark scores compactly', () => {
    expect(formatTestMarks(12)).toBe('12');
    expect(formatTestMarks(101 / 3)).toBe('33.67');
    expect(formatTestMarks(-1 / 3)).toBe('−0.33');
    expect(formatTestMarks(2.5)).toBe('2.5');
  });

  it('freezes a section map for the session', () => {
    expect(testSeriesSessionInfo(detail)).toEqual({
      key: 'zz/sample-test-1',
      series: 'zz',
      seriesLabel: 'Sample Series',
      shortTitle: 'Sample Test 1',
      fullLength: false,
      durationMin: 30,
      maxMarks: 3,
      sections: {
        'local-test-series-zz:sample-test-1:q001': 'General Aptitude',
        'local-test-series-zz:sample-test-1:q002': 'Technical'
      }
    });
  });

  it('points imported images at an absolute local backend only', () => {
    const html = '<p><img src="/v1/test-series/assets/zz/t/q001.png" alt="Q1"></p>';
    expect(resolveTestSeriesAssetUrls(html, 'http://127.0.0.1:8765')).toBe(
      '<p><img src="http://127.0.0.1:8765/v1/test-series/assets/zz/t/q001.png" alt="Q1"></p>'
    );
    expect(resolveTestSeriesAssetUrls(html, '/api')).toBe(html);
    const other = '<p><img src="/v1/other/q001.png"></p>';
    expect(resolveTestSeriesAssetUrls(other, 'http://127.0.0.1:8765')).toBe(other);
  });
});

describe('test series progress', () => {
  it('reports new tests as new and ignores sessions from other sources', () => {
    const plain = { ...finishedRun('plain', ['A', 'B'], START_MS).session };
    plain.config = { ...plain.config, testSeries: undefined };
    expect(testSeriesProgress([plain], []).size).toBe(0);
  });

  it('keeps first and best scores, and resumes an open run before counting', () => {
    const first = finishedRun('run-1', ['A', 'C'], START_MS);
    const second = finishedRun('run-2', ['A', 'B'], START_MS + 86_400_000);
    const open = {
      ...finishedRun('run-3', [], START_MS + 2 * 86_400_000).session,
      status: 'paused' as const,
      completed_at: null
    };
    const abandoned = {
      ...finishedRun('run-4', ['B', 'B'], START_MS + 3 * 86_400_000).session,
      status: 'abandoned' as const
    };

    const attempted = testSeriesProgress(
      [second.session, first.session],
      [...first.attempts, ...second.attempts]
    ).get('zz/sample-test-1');
    expect(attempted).toMatchObject({
      status: 'attempted',
      completedCount: 2,
      firstScore: 1 / 3,
      bestScore: 3,
      openSession: null
    });

    const inProgress = testSeriesProgress(
      [first.session, second.session, open, abandoned],
      [...first.attempts, ...second.attempts]
    ).get('zz/sample-test-1');
    expect(inProgress?.status).toBe('in-progress');
    expect(inProgress?.openSession?.id).toBe('run-3');
    expect(inProgress?.completedCount).toBe(2);
  });
});

describe('test series filters', () => {
  const tests = [
    summary(),
    summary({
      key: 'yy/mock-1',
      series: 'yy',
      seriesLabel: 'Other Series',
      title: 'FULL MOCK 1',
      shortTitle: 'Full Mock 1',
      kind: 'full-length',
      subjectLabel: 'Mock GATE',
      subjectSlugs: ['algorithms', 'databases'],
      focusSubjectSlugs: [],
      reserved: true,
      reservedUntil: '2027-01-01',
      reservedNow: true
    })
  ];
  const keys = (filters: Partial<typeof DEFAULT_TEST_SERIES_FILTERS>) =>
    filterTestSeries(tests, { ...DEFAULT_TEST_SERIES_FILTERS, ...filters }, new Map()).map(
      (test) => test.key
    );

  it('filters by series, type, focus subject, status and words', () => {
    expect(keys({})).toEqual(['zz/sample-test-1', 'yy/mock-1']);
    expect(keys({ series: 'yy' })).toEqual(['yy/mock-1']);
    expect(keys({ kind: 'subject' })).toEqual(['zz/sample-test-1']);
    // A mock covers many subjects but is not *about* algorithms.
    expect(keys({ subject: 'algorithms' })).toEqual(['zz/sample-test-1']);
    expect(keys({ status: 'reserved' })).toEqual(['yy/mock-1']);
    expect(keys({ status: 'new' })).toEqual(['zz/sample-test-1', 'yy/mock-1']);
    expect(keys({ status: 'attempted' })).toEqual([]);
    expect(keys({ search: 'other mock' })).toEqual(['yy/mock-1']);
  });
});

describe('organizing tests', () => {
  const tests = [
    summary({ key: 'zz/subject-1', kind: 'subject', shortTitle: 'Subject 1' }),
    summary({ key: 'zz/topic-1', kind: 'topic', shortTitle: 'Topic 1' }),
    summary({ key: 'zz/topic-2', kind: 'topic', shortTitle: 'Topic 2' }),
    summary({
      key: 'zz/ds-topic-1',
      kind: 'topic',
      focusSubjectSlugs: ['data-structure', 'algorithms']
    }),
    summary({ key: 'zz/mock-1', kind: 'full-length', focusSubjectSlugs: [], reservedNow: true }),
    summary({ key: 'zz/mock-2', kind: 'full-length', focusSubjectSlugs: [] }),
    summary({ key: 'zz/mixed-1', kind: 'multi-subject', focusSubjectSlugs: [] })
  ];
  const order = [
    { slug: 'data-structure', label: 'Data Structure' },
    { slug: 'algorithms', label: 'Algorithms' }
  ];

  it('puts every test in exactly one group, subjects in syllabus order', () => {
    const organized = organizeTestSeries(tests, new Map(), order);
    expect(organized.mocks.tests.map((test) => test.key)).toEqual(['zz/mock-1', 'zz/mock-2']);
    expect(organized.mixed.tests.map((test) => test.key)).toEqual(['zz/mixed-1']);
    expect(organized.subjects.map((group) => [group.id, group.label])).toEqual([
      ['data-structure', 'Data Structure'],
      ['algorithms', 'Algorithms']
    ]);
    // Topic tests first, then whole-subject tests, source order kept within each.
    expect(organized.subjects[1].tests.map((test) => test.key)).toEqual([
      'zz/topic-1',
      'zz/topic-2',
      'zz/subject-1'
    ]);
    const grouped =
      organized.mocks.tests.length +
      organized.mixed.tests.length +
      organized.subjects.reduce((sum, group) => sum + group.tests.length, 0);
    expect(grouped).toBe(tests.length);
  });

  it('suggests the open run first, then the first untaken open test', () => {
    const fresh = organizeTestSeries(tests, new Map(), order);
    expect(fresh.mocks.next?.key).toBe('zz/mock-2');
    expect(fresh.subjects[1].next?.key).toBe('zz/topic-1');
    expect(fresh.continueTests).toEqual([]);

    const run = finishedRun('run-1', ['A', 'B'], START_MS);
    const done = new Map([
      [
        'zz/topic-1',
        { ...testSeriesProgress([run.session], run.attempts).get('zz/sample-test-1')! }
      ]
    ]);
    const afterOne = organizeTestSeries(tests, done, order);
    expect(afterOne.subjects[1].doneCount).toBe(1);
    expect(afterOne.subjects[1].next?.key).toBe('zz/topic-2');

    const open = new Map(done);
    open.set('zz/subject-1', {
      ...done.get('zz/topic-1')!,
      status: 'in-progress',
      openSession: run.session
    });
    const resuming = organizeTestSeries(tests, open, order);
    expect(resuming.subjects[1].next?.key).toBe('zz/subject-1');
    expect(resuming.subjects[1].nextIsOpen).toBe(true);
    expect(resuming.continueTests.map((test) => test.key)).toEqual(['zz/subject-1']);
  });

  it('treats only non-default filters as active', () => {
    expect(hasActiveTestSeriesFilters(DEFAULT_TEST_SERIES_FILTERS)).toBe(false);
    expect(hasActiveTestSeriesFilters({ ...DEFAULT_TEST_SERIES_FILTERS, search: '  ' })).toBe(
      false
    );
    expect(hasActiveTestSeriesFilters({ ...DEFAULT_TEST_SERIES_FILTERS, kind: 'topic' })).toBe(
      true
    );
  });
});
