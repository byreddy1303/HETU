import hashlib
import pytest
from fastapi import HTTPException
from app.services.pyq_verification import REVIEW_FIELDS, reviewed_practice_content, practice_manifest, load_practice_reviews
from app.services.pyq_catalog import _read_bundled_bank, build_catalog, question_payload
from app.services.pyq_practice import evaluate_answer, score_question, validate_question_response, PyqAttemptDraft
from tests.test_pyq_catalog import sample_question


def evidence(tmp_path):
    q = sample_question()
    path = tmp_path / 'pyq/images/official/test.webp'
    path.parent.mkdir(parents=True)
    path.write_bytes(b'test-image')
    review = {'id': q['id'], 'status': 'source-verified', 'question': {f: q.get(f) for f in REVIEW_FIELDS},
              'archiveContentSha256': hashlib.sha256(q['html'].encode()).hexdigest(),
              'image': '/pyq/images/official/test.webp', 'imageSha256': hashlib.sha256(path.read_bytes()).hexdigest(),
              'masterNumber': 1, 'width': 200, 'height': 300}
    return q, review, path


def test_requires_exact_review_and_intact_image(tmp_path):
    q, review, image = evidence(tmp_path)
    assert reviewed_practice_content(q, review, tmp_path)
    for field, value in [('answer', 'D'), ('marks', 2), ('html', '<p>Changed</p>'), ('choices', ['A', 'B']), ('type', 'MSQ'), ('number', '2')]:
        changed = {**q, field: value}
        assert reviewed_practice_content(changed, review, tmp_path) is None
    for part in ('a', 'c'):
        assert f'Official question 1{part}' in reviewed_practice_content(
            q, {**review, 'printedNumber': 1, 'printedPart': part}, tmp_path
        )
    for invalid in [
        None, {}, {'status': 'source-verified'}, {**review, 'question': []},
        {**review, 'width': None}, {**review, 'paperOrder': 0},
        {**review, 'printedPart': 'b'}, {**review, 'printedNumber': 1, 'printedPart': 'cc'},
    ]:
        assert reviewed_practice_content(q, invalid, tmp_path) is None
    image.write_bytes(b'corrupt')
    assert reviewed_practice_content(q, review, tmp_path) is None
    image.unlink()
    assert reviewed_practice_content(q, review, tmp_path) is None


def test_missing_or_invalid_review_file_admits_nothing(tmp_path):
    assert load_practice_reviews(tmp_path) == {}
    path = tmp_path / 'practice-verification.json'
    for content in ['broken', 'null', '{}', '{"questions":{}}']:
        path.write_text(content)
        assert load_practice_reviews(tmp_path) == {}


def test_archive_is_preserved_but_cannot_be_submitted(tmp_path):
    q, review, _ = evidence(tmp_path)
    bank = build_catalog(manifest={'bankVersion': 'test'}, questions=[q], conflicting_ids=set())
    archived = bank.questions[0]
    assert question_payload(archived)['html'] == q['html']
    assert question_payload(archived)['practiceReady'] is False
    for decision, selected in [('MARK', 'B'), ('SKIP', None)]:
        with pytest.raises(HTTPException) as exc:
            validate_question_response(archived, PyqAttemptDraft(idempotency_key='review-test', question_uid=q['id'], decision=decision, selected_answer=selected))
        assert exc.value.status_code == 422


