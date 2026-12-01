"""Generate Ember & Hue logo SVGs for the three Pixel Ember variants.

usage: python3 build_logo.py <fonts-dir> <out-dir> <variant>
variant: split (primary, "Ember | Hue"), dots (A · Dot Matrix), sparks (B · Rising Sparks)
Needs fonttools and these TTFs in <fonts-dir>:
  Geist-300/500, Sora-300/400, SpaceGrotesk-500 (from Google Fonts).
"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONTS, OUT, VARIANT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)

COAL, WHITE = "#141318", "#FFFFFF"


# ---- marks -------------------------------------------------------------
# Each mark: (width, height, draw(ox, oy, s, mono) -> svg elements)

def split_mark():
    rows = {0: [3], 1: [3, 4], 2: [2, 3, 4], 3: [1, 2, 3, 4, 5], 4: list(range(7)), 5: list(range(7)), 6: [1, 2, 3, 4, 5]}
    L = {2: "#F6B042", 3: "#F29A3E", 4: "#E8743B", 5: "#D25A2C", 6: "#A3421A"}
    R = {1: "#C6BEFC", 2: "#B3A8FA", 3: "#A194F8", 4: "#8B7CF6", 5: "#6F5FE8", 6: "#5241C4"}
    C = {0: "#FFE7B0", 1: "#FFD27A", 2: "#FBC260", 3: "#F6B042", 4: "#F6B042", 5: "#F29A3E", 6: "#E8843B"}

    def draw(ox=0, oy=0, s=1.0, mono=None):
        out = []
        for r, cs in rows.items():
            for c in cs:
                x, y = ox + (c * 14 + 1) * s, oy + (r * 14 + 1) * s
                if mono is None:
                    col = C[r] if c == 3 else (L[r] if c < 3 else R[r])
                    out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{12*s:.2f}" height="{12*s:.2f}" rx="{3*s:.2f}" fill="{col}"/>')
                elif c > 3:  # outlined "hue" half keeps the split in one colour
                    out.append(f'<rect x="{x+0.9*s:.2f}" y="{y+0.9*s:.2f}" width="{10.2*s:.2f}" height="{10.2*s:.2f}" rx="{2.4*s:.2f}" fill="none" stroke="{mono}" stroke-width="{1.8*s:.2f}"/>')
                else:
                    out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{12*s:.2f}" height="{12*s:.2f}" rx="{3*s:.2f}" fill="{mono}"/>')
        return "\n".join(out)
    return 98, 98, draw


def dots_mark():
    rows = {0: [3], 1: [3, 4], 2: [2, 3, 4], 3: [2, 3, 4, 5], 4: [1, 2, 3, 4, 5], 5: list(range(7)),
            6: list(range(7)), 7: list(range(7)), 8: [1, 2, 3, 4, 5]}
    tones = ["#FFE1A0", "#FFD27A", "#F9BF55", "#F6B042", "#F29A3E", "#EC8540", "#E8743B", "#D25A2C", "#A3421A"]
    core = {(5, 3): "#8B7CF6", (6, 3): "#8B7CF6", (7, 3): "#6F5FE8"}

    def draw(ox=0, oy=0, s=1.0, mono=None):
        out = []
        for r, cs in rows.items():
            for c in cs:
                cx, cy = ox + (c * 12 + 6) * s, oy + (r * 12 + 6) * s
                if mono is None:
                    out.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{4.8*s:.2f}" fill="{core.get((r, c), tones[r])}"/>')
                else:  # one colour: the violet core becomes small dots
                    rad = 2.4 if (r, c) in core else 4.8
                    out.append(f'<circle cx="{cx:.2f}" cy="{cy:.2f}" r="{rad*s:.2f}" fill="{mono}"/>')
        return "\n".join(out)
    return 84, 108, draw


def sparks_mark(sparks=True):
    rows = {0: [3], 1: [2, 3], 2: [1, 2, 3], 3: [1, 2, 3, 4], 4: [0, 1, 2, 3, 4], 5: [0, 1, 2, 3, 4], 6: [1, 2, 3]}
    tones = ["#FFD27A", "#F6B042", "#F29A3E", "#EC8540", "#E8743B", "#D25A2C", "#A3421A"]
    # (x, y, size, colour, rotation) — embers drifting up and cooling into hue
    flecks = [(50, 24, 9, "#F6B042", 15), (14, 12, 7, "#C48BE0", -12), (40, 0, 5, "#8B7CF6", 20)]
    top = 0 if sparks else 40

    def draw(ox=0, oy=0, s=1.0, mono=None):
        out = []
        oy -= top * s
        if sparks:
            for x, y, sz, col, rot in flecks:
                X, Y, S = ox + x * s, oy + y * s, sz * s
                out.append(f'<rect x="{X:.2f}" y="{Y:.2f}" width="{S:.2f}" height="{S:.2f}" rx="{sz*0.22*s:.2f}" '
                           f'fill="{mono or col}" transform="rotate({rot} {X+S/2:.2f} {Y+S/2:.2f})"/>')
        for r, cs in rows.items():
            for c in cs:
                x, y = ox + (c * 14 + 1) * s, oy + (40 + r * 14 + 1) * s
                out.append(f'<rect x="{x:.2f}" y="{y:.2f}" width="{12*s:.2f}" height="{12*s:.2f}" rx="{2.5*s:.2f}" fill="{mono or tones[r]}"/>')
        return "\n".join(out)
    return 70, 138 - top, draw


# ---- wordmark -----------------------------------------------------------
STYLES = {
    # font files, tracking (em), colours per theme: (text, ampersand)
    "split": dict(text="Geist-500", amp="Geist-300", track=-0.035,
                  light=(COAL, "#D25A2C"), dark=(None, "#F6B042")),
    "dots": dict(text="Sora-300", amp="Sora-400", track=-0.01,
                 light=(COAL, "#6F5FE8"), dark=("#F4F1EC", "#A99CFA")),
    "sparks": dict(text="SpaceGrotesk-500", amp="SpaceGrotesk-500", track=-0.025,
                   light=(COAL, "#D25A2C"), dark=("#F4F1EC", "#E8743B")),
}
ST = STYLES[VARIANT]
_fonts = {}


def font(name):
    if name not in _fonts:
        _fonts[name] = TTFont(os.path.join(FONTS, f"{name}.ttf"))
    return _fonts[name]


def text_paths(runs, x, baseline, size):
    """runs: [(text, font-name, colour)]. Returns (svg, end_x)."""
    out, tr = [], ST["track"] * size
    for text, fname, col in runs:
        f = font(fname)
        gs, cmap, k = f.getGlyphSet(), f.getBestCmap(), size / f["head"].unitsPerEm
        d = []
        for ch in text:
            g = cmap[ord(ch)]
            pen = SVGPathPen(gs)
            gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x, baseline)))
            if pen.getCommands():
                d.append(pen.getCommands())
            x += gs[g].width * k + tr
        if d:
            out.append(f'<path fill="{col}" d="{" ".join(d)}"/>')
    return "\n".join(out), x - tr


def cap_h():
    f = font(ST["text"])
    return f["OS/2"].sCapHeight / f["head"].unitsPerEm


def runs_for(theme):
    t, a = ST["text"], ST["amp"]
    if theme in ("white", "black"):
        col = WHITE if theme == "white" else COAL
        return [("Ember ", t, col), ("&", a, col), (" Hue", t, col)]
    txt, amp = ST[theme]
    if VARIANT == "split" and theme == "dark":  # ember-coloured "Ember", hue-coloured "Hue"
        return [("Ember ", t, "#F29A3E"), ("&", a, amp), (" Hue", t, "#A99CFA")]
    return [("Ember ", t, txt), ("&", a, amp), (" Hue", t, txt)]


def svg(w, h, body, title="Ember & Hue"):
    title = title.replace("&", "&amp;")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" width="{w:.0f}" height="{h:.0f}" '
            f'role="img" aria-label="{title}"><title>{title}</title>\n{body}\n</svg>\n')


def write(name, content):
    with open(os.path.join(OUT, name), "w") as fh:
        fh.write(content)


MARKS = {"split": split_mark, "dots": dots_mark, "sparks": sparks_mark}
MW, MH, mark = MARKS[VARIANT]()
MONO = {"black": COAL, "white": WHITE}

write("mark.svg", svg(MW, MH, mark(), title="Ember & Hue mark"))
write("mark-mono-black.svg", svg(MW, MH, mark(mono=COAL), title="Ember & Hue mark"))
write("mark-mono-white.svg", svg(MW, MH, mark(mono=WHITE), title="Ember & Hue mark"))

# horizontal: mark (or flame) 98 tall; cap height = half the flame body, centred on it
# Rising Sparks is sized by its flame (98 tall) so the sparks rise above it
s = 98 / (MH - 40) if VARIANT == "sparks" else 98 / MH
H = MH * s
mw = MW * s
SIZE = 98 * 0.5 / cap_h()
centre = (40 * s + H) / 2 if VARIANT == "sparks" else H / 2  # sparks: centre on the flame, not the sparks
for theme in ("light", "dark", "black", "white"):
    base = centre + SIZE * cap_h() / 2
    txt, endx = text_paths(runs_for(theme), mw + 30, base, SIZE)
    write(f"logo-horizontal-{theme}.svg", svg(endx + 2, H, mark(0, 0, s, MONO.get(theme)) + "\n" + txt))

# stacked: mark on top, name centred beneath
for theme in ("light", "dark", "black", "white"):
    size = SIZE * 0.58
    _, tw = text_paths(runs_for(theme), 0, 0, size)
    W = max(tw, mw)
    base = H + 26 + size * cap_h()
    txt, _ = text_paths(runs_for(theme), (W - tw) / 2, base, size)
    write(f"logo-stacked-{theme}.svg", svg(W, base + 2, mark((W - mw) / 2, 0, s, MONO.get(theme)) + "\n" + txt))

# app icon (dark rounded tile) and favicon; Rising Sparks drops its sparks when small
icon_w, icon_h, icon = (sparks_mark(False) if VARIANT == "sparks" else (MW, MH, mark))
k = 90 / max(icon_w, icon_h)
tile = (f'<rect width="128" height="128" rx="28" fill="{COAL}"/>'
        + icon((128 - icon_w * k) / 2, (128 - icon_h * k) / 2, k))
write("app-icon.svg", svg(128, 128, tile))
write("favicon.svg", svg(icon_w, icon_h, icon()))
print(VARIANT, "ok", len(os.listdir(OUT)), "files")
