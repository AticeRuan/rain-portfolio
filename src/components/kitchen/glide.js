import { clamp, mix } from './math.js'

// Tells one push of a wheel, or one swipe on a trackpad, from the next. A
// trackpad goes on sending smaller and smaller steps after the fingers have
// left it; those still belong to the same swipe.
export function createPushes() {
  let last = -1e9 // time of the latest event
  let pushed = -1e9 // time of the latest push
  let way = 0
  let usual = 0
  let before = 0
  let sum = 0
  let spent = false
  return (delta, time) => {
    const size = Math.abs(delta)
    const since = time - pushed
    const again =
      time - last > 180 || // it had stopped
      Math.sign(delta) !== way ||
      (since > 350 && size > 30 && size > usual * 1.7) || // swiped again
      (since > 400 && size >= 80 && size === before) || // a wheel being turned
      (since > 1500 && size > 6 && size >= usual) // still pulling
    if (again) {
      sum = 0
      usual = size
      spent = false
    }
    last = time
    way = Math.sign(delta)
    before = size
    usual = mix(usual, size, 0.3)
    sum += size
    if (spent || sum < 12) return 0
    spent = true
    pushed = time
    return way
  }
}

// The next place to stop from `at`, one way or the other.
export function nextStop(stops, at, way) {
  const ahead = stops.filter((s) => (s - at) * way > 0.05)
  return ahead.length ? (way > 0 ? Math.min(...ahead) : Math.max(...ahead)) : null
}

// Long scenes take longer to glide through than short ones, in seconds.
export const glideTime = (distance, most = 4.2) => clamp(0.55 + 0.95 * Math.abs(distance), 0.8, most)
// quick to answer, slow to settle
export const glideEase = (p) => mix(1 - (1 - p) ** 1.7, p * p * (3 - 2 * p), 0.35)
