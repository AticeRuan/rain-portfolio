"""Paint the cloth bag the doodles are collected in, with the List-to-Share brush program.

    python paint_bag.py --program ../../../List-to-Share/tools/painting

Four layers for public/paint/doodles/: behind and in front of what goes into the
bag, in canvas colours, and in red for when everything has been found. New,
neutral art; Rain's own drawings are in public/paint/rain.
"""
import argparse
import sys
from multiprocessing import Pool
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "room-painting"))
from drafts_room import p, s, INK, PAPER, CREAM_D, CREAM_DD, COB, COB_L, COB_D, YEL, YEL_L, RED, RED_L, RED_D  # noqa: E402

W, H, SCALE = 200, 236, 2
DROP = "M100 118C116 142 126 154 126 169C126 185 114 195 100 195C86 195 74 185 74 169C74 154 84 142 100 118Z"
DROP_SHADE = "M100 118C116 142 126 154 126 169C126 185 114 195 100 195C112 186 116 160 100 118Z"


def layers(cloth, light, dark, inside, strap, strap_d, drop, drop_l, drop_d):
    back = s("M58 92C54 8 90 6 100 6C110 6 146 8 142 92", strap_d, 13) + s("M58 90C56 14 92 11 100 11C108 11 141 14 140 90", strap, 7)
    back += p("M22 78Q100 62 178 78L176 112H24Z", inside)
    front = p("M20 80Q100 98 180 80L190 214Q188 228 172 229H28Q12 228 10 214Z", dark)
    front += p("M20 80Q100 98 172 82L178 210Q176 222 162 222H28Q14 222 12 210Z", cloth)
    front += p("M30 98Q70 104 92 104L84 128Q50 126 28 120Z", light) + p("M22 170Q40 176 44 206L24 208Z", light)
    front += s("M21 86Q100 104 178 86", strap, 6)
    front += s("M60 84V122", strap_d, 13) + s("M59 84V120", strap, 7) + s("M140 84V122", strap_d, 13) + s("M139 84V120", strap, 7)
    front += p(DROP, drop) + p(DROP_SHADE, drop_d) + p("M88 164Q90 154 97 146Q94 160 94 172Q88 172 88 164Z", drop_l)
    return back, front


ART = dict(zip(
    ["bag-back", "bag-front", "bag-full-back", "bag-full-front"],
    layers(PAPER, "#fffefa", CREAM_D, "#8b6a43", RED, RED_D, COB, COB_L, COB_D)
    + layers(RED, RED_L, RED_D, "#6d1f1b", PAPER, CREAM_DD, YEL, YEL_L, "#e0a21f")))


def one(job):
    import cv2
    from brush import paint
    name, path, out = job
    cv2.setNumThreads(1)
    image = paint(name, cv2.imread(str(path), cv2.IMREAD_UNCHANGED), 78, .5)
    cv2.imwrite(str(out / f"{name}.webp"), image, [cv2.IMWRITE_WEBP_QUALITY, 84])
    return name


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--program", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=HERE.parents[1] / "public/paint/doodles")
    args = parser.parse_args()
    sys.path.insert(0, str(args.program.resolve()))
    from render import render

    work = HERE / ".work"
    work.mkdir(exist_ok=True)
    args.out.mkdir(parents=True, exist_ok=True)
    render([(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{body}</svg>', W * SCALE, H * SCALE, work / f"{n}.png") for n, body in ART.items()])
    with Pool(4) as pool:
        for n in pool.imap_unordered(one, [(n, work / f"{n}.png", args.out) for n in ART]):
            print(n, flush=True)
