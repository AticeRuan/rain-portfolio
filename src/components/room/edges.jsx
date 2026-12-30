'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import './edges.css'

// What an iPhone's Safari shows behind its own bars. Since iOS 26 it ignores
// theme-color there and never draws a painting: it takes the background colour of
// a fixed element, over 10px high and as wide as the screen, that lies 4px from
// the edge (WebKit, LocalFrameView::fixedContainerEdges), and else the root's.
// These two strips are that element, with the colour each scene's painting has
// at its upper and lower edge. They paint nothing themselves (edges.css).
const wood = '#ddb57d'
const scenes = {
  '/': ['#f9d565', '#8bc2b0'],
  '/portfolio': ['#f8dc85', wood],
  '/social': ['#f9dc80', '#f4c23a'], // the wall's yellow, not the fridge's blue (Rain's wish)
  '/contact': ['#f9cb45', '#e6c593'],
  '/resume': ['#f9d870', '#f0b92c'],
}
const wall = ['#f9d565', '#f4c23a']
export const roomEdges = ['#f7c941', wood]

// Whatever lies over a scene, such as the room, may name its own for a while.
let over = null
const listeners = new Set()
export function coverEdges(colours) {
  over = colours
  listeners.forEach((listener) => listener())
}
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// The home page's story has a counter at the bottom, or only the wall.
const counterBelow = () =>
  [...document.querySelectorAll('.kitchen-set .counter-front, .kitchen-desk .desk-top')].some((el) => {
    const r = el.getBoundingClientRect()
    return r.height && r.top < window.innerHeight - 20 && r.right > 0 && r.left < window.innerWidth && getComputedStyle(el).visibility !== 'hidden'
  })

export default function Edges() {
  const path = usePathname()
  const covered = useSyncExternalStore(subscribe, () => over, () => null)
  const [counter, setCounter] = useState(true)
  useEffect(() => {
    if (path !== '/') return
    let wait
    const look = () => {
      wait ??= setTimeout(() => {
        wait = undefined
        setCounter(counterBelow())
      }, 200)
    }
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => {
      clearTimeout(wait)
      window.removeEventListener('scroll', look)
    }
  }, [path])
  const [top, bottom] = covered ?? (path === '/' && !counter ? wall : (scenes[path.startsWith('/portfolio/') ? '/portfolio' : path] ?? wall))
  return (
    <>
      <div className="edge edge-top" aria-hidden="true" style={{ backgroundColor: top }} />
      <div className="edge edge-bottom" aria-hidden="true" style={{ backgroundColor: bottom }} />
    </>
  )
}
