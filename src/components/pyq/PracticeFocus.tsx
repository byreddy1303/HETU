import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject
} from 'react';
import { Calculator, Check, ChevronLeft, Minus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { pyqAnswerValueForLog, type PyqQuestion } from '@/lib/pyq';
import {
  QUICK_DIAGNOSIS_CAUSES,
  isPracticeMiss,
  quickDiagnosisOutcome,
  type QuickDiagnosisResult
} from '@/lib/quick-diagnosis';
import type { PyqAttemptRow, PyqExamConfidence, PyqSelectedAnswer, RootCause } from '@/types';
import PyqQuestionContent from './PyqQuestionContent';
import { pyqPracticeChoices, splitPyqPracticeQuestion } from './pyqPracticeQuestion';
import './practice-focus.css';

/**
 * The practice focus view (DESIGN.md, Pattern 3 form as a wizard): one question per screen with
 * the menu hidden. The set's progress is the step list, "Save and exit" is cancel, and Check /
 * Next is the step action. Every control has a key: 1–9 choose, Q W E say how sure, Return
 * checks or goes on, S skips, C opens the calculator, and after a miss 1–5 pick the reason.
 */

export type FocusDot = 'open' | 'right' | 'wrong' | 'skipped' | 'answered';

const DOT_WORDS: Record<FocusDot, string> = {
  open: 'not answered yet',
  right: 'right',
  wrong: 'wrong',
  skipped: 'skipped',
  answered: 'answered, not graded'
};

/** The most questions the header shows one by one; longer sets show the count only. */
const MAX_DOTS = 25;

export function PracticeFocusHeader({
  title,
  index,
  total,
  dots,
  timer,
  busy,
  disabled,
  onExit
}: {
  title: string;
  index: number;
  total: number;
  dots: FocusDot[];
  timer: ReactNode;
  busy: boolean;
  disabled: boolean;
  onExit: () => void;
}) {
  const hintId = useId();
  return (
    <header className="practice-focus__bar">
      <Button
        variant="secondary"
        className="practice-focus__exit"
        onClick={onExit}
        disabled={disabled}
        aria-describedby={hintId}
      >
        <ChevronLeft size={16} aria-hidden />
        {busy ? 'Saving…' : 'Save and exit'}
      </Button>
      <span id={hintId} className="sr-only">
        Your answers and time so far are saved.
      </span>
      <div className="practice-focus__where">
        <p className="practice-focus__title">{title}</p>
        <p className="practice-focus__count">
          Question {Math.min(index + 1, total)} of {total}
        </p>
      </div>
      {dots.length > 1 && dots.length <= MAX_DOTS ? (
        <ol aria-label="Questions in this set" className="practice-focus__dots">
          {dots.map((state, dotIndex) => (
            <li
              key={dotIndex}
              className="practice-focus__dot"
              data-state={state}
              data-current={dotIndex === index || undefined}
            >
              {state === 'right' ? (
                <Check size={14} strokeWidth={3} aria-hidden />
              ) : state === 'wrong' ? (
                <X size={13} strokeWidth={3} aria-hidden />
              ) : state === 'skipped' ? (
                <Minus size={14} strokeWidth={3} aria-hidden />
              ) : (
                <span aria-hidden>{dotIndex + 1}</span>
              )}
              <span className="sr-only">
                Question {dotIndex + 1}, {dotIndex === index ? 'now, ' : ''}
                {DOT_WORDS[state]}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
      <div className="practice-focus__timer">{timer}</div>
    </header>
  );
}

const SURE: { value: PyqExamConfidence; label: string; key: string }[] = [
  { value: 'high', label: 'Sure', key: 'Q' },
  { value: 'medium', label: 'Unsure', key: 'W' },
  { value: 'low', label: 'Guess', key: 'E' }
];

/** Short names for the five reasons, so one key picks one. The saved values are unchanged. */
const FOCUS_REASON_LABELS: Record<RootCause, string> = {
  concept: 'Concept',
  formula: 'Formula or fact',
  reading: 'Misread',
  computation: 'Calculation',
  strategy: 'Approach or time'
};

function answerLetters(value: PyqSelectedAnswer | undefined): string[] {
  if (value == null) return [];
  return Array.isArray(value) ? value.map(String) : [String(value)];
}

function isTypingTarget(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element || typeof element.closest !== 'function') return false;
  return !!element.closest('input, textarea, select, [contenteditable="true"]');
}

function isPressable(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  if (!element || typeof element.closest !== 'function') return false;
  return !!element.closest('button, a, summary');
}

export interface PracticeFocusQuestionProps {
  question: PyqQuestion;
  meta: string;
  choices: string[];
  numeric: string;
  confidence: PyqExamConfidence | null;
  busy: boolean;
  submitted: PyqAttemptRow | null;
  calcOpen: boolean;
  previouslySkipped: boolean;
  captureRef: RefObject<HTMLDivElement>;
  /** Notes shown above the actions before the answer is checked. */
  notice?: ReactNode;
  /** The quick "how did you get it?" check, which replaces the actions while it is open. */
  fastCheck?: ReactNode;
  /** The receipt and anything that follows it once the answer is checked. */
  receipt?: ReactNode;
  needsReason: boolean;
  nextLabel: string;
  canGoBack: boolean;
  more?: ReactNode;
  /** A save error, shown above the question. */
  alert?: ReactNode;
  footer?: ReactNode;
  onChoices: (choices: string[]) => void;
  onNumeric: (value: string) => void;
  onSure: (confidence: PyqExamConfidence) => void;
  onCheck: () => void;
  onSkip: () => void;
  onKeepSkipped: () => void;
  onCalculator: () => void;
  onNext: () => Promise<void>;
  onPrevious: () => void;
  onSaveReason: (result: QuickDiagnosisResult) => Promise<void>;
}

export function PracticeFocusQuestion(props: PracticeFocusQuestionProps) {
  const {
    question,
    meta,
    choices,
    numeric,
    confidence,
    busy,
    submitted,
    calcOpen,
    previouslySkipped,
    captureRef,
    notice,
    fastCheck,
    receipt,
    needsReason,
    nextLabel,
    canGoBack,
    more,
    alert,
    footer
  } = props;
  const id = useId();
  const [prompt, setPrompt] = useState<string | null>(null);
  const [reason, setReason] = useState<RootCause | null>(null);
  const [fix, setFix] = useState('');
  const [reasonError, setReasonError] = useState('');
  const [advancing, setAdvancing] = useState(false);
  const mounted = useRef(true);
  useEffect(
    () => () => {
      mounted.current = false;
    },
    []
  );

  const inputType = question.type === 'MSQ' || question.type === 'NAT' ? question.type : 'MCQ';
  const letters = useMemo(() => pyqPracticeChoices(question), [question]);
  const content = useMemo(
    () =>
      inputType === 'NAT'
        ? { stem: question.html, options: null }
        : splitPyqPracticeQuestion(question.html, letters),
    [question.html, letters, inputType]
  );
  const revealed = !!submitted;
  const picks = revealed ? answerLetters(submitted.selected_answer) : choices;
  const keyLetters = revealed ? answerLetters(pyqAnswerValueForLog(question)) : [];
  const hasAnswer =
    inputType === 'NAT'
      ? numeric.trim() !== '' && Number.isFinite(Number(numeric))
      : choices.length > 0;
  const miss = submitted ? isPracticeMiss(submitted) : false;
  const picked = QUICK_DIAGNOSIS_CAUSES.find((option) => option.value === reason) ?? null;

  function choose(letter: string) {
    if (busy || revealed) return;
    const selected = choices.includes(letter);
    props.onChoices(
      inputType === 'MCQ'
        ? [letter]
        : selected
          ? choices.filter((item) => item !== letter)
          : [...choices, letter]
    );
    setPrompt(null);
  }

  function sure(value: PyqExamConfidence) {
    if (busy || revealed) return;
    props.onSure(value);
    setPrompt(null);
  }

  function check() {
    if (busy || revealed) return;
    if (!hasAnswer) {
      setPrompt('Choose an answer first, or skip the question.');
      return;
    }
    if (!confidence) {
      setPrompt('Choose how sure you are first.');
      return;
    }
    setPrompt(null);
    props.onCheck();
  }

  /** Return on an option or a "how sure" button checks the answer, as it does anywhere else. */
  function returnChecks(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    check();
  }

  async function next() {
    if (busy || advancing || !submitted) return;
    setAdvancing(true);
    setReasonError('');
    try {
      if (needsReason && reason) {
        await props.onSaveReason({
          outcome: quickDiagnosisOutcome(submitted, reason),
          rootCause: reason,
          fix: fix.trim() || null
        });
      }
      await props.onNext();
    } catch (error) {
      if (mounted.current)
        setReasonError(
          error instanceof Error
            ? `The reason could not be saved: ${error.message}`
            : 'The reason could not be saved. Try again.'
        );
    } finally {
      if (mounted.current) setAdvancing(false);
    }
  }

  // The latest state for the one window listener below.
  const keyRef = useRef<(event: KeyboardEvent) => void>(() => undefined);
  keyRef.current = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (isTypingTarget(event.target)) return;
    // A modal dialog owns the keyboard while open.
    if (document.querySelector('[role="dialog"][aria-modal="true"], dialog[open]')) return;
    const key = event.key.toLowerCase();
    // The calculator takes digits and operators while it is open.
    if (calcOpen && key !== 'c') return;
    if (key === 'c') {
      event.preventDefault();
      props.onCalculator();
      return;
    }
    if (key === 'enter') {
      // A focused button answers Return itself.
      if (isPressable(event.target)) return;
      event.preventDefault();
      if (revealed) void next();
      else if (!fastCheck) check();
      return;
    }
    const digit = Number(event.key);
    if (revealed) {
      if (needsReason && Number.isInteger(digit) && digit >= 1 && digit <= 5) {
        event.preventDefault();
        setReason(QUICK_DIAGNOSIS_CAUSES[digit - 1].value);
      }
      return;
    }
    if (fastCheck) return;
    if (inputType !== 'NAT' && Number.isInteger(digit) && digit >= 1 && digit <= letters.length) {
      event.preventDefault();
      choose(letters[digit - 1]);
      return;
    }
    const level = SURE.find((option) => option.key.toLowerCase() === key);
    if (level) {
      event.preventDefault();
      sure(level.value);
      return;
    }
    if (key === 's') {
      event.preventDefault();
      if (previouslySkipped) props.onKeepSkipped();
      else props.onSkip();
    }
  };
  useEffect(() => {
    const handler = (event: KeyboardEvent) => keyRef.current(event);
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const keyHint = revealed
    ? needsReason
      ? 'Keys: 1 to 5 pick the reason, Return goes on, C opens the calculator.'
      : 'Keys: Return goes on, C opens the calculator.'
    : inputType === 'NAT'
      ? 'Keys: Q W E for how sure, Return checks, S skips, C opens the calculator.'
      : `Keys: 1 to ${Math.min(letters.length, 9)} choose, Q W E for how sure, Return checks, S skips, C opens the calculator.`;

  return (
    <div className="practice-focus__body">
      {alert}
      <div ref={captureRef} className="practice-focus__question">
        <p className="practice-focus__meta">{meta}</p>
        <div className="practice-focus__stem">
          <PyqQuestionContent html={content.stem} />
        </div>
        {inputType === 'NAT' ? (
          <label className="practice-focus__field">
            <span>Your numeric answer</span>
            <input
              type="number"
              inputMode="decimal"
              step="any"
              value={numeric}
              disabled={busy || revealed}
              onChange={(event) => {
                props.onNumeric(event.target.value);
                setPrompt(null);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  check();
                }
              }}
              placeholder="Enter a number"
              className="u-control practice-focus__numeric"
            />
          </label>
        ) : (
          <div
            role="group"
            aria-label={inputType === 'MSQ' ? 'Choices, pick every right one' : 'Choices'}
            className="practice-focus__choices"
            data-layout={content.options ? 'rows' : 'keys'}
          >
            {letters.map((letter, index) => {
              const chosen = picks.includes(letter);
              const isKey = keyLetters.includes(letter);
              const tone = revealed
                ? isKey
                  ? 'key'
                  : chosen
                    ? 'miss'
                    : 'idle'
                : chosen
                  ? 'picked'
                  : 'idle';
              const note = revealed
                ? isKey && chosen
                  ? 'Your answer, the key'
                  : isKey
                    ? 'Key'
                    : chosen
                      ? 'Your answer'
                      : ''
                : '';
              const optionHtml = content.options?.[index];
              const describedBy = [
                optionHtml !== undefined ? `${id}-option-${index}` : null,
                note ? `${id}-note-${index}` : null
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={letter}
                  type="button"
                  aria-label={letter}
                  aria-pressed={chosen}
                  aria-describedby={describedBy || undefined}
                  aria-keyshortcuts={index < 9 ? String(index + 1) : undefined}
                  disabled={busy || revealed}
                  data-tone={tone}
                  data-revealed={revealed || undefined}
                  onClick={() => choose(letter)}
                  onKeyDown={returnChecks}
                  className="practice-focus__choice"
                >
                  <span className="practice-focus__letter">{letter}</span>
                  {optionHtml !== undefined ? (
                    <div id={`${id}-option-${index}`} className="practice-focus__option">
                      <PyqQuestionContent html={optionHtml} />
                    </div>
                  ) : null}
                  {note ? (
                    <span id={`${id}-note-${index}`} className="practice-focus__mark">
                      {note}
                    </span>
                  ) : null}
                  {!revealed && index < 9 && content.options ? (
                    <kbd className="practice-focus__key" aria-hidden>
                      {index + 1}
                    </kbd>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {!revealed ? (
        <>
          {notice}
          <div className="practice-focus__ask-row">
            <span id={`${id}-sure`} className="practice-focus__ask">
              How sure are you?
            </span>
            <div role="group" aria-labelledby={`${id}-sure`} className="practice-focus__chips">
              {SURE.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={confidence === option.value}
                  aria-keyshortcuts={option.key}
                  disabled={busy}
                  onClick={() => sure(option.value)}
                  onKeyDown={returnChecks}
                  className="practice-focus__chip"
                >
                  {option.label}
                  <kbd aria-hidden>{option.key}</kbd>
                </button>
              ))}
            </div>
          </div>
          {fastCheck ?? (
            <div className="practice-focus__actions">
              <Button
                variant="primary"
                className="practice-focus__primary"
                onClick={check}
                disabled={busy}
                aria-keyshortcuts="Enter"
                aria-describedby={prompt ? `${id}-prompt` : undefined}
              >
                {busy ? 'Saving answer…' : 'Check answer'}
              </Button>
              <span className="practice-focus__spacer" />
              {canGoBack ? (
                <Button variant="secondary" onClick={props.onPrevious} disabled={busy}>
                  Previous question
                </Button>
              ) : null}
              <Button variant="secondary" aria-keyshortcuts="C" onClick={props.onCalculator}>
                <Calculator size={16} aria-hidden />
                {calcOpen ? 'Close calculator' : 'Open calculator'}
              </Button>
              {previouslySkipped ? (
                <Button
                  variant="secondary"
                  aria-keyshortcuts="S"
                  onClick={props.onKeepSkipped}
                  disabled={busy}
                >
                  Leave it skipped
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  aria-keyshortcuts="S"
                  onClick={props.onSkip}
                  disabled={busy}
                >
                  Skip question
                </Button>
              )}
            </div>
          )}
          {prompt ? (
            <p id={`${id}-prompt`} role="status" className="practice-focus__prompt">
              {prompt}
            </p>
          ) : null}
        </>
      ) : (
        <div className="practice-focus__after">
          {receipt}
          {needsReason ? (
            <section aria-labelledby={`${id}-reason`} className="practice-focus__reason">
              <p id={`${id}-reason`} className="practice-focus__ask">
                {miss
                  ? 'What went wrong? One key is enough.'
                  : 'What made it shaky? One key is enough.'}
              </p>
              <div role="group" aria-labelledby={`${id}-reason`} className="practice-focus__chips">
                {QUICK_DIAGNOSIS_CAUSES.map((option, index) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={reason === option.value}
                    aria-keyshortcuts={String(index + 1)}
                    disabled={advancing}
                    onClick={() => setReason(option.value)}
                    onKeyDown={(event) => {
                      if (event.key !== 'Enter') return;
                      event.preventDefault();
                      setReason(option.value);
                      void next();
                    }}
                    className="practice-focus__chip"
                  >
                    <kbd aria-hidden>{index + 1}</kbd>
                    {FOCUS_REASON_LABELS[option.value]}
                  </button>
                ))}
              </div>
              {picked ? (
                <label className="practice-focus__field">
                  <span>Fix line (optional)</span>
                  <input
                    value={fix}
                    maxLength={240}
                    disabled={advancing}
                    onChange={(event) => setFix(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        void next();
                      }
                    }}
                    aria-describedby={`${id}-fix-example`}
                    className="u-control practice-focus__text"
                  />
                  <span id={`${id}-fix-example`} className="practice-focus__help">
                    For example: {picked.example} It is shown when this question comes back.
                  </span>
                </label>
              ) : null}
              {reasonError ? (
                <p role="alert" className="practice-focus__error">
                  {reasonError}
                </p>
              ) : null}
            </section>
          ) : null}
          <div className="practice-focus__actions">
            <Button
              variant="primary"
              className="practice-focus__primary"
              onClick={() => void next()}
              disabled={busy || advancing}
              aria-keyshortcuts="Enter"
            >
              {advancing ? 'Saving…' : nextLabel}
            </Button>
            {canGoBack ? (
              <Button variant="secondary" onClick={props.onPrevious} disabled={busy || advancing}>
                Previous question
              </Button>
            ) : null}
            {needsReason ? (
              <span className="practice-focus__hint">
                {picked
                  ? `Saved to Mistakes as ${FOCUS_REASON_LABELS[picked.value]} when you go on.`
                  : 'You can also sort it later in Mistakes.'}
              </span>
            ) : null}
          </div>
          {more ? <div className="practice-focus__more">{more}</div> : null}
        </div>
      )}

      <div className="practice-focus__foot">
        <p className="practice-focus__keys">{keyHint}</p>
        {footer}
      </div>
    </div>
  );
}
