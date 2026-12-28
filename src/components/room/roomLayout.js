// One set of painted furniture, two compositions. Coordinates are SVG units,
// not screen pixels. Keep this table as the source of truth for camera targets.
export const sizes = {
  window: [415,295], pantry: [320,520], bench: [662,338], fridge: [264,500],
  'side-table': [168,188], recipe: [174,218], chair: [268,306],
  rug: [540,206], 'coffee-table': [486,252],
}
export const layouts = {
  wide: {
    width:1440, height:900, ground:565,
    objects: {
      window:[416,30,400], pantry:[62,92,290], bench:[366,331,620],
      fridge:[1050,109,239], 'side-table':[1282,413,140],
      recipe:[888,85,142], rug:[700,654,635], chair:[1169,493,239],
      'coffee-table':[796,622,500],
    },
    props:{ laptop:[500,289,158], pots:[755,246,170] },
  },
  tall: {
    width:800, height:1550, ground:620,
    objects: {
      window:[275,60,284], pantry:[24,266,217], fridge:[570,228,207],
      'side-table':[653,628,120], recipe:[401,320,110],
      bench:[108,605,588], rug:[106,1210,635], chair:[530,1010,244],
      'coffee-table':[151,1094,495],
    },
    props:{ laptop:[230,568,143], pots:[485,528,157] },
  },
}
export function boxFor(layout, id) {
  const [x,y,w]=layout.objects[id]
  const [sw,sh]=sizes[id]
  return {x,y,w,h:w*sh/sw}
}
export function camera(layout, target, depth=1) {
  if (!target) return 'translate(0px, 0px) scale(1)'
  const {x,y,w,h}=boxFor(layout,target)
  const screenRatio=layout.width/layout.height
  // Fit the target with breathing room; bench's wide surface needs a closer
  // crop in a portrait viewport, matching the actual homepage's close-up.
  const zoom=target==='bench' ? (screenRatio<1 ? 2.25 : 2.35)
    : Math.min(3.8,Math.max(1.4,Math.min(layout.width/w,layout.height/h)*.84))
  const fx=x+w/2, fy=y+h*(target==='bench'?.36:.49)
  const s=1+(zoom-1)*depth
  let tx=(layout.width/2-fx*zoom)*depth
  let ty=(layout.height/2-fy*zoom)*depth
  if(depth===.7){tx=Math.min(0,Math.max(layout.width*(1-s),tx));ty=Math.min(0,Math.max(layout.height*(1-s),ty))}
  return `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(4)})`
}
