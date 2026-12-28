"""Paint the Recipe Book layers with the List-to-Share brush program.

    python paint_recipe.py --program ../../../List-to-Share/tools/painting [names...]
"""
import argparse
import sys
from multiprocessing import Pool
from pathlib import Path

import cv2

HERE = Path(__file__).resolve().parent
from drafts_recipe import A  # noqa: E402


def one(job):
    from brush import paint
    name, path, out = job
    cv2.setNumThreads(1)
    _, _, angle, brush, scale, _ = A[name]
    image = paint(name, cv2.imread(str(path), cv2.IMREAD_UNCHANGED), angle, brush * scale / 2)
    cv2.imwrite(str(out / f"{name}.webp"), image, [cv2.IMWRITE_WEBP_QUALITY, 82])
    return name


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("names", nargs="*")
    parser.add_argument("--program", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=HERE.parents[1] / "public/paint/recipe")
    args = parser.parse_args()
    sys.path.insert(0, str(args.program.resolve()))
    from render import render

    work = HERE / ".work"
    work.mkdir(exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    names = args.names or list(A)
    jobs = []
    for n in names:
        w, h, _, _, scale, body = A[n]
        svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>'
        jobs.append((svg, round(w * scale), round(h * scale), work / f"{n}.png"))
    render(jobs)
    with Pool(4) as pool:
        for n in pool.imap_unordered(one, [(n, work / f"{n}.png", args.out) for n in names]):
            print(n, flush=True)
