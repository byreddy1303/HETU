import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import GoalCard from '@/components/dashboard/GoalCard';
import { studyGoalSetHref, type StudyGoalStatus } from '@/lib/study-goal';

function status(overrides: Partial<StudyGoalStatus> = {}): StudyGoalStatus {
  return {
    goal: {
      title: 'GATE CSE 2010–2026, three times by 20 January',
      starts_on: '2026-12-12',
      ends_on: '2027-01-20',
      from_year: 2010,
      to_year: 2026,
      passes: 3,
      total: 1629,
      papers: 27,
      excluded_subjects: ['Compiler Design'],
      excluded_topics: ['Group Theory'],
      review_time: '09:00'
    },
    today: '2026-12-14',
    days_left: 38,
    state: 'active',
    working_pass: 1,
    passes: [
      {
        pass: 1,
        done: 120,
        total: 1629,
        starts_on: '2026-12-12',
        due_on: '2026-12-30',
        gained_today: 20
      },
      {
        pass: 2,
        done: 4,
        total: 1629,
        starts_on: '2026-12-31',
        due_on: '2027-01-11',
        gained_today: 0
      },
      {
        pass: 3,
        done: 0,
        total: 1629,
        starts_on: '2027-01-12',
        due_on: '2027-01-20',
        gained_today: 0
      }
    ],
    pace: { pass: 1, gap: -77, days: -0.9, state: 'behind', per_day: 86 },
    today_progress: {
      pass: 1,
      target: 91,
      gained: 20,
      answered: 24,
      other_passes: 4,
      focus: { kind: 'subjects', style: 'learn', subjects: ['Engineering Mathematics'], mock: null }
    },
    held_for_exam: false,
    next: {
      main: {
        label: 'Next 30 questions',
        mode: 'practice',
        paper: null,
        question_uids: ['go:1', 'go:2'],
        subjects: ['Engineering Mathematics'],
        topics: ['Linear Algebra'],
        minutes: 75
      },
      aptitude: {
        label: 'Next 15 aptitude',
        mode: 'practice',
        paper: null,
        question_uids: ['go:9'],
        subjects: ['General Aptitude'],
        topics: ['Quantitative Aptitude'],
        minutes: 23
      },
      mocks: [
        {
          paper_id: 'gate-cse-2026-set-1',
          label: 'GATE CSE 2026 Set 1',
          on: '2026-12-29',
          due: false
        }
      ]
    },
    retry: ['go:5'],
    topics: [],
    yesterday: {
      day: '2026-12-13',
      answered: 80,
      questions: 78,
      correct: 55,
      wrong: 20,
      guessed_right: 3,
      unsure_right: 2,
      slow_right: 0,
      skipped: 4,
      minutes: 190,
      median_seconds: 112
    },
    review: null,
    ...overrides
  };
}

function renderCard(value: StudyGoalStatus) {
  return render(
    <MemoryRouter>
      <GoalCard status={value} />
    </MemoryRouter>
  );
}

