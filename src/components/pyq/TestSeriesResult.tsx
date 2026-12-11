import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Flag, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import PyqQuestionContent from '@/components/pyq/PyqQuestionContent';
import { pyqAttemptGradingNote } from '@/lib/pyq-session';
import {
  attemptSolutionImage,
  buildTestSeriesResult,
  filterTestSeriesRows,
  formatDisputeAnswer,
  formatTestAnswer,
  formatThirds,
  loadTestSeriesReview,
  saveTestSeriesKeyDispute,
  withdrawTestSeriesKeyDispute,
  type TestSeriesKeyDispute,
  type TestSeriesKeyDisputeDraft,
  type TestSeriesResultFilter,
  type TestSeriesResultRow,
  type TestSeriesScoreLine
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
  const [disputes, setDisputes] = useState<TestSeriesKeyDispute[]>([]);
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
      .then((review) => {
        if (cancelled) return;
        setDisputes(review.disputes);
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
    () => buildTestSeriesResult(session, attempts, disputes),
    [session, attempts, disputes]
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
    setDisputes((current) => [
      ...current.filter((item) => item.question_uid !== uid),
      ...(dispute ? [dispute] : [])
    ]);
  }

  return (
    <section aria-label="Test result" className="flex flex-col gap-3">
      <Card>
        <CardHeader
          title={`${info.seriesLabel} · ${info.shortTitle}`}
          aside={
            loadState === 'error' ? (
              <Button size="sm" variant="ghost" onClick={() => setReloadToken((n) => n + 1)}>
                <RefreshCw size={13} aria-hidden="true" /> Reload disputes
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
              Your saved key disputes could not be loaded, so only the original score is shown.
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
                disputesReady={loadState === 'ready'}
                onDisputeChange={(dispute) => replaceDispute(row.questionUid, dispute)}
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
  disputesReady,
  onDisputeChange
}: {
  row: TestSeriesResultRow;
  testKey: string;
  showSection: boolean;
  open: boolean;
  onToggle: () => void;
  disputesReady: boolean;
  onDisputeChange: (dispute: TestSeriesKeyDispute | null) => void;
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
            {snapshot?.topic ? <span>Topic: {snapshot.topic}</span> : null}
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
          {attempt && snapshot ? (
            <DisputePanel
              row={row}
              testKey={testKey}
              ready={disputesReady}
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
