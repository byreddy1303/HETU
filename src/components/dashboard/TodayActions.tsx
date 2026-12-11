import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useLiveQuery } from '@/lib/db-hooks';
import { db, subscribeDb, type SyncedTableName } from '@/lib/db';
import { apiRequest } from '@/lib/fastapi-client';
import { isInitialPullActive, subscribeInitialPull } from '@/lib/sync';
import { loadDayPlan } from '@/lib/planner-storage';
import { reconcilePlannerExecutions, startPlannerBlock } from '@/lib/planner-execution';
import { queuePlannerCloudWrite } from '@/lib/planner-cloud';
import { prepareLocalLearningActivity, LEARNING_UPDATED_EVENT } from '@/lib/local-learning-engine';
import { memoryRepairHref } from '@/lib/study-memory-practice';
import type { MemoryEntriesPage, StudyMemoryEntry } from '@/lib/study-memory';
import {
  buildTodayActions,
  TODAY_BUDGETS,
  type TodayAction,
  type TodayBudget,
  type TodayConceptQueue,
  type TodayRecoveryOverview
} from '@/lib/today-actions';
import { recoveryKey, startSessionApi } from '@/lib/recovery-api';
import { useStudyDay } from '@/hooks/useStudyDay';
import { useSyncStatusStore } from '@/stores/sync-status';
import type { DrillPack, PracticeOverview } from '@/lib/practice-coach';

const TODAY_TABLES: readonly SyncedTableName[] = [
  'learning_items',
  'reattempts',
  'pyq_attempts',
  'formulas',
  'questions',
  'pyq_sessions',
  'recovery_sessions',
  'sessions',
  'mock_tests'
];

const actionLabels: Record<TodayAction['kind'], string> = {
  resume: 'In progress',
  planned: 'In your plan',
  recovery: 'Due re-attempts',
  concept: 'Concept check',
  repair: 'Practice pack',
  evidence: 'From your saved work'
};

function actionButton(action: TodayAction) {
  if (action.kind === 'resume')
    return action.id.startsWith('resume-recovery:')
      ? 'Resume re-attempts'
      : action.title.includes('exam')
        ? 'Resume exam'
        : 'Resume practice';
  return (
    {
      planned: 'Start planned work',
      recovery: 'Start re-attempts',
      concept: 'Start concept check',
      repair: 'Start practice pack',
      evidence: 'Open activity'
    } as const
  )[action.kind];
}

interface Snapshot {
  ownerId: string;
  budget: TodayBudget;
  memory: StudyMemoryEntry[];
  concepts: TodayConceptQueue | null;
  recovery: TodayRecoveryOverview | null;
  errors: string[];
  partial: boolean;
  focusedRepairs: DrillPack[];
}

