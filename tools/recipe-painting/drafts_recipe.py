"""Flat drafts for the Recipe Book (resume) scene, painted by paint_recipe.py.

The closed book is the Room's own draft, turned upright, so the book on the
wall of the Room and the book of this scene are the same drawing. Everything
else is new, neutral art; none of it is Rain's own illustrations.
A[name] = (width, height, main stroke angle, brush size, output scale, svg body)
"""
import sys
from math import cos, sin, pi
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "room-painting"))
from drafts_room import (  # noqa: E402
    p, s, e, r, g, solid, INK, PLUM, PLUM_L, RED, RED_L, RED_D, CREAM, PAPER, CREAM_D, CREAM_DD,
    COB, COB_L, COB_D, YEL, YEL_L, YEL_D, CORAL, CORAL_L, CORAL_D, WOOD, WOOD_L, WOOD_D, WOOD_DD,
    SIL, SIL_L, SIL_D, LEAF, LEAF_L, LEAF_D, MINT, MINT_L, MINT_D, MINT_DD)

BRICK, BRICK_D = "#b74d39", "#8e3e30"
A = {}


def art(name, w, h, body, angle=20, brush=0.6, scale=2):
    A[name] = (w, h, angle, brush, scale, body)


# ---------------------------------------------------------------- the book
# Book units: the Room's cover is 124.4 x 150.4, leaning 4.61 degrees.
def upright(body, pad):
    return g(body, f"translate({pad} {pad}) rotate(4.61) translate(-16 -46)")


art("cover", 132.4, 158.4, upright(
    p("M16 46L140 36L150 185L26 196Z", BRICK) + p("M16 46L33 45L43 194L26 196Z", BRICK_D)
    + p("M41 63L124 57L130 145L48 151Z", CREAM) + e(86, 91, 25, 20, YEL_L)
    + s("M67 109Q86 119 106 105M76 92Q82 75 98 80", LEAF_D, 4) + s("M63 132L111 128", WOOD_D, 3), 4), 84, .53, 7)
art("block", 146, 176, upright(
    p("M21 55L146 45L157 195L31 204Z", WOOD_DD) + p("M24 49L146 39L156 188L33 198Z", CREAM_D)
    + p("M127 182L140 181L141 210L134 205L130 211Z", YEL), 4), 80, .53, 6)
art("string", 132, 56, s("M66 8L6 50M66 8L126 50", WOOD_D, 4), 40, .5, 5)
art("nail", 16, 16, e(8, 8, 6, 6, WOOD_DD) + e(6.5, 6, 2, 1.6, WOOD), 40, .5, 6)

# inside of the covers, and the pages: gutter on the left, light from there
art("board", 640, 772, r(2, 2, 636, 768, BRICK_D, 10) + r(2, 2, 628, 758, BRICK, 10), 84, .6, 2.4)


def sheet(w, h):
    o = p(f"M4 6L{w - 8} 3L{w - 3} {h - 9}L5 {h - 3}Z", "#ead8b2")
    o += p(f"M4 5L{w - 13} 3L{w - 9} {h - 15}L5 {h - 9}Z", "#fcf2dc")
    o += p(f"M4 5L{w * .05} 5L{w * .042} {h - 10}L5 {h - 9}Z", "#e7d5ae") + p(f"M{w * .05} 5L{w * .11} 5L{w * .095} {h - 10}L{w * .042} {h - 10}Z", "#f3e5c6")
    o += p(f"M{w * .2} {h * .1}Q{w * .6} {h * .04} {w * .9} {h * .12}Q{w * .8} {h * .3} {w * .4} {h * .26}Z", "#fef7e6")
    return o + p(f"M{w * .25} {h * .7}Q{w * .6} {h * .6} {w * .88} {h * .74}Q{w * .7} {h * .92} {w * .3} {h * .86}Z", "#fdf5e3")


art("sheet-wide", 600, 730, sheet(600, 730), 78, .75, 2.2)
art("sheet-tall", 480, 760, sheet(480, 760), 78, .7, 2.2)


