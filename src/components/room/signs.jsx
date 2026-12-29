'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { goThrough } from './journey'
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
// where that place stands in the Room, and apart from each other. A press is the
// usual way there: into the Room, then in on the piece. Every scene has its own
// arrangement in signs.css. On a phone their names are only read out.
export default function Signs({ path }) {
  const router = useRouter()
  const here = sceneOf[path]
  useEffect(() => {
    if (here !== 'bench') router.prefetch('/')
  }, [router, here])
  if (!here) return null
  // on the fridge's own door the paper is mint
  const paper = here === 'fridge' ? 'mint' : 'honey'
  return (
    <nav className="signs" data-at={here} aria-label="Other places in the kitchen">
      {order.filter((id) => id !== here).map((id) => (
        <button key={id} type="button" className={`sign sign-${id}`} aria-label={names[id]} onClick={() => goThrough(router, here, id)}>
          <Disc picture={`${pictures[id] ?? id}-${paper}`}>{names[id]}</Disc>
        </button>
      ))}
    </nav>
  )
}
