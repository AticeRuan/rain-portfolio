import { flushSync } from 'react-dom'
import { entrance } from '../kitchen/effects'
import { beginAgain } from './beginning'
import { awayEase, roomMotion, wayTo } from './roomLayout'
import { canSteam, raiseSteam, steamArt } from './steam'
import { GROW, landingOf, modeOf, scenes } from './scenes'

// Going from one page of the site to another behind the steam. The steam hangs
// on the document itself, so it outlives the page that raised it; whichever
// page comes next takes it over from here.
// The address of the full kitchen. It used to be #room: such links still open it.
export const address = '#menu'
export const atRoom = () => {
  if (location.hash === '#room') history.replaceState(history.state, '', `${location.pathname}${location.search}${address}`)
  return location.hash === address
}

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
export function handOn(steam, piece, to, go, turn) {
  const rescue = setTimeout(() => {
    if (under?.steam !== steam) return
    under = null
    steam.clear().then(steam.remove)
  }, 8000)
  under = { steam, piece, to, rescue, turn }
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
let leaving = false
export async function goToRoom(router, piece) {
  if (leaving || under) return
  // the home page waits behind the room, at its very beginning
  const go = () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    router.push(`/${address}`, { scroll: false })
  }
  if (!canSteam()) return go()
  leaving = true
  const steam = raiseSteam(potIn('[data-steam-from]'), { low: true })
  await steam.covered
  leaving = false
  handOn(steam, piece, 'room', go)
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
// The steam comes out of `from`, a point on the screen, if one is given.
let passage = null
export function offerPassage(go) {
  passage = go
  return () => {
    if (passage === go) passage = null
  }
}
// For a link's onClick. Anywhere but on the home page, with a modifier key, or
// where no steam can rise, the link stays an ordinary link.
export function throughRoom(e, href, from) {
  if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const piece = Object.keys(scenes).find((id) => scenes[id].href === href)
  if (!piece || !passage || !canSteam()) return
  e.preventDefault()
  prepareScene(piece)
  passage(piece, from)
}

// What stands in a scene, without the wall and floor behind it. The home page
// has no single layer for that.
export const homeLayers = '.kitchen-stage,.kitchen-name,.gouache-hero-spot,.talk-heading'
const furniture = () => {
  const home = document.querySelector('.kitchen-home')
  return { home, things: [...document.querySelectorAll(home ? homeLayers : '[data-scene-grow],[data-scene-slide]')] }
}
// How far the furniture goes, as shares of the screen, when the eye turns
// towards `turn` ([x, y], one long). The home page's counter and the fridge run
// on below the screen, but not for ever: up is a short way there.
const reach = ([x, y], share) => {
  const { innerWidth: W, innerHeight: H } = window
  const lowest = document.querySelector('.kitchen-home') ? 0 : document.querySelector('.fridge-scene') ? -110 : -Infinity
  return [x * share * W, Math.max(lowest, y * share * H)]
}
const TURN = 0.34
const LEAD = 200 // ms it moves before the steam shows
const COVER = 480 // ms for the steam to cover: a turn is a quicker thing than a visit to the room
const EARLY = 40 // ms before all is covered: no page is ever up sooner than that
const LIFT = 620 // ms for the steam to lift, quicker than from the room

// Everything another scene needs, before it is asked for: with it at hand the
// steam can lift as soon as it has covered. `full`: the Pantry's shelves too,
// which are otherwise only read from the database under the steam.
export function prepareTurn(router, to, pictures = true) {
  if (navigator.connection?.saveData) return
  router.prefetch(scenes[to]?.href ?? '/', { kind: 'full' })
  if (pictures && scenes[to]) prepareScene(to)
}

// From one scene straight to another by one of the paper bubbles: the eye turns
// the way its tail points, so the furniture slides the other way, before a wall that
// stands still. The steam comes out meanwhile, and nothing stops before all is
// covered. The next scene's furniture then slides in from that side.
export async function turnTo(router, to, disc, go = () => router.push(scenes[to]?.href ?? '/')) {
  if (leaving || under) return
  if (!canSteam()) return go()
  leaving = true
  prepareTurn(router, to)
  const { innerWidth: W, innerHeight: H } = window
  const r = disc?.getBoundingClientRect()
  const at = r ? [r.left + r.width / 2, r.top + r.height / 2] : [W / 2, 0]
  const here = document.querySelector('.signs')?.dataset.at
  const turn = here && here !== to ? wayTo(here, to, modeOf(W, H)) : [0, -1]
  const { home, things } = furniture()
  const root = document.documentElement
  root.toggleAttribute('data-turning', true)
  home?.toggleAttribute('data-arriving', true)
  const [dx, dy] = reach([-turn[0], -turn[1]], TURN)
  // the home page's counter cannot rise, so on the way down it comes closer
  const nearer = home ? 1 + 0.16 * Math.max(0, turn[1]) : 1
  const sliding = things.map((el) => {
    if (nearer > 1) {
      const { left, top } = el.getBoundingClientRect()
      el.style.transformOrigin = `${W / 2 - left}px ${H - top}px`
    }
    return el.animate([{ translate: '0 0', scale: 1 }, { translate: `${dx}px ${dy}px`, scale: nearer }], { duration: LEAD + COVER, easing: awayEase, fill: 'forwards' })
  })
  await sleep(LEAD)
  const steam = raiseSteam(at, { cover: COVER })
  await Promise.race([steam.covered, sleep(COVER - EARLY)])
  leaving = false
  root.toggleAttribute('data-turning', false)
  // still there only if the next page never comes
  setTimeout(() => {
    sliding.forEach((a) => a.cancel())
    if (nearer > 1) things.forEach((el) => (el.style.transformOrigin = ''))
    if (home?.isConnected) home.toggleAttribute('data-arriving', false)
  }, 8000)
  handOn(steam, to, 'page', go, turn)
}

// By Rain's name to the very beginning, as on a first visit: from another page
// the way the bench's disc goes, on the home page to the same page made anew.
export function startOver(router, isHome) {
  if (!isHome)
    return turnTo(router, 'bench', document.querySelector('.sign-bench'), () => {
      beginAgain()
      router.push('/')
    })
  return turnTo(router, 'bench', null, () => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    flushSync(beginAgain)
    entrance('enter-home')
    arrive()
  })
}

