import { leave } from '../kitchen/effects.js'
import { whoosh } from '../kitchen/sound.js'
import { roomMotion } from './roomLayout.js'

// The painted steam between two scenes. It pours out of one point (a pot, when
// there is one), hides the whole screen, and thins out again from the middle.
// Nothing is swapped until `covered`, however long that takes. It brings its own
// sound; `low` is for the way back to the whole kitchen.
export const steamArt = ['a', 'b', 'c'].map((n) => `/paint/kitchen/smoke-${n}.webp`)
const COUNT = 15
const ART = [320, 270] // the size the billows are laid out at
export const canSteam = () =>
  typeof Element.prototype.animate === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A grid of billows, each much larger than its cell: they overlap everywhere,
// the corners included, on any shape of screen.
export function billows(W, H, count = COUNT) {
  const cols = W < H ? 3 : 5
  const rows = count / cols
  const size = (Math.max(W / cols, H / rows) * 3.6) / ART[0]
  return Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / cols)
    const x = (((i % cols) + 0.5 + (row % 2 ? 0.22 : -0.22)) / cols) * W
    const y = ((row + 0.5) / rows) * H
    return {
      x,
      y,
      size,
      late: ((i * 7) % count) / count,
      // how far from the middle, 0 to 1: the edges clear last
      out: Math.min(1, Math.hypot(x / W - 0.5, y / H - 0.5) / 0.6),
      spin: ((i * 53) % 44) - 22,
    }
  })
}

const done = (animations, ms) =>
  Promise.race([Promise.all(animations.map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, ms + 500))])

export function raiseSteam([fromX, fromY], { low = false, cover = roomMotion.cover } = {}) {
  leave()
  whoosh({ low })
  const box = document.createElement('div')
  box.className = 'room-steam'
  box.setAttribute('aria-hidden', 'true')
  // the scene underneath must not move while it is being covered
  box.addEventListener('wheel', (e) => e.preventDefault(), { passive: false })
  const wash = document.createElement('div')
  wash.className = 'room-white-wash'
  box.append(wash)
  document.body.append(box)
  const W = box.offsetWidth
  const H = box.offsetHeight
  const at = (x, y, spin, size) => `translate(${x - ART[0] / 2}px,${y - ART[1] / 2}px) rotate(${spin}deg) scale(${size})`
  const puffs = billows(W, H).map((puff, i) => {
    const el = document.createElement('img')
    el.src = steamArt[i % 3]
    el.alt = ''
    el.draggable = false
    box.append(el)
    return { el, ...puff }
  })

  const rising = puffs.map(({ el, x, y, size, late, spin }) => {
    const delay = cover * 0.34 * late
    const lift = H * 0.06
    return el.animate(
      [
        { transform: at(fromX, fromY, 0, 0.12), opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: at(fromX + (x - fromX) * 0.55, fromY + (y - fromY) * 0.55 - lift, spin * 0.5, size * 0.4), opacity: 1, offset: 0.52 },
        { transform: at(x, y, spin, size), opacity: 1 },
      ],
      { duration: cover - delay, delay, easing: 'cubic-bezier(.3,.25,.7,.8)', fill: 'both' }
    )
  })
  // behind the billows: it closes the last chinks between them
  rising.push(
    wash.animate([{ opacity: 0 }, { opacity: 0.15, offset: 0.55 }, { opacity: 1, offset: 0.97 }, { opacity: 1 }], { duration: cover, fill: 'both' })
  )

  return {
    covered: done(rising, cover),
    clear(arrive = roomMotion.arrive) {
      box.dataset.lifting = '' // for the next scene's own sound
      const thinning = puffs.map(({ el, x, y, size, out, spin }) => {
        const delay = arrive * 0.2 * out
        const away = at(x + (x - W / 2) * 0.55, y + (y - H / 2) * 0.35 - H * 0.12, spin * 1.7, size * 1.3)
        return el.animate(
          [
            { transform: at(x, y, spin, size), opacity: 1 },
            // six or so lie over any one spot: each has to thin out early
            // for anything to show through them all
            { opacity: 0.22, offset: 0.13 },
            { opacity: 0.1, offset: 0.42 },
            { transform: away, opacity: 0 },
          ],
          { duration: arrive * 0.8, delay, easing: 'linear', fill: 'both' }
        )
      })
      thinning.push(wash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: arrive * 0.15, easing: 'linear', fill: 'both' }))
      return done(thinning, arrive)
    },
    remove: () => box.remove(),
  }
}
