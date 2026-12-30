import { useCallback, useState } from 'react'
import './cooking.css'

// What stands where a picture will be: a small pot, its lid dancing on the
// steam. It is only seen when a picture takes its time (cooking.css).
export const Cooking = () => <span className="cooking" aria-hidden="true"><span /></span>

// Whether a picture is there: [here, what its <img> needs]. One that was there
// before React looked, or that failed, counts as well, so no pot cooks forever.
// One that comes later is served gently.
export function useCooked() {
  const [here, setHere] = useState(false)
  const done = useCallback(() => setHere('late'), [])
  const ref = useCallback((el) => { if (el?.complete && el.currentSrc) setHere((was) => was || 'there') }, [])
  return [here, { ref, 'data-cooked': here || undefined, onLoad: done, onError: done }]
}
