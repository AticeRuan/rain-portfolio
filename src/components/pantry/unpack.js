import { canvas } from './shelves'
import { opening, rising } from './opening'
import { play } from '../kitchen/effects'

// A package comes off the shelf to the middle of the screen, opens, and what
// comes out of it unfolds into the project's page. Putting it away is the same
// backwards. `parts` are the page's elements, by the names in pantry.jsx.
const soft = 'cubic-bezier(.45,.05,.3,1)'
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const done = (...list) => Promise.all(list.flat().map((a) => a.finished.catch(() => {})))
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const boxOf = (el) => {
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}
// where a package is held up while it is being opened
function inMiddle(kind) {
  const [cw, ch] = canvas[kind]
  const { innerWidth: W, innerHeight: H } = window
  const w = Math.min(W * 0.56, H * 0.4, 360)
  const h = (w * ch) / cw
  return { x: (W - w) / 2, y: H * 0.6 - h / 2, w, h }
}
const put = (el, b) => Object.assign(el.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px` })
// what moves something standing at `b` to where `a` is
const from = (a, b) => `translate(${a.x + a.w / 2 - b.x - b.w / 2}px,${a.y + a.h / 2 - b.y - b.h / 2}px) scale(${a.w / b.w})`
// the part of the page's paper that is on the screen
function paperOf(sheet) {
  const r = sheet.getBoundingClientRect()
  const top = Math.max(r.top, 0)
  return { x: r.left, y: top, w: r.width, h: Math.max(60, Math.min(r.bottom, window.innerHeight) - top) }
}
// a plain sheet that goes from one place to the other
function leaf(flight, a, b, duration) {
  const el = Object.assign(document.createElement('div'), { className: 'pantry-leaf' })
  Object.assign(el.style, { width: `${b.w}px`, height: `${b.h}px` })
  flight.prepend(el)
  const to = (r) => `translate(${r.x}px,${r.y}px) scale(${r.w / b.w},${r.h / b.h})`
  return { el, move: el.animate([{ transform: to(a) }, { transform: to(b) }], { duration, easing: soft, fill: 'both' }) }
}

function settle(held, { dish, detail, sheet, back, scene }) {
  const { el, lids, project } = held
  el.getAnimations().filter((a) => !lids.includes(a)).forEach((a) => a.cancel())
  el.removeAttribute('style')
  el.style.aspectRatio = canvas[project.kind].join('/')
  dish.append(el)
  for (const part of [detail, sheet, back]) part.style.visibility = ''
  scene.inert = true
  detail.focus({ preventScroll: true })
}

export async function takeOut(held, parts, atOnce) {
  const { el, home, project } = held
  const { flight, detail, sheet, back, dish, scene, dim } = parts
  const slip = el.querySelector('.slip')
  const mid = inMiddle(project.kind)
  put(el, mid)
  // unseen until its pictures are ready and it can set off from the shelf
  el.style.opacity = 0
  for (const part of [detail, sheet, back]) part.style.visibility = 'hidden'
  flight.append(el)
  const lids = (held.lids = opening(el, project.kind, 620))
  const up = (held.up = rising(slip, 480))
  held.behind = []
  if (atOnce || isStill() || home.classList.contains('out')) {
    for (const a of [...lids, up]) a.finish()
    slip.style.opacity = 0
    home.style.visibility = 'hidden'
    if (!atOnce) play(`open-${project.kind}`)
    return settle(held, parts)
  }
  await Promise.race([Promise.all([...el.querySelectorAll('img')].map((img) => img.decode().catch(() => {}))), sleep(900)])
  const start = boxOf(home)
  el.style.opacity = ''
  home.style.visibility = 'hidden'
  scene.inert = true
  const box = scene.getBoundingClientRect()
  scene.style.transformOrigin = `${start.x + start.w / 2 - box.left}px ${start.y + start.h / 2 - box.top}px`
  held.behind = [
    scene.animate([{ scale: 1 }, { scale: 1.07 }], { duration: 700, easing: soft, fill: 'both' }),
    dim.animate([{ opacity: 0 }, { opacity: 0.62 }], { duration: 600, fill: 'both' }),
  ]
  await done(el.animate([{ transform: from(start, mid) }, { transform: 'translateY(-14px) scale(1.03)', offset: 0.8 }, { transform: 'none' }], { duration: 640, easing: soft }))
  lids.forEach((a) => a.play())
  play(`open-${project.kind}`)
  await sleep(430)
  up.play()
  await done(lids, up)
  // the paper unfolds into the page while the package steps aside
  const paper = leaf(flight, boxOf(slip), paperOf(sheet), 620)
  slip.style.opacity = 0
  detail.style.visibility = ''
  const r = dish.getBoundingClientRect()
  const [cw, ch] = canvas[project.kind]
  const rest = { x: r.left, y: r.top, w: r.width, h: (r.width * ch) / cw }
  await done(
    paper.move,
    detail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-in' }),
    el.animate([{ transform: 'none' }, { transform: from(rest, mid) }], { duration: 620, easing: soft, fill: 'both' }),
  )
  settle(held, parts)
  for (const block of sheet.children) block.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280 })
  paper.el.remove()
}

export async function putAway(held, parts, atOnce) {
  const { el, home, project, lids, up, behind } = held
  const { flight, detail, sheet, back, scene, dim } = parts
  if (!atOnce && !isStill()) {
    const slip = el.querySelector('.slip')
    const mid = inMiddle(project.kind)
    const rest = boxOf(el)
    const page = paperOf(sheet)
    put(el, mid)
    flight.append(el)
    const paper = leaf(flight, page, boxOf(slip), 520)
    sheet.style.visibility = back.style.visibility = 'hidden'
    if (!behind.length) behind.push(dim.animate([{ opacity: 0 }, { opacity: 0.62 }], { duration: 300, fill: 'both' }))
    await done(
      paper.move,
      detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, fill: 'both' }),
      el.animate([{ transform: from(rest, mid) }, { transform: 'none' }], { duration: 520, easing: soft }),
    )
    slip.style.opacity = ''
    paper.el.remove()
    up.updatePlaybackRate(-1.4)
    up.play()
    await sleep(200)
    lids.forEach((a) => {
      a.updatePlaybackRate(-1.35)
      a.play()
    })
    await done(lids, up)
    // measured as it is at rest: the scene is still a little enlarged
    const [zoom] = behind.filter((a) => a.effect.target === scene)
    const now = zoom?.currentTime
    if (zoom) zoom.currentTime = 0
    const end = boxOf(home)
    if (zoom) zoom.currentTime = now
    behind.forEach((a) => a.reverse())
    play('put-back', { after: 0.5 })
    await done(el.animate([{ transform: 'none' }, { transform: from(end, mid) }], { duration: 560, easing: soft, fill: 'both' }))
  }
  else if (!atOnce) play('put-back')
  behind.forEach((a) => a.cancel())
  home.style.visibility = ''
  scene.inert = false
  el.remove()
  if (!atOnce) home.focus({ preventScroll: true })
}
