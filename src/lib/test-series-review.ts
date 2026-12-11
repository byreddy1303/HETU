import { apiRequest } from '@/lib/fastapi-client';
import {
  GATE_THIRDS_PER_MARK,
  scoreGateAnswer,
  scoreGateOutcome,
  type GateScoreResult
} from '@/lib/gate-scoring';
import { pyqExamSections } from '@/lib/pyq-exam-screen';
import { buildPyqSessionSummary, type PyqSummaryOutcome } from '@/lib/pyq-summary';
import { cacheRecoveryResponse } from '@/lib/recovery-api';
import { parseTestSeriesKey } from '@/lib/test-series';
import type {
  LearningItemRow,
  PyqAttemptRow,
  PyqSelectedAnswer,
  PyqSessionRow,
  ReattemptRow
} from '@/types';

/** Result page for an imported coaching test: section scores, per-question
 * rows and the learner's own key disputes. A dispute never changes a submitted
 * attempt or its frozen score; it only feeds a separate "adjusted" score. */

export interface TestSeriesKeyDispute {
  id: string;
  question_uid: string;
  test_key: string;
  question_type: string;
  source_answer: PyqSelectedAnswer;
  corrected_answer: string | string[] | number | null;
  corrected_range: [number, number] | null;
  marks_to_all: boolean;
  note: string;
  version: number;
  updated_at: string;
}

export interface TestSeriesKeyDisputeDraft {
  corrected_answer?: string | string[] | number;
  corrected_range?: [number, number];
  marks_to_all?: boolean;
  note?: string;
}

export type TestSeriesTriageDecision = 'concept' | 'silly' | 'not-studied' | 'key-disputed';
/** What the triage did to the question's re-attempt item. */
export type TestSeriesTriageQueue = 'queued' | 'held' | 'kept' | 'not-due' | 'not-in-queue';

export interface TestSeriesTriage {
  id: string;
  attempt_id: string;
  question_uid: string;
  test_key: string;
  decision: TestSeriesTriageDecision;
  queue: TestSeriesTriageQueue;
  decided_at: string;
  version: number;
}

export interface TestSeriesTopicRef {
  subjectSlug: string;
  topicSlug: string;
  subject: string;
  topic: string;
}

export interface TestSeriesTopicSuggestions {
  assigned: TestSeriesTopicRef;
  /** The assigned topic first, then topics of the nearest official questions. */
  suggestions: TestSeriesTopicRef[];
  confidence: number | null;
  basis: string | null;
}

export interface TestSeriesTopicConfirmation {
  id: string;
  question_uid: string;
  subject_slug: string;
  topic_slug: string;
  subject: string;
  topic: string;
  confirmed_at: string;
  version: number;
}

export interface TestSeriesReview {
  disputes: TestSeriesKeyDispute[];
  triage: TestSeriesTriage[];
  topics: TestSeriesTopicConfirmation[];
  topicSuggestions: Record<string, TestSeriesTopicSuggestions>;
}

export const EMPTY_TEST_SERIES_REVIEW: TestSeriesReview = {
  disputes: [],
  triage: [],
  topics: [],
  topicSuggestions: {}
};

function reviewPath(key: string): string {
  const parsed = parseTestSeriesKey(key);
  if (!parsed) throw new Error('That test key is not valid.');
  return `/v1/test-series/tests/${encodeURIComponent(parsed.series)}/${encodeURIComponent(parsed.testId)}/review`;
}

export async function loadTestSeriesReview(key: string): Promise<TestSeriesReview> {
  const review = await apiRequest<Partial<TestSeriesReview>>(reviewPath(key));
  return { ...EMPTY_TEST_SERIES_REVIEW, ...review };
}

interface QueueUpdate {
  item: LearningItemRow | null;
  reattempts?: ReattemptRow[];
}

/** Keep the local copy of the re-attempt queue in step with the server. */
function cacheQueueUpdate(userId: string, update: QueueUpdate) {
  cacheRecoveryResponse(userId, {
    ...(update.item ? { item: update.item } : {}),
    reattempts: update.reattempts ?? []
  });
}

