// Shared physical furnishings: only composition and camera change by viewport.
export const sizes = {
  picture: [400,350], pantry: [320,520], bench: [800,320], fridge: [264,500],
  'side-table': [168,188], recipe: [174,218], chair: [268,306],
  rug: [540,206], 'coffee-table': [486,252],
}
// `ground` is where the wall meets the floor. What stands against the wall has
// its feet a little below that line, or it looks hung on the wall.
export const layouts = {
  wide: {
    width:1440, height:900, ground:565,
    objects: {
      'side-table':[22,449,140], fridge:[151,153,239], picture:[428,120,190],
      recipe:[905,95,142], pantry:[1088,135,290], bench:[352,340,760],
      rug:[700,656,635], chair:[1169,545,239], 'coffee-table':[796,630,500],
    },
  },
  tall: {
    width:800, height:1550, ground:620,
    objects: {
      fridge:[28,272,226], picture:[272,318,136], recipe:[434,322,104],
      pantry:[552,296,236], 'side-table':[424,1048,112],
      bench:[40,742,720], rug:[106,1262,635], chair:[530,1066,244],
      'coffee-table':[151,1150,495],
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
// is covered; the room closes in on where the visitor is going, and ends with that
// piece where the new scene has it.
// Leaving the room, the camera is on its way for `lead` before any steam comes,
// and does not pause until the steam has covered everything.
export const roomMotion={lead:350,cover:600,arrive:900,focus:1000}
export function boxFor(layout,id){
  const [x,y,w]=layout.objects[id]
  const [sw,sh]=sizes[id]
  return {x,y,w,h:w*sh/sw}
}
// Which way `to` lies from `from` in the room: [x, y], one long. The tails of
// the paper bubbles point there and the eye turns there (signs.jsx, turnTo).
export function wayTo(from,to,mode){
  const [a,b]=[from,to].map(id=>boxFor(layouts[mode],id))
  const x=b.x+b.w/2-a.x-a.w/2,y=b.y+b.h/2-a.y-a.h/2,far=Math.hypot(x,y)||1
  return [x/far,y/far]
}
// How near each piece stands: nearer ones move further and leave sooner.
export const depth={picture:.77,recipe:.8,pantry:.92,fridge:.92,'side-table':.94,bench:1,rug:1.1,chair:1.12,'coffee-table':1.18}
const WALL=.7
// what belongs with a piece and stays in view beside it
const together={'coffee-table':['rug','chair']}
const rest={x:0,y:0,s:1}

// The camera in on `target`, as seen by something at `near`: in room units,
// a point p of the room is drawn at p*s+(x,y). `land` is where the target is
// to end up on the screen (see scenes.js).
export function camera(layout,target,near=1,land){
  if(!target)return rest
  const {x,y,w,h}=boxFor(layout,target)
  const to={x:.5,y:.5,fx:.5,fy:.5,...land}
  const zoom=to.h?layout.height*to.h/h
    :to.w?layout.width*to.w/w
    :Math.min(3.8,Math.max(1.4,Math.min(layout.width/w,layout.height/h)*.84))
  return {
    x:(layout.width*to.x-(x+w*to.fx)*zoom)*near,
    y:(layout.height*to.y-(y+h*to.fy)*zoom)*near,
    s:1+(zoom-1)*near,
  }
}
// The wall and floor move least, and never show an edge.
export function backdropPose(layout,target,land){
  const {x,y,s}=camera(layout,target,WALL,land)
  const within=(at,size)=>Math.min(0,Math.max(size*(1-s),at))
  return {x:within(x,layout.width),y:within(y,layout.height),s}
}
// Where a piece goes when the camera closes in on `target`. The target grows
// in the middle; everything else is carried on past the edge of the view, in
// the direction it stands from the target. `tail` is the floor painted below
// the composition, which a piece leaving downwards has to clear as well.
export function pose(layout,id,target,tail=0,land){
  if(!target)return rest
  if(id===target||together[target]?.includes(id))return camera(layout,target,1,land)
  const c=camera(layout,target,depth[id],land)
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
// `away`: closing in on the way out of the room. One unbroken move: it sets off
// gently and is still going when the steam hides it.
export const awayEase='cubic-bezier(.4,.15,.75,.85)'
export const inFocus=(id,target)=>!target||id===target||!!together[target]?.includes(id)
export function timing(id,target,leaving,total,away=false){
  if(away){
    const near=depth[id]===undefined||id===target?0:(depth[id]-.77)*.3
    return {duration:Math.round(total*(1-near)),delay:0,ease:awayEase}
  }
  if(id===target||together[target]?.includes(id))return {duration:total,delay:0,ease:'cubic-bezier(.45,.05,.3,1)'}
  const duration=Math.round(total*(.9-(depth[id]-.77)*.75))
  return leaving
    ? {duration,delay:0,ease:'cubic-bezier(.5,.05,.8,.6)'}
    : {duration,delay:total-duration,ease:'cubic-bezier(.2,.4,.4,1)'}
}
// Where the light of a window out of view falls on the wall: [x, y, width, height].
export const sunlight={wide:[620,6,540,440],tall:[245,215,320,300]}
export function sunlightFor(layout,mode){
  const [x,y,w,h]=sunlight[mode]
  return {x:x+(layout.width-layout.source.width)/2,y:y+(layout.height-layout.source.height)/2,w,h}
}
