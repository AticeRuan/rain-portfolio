'use client'
import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Logo from './svg/logo'
import SoundButton from './kitchen/soundButton'
import { goThrough } from './room/journey'

const scenes = { '/contact': 'coffee-table', '/fridge': 'fridge', '/resume': 'recipe' }

// Rain's name, which leads home, and the speaker. The way to the whole kitchen
// is beside it (roomDoor.jsx, roomExplorer.jsx), the ways to the other scenes
// are on the page itself (signs.jsx); the social links are on the fridge.
const Navbar = () => {
  const [nameHover, setNameHover] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const isHome = pathname === '/'
  const goHome = (e) => {
    if (isHome || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    goThrough(router, scenes[pathname] ?? 'pantry', 'bench')
  }
  return (
    <div className="h-full flex items-center justify-between pl-4 md:pl-10 z-[100]">
      <Link href="/" onClick={goHome} className="block md:hidden" aria-label="Rain Ruan, home">
        <Logo />
      </Link>
      <Link
        href="/"
        onClick={goHome}
        className="hidden md:flex h-fit text-sm gouache-ink rounded-[12px_10px_13px_9px] p-1 font-semibold items-center justify-center group w-[108px] relative"
        onPointerEnter={() => setNameHover(true)}
        onPointerLeave={() => setNameHover(false)}
      >
        {/* the light tile: slides across, stretches on the way, bounces to a stop */}
        <motion.span
          className="absolute top-1 right-1 w-[50px] h-8 bg-[#fffefb] rounded-lg"
          initial={false}
          animate={{
            x: nameHover ? -50 : 0,
            scaleX: [1, 1.45, 0.82, 1.1, 1],
            scaleY: [1, 0.78, 1.14, 0.95, 1],
          }}
          transition={{
            x: { type: 'spring', stiffness: 260, damping: 18 },
            default: { duration: 0.6, times: [0, 0.25, 0.5, 0.75, 1] },
          }}
        ></motion.span>
        <span className="relative w-[50px] h-8 flex items-center justify-center text-[#fffdf2] group-hover:text-[#17352e] transition-colors duration-300">
          Rain
        </span>
        <span className="relative w-[50px] h-8 flex items-center justify-center text-[#17352e] group-hover:text-[#fffdf2] transition-colors duration-300">
          Ruan
        </span>
        {!isHome && (
          <span className="transition-all duration-500 absolute -bottom-8 -right-10 gouache-chip gouache-cream group-hover:opacity-80 opacity-0 text-sm pointer-events-none">
            Back to Home
          </span>
        )}
      </Link>
      <div className="nav-speaker fixed">
        <SoundButton hint={isHome || pathname === '/fridge'} />
      </div>
    </div>
  )
}

export default Navbar
