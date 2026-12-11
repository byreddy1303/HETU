import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import PyqExamWorkspace from '@/components/pyq/PyqExamWorkspace';
import type { PyqQuestion } from '@/lib/pyq';
import {
  checkpointPyqExamSession,
  createPyqExamConfig,
  setPyqExamResponse,
  setPyqExamReviewMark
} from '@/lib/pyq-exam';
import {
  PYQ_EXAM_ZOOM_KEY,
  applyNatKey,
  choicesAfterShortcut,
  isTextEntryTarget,
  pyqExamSectionSummaries,
  pyqExamSections,
  pyqExamShortcut,
  readPyqExamZoom,
  sanitizeNatInput,
  stepPyqExamZoom
} from '@/lib/pyq-exam-screen';
import { createPyqSessionRow } from '@/lib/pyq-session';
import type { PyqSessionConfig, PyqSessionRow } from '@/types';

// Synthetic fixtures only: no imported coaching content belongs in tests.
vi.mock('@/components/practice/ExamStrategy', () => ({ default: () => null }));

const START_MS = Date.parse('2026-12-01T04:30:00.000Z');

function question(id: string, overrides: Partial<PyqQuestion> = {}): PyqQuestion {
  return {
    id,
    year: 2026,
    set: 1,
    number: id,
    paperLabel: 'Sample test',
    subject: 'Algorithms',
    subjectSlug: 'algorithms',
    topic: 'Sorting',
    topicSlug: 'sorting',
    subtopics: [],
    marks: 1,
    type: 'MCQ',
    answer: 'A',
    tolerance: null,
    answerStatus: 'available',
    html: `<p>Question ${id}</p>`,
    sourceUrl: '',
    answerSource: null,
    choices: ['A', 'B', 'C', 'D'],
    ...overrides
  };
}

const questions = [
  question('ga-1', { subjectSlug: 'general-aptitude' }),
  question('ga-2', { subjectSlug: 'general-aptitude', type: 'MSQ', answer: ['A', 'C'] }),
  question('cs-1'),
  question('cs-2', { type: 'NAT', answer: 1.5, choices: undefined })
];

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

function testSession(withSections = true): PyqSessionRow {
  const config = createPyqExamConfig(
    {
      ...baseConfig,
      ...(withSections
        ? {
            testSeries: {
              key: 'zz/sample',
              series: 'zz',
              seriesLabel: 'Sample Series',
              shortTitle: 'Sample Test',
              fullLength: false,
              durationMin: 30,
              maxMarks: 5,
              sections: {
                'ga-1': 'General Aptitude',
                'ga-2': 'General Aptitude',
                'cs-1': 'Technical',
                'cs-2': 'Technical'
              }
            }
          }
        : {})
    },
    questions.map((item) => item.id),
    { durationSec: 1800 },
    START_MS
  );
  return createPyqSessionRow(
    'user-1',
    'bank-1',
    config,
    questions,
    new Date(START_MS).toISOString()
  );
}

describe('exam sections', () => {
  it('uses the imported section map, in paper order', () => {
    const session = testSession();
    expect(pyqExamSections(session, questions)).toEqual([
      { name: 'General Aptitude', indexes: [0, 1] },
      { name: 'Technical', indexes: [2, 3] }
    ]);
  });

  it('splits an official full paper by General Aptitude and is one section otherwise', () => {
    const plain = testSession(false);
    expect(pyqExamSections(plain, questions)).toEqual([
      { name: 'Questions', indexes: [0, 1, 2, 3] }
    ]);
    const fullPaper = { ...plain, config: { ...plain.config, examKind: 'full-paper' as const } };
    expect(pyqExamSections(fullPaper, questions).map((section) => section.name)).toEqual([
      'General Aptitude',
      'Technical'
    ]);
  });

  it('counts statuses per section for the tabs and submit summary', () => {
    let session = testSession();
    session = setPyqExamResponse(session, questions[0], 'B', START_MS + 1_000);
    session = checkpointPyqExamSession(session, 'ga-2', START_MS + 2_000);
    session = setPyqExamReviewMark(session, 'ga-2', true);
    session = checkpointPyqExamSession(session, 'cs-1', START_MS + 3_000);
    const [aptitude, technical] = pyqExamSectionSummaries(session, questions);
    expect(aptitude).toEqual({
      name: 'General Aptitude',
      total: 2,
      counts: {
        answered: 1,
        notAnswered: 0,
        notVisited: 0,
        markedForReview: 1,
        answeredAndMarked: 0
      }
    });
    expect(technical.counts).toMatchObject({ notAnswered: 1, notVisited: 1 });
  });
});

