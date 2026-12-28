import { hue } from './fills.js'

// The List-to-Share brush program (tools/painting/brush.py), in JavaScript:
// strokes from large to small, each in the colour under it, stopping where
// the colour changes and following the edges of what it paints. Here it takes
// a finished picture instead of a draft, so any preview comes out painted.
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const clamp = (n, a = 0, b = 1) => (n < a ? a : n > b ? b : n)
const bell = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd())
function noise(w, h, size, rnd) {
  const gw = Math.ceil(w / size) + 2
  const g = Float32Array.from({ length: gw * (Math.ceil(h / size) + 2) }, () => clamp(bell(rnd), -2.5, 2.5))
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const [gx, gy] = [x / size, y / size]
    const [ix, iy] = [gx | 0, gy | 0]
    const [fx, fy] = [gx - ix, gy - iy].map((t) => t * t * (3 - 2 * t))
    const i = iy * gw + ix
    out[y * w + x] = (g[i] * (1 - fx) + g[i + 1] * fx) * (1 - fy) + (g[i + gw] * (1 - fx) + g[i + gw + 1] * fx) * fy
  }
  return out
}
function blur(a, w, h, r) {
  let src = a
  for (let pass = 0; pass < 2; pass++) for (const [n, m, sx, sy] of [[h, w, 1, w], [w, h, w, 1]]) {
    const out = new Float32Array(w * h)
    for (let i = 0; i < n; i++) {
      let sum = 0
      const at = (k) => src[i * sy + clamp(k, 0, m - 1) * sx]
      for (let k = -r; k <= r; k++) sum += at(k)
      for (let k = 0; k < m; k++) {
        out[i * sy + k * sx] = sum / (2 * r + 1)
        sum += at(k + r + 1) - at(k - r)
      }
    }
    src = out
  }
  return src
}
function brushes(rnd) {
  const [L, W] = [80, 24]
  return Array.from({ length: 24 }, () => {
    const hair = noise(L, W, 2, rnd).map((v, i, all) => (v + all[((i / L) | 0) * L] * 1.6) * 0.6)
    const ends = Array.from({ length: W }, () => bell(rnd))
    const shape = new Float32Array(L * W)
    for (let y = 0; y < W; y++) for (let x = 0; x < L; x++) {
      const v = Math.abs((2 * y) / (W - 1) - 1)
      const u = x / (L - 1)
      const e = ends[y >> 2]
      const n = hair[y * L + x]
      shape[y * L + x] = clamp((1 - v - 0.02 * Math.abs(n)) * 9) * clamp((u - 0.05 - 0.03 * e) * 22) * clamp((0.88 + 0.07 * e - u) * 12) * clamp(1.5 - clamp(u - 0.5) * 2.6 + 0.55 * n)
    }
    return { shape, hair, L, W }
  })
}
// `px` is RGBA, painted over in place
function paint(px, w, h, seed = 7) {
  const rnd = random(seed)
  const n = w * h
  const rgb = [0, 1, 2].map((c) => Float32Array.from({ length: n }, (_, i) => px[i * 4 + c]))
  // gouache is a little brighter and plainer than a screenshot
  for (let i = 0; i < n; i++) {
    const grey = rgb[0][i] * 0.3 + rgb[1][i] * 0.59 + rgb[2][i] * 0.11
    for (const c of rgb) c[i] = clamp(grey + (c[i] - grey) * 1.22, 0, 255) * 0.92 + 14
  }
  const target = rgb.map((c) => blur(c, w, h, 1))
  const grey = blur(target[0].map((v, i) => v * 0.3 + target[1][i] * 0.59 + target[2][i] * 0.11), w, h, 2)
  const [xx, yy, xy] = [0, 0, 0].map(() => new Float32Array(n))
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x
    const gx = grey[i + 1] - grey[i - 1]
    const gy = grey[i + w] - grey[i - w]
    xx[i] = gx * gx; yy[i] = gy * gy; xy[i] = gx * gy
  }
  const [sx, sy, sm] = [xx, yy, xy].map((a) => blur(a, w, h, 6))
  const drift = noise(w, h, 90, rnd)
  const way = (i) => {
    const s = Math.hypot(sx[i] - sy[i], 2 * sm[i])
    return s > 6 ? 0.5 * Math.atan2(2 * sm[i], sx[i] - sy[i]) + Math.PI / 2 : 0.35 + drift[i] * 0.4
  }
  const canvas = target.map((c) => c.slice())
  const kit = brushes(rnd)
  for (const [width, ratio, tolerance, density, jitter] of [[44, 3.2, 70, 1.8, 9], [25, 3.6, 36, 2.4, 11], [13, 3.2, 26, 2, 8], [7, 3.2, 20, 1.5, 6]]) {
    for (let k = Math.round((n / (width * width)) * density); k > 0; k--) {
      const [x, y] = [(rnd() * w) | 0, (rnd() * h) | 0]
      const i = y * w + x
      if (width < 14 && rnd() < 0.88 && Math.abs(canvas[0][i] - target[0][i]) + Math.abs(canvas[1][i] - target[1][i]) + Math.abs(canvas[2][i] - target[2][i]) < 42) continue
      const base = target.map((c) => c[i])
      const wide = width * (0.7 + rnd() * 0.55)
      const long = wide * ratio * (0.6 + rnd() * 0.6)
      const a = way(i) + bell(rnd) * 0.16 + (rnd() < 0.5 ? Math.PI : 0)
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const reach = Math.ceil(long / 2 + wide / 2)
      const b = kit[(rnd() * kit.length) | 0]
      const light = bell(rnd) * jitter
      const tone = base.map((v) => v + light + bell(rnd) * jitter * 0.45)
      for (let qy = Math.max(0, y - reach); qy < Math.min(h, y + reach); qy++) for (let qx = Math.max(0, x - reach); qx < Math.min(w, x + reach); qx++) {
        const u = (((qx - x) * c + (qy - y) * s) / long + 0.5) * b.L
        const v = ((-(qx - x) * s + (qy - y) * c) / wide + 0.5) * b.W
        if (u < 0 || v < 0 || u >= b.L || v >= b.W) continue
        const t = (v | 0) * b.L + (u | 0)
        if (b.shape[t] < 0.02) continue
        const j = qy * w + qx
        const off = Math.max(Math.abs(target[0][j] - base[0]), Math.abs(target[1][j] - base[1]), Math.abs(target[2][j] - base[2]))
        const m = b.shape[t] * clamp(2 - (off / tolerance) * 1.6) * 0.93
        if (m > 0) for (let q = 0; q < 3; q++) canvas[q][j] += (tone[q] + b.hair[t] * 5 - canvas[q][j]) * m
      }
    }
  }
  const grain = noise(w, h, 2, rnd)
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) px[i * 4 + c] = canvas[c][i] * 0.95 + target[c][i] * 0.05 + grain[i] * 2.5
}