// A page that was reached through the steam: once its pictures are ready it
// comes closer, about the place where the room left the piece, or slides in from
// the side the eye turned to.
export async function arrive() {
  const journey = takeOver('page')
  if (!journey) return
  const { steam, piece, turn } = journey
  window.scrollTo({ top: 0, behavior: 'instant' })
  const { home, things: parts } = turn ? furniture() : { things: [...document.querySelectorAll('[data-scene-grow]')] }
  // only what will be seen as the steam lifts is waited for
  const inView = (img) => {
    const r = img.getBoundingClientRect()
    return r.width > 0 && r.bottom > 0 && r.right > 0 && r.top < window.innerHeight && r.left < window.innerWidth
  }
  const pictures = parts.flatMap((el) => [...el.querySelectorAll('img')]).filter((img) => (img.loading !== 'lazy' || img.complete) && inView(img))
  await Promise.race([Promise.allSettled(pictures.map((img) => img.decode())), sleep(1500)])
  const { innerWidth: W, innerHeight: H } = window
  const [dx, dy] = turn ? reach(turn, TURN / 2) : [0, 0]
  // the home page cannot come from above: it comes closer instead
  const slides = turn && Math.hypot(dx, dy) > 0.05 * Math.min(W, H)
  const at = home ? { x: 0.5, y: 1 } : (landingOf(piece, W, H) ?? { x: 0.5, y: 0.5 })
  home?.toggleAttribute('data-arriving', true)
  const origins = []
  const growing = parts.map((el) => {
    const { left, top } = el.getBoundingClientRect()
    origins.push([el, el.style.transformOrigin])
    el.style.transformOrigin = `${at.x * W - left}px ${at.y * H - top}px`
    const a = el.animate(slides ? [{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }] : [{ scale: GROW }, { scale: 1 }], {
      duration: roomMotion.arrive,
      easing: slides ? 'cubic-bezier(.4,.1,.3,1)' : 'cubic-bezier(.45,.05,.3,1)',
      fill: 'both',
    })
    a.pause()
    return a
  })
  try {
    await Promise.all([drawn(), steam.covered])
    growing.forEach((a) => a.play())
    await Promise.all([steam.clear(turn ? LIFT : undefined), ...growing.map((a) => a.finished.catch(() => {}))])
  } finally {
    growing.forEach((a) => a.cancel())
    origins.forEach(([el, origin]) => {
      el.style.transformOrigin = origin
    })
    home?.toggleAttribute('data-arriving', false)
    steam.remove()
  }
}
