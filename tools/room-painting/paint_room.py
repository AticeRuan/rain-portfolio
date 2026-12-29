"""Generate the room layers with the existing List-to-Share brush engine."""
import argparse,sys
from pathlib import Path
from multiprocessing import Pool
import cv2
HERE=Path(__file__).resolve().parent
from drafts_room import A
def paint_one(job):
    from brush import paint
    name,path,output,scale=job
    cv2.setNumThreads(1)
    angle,brush=A[name][2:4]
    wall = round((565 if name == 'room-wide' else 620)*scale) if name.startswith('room-') else 0
    img=paint(name,cv2.imread(str(path),cv2.IMREAD_UNCHANGED),angle,brush*scale/2,wall=wall)
    cv2.imwrite(str(output/f'{name}.webp'),img,[cv2.IMWRITE_WEBP_QUALITY,84])
    print(name,flush=True)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--program',type=Path,required=True)
    parser.add_argument('--out',type=Path,default=HERE.parents[1]/'public/paint/room')
    parser.add_argument('--scale',type=float,default=1.65)
    parser.add_argument('--cairo',action='store_true',help='Render the flat SVG draft without Chromium; brush engine stays unchanged.')
    parser.add_argument('names',nargs='*')
    args=parser.parse_args()
    sys.path.insert(0,str(args.program.resolve()))
    from render import render
    work=HERE/'.work'; work.mkdir(exist_ok=True); args.out.mkdir(parents=True,exist_ok=True)
    jobs=[]
    for n in args.names or A:
        w,h,_,_,body=A[n]
        jobs.append((f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{body}</svg>',round(w*args.scale),round(h*args.scale),work/f'{n}.png'))
    if args.cairo:
        import cairosvg
        for svg,w,h,path in jobs:
            cairosvg.svg2png(bytestring=svg.encode(),output_width=w,output_height=h,write_to=str(path))
    else:
        render(jobs)
    with Pool(4) as pool:
        pool.map(paint_one,[(p.stem,p,args.out,args.scale) for _,_,_,p in jobs])
