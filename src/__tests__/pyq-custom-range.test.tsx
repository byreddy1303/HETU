import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { db } from '@/lib/db';
import { normalizePyqManifest, type PyqQuestion } from '@/lib/pyq';
import { createPyqSessionRow, pausePyqSession } from '@/lib/pyq-session';
import type { PyqPresetPreference } from '@/stores/pyq-preferences';
import { usePyqPreferencesStore } from '@/stores/pyq-preferences';
import Pyq from '@/pages/Pyq';

const authFixture = vi.hoisted(() => ({ username: 'kalyan' }));

const USER = '00000000-0000-4000-8000-000000000001';
const question: PyqQuestion = {
  id: 'custom-range-1990',
  bookSlug: 'gate-cse',
  year: 1990,
  set: null,
  number: '1',
  paperLabel: 'GATE CSE 1990',
  subject: 'Discrete Mathematics',
  subjectSlug: 'discrete-mathematics',
  topic: 'Logic',
  topicSlug: 'logic',
  subtopics: ['Logic'],
  marks: 1,
  type: 'MCQ',
  answer: 'B',
  tolerance: null,
  answerStatus: 'available',
  html: '<p>A core question from 1990.</p>',
  sourceUrl: 'https://gateoverflow.in/custom-range/1',
  answerSource: null
};
const recentQuestion = {
  ...question,
  id: 'custom-range-2026',
  year: 2026,
  paperLabel: 'GATE CSE 2026',
  html: '<p>A core question from 2026.</p>'
};
const legacyQuestion = {
  ...recentQuestion,
  id: 'custom-range-tifr',
  bookSlug: 'tifr-gs-cs',
  paperLabel: 'TIFR GS CS 2026',
  html: '<p>A saved TIFR question.</p>'
};
const localQuestion = {
  ...recentQuestion,
  id: 'local-test:one',
  bookSlug: 'local-test-series-example',
  paperLabel: 'Imported Test Series',
  html: '<p>A private test-series question.</p>'
};
const questions = [question, recentQuestion, legacyQuestion, localQuestion];
const manifest = normalizePyqManifest({
  bankVersion: 'custom-range-bank',
  generatedAt: '2026-09-12T00:00:00Z',
  source: 'test',
  sourceUrl: 'https://gateoverflow.in',
  firstYear: 1990,
  lastYear: 2026,
  questionCount: 3,
  imageCount: 0,
  answerStatuses: { available: 3, ambiguous: 0, 'marks-to-all': 0, unsupported: 0 },
  years: [
    { year: 1990, count: 1 },
    { year: 2026, count: 2 }
  ],
  subjects: [
    {
      slug: question.subjectSlug,
      label: question.subject,
      count: 3,
      file: '/api/v1/pyq/subjects/discrete-mathematics',
      topics: [{ slug: 'logic', label: 'Logic', count: 3 }]
    }
  ],
  benchmarkPapers: [
    {
      id: 'gate-cse-2026-set-1',
      bookSlug: 'gate-cse',
      paperLabel: 'GATE CSE 2026 Set 1',
      year: 2026,
      set: 1,
      questionCount: 65,
      maxMarks: 100,
      questionUids: Array.from({ length: 65 }, (_, index) => `benchmark-${index}`)
    }
  ]
});

manifest.books.push({
  ...manifest.books[0],
  slug: localQuestion.bookSlug,
  label: 'Example Test Series',
  sourceClass: 'user-import',
  count: 1,
  firstYear: 2026,
  lastYear: 2026,
  subjects: [{ ...manifest.subjects[0], count: 1 }]
});

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    status: 'signed_in',
    userId: USER,
    sandbox: true,
    user: null,
    profile: {
      id: USER,
      username: authFixture.username,
      name: authFixture.username,
      timezone: 'Asia/Kolkata'
    }
  })
}));