# ------------------------------------------------------------- the dishes
def plate(cx, cy, rx, ry, rim=COB):
    o = e(cx + 5, cy + 9, rx, ry, CREAM_DD) + e(cx, cy, rx, ry, PAPER)
    return o + f'<ellipse cx="{cx}" cy="{cy}" rx="{rx - 9}" ry="{ry - 7}" fill="none" stroke="{rim}" stroke-width="4"/>' + e(cx, cy + 2, rx * .74, ry * .72, CREAM)


# data work: a bar chart of vegetables, with peas for the trend
o = plate(170, 118, 160, 104)
for x, top, c, hi, d in [(82, 122, "#e8823a", "#f8b06a", "#c25f22"), (124, 100, LEAF, LEAF_L, LEAF_D), (166, 80, YEL, YEL_L, YEL_D), (208, 56, "#8d4a78", "#bd7ba4", "#653054")]:
    o += p(f"M{x} 168V{top + 12}Q{x + 1} {top} {x + 14} {top}Q{x + 27} {top} {x + 28} {top + 12}V168Q{x + 14} 174 {x} 168Z", c)
    o += p(f"M{x + 20} 170V{top + 8}Q{x + 28} {top + 6} {x + 28} {top + 14}V168Z", d) + s(f"M{x + 8} {top + 14}V154", hi, 5)
    o += p(f"M{x + 14} {top + 2}q-13 -5 -13 -15q10 0 13 9q0 -13 7 -17q6 9 -1 18q6 -7 13 -5q-3 11 -19 10Z", LEAF_D)
o += s("M72 176Q160 184 258 174", RED_D, 5)
for x, y in [(60, 92), (92, 82), (128, 62), (176, 44), (240, 34)]:
    o += e(x, y, 8, 8, LEAF_D) + e(x - 1, y - 1, 6.5, 6.5, LEAF_L)
art("dish-data", 340, 232, o, 12, .55, 2)

# the mobile app: a lunch box the shape of a phone
b = r(4, 5, 150, 236, INK, 22) + r(0, 0, 150, 236, PLUM, 22) + r(10, 22, 130, 192, CREAM_D, 6) + s("M58 11H92", PLUM_L, 5) + s("M55 225H95", PAPER, 4)
cells = [(15, 27, MINT), (78, 27, "#f3b8a2"), (15, 90, YEL_L), (78, 90, "#a9c7ea"), (15, 153, "#f0d3a8"), (78, 153, MINT_D)]
for x, y, c in cells:
    b += r(x, y, 57, 57, c, 9)
b += p("M22 56Q20 36 42 35Q66 34 66 54Q66 76 44 77Q24 76 22 56Z", PAPER) + e(45, 56, 11, 11, YEL) + e(42, 53, 4, 3, YEL_L)
b += e(106, 55, 22, 21, RED) + e(100, 47, 7, 5, RED_L) + p("M106 40l4 -8 3 7 9 -2 -6 8 -10 2 -9 -4Z", LEAF_D)
b += "".join(e(x, y, 13, 11, c) for x, y, c in [(33, 110, LEAF), (54, 109, LEAF_D), (44, 101, LEAF_L)]) + r(38, 116, 12, 22, "#a9c56e", 4)
b += p("M84 105Q100 95 128 102L126 134Q104 141 86 132Z", CORAL) + s("M90 108Q104 118 124 109M89 121Q105 129 124 121", CORAL_L, 4)
b += e(43, 181, 21, 19, PAPER) + r(34, 180, 19, 19, INK, 2) + e(38, 170, 6, 3, "#ffffff")
b += p("M84 198Q86 163 126 163Q128 198 84 198Z", YEL) + p("M89 193Q92 170 121 168Q120 192 89 193Z", YEL_L) + s("M90 193L118 170M103 193L107 174", YEL_D, 2)
o = g(b, "translate(48 22) rotate(-6 75 118)") + s("M232 24L250 246", WOOD_DD, 9) + s("M254 22L264 246", WOOD, 9)
art("dish-app", 290, 272, o, 30, .5, 2)

