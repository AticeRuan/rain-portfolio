import { clamp, ease, mix, range, smooth } from './math.js'

// The red line after the spaghetti. Seasoned, one end of the spaghetti is a red
// line again. It leaves the plate, hangs behind the potatoes, becomes the red pot,
// comes out again from under it, stays in sight in front of the smoke and gathers
// into the tag that says "Email me". Everything here is worked out from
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

// how much of its last shape is the way there; the rest goes round the outline
const GATHERED = 0.42
// `outline` with a way that leads to it from above, n + 1 points in all
function shape(lead, outline, n) {
  const round = curve(outline, Math.round(n * (1 - GATHERED)))
  const points = [...curve([...lead, round[0]], n - round.length + 1).slice(0, -1), ...round]
  while (points.length <= n) points.push(points.at(-1))
  return points
}
// from one shape to another: its end is there first and pulls the rest in
const pulled = (a, b, k) => {
  const n = a.length - 1
  return a.map(([x, y], i) => {
    const g = smooth(clamp(k * 1.5 - (1 - i / n) * 0.5))
    return [mix(x, b[i][0], g), mix(y, b[i][1], g)]
  })
}

// The pot's own outline, in the px of its painting: round it once from the rim,
// handles too, then along the front of the rim.
const POT = [[396, 98], [430, 126], [452, 160], [430, 192], [396, 200], [390, 250], [378, 300], [310, 322], [230, 332], [150, 322], [84, 300], [70, 250], [63, 200], [32, 190], [9, 160], [30, 128], [62, 124], [64, 92], [120, 58], [230, 45], [340, 58], [396, 98], [340, 135], [230, 152], [120, 135], [64, 98]]

// Behind the potatoes, the projects and the pot. `stage` is { W, H, deep, u, cx, by, tall },
// `pot` is where the pot will stand beside the machine: [x, y, scale] in stage units.
export function createWay(stage, pot) {
  const { W, H, deep, u, cx, by, tall } = stage
  const at = ([x, y]) => [cx + x * u, by + y * u]
  // While potatoes are peeled it hangs down behind the arm (on a tall screen the
  // hand and the basket), and its end shows below them, clear of everything.
  const side = Math.min(W - 34 * u, Math.max(0.9 * W, cx + 560 * u))
  const hangs = curve(tall
    ? [[-0.06 * W, 0], [-0.06 * W, 0.28 * H], [0.08 * W, 0.5 * H], [0.07 * W, by + 60 * u], [0.13 * W, by + 146 * u], [0.27 * W, by + 158 * u], [0.31 * W, by + 214 * u]]
    : [[side, 0], [side + 0.012 * W, 0.24 * H], [side - 0.02 * W, 0.48 * H], [side + 6 * u, by - 40 * u], [side, by + 62 * u]])
  const [px, py, s] = pot
  const onPot = ([x, y]) => at([px + ((tall ? 460 - x : x) - 230) * s, py + (y - 336) * s])
  const rim = onPot(POT[0])
  const [top] = hangs
  const potted = shape([top, [mix(top[0], rim[0], 0.3), rim[1] * 0.45], [mix(top[0], rim[0], 0.75), rim[1] * 0.85]], POT.map(onPot), hangs.length - 1)
  const end = [cx + (tall ? 112 : 172) * u, 0.95 * H]
  return {
    top,
    end,
    // t: the place in the story, k: how much of a pot it has become
    hands: (t, k) => ({
      points: pulled(hangs, potted, ease(k, 0.05, 0.66)),
      from: GATHERED * ease(k, 0.5, 0.85),
      to: ease(t, 17.95, 19.3),
      alpha: 1 - range(k, 0.92, 1),
    }),
    // It comes out from under the pot, wherever that stands, and runs down to
    // where it points (`tip`, a share of it) and on out of the screen, also when
    // the picture has moved up by `lift` px.
    out([x, y, scale], lift = 0) {
      const bend = tall ? [[24, 16], [72, 24]] : [[52, 15], [122, 13]]
      const points = curve([at([x, y - 7 * scale]), ...bend.map(([dx, dy]) => at([x + dx, y + dy])), [end[0] - 3 * u, mix(by + y * u, end[1], tall ? 0.5 : 0.46)], end, [end[0], Math.max(1.06 * H, deep + 24) + lift]])
      return { points: points.map(([px, py]) => [px, py - lift]), tip: near(points, end) }
    },
    // under the projects it points on at once: this is not the end of the page
    points: (t) => ease(t, 25.95, 26.25) * (1 - ease(t, 28.45, 28.65)),
    comes: (t) => ease(t, 25.3, 26.1),
    leaves: (t) => ease(t, 28.6, 29.1),
  }
}

// The end of it. As the smoke comes the picture moves up, pot and all, and the line
// under the pot stays in sight: `under(lift)` in front of the smoke, just where it
// was. By then it is one line from the top of the screen (`deep` px) to the bottom;
// it starts to wave and gathers into the tag, [x, y, scale] of its string hole.
const SMOKES = 32
export const lifted = (t) => ease(t, 32.12, 33.25)
export const TAGGED = 35.95 // from here on the tag itself is there
export function createEnding(under, tag, W, H, deep, u, tall) {
  const n = under(0).points.length - 1
  const [tx, ty, s] = tag
  const side = tall ? -1 : 1
  const outline = [[284, 84], [276, 128], [150, 136], [24, 128], [16, 84], [62, 20], [150, 8], [238, 20], [284, 84]].map(([x, y]) => [tx + side * (x - 150) * s, ty + (y - 25) * s])
  const edge = tall ? -0.05 * W : 1.05 * W
  const [start] = outline
  const last = shape([[edge, ty - 0.2 * H], [mix(edge, start[0], 0.35), ty - 0.02 * H], [mix(edge, start[0], 0.72), ty + 118 * s]], outline, n)
  const from = tall ? 0.3 : 0.8
  return (t, hint) => {
    if (t < SMOKES || t > TAGGED + 0.2) return null
    const { points: hangs, tip } = under(H * lifted(t))
    const loose = ease(t, 33.05, 34.1)
    const points = hangs.map(([x, y], i) => {
      const k = i / n
      // running down through the smoke: the waves travel with the scrolling
      const wave = Math.sin(k * 9 - (t - 33) * 5) * mix(0.05, 0.1, k) * Math.min(W, H)
      return [mix(x, mix(from, 0.5, k) * W + wave, loose), mix(y, k * (deep + 48) - 24, loose)]
    })
    return {
      points: pulled(points, last, ease(t, 34.55, 35.45)),
      from: GATHERED * ease(t, 35.2, 35.8),
      to: mix(tip, 1, 1 - hint),
      // where it comes out from under the pot it melts into the smoke: there the
      // line behind the smoke still joins it to the pot
      melts: loose < 1 ? [hangs[0][1], hangs[0][1] + mix(80, 190, lifted(t)) * u] : null,
      alpha: 1 - range(t, TAGGED - 0.05, TAGGED + 0.15),
    }
  }
}
