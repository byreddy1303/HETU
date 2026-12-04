// Official master-key evidence is checked in separately from the bank. Keep
// corrections in the builder as well as the reconciliation command so rebuilding
// from the third-party archive cannot restore a wrong type or numeric range.
import { readFileSync } from 'node:fs';
import { hasVerifiedMarkScheme } from './pyq-marks.mjs';

export const OFFICIAL_KEY_REVIEW = JSON.parse(
  readFileSync(new URL('../references/pyq-official-keys/reviewed.json', import.meta.url), 'utf8')
);
export const INDEPENDENT_KEY_REVIEW = JSON.parse(
  readFileSync(new URL('../references/pyq-independent-keys.json', import.meta.url), 'utf8')
);

function answerOverrides({ papers, retrievedOn }, independent = false) {
  return Object.fromEntries(papers.flatMap((paper) =>
    paper.rows.map((row) => {
      const questionPaper = row.questionPaper ?? {
        url: paper.questionPaperUrl,
        sha256: paper.questionPaperSha256
      };
      const bonus = row.key === 'MTA';
      const numeric = row.type === 'NAT' && !bonus;
      const ranges = row.rangeAlternatives;
      const sets = numeric
        ? []
        : row.key.split(/\s+or\s+/i).map((part) => part.split(/[;,]/).map((value) => value.trim()));
      const options = row.type === 'MCQ' ? sets.flat() : (sets[0] ?? []);
      const choices = row.choices;
      const answerAlternatives = row.type === 'MSQ' && sets.length > 1 ? sets : undefined;
      if (!['MCQ', 'MSQ', 'NAT'].includes(row.type) || !hasVerifiedMarkScheme(row.marks, row.wrongAnswerPenaltyThirds))
        throw new Error(`Invalid reviewed type/marks: ${row.id}`);
      if (independent && (bonus || !row.gradingNote?.trim() || !Number.isInteger(row.questionPage) ||
          !questionPaper.url?.startsWith('https://') || !/^[0-9a-f]{64}$/.test(questionPaper.sha256)))
        throw new Error(`Missing independent solution or source paper evidence: ${row.id}`);
      if (
        !numeric &&
        !bonus &&
        (!sets.length ||
          sets.some((set) => !set.length || set.some((option) => !/^[A-E]$/.test(option))))
      )
        throw new Error(`Invalid official options: ${row.id}`);
      if (
        choices !== undefined &&
        (numeric || bonus || !Array.isArray(choices) || choices.length < 2 || choices.length > 5 ||
          choices.some((choice, index) => choice !== String.fromCharCode(65 + index)) ||
          sets.some((set) => set.some((choice) => !choices.includes(choice))))
      )
        throw new Error(`Invalid reviewed choices: ${row.id}`);
      if (
        numeric &&
        !(ranges ?? [[row.minimum, row.maximum]]).every(
          ([lo, hi]) => Number.isFinite(lo) && Number.isFinite(hi) && lo <= hi
        )
      )
        throw new Error(`Invalid official numerical range: ${row.id}`);
      return [
        row.id,
        {
          type: bonus ? 'MARKS_TO_ALL' : row.type,
          answerStatus: bonus ? 'marks-to-all' : 'available',
          answer: bonus
            ? null
            : ranges
              ? ranges.map(([lo, hi]) => Number(((lo + hi) / 2).toFixed(12)))
              : numeric
                ? Number(((row.minimum + row.maximum) / 2).toFixed(12))
                : row.type === 'MCQ' && options.length === 1
                  ? options[0]
                  : options,
          ...(choices ? { choices } : {}),
          ...(answerAlternatives ? { answerAlternatives } : {}),
          ...(row.paperLabel ? { paperIdentity: {
            year: paper.year, set: paper.set, paperLabel: row.paperLabel,
            ...(row.archiveBookSlug ? { bookSlug: paper.bookSlug } : {})
          } } : {}),
          tolerance: ranges
            ? { ranges }
            : numeric
              ? { abs: Number(((row.maximum - row.minimum) / 2).toFixed(12)) }
              : null,
          source: {
            kind: independent ? 'independent_paper_review' : 'pdf_answer_key',
            year: paper.year,
            set: paper.set,
            session: row.examSession,
            section: row.section,
            question_no: row.printedNumber ?? row.number,
            ...(row.printedPart ? { question_part: row.printedPart } : {}),
            numbering: paper.numbering ?? 'master',
            marks: row.marks,
            ...(row.wrongAnswerPenaltyThirds === undefined
              ? {}
              : { wrong_answer_penalty_thirds: row.wrongAnswerPenaltyThirds }),
            ...(independent
              ? {
                  pdf: questionPaper.url,
                  pdf_sha256: questionPaper.sha256,
                  question_paper_page: row.questionPage,
                  marks_basis: paper.marksBasis ?? 'source-paper',
                  reviewed_key: row.key
                }
              : {
                  pdf: paper.answerKeyUrl,
                  pdf_sha256: paper.answerKeySha256,
                  key_page: row.keyPage,
                  official_key: row.key
                }),
            ...(row.gradingNote ? { grading_note: row.gradingNote } : {}),
            question_paper_url: questionPaper.url,
            ...(row.id === 'go:460798' ? { question_paper_page: 36 } : {}),
            reviewed_on: paper.retrievedOn ?? retrievedOn,
            mapping:
              paper.numbering === 'section-relative'
                ? 'GA 1-10 and CS 1-55 use their printed section numbers.'
                : paper.numbering === 'technical-first'
                  ? 'The source prints CS 1-55 followed by GA 56-65. Normalized slots keep GA 1-10.'
                  : paper.numbering === 'content-matched-master'
                    ? 'Questions were matched by prompt to the reordered annotated master.'
                    : paper.numbering === 'printed'
                      ? 'Questions were matched using the printed question numbers.'
                      : 'GA uses master 1-10; technical archive number + 10 uses master 11-65.'
          }
        }
      ];
    })
  ));
}

export const OFFICIAL_ANSWER_OVERRIDES = answerOverrides(OFFICIAL_KEY_REVIEW);
export const INDEPENDENT_ANSWER_OVERRIDES = answerOverrides(INDEPENDENT_KEY_REVIEW, true);
export const REVIEWED_ANSWER_OVERRIDES = {
  ...INDEPENDENT_ANSWER_OVERRIDES,
  ...OFFICIAL_ANSWER_OVERRIDES
};
export const OFFICIAL_KEY_COUNTS = {
  total: Object.keys(OFFICIAL_ANSWER_OVERRIDES).length,
  oneMark: Object.values(OFFICIAL_ANSWER_OVERRIDES).filter((row) => row.source.marks === 1).length,
  twoMark: Object.values(OFFICIAL_ANSWER_OVERRIDES).filter((row) => row.source.marks === 2).length
};
