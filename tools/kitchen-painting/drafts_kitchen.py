"""Flat SVG drafts for the home page's kitchen story.

`paint.py` turns each one into a gouache layer with the original painting
program from AticeRuan/List-to-Share. Light always comes from the upper left:
every object has a base colour, a lit side, a shaded side and a hard highlight.

A[name] = (width, height, main stroke angle, brush size, svg body)
"""

INK, PLUM, PLUM_L = "#17352e", "#3a3140", "#5d5168"
MINT, MINT_L, MINT_D, MINT_DD = "#b5dfce", "#e4f5ee", "#8cc3b1", "#5c9785"
SHADE = "#6fa895"  # shadow that objects cast on the counter
RED, RED_L, RED_D, RED_DD = "#dc382d", "#f0705a", "#b3231f", "#861a1d"
CREAM, PAPER, CREAM_D, CREAM_DD = "#fbf0d9", "#fffdf2", "#e2d2b0", "#c4ae88"
COB, COB_L, COB_D = "#3c62b5", "#7f9fe0", "#2a4690"
YEL, YEL_L, YEL_D = "#f6c53a", "#fde691", "#d99a1c"
CORAL, CORAL_L, CORAL_D = "#ea8a74", "#f9bd9b", "#c9604f"
WOOD, WOOD_L, WOOD_D, WOOD_DD = "#c98a4b", "#e6b377", "#9d6330", "#74451f"
SIL, SIL_L, SIL_D, SIL_DD = "#cfd6de", "#f1f5f7", "#9aa5b4", "#6c7888"
LEAF, LEAF_L, LEAF_D, LEAF_DD = "#5da552", "#8cc55a", "#2f7450", "#1f5642"
SKIN, SKIN_L, SKIN_D, SKIN_DD = "#e8b089", "#f7d2b1", "#cc8a64", "#a5613f"
SPUD, SPUD_L, SPUD_D, SPUD_DD = "#c39157", "#dfb57b", "#97683a", "#6e4824"
FLESH, FLESH_L, FLESH_D = "#f5dd92", "#fdf1c0", "#dcb65c"

A = {}
_ids = 0


def p(d, f, extra=""):
    return f'<path d="{d}" fill="{f}" {extra}/>'


def s(d, c, w, cap="round"):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="{cap}" stroke-linejoin="round"/>'


def e(x, y, rx, ry, f, rot=0):
    t = f' transform="rotate({rot} {x} {y})"' if rot else ""
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{f}"{t}/>'


def r(x, y, w, h, f, rx=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}"/>'


def g(body, t):
    return f'<g transform="{t}">{body}</g>'


def solid(d, base, inside):
    """A shape with everything in `inside` kept within its outline."""
    global _ids
    _ids += 1
    return f'<clipPath id="k{_ids}"><path d="{d}"/></clipPath>{p(d, base)}<g clip-path="url(#k{_ids})">{inside}</g>'


def art(name, w, h, body, angle=20, brush=0.62):
    A[name] = (w, h, angle, brush, body)


# ------------------------------------------------------------------ counter
def surface():
    o = r(0, 0, 1260, 420, "#b9e1d1") + r(0, 0, 1260, 13, MINT_L)
    for x, y, w, h, c in [(60, 60, 420, 46, "#c6e8da"), (640, 110, 520, 60, "#c3e6d8"), (200, 210, 560, 70, "#afdac9"), (820, 290, 380, 60, "#abd7c6"), (40, 340, 420, 60, "#a9d5c4")]:
        o += p(f"M{x} {y + h * .4}Q{x + w * .3} {y - h * .2} {x + w} {y + h * .3}Q{x + w * .7} {y + h * 1.1} {x} {y + h * .4}Z", c)
    return o


art("surface", 1260, 420, surface(), 4, 0.62)


# -------------------------------------------------------------------- plate
def plate():
    cx, cy = 300, 128
    o = e(cx + 16, cy + 22, 284, 106, SHADE)
    o += e(cx, cy + 10, 282, 104, CREAM_DD) + e(cx, cy, 284, 105, PAPER)
    o += p(f"M{cx + 60} {cy + 103}A284 105 0 0 0 {cx + 284} {cy}A284 105 0 0 0 {cx + 236} {cy - 58}Q{cx + 268} {cy + 40} {cx + 60} {cy + 103}Z", CREAM)
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="268" ry="97" fill="none" stroke="{COB}" stroke-width="4.5"/>'
    o += e(cx, cy + 4, 186, 65, CREAM_D) + e(cx + 3, cy + 9, 178, 59, CREAM)
    o += p(f"M{cx - 150} {cy + 30}Q{cx - 40} {cy + 76} {cx + 110} {cy + 52}Q{cx + 30} {cy + 40} {cx - 20} {cy + 40}Q{cx - 90} {cy + 40} {cx - 150} {cy + 30}Z", PAPER)
    o += p(f"M{cx - 250} {cy - 14}Q{cx - 226} {cy - 62} {cx - 140} {cy - 80}Q{cx - 200} {cy - 48} {cx - 216} {cy - 8}Z", "#ffffff")
    return o


art("plate", 600, 260, plate(), 6, 0.6)


def dish():  # flat and blue, seen from low down: it carries the drawings
    cx, cy = 330, 62
    o = e(cx, cy + 12, 312, 48, COB_D) + e(cx, cy, 314, 50, COB)
    o += e(cx, cy + 3, 262, 36, COB_D) + e(cx, cy + 6, 258, 34, "#4f7fd0")
    o += f'<ellipse cx="{cx}" cy="{cy}" rx="292" ry="44" fill="none" stroke="{PAPER}" stroke-width="5"/>'
    o += p(f"M{cx - 236} {cy + 2}Q{cx - 150} {cy - 24} {cx - 30} {cy - 24}Q{cx - 140} {cy - 14} {cx - 208} {cy + 12}Z", "#7ba3e4")
    return o


art("dish", 660, 134, dish(), 41, 0.5)


# -------------------------------------------------------------- garnish
def tomato_sauce():
    o = p("M30 64C24 42 48 30 70 32C84 14 126 10 142 26C168 24 196 38 190 60C204 74 188 92 170 88C160 102 150 100 142 92C128 100 118 118 108 116C98 114 102 98 88 94C74 100 62 96 56 86C40 88 30 78 30 64Z", RED)
    o += p("M34 70C46 84 60 76 76 84C96 92 110 84 130 84C152 88 170 78 188 58C204 74 188 92 170 88C160 102 150 100 142 92C128 100 118 118 108 116C98 114 102 98 88 94C74 100 62 96 56 86C42 88 34 80 34 70Z", RED_D)
    for x, y, a, b, c in [(76, 50, 19, 12, "#ea5140"), (124, 36, 20, 12, "#e8493a"), (104, 62, 16, 10, "#c92e26"), (156, 52, 14, 9, "#ea5140"), (52, 64, 10, 7, "#c92e26"), (138, 68, 11, 7, "#e8493a")]:
        o += e(x, y, a, b, c, -10)
    o += p("M64 46Q74 36 90 41Q78 44 70 51Z", "#ffc2a8") + p("M112 32Q124 25 138 31Q124 33 118 38Z", "#ffc2a8") + p("M148 50Q156 44 166 49Q156 51 152 55Z", "#ffc2a8")
    return o


art("sauce", 220, 126, tomato_sauce(), 15, 0.42)


def basil_leaf(x, y, a, k, c=LEAF, d=LEAF_D, l=LEAF_L):
    return g(
        p("M0 0C-34 -8 -40 -48 -4 -78C32 -52 34 -10 0 0Z", c) + p("M0 0C32 -10 32 -52 -4 -78C4 -50 6 -26 0 0Z", d)
        + p("M-8 -18C-24 -28 -22 -48 -8 -60C-10 -46 -12 -32 -8 -18Z", l)
        + s("M0 0Q4 -36 -3 -66", "#d6e79a", 2.6) + s("M1 -22L-15 -34M2 -26L17 -38M2 -42L-10 -52", "#a9cf6f", 1.8),
        f"translate({x} {y}) rotate({a}) scale({k})")


art("basil", 150, 120, basil_leaf(74, 92, -62, .82, "#4f9a4d", LEAF_DD) + basil_leaf(78, 92, 54, .86, LEAF, LEAF_D) + basil_leaf(76, 98, -6, 1.02, "#6cb457", LEAF_D), 40, 0.4)


