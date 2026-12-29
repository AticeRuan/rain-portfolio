// The cupboard as it is painted, where packages stand in it, and how it is
// fitted to the window: the page is one screen and never scrolls. What does not
// fit beside each other stands in further cupboards, to be reached sideways.
// Only numbers here: the Room reads them too, to end its zoom on the cupboard.

// the size of a package's parts
export const canvas = { can: [260, 310], bag: [260, 340], box: [270, 340] }
// `xs` are the places on one shelf, `middle` the middle of the front without
// the side, `base` the drawers and feet under the last shelf.
const TOP = 74
const cupboards = [
  { art: 'cupboard-wide', shelves: 3, w: 1300, h: 836, base: 108, middle: 629, row: 218, xs: [117, 281, 468, 629, 790, 977, 1141], size: { can: 0.545, bag: 0.5, box: 0.505 } },
  { art: 'cupboard-tall', shelves: 7, w: 760, h: 2300, base: 112, middle: 359, row: 302, xs: [140, 359, 578], size: { can: 0.78, bag: 0.76, box: 0.75 } },
]
// how far below its feet a package's canvas goes on, in canvas units
const foot = { can: 12, bag: 6, box: 4 }
const GAP = 16 // between two cupboards, at least

// What the title and the buttons leave free. The same cases are in pantry.css.
function roomIn(W, H) {
  if (W / H < 0.95) return { top: H >= 740 ? 204 : 164, bottom: 66 }
  if (H <= 480) return { top: 70, bottom: 8 }
  if (H <= 760 && W >= 1200) return { top: 88, bottom: 30 }
  return { top: 168, bottom: 34 }
}

// Out of both cupboards, with as many shelves as leave a package large enough
// to read, the one that shows the most at once; if equal, the larger.
export function fitCupboard(W, H, count) {
  const { top, bottom } = roomIn(W, H)
  const free = H - top - bottom
  const least = H <= 480 ? 66 : 78
  let best
  for (const c of cupboards) {
    const across = (W * (W < 700 || c.xs.length < 4 ? 0.92 : 0.95)) / c.w
    for (let rows = Math.max(1, Math.ceil(count / c.xs.length)); rows > 0; rows--) {
      const units = TOP + rows * c.row + c.base
      const k = Math.min(across, free / units, 1.25)
      const each = c.size.can * canvas.can[0] * k
      const screens = Math.ceil(count / (rows * c.xs.length))
      const score = [each >= least ? 1 : 0, each >= least ? -screens : each, k]
      const d = best && score.map((n, i) => n - best.score[i]).find((n) => Math.abs(n) > 1e-6)
      if (!best || d > 0) best = { ...c, score, rows, k, units, per: rows * c.xs.length }
    }
  }
  const { k, rows, row, h, base, art, w, middle, units } = best
  // the top with the first shelf, any number of shelves, and the last on its base
  const end = rows > 1 ? row : row / 2
  const cuts = [[0, TOP + end], ...Array.from({ length: Math.max(0, rows - 2) }, (_, i) => [TOP + (1 + (i % (best.shelves - 2))) * row, row]), [h - base - end, end + base]]
  let y = 0
  const wood = cuts.map(([from, high]) => {
    const style = { top: y * k, height: high * k + 0.6, background: `url(/paint/pantry/${art}.webp) 0 ${-from * k}px/${w * k}px ${h * k}px no-repeat` }
    y += high
    return style
  })
  const width = w * k, height = units * k
  const y0 = top + (free - height) * 0.55
  return {
    ...best, wood, width, height, base: base * k,
    // on a computer the next one is out of sight: buttons stand in the margins
    step: Math.max(width + GAP, W / H < 0.95 || H <= 480 ? 0 : W),
    left: W / 2 - middle * k,
    top: y0,
    // how far before the cupboard its floor is free: discs stand there on a phone
    before: Math.max(0, Math.min(W / H < 0.95 ? 8 : 24, H - y0 - height - 6)),
  }
}

// From the top shelf down, then on in the next cupboard. A few on their own
// stand together in the middle, at eye level.
export function placeOf({ xs, size, row, rows, k, per, step }, kind, i, count) {
  const few = count <= xs.length && xs.length > 3
  const [w, h] = canvas[kind]
  const s = size[kind] * k
  const screen = Math.floor(i / per)
  const x = xs[few ? Math.floor((xs.length - count + 1) / 2) + i : i % xs.length]
  const shelf = few ? Math.min(1, rows - 1) : Math.floor((i % per) / xs.length)
  return { screen, width: w * s, x: screen * step + x * k - (w * s) / 2, y: (TOP + shelf * row + row - 24) * k - (h - foot[kind]) * s }
}

// where the Room shows this page's first cupboard (room/scenes.js)
export function cupboardLanding(W, H) {
  const { left, top, width, height, xs } = fitCupboard(W, H, 21)
  const at = { x: (left + width / 2) / W, y: (top + height / 2) / H }
  return xs.length > 3 ? { ...at, h: height / H } : { ...at, w: width / W }
}
