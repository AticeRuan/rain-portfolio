'use client'

import { useEffect, useRef, useState } from 'react'
import { brush } from '@/app/fonts'
import { layouts, fitRoom, boxFor, backdropPose, pose, timing, sunlightFor, propsFor, inFocus, roomMotion } from './roomLayout'
import { runLight } from './roomLight'
import WallLight from './wallLight'
import { landingOf, modeOf } from './scenes'

export const names = { bench: 'Kitchen Bench', pantry: 'Pantry', fridge: 'Fridge', recipe: 'Recipe Book', 'coffee-table': 'Coffee Table' }
// what each of them really is
export const pages = { bench: 'Home page', pantry: 'Portfolio', fridge: 'Social links', recipe: 'Resume', 'coffee-table': 'Contact' }
// Where that is painted on the piece, towards its left (Rain's wish): where the
// words start and their middle line, in shares of the piece's box, and their size
// in shares of its width.
const words = {
  fridge: { at: [0.12, 0.735], size: 0.15 },
  bench: { at: [0.06, 0.69], size: 0.056 },
  pantry: { at: [0.09, 0.042], size: 0.13 },
  'coffee-table': { at: [0.18, 0.36], size: 0.076 },
}
// The book is too small for that: its word stands on the wall, and an arrow with
// a loop in it points at the book. In the room's units, from the book's corner;
// `at` is where the word ends.
const pointer = {
  wide: { at: [-111, 38], arrow: 'M-106 38C-84 26-60 36-55 57C-50 80-79 84-79 63C-79 43-44 42-13 70M-31 68L-13 70L-19 53' },
  tall: { at: [-32, 214], arrow: 'M-26 214C2 223 31 214 37 192C41 171 12 170 14 190C16 211 52 192 47 147M36 161L47 147L58 160' },
}
const ordered = ['picture', 'recipe', 'pantry', 'fridge', 'side-table', 'bench', 'rug', 'chair', 'coffee-table']
const onWall = ['picture', 'recipe'] // flat on the wall: the window's light falls over them
const hanging = ['picture', 'recipe', 'rug'] // no shadow on the floor
export const art = (id) => `/paint/room/${id}.webp`
export const roomArt = ['room-wide', 'room-tall', ...ordered].map(art)

/* eslint-disable @next/next/no-img-element */

