'use client'

import { useEffect, useRef } from 'react'

// Watercolour confetti for the moment the last doodle is in the bag. It leaves
// the bag in the same moment as the chime sounds, and some more comes down from
// above. tools/doodle-painting/paint_confetti.py paints the sheet.
const CELL = 96
const COLUMNS = 8
const ROWS = 3
const LASTS = 6.2 // seconds; the large bag has left by then
const DRAG = 2.3
let sheet = null

// Fetched a little ahead, so that nothing is late.
export function prepareConfetti() {
  if (sheet) return
  sheet = new Image()
  sheet.src = '/paint/doodles/confetti.webp'
}

const between = (a, b) => a + Math.random() * (b - a)

function scatter(w, h, bag) {
  const small = Math.min(1, Math.max(0.72, w / 1000))
  const many = Math.round(Math.min(110, Math.max(52, (w * h) / 9000)))
  return Array.from({ length: many }, (_, i) => {
    const burst = i % 5 < 3
    const angle = between(-0.95, 0.95) * (Math.random() < 0.5 ? 1 : 0.75)
    const push = between(0.3, 1.05) * h
    return {
      cell: i % (COLUMNS * ROWS),
      size: between(38, 70) * small,
      from: burst ? 0 : between(0.05, 1.7),
      x: burst ? bag.x : between(-0.02, 1.02) * w,
      y: burst ? bag.y : -40,
      // thrown wider on a wide screen
      vx: burst ? Math.sin(angle) * push * Math.min(2.6, Math.max(1, (w / h) * 1.6)) : between(-30, 30),
      vy: burst ? -Math.cos(angle) * push : 0,
      fall: between(0.17, 0.3) * h,
      sway: between(8, 26) * small,
      swing: between(1.4, 2.8),
      turn: between(-1.5, 1.5),
      flip: between(2.2, 5.5),
      phase: between(0, 6.28),
    }
  })
}

function draw(g, scraps, time, h) {
  let left = 0
  for (const s of scraps) {
    const t = time - s.from
    if (t < 0) { left += 1; continue }
    // the throw dies down in the air, and the fall takes over
    const slowed = (1 - Math.exp(-DRAG * t)) / DRAG
    const y = s.y + s.vy * slowed + s.fall * (t - slowed)
    if (y > h + 60) continue
    left += 1
    const x = s.x + s.vx * slowed + s.sway * (Math.sin(s.swing * t + s.phase) - Math.sin(s.phase))
    const flat = Math.cos(s.flip * t + s.phase)
    g.save()
    g.translate(x, y)
    g.rotate(s.phase + s.turn * t)
    g.scale(1, Math.sign(flat || 1) * Math.max(0.16, Math.abs(flat))) // it turns over as it falls
    g.globalAlpha = Math.min(1, t / 0.06, Math.max(0, (LASTS - time) / 0.8))
    g.drawImage(sheet, (s.cell % COLUMNS) * CELL, Math.floor(s.cell / COLUMNS) * CELL, CELL, CELL, -s.size / 2, -s.size / 2, s.size, s.size)
    g.restore()
  }
  return left
}

export default function Confetti({ quiet }) {
  const canvas = useRef(null)
  useEffect(() => {
    prepareConfetti()
    const c = canvas.current
    const w = c.clientWidth
    const h = c.clientHeight
    const fine = Math.min(2, window.devicePixelRatio || 1)
    c.width = w * fine
    c.height = h * fine
    const g = c.getContext('2d')
    g.scale(fine, fine)
    const mouth = c.parentElement.querySelector('.tote').getBoundingClientRect()
    const scraps = scatter(w, h, { x: mouth.left + mouth.width / 2, y: mouth.top + mouth.height * 0.15 })
    let frame = 0
    let start = 0
    const step = (now) => {
      if (!sheet.complete || !sheet.naturalWidth) { frame = requestAnimationFrame(step); return }
      start ||= now
      // without movement: one still picture of it
      const time = quiet ? 1.9 : (now - start) / 1000
      g.clearRect(0, 0, w, h)
      if (draw(g, scraps, time, h) && !quiet && time < LASTS) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [quiet])
  return <canvas ref={canvas} className="bag-confetti" aria-hidden="true" />
}
