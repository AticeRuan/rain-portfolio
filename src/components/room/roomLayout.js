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
// Every change of scene: steam covers the scene being left, the swap happens
// unseen, then the new scene's camera moves. The kitchen stands still while it
// is covered; the room closes in on where the visitor is going.
export const roomMotion={cover:600,arrive:900,focus:1000}
export function boxFor(layout,id){
  const [x,y,w]=layout.objects[id]
  const [sw,sh]=sizes[id]
  return {x,y,w,h:w*sh/sw}
}
// How near each piece stands: nearer ones move further and leave sooner.
export const depth={window:.77,recipe:.8,pantry:.92,fridge:.92,'side-table':.94,bench:1,rug:1.1,chair:1.12,'coffee-table':1.18}
const WALL=.7
// what belongs with a piece and stays in view beside it
const together={'coffee-table':['rug']}
const rest={x:0,y:0,s:1}

// The camera in on `target`, as seen by something at `near`: in room units,
// a point p of the room is drawn at p*s+(x,y). On the way out to the kitchen
// (`away`) the counter grows downwards from its low place in the room, wider
// than the view, to where the home page has its own counter.
export function camera(layout,target,near=1,away=false){
  if(!target)return rest
  const {x,y,w,h}=boxFor(layout,target)
  // Bench focus retains the whole arrangement, plus enough wall for it to
  // match the counter of the home page.
  const low=away&&target==='bench'
  const zoom=low
    ? Math.max(1.9,layout.width/w*1.3)
    : target==='bench'
    ? Math.max(1.08,Math.min(layout.width/w*.94,layout.height/h*2.2))
    : Math.min(3.8,Math.max(1.4,Math.min(layout.width/w,layout.height/h)*.84))
  const fx=x+w/2,fy=y+h*(target==='bench'?.22:.49)
  const anchorY=target==='bench'?layout.height*(low?.88:.81):layout.height*.5
  return {x:(layout.width/2-fx*zoom)*near,y:(anchorY-fy*zoom)*near,s:1+(zoom-1)*near}
}
// The wall and floor move least, and never show an edge.
export function backdropPose(layout,target,away=false){
  const {x,y,s}=camera(layout,target,WALL,away)
  const within=(at,size)=>Math.min(0,Math.max(size*(1-s),at))
  return {x:within(x,layout.width),y:within(y,layout.height),s}
}
// Where a piece goes when the camera closes in on `target`. The target grows
// in the middle; everything else is carried on past the edge of the view, in
// the direction it stands from the target. `tail` is the floor painted below
// the composition, which a piece leaving downwards has to clear as well.
export function pose(layout,id,target,tail=0,away=false){
  if(!target)return rest
  if(id===target||together[target]?.includes(id))return camera(layout,target,1,away)
  const c=camera(layout,target,depth[id],away)
  const b=boxFor(layout,id),t=boxFor(layout,target)
  const dx=b.x+b.w/2-t.x-t.w/2,dy=b.y+b.h/2-t.y-t.h/2
  const far=Math.hypot(dx,dy)||1
  const ux=dx/far,uy=dy/far,gap=layout.width*.03
  const left=b.x*c.s+c.x,top=b.y*c.s+c.y
  const across=ux>0?(layout.width+gap-left)/ux:ux<0?(left+b.w*c.s+gap)/-ux:Infinity
  const down=uy>0?(layout.height+tail+gap-top)/uy:uy<0?(top+b.h*c.s+gap)/-uy:Infinity
  const more=Math.max(0,Math.min(across,down))
  return {x:c.x+ux*more,y:c.y+uy*more,s:c.s}
}
// Leaving, a piece gathers speed and is gone before the target has settled;
// coming back is the same film in reverse. Nearer pieces are quicker.
// `away`: closing in under the steam, on the way out of the room. It has to be
// seen before the steam hides it, so it sets off at once and does not settle.
export function timing(id,target,leaving,total,away=false){
  if(away){
    const near=id===target?0:(depth[id]-.77)*.3
    return {duration:Math.round(total*(1-near)),delay:0,ease:'cubic-bezier(.25,.2,.7,.85)'}
  }
  if(id===target||together[target]?.includes(id))return {duration:total,delay:0,ease:'cubic-bezier(.45,.05,.3,1)'}
  const duration=Math.round(total*(.9-(depth[id]-.77)*.75))
  return leaving
    ? {duration,delay:0,ease:'cubic-bezier(.5,.05,.8,.6)'}
    : {duration,delay:total-duration,ease:'cubic-bezier(.2,.4,.4,1)'}
}
// Where the window's light falls on the wall: [x, y, width, height].
export const sunlight={wide:[835,36,540,440],tall:[245,290,320,300]}
export function sunlightFor(layout,mode){
  const [x,y,w,h]=sunlight[mode]
  return {x:x+(layout.width-layout.source.width)/2,y:y+(layout.height-layout.source.height)/2,w,h}
}
