import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { evaluatePyqAnswer, isPyqAutoGradable, formatPyqAnswer, type PyqQuestion } from '@/lib/pyq';
import { evaluateGateAnswer, scoreGateAnswer } from '@/lib/gate-scoring';
import {
  formatPyqAttemptKey,
  createPyqSessionRow,
  createPyqAttemptRow,
  pyqQuestionFromAttempt
} from '@/lib/pyq-session';
import evidence from '../../references/pyq-official-keys/reviewed.json';

const manifest = JSON.parse(readFileSync('public/pyq/manifest.json', 'utf8'));
const rows: PyqQuestion[] = manifest.subjects.flatMap(
  (s: { file: string }) => JSON.parse(readFileSync(`public${s.file}`, 'utf8')).questions
);
const byId = new Map(rows.map((q) => [q.id, q]));

describe('independently extracted official keys', () => {
  for (const paper of evidence.papers) {
    const bookSlug = paper.bookSlug ?? 'gate-cse';
    it(`matches reviewed types, marks and answers for ${bookSlug} ${paper.year} ${paper.set ?? ''}`, () => {
      if (bookSlug === 'gate-cse') {
        expect(paper.rows).toHaveLength(65);
        expect(paper.rows.reduce((sum, r) => sum + r.marks, 0)).toBe(100);
      }
      expect(new Set(paper.rows.map((r) => r.number)).size).toBe(paper.rows.length);
      for (const key of paper.rows) {
        const q = byId.get(key.id)!;
        const bonus = key.key === 'MTA';
        expect(q, key.id).toMatchObject({
          bookSlug,
          year: paper.year,
          set: paper.set,
          number: key.archiveNumber,
          ...('paperLabel' in key && { paperLabel: key.paperLabel }),
          marks: key.marks,
          type: bonus ? 'MARKS_TO_ALL' : key.type
        });
        const input = {
          questionType: q.type,
          marks: q.marks,
          answerStatus: q.answerStatus,
          decision: 'MARK' as const,
          correctAnswer: q.answer,
          tolerance: q.tolerance,
          answerAlternatives: q.answerAlternatives,
          wrongAnswerPenaltyThirds:
            'wrongAnswerPenaltyThirds' in key ? key.wrongAnswerPenaltyThirds : undefined,
          linkedQuestion: 'linkedPrerequisiteUid' in key && !!key.linkedPrerequisiteUid
        };
        if (bonus) {
          expect(q.answerStatus).toBe('marks-to-all');
          expect(q.answer).toBeNull();
          expect(
            scoreGateAnswer({ ...input, selectedAnswer: null, decision: 'SKIP' })
          ).toMatchObject({ status: 'bonus', scoreThirds: key.marks * 3 });
          continue;
        }
        expect(isPyqAutoGradable(q), key.id).toBe(true);
        if (key.type === 'NAT') {
          const ranges =
            'rangeAlternatives' in key && key.rangeAlternatives
              ? key.rangeAlternatives
              : 'minimum' in key && 'maximum' in key
                ? [[key.minimum!, key.maximum!]]
                : [];
          expect(ranges.length, key.id).toBeGreaterThan(0);
          for (const [low, high] of ranges) {
            for (const answer of [low, high, (low + high) / 2]) {
              expect(evaluatePyqAnswer(q, answer, 'MARK'), `${key.id}: ${answer}`).toBe(true);
              expect(
                evaluateGateAnswer({ ...input, selectedAnswer: answer }),
                `${key.id}: ${answer}`
              ).toBe(true);
            }
            for (const answer of [low - 0.0001, high + 0.0001]) {
              if (ranges.some(([lo, hi]) => answer >= lo && answer <= hi)) continue;
              expect(evaluatePyqAnswer(q, answer, 'MARK'), `${key.id}: outside ${answer}`).toBe(
                false
              );
              expect(
                evaluateGateAnswer({ ...input, selectedAnswer: answer }),
                `${key.id}: outside ${answer}`
              ).toBe(false);
            }
          }
          if (ranges.length > 1) {
            const sorted = [...ranges].sort((a, b) => a[0] - b[0]);
            expect(evaluatePyqAnswer(q, (sorted[0][1] + sorted[1][0]) / 2, 'MARK'), key.id).toBe(
              false
            );
          }
        } else {
          const sets = key.key
            .split(/\s+or\s+/i)
            .map((part) => part.split(/[;,]/).map((value) => value.trim()));
          const correct = key.type === 'MCQ' ? sets.flat() : sets[0];
          const choices = q.choices ?? ['A', 'B', 'C', 'D'];
          for (const set of sets) for (const option of set) expect(choices).toContain(option);
          const accepted = key.type === 'MCQ' ? correct : sets;
          for (const selectedAnswer of accepted) {
            expect(scoreGateAnswer({ ...input, selectedAnswer }), key.id).toMatchObject({
              scoreThirds: key.marks * 3,
              correctness: true
            });
            expect(evaluatePyqAnswer(q, selectedAnswer, 'MARK'), key.id).toBe(true);
          }
          if (key.type === 'MCQ' && correct.length > 1) {
            expect(evaluatePyqAnswer(q, correct, 'MARK')).toBe(false);
            expect(formatPyqAnswer(q)).toBe(correct.join(' or '));
          }
          if (key.type === 'MSQ') {
            for (let mask = 1; mask < 16; mask++) {
              const selection = ['A', 'B', 'C', 'D'].filter(
                (_, index) => (mask & (1 << index)) !== 0
              );
              const expected = sets.some(
                (set) => set.slice().sort().join('') === selection.join('')
              );
              expect(evaluatePyqAnswer(q, selection, 'MARK'), `${key.id}: ${selection}`).toBe(
                expected
              );
            }
          }
          const wrong = choices.find((v) => !correct.includes(v));
          const wrongAnswer = wrong ? [wrong] : correct.slice(0, -1);
          const penalty = input.linkedQuestion
            ? 0
            : (input.wrongAnswerPenaltyThirds ?? (key.type === 'MCQ' ? key.marks : 0));
          expect(scoreGateAnswer({ ...input, selectedAnswer: wrongAnswer }), key.id).toMatchObject({
            scoreThirds: penalty === 0 ? 0 : -penalty,
            correctness: false
          });
        }
      }
    });
  }
  it('preserves official alternatives through receipts and reattempt snapshots', () => {
    for (const [id, selection] of [
      ['go:399294', ['C', 'D']],
      ['go:357468', 'D'],
      ['go:357428', 819],
      ['go:333210', 13.5]
    ] as const) {
      const q = byId.get(id)!;
      const session = createPyqSessionRow(
        'test-only',
        manifest.bankVersion,
        {
          subjectSlug: q.subjectSlug,
          topicSlug: q.topicSlug,
          fromYear: q.year,
          toYear: q.year,
          type: 'all',
          order: 'unseen',
          count: '5'
        },
        [q]
      );
      const selectedAnswer = typeof selection === 'object' ? [...selection] : selection;
      const receipt = createPyqAttemptRow({
        userId: 'test-only',
        session,
        question: q,
        selectedAnswer,
        decision: 'MARK',
        bankVersion: manifest.bankVersion,
        questionStartedAtMs: 1000,
        committedAtMs: 2000,
        screenshotUrl: null
      });
      expect(receipt.mark_correct, id).toBe(true);
      expect(receipt.score_thirds, id).toBe(q.marks! * 3);
      const restored = pyqQuestionFromAttempt(receipt)!;
      expect(evaluatePyqAnswer(restored, selectedAnswer, 'MARK'), id).toBe(true);
      expect(formatPyqAnswer(restored)).toBe(formatPyqAnswer(q));
      expect(formatPyqAttemptKey(receipt)).toBe(formatPyqAnswer(q));
    }
  });
  it('keeps API and frontend banks identical', () => {
    for (const s of manifest.subjects) {
      expect(readFileSync(`backends/python/app/data${s.file}`, 'utf8')).toBe(
        readFileSync(`public${s.file}`, 'utf8')
      );
    }
  });
});