# -------------------------------------------------------------- bottles
def foot(cx, y, w, h=9):
    return p(f"M{cx - w} {y - h}Q{cx} {y + h * .8} {cx + w} {y - h}L{cx + w + 34} {y - h + 3}Q{cx + w} {y + h + 3} {cx - w * .3} {y + h * .7}Q{cx - w} {y + h * .4} {cx - w} {y - h}Z", SHADE)


def label(x, y, w, h, bow=5):
    d = f"M{x} {y}Q{x + w / 2} {y + bow} {x + w} {y}V{y + h}Q{x + w / 2} {y + h + bow} {x} {y + h}Z"
    return solid(d, PAPER, r(x + w * .8, y - 4, w * .2, h + 14, "#e9dfc8") + p(f"M{x} {y + h - 3}Q{x + w / 2} {y + h + bow - 3} {x + w} {y + h - 3}V{y + h + 9}H{x}Z", "#e9dfc8"))


def oil_tall():  # dark green glass
    d = "M44 96C44 66 52 62 52 42V24H78V42C78 62 86 66 86 96C108 108 112 122 112 146V316Q112 330 96 332H34Q18 330 18 316V146C18 122 22 108 44 96Z"
    o = foot(65, 328, 46)
    o += solid(d, "#2f7450", r(84, 0, 60, 340, "#1f5642") + r(100, 90, 30, 260, "#17453a") + p("M18 160Q64 172 112 160V340H18Z", "#4b8f3e") + p("M84 166Q100 164 112 160V340H84Z", "#2f7450")
        + p("M26 150Q28 120 46 106L50 60V30H56V64L54 110Q38 126 37 150V300H26Z", "#a8d79a") + r(33, 176, 5, 110, "#dff2c8") + p("M18 156Q64 168 112 156V163Q64 176 18 163Z", "#86b94f"))
    o += r(49, 30, 32, 9, "#1f5642", 3) + p("M53 4Q65 0 77 4L75 27H55Z", WOOD) + p("M68 2Q74 2 77 4L75 27H68Z", WOOD_D) + s("M58 12h7M60 19h5", WOOD_L, 2)
    return o + label(18, 190, 94, 74)


art("oil-tall", 160, 346, oil_tall(), 78, 0.42)


def oil_clear():  # see-through bottle, half full, steel pourer
    d = "M42 82Q46 66 46 46H74Q74 66 78 82Q104 92 106 124L102 226Q100 240 86 241H34Q20 240 18 226L14 124Q16 92 42 82Z"
    o = foot(60, 238, 42)
    o += solid(d, "#d5eae0", r(78, 40, 60, 220, "#acd0c4") + p("M14 128Q60 140 106 128V250H14Z", "#efb928") + p("M76 134Q92 132 106 128V250H76Z", "#cf8f1a") + p("M14 126Q60 138 106 126V133Q60 146 14 133Z", "#fce48a")
        + p("M22 134Q24 104 44 94L48 60H54V98Q36 110 34 136L38 222H28Z", "#fffdf2") + r(90, 140, 6, 76, "#f3cf5c"))
    o += r(42, 42, 36, 9, "#8fb8ac", 4) + p("M50 44V32L58 28V12Q60 4 72 2L84 0L86 7L74 11Q69 13 69 18V28L72 32V44Z", SIL) + p("M66 44V28V16Q68 9 86 5L86 7L74 11Q69 13 69 18V28L72 32V44Z", SIL_DD) + s("M55 41V34L62 29V15", SIL_L, 2.5)
    return o + label(17, 152, 86, 58)


art("oil-clear", 146, 256, oil_clear(), 78, 0.42)


def tin():  # enamel salt tin
    d = "M14 44H130V170Q72 192 14 170Z"
    o = foot(72, 180, 56)
    o += solid(d, COB, r(98, 20, 40, 180, COB_D) + r(120, 20, 20, 180, "#1e3370") + r(20, 44, 9, 126, COB_L) + p("M14 58Q72 78 130 58V68Q72 88 14 68Z", CREAM) + p("M98 71Q116 66 130 61V68Q116 74 98 80Z", CREAM_D))
    o += p("M8 30Q8 22 14 20H130Q136 22 136 30V46Q72 68 8 46Z", CREAM) + p("M98 22H130Q136 22 136 30V46Q118 53 98 56Z", CREAM_D) + e(72, 25, 63, 18, PAPER) + e(80, 28, 48, 11, CREAM) + p("M62 20Q62 8 72 8Q82 8 82 20Q72 26 62 20Z", RED) + p("M74 8Q82 8 82 20Q78 23 74 23Z", RED_D) + e(68, 13, 3, 2.4, "#ffc2a8")
    return o + label(14, 92, 116, 58, 11)


art("tin", 172, 200, tin(), 80, 0.42)


def mill():  # turned wooden pepper mill
    d = "M30 74Q24 100 34 122Q50 142 32 168Q14 190 14 244Q14 256 26 257H74Q86 256 86 244Q86 190 68 168Q50 142 66 122Q76 100 70 74Z"
    head = "M50 22C76 22 80 44 72 58Q70 70 62 74H38Q30 70 28 58C20 44 24 22 50 22Z"
    o = foot(50, 254, 34)
    sh = r(58, 0, 60, 270, WOOD_D) + r(74, 0, 30, 270, WOOD_DD) + p("M28 80Q26 100 36 118H41Q35 100 37 80ZM21 240Q20 196 36 176H42Q30 200 30 240Z", WOOD_L)
    o += solid(d, WOOD, sh + p("M10 236Q50 248 90 236V242Q50 254 10 242Z", WOOD_DD))
    o += r(28, 70, 44, 8, SIL, 3) + r(56, 70, 16, 8, SIL_DD, 3)
    o += solid(head, WOOD, r(58, 0, 60, 80, WOOD_D) + r(70, 0, 30, 80, WOOD_DD) + p("M32 50Q29 34 44 28L46 33Q38 38 38 52Z", "#f7d9a8"))
    o += e(50, 15, 9, 9, SIL_D) + e(48, 13, 5.5, 5.5, SIL_L)
    return o + label(13, 194, 74, 42, 6)


art("mill", 130, 272, mill(), 82, 0.42)


def jar(w, h, fill, fill_d, fill_l, lid, lid_d, lid_l, spots):
    cx = w / 2 + 6
    x0, x1 = 16, w - 4
    d = f"M{x0 + 10} 40H{x1 - 10}Q{x1} 46 {x1} 62V{h - 34}Q{x1} {h - 20} {x1 - 14} {h - 17}Q{cx} {h - 6} {x0 + 14} {h - 17}Q{x0} {h - 20} {x0} {h - 34}V62Q{x0} 46 {x0 + 10} 40Z"
    o = foot(cx, h - 18, (x1 - x0) / 2 - 4)
    top = 70
    o += solid(d, "#dcebe2", r(x1 - 26, 30, 40, h, "#b3cfc4") + p(f"M{x0} {top}Q{cx} {top + 14} {x1} {top}V{h}H{x0}Z", fill) + p(f"M{x1 - 30} {top + 8}Q{x1 - 10} {top + 4} {x1} {top}V{h}H{x1 - 30}Z", fill_d) + p(f"M{x0} {top}Q{cx} {top + 14} {x1} {top}Q{cx} {top - 11} {x0} {top}Z", fill_l) + spots + r(x0 + 7, 56, 8, h - 100, "#fffdf2", 4))
    o += p(f"M{x0 + 4} 20Q{x0 + 4} 12 {x0 + 12} 11H{x1 - 12}Q{x1 - 4} 12 {x1 - 4} 20V40Q{cx} 53 {x0 + 4} 40Z", lid) + p(f"M{x1 - 34} 11H{x1 - 12}Q{x1 - 4} 12 {x1 - 4} 20V40Q{x1 - 18} 45 {x1 - 34} 46Z", lid_d) + e(cx, 16, (x1 - x0) / 2 - 5, 9, lid_l)
    return o


def specks(pts, c, k=1.0):
    return "".join(e(x, y, 5 * k, 3 * k, c, a) for x, y, a in pts)


