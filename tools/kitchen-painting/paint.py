"""Paint the drafts with the original gouache program from List-to-Share.

    python paint.py --program ../../../List-to-Share/tools/painting [names...]

The program itself is not copied here: `render` (SVG to flat PNG) and `paint`
(the brush strokes) are imported from that folder unchanged. Needs its
requirements.txt, and CHROMIUM pointing at a browser if Playwright has none.
"""

import argparse
import sys
from multiprocessing import Pool
from pathlib import Path

HERE = Path(__file__).resolve().parent
WORK = HERE / ".work"
SCALE = 2


def soften(image, px):
    """Smoke and steam: the painted edge dissolves instead of stopping."""
    import cv2
    import numpy as np

    alpha = cv2.copyMakeBorder(image[..., 3], 2, 2, 2, 2, cv2.BORDER_CONSTANT)
    inside = cv2.distanceTransform((alpha > 128).astype(np.uint8), cv2.DIST_L2, 5)[2:-2, 2:-2]
    t = np.clip(inside / px, 0, 1)
    image[..., 3] = (t * t * (3 - 2 * t) * 255).astype(np.uint8)
    return image


def seamless(image, overlap=90):
    import numpy as np

    f = image.astype(np.float32)
    n = f.shape[1] - overlap
    w = np.linspace(0, 1, overlap, dtype=np.float32)[None, :, None]
    out = f[:, :n].copy()
    out[:, :overlap] = f[:, :overlap] * w + f[:, n:] * (1 - w)
    return out.astype(np.uint8)


def one(job):
    name, angle, brush, out = job
    import cv2
    from brush import paint

    cv2.setNumThreads(1)
    image = paint(name, cv2.imread(str(WORK / f"{name}.png"), cv2.IMREAD_UNCHANGED), angle, brush)
    if name.startswith("smoke"):
        image = soften(image, 70)
    if name.startswith("steam"):
        image = soften(image, 22)
    if name == "surface":
        image = seamless(image)[..., :3]
    cv2.imwrite(str(out / f"{name}.webp"), image, [cv2.IMWRITE_WEBP_QUALITY, 80])
    return name


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="*")
    parser.add_argument("--program", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=HERE.parents[1] / "public/paint/kitchen")
    args = parser.parse_args()
    sys.path.insert(0, str(args.program.resolve()))
    from drafts_kitchen import A
    from render import render

    names = args.names or list(A)
    WORK.mkdir(exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    jobs = []
    for n in names:
        w, h, _, _, body = A[n]
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>'
        jobs.append((svg, round(w * SCALE), round(h * SCALE), WORK / f"{n}.png"))
    render(jobs)
    with Pool() as pool:
        for n in pool.imap_unordered(one, [(n, A[n][2], A[n][3] * SCALE / 2, args.out) for n in names]):
            print(n, flush=True)


if __name__ == "__main__":
    main()
