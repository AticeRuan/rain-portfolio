'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { brush } from '@/app/fonts'
import { play } from '../kitchen/effects'

const art = (name) => `/paint/coffee/${name}.webp`

// The cups are those of the kitchen's last scene. `mouth` is the middle of the
// opening and `tip` the end of the spout, both from the point the thing stands
// on, as parts of its width; `tilt` is how far it leans to pour.
const THINGS = {
  teapot: { tip: [0.433, -0.4], tilt: 30, pours: 'tea', label: 'Teapot: pour some tea' },
  'cup-rain': { mouth: [-0.036, -0.452], name: 'Rain', label: "Rain's cup: drag it, or move it with the arrow keys" },
  'milk-jug': { tip: [0.437, -0.837], tilt: 46, pours: 'milk', label: 'Milk jug: add some milk' },
  'cup-you': { mouth: [0.014, -0.439], name: 'You', label: 'Your cup: drag it, or move it with the arrow keys' },
}
const CUPS = ['cup-you', 'cup-rain']
const HOME = Object.fromEntries(Object.keys(THINGS).map((n) => [n, [0, 0]]))
// how full, and how much of it is milk
const FIRST = { 'cup-you': [0.55, 0], 'cup-rain': [0.55, 0] }
const pourTea = ([full, milk]) => [1, milk * (full < 1 ? full : 0.5)]
const pourMilk = ([full, milk]) => [Math.min(1, full + 0.15), Math.min(1, milk + 0.45)]

const GO = 900 // the pot is over the cup
const POUR = 1300
const BACK = 750
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Places and sizes are in coffee.css, in the units of the painting.
function measure(root) {
  const stage = root.parentElement
  const of = (el) => {
    const css = getComputedStyle(el)
    return (key) => parseFloat(css.getPropertyValue(key))
  }
  const scene = of(stage)
  const table = of(stage.querySelector('.ct-table'))
  const size = table('--iw')
  const things = {}
  for (const name of Object.keys(THINGS)) {
    const at = of(root.querySelector(`.ct-thing-${name}`))
    things[name] = { x: at('--x'), y: at('--y'), w: at('--iw') }
  }
  return {
    things,
    wide: scene('--w'),
    unit: stage.getBoundingClientRect().width / scene('--w'),
    // the table's top: an ellipse
    top: { x: table('--x') + size / 2, y: table('--y') + (size * 200) / 1300, rx: size * 0.475, ry: size * 0.143 },
    post: { left: scene('--env-x'), right: scene('--env-x') + scene('--env-w'), bottom: scene('--env-y') + (scene('--env-w') * 284) / 540 },
  }
}

// Keep a thing on the table, on the screen, and off the envelope.
function settle(m, name, [dx, dy], post) {
  const { x: x0, y: y0, w } = m.things[name]
  let x = clamp(x0 + dx, w * 0.45, m.wide - w * 0.45)
  let y = y0 + dy
  const hold = () => {
    const ax = (x - m.top.x) / m.top.rx
    const ay = (y - m.top.y) / m.top.ry
    const far = Math.hypot(ax, ay)
    if (far > 1) [x, y] = [m.top.x + (ax / far) * m.top.rx, m.top.y + (ay / far) * m.top.ry]
  }
  hold()
  if (post && x > m.post.left - w / 2 && x < m.post.right + w / 2 && y < m.post.bottom + 26) {
    // to the nearer side of it, or on a phone below it
    if (m.post.right - m.post.left > m.wide * 0.8) y = m.post.bottom + 26
    else x = x < (m.post.left + m.post.right) / 2 ? m.post.left - w / 2 : m.post.right + w / 2
    hold()
  }
  return [x - x0, y - y0]
}
const depthOf = (m, dy) => (m ? 1 + (dy / m.top.ry) * 0.15 : 1)

// Where the pot goes so that the end of its spout is above the cup.
function reach(m, moved, jug, cup) {
  const from = m.things[jug]
  const to = m.things[cup]
  const [jx, jy] = moved[jug]
  const [cx, cy] = moved[cup]
  const here = depthOf(m, jy)
  const there = depthOf(m, cy)
  const { tip, tilt } = THINGS[jug]
  const { mouth } = THINGS[cup]
  const a = (tilt * Math.PI) / 180
  const tx = (tip[0] * Math.cos(a) - tip[1] * Math.sin(a)) * from.w * here
  const ty = (tip[0] * Math.sin(a) + tip[1] * Math.cos(a)) * from.w * here
  const x = to.x + cx + (mouth[0] - 0.06) * to.w * there - tx - from.x - jx
  const y = to.y + cy + (mouth[1] - 0.3) * to.w * there - ty - from.y - jy
  return { '--lx': x / here, '--ly': y / here, '--tilt': `${tilt}deg` }
}

/* eslint-disable @next/next/no-img-element */
const Paint = ({ name, className }) => <img src={art(name)} alt="" draggable={false} className={className} />

