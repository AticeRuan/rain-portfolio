import Image from 'next/image'
import { useState } from 'react'

// Two pictures of the same thing, one over the other, with a line to pull from
// side to side. It is a slider, so arrow keys and screen readers work as well.
export default function Compare({ before, after, from, to, alt }) {
  const [at, setAt] = useState(50)
  const picture = { width: 1440, height: 810, sizes: '(max-width: 767px) 94vw, 62vw' }
  return (
    <div className="compare" style={{ '--at': `${at}%` }}>
      <Image src={after} alt={alt ?? ''} {...picture} />
      <Image src={before} alt="" className="before" {...picture} />
      <b className="from">{from}</b><b className="to">{to}</b>
      <input type="range" min="0" max="100" value={at} onChange={(e) => setAt(+e.target.value)} aria-label={`Compare ${from} with ${to}`} aria-valuetext={`${at}% ${from}`} />
      <i aria-hidden="true"><svg viewBox="0 0 34 20"><path d="M11 3 4 10l7 7M23 3l7 7-7 7" /></svg></i>
    </div>
  )
}
