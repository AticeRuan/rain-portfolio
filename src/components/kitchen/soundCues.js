import { cue } from './timeline.js'

// What the home page should sound like at each moment of its story. Nothing
// here makes a sound; sound.js does that.

// Short sounds: [name, from, to] in beats of the story. Each is due at `from`.
// If the page rushes past, it waits until the story slows down, and is left
// out when that happens after `to`. So nothing piles up.
const FIRST_POTATO = cue.automate + 0.95
export const effects = [
  ['plop', 12.62, 13.9], // the spaghetti lands on its plate
  ['sprinkle', 16.4, 17.7], // seasoning
  // each pull of the peeler: two for every potato
  ...[0, 1, 2].flatMap((n) => [0.2, 0.52].map((part) => ['peel', FIRST_POTATO + (n + part) * 0.7, FIRST_POTATO + (n + part) * 0.7 + 0.2])),
  // three projects jump out of the pot, each a little higher
  ...[0, 1, 2].map((n) => [`pop-${n}`, cue.projects + 0.35 + n * 0.24, cue.projects + 0.59 + n * 0.24]),
  ['simmer', 30.4, 31.85], // one short bubbling sound as the pot comes into view
]
const FAST = 2.6 // beats of story a second: only passing through
const AGAIN = 3 // seconds before the same moment may sound a second time
export const LINE_ENDS = 10.85 // from here on the red line is spaghetti

export function createCues() {
  const due = effects.map(() => false)
  const played = effects.map(() => -1e9)
  let before = null
  // `t` is the place in the story, `time` the clock and `dt` the time since the
  // last call, both in seconds; `rested` when the page has stopped moving.
  return (t, time, dt, rested = false) => {
    const moved = before === null ? 0 : t - before
    before = t
    const speed = rested ? 0 : dt > 0 ? moved / dt : moved ? Infinity : 0
    let play = null
    effects.forEach(([name, from, to], i) => {
      if (t < from) due[i] = false
      else if (moved > 0 && t - moved < from) due[i] = true
      if (!due[i]) return
      if (t > to) due[i] = false
      else if (Math.abs(speed) < FAST) {
        due[i] = false
        if (time - played[i] < AGAIN) return
        played[i] = time
        play = name // of two at once only the later one
      }
    })
    const forward = speed > 0.04 && speed < FAST * 2
    return {
      play,
      pencil: forward && t > -0.25 && t < LINE_ENDS, // the red line is being drawn
      motor: forward && t > 21.8 && t < 23.38,

    }
  }
}

// The same recording stays alive throughout the homepage. Story position only
// changes its loudness; there is no second music track or restart at Let's Talk.
export function musicLevel(t) {
  if (t < cue.about) return 0.15
  if (t < cue.tools) return 0.10
  if (t < cue.projects) return 0.08
  if (t < cue.smoke) return 0.15
  const progress = Math.min(1, Math.max(0, (t - cue.smoke) / (cue.clear - cue.smoke)))
  const smooth = progress * progress * (3 - 2 * progress)
  return 0.15 + 0.25 * smooth
}

// A desktop push can start before the line appears but must pass through a
// drawing beat; backward pushes and the cooking scenes are silent.
export function pencilPush(from, to, way) {
  return way > 0 && to > -0.25 && from < LINE_ENDS
}