// Tea for two: the cups (and the pot and the jug) move about the table, and
// the pot and the jug pour. `post`: the envelope is on the table; on a phone
// the pot and Rain's cup are then out of reach behind it.
export default function TeaThings({ post }) {
  const root = useRef(null)
  const size = useRef(null)
  const drag = useRef(null)
  const dragged = useRef(false)
  const timers = useRef([])
  const next = useRef('cup-you')
  const [upright, setUpright] = useState(false)
  const [moved, setMoved] = useState(HOME)
  const [cups, setCups] = useState(FIRST)
  const [held, setHeld] = useState(null)
  const [pour, setPour] = useState(null) // { jug, cup, step, style }

  const read = useCallback(() => (size.current = measure(root.current)), [])
  useEffect(() => {
    read()
    const upright = window.matchMedia('(max-aspect-ratio: 95/100)')
    setUpright(upright.matches)
    const turned = () => {
      setUpright(upright.matches)
      read()
      setMoved(HOME)
    }
    upright.addEventListener('change', turned)
    return () => {
      upright.removeEventListener('change', turned)
      timers.current.forEach(clearTimeout)
    }
  }, [read])
  // the envelope is back: everything goes back to its place around it
  useEffect(() => {
    if (!post) return
    timers.current.forEach(clearTimeout)
    drag.current = null
    next.current = 'cup-you'
    setPour(null)
    setHeld(null)
    setMoved(HOME)
  }, [post])

  const move = (name, at) => {
    const put = settle(size.current, name, at, post)
    setMoved((all) => ({ ...all, [name]: put }))
    if (THINGS[name].mouth) next.current = name
  }
  const busy = (name) => pour && (pour.jug === name || pour.cup === name)

  const down = (name) => (e) => {
    dragged.current = false
    if (e.button || busy(name)) return
    read()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { name, id: e.pointerId, x: e.clientX, y: e.clientY, at: moved[name] }
  }
  const drift = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const [x, y] = [e.clientX - d.x, e.clientY - d.y]
    if (!dragged.current && Math.hypot(x, y) < 6) return
    if (!dragged.current) play('cup-up', { rate: THINGS[d.name].pours === 'tea' ? 0.8 : 1 })
    dragged.current = true
    setHeld(d.name)
    move(d.name, [d.at[0] + x / size.current.unit, d.at[1] + y / size.current.unit])
  }
  const up = () => {
    if (drag.current && dragged.current) play('cup-down', { rate: THINGS[drag.current.name].pours === 'tea' ? 0.82 : 1 })
    drag.current = null
    setHeld(null)
  }
  const keys = (name) => (e) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!way || busy(name)) return
    e.preventDefault()
    const step = read().wide / 40
    play('cup-down', { level: 0.6, gap: 0.3 })
    move(name, [moved[name][0] + way[0] * step, moved[name][1] + way[1] * step])
  }

  // The cup that was moved last is served first, then they take turns.
  const serve = (jug) => () => {
    if (dragged.current || pour) return
    const cup = next.current
    next.current = CUPS.find((c) => c !== cup)
    const { pours } = THINGS[jug]
    const fill = () => setCups((all) => ({ ...all, [cup]: (pours === 'tea' ? pourTea : pourMilk)(all[cup]) }))
    if (still()) {
      play(pours)
      return fill()
    }
    const rate = pours === 'tea' ? 0.8 : 1
    play('cup-up', { rate })
    play(pours, { after: GO / 1000 })
    play('cup-down', { rate, after: (GO + POUR + BACK) / 1000 - 0.04 })
    const going = { jug, cup, style: reach(read(), moved, jug, cup) }
    const later = (step, ms) => setTimeout(() => setPour(step && { ...going, step }), ms)
    setPour({ ...going, step: 'go' })
    timers.current = [
      later('pour', GO),
      setTimeout(fill, GO + 150),
      later('back', GO + POUR),
      later(null, GO + POUR + BACK),
    ]
  }

  return (
    <div ref={root} className="ct-things" data-sound="">
      {Object.entries(THINGS).map(([name, thing]) => {
        const [dx, dy] = moved[name]
        const mine = pour?.jug === name && pour
        const full = cups[name]
        const stream = pour?.cup === name && THINGS[pour.jug].pours
        return (
          <button
            key={name}
            type="button"
            className={`ct-thing ct-thing-${name}`}
            data-held={held === name || undefined}
            data-pour={mine ? mine.step : undefined}
            data-steam-from={name === 'cup-you' ? '' : undefined}
            aria-label={thing.label}
            inert={post && upright && (name === 'teapot' || name === 'cup-rain')}
            style={{ '--dx': dx, '--dy': dy, '--depth': depthOf(size.current, dy) }}
            onPointerDown={down(name)}
            onPointerMove={drift}
            onPointerUp={up}
            onPointerCancel={up}
            onKeyDown={keys(name)}
            onClick={thing.pours && serve(name)}
          >
            {thing.pours ? (
              <>
                <span className="ct-thing-shadow" />
                <span className="ct-lift" style={mine && mine.step !== 'back' ? mine.style : undefined}>
                  <Paint name={name} />
                </span>
              </>
            ) : (
              <>
                {['a', 'b', 'a'].map((s, i) => (
                  <Paint key={i} name={`steam-${s}`} className="ct-steam" />
                ))}
                <Paint name={name} />
                <span className="ct-well" style={{ '--full': full[0] }}>
                  <Paint name="tea" />
                  <img src={art('tea-milk')} alt="" draggable={false} style={{ opacity: full[1] }} />
                </span>
                <span className={`ct-owner ${brush.className}`}>{thing.name}</span>
                {stream && (
                  <span className="ct-stream" data-step={pour.step} style={{ '--full': full[0] }}>
                    <Paint name={`pour-${stream}`} />
                  </span>
                )}
              </>
            )}
          </button>
        )
      })}
    </div>
  )
}
