"""Flat drafts for the Fridge page, painted by the same brush engine as the room.

Everything on the door is a layer of its own, so it can be moved on its own.
The page's fridge is the room's fridge seen from close by: same colours, same
handles on the left, and the wide one has the same proportions of door.
Sizes are logical pixels; `door` in the page's layout says where things hang.
"""
import re
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "tools/room-painting"))
from drafts_room import (  # noqa: E402
    COB, COB_D, COB_L, CORAL, CORAL_D, CORAL_L, CREAM, CREAM_D, CREAM_DD, INK, LEAF, LEAF_D, LEAF_L,
    PAPER, RED, RED_D, RED_DD, RED_L, SIL, SIL_D, SIL_DD, SIL_L, WOOD, WOOD_D, WOOD_L, YEL, YEL_D, YEL_L,
    e, g, p, r, s, solid,
)

T, TL, TD, TDD = "#81d8d0", "#b5e7dd", "#53aba5", "#367c77"
F = {}  # name: (width, height, main angle of the strokes, thickness of the brush, svg)


def art(name, w, h, body, angle=20, brush=0.6):
    F[name] = (w, h, angle, brush, body)


# ---------------------------------------------------------------- the fridge
def handle(x, y, w):
    return (
        s(f"M{x + 6} {y + 13}H{x + w + 3}", TDD, 34)
        + s(f"M{x} {y}H{x + w}", SIL_D, 33) + s(f"M{x} {y - 4}H{x + w}", SIL, 24)
        + s(f"M{x + 6} {y - 10}H{x + w - 8}", SIL_L, 9)
        + r(x - 7, y - 17, 17, 34, SIL_DD, 7) + r(x + w - 10, y - 17, 17, 34, SIL_DD, 7)
    )


def fridge(front, side, door, h):
    """`front` is how wide the door is, `door` where the upper one ends."""
    w = front + side
    o = p(f"M60 34Q90 6 150 6H{w - 130}Q{w - 14} 18 {w - 6} 170V{h}H40Z", TD)
    o += p(f"M{front - 40} 8Q{w - 14} 18 {w - 6} 170V{h}H{front - 60}Z", TDD)
    body = p(f"M36 200Q34 66 180 46H{front - 160}Q{front - 90} 52 {front - 64} 92Q{front * .62} 66 230 122Q92 160 70 330Z", TL)
    body += p(f"M{front - 96} 20Q{front - 34} 130 {front - 32} 420V{h}H{front}V0Z", TD)
    body += p(f"M0 {door - 26}Q{front / 2} {door - 6} {front} {door - 26}V{door}H0Z", "#6cc6bf")
    body += p(f"M0 {door}H{front}V{door + 92}Q{front / 2} {door + 46} 0 {door + 120}Z", "#97e0d8")
    o += solid(f"M6 190Q6 14 172 14H{front - 170}Q{front - 6} 14 {front - 6} 190V{h}H6Z", T, body)
    # the gap between the doors: dark, with the lower door catching the light
    o += s(f"M8 {door}Q{front / 2} {door + 14} {front - 8} {door}", TDD, 15)
    o += s(f"M24 {door + 21}Q{front / 2} {door + 34} {front - 46} {door + 20}", TL, 8)
    o += s(f"M{front - 5} 170V{h}", TDD, 5) + s(f"M22 210V{door - 40}M22 {door + 60}V{h}", TL, 7)
    x, long = front * .12, front * .31
    return o + handle(x, door - 62, long) + handle(x, door + 92, long)


art("fridge-wide", 880, 1250, fridge(790, 84, 557, 1250), 84, 1.35)
art("fridge-tall", 800, 1900, fridge(744, 50, 730, 1900), 84, 1.35)

# a tea towel over the lower handle
o = p("M16 14Q90 2 176 14L188 300Q100 322 6 304Z", TDD)
o += solid(
    "M10 10Q90 -4 170 10L180 292Q132 306 92 298Q48 308 2 294Z", CREAM,
    p("M112 0L128 310H200V0Z", CREAM_D) + p("M58 0L50 310H74L78 0Z", "#f3e4c4")
    + s("M44 4L36 300M142 4L154 300", CORAL_L, 7) + s("M54 4L47 300M132 4L143 300", YEL_L, 4)
    + s("M4 226Q90 240 180 226M4 262Q90 276 182 262", CORAL, 13) + s("M4 244Q90 258 180 244", YEL, 8)
    + s("M0 30Q90 18 180 30", CREAM_DD, 6),
)
art("towel", 196, 322, o, 84, .8)


