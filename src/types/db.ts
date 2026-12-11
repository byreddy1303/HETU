// Row types mirror supabase/migrations/20260717000001_initial_schema.sql exactly.
// Nullable Postgres columns are `| null` (Postgres returns null, never undefined).

export type Outcome = 'R' | 'RBS' | 'RBG' | 'W-C' | 'W-E' | 'W-R' | 'U';
export type RootCause = 'concept' | 'formula' | 'reading' | 'computation' | 'strategy';
export type MarkDecision = 'MARK' | 'SKIP' | 'FIFTY_FIFTY';
export type ReattemptStage = 'D3' | 'D10' | 'D30' | 'MASTERED';
export type ReattemptResult = 'clean' | 'fail';
export type LearningSourceKind = 'pyq' | 'manual' | 'concept';
export type LearningAnalysisState = 'pending' | 'completed' | 'not-required';
export type LearningRecoveryState = 'active' | 'remediation' | 'transfer' | 'mastered' | 'paused';
export type LearningStage = ReattemptStage | 'TRANSFER';
export type RecoveryGrade = 'again' | 'hard' | 'good' | 'easy';
export type LearningEventType =
  | 'created'
  | 'answer_committed'
  | 'retrieval_started'
  | 'retrieval_again'
  | 'retrieval_hard'
  | 'retrieval_good'
  | 'retrieval_easy'
  | 'hint_revealed'
  | 'deferred'
  | 'interrupted'
  | 'analysis_completed'
  | 'remediation_started'
  | 'remediation_completed'
  | 'transfer_assigned'
  | 'transfer_passed'
  | 'transfer_failed'
  | 'mastered'
  | 'reopened';
export type RecoverySessionStatus = 'active' | 'paused' | 'completed' | 'abandoned' | 'interrupted';
export type RecoverySessionMode =
  | 'due'
  | 'minutes-10'
  | 'minutes-20'
  | 'minutes-30'
  | 'minutes-45'
  | 'minutes-60'
  | 'questions-5'
  | 'all';
export type BuddyStatus = 'pending' | 'active' | 'paused';
export type ShareStatus = 'sent' | 'solved' | 'discussed';
export type InterruptionKind = 'tab_switch' | 'idle' | 'exit';
export type SyncStatus = 'synced' | 'pending' | 'error';
export type PyqSessionStatus = 'active' | 'completed' | 'abandoned' | 'paused';
export type PyqSessionMode = 'practice' | 'exam';
export type PyqExamSubmissionReason = 'manual' | 'time-expired';
export type PyqExamKind = 'timed-set' | 'full-paper';
export type PyqExamConfidence = 'high' | 'medium' | 'low';
export type PyqExamValidityStatus = 'qualified' | 'supporting';
export type PyqExamValidityReason =
  | 'not-full-paper'
  | 'prior-exposure'
  | 'paused'
  | 'closed-book-unconfirmed'
  | 'incomplete-visit-coverage'
  | 'low-active-time'
  | 'incomplete-scoring'
  | 'nonstandard-paper';
export type SessionKind = 'focused' | 'log' | 'pyq';
export type PyqAttemptAnswerStatus = 'available' | 'ambiguous' | 'marks-to-all' | 'unsupported';
export type PyqAttemptScoringStatus = 'scored' | 'bonus' | 'unscorable';
export type PyqHistoryFilter =
  'all' | 'unseen' | 'incorrect' | 'guessed' | 'slow' | 'skipped' | 'unanalyzed' | 'repeated';

export interface UserRow {
  id: string;
  name: string;
  email: string;
  username: string;
  exam_date: string;
  target_rank: number;
  sadhana_practice: boolean;
  timezone: string;
  created_at: string;
  welcome_seen_at: string | null;
  phone_e164: string | null;
  digest_email_enabled: boolean;
  digest_whatsapp_enabled: boolean;
  digest_hour_local: number;
  digest_minute_local: number;
  wa_opted_in_at: string | null;
  last_digest_sent_on: string | null;
  buddy_notification_preview_enabled: boolean;
  study_notifications_enabled: boolean;
}

export interface TelegramSubscriptionRow {
  user_id: string;
  chat_id: number | string | null;
  chat_username: string | null;
  enabled: boolean;
  connect_token: string | null;
  connect_token_expires_at: string | null;
  connected_at: string | null;
  last_digest_sent_on: string | null;
  updated_at: string;
}

export type PlanRRuleKind = 'none' | 'daily' | 'weekdays' | 'weekly';