chilli = specks([(34, 92, 20), (52, 100, 80), (74, 94, -30), (96, 98, 10), (40, 176, 60), (66, 182, -10), (92, 176, 30), (112, 90, 50)], "#f0705a") + specks([(44, 86, 0), (84, 88, 40), (60, 88, -60), (104, 180, 0), (52, 186, 30)], YEL)
art("jar-chilli", 176, 208, jar(150, 208, RED, RED_D, RED_L, WOOD, WOOD_D, WOOD_L, chilli) + label(16, 108, 130, 58, 10), 80, 0.42)
herb = specks([(32, 90, 20), (50, 96, 80), (70, 92, -30), (88, 94, 10), (36, 204, 60), (60, 210, -10), (84, 206, 30)], LEAF_L, .9) + specks([(42, 88, 0), (78, 88, 40), (52, 204, -60), (74, 200, 0)], LEAF_DD, .9)
art("jar-herb", 146, 236, jar(116, 236, LEAF, LEAF_D, LEAF_L, SIL, SIL_DD, SIL_L, herb) + label(16, 122, 96, 62, 8), 80, 0.42)


def jug():  # the chosen one: coral ceramic oil jug, spout to the left
    d = "M88 60C86 84 70 92 58 116C40 152 48 214 78 228Q124 246 172 228C202 214 210 152 192 116C180 92 164 84 162 60Z"
    o = foot(126, 232, 62)
    o += s("M172 78C232 56 252 128 198 174", CORAL_D, 21) + s("M174 74C224 58 240 118 199 160", CORAL, 14) + s("M182 70C212 64 224 88 218 112", CORAL_L, 4)
    # spout
    o += p("M66 128C40 118 34 84 12 72L20 58C52 62 62 92 84 98Z", CORAL) + p("M66 128C40 118 34 84 12 72L15 67C44 80 50 112 76 116Z", CORAL_D) + e(16, 65, 5, 9, "#7c3a35", 28) + s("M28 64C46 70 54 88 72 98", CORAL_L, 4)
    o += solid(d, CORAL, p("M166 40H230V250H120Q186 230 180 150Q176 100 150 80Z", CORAL_D) + p("M186 100Q212 180 160 240H220V100Z", "#a9483f") + p("M66 120Q52 150 58 186Q60 200 68 208Q64 160 84 118Q92 104 98 90L92 84Q76 100 66 120Z", CORAL_L)
        + p("M84 74Q124 90 166 74V84Q124 100 84 84Z", CREAM) + p("M140 86Q154 82 166 74V84Q154 90 140 94Z", CREAM_D))
    o += p("M80 50Q78 62 88 66Q124 78 162 66Q172 62 170 50Z", CORAL) + p("M140 50H170Q172 62 162 66Q152 70 140 71Z", CORAL_D) + e(125, 50, 45, 13, CORAL_L) + e(125, 51, 37, 9, "#7c3a35")
    o += p("M108 50Q108 26 125 26Q142 26 142 50Q125 60 108 50Z", WOOD) + p("M128 26Q142 28 142 50Q136 54 128 55Z", WOOD_D) + e(125, 28, 14, 5, WOOD_L)
    return o + solid("M64 128Q126 144 186 128Q194 164 186 200Q126 218 66 200Q56 164 64 128Z", PAPER, p("M160 120H200V220H150Q172 180 160 120Z", "#e9dfc8"))


art("jug", 262, 256, jug(), 70, 0.45)


def nest():
    import subprocess
    from pathlib import Path

    return subprocess.run(["node", str(Path(__file__).with_name("nest.mjs"))], capture_output=True, text=True, check=True).stdout


art("nest", 300, 230, nest(), 10, 0.3)


art("gloss", 190, 96, s("M16 58Q40 78 78 80", "#f3b52a", 8) + s("M18 55Q42 74 78 77", "#fff0a8", 3) + s("M112 84Q150 80 172 58", "#f3b52a", 7) + s("M40 30Q60 44 92 45", "#f6c53a", 6) + s("M42 28Q60 41 90 42", "#fff6cc", 2.6) + s("M124 34Q142 28 150 18", "#f6c53a", 6) + e(100, 66, 9, 5, "#f8cf52") + e(98, 64, 4, 2, "#fffbe0") + e(60, 60, 6, 3.6, "#f8cf52"), 10, 0.3)
art("oil", 26, 210, s("M13 8Q9 100 13 202", "#cf8f1a", 13) + s("M12 8Q8 100 12 202", "#f3c33c", 8) + s("M10 14Q7 100 10 190", "#fff0a8", 2.6), 86, 0.3)


# ---------------------------------------------------------------- soup pot
# Three layers around the soup, so potatoes and projects can go in and out.
PX, PY, PRX, PRY = 230, 96, 170, 50


def pot_back():
    o = p("M96 322Q230 356 372 318L452 326Q400 362 250 364Q120 362 96 322Z", SHADE)
    o += e(PX, PY, PRX, PRY, RED_L) + e(PX, PY + 3, PRX - 9, PRY - 7, "#e8d6b4") + e(PX + 4, PY + 20, PRX - 20, PRY - 16, "#cdb48a")
    o += p(f"M{PX + 40} {PY - 36}Q{PX + 160} {PY - 24} {PX + 156} {PY + 14}Q{PX + 120} {PY - 14} {PX + 40} {PY - 36}Z", PAPER)
    return o


def soup():
    o = e(PX, PY + 14, PRX - 12, PRY - 13, "#d98f2c") + e(PX, PY + 12, PRX - 15, PRY - 16, "#f0ad43")
    o += p(f"M{PX - 120} {PY + 12}Q{PX - 60} {PY - 14} {PX + 20} {PY - 6}Q{PX - 40} {PY + 6} {PX - 70} {PY + 20}Q{PX - 100} {PY + 26} {PX - 120} {PY + 12}Z", "#f9cf78")
    o += p(f"M{PX + 20} {PY + 26}Q{PX + 80} {PY + 22} {PX + 128} {PY + 8}Q{PX + 110} {PY + 34} {PX + 30} {PY + 40}Z", "#df9632")
    for x, y, a, b, c in [(-70, 24, 12, 5, LEAF), (60, 2, 11, 5, LEAF_L), (96, 18, 13, 6, "#ea6a3a"), (-20, 34, 13, 6, "#ea6a3a"), (-104, 10, 9, 4, "#ea6a3a"), (22, 16, 9, 4, LEAF_D), (-42, 4, 10, 4, "#fbe3a6")]:
        o += e(PX + x, PY + y, a, b, c, x % 30 - 12)
    return o


def pot_front():
    body = f"M{PX - PRX} {PY}A{PRX} {PRY} 0 0 0 {PX + PRX} {PY}V130C{PX + PRX - 2} 226 {PX + PRX - 8} 276 {PX + PRX - 24} 300Q{PX} 368 {PX - PRX + 24} 300C{PX - PRX + 8} 276 {PX - PRX + 2} 226 {PX - PRX} 130Z"
    o = ""
    for side in (-1, 1):
        x = PX + side * (PRX - 4)
        o += s(f"M{x} 138C{x + side * 58} 126 {x + side * 60} 184 {x} 188", RED_DD, 25) + s(f"M{x} 135C{x + side * 54} 124 {x + side * 56} 176 {x} 181", RED if side < 0 else RED_D, 18) + s(f"M{x + side * 12} 130C{x + side * 40} 126 {x + side * 46} 146 {x + side * 42} 156", RED_L, 4)
    o += solid(body, RED, p(f"M{PX + 74} 90H420V380H{PX - 30}Q{PX + 90} 330 {PX + 74} 90Z", RED_D) + p(f"M{PX + 132} 90H420V340H{PX + 60}Q{PX + 140} 290 {PX + 132} 90Z", RED_DD)
        + p("M74 150Q76 236 98 288Q104 300 116 302Q96 240 98 158Q86 156 74 150Z", RED_L) + p("M108 166Q108 220 118 262L126 264Q118 214 120 170Z", "#ffb39c")
        + p(f"M56 294Q{PX} 372 420 284V380H56Z", RED_DD) + p(f"M56 96Q{PX - PRX} 150 {PX} 158Q{PX + PRX} 150 420 96V112Q{PX + PRX} 166 {PX} 172Q{PX - PRX} 164 56 112Z", RED_D))
    # near rim, open above so the soup shows
    o += p(f"M{PX - PRX} {PY}A{PRX} {PRY} 0 0 0 {PX + PRX} {PY}L{PX + PRX - 9} {PY + 3}A{PRX - 9} {PRY - 7} 0 0 1 {PX - PRX + 9} {PY + 3}Z", RED_L)
    return o + p(f"M{PX + 40} {PY + 49}A{PRX} {PRY} 0 0 0 {PX + PRX} {PY}L{PX + PRX - 9} {PY + 3}A{PRX - 9} {PRY - 7} 0 0 1 {PX + 40} {PY + 43}Z", RED)


