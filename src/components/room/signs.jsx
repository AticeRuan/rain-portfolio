'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { prepareTurn, turnTo } from './journey'
import { wayTo } from './roomLayout'
import { names, pages } from './roomPicture'
import LoopOfThread from './loopOfThread'
import { scenes } from './scenes'
import './signs.css'

// from left to right as they stand in the room
const order = ['fridge', 'bench', 'recipe', 'coffee-table', 'pantry']
const pictures = { bench: 'kitchen' }
const sceneOf = { '/': 'bench', '/contact': 'coffee-table', '/social': 'fridge', '/resume': 'recipe', '/portfolio': 'pantry' }

// `tail`: the disc is a bubble, with a small pointed tail of the same paper
export const Disc = ({ picture, say, tail, children }) => (
  <>
    <span className="sign-cut">
      {tail && (
        <span className="sign-tail">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <path d="M170 73Q200 80 233 103Q235 106 231 107Q204 113 172 125Z" />
          </svg>
        </span>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/paint/ways/${picture}.webp`} alt="" draggable={false} />
    </span>
    <span className="sign-words">{children}</span>
    <span className="sign-say" aria-hidden="true">{say}</span>
  </>
)

// Where the bubble has room: beside a disc at the screen's side, else below or
// above it, and never past the edge.
const lean = ({ currentTarget: disc }) => {
  const { left, right, top, bottom } = disc.getBoundingClientRect()
  const { innerWidth: W, innerHeight: H } = window
  const side = left < 100 ? 'left' : right > W - 100 ? 'right' : ''
  disc.dataset.edge = side
  disc.dataset.say = bottom > H - 100 ? 'above' : side && top > 100 ? 'beside' : top < H / 2 ? 'below' : 'above'
}

// The tail's turn, in both of the room's compositions (signs.css picks one)
const degrees = (from, to, mode) => {
  const [x, y] = wayTo(from, to, mode)
  return `${Math.round((Math.atan2(y, x) * 180) / Math.PI)}deg`
}
const tails = (from, to) => ({ '--wide': degrees(from, to, 'wide'), '--tall': degrees(from, to, 'tall') })

// Small paper bubbles that lead to the other scenes, in one line, each with its
// tail pointing to where that place stands in the Room. A press turns the eye the
// way the tail points, straight to the other scene (turnTo in journey.js). They
// are real links, so that search engines find the other pages. Where the line is
// on each page: signs.css. On a phone their names are only read out.
export default function Signs({ path }) {
  const router = useRouter()
  const here = sceneOf[path]
  // the other scenes' pages are small and fetched at once; their pictures when
  // this scene has settled, the home page having more of its own to fetch first
  useEffect(() => {
    if (!here) return
    order.forEach((id) => id !== here && prepareTurn(router, id, false))
    const later = setTimeout(() => order.forEach((id) => id !== here && prepareTurn(router, id)), here === 'bench' ? 6000 : 2500)
    return () => clearTimeout(later)
  }, [router, here])
  const nav = useRef(null)
  // whether the thread leads the row, and wants it drawn back (loopOfThread.jsx)
  const row = useRef({ led: false, aside: false, move() {} })
  // On the home page the row draws back over the top edge once the story begins:
  // where there is a thread round it, as soon as that is off its top.
  useEffect(() => {
    if (here !== 'bench') return
    const set = nav.current.dataset
    const move = () => {
      const { led, aside } = row.current
      set.aside = led ? aside : window.scrollY > window.innerHeight * 0.12
      delete set.out
    }
    row.current.move = move
    move()
    window.addEventListener('scroll', move, { passive: true })
    return () => window.removeEventListener('scroll', move)
  }, [here])
  if (!here) return null
  const go = (id, disc) => {
    // a finger first brings the tab out, then goes there
    const set = nav.current.dataset
    if (set.aside === 'true' && set.out !== id && window.matchMedia('(hover: none)').matches) set.out = id
    else turnTo(router, id, disc)
  }
  // on the fridge's own door the paper is mint
  const paper = here === 'fridge' ? 'mint' : 'honey'
  return (
    <nav ref={nav} className="signs" data-at={here} aria-label="Other places in the kitchen">
      {order.filter((id) => id !== here).map((id) => (
        <a key={id} href={scenes[id]?.href ?? '/'} draggable={false} className={`sign sign-${id}`} style={tails(here, id)} aria-label={`${names[id]}: ${pages[id]}`} onPointerEnter={(e) => {
            lean(e)
            prepareTurn(router, id)
          }} onFocus={lean} onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
            e.preventDefault()
            go(id, e.currentTarget)
          }}>
          <Disc tail picture={`${pictures[id] ?? id}-${paper}`} say={pages[id]}>{names[id]}</Disc>
        </a>
      ))}
      {/* last, for the discs are counted (signs.css) */}
      <LoopOfThread key={here} row={here === 'bench' ? row : null} />
    </nav>
  )
}
