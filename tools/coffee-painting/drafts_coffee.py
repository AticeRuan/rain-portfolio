"""Flat drafts for the Coffee Table (contact) scene, seen closer than in the
Room. Same pigments, helpers and light (from the upper left) as the Room.

A[name] = (width, height, main stroke angle, brush size, svg body)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "room-painting"))
from drafts_room import (  # noqa: E402
    A as ROOM, CORAL, CORAL_D, CORAL_L, CREAM, CREAM_D, CREAM_DD, COB, COB_D, COB_L, MINT_L, PAPER, RED, RED_D,
    RED_DD, RED_L, WOOD, WOOD_D, WOOD_DD, WOOD_L, e, g, p, r, s, solid,
)

A = {}


def art(name, w, h, body, angle=20, brush=0.62):
    A[name] = (w, h, angle, brush, body)


# The table of the Room, near enough for the grain to show. No cup painted in.
o = s("M250 330L214 632M1050 330L1086 632", WOOD_DD, 40) + s("M262 330L230 620", WOOD_D, 12)
o += e(650, 236, 640, 196, WOOD_D) + p("M10 236A640 196 0 0 0 1290 236A640 206 0 0 1 10 236Z", WOOD_DD)
o += e(650, 200, 640, 194, WOOD_L) + e(650, 193, 618, 178, "#e5b77f")
o += p("M60 150Q250 40 560 28Q300 80 170 190Q90 230 60 150Z", "#edc592")
o += p("M1240 210Q1180 330 840 362Q1080 290 1130 190Z", "#d9a767")
for d in ["M70 170Q330 88 640 116T1220 158", "M54 214Q360 160 700 186T1244 214", "M100 268Q420 330 700 300T1180 280", "M240 322Q520 366 900 340", "M300 60Q560 40 830 58"]:
    o += s(d, "#c99158", 5)
o += s("M548 238Q620 216 700 236Q632 262 548 238Z", "#c99158", 4) + s("M82 128Q250 48 560 26", "#f6d9a8", 7)
art("table", 1300, 640, o, 4, 1.05)

# The armchair of the Room at twice its size, in two layers, and between and
# over them the rest of the sheep: Rain's drawing ends at the shoulders. The
# body is new, in the drawing's own colours and ink line; the drawing is not
# changed. All four share one canvas.
back = s("M88 500L62 592M410 500L436 592", WOOD_DD, 28)
back += p("M80 128Q84 26 234 22Q392 14 446 126L478 420H44Z", "#528c80")
back += p("M110 132Q110 44 234 48Q356 44 406 130L424 400H74Z", "#8ebeb0")
back += p("M124 160Q128 74 238 72Q346 72 384 148L398 380H104Z", "#a8cfc0")
back += s("M132 150Q142 92 220 86", MINT_L, 7)
back += p("M96 392Q264 366 432 392L446 456Q264 474 84 456Z", "#c0dfcf") + p("M84 450Q264 470 446 450L442 540H90Z", "#8eb6a5")
back += s("M96 470Q264 486 434 470", "#6a9c8d", 5)
art("chair-back", 536, 612, back, 65, 0.85)

arms = p("M36 346Q36 284 96 286Q150 290 150 350L146 540H86Q36 528 36 464Z", "#70aa9a")
arms += p("M386 540L380 352Q372 286 426 286Q488 284 494 352V464Q492 526 436 540Z", "#70aa9a")
arms += p("M120 300Q150 312 150 350L146 540H122Z", "#528c80") + p("M462 298Q492 312 494 352V464Q492 526 436 540H440Q466 500 462 298Z", "#528c80")
arms += s("M58 352Q64 312 104 312M410 314Q446 308 464 344", MINT_L, 8)
art("chair-front", 536, 612, arms, 65, 0.7)

KNIT, KNIT_D, KNIT_L, INKED, BLUE, BLUE_D, HOOF = "#d67662", "#b9594a", "#e58d78", "#4b2f2b", "#3a3f9a", "#2a2e78", "#2d2a30"


def inked(d, base, inside=""):
    return solid(d, base, inside) + s(d, INKED, 2.6)


# torso
o = inked("M172 196Q152 200 138 218Q138 300 142 402Q262 428 384 402Q388 300 386 212Q376 200 354 194Q262 222 172 196Z", KNIT,
          p("M340 170H400V420H330Q366 300 340 170Z", KNIT_D) + p("M150 200Q160 300 158 400H176Q184 290 178 190Z", KNIT_L)
          + s("M236 236Q240 320 234 408M292 236Q298 320 296 408", KNIT_D, 2.4))
o += s("M142 386Q262 410 384 386", INKED, 2.6)
for i in range(13):
    x = 154 + i * 18.6
    o += s(f"M{x} {389 + 7 * (1 - ((x - 264) / 120) ** 2)}v13", INKED, 2)
art("sheep-body", 536, 612, o, 70, 0.42)

# sleeves, a mug held in both hooves, and the legs over the edge of the seat
def wool(cx, top, bottom, w):
    d = f"M{cx - w} {top}"
    n = 5
    step = (bottom - top) / n
    for i in range(n):
        d += f"q-13 {step / 2} 0 {step}"
    d += f"q{w} 14 {2 * w} 0"
    for i in range(n):
        d += f"q13 -{step / 2} 0 -{step}"
    return d + f"Q{cx} {top - 34} {cx - w} {top}Z"


o = ""
for cx in (208, 322):
    o += inked(f"M{cx - 25} 540H{cx + 25}Q{cx + 38} 586 {cx + 32} 592H{cx + 3}L{cx} 576L{cx - 3} 592H{cx - 32}Q{cx - 38} 586 {cx - 25} 540Z", HOOF)
    d = wool(cx, 424, 548, 34)
    o += inked(d, BLUE, p(f"M{cx + 12} 380H{cx + 70}V580H{cx + 6}Z", BLUE_D) + s(f"M{cx - 20} 440q-6 40 2 84", "#5a60bd", 8))
o += inked("M144 201Q113 212 104 252Q96 296 106 326Q122 346 158 342Q206 340 242 344L246 306Q200 304 160 296Q158 250 156 220Z", KNIT,
           p("M98 316Q130 330 250 326V360H98Z", KNIT_D) + s("M122 238Q112 274 118 304", KNIT_L, 9))
o += inked("M384 200Q412 212 420 250Q430 296 420 326Q404 346 368 342Q322 340 290 344L286 306Q330 304 366 296Q368 250 370 218Z", KNIT,
           p("M280 324Q400 330 430 300V360H280Z", KNIT_D) + p("M404 220Q440 280 414 340L398 300Q408 260 394 216Z", KNIT_D))
for x0, x1 in ((232, 248), (284, 300)):
    o += inked(f"M{x0} 302L{x1} 302L{x1} 348L{x0} 348Z", KNIT_L) + s(f"M{x0 + 5} 306V344M{x0 + 11} 306V344", INKED, 1.6)
mug = "M236 272Q237 344 244 350Q266 358 288 350Q295 344 296 272Z"
o += inked(mug, COB_L, p("M278 260H300V360H272Z", COB) + s("M246 288Q247 318 250 336", "#c5d6f7", 6))
o += e(266, 272, 30, 9, PAPER) + e(266, 273, 24, 6, "#9a5a28") + s("M236 272A30 9 0 0 0 296 272A30 9 0 0 0 236 272", INKED, 3)
o += inked("M242 300Q258 294 262 304Q265 324 260 340Q254 352 242 347Z", HOOF) + inked("M290 300Q276 294 272 304Q269 324 274 340Q280 352 290 347Z", HOOF) + s("M247 308Q253 304 256 310M286 308Q281 304 278 310", "#7d7884", 3)
art("sheep-front", 536, 612, o, 70, 0.36)

# A picture frame for the sheep, the other way to seat it.
art("frame-back", 400, 350, r(24, 24, 352, 302, "#b5dfce") + e(180, 190, 130, 118, "#cbe9dd"), 40, 0.8)
o = f'<path fill-rule="evenodd" fill="{WOOD_D}" d="M6 8H394V344H6ZM40 42V310H360V42Z"/>'
o += f'<path fill-rule="evenodd" fill="{WOOD}" d="M6 8H390V338H6ZM34 36V312H362V36Z"/>'
o += s("M14 16H380M14 16V326", WOOD_L, 7) + s("M36 312H362V38", WOOD_DD, 5) + s("M34 36L10 12M362 36L388 12M34 312L10 336M362 312L388 338", WOOD_DD, 3)
art("frame", 400, 350, o, 5, 0.5)

# An envelope standing open: the back with its flap up, and the pocket in front.
PAP, PAP_L, PAP_D, PAP_DD = "#f0d9ab", "#f9ebcb", "#dbbd86", "#bf9a60"
o = p("M20 196Q250 -20 268 12Q300 -14 520 196V210H20Z", PAP_DD) + p("M34 194Q246 6 270 26Q296 6 506 194Z", PAP_D)
o += s("M56 184Q240 26 268 40", PAP, 6) + r(20, 192, 500, 200, "#c9a56b", 6)
art("envelope-back", 540, 400, o, 40, 0.7)

o = p("M20 10Q150 62 270 66Q392 62 520 10V262Q520 274 508 274H32Q20 274 20 262Z", PAP)
fold = p("M20 262L228 116Q270 92 312 116L520 262V276H20Z", PAP_L) + s("M22 262L226 118Q270 94 314 118L518 262", PAP_D, 5)
for i in range(16):
    fold += p(f"M{8 + i * 34} 276l12 -20h17l-12 20Z", (RED, PAPER, COB)[i % 3])
o = solid("M20 10Q150 62 270 66Q392 62 520 10V262Q520 274 508 274H32Q20 274 20 262Z", PAP, fold + p("M480 0H530V280H486Z", PAP_D, 'opacity=".55"'))
o += s("M24 14Q150 65 270 69Q392 65 516 14", PAPER, 5)
art("envelope-front", 540, 284, o, 28, 0.62)

o = p("M20 8H520Q330 190 270 182Q212 190 20 8Z", PAP_D) + p("M30 8H510Q326 176 270 168Q216 176 30 8Z", PAP_L) + s("M36 14Q220 172 270 166Q324 172 504 14", PAP_DD, 4)
art("envelope-flap", 540, 200, o, 20, 0.62)

# Sealing wax: the Send button.
o = p("M78 8Q104 0 120 20Q148 26 148 54Q164 78 148 102Q146 132 118 138Q98 158 74 146Q46 152 32 130Q6 120 10 92Q-2 66 16 46Q22 18 50 18Q62 6 78 8Z", RED_D)
o += p("M76 10Q100 4 116 22Q140 28 142 54Q156 76 142 98Q140 124 114 130Q96 148 74 138Q48 144 36 124Q12 114 16 90Q6 66 22 48Q28 22 52 22Q62 10 76 10Z", RED)
o += e(79, 75, 49, 47, RED_D) + e(80, 78, 46, 44, "#cf3329") + s("M34 52Q44 32 64 26", "#ffc2a8", 6)
art("seal", 158, 156, o, 40, 0.45)


def shade(cx, cy, rx, ry):
    return e(cx, cy, rx, ry, "#b9824c")


# The Room's own cup and saucer, larger; steam is separate because it moves.
o = shade(152, 176, 124, 34) + e(136, 164, 122, 38, CREAM_D) + e(136, 157, 120, 37, PAPER) + e(136, 160, 76, 21, CREAM_D)
o += s("M196 58Q276 40 262 96Q256 124 200 118", CREAM_D, 25) + s("M196 54Q264 40 254 92Q248 112 200 108", PAPER, 15)
o += p("M48 54Q48 158 132 164Q218 160 218 54Z", CREAM) + p("M196 54H218Q218 160 132 164Q92 160 72 134Q190 150 196 54Z", CREAM_D)
o += e(133, 54, 85, 28, PAPER) + e(133, 57, 71, 20, "#8a4f22") + e(130, 59, 66, 16, "#b9732e") + e(112, 54, 38, 7, "#e0a052")
o += s("M68 82Q70 118 92 138", "#ffffff", 9)
art("cup", 290, 216, o, 14, 0.5)

o = shade(126, 128, 100, 24) + e(116, 122, 98, 27, COB_D) + e(116, 116, 97, 26, COB_L) + e(116, 118, 62, 15, COB)
o += s("M168 38Q226 32 214 72Q208 92 166 88", COB_D, 18) + s("M168 36Q216 32 208 68Q204 82 168 80", COB_L, 9)
o += p("M48 36Q50 116 114 120Q180 116 182 36Z", COB_L) + p("M162 36H182Q180 116 114 120Q84 118 68 98Q154 108 162 36Z", COB)
o += e(115, 36, 67, 21, PAPER) + e(115, 40, 55, 14, "#8a4f22") + e(112, 41, 50, 11, "#b9732e") + e(98, 38, 26, 4, "#e0a052") + s("M64 56Q66 84 82 100", "#c5d6f7", 7)
art("cup-guest", 236, 160, o, 14, 0.45)

# A round teapot under a knob lid, in the pot's yellow.
Y, YL, YD, YDD = "#f2bd3a", "#fbdc7c", "#d3942a", "#a86e1d"
o = shade(206, 262, 158, 30) + s("M296 116Q392 92 374 178Q358 230 280 214", YDD, 30) + s("M296 112Q382 94 366 172Q352 216 284 206", YD, 17)
o += p("M106 190Q54 176 44 122Q38 96 12 92L22 70Q66 70 78 108Q86 140 120 140Z", YD) + p("M100 172Q64 158 56 120Q48 92 22 86L24 74Q60 78 70 112Q80 142 112 146Z", YL)
body = "M86 152Q88 72 196 70Q306 72 308 156Q308 250 236 268H156Q86 248 86 152Z"
o += solid(body, Y, p("M250 60H330V280H200Q300 220 250 60Z", YD) + p("M96 150Q100 92 168 82Q124 116 118 180Q100 180 96 150Z", YL) + e(196, 184, 46, 40, PAPER) + e(196, 184, 38, 32, CREAM))
o += s("M196 208V176M196 192Q178 190 174 172Q194 172 196 190M196 186Q212 184 218 166Q200 166 196 182", "#2f7450", 6)
o += p("M118 84Q124 44 196 42Q270 44 276 84Q196 104 118 84Z", Y) + p("M240 50Q272 60 276 84Q240 94 212 94Q248 80 240 50Z", YD) + s("M134 76Q144 56 178 52", YL, 8)
o += s("M116 86Q196 108 278 86", YDD, 6) + e(196, 32, 20, 18, YD) + e(192, 27, 13, 11, YL) + r(152, 262, 88, 10, YDD, 4)
art("teapot", 400, 296, o, 30, 0.6)

# Biscuits for the visitor.
o = shade(140, 92, 122, 34) + e(130, 82, 124, 38, "#5c9785") + e(130, 74, 122, 36, "#b5dfce") + e(130, 76, 88, 23, "#8cc3b1")
def biscuit(x, y, rx, ry, rot):
    b = e(x, y + 8, rx, ry, WOOD_D, rot) + e(x, y, rx, ry, "#dca45e", rot) + e(x - 4, y - 3, rx * .8, ry * .72, "#ebbd7c", rot)
    for dx, dy in [(-.45, -.1), (.1, -.4), (.42, .15), (-.1, .35)]:
        b += e(x + dx * rx, y + dy * ry, 5.5, 4, "#74451f")
    return b
o += biscuit(92, 66, 46, 21, -5) + biscuit(168, 70, 46, 21, 7) + biscuit(130, 44, 46, 21, -3)
art("biscuits", 270, 134, o, 12, 0.42)

for n, d in {"steam-a": "M40 176C8 140 74 116 44 78C22 48 58 34 46 10", "steam-b": "M44 176C76 142 12 112 42 78C66 50 30 36 40 12"}.items():
    art(n, 88, 188, s(d, "#fffdf2", 17), 88, 0.4)

# The Room's rug, near.
w, h, a, _, body = ROOM["rug"]
art("rug", 1620, 618, g(body, "scale(3)"), 6, 1.5)
