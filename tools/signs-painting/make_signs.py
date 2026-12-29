"""The small round buttons between the scenes, cut out of paper.

    python tools/signs-painting/make_signs.py room.png

Everything on them is already on the site: the wall's paint, tinted, and the
Room's own furniture. `room.png` is a square screenshot (1000 x 1000) of the
Room without its buttons, for the button that leads there.
Writes public/paint/ways/<place>-<paper>.webp.
"""
import math, sys
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

PAINT = Path(__file__).resolve().parents[2] / 'public/paint'
SIZE, BIG = 200, 800  # drawn large, for a smooth edge
EDGE = (255, 253, 242)
PAPERS = {'honey': (253, 226, 142), 'mint': (214, 239, 226)}


def paint(name):
    return Image.open(PAINT / f'{name}.webp').convert('RGBA')


def cut(radius, seed):
    """A circle as scissors cut it: not quite round."""
    mask = Image.new('L', (BIG, BIG))
    points = []
    for i in range(240):
        a = i / 240 * math.tau
        r = radius + 7 * math.sin(3 * a + seed) + 5 * math.sin(7 * a + 2 * seed) + 2.5 * math.sin(13 * a + seed)
        points.append((BIG / 2 - 8 + r * math.cos(a), BIG / 2 - 10 + r * math.sin(a)))
    ImageDraw.Draw(mask).polygon(points, fill=255)
    return mask


def bench():
    b = paint('room/bench')
    w, h = b.size
    top = int(h * .55)
    out = Image.new('RGBA', (w, h + top))
    out.alpha_composite(b, (0, top))
    for name, x, across, ratio, foot in [('room/cactus-round', .03, .15, 214 / 120, .235), ('room/cactus-tall', .18, .14, 214 / 120, .235),
                                         ('kitchen/pots', .38, .25, 266 / 350, .2), ('laptop', .71, .27, 280 / 400, .24)]:
        pw = int(w * across)
        ph = int(pw * ratio)
        out.alpha_composite(paint(name).resize((pw, ph), Image.LANCZOS), (int(w * x), top + int(h * foot) - ph))
    return out


def disc(inside, seed, paper=None):
    out = Image.new('RGBA', (BIG, BIG))
    sheet = cut(376, seed)
    shadow = Image.new('RGBA', (BIG, BIG), (60, 38, 12, 0))
    shadow.putalpha(ImageChops.offset(sheet.filter(ImageFilter.GaussianBlur(7)), 10, 15).point(lambda v: v * 80 // 255))
    out.alpha_composite(shadow)
    out.paste(EDGE, mask=sheet)
    middle = cut(312, seed + 1)
    if paper:
        # the wall's brush strokes, in the paper's own colour
        wall = paint('wall').convert('L').resize((1400, 1400)).crop((300, 300, 300 + BIG, 300 + BIG))
        mean = sum(i * n for i, n in enumerate(wall.histogram())) / BIG ** 2
        tint = Image.merge('RGB', [wall.point(lambda v, c=c: max(0, min(255, round(c + (v - mean) * .5)))) for c in paper])
        out.paste(tint, mask=middle)
        inside = inside.crop(inside.getbbox())
        k = min(630 / math.hypot(*inside.size), 480 / inside.height)
        inside = inside.resize((round(inside.width * k), round(inside.height * k)), Image.LANCZOS)
        at = (BIG // 2 - 8 - inside.width // 2, BIG // 2 - 10 - inside.height // 2)
        rim = Image.new('L', (BIG, BIG))
        rim.paste(inside.getchannel('A'), at)
        rim = rim.filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2))
        out.paste(EDGE, mask=rim)
        out.alpha_composite(inside, at)
    else:
        inside = inside.convert('RGB').resize((640, 640), Image.LANCZOS)
        full = Image.new('RGB', (BIG, BIG))
        full.paste(inside, (BIG // 2 - 8 - 320, BIG // 2 - 10 - 320))
        out.paste(full, mask=middle)
    return out.resize((SIZE, SIZE), Image.LANCZOS)


things = {'kitchen': bench(), **{n: paint(f'room/{n}') for n in ('fridge', 'pantry', 'recipe', 'coffee-table')}}
(PAINT / 'ways').mkdir(exist_ok=True)
for i, (name, picture) in enumerate(things.items()):
    for paper, colour in PAPERS.items():
        disc(picture, i * 1.7, colour).save(PAINT / f'ways/{name}-{paper}.webp', quality=88)
disc(Image.open(sys.argv[1]), 9).save(PAINT / 'ways/room.webp', quality=90)
