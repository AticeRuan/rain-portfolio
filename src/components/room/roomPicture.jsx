'use client'

import { useEffect, useRef } from 'react'
import { layouts, fitRoom, boxFor, backdropPose, pose, timing, sunlightFor, propsFor, inFocus, roomMotion } from './roomLayout'
import { lightSeconds, roomLightAt, runLight } from './roomLight'
import { landingOf, modeOf } from './scenes'

export const names = { bench: 'Kitchen Bench', pantry: 'Pantry', fridge: 'Fridge', recipe: 'Recipe Book', 'coffee-table': 'Coffee Table' }
const ordered = ['picture', 'recipe', 'pantry', 'fridge', 'side-table', 'bench', 'rug', 'chair', 'coffee-table']
const onWall = ['picture', 'recipe'] // flat on the wall: the window's light falls over them
const hanging = ['picture', 'recipe', 'rug'] // no shadow on the floor
export const art = (id) => `/paint/room/${id}.webp`
export const roomArt = ['room-wide', 'room-tall', ...ordered].map(art)

// The light is drawn small and enlarged, as in the kitchen: soft and cheap.
const SMALL = 150
function Sunlight({ x, y, w, h }) {
  const light = useRef(null)
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let last = -Infinity
    let shown = null
    let every = 100
    // At rest it only creeps, and ten steps a second do; a change takes more.
    const draw = (now) => {
      frame = still.matches ? 0 : requestAnimationFrame(draw)
      if (now - last < every) return
      last = now
      const seconds = still.matches ? 0 : lightSeconds(now)
      if (seconds === shown) return
      shown = seconds
      const el = light.current
      if (!el) return // the page is being left
      const l = roomLightAt(seconds)
      every = l.changing ? 30 : 100
      // the window fills the whole place, the drawn shapes a square in it
      const side = Math.min(w, h) * 0.86
      const lw = w + (side - w) * l.away
      const lh = h + (side - h) * l.away
      el.firstElementChild.setAttribute('d', l.d)
      el.style.transform = `translate(${(x + (w - lw) / 2 + l.x * w).toFixed(2)}px,${(y + (h - lh) / 2 + l.y * h).toFixed(2)}px) skewX(${l.skew.toFixed(3)}deg) scale(${lw / SMALL},${lh / SMALL})`
      el.style.opacity = l.alpha.toFixed(4)
      el.style.filter = `blur(${l.blur.toFixed(2)}px)`
    }
    const start = () => {
      cancelAnimationFrame(frame)
      last = -Infinity
      shown = null
      draw(performance.now())
    }
    start()
    still.addEventListener('change', start)
    return () => {
      cancelAnimationFrame(frame)
      still.removeEventListener('change', start)
    }
  }, [x, y, w, h])
  return (
    <svg ref={light} className="room-sunlight" viewBox="0 0 100 100" width={SMALL} height={SMALL} preserveAspectRatio="none" aria-hidden="true">
      <path fill="#fde58e" />
    </svg>
  )
}

/* eslint-disable @next/next/no-img-element */

// The room in layers, each moved by the camera on its own. `width` x `height`
// is what is certainly visible, and holds the composition; `full` is the
// height painted, floor running on below, for whatever a phone's bars uncover.
export default function RoomPicture({ width, height, full, target, instant, away, counter, choose, enabled }) {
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
          <Sunlight x={sun.x * unit} y={sun.y * unit} w={sun.w * unit} h={sun.h * unit} />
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
              aria-label={canChoose ? names[id] : undefined}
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
                  <Sunlight x={(sun.x - box.x) * unit} y={(sun.y - box.y) * unit} w={sun.w * unit} h={sun.h * unit} />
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
            </div>
          </div>
        )
      })}
    </div>
  )
}
