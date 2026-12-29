"""Cuts the bag's stickers out of the site's own (marked) drawings: a white edge
and a thin dark line around it, whatever the drawing's shape. All stickers cover
about the same area, so a long penguin and a tall drink look equally large.

    python3 tools/doodle-painting/make_stickers.py

Also makes the penguin's fridge magnet, a cut board with some thickness.

Writes public/paint/doodles/stickers/*.webp and their sizes, in CSS pixels, to
src/components/doodles/stickers.js.
"""
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'public/paint/doodles/stickers'
SHARP, SIDE, WHITE, LINE = 3, 55, 3.6, 1.5  # CSS pixels, but for SHARP
INK = (23, 53, 46)

js = (ROOT / 'src/components/gouache/drawing.jsx').read_text()
parts = {a or b: re.findall(r"'([^']+)'", p) for a, b, p in re.findall(r"(?:'([\w-]+)'|(\w+)): \{\s*ratio: '[^']+',\s*parts: \[([^\]]+)\]", js)}
ids = re.findall(r"\{ id: '([\w-]+)'", (ROOT / 'src/components/doodles/doodles.js').read_text())
OUT.mkdir(parents=True, exist_ok=True)
sizes = {}
def load(name):
    layers = [Image.open(ROOT / f'public/paint/rain/{name}-{p}.webp').convert('RGBA') for p in parts[name]]
    art = Image.new('RGBA', layers[0].size)
    for layer in layers:
        art.alpha_composite(layer.resize(art.size))
    # crumbs apart from the drawing would each get an edge of their own, and so
    # would what a neighbour on the same sheet left at the very edge
    a = np.asarray(art)[..., 3]
    label, n = nd.label(a > 40)
    rim = set(np.unique(np.concatenate([label[:, 0], label[:, -1]])))
    big = nd.sum(a > 40, label, range(1, n + 1))
    keep = np.isin(label, [i + 1 for i in range(n) if big[i] > a.size * (0.01 if i + 1 in rim else 0.0007)])
    px = np.asarray(art).copy()
    px[..., 3] = np.where(nd.binary_dilation(keep, iterations=2), a, 0)
    art = Image.fromarray(px)
    return art.crop(art.getbbox())


def cut(art, sharp, pad):
    """The drawing with room around it, and how far each point is from the cut edge."""
    full = Image.new('RGBA', (art.width + 2 * pad, art.height + 2 * pad))
    full.alpha_composite(art, (pad, pad))
    solid = np.asarray(full)[..., 3] > 90
    # cut like paper: no small holes or narrow notches
    near = nd.distance_transform_edt(~solid) < 7 * sharp
    paper = nd.binary_fill_holes(nd.distance_transform_edt(near) > (7 - WHITE) * sharp) | solid
    return full, nd.gaussian_filter(nd.distance_transform_edt(~paper) - nd.distance_transform_edt(paper), 2.2)


for name in ids:
    art = load(name)
    k = SIDE * SHARP / (art.width * art.height) ** 0.5
    art = art.resize((round(art.width * k), round(art.height * k)), Image.LANCZOS)
    full, d = cut(art, SHARP, 10 * SHARP)
    edge = lambda at: np.clip(at - d + 0.5, 0, 1)
    out = np.zeros((*d.shape, 4), np.uint8)
    white, line = edge(0)[..., None], edge(LINE * SHARP)
    out[..., :3] = (np.array(INK) * (1 - white) + np.array((255, 254, 251)) * white).round()
    out[..., 3] = (line * 255).round()
    sticker = Image.fromarray(out)
    sticker.alpha_composite(full)
    sticker = sticker.crop(sticker.getbbox())
    sticker.save(OUT / f'{name}.webp', quality=88, method=6)
    sizes[name] = [round(v / SHARP, 1) for v in sticker.size]


def magnet(name, width=440, thick=13):
    """The drawing as a fridge magnet: a cut board, seen a little from above and
    the left, so that its side shows, and its shadow on the door."""
    art = load(name)
    art = art.resize((width, round(art.height * width / art.width)), Image.LANCZOS)
    full, d = cut(art, 4.2, 60)
    face = np.clip(0.5 - d, 0, 1)
    h, w = face.shape
    colour, alpha = np.zeros((h, w, 3)), np.zeros((h, w))

    def lay(rgb, a):
        nonlocal colour, alpha
        total = a + alpha * (1 - a)
        colour = np.where(total[..., None] > 0, (np.array(rgb) * a[..., None] + colour * (alpha * (1 - a))[..., None]) / np.maximum(total, 1e-6)[..., None], colour)
        alpha = total

    lay(INK, nd.gaussian_filter(nd.shift(face, (thick + 9, thick * 0.6 + 7), order=1), 7) * 0.36)
    for i in range(thick * 2, 0, -1):
        t = i / 2
        shade = 1 - 0.32 * t / thick
        lay([v * shade for v in (214, 199, 166)], nd.shift(face, (t, t * 0.6), order=1))
    lay((255, 254, 251), face)
    # light along the upper left edge, shade along the lower right one
    gy, gx = np.gradient(d)
    rim = np.exp(-((d + 3) / 2.2) ** 2) * face
    lay((196, 180, 146), rim * np.clip(gx * 0.5 + gy * 0.85, 0, 1) * 0.55)
    out = Image.fromarray(np.dstack([colour, alpha * 255]).round().astype(np.uint8), 'RGBA')
    out.alpha_composite(full)
    out = out.crop(out.getbbox())
    out.save(OUT.parent / f'{name}-magnet.webp', quality=88, method=6)
    print(name, 'magnet', out.size)


magnet('penguin')
rows = ''.join(f"  '{n}': [{w}, {h}],\n" for n, (w, h) in sizes.items())
(ROOT / 'src/components/doodles/stickers.js').write_text(f'// Written by tools/doodle-painting/make_stickers.py: width and height.\nexport const stickers = {{\n{rows}}}\n')
