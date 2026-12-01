"""Generate Ember & Hue logo SVGs (Pixel Ember C · Ember | Hue split)."""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONTS = sys.argv[1]
OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

# ---- mark -------------------------------------------------------------
ROWS = {0: [3], 1: [3, 4], 2: [2, 3, 4], 3: [1, 2, 3, 4, 5], 4: list(range(7)), 5: list(range(7)), 6: [1, 2, 3, 4, 5]}
L = {2: "#F6B042", 3: "#F29A3E", 4: "#E8743B", 5: "#D25A2C", 6: "#A3421A"}
R = {1: "#C6BEFC", 2: "#B3A8FA", 3: "#A194F8", 4: "#8B7CF6", 5: "#6F5FE8", 6: "#5241C4"}
C = {0: "#FFE7B0", 1: "#FFD27A", 2: "#FBC260", 3: "#F6B042", 4: "#F6B042", 5: "#F29A3E", 6: "#E8843B"}
CELLS = [(r, c) for r, cs in ROWS.items() for c in cs]


def mark(ox=0, oy=0, s=1.0, mono=None):
    """Return SVG elements for the mark at offset, scale (mark box = 98*s)."""
    out = []
    for r, c in CELLS:
        x, y = ox + (c * 14 + 1) * s, oy + (r * 14 + 1) * s
        if mono is None:
            col = C[r] if c == 3 else (L[r] if c < 3 else R[r])
            out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{12*s:.2f}" height="{12*s:.2f}" rx="{3*s:.2f}" fill="{col}"/>')
        elif c > 3:  # outlined "hue" half keeps the split in one colour
            sw = 1.8 * s
            out.append(f'<rect x="{x+0.9*s:.2f}" y="{y+0.9*s:.2f}" width="{10.2*s:.2f}" height="{10.2*s:.2f}" rx="{2.4*s:.2f}" fill="none" stroke="{mono}" stroke-width="{sw:.2f}"/>')
        else:
            out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{12*s:.2f}" height="{12*s:.2f}" rx="{3*s:.2f}" fill="{mono}"/>')
    return "\n".join(out)


# ---- wordmark as outlines --------------------------------------------
fonts = {w: TTFont(os.path.join(FONTS, f"Geist-{w}.ttf")) for w in (300, 500)}


def text_paths(runs, x, baseline, size, tracking=-0.035):
    """runs: [(text, weight, colour)]. Returns (svg, end_x)."""
    out = []
    for text, w, col in runs:
        f = fonts[w]
        upm = f["head"].unitsPerEm
        gs = f.getGlyphSet()
        cmap = f.getBestCmap()
        k = size / upm
        d = []
        for ch in text:
            g = cmap[ord(ch)]
            pen = SVGPathPen(gs)
            gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x, baseline)))
            if pen.getCommands():
                d.append(pen.getCommands())
            x += gs[g].width * k + tracking * size
        if d:
            out.append(f'<path fill="{col}" d="{" ".join(d)}"/>')
    return "\n".join(out), x - tracking * size


def cap_h(w=500):
    f = fonts[w]
    return f["OS/2"].sCapHeight / f["head"].unitsPerEm


def runs_for(theme):
    if theme == "dark":
        return [("Ember", 500, "#F29A3E"), (" ", 500, "none"), ("&", 300, "#F6B042"), (" ", 500, "none"), ("Hue", 500, "#A99CFA")]
    if theme == "white":
        return [("Ember & Hue", 500, "#FFFFFF")]
    if theme == "black":
        return [("Ember & Hue", 500, "#141318")]
    return [("Ember", 500, "#141318"), (" ", 500, "none"), ("&", 300, "#D25A2C"), (" ", 500, "none"), ("Hue", 500, "#141318")]


def svg(w, h, body, bg=None, title="Ember & Hue"):
    bgr = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title.replace('&', '&amp;')}">'
            f'<title>{title.replace('&', '&amp;')}</title>\n{bgr}\n{body}\n</svg>\n')


def write(name, content):
    with open(os.path.join(OUT, name), "w") as fh:
        fh.write(content)


# marks
write("mark.svg", svg(98, 98, mark(), title="Ember & Hue mark"))
write("mark-mono-black.svg", svg(98, 98, mark(mono="#141318"), title="Ember & Hue mark"))
write("mark-mono-white.svg", svg(98, 98, mark(mono="#FFFFFF"), title="Ember & Hue mark"))

# horizontal lockup: mark 98 tall, text size so cap height ≈ 0.5 mark
SIZE = 98 * 0.5 / cap_h()
GAP = 30
PAD = 0
for theme, bg in (("light", None), ("dark", None), ("black", None), ("white", None)):
    mono = {"black": "#141318", "white": "#FFFFFF"}.get(theme)
    base = 49 + 98 * 0.25  # centre cap height on the mark
    txt, endx = text_paths(runs_for(theme), 98 + GAP, base, SIZE)
    body = mark(mono=mono) + "\n" + txt
    write(f"logo-horizontal-{theme}.svg", svg(endx + 2, 98, body))

# stacked lockup
for theme in ("light", "dark", "black", "white"):
    mono = {"black": "#141318", "white": "#FFFFFF"}.get(theme)
    size = SIZE * 0.58
    _, tw = text_paths(runs_for(theme), 0, 0, size)
    W = max(tw, 98)
    mx = (W - 98) / 2
    base = 98 + 26 + size * cap_h()
    txt, _ = text_paths(runs_for(theme), (W - tw) / 2, base, size)
    write(f"logo-stacked-{theme}.svg", svg(W, base + 2, mark(mx, 0, mono=mono) + "\n" + txt))

# favicon / app icon tile (dark rounded square, mark inset)
tile = f'<rect width="128" height="128" rx="28" fill="#141318"/>' + mark(19, 19, 90 / 98)
write("app-icon.svg", svg(128, 128, tile, title="Ember & Hue"))
write("favicon.svg", svg(98, 98, mark(), title="Ember & Hue"))
print("ok", sorted(os.listdir(OUT)))
