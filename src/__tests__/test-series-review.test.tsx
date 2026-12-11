import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PyqQuestion } from '@/lib/pyq';
import {
  checkpointPyqExamSession,
  createPyqExamConfig,
  finalizePyqExam,
  setPyqExamResponse,
  setPyqExamReviewMark
} from '@/lib/pyq-exam';
import { createPyqSessionRow } from '@/lib/pyq-session';
import {
  attemptSolutionImage,
  buildTestSeriesResult,
  disputedAttemptScore,
  filterTestSeriesRows,
  formatThirds,
  type TestSeriesKeyDispute
} from '@/lib/test-series-review';
import TestSeriesResult from '@/components/pyq/TestSeriesResult';
import type { PyqSessionConfig } from '@/types';

// Synthetic fixtures only: no imported coaching content belongs in tests.
const apiRequest = vi.fn();
vi.mock('@/lib/fastapi-client', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/fastapi-client')>()),
  apiRequest: (...args: unknown[]) => apiRequest(...args)
}));

const START_MS = Date.parse('2026-12-01T04:30:00.000Z');
const ASSET = '/v1/test-series/assets/zz/sample';

function question(id: string, number: number, overrides: Partial<PyqQuestion> = {}): PyqQuestion {
  return {
    id,
    bookSlug: 'local-test-series-zz',
    year: 2026,
    set: null,
    number: String(number),
    paperLabel: 'Sample Series · Sample Test',
    subject: 'Algorithms',
    subjectSlug: 'algorithms',
    topic: 'Sorting',
    topicSlug: 'sorting',
    subtopics: ['sorting'],
    marks: 1,
    type: 'MCQ',
    choices: ['A', 'B', 'C', 'D'],
    answer: 'A',
    tolerance: null,
    answerStatus: 'available',
    html: `<p>Sample question ${number}</p>`,
    sourceUrl: '',
    answerSource: {
      kind: 'test-series-key',
      verified: false,
      solutionImage: `${ASSET}/s00${number}.png`
    },
    wrongAnswerPenaltyThirds: 1,
    ...overrides
  } as PyqQuestion;
}

const questions = [
  question('local-test-series-zz:sample:q001', 1, { subjectSlug: 'general-aptitude' }),
  question('local-test-series-zz:sample:q002', 2, {
    marks: 2,
    wrongAnswerPenaltyThirds: 2,
    answerSource: { kind: 'test-series-key', verified: false, solutionImage: null }
  }),
  question('local-test-series-zz:sample:q003', 3, {
    type: 'NAT',
    choices: undefined,
    answer: 4,
    wrongAnswerPenaltyThirds: 0
  }),
  question('local-test-series-zz:sample:q004', 4)
];
const [Q1, Q2, Q3, Q4] = questions.map((item) => item.id);

const baseConfig: PyqSessionConfig = {
  subjectSlug: 'all',
  topicSlug: 'all',
  fromYear: 2026,
  toYear: 2026,
  type: 'all',
  order: 'oldest',
  count: 'all',
  mode: 'exam'
};

/** Q1 correct (GA), Q2 wrong and marked, Q3 NAT wrong (4.5 vs key 4), Q4 skipped. */
/** Match a paragraph by its whole text, across the number spans inside it. */
function paragraph(pattern: RegExp) {
  return (_: string, element: Element | null) =>
    element?.tagName === 'P' && pattern.test(element.textContent ?? '');
}

function submittedTest() {
  const config = createPyqExamConfig(
    {
      ...baseConfig,
      testSeries: {
        key: 'zz/sample',
        series: 'zz',
        seriesLabel: 'Sample Series',
        shortTitle: 'Sample Test',
        fullLength: false,
        durationMin: 30,
        maxMarks: 5,
        sections: {
          [Q1]: 'General Aptitude',
          [Q2]: 'Technical',
          [Q3]: 'Technical',
          [Q4]: 'Technical'
        }
      }
    },
    questions.map((item) => item.id),
    { durationSec: 1800 },
    START_MS
  );
  let session = createPyqSessionRow(
    'user-1',
    'bank-1',
    config,
    questions,
    new Date(START_MS).toISOString()
  );
  session = setPyqExamResponse(session, questions[0], 'A', START_MS + 60_000);
  session = checkpointPyqExamSession(session, Q2, START_MS + 60_000);
  session = setPyqExamResponse(session, questions[1], 'C', START_MS + 150_000);
  session = setPyqExamReviewMark(session, Q2, true);
  session = checkpointPyqExamSession(session, Q3, START_MS + 150_000);
  session = setPyqExamResponse(session, questions[2], 4.5, START_MS + 200_000);
  session = checkpointPyqExamSession(session, Q4, START_MS + 200_000);
  return finalizePyqExam({
    userId: 'user-1',
    session,
    questions,
    bankVersion: 'bank-1',
    reason: 'manual',
    nowMs: START_MS + 230_000
  });
}

