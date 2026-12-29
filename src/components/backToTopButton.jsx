'use client'
import React, { useState, useEffect } from 'react'
import { Close } from './svg/expand'

const BackToTopButton = () => {
  const [isVisible, setIsVisible] = useState(false)

  const handleScroll = () => {
    const scrollTop = window.scrollY

    // Set visibility based on scroll position
    setIsVisible(scrollTop > 300)
  }

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  useEffect(() => {
    // Attach the scroll event listener when the component mounts
    document.addEventListener('scroll', handleScroll)

    // Remove the event listener when the component unmounts
    return () => {
      document.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <button
      aria-label="Back to top"
      onClick={scrollToTop}
      style={{
        display: isVisible ? 'block' : 'none',
      }}
      className="gouache-round-magnet fixed bottom-[10px] left-[10px] md:bottom-11 md:left-9 w-fit h-fit p-3 md:p-4 flex flex-col items-center justify-center z-50"
    >
      <Close />
    </button>
  )
}

export default BackToTopButton
