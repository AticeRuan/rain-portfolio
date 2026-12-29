import { clamp, mix, smooth } from './math.js'

// Sunlight on the wall. Every picture is the same four pieces with the same
// number of points, so one can melt into the next. Drawn in a 100 x 100 box.
const N = 48
const TAU = Math.PI * 2

function even(points) {
  // spread N points evenly along a closed outline
  const n = points.length
  const lengths = [0]
  for (let i = 0; i < n; i++) {
    const a = points[i]
    const b = points[(i + 1) % n]
    lengths.push(lengths[i] + Math.hypot(b[0] - a[0], b[1] - a[1]))
  }
  const out = []
  for (let i = 0, k = 0; i < N; i++) {
    const at = (lengths[n] * i) / N
    while (lengths[k + 1] < at) k++
    const t = (at - lengths[k]) / (lengths[k + 1] - lengths[k] || 1)
    const a = points[k]
    const b = points[(k + 1) % n]
    out.push([mix(a[0], b[0], t), mix(a[1], b[1], t)])
  }
  return out
}

// start each outline at its upper left, so pieces do not spin as they change
export function piece(points) {
  const p = even(points)
  let first = 0
  p.forEach((q, i) => {
    if (q[0] + q[1] < p[first][0] + p[first][1]) first = i
  })
  return p.slice(first).concat(p.slice(0, first))
}

const oval = (cx, cy, rx, ry, turn = 0) =>
  Array.from({ length: N }, (_, i) => {
    const a = (TAU * i) / N - 2.3
    const x = rx * Math.cos(a)
    const y = ry * Math.sin(a)
    return [cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)]
  })

// a ring as one outline: round the outside, then back round the inside
const ring = (rx, ry, w, turn) => {
  const half = N / 2
  return Array.from({ length: N }, (_, i) => {
    const inside = i >= half
    const a = TAU * ((inside ? N - 1 - i : i) / (half - 1))
    const x = (rx - (inside ? w : 0)) * Math.cos(a)
    const y = (ry - (inside ? w : 0)) * Math.sin(a)
    return [50 + x * Math.cos(turn) - y * Math.sin(turn), 50 + x * Math.sin(turn) + y * Math.cos(turn)]
  })
}

export const pane = (x, y) => piece([[x, y], [x + 44, y], [x + 44, y + 44], [x, y + 44]])

const band = (top, bottom) => {
  const p = []
  for (let i = 0; i <= 16; i++) p.push([14 + 4.5 * i, top + 9 * Math.sin((Math.PI * i) / 16)])
  for (let i = 16; i >= 0; i--) p.push([14 + 4.5 * i, bottom + 9 * Math.sin((Math.PI * i) / 16)])
  return piece(p)
}

const smile = (from, to) => {
  // the curve under the name, thick in the middle
  const p = []
  const at = (t, k) => {
    const a = mix(2.72, 0.5, t)
    const w = 1.6 + 5.6 * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06))
    return [50 + (52 + k * w) * Math.cos(a), 12 + (50 + k * w) * Math.sin(a)]
  }
  for (let i = 0; i <= 14; i++) p.push(at(mix(from, to, i / 14), -0.9))
  for (let i = 14; i >= 0; i--) p.push(at(mix(from, to, i / 14), 0.9))
  return piece(p)
}

