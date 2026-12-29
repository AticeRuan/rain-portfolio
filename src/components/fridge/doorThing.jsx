'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { onDoor } from './fridgeLayout'
import { playMagnet } from './magnetSound'

// Where the visitor has put things, for each of the two paintings. It lasts as
// long as the visit, so a trip to the room and back changes nothing.
const put = { wide: {}, tall: {} }
let highest = 1

export function swing(el) {
  if (!el) return
  el.removeAttribute('data-swing')
  void el.offsetWidth // start again from the beginning
  el.setAttribute('data-swing', '')
}

// Something that hangs on the door and can be hung elsewhere. A press that
// hardly moves is still a click, so links open as ever.
//   x, y  the corner of what shows; w, h  its own size, drawn at `scale`
export default function DoorThing({ id, className, place, height, x, y, w, h, turn, scale = 1, small = false, onLift, children, ...rest }) {
  const box = useRef(null)
  const hold = useRef(null) // while a pointer is down
  const carried = useRef(false) // it was moved: the click that follows is no click
  const [, redraw] = useState(0)
  const moved = put[place.mode][id]
  const spot = onDoor(moved ?? { x, y }, w * scale, h * scale, place, height)

  const letGo = useCallback(() => {
    const held = hold.current
    if (!held) return null
    hold.current = null
    clearTimeout(held.quiet)
    held.scrape?.stop()
    window.removeEventListener('pointermove', held.move)
    window.removeEventListener('pointerup', held.end)
    window.removeEventListener('pointercancel', held.end)
    box.current?.removeAttribute('data-held')
    box.current?.style.removeProperty('--lean')
    return held
  }, [])
  useEffect(() => () => void letGo(), [letGo])

  const pick = (e) => {
    if (hold.current || e.button) return
    carried.current = false
    const rate = small ? 1.28 : 1
    const from = { x: e.clientX, y: e.clientY }
    const last = { ...from, at: e.timeStamp }
    const held = { id: e.pointerId, lean: 0, scrape: null, quiet: 0 }
    held.move = (m) => {
      if (m.pointerId !== held.id) return
      const el = box.current
      if (!carried.current) {
        if (Math.hypot(m.clientX - from.x, m.clientY - from.y) < 6) return
        carried.current = true
        el.removeAttribute('data-swing')
        el.setAttribute('data-held', '')
        highest += 1
        onLift?.()
        playMagnet('lift', { rate: rate * (0.95 + Math.random() * 0.1), level: 0.69 })
        held.scrape = playMagnet('slide', { loop: true, level: 0, rate })
      }
      const next = { x: spot.x + (m.clientX - from.x) / place.k, y: spot.y + (m.clientY - from.y) / place.k }
      put[place.mode][id] = { ...onDoor(next, w * scale, h * scale, place, height), z: highest }
      redraw((n) => n + 1)
      // it leans the way it is going, and scrapes as fast as it goes
      const ms = Math.max(1, m.timeStamp - last.at)
      const along = (m.clientX - last.x) / ms
      const speed = Math.hypot(m.clientX - last.x, m.clientY - last.y) / ms
      held.lean += (Math.max(-9, Math.min(9, along * 7)) - held.lean) * 0.3
      el.style.setProperty('--lean', `${held.lean.toFixed(1)}deg`)
      held.scrape?.level(Math.min(0.21, speed * 0.14))
      Object.assign(last, { x: m.clientX, y: m.clientY, at: m.timeStamp })
      clearTimeout(held.quiet)
      held.quiet = setTimeout(() => {
        held.scrape?.level(0)
        el.style.setProperty('--lean', '0deg')
      }, 90)
    }
    held.end = (u) => {
      if (u.pointerId !== held.id) return
      letGo()
      if (!carried.current) return
      playMagnet('stick', { rate: rate * (0.96 + Math.random() * 0.08), level: small ? 0.38 : 0.47 })
      if (!small) swing(box.current)
    }
    hold.current = held
    // on the window: a quick hand is off the paper before it has moved
    window.addEventListener('pointermove', held.move)
    window.addEventListener('pointerup', held.end)
    window.addEventListener('pointercancel', held.end)
  }

  return (
    <div
      ref={box}
      data-thing={id}
      className={`fridge-thing ${className}`}
      style={{
        // it turns and is scaled about its middle: allow for what that takes off
        left: spot.x - (w * (1 - scale)) / 2,
        top: spot.y - (h * (1 - scale)) / 2,
        width: w,
        height: h,
        zIndex: moved?.z ?? 1,
        transform: `rotate(${turn}deg) scale(${scale})`,
      }}
      onPointerDown={pick}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (carried.current) {
          e.preventDefault()
          e.stopPropagation()
        }
        carried.current = false
      }}
      {...rest}
    >
      <div className="fridge-lift">{children}</div>
    </div>
  )
}
