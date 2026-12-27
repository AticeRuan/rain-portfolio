'use client'
import React, { useState, useEffect } from 'react'

// Keeps the menu at the top of the window. Once the page scrolls, a strip of
// the painted wall fades in behind it so the page can pass underneath.
const MenuBar = ({ children, showDivider = false }) => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <header className="fixed top-0 inset-x-0 h-16 md:h-20 z-[60]">
      <div
        className={`menu-strip${showDivider ? ' menu-strip-divider' : ''} transition-opacity duration-300 ${
          scrolled ? 'opacity-100' : 'opacity-0'
        }`}
        aria-hidden="true"
      ></div>
      <div className="relative h-full">{children}</div>
    </header>
  )
}

export default MenuBar
