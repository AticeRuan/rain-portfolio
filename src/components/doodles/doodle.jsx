'use client'

import Drawing from '../gouache/drawing'
import { byId } from './doodles'
import { say } from './collection'

// One of Rain's drawings, standing still until it is pointed at or gives a hint; a click or a
// tap and it speaks. Other props go on the button (a place, a stage name).
export default function Doodle({ id, className = '', ...rest }) {
  return (
    <button type="button" data-doodle={id} data-sound="say" aria-label={byId[id].name} className={`doodle ${className}`} onClick={(e) => say(id, e.currentTarget, e.detail === 0)} {...rest}>
      <Drawing name={id} />
    </button>
  )
}
