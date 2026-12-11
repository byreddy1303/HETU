import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import TestSeries from '@/pages/TestSeries';
import type { TestSeriesIndex, TestSeriesSummary } from '@/lib/test-series';

// Synthetic index only: no imported coaching content belongs in tests.
const indexFixture = vi.hoisted(() => ({ value: null as unknown, error: null as unknown }));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    status: 'signed_in',
    userId: 'user-1',
    sandbox: true,
    user: null,
    profile: null
  })
}));

vi.mock('@/lib/pyq', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/pyq')>()),
  loadPyqManifest: () =>
    Promise.resolve({ subjects: [{ slug: 'algorithms', label: 'Algorithms' }] })
}));

vi.mock('@/lib/test-series', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/test-series')>()),
  loadTestSeriesIndex: () =>
    indexFixture.error ? Promise.reject(indexFixture.error) : Promise.resolve(indexFixture.value)
}));

function test(overrides: Partial<TestSeriesSummary>): TestSeriesSummary {
  return {
    key: 'zz/sample-test-1',
    series: 'zz',
    seriesLabel: 'Sample Series',
    testId: 'sample-test-1',
    title: 'SAMPLE TEST 1',
    shortTitle: 'Sample Test 1',
    group: 'Subject Wise',
    kind: 'subject',
    subjectLabel: 'Algorithms',
    subjectSlugs: ['algorithms'],
    focusSubjectSlugs: ['algorithms'],
    durationMin: 30,
    questionCount: 15,
    sourceQuestionCount: 15,
    maxMarks: 25,
    sourceMaxMarks: 25,
    fullLength: false,
    hasSolutions: true,
    solutionCount: 15,
    keyComplete: true,
    bookSlug: 'local-test-series-zz',
    sections: [{ name: 'Technical', questionCount: 15 }],
    omittedQuestions: [],
    anomalies: [],
    reserved: false,
    reservedUntil: null,
    available: true,
    reservedNow: false,
    ...overrides
  };
}

const index: TestSeriesIndex = {
  version: 1,
  source: 'synthetic',
  generatedAt: '2026-12-01T00:00:00Z',
  bankVersion: 'bank-1',
  tests: [
    test({}),
    test({
      key: 'zz/sample-topic-1',
      testId: 'sample-topic-1',
      title: 'SAMPLE TOPIC TEST 1',
      shortTitle: 'Sample Topic 1',
      group: 'Topic Wise',
      kind: 'topic',
      durationMin: 45
    }),
    test({
      key: 'yy/mock-1',
      series: 'yy',
      seriesLabel: 'Other Series',
      testId: 'mock-1',
      title: 'FULL MOCK 1',
      shortTitle: 'Full Mock 1',
      kind: 'full-length',
      subjectLabel: 'Mock GATE',
      focusSubjectSlugs: [],
      durationMin: 180,
      questionCount: 64,
      sourceQuestionCount: 65,
      maxMarks: 98,
      hasSolutions: false,
      reserved: true,
      reservedUntil: '2027-01-01',
      reservedNow: true
    })
  ]
};

function LocationProbe() {
  const location = useLocation();
  return <p data-testid="location">{`${location.pathname}${location.search}`}</p>;
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/tests']}>
      <Routes>
        <Route path="/tests" element={<TestSeries />} />
        <Route path="/pyq" element={<LocationProbe />} />
      </Routes>
    </MemoryRouter>
  );
}

beforeEach(() => {
  indexFixture.value = index;
  indexFixture.error = null;
});

describe('Tests page', () => {
  it('groups tests into mocks and subjects with a suggested next test', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(await screen.findByText('3 tests · 0 attempted')).toBeTruthy();
    const mocks = screen.getByRole('button', { name: /Full-length mocks/ });
    expect(mocks.getAttribute('aria-expanded')).toBe('false');
    // The only mock is reserved, so nothing is suggested there.
    expect(screen.getByText('Rest reserved')).toBeTruthy();
    // Short topic tests come before whole-subject tests.
    expect(screen.getByRole('button', { name: 'Next test: Sample Topic 1' })).toBeTruthy();
    expect(screen.queryByRole('list')).toBeNull();

    await user.click(screen.getByRole('button', { name: /Algorithms/ }));
    expect(
      within(screen.getByRole('list', { name: 'Topic tests' })).getByText('Sample Topic 1')
    ).toBeTruthy();
    expect(
      within(screen.getByRole('list', { name: 'Whole-subject tests' })).getByText('Sample Test 1')
    ).toBeTruthy();

    await user.click(mocks);
    expect(screen.getByText('Reserved for January')).toBeTruthy();
    expect(screen.getByText('No solutions')).toBeTruthy();
    expect(screen.getByText('1 question left out')).toBeTruthy();
    expect(screen.getByText('180 min')).toBeTruthy();
  });

  it('shows a flat list while searching or filtering', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('3 tests · 0 attempted');

    await user.selectOptions(screen.getByLabelText('Series'), 'yy');
    const list = screen.getByRole('list', { name: 'Matching tests' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(1);
    expect(within(list).getByText('Full Mock 1')).toBeTruthy();
    expect(screen.getByText('Showing 1 of 3 tests')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(screen.queryByRole('list', { name: 'Matching tests' })).toBeNull();
    expect(screen.getByText('3 tests · 0 attempted')).toBeTruthy();
  });

  it('starts the suggested test as a timed exam', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole('button', { name: 'Next test: Sample Topic 1' }));
    expect(screen.getByTestId('location').textContent).toBe('/pyq?testSeries=zz%2Fsample-topic-1');
  });

  it('asks before starting a reserved mock early', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(await screen.findByRole('button', { name: /Full-length mocks/ }));
    await user.click(screen.getByRole('button', { name: 'Start Full Mock 1' }));
    const dialog = screen.getByRole('dialog', { name: 'Start a reserved mock?' });
    expect(within(dialog).getByText(/kept unseen until 1 January 2027/)).toBeTruthy();
    await user.click(within(dialog).getByRole('button', { name: 'Keep it reserved' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

    await user.click(screen.getByRole('button', { name: 'Start Full Mock 1' }));
    await user.click(screen.getByRole('button', { name: 'Start anyway' }));
    expect(screen.getByTestId('location').textContent).toBe(
      '/pyq?testSeries=yy%2Fmock-1&allowReserved=1'
    );
  });

  it('explains how to import when nothing has been imported', async () => {
    indexFixture.error = Object.assign(new Error('No test series has been imported yet'), {
      status: 404
    });
    renderPage();
    expect(await screen.findByText('No test series imported yet')).toBeTruthy();
  });
});