# ------------------------------------------------- the four marks of the links
def drawn(file):
    return " ".join(re.findall(r'\sd="([^"]+)"', (ROOT / f"src/components/svg/{file}.jsx").read_text()))


def mark(file, box, x, y, size, colour):
    k = size / box
    return f'<path transform="translate({x} {y}) scale({k})" d="{drawn(file)}" fill="{colour}" fill-rule="evenodd"/>'


def github(x, y, size, c=INK):
    return mark("github", 200, x, y, size, c)


def linkedin(x, y, size, c=COB):
    k = size / 150  # the drawing has a margin of 25 all round
    return mark("linkedIn", 200, x - 25 * k, y - 25 * k, 200 * k, c)


def medium(x, y, size, c=INK):
    # only the three rounds of the mark: they are holes in the site's icon
    k = size / 15.7
    return g(
        f'<ellipse cx="4.42" cy="4.45" rx="4.42" ry="4.45" fill="{c}"/><ellipse cx="11.48" cy="4.45" rx="2.21" ry="4.19" fill="{c}"/>'
        f'<ellipse cx="14.9" cy="4.45" rx=".78" ry="3.75" fill="{c}"/>',
        f"translate({x} {y}) scale({k})",
    )


# ------------------------------------------------ the links: papers under magnets
# 200 wide, hung by the middle of the top edge.
o = p("M12 14L196 10L198 246L16 250Z", TDD)
o += solid(
    "M6 6L188 4L191 238L8 242Z", PAPER,
    "".join(s(f"M{x} 0V250", "#d5e8e4", 2) for x in range(26, 200, 24)) + "".join(s(f"M0 {y}H200", "#d5e8e4", 2) for y in range(24, 250, 24))
    + p("M0 222L200 218V250H0Z", CREAM_D),
)
art("a-github", 200, 256, o + github(47, 46, 106), 80, .5)

o = p("M10 14L206 10L208 156L14 160Z", TDD)
o += solid("M4 6L198 4L200 146L6 150Z", PAPER, p("M0 132H210V160H0Z", COB_L) + p("M0 0H210V12H0Z", "#eef0ec"))
o += r(16, 41, 58, 58, PAPER, 9) + linkedin(14, 39, 62)
art("a-linkedin", 212, 164, o, 10, .5)

o = p("M12 16L194 12L198 250L16 254Z", TDD)
o += p("M6 8L12 2L20 9L28 2L36 9L44 2L52 9L60 2L68 9L76 2L84 9L92 2L100 9L108 2L116 9L124 2L132 9L140 2L148 9L156 2L164 9L172 2L180 9L188 4L192 240L8 244Z", "#fdf0b0")
o += p("M8 226L192 222L192 240L8 244Z", "#e8cf7c")
o += medium(39, 56, 122)
art("a-medium", 200, 258, o, 10, .5)

o = p("M10 18L212 12L216 154L14 160Z", TDD) + p("M4 10L204 6L208 146L6 150Z", CREAM)
o += p("M4 10L204 6L208 146L6 150Z", CREAM)
for i in range(11):
    c = (RED, COB)[i % 2]
    o += p(f"M{8 + i * 18} {138 - i * .3}h10l-4 10h-10z", c)
o += p("M4 10L204 6L118 90Q106 100 94 91Z", CREAM_DD) + p("M4 8L204 4L116 82Q106 92 95 83Z", PAPER)
art("a-email", 220, 164, o, 10, .5)
# its letter, which looks out when the envelope is touched
art("a-email-letter", 180, 110, p("M4 6L174 4L176 106H6Z", PAPER) + s("M24 30H120M24 50H150M24 70H136", COB_L, 5), 10, .45)