// window, code, database, atom, cat, smile, cloud
export const lights = [
  { pieces: [pane(0, 0), pane(50, 0), pane(0, 50), pane(50, 50)], blur: 0.6, alpha: 0.86 },
  {
    pieces: [
      piece([[34, 22], [40, 29], [15, 50], [40, 71], [34, 78], [1, 50]]),
      piece([[55, 14], [63, 17], [53, 51], [45, 49]]),
      piece([[66, 22], [99, 50], [66, 78], [60, 71], [85, 50], [60, 29]]),
      piece([[45, 48], [53, 50], [44, 86], [36, 83]]),
    ],
    blur: 1.5,
    alpha: 0.66,
  },
  { pieces: [piece(oval(50, 14, 36, 10)), band(22, 41), band(46, 65), band(70, 89)], blur: 1.4, alpha: 0.6 },
  { pieces: [ring(49, 19, 4.6, 0), ring(49, 19, 4.6, TAU / 6), ring(49, 19, 4.6, -TAU / 6), piece(oval(50, 50, 7.5, 7.5))], blur: 1.4, alpha: 0.62 },
  {
    // a cat looking back at you: head with ears, body, legs, curled tail
    pieces: [
      piece([[18, 12], [22, 4], [36, 12], [50, 10], [64, 12], [78, 4], [82, 12], [82, 24], [87, 38], [80, 54], [64, 61], [50, 62], [36, 61], [20, 54], [13, 38], [18, 24]]),
      piece([[38, 56], [62, 56], [68, 72], [67, 98], [59, 98], [57, 84], [50, 82], [43, 84], [41, 98], [33, 98], [32, 72]]),
      piece([[8, 66], [15, 66], [20, 76], [34, 78], [34, 86], [17, 85], [11, 74], [4, 72]]),
      piece([[44, 54], [56, 54], [60, 74], [40, 74]]),
    ],
    blur: 1.6,
    alpha: 0.62,
  },
  { pieces: [smile(0, 0.52), smile(0.5, 1), piece([[84, 26], [104, 19], [101, 41], [94, 38], [96, 28], [86, 31]]), piece([[80, 40], [87, 35], [98, 24], [102, 28], [92, 40], [86, 45]])], blur: 1.6, alpha: 0.6 },
  { pieces: [piece(oval(26, 60, 25, 19)), piece(oval(47, 43, 25, 27)), piece(oval(74, 57, 24, 22)), piece([[20, 60], [80, 60], [80, 79], [20, 79]])], blur: 1.8, alpha: 0.6 },
]

// The light on the home page's wall goes by the clock, not by the scrolling. It
// is the window, and still, until the visitor sets off (`away` in `step`). Then
// it leaves at once and goes round the drawn shapes, resting `rest` seconds on
// each and taking `change` to become the next. Back at the opening it melts
// into the window again.
const HOME = 2.5 // seconds that takes
export function createLight(rest, change) {
  let from = 0
  let to = 0
  let t = 0
  let wait = 0
  const arrive = () => {
    from = to
    t = 0
    wait = from ? rest : 0
  }
  return {
    // `dt` in seconds. Returns how long nothing will happen now: 0 while it
    // changes, Infinity while it is the window at the opening.
    step(dt, away) {
      if (!away && from === 0 && t > 0) {
        t = Math.max(0, t - dt / HOME)
        return t ? 0 : Infinity
      }
      if (t === 0) {
        if (!away && from === 0) return Infinity
        wait = away ? wait - dt : 0
        if (wait > 0) return wait
        if (away) dt = -wait // only what is left over
        to = !away ? 0 : from === lights.length - 1 ? 1 : from + 1
      }
      t += dt / (away ? change : HOME)
      if (t >= 1) arrive()
      if (t || (!away && from)) return 0
      return from ? wait : away ? 0 : Infinity
    },
    // the picture, and `away`: 0 while it is the window, 1 for the shapes
    look() {
      const s = smooth(clamp(t))
      return { ...melt(lights[from], lights[to], s), away: (from ? 1 - s : 0) + (to ? s : 0) }
    },
  }
}

// One picture part of the way (t, 0 to 1) into the next. The room's light
// uses this too.
export function melt(a, b, t) {
  const mid = Math.sin(Math.PI * t)
  let d = ''
  for (let n = 0; n < 4; n++) {
    // pieces leave one after another and swell a little on the way
    const s = smooth(clamp(t * 1.3 - n * 0.1))
    const swell = Math.sin(Math.PI * s) * 0.16
    for (let j = 0; j < N; j++) {
      let x = mix(a.pieces[n][j][0], b.pieces[n][j][0], s)
      let y = mix(a.pieces[n][j][1], b.pieces[n][j][1], s)
      x += (50 - x) * swell
      y += (50 - y) * swell
      d += `${j ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    }
    d += 'Z'
  }
  return {
    d,
    blur: mix(a.blur, b.blur, t) + 2.6 * mid,
    alpha: mix(a.alpha, b.alpha, t) - 0.12 * mid,
  }
}
