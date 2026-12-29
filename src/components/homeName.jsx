'use client'
import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Logo from './svg/logo'

// Rain's name (on a phone the logo), the way to the very beginning.
export default function HomeName({ onClick }) {
  const [nameHover, setNameHover] = useState(false)
  return (
    <>
      <Link href="/" onClick={onClick} className="block md:hidden" aria-label="Rain Ruan, start from the beginning">
        <Logo />
      </Link>
      <Link
        href="/"
        aria-label="Rain Ruan, start from the beginning"
        onClick={onClick}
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
      </Link>
    </>
  )
}
