import { lights, melt } from '../kitchen/light.js'

// The window's light on the room's wall. It takes the same shapes as the
// kitchen's light, in the same order, but nothing is scrolled here: it changes
// by the clock, more slowly, and rests a good while on each shape.
export const REST = 14 // seconds a shape stays
export const CHANGE = 8 // seconds it takes to become the next
const TAU = Math.PI * 2
const smooth = (t) => t * t * (3 - 2 * t)

// The light at a moment. The lean, the place and the strength drift at a pace
// of their own, so that it never stands quite still. `x` and `y` are shares of
// the light's own size; `away` is 0 for the window and 1 for the drawn shapes.
export function roomLightAt(seconds, windowOnly = false) {
  if (windowOnly) return windowLightAt(seconds)
  const step = REST + CHANGE
  const i = Math.floor(seconds / step)
  const t = smooth(Math.max(0, (seconds - i * step - REST) / CHANGE))
  const from = i % lights.length
  const to = (i + 1) % lights.length
  const { d, blur, alpha } = melt(lights[from], lights[to], t)
  const away = (from ? 1 - t : 0) + (to ? t : 0)
  const drift = (period, phase) => Math.sin((TAU * seconds) / period + phase)
  return {
    d,
    blur,
    alpha: alpha * (0.86 + 0.16 * away) * (0.95 + 0.05 * drift(173, 1)),
    x: 0.05 * drift(287, 0.4),
    y: 0.035 * drift(223, 2.1),
    // the drawn shapes lean less, or they would be hard to make out
    skew: -17 + 6 * away + 3 * drift(331, 0),
    away,
    changing: t > 0,
  }
}

// Where a wall has room for the window only, its light is what changes: it
// wanders and leans as the sun does, only sooner, and pales as if a cloud went
// by. Slow, but plain to see within a quarter of a minute.
const windowPanes = melt(lights[0], lights[0], 0)
export function windowLightAt(seconds) {
  const sway = (period, phase) => Math.sin((TAU * seconds) / period + phase)
  const cloud = smooth(0.5 + 0.5 * sway(46, 1.2))
  return {
    ...windowPanes,
    alpha: windowPanes.alpha * (0.42 + 0.58 * cloud),
    x: 0.1 * sway(74, 0),
    y: 0.05 * sway(97, 1),
    skew: -17 + 9 * sway(74, 0.5),
    away: 0,
    changing: true,
  }
}

// Where the light goes, for a box the window fills. The drawn shapes are never
// stretched: a square, in the middle of the box or at `spot`.
export function placeLight(l, { x, y, w, h }, spot) {
  const side = spot?.side ?? Math.min(w, h) * 0.86
  const mix = (a, b) => a + (b - a) * l.away
  const width = mix(w, side)
  const height = mix(h, side)
  return {
    x: mix(x + w / 2, spot?.x ?? x + w / 2) - width / 2 + l.x * width,
    y: mix(y + h / 2, spot?.y ?? y + h / 2) - height / 2 + l.y * height,
    w: width,
    h: height,
  }
}

// The one clock for all the light in the room, on the wall and on what hangs
// there. It stands still while the camera moves, and goes on from there on the
// next visit.
let passed = 0
let since = null
// a frame's own time can lie a little before the moment the clock was started
const running = (now) => (since === null ? 0 : Math.max(0, now - since))
export const lightSeconds = (now) => (passed + running(now)) / 1000
export function runLight(run, now) {
  if (run === (since !== null)) return
  if (run) since = now
  else {
    passed += running(now)
    since = null
  }
}
