'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { brush } from '@/app/fonts'
import { play } from '../kitchen/effects'
import { prepareMusic, setMusic } from '../kitchen/sound'
import Drawing from '../gouache/drawing'
import { byId, doodles } from './doodles'
import { stickers } from './stickers'
import { collection, onSay } from './collection'
import { startHints } from './hints'
import Confetti, { prepareConfetti } from './confetti'
import './doodles.css'

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const total = doodles.length
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect

/* eslint-disable @next/next/no-img-element */
// `inside` goes between the bag's two halves
const Bag = ({ full, children }) => (
  <span className="tote" aria-hidden="true">
    <img src={`/paint/doodles/bag${full ? '-full' : ''}-back.webp`} alt="" draggable={false} />
    <span className="bag-mouth">{children}</span>
    <img src={`/paint/doodles/bag${full ? '-full' : ''}-front.webp`} alt="" draggable={false} />
  </span>
)

// What a doodle says, over its head where there is room, and the button that
// puts it in the bag.
function Bubble({ id, el, byKey, got, onCollect, onClose }) {
  const box = useRef(null)
  useBeforePaint(() => {
    const at = (el.querySelector('.drawing, img') ?? el).getBoundingClientRect()
    const bubble = box.current
    const { offsetWidth: w, offsetHeight: h } = bubble
    const { innerWidth: W, innerHeight: H } = window
    const middle = Math.max(24, Math.min(W - 24, at.left + at.width / 2))
    const left = Math.max(8, Math.min(W - w - 8, middle - w / 2))
    const above = at.top - h - 14 > (W < 768 ? 60 : 78) // clear of the top of the page
    bubble.toggleAttribute('data-above', above)
    bubble.style.left = `${left}px`
    bubble.style.top = `${above ? at.top - h - 14 : Math.min(H - h - 10, at.bottom + 12)}px`
    bubble.style.setProperty('--tail', `${Math.max(20, Math.min(w - 20, middle - left))}px`)
  }, [el, got])
  useEffect(() => {
    if (byKey) box.current.querySelector('button')?.focus({ preventScroll: true })
    const from = window.scrollY
    const outside = (e) => !box.current?.contains(e.target) && !el.contains(e.target) && onClose()
    const key = (e) => {
      if (e.key !== 'Escape') return
      if (box.current?.contains(document.activeElement)) el.focus({ preventScroll: true })
      onClose()
    }
    // the page moves on, or a page of the book turns
    const scroll = () => Math.abs(window.scrollY - from) > 4 && onClose()
    const wheel = () => document.querySelector('.recipe') && onClose()
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('resize', onClose)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('resize', onClose)
    }
  }, [el, byKey, onClose])
  return (
    <div ref={box} className="doodle-say">
      <p role="status">{byId[id].says}</p>
      {got ? <p className="doodle-got">Already in your bag</p> : <button type="button" data-sound="" onClick={() => onCollect(id, el)}>Collect</button>}
    </div>
  )
}

function Album({ found, onClose, onEmpty }) {
  const box = useRef(null)
  useEffect(() => {
    box.current.focus({ preventScroll: true })
    const outside = (e) => !e.target.closest?.('.doodle-bag') && onClose()
    const key = (e) => e.key === 'Escape' && onClose(true)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
    }
  }, [onClose])
  const all = found.length === total
  return (
    <div ref={box} className="doodle-album" role="dialog" aria-label="Your doodle bag" tabIndex={-1}>
      <h2 className={brush.className}>{all ? 'You found them all!' : `${found.length} of ${total} doodles`}</h2>
      <p>{all ? 'Rain drew every one, and one with a little help. Thank you for looking so closely.' : 'The rest are hiding around the kitchen.'}</p>
      <ul>
        {doodles.map(({ id, name }) => (
          <li key={id}>
            {found.includes(id) ? (
              <img src={`/paint/doodles/stickers/${id}.webp`} width={stickers[id][0]} height={stickers[id][1]} alt={name} draggable={false} />
            ) : (
              <span className={brush.className} aria-label="Not found yet">?</span>
            )}
          </li>
        ))}
      </ul>
      <div className="album-foot">
        <button type="button" onClick={onEmpty}>Empty the bag</button>
        <button type="button" onClick={() => onClose(true)}>Close</button>
      </div>
    </div>
  )
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

