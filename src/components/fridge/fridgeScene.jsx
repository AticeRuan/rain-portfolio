'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import RoomDoor from '../room/roomDoor'
import { roomLightAt } from '../room/roomLight'
import { subscribe } from '../kitchen/sound'
import DoorThing, { swing } from './doorThing'
import { fridgeAt, fridges, lettersOn, links } from './fridgeLayout'
import { loadMagnetSounds } from './magnetSound'
import '../kitchen/kitchen.css' // the menu's speaker is dressed there
import './fridge.css'

/* eslint-disable @next/next/no-img-element */
const Paint = ({ src, ...rest }) => <img src={src} alt="" draggable={false} {...rest} />

// The room's window light, falling on the wall behind the fridge.
const SMALL = 150 // drawn small and enlarged: soft and cheap
function Sunlight({ x, y, w, h }) {
  const light = useRef(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const draw = () => {
      const l = roomLightAt(still.matches ? 0 : performance.now() / 1000)
      if (!light.current) return // the page is being left
      const { style, firstElementChild } = light.current
      firstElementChild.setAttribute('d', l.d)
      style.transform = `translate(${(x + l.x * w).toFixed(2)}px,${(y + l.y * h).toFixed(2)}px) skewX(${l.skew.toFixed(3)}deg) scale(${w / SMALL},${h / SMALL})`
      style.opacity = l.alpha.toFixed(4)
      style.filter = `blur(${l.blur.toFixed(2)}px)`
    }
    draw()
    const timer = setInterval(draw, 100)
    return () => clearInterval(timer)
  }, [x, y, w, h])
  return (
    <svg ref={light} className="fridge-sunlight" viewBox="0 0 100 100" width={SMALL} height={SMALL} preserveAspectRatio="none" aria-hidden="true">
      <path fill="#fde58e" />
    </svg>
  )
}

function Note({ link, onSay, ...hang }) {
  const { id, name, note, href, size, label, magnet } = link
  const [left, top, width, height] = magnet.box
  const box = { left, top, width, height }
  return (
    <DoorThing id={id} className={`fridge-note fridge-${id}`} w={size[0]} h={size[1]} {...hang}>
      <a className="fridge-paper" href={href} draggable={false} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
        {id === 'email' && <Paint src="/paint/fridge/a-email-letter.webp" className="fridge-letter-inside" />}
        <Paint src={`/paint/fridge/a-${id}.webp`} />
        <span className="fridge-label" style={{ left: label[0], top: label[1], width: label[2] }}>
          {name}
          {note && <small>{note}</small>}
        </span>
      </a>
      {magnet.says ? (
        <button type="button" className="fridge-magnet" style={box} aria-label={magnet.name} onClick={(e) => onSay(e.currentTarget, magnet.says)}>
          <Paint src={magnet.src} />
        </button>
      ) : (
        <span className="fridge-magnet" style={box}>
          <Paint src={magnet.src} />
        </span>
      )}
    </DoorThing>
  )
}

// What a drawing says, above it where there is room.
function Bubble({ words, at }) {
  const box = useRef(null)
  useLayoutEffect(() => {
    const el = box.current
    const { offsetWidth: w, offsetHeight: h } = el
    const middle = at.left + at.width / 2
    const left = Math.max(10, Math.min(window.innerWidth - w - 10, middle - w / 2))
    const above = at.top - h - 12 > 84 // clear of the menu
    el.toggleAttribute('data-above', above)
    el.style.left = `${left}px`
    el.style.top = `${above ? at.top - h - 12 : Math.min(window.innerHeight - h - 10, at.bottom + 10)}px`
    el.style.setProperty('--tail', `${middle - left}px`)
  }, [at, words])
  return (
    <p ref={box} className="fridge-say">
      {words}
    </p>
  )
}

export default function FridgeScene() {
  const scene = useRef(null)
  const visible = useRef(null)
  const [size, setSize] = useState(null)
  const [said, setSaid] = useState(null)

  useLayoutEffect(() => {
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = visible.current
      const full = scene.current.offsetHeight
      setSaid(null)
      if (width && height) setSize((old) => (old?.width === width && old.height === height && old.full === full ? old : { width, height, full }))
    }
    measure()
    const observe = new ResizeObserver(measure)
    observe.observe(visible.current)
    observe.observe(scene.current)
    return () => observe.disconnect()
  }, [])

  // everything sways once as the camera comes to rest: it can be touched
  useEffect(() => {
    const timers = []
    timers.push(
      setTimeout(() => {
        scene.current?.querySelectorAll('.fridge-thing').forEach((el, i) => timers.push(setTimeout(() => swing(el), i * 60)))
      }, 1200)
    )
    return () => timers.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    loadMagnetSounds()
    // a listener of its own: a second copy of the page, leaving, must not take it along
    return subscribe(() => loadMagnetSounds())
  }, [])

  useEffect(() => {
    if (!said) return
    const hush = (e) => {
      if (e.type !== 'keydown' || e.key === 'Escape') setSaid(null)
    }
    const timer = setTimeout(() => setSaid(null), 4200)
    window.addEventListener('pointerdown', hush)
    window.addEventListener('keydown', hush)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', hush)
      window.removeEventListener('keydown', hush)
    }
  }, [said])

  const { width: W, height: H, full } = size ?? { width: 1440, height: 900, full: 900 }
  const place = fridgeAt(W, H, full)
  const { mode, k, x, y } = place
  const f = fridges[mode]
  const tall = mode === 'tall'
  const hang = { place, height: H, onLift: () => setSaid(null) }

  return (
    <>
      <main ref={scene} className="fridge-scene" data-mode={mode} style={size ? undefined : { visibility: 'hidden' }}>
        <div ref={visible} className="fridge-visible" aria-hidden="true" />
        <Sunlight x={W * (tall ? 0.2 : 0.16)} y={H * (tall ? 0.05 : 0.1)} w={W * (tall ? 1 : 0.96)} h={H * (tall ? 0.4 : 0.86)} />
        <div className="fridge-grow" data-scene-grow>
          <div className="fridge-cast" style={{ left: x + f.w * k * 0.2, top: y + 40 * k, width: f.w * k * 0.86, height: f.h * k }} />
          <div className="fridge-body" style={{ width: f.w, height: f.h, transform: `translate(${x}px,${y}px) scale(${k})` }}>
            <Paint src={`/paint/fridge/fridge-${mode}.webp`} className="fridge-doors" />
            <Paint src="/paint/fridge/towel.webp" className="fridge-towel" style={{ left: f.towel.x, top: f.towel.y, width: f.towel.w }} />
            <h1 className="sr-only">Stick around</h1>
            <nav aria-label="Social links">
              {links.map((link, i) => {
                const [left, top, turn] = f.at[i]
                return <Note key={link.id} link={link} x={left} y={top} turn={turn} scale={f.k} onSay={(el, words) => setSaid({ words, at: el.getBoundingClientRect() })} {...hang} />
              })}
            </nav>
            {lettersOn(f).map(({ src, ...letter }, i) => (
              <DoorThing key={src} id={`letter-${i}`} className="fridge-letter" small aria-hidden="true" {...letter} {...hang}>
                <Paint src={src} />
              </DoorThing>
            ))}
          </div>
        </div>
      </main>
      <div role="status">{said && <Bubble {...said} />}</div>
      <RoomDoor from="fridge" />
    </>
  )
}