export async function triageTestSeriesAnswer(
  testKey: string,
  attempt: Pick<PyqAttemptRow, 'id' | 'user_id'>,
  decision: TestSeriesTriageDecision
): Promise<TestSeriesTriage> {
  const result = await apiRequest<QueueUpdate & { triage: TestSeriesTriage }>(
    `/v1/test-series/attempts/${encodeURIComponent(attempt.id)}/triage`,
    { method: 'POST', body: JSON.stringify({ test_key: testKey, decision }) }
  );
  cacheQueueUpdate(attempt.user_id, result);
  return result.triage;
}

export async function confirmTestSeriesTopic(
  testKey: string,
  attempt: Pick<PyqAttemptRow, 'question_uid' | 'user_id'>,
  topic: Pick<TestSeriesTopicRef, 'subjectSlug' | 'topicSlug'>
): Promise<TestSeriesTopicConfirmation> {
  const result = await apiRequest<QueueUpdate & { confirmation: TestSeriesTopicConfirmation }>(
    `/v1/test-series/topics/${encodeURIComponent(attempt.question_uid)}`,
    {
      method: 'PUT',
      body: JSON.stringify({
        test_key: testKey,
        subject_slug: topic.subjectSlug,
        topic_slug: topic.topicSlug
      })
    }
  );
  cacheQueueUpdate(attempt.user_id, result);
  return result.confirmation;
}

export async function clearTestSeriesTopic(
  testKey: string,
  attempt: Pick<PyqAttemptRow, 'question_uid' | 'user_id'>
): Promise<void> {
  const result = await apiRequest<QueueUpdate & { cleared: boolean }>(
    `/v1/test-series/topics/${encodeURIComponent(attempt.question_uid)}?test_key=${encodeURIComponent(testKey)}`,
    { method: 'DELETE' }
  );
  cacheQueueUpdate(attempt.user_id, result);
}

export function saveTestSeriesKeyDispute(
  testKey: string,
  questionUid: string,
  draft: TestSeriesKeyDisputeDraft
): Promise<TestSeriesKeyDispute> {
  return apiRequest<TestSeriesKeyDispute>(
    `/v1/test-series/disputes/${encodeURIComponent(questionUid)}`,
    { method: 'PUT', body: JSON.stringify({ test_key: testKey, ...draft }) }
  );
}

export async function withdrawTestSeriesKeyDispute(questionUid: string): Promise<void> {
  await apiRequest<{ id: string; withdrawn: boolean }>(
    `/v1/test-series/disputes/${encodeURIComponent(questionUid)}`,
    { method: 'DELETE' }
  );
}

/** Re-score one submitted answer against the learner's corrected key. */
export function disputedAttemptScore(
  attempt: PyqAttemptRow,
  dispute: Pick<TestSeriesKeyDispute, 'corrected_answer' | 'corrected_range' | 'marks_to_all'>
): GateScoreResult {
  const snapshot = attempt.question_snapshot;
  const marks = attempt.question_marks ?? snapshot?.marks ?? null;
  const penalty = snapshot?.wrong_answer_penalty_thirds;
  if (dispute.marks_to_all) {
    return scoreGateOutcome({
      questionType: 'MARKS_TO_ALL',
      answerStatus: 'marks-to-all',
      marks,
      decision: attempt.mark_decision,
      correctness: null,
      wrongAnswerPenaltyThirds: penalty
    });
  }
  return scoreGateAnswer({
    questionType: attempt.question_type ?? snapshot?.type,
    marks,
    answerStatus: 'available',
    decision: attempt.mark_decision,
    selectedAnswer: attempt.selected_answer,
    correctAnswer: dispute.corrected_range ? null : dispute.corrected_answer,
    tolerance: dispute.corrected_range ? { ranges: [dispute.corrected_range] } : null,
    wrongAnswerPenaltyThirds: penalty
  });
}

export type TestSeriesResultFilter = 'all' | 'correct' | 'wrong' | 'skipped' | 'marked';

