"""Paint the pantry drafts with the List-to-Share brush program.

    python paint_pantry.py --program ../../../list-to-share/tools/painting [names...]
"""
import argparse, sys
from multiprocessing import Pool
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
from drafts_pantry import A

def one(job):
    name, out, scale = job
    import cv2
    from brush import paint
    cv2.setNumThreads(1)
    img = paint(name, cv2.imread(str(HERE/'.work'/f'{name}.png'), cv2.IMREAD_UNCHANGED), A[name][2], A[name][3]*scale/2)
    cv2.imwrite(str(out/f'{name}.webp'), img, [cv2.IMWRITE_WEBP_QUALITY, 82])

if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--program', type=Path, required=True)
    a.add_argument('--out', type=Path, default=HERE.parents[1]/'public/paint/pantry')
    a.add_argument('--flat', action='store_true', help='drafts only')
    a.add_argument('names', nargs='*')
    a = a.parse_args()
    sys.path.insert(0, str(a.program.resolve()))
    from render import render
    names = a.names or list(A)
    (HERE/'.work').mkdir(exist_ok=True); a.out.mkdir(parents=True, exist_ok=True)
    k = lambda n: 1.5 if n.startswith('cupboard') else 2
    render([(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {A[n][0]} {A[n][1]}">{A[n][4]}</svg>', round(A[n][0]*k(n)), round(A[n][1]*k(n)), HERE/'.work'/f'{n}.png') for n in names])
    if not a.flat:
        names.sort(key=lambda n: -A[n][0]*A[n][1])
        with Pool(4) as pool: list(pool.imap_unordered(one, [(n, a.out, k(n)) for n in names]))
