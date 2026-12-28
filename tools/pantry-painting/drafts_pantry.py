"""Pantry drafts: the cupboard, and packages waiting for their projects.

Tins for development, snack bags for design, cartons for media. All parts of
a package share one canvas, so they stack without any measuring: what is
behind the contents (`*-back`), the package itself, and the lid.
The window in the label is left empty: the project's own preview goes into it,
painted by src/lib/portfolio/gouache.js, the site's own copy of brush.py.
Names are live text on the cream band, not painted.
"""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "room-painting"))
import drafts_room as d
from drafts_room import p, s, e, r, g, solid, INK, PAPER, CREAM, CREAM_D, CREAM_DD, WOOD, WOOD_L, WOOD_D, WOOD_DD, SIL, SIL_L, SIL_D, SIL_DD, RED, RED_D, RED_L, YEL, YEL_L, YEL_D, CORAL, CORAL_L, CORAL_D, COB, COB_L, COB_D, MINT, MINT_L, MINT_D, MINT_DD, LEAF, LEAF_L, LEAF_D, LEAF_DD, PLUM, PLUM_L

A = {}
def art(name, w, h, body, angle=20, brush=.5):
    A[name] = (w, h, angle, brush, body)

# ----------------------------------------------- insides, and the lid of a tin
art('can-back',260,310,e(130,38,116,29,SIL_DD)+e(130,37,112,26,SIL_L)+e(130,40,102,21,'#4b5563')+e(130,46,92,14,'#2f3744'),4)
o=e(130,38,116,29,SIL_DD)+e(130,36,113,27,SIL_L)+e(130,38,100,21,SIL_D)+e(130,40,96,18,SIL)
o+=s('M52 38Q80 22 128 24',PAPER,4)+e(130,36,11,5,SIL_DD)+e(130,47,27,9,SIL_DD)+e(130,46,26,8,SIL_L)+e(130,48,16,4,SIL_DD)
art('can-lid',260,310,o,4)

art('bag-back',260,340,p('M18 46Q60 30 130 34Q200 30 242 46L240 110H20Z',SIL_D)+p('M34 52Q130 40 226 52L222 110H38Z',SIL_DD)+s('M60 44L66 100M104 40L102 100M160 40L164 100M204 44L198 100',SIL_L,4),86)

art('box-back',270,340,p('M6 50L44 16H262L224 50Z',WOOD_L)+p('M20 50L48 23H248L220 50Z','#7b5636')+p('M34 50L54 32H236L216 50Z','#5a3c24'),6)

# --------------------------------------------------------------- packages
FILL = {  # colour, shade, light
 'red':('#dc382d','#a5231f','#f0705a'), 'orange':('#ee8a3c','#bf6222','#f8b479'), 'yellow':('#f2b632','#c98b18','#fbd772'),
 'green':('#6aa65a','#467f41','#97c983'), 'teal':('#3f8f8c','#2b6a69','#74bab4'), 'blue':('#4f86c6','#33619b','#8bb5e2'),
 'plum':('#74598c','#523c68','#9d82b4'), 'pink':('#ec9a94','#c96f6c','#f8c8c0'), 'navy':('#2b4664','#1a2f47','#54779a'),
}
for n,(c,dk,lt) in FILL.items():
    body='M18 38A112 26 0 0 0 242 38V268A112 26 0 0 1 18 268Z'
    inner=p('M18 38H40V310H18Z',lt)+p('M214 30H242V310H214Z',dk)
    inner+=p('M24 71A112 26 0 0 0 236 71V178A112 26 0 0 1 24 178Z',CREAM)
    inner+=p('M18 190A112 26 0 0 0 242 190V256A112 26 0 0 1 18 256Z',CREAM)+p('M206 206L242 192V256L206 274Z',CREAM_D)
    o=e(132,280,116,22,WOOD_D)+solid(body,c,inner)
    o+=s('M18 270A112 26 0 0 0 242 270',SIL_DD,13)+s('M20 267A111 25 0 0 0 236 270',SIL_L,5)
    o+=s('M18 42A112 26 0 0 0 242 42',SIL_DD,13)+s('M20 39A110 25 0 0 0 240 39',SIL_L,6)
    art(f'can-fill-{n}',260,310,o,86)
    body='M16 10H244L238 50Q262 180 240 300L246 332H14L20 300Q-2 180 22 50Z'
    inner=p('M16 10H60Q20 170 56 332H0V10Z',lt)+p('M208 10H262V332H200Q250 180 208 10Z',dk)
    inner+=r(28,58,204,152,CREAM,16)+p('M20 226Q130 208 240 226L236 304Q130 290 24 304Z',CREAM)+p('M206 220L242 226L236 304L206 297Z',CREAM_D)
    inner+=r(0,10,260,34,dk)+''.join(s(f'M{x} 14V40',lt,3) for x in range(26,244,12))+r(0,312,260,24,dk)+''.join(s(f'M{x} 316V330',lt,3) for x in range(26,244,12))
    art(f'bag-fill-{n}',260,340,e(134,330,112,9,WOOD_D)+solid(body,c,inner),80)
    o=p('M6 336L226 338L268 306L256 300L20 318Z',WOOD_D)+p('M222 48L260 18V302L222 334Z',dk)+p('M230 96L252 78V196L230 216Z',c)
    inner=p('M8 48H26V334H8Z',lt)+r(16,58,198,164,CREAM,6)+r(8,232,214,76,CREAM)+s('M8 316H222',lt,5)
    art(f'box-fill-{n}',270,340,o+solid('M8 48H222V334H8Z',c,inner)+s('M12 52H218',lt,4),84)
    art(f'box-lid-fill-{n}',270,340,p('M6 50L44 16H262L224 50Z',lt)+p('M120 50L134 16H172L160 50Z',c)+s('M14 48L46 20H256',PAPER,3),6)

