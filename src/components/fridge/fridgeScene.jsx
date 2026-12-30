'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import RoomDoor from '../room/roomDoor'
import WallLight, { pageSeconds } from '../room/wallLight'
import { entrance } from '../kitchen/effects'
import { subscribe } from '../kitchen/sound'
import DoorThing, { swing } from './doorThing'
import { fridgeAt, fridges, LINE, lettersOn, links, penguin, towelLength } from './fridgeLayout'
import { loadMagnetSounds } from './magnetSound'
import { byId } from '../doodles/doodles'
import { hush, say } from '../doodles/collection'
import '../kitchen/kitchen.css' // the menu's speaker is dressed there
import './fridge.css'

/* eslint-disable @next/next/no-img-element */
const Paint = ({ src, ...rest }) => <img src={src} alt="" draggable={false} {...rest} />

function Note({ link, ...hang }) {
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
      {magnet.doodle ? (
        <button type="button" className="fridge-magnet" style={box} data-doodle={magnet.doodle} data-sound="say" aria-label={byId[magnet.doodle].name} onClick={(e) => say(magnet.doodle, e.currentTarget, e.detail === 0)}>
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

export default function FridgeScene() {
  const scene = useRef(null)
  const visible = useRef(null)
  const [size, setSize] = useState(null)

  useLayoutEffect(() => {
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = visible.current
      const full = scene.current.offsetHeight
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

  useEffect(() => entrance('enter-fridge'), [])
  useEffect(() => {
    loadMagnetSounds()
    // a listener of its own: a second copy of the page, leaving, must not take it along
    return subscribe(() => loadMagnetSounds())
  }, [])

  const { width: W, height: H, full } = size ?? { width: 1440, height: 900, full: 900 }
  const place = fridgeAt(W, H, full)
  const { mode, k, x, y } = place
  const f = fridges[mode]
  const tall = mode === 'tall'
  // the drawn shapes on the wall beside the fridge, where that is wide enough
  const spot = !tall && x > 250 ? { x: x / 2, y: H * 0.46, side: Math.min(x * 0.72, H * 0.46) } : null
  const hang = { place, height: tall ? H - LINE : H, onLift: hush }

  return (
    <>
      <main ref={scene} className="fridge-scene" data-mode={mode} style={size ? undefined : { visibility: 'hidden' }}>
        <div ref={visible} className="fridge-visible" aria-hidden="true" />
        <div className="fridge-wall" aria-hidden="true" />
        <WallLight seconds={pageSeconds} spot={spot} x={W * (tall ? 0.2 : 0.16)} y={H * (tall ? 0.05 : 0.1)} w={W * (tall ? 1 : 0.96)} h={H * (tall ? 0.4 : 0.86)} />
        <div className="fridge-grow" data-scene-grow>
          <div className="fridge-cast" style={{ left: x + f.w * k * 0.2, top: y + 40 * k, width: f.w * k * 0.86, height: f.h * k }} />
          <div className="fridge-body" style={{ width: f.w, height: f.h, transform: `translate(${x}px,${y}px) scale(${k})` }}>
            <Paint src={`/paint/fridge/fridge-${mode}.webp`} className="fridge-doors" />
            {tall ? (
              <div className="fridge-towel" style={{ left: f.towel.x, top: f.towel.y, width: f.towel.w, height: towelLength(place, H - LINE) }} />
            ) : (
              <Paint src="/paint/fridge/towel.webp" className="fridge-towel" style={{ left: f.towel.x, top: f.towel.y, width: f.towel.w }} />
            )}
            <h1 className="sr-only">Stick around</h1>
            <nav aria-label="Social links">
              {links.map((link, i) => {
                const [left, top, turn] = f.at[i]
                return <Note key={link.id} link={link} x={left} y={top} turn={turn} scale={f.k} {...hang} />
              })}
            </nav>
            <DoorThing id="penguin" className="fridge-penguin" x={f.penguin.x} y={f.penguin.y} turn={f.penguin.turn} w={f.penguin.w} h={f.penguin.w * penguin.ratio} {...hang}>
              <button type="button" className="fridge-magnet" data-doodle="penguin" data-sound="say" aria-label={byId.penguin.name} onClick={(e) => say('penguin', e.currentTarget, e.detail === 0)}>
                <Paint src={penguin.src} />
              </button>
            </DoorThing>
            {lettersOn(f).map(({ src, ...letter }, i) => (
              <DoorThing key={src} id={`letter-${i}`} className="fridge-letter" small aria-hidden="true" {...letter} {...hang}>
                <Paint src={src} />
              </DoorThing>
            ))}
          </div>
        </div>
      </main>
      <RoomDoor from="fridge" />
    </>
  )
}
