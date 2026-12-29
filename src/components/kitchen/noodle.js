import { clamp, mix, smooth } from './math.js'

// The red line, the tangle, the straight strand and the plated nest are one
// strand of COUNT + 1 points that moves between four shapes. Coordinates are
// stage units around the middle of the plate, y down.
export const COUNT = 960
const LOOPS = 22.5
const TAU = Math.PI * 2

// twirled on a fork: loops lean different ways, narrow and climb to a peak
export function nestPoint(t) {
  const a = TAU * LOOPS * t + 0.5 * Math.sin(t * 19)
  const taper = t < 0.88 ? mix(106, 50, Math.pow(t / 0.88, 1.15)) : mix(50, 12, smooth((t - 0.88) / 0.12))
  const r = taper * (1 + 0.13 * Math.sin(a * 0.37 + 1) + 0.07 * Math.sin(a * 1.31))
  const drift = 1 - 0.75 * t
  const x = 15 * Math.sin(a * 0.23) * drift + r * Math.cos(a)
  const lean = (19 - 9 * t) * Math.sin(a * 1.13 + t * 9)
  const climb = 98 * Math.pow(t, 0.8) + lean * Math.min(1, t * 9)
  return [x, r * 0.42 * Math.sin(a) + 6 * Math.sin(a * 0.31) * drift - climb]
}

export function knotPoint(t) {
  const a = t * TAU
  return [
    178 * Math.sin(a * 11.1 + 0.4) * (0.42 + 0.58 * Math.sin(a * 2.5) ** 2) + 26 * Math.sin(a * 29),
    -112 + 118 * Math.cos(a * 14.3) * (0.45 + 0.55 * Math.sin(a * 1.5) ** 2) + 18 * Math.cos(a * 31),
  ]
}

export function straightPoint(t, half) {
  return [mix(-half, half, t), -112 + 40 * Math.sin(t * TAU * 1.25 + 0.5) * (1 - 0.35 * t)]
}

// `from` and `to` are the ends of the red line as it drops into the scene.
export function strand({ gather, untangle, coil, half, from, to }) {
  const points = new Array(COUNT + 1)
  for (let i = 0; i <= COUNT; i++) {
    const t = i / COUNT
    // the tip is drawn into the knot first and pulls the rest in after it
    const g = smooth(clamp(gather * 1.7 - (1 - t) * 0.7))
    let x = mix(from[0], to[0], t)
    let y = mix(from[1], to[1], t)
    if (g > 0) {
      const k = knotPoint(t)
      x = mix(x, k[0], g)
      y = mix(y, k[1], g)
    }
    if (untangle > 0) {
      const u = smooth(clamp(untangle * 1.35 - Math.abs(t - 0.5) * 0.7))
      const s = straightPoint(t, half)
      x = mix(x, s[0], u)
      y = mix(y, s[1], u)
    }
    if (coil > 0) {
      const c = smooth(clamp(coil * 1.9 - t * 0.9))
      const n = nestPoint(t)
      x = mix(x, n[0], c)
      // swing in from above, so it is laid down rather than slid sideways
      y = mix(y, n[1], c) - Math.sin(Math.PI * c) * 46
    }
    points[i] = [x, y]
  }
  return points
}

// 0 darkest to 3 lightest: how a stretch of the coiled strand catches light
export function nestTone(t) {
  const [x, y] = nestPoint(t)
  const a = TAU * LOOPS * t
  const lit = 0.55 * t + 0.32 * Math.sin(a) - (0.36 * x) / 110 + 0.12 * Math.sin(a * 2.7) - y * 0.0012
  return clamp(Math.floor(lit * 3.1 + 0.9), 0, 3)
}