describe('exam shortcuts', () => {
  const letters = ['A', 'B', 'C', 'D'];

  it('maps keys to actions', () => {
    expect(pyqExamShortcut({ key: 'b' }, letters)).toEqual({ type: 'choice', choice: 'B' });
    expect(pyqExamShortcut({ key: 'M' }, letters)).toEqual({ type: 'mark' });
    expect(pyqExamShortcut({ key: 'ArrowLeft' }, letters)).toEqual({ type: 'previous' });
    expect(pyqExamShortcut({ key: 'n' }, letters)).toEqual({ type: 'next' });
    expect(pyqExamShortcut({ key: 'ç', code: 'KeyC', altKey: true }, letters)).toEqual({
      type: 'calculator'
    });
    expect(pyqExamShortcut({ key: 'b', metaKey: true }, letters)).toBeNull();
    expect(pyqExamShortcut({ key: 'e' }, letters)).toBeNull();
    // NAT questions have no option letters.
    expect(pyqExamShortcut({ key: 'a' }, [])).toBeNull();
  });

  it('replaces an MCQ response and toggles an MSQ option', () => {
    expect(choicesAfterShortcut('MCQ', ['A'], 'C')).toEqual(['C']);
    expect(choicesAfterShortcut('MSQ', ['A'], 'C')).toEqual(['A', 'C']);
    expect(choicesAfterShortcut('MSQ', ['A', 'C'], 'A')).toEqual(['C']);
  });

  it('ignores keys typed into text fields but not option inputs', () => {
    const text = document.createElement('input');
    const radio = document.createElement('input');
    radio.type = 'radio';
    expect(isTextEntryTarget(text)).toBe(true);
    expect(isTextEntryTarget(document.createElement('textarea'))).toBe(true);
    expect(isTextEntryTarget(radio)).toBe(false);
    expect(isTextEntryTarget(document.createElement('button'))).toBe(false);
    expect(isTextEntryTarget(null)).toBe(false);
  });
});

describe('NAT keypad', () => {
  it('builds a signed decimal one key at a time', () => {
    const keys = ['1', '.', '5', '.', '-'] as const;
    expect(keys.reduce((value, key) => applyNatKey(value, key), '')).toBe('-1.5');
    expect(applyNatKey('', '.')).toBe('0.');
    expect(applyNatKey('-', '.')).toBe('-0.');
    expect(applyNatKey('0', '7')).toBe('7');
    expect(applyNatKey('-12', 'backspace')).toBe('-1');
    expect(applyNatKey('-12', '-')).toBe('12');
    expect(applyNatKey('3.2', 'clear')).toBe('');
  });

  it('keeps typed text to a plain signed decimal', () => {
    expect(sanitizeNatInput('12a.5.6')).toBe('12.56');
    expect(sanitizeNatInput('−3.25')).toBe('-3.25');
    expect(sanitizeNatInput('4-2')).toBe('42');
  });
});

describe('question zoom', () => {
  beforeEach(() => localStorage.removeItem(PYQ_EXAM_ZOOM_KEY));

  it('steps through fixed levels and ignores stored junk', () => {
    expect(stepPyqExamZoom(1, 1)).toBe(1.15);
    expect(stepPyqExamZoom(0.7, -1)).toBe(0.7);
    expect(stepPyqExamZoom(1.5, 1)).toBe(1.5);
    localStorage.setItem(PYQ_EXAM_ZOOM_KEY, '9');
    expect(readPyqExamZoom()).toBe(1);
  });
});

function Harness({ remainingSec = 1800 }: { remainingSec?: number }) {
  const [session, setSession] = useState(() => testSession());
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [numeric, setNumeric] = useState('');
  const current = questions[index];
  const navigate = (next: number) => {
    setSession((value) => checkpointPyqExamSession(value, questions[next].id));
    setIndex(next);
    setChoices([]);
    setNumeric('');
  };
  return (
    <PyqExamWorkspace
      session={session}
      questions={questions}
      index={index}
      choices={choices}
      numeric={numeric}
      remainingSec={remainingSec}
      submitting={false}
      error={null}
      onChoices={(next) => {
        setChoices(next);
        setSession((value) =>
          setPyqExamResponse(value, current, current.type === 'MSQ' ? next : next[0])
        );
      }}
      onNumeric={setNumeric}
      onNavigate={navigate}
      onMarkAndNext={() => {
        setSession((value) => setPyqExamReviewMark(value, current.id, true));
        navigate(Math.min(index + 1, questions.length - 1));
      }}
      onClear={() => setChoices([])}
      onSaveAndNext={() => navigate(Math.min(index + 1, questions.length - 1))}
      onPrevious={() => navigate(Math.max(0, index - 1))}
      onSubmit={() => undefined}
      onPause={() => undefined}
    />
  );
}

