"""Paint the Coffee Table layers with the List-to-Share brush program.

    python paint_coffee.py --program ../../../list-to-share/tools/painting [names...]
"""
import argparse
import sys
from multiprocessing import Pool
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCALE = {"table": 1.4, "rug": 1, "chair-back": 1.7, "chair-front": 1.7, "sheep-body": 1.7, "sheep-front": 1.7}


def soften(image, px):
    import cv2
    import numpy as np

    alpha = cv2.copyMakeBorder(image[..., 3], 2, 2, 2, 2, cv2.BORDER_CONSTANT)
    t = np.clip(cv2.distanceTransform((alpha > 128).astype(np.uint8), cv2.DIST_L2, 5)[2:-2, 2:-2] / px, 0, 1)
    image[..., 3] = (t * t * (3 - 2 * t) * 235).astype(np.uint8)
    return image


def one(job):
    import cv2
    from brush import paint

    name, path, angle, brush, out = job
    cv2.setNumThreads(1)
    image = paint(name, cv2.imread(str(path), cv2.IMREAD_UNCHANGED), angle, brush)
    if name.startswith("steam"):
        image = soften(image, 9)
    cv2.imwrite(str(out / f"{name}.webp"), image, [cv2.IMWRITE_WEBP_QUALITY, 82])


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="*")
    ap.add_argument("--program", type=Path, required=True)
    ap.add_argument("--out", type=Path, default=HERE.parents[1] / "public/paint/coffee")
    args = ap.parse_args()
    sys.path.insert(0, str(args.program.resolve()))
    from drafts_coffee import A
    from render import render

    work = HERE / ".work"
    work.mkdir(exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    shots, jobs = [], []
    for n in args.names or A:
        w, h, angle, brush, body = A[n]
        k = SCALE.get(n, 2)
        shots.append((f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>', round(w * k), round(h * k), work / f"{n}.png"))
        jobs.append((n, work / f"{n}.png", angle, brush * k / 2, args.out))
    render(shots)
    with Pool(4) as pool:
        pool.map(one, jobs, chunksize=1)
