'use client'
import React, { useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// A small speech bubble that opens a note about the drawings.
const FunFact = ({ children }) => {
  const [open, setOpen] = useState(false)
  const boxRef = useRef()
  const buttonRef = useRef()

  useEffect(() => {
    if (!open) return
    const handlePointer = (e) => {
      if (!boxRef.current?.contains(e.target)) setOpen(false)
    }
    const handleKey = (e) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [open])

  return (
    <div className="fun-fact" ref={boxRef}>
      <button
        ref={buttonRef}
        type="button"
        className="fun-bubble"
        data-sound="say"
        aria-expanded={open}
        aria-controls="fun-fact-note"
        onClick={() => setOpen((prev) => !prev)}
      >
        {/* bubble and tail are one outline, so it closes everywhere */}
        <svg viewBox="0 0 120 62" preserveAspectRatio="none" aria-hidden="true">
          <path d="M43 49.5C34 49 27 47.6 21 45.2C10 41 2.5 34.5 2.6 26C2.8 11.5 28 2.6 62 2.7C95 2.8 117.4 11 117.4 26C117.4 41 94 50.4 58 50C52 55 38 60.6 25 60.4C33.5 58 40 54.5 43 49.5Z" />
        </svg>
        <span>Fun fact</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="fun-fact-note"
            role="status"
            className="fun-note gouache-paper"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 380, damping: 18 }}
          >
            <button
              type="button"
              aria-label="Close"
              className="fun-close"
              onClick={() => {
                setOpen(false)
                buttonRef.current?.focus()
              }}
            >
              ×
            </button>
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FunFact