describe('GoalCard', () => {
  it('shows the passes, today and the pace in words', () => {
    renderCard(status());
    expect(
      screen.getByText(
        '1,629 questions from 27 papers, without Compiler Design and Group Theory. 38 days left, including today.'
      )
    ).toBeInTheDocument();
    const bars = screen.getAllByRole('progressbar');
    expect(bars).toHaveLength(3);
    expect(bars[0]).toHaveAttribute('aria-valuenow', '120');
    expect(screen.getByText('Now, by 30 Dec')).toBeInTheDocument();
    expect(
      screen.getByText('Plan for today: Engineering Mathematics, plus aptitude.')
    ).toBeInTheDocument();
    expect(screen.getByText(/20 of 91 questions for pass 1 so far\./)).toBeInTheDocument();
    expect(screen.getByText(/4 questions from other passes answered again\./)).toBeInTheDocument();
    expect(screen.getByText(/Behind plan by 77 questions, about 0\.9 days\./)).toBeInTheDocument();
    expect(screen.getByText('Yesterday')).toBeInTheDocument();
    expect(screen.getByText('80 answers: 55 right, 20 wrong, 4 skipped.')).toBeInTheDocument();
    expect(screen.getByText('3 h 10 min, typically 1 min 52 s a question.')).toBeInTheDocument();
  });

  it('links each set to exactly its questions', () => {
    renderCard(status());
    const start = screen.getByRole('link', { name: 'Start 2 questions' });
    const href = new URL(start.getAttribute('href') ?? '', 'http://local');
    expect(href.pathname).toBe('/pyq');
    expect(href.searchParams.get('questionUids')).toBe('go:1,go:2');
    expect(href.searchParams.get('mode')).toBe('practice');
    expect(href.searchParams.get('count')).toBe('all');
    expect(screen.getByRole('link', { name: 'Start 1 aptitude' })).toBeInTheDocument();
    expect(
      screen.getByText(
        /Full mock: GATE CSE 2026 Set 1 on Tuesday 29 December\. It stays sealed until then\./
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /full mock/ })).toBeNull();
    expect(screen.getByRole('link', { name: 'Re-attempt 1 question' })).toBeInTheDocument();
  });

  it('shows the morning review with whose reading each topic is', () => {
    renderCard(
      status({
        review: {
          day: '2026-12-14',
          covers: '2026-12-13',
          summary: 'Probability cost the most time.\n\nStart with the re-attempts.',
          topics: [
            {
              subject: 'Engineering Mathematics',
              topic: 'Probability',
              why: 'Four wrong.',
              basis: 'your-reasons'
            },
            {
              subject: 'Algorithms',
              topic: 'Sorting',
              why: 'Maybe the loop bounds.',
              basis: 'assistant-hypothesis'
            }
          ],
          question_uids: ['go:5', 'go:6'],
          question_uids_left: ['go:6'],
          question_note: 'Do these first.',
          written_at: '2026-12-14T03:30:00Z'
        }
      })
    );
    expect(
      screen.getByText('Monday 14 December, looking back on 13 December.')
    ).toBeInTheDocument();
    expect(screen.getByText('Start with the re-attempts.')).toBeInTheDocument();
    expect(screen.getByText('From the reasons you chose')).toBeInTheDocument();
    expect(screen.getByText("Claude's guess, not checked yet")).toBeInTheDocument();
    const retry = screen.getByRole('link', { name: 'Re-attempt 1 question' });
    expect(
      new URL(retry.getAttribute('href') ?? '', 'http://local').searchParams.get('questionUids')
    ).toBe('go:6');
  });

  it('keeps coaching away while an exam is open', () => {
    renderCard(status({ held_for_exam: true, next: null, review: null, retry: [] }));
    expect(screen.getByText(/Your exam is still open\./)).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
    expect(within(screen.getByRole('region')).getAllByRole('progressbar')).toHaveLength(3);
  });

  it('runs passes two and three paper by paper, timed at the end', () => {
    renderCard(
      status({
        working_pass: 3,
        next: {
          main: {
            label: 'GATE 2025 Set 1: 28 left for pass 3',
            mode: 'exam',
            paper: 'GATE 2025 Set 1',
            question_uids: ['go:7'],
            subjects: ['Algorithms'],
            topics: [],
            minutes: 2
          },
          aptitude: null,
          mocks: []
        }
      })
    );
    const start = screen.getByRole('link', { name: 'Start GATE 2025 Set 1, timed' });
    expect(new URL(start.getAttribute('href') ?? '', 'http://local').searchParams.get('mode')).toBe(
      'exam'
    );
    expect(screen.getByText('1 question left for pass 3. About 2 min.')).toBeInTheDocument();
  });

  it('builds the same link outside the card', () => {
    expect(
      studyGoalSetHref({ from_year: 2010, to_year: 2026 }, ['a', 'b'], { seed: 's' })
    ).toContain('questionUids=a%2Cb');
  });
});