function dispute(uid: string, fields: Partial<TestSeriesKeyDispute>): TestSeriesKeyDispute {
  return {
    id: uid,
    question_uid: uid,
    test_key: 'zz/sample',
    question_type: 'MCQ',
    source_answer: 'A',
    corrected_answer: null,
    corrected_range: null,
    marks_to_all: false,
    note: '',
    version: 1,
    updated_at: '2026-12-01T06:00:00.000Z',
    ...fields
  };
}

describe('test result', () => {
  it('scores sections in exact thirds', () => {
    const { session, attempts } = submittedTest();
    const result = buildTestSeriesResult(session, attempts);
    expect(result.sections.map((line) => line.name)).toEqual(['General Aptitude', 'Technical']);
    const [aptitude, technical] = result.sections;
    expect(aptitude).toMatchObject({ correct: 1, scoreThirds: 3, maxThirds: 3 });
    // Q2 wrong 2-mark MCQ: −⅔; Q3 NAT wrong: 0; Q4 skipped: 0.
    expect(technical).toMatchObject({ correct: 0, wrong: 2, skipped: 1, scoreThirds: -2 });
    expect(result.total).toMatchObject({ scoreThirds: 1, maxThirds: 15, adjustedThirds: 1 });
    expect(formatThirds(result.total.scoreThirds)).toBe('⅓');
    expect(formatThirds(70)).toBe('23⅓');
    expect(formatThirds(-2)).toBe('−⅔');
    expect(formatThirds(6, true)).toBe('+2');
  });

  it('filters rows by outcome and review mark', () => {
    const { session, attempts } = submittedTest();
    const { rows } = buildTestSeriesResult(session, attempts);
    const numbers = (filter: Parameters<typeof filterTestSeriesRows>[1]) =>
      filterTestSeriesRows(rows, filter).map((row) => row.number);
    expect(numbers('correct')).toEqual([1]);
    expect(numbers('wrong')).toEqual([2, 3]);
    expect(numbers('skipped')).toEqual([4]);
    expect(numbers('marked')).toEqual([2]);
    expect(attemptSolutionImage(rows[0].attempt)).toBe(`${ASSET}/s001.png`);
    expect(attemptSolutionImage(rows[1].attempt)).toBeNull();
  });

  it('adds an adjusted score from disputes without touching attempts', () => {
    const { session, attempts } = submittedTest();
    const frozen = JSON.stringify(attempts);
    const result = buildTestSeriesResult(session, attempts, {
      disputes: [
        dispute(Q2, { corrected_answer: 'C' }),
        dispute(Q3, { question_type: 'NAT', corrected_range: [4.4, 4.6] }),
        dispute(Q4, { marks_to_all: true })
      ]
    });
    // Q2 → +2 (6 thirds), Q3 → +1 (3 thirds), Q4 → marks to all (3 thirds).
    expect(result.total.scoreThirds).toBe(1);
    expect(result.total.adjustedThirds).toBe(3 + 6 + 3 + 3);
    expect(result.disputedCount).toBe(3);
    expect(JSON.stringify(attempts)).toBe(frozen);

    const wrongAgain = disputedAttemptScore(attempts[0], {
      corrected_answer: 'B',
      corrected_range: null,
      marks_to_all: false
    });
    expect(wrongAgain).toMatchObject({ outcome: 'wrong', scoreThirds: -1 });
  });
});

