'use client'
import React, { useState, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

// A small speech bubble that opens a note about the drawings.
const FunFact = () => {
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
        aria-expanded={open}
        aria-controls="fun-fact-note"
        onClick={() => setOpen((prev) => !prev)}
      >
        Fun fact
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
            The little doodles you see around this site are all hand-drawn by
            me!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default FunFact