describe('exam workspace', () => {
  beforeEach(() => localStorage.removeItem(PYQ_EXAM_ZOOM_KEY));

  it('shows section tabs and a section-only ledger', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    const tabs = screen.getByRole('tablist', { name: 'Paper sections' });
    const aptitude = within(tabs).getByRole('tab', { name: /General Aptitude/ });
    expect(aptitude.getAttribute('aria-selected')).toBe('true');
    const ledger = screen.getAllByRole('navigation', { name: 'Exam questions' })[0];
    expect(within(ledger).getAllByRole('button')).toHaveLength(2);

    await user.click(within(tabs).getByRole('tab', { name: /Technical/ }));
    expect(screen.getByText('Question 3 of 4')).toBeTruthy();
    expect(
      within(tabs)
        .getByRole('tab', { name: /Technical/ })
        .getAttribute('aria-selected')
    ).toBe('true');
  });

  it('answers, marks and moves with the keyboard', async () => {
    render(<Harness />);

    fireEvent.keyDown(window, { key: 'c' });
    expect((screen.getByLabelText('Option C') as HTMLInputElement).checked).toBe(true);
    expect(screen.getByRole('tab', { name: 'General Aptitude, 1 of 2 answered' })).toBeTruthy();

    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('Question 2 of 4')).toBeTruthy();
    // MSQ: letters toggle.
    fireEvent.keyDown(window, { key: 'a' });
    fireEvent.keyDown(window, { key: 'c' });
    fireEvent.keyDown(window, { key: 'a' });
    expect((screen.getByLabelText('Option A') as HTMLInputElement).checked).toBe(false);
    expect((screen.getByLabelText('Option C') as HTMLInputElement).checked).toBe(true);

    fireEvent.keyDown(window, { key: 'm' });
    expect(screen.getByText('Question 3 of 4')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'p' });
    expect(screen.getByText('Question 2 of 4')).toBeTruthy();

    fireEvent.keyDown(window, { key: 'ç', code: 'KeyC', altKey: true });
    expect(screen.getByRole('dialog', { name: 'Scientific calculator' })).toBeTruthy();
    // While the calculator is open, letters belong to it.
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    expect(screen.getByText('Question 2 of 4')).toBeTruthy();
  });

  it('types NAT answers with the keypad, not with shortcuts', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    fireEvent.keyDown(window, { key: 'n' });
    fireEvent.keyDown(window, { key: 'n' });
    fireEvent.keyDown(window, { key: 'n' });
    expect(screen.getByText('Question 4 of 4')).toBeTruthy();

    const keypad = screen.getByRole('group', { name: 'Numeric keypad' });
    for (const name of ['1', 'Decimal point', '5', 'Change sign']) {
      await user.click(within(keypad).getByRole('button', { name }));
    }
    const input = screen.getByLabelText(/Your numeric answer/) as HTMLInputElement;
    expect(input.value).toBe('-1.5');
    await user.click(within(keypad).getByRole('button', { name: 'Delete last digit' }));
    expect(input.value).toBe('-1.');

    // Keys typed in the box stay in the box.
    await user.type(input, 'p');
    expect(screen.getByText('Question 4 of 4')).toBeTruthy();
    expect(input.value).toBe('-1.');
  });

  it('turns the timer amber at ten minutes and red at five', () => {
    const { unmount } = render(<Harness remainingSec={9 * 60} />);
    expect(screen.getByRole('timer').className).toContain('text-warn');
    unmount();
    render(<Harness remainingSec={4 * 60} />);
    expect(screen.getByRole('timer').className).toContain('text-danger');
  });

  it('remembers question zoom', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Zoom in' }));
    expect(screen.getByText('115%')).toBeTruthy();
    expect(localStorage.getItem(PYQ_EXAM_ZOOM_KEY)).toBe('1.15');
    await user.click(screen.getByRole('button', { name: 'Zoom out' }));
    expect(localStorage.getItem(PYQ_EXAM_ZOOM_KEY)).toBeNull();
  });
});
