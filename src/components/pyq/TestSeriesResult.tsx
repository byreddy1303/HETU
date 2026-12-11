import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Flag, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import PyqQuestionContent from '@/components/pyq/PyqQuestionContent';
import { loadPyqManifest, type PyqManifest } from '@/lib/pyq';
import { pyqAttemptGradingNote } from '@/lib/pyq-session';
import {
  EMPTY_TEST_SERIES_REVIEW,
  attemptSolutionImage,
  buildTestSeriesResult,
  clearTestSeriesTopic,
  confirmTestSeriesTopic,
  filterTestSeriesRows,
  formatDisputeAnswer,
  formatTestAnswer,
  formatThirds,
  loadTestSeriesReview,
  saveTestSeriesKeyDispute,
  triageTestSeriesAnswer,
  withdrawTestSeriesKeyDispute,
  type TestSeriesKeyDispute,
  type TestSeriesKeyDisputeDraft,
  type TestSeriesResultFilter,
  type TestSeriesResultRow,
  type TestSeriesReview,
  type TestSeriesScoreLine,
  type TestSeriesTopicConfirmation,
  type TestSeriesTopicRef,
  type TestSeriesTriage,
  type TestSeriesTriageDecision,
  type TestSeriesTriageQueue
} from '@/lib/test-series-review';
import { cn, secondsToClock } from '@/lib/utils';
import type { PyqAttemptRow, PyqSessionRow } from '@/types';

const FILTERS: { id: TestSeriesResultFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'correct', label: 'Correct' },
  { id: 'wrong', label: 'Wrong' },
  { id: 'skipped', label: 'Skipped' },
  { id: 'marked', label: 'Marked' }
];

const OUTCOME_LABELS: Record<TestSeriesResultRow['outcome'], string> = {
  correct: 'Correct',
  wrong: 'Wrong',
  skipped: 'Skipped',
  bonus: 'Marks to all',
  unscorable: 'Not scored',
  'not-evaluated': 'Not evaluated',
  'not-submitted': 'Not answered'
};

const OUTCOME_TONES: Record<
  TestSeriesResultRow['outcome'],
  'success' | 'danger' | 'neutral' | 'accent'
> = {
  correct: 'success',
  wrong: 'danger',
  skipped: 'neutral',
  bonus: 'accent',
  unscorable: 'neutral',
  'not-evaluated': 'neutral',
  'not-submitted': 'neutral'
};

const DEFAULT_CHOICES = ['A', 'B', 'C', 'D'];

const TRIAGE_OPTIONS: { id: TestSeriesTriageDecision; label: string; hint: string }[] = [
  { id: 'concept', label: 'Concept gap', hint: 'I misunderstood the idea.' },
  { id: 'not-studied', label: 'Not studied yet', hint: 'I have not covered this topic.' },
  { id: 'silly', label: 'Silly mistake', hint: 'I knew it but slipped.' },
  { id: 'key-disputed', label: 'Key is wrong', hint: 'My answer was right.' }
];

const TRIAGE_LABELS: Record<TestSeriesTriageDecision, string> = {
  concept: 'Concept gap',
  'not-studied': 'Not studied',
  silly: 'Silly mistake',
  'key-disputed': 'Key wrong'
};

const QUEUE_NOTES: Record<TestSeriesTriageQueue, string> = {
  queued: 'It stays in your re-attempts.',
  held: 'Kept out of your re-attempts. Choose another reason to bring it back.',
  kept: 'It stays in your re-attempts because you have already practised it there.',
  'not-due': 'It is not due in your re-attempts right now.',
  'not-in-queue': 'It is not in your re-attempts.'
};

function marksOf(line: TestSeriesScoreLine, adjusted: boolean) {
  return `${formatThirds(adjusted ? line.adjustedThirds : line.scoreThirds)} / ${formatThirds(line.maxThirds)}`;
}

