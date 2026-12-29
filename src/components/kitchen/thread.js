import { clamp, ease, mix, range, smooth } from './math.js'

// The red line after the spaghetti. Seasoned, one end of the spaghetti is a red
// line again; it leaves the plate and runs on down behind everything that
// follows, points on past the projects, stays in sight in front of the smoke and
// gathers into the tag that says "Email me". Everything here is worked out from
// the place in the story; places are px on the screen.

// Evenly spaced points along a soft curve through those given.
export function curve(list, n = 160) {
  const dense = []
  for (let i = 0; i < list.length - 1; i++) {
    const [p0, p1, p2, p3] = [list[i - 1] ?? list[i], list[i], list[i + 1], list[i + 2] ?? list[i + 1]]
    for (let k = i ? 1 : 0; k <= 24; k++) {
      const t = k / 24
      dense.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)))
    }
  }
  const far = [0]
  for (let i = 1; i < dense.length; i++) far.push(far[i - 1] + Math.hypot(dense[i][0] - dense[i - 1][0], dense[i][1] - dense[i - 1][1]))
  const out = []
  for (let i = 0, k = 0; i <= n; i++) {
    const at = (far.at(-1) * i) / n
    while (k < far.length - 2 && far[k + 1] < at) k++
    const t = (at - far[k]) / (far[k + 1] - far[k] || 1)
    out.push([mix(dense[k][0], dense[k + 1][0], t), mix(dense[k][1], dense[k + 1][1], t)])
  }
  return out
}
// how far along the point nearest to a place is, 0 to 1
const near = (points, [x, y]) => {
  let best = 0
  points.forEach((p, i) => {
    if (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(points[best][0] - x, points[best][1] - y)) best = i
  })
  return best / (points.length - 1)
}

// Where it runs behind the potatoes, the projects and the pot, in shares of the
// screen. It keeps clear of every title: on a wide screen it comes down right of
// them, on a tall one from outside the left edge, below them.
const ways = {
  wide: { in: [0.9, 0], hands: [0.89, 0.47], machine: [0.78, 0.74], end: [0.7, 0.945], by: [[0.91, 0.24], [0.84, 0.63], [0.715, 0.84]] },
  tall: { in: [-0.06, 0], hands: [0.13, 0.7], machine: [0.15, 0.79], end: [0.35, 0.95], by: [[-0.06, 0.28], [0.09, 0.47], [0.31, 0.875]] },
}
export function createWay(W, H, tall) {
  const way = ways[tall ? 'tall' : 'wide']
  const at = ([x, y]) => [x * W, y * H]
  const { by } = way
  const order = tall ? [way.in, by[0], by[1], way.hands, way.machine, by[2], way.end] : [way.in, by[0], way.hands, by[1], way.machine, by[2], way.end]
  const points = curve([...order.map(at), at([way.end[0], 1.06])])
  const stops = ['hands', 'machine', 'end'].map((name) => near(points, at(way[name])))
  return {
    points,
    end: at(way.end),
    // how much of it is there at a place in the story
    upTo(t) {
      const [hands, machine, end] = stops
      if (t < 21.1) return hands * ease(t, 17.95, 19.1)
      if (t < 24.6) return mix(hands, machine, ease(t, 21.1, 21.9))
      if (t < 28.6) return mix(machine, end, ease(t, 24.9, 26.1))
      return mix(end, 1, ease(t, 28.6, 29.1))
    },
    arrow: (t) => ease(t, 25.95, 26.25) * (1 - ease(t, 28.45, 28.65)),
  }
}

// In front of the smoke: `tag` is [x, y, scale] of the tag's string hole.
const GATHERED = 0.42 // of its last shape is the way to the tag, the rest goes round it
export const TAGGED = 35.95 // from here on the tag itself is there
export function createEnding(way, tag, W, H, tall) {
  const n = way.points.length - 1
  const [tx, ty, s] = tag
  const side = tall ? -1 : 1
  const on = (x, y) => [tx + side * (x - 150) * s, ty + (y - 25) * s]
  const outline = curve([[284, 84], [276, 128], [150, 136], [24, 128], [16, 84], [62, 20], [150, 8], [238, 20], [284, 84]].map(([x, y]) => on(x, y)), Math.round(n * (1 - GATHERED)))
  const edge = tall ? -0.05 * W : 1.05 * W
  const start = outline[0]
  const lead = curve([[edge, ty - 0.2 * H], [mix(edge, start[0], 0.35), ty - 0.02 * H], [mix(edge, start[0], 0.72), ty + 118 * s], start], n - outline.length + 1)
  const last = [...lead.slice(0, -1), ...outline]
  while (last.length <= n) last.push(last.at(-1))
  const from = tall ? 0.3 : 0.8
  return (t) => {
    if (t < 32.2 || t > TAGGED + 0.2) return null
    const loose = ease(t, 33, 34)
    const home = ease(t, 34.55, 35.45)
    const points = way.points.map(([x, y], i) => {
      const k = i / n
      // running down through the smoke: the waves travel with the scrolling
      const wave = Math.sin(k * 9 - (t - 33) * 5) * mix(0.05, 0.1, k) * Math.min(W, H)
      const run = [mix(from, 0.5, k) * W + wave, k * 1.08 * H]
      // its end is home first and pulls the rest in after it
      const g = smooth(clamp(home * 1.5 - (1 - k) * 0.5))
      return [mix(mix(x, run[0], loose), last[i][0], g), mix(mix(y, run[1], loose), last[i][1], g)]
    })
    return {
      points,
      from: GATHERED * ease(t, 35.2, 35.8),
      to: ease(t, 32.2, 32.95),
      alpha: 1 - range(t, TAGGED - 0.05, TAGGED + 0.15),
    }
  }
}