export interface TestSeriesResultRow {
  questionUid: string;
  /** Position in the paper, from 1. */
  number: number;
  section: string;
  attempt: PyqAttemptRow | null;
  outcome: PyqSummaryOutcome;
  markedForReview: boolean;
  timeSpentSec: number;
  scoreThirds: number | null;
  maxThirds: number | null;
  dispute: TestSeriesKeyDispute | null;
  /** Score under the learner's corrected key, when a dispute applies. */
  adjusted: GateScoreResult | null;
  /** Wrong or skipped: the answers that take triage. */
  missed: boolean;
  triage: TestSeriesTriage | null;
  topic: TestSeriesTopicRef | null;
  topicConfirmed: boolean;
  topicSuggestions: TestSeriesTopicSuggestions | null;
}

export interface TestSeriesScoreLine {
  name: string;
  questions: number;
  correct: number;
  wrong: number;
  skipped: number;
  scoreThirds: number;
  adjustedThirds: number;
  maxThirds: number;
  timeSec: number;
}

export interface TestSeriesResult {
  rows: TestSeriesResultRow[];
  sections: TestSeriesScoreLine[];
  total: TestSeriesScoreLine;
  disputedCount: number;
  missedCount: number;
  triagedCount: number;
  heldCount: number;
}

function emptyLine(name: string): TestSeriesScoreLine {
  return {
    name,
    questions: 0,
    correct: 0,
    wrong: 0,
    skipped: 0,
    scoreThirds: 0,
    adjustedThirds: 0,
    maxThirds: 0,
    timeSec: 0
  };
}

function addRow(line: TestSeriesScoreLine, row: TestSeriesResultRow) {
  line.questions += 1;
  line.timeSec += row.timeSpentSec;
  if (row.outcome === 'correct' || row.outcome === 'bonus') line.correct += 1;
  else if (row.outcome === 'wrong') line.wrong += 1;
  else if (row.outcome === 'skipped' || row.outcome === 'not-submitted') line.skipped += 1;
  line.maxThirds += row.maxThirds ?? 0;
  line.scoreThirds += row.scoreThirds ?? 0;
  line.adjustedThirds +=
    row.adjusted && row.adjusted.status !== 'unscorable'
      ? row.adjusted.scoreThirds
      : (row.scoreThirds ?? 0);
}

export function buildTestSeriesResult(
  session: PyqSessionRow,
  attempts: readonly PyqAttemptRow[],
  review: Pick<TestSeriesReview, 'disputes'> & Partial<TestSeriesReview> = EMPTY_TEST_SERIES_REVIEW
): TestSeriesResult {
  const summary = buildPyqSessionSummary(session, attempts);
  const disputeByUid = new Map(review.disputes.map((dispute) => [dispute.question_uid, dispute]));
  const triageByAttempt = new Map((review.triage ?? []).map((row) => [row.attempt_id, row]));
  const topicByUid = new Map((review.topics ?? []).map((row) => [row.question_uid, row]));
  const suggestions = review.topicSuggestions ?? {};
  const sectionByPosition = new Map<number, string>();
  const sectionOrder = pyqExamSections(
    session,
    summary.questions.map((question) => ({
      id: question.questionUid,
      subjectSlug: question.attempt?.question_snapshot?.subject_slug ?? ''
    }))
  );
  for (const section of sectionOrder) {
    for (const position of section.indexes) sectionByPosition.set(position, section.name);
  }

  const rows = summary.questions.map((question, position): TestSeriesResultRow => {
    const dispute = disputeByUid.get(question.questionUid) ?? null;
    const adjusted =
      dispute && question.attempt ? disputedAttemptScore(question.attempt, dispute) : null;
    const confirmed = topicByUid.get(question.questionUid);
    const snapshot = question.attempt?.question_snapshot;
    const topic: TestSeriesTopicRef | null = confirmed
      ? {
          subjectSlug: confirmed.subject_slug,
          topicSlug: confirmed.topic_slug,
          subject: confirmed.subject,
          topic: confirmed.topic
        }
      : snapshot
        ? {
            subjectSlug: snapshot.subject_slug,
            topicSlug: snapshot.topic_slug,
            subject: snapshot.subject,
            topic: snapshot.topic
          }
        : null;
    return {
      questionUid: question.questionUid,
      number: question.questionNumber,
      section: sectionByPosition.get(position) ?? 'Questions',
      attempt: question.attempt,
      outcome: question.outcome,
      markedForReview: question.markedForReview,
      timeSpentSec: question.timeSpentSec,
      scoreThirds: question.scoringCovered ? question.scoreThirds : null,
      maxThirds: question.maxThirds,
      dispute,
      adjusted,
      missed:
        question.attempt !== null &&
        (question.outcome === 'wrong' || question.outcome === 'skipped'),
      triage: question.attempt ? (triageByAttempt.get(question.attempt.id) ?? null) : null,
      topic,
      topicConfirmed: !!confirmed,
      topicSuggestions: suggestions[question.questionUid] ?? null
    };
  });

  const lines = new Map(sectionOrder.map((section) => [section.name, emptyLine(section.name)]));
  const total = emptyLine('Total');
  for (const row of rows) {
    const line = lines.get(row.section) ?? emptyLine(row.section);
    lines.set(row.section, line);
    addRow(line, row);
    addRow(total, row);
  }
  const missed = rows.filter((row) => row.missed);
  return {
    rows,
    sections: [...lines.values()],
    total,
    disputedCount: rows.filter((row) => row.adjusted).length,
    missedCount: missed.length,
    triagedCount: missed.filter((row) => row.triage).length,
    heldCount: missed.filter((row) => row.triage?.queue === 'held').length
  };
}