def test_every_admitted_paper_has_all_slots_and_marks(monkeypatch):
    monkeypatch.setattr('app.services.pyq_catalog.local_test_bank_path', lambda: None)
    bank = _read_bundled_bank()
    manifest = practice_manifest(bank)
    assert manifest['questionCount'] == 4018
    assert len(manifest['practiceQuestionUids']) == 4018
    assert manifest['firstYear'] == 1990
    assert manifest['lastYear'] == 2026
    papers = {}
    for q in bank.questions:
        if q.practice_ready:
            assert '/pyq/images/official/' in question_payload(q)['html']
            if q.year >= 2022:
                assert f'Official question {question_payload(q)["number"]}' in question_payload(q)['html']
            if q.book_slug == 'gate-cse' and q.year >= 2011:
                papers.setdefault((q.year, q.set_number), []).append(q)
    assert len(papers) == 26
    overlap = next(b for b in manifest['books'] if b['slug'] == 'gate-da-overlap')
    assert overlap['count'] == 89
    assert overlap['answerStatuses'] == {'available': 88, 'marks-to-all': 1}
    book_counts = {b['slug']: b['count'] for b in manifest['books']}
    assert book_counts['cmi-cs-objective'] == 122
    assert book_counts['isro-cs-overlap'] == 40
    assert book_counts['tifr-gs-cs'] == 65
    assert book_counts['iiith-pgee'] == 6
    assert book_counts['gate-it'] == 323
    it_recurrence = question_payload(bank.by_uid['go:3354'])
    assert it_recurrence['answer'] == 'A'
    assert it_recurrence['wrongAnswerPenaltyThirds'] == 1.5
    it_successor = question_payload(bank.by_uid['go:3405'])
    assert it_successor['linkedPrerequisiteUid'] == 'go:3403'
    assert it_successor['wrongAnswerPenaltyThirds'] == 0
    assert not bank.by_uid['go:3284'].practice_ready
    assert sum(q.practice_ready and q.year == 2007 and q.book_slug == 'gate-it' for q in bank.questions) == 58
    triangle_bound = question_payload(bank.by_uid['go:3434'])
    assert (triangle_bound['number'], triangle_bound['answer'], triangle_bound['marks']) == ('3', 'D', 1)
    assert question_payload(bank.by_uid['go:3491'])['answer'] == 'C'
    assert not bank.by_uid['go:3499'].practice_ready
    assert sum(q.practice_ready and q.year == 2006 and q.book_slug == 'gate-it' for q in bank.questions) == 63
    numerical_methods = bank.by_uid['go:3566']
    assert question_payload(numerical_methods)['answer'] == ['B', 'D']
    assert evaluate_answer(numerical_methods, 'B') and evaluate_answer(numerical_methods, 'D')
    assert not evaluate_answer(numerical_methods, ['B', 'D'])
    assert question_payload(bank.by_uid['go:3581'])['answer'] == 'C'
    assert not bank.by_uid['go:3572'].practice_ready
    assert sum(q.practice_ready and q.year == 2005 and q.book_slug == 'gate-it' for q in bank.questions) == 74
    assert sum(q.practice_ready and q.year == 2004 and q.book_slug == 'gate-it' for q in bank.questions) == 68
    harmonic = bank.by_uid['go:3677']
    assert evaluate_answer(harmonic, 'B') and evaluate_answer(harmonic, 'D')
    assert not evaluate_answer(harmonic, ['B', 'D'])
    pda = question_payload(bank.by_uid['go:3683'])
    assert (pda['type'], pda['answer'], pda['marks']) == ('MCQ', 'D', 2)
    assert not bank.by_uid['go:3694'].practice_ready
    traceroute = question_payload(bank.by_uid['go:3772'])
    assert (traceroute['number'], traceroute['answer'], traceroute['topicSlug']) == ('26', 'C', 'network-layer-protocol')
    linked_first = question_payload(bank.by_uid['go:3858'])
    linked_second = question_payload(bank.by_uid['go:3859'])
    assert (linked_first['number'], linked_second['number']) == ('85a', '85b')
    assert linked_second['linkedPrerequisiteUid'] == linked_first['id']
    assert linked_first['wrongAnswerPenaltyThirds'] == 1.5 and linked_second['wrongAnswerPenaltyThirds'] == 0
    slope_successor = question_payload(bank.by_uid['go:3533'])
    assert slope_successor['linkedPrerequisiteUid'] == 'go:3532'
    assert slope_successor['wrongAnswerPenaltyThirds'] == 0
    assert sum(q.practice_ready and q.year == 2006 and q.book_slug == 'gate-cse' for q in bank.questions) == 71
    assert question_payload(bank.by_uid['go:890'])['answer'] == 'B'
    assert not bank.by_uid['go:1826'].practice_ready
    assert not bank.by_uid['go:1829'].practice_ready
    assert sum(q.practice_ready and q.year == 2005 and q.book_slug == 'gate-cse' for q in bank.questions) == 85
    assert question_payload(bank.by_uid['go:1162'])['answer'] == 'C'
    assert question_payload(bank.by_uid['go:1403'])['answer'] == 'B'
    cse_linked = question_payload(bank.by_uid['go:82146'])
    assert cse_linked['number'] == '81b' and cse_linked['linkedPrerequisiteUid'] == 'go:1403'
    assert cse_linked['wrongAnswerPenaltyThirds'] == 0
    assert not bank.by_uid['go:1376'].practice_ready
    linked_solution = question_payload(bank.by_uid['es:gate-in:PdPFjWg3OIBXlImA'])
    assert linked_solution['linkedPrerequisiteUid'] == 'es:gate-in:aL6QGsys1hvAUWcw'
    assert linked_solution['wrongAnswerPenaltyThirds'] == 0
    assert sum(q.practice_ready and q.year == 2007 and q.book_slug == 'gate-cse' for q in bank.questions) == 76
    euclid = question_payload(bank.by_uid['go:1242'])
    assert (euclid['type'], euclid['answer'], euclid['wrongAnswerPenaltyThirds']) == ('MCQ', 'A', 1.5)
    assert question_payload(bank.by_uid['go:1239'])['answer'] == 'D'
    huffman_successor = question_payload(bank.by_uid['go:43513'])
    assert huffman_successor['linkedPrerequisiteUid'] == 'go:1271'
    assert huffman_successor['wrongAnswerPenaltyThirds'] == 0
    assert not bank.by_uid['go:1267'].practice_ready
    assert sum(q.practice_ready and q.year == 2008 and q.book_slug == 'gate-cse' for q in bank.questions) == 73
    assert sum(q.practice_ready and q.year == 2009 and q.book_slug == 'gate-cse' for q in bank.questions) == 57
    assert sum(q.practice_ready and q.year == 2010 and q.book_slug == 'gate-cse' for q in bank.questions) == 64
    assert sum(q.practice_ready and q.year == 2001 and q.book_slug == 'gate-cse' for q in bank.questions) == 44
    refiled = question_payload(bank.by_uid['es:gate-cse:Wq4bvmwOGBzGdJis'])
    assert (refiled['bookSlug'], refiled['paperLabel'], refiled['number']) == ('gate-cross-math', 'GATE CE 2001', '1.2')
    assert (refiled['answer'], refiled['marks'], refiled['wrongAnswerPenaltyThirds']) == ('A', 1, 0)
    relocation = question_payload(bank.by_uid['es:gate-cse:QLXk6o3rDR5I8HYS'])
    assert (relocation['number'], relocation['answer'], relocation['practiceReady']) == ('1.17', 'C', True)
    assert not bank.by_uid['es:gate-cse:dz6IpID2jG8YtJBH'].practice_ready
    assert sum(q.practice_ready and q.year == 2002 and q.book_slug == 'gate-cse' for q in bank.questions) == 46
    recurrence = question_payload(bank.by_uid['go:807'])
    assert (recurrence['number'], recurrence['answer'], recurrence['marks']) == ('1.3', 'B', 1)
    waveform = question_payload(bank.by_uid['es:gate-ece:f8CmXrXkoDwTh8GC'])
    assert (waveform['number'], waveform['answer'], waveform['wrongAnswerPenaltyThirds']) == ('2.9', 'B', 1.5)
    assert not bank.by_uid['go:865'].practice_ready
    assert sum(q.practice_ready and q.year == 2003 and q.book_slug == 'gate-cse' for q in bank.questions) == 81
    insertion_sort = next(q for q in bank.questions if q.book_slug == 'gate-cse' and q.year == 2003
                          and q.practice_number == '62')
    assert (insertion_sort.question_type, insertion_sort.answer) == ('MCQ', 'D')
    assert sum(q.practice_ready and q.year == 2004 and q.book_slug == 'gate-cse' for q in bank.questions) == 86
    alternate = question_payload(bank.by_uid['go:1020'])
    assert alternate['answer'] == 'D' and alternate['sourceUrl'].endswith('/GATE2004.pdf')
    assert not bank.by_uid['go:1011'].practice_ready
    determinant = question_payload(bank.by_uid['es:gate-me:IqPbiLWeg50SFOFM'])
    assert (determinant['number'], determinant['type'], determinant['answer'], determinant['marks']) == ('36', 'MCQ', 'A', 2)
    assert not bank.by_uid['es:gate-ece:q1vzhKkRnjPtk5NA'].practice_ready
    assert book_counts['gate-cross-math'] + book_counts['gate-cross-digital'] == 630
    ee_matrix = bank.by_uid['es:gate-ee:C0GxK2gdOWzw3qhw']
    assert question_payload(ee_matrix)['answer'] == ['A', 'C']
    assert evaluate_answer(ee_matrix, 'A') and evaluate_answer(ee_matrix, 'C')
    assert not evaluate_answer(ee_matrix, ['A', 'C'])
    ee_power = bank.by_uid['es:gate-ee:ixMugx00S403ppNf']
    assert ee_power.linked_prerequisite_uid == ee_matrix.question_uid
    assert score_question(ee_power, 'MARK', False)['score_thirds'] == 0
    assert score_question(ee_power, 'MARK', True, linked_prerequisite_met=False)['outcome'] == 'not-evaluated'
    rank = question_payload(bank.by_uid['es:gate-ee:Z0zcDTbQvMwOgyCo'])
    assert (rank['paperLabel'], rank['number'], rank['answer']) == ('GATE PI 2007', '26', 'A')
    assert rank['marks'] == 2 and rank['wrongAnswerPenaltyThirds'] == 1.5
    ee_map = question_payload(bank.by_uid['es:gate-ee:vgsIvoRB9W4MTTi0'])
    assert ee_map['answer'] == 'B' and ee_map['number'] == '52'
    ee_circuit = question_payload(bank.by_uid['es:gate-ee:VLvXDGGR1VOLbX2O'])
    assert ee_circuit['number'] == '53' and ee_circuit['wrongAnswerPenaltyThirds'] == 0
    assert ee_circuit['linkedPrerequisiteUid'] == 'es:gate-ee:vgsIvoRB9W4MTTi0'
    ce_skew = question_payload(bank.by_uid['es:gate-ce:Qyt5QugzmndBVGDN'])
    assert ce_skew['answer'] == 'A' and ce_skew['number'] == '1'
    ce_pivots = question_payload(bank.by_uid['es:gate-ce:4nh0MU760qxWNcpm'])
    assert ce_pivots['answer'] == 'A' and ce_pivots['marks'] == 2
    density = question_payload(bank.by_uid['es:gate-in:yRodOyspmniS8sgJ'])
    assert density['paperLabel'] == 'GATE ECE 2008' and density['number'] == '29'
    assert density['marks'] == 2 and density['wrongAnswerPenaltyThirds'] == 1.5
    gram_matrix = question_payload(bank.by_uid['es:gate-ee:Y8DVHFXDEC90xoxN'])
    assert gram_matrix['marks'] == 1 and gram_matrix['wrongAnswerPenaltyThirds'] == 0.75
    for excluded in ('4', '12', '23', '28', '46'):
        assert not bank.by_uid[f'isro-cs:2023:{excluded}'].practice_ready
    for questions in papers.values():
        assert len(questions) == 65
        assert sum(q.marks for q in questions) == 100
    assert sum(q.practice_ready and q.answer_status == 'available' for q in bank.questions) == 4005
