import { canvas } from './package'

// The cupboard as it is painted, and where packages stand in it. `xs` are the
// places on one shelf, `middle` the middle of its front without the side.
const TOP = 74
const cupboards = {
  wide: { art: 'cupboard-wide', shelves: 3, w: 1300, h: 836, middle: 629, row: 218, xs: [117, 281, 468, 629, 790, 977, 1141], size: { can: 0.545, bag: 0.5, box: 0.505 } },
  tall: { art: 'cupboard-tall', shelves: 7, w: 760, h: 2300, middle: 359, row: 302, xs: [140, 359, 578], size: { can: 0.78, bag: 0.76, box: 0.75 } },
}
// how far below its feet a package's canvas goes on, in canvas units
const foot = { can: 12, bag: 6, box: 4 }

// `width` and `height` are what there is room for; `count` is all the projects.
export function fitCupboard(width, height, count) {
  const tall = width < 700 || width / height < 0.95
  const c = cupboards[tall ? 'tall' : 'wide']
  const across = (width * (tall ? 0.98 : 0.95)) / c.w
  // On a computer all of it is on the screen. If that would make it too small
  // to read, the page scrolls instead.
  const k = tall ? Math.min(across, 1.15) : Math.min(across, 1.25, Math.max(height / c.h, 0.72))
  // It is painted with as many shelves as there was work at the time. When
  // there is more, its second shelf is repeated and it stands that much higher.
  const more = Math.max(0, Math.ceil(count / c.xs.length) - c.shelves)
  const cuts = [[0, TOP + 2 * c.row], ...Array.from({ length: more }, () => [TOP + c.row, c.row]), [TOP + 2 * c.row, c.h - TOP - 2 * c.row]]
  let y = 0
  const wood = cuts.map(([from, h]) => {
    const style = { top: y * k, height: h * k + 0.6, background: `url(/paint/pantry/${c.art}.webp) 0 ${-from * k}px/${c.w * k}px ${c.h * k}px no-repeat` }
    y += h
    return style
  })
  return { ...c, tall, k, wood, width: c.w * k, height: y * k, shift: (c.w / 2 - c.middle) * k }
}

// From the top shelf down. A few on their own stand together in the middle, at
// eye level.
export function placeOf({ xs, size, row, k }, kind, i, count) {
  const few = count <= xs.length && xs.length > 3
  const [w, h] = canvas[kind]
  const s = size[kind] * k
  const x = xs[few ? Math.floor((xs.length - count + 1) / 2) + i : i % xs.length]
  const shelf = few ? 1 : Math.floor(i / xs.length)
  return { width: w * s, x: x * k - (w * s) / 2, y: (TOP + shelf * row + row - 24) * k - (h - foot[kind]) * s }
}