def lid():
    d = "M22 112C30 62 110 34 200 34C290 34 370 62 378 112Q372 160 200 164Q28 160 22 112Z"
    o = solid(d, RED, p("M250 30Q380 50 400 120V180H190Q330 160 330 110Q320 60 250 30Z", RED_D) + p("M20 112Q28 152 200 156Q372 152 380 112V180H20Z", RED_DD) + p("M52 104Q66 66 140 50L146 56Q90 74 76 108Z", RED_L) + p("M92 92Q100 74 136 64L140 69Q112 78 106 96Z", "#ffb39c"))
    o += p("M20 112Q30 146 200 150Q370 146 380 112Q376 134 340 146Q290 160 200 161Q110 160 60 146Q24 134 20 112Z", RED_L)
    o += p("M176 38Q178 24 170 14Q176 2 200 2Q224 2 230 14Q222 24 224 38Q200 48 176 38Z", YEL_D) + p("M170 14Q176 2 200 2Q224 2 230 14Q214 24 200 24Q184 24 170 14Z", YEL) + e(190, 10, 12, 4, "#fff4c6")
    return o


art("pot-back", 460, 372, pot_back(), 12, 0.55)
art("soup", 460, 160, soup(), 6, 0.45)
art("pot-front", 460, 372, pot_front(), 78, 0.55)
art("lid", 400, 170, lid(), 10, 0.55)
art("bubble", 60, 48, e(30, 26, 26, 19, "#d98f2c") + e(29, 23, 24, 17, "#f3b552") + e(22, 17, 9, 5, "#fff0c4") + e(36, 32, 12, 4, "#e59f38"), 10, 0.3)


# ------------------------------------------------------- potatoes and peel
SPUD_SHAPE = "M8 46C4 24 24 6 52 8C72 4 104 12 110 36C116 62 96 82 66 80C40 86 12 74 8 46Z"
SPUD_SHAPE_B = "M10 40C10 16 34 4 56 8C82 6 98 24 96 46C96 70 74 82 50 78C26 80 10 64 10 40Z"


def potato(d):
    return solid(d, SPUD, p("M112 20Q112 60 70 70Q36 78 10 60V96H120V20Z", SPUD_D) + p("M118 44Q104 82 60 82Q90 78 100 56Q106 40 104 24Z", SPUD_DD)
        + p("M18 36Q26 14 54 14Q40 22 34 34Q28 46 20 50Z", SPUD_L) + e(66, 32, 7, 3.6, SPUD_DD, 20) + e(42, 54, 6, 3, SPUD_DD, -14) + e(84, 52, 5, 2.6, "#5a3a1c", 8) + e(65, 30, 7, 2.4, SPUD_L, 20) + e(80, 26, 3, 2, SPUD_D) + e(28, 60, 3, 2, SPUD_DD))


def peeled(d):
    return solid(d, FLESH, p("M112 26Q108 62 68 70Q36 76 10 62V96H120V26Z", FLESH_D) + p("M16 38Q24 14 56 13Q42 22 34 34Q28 46 20 52Z", FLESH_L)
        + p("M44 26L74 20L84 30L54 38Z", "#fbe9ab") + p("M36 46L64 42L70 54L42 60Z", "#efd17e") + p("M76 40L98 36L96 52L78 54Z", "#efd17e"))


art("spud", 120, 90, potato(SPUD_SHAPE), 24, 0.4)
art("spud-b", 106, 88, potato(SPUD_SHAPE_B), 60, 0.4)
art("spud-peeled", 120, 90, peeled(SPUD_SHAPE), 24, 0.4)
art("spud-shadow", 150, 44, e(80, 22, 66, 14, SHADE), 5, 0.4)


def ribbon(pts, w):
    """A strip of peel turning over itself: skin outside, pale flesh inside."""
    import math
    n = len(pts)
    def side(i, k):
        x0, y0 = pts[max(0, i - 1)]
        x1, y1 = pts[min(n - 1, i + 1)]
        q = math.hypot(x1 - x0, y1 - y0) or 1
        return pts[i][0] - (y1 - y0) / q * k, pts[i][1] + (x1 - x0) / q * k
    o = ""
    for i in range(n - 1):
        turn = math.cos(i / (n - 1) * math.pi * 3.2)
        k0 = w * (.35 + .65 * abs(turn)) * (0.45 if i in (0, n - 2) else 1)
        a, b, c, d = side(i, k0 / 2), side(i + 1, k0 / 2), side(i + 1, -k0 / 2), side(i, -k0 / 2)
        body, edge = (SPUD, SPUD_DD) if turn > 0 else (FLESH, SPUD_D)
        o += p("M%.1f %.1fL%.1f %.1fL%.1f %.1fL%.1f %.1fZ" % (*a, *b, *c, *d), body, f'stroke="{body}" stroke-width="1.5"') + s("M%.1f %.1fL%.1f %.1f" % (*a, *b), edge, 3)
    return o


def spiral(x, y, r0, r1, turns, start=0.0, squash=.72, drop=0.0, n=46):
    import math
    out = []
    for i in range(n):
        t = i / (n - 1)
        a = start + math.tau * turns * t
        q = r0 + (r1 - r0) * t
        out.append((x + q * math.cos(a) + drop * .25 * t, y + q * squash * math.sin(a) + drop * t))
    return out


art("peel", 110, 130, ribbon(spiral(50, 30, 28, 30, 1.7, 3.4, .5, 62), 19), 30, 0.32)
art("peel-b", 120, 80, ribbon(spiral(58, 38, 42, 16, 1.25, 2.6, .66), 17), 30, 0.32)
art("peel-pile", 230, 92, e(120, 74, 104, 13, SHADE) + ribbon(spiral(56, 58, 34, 14, 1.2, 2.2, .55), 16) + ribbon(spiral(172, 58, 38, 16, 1.2, .4, .5), 16) + ribbon(spiral(116, 48, 46, 18, 1.35, 3.1, .5), 18), 20, 0.32)


# ------------------------------------------------------------------ basket
def basket_back():
    o = e(178, 200, 158, 24, SHADE) + e(165, 72, 150, 42, WOOD_D) + e(165, 76, 138, 34, WOOD_DD) + e(165, 88, 128, 26, "#54301a")
    return o


def basket_front():
    d = "M15 72A150 42 0 0 0 315 72C314 124 300 168 284 188Q165 230 46 188C30 168 16 124 15 72Z"
    weave = ""
    for row in range(5):
        y = 104 + row * 22
        for i in range(-1, 12):
            x = i * 30 + (15 if row % 2 else 0)
            dip = 34 * (1 - ((x + 15 - 165) / 165) ** 2)
            c, h = (WOOD_L, "#f3cf9b") if x < 90 else ((WOOD, WOOD_L) if x < 210 else (WOOD_D, WOOD))
            weave += f'<g transform="translate({x} {y + dip - 30}) rotate({(165 - x) * -.03})">' + r(1, 0, 27, 17, WOOD_DD, 7) + r(1, -1, 26, 14, c, 6) + r(4, 1, 15, 4, h, 2) + "</g>"
    o = solid(d, WOOD_DD, weave)
    o += s("M15 72A150 42 0 0 0 315 72", WOOD_DD, 20) + s("M15 70A150 42 0 0 0 315 70", WOOD, 14)
    for i in range(15):
        import math
        a = math.pi * (0.04 + i * .066)
        x, y = 165 + 150 * math.cos(a), 70 + 42 * math.sin(a)
        o += s(f"M{x - 5:.0f} {y - 7:.0f}L{x + 5:.0f} {y + 7:.0f}", WOOD_L if x < 200 else WOOD_D, 4.5)
    return o


art("basket-back", 340, 230, basket_back(), 8, 0.45)
art("basket-front", 340, 230, basket_front(), 20, 0.36)


