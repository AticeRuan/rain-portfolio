'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { play } from '../kitchen/effects'
import RoomDoor from '../room/roomDoor'
import { sleep, travelling } from '../room/journey'
import { LightOnWall } from '../room/wallLight'
import { placeBook } from './place'
import { hush, say } from '../doodles/collection'
import { makePages } from '@/lib/resume/pages'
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

// The room's light. The book leaves too little wall free for the drawn shapes:
// they would only show in slivers, so here it stays the window.
const lightPlace = (W, H) => ({ x: W * 0.42, y: H * -0.06, w: W * 0.62, h: H * 0.88, spot: null })

// The book's pages for this screen. A page's height is measured on a page of the
// same size, off the screen, so that nothing has to scroll.
const designed = { spread: makePages(false), phone: makePages(true) }
function pagesFor(el, W, H) {
  const view = placeBook(W, H, true)
  const probe = document.createElement('div')
  probe.className = `recipe probe${view.single ? ' single' : ''}${view.short ? ' short' : ''}`
  probe.inert = true
  for (const [key, value] of Object.entries(view.vars)) probe.style.setProperty(key, value)
  probe.innerHTML = '<div class="stand"><div class="probe-page"><div class="copy"></div></div></div>'
  el.parentElement.append(probe)
  const copy = probe.querySelector('.copy')
  const room = copy.clientHeight
  copy.style.bottom = 'auto'
  const seen = new Map()
  const heightOf = (html) => {
    if (!seen.has(html)) {
      copy.innerHTML = html
      seen.set(html, copy.scrollHeight / room)
    }
    return seen.get(html)
  }
  const book = makePages(view.single, heightOf)
  // a window smaller than any phone: the page is drawn smaller
  book.copy = book.copy.map((html) => {
    let zoom = 1
    const at = () => (zoom < 1 ? `<div style="zoom:${zoom.toFixed(2)}">${html}</div>` : html)
    while (heightOf(at()) > 1 && zoom > 0.4) zoom -= 0.06
    return at()
  })
  probe.remove()
  return book
}

function Face({ n, side, pages, live, turn, plain }) {
  if (n === null) return <div className={`face ${side}`}>{!plain && <div className="paper" />}<i className="dim" /></div>
  return (
    <div className={`face ${side}`} data-page={n} inert={!live}>
      {plain && <div className="board" />}
      <div className="paper" />
      <div className="copy" dangerouslySetInnerHTML={{ __html: pages[n] }} />
      {n > 0 && <button type="button" className="turn prev" data-sound="" aria-label="Previous page" onClick={() => turn(-1)} />}
      <span className="no">{n + 1}</span>
      {n < pages.length - 1 && <button type="button" className="turn next" data-sound="" aria-label="Next page" onClick={() => turn(1)} />}
      <i className="dim" />
    </div>
  )
}

