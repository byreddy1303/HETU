import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Clock3, Search } from 'lucide-react';
import PageHeader from '@/components/layout/PageHeader';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Empty } from '@/components/ui/Empty';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useAuth } from '@/hooks/useAuth';
import { db } from '@/lib/db';
import { useLiveQuery } from '@/lib/db-hooks';
import { loadPyqManifest } from '@/lib/pyq';
import {
  DEFAULT_TEST_SERIES_FILTERS,
  EMPTY_TEST_SERIES_PROGRESS,
  TEST_SERIES_KIND_LABELS,
  filterTestSeries,
  formatTestMarks,
  loadTestSeriesIndex,
  testSeriesProgress,
  type TestSeriesFilters,
  type TestSeriesIndex,
  type TestSeriesKind,
  type TestSeriesProgress,
  type TestSeriesSummary
} from '@/lib/test-series';

const FILTER_KEYS = ['search', 'series', 'kind', 'subject', 'status'] as const;

const STATUS_OPTIONS = [
  ['all', 'Any status'],
  ['new', 'Not attempted'],
  ['in-progress', 'In progress'],
  ['attempted', 'Attempted'],
  ['reserved', 'Reserved']
] as const;

function readFilters(params: URLSearchParams): TestSeriesFilters {
  const filters = { ...DEFAULT_TEST_SERIES_FILTERS };
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value) filters[key] = value;
  }
  return filters;
}

