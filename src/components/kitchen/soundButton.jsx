'use client'
import { useEffect, useState, useSyncExternalStore } from 'react'
import { brush } from '@/app/fonts'
import { isOn, subscribe, toggle } from './sound'
import './effects' // the sounds of what is pressed, on every page
import './soundButton.css'

// Turns the site's sound on and off. With `hint`, until it is on and while the
// top of the page is on screen, a few handwritten words point it out.
const SoundButton = ({ hint }) => {
  const on = useSyncExternalStore(subscribe, isOn, () => false)
  const [opening, setOpening] = useState(true)
  useEffect(() => {
    const look = () => setOpening(window.scrollY < window.innerHeight * 0.3)
    look()
    window.addEventListener('scroll', look, { passive: true })
    return () => window.removeEventListener('scroll', look)
  }, [])
  return (
    <button type="button" className="sound-button" aria-label="Sound" aria-pressed={on} title={on ? 'Mute' : 'Sound on'} onClick={toggle}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path className="sound-horn" d="M4.2 12.4C6 12 8 12.1 9.6 12L16.4 6.3C17.2 5.8 17.8 6.2 17.8 7.1C17.5 13 17.6 19 17.9 24.8C17.9 25.8 17.2 26.2 16.4 25.6L9.7 20.2C7.9 20.1 6 20.2 4.3 19.8C3.8 17.4 3.8 14.8 4.2 12.4Z" />
        {on ? (
          <path d="M21.4 12.2C23.3 14.4 23.4 17.6 21.6 20M24.9 8.6C28.7 12.8 28.8 19.4 25.1 23.6" />
        ) : (
          <path d="M22 12.6C24.3 14.8 26.5 17.2 28.7 19.7M28.5 12.4C26.4 14.9 24.2 17.3 21.9 19.6" />
        )}
      </svg>
      <span className={`sound-hint ${brush.className}`} data-shown={!!hint && !on && opening} aria-hidden="true">
        Sound on?
      </span>
    </button>
  )
}

export default SoundButton