export function filterTestSeriesRows(
  rows: readonly TestSeriesResultRow[],
  filter: TestSeriesResultFilter
): TestSeriesResultRow[] {
  if (filter === 'all') return [...rows];
  if (filter === 'marked') return rows.filter((row) => row.markedForReview);
  if (filter === 'correct') {
    return rows.filter((row) => row.outcome === 'correct' || row.outcome === 'bonus');
  }
  if (filter === 'wrong') return rows.filter((row) => row.outcome === 'wrong');
  return rows.filter((row) => row.outcome === 'skipped' || row.outcome === 'not-submitted');
}

/** Exact marks from thirds: 70 → "23⅓", −2 → "−⅔". */
export function formatThirds(thirds: number, signed = false): string {
  const sign = thirds < 0 ? '−' : signed && thirds > 0 ? '+' : '';
  const magnitude = Math.abs(thirds);
  const whole = Math.floor(magnitude / GATE_THIRDS_PER_MARK);
  const rest = magnitude % GATE_THIRDS_PER_MARK;
  const fraction = rest === 1 ? '⅓' : rest === 2 ? '⅔' : '';
  return `${sign}${whole === 0 && fraction ? '' : whole}${fraction}`;
}

/** A submitted or corrected answer, as the learner reads it. */
export function formatTestAnswer(value: PyqSelectedAnswer | undefined): string {
  if (value == null || value === '') return '—';
  if (Array.isArray(value)) return value.length ? [...value].sort().join(', ') : '—';
  return String(value);
}

export function formatDisputeAnswer(
  dispute: Pick<TestSeriesKeyDispute, 'corrected_answer' | 'corrected_range' | 'marks_to_all'>
): string {
  if (dispute.marks_to_all) return 'Marks to all';
  if (dispute.corrected_range) {
    return `${dispute.corrected_range[0]} to ${dispute.corrected_range[1]}`;
  }
  return formatTestAnswer(dispute.corrected_answer);
}

/** The imported solution image saved with the attempt, if the source had one. */
export function attemptSolutionImage(attempt: PyqAttemptRow | null): string | null {
  const source = attempt?.question_snapshot?.answer_source;
  if (!source || typeof source !== 'object') return null;
  const image = (source as { solutionImage?: unknown }).solutionImage;
  return typeof image === 'string' && image.startsWith('/v1/test-series/assets/') ? image : null;
}
