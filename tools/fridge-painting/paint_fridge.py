"""Paint the Fridge page's layers with the List-to-Share brush engine.

python tools/fridge-painting/paint_fridge.py --program ../List-to-Share/tools/painting [names]
"""
import argparse
import json
import sys
from multiprocessing import Pool
from pathlib import Path

import cv2

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from drafts_fridge_page import F, LETTERS  # noqa: E402


def scale_of(name):
    return {"fridge-wide": 1.6, "fridge-tall": 1.35, "fridge-room": 1.5}.get(name, 2)


def paint_one(job):
    from brush import paint

    name, path, out = job
    cv2.setNumThreads(1)
    angle, brush = F[name][2:4]
    img = paint(name, cv2.imread(str(path), cv2.IMREAD_UNCHANGED), angle, brush * scale_of(name) / 2)
    # the room keeps its own pictures, this one under its own name
    file = out.parent / "room/fridge.webp" if name == "fridge-room" else out / f"{name}.webp"
    cv2.imwrite(str(file), img, [cv2.IMWRITE_WEBP_QUALITY, 86])
    return name


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--program", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=HERE.parents[1] / "public/paint/fridge")
    parser.add_argument("names", nargs="*")
    args = parser.parse_args()
    sys.path.insert(0, str(args.program.resolve()))
    from render import render

    work = HERE / ".work"
    work.mkdir(exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    names = args.names or list(F)
    jobs = []
    for n in names:
        w, h, _, _, body = F[n]
        k = scale_of(n)
        jobs.append((f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>', round(w * k), round(h * k), work / f"{n}.png"))
    render(jobs)
    with Pool(4) as pool:
        for n in pool.imap_unordered(paint_one, [(n, work / f"{n}.png", args.out) for n in names]):
            print(n, flush=True)
    print(json.dumps(LETTERS))