# contract web work: a waffle that is a browser window, and a cursor biscuit
o = r(12, 16, 300, 196, "#8d5526", 16) + r(6, 8, 300, 196, "#d99748", 16) + p("M6 48V24Q6 8 22 8H290Q306 8 306 24V48Z", CREAM)
for x, c, hi in [(28, RED, RED_L), (54, YEL, YEL_L), (80, LEAF, LEAF_L)]:
    o += e(x, 29, 10, 10, c) + e(x - 3, 26, 3.5, 3, hi)
o += r(106, 20, 184, 17, CREAM_D, 8)
for i in range(6):
    for j in range(3):
        x, y = 20 + i * 47, 60 + j * 46
        o += r(x, y, 36, 35, "#a96a2f", 6) + p(f"M{x + 6} {y + 9}H{x + 34}V{y + 33}H{x + 6}Z", "#c27f39") + s(f"M{x} {y - 5}H{x + 35}", "#efbd74", 4)
o += p("M66 92Q70 74 100 80Q150 66 176 88Q204 86 200 112Q194 128 170 122Q168 156 154 154Q142 150 146 124Q112 132 96 122Q92 144 80 140Q68 130 74 114Q60 108 66 92Z", "#8a3f1d")
o += s("M82 94Q100 88 122 92", "#c4703b", 5) + p("M112 82L150 76L160 100L122 108Z", YEL) + p("M112 82L150 76L153 84L115 91Z", YEL_L)
o += p("M242 112L250 208L270 188L286 220L304 211L289 180L316 178Z", "#80481d") + p("M238 106L246 202L266 182L282 214L300 205L285 174L312 172Z", "#edc07c") + "".join(e(x, y, 4, 4, "#6e3b1a") for x, y in [(256, 146), (272, 164), (258, 172), (282, 190)])
art("dish-web", 324, 226, o, 8, .52, 2)


# -------------------------------------------------- five jars of ingredients
def jar(name, fill, hi, lo, bits):
    o = e(62, 150, 48, 8, CREAM_DD) + p("M16 46Q8 54 9 70V136Q10 150 26 151H92Q108 150 109 136V70Q110 54 102 46Z", "#a9c9cc")
    o += solid("M16 66H102V136Q100 145 90 145H28Q17 145 16 136Z", fill, r(82, 60, 24, 90, lo) + bits)
    o += p("M14 52Q58 60 104 52V66Q58 74 14 66Z", "#d6e8e6") + r(18, 40, 82, 12, "#7fa9b0", 4)
    o += r(20, 14, 78, 30, WOOD, 7) + r(76, 14, 22, 30, WOOD_D, 7) + s("M28 21H72", WOOD_L, 5) + s("M20 62V126", "#f3faf6", 6)
    art(name, 118, 162, o, 80, .42, 2)


beans = lambda c, hi: "".join(e(x, y, 9, 7, c, a) + e(x - 2, y - 2, 4, 2, hi, a) for x, y, a in [(28, 82, 20), (50, 78, -30), (72, 86, 40), (92, 78, 0), (38, 100, -20), (62, 104, 10), (86, 104, -40), (26, 122, 50), (50, 124, 0), (74, 126, 25), (94, 126, -10)])
jar("jar-data", COB, COB_L, COB_D, beans(COB_L, PAPER))
jar("jar-auto", RED_D, RED_L, "#861a1d", "".join(p(f"M{x} {y}q14 4 24 24q-22 -2 -24 -24Z", RED_L) + s(f"M{x} {y}l-4 -5", LEAF_D, 4) for x, y in [(24, 78), (52, 74), (76, 82), (34, 106), (62, 104), (24, 124), (80, 112)]))
jar("jar-front", YEL, YEL_L, YEL_D, "".join(s(f"M{x} 70L{x + d} 144", c, 5) for x, d, c in [(24, 6, YEL_L), (36, -6, YEL_D), (46, 5, YEL_L), (57, -3, YEL_D), (66, 7, YEL_L), (80, -5, YEL_L), (92, 3, "#b87a14")]))
jar("jar-back", "#8a5530", "#c08a55", "#5f3718", beans("#5f3718", "#b98557"))
jar("jar-design", CORAL_L, PAPER, CORAL, "".join(e(x, y, 10, 10, c) + s(f"M{x - 6} {y - 4}Q{x} {y} {x + 6} {y - 4}", PAPER, 3) for x, y, c in [(28, 82, RED), (52, 80, MINT_DD), (76, 84, YEL), (94, 96, COB_L), (38, 104, YEL), (62, 106, RED_L), (28, 126, COB_L), (52, 128, MINT_DD), (78, 126, RED)]))

