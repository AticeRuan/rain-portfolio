import { clamp, mix, smooth } from './math.js'
import { strokes } from './strokes.js'

// Writes one line of words. Unlike the rest of the story this runs on the
// clock: `on` starts it, and it plays to its end by itself.
const PACE = {
  brush: { step: 0.055, letter: 0.3 }, // seconds between letters, and for one
  pen: { step: 0.02, letter: 0.16 },
}
const LEAVE = 0.28 // seconds to fade away

function pathTo(char, k) {
  const { strokes: list } = strokes[char]
  let left = k * list.reduce((sum, s) => sum + s.length, 0)
  let d = ''
  for (const s of list) {
    if (left <= 0) break
    const n = Math.min(s.length - 1, left)
    d += `M${s[0]}`
    for (let i = 1; i <= Math.floor(n); i++) d += `L${s[i]}`
    const [a, b] = [s[Math.floor(n)], s[Math.min(s.length - 1, Math.floor(n) + 1)]]
    d += `L${mix(a[0], b[0], n % 1).toFixed(0)},${mix(a[1], b[1], n % 1).toFixed(0)}`
    left -= s.length
  }
  return d
}

export function createWriting(el, still) {
  const { step, letter } = PACE[el.dataset.write]
  const lines = ['.written-edge', '.written-ink'].map((name) =>
    [...el.querySelectorAll(`${name} .wl`)].map((span) => ({
      span,
      char: span.firstChild.data,
      pen: span.querySelector('.wl-pen'),
      path: span.querySelector('path'),
      done: -1,
    })),
  )
  const length = (lines[1].length - 1) * step + letter
  let on = false
  let time = 0
  let shown = 0

  function draw() {
    el.style.opacity = shown.toFixed(3)
    el.style.visibility = shown > 0 ? 'inherit' : 'hidden'
    if (!shown) return
    for (const line of lines)
      line.forEach((l, i) => {
        const k = clamp((time - i * step) / letter)
        if (k === l.done) return
        l.done = k
        if (l.path) {
          // the painted copy while it is being written, then the real letter
          l.span.style.color = k < 1 ? 'transparent' : ''
          l.pen.style.display = k > 0 && k < 1 ? 'block' : 'none'
          if (k > 0 && k < 1) l.path.setAttribute('d', pathTo(l.char, smooth(k)))
          return
        }
        const x = mix(-25, 125, k)
        l.span.style.clipPath = k < 1 ? `polygon(-30% -30%, ${x + 14}% -30%, ${x - 14}% 130%, -30% 130%)` : ''
        l.span.style.transform = k < 1 ? `translateY(${((1 - k) * 0.14).toFixed(3)}em)` : ''
      })
  }
  draw()

  return {
    turn(next) {
      on = next
    },
    // moves on by `dt` seconds; true while there is more to come
    play(dt) {
      if (still.matches) {
        time = length
        shown = on ? 1 : 0
        draw()
        return false
      }
      if (on ? time >= length && shown === 1 : shown === 0) return false
      if (on) {
        if (shown === 0) time = 0
        time = Math.min(length, time + dt)
        shown = Math.min(1, shown + dt / 0.1)
      } else shown = Math.max(0, shown - dt / LEAVE)
      draw()
      return true
    },
  }
}
