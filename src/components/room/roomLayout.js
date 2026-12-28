// Shared physical furnishings: only composition and camera change by viewport.
export const sizes = {
  window: [415,295], pantry: [320,520], bench: [800,320], fridge: [264,500],
  'side-table': [168,188], recipe: [174,218], chair: [268,306],
  rug: [540,206], 'coffee-table': [486,252],
}
export const layouts = {
  wide: {
    width:1440, height:900, ground:565,
    objects: {
      window:[416,30,400], pantry:[62,92,290], bench:[307,331,760],
      fridge:[1050,109,239], 'side-table':[1282,413,140],
      recipe:[888,85,142], rug:[700,654,635], chair:[1169,493,239],
      'coffee-table':[796,622,500],
    },
  },
  tall: {
    width:800, height:1550, ground:620,
    objects: {
      window:[275,60,284], pantry:[24,266,217], fridge:[570,228,207],
      'side-table':[653,628,120], recipe:[401,320,110],
      bench:[38,605,720], rug:[106,1210,635], chair:[530,1010,244],
      'coffee-table':[151,1094,495],
    },
  },
}
// Full viewport, with uniform furniture scale. Extra wall/floor extends
// outward; no cropping of landmarks, no solid letterbox, no stretching props.
export function fitRoom(base, ratio) {
  const width=Math.max(base.width,base.height*ratio)
  const height=Math.max(base.height,base.width/ratio)
  const dx=(width-base.width)/2,dy=(height-base.height)/2
  return {...base,width,height,ground:base.ground+dy,source:base,
    objects:Object.fromEntries(Object.entries(base.objects).map(([id,[x,y,w]])=>[id,[x+dx,y+dy,w]]))}
}
// Only neutral furniture props appear in the panorama, with no personal
// illustrations. Keep the left plants, central cookware and right laptop.
export const benchProps=[
  {id:'cactus-round',x:.05,w:.115,ratio:214/120,foot:.235,srcs:['/paint/room/cactus-round.webp']},
  {id:'cactus-tall',x:.18,w:.106,ratio:214/120,foot:.235,srcs:['/paint/room/cactus-tall.webp']},
  {id:'pots',x:.36,w:.21,ratio:266/350,foot:.20,srcs:['/paint/kitchen/pots.webp']},
  {id:'laptop',x:.765,w:.205,ratio:280/400,foot:.24,srcs:['/paint/laptop.webp']},
]
export function propsFor(layout){
  if((layout.source??layout).width!==800)return benchProps
  const portrait={
    'cactus-round':[.045,.125],'cactus-tall':[.18,.125],
    pots:[.38,.16],laptop:[.70,.28],
  }
  return benchProps.map(p=>({...p,x:portrait[p.id][0],w:portrait[p.id][1]}))
}
// Camera and live-page handoff overlap; both directions total 2.1 seconds.
export const roomMotion={camera:1250,handoff:1050,overlap:200,total:2100}
export function boxFor(layout,id){
  const [x,y,w]=layout.objects[id]
  const [sw,sh]=sizes[id]
  return {x,y,w,h:w*sh/sw}
}
export function camera(layout,target,depth=1){
  if(!target)return 'translate(0px, 0px) scale(1)'
  const {x,y,w,h}=boxFor(layout,target)
  // Bench focus retains the whole arrangement, plus enough wall for the
  // homepage to grow from the matching counter rather than from its centre.
  const zoom=target==='bench'
    ? Math.max(1.08,Math.min(layout.width/w*.94,layout.height/h*2.2))
    : Math.min(3.8,Math.max(1.4,Math.min(layout.width/w,layout.height/h)*.84))
  const fx=x+w/2,fy=y+h*(target==='bench'?.22:.49)
  const s=1+(zoom-1)*depth
  const anchorY=target==='bench'?layout.height*.81:layout.height*.5
  let tx=(layout.width/2-fx*zoom)*depth
  let ty=(anchorY-fy*zoom)*depth
  if(depth===.7){tx=Math.min(0,Math.max(layout.width*(1-s),tx));ty=Math.min(0,Math.max(layout.height*(1-s),ty))}
  return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`
}