export default function TestSeriesResult({
  session,
  attempts
}: {
  session: PyqSessionRow;
  attempts: PyqAttemptRow[];
}) {
  const info = session.config.testSeries;
  const [review, setReview] = useState<TestSeriesReview>(EMPTY_TEST_SERIES_REVIEW);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [reloadToken, setReloadToken] = useState(0);
  const [filter, setFilter] = useState<TestSeriesResultFilter>('all');
  const [openUid, setOpenUid] = useState<string | null>(null);

  const testKey = info?.key;
  useEffect(() => {
    if (!testKey) return;
    let cancelled = false;
    setLoadState('loading');
    loadTestSeriesReview(testKey)
      .then((loaded) => {
        if (cancelled) return;
        setReview(loaded);
        setLoadState('ready');
      })
      .catch(() => {
        if (!cancelled) setLoadState('error');
      });
    return () => {
      cancelled = true;
    };
  }, [testKey, reloadToken]);

  const result = useMemo(
    () => buildTestSeriesResult(session, attempts, review),
    [session, attempts, review]
  );
  const counts = useMemo(
    () =>
      Object.fromEntries(
        FILTERS.map(({ id }) => [id, filterTestSeriesRows(result.rows, id).length])
      ) as Record<TestSeriesResultFilter, number>,
    [result.rows]
  );
  const visible = useMemo(() => filterTestSeriesRows(result.rows, filter), [result.rows, filter]);

  if (!info) return null;
  const adjusted = result.disputedCount > 0;
  const showSections = result.sections.length > 1;

  function replaceDispute(uid: string, dispute: TestSeriesKeyDispute | null) {
    setReview((current) => ({
      ...current,
      disputes: [
        ...current.disputes.filter((item) => item.question_uid !== uid),
        ...(dispute ? [dispute] : [])
      ]
    }));
  }

  function replaceTriage(triage: TestSeriesTriage) {
    setReview((current) => ({
      ...current,
      triage: [...current.triage.filter((item) => item.id !== triage.id), triage]
    }));
  }

  function replaceTopic(uid: string, topic: TestSeriesTopicConfirmation | null) {
    setReview((current) => ({
      ...current,
      topics: [
        ...current.topics.filter((item) => item.question_uid !== uid),
        ...(topic ? [topic] : [])
      ]
    }));
  }

  return (
    <section aria-label="Test result" className="flex flex-col gap-3">
      <Card>
        <CardHeader
          title={`${info.seriesLabel} · ${info.shortTitle}`}
          aside={
            loadState === 'error' ? (
              <Button size="sm" variant="ghost" onClick={() => setReloadToken((n) => n + 1)}>
                <RefreshCw size={13} aria-hidden="true" /> Reload review
              </Button>
            ) : null
          }
        />
        <CardBody className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
            <div>
              <p className="u-label">Score</p>
              <p className="u-num mt-1 text-[28px] font-bold leading-none text-text">
                {formatThirds(result.total.scoreThirds)}
                <span className="text-[15px] font-medium text-text-faint">
                  {' '}
                  / {formatThirds(result.total.maxThirds)}
                </span>
              </p>
            </div>
            {adjusted ? (
              <div>
                <p className="u-label text-warn">Adjusted score</p>
                <p className="u-num mt-1 text-[22px] font-bold leading-none text-warn">
                  {formatThirds(result.total.adjustedThirds)}
                  <span className="text-[13px] font-medium opacity-80">
                    {' '}
                    / {formatThirds(result.total.maxThirds)}
                  </span>
                </p>
              </div>
            ) : null}
            <p className="text-[12.5px] text-text-muted">
              <span className="u-num">{result.total.correct}</span> correct ·{' '}
              <span className="u-num">{result.total.wrong}</span> wrong ·{' '}
              <span className="u-num">{result.total.skipped}</span> skipped ·{' '}
              <span className="u-num">{secondsToClock(result.total.timeSec)}</span> used
            </p>
          </div>
          {result.missedCount > 0 && loadState === 'ready' ? (
            <p className="text-[12px] text-text-muted">
              <span className="u-num">{result.triagedCount}</span> of{' '}
              <span className="u-num">{result.missedCount}</span> missed questions have a reason
              {result.heldCount > 0 ? (
                <>
                  {' '}
                  · <span className="u-num">{result.heldCount}</span> kept out of re-attempts
                </>
              ) : null}
              . Open a wrong or skipped question to say why you missed it.
            </p>
          ) : null}
          {adjusted ? (
            <p className="text-[11.5px] leading-relaxed text-text-faint">
              The adjusted score uses your corrected key for{' '}
              {result.disputedCount === 1
                ? '1 disputed question'
                : `${result.disputedCount} disputed questions`}
              . Your submitted answers and the original score are unchanged.
            </p>
          ) : null}
          {loadState === 'error' ? (
            <p role="alert" className="text-[12px] text-danger">
              Your saved review (disputes, reasons and topics) could not be loaded, so only the
              original score is shown.
            </p>
          ) : null}

          {showSections ? (
            <div className="overflow-x-auto rounded border border-border">
              <table className="w-full min-w-[520px] text-[12.5px]">
                <caption className="sr-only">Score by section</caption>
                <thead>
                  <tr className="border-b border-border bg-bg-overlay/45 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-text-faint">
                    <th scope="col" className="px-3 py-2 text-left">
                      Section
                    </th>
                    <th scope="col" className="px-2 py-2 text-right">
                      Correct
                    </th>
                    <th scope="col" className="px-2 py-2 text-right">
                      Wrong
                    </th>
                    <th scope="col" className="px-2 py-2 text-right">
                      Skipped
                    </th>
                    <th scope="col" className="px-2 py-2 text-right">
                      Score
                    </th>
                    {adjusted ? (
                      <th scope="col" className="px-2 py-2 text-right">
                        Adjusted
                      </th>
                    ) : null}
                    <th scope="col" className="px-3 py-2 text-right">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {[...result.sections, result.total].map((line) => (
                    <tr
                      key={line.name}
                      className={cn(
                        'border-b border-border/70 last:border-b-0',
                        line === result.total && 'bg-bg-overlay/30 font-semibold'
                      )}
                    >
                      <th scope="row" className="px-3 py-2 text-left font-medium text-text">
                        {line.name}{' '}
                        <span className="u-num text-[11px] font-normal text-text-faint">
                          ({line.questions})
                        </span>
                      </th>
                      <td className="u-num px-2 py-2 text-right">{line.correct}</td>
                      <td className="u-num px-2 py-2 text-right">{line.wrong}</td>
                      <td className="u-num px-2 py-2 text-right">{line.skipped}</td>
                      <td className="u-num px-2 py-2 text-right">{marksOf(line, false)}</td>
                      {adjusted ? (
                        <td className="u-num px-2 py-2 text-right text-warn">
                          {marksOf(line, true)}
                        </td>
                      ) : null}
                      <td className="u-num px-3 py-2 text-right text-text-muted">
                        {secondsToClock(line.timeSec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Questions"
          aside={
            <div role="group" aria-label="Show questions" className="flex flex-wrap gap-1">
              {FILTERS.map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={filter === id}
                  onClick={() => setFilter(id)}
                  className={cn(
                    'rounded border px-2 py-1 text-[11.5px] font-semibold transition-colors',
                    filter === id
                      ? 'border-accent bg-accent-faint text-accent'
                      : 'border-border text-text-muted hover:border-border-hover hover:text-text'
                  )}
                >
                  {label} <span className="u-num opacity-75">{counts[id]}</span>
                </button>
              ))}
            </div>
          }
        />
        {visible.length === 0 ? (
          <CardBody>
            <p className="py-4 text-center text-[12.5px] text-text-faint">
              No questions match this filter.
            </p>
          </CardBody>
        ) : (
          <ol aria-label="Question results" className="divide-y divide-border">
            {visible.map((row) => (
              <ResultRow
                key={row.questionUid}
                row={row}
                testKey={info.key}
                showSection={showSections}
                open={openUid === row.questionUid}
                onToggle={() =>
                  setOpenUid((current) => (current === row.questionUid ? null : row.questionUid))
                }
                reviewReady={loadState === 'ready'}
                onDisputeChange={(dispute) => replaceDispute(row.questionUid, dispute)}
                onTriage={replaceTriage}
                onTopicChange={(topic) => replaceTopic(row.questionUid, topic)}
              />
            ))}
          </ol>
        )}
      </Card>
    </section>
  );
}

function ResultRow({
  row,
  testKey,
  showSection,
  open,
  onToggle,
  reviewReady,
  onDisputeChange,
  onTriage,
  onTopicChange
}: {
  row: TestSeriesResultRow;
  testKey: string;
  showSection: boolean;
  open: boolean;
  onToggle: () => void;
  reviewReady: boolean;
  onDisputeChange: (dispute: TestSeriesKeyDispute | null) => void;
  onTriage: (triage: TestSeriesTriage) => void;
  onTopicChange: (topic: TestSeriesTopicConfirmation | null) => void;
}) {
  const { attempt } = row;
  const snapshot = attempt?.question_snapshot ?? null;
  const panelId = `test-result-${row.number}`;
  const solution = attemptSolutionImage(attempt);
  const gradingNote = pyqAttemptGradingNote(attempt);
  const keyText = formatTestAnswer(attempt?.correct_answer);
  const adjustedText =
    row.adjusted && row.adjusted.status !== 'unscorable'
      ? formatThirds(row.adjusted.scoreThirds, true)
      : null;

  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-bg-overlay/50"
      >
        <span className="u-num w-9 text-[13px] font-semibold text-text">Q{row.number}</span>
        <span className="min-w-0 text-[12px] text-text-muted">
          {showSection ? <span className="mr-2 text-text-faint">{row.section}</span> : null}
          You{' '}
          <strong className="font-mono text-text">
            {formatTestAnswer(attempt?.selected_answer)}
          </strong>
          {' · '}Key{' '}
          <strong className={cn('font-mono text-text', row.dispute && 'line-through opacity-60')}>
            {keyText}
          </strong>
          {row.dispute ? (
            <strong className="ml-1 font-mono text-warn">{formatDisputeAnswer(row.dispute)}</strong>
          ) : null}
          {' · '}
          <span className="u-num">{secondsToClock(row.timeSpentSec)}</span>
          {row.markedForReview ? <span className="ml-2 text-guess">Marked</span> : null}
          {row.triage ? (
            <span className="ml-2 text-accent">{TRIAGE_LABELS[row.triage.decision]}</span>
          ) : null}
        </span>
        <span className="flex items-center gap-2">
          <span className="u-num text-[12px] font-semibold text-text">
            {row.scoreThirds == null ? '—' : formatThirds(row.scoreThirds, true)}
            {adjustedText !== null ? (
              <span className="ml-1 text-warn">→ {adjustedText}</span>
            ) : null}
          </span>
          <Badge tone={OUTCOME_TONES[row.outcome]}>{OUTCOME_LABELS[row.outcome]}</Badge>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={cn('text-text-faint transition-transform', open && 'rotate-180')}
          />
        </span>
      </button>
      {open ? (
        <div id={panelId} className="flex flex-col gap-4 border-t border-border bg-bg/40 px-4 py-4">
          {snapshot?.html ? (
            <PyqQuestionContent html={snapshot.html} />
          ) : (
            <p className="text-[12.5px] text-text-muted">
              The question was not saved with this attempt.
            </p>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-1 text-[12.5px] text-text-muted">
            <span>
              Your answer:{' '}
              <strong className="font-mono text-text">
                {formatTestAnswer(attempt?.selected_answer)}
              </strong>
            </span>
            <span>
              Source key: <strong className="font-mono text-text">{keyText}</strong>
            </span>
            {row.topic && !row.missed ? <span>Topic: {row.topic.topic}</span> : null}
          </div>
          {gradingNote ? <p className="text-[12px] text-text-faint">{gradingNote}</p> : null}
          <div>
            <p className="u-label mb-2">Solution</p>
            {solution ? (
              <PyqQuestionContent
                html={`<p><img src="${solution}" alt="Solution for question ${row.number}" class="ts-question-image"></p>`}
              />
            ) : (
              <p className="text-[12.5px] text-text-faint">
                The source has no solution for this question.
              </p>
            )}
          </div>
          {attempt && row.missed ? (
            <TriagePanel row={row} testKey={testKey} ready={reviewReady} onChange={onTriage} />
          ) : null}
          {attempt && row.missed && row.topic ? (
            <TopicPanel row={row} testKey={testKey} ready={reviewReady} onChange={onTopicChange} />
          ) : null}
          {attempt && snapshot ? (
            <DisputePanel
              row={row}
              testKey={testKey}
              ready={reviewReady}
              onChange={onDisputeChange}
            />
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

function DisputePanel({
  row,
  testKey,
  ready,
  onChange
}: {
  row: TestSeriesResultRow;
  testKey: string;
  ready: boolean;
  onChange: (dispute: TestSeriesKeyDispute | null) => void;
}) {
  const snapshot = row.attempt?.question_snapshot;
  const type = row.attempt?.question_type ?? snapshot?.type ?? '';
  const choices = snapshot?.choices?.length ? snapshot.choices : DEFAULT_CHOICES;
  const existing = row.dispute;
  const [editing, setEditing] = useState(false);
  const [letters, setLetters] = useState<string[]>([]);
  const [value, setValue] = useState('');
  const [range, setRange] = useState(false);
  const [high, setHigh] = useState('');
  const [marksToAll, setMarksToAll] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (type !== 'MCQ' && type !== 'MSQ' && type !== 'NAT') return null;

  function startEditing() {
    setLetters(
      existing && typeof existing.corrected_answer === 'string'
        ? [existing.corrected_answer]
        : Array.isArray(existing?.corrected_answer)
          ? existing.corrected_answer
          : []
    );
    setValue(
      existing?.corrected_range
        ? String(existing.corrected_range[0])
        : typeof existing?.corrected_answer === 'number'
          ? String(existing.corrected_answer)
          : ''
    );
    setRange(!!existing?.corrected_range);
    setHigh(existing?.corrected_range ? String(existing.corrected_range[1]) : '');
    setMarksToAll(!!existing?.marks_to_all);
    setNote(existing?.note ?? '');
    setError('');
    setEditing(true);
  }

  function draft(): TestSeriesKeyDisputeDraft | string {
    const trimmed = note.trim();
    if (marksToAll) return { marks_to_all: true, note: trimmed };
    if (type === 'NAT') {
      const low = Number(value);
      if (value.trim() === '' || !Number.isFinite(low)) return 'Enter the correct number.';
      if (!range) return { corrected_answer: low, note: trimmed };
      const top = Number(high);
      if (high.trim() === '' || !Number.isFinite(top) || top < low) {
        return 'Enter a range whose upper end is at least the lower end.';
      }
      return { corrected_range: [low, top], note: trimmed };
    }
    if (letters.length === 0) return 'Choose the correct option.';
    return type === 'MCQ'
      ? { corrected_answer: letters[0], note: trimmed }
      : { corrected_answer: letters, note: trimmed };
  }

  async function save() {
    const next = draft();
    if (typeof next === 'string') {
      setError(next);
      return;
    }
    setBusy(true);
    setError('');
    try {
      onChange(await saveTestSeriesKeyDispute(testKey, row.questionUid, next));
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The dispute could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  async function withdraw() {
    setBusy(true);
    setError('');
    try {
      await withdrawTestSeriesKeyDispute(row.questionUid);
      onChange(null);
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The dispute could not be withdrawn.');
    } finally {
      setBusy(false);
    }
  }

  const field =
    'h-8 rounded border border-border bg-bg-raised px-2 font-mono text-[13px] text-text focus:border-accent focus:outline-none';

  return (
    <div className="rounded border border-border p-3">
      {!editing ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {existing ? (
            <p className="text-[12.5px] text-text-muted">
              <Flag size={12} className="mr-1 inline text-warn" aria-hidden="true" />
              You disputed this key:{' '}
              <strong className="font-mono text-warn">{formatDisputeAnswer(existing)}</strong>
              {existing.note ? <span className="ml-1">— {existing.note}</span> : null}
            </p>
          ) : (
            <p className="text-[12px] text-text-faint">
              Think the source key is wrong? Record your corrected key; only the adjusted score uses
              it.
            </p>
          )}
          <div className="flex gap-2">
            <Button size="sm" disabled={!ready || busy} onClick={startEditing}>
              {existing ? 'Edit dispute' : 'Dispute this key'}
            </Button>
            {existing ? (
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => void withdraw()}>
                Withdraw
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <form
          className="flex flex-col gap-3"
          aria-label={`Dispute the key for question ${row.number}`}
          onSubmit={(event) => {
            event.preventDefault();
            void save();
          }}
        >
          <fieldset disabled={busy || marksToAll} className="flex flex-wrap items-center gap-2">
            <legend className="mb-1.5 text-[12.5px] font-semibold text-text">
              {type === 'NAT'
                ? 'Correct value'
                : type === 'MSQ'
                  ? 'Correct options'
                  : 'Correct option'}
            </legend>
            {type === 'NAT' ? (
              <>
                <input
                  aria-label={range ? 'Lowest accepted value' : 'Correct value'}
                  inputMode="decimal"
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  className={cn(field, 'w-28')}
                />
                {range ? (
                  <>
                    <span className="text-[12px] text-text-faint">to</span>
                    <input
                      aria-label="Highest accepted value"
                      inputMode="decimal"
                      value={high}
                      onChange={(event) => setHigh(event.target.value)}
                      className={cn(field, 'w-28')}
                    />
                  </>
                ) : null}
                <label className="flex items-center gap-1.5 text-[12px] text-text-muted">
                  <input
                    type="checkbox"
                    checked={range}
                    onChange={(event) => setRange(event.target.checked)}
                  />
                  Accept a range
                </label>
              </>
            ) : (
              choices.map((choice) => (
                <label
                  key={choice}
                  className="flex items-center gap-1.5 rounded border border-border px-2 py-1 font-mono text-[13px]"
                >
                  <input
                    type={type === 'MSQ' ? 'checkbox' : 'radio'}
                    name={`dispute-${row.questionUid}`}
                    checked={letters.includes(choice)}
                    onChange={(event) =>
                      setLetters((current) =>
                        type === 'MCQ'
                          ? [choice]
                          : event.target.checked
                            ? [...current, choice].sort()
                            : current.filter((letter) => letter !== choice)
                      )
                    }
                  />
                  {choice}
                </label>
              ))
            )}
          </fieldset>
          <label className="flex items-center gap-2 text-[12.5px] text-text-muted">
            <input
              type="checkbox"
              checked={marksToAll}
              disabled={busy}
              onChange={(event) => setMarksToAll(event.target.checked)}
            />
            The question is flawed: award marks to everyone
          </label>
          <label className="grid gap-1 text-[12.5px] text-text-muted">
            Why (optional)
            <textarea
              value={note}
              disabled={busy}
              maxLength={2000}
              onChange={(event) => setNote(event.target.value)}
              className="min-h-16 rounded border border-border bg-bg-raised p-2 text-[13px] text-text"
            />
          </label>
          {error ? (
            <p role="alert" className="text-[12px] text-danger">
              {error}
            </p>
          ) : null}
          <div className="flex gap-2">
            <Button type="submit" size="sm" variant="primary" disabled={busy}>
              Save dispute
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}

function TriagePanel({
  row,
  testKey,
  ready,
  onChange
}: {
  row: TestSeriesResultRow;
  testKey: string;
  ready: boolean;
  onChange: (triage: TestSeriesTriage) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const current = row.triage?.decision ?? null;

  async function choose(decision: TestSeriesTriageDecision) {
    if (!row.attempt || decision === current) return;
    setBusy(true);
    setError('');
    try {
      onChange(await triageTestSeriesAnswer(testKey, row.attempt, decision));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The reason could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded border border-border p-3">
      <p id={`triage-${row.number}`} className="text-[12.5px] font-semibold text-text">
        Why did you miss it?
      </p>
      <div
        role="group"
        aria-labelledby={`triage-${row.number}`}
        className="mt-2 flex flex-wrap gap-1.5"
      >
        {TRIAGE_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            title={option.hint}
            aria-pressed={current === option.id}
            disabled={!ready || busy}
            onClick={() => void choose(option.id)}
            className={cn(
              'rounded border px-2.5 py-1 text-[12px] font-semibold transition-colors disabled:opacity-55',
              current === option.id
                ? 'border-accent bg-accent-faint text-accent'
                : 'border-border text-text-muted hover:border-border-hover hover:text-text'
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 text-[11.5px] text-text-faint">
        {row.triage
          ? QUEUE_NOTES[row.triage.queue]
          : 'Concept gaps and unstudied topics go to re-attempts; silly mistakes and wrong keys stay out.'}
        {current === 'key-disputed' && !row.dispute ? ' Record the corrected key below.' : ''}
      </p>
      {error ? (
        <p role="alert" className="mt-1 text-[12px] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function topicKey(topic: Pick<TestSeriesTopicRef, 'subjectSlug' | 'topicSlug'>) {
  return `${topic.subjectSlug}/${topic.topicSlug}`;
}

function TopicPanel({
  row,
  testKey,
  ready,
  onChange
}: {
  row: TestSeriesResultRow;
  testKey: string;
  ready: boolean;
  onChange: (topic: TestSeriesTopicConfirmation | null) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [manifest, setManifest] = useState<PyqManifest | null>(null);
  const [choosing, setChoosing] = useState(false);
  const current = row.topic;
  const info = row.topicSuggestions;
  const suggestions = info?.suggestions ?? (current ? [current] : []);

  async function confirm(topic: Pick<TestSeriesTopicRef, 'subjectSlug' | 'topicSlug'>) {
    if (!row.attempt) return;
    setBusy(true);
    setError('');
    try {
      onChange(await confirmTestSeriesTopic(testKey, row.attempt, topic));
      setChoosing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The topic could not be saved.');
    } finally {
      setBusy(false);
    }
  }

  async function undo() {
    if (!row.attempt) return;
    setBusy(true);
    setError('');
    try {
      await clearTestSeriesTopic(testKey, row.attempt);
      onChange(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The topic could not be reset.');
    } finally {
      setBusy(false);
    }
  }

  async function chooseOther() {
    setChoosing(true);
    if (manifest) return;
    try {
      setManifest(await loadPyqManifest());
    } catch {
      setError('The syllabus topics could not be loaded.');
    }
  }

  if (!current) return null;
  return (
    <div className="rounded border border-border p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-[12.5px] text-text-muted">
          Topic: <strong className="text-text">{current.topic}</strong>{' '}
          <span className="text-text-faint">({current.subject})</span>{' '}
          {row.topicConfirmed ? (
            <span className="ml-1 inline-flex items-center gap-0.5 text-success">
              <Check size={12} aria-hidden="true" /> confirmed by you
            </span>
          ) : (
            <span className="ml-1 text-text-faint">
              guessed by the import
              {info?.confidence != null ? `, ${Math.round(info.confidence * 100)}% sure` : ''}
            </span>
          )}
        </p>
        {row.topicConfirmed ? (
          <Button size="sm" variant="ghost" disabled={!ready || busy} onClick={() => void undo()}>
            Use the import's topic
          </Button>
        ) : null}
      </div>
      {!row.topicConfirmed ? (
        <div role="group" aria-label="Suggested topics" className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((topic, index) => (
            <button
              key={topicKey(topic)}
              type="button"
              disabled={!ready || busy}
              onClick={() => void confirm(topic)}
              aria-label={`Confirm topic ${topic.topic} (${topic.subject})`}
              className="rounded border border-border px-2.5 py-1 text-[12px] text-text-muted transition-colors hover:border-accent hover:text-accent disabled:opacity-55"
            >
              {index === 0 ? 'Yes, ' : ''}
              {topic.topic}
              {topic.subjectSlug !== current.subjectSlug ? ` · ${topic.subject}` : ''}
            </button>
          ))}
          <button
            type="button"
            disabled={!ready || busy}
            onClick={() => void chooseOther()}
            className="rounded border border-dashed border-border px-2.5 py-1 text-[12px] text-text-faint hover:text-text disabled:opacity-55"
          >
            Another topic…
          </button>
        </div>
      ) : null}
      {choosing && manifest ? (
        <label className="mt-2 grid max-w-md gap-1 text-[12px] text-text-muted">
          Choose the topic
          <select
            className="h-8 rounded border border-border bg-bg-raised px-2 text-[13px] text-text"
            disabled={busy}
            defaultValue=""
            onChange={(event) => {
              const [subjectSlug, topicSlug] = event.target.value.split('/');
              if (subjectSlug && topicSlug) void confirm({ subjectSlug, topicSlug });
            }}
          >
            <option value="" disabled>
              Select a syllabus topic
            </option>
            {manifest.subjects.map((subject) => (
              <optgroup key={subject.slug} label={subject.label}>
                {subject.topics.map((topic) => (
                  <option key={topic.slug} value={`${subject.slug}/${topic.slug}`}>
                    {topic.label}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      ) : null}
      {error ? (
        <p role="alert" className="mt-1 text-[12px] text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
