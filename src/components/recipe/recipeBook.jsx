'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import RoomDoor from '../room/roomDoor'
import { sleep, travelling } from '../room/journey'
import { roomLightAt } from '../room/roomLight'
import { placeBook } from './place'
import { hush, say } from '../doodles/collection'
import './recipe.css'

/* eslint-disable @next/next/no-img-element */

const OPEN = 1150 // the cover, ms
const TURN = 850 // a page
const RIFFLE = 560 // each of several pages at once
const chapters = [
  { id: 'hello', tab: 'Hello', colour: 'cream' },
  { id: 'work', tab: 'Work', colour: 'peach' },
  { id: 'skills', tab: 'Skills', colour: 'yel' },
  { id: 'education', tab: 'Education', colour: 'mint' },
]
const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

function Light() {
  const ref = useRef(null)
  useEffect(() => {
    const still = isStill()
    const draw = () => {
      const l = roomLightAt(still ? 0 : performance.now() / 1000)
      const el = ref.current
      if (!el) return // the page is being left
      el.firstElementChild.setAttribute('d', l.d)
      el.style.transform = `translate(${l.x * 60}%,${l.y * 60}%) skewX(${l.skew}deg)`
      el.style.opacity = l.alpha
      el.style.filter = `blur(${l.blur * 2.2}px)`
    }
    draw()
    if (still) return
    const timer = setInterval(draw, 100)
    return () => clearInterval(timer)
  }, [])
  return (
    <svg ref={ref} className="recipe-sun" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#fde58e" />
    </svg>
  )
}

function Face({ n, side, pages, live, turn, plain }) {
  if (n === null) return <div className={`face ${side}`}>{!plain && <div className="paper" />}<i className="dim" /></div>
  return (
    <div className={`face ${side}`} data-page={n} inert={!live}>
      {plain && <div className="board" />}
      <div className="paper" />
      <div className="copy" dangerouslySetInnerHTML={{ __html: pages[n] }} />
      {n > 0 && <button type="button" className="turn prev" aria-label="Previous page" onClick={() => turn(-1)} />}
      <span className="no">{n + 1}</span>
      {n < pages.length - 1 && <button type="button" className="turn next" aria-label="Next page" onClick={() => turn(1)} />}
      <i className="dim" />
    </div>
  )
}

