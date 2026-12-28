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

# The armchair of the Room at twice its size, in two layers: the sheep sits
# between them, with a blanket over its lap.
back = s("M88 500L62 592M410 500L436 592", WOOD_DD, 28)
back += p("M80 128Q84 26 234 22Q392 14 446 126L478 356H44Z", "#528c80")
back += p("M110 132Q110 44 234 48Q356 44 406 130L424 328H74Z", "#8ebeb0")
back += p("M124 160Q128 74 238 72Q346 72 384 148L398 300H104Z", "#a8cfc0")
back += s("M132 150Q142 92 220 86", MINT_L, 7)
art("chair-back", 536, 612, back, 65, 0.85)

arms = p("M36 272Q36 208 96 210Q150 214 150 276L146 540H86Q36 528 36 464Z", "#70aa9a")
arms += p("M386 540L372 278Q362 210 422 210Q488 208 494 278V464Q492 526 436 540Z", "#70aa9a")
arms += p("M120 226Q150 236 150 276L146 540H122Z", "#528c80") + p("M462 224Q492 238 494 278V464Q492 526 436 540H440Q466 500 462 224Z", "#528c80")
arms += s("M58 280Q64 236 104 238M404 238Q444 234 462 270", MINT_L, 8)
lap = "M118 330Q150 292 262 296Q380 292 408 332L432 520Q264 566 96 522Z"
blanket = ""
for i in range(6):
    blanket += s(f"M{120 + i * 60} 280Q{112 + i * 63} 420 {92 + i * 70} 570", PAPER if i % 2 else RED_D, 13)
for y in [336, 398, 460, 518]:
    blanket += s(f"M90 {y + 12}Q262 {y - 14} 440 {y + 12}", CREAM if y != 398 else RED_D, 11)
arms += solid(lap, CORAL, blanket + p("M330 280H450V570H380Q390 420 330 280Z", "#b3231f", 'opacity=".25"'))
arms += s("M124 330Q160 300 262 303Q372 300 402 332", CORAL_L, 7)
for i in range(17):
    x = 98 + i * 20.8
    y = 522 + 26 * (1 - ((x - 264) / 168) ** 2)
    arms += s(f"M{x} {y - 6}l{(x - 264) * .02} 26", CREAM_D, 6)
art("chair-front", 536, 612, arms, 65, 0.7)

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