# ------------------------------------------------------ schooling: cap on cake
o = e(150, 212, 130, 20, CREAM_DD) + e(150, 205, 130, 19, PAPER) + e(150, 203, 112, 13, CREAM_D)
o += p("M54 128V192Q60 210 150 210Q240 210 246 192V128Z", "#d99748") + p("M196 128V206Q242 202 246 192V128Z", "#b87733") + s("M56 166Q150 186 244 166", RED_D, 9)
o += p("M48 124Q50 102 150 102Q250 102 252 124Q254 146 240 146Q230 146 226 138Q218 160 204 158Q192 156 190 144Q176 152 166 146Q158 168 142 166Q128 162 126 146Q112 152 102 144Q94 160 80 156Q70 150 70 140Q50 146 48 124Z", CREAM) + s("M66 120Q96 110 142 110", PAPER, 6)
o += p("M100 70V104Q150 126 200 104V70Z", INK) + p("M172 78V114Q198 108 200 104V70Z", "#0d231e") + p("M150 26L250 62L150 98L50 62Z", "#27493f") + p("M150 26L250 62L236 67L138 31Z", "#3c665a") + s("M150 62Q200 66 222 78V108", YEL, 5) + p("M216 104H229L232 130H212Z", YEL_D)
art("cake", 300, 236, o, 10, .55, 2)

# ------------------------------------------------------ to go: a paper bag
o = p("M34 92L188 84L206 100V256L46 262Z", "#9a6b3c") + p("M88 26L160 18L168 110L94 116Z", PAPER) + s("M102 44L146 39M103 58L148 53M104 72L136 68", MINT_DD, 5) + s("M102 32L128 29", RED, 6)
o += p("M28 98L184 92L190 256L38 262Z", WOOD_L) + p("M184 92L204 102V250L190 256Z", "#a8733d") + p("M28 98L184 92L185 112L29 118Z", "#f1c890")
o += e(110, 184, 42, 40, RED) + s("M110 160V200M93 186L110 203L127 186M88 212H132", PAPER, 8)
art("bag", 232, 276, o, 82, .58, 2)

# ------------------------------------------ the cook: a whisk and a pencil
w = s("M0 60V130", WOOD_D, 13) + s("M-3 64V126", WOOD_L, 4) + r(-8, 48, 16, 16, SIL_D, 3)
for k in (30, 17, 5):
    w += f'<path d="M0 50C{-k * 1.5} 20 {-k} -34 0 -36C{k} -34 {k * 1.5} 20 0 50Z" fill="none" stroke="{SIL_D if k != 17 else SIL}" stroke-width="4.5"/>'
q = p("M-10 -20H10V112H-10Z", YEL) + p("M3 -20H10V112H3Z", YEL_D) + p("M-10 -20L0 -46L10 -20Z", "#f3d3a4") + p("M-4 -36L0 -46L4 -36Z", INK) + r(-10, 108, 20, 8, SIL_D) + r(-10, 114, 20, 16, CORAL, 5)
o = g(q, "translate(96 72) rotate(38 0 42)") + g(w, "translate(96 66) rotate(-38 0 48)")
art("tools", 192, 190, o, 60, .42, 2.2)
