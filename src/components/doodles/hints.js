import { collection } from './collection'

// Once in a while a doodle that is not in the bag yet jumps out of the picture's
// layer and straight back in: for an instant it is a cut-out sticker that does
// not belong there, and then it does again. One at a time, and seldom. Those in
// the bag rest, and so do all of them while something else is open.
const LOOK = 300 // ms between two looks at what is in sight
const SETTLE = 1000 // in sight this long before it moves
const APART = 4000 // between two different ones
const AGAIN = 11000 // before the same one moves again
const SLOWER = 4000 // added each time, up to
const SELDOM = 26000
const BUSY = '.doodle-say, .doodle-album, .bag-stage, .room-steam, .opening-smoke, .pantry-detail, .coffee-scene[data-writing]'
const between = (a, b) => a + Math.random() * (b - a)

// Whole on the screen, painted, and nothing lies over it.
function inSight(el) {
  const r = el.getBoundingClientRect()
  if (!r.width || r.left < 0 || r.top < 0 || r.right > window.innerWidth || r.bottom > window.innerHeight) return false
  if (el.closest('[inert]') || el.matches(':hover')) return false
  let seen = 1
  for (let e = el; e; e = e.parentElement) seen *= +getComputedStyle(e).opacity
  if (seen < 0.7) return false
  const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.55)
  return top?.closest('[data-doodle]') === el
}

function jump(el) {
  // the sheep's button is only a cover: its whole picture jumps
  const body = el.firstElementChild ?? el.parentElement
  const r = body.getBoundingClientRect()
  const px = body.offsetWidth / r.width || 1 // some stand in a scene that is scaled
  const near = Math.max(1.07, Math.min(1.18, 1 + 13 / Math.max(r.width, r.height)))
  // a white cut edge and a shadow far below: it is in front of the painting
  const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  const look = (k) => `${edge.map(([x, y]) => `drop-shadow(${x * 1.3 * px * k}px ${y * 1.3 * px * k}px 0 rgb(255 254 251 / ${k}))`).join(' ')} drop-shadow(${5 * px * k}px ${8 * px * k}px ${3 * px * k}px rgb(23 53 46 / ${0.42 * k}))`
  const out = { translate: `${-2 * px}px ${-5 * px}px`, filter: look(1) }
  const back = { translate: '0 0', filter: look(0) }
  const move = body.animate([
    { ...back, scale: 1, easing: 'ease-out' },
    { ...out, scale: near + 0.03, offset: 0.1 },
    { ...out, scale: near, offset: 0.18 },
    { ...out, scale: near, offset: 0.8, easing: 'ease-in' },
    { ...back, scale: 0.98, offset: 0.92 },
    { ...back, scale: 1 },
  ], { duration: 640, id: 'doodle-hint' })
  // the ukulele's hearts are see-through and would turn into white blots
  const hearts = body.querySelector('.part-hearts')?.animate([{ opacity: 0 }, { opacity: 0 }], 600)
  return () => {
    move.cancel()
    hearts?.cancel()
  }
}

export function startHints() {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)')
  const known = new Map() // in sight: since when, how often it moved, when next
  let free = 0
  let last = null
  let end = null
  const look = () => {
    if (document.hidden || calm.matches) return
    if (document.querySelector(BUSY)) {
      end?.()
      end = null
      return
    }
    const now = performance.now()
    const found = collection.get()
    const seen = [...document.querySelectorAll('[data-doodle]')].filter((el) => !found.includes(el.dataset.doodle) && inSight(el))
    for (const el of known.keys()) if (!seen.includes(el)) known.delete(el)
    for (const el of seen) if (!known.has(el)) known.set(el, { times: 0, next: now + SETTLE })
    if (now < free) return
    const ready = seen.filter((el) => known.get(el).next <= now).sort((a, b) => (a === last) - (b === last) || known.get(a).next - known.get(b).next)
    if (!ready.length) return
    last = ready[0]
    const its = known.get(last)
    its.times += 1
    its.next = now + Math.min(SELDOM, AGAIN + SLOWER * (its.times - 1))
    free = now + APART + between(0, 1500)
    end = jump(last)
  }
  const timer = setInterval(look, LOOK)
  return () => {
    clearInterval(timer)
    end?.()
  }
}
