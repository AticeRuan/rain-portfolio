'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { brush } from '@/app/fonts'
import Drawing from '@/components/gouache/drawing'
import { roomLightAt } from '@/components/room/roomLight'
import TeaThings from './teaThings'
import './coffee.css'

const art = (name) => `/paint/coffee/${name}.webp`

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const ADDRESS = 'https://formsubmit.co/rainryy@gmail.com'
const POSTING = 2300 // the letter folded away, sealed and off: see coffee.css

/* eslint-disable @next/next/no-img-element */
const Layer = ({ name, className = '' }) => (
  <img src={art(name)} alt="" draggable={false} className={`ct-${name} ${className}`} />
)

// The same light as on the Room's wall, on the same clock, so it carries on.
function Sunlight() {
  const light = useRef(null)
  useEffect(() => {
    let frame = 0
    let last = -Infinity
    const draw = (now) => {
      if (!still()) frame = requestAnimationFrame(draw)
      if (now - last < 100) return
      last = now
      const l = roomLightAt(still() ? 0 : now / 1000)
      const el = light.current
      if (!el) return // the page is being left
      el.firstElementChild.setAttribute('d', l.d)
      el.style.transform = `translate(${l.x * 100}%,${l.y * 100}%) skewX(${l.skew}deg)`
      el.style.opacity = l.alpha
      el.style.filter = `blur(${l.blur * 2}px)`
    }
    draw(performance.now())
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <svg ref={light} className="ct-sunlight" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#fde58e" />
    </svg>
  )
}

// The same letter to the same address, without leaving the table. Anything but
// a clear yes (it answers 200 to refusals too) counts as not delivered.
async function deliver(form) {
  try {
    const answer = await fetch(ADDRESS.replace('.co/', '.co/ajax/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
      signal: AbortSignal.timeout(15000),
    })
    return String((await answer.json()).success) === 'true'
  } catch {
    return false
  }
}

// Contact, at the coffee table. The letter waits in an envelope, comes up once
// the visitor has arrived, and goes back in to be posted. Then there is tea.
export default function CoffeeTable() {
  // sealed, open, posting, sent; and returning: sealed, for another letter
  const [phase, setPhase] = useState('sealed')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [chirp, setChirp] = useState(false)
  const form = useRef(null)
  const note = useRef(null)
  const timer = useRef(0)

  useEffect(() => {
    let opening = 0
    const open = () => {
      // Come through the room, the page is still under the steam: wait for it.
      if (document.querySelector('.room-steam')) opening = setTimeout(open, 100)
      else opening = setTimeout(() => setPhase('open'), still() ? 0 : 350)
    }
    open()
    return () => clearTimeout(opening)
  }, [])
  // back from the page that confirms the letter: it is open again
  useEffect(() => {
    const back = (e) => e.persisted && setPhase('open')
    window.addEventListener('pageshow', back)
    return () => {
      window.removeEventListener('pageshow', back)
      clearTimeout(timer.current)
    }
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (phase !== 'open') return
    document.activeElement?.blur()
    const delivered = deliver(form.current)
    setPhase('posting')
    await new Promise((done) => (timer.current = setTimeout(done, still() ? 0 : POSTING)))
    if (await delivered) {
      setMessage('')
      setPhase('sent')
    } else {
      // formsubmit wants something from the visitor (its captcha, for one), or
      // could not be reached: go to its own page, as the form always did
      form.current?.submit()
    }
  }
  useEffect(() => {
    if (phase === 'sent') note.current?.focus({ preventScroll: true })
    if (phase !== 'returning') return
    const opening = setTimeout(() => setPhase('open'), still() ? 0 : 450)
    return () => clearTimeout(opening)
  }, [phase])
  const locked = phase !== 'open'

  return (
    <div className="coffee-scene" data-phase={phase}>
      <div className="ct-wall">
        <Sunlight />
      </div>
      <div className="ct-floor" />
      <div className="ct-stage">
        <div className="ct-near" data-scene-grow>
          <Layer name="rug" />
          <div className="ct-chair">
            <Layer name="chair-back" />
            <Layer name="chair-front" />
          </div>
          {/* the sheep's portrait; its words reach out of the frame */}
          <div className="ct-portrait">
            <Layer name="frame-back" />
            <Drawing name="sheep" className="ct-sheep" />
            <Layer name="frame" />
            <Drawing name="sheep" className="ct-sheep ct-sheep-words" />
          </div>
          <div className="ct-title">
            <h1 aria-label="Say Hello!">
              {'Say Hello!'.split('').map((letter, index) => (
                <motion.span
                  key={index}
                  aria-hidden="true"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: 3, repeat: Infinity, delay: index * 0.1 }}
                  className={brush.className}
                >
                  {letter}
                </motion.span>
              ))}
            </h1>
          </div>
          <Layer name="table" />
          <div className="ct-post">
            <span className="ct-envelope-shadow" />
            <Layer name="envelope-back" />
            <div className="ct-slot">
              <div className="ct-letter gouache-paper" inert={locked}>
                <form ref={form} id="letter" className="ct-form" action={ADDRESS} method="POST" onSubmit={handleSubmit}>
                  <label htmlFor="letter-message">Dear Rain,</label>
                  <textarea id="letter-message" name="message" value={message} onChange={(e) => setMessage(e.target.value)} />
                  <label htmlFor="letter-email">My email address is:</label>
                  <input id="letter-email" type="text" inputMode="email" autoComplete="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  <span>Regards</span>
                </form>
              </div>
            </div>
            <Layer name="envelope-front" />
            <Layer name="envelope-flap" />
            <button type="submit" form="letter" className="ct-send" disabled={locked}>
              Send
            </button>
            <p className="ct-address">
              To: Rain
              <a href="mailto:rainryy@gmail.com">rainryy@gmail.com</a>
            </p>
          </div>
          <div className="ct-kiwi">
            <button type="button" aria-expanded={chirp} aria-label="Kiwi" onClick={() => setChirp((v) => !v)} onBlur={() => setChirp(false)}>
              <Drawing name="letter-kiwi" className="ct-kiwi-drawing" />
            </button>
            <p role="status" className="ct-chirp" hidden={!chirp}>
              {chirp && 'Doodled by Rain. Proudly flightless.'}
            </p>
          </div>
          <TeaThings post={phase !== 'sent'} />
          {phase === 'sent' && (
            <div ref={note} className="ct-sent" role="status" tabIndex={-1}>
              <strong className={brush.className}>On its way!</strong>
              <p>Tap the teapot or the milk jug, and move the cups around.</p>
              <button type="button" onClick={() => setPhase('returning')} className="gouache-button gouache-white">
                Write another
              </button>
            </div>
          )}
        </div>
        <p className="ct-foot">© {new Date().getFullYear()} Rain Ruan @ Chill Otters. All rights reserved.</p>
      </div>
    </div>
  )
}
