'use client'
import { usePathname } from 'next/navigation'

// Small bubbles rising behind the home page, and only there (Rain's wish).
const Raindrop = () => {
  const path = usePathname()
  if (path !== '/') return null
  return (
    <ul className="circles">
      <li></li>
      <li></li>
      <li></li>
      <li></li>
      <li></li>
      <li></li>
      <li></li>
      <li></li>
      <li></li>
      <li></li>
    </ul>
  )
}

export default Raindrop