function reserveDate(until: string | null): Date | null {
  if (!until) return null;
  const date = new Date(`${until}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function reservedLabel(until: string | null): string {
  const date = reserveDate(until);
  return date ? `Reserved for ${date.toLocaleString('en-US', { month: 'long' })}` : 'Reserved';
}

export default function TestSeries() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => readFilters(params), [params]);
  const [index, setIndex] = useState<TestSeriesIndex | null>(null);
  const [error, setError] = useState<{ message: string; missing: boolean } | null>(null);
  const [retry, setRetry] = useState(0);
  const [subjectLabels, setSubjectLabels] = useState<Map<string, string>>(new Map());
  const [confirmReserved, setConfirmReserved] = useState<TestSeriesSummary | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    loadTestSeriesIndex()
      .then((payload) => {
        if (active) setIndex(payload);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        const status = (cause as { status?: number }).status;
        setError({
          message: cause instanceof Error ? cause.message : 'Could not load the tests.',
          missing: status === 404
        });
      });
    // Labels are cosmetic; the manifest is cached and shared with practice.
    loadPyqManifest()
      .then((manifest) => {
        if (active) {
          setSubjectLabels(
            new Map(manifest.subjects.map((subject) => [subject.slug, subject.label]))
          );
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [retry]);

  const sessions = useLiveQuery(
    async () => (userId ? db.pyq_sessions.where('user_id').equals(userId).toArray() : []),
    [userId],
    []
  );
  const attempts = useLiveQuery(
    async () => (userId ? db.pyq_attempts.where('user_id').equals(userId).toArray() : []),
    [userId],
    []
  );
  const progress = useMemo(() => testSeriesProgress(sessions, attempts), [sessions, attempts]);

  const tests = useMemo(() => index?.tests ?? [], [index]);
  const options = useMemo(() => {
    const series = new Map<string, string>();
    const kinds = new Set<TestSeriesKind>();
    const subjects = new Set<string>();
    for (const test of tests) {
      series.set(test.series, test.seriesLabel);
      kinds.add(test.kind);
      for (const slug of test.focusSubjectSlugs ?? test.subjectSlugs) subjects.add(slug);
    }
    return {
      series: [...series],
      kinds: (Object.keys(TEST_SERIES_KIND_LABELS) as TestSeriesKind[]).filter((kind) =>
        kinds.has(kind)
      ),
      subjects: [...subjects]
        .map((slug) => [slug, subjectLabels.get(slug) ?? slug.replace(/-/g, ' ')] as const)
        .sort((a, b) => a[1].localeCompare(b[1]))
    };
  }, [subjectLabels, tests]);
  const visible = useMemo(
    () => filterTestSeries(tests, filters, progress),
    [filters, progress, tests]
  );
  const attemptedCount = tests.filter(
    (test) => progress.get(test.key)?.status === 'attempted'
  ).length;

  function setFilter(key: keyof TestSeriesFilters, value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value === DEFAULT_TEST_SERIES_FILTERS[key]) next.delete(key);
        else next.set(key, value);
        return next;
      },
      { replace: true }
    );
  }

  function open(test: TestSeriesSummary, testProgress: TestSeriesProgress, allowReserved = false) {
    if (testProgress.openSession) {
      navigate(`/pyq?resumeSession=${encodeURIComponent(testProgress.openSession.id)}`);
      return;
    }
    if (test.reservedNow && !allowReserved) {
      setConfirmReserved(test);
      return;
    }
    const reserved = allowReserved ? '&allowReserved=1' : '';
    navigate(`/pyq?testSeries=${encodeURIComponent(test.key)}${reserved}`);
  }

  const header = (
    <PageHeader
      title="Tests"
      description="Coaching test series imported on this computer. Each test runs as a timed exam with its own time limit."
    />
  );

  if (error) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Card>
          {error.missing ? (
            <Empty
              title="No test series imported yet"
              hint="Run scripts/import-test-series.py on this computer, then reopen this page."
            />
          ) : (
            <Empty
              title="Tests could not be loaded"
              hint={error.message}
              action={<Button onClick={() => setRetry((value) => value + 1)}>Try again</Button>}
            />
          )}
        </Card>
      </div>
    );
  }

  if (!index) {
    return (
      <div className="flex flex-col gap-4">
        {header}
        <Card>
          <p className="py-12 text-center text-[13px] text-text-faint" role="status">
            Loading tests…
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {header}
      <Card className="flex flex-col gap-3 p-3 sm:p-4">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
          <label className="relative block">
            <span className="sr-only">Search tests</span>
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-faint"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={filters.search}
              placeholder="Search tests"
              className="pl-9"
              onChange={(event) => setFilter('search', event.target.value)}
            />
          </label>
          <Select
            aria-label="Series"
            value={filters.series}
            onChange={(event) => setFilter('series', event.target.value)}
          >
            <option value="all">All series</option>
            {options.series.map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Type"
            value={filters.kind}
            onChange={(event) => setFilter('kind', event.target.value)}
          >
            <option value="all">All types</option>
            {options.kinds.map((kind) => (
              <option key={kind} value={kind}>
                {TEST_SERIES_KIND_LABELS[kind]}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Subject"
            value={filters.subject}
            onChange={(event) => setFilter('subject', event.target.value)}
          >
            <option value="all">All subjects</option>
            {options.subjects.map(([slug, label]) => (
              <option key={slug} value={slug}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="Status"
            value={filters.status}
            onChange={(event) => setFilter('status', event.target.value)}
          >
            {STATUS_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <p className="text-[12px] text-text-faint" aria-live="polite">
          Showing {visible.length} of {tests.length} tests · {attemptedCount} attempted
        </p>
      </Card>

      {visible.length === 0 ? (
        <Card>
          <Empty title="No tests match these filters" hint="Clear a filter to see more tests." />
        </Card>
      ) : (
        <ul className="grid gap-2 lg:grid-cols-2" aria-label="Tests">
          {visible.map((test) => (
            <TestCard
              key={test.key}
              test={test}
              progress={progress.get(test.key) ?? EMPTY_TEST_SERIES_PROGRESS}
              onOpen={open}
            />
          ))}
        </ul>
      )}

      <Dialog
        open={confirmReserved !== null}
        onClose={() => setConfirmReserved(null)}
        title="Start a reserved mock?"
        className="max-w-md"
      >
        <p className="text-[13px] leading-relaxed text-text-muted">
          {confirmReserved?.shortTitle} is kept unseen until{' '}
          {reserveDate(confirmReserved?.reservedUntil ?? null)?.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          }) ?? 'later'}{' '}
          so it can measure your readiness fresh. Starting it now uses it up.
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmReserved(null)}>
            Keep it reserved
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              const test = confirmReserved;
              setConfirmReserved(null);
              if (test) open(test, progress.get(test.key) ?? EMPTY_TEST_SERIES_PROGRESS, true);
            }}
          >
            Start anyway
          </Button>
        </div>
      </Dialog>
    </div>
  );
}

function TestCard({
  test,
  progress,
  onOpen
}: {
  test: TestSeriesSummary;
  progress: TestSeriesProgress;
  onOpen: (test: TestSeriesSummary, progress: TestSeriesProgress) => void;
}) {
  const action =
    progress.status === 'in-progress'
      ? 'Resume'
      : progress.status === 'attempted'
        ? 'Retake'
        : 'Start';
  const unavailable = !test.available && !progress.openSession;
  return (
    <li className="u-panel flex flex-col gap-2.5 p-3 sm:p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className="truncate font-display text-[14px] font-semibold text-text"
            title={test.title}
          >
            {test.shortTitle}
          </p>
          <p className="mt-0.5 truncate text-[11.5px] text-text-faint">
            {test.seriesLabel} · {TEST_SERIES_KIND_LABELS[test.kind]}
            {test.subjectLabel && test.kind !== 'full-length' ? ` · ${test.subjectLabel}` : ''}
          </p>
        </div>
        <Button
          size="sm"
          variant={progress.status === 'in-progress' ? 'primary' : 'secondary'}
          disabled={unavailable}
          onClick={() => onOpen(test, progress)}
          aria-label={`${action} ${test.shortTitle}`}
        >
          {action}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-text-muted">
        <span className="u-num inline-flex items-center gap-1">
          <Clock3 size={13} aria-hidden="true" />
          {test.durationMin} min
        </span>
        <span className="u-num">{test.questionCount} questions</span>
        <span className="u-num">{test.maxMarks} marks</span>
        {progress.bestScore !== null && (
          <span className="u-num font-semibold text-text">
            Best {formatTestMarks(progress.bestScore)} / {test.maxMarks}
            {progress.completedCount > 1 && progress.firstScore !== null
              ? ` · First ${formatTestMarks(progress.firstScore)}`
              : ''}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {progress.status === 'in-progress' && <Badge tone="accent">In progress</Badge>}
        {test.reservedNow && <Badge tone="warn">{reservedLabel(test.reservedUntil)}</Badge>}
        {!test.hasSolutions && <Badge>No solutions</Badge>}
        {!test.keyComplete && <Badge tone="warn">Key incomplete</Badge>}
        {test.questionCount < test.sourceQuestionCount && (
          <Badge tone="warn">
            {test.sourceQuestionCount - test.questionCount} question
            {test.sourceQuestionCount - test.questionCount === 1 ? '' : 's'} left out
          </Badge>
        )}
        {unavailable && <Badge tone="danger">Re-run the import</Badge>}
      </div>
    </li>
  );
}