# ------------------------------------------------------------------- hands
def finger(d, w, c=SKIN, dx=3, dy=3, lit=SKIN_L):
    # no outline: each finger only shades the one beside it, and its base
    # melts into the hand
    o = g(s(d, SKIN_DD, w), f"translate({dx} {dy})") + s(d, c, w)
    return o + (g(s(d, lit, w * .3), f"translate({-w * .16} {-w * .2})") if lit else "")


def nail(x, y, a, k=1.0):
    return e(x, y, 7.5 * k, 5 * k, "#f9dcc6", a)


def sleeve(d, dark, cuff, cuff_dark, lite):
    return solid(d, COB, p(dark, COB_D) + p(lite, COB_L)) + p(cuff, CREAM) + p(cuff_dark, CREAM_D)


def hand_left_back():
    # forearm from the lower left; the potato lies in the palm, fingers curl
    # round under it and their tips come up on the far side
    o = p("M92 262L36 216C70 172 104 142 138 104L212 176C178 206 138 232 92 262Z", SKIN) + p("M92 262L64 238C112 214 150 186 180 156L212 176C178 206 138 232 92 262Z", SKIN_D)
    palm = "M122 122C126 92 150 74 186 78C226 84 262 110 268 140C266 176 232 200 194 196C152 194 118 164 122 122Z"
    o += solid(palm, SKIN, p("M140 180Q200 168 276 120V210H140Z", SKIN_D) + p("M128 122Q134 92 164 82Q150 104 144 132Z", SKIN_L))
    o += finger("M196 170C236 182 270 172 288 142", 25, SKIN_D, 2, 4, SKIN) + nail(289, 138, -64, .9)
    o += finger("M180 176C222 200 262 194 284 166", 26, SKIN, 2, 4) + nail(284, 164, -48)
    o += finger("M162 172C196 212 236 214 264 190", 26, SKIN, 2, 4) + nail(264, 188, -36)
    o += finger("M148 164C168 210 202 226 234 214", 24, SKIN, 2, 4) + nail(235, 212, -18)
    o += sleeve("M62 160C24 194 -30 214 -110 206C-330 184 -560 170 -770 140V318C-560 338 -330 344 -120 334C0 330 70 298 128 236Z", "M128 226C60 286 -10 306 -120 304C-330 304 -560 292 -770 268V330C-560 350 -330 350 -120 340C0 336 78 304 140 246Z", "M48 172L74 152L136 232L112 254Z", "M88 224L118 208L136 232L112 254Z", "M56 176C10 212 -40 226 -120 222C-330 204 -560 190 -770 160V184C-560 210 -330 224 -120 240C-40 244 20 226 64 190Z")
    o += s("M-20 238Q-8 270 -30 300M-60 236Q-42 262 -52 286", COB_D, 6)  # folds at the elbow
    return o


def hand_left_thumb():
    # the ball of the thumb grows out of the palm and rests on the potato
    o = g(p("M118 150C112 116 140 84 186 80C206 78 224 82 226 94C226 106 210 108 196 108C172 110 160 124 156 148C150 168 124 170 118 150Z", SKIN_DD), "translate(2 5)")
    o += p("M118 150C112 116 140 84 186 80C206 78 224 82 226 94C226 106 210 108 196 108C172 110 160 124 156 148C150 168 124 170 118 150Z", SKIN)
    return o + s("M130 128C140 104 164 92 194 90", SKIN_L, 8) + e(212, 91, 10, 6, "#f9dcc6", 6) + s("M168 94Q174 99 174 106", SKIN_D, 2.4)


# the arms run on past the side of any screen
art("hand-left", 1080, 350, g(hand_left_back(), "translate(760 0)"), 8, 0.42)
art("hand-left-thumb", 320, 300, hand_left_thumb(), 30, 0.36)


def hand_right():
    # peeler first, then the fist that closes round its handle
    o = s("M92 176L250 142", INK, 23) + s("M92 172L246 139", "#2f5f52", 13)
    o += s("M94 176L52 156M94 176L64 212", SIL_DD, 12) + s("M92 173L51 154M92 173L62 209", SIL, 7)
    o += s("M49 152L62 212", SIL_DD, 12) + s("M47 152L59 210", SIL_L, 6)
    # thumb along the underside of the handle, pointing at the blade
    o += finger("M214 176C184 190 150 190 126 178", 25, SKIN_D, 1, 4, SKIN) + nail(124, 175, 14, .9)
    # wrist and the back of the hand
    o += p("M206 56C250 42 300 38 350 34L356 122C318 134 282 146 252 150Z", SKIN) + p("M250 122Q310 108 354 86L356 122C318 134 282 146 252 150Z", SKIN_D)
    back = "M142 108C146 66 186 46 236 48C276 52 296 84 284 124C276 150 250 158 214 156C170 158 138 142 142 108Z"
    o += solid(back, SKIN, p("M230 160Q276 130 280 60H310V180H230Z", SKIN_D) + p("M156 92Q170 60 214 54Q190 72 180 96Z", SKIN_L))
    # four fingers folded over the handle, each tucked beside the next
    for x0, y0, x1, y1, w in [(266, 112, 254, 160, 26), (238, 104, 226, 171, 28), (208, 102, 196, 178, 29), (178, 106, 166, 181, 28)]:
        o += finger(f"M{x0} {y0}C{x0 - 12} {y0 + 16} {x1 - 10} {y1 - 30} {x1} {y1}", w, SKIN, 4, 2, None)
        o += s(f"M{x0 - 12} {y0 + 14}C{x0 - 18} {y0 + 26} {x1 - 14} {y1 - 24} {x1 - 8} {y1 - 6}", SKIN_L, 7) + s(f"M{x0 - 20} {y0 + 30}q8 -3 15 1", SKIN_D, 2.4)
    for x, y in [(262, 92), (234, 82), (205, 80), (178, 86)]:
        o += s(f"M{x - 8} {y + 3}Q{x} {y - 5} {x + 9} {y + 3}", SKIN_L, 5) + s(f"M{x - 5} {y + 9}Q{x + 3} {y + 5} {x + 10} {y + 10}", SKIN_D, 3)
    # sleeve
    return o + sleeve("M324 18C520 -2 800 0 1290 -24V206C860 186 560 164 334 140Z", "M328 108C560 122 860 142 1290 150V212C860 192 560 168 334 142Z", "M308 22L340 16L352 142L318 146Z", "M314 100L348 90L352 142L318 146Z", "M352 32C560 14 860 14 1290 -6V22C860 38 560 38 354 48Z") + s("M396 36Q414 74 402 116M440 40Q452 66 446 92", COB_D, 6)


art("hand-right", 1270, 256, g(hand_right(), "translate(0 26)"), 175, 0.4)


# ------------------------------------------------------- peeling machine
def machine_back():
    o = p("M64 424Q230 462 404 420L486 428Q430 468 250 470Q100 466 64 424Z", SHADE)
    o += e(218, 246, 104, 104, INK) + e(212, 240, 92, 92, "#24493f") + e(222, 254, 82, 80, "#1c3f37")
    return o


def roller():
    import math
    o = e(95, 95, 92, 92, "#3f7d6f")
    for i in range(18):
        a = math.tau * i / 18
        o += s(f"M{95 + 56 * math.cos(a):.1f} {95 + 56 * math.sin(a):.1f}L{95 + 86 * math.cos(a + .16):.1f} {95 + 86 * math.sin(a + .16):.1f}", MINT if i % 2 else YEL_L, 7)
    return o + e(95, 95, 58, 58, "#2f6659") + e(88, 88, 40, 38, "#3f7d6f")


