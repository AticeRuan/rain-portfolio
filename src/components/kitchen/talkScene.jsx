'use client'

import { useEffect, useState } from 'react'
import Drawing from '@/components/gouache/drawing'

// Behind "Let's talk": Rain's own drawings go by, served on blue plates. The
// clouds are studies after other people's work, so they never go on a plate.
// Each lane keeps one speed and one direction, so nothing in it ever bumps;
// which way it goes is drawn by lot on every visit.
// [name, how far along it starts (0 to 1), plate's width, what is on it]
const lanes = [
  ['top', 62, [
    ['perfume', 0.24, 270, [['orris', 128], ['strawberry', 78]]],
    ['cloud', 0.52],
    ['dessert', 0.82, 370, [['cedarwood', 128], ['pie', 88], ['icecream', 58]]],
  ]],
  ['middle', 84, [
    ['drinks', 0.28, 350, [['nashi', 122], ['watermelon', 82], ['drink', 58]]],
    ['cloud-sunset', 0.78],
  ]],
  ['bottom', 70, [
    ['van', 0.3, 330, [['campervan', 220]]],
    ['feast', 0.78, 480, [['cake', 118], ['mask-framed', 112], ['cherries', 64], ['pomegranate', 78]]],
  ]],
]
// 1 is to the right; never all three the same way
const ways = [[1, 0, 1], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 0], [0, 1, 1]]

const TalkScene = () => {
  const [way, setWay] = useState(ways[0])
  useEffect(() => setWay(ways[Math.floor(Math.random() * ways.length)]), [])
  return (
    <div className="talk-sky" aria-hidden="true">
      {lanes.map(([lane, time, things], l) =>
        things.map(([name, start, size, food]) => {
          const at = way[l] ? start : 1 - start
          return (
            <div
              key={name}
              className={`drifter drifter-${name} lane-${lane}`}
              style={{ '--w': size ?? 200, '--time': `${time}s`, '--delay': `${-time * at}s`, '--start': start, '--way': way[l] ? 'normal' : 'reverse' }}
            >
              {food ? (
                <>
                  <div className="plate-food">
                    {food.map(([item, w]) => (
                      <div key={item} style={{ '--w': w }}>
                        <Drawing name={item} />
                      </div>
                    ))}
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/paint/kitchen/dish.webp" alt="" loading="lazy" />
                </>
              ) : (
                <Drawing name={name} />
              )}
            </div>
          )
        }),
      )}
    </div>
  )
}

export default TalkScene
