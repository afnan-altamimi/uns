"""Build outlined SVG logo files for UNS Residence.

Shapes the Arabic wordmark with HarfBuzz (correct joining) and converts glyphs
to SVG paths, so the logo renders identically without web fonts.

Usage: python scripts/brand/build_logo.py <node_modules dir> <output dir>
Requires: fonttools, brotli, uharfbuzz.
"""
import sys, io, os
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
import uharfbuzz as hb

NM, OUT = sys.argv[1], sys.argv[2]
OLIVE, SAND, BROWN, IVORY, CHAR = '#424C38', '#CBB99F', '#947455', '#F5F0E6', '#292B26'

def load(path, wght=None):
    f = TTFont(path)
    if wght is not None and 'fvar' in f:
        f = instancer.instantiateVariableFont(f, {'wght': wght})
    buf = io.BytesIO(); f.flavor = None; f.save(buf)
    return f, buf.getvalue()

def shape(path, text, size, wght=None, tracking=0.0):
    """Return (svg path d, width, ascent) for text at font size `size`."""
    font, data = load(path, wght)
    face = hb.Face(data); hbf = hb.Font(face)
    upem = face.upem
    b = hb.Buffer(); b.add_str(text); b.guess_segment_properties()
    hb.shape(hbf, b, {})
    gs = font.getGlyphSet(); order = font.getGlyphOrder()
    scale = size / upem
    x = 0.0; parts = []
    for info, pos in zip(b.glyph_infos, b.glyph_positions):
        pen = SVGPathPen(gs)
        tp = TransformPen(pen, (scale, 0, 0, -scale, x + pos.x_offset * scale, -pos.y_offset * scale))
        gs[order[info.codepoint]].draw(tp)
        d = pen.getCommands()
        if d: parts.append(d)
        x += pos.x_advance * scale + tracking * size
    width = x - tracking * size
    asc = font['hhea'].ascent * scale
    return ' '.join(parts), width

EMBLEM = (
    '<path d="M14 58V29a18 18 0 0 1 36 0v29" fill="none" stroke="{o}" stroke-width="3.6" stroke-linejoin="round"/>'
    '<path d="M24 58V36a8 8 0 0 1 16 0v22z" fill="{s}"/>'
    '<circle cx="32" cy="23.5" r="2.7" fill="{b}"/>'
    '<path d="M8 58h48" stroke="{o}" stroke-width="3.6" stroke-linecap="round"/>'
)

def emblem(o=OLIVE, s=SAND, b=BROWN):
    return EMBLEM.format(o=o, s=s, b=b)

def write(name, svg):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as fh: fh.write(svg)
    print('wrote', name)

kufi = os.path.join(NM, '@fontsource-variable/reem-kufi/files/reem-kufi-arabic-wght-normal.woff2')
plex = os.path.join(NM, '@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-latin-600-normal.woff')

ar_d, ar_w = shape(kufi, 'سكن الأنس', 46, wght=600)
en_d, en_w = shape(plex, 'UNS RESIDENCE', 11.5, tracking=0.32)

def lockup(fg=OLIVE, sub=BROWN, s=SAND, bg=None, fname='logo-horizontal.svg'):
    # Emblem 64x64 at left, wordmark to the right (RTL wordmark reads naturally).
    pad = 8; gap = 14
    text_w = max(ar_w, en_w)
    W = pad + 64 + gap + text_w + pad
    H = 80
    ar_x = pad + 64 + gap + (text_w - ar_w); en_x = pad + 64 + gap + (text_w - en_w)
    g = f'<g transform="translate({pad},8)">{emblem(fg, s, sub)}</g>'
    g += f'<path transform="translate({ar_x:.2f},44)" d="{ar_d}" fill="{fg}"/>'
    g += f'<path transform="translate({en_x:.2f},68)" d="{en_d}" fill="{sub}"/>'
    rect = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}" role="img" aria-label="سكن الأنس — UNS Residence">{rect}{g}</svg>'
    write(fname, svg)

def stacked(fg=OLIVE, sub=BROWN, s=SAND, bg=None, fname='logo-stacked.svg'):
    W = max(ar_w, en_w) + 32; H = 160
    g = f'<g transform="translate({(W-64)/2:.2f},4)">{emblem(fg, s, sub)}</g>'
    g += f'<path transform="translate({(W-ar_w)/2:.2f},120)" d="{ar_d}" fill="{fg}"/>'
    g += f'<path transform="translate({(W-en_w)/2:.2f},148)" d="{en_d}" fill="{sub}"/>'
    rect = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    write(fname, f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W:.0f} {H}" role="img" aria-label="سكن الأنس — UNS Residence">{rect}{g}</svg>')

os.makedirs(OUT, exist_ok=True)
lockup()
lockup(fg=IVORY, sub=SAND, s=BROWN, fname='logo-horizontal-reverse.svg')
stacked()
stacked(fg=IVORY, sub=SAND, s=BROWN, bg=OLIVE, fname='logo-stacked-reverse.svg')
write('emblem.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="UNS">{emblem()}</svg>')
write('favicon.svg', f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="{OLIVE}"/><g transform="translate(6,4) scale(.82)">{emblem(IVORY, BROWN, SAND)}</g></svg>')
