'use client'

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { brush } from '@/app/fonts'
import { entrance, play } from '@/components/kitchen/effects'
import Drawing from '@/components/gouache/drawing'
import Doodle from '@/components/doodles/doodle'
import { byId } from '@/components/doodles/doodles'
import { say } from '@/components/doodles/collection'
import { LightOnWall } from '@/components/room/wallLight'
import { checkLetter, LONGEST } from '@/lib/letters/check'
import TeaThings from './teaThings'
import { coffeeUnit } from './unit'
import useWriting from './useWriting'
import './coffee.css'

const art = (name) => `/paint/coffee/${name}.webp`

const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const POSTING = 2300 // the letter folded away, sealed and off: see coffee.css

/* eslint-disable @next/next/no-img-element */
const Layer = ({ name, className = '' }) => (
  <img src={art(name)} alt="" draggable={false} className={`ct-${name} ${className}`} />
)

// The room's light on this wall. As in the room, it falls where the portrait
// hangs (Rain's wish), so it goes by the painting's units, from the middle of
// the wall's foot.
// The drawn shapes fall between the portrait and the letter. On a phone there is
// no such place, and it stays the window.
const lightPlace = (W, H) => {
  const { tall, u, cut } = coffeeUnit(window.innerWidth, window.innerHeight)
  if (!tall) return { x: W / 2 - 660 * u, y: H - 392 * u, w: 640 * u, h: 368 * u, spot: { x: W / 2 - 184 * u, y: H - 138 * u, side: 215 * u } }
  return { x: W / 2 - 170 * u, y: H - (cut ? 196 : 288) * u, w: 250 * u, h: (cut ? 190 : 236) * u, spot: null }
}

const TROUBLE = {
  message: 'There is nothing in the letter yet.',
  email: 'Please check your email address.',
  many: 'That is a lot of letters for now. Please use the email address below.',
  failed: 'Your letter was not sent. Please try again, or use the email address below.',
}

// Gives the letter to the site to keep. Undefined when it is kept, otherwise
// which TROUBLE there was; only a clear yes counts as kept.
async function deliver(letter) {
  try {
    const answer = await fetch('/api/letter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(letter),
      signal: AbortSignal.timeout(12000),
    })
    const { success, error } = await answer.json()
    if (success !== true) return TROUBLE[error] ? error : 'failed'
  } catch {
    return 'failed'
  }
}

