import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { expect, it } from 'vitest';
import DOMPurify from 'dompurify';
import renderMathInElement from 'katex/contrib/auto-render';
import { normalizePyqQuestionHtml, type PyqQuestion } from '@/lib/pyq';
import { pyqPracticeChoices } from '@/components/pyq/pyqPracticeQuestion';

it('audits all bundled equations and selectable answer labels', () => {
  const manifest = JSON.parse(readFileSync('public/pyq/manifest.json', 'utf8'));
  const questions: PyqQuestion[] = manifest.subjects.flatMap(
    (s: { file: string }) => JSON.parse(readFileSync(`public${s.file}`, 'utf8')).questions
  );
  const errors: { id: string; issue: string; detail: string }[] = [];
  const element = document.createElement('div');
  for (const q of questions) {
    element.innerHTML = DOMPurify.sanitize(normalizePyqQuestionHtml(q.html), {
      FORBID_TAGS: ['a'],
      FORBID_ATTR: ['onclick', 'onerror', 'onload']
    });
    renderMathInElement(element, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false }
      ],
      throwOnError: false,
      strict: false
    });
    for (const error of element.querySelectorAll('.katex-error'))
      errors.push({
        id: q.id,
        issue: 'math',
        detail: error.getAttribute('title') || error.textContent || ''
      });
    if (q.answerStatus === 'available' && ['MCQ', 'MSQ'].includes(q.type)) {
      const labels = pyqPracticeChoices(q);
      const expected =
        q.answerAlternatives?.flat() ?? (Array.isArray(q.answer) ? q.answer : [q.answer]);
      for (const key of expected)
        if (!labels.includes(String(key)))
          errors.push({ id: q.id, issue: 'unselectable-key', detail: String(key) });
    }
  }
  mkdirSync('tmp/pyq-audit', { recursive: true });
  writeFileSync(
    'tmp/pyq-audit/rendering.json',
    JSON.stringify({ checked: questions.length, errors }, null, 2)
  );
  expect(errors).toEqual([]);
}, 60000);
