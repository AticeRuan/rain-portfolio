import { roomMotion } from './roomLayout'
import { canSteam, raiseSteam, steamArt } from './steam'
import { GROW, landingOf, scenes } from './scenes'

// Going from one page of the site to another behind the steam. The steam hangs
// on the document itself, so it outlives the page that raised it; whichever
// page comes next takes it over from here.
let under = null // { steam, piece, to: 'page' or 'room' }

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
// two frames: by then what was just changed has been drawn
export const drawn = () => Promise.race([new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))), sleep(400)])

export const travelling = () => under !== null
export function takeOver(to) {
  if (under?.to !== to) return null
  const journey = under
  under = null
  clearTimeout(journey.rescue)
  return journey
}
// Hand covered steam on to the page that `go` brings. Should that page never
// come, the steam lifts by itself instead of hiding the site for good.
export function handOn(steam, piece, to, go, onward) {
  const rescue = setTimeout(() => {
    if (under?.steam !== steam) return
    under = null
    steam.clear().then(steam.remove)
  }, 8000)
  under = { steam, piece, to, rescue, onward }
  go()
}

// The middle of whatever pot is on the screen, for the steam to come out of.
export function potIn(selectors) {
  const { innerWidth: W, innerHeight: H } = window
  for (const el of selectors ? document.querySelectorAll(selectors) : []) {
    const r = el.getBoundingClientRect()
    const style = getComputedStyle(el)
    const x = r.left + r.width / 2
    const y = r.top + r.height * 0.3
    if (r.width && style.visibility !== 'hidden' && style.opacity !== '0' && x > 0 && x < W && y > 0 && y < H) return [x, y]
  }
  return [W / 2, H * 0.8]
}

// From a page back to the room: the page stands still while it is covered.
// `onward` is the piece to go on to, once the room has come into view.
let leaving = false
export async function goToRoom(router, piece, onward) {
  if (leaving || under) return
  // the home page waits behind the room, at its very beginning
  const go = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    router.push('/#room', { scroll: false })
  }
  if (!canSteam()) return onward ? router.push(scenes[onward]?.href ?? '/') : go()
  if (scenes[onward]) prepareScene(onward)
  leaving = true
  const steam = raiseSteam(potIn('[data-steam-from]'), { low: true })
  await steam.covered
  leaving = false
  handOn(steam, piece, 'room', go, onward)
}

// From a page straight to a scene's page, without passing through the room. The
// steam comes out of `from`, a point on the screen.
export async function goToScene(router, piece, from) {
  if (leaving || under) return
  const go = () => router.push(scenes[piece].href)
  if (!canSteam()) return go()
  leaving = true
  const steam = raiseSteam(from)
  await steam.covered
  leaving = false
  handOn(steam, piece, 'page', go)
}
// Its pictures, fetched before they are asked for.
const ahead = {}
export function prepareScene(piece) {
  if (navigator.connection?.saveData) return
  ahead[piece] ??= [...steamArt, ...scenes[piece].art].map((src) => Object.assign(new Image(), { fetchPriority: 'low', src }))
}

// From the home page to a scene's page, the way its room does it: the whole
// kitchen comes into view first, then its camera goes on to the piece. The room
// is on the home page already (roomExplorer.jsx) and says here how to do that.
let passage = null
export function offerPassage(go) {
  passage = go
  return () => {
    if (passage === go) passage = null
  }
}
// For a link's onClick. Anywhere but on the home page, with a modifier key, or
// where no steam can rise, the link stays an ordinary link.
export function throughRoom(e, href) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const piece = Object.keys(scenes).find((id) => scenes[id].href === href)
  if (!piece || !passage || !canSteam()) return
  e.preventDefault()
  prepareScene(piece)
  passage(piece)
}

// From any scene (`from`) to another, the way the room's own pieces lead there.
export function goThrough(router, from, to) {
  if (from !== 'bench') return goToRoom(router, from, to)
  if (!passage || !canSteam()) return router.push(scenes[to].href)
  prepareScene(to)
  passage(to)
}

// A page that was reached through the steam: once its pictures are ready it
// comes closer, about the place where the room left the piece.
export async function arrive() {
  const journey = takeOver('page')
  if (!journey) return
  const { steam, piece } = journey
  window.scrollTo({ top: 0, behavior: 'instant' })
  const parts = [...document.querySelectorAll('[data-scene-grow]')]
  const pictures = parts.flatMap((el) => [...el.querySelectorAll('img')]).filter((img) => img.loading !== 'lazy' || img.complete)
  await Promise.race([Promise.allSettled(pictures.map((img) => img.decode())), sleep(1500)])
  const { innerWidth: W, innerHeight: H } = window
  const at = landingOf(piece, W, H) ?? { x: 0.5, y: 0.5 }
  const origins = []
  const growing = parts.map((el) => {
    const { left, top } = el.getBoundingClientRect()
    origins.push([el, el.style.transformOrigin])
    el.style.transformOrigin = `${at.x * W - left}px ${at.y * H - top}px`
    const a = el.animate([{ scale: GROW }, { scale: 1 }], { duration: roomMotion.arrive, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' })
    a.pause()
    return a
  })
  try {
    await drawn()
    growing.forEach((a) => a.play())
    await Promise.all([steam.clear(), ...growing.map((a) => a.finished.catch(() => {}))])
  } finally {
    growing.forEach((a) => a.cancel())
    origins.forEach(([el, origin]) => {
      el.style.transformOrigin = origin
    })
    steam.remove()
  }
}
