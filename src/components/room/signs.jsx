'use client'

import { useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { turnTo } from './journey'
import { names } from './roomPicture'
import './signs.css'

const order = ['fridge', 'bench', 'recipe', 'pantry', 'coffee-table']
const pictures = { bench: 'kitchen' }
const sceneOf = { '/': 'bench', '/contact': 'coffee-table', '/fridge': 'fridge', '/resume': 'recipe', '/portfolio': 'pantry' }

export const Disc = ({ picture, children }) => (
  <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/paint/ways/${picture}.webp`} alt="" draggable={false} />
    <span className="sign-words">{children}</span>
  </>
)

// Small paper discs that lead to the other scenes, each roughly on the side
// where that place stands in the Room, and apart from each other. A press turns
// the eye that way, straight to the other scene (turnTo in journey.js). Every scene has its own
// arrangement in signs.css. On a phone their names are only read out.
export default function Signs({ path }) {
  const router = useRouter()
  const here = sceneOf[path]
  useEffect(() => {
    if (here !== 'bench') router.prefetch('/')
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
        <button key={id} type="button" className={`sign sign-${id}`} aria-label={names[id]} onClick={(e) => go(id, e.currentTarget)}>
          <Disc picture={`${pictures[id] ?? id}-${paper}`}>{names[id]}</Disc>
        </button>
      ))}
    </nav>
  )
}
