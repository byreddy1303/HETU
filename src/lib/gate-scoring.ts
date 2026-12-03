/**
 * Exact GATE scoring, represented in integer thirds of a mark.
 *
 * GATE's only fractional penalties are one third of an MCQ's marks. Keeping
 * the ledger in thirds avoids floating-point drift (for example, three
 * one-mark MCQ penalties are exactly -1 mark, not -0.999999...). Confidence
 * is deliberately orthogonal: MARK and FIFTY_FIFTY receive identical marks.
 */

export const GATE_SCORING_VERSION = 1 as const;
export const GATE_THIRDS_PER_MARK = 3 as const;

export type GateQuestionType =
  'MCQ' | 'MSQ' | 'NAT' | 'AMBIGUOUS' | 'MARKS_TO_ALL' | 'SUBJECTIVE' | 'UNSUPPORTED';

export type GateScorableQuestionType = Extract<GateQuestionType, 'MCQ' | 'MSQ' | 'NAT'>;
export type GateAnswerStatus = 'available' | 'ambiguous' | 'marks-to-all' | 'unsupported';
export type GateMarkDecision = 'MARK' | 'SKIP' | 'FIFTY_FIFTY';
export type GateConfidence = 'committed' | 'fifty-fifty' | 'skipped';
export type GateNumericTolerance = {
  abs?: number;
  ranges?: readonly (readonly [number, number])[];
};
export type GateAnswer = string | number | readonly (string | number)[] | null;

export interface GateOutcomeScoreInput {
  questionType: GateQuestionType | string | null | undefined;
  marks: number | null | undefined;
  answerStatus: GateAnswerStatus | string | null | undefined;
  decision: GateMarkDecision;
  /**
   * The result of exact answer evaluation. It is intentionally nullable so
   * legacy or defective questions are never silently counted as wrong.
   */
  correctness: boolean | null;
  wrongAnswerPenaltyThirds?: number;
  linkedQuestion?: boolean;
  linkedPrerequisiteMet?: boolean;
}

export interface GateAnswerScoreInput extends Omit<GateOutcomeScoreInput, 'correctness'> {
  selectedAnswer: GateAnswer;
  correctAnswer: GateAnswer;
  answerAlternatives?: readonly (readonly string[])[] | null;
  tolerance?: GateNumericTolerance | null;
}

interface GateScoreBase {
  scoringVersion: typeof GATE_SCORING_VERSION;
  confidence: GateConfidence;
  questionType: GateQuestionType | string | null;
  marks: number | null;
}

export interface GateScoredResult extends GateScoreBase {
  status: 'scored';
  outcome: 'correct' | 'wrong' | 'skipped' | 'not-evaluated';
  scoreThirds: number;
  maxThirds: number;
  correctness: boolean | null;
  negativeApplied: boolean;
}

export interface GateBonusResult extends GateScoreBase {
  status: 'bonus';
  outcome: 'bonus';
  scoreThirds: number;
  maxThirds: number;
  correctness: null;
  negativeApplied: false;
}

export type GateUnscorableReason =
  | 'missing-marks'
  | 'unsupported-mark-scheme'
  | 'invalid-marks'
  | 'ambiguous-answer'
  | 'unsupported-answer'
  | 'unavailable-answer'
  | 'unsupported-question-type'
  | 'conflicting-bonus-metadata'
  | 'missing-correctness';

export interface GateUnscorableResult extends GateScoreBase {
  status: 'unscorable';
  outcome: 'unscorable';
  scoreThirds: null;
  /** Known potential marks are retained for diagnostics but never aggregated. */
  maxThirds: number | null;
  correctness: null;
  negativeApplied: false;
  reason: GateUnscorableReason;
}

export type GateScoreResult = GateScoredResult | GateBonusResult | GateUnscorableResult;
export type GateCoveredScoreResult = GateScoredResult | GateBonusResult;

function confidenceFor(decision: GateMarkDecision): GateConfidence {
  if (decision === 'SKIP') return 'skipped';
  if (decision === 'FIFTY_FIFTY') return 'fifty-fifty';
  return 'committed';
}

