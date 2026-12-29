'use client'
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import Drawing from './drawing'

const MENU = 76 // nothing goes under the menu bar

// One of the two cacti on the opening desk. Click or tap it and it says who
// drew it; anywhere else, Escape or scrolling on closes the bubble. The bubble
// is drawn over the page, not on the desk: the title stands in front of that.
const DeskCactus = ({ name, label, says, lean = 'right', className = '' }) => {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const bubble = useRef(null)

  useLayoutEffect(() => {
    if (!open) return
    const at = box.current.getBoundingClientRect()
    const el = bubble.current
    const { offsetWidth: w, offsetHeight: h } = el
    // over its head, or beside it where the screen is too low for that
    const beside = at.top - h - 16 < MENU
    const side = beside ? 'right' : lean
    const left = beside ? at.right : side === 'right' ? at.left : at.left + at.width * 0.62 - w
    el.dataset.lean = side
    el.style.left = `${Math.max(8, Math.min(left, window.innerWidth - w - 8))}px`
    el.style.top = `${beside ? Math.max(MENU, at.top + at.height * 0.3 - h) : at.top - h - 16}px`
  }, [open, lean])

  useEffect(() => {
    if (!open) return
    const from = window.scrollY
    const close = () => setOpen(false)
    const onPointer = (e) => !box.current?.contains(e.target) && close()
    const onKey = (e) => e.key === 'Escape' && close()
    const onScroll = () => Math.abs(window.scrollY - from) > 4 && close()
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', close)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', close)
    }
  }, [open])

  return (
    <div ref={box} className={`desk-cactus ${className}`}>
      <button
        type="button"
        data-sound="say"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
      >
        <Drawing name={name} />
      </button>
      <span role="status" className="sr-only">
        {open && says}
      </span>
      {open &&
        createPortal(
          <p ref={bubble} className="desk-say" aria-hidden="true">
            {says}
          </p>,
          document.body
        )}
    </div>
  )
}

export default DeskCactus
