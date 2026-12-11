import type { PyqQuestion } from '@/lib/pyq';
import {
  pyqExamQuestionStatus,
  type PyqExamPaletteCounts,
  type PyqExamQuestionStatus
} from '@/lib/pyq-exam';
import type { PyqSessionRow } from '@/types';

/** Exam-screen helpers: paper sections, keyboard shortcuts, the on-screen NAT
 * keypad and question zoom. Pure functions so the workspace stays thin. */

export interface PyqExamSection {
  name: string;
  /** Positions in the exam's question order. */
  indexes: number[];
}

export interface PyqExamSectionSummary {
  name: string;
  total: number;
  counts: PyqExamPaletteCounts;
}

const GENERAL_APTITUDE = 'General Aptitude';

/** Sections in paper order. Imported tests use their own section map; an
 * official full paper splits General Aptitude from Technical. Other exams
 * are one section, so no tabs are shown. */
export function pyqExamSections(
  session: Pick<PyqSessionRow, 'config'>,
  questions: readonly Pick<PyqQuestion, 'id' | 'subjectSlug'>[]
): PyqExamSection[] {
  const map = session.config.testSeries?.sections;
  const fullPaper = session.config.examKind === 'full-paper';
  const nameOf = (question: Pick<PyqQuestion, 'id' | 'subjectSlug'>) =>
    map
      ? (map[question.id] ?? 'Other')
      : fullPaper
        ? question.subjectSlug === 'general-aptitude'
          ? GENERAL_APTITUDE
          : 'Technical'
        : 'Questions';
  const sections: PyqExamSection[] = [];
  const byName = new Map<string, PyqExamSection>();
  questions.forEach((question, position) => {
    const name = nameOf(question);
    let section = byName.get(name);
    if (!section) {
      section = { name, indexes: [] };
      byName.set(name, section);
      sections.push(section);
    }
    section.indexes.push(position);
  });
  return sections;
}

function emptyCounts(): PyqExamPaletteCounts {
  return { answered: 0, notAnswered: 0, notVisited: 0, markedForReview: 0, answeredAndMarked: 0 };
}

function addStatus(counts: PyqExamPaletteCounts, status: PyqExamQuestionStatus) {
  if (status === 'answered') counts.answered += 1;
  else if (status === 'not-answered') counts.notAnswered += 1;
  else if (status === 'not-visited') counts.notVisited += 1;
  else if (status === 'marked-for-review') counts.markedForReview += 1;
  else counts.answeredAndMarked += 1;
}

/** Per-section status counts for the tabs and the submit summary. */
export function pyqExamSectionSummaries(
  session: PyqSessionRow,
  questions: readonly PyqQuestion[]
): PyqExamSectionSummary[] {
  return pyqExamSections(session, questions).map((section) => {
    const counts = emptyCounts();
    for (const position of section.indexes) {
      addStatus(counts, pyqExamQuestionStatus(session, questions[position]));
    }
    return { name: section.name, total: section.indexes.length, counts };
  });
}

export type PyqExamShortcut =
  | { type: 'choice'; choice: string }
  | { type: 'mark' }
  | { type: 'previous' }
  | { type: 'next' }
  | { type: 'calculator' };

export interface ShortcutKey {
  key: string;
  code?: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  metaKey?: boolean;
}

/** A–D (any listed option) answers, M marks for review and moves on,
 * ←/→ or P/N move, Alt+C toggles the calculator. */
export function pyqExamShortcut(
  event: ShortcutKey,
  choiceLetters: readonly string[]
): PyqExamShortcut | null {
  if (event.ctrlKey || event.metaKey) return null;
  if (event.altKey) {
    // Alt+C types "ç" on a Mac keyboard, so match the physical key.
    return event.code === 'KeyC' || event.key.toLowerCase() === 'c' ? { type: 'calculator' } : null;
  }
  if (event.key === 'ArrowLeft') return { type: 'previous' };
  if (event.key === 'ArrowRight') return { type: 'next' };
  if (event.key.length !== 1) return null;
  const letter = event.key.toUpperCase();
  if (choiceLetters.includes(letter)) return { type: 'choice', choice: letter };
  if (letter === 'M') return { type: 'mark' };
  if (letter === 'P') return { type: 'previous' };
  if (letter === 'N') return { type: 'next' };
  return null;
}

/** MCQ replaces the response; MSQ toggles the option. */
export function choicesAfterShortcut(
  inputType: 'MCQ' | 'MSQ',
  current: readonly string[],
  choice: string
): string[] {
  if (inputType === 'MCQ') return [choice];
  return current.includes(choice)
    ? current.filter((value) => value !== choice)
    : [...current, choice];
}

const NON_TEXT_INPUTS = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit'
]);

/** Keys typed into a text field (the NAT box, a note) are never shortcuts. */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).tagName !== 'string') return false;
  const element = target as HTMLElement;
  if (element.isContentEditable) return true;
  const tag = element.tagName.toLowerCase();
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag !== 'input') return false;
  return !NON_TEXT_INPUTS.has(((element as HTMLInputElement).type || 'text').toLowerCase());
}

export type NatKeypadKey =
  '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '.' | '-' | 'backspace' | 'clear';

const NAT_MAX_LENGTH = 18;

/** One press on the on-screen NAT keypad. */
export function applyNatKey(value: string, key: NatKeypadKey): string {
  if (key === 'clear') return '';
  if (key === 'backspace') return value.slice(0, -1);
  if (key === '-') return value.startsWith('-') ? value.slice(1) : `-${value}`;
  if (value.length >= NAT_MAX_LENGTH) return value;
  if (key === '.') {
    if (value.includes('.')) return value;
    return value === '' || value === '-' ? `${value}0.` : `${value}.`;
  }
  if (value === '0') return key;
  if (value === '-0') return `-${key}`;
  return `${value}${key}`;
}

/** Typed NAT text keeps digits, one decimal point and a leading minus. */
export function sanitizeNatInput(raw: string): string {
  let out = '';
  for (const character of raw.replace(/−/g, '-')) {
    if (/[0-9]/.test(character)) out += character;
    else if (character === '.' && !out.includes('.')) out += character;
    else if (character === '-' && out === '') out = '-';
  }
  return out.slice(0, NAT_MAX_LENGTH);
}

export const PYQ_EXAM_ZOOM_LEVELS = [0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5] as const;
/** `air.`-prefixed so signing out clears it with the other local preferences. */
export const PYQ_EXAM_ZOOM_KEY = 'air.pyq-exam-zoom';

export function readPyqExamZoom(storage: Pick<Storage, 'getItem'> | null = safeStorage()): number {
  const value = Number(storage?.getItem(PYQ_EXAM_ZOOM_KEY));
  return (PYQ_EXAM_ZOOM_LEVELS as readonly number[]).includes(value) ? value : 1;
}

export function writePyqExamZoom(
  zoom: number,
  storage: Pick<Storage, 'setItem' | 'removeItem'> | null = safeStorage()
) {
  try {
    if (zoom === 1) storage?.removeItem(PYQ_EXAM_ZOOM_KEY);
    else storage?.setItem(PYQ_EXAM_ZOOM_KEY, String(zoom));
  } catch {
    // Zoom is a convenience; a full or blocked store must not interrupt the exam.
  }
}

export function stepPyqExamZoom(zoom: number, direction: 1 | -1): number {
  const levels = PYQ_EXAM_ZOOM_LEVELS as readonly number[];
  const position = levels.indexOf(zoom);
  const from = position >= 0 ? position : levels.indexOf(1);
  return levels[Math.max(0, Math.min(levels.length - 1, from + direction))];
}

function safeStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}
