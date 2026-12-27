import React from 'react'
import Drawing from './drawing'

// Everything that drifts across the "Let's talk" screen: clouds in their own
// lanes, and shelves carrying the food. Each one leaves on one side and comes
// back in from the other. `time` is one crossing in seconds, `start` is how far
// along it already is, from 0 to 1.
const clouds = [
  { name: 'cloud', lane: 'top', size: 1, time: 46, start: 0.12 },
  { name: 'cloud-sunset', lane: 'top', size: 0.7, time: 46, start: 0.62 },
  { name: 'cloud-sunset', lane: 'middle', size: 1, time: 64, start: 0.8 },
  { name: 'cloud', lane: 'middle', size: 0.62, time: 64, start: 0.3 },
  { name: 'cloud', lane: 'low', size: 0.8, time: 82, start: 0.24 },
  { name: 'cloud-sunset', lane: 'low', size: 0.55, time: 82, start: 0.74 },
]
// the shelves share one lane, so they keep one speed and never bump
const shelves = [
  {
    start: 0.22,
    items: [
      ['pie', 92],
      ['icecream', 62],
      ['cake', 124],
    ],
  },
  {
    start: 0.55,
    items: [
      ['watermelon', 86],
      ['cherries', 66],
      ['pomegranate', 80],
      ['drink', 60],
    ],
  },
  {
    start: 0.88,
    items: [
      ['orris', 124],
      ['mask', 62],
      ['strawberry', 84],
    ],
  },
]

const drift = (time, start) => ({
  '--time': `${time}s`,
  '--delay': `${-time * start}s`,
  '--start': start,
})

const SkyScene = () => {
  return (
    <div className="talk-sky" aria-hidden="true">
      {clouds.map(({ name, lane, size, time, start }) => (
        <div
          key={`${name}-${lane}`}
          className={`drifter sky-cloud sky-${lane}`}
          style={{ ...drift(time, start), '--size': size }}
        >
          <Drawing name={name} />
        </div>
      ))}
      {shelves.map(({ start, items }) => (
        <div
          key={start}
          className="drifter sky-shelf"
          style={drift(38, start)}
        >
          <div className="sky-shelf-items">
            {items.map(([name, width]) => (
              <div key={name} style={{ '--w': `${width}px` }}>
                <Drawing name={name} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default SkyScene
