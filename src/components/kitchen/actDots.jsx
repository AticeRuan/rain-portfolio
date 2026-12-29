'use client'
import { brush } from '@/app/fonts'
import { acts } from './timeline'

// Three dots at the side of the story, one for each act. The one being watched
// is red; choosing another goes straight to its finished picture. With a mouse
// or the keyboard they open into the names of the acts.
const ActDots = ({ act, go, prepare }) => (
  <nav className="act-dots" aria-label="Parts of the story" onPointerEnter={prepare} onFocus={prepare}>
    {acts.map(({ name }, i) => (
      <button key={name} type="button" aria-label={name} aria-current={i === act ? 'step' : undefined} onClick={() => go(i)}>
        <span className={`act-name ${brush.className}`} aria-hidden="true">
          {name}
        </span>
      </button>
    ))}
  </nav>
)

export default ActDots