export interface PlanItemRow {
  id: string;
  user_id: string;
  title: string;
  subject: string | null;
  subject_id?: string | null;
  notes: string | null;
  due_date: string;
  rrule_kind: PlanRRuleKind;
  ends_on: string | null;
  target_min: number | null;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlanItemCompletionRow {
  item_id: string;
  user_id: string;
  on_date: string;
  completed_at: string;
}

export interface SessionRow {
  id: string;
  user_id: string;
  /** Missing only on rows created before session kinds were introduced. */
  kind?: SessionKind;
  date: string;
  subject: string;
  subject_id?: string | null;
  target_duration_min: number;
  actual_duration_min: number | null;
  insight: string | null;
  sadhana_done: boolean;
  interruptions_count: number;
  /** Planner linkage is absent on sessions created outside a planned block. */
  planner_date?: string | null;
  planner_block_id?: string | null;
  created_at: string;
}

export interface QuestionRow {
  id: string;
  user_id: string;
  session_id: string | null;
  subject: string;
  subject_id?: string | null;
  subtopic: string | null;
  source_year: number | null;
  source_ref: string | null;
  question_text: string | null;
  answer_text: string | null;
  /** Optional structured grading rule for manually logged NAT questions. */
  nat_tolerance_abs?: number | null;
  nat_accepted_min?: number | null;
  nat_accepted_max?: number | null;
  /** One-sentence reflection used by the mobile quick-capture flow. */
  capture_note?: string | null;
  image_url: string | null;
  time_spent_sec: number;
  target_time_sec: number;
  outcome: Outcome;
  test_date?: string;
  duration_source?: 'reported' | 'unknown';
  image_question_only?: boolean;
  pattern_name: string | null;
  trigger_sentence: string | null;
  root_cause: RootCause | null;
  mark_decision: MarkDecision | null;
  mark_correct: boolean | null;
  /**
   * Immutable receipt that this Journal analysis annotates. Null/absent means
   * that the row is independent manual or legacy evidence.
   */
  source_pyq_attempt_id?: string | null;
  created_at: string;
}

export interface PatternRow {
  id: string;
  user_id: string;
  name: string;
  subject: string;
  subject_id?: string | null;
  count: number;
  is_reflexed: boolean;
  mastery_level: number;
  first_seen_at: string;
}

export interface ReattemptHistoryEntry {
  date: string;
  result: ReattemptResult;
  timeSpent?: number;
  /** Present for answer-capable re-attempts; absent on historical timer-only rows. */
  selectedAnswer?: PyqSelectedAnswer;
  /** Saved answer/key at the time of this attempt, so later edits do not rewrite history. */
  correctAnswer?: PyqSelectedAnswer;
  markDecision?: MarkDecision;
}

export interface ReattemptRow {
  /** Correct or ungraded test questions retained for practice, until a failed retrieval. */
  practice_only?: boolean;
  id: string;
  user_id: string;
  question_id: string;
  scheduled_date: string;
  stage: ReattemptStage;
  history: ReattemptHistoryEntry[];
  /** Compatibility link to the canonical schedule projection. */
  learning_item_id?: string | null;
  created_at: string;
}

/** One learner-owned identity and active schedule for an underlying question. */
export interface LearningItemRow {
  version?: number;
  source_review_id?: string;
  id: string;
  user_id: string;
  source_kind: LearningSourceKind;
  question_uid: string | null;
  source_question_id: string | null;
  content_fingerprint: string | null;
  subject: string;
  topic: string | null;
  origin_pyq_attempt_id: string | null;
  latest_pyq_attempt_id: string | null;
  analysis_state: LearningAnalysisState;
  recovery_state: LearningRecoveryState;
  stage: LearningStage;
  scheduled_date: string | null;
  reason_flags: string[];
  lapse_count: number;
  successful_retrieval_count: number;
  last_grade: RecoveryGrade | null;
  last_interval_days: number | null;
  successful_due_d30_at: string | null;
  transfer_passed_at: string | null;
  mastered_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Immutable evidence beneath a learning item. */
export interface LearningEventRow {
  id: string;
  user_id: string;
  learning_item_id: string;
  event_type: LearningEventType;
  occurred_at: string;
  local_date: string;
  timezone: string;
  source_pyq_attempt_id: string | null;
  recovery_session_id: string | null;
  grade: RecoveryGrade | null;
  is_correct: boolean | null;
  answer: unknown;
  confidence: PyqExamConfidence | null;
  time_spent_ms: number | null;
  hint_used: boolean;
  idempotency_key: string;
  metadata: Record<string, unknown>;
  created_at: string;
}

/** Refresh-safe checkpoint for a bounded blind-retrieval session. */
export interface RecoverySessionRow {
  version?: number;
  id: string;
  user_id: string;
  status: RecoverySessionStatus;
  mode: RecoverySessionMode;
  selection_seed: string;
  item_ids: string[];
  current_index: number;
  queue_snapshot: Array<Record<string, unknown>>;
  draft_answer: unknown;
  elapsed_by_item_ms: Record<string, number>;
  deferred_item_ids: string[];
  hinted_item_ids: string[];
  current_item_started_at: string | null;
  started_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface FormulaRow {
  id: string;
  user_id: string;
  name: string;
  subject: string;
  subject_id?: string | null;
  expression: string;
  forgot_count: number;
  last_reviewed: string | null;
  next_review: string;
  created_at: string;
}

export interface TriggerPhraseRow {
  id: string;
  user_id: string;
  phrase: string;
  concept: string;
  reflex_time_ms: number | null;
  question_ids: string[];
  created_at: string;
}

export interface WeeklyReviewRow {
  id: string;
  user_id: string;
  week_start: string;
  root_cause_summary: string | null;
  weakest_concept: string | null;
  this_weeks_fix: string | null;
  created_at: string;
}

export interface InterruptionLogRow {
  id: string;
  user_id: string;
  session_id: string;
  ts: string;
  kind: InterruptionKind;
}

export type PyqSelectedAnswer = string | string[] | number | null;

/** Auditable facts used to qualify a finalized full-paper benchmark. */
export interface PyqExamValidityMetrics {
  question_count: number;
  total_marks: number;
  scorable_question_count: number;
  scorable_marks: number;
  visited_question_count: number;
  active_time_sec: number;
  prior_exposure_count: number | null;
  pause_count: number | null;
  closed_book_confirmed: boolean;
}

/** Mutable response ledger kept on a timed session until final submission. */
export interface PyqExamState {
  duration_sec: number;
  deadline_at: string | null;
  paused_remaining_sec: number | null;
  responses: Record<string, PyqSelectedAnswer>;
  visited_question_uids: string[];
  marked_for_review_question_uids: string[];
  time_by_question_ms: Record<string, number>;
  submission_reason: PyqExamSubmissionReason | null;
  /** Missing on legacy exams, which are treated as ordinary timed sets. */
  prior_exposure_question_uids?: string[];
  /** Learner confidence is intentionally captured without revealing the answer. */
  confidence_by_question?: Record<string, PyqExamConfidence>;
  /** Missing on legacy exams, where pause history was not recorded. */
  pause_count?: number;
  /** Explicit user confirmation; absence never qualifies as closed-book evidence. */
  closed_book_confirmed?: boolean;
  /** Finalized evidence classification. Absent while active and on legacy receipts. */
  validity_status?: PyqExamValidityStatus;
  validity_reasons?: PyqExamValidityReason[];
  validity_metrics?: PyqExamValidityMetrics;
}

/** Mutable response/timing checkpoint kept while a practice question is inactive. */
export interface PyqPracticeDraft {
  question_uid: string;
  selected_answer: PyqSelectedAnswer;
  mark_decision: MarkDecision | null;
  confidence?: PyqExamConfidence | null;
  /** Sum of active work segments only; time spent paused is excluded. */
  elapsed_ms: number;
  /** Original start of the question, retained across every pause/resume cycle. */
  first_started_at: string;
}

/** Immutable question-bank facts captured with a submitted attempt. */
export interface PyqQuestionSnapshot {
  question_uid: string;
  /** Missing on receipts created before source-book sessions shipped. */
  book_slug?: string;
  year: number;
  set: number | null;
  number: string;
  paper_label: string;
  subject: string;
  subject_slug: string;
  topic: string;
  topic_slug: string;
  subtopics: string[];
  marks: number | null;
  type: string;
  /** Missing on receipts created before variable option sets shipped. */
  choices?: string[];
  tolerance: { abs?: number; ranges?: readonly (readonly [number, number])[] } | null;
  answer_alternatives?: readonly (readonly string[])[] | null;
  linked_prerequisite_uid?: string;
  wrong_answer_penalty_thirds?: number;
  answer_status: PyqAttemptAnswerStatus;
  answer_source: unknown;
  html: string;
  source_url: string;
}

/** Frozen metadata of an imported coaching test, kept with its exam session. */
export interface PyqTestSeriesSessionInfo {
  /** "<series>/<test id>", the key in the local test index. */
  key: string;
  series: string;
  seriesLabel: string;
  shortTitle: string;
  fullLength: boolean;
  durationMin: number;
  maxMarks: number;
  /** Question uid → paper section, e.g. "General Aptitude" or "Technical". */
  sections: Record<string, string>;
}

export interface PyqSessionConfig {
  /** Conceal subject/topic hints during mixed method-selection practice. */
  hideTopicLabels?: boolean;
  /** Missing on legacy sets created before source-book sessions shipped. */
  bookSlug?: string;
  subjectSlug: string;
  /** Exact bank subjects when one canonical syllabus subject spans several files. */
  subjectSlugs?: string[];
  /** Missing only on legacy sets created before topic-wise practice shipped. */
  topicSlug?: string;
  fromYear: number;
  toYear: number;
  type: 'all' | 'MCQ' | 'MSQ' | 'NAT';
  order: 'unseen' | 'random' | 'newest' | 'oldest';
  count: '5' | '10' | '15' | '25' | '50' | 'all';
  /** Missing on practice sets saved before history filters shipped. */
  history?: PyqHistoryFilter;
  /** Reproducible recommendation metadata retained with the immutable set receipt. */
  recommendationPreset?:
    'custom' | 'learn' | 'diagnose' | 'repair' | 'speed' | 'transfer' | 'mixed-gate' | 'full-paper';
  selectionSeed?: string;
  recommendationReasons?: string[];
  savedPrescriptionId?: string;
  savedPrescriptionName?: string;
  /** Immutable Planner launch contract that produced this exact set, when linked. */
  plannerPrescriptionId?: string;
  /** Approved Planner time budget retained independently of actual elapsed time. */
  plannerTimeBudgetMin?: number;
  /** Missing on legacy sets, which always use the original guided-practice flow. */
  mode?: PyqSessionMode;
  /** Missing on legacy sets, which show one practice question at a time. */
  practiceView?: 'single' | 'multiple';
  /** Missing on legacy exams, which use timed-set semantics. */
  examKind?: PyqExamKind;
  /** Stable id into the versioned benchmark-paper catalog. */
  benchmarkPaperId?: string;
  /** Imported local test-series paper this exam was started from. */
  testSeries?: PyqTestSeriesSessionInfo;
  /** Present only for exam mode; lives in JSONB so draft answers remain editable. */
  examState?: PyqExamState;
  /** Current/resumable checkpoint alias, retained for legacy practice sessions. */
  practiceDraft?: PyqPracticeDraft;
  /** Per-question checkpoints bounded by the questions selected for this set. */
  practiceDrafts?: Record<string, PyqPracticeDraft>;
}

export interface MockSubjectScore {
  subject: string;
  subject_id?: string | null;
  marks: number;
}

export type MockSourceKind = 'manual' | 'pyq_exam';
export type MockPaperScope = 'full_length' | 'sectional' | 'topic' | 'unknown';
export type MockFreshness = 'unseen' | 'partially_seen' | 'repeated' | 'unknown';
export type MockEvidenceStatus = 'qualified' | 'supporting' | 'excluded';

export interface MockTestRow {
  id: string;
  user_id: string;
  name: string;
  test_date: string;
  total_marks: number;
  max_marks: number;
  total_questions: number;
  correct: number;
  wrong: number;
  skipped: number;
  duration_min: number;
  subject_scores: MockSubjectScore[];
  mistakes: string[];
  planner_date: string | null;
  planner_block_id: string | null;
  created_at: string;
  updated_at: string;
  /**
   * Optional only for compatibility with rows/backups written before qualified
   * mock evidence shipped. Storage boundaries materialize the full shape.
   */
  source_kind?: MockSourceKind;
  source_pyq_session_id?: string | null;
  paper_scope?: MockPaperScope;
  freshness?: MockFreshness;
  timed?: boolean | null;
  closed_book?: boolean | null;
  single_sitting?: boolean | null;
  evidence_status?: MockEvidenceStatus;
  evidence_reasons?: string[];
  scoring_coverage_pct?: number | null;
}

export interface TopicProgressRow {
  id: string;
  user_id: string;
  subject: string;
  subject_id?: string | null;
  topic: string;
  completed_at: string;
  updated_at: string;
}

/** A durable PYQ practice set. `current_index` points at the next unsolved row. */
export interface PyqSessionRow {
  id: string;
  user_id: string;
  bank_version: string;
  config: PyqSessionConfig;
  question_uids: string[];
  completed_question_uids: string[];
  current_index: number;
  completed_count: number;
  elapsed_sec: number;
  status: PyqSessionStatus;
  current_question_uid: string | null;
  current_question_started_at: string | null;
  started_at: string;
  updated_at: string;
  completed_at: string | null;
}

/**
 * An immutable submitted bank attempt. Capture version 2 stores the exact
 * learner response, official key, question snapshot, and millisecond timing.
 * Capture version 3 additionally freezes the official scoring inputs/result.
 * Versions 0/1 are retained only for honest legacy-data handling.
 */
export interface PyqAttemptRow {
  confidence_source?: 'reported' | 'unknown' | 'decision_inferred';
  id: string;
  user_id: string;
  /** Present on answers captured through the authenticated rebuild MCP workflow. */
  capture_origin?: 'chatgpt';
  duration_source?: 'measured' | 'reported' | 'unknown';
  pyq_session_id: string | null;
  question_uid: string;
  subject: string;
  subject_id?: string | null;
  year: number;
  attempt_number: number;
  selected_answer: PyqSelectedAnswer;
  correct_answer: PyqSelectedAnswer;
  capture_version: 0 | 1 | 2 | 3;
  question_snapshot: PyqQuestionSnapshot | null;
  answer_status: PyqAttemptAnswerStatus;
  screenshot_url: string | null;
  mark_decision: MarkDecision;
  mark_correct: boolean | null;
  confidence?: PyqExamConfidence | null;
  question_started_at: string | null;
  time_spent_ms: number | null;
  time_spent_sec: number;
  bank_version: string;
  attempted_at: string;
  /** Frozen GATE scoring facts. Nullable/absent only on pre-v3 receipts. */
  question_type?: string | null;
  question_marks?: number | null;
  score_thirds?: number | null;
  scoring_status?: PyqAttemptScoringStatus | null;
  scoring_version?: number | null;
  /** Whether the first question unlocked grading in this full paper. */
  linked_prerequisite_met?: boolean;
  /**
   * Explicit spaced-review origin. A review round may contain several
   * receipts (for example, skip then answer) without overwriting either.
   */
  reattempt_id?: string | null;
  reattempt_round?: number | null;
  round_attempt_number?: number | null;
}

export interface BuddyRow {
  id: string;
  user_a: string;
  user_b: string;
  status: BuddyStatus;
  created_at: string;
}

/** Payload used for kind='question' messages.
 * Deliberately excludes the saved answer, outcome, pattern, notes and
 * root_cause — anything that reveals the sender's analysis. Only the raw
 * question metadata + optional image. */
export interface SharedQuestionRef {
  subject: string;
  subtopic: string | null;
  question_text: string | null;
  image_url: string | null;
  source_ref: string | null;
  source_year: number | null;
  target_time_sec: number;
  /** Optional sender's original question row id — for click-through if the
   *  recipient wants to reply with their own version. Never used to fetch
   *  analysis. */
  origin_question_id: string | null;
}

export interface BuddyMessageRow {
  id: string;
  buddy_id: string;
  sender_id: string;
  kind: 'text' | 'question';
  body: string | null;
  question_ref: SharedQuestionRef | null;
  created_at: string;
  read_at: string | null;
}

export interface SharedInsightRow {
  id: string;
  user_id: string;
  week_start: string;
  insight: string;
  created_at: string;
}

export interface QuestionShareRow {
  id: string;
  from_user: string;
  to_user: string;
  question_id: string;
  note: string | null;
  status: ShareStatus;
  created_at: string;
}

export interface StudyRoomRow {
  id: string;
  name: string;
  subject: string;
  subject_id?: string | null;
  start_time: string;
  duration_min: number;
  participants: string[];
  created_by: string;
  created_at: string;
}

export interface StudyRoomPresenceRow {
  room_id: string;
  user_id: string;
  joined_at: string;
}

export interface InviteRow {
  id: string;
  token: string;
  issued_by: string;
  used_by: string | null;
  expires_at: string;
  created_at: string;
}

export type AccountRequestStatus = 'pending' | 'approved' | 'declined';

export interface AccountRequestRow {
  id: string;
  name: string;
  email: string;
  purpose: string;
  status: AccountRequestStatus;
  notes: string | null;
  invite_id: string | null;
  decided_by: string | null;
  decided_at: string | null;
  created_at: string;
  ip_hash: string | null;
  user_agent: string | null;
}

/** Local (Dexie) shape: server row + sync bookkeeping. */
export type Local<T> = T & { sync_status: SyncStatus };
