'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { brush } from '@/app/fonts'
import Drawing from '@/components/gouache/drawing'
import { roomLightAt } from '@/components/room/roomLight'
import './coffee.css'

const art = (name) => `/paint/coffee/${name}.webp`
export const coffeeArt = [
  'table', 'rug', 'chair-back', 'chair-front', 'sheep-body', 'sheep-front', 'frame', 'frame-back', 'envelope-back', 'envelope-front', 'envelope-flap',
  'seal', 'cup', 'cup-guest', 'teapot', 'biscuits', 'steam-a', 'steam-b',
].map(art)

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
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

// Contact, at the coffee table. The letter waits in an envelope, comes up once
// the visitor has arrived (`arrived`), and goes back in to be posted.
// `framed` hangs the sheep on the wall instead of seating it (Rain to choose).
// `post` sends the form; without it the form goes to its own address.
export default function CoffeeTable({ arrived = true, post, framed = false }) {
  // sealed, open, posting, posted
  const [phase, setPhase] = useState('sealed')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [chirp, setChirp] = useState(false)
  const form = useRef(null)
  const timer = useRef(0)

  useEffect(() => {
    if (!arrived) return
    const opening = setTimeout(() => setPhase('open'), still() ? 0 : 350)
    return () => clearTimeout(opening)
  }, [arrived])
  // back from the page that confirms the letter: it is open again
  useEffect(() => {
    const back = (e) => e.persisted && setPhase('open')
    window.addEventListener('pageshow', back)
    return () => {
      window.removeEventListener('pageshow', back)
      clearTimeout(timer.current)
    }
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (phase !== 'open') return
    document.activeElement?.blur()
    setPhase('posting')
    timer.current = setTimeout(() => {
      if (post) {
        post(new FormData(form.current))
        setPhase('posted')
      } else form.current.submit()
    }, still() ? 0 : POSTING)
  }
  const again = () => {
    setMessage('')
    setPhase('sealed')
    timer.current = setTimeout(() => setPhase('open'), 500)
  }
  const locked = phase !== 'open'

  return (
    <div className={framed ? 'coffee-scene ct-framed' : 'coffee-scene'} data-phase={phase}>
      <div className="ct-wall">
        <Sunlight />
      </div>
      <div className="ct-floor" />
      <div className="ct-stage">
        <div className="ct-near">
          <Layer name="rug" />
          <div className="ct-chair">
            <Layer name="chair-back" />
            {/* the drawing ends at the shoulders: the body is painted to it */}
            {!framed && <Layer name="sheep-body" />}
            {!framed && <Drawing name="sheep" className="ct-sheep" />}
            <Layer name="chair-front" />
            {!framed && <Layer name="sheep-front" />}
            {/* its words again, in front of the chair */}
            {!framed && <Drawing name="sheep" className="ct-sheep ct-sheep-words" />}
          </div>
          {framed && (
            <div className="ct-portrait">
              <Layer name="frame-back" />
              <Drawing name="sheep" className="ct-sheep" />
              <Layer name="frame" />
              <Drawing name="sheep" className="ct-sheep ct-sheep-words" />
            </div>
          )}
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
          <p className="ct-invite">Pull up a chair, the tea is still hot.</p>
          <Layer name="table" />
          <Layer name="teapot" />
          <Layer name="biscuits" />
          <div className="ct-post">
            <span className="ct-envelope-shadow" />
            <Layer name="envelope-back" />
            <div className="ct-slot">
              <div className="ct-letter gouache-paper" inert={locked}>
                <form ref={form} id="letter" className="ct-form" action="https://formsubmit.co/rainryy@gmail.com" method="POST" onSubmit={handleSubmit}>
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
          <div className="ct-tea">
            <Layer name="steam-a" />
            <Layer name="steam-b" />
            <Layer name="cup" />
          </div>
          {framed && <Layer name="cup-guest" />}
          {phase === 'posted' && (
            <div className="ct-sent" role="status">
              <strong className={brush.className}>On its way!</strong>
              <button type="button" onClick={again} className="gouache-button gouache-white">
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
