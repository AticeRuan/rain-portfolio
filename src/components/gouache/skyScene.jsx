import React from 'react'
import Drawing from './drawing'

// Everything that drifts across the "Let's talk" screen, in three lanes. Each
// lane holds two things half a crossing apart and keeps one speed, so they
// never bump. They leave on one side and come back in from the other.
// `time` is one crossing in seconds, `start` is how far along it begins, 0 to 1.
const lanes = [
  {
    lane: 'top',
    time: 48,
    drifters: [
      {
        start: 0.24,
        tray: [
          ['orris', 128],
          ['strawberry', 78],
        ],
      },
      { start: 0.74, cloud: 'cloud' },
    ],
  },
  {
    lane: 'middle',
    time: 66,
    drifters: [
      { start: 0.12, cloud: 'cloud-sunset' },
      {
        start: 0.62,
        tray: [
          ['cedarwood', 128],
          ['pie', 88],
          ['icecream', 58],
        ],
      },
    ],
  },
  {
    lane: 'bottom',
    time: 40,
    drifters: [
      {
        start: 0.36,
        tray: [
          ['nashi', 122],
          ['watermelon', 82],
          ['drink', 58],
        ],
      },
      {
        start: 0.86,
        tray: [
          ['cake', 118],
          ['mask-framed', 112],
          ['cherries', 64],
          ['pomegranate', 78],
        ],
      },
    ],
  },
]

const SkyScene = () => {
  return (
    <div className="talk-sky" aria-hidden="true">
      {lanes.map(({ lane, time, drifters }) =>
        drifters.map(({ start, cloud, tray }) => (
          <div
            key={`${lane}-${start}`}
            className={`drifter sky-${lane} ${cloud ? 'sky-cloud' : 'sky-shelf'}`}
            style={{
              '--time': `${time}s`,
              '--delay': `${-time * start}s`,
              '--start': start,
            }}
          >
            {cloud ? (
              <Drawing name={cloud} />
            ) : (
              <div className="sky-shelf-items">
                {tray.map(([name, width]) => (
                  <div key={name} style={{ '--w': `${width}px` }}>
                    <Drawing name={name} />
                  </div>
                ))}
              </div>
            )}
          </div>
        )),
      )}
    </div>
  )
}

export default SkyScene