describe('test result panel', () => {
  beforeEach(() => {
    apiRequest.mockReset();
  });

  it('shows sections, filters and saves a key dispute', async () => {
    const user = userEvent.setup();
    const { session, attempts } = submittedTest();
    apiRequest.mockImplementation((path: string, init?: RequestInit) => {
      if (path === '/v1/test-series/tests/zz/sample/review')
        return Promise.resolve({ disputes: [] });
      if (init?.method === 'DELETE') return Promise.resolve({ id: Q2, withdrawn: true });
      if (init?.method === 'PUT') {
        const body = JSON.parse(String(init.body));
        return Promise.resolve(
          dispute(Q2, { corrected_answer: body.corrected_answer, note: body.note })
        );
      }
      return Promise.reject(new Error(`unexpected ${path}`));
    });
    render(<TestSeriesResult session={session} attempts={attempts} />);

    expect(screen.getByRole('table', { name: 'Score by section' })).toBeTruthy();
    const list = screen.getByRole('list', { name: 'Question results' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    await user.click(screen.getByRole('button', { name: /Wrong 2/ }));
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);

    await user.click(within(list).getAllByRole('button', { expanded: false })[0]);
    expect(screen.getByText('The source has no solution for this question.')).toBeTruthy();
    await waitFor(() =>
      expect(
        (screen.getByRole('button', { name: 'Dispute this key' }) as HTMLButtonElement).disabled
      ).toBe(false)
    );
    await user.click(screen.getByRole('button', { name: 'Dispute this key' }));
    const form = screen.getByRole('form', { name: 'Dispute the key for question 2' });
    await user.click(within(form).getByRole('radio', { name: 'C' }));
    await user.type(within(form).getByLabelText('Why (optional)'), 'Option C is right');
    await user.click(within(form).getByRole('button', { name: 'Save dispute' }));

    await screen.findByText('Adjusted score');
    expect(apiRequest).toHaveBeenCalledWith(
      `/v1/test-series/disputes/${encodeURIComponent(Q2)}`,
      expect.objectContaining({ method: 'PUT' })
    );
    const sent = JSON.parse(String(apiRequest.mock.calls.at(-1)?.[1]?.body));
    expect(sent).toEqual({
      test_key: 'zz/sample',
      corrected_answer: 'C',
      note: 'Option C is right'
    });
    expect(screen.getByText(/You disputed this key/)).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Withdraw' }));
    await waitFor(() => expect(screen.queryByText('Adjusted score')).toBeNull());
    expect(screen.getByRole('button', { name: 'Dispute this key' })).toBeTruthy();
  });

  it('keeps the original score when disputes cannot be loaded', async () => {
    const { session, attempts } = submittedTest();
    apiRequest.mockRejectedValue(new Error('offline'));
    render(<TestSeriesResult session={session} attempts={attempts} />);
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: /Reload review/ })).toBeTruthy();
    expect(screen.queryByText('Adjusted score')).toBeNull();
  });

  it('records why a question was missed and confirms its topic', async () => {
    const user = userEvent.setup();
    const { session, attempts } = submittedTest();
    const wrong = attempts.find((attempt) => attempt.question_uid === Q2)!;
    const topic = (subject: string, slug: string, label: string) => ({
      subjectSlug: subject,
      topicSlug: slug,
      subject: subject === 'algorithms' ? 'Algorithms' : 'Databases',
      topic: label
    });
    apiRequest.mockImplementation((path: string, init?: RequestInit) => {
      if (path === '/v1/test-series/tests/zz/sample/review')
        return Promise.resolve({
          disputes: [],
          triage: [],
          topics: [],
          topicSuggestions: {
            [Q2]: {
              assigned: topic('algorithms', 'sorting', 'Sorting'),
              suggestions: [
                topic('algorithms', 'sorting', 'Sorting'),
                topic('databases', 'sql', 'SQL')
              ],
              confidence: 0.42,
              basis: 'nearest-official'
            }
          }
        });
      if (path.endsWith('/triage')) {
        const body = JSON.parse(String(init?.body));
        return Promise.resolve({
          triage: {
            id: wrong.id,
            attempt_id: wrong.id,
            question_uid: Q2,
            test_key: body.test_key,
            decision: body.decision,
            queue: 'held',
            decided_at: '2026-12-01T06:00:00.000Z',
            version: 1
          },
          item: null,
          reattempts: []
        });
      }
      if (path.startsWith('/v1/test-series/topics/') && init?.method === 'PUT') {
        const body = JSON.parse(String(init.body));
        return Promise.resolve({
          confirmation: {
            id: Q2,
            question_uid: Q2,
            subject_slug: body.subject_slug,
            topic_slug: body.topic_slug,
            subject: 'Databases',
            topic: 'SQL',
            confirmed_at: '2026-12-01T06:00:00.000Z',
            version: 1
          },
          item: null
        });
      }
      return Promise.reject(new Error(`unexpected ${path}`));
    });
    render(<TestSeriesResult session={session} attempts={attempts} />);
    await screen.findByText(paragraph(/0 of 3 missed questions have a reason/));

    await user.click(screen.getByRole('button', { name: /Wrong 2/ }));
    const list = screen.getByRole('list', { name: 'Question results' });
    await user.click(within(list).getAllByRole('button', { expanded: false })[0]);
    const reasons = screen.getByRole('group', { name: 'Why did you miss it?' });
    await user.click(within(reasons).getByRole('button', { name: 'Silly mistake' }));
    await screen.findByText(/Kept out of your re-attempts/);
    expect(within(reasons).getByRole('button', { name: 'Silly mistake' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(JSON.parse(String(apiRequest.mock.calls.at(-1)?.[1]?.body))).toEqual({
      test_key: 'zz/sample',
      decision: 'silly'
    });
    expect(apiRequest.mock.calls.at(-1)?.[0]).toBe(
      `/v1/test-series/attempts/${encodeURIComponent(wrong.id)}/triage`
    );
    expect(
      screen.getByText(
        paragraph(/1 of 3 missed questions have a reason · 1 kept out of re-attempts/)
      )
    ).toBeTruthy();

    expect(screen.getByText(/guessed by the import, 42% sure/)).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Confirm topic SQL (Databases)' }));
    await screen.findByText(/confirmed by you/);
    expect(JSON.parse(String(apiRequest.mock.calls.at(-1)?.[1]?.body))).toEqual({
      test_key: 'zz/sample',
      subject_slug: 'databases',
      topic_slug: 'sql'
    });
    expect(screen.getByRole('button', { name: "Use the import's topic" })).toBeTruthy();
  });
});
