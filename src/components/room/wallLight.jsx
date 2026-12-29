'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { lightSeconds, placeLight, roomLightAt } from './roomLight'
import './room.css'

// The light on every wall but the home page's, which follows the scrolling. The
// window fills the box given (px); the drawn shapes keep their proportions, in
// a square at `spot`: { x, y, side }, its middle and size (the box's own middle
// without one). `spot={null}` keeps to the window, where a wall has no room for
// more.
const SMALL = 150 // drawn small and enlarged, as in the kitchen: soft and cheap
export default function WallLight({ x = 0, y = 0, w, h, spot, seconds = lightSeconds }) {
  const light = useRef(null)
  const where = JSON.stringify(spot)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    const to = where && JSON.parse(where)
    let frame = 0
    let last = -Infinity
    let shown = null
    let every = 100
    // At rest it only creeps, and ten steps a second do; a change takes more.
    const draw = (now) => {
      frame = still.matches ? 0 : requestAnimationFrame(draw)
      if (now - last < every) return
      last = now
      const at = still.matches ? 0 : seconds(now)
      if (at === shown) return
      shown = at
      const el = light.current
      if (!el) return // the page is being left
      const l = roomLightAt(at, to === null)
      every = l.changing ? 30 : 100
      const p = placeLight(l, { x, y, w, h }, to)
      el.firstElementChild.setAttribute('d', l.d)
      el.style.transform = `translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) skewX(${l.skew.toFixed(3)}deg) scale(${p.w / SMALL},${p.h / SMALL})`
      el.style.opacity = l.alpha.toFixed(4)
      el.style.filter = `blur(${l.blur.toFixed(2)}px)`
    }
    const start = () => {
      cancelAnimationFrame(frame)
      last = -Infinity
      shown = null
      draw(performance.now())
    }
    start()
    still.addEventListener('change', start)
    return () => {
      cancelAnimationFrame(frame)
      still.removeEventListener('change', start)
    }
  }, [x, y, w, h, where, seconds])
  return (
    <svg ref={light} className="room-sunlight" viewBox="0 0 100 100" width={SMALL} height={SMALL} preserveAspectRatio="none" aria-hidden="true">
      <path fill="#fde58e" />
    </svg>
  )
}

// The same in a wall of any size: `place(width, height)` returns its props.
export function LightOnWall({ place }) {
  const wall = useRef(null)
  const [size, setSize] = useState(null)
  useLayoutEffect(() => {
    const measure = () => setSize([wall.current.offsetWidth, wall.current.offsetHeight])
    measure()
    const observe = new ResizeObserver(measure)
    observe.observe(wall.current)
    return () => observe.disconnect()
  }, [])
  return (
    <div ref={wall} className="room-light-wall" aria-hidden="true">
      {size && <WallLight {...place(...size)} seconds={pageSeconds} />}
    </div>
  )
}
export const pageSeconds = (now) => now / 1000
