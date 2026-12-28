import { lights, melt, pane, piece } from '../kitchen/light.js'

// The window's light on the room's wall: the kitchen's light (four pieces that
// melt from one picture into the next), but only ever a window, and driven by
// the clock instead of by scrolling. It is meant to be noticed only by someone
// who looks away and back.
const EACH = 50 // seconds from one picture to the next
const TAU = Math.PI * 2

// one pane of a cruder window, given by its corners
const four = (...panes) => panes.map(piece)
const soft = (x, y, w, h) =>
  piece(
    Array.from({ length: 32 }, (_, i) => {
      const a = (TAU * i) / 32
      const round = (v) => Math.sign(v) * Math.abs(v) ** 0.62
      return [x + (w / 2) * (1 + round(Math.cos(a))), y + (h / 2) * (1 + round(Math.sin(a)))]
    })
  )

export const windows = [
  { pieces: [pane(0, 0), pane(50, 0), pane(0, 50), pane(50, 50)], blur: lights[0].blur + 0.4, alpha: 0.7 },
  // the sun lower: longer panes, leaning
  {
    pieces: four(
      [[6, -6], [46, -2], [48, 45], [9, 42]],
      [[52, -1], [90, 3], [91, 49], [54, 46]],
      [[9, 48], [48, 51], [50, 104], [12, 101]],
      [[54, 52], [91, 55], [92, 108], [56, 105]]
    ),
    blur: 1.3,
    alpha: 0.6,
  },
  // a thin cloud passing: no corners left
  { pieces: [soft(2, 4, 45, 42), soft(52, 0, 44, 45), soft(4, 51, 43, 44), soft(51, 50, 47, 42)], blur: 2.4, alpha: 0.46 },
  // clear again, from higher up: broad and short
  {
    pieces: four(
      [[-6, 10], [45, 6], [44, 46], [-5, 49]],
      [[50, 6], [103, 3], [102, 43], [49, 46]],
      [[-5, 54], [44, 51], [43, 89], [-4, 92]],
      [[49, 51], [102, 48], [101, 86], [48, 89]]
    ),
    blur: 1.1,
    alpha: 0.64,
  },
]

// The light at a moment. The pictures come round in turn, but the lean, the
// place and the strength each drift at a pace of their own, so the whole never
// visibly repeats. `x` and `y` are shares of the light's own size.
export function roomLightAt(seconds) {
  const at = seconds / EACH
  const i = Math.floor(at)
  const t = at - i
  const { d, blur, alpha } = melt(windows[i % windows.length], windows[(i + 1) % windows.length], t * t * (3 - 2 * t))
  const drift = (period, phase) => Math.sin((TAU * seconds) / period + phase)
  return {
    d,
    blur,
    alpha: alpha * (0.95 + 0.05 * drift(173, 1)),
    x: 0.05 * drift(287, 0.4),
    y: 0.035 * drift(223, 2.1),
    skew: -17 + 3.5 * drift(331, 0),
  }
}
