"""Remove the answer typography from the checked TIFR solution PDFs."""
from __future__ import annotations

import re

import pymupdf


# The checked files are TeX PDFs. The authors used different embedded faces
# for the correct choice, including its label, and appended a check mark.
REGULAR_FONTS = {
    2022: {'F33': 'F30', 'F82': 'F83', 'F84': 'F30'},
    2023: {'F33': 'F30'},
    2024: {'F33': 'F30'},
    2025: {'F43': 'F38'},
    2026: {'F39': 'F38'},
}
NUMBER = rb'-?\d+(?:\.\d+)?'
STRING = rb'\((?:\\.|[^()\\])*\)'
TEXT_COMMANDS = re.compile(
    rb'(?<!\w)(?P<boundary>BT|ET)(?!\w)'
    rb'|/(?P<font>F\d+)\s+(?P<size>' + NUMBER + rb')\s+Tf'
    rb'|(?P<x>' + NUMBER + rb')\s+(?P<y>' + NUMBER + rb')\s+Td'
    rb'|\[(?P<runs>(?:' + STRING + rb'|\s|' + NUMBER + rb')*)\]\s*TJ',
    re.S,
)
RUNS = re.compile(rb'(' + STRING + rb')|(' + NUMBER + rb')', re.S)
ESCAPED_BYTE = re.compile(rb'\\([0-7]{1,3}|.)', re.S)


def pdf_widths(document, xref):
    first = int(document.xref_get_key(xref, 'FirstChar')[1])
    kind, widths = document.xref_get_key(xref, 'Widths')
    if kind == 'xref':
        widths = document.xref_object(int(widths.split()[0]))
    kind, matrix = document.xref_get_key(xref, 'FontMatrix')
    scale = float(matrix[1:].split()[0]) if kind == 'array' else .001
    return {code: float(width) * scale for code, width in enumerate(
        re.findall(r'-?\d+(?:\.\d+)?', widths), first
    )}


def decode_pdf_byte(match):
    code = match[1]
    if code.isdigit():
        return bytes([int(code, 8)])
    return {b'n': b'\n', b'r': b'\r', b't': b'\t', b'b': b'\b', b'f': b'\f'}.get(code, code)


def regularize_choices(document, page, year, regions):
    font_ids = {item[4]: item[0] for item in page.get_fonts()}
    fonts = {bold: regular for bold, regular in REGULAR_FONTS[year].items()
             if bold in font_ids and regular in font_ids}
    widths = {name: pdf_widths(document, font_ids[name])
              for name in set(fonts) | set(fonts.values())}

    for xref in page.get_contents():
        stream = document.xref_stream(xref)
        x = y = offset = advance_change = 0.
        original_font = rendered_font = None
        size = 0.
        pieces = []
        end = 0
        for command in TEXT_COMMANDS.finditer(stream):
            original = replacement = command[0]
            if command['boundary']:
                x = y = offset = advance_change = 0.
            elif command['font']:
                original_font = rendered_font = command['font'].decode()
                size = float(command['size'])
            elif command['x']:
                dx, dy = float(command['x']), float(command['y'])
                x += dx
                y += dy
                inside_choices = (x, page.rect.height - y) in regions
                # Keep TeX's line breaks and displayed math anchors. Reflow
                # within each line to account for the narrower regular glyphs.
                new_offset = offset + advance_change if inside_choices and abs(dy) <= 8 else 0.
                if abs(new_offset - offset) > .001:
                    replacement = f'{dx + new_offset - offset:.4f} {dy:g} Td'.encode()
                offset, advance_change = new_offset, 0.
            elif command['runs'] is not None and original_font:
                inside_choices = (x, page.rect.height - y) in regions
                font = fonts.get(original_font, original_font) if inside_choices else original_font
                prefix = b''
                if font != rendered_font:
                    prefix = f'/{font} {size:g} Tf '.encode()
                    rendered_font = font
                replacement = prefix + original
                if font != original_font:
                    normalized_runs = []
                    for run in RUNS.finditer(command['runs']):
                        if run[1] is not None:
                            codes = ESCAPED_BYTE.sub(decode_pdf_byte, run[1][1:-1])
                            advance_change += size * sum(
                                widths[font].get(code, 0) - widths[original_font].get(code, 0) for code in codes
                            )
                            normalized_runs.append(run[0])
                        else:
                            adjust = float(run[2])
                            # TeX's word spaces are wider in the bold face.
                            regular = adjust * .87 if -900 < adjust < -200 else adjust
                            advance_change += size * (adjust - regular) / 1000
                            normalized_runs.append(f'{regular:.4f}'.encode())
                    replacement = prefix + b'[' + b' '.join(normalized_runs) + b']TJ'
            if replacement != original:
                pieces.extend((stream[end:command.start()], replacement))
                end = command.end()
        if pieces:
            document.update_stream(xref, b''.join((*pieces, stream[end:])))


class ChoiceRegions:
    def __init__(self, rectangles):
        self.rectangles = rectangles

    def __contains__(self, point):
        x, y = point
        return any(x0 <= x <= x1 and y0 <= y <= y1 for x0, y0, x1, y1 in self.rectangles)


def glyphs(page, box):
    return [char for block in page.get_text('rawdict', clip=pymupdf.Rect(box))['blocks']
            for line in block.get('lines', []) for span in line['spans']
            for char in span['chars'] if not char['c'].isspace()]


def is_answer_mark(chars, index):
    # Some booklets append a period after the answer annotation.
    char = chars[index]['c']
    return char == '✓' or (char == '.' and index > 0 and chars[index-1]['c'] == '✓')


def prepare_tifr_document(document, original, year, records):
    from collections import defaultdict

    by_page = defaultdict(list)
    for record in records:
        for part in record['parts']:
            by_page[part['page'] - 1].append(part)

    for page_index, parts in by_page.items():
        page = document[page_index]
        source_page = original[page_index]
        regularize_choices(document, page, year, ChoiceRegions([
            (part['box'][0] - 1, part['choiceTop'], part['box'][2] + 1, part['box'][3] + 1)
            for part in parts if 'choiceTop' in part
        ]))
        for part in parts:
            chars = glyphs(page, part['box'])
            for index, char in enumerate(chars):
                if is_answer_mark(chars, index):
                    x0, y0, x1, y1 = char['bbox']
                    x, y = (x0 + x1) / 2, (y0 + y1) / 2
                    page.add_redact_annot(pymupdf.Rect(x-.1, y-.1, x+.1, y+.1), fill=False, cross_out=False)
        if page.first_annot:
            page.apply_redactions(images=0, graphics=0)
        for part in parts:
            source = glyphs(source_page, part['box'])
            expected = [char['c'] for index, char in enumerate(source) if not is_answer_mark(source, index)]
            assert [char['c'] for char in glyphs(page, part['box'])] == expected, (year, part)


def close_option_gap(image, pixmap, scale, box):
    """Join two text runs separated by an empty gap at a display-math anchor."""
    x0, y0, x1, y1 = [round(value * scale) for value in box]
    left, right = x0 - pixmap.x, x1 - pixmap.x
    top, bottom = y0 - pixmap.y, y1 - pixmap.y
    assert 0 <= left < right < image.width and 0 <= top < bottom <= image.height
    assert image.crop((left, top, right, bottom)).getextrema() == ((255, 255),) * 3
    suffix = image.crop((right, top, image.width, bottom))
    image.paste('white', (left, top, image.width, bottom))
    image.paste(suffix, (left, top))