def machine_front():
    hole = "M218 142a104 104 0 1 0 .1 0Z"
    shell = "M44 190C44 126 86 104 140 102H300C360 104 398 130 398 190V372C398 406 382 418 350 420H92C58 418 44 404 44 372Z"
    # feet, funnel
    o = r(76, 408, 52, 28, PLUM, 10) + r(314, 408, 52, 28, PLUM, 10) + r(80, 410, 20, 9, PLUM_L, 4) + r(318, 410, 20, 9, PLUM_L, 4)
    o += p("M150 112L118 30H320L288 112Q218 126 150 112Z", CORAL) + p("M252 30H320L288 112Q268 118 246 119Z", CORAL_D) + p("M132 42H156L176 110H160Z", CORAL_L)
    o += e(219, 30, 104, 22, CREAM) + e(219, 32, 90, 15, "#7c3a35") + p("M130 32Q150 48 219 48Q288 48 308 32Q300 58 219 60Q138 58 130 32Z", CREAM_D)
    # chute to the right
    o += p("M384 268L486 318V352L384 330Z", SIL_D) + p("M384 262L488 314L482 324L384 278Z", SIL_L) + p("M384 312L486 344V354L384 334Z", SIL_DD)
    ids = "kshell"
    o += f'<mask id="{ids}"><path d="{shell}" fill="#fff"/><path d="{hole}" fill="#000"/></mask><g mask="url(#{ids})">' + p(shell, COB)
    o += p("M330 90H410V430H250Q330 400 336 330Z", COB_D) + p("M372 110H410V430H330Q376 400 372 330Z", "#1e3370") + p("M40 360Q220 384 400 350V430H40Z", COB_D)
    o += p("M58 196C58 140 92 118 142 116H250Q150 126 112 142Q78 160 76 220V320H58Z", COB_L) + p("M44 344Q220 366 398 336V348Q220 380 44 358Z", CREAM) + "</g>"
    # porthole ring and glass glints
    o += f'<circle cx="218" cy="246" r="106" fill="none" stroke="{SIL_DD}" stroke-width="20"/><circle cx="216" cy="243" r="106" fill="none" stroke="{SIL}" stroke-width="13"/>'
    o += s("M118 210A106 106 0 0 1 196 139", SIL_L, 7)
    for i in range(8):
        import math
        a = math.tau * (i + .5) / 8
        o += e(216 + 106 * math.cos(a), 244 + 106 * math.sin(a), 4, 4, SIL_DD)
    o += s("M146 218Q158 186 188 172", "#eef7f2", 9) + s("M142 242Q142 236 143 232", "#eef7f2", 8)
    # peel drawer, lamp, dial seat
    o += r(74, 372, 118, 34, PLUM, 10) + r(82, 378, 102, 15, "#241d2a", 6)
    o += e(258, 390, 11, 11, CREAM_D) + e(256, 388, 9, 9, RED) + e(253, 385, 3.4, 3, "#ffc2a8") + e(292, 390, 11, 11, CREAM_D) + e(290, 388, 9, 9, YEL) + e(287, 385, 3.4, 3, "#fff4c6")
    return o


def wheel():
    import math
    o = ""
    for i in range(10):
        a = 360 * i / 10
        o += f'<rect x="51" y="4" width="18" height="24" rx="5" fill="{YEL_D}" transform="rotate({a} 60 60)"/>'
    o += e(61, 62, 44, 44, YEL_D) + e(59, 58, 42, 41, YEL) + e(60, 60, 28, 28, YEL_D)
    for i in range(5):
        a = math.tau * i / 5
        o += s(f"M60 60L{60 + 32 * math.cos(a):.1f} {60 + 32 * math.sin(a):.1f}", YEL, 9)
    return o + e(60, 60, 12, 12, RED_D) + e(58, 58, 10, 10, RED) + e(55, 54, 4, 3, "#ffc2a8")


art("machine-back", 490, 480, machine_back(), 12, 0.55)
art("roller", 190, 190, roller(), 30, 0.4)
art("machine-front", 490, 480, machine_front(), 80, 0.5)
art("wheel", 120, 120, wheel(), 30, 0.36)


# ----------------------------------------------------- a little bit about me
def chart():
    # laid over the screen of the opening's own laptop (public/paint/laptop.webp)
    o = r(0, 0, 246, 180, "#fdf6e2") + p("M0 0H140L60 180H0Z", PAPER)
    for i, (h, c, d) in enumerate([(32, MINT_D, MINT_DD), (54, YEL, YEL_D), (42, CORAL, CORAL_D), (80, MINT_D, MINT_DD), (104, COB_L, COB)]):
        x = 22 + i * 42
        o += r(x, 158 - h, 24, h, c) + r(x + 17, 158 - h, 7, h, d)
    return o + r(13, 157, 220, 4, PLUM_L) + r(16, 15, 62, 7, SIL, 3) + r(16, 28, 40, 7, SIL, 3)


def tent():
    o = p("M8 112L150 108L168 118L30 124Z", LEAF_DD)
    o += p("M70 20L128 26L162 108L118 114Z", YEL_D) + p("M70 20L128 26L138 50L82 48Z", "#e7ab2c")
    o += solid("M70 20L120 114H12Z", YEL, p("M70 20L54 114H12Z", YEL_L)) + p("M70 48L88 114H50Z", PLUM) + p("M70 48L88 114H78Z", "#7c5a3a") + p("M70 48L50 114L42 112Z", CREAM)
    return o + s("M70 22V6", WOOD_D, 4) + p("M71 4L96 10L71 18Z", RED)


def boot(x, y, k, c, d, l, flip=1):
    b = "M24 8H78Q84 60 84 108Q108 118 128 132Q144 144 140 160H22Q18 120 22 86Z"
    return g(solid(b, c, p("M64 0H150V170H100Q70 120 64 0Z", d) + p("M30 20H40Q38 80 36 130H28Z", l) + p("M96 126Q116 132 126 144Q112 140 96 138Z", l) + p("M10 148Q80 158 150 146V170H10Z", d))
        + r(18, 158, 124, 10, PLUM, 4) + e(51, 9, 28, 7, l) + e(52, 10, 22, 4.5, "#7c5a3a"), f"translate({x} {y}) scale({k * flip} {k})")


def boots():
    o = e(230, 214, 216, 13, SHADE)
    o += boot(4, 32, 1.06, CORAL, CORAL_D, CORAL_L) + boot(66, 38, 1.06, "#e67a64", CORAL_D, CORAL_L)
    o += boot(214, 104, .64, COB, COB_D, COB_L) + boot(254, 107, .64, COB, COB_D, COB_L)
    return o + boot(346, 138, .45, LEAF, LEAF_D, LEAF_L) + boot(375, 140, .45, LEAF, LEAF_D, LEAF_L)


def tomato(x, y, k):
    return g(e(6, 26, 40, 9, SHADE) + solid("M-36 0C-36 -24 -18 -32 0 -30C20 -32 38 -22 37 2C36 24 18 32 0 31C-20 32 -36 22 -36 0Z", RED, p("M20 -36H44V40H-20Q24 30 20 -36Z", RED_D) + p("M-28 -6Q-26 -20 -10 -22Q-20 -14 -22 -2Z", "#ffb39c")) + p("M0 -26L-18 -32L-6 -34L-2 -46L6 -34L20 -32L4 -26L8 -16Z", LEAF_D) + p("M0 -28L-14 -31L-5 -33L0 -42L3 -32Z", LEAF_L), f"translate({x} {y}) scale({k})")


def cooking():
    o = p("M30 262L420 262L470 276Q300 292 60 284Z", SHADE)
    # board
    o += p("M20 246L74 214H452L420 246Z", WOOD_L) + p("M20 246H420V264H20Z", WOOD_D) + p("M420 246L452 214V230L420 264Z", WOOD_DD) + s("M90 226H300M130 236H370", WOOD, 4)
    # copper pan
    o += p("M322 126L500 96Q512 96 510 108L330 150Z", PLUM) + p("M322 126L500 96L506 100L330 138Z", PLUM_L)
    o += solid("M116 118A108 26 0 0 0 332 118V178Q332 214 300 220Q224 236 148 220Q116 214 116 178Z", "#d97b47", p("M268 100H350V240H190Q270 220 268 100Z", "#a9532c") + p("M130 140Q130 190 146 208L158 210Q146 180 148 144Z", "#ffc79d")) + e(224, 118, 108, 26, "#f4a675") + e(224, 120, 98, 20, "#8c4426") + e(224, 126, 88, 14, "#e2572f") + p("M150 124Q190 112 236 118Q200 124 180 132Z", "#f58a5b")
    o += tomato(66, 206, .78) + basil_leaf(390, 236, 62, .62) + basil_leaf(392, 236, 20, .66)
    # garlic
    o += solid("M352 238C338 226 346 204 362 200L366 186L374 188L372 202C390 206 394 228 380 238Q366 246 352 238Z", PAPER, p("M374 190H400V250H362Q382 230 374 190Z", CREAM_D)) + s("M362 206Q354 220 360 238M370 206Q376 220 372 238", CREAM_DD, 2)
    return o


