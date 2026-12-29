"""Paint the watercolour confetti that flies when every doodle is found.

    python paint_confetti.py     (needs numpy, scipy and opencv)

One sheet, public/paint/doodles/confetti.webp: 8 columns of shapes, 3 rows,
each cell CELL pixels. src/components/doodles/confetti.jsx cuts it up. Every scrap is a wash on
paper computed from numbers: thin in the middle, pigment gathered at the rim,
blooms where a second drop fell, and grain in the paper's hollows.
"""
from pathlib import Path

import cv2
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, label

CELL, UP = 96, 4
N = CELL * UP
rng = np.random.default_rng(29)
RED, COB, YEL, GREEN, PINK, SKY, ORANGE = "#c8322b", "#2f55a8", "#f2b722", "#3f8a62", "#e5798a", "#4fa6c4", "#e9803a"
# one colour, and the one that ran into it
WASHES = [
    [(RED, ORANGE), (YEL, ORANGE), (COB, SKY), (PINK, RED), (GREEN, YEL), (SKY, COB), (YEL, YEL), (ORANGE, PINK)],
    [(SKY, GREEN), (PINK, PINK), (YEL, ORANGE), (GREEN, SKY), (RED, PINK), (ORANGE, YEL), (COB, COB), (YEL, GREEN)],
    [(YEL, YEL), (COB, SKY), (RED, RED), (ORANGE, YEL), (SKY, SKY), (PINK, ORANGE), (GREEN, YEL), (RED, ORANGE)],
]


def cloud(scale, size=N):
    x = gaussian_filter(rng.normal(size=(size, size)), scale, mode="wrap")
    return x / x.std()


def rgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255


def shape(kind):
    """1 inside, 0 outside, before the brush makes it uneven; about 70% of the cell."""
    y, x = (np.mgrid[:N, :N] / N - 0.5) * 2
    a = rng.uniform(-0.25, 0.25)
    x, y = x * np.cos(a) - y * np.sin(a), x * np.sin(a) + y * np.cos(a)
    r, t = np.hypot(x, y), np.arctan2(y, x)
    if kind == 0:  # a strip
        return 0.27 - np.maximum(np.abs(x), np.abs(y) * 0.27 / 0.76)
    if kind == 1:  # a dab
        return 0.56 - r
    if kind == 2:  # a square
        return 0.5 - np.maximum(np.abs(x), np.abs(y))
    if kind == 3:  # a petal
        return 0.36 * np.sqrt(np.maximum(0, 1 - (y / 0.8) ** 2)) * (1 - 0.35 * y) - np.abs(x) + np.minimum(0, 0.8 - np.abs(y))
    if kind == 4:  # a star
        k = np.abs(((t + np.pi / 2) / (2 * np.pi / 5)) % 1 - 0.5) * 2
        return 0.4 + 0.36 * k ** 1.3 - r
    if kind == 5:  # a curl of ribbon
        return 0.17 - np.abs(x - 0.3 * np.sin(y * 4.2)) + np.minimum(0, 0.78 - np.abs(y))
    if kind == 6:  # a three-cornered snip
        return 0.36 - np.maximum(y * 1.0, np.abs(x) * 0.87 - y * 0.5)
    return 0.36 * np.sqrt(np.maximum(0, 1 - (x / 0.74) ** 2)) - np.abs(y) + np.minimum(0, 0.74 - np.abs(x))  # a leaf, lying


def scrap(kind, colours):
    edge = shape(kind) + 0.016 * cloud(14) + 0.009 * cloud(4)
    parts, _ = label(edge > 0)
    mask = parts == np.bincount(parts[parts > 0]).argmax()  # no crumbs
    deep = distance_transform_edt(mask) / N * 2  # how far from the rim
    grain = np.clip(0.5 + 0.5 * cloud(1.8), 0, 1.6)
    wet = 0.62 + 0.17 * cloud(34)
    for _ in range(2):  # a drop pushes the pigment away, into a ragged ring
        cy, cx = rng.uniform(0.3, 0.7, 2) * N
        yy, xx = np.mgrid[:N, :N]
        d = np.hypot(yy - cy, xx - cx) / N + 0.018 * cloud(9)
        size = rng.uniform(0.08, 0.17)
        wet += 0.3 * np.exp(-((d - size) / 0.018) ** 2) - 0.27 / (1 + np.exp((d - size) / 0.018))
    rim = 0.75 * np.exp(-deep / 0.028) + 0.2 * np.exp(-deep / 0.12)
    dense = np.clip(wet + rim + 0.13 * (grain - 0.5), 0.12, 1.75)[..., None]
    run = 1 / (1 + np.exp(-(cloud(40) * 0.9 + rng.uniform(-0.6, 0.3)) / 0.35))[..., None]
    ink = -np.log(np.clip(rgb(colours[0]), 0.03, 0.97)) * (1 - run) - np.log(np.clip(rgb(colours[1]), 0.03, 0.97)) * run
    paint = np.array([1, 0.992, 0.965]) * np.exp(-ink * dense)
    alpha = gaussian_filter(mask.astype(float), 1.6)
    out = np.dstack([paint[..., ::-1] * alpha[..., None], alpha])
    out = cv2.resize(out, (CELL, CELL), interpolation=cv2.INTER_AREA)
    out[..., :3] /= np.maximum(out[..., 3:], 1e-3)
    return np.clip(out, 0, 1)


if __name__ == "__main__":
    sheet = np.vstack([np.hstack([scrap(k, c) for k, c in enumerate(row)]) for row in WASHES])
    out = Path(__file__).resolve().parents[2] / "public/paint/doodles/confetti.webp"
    cv2.imwrite(str(out), (sheet * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 86])
    print(out, out.stat().st_size)
