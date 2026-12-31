'use client'
import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'

// A sheet of paper over the page. The browser's own <dialog> keeps the focus
// inside, closes on Escape and gives the focus back. Draw it only while it is open.
const Popup = ({ title, footer, onClose, children }) => {
  const dialog = useRef(null)
  const paper = useRef(null)
  const leaving = useRef(false)
  const pressed = useRef(false) // so letting go outside after marking words does not close it
  const titleId = useId()

  useEffect(() => {
    const el = dialog.current
    const root = document.documentElement
    const { overflow, paddingRight } = root.style
    // the scroll bar goes away with the scrolling: keep its room
    const bar = window.innerWidth - root.clientWidth
    root.style.overflow = 'hidden'
    if (bar) root.style.paddingRight = `${bar}px`
    leaving.current = false
    el.showModal()
    paper.current.focus({ preventScroll: true })
    return () => {
      root.style.overflow = overflow
      root.style.paddingRight = paddingRight
      el.close()
    }
  }, [])

  const leave = async () => {
    if (leaving.current) return
    leaving.current = true
    const el = dialog.current
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await el
        .animate({ opacity: 0 }, { duration: 200, easing: 'ease-in', fill: 'forwards' })
        .finished.catch(() => {})
    }
    el.close()
  }

  return createPortal(
    // the role is written out because the kitchen looks for it before it scrolls
    <dialog
      ref={dialog}
      role="dialog"
      aria-labelledby={titleId}
      className="popup"
      onCancel={(e) => {
        e.preventDefault()
        leave()
      }}
      onClose={(e) => {
        if (!e.currentTarget.open) onClose()
      }}
      onPointerDown={(e) => {
        pressed.current = e.target === e.currentTarget
      }}
      onClick={(e) => {
        if (pressed.current && e.target === e.currentTarget) leave()
      }}
    >
      <div ref={paper} tabIndex={-1} className="popup-paper gouache-paper gouache-sheet">
        <button type="button" className="popup-close" aria-label="Close" onClick={leave}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
        <header id={titleId} className="popup-title">{title}</header>
        <div className="popup-body">{children}</div>
        <footer className="popup-foot">{footer}</footer>
      </div>
    </dialog>,
    document.body,
  )
}

export default Popup