def flower_pot():
    o = e(122, 176, 92, 12, SHADE) + solid("M36 52H184L166 170Q110 186 54 170Z", "#c96d51", p("M134 40H200V190H100Q136 160 134 40Z", "#a14f3a") + p("M50 62H64L74 160H64Z", "#eb9a7e"))
    return o + p("M26 22Q26 16 32 16H188Q194 16 194 22V52Q110 70 26 52Z", "#dc8868") + p("M134 16H188Q194 16 194 22V52Q166 59 134 61Z", "#b65f48") + e(110, 18, 80, 13, "#eb9a7e") + e(110, 19, 70, 9, "#4b2f22")


def big_leaf(c, d, l):
    return p("M10 88C10 36 74 6 172 22C160 82 88 120 10 88Z", c) + p("M10 88C60 78 120 52 172 22C160 82 88 120 10 88Z", d) + p("M40 60C60 38 90 28 120 28C92 38 66 50 40 60Z", l) + s("M10 88C60 76 118 52 160 28", "#d6e79a", 3.4) + s("M54 74L58 46M86 63L94 36M82 66L104 82M114 50L134 62", l, 2.4)


def stem():
    # it starts in the pot's soil; every leaf is its own piece and hides a joint
    d = "M52 250C50 190 66 150 58 96C54 66 56 40 64 12L70 13C66 42 66 66 69 96C76 150 62 190 66 250Z"
    return solid(d, LEAF, p("M60 250C58 190 72 150 64 96C60 66 60 40 67 12H90V250Z", LEAF_D) + s("M55 246C54 190 69 150 61 96", LEAF_L, 2.6))


def guitar(k=1.0, body=("#c9803f", "#9a5426", "#eeb274"), uke=False):
    c, d, l = body
    shape = "M100 214C60 210 40 236 48 266C54 286 52 294 36 310C10 338 18 400 60 414Q100 424 140 414C182 400 190 338 164 310C148 294 146 286 152 266C160 236 140 210 100 214Z"
    o = r(88, 40, 24, 190, "#6b4128", 3) + r(103, 40, 9, 190, "#4b2c1b", 2)
    o += p("M82 4L118 4L114 48H86Z", c) + p("M104 4H118L114 48H104Z", d)
    for y in (12, 25, 38):
        o += e(78, y, 6, 4, SIL) + e(122, y, 6, 4, SIL_D)
    o += solid(shape, c, p("M124 200H200V430H90Q160 400 124 200Z", d) + p("M58 236Q50 256 62 276Q52 262 50 254ZM34 330Q24 366 44 392L54 396Q40 366 50 326Z", l))
    o += e(100, 300, 31, 30, l) + e(100, 300, 25, 24, "#3b231a") + r(66, 360, 68, 13, "#4b2c1b", 4) + r(88, 208, 24, 74, "#6b4128")
    o += "".join(s(f"M{x} 44V364", "#fff1d1", 1.8) for x in ((92, 97, 103, 108) if not uke else (93, 98, 103, 108)))
    return o


def keys():
    o = p("M20 118H420L446 132H60Z", SHADE) + r(8, 8, 416, 108, PLUM, 10) + r(8, 8, 416, 14, PLUM_L, 7) + r(20, 28, 392, 80, PAPER, 3)
    for i in range(1, 14):
        o += r(20 + i * 28 - 1.4, 28, 2.8, 80, CREAM_DD)
    for i in (0, 1, 3, 4, 5, 7, 8, 10, 11, 12):
        o += r(39 + i * 28, 28, 17, 48, "#241d2a", 2) + r(42 + i * 28, 30, 4, 38, PLUM_L, 2)
    return o + r(20, 100, 392, 8, CREAM_D)


def camera():
    o = p("M30 252H330L356 270H60Z", SHADE) + solid("M20 70Q20 50 40 50H300Q322 50 322 70V236Q322 256 300 256H40Q20 256 20 236Z", PLUM, p("M236 40H330V270H180Q250 230 236 40Z", "#241d2a") + r(20, 92, 310, 24, "#ef9438") + r(236, 92, 90, 24, "#c96a24") + p("M30 74Q30 60 44 60H110V70H42Z", PLUM_L))
    o += p("M112 52L126 14Q128 8 136 8H206Q214 8 216 14L230 52Z", SIL) + p("M186 8H206Q214 8 216 14L230 52H190Z", SIL_D) + r(38, 36, 46, 18, RED_D, 5) + r(40, 34, 40, 13, RED, 5) + r(258, 66, 44, 18, "#dff0f0", 4) + r(284, 66, 18, 18, SIL_D, 4)
    o += e(174, 162, 84, 84, SIL_DD) + e(170, 158, 80, 80, SIL) + e(172, 160, 62, 62, "#17131c") + e(172, 160, 44, 44, COB_D) + e(168, 156, 34, 34, COB) + e(176, 166, 17, 17, "#1e3370") + p("M142 152Q146 132 166 128Q154 138 152 154Z", "#eef4ff") + e(190, 180, 6, 5, COB_L)
    return o


def polaroid():
    o = p("M14 14L154 6L166 170L28 180Z", SHADE) + p("M6 8L148 0L160 164L18 172Z", PAPER) + p("M18 20L138 13L145 118L26 126Z", "#a9d3e0") + p("M22 84Q60 60 84 76Q112 52 142 70L145 118L26 126Z", LEAF) + p("M24 106Q70 88 144 98L145 118L26 126Z", LEAF_D) + e(110, 38, 12, 12, YEL) + p("M18 20L60 18L30 64Z", "#d3ebf0")
    return o


def hills():
    land = "M8 318C40 214 96 150 160 140C196 134 214 126 240 108C300 62 370 40 440 66C500 88 520 118 566 134C640 162 694 236 714 318Q360 340 8 318Z"
    o = e(372, 316, 342, 13, SHADE)
    o += solid(land, MINT_D, p("M0 200Q110 60 230 110Q160 150 110 220Q50 260 0 270Z", MINT) + p("M0 250Q160 160 330 224Q500 140 720 236V340H0Z", LEAF) + p("M330 224Q500 140 720 236V266Q540 200 420 246Q370 242 330 224Z", LEAF_L) + p("M0 306Q200 250 420 292T720 280V340H0Z", LEAF_D)
        + p("M560 130Q700 190 720 320H640Q650 210 560 130Z", LEAF_DD, 'opacity=".35"'))
    for x, y, k in [(96, 214, 1), (140, 222, .8), (560, 196, 1), (610, 206, .75), (520, 204, .7)]:
        o += g(r(-4, 0, 8, 26, WOOD_DD) + p("M0 -62L26 4H-26Z", LEAF_DD) + p("M0 -62L4 4H-26Z", LEAF_D), f"translate({x} {y}) scale({k})")
    return o


art("chart", 246, 180, chart(), 12, 0.42)
art("tent", 170, 126, tent(), 60, 0.4)
art("boots", 450, 232, boots(), 80, 0.42)
art("cooking", 516, 292, cooking(), 16, 0.42)
art("flower-pot", 220, 192, flower_pot(), 78, 0.45)
art("leaf-a", 182, 112, big_leaf(LEAF, LEAF_D, LEAF_L), 150, 0.42)
art("leaf-b", 182, 112, big_leaf("#3f8a4c", LEAF_DD, LEAF), 150, 0.42)
art("stem", 120, 256, stem(), 88, 0.36)
art("guitar", 200, 424, guitar(), 84, 0.42)
art("ukulele", 200, 424, guitar(1, ("#e6a93a", "#b8741f", "#fbdc92"), True), 84, 0.46)
art("keys", 450, 136, keys(), 6, 0.36)
art("camera", 360, 276, camera(), 14, 0.45)
art("polaroid", 172, 184, polaroid(), 10, 0.4)
art("hills", 720, 330, hills(), 8, 0.6)
art("note", 60, 80, e(20, 64, 16, 11, INK, -20) + s("M34 60V10Q50 18 52 34", INK, 6) + e(16, 60, 5, 3, "#3f7d6f", -20), 40, 0.3)