# --------------------------------------------------------------- cupboard
BACK, BACK_L, BACK_D = '#a97648', '#dcb17c', '#c4935d'
def cupboard(name, w, h, xs, rows, row, brush):
    """`xs`: left and right edge of each bay; `rows` shelves, each `row` high."""
    F=w-46  # the front; the rest is the side seen past it
    o=p(f'M{F-4} 30L{w-3} 5V{h-34}L{F-4} {h-8}Z',WOOD_DD)+r(14,30,F-14,h-42,WOOD,5)
    top=74
    for x0,x1 in xs:
        o+=r(x0-8,top-10,x1-x0+16,rows*row+14,BACK)
        for i in range(rows):
            y=top+i*row; b=y+row-26
            o+=r(x0,y,x1-x0,row-26,BACK_L)+p(f'M{x0} {y}H{x1}V{y+34}L{x0} {y+22}Z',BACK_D)+p(f'M{x0} {y}H{x0+16}V{b}H{x0}Z',BACK_D)
            for k in range(1,round((x1-x0)/84)): o+=s(f'M{x0+k*84} {y+34}V{b-6}','#d0a26b',2)
            o+=p(f'M{x0-6} {b+10}L{x0+10} {b-10}H{x1-8}L{x1+6} {b+10}Z',WOOD_L)+r(x0-8,b+8,x1-x0+16,18,WOOD_D,2)+s(f'M{x0} {b+12}H{x1}','#c18b53',4)
    end=top+rows*row
    o+=s(f'M{22} 60V{h-30}M{F-10} 58V{h-30}','#edbe83',5)
    for (a,b),(c,_) in zip(xs,xs[1:]): o+=s(f'M{(b+c)/2} {top}V{end}','#edbe83',4)
    o+=r(24,end+12,F-38,h-end-46,WOOD_D,4)+r(30,end+18,F-50,h-end-62,WOOD,4)
    n=len(xs)
    for x0,x1 in xs: o+=e((x0+x1)/2,end+12+(h-end-46)/2,13,9,WOOD_DD)+e((x0+x1)/2-2,end+9+(h-end-46)/2,9,6,YEL_L)
    for (a,b),(c,_) in zip(xs,xs[1:]): o+=s(f'M{(b+c)/2} {end+18}V{h-38}',WOOD_DD,5)
    o+=r(6,24,F+6,34,WOOD_L,4)+p(f'M6 26L54 4H{w-2}L{F+10} 26Z','#edc28a')+s(f'M10 54H{F+8}',WOOD_D,6)+r(8,h-32,F+2,18,WOOD_D,3)
    o+=r(26,h-16,46,14,WOOD_DD)+r(F-60,h-16,46,14,WOOD_DD)
    art(name,w,h,o,84,brush)
# three bays: the middle one is the cupboard of the room
cupboard('cupboard-wide',1300,836,[(36,362),(388,870),(896,1222)],3,218,.95)
cupboard('cupboard-tall',760,2300,[(34,684)],7,302,1.0)