// The room in layers, each moved by the camera on its own. `width` x `height`
// is what is certainly visible, and holds the composition; `full` is the
// height painted, floor running on below, for whatever a phone's bars uncover.
export default function RoomPicture({ width, height, full, target, instant, away, counter, choose, enabled }) {
  const [near, setNear] = useState(null) // the piece under the pointer, or with the focus
  const mode = modeOf(width, height)
  const layout = fitRoom(layouts[mode], width / height)
  const unit = width / layout.width
  const land = landingOf(target, width, height, counter)
  const tail = Math.max(0, full - height) / unit
  // on the way back, pieces return according to what they left
  const lastTarget = useRef(target)
  useEffect(() => {
    if (target) lastTarget.current = target
  }, [target])

  // the light keeps still while the camera moves
  const resting = enabled && !target
  useEffect(() => {
    runLight(resting, performance.now())
    return () => runLight(false, performance.now())
  }, [resting])

  // a finger has no resting place, so it does not count
  const reach = (id) => ({
    onPointerEnter: (e) => e.pointerType !== 'touch' && setNear(id),
    onPointerLeave: () => setNear(null),
  })

  // like a lens settling on the target: the other pieces lose their edges
  const soft = Math.min(4, Math.max(2, width / 380))
  const lens = (id) =>
    instant ? {} : { filter: inFocus(id, target) ? 'blur(0px)' : `blur(${soft}px)` }
  const move = ({ x, y, s }, box, { duration, delay, ease }) => ({
    // each layer grows from its own corner, so allow for where that is
    transform: `translate(${((x + (s - 1) * box.x) * unit).toFixed(2)}px,${((y + (s - 1) * box.y) * unit).toFixed(2)}px) scale(${s.toFixed(4)})`,
    transition: instant ? 'none' : `transform ${duration}ms ${ease} ${delay}ms, filter ${Math.round(duration * 0.55)}ms ease ${delay}ms`,
  })
  const time = (id) => timing(id, target ?? lastTarget.current, !!target, away ? roomMotion.lead + roomMotion.cover : enabled ? roomMotion.focus : roomMotion.arrive, away)
  const px = ({ x, y, w, h }) => ({ left: x * unit, top: y * unit, width: w * unit, height: h * unit })
  const sun = sunlightFor(layout, mode)
  const ground = layout.ground * unit
  // The painting is enlarged evenly until it fills the wall, and again for the
  // floor, both from the line where they meet: nothing in it is stretched.
  const { width: sw, height: sh, ground: sg } = layout.source
  const paper = (scale, left, top) => ({
    backgroundImage: `url(${art(`room-${mode}`)})`,
    backgroundSize: `${sw * scale}px ${sh * scale}px`,
    backgroundPosition: `${left}px ${top}px`,
  })
  const wall = Math.max(width / sw, ground / sg)
  const floor = Math.max(width / sw, (full - ground) / (sh - sg))

  return (
    <div className="room-picture" role="group" aria-label="A hand-painted kitchen and sitting room">
      <div className="room-layer room-backdrop" style={move(backdropPose(layout, target, land), { x: 0, y: 0 }, time(target ?? lastTarget.current))}>
        <div className="room-wall" style={{ height: ground, ...paper(wall, (width - sw * wall) / 2, ground - sg * wall) }}>
          <WallLight x={sun.x * unit} y={sun.y * unit} w={sun.w * unit} h={sun.h * unit} />
        </div>
        <div className="room-floor" style={{ top: ground, height: full - ground, ...paper(floor, (width - sw * floor) / 2, -sg * floor) }} />
      </div>
      {ordered.map((id) => {
        const box = boxFor(layout, id)
        const canChoose = enabled && !!names[id] && !target
        return (
          <div key={id} data-room={id} className="room-layer" style={{ ...px(box), ...move(pose(layout, id, target, tail, land), box, time(id)), ...lens(id) }}>
            {!hanging.includes(id) && (
              <span
                className="room-shadow"
                style={{ left: '10%', width: '86%', top: (box.h * 0.97 - Math.max(5, box.w * 0.035)) * unit, height: Math.max(10, box.w * 0.07) * unit }}
              />
            )}
            <div
              className={canChoose ? 'room-object room-object-clickable' : 'room-object'}
              role={canChoose ? 'button' : undefined}
              tabIndex={canChoose ? 0 : undefined}
              aria-label={canChoose ? `${names[id]}: ${pages[id]}` : undefined}
              {...(names[id] && { ...reach(id), onFocus: () => setNear(id), onBlur: () => setNear(null) })}
              onClick={canChoose ? () => choose(id) : undefined}
              onKeyDown={
                canChoose
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        choose(id)
                      }
                    }
                  : undefined
              }
            >
              <img src={art(id)} alt="" draggable={false} style={{ inset: 0, width: '100%', height: '100%' }} />
              {/* the same light as on the wall, at the same place, kept to the piece's own shape */}
              {onWall.includes(id) && (
                <span className="room-lit" style={{ maskImage: `url(${art(id)})`, WebkitMaskImage: `url(${art(id)})` }}>
                  <WallLight x={(sun.x - box.x) * unit} y={(sun.y - box.y) * unit} w={sun.w * unit} h={sun.h * unit} />
                </span>
              )}
              {id === 'bench' &&
                propsFor(layout).map((p) => {
                  const w = box.w * p.w
                  const h = w * p.ratio
                  return p.srcs.map((src) => (
                    <img key={src} data-bench-prop={p.id} src={src} alt="" draggable={false} style={px({ x: box.w * p.x, y: box.h * p.foot - h, w, h })} />
                  ))
                })}
              {id === 'recipe' && (
                <span className={`room-pointer ${brush.className}`} data-lit={near === id || target === id}>
                  <svg style={{ width: unit, height: unit }} viewBox="0 0 1 1" aria-hidden="true">
                    <path d={pointer[mode].arrow} style={{ strokeWidth: Math.max(4, 2 / unit) }} />
                  </svg>
                  <span style={{ left: pointer[mode].at[0] * unit, top: pointer[mode].at[1] * unit, fontSize: Math.max(15, 20 * unit) }}>{pages[id]}</span>
                </span>
              )}
              {words[id] && (
                <span
                  className={`room-word room-word-${id} ${brush.className}`}
                  data-lit={near === id || target === id}
                  style={{ left: box.w * words[id].at[0] * unit, top: box.h * words[id].at[1] * unit, fontSize: box.w * words[id].size * unit }}
                >
                  {pages[id]}
                </span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