export function normalizedScoringMarks(
  marks: number | null | undefined,
  wrongAnswerPenaltyThirds?: number
): number | null {
  if (marks == null || !Number.isInteger(marks) || marks < 1 || marks > 100) return null;
  if (wrongAnswerPenaltyThirds === undefined) return marks === 1 || marks === 2 ? marks : null;
  // Older papers deduct quarter marks. A quarter of a third is exactly
  // representable, so the existing score field can preserve both schemes.
  return typeof wrongAnswerPenaltyThirds === 'number' &&
    Number.isInteger(wrongAnswerPenaltyThirds * 4) &&
    wrongAnswerPenaltyThirds >= 0 &&
    wrongAnswerPenaltyThirds <= marks * GATE_THIRDS_PER_MARK
    ? marks
    : null;
}

function normalizedQuestionType(
  value: GateQuestionType | string | null | undefined
): GateQuestionType | string | null {
  return typeof value === 'string' && value.trim() ? value.trim().toUpperCase() : null;
}

function unscorable(
  input: GateOutcomeScoreInput,
  reason: GateUnscorableReason,
  marks = normalizedScoringMarks(input.marks, input.wrongAnswerPenaltyThirds)
): GateUnscorableResult {
  return {
    status: 'unscorable',
    outcome: 'unscorable',
    scoreThirds: null,
    maxThirds: marks == null ? null : marks * GATE_THIRDS_PER_MARK,
    correctness: null,
    negativeApplied: false,
    reason,
    scoringVersion: GATE_SCORING_VERSION,
    confidence: confidenceFor(input.decision),
    questionType: normalizedQuestionType(input.questionType),
    marks
  };
}

/**
 * Score a verified correctness outcome using the official GATE rules.
 *
 * - MCQ: full positive marks; a wrong answer loses one third of its marks.
 * - MSQ/NAT: full positive marks; a wrong answer receives zero.
 * - MSQ has no partial credit because correctness must already represent an
 *   exact-set match (use {@link scoreGateAnswer} for built-in evaluation).
 * - Skips receive zero.
 * - Defective, ambiguous, or incomplete metadata remains unscorable.
 */
export function scoreGateOutcome(input: GateOutcomeScoreInput): GateScoreResult {
  const type = normalizedQuestionType(input.questionType);
  const marks = normalizedScoringMarks(input.marks, input.wrongAnswerPenaltyThirds);
  const base = {
    scoringVersion: GATE_SCORING_VERSION,
    confidence: confidenceFor(input.decision),
    questionType: type,
    marks
  } as const;

  if (input.marks == null) return unscorable(input, 'missing-marks');
  if (marks == null) {
    const reason =
      typeof input.marks === 'number' && Number.isFinite(input.marks) && input.marks > 0
        ? 'unsupported-mark-scheme'
        : 'invalid-marks';
    return unscorable(input, reason);
  }
  const maxThirds = marks * GATE_THIRDS_PER_MARK;

  const bonusByType = type === 'MARKS_TO_ALL';
  const bonusByStatus = input.answerStatus === 'marks-to-all';
  if (bonusByType || bonusByStatus) {
    if (!bonusByType || !bonusByStatus) {
      return unscorable(input, 'conflicting-bonus-metadata', marks);
    }
    return {
      ...base,
      status: 'bonus',
      outcome: 'bonus',
      scoreThirds: maxThirds,
      maxThirds,
      correctness: null,
      negativeApplied: false
    };
  }

  if (input.answerStatus === 'ambiguous' || type === 'AMBIGUOUS') {
    return unscorable(input, 'ambiguous-answer', marks);
  }
  if (input.answerStatus === 'unsupported' || type === 'UNSUPPORTED') {
    return unscorable(input, 'unsupported-answer', marks);
  }
  if (input.answerStatus !== 'available') {
    return unscorable(input, 'unavailable-answer', marks);
  }
  if (type !== 'MCQ' && type !== 'MSQ' && type !== 'NAT') {
    return unscorable(input, 'unsupported-question-type', marks);
  }

  if (input.decision === 'SKIP') {
    return {
      ...base,
      status: 'scored',
      outcome: 'skipped',
      scoreThirds: 0,
      maxThirds,
      correctness: null,
      negativeApplied: false
    };
  }

  if (input.linkedQuestion && input.linkedPrerequisiteMet === false) {
    return {
      ...base,
      status: 'scored',
      outcome: 'not-evaluated',
      scoreThirds: 0,
      maxThirds,
      correctness: null,
      negativeApplied: false
    };
  }

  if (input.correctness == null) return unscorable(input, 'missing-correctness', marks);

  if (input.correctness) {
    return {
      ...base,
      status: 'scored',
      outcome: 'correct',
      scoreThirds: maxThirds,
      maxThirds,
      correctness: true,
      negativeApplied: false
    };
  }

  const penaltyThirds = input.wrongAnswerPenaltyThirds ?? (type === 'MCQ' ? marks : 0);
  const negativeThirds = input.linkedQuestion || penaltyThirds === 0 ? 0 : -penaltyThirds;
  return {
    ...base,
    status: 'scored',
    outcome: 'wrong',
    scoreThirds: negativeThirds,
    maxThirds,
    correctness: false,
    negativeApplied: negativeThirds < 0
  };
}

