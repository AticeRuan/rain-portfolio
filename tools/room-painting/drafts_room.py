"""Room furniture drafts, painted with the same brush engine as KitchenStory.
Each object is a transparent independent layer. Sizes are logical pixels.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "kitchen-painting"))
import drafts_kitchen as kitchen  # noqa: E402

# Same pigments and shape helpers as the kitchen drafts.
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


A={}
def art(name,w,h,body,angle=20,brush=.68):
    A[name]=(w,h,angle,brush,body)

def backdrop(w,h,floor):
    o=r(0,0,w,h,YEL)
    o+=p(f'M0 0H{w*.115}V{floor}L0 {floor+45}Z','#e6ad27')
    # No beam of light here: the light is a live layer (roomLight.js).
    o+=p(f'M{w*.115} 0H{w*.8}L{w*.64} {floor}H{w*.115}Z','#f8cb45')
    o+=r(0,floor,w,h-floor,'#dfb780')+r(0,floor-9,w,12,'#ba8149')+r(0,floor-10,w,4,'#eac080')
    for t in [.13,.31,.55,.84]:
        y=floor+(h-floor)*t
        o+=s(f'M0 {y}H{w}','#bd905b',2.2)
    for k in range(-3,9):
        x=w*.5+(k-2)*w*.105
        o+=s(f'M{x} {floor}L{w*.5+(x-w*.5)*2.6} {h}','#c29359',2)
    return o
art('room-wide',1440,900,backdrop(1440,900,565),12,1.4)
art('room-tall',800,1550,backdrop(800,1550,620),12,1.4)

# A small framed landscape of the room's own: hills, a bit of sea, a sail. Not
# one of Rain's pictures, nor taken from one.
o=p('M14 18H400V350H20Z','#c9912f')
view=p('M30 30H366V160H30Z','#f6dfa6')+p('M30 30H366V84Q250 70 150 92Q80 104 30 92Z','#b5dfce')
view+=e(262,118,25,24,'#ea8a74')+p('M52 70Q84 52 116 68Q146 60 168 78Q110 88 52 70Z',PAPER)
view+=p('M30 172Q72 112 128 132Q178 104 226 168L250 190H30Z','#8fb9a6')
view+=p('M210 178Q262 138 306 152Q340 146 366 164V194H210Z','#a9cdbb')
view+=p('M30 178H366V262H30Z','#6fb4b8')+p('M30 178H366V190H30Z','#9bd0cd')
view+=s('M176 206H232M262 222H330M196 238H262M286 200H318','#d9efe6',5)
view+=p('M282 176V210H258Z',PAPER)+p('M286 184V210H304Z',CORAL)+p('M254 212H310Q302 224 284 224Q264 224 254 212Z',WOOD_DD)
view+=p('M30 214Q92 190 158 224Q222 258 366 254V316H30Z','#6fa25c')+p('M30 246Q110 228 190 268Q270 290 366 280V316H30Z','#4d8156')
view+=p('M30 226Q80 204 132 222Q92 224 30 246Z','#9cc472')
view+=s('M70 252V228M104 262V232','#6b4a2c',5)+e(70,218,15,21,'#356b4a')+e(104,220,17,24,'#2f7450')
view+=s('M150 292l4 -9M206 298l4 -9M262 302l4 -9M318 300l4 -9',YEL_L,5)
o+=solid('M30 32H364V316H30Z','#b5dfce',view)
o+=f'<path fill-rule="evenodd" fill="{WOOD_D}" d="M6 8H394V344H6ZM40 42V310H360V42Z"/>'
o+=f'<path fill-rule="evenodd" fill="{WOOD}" d="M6 8H390V338H6ZM34 36V312H362V36Z"/>'
o+=s('M14 16H380M14 16V326',WOOD_L,8)+s('M36 312H362V38',WOOD_DD,6)+s('M34 36L10 12M362 36L388 12M34 312L10 336M362 312L388 338',WOOD_DD,4)
art('picture',400,350,o,8,.62)

# pantry, warm painted wood; side planes, uneven shelf edges, distinct tins/bags/cartons
o=p('M16 28L52 9H281L312 30V488L280 510H16Z',WOOD_D)
o+=p('M280 35L312 30V488L280 510Z',WOOD_DD)+r(16,27,264,465,WOOD,5)+r(30,49,236,426,'#a97648')
o+=r(37,57,221,410,'#dcb17c')+p('M38 57H258V77L38 90Z','#c4935d')
def can(x,y,w,h,c,hi):
    return g(r(0,9,w,h-13,c,5)+e(w/2,7,w/2,7,SIL_D)+e(w/2,5,w*.46,4,SIL_L)+s(f'M{w*.4} 5q{w*.15} -3 {w*.3} 0',SIL_DD,2)+r(4,19,w-8,h-36,hi,2)+e(w/2,h-7,w*.49,6,c)+s(f'M5 14V{h-14}',PAPER,2),f'translate({x} {y})')
def bag(x,y,w,h,c,hi):
    return g(p(f'M4 0H{w-4}L{w-8} 9Q{w+5} {h*.52} {w-7} {h-9}L{w-1} {h}H0L6 {h-9}Q-4 {h*.5} 8 9Z',c)+s(f'M5 5H{w-5}M4 {h-5}H{w-4}',hi,3)+e(w/2,h*.48,w*.33,h*.28,hi)+p(f'M{w*.28} {h*.42}q{w*.24} -11 {w*.45} 3l-4 12q-{w*.25} -6 -{w*.45} 0Z',CREAM),f'translate({x} {y})')
def carton(x,y,w,h,c,hi):
    return g(p(f'M0 11L12 0H{w+12}L{w} 11Z',hi)+p(f'M{w} 11L{w+12} 0V{h-9}L{w} {h}Z',WOOD_D)+r(0,11,w,h-11,c)+r(5,25,w-10,h*.49,hi,3)+e(w/2,h*.58,w*.22,h*.12,CREAM),f'translate({x} {y})')
o+=can(45,89,55,68,'#7fa58a',CREAM)+bag(113,69,65,88,CORAL,CREAM)+carton(188,74,53,83,'#e2aa4a',CREAM)
o+=carton(47,190,54,99,'#77aaa1',CREAM)+can(119,224,54,65,CORAL,CREAM)+bag(185,198,61,91,'#d9af56',CREAM)
o+=bag(48,329,61,91,'#89a679',CREAM)+carton(122,317,52,103,'#b98a68',CREAM)+can(191,358,52,62,'#6ca79f',CREAM)
for y in [158,290,422,476]:
    o+=r(29,y,239,12,WOOD_D,1)+p(f'M29 {y}H268L258 {y-5}H38Z',WOOD_L)+s(f'M36 {y+4}H259','#c18b53',2)
o+=r(12,21,276,15,WOOD_L,3)+p('M12 21L48 4H307L288 21Z','#edc28a')+r(12,485,276,15,WOOD_D,2)+r(25,499,27,13,WOOD_DD)+r(239,499,27,13,WOOD_DD)
o+=s('M23 47V480M275 41V480','#edbe83',3)
art('pantry',320,520,o,84,.61)

# A wider mint island, matching the opening's mint surface. The hob is
# central; the cactus pair and laptop have separate, consistent places.
o=p('M10 78L59 19H747L788 73V277L741 315H10Z',MINT_DD)+p('M741 85L788 73V277L741 315Z','#689e8f')
o+=r(10,80,731,225,MINT_D,5)
for i in range(4):
    x=24+i*177
    o+=r(x,96,161,41,MINT,4)+r(x,143,161,143,'#a7d4c2',5)+r(x+7,151,147,129,'#b3dfcc',3)
    o+=s(f'M{x+12} 159V270M{x+12} 159H{x+145}',MINT_L,3)+s(f'M{x+58} 114H{x+102}',MINT_DD,6)
    o+=s(f'M{x+132} 169V198',MINT_DD,5)
o+=p('M5 75L56 13H747L793 68L741 84H5Z',MINT)+p('M5 75L741 75L793 68V80L741 96H5Z',MINT_DD)+p('M56 13H747L786 68H13Z','#c6e8da')
o+=p('M315 21H442L466 63H289Z','#42594f')+e(347,35,24,7,'#68766a')+e(410,49,27,8,'#68766a')
o+=r(16,301,719,9,MINT_DD,2)
art('bench',800,320,o,3,.75)

# Neutral potted cacti for the overview. They are new gouache objects,
# not Rain's character illustrations: no faces, instruments or gestures.
def terracotta_pot():
    o=e(60,157,43,8,'#78583b')
    o+=p('M20 157L29 201Q60 211 91 201L100 157Z','#b66b4b')
    o+=p('M28 164L35 198Q48 203 62 202L59 163Z','#db9270')
    o+=e(60,155,45,10,'#d69c73')+e(60,154,35,6,'#684936')
    o+=s('M22 160Q60 169 98 160','#9b513a',4)
    return o
# Round ribbed cactus, a small ceramic pot.
o=terracotta_pot()
o+=p('M31 152Q13 134 17 98Q20 61 60 58Q103 57 104 105Q105 139 87 152Z','#4b8c59')
o+=p('M37 151Q25 118 35 90Q44 69 60 63Q79 72 86 103Q94 130 81 151Z','#6ba76a')
o+=s('M53 65Q40 106 52 148M68 66Q88 107 71 149','#397748',3)
for x,y in [(24,98),(22,117),(34,78),(49,91),(78,81),(96,107),(87,132),(60,123)]:
    o+=s(f'M{x-3} {y+2}l5 -5','#bfd29a',1.5)
art('cactus-round',120,214,o,72,.46)
# Upright branching cactus. Different silhouette, matching clay pot.
o=terracotta_pot()
o+=p('M48 155L48 89Q15 86 14 57V39Q14 26 26 27Q38 27 38 40V57Q38 66 49 67V23Q49 5 62 5Q75 5 75 24V102Q92 101 92 85V62Q92 50 104 52Q115 53 114 65V86Q114 125 75 126V155Z','#4d8f5b')
o+=p('M51 150V25Q51 8 60 9V150Z','#7fb16b')
o+=s('M23 37V58Q23 75 45 78M68 20V151M102 62V87Q101 111 80 115','#337447',3)
for x,y in [(58,30),(59,49),(67,68),(59,90),(67,110),(57,133),(25,51),(102,76),(100,97)]:
    o+=s(f'M{x-3} {y+2}l5 -5','#c7d8a0',1.4)
art('cactus-tall',120,214,o,85,.43)

# retro fridge with moulded Tiffany-blue closed door and silver handle
T='#81d8d0'; TL='#b5e7dd'; TD='#53aba5'; TDD='#367c77'
o=r(27,470,25,22,'#596b62',5)+r(186,470,25,22,'#596b62',5)
o+=p('M23 66Q21 22 62 12L201 12Q244 18 254 60V447Q254 477 228 484L45 484Q23 478 23 448Z',TD)
o+=p('M216 17Q254 27 254 62V447Q254 477 228 484L213 480Z',TDD)
o+=solid('M12 54Q12 8 55 8H192Q227 9 232 48L232 446Q230 476 202 476H40Q12 474 12 444Z',T,p('M22 60Q20 27 66 19H184Q203 22 213 38Q147 28 63 45Q30 60 22 120Z',TL)+p('M214 56Q226 110 225 432Q220 458 194 467H50Q198 459 200 419Z',TD))
o+=s('M15 155Q117 161 230 155',TDD,5)+s('M24 164Q115 170 222 163',TL,3)
for yy in [123,199]:
    o+=s(f'M36 {yy+3}H105','#598783',15)+s(f'M35 {yy}H105',SIL,11)+s(f'M37 {yy-3}H102',SIL_L,4)
# plain little magnets, no UI content or branding;
# all on the upper door, clear of its handle
for x,y,c,rot in [(126,44,CORAL,-9),(168,62,YEL,8),(136,96,CREAM,-6)]:
    o+=g(r(0,0,28,34,PAPER,2)+r(4,4,20,20,c,1)+e(14,2,4,4,RED),f'translate({x} {y}) rotate({rot} 14 17)')
art('fridge',264,500,o,86,.67)

# small side cabinet beside fridge, blank top to reserve room for future food
o=p('M9 46L37 15H138L160 45V155L139 170H9Z',WOOD_D)+p('M139 50L160 43V155L139 170Z',WOOD_DD)+r(9,48,130,122,WOOD_L,3)
o+=p('M2 43L30 7H143L163 43L140 53H2Z',CREAM_D)+s('M4 43H140',PAPER,4)+r(19,62,110,37,WOOD,3)+r(19,106,110,48,WOOD,3)+s('M61 79H88M61 123H88',WOOD_DD,4)+r(14,167,15,16,WOOD_DD)+r(118,167,15,16,WOOD_DD)
art('side-table',168,188,o,10,.6)

# hanging recipe book, closed cover and string, not page content
o=s('M88 11L26 53M88 11L149 53',WOOD_D,4)+e(88,11,6,6,WOOD_DD)+p('M21 55L146 45L157 195L31 204Z',WOOD_DD)
o+=p('M24 49L146 39L156 188L33 198Z',CREAM_D)+p('M16 46L140 36L150 185L26 196Z','#b74d39')
o+=p('M16 46L33 45L43 194L26 196Z','#8e3e30')+p('M41 63L124 57L130 145L48 151Z',CREAM)
o+=e(86,91,25,20,YEL_L)+s('M67 109Q86 119 106 105M76 92Q82 75 98 80',LEAF_D,4)
o+=s('M63 132L111 128',WOOD_D,3)+p('M127 182L140 181L141 210L134 205L130 211Z',YEL)
art('recipe',174,218,o,80,.53)

# separate lounge chair; teal accent, rounded upholstered cushions
o=s('M44 250L31 296M205 250L218 296',WOOD_DD,15)+p('M40 64Q42 13 117 11Q196 7 223 63L239 178H22Z','#528c80')
o+=p('M55 66Q55 22 117 24Q178 22 203 65L212 164H37Z','#8ebeb0')
o+=p('M62 80Q64 37 119 36Q173 36 192 74L199 150H52Z','#a8cfc0')
o+=p('M18 136Q18 104 48 105Q75 107 75 138L69 193H190L182 139Q181 105 211 105Q245 104 247 139V232Q246 263 218 269H43Q18 264 18 232Z','#70aa9a')
o+=p('M74 169Q130 154 187 169L200 210Q133 230 62 210Z','#c0dfcf')+p('M62 210Q133 227 200 210L197 230Q134 246 65 230Z','#8eb6a5')
o+=s('M30 139Q34 118 54 121M207 121Q229 119 234 139',MINT_L,4)
# little striped throw cushion
o+=g(p('M2 7Q35 -2 62 5L69 62Q39 71 0 61Z',CORAL)+s('M14 14L20 60M30 10L36 64M46 11L50 63',CREAM,4),'translate(133 104) rotate(13 35 35)')
art('chair',268,306,o,65,.65)

# rug and coffee table in foreground
o=e(270,106,264,98,'#c68d59')+e(270,98,261,94,'#edd0a0')+e(270,98,239,80,'#d9916e')+e(270,98,223,69,'#f6dcb0')
for i in range(13):
    x=100+i*28
    o+=p(f'M{x} 98l9 -8 9 8 -9 8Z','#c2916a')
art('rug',540,206,o,6,.8)
o=s('M80 125L66 240M395 125L411 240M183 142L180 212',WOOD_DD,14)
o+=e(242,112,234,73,WOOD_D)+e(242,94,234,70,WOOD_L)+e(242,91,226,63,'#e5b77f')
o+=s('M41 91Q138 40 254 57T441 83M52 113Q172 151 390 114','#c99158',3)+s('M64 83Q159 42 243 55', '#f1cc93',3)
# Rain's cup from the kitchen and the contact page, no stationery or form
o+=e(299,102,48,16,'#b28252')+g(kitchen.teacup(COB,COB_D,False).replace(SHADE,'#b28252'),'translate(240 30) scale(.4)')
o+=s('M291 39Q278 25 291 13M304 38Q316 25 305 12','#fff6de',3)
art('coffee-table',486,252,o,4,.67)