describe('Custom PYQ setup and Rishi catalog visibility', () => {
  beforeEach(async () => {
    authFixture.username = 'kalyan';
    usePyqPreferencesStore.getState().reset();
    vi.stubGlobal('scrollTo', vi.fn());
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      }
    );
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = new URL(String(input), 'https://rebuild.test');
      if (url.pathname === '/api/v1/pyq/manifest') return Response.json(manifest);
      if (url.pathname === '/api/v1/pyq/subjects/discrete-mathematics')
        return Response.json({
          bankVersion: manifest.bankVersion,
          subject: question.subject,
          questions
        });
      return new Response(null, { status: 404 });
    });
    await Promise.all([
      db.pyq_sessions.clear(),
      db.pyq_attempts.clear(),
      db.sessions.clear(),
      db.questions.clear()
    ]);
  });

  it('starts an imported test book separately without recording an answer or including core questions', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await user.click(await screen.findByRole('tab', { name: 'Test Series' }));
    await user.click(screen.getByRole('button', { name: 'Open Example Test Series' }));
    expect(await db.pyq_sessions.count()).toBe(0);
    expect(await db.pyq_attempts.count()).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Practice Example Test Series' }));
    expect(await screen.findByText('A private test-series question.')).toBeInTheDocument();
    expect(screen.queryByText('A core question from 2026.')).not.toBeInTheDocument();
    const sessions = await db.pyq_sessions.toArray();
    expect(sessions).toHaveLength(1);
    expect(sessions[0].config.bookSlug).toBe(localQuestion.bookSlug);
    expect(sessions[0].question_uids).toEqual([localQuestion.id]);
    expect(await db.pyq_attempts.count()).toBe(0);
  });

  it('keeps the selected setup while switching sources with the keyboard', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Questions' }), '25');
    await user.click(screen.getByRole('tab', { name: 'PYQs' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Test Series' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
    expect(screen.queryByRole('button', { name: 'Start practice set' })).not.toBeInTheDocument();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{Home}');
    expect(screen.getByRole('combobox', { name: 'Questions' })).toHaveValue('25');
    expect(await db.pyq_sessions.count()).toBe(0);
    expect(await db.pyq_attempts.count()).toBe(0);
  });

  it('restores 1990–2026 when returning from a recommendation and keeps the chosen view and subject', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await user.selectOptions(await screen.findByRole('combobox', { name: 'From year' }), '2026');
    await user.click(screen.getByRole('button', { name: 'Multiple questions' }));
    await user.click(screen.getByRole('button', { name: 'New questions' }));
    await user.click(screen.getByRole('button', { name: 'My selection' }));
    expect(screen.getByRole('combobox', { name: 'From year' })).toHaveValue('1990');
    expect(screen.getByRole('combobox', { name: 'To year' })).toHaveValue('2026');
    expect(screen.getByRole('button', { name: 'Multiple questions' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await waitFor(() =>
      expect(usePyqPreferencesStore.getState().lastConfig).toMatchObject({
        bookSlug: 'gate-cse',
        subjectSlug: question.subjectSlug,
        fromYear: 1990,
        toYear: 2026,
        practiceView: 'multiple'
      })
    );
    await user.click(screen.getByRole('button', { name: 'Start practice set' }));
    expect(await screen.findByText('A core question from 1990.')).toBeInTheDocument();
    expect(screen.getByText('A core question from 2026.')).toBeInTheDocument();
  });

  it('preserves exam mode and the chosen count when changing focus', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await user.selectOptions(await screen.findByRole('combobox', { name: 'Questions' }), '25');
    await user.click(screen.getByRole('button', { name: 'Exam mode' }));
    await user.click(screen.getByRole('button', { name: 'New questions' }));
    expect(screen.getByRole('button', { name: 'Exam mode' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByRole('combobox', { name: 'Questions' })).toHaveValue('25');
    expect(screen.queryByRole('combobox', { name: 'Question history' })).not.toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Order' })).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Start timed exam' })).toBeEnabled()
    );
  });

  it('restores the full year range when leaving an official paper for a timed set', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await user.click(await screen.findByRole('button', { name: 'Exam mode' }));
    await user.click(screen.getByRole('button', { name: /Official full paper/ }));
    expect(screen.getByRole('button', { name: 'Start 3-hour full paper' })).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'From year' })).not.toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Practice focus' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Timed set/ }));
    expect(screen.getByRole('combobox', { name: 'From year' })).toHaveValue('1990');
    expect(screen.getByRole('combobox', { name: 'To year' })).toHaveValue('2026');
    expect(screen.getByRole('button', { name: 'Start timed exam' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Questions' })).toHaveValue('10');
    await waitFor(() =>
      expect(usePyqPreferencesStore.getState().lastConfig).toMatchObject({
        fromYear: 1990,
        toYear: 2026,
        mode: 'exam',
        examKind: 'timed-set',
        count: '10'
      })
    );
    expect(usePyqPreferencesStore.getState().lastConfig?.benchmarkPaperId).toBeUndefined();
  });

  it('offers Rishi a direct core setup while preserving his saved non-core session', async () => {
    authFixture.username = 'rishi';
    const user = userEvent.setup();
    const legacySession = {
      ...pausePyqSession(
        createPyqSessionRow(
          USER,
          manifest.bankVersion,
          {
            bookSlug: 'tifr-gs-cs',
            subjectSlug: 'all',
            fromYear: 2026,
            toYear: 2026,
            type: 'all',
            order: 'oldest',
            count: '5',
            mode: 'practice'
          },
          [legacyQuestion]
        )
      ),
      sync_status: 'pending' as const
    };
    await db.pyq_sessions.add(legacySession);
    usePyqPreferencesStore.getState().remember(legacySession.config, 'custom', 'rishi-core');
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await screen.findByRole('button', { name: 'Resume practice' });
    expect(screen.queryByText('Recommended set')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'From year' })).toHaveValue('1990');
    expect(screen.getByRole('combobox', { name: 'To year' })).toHaveValue('2026');
    expect(screen.queryByRole('combobox', { name: 'Question book' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^All books/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start practice set' }));
    await screen.findByText('A core question from 2026.');
    const sessions = await db.pyq_sessions.toArray();
    expect(sessions.find((session) => session.id === legacySession.id)).toEqual(legacySession);
    const newSession = sessions.find((session) => session.id !== legacySession.id);
    expect(newSession?.config.bookSlug).toBe('gate-cse');
    expect(newSession?.question_uids).not.toContain(legacyQuestion.id);
    expect(sessions).toHaveLength(2);
  });

  it('gives the ganirishivardhangmailcom account the same core-only setup and defaults', async () => {
    authFixture.username = 'ganirishivardhangmailcom';
    const user = userEvent.setup();
    usePyqPreferencesStore.getState().remember(
      {
        bookSlug: 'gate-cse',
        subjectSlug: 'discrete-mathematics',
        topicSlug: 'logic',
        fromYear: 2026,
        toYear: 2026,
        type: 'MCQ',
        order: 'random',
        count: '25',
        history: 'incorrect',
        mode: 'practice',
        practiceView: 'multiple',
        recommendationPreset: 'repair',
        recommendationReasons: ['Old recommended cohort'],
        savedPrescriptionId: 'old-repair',
        savedPrescriptionName: 'Old repair prescription'
      },
      'repair',
      'old-seed'
    );
    render(
      <MemoryRouter>
        <Pyq />
      </MemoryRouter>
    );
    await screen.findByRole('button', { name: 'Start practice set' });
    expect(screen.queryByText('Recommended set')).not.toBeInTheDocument();
    expect(screen.queryByText('Practice rules')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Allow sealed benchmark questions in this regular set')
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Feedback after each answer')).not.toBeInTheDocument();
    expect(
      screen.queryByText('Learn with feedback in Practice mode, or simulate test conditions')
    ).not.toBeInTheDocument();
    for (const name of [
      'Learn',
      'Diagnose',
      'Repair',
      'Speed',
      'Transfer',
      'Mixed GATE',
      'Full Paper',
      'Custom'
    ]) {
      expect(
        screen.queryByRole('button', { name: new RegExp(`^${name}`) })
      ).not.toBeInTheDocument();
    }
    expect(screen.getByRole('combobox', { name: 'From year' })).toHaveValue('1990');
    expect(screen.getByRole('combobox', { name: 'To year' })).toHaveValue('2026');
    expect(screen.getByRole('combobox', { name: 'Questions' })).toHaveValue('25');
    expect(screen.getByRole('combobox', { name: 'Question history' })).toHaveValue('all');
    await user.click(screen.getByRole('button', { name: 'Start practice set' }));
    expect(await screen.findByText('A core question from 1990.')).toBeInTheDocument();
    expect(screen.getByText('A core question from 2026.')).toBeInTheDocument();
    const [session] = await db.pyq_sessions.toArray();
    expect(session.config.bookSlug).toBe('gate-cse');
    expect(session.config.subjectSlug).toBe('all');
    expect(session.config.topicSlug).toBe('all');
    expect(session.config.type).toBe('all');
    expect(session.config.history).toBe('all');
    expect(session.config.count).toBe('25');
    expect(session.config.recommendationPreset).toBe('custom');
    expect(session.config.recommendationReasons).toBeUndefined();
    expect(session.config.savedPrescriptionId).toBeUndefined();
  });

  it.each(['learn', 'repair', 'full-paper'] as PyqPresetPreference[])(
    'ignores Rishi’s remembered %s preset and starts a normal core session',
    async (preset) => {
      authFixture.username = ' RISHI ';
      const user = userEvent.setup();
      usePyqPreferencesStore.getState().remember(
        {
          bookSlug: 'gate-cse',
          subjectSlug: question.subjectSlug,
          fromYear: 2026,
          toYear: 2026,
          type: 'all',
          order: 'random',
          count: preset === 'full-paper' ? 'all' : '10',
          history: 'incorrect',
          mode: 'practice',
          practiceView: 'multiple',
          examKind: preset === 'full-paper' ? 'full-paper' : undefined,
          recommendationPreset: preset,
          recommendationReasons: ['Old recommended cohort'],
          savedPrescriptionId: 'old-repair',
          savedPrescriptionName: 'Old repair prescription'
        },
        preset,
        'old-seed'
      );
      render(
        <MemoryRouter>
          <Pyq />
        </MemoryRouter>
      );
      await screen.findByRole('button', { name: 'Start practice set' });
      expect(screen.queryByText('Recommended set')).not.toBeInTheDocument();
      for (const name of [
        'Learn',
        'Diagnose',
        'Repair',
        'Speed',
        'Transfer',
        'Mixed GATE',
        'Full Paper',
        'Custom'
      ]) {
        expect(
          screen.queryByRole('button', { name: new RegExp(`^${name}`) })
        ).not.toBeInTheDocument();
      }
      expect(screen.getByRole('combobox', { name: 'From year' })).toHaveValue('1990');
      expect(screen.getByRole('combobox', { name: 'To year' })).toHaveValue('2026');
      expect(screen.getByRole('combobox', { name: 'Questions' })).toHaveValue('10');
      expect(screen.getByRole('combobox', { name: 'Question history' })).toHaveValue('all');
      await user.click(screen.getByRole('button', { name: 'Start practice set' }));
      expect(await screen.findByText('A core question from 1990.')).toBeInTheDocument();
      expect(screen.getByText('A core question from 2026.')).toBeInTheDocument();
      const [session] = await db.pyq_sessions.toArray();
      expect(session.config.recommendationPreset).toBe('custom');
      expect(session.config.recommendationReasons).toBeUndefined();
      expect(session.config.savedPrescriptionId).toBeUndefined();
    }
  );

  it('ignores recommendation links for Rishi while leaving his manual filters usable', async () => {
    authFixture.username = 'rishi';
    const user = userEvent.setup();
    render(
      <MemoryRouter
        initialEntries={['/pyq?preset=repair&fromYear=2026&toYear=2026&history=incorrect']}
      >
        <Pyq />
      </MemoryRouter>
    );
    await screen.findByRole('button', { name: 'Start practice set' });
    expect(screen.queryByText('Recommended set')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'From year' })).toHaveValue('1990');
    await user.selectOptions(screen.getByRole('combobox', { name: 'From year' }), '2026');
    await user.click(screen.getByRole('button', { name: 'Start practice set' }));
    await screen.findByText('A core question from 2026.');
    const [session] = await db.pyq_sessions.toArray();
    expect(session.config.recommendationPreset).toBe('custom');
    expect(session.question_uids).toEqual([recentQuestion.id]);
  });
});

// Exercise the Python catalog contract while keeping domain writes in fixture RAM.
vi.mock('@/lib/backend-config', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/backend-config')>()),
  backendConfig: {
    backend: 'fastapi',
    fastapi: true,
    error: null,
    apiUrl: '/api',
    clerkKey: 'pk_test_fixture'
  }
}));
vi.mock('@/lib/api-client', async () => ({
  apiConfigured: false,
  apiClient: (await import('@/lib/fastapi-client')).fastapiClient
}));
beforeEach(async () => {
  const { configureClerkRuntime } = await import('@/lib/fastapi-client');
  configureClerkRuntime({
    loaded: true,
    user: { id: 'test-catalog-reader' },
    getToken: async () => 'test-session',
    signOut: async () => {}
  });
});
