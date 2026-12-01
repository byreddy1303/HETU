#!/usr/bin/env python3
"""Verify approved practice content. Optional --pdf-dir/--render-dir reproduces source crops.

Rendering requires PyMuPDF and Pillow. It writes only to --render-dir; changing an
approved image, key, or mark requires a new review, never automatic re-approval.
"""
from __future__ import annotations
import argparse
import hashlib
import json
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
    evidence = json.loads((ROOT / 'references/pyq-official-keys/2019-2026.json').read_text())
    keys = {r['id']: (p, r) for p in evidence['papers'] for r in p['rows']}
    reviews = json.loads((ROOT / 'public/pyq/practice-verification.json').read_text())['questions']
    layouts = json.loads((ROOT / 'references/pyq-source-layouts.json').read_text())
    by_id = {q['id']: q for q in layouts['records']}
    topic_corrections = json.loads((ROOT / 'references/pyq-practice-topic-corrections.json').read_text())
    assert len(reviews) == len({r['id'] for r in reviews}) == len(keys) == 780
    documents = {}
    for review in reviews:
        uid = review['id']; q = questions[uid]; layout = by_id[uid]; paper, key = keys[uid]
        assert reviewed_practice_content(q, review, ROOT / 'public'), f'Unverified content: {uid}'
        assert review['archiveContentSha256'] == key['contentSha256'], uid
        assert q['marks'] == key['marks'] and review['masterNumber'] == key['number'], uid
        assert layout['paperUrl'] == paper['questionPaperUrl'], uid
        assert all(review[k] == layout[k] for k in ('image', 'imageSha256', 'width', 'height', 'paperSha256')), uid
        assert review['question'] == {f: q.get(f) for f in REVIEW_FIELDS}, uid
        if correction := topic_corrections.get(uid):
            assert q['subjectSlug'] == correction['subjectSlug'], uid
            assert q['topicSlug'] == correction['topicSlug'], uid
        if args.pdf_dir:
            year, set_number = layout['year'], layout['set']
            name = f'{year}-CS{set_number}-paper.pdf' if year >= 2024 else f'{year}-paper.pdf'
            path = args.pdf_dir / name
            if name not in documents:
                assert digest(path) == layout['paperSha256'], f'Changed source PDF: {name}'
                if args.render_dir:
                    import pymupdf
                    documents[name] = pymupdf.open(path)
                else:
                    documents[name] = None
            if args.render_dir:
                from PIL import Image, ImageOps
                pieces = []
                for part in layout['parts']:
                    page = documents[name][part['page']-1]
                    if year not in (2019, 2021):
                        page.get_text('dict')  # Match font initialization used during source review.
                    pix = page.get_pixmap(
                        matrix=pymupdf.Matrix(layouts['renderScale'], layouts['renderScale']),
                        clip=pymupdf.Rect(part['box']), alpha=False)
                    im = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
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
    print(json.dumps({'verifiedQuestions': len(reviews), 'officialPapers': len(evidence['papers']),
                      'ordinaryQuestions': sum(r['question']['answerStatus'] == 'available' for r in reviews),
                      'officialBonusQuestions': sum(r['question']['answerStatus'] == 'marks-to-all' for r in reviews),
                      'topicCorrections': len(topic_corrections),
                      'uncheckedArchiveQuestions': len(questions)-len(reviews), 'errors': 0}))


if __name__ == '__main__':
    main()
