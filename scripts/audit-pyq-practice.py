#!/usr/bin/env python3
"""Verify approved practice content. Optional --pdf-dir/--render-dir reproduces source crops.

Rendering requires PyMuPDF and Pillow. It writes only to --render-dir; changing an
approved image, key, or mark requires a new review, never automatic re-approval.
"""
from __future__ import annotations
import argparse
from collections import Counter, defaultdict
from contextlib import nullcontext
import hashlib
import json
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'backends/python'))
from app.services.pyq_verification import REVIEW_FIELDS, reviewed_practice_content


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--pdf-dir', type=Path)
    parser.add_argument('--render-dir', type=Path)
    args = parser.parse_args()
    if args.render_dir and not args.pdf_dir:
        parser.error('--render-dir requires --pdf-dir')
    manifest = json.loads((ROOT / 'public/pyq/manifest.json').read_text())
    questions = {q['id']: q for s in manifest['subjects']
                 for q in json.loads((ROOT / 'public' / s['file'].lstrip('/')).read_text())['questions']}
    evidence = json.loads((ROOT / 'references/pyq-official-keys/reviewed.json').read_text())
    independent = json.loads((ROOT / 'references/pyq-independent-keys.json').read_text())
    papers = evidence['papers'] + independent['papers']
    independent_keys = {r['id'] for p in independent['papers'] for r in p['rows']}
    withheld = {r['id']: (p, r) for p in independent['papers'] for r in p.get('withheld', [])}
    keys = {r['id']: (p, r) for p in papers for r in p['rows']}
    assert len(withheld) == sum(len(p.get('withheld', [])) for p in independent['papers'])
    reviews = json.loads((ROOT / 'public/pyq/practice-verification.json').read_text())['questions']
    layouts = json.loads((ROOT / 'references/pyq-source-layouts.json').read_text())
    by_id = {q['id']: q for q in layouts['records']}
    topic_corrections = json.loads((ROOT / 'references/pyq-practice-topic-corrections.json').read_text())
    assert len(reviews) == len({r['id'] for r in reviews}) == len(keys) == len(by_id)
    assert len(keys) == sum(len(p['rows']) for p in papers) == len(layouts['records'])
    assert len({r['image'] for r in reviews}) == len(reviews)
    excluded_rows = evidence.get('excludedQuestions', [])
    excluded = {row['id'] for row in excluded_rows}
    assert len(excluded) == len(excluded_rows) and not excluded.intersection(keys)
    for row in excluded_rows:
        question = questions[row['id']]
        assert question['bookSlug'] != 'go-classes-coa'
        assert str(row['number']) == question['number']
        assert row['sourceUrl'].startswith('https://') and row['reason']
    test_series = {uid for uid, q in questions.items() if q['bookSlug'] == 'go-classes-coa'}
    assert not test_series.intersection(keys)
    pending = set(questions) - keys.keys() - excluded - test_series
    assert withheld.keys() <= pending
    awaiting_review = pending - withheld.keys()
    for uid, (paper, row) in withheld.items():
        question = questions[uid]
        assert row.get('reason'), uid
        if row.get('number') is None:
            assert row.get('supportingSourceUrl', '').startswith('https://'), uid
            if row.get('sourceMatch') == 'unmatched':
                assert row.get('archiveNumber') == question['number'] and not row.get('duplicateOf'), uid
                assert 'questionPage' not in row and 'marks' not in row, uid
            else:
                assert paper.get('coverage') == 'archived-subset' and row.get('duplicateOf') in questions, uid
        else:
            assert row.get('questionPage'), uid
        assert question['year'] == paper['year'] and question['bookSlug'] == paper['bookSlug'], uid
    paper_orders = defaultdict(list)

    def paper_slot(number, part=None):
        return number, part if part and 'a' <= part <= 'z' and len(part) == 1 else ''

    cse_paper_sizes = {(p['year'], p['set']): p.get('questionCount', 65)
                       for p in papers if p.get('bookSlug', 'gate-cse') == 'gate-cse'}
    partial_cse_papers = set()
    for paper in independent['papers']:
        if paper.get('coverage') != 'archived-subset':
            continue
        book = paper.get('bookSlug', 'gate-cse')
        year, set_number = paper['year'], paper['set']
        archived = {q['id'] for q in questions.values()
                    if (q['bookSlug'], q['year'], q['set']) == (book, year, set_number)}
        reviewed = {r['id'] for r in paper['rows'] + paper.get('withheld', [])}
        assert archived == reviewed, (book, year, set_number)
        if book == 'gate-cse':
            partial_cse_papers.add((year, set_number))
    documents = {}
    # Reproduce embedded source images in the original render order.
    render_order = sorted(
        reviews, key=lambda r: (r['year'], r['set'] or 0, r.get('paperOrder', r['masterNumber']))
    ) if args.render_dir else reviews
    for review in render_order:
        uid = review['id']; q = questions[uid]; layout = by_id[uid]; paper, key = keys[uid]
        book_slug = paper.get('bookSlug', 'gate-cse')
        assert all(row.get('bookSlug', 'gate-cse') == book_slug for row in (q, layout, review)), uid
        assert reviewed_practice_content(q, review, ROOT / 'public'), f'Unverified content: {uid}'
        assert review['archiveContentSha256'] == key['contentSha256'], uid
        assert q['marks'] == key['marks'] and review['masterNumber'] == key['number'], uid
        question_paper = key.get('questionPaper', {'url': paper['questionPaperUrl'],
                                                   'sha256': paper.get('questionPaperSha256')})
        assert layout['paperUrl'] == review['paperUrl'] == question_paper['url'], uid
        if uid in independent_keys:
            source = q['answerSource']
            assert source == review['answerSource'], uid
            assert source['kind'] == 'independent_paper_review' and source['reviewed_key'] == key['key'], uid
            assert source['marks'] == key['marks'] and source['question_paper_page'] == key['questionPage'], uid
            assert (source['pdf_sha256'] == question_paper['sha256'] == layout['paperSha256']
                    and source['pdf'] == question_paper['url']), uid
            assert source['grading_note'] == key['gradingNote'], uid
        assert all(review[k] == layout[k] for k in ('image', 'imageSha256', 'width', 'height', 'paperSha256')), uid
        for field in ('printedNumber', 'paperOrder', 'clarification', 'linkedPrerequisiteUid', 'wrongAnswerPenaltyThirds'):
            assert review.get(field) == layout.get(field), (uid, field)
        if 'printedNumber' in review:
            assert review['printedNumber'] == key['printedNumber'], uid
        assert review.get('printedPart') == layout.get('printedPart') == key.get('printedPart'), uid
        assert review.get('clarification') == key.get('clarification'), uid
        assert review.get('linkedPrerequisiteUid') == key.get('linkedPrerequisiteUid'), uid
        assert review.get('wrongAnswerPenaltyThirds') == key.get('wrongAnswerPenaltyThirds'), uid
        if prerequisite := key.get('linkedPrerequisiteUid'):
            first_paper, first_key = keys[prerequisite]
            first_layout = by_id[prerequisite]
            assert first_paper is paper and first_layout['paperOrder'] + 1 == layout['paperOrder'], uid
            assert first_key['type'] == key['type'] == 'MCQ' and first_key['key'] != 'MTA', uid
            assert not first_key.get('linkedPrerequisiteUid'), uid
        assert layout.get('sourcePaperCode') == paper.get('sourcePaperCode'), uid
        paper_orders[(book_slug, paper['year'], paper['set'], paper.get('sourcePaperCode'))].append(paper_slot(review.get('paperOrder', key['number']), review.get('printedPart')))
        assert review['question'] == {f: q.get(f) for f in REVIEW_FIELDS}, uid
        if correction := topic_corrections.get(uid):
            assert q['subjectSlug'] == correction['subjectSlug'], uid
            assert q['topicSlug'] == correction['topicSlug'], uid
        if args.pdf_dir:
            year, set_number = layout['year'], layout['set']
            name = layout.get('paperFile') or (
                f'{year}-CS{set_number}-paper.pdf' if year >= 2024 else f'{year}-paper.pdf'
            )
            path = args.pdf_dir / name
            # The 2017 branch PDFs reuse watermark images across pages. A fresh
            # document per crop makes their rendering independent of page order.
            reopen_for_crop = year == 2017 and bool(layout.get('sourcePaperCode'))
            if name not in documents:
                assert digest(path) == layout['paperSha256'], f'Changed source PDF: {name}'
                if args.render_dir and not reopen_for_crop:
                    import pymupdf
                    documents[name] = pymupdf.open(path)
                    if book_slug == 'tifr-gs-cs':
                        from pyq_tifr_render import prepare_tifr_document

                        source_records = [r for r in layouts['records'] if r.get('paperFile') == name]
                        with pymupdf.open(path) as original:
                            prepare_tifr_document(documents[name], original, year, source_records)
                    if year == 2017:
                        for page in list(documents[name])[1:]:
                            page.get_text('dict')
                else:
                    documents[name] = None
            if args.render_dir:
                from PIL import Image, ImageDraw, ImageOps
                pieces = []
                import pymupdf
                source_document = pymupdf.open(path) if reopen_for_crop else nullcontext(documents[name])
                with source_document as document:
                    for part in layout['parts']:
                        page = document[part['page']-1]
                        if year not in (2019, 2021) or layout.get('sourcePaperCode'):
                            page.get_text('dict')  # Match font initialization used during source review.
                        pix = page.get_pixmap(
                            matrix=pymupdf.Matrix(layouts['renderScale'], layouts['renderScale']),
                            clip=pymupdf.Rect(part['box']), alpha=False)
                        im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
                        scale = layouts['renderScale']
                        for x0, y0, x1, y1 in part.get('maskedPageHeaders', []):
                            ImageDraw.Draw(im).rectangle(
                                (math.floor(x0 * scale) - pix.x, math.floor(y0 * scale) - pix.y,
                                 math.ceil(x1 * scale) - pix.x - 1, math.ceil(y1 * scale) - pix.y - 1),
                                fill='white',
                            )
                        if polygon := part.get('inkBoundary'):
                            # The scanned page is skewed enough for adjacent
                            # option lines to overlap in a rectangular crop.
                            mask = Image.new('L', im.size)
                            ImageDraw.Draw(mask).polygon(
                                [(round(x * scale) - pix.x, round(y * scale) - pix.y) for x, y in polygon],
                                fill=255,
                            )
                            im = Image.composite(im, Image.new('RGB', im.size, 'white'), mask)
                        if gap := part.get('closeOptionGap'):
                            assert book_slug == 'tifr-gs-cs', uid
                            from pyq_tifr_render import close_option_gap

                            close_option_gap(im, pix, layouts['renderScale'], gap)
                        bbox = im.convert('L').point(lambda v: 255 if v < 240 else 0).getbbox()
                        assert bbox is not None, uid
                        pieces.append(ImageOps.expand(im.crop(bbox), border=12, fill='white'))
                combined = Image.new('RGB', (max(p.width for p in pieces), sum(p.height for p in pieces)+16*(len(pieces)-1)), 'white')
                offset = 0
                for im in pieces:
                    combined.paste(im, (0, offset)); offset += im.height + 16
                args.render_dir.mkdir(parents=True, exist_ok=True)
                target = args.render_dir / Path(layout['image']).name
                combined.save(target, 'WEBP', lossless=True)
                assert digest(target) == review['imageSha256'], f'Render differs: {uid}'
    for paper, row in withheld.values():
        duplicate_of = row.get('duplicateOf')
        canonical = keys.get(duplicate_of) or withheld.get(duplicate_of)
        if canonical and canonical[0] is paper:
            other = canonical[1]
            assert not other.get('duplicateOf'), row['id']
            assert paper_slot(other['number'], other.get('printedPart')) == paper_slot(
                row['number'], row.get('printedPart')), row['id']
        elif row.get('number') is not None:
            slot = paper_slot(row['number'], row.get('printedPart'))
            paper_orders[(paper['bookSlug'], paper['year'], paper['set'], paper.get('sourcePaperCode'))].append(slot)
    for paper, order in paper_orders.items():
        max_slot = cse_paper_sizes[(paper[1], paper[2])] if paper[0] == 'gate-cse' else 100
        assert len(order) == len(set(order)) and all(1 <= n <= max_slot for n, _ in order), paper
        if paper[0] == 'gate-cse' and paper[1:3] not in partial_cse_papers:
            assert sorted(n for n, _ in order) == list(range(1, max_slot + 1)), f'Invalid question order: {paper}'
    print(json.dumps({'verifiedQuestions': len(reviews),
                      'officialCsePapers': sum(p.get('bookSlug', 'gate-cse') == 'gate-cse' for p in evidence['papers']),
                      'independentlyVerifiedQuestions': len(independent_keys),
                      'reviewedSupplementalQuestions': sum(r.get('bookSlug', 'gate-cse') != 'gate-cse' for r in reviews),
                      'withheldAfterSourceReview': len(withheld),
                      'awaitingSourceReview': len(awaiting_review),
                      'ordinaryQuestions': sum(r['question']['answerStatus'] == 'available' for r in reviews),
                      'officialBonusQuestions': sum(r['question']['answerStatus'] == 'marks-to-all' for r in reviews),
                      'topicCorrections': len(topic_corrections),
                      'uncheckedArchiveQuestions': len(pending), 'officiallyExcludedQuestions': len(excluded),
                      'outOfScopeTestSeriesQuestions': len(test_series),
                      'uncheckedByBook': dict(sorted(Counter(questions[uid]['bookSlug'] for uid in pending).items())),
                      'errors': 0}))


if __name__ == '__main__':
    main()