function normalizedChoices(answer: GateAnswer): string[] {
  const values = Array.isArray(answer) ? answer : answer == null ? [] : [answer];
  return [
    ...new Set(
      values
        .map(String)
        .map((value) => value.trim().toUpperCase())
        .filter(Boolean)
    )
  ].sort();
}

/** Allow only floating-point roundoff at an inclusive official range boundary. */
export function withinGateNumericTolerance(
  selected: number,
  expected: number,
  tolerance: number
): boolean {
  const roundoff =
    2 * Number.EPSILON * Math.max(1, Math.abs(selected), Math.abs(expected), tolerance);
  return Math.abs(selected - expected) <= tolerance + roundoff;
}

/** Exact-set MSQ, single-choice MCQ, and tolerance-aware NAT evaluation. */
export function evaluateGateAnswer(input: GateAnswerScoreInput): boolean | null {
  if (input.answerStatus !== 'available' || input.decision === 'SKIP') return null;
  const type = normalizedQuestionType(input.questionType);
  if (
    input.selectedAnswer == null ||
    (typeof input.selectedAnswer === 'string' && !input.selectedAnswer.trim()) ||
    (Array.isArray(input.selectedAnswer) && input.selectedAnswer.length === 0)
  ) {
    return null;
  }

  if (type === 'MCQ') {
    const selected = normalizedChoices(input.selectedAnswer);
    const expected = normalizedChoices(input.correctAnswer);
    if (expected.length === 0) return null;
    // A final key may accept either of two options while remaining single-choice.
    return selected.length === 1 && expected.includes(selected[0]);
  }

  if (type === 'MSQ') {
    const selected = normalizedChoices(input.selectedAnswer);
    const accepted = input.answerAlternatives ?? [input.correctAnswer];
    const sets = accepted.map(normalizedChoices);
    if (sets.length === 0 || sets.some((set) => set.length === 0)) return null;
    return sets.some(
      (expected) =>
        selected.length === expected.length &&
        selected.every((value, index) => value === expected[index])
    );
  }

  if (type === 'NAT') {
    if (Array.isArray(input.selectedAnswer)) return null;
    const selected = Number(input.selectedAnswer);
    if (!Number.isFinite(selected)) return false;
    const ranges = input.tolerance?.ranges;
    if (ranges != null) {
      if (
        !Array.isArray(ranges) ||
        ranges.length === 0 ||
        ranges.some(
          (range) =>
            !Array.isArray(range) ||
            range.length !== 2 ||
            !range.every(Number.isFinite) ||
            range[0] > range[1]
        )
      )
        return null;
      // Preserve disjoint accepted intervals; never accept the gap between them.
      return ranges.some(([low, high]) =>
        withinGateNumericTolerance(selected, (low + high) / 2, (high - low) / 2)
      );
    }
    const expectedValues = Array.isArray(input.correctAnswer)
      ? input.correctAnswer
      : input.correctAnswer == null
        ? []
        : [input.correctAnswer];
    if (
      expectedValues.length === 0 ||
      expectedValues.some((value) => typeof value === 'string' && !value.trim())
    ) {
      return null;
    }
    const expected = expectedValues.map(Number);
    if (expected.some((value) => !Number.isFinite(value))) return null;
    const tolerance = input.tolerance?.abs ?? 0;
    if (!Number.isFinite(tolerance) || tolerance < 0) return null;
    return expected.some((value) => withinGateNumericTolerance(selected, value, tolerance));
  }

  return null;
}

