'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { prepareTurn, turnTo } from './journey'
import { wayTo } from './roomLayout'
import { names } from './roomPicture'
import './signs.css'

const order = ['fridge', 'bench', 'recipe', 'pantry', 'coffee-table']
// what each of them really is, for the bubble
const pages = { bench: 'Home', pantry: 'Portfolio', fridge: 'Social links', recipe: 'Resume', 'coffee-table': 'Contact' }
const pictures = { bench: 'kitchen' }
const sceneOf = { '/': 'bench', '/contact': 'coffee-table', '/fridge': 'fridge', '/resume': 'recipe', '/portfolio': 'pantry' }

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

// Small paper bubbles that lead to the other scenes, each roughly on the side
// where that place stands in the Room, its tail pointing there, and apart from
// each other. A press turns the eye the way the tail points, straight to the other scene (turnTo in journey.js). Every scene has its own
// arrangement in signs.css. On a phone their names are only read out.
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
  // On the home page the discs leave the row at the top once the story begins,
  // and lie half behind the screen's edges.
  useEffect(() => {
    if (here !== 'bench') return
    const set = nav.current.dataset
    let still
    const move = () => {
      set.aside = window.scrollY > window.innerHeight * 0.12
      set.moving = true
      delete set.out
      clearTimeout(still)
      still = setTimeout(() => (set.moving = false), 260)
    }
    move()
    window.addEventListener('scroll', move, { passive: true })
    return () => {
      clearTimeout(still)
      window.removeEventListener('scroll', move)
    }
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
        <button key={id} type="button" className={`sign sign-${id}`} style={tails(here, id)} aria-label={`${names[id]}: ${pages[id]}`} onPointerEnter={(e) => {
            lean(e)
            prepareTurn(router, id)
          }} onFocus={lean} onClick={(e) => go(id, e.currentTarget)}>
          <Disc tail picture={`${pictures[id] ?? id}-${paper}`} say={pages[id]}>{names[id]}</Disc>
        </button>
      ))}
    </nav>
  )
}
