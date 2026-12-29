"""Cuts the bag's stickers out of the site's own (marked) drawings: a white edge
and a thin dark line around it, whatever the drawing's shape. All stickers cover
about the same area, so a long penguin and a tall drink look equally large.

    python3 tools/doodle-painting/make_stickers.py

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
for name in ids:
    layers = [Image.open(ROOT / f'public/paint/rain/{name}-{p}.webp').convert('RGBA') for p in parts[name]]
    art = Image.new('RGBA', layers[0].size)
    for layer in layers:
        art.alpha_composite(layer.resize(art.size))
    # crumbs apart from the drawing would each get an edge of their own
    a = np.asarray(art)[..., 3]
    label, n = nd.label(a > 40)
    # nor does what a neighbour on the same sheet left at the very edge
    rim = set(np.unique(np.concatenate([label[:, 0], label[:, -1]])))
    big = nd.sum(a > 40, label, range(1, n + 1))
    keep = np.isin(label, [i + 1 for i in range(n) if big[i] > a.size * (0.01 if i + 1 in rim else 0.0007)])
    px = np.asarray(art).copy()
    px[..., 3] = np.where(nd.binary_dilation(keep, iterations=2), a, 0)
    art = Image.fromarray(px)
    art = art.crop(art.getbbox())
    k = SIDE * SHARP / (art.width * art.height) ** 0.5
    art = art.resize((round(art.width * k), round(art.height * k)), Image.LANCZOS)
    pad = 10 * SHARP
    full = Image.new('RGBA', (art.width + 2 * pad, art.height + 2 * pad))
    full.alpha_composite(art, (pad, pad))
    solid = np.asarray(full)[..., 3] > 90
    # cut like paper: no small holes or narrow notches
    near = nd.distance_transform_edt(~solid) < 7 * SHARP
    paper = nd.binary_fill_holes(nd.distance_transform_edt(near) > (7 - WHITE) * SHARP) | solid
    d = nd.gaussian_filter(nd.distance_transform_edt(~paper) - nd.distance_transform_edt(paper), 2.2)
    edge = lambda at: np.clip(at - d + 0.5, 0, 1)
    out = np.zeros((*solid.shape, 4), np.uint8)
    white, line = edge(0)[..., None], edge(LINE * SHARP)
    out[..., :3] = (np.array(INK) * (1 - white) + np.array((255, 254, 251)) * white).round()
    out[..., 3] = (line * 255).round()
    sticker = Image.fromarray(out)
    sticker.alpha_composite(full)
    sticker = sticker.crop(sticker.getbbox())
    sticker.save(OUT / f'{name}.webp', quality=88, method=6)
    sizes[name] = [round(v / SHARP, 1) for v in sticker.size]
rows = ''.join(f"  '{n}': [{w}, {h}],\n" for n, (w, h) in sizes.items())
(ROOT / 'src/components/doodles/stickers.js').write_text(f'// Written by tools/doodle-painting/make_stickers.py: width and height.\nexport const stickers = {{\n{rows}}}\n')
