'use client'

import { useEffect, useRef } from 'react'
import { hearUndone } from '../kitchen/undone'
import { drawThread, openAt, slacken, swayThread, windThread } from './loop'

const FASTEST = 600 // ms for all of it, however quickly the page is scrolled
const TOP = 0.24 // of the way is for the top of it: quickly off, quickly closed
const SLIDE = 380 // ms until the discs are in their place (signs.css)
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const draw = ({ svg, points, gone, open }, now) => {
  if (!points) return
  const loose = gone > 0 ? slacken(points, Math.min(1, gone / open), svg.clientWidth) : points
  const d = drawThread(now ? swayThread(loose, now / 1000) : loose, gone)
  svg.querySelectorAll('path').forEach((path) => path.setAttribute('d', d))
}
// The discs slip out once the top is off them, and are let in before it closes.
const lead = (it, now) => {
  const { row } = it
  if (!row) return
  const aside = it.gone > it.open + (row.aside ? 0.001 : 0.02)
  if (row.led && row.aside === aside) return
  Object.assign(row, { led: true, aside })
  it.since = now
  row.move()
}
const goal = (it, now) => {
  const to = it.to < TOP ? (it.to / TOP) * it.open : it.open + ((it.to - TOP) / (1 - TOP)) * (1 - it.open)
  return it.row?.aside || now - it.since < SLIDE ? Math.max(to, it.open) : to
}
// One loop of frames for both: it stops when there is nothing to see.
const run = (it) => {
  if (it.frame || still()) return
  let before = performance.now()
  const step = (now) => {
    const by = Math.min(50, now - before) / FASTEST
    before = now
    const was = it.gone
    it.gone += Math.max(-by, Math.min(by, goal(it, now) - was))
    lead(it, now)
    // the ends alone need only every other frame
    if (it.gone !== was || (now - it.drawn > 30 && !document.activeElement?.closest('form'))) {
      it.drawn = now
      draw(it, now)
    }
    it.frame = it.points && (it.gone < 1 || it.to < 1) ? requestAnimationFrame(step) : 0
  }
  it.frame = requestAnimationFrame(step)
}

// The thread that makes the four discs a group on a wide screen (signs.css has
// its place). On the home page (`row`) it goes while the name in the title comes
// undone into the red line: its top is taken up, the discs slip out upwards, the
// rest follows. The way back is the same the other way round, led by the
// scrolling: laid under them, they come in, it closes over them and is pulled
// tight. Its loose ends keep moving, except with reduced motion and while
// somebody writes.
export default function LoopOfThread({ row }) {
  const svg = useRef(null)
  const state = useRef({ gone: 0, to: 0, open: 0.5, since: -1e9, points: null, row: null, frame: 0, drawn: 0 })
  useEffect(() => {
    const it = state.current
    const box = svg.current
    it.svg = box
    const fit = () => {
      const { clientWidth: w, clientHeight: h } = box
      it.points = w && h ? windThread(w, h) : null
      if (it.points) it.open = openAt(it.points)
      else if (it.row?.led) {
        it.row.led = false
        it.row.move()
      }
      draw(it)
      if (it.points && (it.gone < 1 || it.to < 1)) run(it)
    }
    const watch = new ResizeObserver(fit)
    watch.observe(box)
    fit()
    return () => {
      watch.disconnect()
      cancelAnimationFrame(it.frame)
      it.frame = 0
    }
  }, [])
  useEffect(() => {
    if (!row) return
    const it = state.current
    it.row = row.current
    let set = false // the first word only sets it
    return hearUndone((far) => {
      it.to = far
      if (set && it.points && !still()) return run(it)
      set = true
      it.gone = far
      draw(it)
    })
  }, [row])
  return (
    <svg ref={svg} className="signs-thread" aria-hidden="true">
      <path /><path /><path />
    </svg>
  )
}