// Contact, at the coffee table. The letter waits in an envelope, comes up once
// the visitor has arrived, and goes back in to be posted. Then there is tea.
export default function CoffeeTable() {
  // sealed, open, posting, sent; and returning: sealed, for another letter
  const [phase, setPhase] = useState('sealed')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [trouble, setTrouble] = useState()
  const [waiting, setWaiting] = useState(false) // gone from the table, no answer yet
  const posted = useRef({}) // the last letter tried, so that it is kept only once
  const note = useRef(null)
  const scene = useRef(null)
  useWriting(scene)
  const timer = useRef(0)
  useEffect(() => entrance('enter-coffee'), [])

  useEffect(() => {
    let opening = 0
    const open = () => {
      // Come through the room, the page is still under the steam: wait for it.
      if (document.querySelector('.room-steam')) opening = setTimeout(open, 100)
      // Opened directly, it waits until the opening smoke has all but gone.
      else opening = setTimeout(() => setPhase('open'), still() ? 0 : document.querySelector('.opening-smoke') ? 1000 : 350)
    }
    open()
    return () => clearTimeout(opening)
  }, [])
  // back from another page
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
    const { message, email, fold } = Object.fromEntries(new FormData(e.currentTarget))
    const same = posted.current.message === message && posted.current.email === email
    const letter = same ? posted.current : { id: crypto.randomUUID(), message, email }
    const { error } = checkLetter(letter)
    setTrouble(error)
    if (error) play('tap')
    if (error) return e.currentTarget.elements[error]?.focus({ preventScroll: true })
    posted.current = letter
    document.activeElement?.blur()
    const delivering = deliver({ ...letter, fold })
    setPhase('posting')
    // as coffee.css has it: in, sealed, off, and Kiwi comes down
    if (still()) play('seal')
    else [['letter-in', 0], ['seal', 1.33], ['letter-off', 1.6], ['kiwi-drop', 1.97]].forEach(([name, after]) => play(name, { after }))
    await new Promise((done) => (timer.current = setTimeout(done, still() ? 0 : POSTING)))
    setWaiting(true)
    const problem = await delivering
    setWaiting(false)
    // not kept: the letter comes back, with everything still in it
    setTrouble(problem)
    if (!problem) setMessage('')
    setPhase(problem ? 'returning' : 'sent')
  }
  useEffect(() => {
    if (phase === 'open') play('letter-out', { after: still() ? 0 : 0.35 })
    if (phase === 'sent') note.current?.focus({ preventScroll: true })
    if (phase !== 'returning') return
    const opening = setTimeout(() => setPhase('open'), still() ? 0 : 450)
    return () => clearTimeout(opening)
  }, [phase])
  const locked = phase !== 'open'

  return (
    <div ref={scene} className="coffee-scene" data-phase={phase}>
      <div className="ct-wall">
        <LightOnWall place={lightPlace} />
        {/* the sheep's portrait; its words reach out of the frame */}
        <div className="ct-portrait">
          <Layer name="frame-back" />
          <Drawing name="sheep" className="ct-sheep" />
          <Layer name="frame" />
          <Drawing name="sheep" className="ct-sheep ct-sheep-words" />
          {/* the whole picture speaks, frame and all */}
          <button type="button" data-doodle="sheep" data-sound="say" className="ct-sheep-button" aria-label={byId.sheep.name} onClick={(e) => say('sheep', e.currentTarget.parentElement, e.detail === 0)} />
        </div>
        {/* the same light, over the portrait */}
        <div className="ct-lit">
          <LightOnWall place={lightPlace} />
        </div>
      </div>
      <div className="ct-floor" />
      <div className="ct-stage">
        <div className="ct-near" data-scene-grow>
          <Layer name="rug" />
          <div className="ct-chair">
            <Layer name="chair-back" />
            <Layer name="chair-front" />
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
                <form id="letter" className="ct-form" noValidate onSubmit={handleSubmit} onInput={() => play('scribble', { gap: 0.34, rate: 0.85 + Math.random() * 0.3 })}>
                  <label htmlFor="letter-message">Dear Rain,</label>
                  <textarea id="letter-message" name="message" maxLength={LONGEST} value={message} onChange={(e) => setMessage(e.target.value)} />
                  <label htmlFor="letter-email">My email address is:</label>
                  <input id="letter-email" type="text" inputMode="email" autoComplete="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  {/* only machines fill this in: see lib/letters/post.js */}
                  <input type="text" name="fold" className="ct-fold" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                  {trouble && !locked ? (
                    <p role="alert" className="ct-trouble">
                      {TROUBLE[trouble]}
                    </p>
                  ) : (
                    <span>Regards</span>
                  )}
                </form>
              </div>
            </div>
            <Layer name="envelope-front" />
            <Layer name="envelope-flap" />
            <button type="submit" form="letter" className="ct-send" data-sound="" disabled={locked}>
              Send
            </button>
            <p className="ct-address">
              To: Rain
              <a href="mailto:rainryy@gmail.com">rainryy@gmail.com</a>
            </p>
          </div>
          <div className="ct-kiwi">
            <button type="button" data-doodle="letter-kiwi" data-sound="chirp" aria-label={byId['letter-kiwi'].name} onClick={(e) => say('letter-kiwi', e.currentTarget, e.detail === 0)}>
              <Drawing name="letter-kiwi" className="ct-kiwi-drawing" />
            </button>
          </div>
          <Doodle id="cake" className="ct-cake" />
          <TeaThings post={phase !== 'sent'} />
          {waiting && (
            <div className="ct-sent" role="status">
              <strong className={brush.className}>Sending…</strong>
            </div>
          )}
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