# fruit magnets, 72 across
def berry():
    o = p("M38 70C12 58 4 32 12 22C22 10 54 10 62 22C70 34 62 60 38 70Z", RED) + p("M38 70C58 58 66 36 62 22C56 44 48 58 38 70Z", RED_D)
    o += p("M16 26Q22 17 32 19Q22 25 19 36Z", RED_L)
    for x, y in [(24, 36), (38, 34), (52, 36), (30, 48), (44, 48), (37, 59)]:
        o += e(x, y, 2, 3, YEL_L)
    return o + p("M10 22Q20 20 26 27Q30 18 37 27Q44 18 48 27Q54 20 64 22Q56 10 42 13L40 4H34L33 13Q18 10 10 22Z", LEAF) + p("M37 13L64 22Q54 20 48 27Q44 18 37 27Z", LEAF_D)


def tomato():
    o = e(38, 42, 32, 28, RED_DD) + e(36, 40, 32, 28, RED) + p("M8 48Q36 70 66 44Q62 68 36 68Q14 68 8 48Z", RED_D) + e(23, 32, 9, 5, RED_L, -30)
    return o + p("M36 24Q26 16 16 20Q24 24 26 32Q32 28 36 34Q40 28 48 32Q48 24 58 20Q46 16 39 23L41 8H34Z", LEAF_D)


# The other two papers hang from drawings of Rain's: public/paint/rain.
for name, body in {"berry": berry(), "tomato": tomato()}.items():
    art(f"fruit-{name}", 74, 74, body, 30, .5)

# --------------------------------------------------------- the letter magnets
WORDS = ["STICK", "AROUND"]
_font = TTFont(ROOT / "src/assets/fonts/DarumadropOne-latin.woff2")
_glyphs, _cmap = _font.getGlyphSet(), _font.getBestCmap()
PAINTS = [(RED, RED_DD, RED_L), (YEL, "#b57a12", YEL_L), (COB, COB_D, COB_L), (CREAM, CREAM_DD, PAPER), (CORAL, "#a94837", CORAL_L), (LEAF, "#1f5642", LEAF_L)]
LETTERS = []
for i, ch in enumerate("".join(WORDS)):
    glyph = _glyphs[_cmap[ord(ch)]]
    pen, bounds = SVGPathPen(_glyphs), BoundsPen(_glyphs)
    glyph.draw(pen)
    glyph.draw(bounds)
    x0, y0, x1, y1 = bounds.bounds
    k = 78 / (y1 - y0)
    w = round((x1 - x0) * k) + 20
    c, d, hi = PAINTS[(i * 5 + i // 5) % len(PAINTS)]
    path = pen.getCommands()
    def cut(dx, dy, colour, fat):
        return f'<path transform="translate({8 + dx} {90 + dy}) scale({k} {-k}) translate({-x0} {-y0})" d="{path}" fill="{colour}" stroke="{colour}" stroke-width="{fat / k}" stroke-linejoin="round"/>'
    art(f"letter-{i}", w, 104, cut(5, 6, TDD, 7) + cut(2, 3, d, 7) + cut(0, 0, c, 6) + cut(-2, -2, hi, -0) .replace('stroke-width="0.0"', 'stroke-width="0" opacity=".45"'), 80, .42)
    LETTERS.append([ch, w])

# ------------------------------------- the same fridge, as the room shows it
# (plain magnets: none of Rain's drawings appear in the room)
import drafts_room  # noqa: E402

W_, H_, ang, br, small = drafts_room.A["fridge"]
small = small[: small.index('<g transform="translate(126 44)')]
mini = ""
for name, x, y, k, rot in [("a-github", 24, 57, .235, -4), ("a-linkedin", 74, 60, .235, 3), ("a-medium", 124, 55, .235, -2), ("a-email", 172, 68, .2, 4)]:
    mini += g(F[name][4], f"translate({x} {y}) rotate({rot}) scale({k})") + e(x + 24, y + 1, 5, 5, RED)
for i in range(11):
    mini += g(F[f"letter-{i}"][4], f"translate({30 + i * 15 + (8 if i > 4 else 0)} {34 + (i % 3) * 2}) scale(.15)")
art("fridge-room", W_, H_, small + mini + g(F["towel"][4], "translate(50 199) scale(.25)"), ang, br)
