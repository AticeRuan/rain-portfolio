// The thread wound round the four discs (loopOfThread.jsx): only its shape, in
// pixels, so that it can be drawn at any moment of curling up.
const TAU = Math.PI * 2

// All points of the thread lying round a box of w x h, a few pixels apart, from
// the end that is taken up first: over the top of the discs to the left, back
// under them and up the right side. It crosses itself at the upper right, where
// both ends stick out: below the row it would lie on what the page shows.
export function windThread(w, h) {
  const r = h / 2
  const [cl, cr] = [r, w - r]
  const waver = (s) => 1.3 * Math.sin(s / 31) + 0.9 * Math.sin(s / 13 + 2)
  const knots = [[w + 46, 14], [w + 47, 22], [w + 39, 28], [w + 28, 24], [w + 17, 17], [w + 8, 19], [w + 2, 28]]
  for (let i = 1; i <= 5; i++) {
    const a = (i / 10) * Math.PI
    knots.push([cr + (r + waver(i * 23)) * Math.cos(a), r + (r - 1) * Math.sin(a)])
  }
  for (let x = cr - 30; x > cl + 8; x -= 34) knots.push([x, h - 1 + waver(x)])
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI / 2 + (i / 8) * Math.PI
    knots.push([cl + (r + waver(i * 17)) * Math.cos(a), r + (r - 1) * Math.sin(a)])
  }
  for (let x = cl + 30; x < cr - 8; x += 34) knots.push([x, 1.5 + waver(x + 60)])
  for (let i = 0; i <= 2; i++) {
    const a = -Math.PI / 2 + (i / 9) * Math.PI
    knots.push([cr + r * Math.cos(a), r + (r - 1) * Math.sin(a)])
  }
  knots.push([w - 5, 17], [w + 5, 27], [w + 11, 40], [w + 19, 48], [w + 27, 45])
  // a smooth line through the knots
  const points = []
  const at = (i) => knots[Math.max(0, Math.min(knots.length - 1, i))]
  for (let i = 0; i < knots.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const steps = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 3))
    for (let k = 0; k < steps; k++) {
      const t = k / steps
      points.push([0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)))
    }
  }
  points.push(knots.at(-1))
  return points.reverse()
}

// The two loose ends are never still: each swings about the place where it leaves
// the loop, its tip the furthest and a little later than the rest of it.
export function swayThread(points, seconds) {
  const moved = points.slice()
  const swing = (tip, hold, way, size, phase) => {
    const [ox, oy] = points[hold]
    const count = Math.abs(hold - tip)
    for (let i = 0; i < count; i++) {
      const out = 1 - i / count
      const t = seconds - out * 0.22 + phase
      const angle = size * out * (Math.sin(t * 3.1) + 0.45 * Math.sin(t * 7.3 + 1) + 0.3 * Math.sin(t * 1.3))
      const n = tip + way * i
      const [x, y] = [points[n][0] - ox, points[n][1] - oy]
      moved[n] = [ox + x * Math.cos(angle) - y * Math.sin(angle), oy + x * Math.sin(angle) + y * Math.cos(angle)]
    }
  }
  swing(0, 10, 1, 0.27, 1.7)
  swing(points.length - 1, points.length - 19, -1, 0.21, 0)
  return moved
}

// from the other end, so that its twist lies still while the first is taken up
const line = (points) => 'M' + points.slice().reverse().map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')

const AWAY = 0.88 // all of it is in the coil
// How far gone it is once the top is off the discs and they can slip out, or in.
export const openAt = (points) => (AWAY * points.reduce((left, [x], i) => (x < points[left][0] ? i : left), 0)) / (points.length - 1)

// On its way it lies a little loose, and is pulled tight at the end.
export const slacken = (points, slack, w) => points.map(([x, y]) => [x, x > 0 && x < w ? y + 6 * slack * Math.sin((x / w) * Math.PI) : y])

// `gone` from 0, all of it there, to 1: a small coil rolls along the thread from
// one end to the other and takes it up, then grows small itself and is away.
export function drawThread(points, gone) {
  if (gone <= 0) return line(points)
  if (gone >= 1) return ''
  const rolled = Math.min(1, gone / AWAY)
  const last = points.length - 1
  const place = rolled * last
  const i = Math.min(last - 1, Math.floor(place))
  const [a, b] = [points[i], points[i + 1]]
  const part = place - i
  const P = [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]
  // looked at over a stretch, so that the coil does not shake
  const [from, to] = [points[Math.max(0, i - 3)], points[Math.min(last, i + 4)]]
  const far = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1
  const [tx, ty] = [(to[0] - from[0]) / far, (to[1] - from[1]) / far]
  const R = (2.5 + 8.5 * Math.sqrt(rolled)) * (gone > AWAY ? (1 - gone) / (1 - AWAY) : 1)
  // on the side of the discs: the thread runs anticlockwise round them
  const C = [P[0] + ty * R, P[1] - tx * R]
  const start = Math.atan2(P[1] - C[1], P[0] - C[0])
  const turns = Math.min(2.7, R / 3.4)
  const coil = []
  const n = Math.max(6, Math.ceil(turns * 18))
  for (let k = n; k > 0; k--) {
    const q = k / n
    const angle = start + q * turns * TAU
    const radius = R * (1 - 0.86 * q)
    coil.push([C[0] + radius * Math.cos(angle), C[1] + radius * Math.sin(angle)])
  }
  return line([...coil, P, ...points.slice(i + 1)])
}