# ------------------------------------------------- pots for the opening desk
def pots():
    o = p("M30 236L300 236L348 248Q200 266 60 254Z", SHADE)
    # frying pan leaning at the back, handle up to the right
    o += s("M236 96L318 22", PLUM, 17) + s("M238 91L316 20", PLUM_L, 6) + e(160, 128, 116, 92, "#2f7450", -14) + e(156, 124, 108, 84, "#5c9785", -14) + e(160, 130, 92, 70, "#2f6659", -14) + p("M66 118Q78 62 140 52Q100 76 88 126Z", MINT)
    # yellow stock pot
    o += s("M62 176C20 168 20 208 62 208", YEL_D, 13) + solid("M56 146H226V226Q226 244 206 245H76Q56 244 56 226Z", YEL, p("M174 130H240V250H130Q178 230 174 130Z", YEL_D) + r(66, 160, 9, 70, "#fff4c6", 4)) + e(141, 146, 86, 17, YEL_L) + e(141, 147, 76, 12, "#a86d1a")
    # small coral milk pan resting in it, tilted
    o += g(s("M150 26L262 20", WOOD_D, 13) + s("M152 23L260 17", WOOD_L, 5) + solid("M16 14H152V72Q150 92 130 92H38Q18 92 16 72Z", CORAL, p("M112 0H170V100H78Q116 80 112 0Z", CORAL_D) + r(26, 26, 8, 50, CORAL_L, 4)) + e(84, 14, 68, 12, CORAL_L) + e(84, 15, 60, 8, "#7c3a35"), "translate(52 62) rotate(-9)")
    return o


art("pots", 350, 266, pots(), 70, 0.45)


# ---------------------------------------------------------- smoke and steam
def puff(blobs, seed):
    # each billow is lit from the upper left and sinks into the next one
    stops = "".join(f'<stop offset="{a}" stop-color="{c}"/>' for a, c in ((0, "#fffaf0"), (.34, "#fbf1dd"), (.62, "#f1e2c6"), (.84, "#e2d0b2"), (1, "#cfbd9f")))
    o = f'<defs><radialGradient id="billow" cx=".36" cy=".3" r=".72">{stops}</radialGradient></defs>'
    return o + "".join(e(x, y, q, q * .92, "url(#billow)") for x, y, q in sorted(blobs, key=lambda b: b[1]))


art("smoke-a", 640, 540, puff([(220, 330, 170), (400, 350, 160), (320, 210, 170), (170, 230, 110), (470, 230, 120), (250, 400, 100), (330, 300, 100), (490, 340, 90)], 1), 20, 0.95)
art("smoke-b", 640, 540, puff([(330, 330, 180), (190, 300, 140), (460, 260, 150), (300, 190, 150), (420, 400, 110), (230, 400, 90), (380, 260, 100), (170, 220, 90)], 2), 160, 0.95)
art("smoke-c", 640, 540, puff([(300, 280, 200), (450, 340, 140), (170, 350, 130), (400, 180, 130), (300, 400, 110), (210, 220, 110), (500, 260, 90)], 3), 60, 0.95)
art("steam", 110, 210, s("M52 190C20 150 92 120 56 82C30 52 62 34 58 16", "#fbf4e4", 38) + s("M48 180C24 146 84 118 50 82C34 58 54 40 52 24", "#fffefb", 16), 80, 0.6)


# --------------------------------------------- colour for the moving strand
for _n, _c in {"ink-red": RED, "pasta-0": "#c4852f", "pasta-1": "#dda341", "pasta-2": "#eebb58", "pasta-3": "#f6cd72"}.items():
    art(_n, 110, 110, r(0, 0, 110, 110, _c), 25, 0.45)


# ------------------------------------------------- tea for two, to talk over
def teapot():
    d = "M96 112C48 136 42 224 92 268Q190 292 288 268C338 224 332 136 284 112Q190 92 96 112Z"
    o = e(214, 278, 172, 24, SHADE)
    # handle
    o += s("M84 146C10 112 -2 226 82 236", COB_D, 28) + s("M82 141C16 114 8 214 80 227", COB, 18) + s("M62 129C30 128 18 156 24 184", COB_L, 5)
    # spout, towards the cups
    o += p("M292 214C356 214 352 146 404 112L380 90C330 106 330 156 286 152Z", COB) + p("M292 214C356 214 352 146 404 112L395 104C348 136 348 190 290 192Z", COB_D) + e(392, 101, 17, 8, "#1c2f66", 42) + s("M372 101C336 118 336 158 300 164", COB_L, 6)
    o += solid(d, COB, p("M262 90H360V300H150Q276 268 286 190Q288 140 262 108Z", COB_D) + p("M92 134Q62 172 74 220Q80 238 92 246Q84 190 118 128L112 122Z", COB_L)
        + p("M40 178Q190 214 340 178V232Q190 268 40 232Z", CREAM) + p("M270 194Q310 188 340 178V232Q300 246 252 251Q268 224 270 194Z", CREAM_D)
        + "".join(e(x, y, 11, 11, RED) + e(x - 3, y - 4, 4, 3.4, RED_L) for x, y in [(86, 213), (128, 221), (172, 225), (216, 225), (259, 221), (300, 212)]))
    # lid
    o += p("M112 108Q116 66 190 62Q264 66 268 108Q190 130 112 108Z", COB) + p("M208 63Q264 68 268 108Q240 118 204 121Q240 96 208 63Z", COB_D) + p("M130 98Q138 76 174 70Q150 84 146 104Z", COB_L)
    o += s("M110 109Q190 131 270 109", COB_D, 7)
    return o + e(190, 47, 24, 20, RED) + p("M190 27Q214 30 214 47Q212 65 190 67Q206 48 190 27Z", RED_D) + e(181, 39, 8, 6, RED_L)


def teacup(band, band_d, left, string=False):
    """`left`: the handle's side. The visitor's cup holds a tea bag."""
    d = "M34 52Q38 134 86 158Q130 170 174 158Q222 134 226 52Q130 88 34 52Z"
    o = e(140, 178, 128, 22, SHADE)
    o += e(130, 168, 126, 23, CREAM_D) + e(130, 164, 126, 22, PAPER) + e(130, 165, 104, 16, band) + e(130, 165, 97, 13.5, CREAM) + e(134, 168, 62, 8, CREAM_DD)
    grip = s("M220 70C276 58 280 126 200 134", CREAM_DD, 20) + s("M220 67C268 60 270 118 204 129", PAPER, 12)
    o += g(grip, "translate(260 0) scale(-1 1)") if left else grip
    o += solid(d, PAPER, p("M190 50H240V170H130Q190 130 190 50Z", CREAM_D) + p("M214 50H240V160H160Q212 120 214 50Z", CREAM_DD)
        + p("M20 66Q130 112 240 66V82Q130 128 20 82Z", band) + p("M188 82Q220 76 240 66V82Q216 92 182 98Z", band_d))
    o += e(130, 52, 97, 26, PAPER) + e(130, 53, 87, 21, "#8f4a1c") + e(128, 57, 80, 16, "#c8752b") + e(108, 54, 40, 7, "#e3a04c") + e(96, 52, 16, 2.6, "#fbe0a4")
    if string:
        line = "M168 62C178 70 182 74 184 84C190 118 186 140 176 160C166 176 134 176 130 196"
        o += s(line, CREAM_DD, 6) + s(line, PAPER, 3.6)
    return o


def tea_tag():  # hangs from its hole; the words on it are real text
    d = "M112 12Q150 4 188 12L282 44Q292 48 291 60L287 124Q286 134 274 134Q150 142 26 134Q14 134 13 124L9 60Q8 48 18 44Z"
    o = g(p(d, "#861a1d"), "translate(5 6)")
    o += solid(d, RED, p("M284 40H300V150H20V131Q150 138 268 129Q280 127 280 116Z", RED_D))
    o += s("M100 27L30 52Q21 56 22 66L25 116Q26 123 35 123Q150 130 265 123Q274 123 275 116L278 66Q279 56 270 52L200 27", "#f7b3a4", 3.4)
    return o + e(150, 25, 13, 11, CREAM) + e(150, 26, 7.5, 6.5, "#861a1d")


art("teapot", 420, 306, teapot(), 24, 0.5)
art("cup-you", 288, 204, g(teacup(RED, RED_D, True, True), "translate(18 0)"), 14, 0.36)
art("cup-rain", 280, 204, teacup(COB, COB_D, False), 14, 0.36)
art("tea-tag", 300, 148, tea_tag(), 8, 0.5)