/** Shared local daily entry point. Blind queue text never renders answers or diagnoses. */
export default function TodayActions({
  userId,
  today,
  compact = false
}: {
  userId: string;
  today: string;
  compact?: boolean;
}) {
  const navigate = useNavigate();
  const day = useStudyDay(userId, today);
  const budget = day.value.budget;
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [readyOwner, setReadyOwner] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState('');
  const [startError, setStartError] = useState('');
  const [planRevision, setPlanRevision] = useState(0);
  const alive = useRef(true);
  const starting = useRef(false);
  const hydrating = useSyncExternalStore(subscribeInitialPull, isInitialPullActive, () => true);
  const syncError = useSyncStatusStore((state) => state.lastError);
  const rows = useLiveQuery(
    async () => ({
      learningItems: await db.learning_items.where('user_id').equals(userId).toArray(),
      reattempts: await db.reattempts.where('user_id').equals(userId).toArray(),
      pyqAttempts: await db.pyq_attempts.where('user_id').equals(userId).toArray(),
      formulas: await db.formulas.where('user_id').equals(userId).toArray(),
      questions: await db.questions.where('user_id').equals(userId).toArray(),
      practiceSessions: await db.pyq_sessions.where('user_id').equals(userId).toArray(),
      recoverySessions: await db.recovery_sessions.where('user_id').equals(userId).toArray()
    }),
    [userId],
    undefined,
    TODAY_TABLES
  );

  useEffect(() => {
    alive.current = true;
    let active = true;
    let controller: AbortController | null = null;
    let debounce: ReturnType<typeof setTimeout>;
    const load = async () => {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      setLoading(true);
      const results = await Promise.allSettled([
        apiRequest<MemoryEntriesPage>('/v1/study-memory/entries?kind=repair&state=open&limit=100', {
          signal: request.signal
        }),
        apiRequest<MemoryEntriesPage>(
          '/v1/study-memory/entries?kind=repair&state=deferred&limit=100',
          { signal: request.signal }
        ),
        apiRequest<TodayConceptQueue>('/v1/learning/concept-bridge/queue?limit=100', {
          signal: request.signal
        }),
        apiRequest<TodayRecoveryOverview>(`/v1/recovery?mode=minutes-${budget}&days=1`, {
          signal: request.signal
        }),
        apiRequest<PracticeOverview>('/v1/practice-coach', { signal: request.signal })
      ]);
      if (!active || request.signal.aborted) return;
      const [open, deferred, concepts, recovery, practice] = results;
      const labels = [
        'Prepared practice',
        'Deferred practice',
        'Concept checks',
        'Due re-attempts',
        'Practice packs'
      ];
      const errors = results.flatMap((result, index) =>
        result.status === 'rejected'
          ? [
              `${labels[index]} could not load. ${result.reason instanceof Error ? result.reason.message : 'Try again.'}`
            ]
          : []
      );
      setSnapshot({
        ownerId: userId,
        budget,
        memory: [open, deferred].flatMap((result) =>
          result.status === 'fulfilled' ? result.value.items : []
        ),
        concepts: concepts.status === 'fulfilled' ? concepts.value : null,
        recovery: recovery.status === 'fulfilled' ? recovery.value : null,
        focusedRepairs:
          practice.status === 'fulfilled'
            ? (practice.value.focus?.pack_ids ?? []).flatMap(
                (id) => practice.value.packs?.find((pack) => pack.id === id) ?? []
              )
            : [],
        errors,
        partial:
          [open, deferred].some(
            (result) => result.status === 'fulfilled' && result.value.has_more
          ) ||
          (concepts.status === 'fulfilled' && !concepts.value.complete) ||
          (recovery.status === 'fulfilled' && !recovery.value.complete) ||
          (practice.status === 'fulfilled' && practice.value.complete === false)
      });
      setLoading(false);
      try {
        const changed = await reconcilePlannerExecutions(userId);
        if (active && changed > 0) setPlanRevision((value) => value + 1);
      } catch {
        /* Existing commitments remain visible. */
      }
    };
    const refresh = () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => void load(), 250);
    };
    const visible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    void load();
    const unsubscribe = subscribeDb(refresh, TODAY_TABLES);
    const events = [
      LEARNING_UPDATED_EVENT,
      'hetu:memory-saved',
      'hetu:concept-reviews-updated',
      'hetu:workspace-changed',
      'focus'
    ];
    for (const event of events) window.addEventListener(event, refresh);
    document.addEventListener('visibilitychange', visible);
    return () => {
      active = false;
      alive.current = false;
      controller?.abort();
      clearTimeout(debounce);
      unsubscribe();
      for (const event of events) window.removeEventListener(event, refresh);
      document.removeEventListener('visibilitychange', visible);
    };
  }, [userId, budget, today, retry]);

  void planRevision;
  const plan = loadDayPlan(today);
  const state = snapshot?.ownerId === userId && snapshot.budget === budget ? snapshot : null;
  const analyzedAttemptIds = new Set(
    rows?.questions.flatMap((question) =>
      question.source_pyq_attempt_id ? [question.source_pyq_attempt_id] : []
    ) ?? []
  );
  const queue =
    rows && state
      ? buildTodayActions({
          ...rows,
          ownerId: userId,
          asOfDate: today,
          budget,
          plan,
          studyMemoryEntries: state.memory,
          concepts: state.concepts,
          recovery: state.recovery,
          focusedRepairs: state.focusedRepairs,
          analyzedAttemptIds,
          parkedActionIds: day.value.parked_action_ids
        })
      : null;
  useEffect(() => {
    if (!hydrating && rows && state && day.ready) setReadyOwner(userId);
  }, [hydrating, rows, state, day.ready, userId]);
  // Keep the last usable queue mounted during background refreshes. A different
  // owner or time budget still waits for its own snapshot before showing actions.
  const pending = !rows || !state || !day.ready || (hydrating && readyOwner !== userId);
  const first = queue?.fitting[0];
  const dueReviews = state?.recovery?.forecast?.find((day) => day.date === today)?.itemCount;
  const otherCount = (queue?.actions.length ?? 0) - (first ? 1 : 0);
  const clear =
    !pending &&
    !syncError &&
    !day.error &&
    state?.errors.length === 0 &&
    !state.partial &&
    !queue?.heldForExam &&
    !state.concepts?.held_for_exam &&
    queue?.actions.length === 0;

  async function start(action: TodayAction) {
    if (starting.current) return;
    starting.current = true;
    setBusy(action.id);
    setStartError('');
    try {
      let href = action.href;
      if (action.recoveryItemIds) {
        const result = await startSessionApi({
          userId,
          mode: `minutes-${budget}`,
          itemIds: action.recoveryItemIds,
          key: recoveryKey('today-sprint', [
            userId,
            today,
            budget,
            action.recoveryItemIds,
            action.recoveryStartRevision
          ])
        });
        href = `/reattempts?recoverySession=${encodeURIComponent(result.session.id)}`;
      } else if (action.repairId) {
        href = memoryRepairHref(await prepareLocalLearningActivity(action.repairId));
      }
      if (action.plannerBlockId && plan) {
        const started = startPlannerBlock(plan.date, action.plannerBlockId);
        if (!started)
          throw new Error('This Planner block changed. Refresh the queue before starting.');
        const error = await queuePlannerCloudWrite(userId, started.plan);
        if (error) throw new Error(error);
        if (action.repairId) {
          const url = new URL(href, window.location.origin);
          url.searchParams.set('plannerDate', plan.date);
          url.searchParams.set('plannerBlock', action.plannerBlockId);
          href = `${url.pathname}${url.search}`;
        } else href = started.href;
      }
      if (alive.current) navigate(href);
    } catch (cause) {
      if (alive.current)
        setStartError(
          cause instanceof Error
            ? cause.message
            : 'The action could not start. Refresh and try again.'
        );
    } finally {
      starting.current = false;
      if (alive.current) setBusy('');
    }
  }

  return (
    <section
      aria-label="Today's study queue"
      aria-busy={pending}
      className="study-next min-w-0 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="study-section-label">Next up</h2>
        <label className="study-time-budget">
          Time available
          <select
            aria-label="Time available"
            disabled={Boolean(busy) || !day.ready || day.saving}
            value={budget}
            onChange={(event) => {
              const value = Number(event.target.value) as TodayBudget;
              void day.save({ budget: value });
            }}
            className="rounded border border-border bg-bg-raised px-2 py-1.5 text-text"
          >
            {TODAY_BUDGETS.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
        </label>
      </div>
      {day.error && (
        <div role="alert" className="text-sm text-danger">
          {day.error}{' '}
          <button type="button" className="underline" onClick={day.reload}>
            Reload study choices
          </button>
        </div>
      )}
      {pending && (
        <p role="status" className="text-sm text-text-muted">
          Checking your saved work…
        </p>
      )}
      {state?.errors.map((error) => (
        <p key={error} role="alert" className="text-sm text-danger">
          {error}
        </p>
      ))}
      {syncError && (
        <p role="alert" className="text-sm text-danger">
          Study records could not refresh. The visible queue may be out of date. {syncError}
        </p>
      )}
      {state?.partial && (
        <p className="text-sm text-text-muted">
          This is a partial queue. More saved work may be available in Memory or Recovery.
        </p>
      )}
      {(queue?.heldForExam || state?.concepts?.held_for_exam) && (
        <p className="text-sm text-text-muted">
          An exam is unfinished. Related coaching and re-attempts wait until it is submitted.
        </p>
      )}
      {!pending && first && (
        <div className="study-next__action">
          <div className="min-w-0 space-y-2">
            <h3 className="study-next__title">{first.title}</h3>
            {first.context && <p className="text-sm text-text-muted">{first.context}</p>}
            <details className="max-w-[65ch] text-xs text-text-muted">
              <summary className="w-fit cursor-pointer py-1">Why this?</summary>
              <p className="mt-1 leading-relaxed">{first.reason}</p>
            </details>
            {first.estimatedMin !== null && (
              <p className="text-xs text-text-muted">
                About {first.estimatedMin} minutes · estimate
              </p>
            )}
          </div>
          <div className="study-next__buttons">
            <Button
              variant="primary"
              className="justify-self-start sm:justify-self-end"
              disabled={Boolean(busy)}
              onClick={() => void start(first)}
            >
              {busy === first.id ? 'Checking saved action…' : actionButton(first)}
              <ArrowRight size={14} aria-hidden />
            </Button>
            {first.id.startsWith('resume-practice:') && !queue?.heldForExam && (
              <Button
                variant="ghost"
                disabled={Boolean(busy) || day.saving}
                onClick={() =>
                  void day.save({ parked_action_ids: [...day.value.parked_action_ids, first.id] })
                }
              >
                Set aside today
              </Button>
            )}
          </div>
        </div>
      )}
      {startError && (
        <p role="alert" className="text-sm text-danger">
          {startError}
        </p>
      )}
      {clear && (
        <p role="status" className="text-sm">
          The queue is clear. No due work or unfinished commitments were found in the checked
          sources.
        </p>
      )}
      {!pending && !first && Boolean(queue?.actions.length) && (
        <p className="text-sm text-text-muted">
          Other work is saved below. Some activities need more than {budget} minutes or have been
          set aside today.
        </p>
      )}
      {!pending && typeof dueReviews === 'number' && (
        <details className="study-next__disclosure text-sm text-text-muted">
          <summary className="cursor-pointer py-2">
            {state?.recovery?.complete ? '' : 'At least '}
            {dueReviews} re-attempts due, see how they are counted
          </summary>
          <p className="mt-2">
            This counts questions and concepts due for a re-attempt. An activity may contain several
            items; other activities below are sessions, not additional review counts.
          </p>
          {state?.recovery && (
            <p className="mt-1">
              {state.recovery.sprint.selected.length} selected for this time budget;{' '}
              {state.recovery.sprint.deferredCount} remain scheduled.
            </p>
          )}
        </details>
      )}
      {day.value.parked_action_ids.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <p>Saved practice set aside for today. Your answers are preserved.</p>
          <Button
            variant="ghost"
            disabled={day.saving}
            onClick={() => void day.save({ parked_action_ids: [] })}
          >
            Restore practice priority
          </Button>
        </div>
      )}
      {!pending &&
        queue &&
        queue.actions.length > 0 &&
        (compact ? (
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-muted"
            aria-label="Saved work in this queue"
          >
            {otherCount > 0 && (
              <Link to="/today" className="text-accent underline underline-offset-4">
                {otherCount} other {otherCount === 1 ? 'activity' : 'activities'}
              </Link>
            )}
          </div>
        ) : (
          queue.actions.some((action) => action.id !== first?.id) && (
            <details className="study-next__disclosure group">
              <summary className="cursor-pointer py-2 text-sm font-medium">
                More saved work ({queue.actions.length - (first ? 1 : 0)})
              </summary>
              <div className="border-t border-border px-4">
                {Object.entries(actionLabels).map(([kind, label]) => {
                  const actions = queue.actions.filter(
                    (action) => action.id !== first?.id && action.kind === kind
                  );
                  return actions.length ? (
                    <section key={kind} className="py-3">
                      <h3 className="text-xs font-medium text-text-muted">{label}</h3>
                      <ul className="mt-1 divide-y divide-border">
                        {actions.map((action) => (
                          <li
                            key={action.id}
                            className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3"
                          >
                            <div className="min-w-0">
                              <p className="break-words text-sm font-semibold">{action.title}</p>
                              <p className="mt-1 text-xs text-text-muted">
                                {action.estimatedMin !== null
                                  ? `About ${action.estimatedMin} min`
                                  : 'Continue where you stopped'}
                                {action.dueDate
                                  ? ` · ${action.dueDate <= today ? 'Due today or earlier' : action.dueDate}`
                                  : ''}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              disabled={Boolean(busy)}
                              onClick={() => void start(action)}
                            >
                              {actionButton(action)}
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null;
                })}
              </div>
            </details>
          )
        ))}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-xs">
        <Button
          variant="ghost"
          size="sm"
          disabled={loading || Boolean(busy)}
          onClick={() => {
            day.reload();
            setRetry((value) => value + 1);
          }}
        >
          <RefreshCw size={14} aria-hidden /> Refresh queue
        </Button>
        <details className="ml-auto">
          <summary className="cursor-pointer py-2 text-text-muted">Study tools</summary>
          <nav aria-label="More study tools" className="flex flex-wrap gap-x-4 gap-y-2 py-2">
            <Link to="/planner" className="text-accent underline">
              Today’s Planner
            </Link>
            <Link to="/workflows" className="text-accent underline">
              Activities and future checks
            </Link>
            <Link to="/concept-review" className="text-accent underline">
              Concept reviews
            </Link>
          </nav>
        </details>
      </div>
    </section>
  );
}