// ---- onto a package: where its label has room, in the package's own units
const room = { can: [30, 77, 200, 99, 260, 310], bag: [35, 65, 190, 138, 260, 340], box: [23, 65, 184, 150, 270, 340] }
const SCALE = 2
export const labelSize = (kind) => ({ width: room[kind][2] * SCALE, height: room[kind][3] * SCALE })

// `px` is a picture of `labelSize`, RGBA. Gives back the whole package's
// canvas, empty but for the painted label, with a hand-cut edge and on a tin
// the curve of its front.
export function paintLabel(px, kind, seed = 5) {
  const [x0, y0, rw, , cw, ch] = room[kind]
  const { width: w, height: h } = labelSize(kind)
  const painted = Uint8ClampedArray.from(px)
  paint(painted, w, h, seed)
  const rough = noise(w, h, 14, random(99))
  const out = { width: cw * SCALE, height: ch * SCALE }
  out.data = new Uint8ClampedArray(out.width * out.height * 4)
  for (let x = 0; x < w; x++) {
    const t = (x / w - 0.5) * (rw / 112)
    const sag = kind === 'can' ? Math.round((Math.sqrt(1 - t * t) - Math.sqrt(1 - (rw / 224) ** 2)) * 26 * SCALE) : 0
    const shade = kind === 'can' ? 1 - clamp((x / w - 0.86) * 20) * 0.13 : 1
    for (let y = 0; y < h; y++) {
      const i = y * w + x
      const edge = Math.min(x, y, w - 1 - x, h - 1 - y) - 3 + rough[i] * 1.6
      const j = ((y0 * SCALE + y + sag) * out.width + x0 * SCALE + x) * 4
      for (let c = 0; c < 3; c++) out.data[j + c] = painted[i * 4 + c] * shade
      out.data[j + 3] = clamp(edge / 1.5 + 0.5) * 255
    }
  }
  return out
}

// the hue that covers most, strong colours counting for more; null for a grey picture
export function mainHue(px) {
  const bins = new Float32Array(24)
  let all = 0
  for (let i = 0; i < px.length; i += 16) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]]
    const strength = ((Math.max(r, g, b) - Math.min(r, g, b)) / 255) ** 1.5
    bins[(hue(r, g, b) / 15) | 0] += strength
    all += strength
  }
  const best = bins.reduce((a, v, i) => (v > bins[a] ? i : a), 0)
  return all / (px.length / 16) < 0.02 ? null : best * 15 + 7
}