/** Evaluate an answer and then apply the exact official scoring rule. */
export function scoreGateAnswer(input: GateAnswerScoreInput): GateScoreResult {
  return scoreGateOutcome({
    questionType: input.questionType,
    marks: input.marks,
    answerStatus: input.answerStatus,
    decision: input.decision,
    wrongAnswerPenaltyThirds: input.wrongAnswerPenaltyThirds,
    linkedQuestion: input.linkedQuestion,
    linkedPrerequisiteMet: input.linkedPrerequisiteMet,
    correctness: evaluateGateAnswer(input)
  });
}

export interface GateStoredScoreInput extends Omit<GateOutcomeScoreInput, 'correctness'> {
  correctness: boolean | null | undefined;
  scoreThirds: number | null | undefined;
  scoringStatus: string | null | undefined;
  scoringVersion: number | null | undefined;
}

/**
 * Recompute and validate a persisted score before presenting or aggregating it.
 * Unknown versions, stale formulas, impossible bonuses, and incomplete rows are
 * excluded instead of being relabelled as exact.
 */
export function validatedStoredGateScore(
  input: GateStoredScoreInput
): GateCoveredScoreResult | null {
  if (input.scoringVersion !== GATE_SCORING_VERSION) return null;
  if (
    input.questionType !== 'MCQ' &&
    input.questionType !== 'MSQ' &&
    input.questionType !== 'NAT' &&
    input.questionType !== 'MARKS_TO_ALL'
  ) {
    return null;
  }
  if (input.answerStatus !== 'available' && input.answerStatus !== 'marks-to-all') {
    return null;
  }
  if (input.decision !== 'MARK' && input.decision !== 'SKIP' && input.decision !== 'FIFTY_FIFTY') {
    return null;
  }
  if (input.correctness !== null && typeof input.correctness !== 'boolean') return null;
  if (
    input.linkedPrerequisiteMet !== undefined &&
    (!input.linkedQuestion || typeof input.linkedPrerequisiteMet !== 'boolean')
  ) {
    return null;
  }
  const expected = scoreGateOutcome({ ...input, correctness: input.correctness ?? null });
  if (expected.status === 'unscorable') return null;
  if (
    input.scoringStatus !== expected.status ||
    input.scoreThirds !== expected.scoreThirds ||
    input.correctness !== expected.correctness
  ) {
    return null;
  }
  return expected;
}

export interface GateScoreAggregate {
  scoreThirds: number;
  maxThirds: number;
  scoreMarks: number;
  maxMarks: number;
  scoredCount: number;
  bonusCount: number;
  unscorableCount: number;
}

/** Aggregate only fully scored/bonus records; unscorable rows never alter totals. */
export function aggregateGateScores(results: readonly GateScoreResult[]): GateScoreAggregate {
  let scoreThirds = 0;
  let maxThirds = 0;
  let scoredCount = 0;
  let bonusCount = 0;
  let unscorableCount = 0;

  for (const result of results) {
    if (result.status === 'unscorable') {
      unscorableCount += 1;
      continue;
    }
    scoreThirds += result.scoreThirds;
    maxThirds += result.maxThirds;
    if (result.status === 'bonus') bonusCount += 1;
    else scoredCount += 1;
  }

  return {
    scoreThirds,
    maxThirds,
    scoreMarks: scoreThirds / GATE_THIRDS_PER_MARK,
    maxMarks: maxThirds / GATE_THIRDS_PER_MARK,
    scoredCount,
    bonusCount,
    unscorableCount
  };
}