// The resume as the room's recipe book. It hangs closed where the room's camera
// left it, opens, and is read page by page. Nothing scrolls: words that do not
// fit the screen's page go on to the next (lib/resume/pages.js).
export default function RecipeBook() {
  const root = useRef(null)
  const router = useRouter()
  const [size, setSize] = useState(null)
  const [book, setBook] = useState(designed.spread)
  const [open, setOpen] = useState(false)
  const [place, setPlace] = useState(0)
  const [pace, setPace] = useState(OPEN)
  const [instant, setInstant] = useState(true)
  const at = useRef({ open: false, place: 0, busy: false, single: false, book: designed.spread })

  const view = placeBook(size?.W ?? 1440, size?.H ?? 900, open)
  const { single } = view
  const { copy: pages, where } = book
  const last = pages.length - 1
  // Spread: the cover carries page 1 on its inside. One page at a time: every
  // sheet has one page, and turned sheets lie off the screen to the left.
  const sheets = [[null, single ? null : 0]]
  if (single) for (let n = 0; n < last; n++) sheets.push([n, null])
  else for (let n = 1; n < last; n += 2) sheets.push([n, n + 1])
  const now = single ? [place] : [place * 2, place * 2 + 1]
  const isLive = (n) => open && now.includes(n)
  const chapter = chapters.findLastIndex((c) => where[c.id] <= now.at(-1))

  useIsomorphicLayoutEffect(() => {
    const el = root.current
    let settle
    const measure = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const s = at.current
      const one = placeBook(W, H).single
      // no gliding about while the window changes size
      setInstant(true)
      clearTimeout(settle)
      settle = setTimeout(() => setInstant(false), 60)
      const next = pagesFor(el, W, H)
      if (one !== s.single || next.copy.join() !== s.book.copy.join()) {
        // the same chapter, as far into it as before
        const n = s.single ? s.place : s.place * 2
        const id = Object.keys(s.book.where).findLast((c) => s.book.where[c] <= n)
        const ids = Object.keys(next.where)
        const end = (next.where[ids[ids.indexOf(id) + 1]] ?? next.copy.length) - 1
        const to = Math.min(end, next.where[id] + n - s.book.where[id])
        s.single = one
        s.book = next
        s.place = one ? to : Math.floor(to / 2)
        setBook(next)
        setPlace(s.place)
      }
      setSize({ W, H })
    }
    measure()
    const observe = new ResizeObserver(measure)
    observe.observe(el)
    // the words may be wider or narrower once the site's lettering has come
    let gone = false
    document.fonts?.ready.then(() => !gone && measure())
    return () => {
      gone = true
      observe.disconnect()
      clearTimeout(settle)
    }
  }, [])

  const dim = useCallback((i, ms) => {
    if (isStill()) return
    root.current?.querySelectorAll(`[data-sheet="${i}"] > .face > .dim`).forEach((el) => el.animate([{ opacity: 0 }, { opacity: 0.34, offset: 0.45 }, { opacity: 0 }], { duration: ms, easing: 'ease-in-out' }))
  }, [])

  // It opens by itself: once the steam has gone, or after the opening smoke.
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
      play('book-open')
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
      const count = s.single ? s.book.copy.length : s.book.copy.length / 2
      to = Math.max(0, Math.min(count - 1, to))
      if (s.busy || !s.open || to === s.place) return
      s.busy = true
      hush()
      play(Math.abs(to - s.place) > 1 ? 'page-riffle' : 'page-turn')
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
    [dim]
  )
  const turn = useCallback((way) => go(at.current.place + way), [go])
  const goTo = (id) => go(single ? where[id] : Math.floor(where[id] / 2))

  // one push of the wheel turns one page
  useEffect(() => {
    const el = root.current
    let sum = 0
    let spent = false
    let last = 0
    let touch = null
    const wheel = (e) => {
      if (e.ctrlKey) return
      const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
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

  const onClick = (e) => {
    const doodle = e.target.closest('[data-doodle]')
    if (doodle) say(doodle.dataset.doodle, doodle, e.detail === 0)
    const button = e.target.closest('[data-go]')
    if (button) goTo(button.dataset.go)
    // links in the pages' own markup go the way of all the site's links
    const link = e.target.closest('.copy a:not([download], [target])')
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
      <div className="recipe-wall" aria-hidden="true"><LightOnWall place={lightPlace} /></div>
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
        <nav className="tabs" data-sound="" aria-label="Chapters" inert={!open}>
          {chapters.map((c, i) => (
            <button key={c.id} type="button" data-go={c.id} aria-current={i === chapter ? 'true' : undefined} className={`tab ${c.colour}${!single && i <= chapter ? ' left' : ''}`} style={{ '--i': i }}>
              {c.tab}
            </button>
          ))}
        </nav>
      </div>
      <a className="recipe-pdf room-button" href="/resume/download" download="Rain_Ruan_Resume.pdf" aria-label="Download PDF">
        {/* on a phone the word is an arrow */}
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.6C10.2 6.4 9.9 9.6 10 12.9M5.6 8.9C7 10.2 8.6 11.6 10 13.1C11.5 11.6 12.9 10.3 14.4 8.8M3.2 13.6C3.1 15 3.2 16.2 3.3 17.2C7.8 17.4 12.3 17.4 16.7 17.1C16.9 16 16.9 14.8 16.8 13.6" /></svg>
        <span>Download </span>PDF
      </a>
    </main>
      {/* outside the page's own layers: on phones it lies over the menu bar */}
      <RoomDoor from="recipe" />
    </>
  )
}