// The resume as the room's recipe book. It hangs closed where the room's camera
// left it, opens, and is read page by page. `spread` and `phone` are the same
// words on pages of two sizes (lib/resume/pages.js).
export default function RecipeBook({ spread, phone }) {
  const root = useRef(null)
  const router = useRouter()
  const [size, setSize] = useState(null)
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState(0)
  const [pace, setPace] = useState(OPEN)
  const [instant, setInstant] = useState(true)
  const at = useRef({ open: false, place: 0, busy: false, single: false })

  const view = placeBook(size?.W ?? 1440, size?.H ?? 900, open)
  const { single } = view
  const { copy: pages, where } = single ? phone : spread
  const last = pages.length - 1
  // Spread: the cover carries page 1 on its inside. One page at a time: every
  // sheet has one page, and turned sheets lie off the screen to the left.
  const sheets = [[null, single ? null : 0]]
  if (single) for (let n = 0; n < last; n++) sheets.push([n, null])
  else for (let n = 1; n < last; n += 2) sheets.push([n, n + 1])
  const now = single ? [place] : [place * 2, place * 2 + 1]
  const isLive = (n) => open && now.includes(n)
  const chapter = chapters.findLastIndex((c) => where[c.id] <= now[0])

  useIsomorphicLayoutEffect(() => {
    const el = root.current
    let settle
    const measure = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const one = placeBook(W, H).single
      // no gliding about while the window changes size
      setInstant(true)
      clearTimeout(settle)
      settle = setTimeout(() => setInstant(false), 60)
      if (one !== at.current.single) {
        // the same chapter, in the other kind of book
        const [from, to] = one ? [spread, phone] : [phone, spread]
        const n = one ? at.current.place * 2 : at.current.place
        const id = chapters.findLast((c) => from.where[c.id] <= n).id
        at.current.single = one
        at.current.place = one ? to.where[id] : Math.floor(to.where[id] / 2)
        setPlace(at.current.place)
      }
      setSize({ W, H })
    }
    measure()
    const observe = new ResizeObserver(measure)
    observe.observe(el)
    return () => {
      observe.disconnect()
      clearTimeout(settle)
    }
  }, [spread, phone])

  const dim = useCallback((i, ms) => {
    if (isStill()) return
    root.current?.querySelectorAll(`[data-sheet="${i}"] > .face > .dim`).forEach((el) => el.animate([{ opacity: 0 }, { opacity: 0.34, offset: 0.45 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out' }))
  }, [])

  // It opens by itself: once the steam has gone, or after the usual page wipe.
  useEffect(() => {
    let gone = false
    const steamed = travelling() // the steam is taken over just after this
    const start = async () => {
      if (steamed) {
        do await sleep(60)
        while (!gone && document.querySelector('.room-steam'))
      } else await sleep(isStill() ? 0 : 950)
      if (gone) return
      dim(0, OPEN)
      at.current.open = true
      setOpen(true)
    }
    start()
    return () => {
      gone = true
    }
  }, [dim])

  const go = useCallback(
    async (to) => {
      const s = at.current
      const count = s.single ? phone.copy.length : spread.copy.length / 2
      to = Math.max(0, Math.min(count - 1, to))
      if (s.busy || !s.open || to === s.place) return
      s.busy = true
      hush()
      const still = isStill()
      const way = Math.sign(to - s.place)
      const far = Math.abs(to - s.place) > 1
      const ms = far ? RIFFLE : TURN
      const single = s.single
      setPace(ms)
      while (s.place !== to && s.single === single) {
        s.place += way
        dim(way > 0 ? s.place : s.place + 1, ms)
        setPlace(s.place)
        // several pages at once follow each other like a riffle
        if (!still) await sleep(s.place === to ? ms * 0.8 : 130)
      }
      s.busy = false
    },
    [dim, phone, spread]
  )
  const turn = useCallback((way) => go(at.current.place + way), [go])
  const goTo = (id) => go(single ? where[id] : Math.floor(where[id] / 2))

  // one push of the wheel turns one page; a page too long for its screen
  // scrolls to its end first
  useEffect(() => {
    const el = root.current
    let sum = 0
    let spent = false
    let last = 0
    let touch = null
    const wheel = (e) => {
      if (e.ctrlKey) return
      const box = e.target.closest?.('.copy')
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (box && (d > 0 ? box.scrollTop + box.clientHeight < box.scrollHeight - 2 : box.scrollTop > 1)) return
      e.preventDefault()
      if (e.timeStamp - last > 180) {
        sum = 0
        spent = false
      }
      last = e.timeStamp
      if (spent || at.current.busy) {
        spent = true
        return
      }
      sum += d * (e.deltaMode ? 30 : 1)
      if (Math.abs(sum) > 30) {
        spent = true
        turn(Math.sign(sum))
      }
    }
    const down = (e) => {
      touch = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null
    }
    const up = (e) => {
      if (!touch) return
      const dx = e.changedTouches[0].clientX - touch[0]
      const dy = e.changedTouches[0].clientY - touch[1]
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) turn(-Math.sign(dx))
      touch = null
    }
    const key = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') turn(1)
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') turn(-1)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    el.addEventListener('touchstart', down, { passive: true })
    el.addEventListener('touchend', up, { passive: true })
    window.addEventListener('keydown', key)
    return () => {
      el.removeEventListener('wheel', wheel)
      el.removeEventListener('touchstart', down)
      el.removeEventListener('touchend', up)
      window.removeEventListener('keydown', key)
    }
  }, [turn])

  // a small screen may need a page to scroll: its cut edge fades until the end
  useEffect(() => {
    const el = root.current
    const fade = () => el.querySelectorAll('.copy').forEach((c) => c.classList.toggle('longer', c.scrollTop + c.clientHeight < c.scrollHeight - 3))
    fade()
    document.fonts?.ready.then(fade)
    el.addEventListener('scroll', fade, true)
    return () => el.removeEventListener('scroll', fade, true)
  }, [size, single])

  const onClick = (e) => {
    const doodle = e.target.closest('[data-doodle]')
    if (doodle) say(doodle.dataset.doodle, doodle, e.detail === 0)
    const button = e.target.closest('[data-go]')
    if (button) goTo(button.dataset.go)
    // links in the pages' own markup go the way of all the site's links
    const link = e.target.closest('.copy a:not([download])')
    if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault()
      router.push(link.getAttribute('href'))
    }
  }
  const turned = open ? place + 1 : 0
  const classes = ['recipe', open && 'open', single && 'single', view.short && 'short', (instant || !size) && 'now'].filter(Boolean).join(' ')
  return (
    <>
    <main ref={root} className={classes} style={{ ...view.vars, '--turn': `${pace}ms`, visibility: size ? undefined : 'hidden' }} onClick={onClick}>
      <div className="recipe-wall" aria-hidden="true"><Light /></div>
      <div className="stand" data-scene-grow>
        <img className="string" src="/paint/recipe/string.webp" alt="" style={{ transform: view.string }} />
        <img className="nail" src="/paint/recipe/nail.webp" alt="" style={{ transform: view.nail }} />
        <div className="stage">
          <div className="shade" style={{ transform: view.book }} />
          <div className="book" style={{ transform: view.book }}>
            <div className="spine" />
            <div className="base">
              <Face n={last} side="front" pages={pages} live={isLive(last)} turn={turn} plain />
              <img className="block" src="/paint/recipe/block.webp" alt="" />
            </div>
            {sheets.map(([front, back], i) => (
              <div key={`${single}${i}`} data-sheet={i} className="sheet" style={{ transform: `translateZ(${(i < turned ? i : sheets.length - i) * 0.6}px) rotateY(${i < turned ? -180 : 0}deg)` }}>
                {i ? (
                  <Face n={front} side="front" pages={pages} live={isLive(front)} turn={turn} />
                ) : (
                  <div className="face front cover"><img src="/paint/recipe/cover.webp" alt="" /><i className="dim" /></div>
                )}
                {i === 0 && back === null ? (
                  <div className="face back"><div className="board" /><div className="paper" /><i className="dim" /></div>
                ) : (
                  <Face n={back} side="back" pages={pages} live={isLive(back)} turn={turn} plain={i === 0} />
                )}
              </div>
            ))}
          </div>
        </div>
        <nav className="tabs" aria-label="Chapters" inert={!open}>
          {chapters.map((c, i) => (
            <button key={c.id} type="button" data-go={c.id} aria-current={i === chapter ? 'true' : undefined} className={`tab ${c.colour}${!single && i <= chapter ? ' left' : ''}`} style={{ '--i': i }}>
              {c.tab}
            </button>
          ))}
        </nav>
      </div>
      <a className="recipe-pdf room-button" href="/resume/download" download="Rain_Ruan_Resume.pdf">Download PDF</a>
    </main>
      {/* outside the page's own layers: on phones it lies over the menu bar */}
      <RoomDoor from="recipe" />
    </>
  )
}
