"""Flat drafts for the Coffee Table (contact) scene, seen closer than in the
Room. Same pigments, helpers and light (from the upper left) as the Room.

A[name] = (width, height, main stroke angle, brush size, svg body)
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "room-painting"))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "kitchen-painting"))
import drafts_kitchen as kitchen  # noqa: E402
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

# The armchair of the Room at twice its size, in two layers on one canvas.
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

# A picture frame for Rain's sheep.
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


# Tea for two, from the last scene of the kitchen story: the very same drafts,
# on wood. The cups are painted empty; what is in them is a layer that rises
# and turns paler (coffeeTable.jsx).
kitchen.SHADE = "none"  # the pot leaves its shadow behind: coffee.css
POT = kitchen.teapot()
kitchen.SHADE = "#b9824c"
HOLLOW = e(130, 53, 87, 21, CREAM_DD) + e(133, 58, 80, 17, CREAM_D) + e(136, 63, 66, 11, CREAM)
art("cup-you", 288, 204, g(kitchen.teacup(RED, RED_D, True) + HOLLOW, "translate(18 0)"), 14, 0.36)
art("cup-rain", 280, 204, kitchen.teacup(COB, COB_D, False) + HOLLOW, 14, 0.36)
art("teapot", 420, 306, POT, 24, 0.5)
for n, (dark, mid, light, glint) in {"tea": ("#8f4a1c", "#c8752b", "#e3a04c", "#fbe0a4"), "tea-milk": ("#b98352", "#dcae7c", "#ecc99c", "#fff3da")}.items():
    art(n, 180, 48, e(90, 24, 88, 22, dark) + e(88, 28, 81, 17, mid) + e(68, 25, 40, 7, light) + e(56, 23, 16, 2.6, glint), 14, 0.36)

# The milk jug that goes with them: the cups' white and band, the pot's dots.
d = "M44 40Q30 92 22 128Q18 172 52 184Q92 192 130 184Q164 172 158 128Q150 88 142 40Z"
o = s("M42 62C-6 50 -4 140 34 142", CREAM_DD, 19) + s("M42 59C2 50 2 134 32 136", PAPER, 12)
o += p("M126 26Q160 16 178 22Q168 44 146 66L120 60Z", CREAM_D)
o += solid(d, PAPER, p("M112 30H170V196H92Q136 150 112 30Z", CREAM_D) + p("M140 60H176V196H124Q156 140 140 60Z", CREAM_DD)
    + p("M10 104Q92 126 172 104V134Q92 156 10 134Z", COB) + p("M122 114Q150 111 172 104V134Q148 141 116 145Z", COB_D)
    + "".join(e(x, y, 7.5, 7.5, RED) + e(x - 2, y - 3, 2.8, 2.4, RED_L) for x, y in [(44, 162), (74, 167), (104, 167), (132, 161)]))
o += p("M40 38Q44 20 94 19Q138 19 152 22Q168 17 180 21Q166 36 142 46Q94 62 40 38Z", PAPER)
o += p("M50 37Q58 27 94 27Q134 27 162 25Q146 40 124 45Q86 52 50 37Z", CREAM_DD) + p("M60 39Q72 32 98 32Q126 32 148 31Q134 41 116 44Q86 48 60 39Z", "#fffefb")
art("milk-jug", 190, 206, o, 60, 0.36)

# What runs from the spout.
for n, (dark, light) in {"pour-tea": ("#a9591f", "#dc9440"), "pour-milk": ("#e9dcc4", "#fffefb")}.items():
    art(n, 26, 220, s("M13 8V212", dark, 14) + s("M10 10V210", light, 6), 88, 0.4)

for n, d in {"steam-a": "M40 176C8 140 74 116 44 78C22 48 58 34 46 10", "steam-b": "M44 176C76 142 12 112 42 78C66 50 30 36 40 12"}.items():
    art(n, 88, 188, s(d, "#fffdf2", 17), 88, 0.4)

# The Room's rug, near.
w, h, a, _, body = ROOM["rug"]
art("rug", 1620, 618, g(body, "scale(3)"), 6, 1.5)
