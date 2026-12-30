'use client'
import { useEffect, useState } from 'react'
import { billows, steamArt } from './steam'
import './openingSmoke.css'

// A page opened without the steam of a scene change, such as the first one of a
// visit, starts under the same painted smoke. It is in the page the server
// sends, so nothing shows before it, and lifts as soon as the page is alive.
// All its movements are in the CSS; should no script ever run, it goes by itself.
export const LIFT = 1400 // ms, the same as --lift there
const wide = billows(1.6, 1)
const tall = billows(0.5, 1)
const share = (n) => Math.round(n * 1000) / 10
const spots = wide.map((puff, i) => ({
  '--x': share(puff.x / 1.6),
  '--y': share(puff.y),
  '--tx': share(tall[i].x / 0.5),
  '--ty': share(tall[i].y),
  '--out': puff.out.toFixed(2),
  '--tout': tall[i].out.toFixed(2),
  '--spin': `${puff.spin}deg`,
}))
// Drawn large and soft: a small copy will do, and is there with the page.
const small = steamArt.map((src) => src.replace('.webp', '-small.webp'))

export default function OpeningSmoke() {
  const [state, setState] = useState('down')
  useEffect(() => {
    setState('lifting')
    const over = setTimeout(() => setState('gone'), LIFT + 100)
    return () => clearTimeout(over)
  }, [])
  if (state === 'gone') return null
  return (
    <div className="opening-smoke" data-lifting={state === 'lifting' || undefined} aria-hidden="true">
      <div className="opening-wash" />
      {spots.map((style, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={small[i % 3]} alt="" draggable={false} fetchPriority="high" decoding="sync" style={style} />
      ))}
    </div>
  )
}
