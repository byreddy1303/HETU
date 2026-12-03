"""Check real grading against independently extracted official PDF key rows."""
import json
import re
from pathlib import Path

from app.services.pyq_catalog import _read_bundled_bank
from app.services.pyq_practice import evaluate_answer, score_question, question_snapshot


def test_official_2011_2026_keys_and_range_boundaries():
    root = Path(__file__).resolve().parents[3]
    evidence = json.loads((root / 'references/pyq-official-keys/reviewed.json').read_text())
    bank = _read_bundled_bank()
    checked = 0
    for paper in evidence['papers']:
        if paper.get('bookSlug', 'gate-cse') == 'gate-cse':
            assert len(paper['rows']) == 65
            assert sum(key['marks'] for key in paper['rows']) == 100
        assert len({key['number'] for key in paper['rows']}) == len(paper['rows'])
        for key in paper['rows']:
            q = bank.by_uid[key['id']]
            assert q.book_slug == paper.get('bookSlug', 'gate-cse')
            bonus = key['key'] == 'MTA'
            assert q.question_type == ('MARKS_TO_ALL' if bonus else key['type']), key['id']
            assert q.marks == key['marks']
            if 'paperLabel' in key:
                assert q.paper_label == key['paperLabel']
            checked += 1
            if bonus:
                assert q.answer_status == 'marks-to-all'
                assert q.answer is None
                assert score_question(q, 'SKIP', None)['score_thirds'] == key['marks'] * 3
            elif key['type'] == 'NAT':
                ranges = key.get('rangeAlternatives') or [[key['minimum'], key['maximum']]]
                for low, high in ranges:
                    for answer in [low, high, (low + high) / 2]:
                        assert evaluate_answer(q, answer) is True, (key['id'], answer)
                    for answer in [low - 0.0001, high + 0.0001]:
                        if any(lo <= answer <= hi for lo, hi in ranges):
                            continue
                        assert evaluate_answer(q, answer) is False, (key['id'], answer)
                if len(ranges) > 1:
                    ordered = sorted(ranges)
                    assert evaluate_answer(q, (ordered[0][1] + ordered[1][0]) / 2) is False
            else:
                sets = [[v.strip() for v in re.split('[;,]', part)] for part in re.split(r'\s+or\s+', key['key'], flags=re.I)]
                correct = [v for group in sets for v in group] if key['type'] == 'MCQ' else sets[0]
                choices = q.choices or list('ABCD')
                assert all(v in choices for group in sets for v in group)
                accepted = correct if key['type'] == 'MCQ' else sets
                for selected in accepted:
                    assert evaluate_answer(q, selected) is True, (key['id'], selected)
                if key['type'] == 'MCQ' and len(correct) > 1:
                    assert evaluate_answer(q, correct) is False
                if key['type'] == 'MSQ':
                    for mask in range(1, 16):
                        selection = [v for i, v in enumerate('ABCD') if mask & (1 << i)]
                        assert evaluate_answer(q, selection) is (selection in [sorted(group) for group in sets]), (key['id'], selection)
                wrong = next((x for x in choices if x not in correct), None)
                wrong_answer = [wrong] if wrong else correct[:-1]
                assert evaluate_answer(q, wrong_answer) is False
                linked = key.get('linkedPrerequisiteUid')
                assert q.linked_prerequisite_uid == linked
                penalty = key.get('wrongAnswerPenaltyThirds')
                assert q.wrong_answer_penalty_thirds == penalty
                default_penalty = key['marks'] if key['type'] == 'MCQ' and not linked else 0
                assert score_question(q, 'MARK', False)['score_thirds'] == -(
                    default_penalty if penalty is None else penalty
                )
                if linked:
                    assert score_question(q, 'MARK', True, linked_prerequisite_met=True)['score_thirds'] == key['marks'] * 3
                    blocked = score_question(q, 'MARK', True, linked_prerequisite_met=False)
                    assert (blocked['outcome'], blocked['score_thirds'], blocked['mark_correct']) == ('not-evaluated', 0, None)
    assert checked == 2435


def test_official_alternatives_survive_backend_snapshot():
    bank = _read_bundled_bank()
    q = bank.by_uid['go:399294']
    assert question_snapshot(q)['answer_alternatives'] == [['A', 'C', 'D'], ['C', 'D']]
    assert question_snapshot(bank.by_uid['go:357428'])['tolerance'] == {'ranges': [[819, 820], [205, 205]]}
