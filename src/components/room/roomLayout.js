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
// These are the same ornaments as the hero, not new Easter eggs. Fractions
// reference the counter width; foot is the resting plane on its top.
export const benchProps=[
  {id:'juggler',x:.035,w:.105,ratio:741/520,foot:.235,srcs:['cactus-juggler-base','cactus-juggler-chillia','cactus-juggler-chillib','cactus-juggler-avocado'].map(n=>'/paint/rain/'+n+'.webp')},
  {id:'guitarist',x:.155,w:.105,ratio:773/520,foot:.235,srcs:['cactus-guitar-base','cactus-guitar-guitar','cactus-guitar-hearts'].map(n=>'/paint/rain/'+n+'.webp')},
  {id:'tubes',x:.275,w:.09,ratio:110/260,foot:.25,srcs:['/paint/tubes.webp']},
  {id:'pots',x:.36,w:.21,ratio:266/350,foot:.20,srcs:['/paint/kitchen/pots.webp']},
  {id:'camera',x:.59,w:.078,ratio:180/240,foot:.245,srcs:['/paint/camera.webp']},
  {id:'jar',x:.685,w:.055,ratio:330/200,foot:.23,srcs:['/paint/jar.webp']},
  {id:'laptop',x:.765,w:.205,ratio:280/400,foot:.24,srcs:['/paint/laptop.webp']},
]
export function propsFor(layout){
  if((layout.source??layout).width!==800)return benchProps
  const portrait={
    juggler:[.027,.132],guitarist:[.17,.132],tubes:[.31,.065],
    pots:[.38,.16],camera:[.56,.07],jar:[.64,.05],laptop:[.70,.28],
  }
  return benchProps.map(p=>({...p,x:portrait[p.id][0],w:portrait[p.id][1]}))
}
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