// The bag and the progress bar at the top of every page, and the one bubble all
// the doodles share. Nothing shows until the first doodle is collected; that
// one goes into a large bag in the middle, which then takes its place.
export default function DoodleBag() {
  const found = useSyncExternalStore(collection.subscribe, collection.get, collection.server)
  const path = usePathname()
  const [said, setSaid] = useState(null)
  const [open, setOpen] = useState(false)
  const [big, setBig] = useState(null) // 'first' or 'all': the bag in the middle
  const [landing, setLanding] = useState(null) // the copy sliding into the bag
  const [plus, setPlus] = useState(0)
  const root = useRef(null)
  const stage = useRef(null)
  const button = useRef(null)
  const flights = useRef(null)
  const busy = useRef(false)
  const count = found.length
  const full = count === total

  // once everything is found the site plays another tune, at once
  const nearly = count >= total - 3
  useEffect(() => { if (nearly) { prepareMusic('music-found'); prepareConfetti() } }, [nearly])
  useEffect(() => setMusic(full ? 'music-found' : 'music'), [full])

  // those not found yet stir now and then
  useEffect(() => startHints(), [])

  const hush = useCallback(() => setSaid(null), [])
  const close = useCallback((back) => {
    setOpen(false)
    if (back === true) button.current?.focus({ preventScroll: true })
  }, [])
  useEffect(() => onSay((next) => {
    setOpen(false)
    setSaid((now) => (now?.el === next?.el ? null : next))
  }), [])
  useEffect(() => {
    setSaid(null)
    setOpen(false)
  }, [path])

  // A copy of the drawing goes up in an arc and stops over the bag's mouth.
  // The drawing itself stays where it is.
  async function fly(el, bag) {
    const art = el.querySelector('.drawing') ?? el.querySelector('img')
    const from = art.getBoundingClientRect()
    const to = bag.getBoundingClientRect()
    const copy = art.cloneNode(true)
    copy.removeAttribute('class')
    copy.className = art.className
    Object.assign(copy.style, { position: 'absolute', left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, margin: 0, translate: 'none', transform: 'none' })
    flights.current.append(copy)
    const size = Math.min((to.width * 0.5) / from.width, (to.height * 0.42) / from.height)
    const dx = to.left + to.width / 2 - from.left - from.width / 2
    const dy = to.top + to.height * 0.12 - from.top - from.height / 2
    const steps = Array.from({ length: 13 }, (_, i) => {
      const k = i / 12
      const e = k * k * (3 - 2 * k)
      const lift = Math.sin(Math.PI * k) * Math.min(120, window.innerHeight * 0.14)
      return { transform: `translate(${dx * e}px,${dy * e - lift * (1 - k * 0.7)}px) rotate(${Math.sin(Math.PI * k) * 14}deg) scale(${1 + (size - 1) * e})` }
    })
    await copy.animate(steps, { duration: 850, easing: 'linear', fill: 'forwards' }).finished.catch(() => {})
    return copy
  }

  async function collect(id, el) {
    if (busy.current || found.includes(id)) return
    busy.current = true
    // the page may be left while the copy is still on its way
    const keep = () => collection.add(id)
    window.addEventListener('pagehide', keep)
    setSaid(null)
    el.focus?.({ preventScroll: true })
    const next = count + 1
    const special = count === 0 ? 'first' : next === total ? 'all' : null
    const quiet = still()
    try {
      // the first and the last go into the large bag in the middle
      if (special) setBig({ kind: special, count })
      await wait(special ? 60 : 0)
      const bag = (special ? stage : root).current?.querySelector('.tote')
      if (!quiet && bag) {
        const copy = await fly(el, bag)
        setLanding(id)
        if (special !== 'all') play('collect') // as it slips in
        await wait(20)
        copy.remove()
        await wait(480)
      }
      keep()
      if (special === 'all') play('all-found', { over: true })
      else if (quiet || !bag) play('collect')
      setLanding(null)
      setPlus((n) => n + 1)
      if (!special) return
      setBig({ kind: special, count: next })
      // long enough to read; a click or a key moves it on
      await Promise.race([
        wait(special === 'all' ? 5200 : 3000),
        wait(500).then(() => new Promise((done) => ['pointerdown', 'keydown'].forEach((n) => window.addEventListener(n, done, { once: true })))),
      ])
      const small = root.current?.querySelector('.tote')?.getBoundingClientRect()
      const large = stage.current?.querySelector('.tote')
      if (small && large && !quiet) {
        stage.current.toggleAttribute('data-leaving', true)
        const r = large.getBoundingClientRect()
        await large.animate([{ transform: 'none' }, { transform: `translate(${small.left - r.left}px,${small.top - r.top}px) scale(${small.width / r.width})` }], { duration: 700, easing: 'cubic-bezier(.5,.05,.25,1)', fill: 'forwards' }).finished.catch(() => {})
      }
    } finally {
      window.removeEventListener('pagehide', keep)
      setBig(null)
      setLanding(null)
      busy.current = false
    }
  }

  const shown = big ? big.count : count
  return (
    <>
      <div ref={root} className="doodle-bag" data-hidden={count === 0 || undefined} data-under={big ? '' : undefined}>
        <button ref={button} type="button" className="bag-button" tabIndex={count ? undefined : -1} aria-expanded={open} aria-label={`Your doodle bag: ${count} of ${total} found`} onClick={() => { setSaid(null); setOpen((v) => !v) }}>
          {/* a new key: it hops again each time */}
          <span key={plus} className={plus ? 'bag-hop' : undefined}>
            <Bag full={full && !big}>{landing && !big && <Drawing name={landing} />}</Bag>
          </span>
          <span className="bag-count">
            <span className="bag-number">{count}/{total}</span>
            <span className="bag-bar"><i style={{ width: `${(count / total) * 100}%` }} /></span>
          </span>
          {plus > 0 && !big && <span key={`p${plus}`} className={`bag-plus ${brush.className}`} aria-hidden="true">+1</span>}
        </button>
        {open && count > 0 && <Album found={found} onClose={close} onEmpty={() => { collection.empty(); close() }} />}
      </div>
      {big && (
        <div ref={stage} className="bag-stage">
          {/* comes with the chime, behind the bag and the words */}
          {big.kind === 'all' && shown === total && <Confetti quiet={still()} />}
          <Bag full={big.kind === 'all' && shown === total}>{landing && <Drawing name={landing} />}</Bag>
          <div className="bag-words" role="status">
            {shown > 0 && (
              <>
                <h2 className={brush.className}>{big.kind === 'first' ? 'A little secret discovered!' : 'You found them all!'}</h2>
                {big.kind === 'first' ? (
                  <p><b>{shown} of {total}</b> hidden doodles found.<br />What else is hiding in this kitchen?</p>
                ) : (
                  <p>All <b>{total}</b> doodles are in the bag.<br />Rain drew every one, and one with a little help.</p>
                )}
              </>
            )}
          </div>
        </div>
      )}
      <div ref={flights} className="bag-flights" aria-hidden="true" />
      {said && <Bubble key={said.id} {...said} got={found.includes(said.id)} onCollect={collect} onClose={hush} />}
    </>
  )
}
