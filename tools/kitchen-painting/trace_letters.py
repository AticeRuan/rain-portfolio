"""Traces the way a brush would go through each letter of the title font, so
the home page can write its titles by hand (src/components/kitchen/strokes.js).

    pip install scikit-image fonttools brotli pillow
    python trace_letters.py
"""
import io
import json
import math
from pathlib import Path

import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import distance_transform_edt, label
from skimage.morphology import skeletonize

ROOT = Path(__file__).resolve().parents[2]
TITLES = "A little bit about me. Make things simpler. Problem first. Tool second. Automate the boring stuff. Fresh out of the kitchen. Create out of curiosity."
EM, PAD = 400, 80
NEAR = [(dx, dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]

ttf = io.BytesIO()
woff = TTFont(ROOT / "src/assets/fonts/DarumadropOne-latin.woff2")
woff.flavor = None
woff.save(ttf)
font = ImageFont.truetype(io.BytesIO(ttf.getvalue()), EM)


def walk(pixels):
    """All pixels of a skeleton as a few long strokes, straight on where it can."""
    left, strokes = set(pixels), []
    ends = [q for q in left if sum((q[0] + a, q[1] + b) in left for a, b in NEAR) == 1]
    at = min(ends or left, key=lambda q: q[0] * 0.8 + q[1])
    while left:
        stroke = [at]
        left.discard(at)
        while True:
            x, y = stroke[-1]
            back = stroke[max(0, len(stroke) - 12)]
            ways = [(x + a, y + b) for a, b in NEAR if (x + a, y + b) in left]
            if not ways:
                break
            going = (x - back[0], y - back[1])
            nxt = max(ways, key=lambda q: (q[0] - x) * going[0] + (q[1] - y) * going[1] - 0.1 * (abs(q[0] - x) + abs(q[1] - y)))
            stroke.append(nxt)
            left.discard(nxt)
        strokes.append(stroke)
        if left:
            at = min(left, key=lambda q: math.dist(q, stroke[-1]))
    return strokes


out = {}
for char in sorted(set(TITLES) - {" "}):
    width = math.ceil(font.getlength(char))
    im = Image.new("L", (width + 2 * PAD, EM + 2 * PAD))
    ImageDraw.Draw(im).text((PAD, PAD + EM), char, font=font, fill=255, anchor="ls")
    ink = np.array(im) > 128
    thick = distance_transform_edt(ink)
    parts, n = label(ink, structure=np.ones((3, 3)))
    strokes, widest = [], 0
    # the body first, then its dot
    for i in sorted(range(1, n + 1), key=lambda i: -(parts == i).sum()):
        ys, xs = np.nonzero(skeletonize(parts == i))
        widest = max(widest, thick[parts == i].max())
        for s in walk(list(zip(xs.tolist(), ys.tolist()))):
            if len(s) > 22 or not strokes or s is None or n > 1 and i != 1 and len(s) > 3:
                step = s[:: 14] + [s[-1]]
                strokes.append([[round((x - PAD) / EM * 1000), round((y - PAD - EM) / EM * 1000)] for x, y in step])
        if len(xs) < 4:
            strokes.append([[round((xs[0] - PAD) / EM * 1000), round((ys[0] - PAD - EM) / EM * 1000)]] * 2)
    out[char] = {"width": round(widest * 2 * 1.5 / EM * 1000), "strokes": strokes}

lines = ",\n".join(f"  {json.dumps(c)}: {json.dumps(v, separators=(',', ':'))}" for c, v in out.items())
target = ROOT / "src/components/kitchen/strokes.js"
target.write_text(f"// Written by tools/kitchen-painting/trace_letters.py: where a brush goes through\n// each letter of the title font, in thousandths of an em from its baseline.\nexport const strokes = {{\n{lines},\n}}\n")
print(len(out), target.stat().st_size)
