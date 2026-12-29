"""Paint the drawstring pouch the doodles are collected in, with the List-to-Share brush program.

    python paint_bag.py --program ../../../List-to-Share/tools/painting

Four layers for public/paint/doodles/: behind and in front of what goes into the
bag, in plain cloth, and in red for when everything has been found. New,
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
DROP = "M100 126C115 149 124 160 124 174C124 189 113 198 100 198C87 198 76 189 76 174C76 160 85 149 100 126Z"
DROP_SHADE = "M100 126C115 149 124 160 124 174C124 189 113 198 100 198C112 189 115 166 100 126Z"


def layers(cloth, light, dark, inside, cord, cord_d, drop, drop_l, drop_d):
    """A little drawstring pouch: an open frilled mouth, a cord round the neck."""
    back = p("M38 36Q42 16 60 20Q72 6 88 15Q102 4 116 14Q132 6 142 20Q160 17 162 36L148 78H52Z", dark)
    back += p("M48 38Q56 25 70 27Q84 19 100 25Q118 19 130 27Q146 25 152 38L142 76H58Z", inside)
    front = p("M36 34Q48 52 62 45Q74 56 88 49Q100 58 114 49Q128 56 139 45Q152 52 165 33Q162 60 145 84Q190 116 192 172Q192 231 146 231H56Q9 231 9 172Q11 116 55 84Q41 62 36 34Z", dark)
    front += p("M38 38Q49 54 62 48Q74 59 88 52Q100 61 114 52Q127 58 138 49Q149 54 156 44Q150 66 136 84Q178 118 180 170Q180 222 138 224H58Q14 224 14 172Q16 118 58 84Q44 62 38 38Z", cloth)
    # folds: up into the frill, and down from the cord
    front += p("M68 54Q74 68 78 80L70 80Q62 66 60 54Z", light) + p("M108 58Q104 70 104 80H96Q96 68 98 59Z", light)
    front += p("M84 57Q88 68 88 80L93 80Q92 68 90 57ZM126 58Q122 70 118 80H124Q130 70 133 57Z", dark)
    front += p("M52 100Q30 126 27 166Q30 190 38 200Q36 150 66 102Z", light)
    front += p("M78 98Q74 112 64 124Q80 114 86 98ZM116 98Q122 112 134 124Q120 112 108 98ZM140 100Q154 118 160 140Q160 116 148 98Z", dark)
    front += s("M56 87Q100 100 144 87", cord_d, 12) + s("M56 85Q100 97 144 85", cord, 7)
    # the bow, at one side
    front += s("M136 90Q168 64 176 82Q178 98 138 92", cord_d, 8) + s("M136 89Q167 65 174 82Q176 95 138 91", cord, 4.5)
    front += s("M137 92Q152 108 150 132", cord_d, 8) + s("M137 91Q151 107 149 130", cord, 4.5)
    front += s("M138 92Q166 104 172 122", cord_d, 8) + s("M138 91Q165 103 171 120", cord, 4.5)
    front += p("M128 82Q138 78 146 85Q148 96 138 99Q128 98 128 82Z", cord)
    front += p(DROP, drop) + p(DROP_SHADE, drop_d) + p("M88 169Q90 159 97 152Q94 166 94 177Q88 177 88 169Z", drop_l)
    return back, front


ART = dict(zip(
    ["bag-back", "bag-front", "bag-full-back", "bag-full-front"],
    layers("#f3e3c0", PAPER, "#d2b27c", "#7a5836", RED, RED_D, COB, COB_L, COB_D)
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
