'use client'
import Link from 'next/link'
import { useState } from 'react'
import NavLink from './navlink'
import { motion } from 'framer-motion'
import Github from './svg/github'
import LinkedIn from './svg/linkedIn'
import Email from './svg/email'
import Logo from './svg/logo'
import { brush } from '@/app/fonts'
import { usePathname } from 'next/navigation'

import SoundButton from './kitchen/soundButton'
import Medium from './svg/medium'
import { throughRoom } from './room/journey'
const links = [
  { url: '/portfolio', title: 'Portfolio' },
  { url: '/contact', title: 'Contact' },
]
const mobileLinks = [
  { url: '/', title: 'Home' },
  { url: '/portfolio', title: 'Portfolio' },
  { url: '/contact', title: 'Contact' },
  { url: '/resume', title: 'Resume' },
]

const topVariants = {
  closed: {
    rotate: 0,
  },
  open: {
    rotate: 45,
    backgroundColor: '#fffdf2',
  },
}
const centreVariants = {
  closed: {
    opacity: 1,
  },
  open: {
    opacity: 0,
  },
}

const bottomVariants = {
  closed: {
    rotate: 0,
  },
  open: {
    rotate: -45,
    backgroundColor: '#fffdf2',
  },
}

const listVariants = {
  closed: {
    x: '100vw',
  },
  open: {
    x: 0,
    transition: {
      when: 'beforeChildren',
      staggerChildren: 0.2,
    },
  },
}

const listItemVariants = {
  closed: {
    opacity: 0,
    x: -10,
  },
  open: {
    opacity: 1,
    x: 0,
  },
}

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const [nameHover, setNameHover] = useState(false)
  const pathname = usePathname()
  const isHome = pathname === '/'
  const soundHint = isHome || pathname === '/fridge'

  return (
    <>
      <div className="h-full flex items-center justify-between px-4 sm:px-8 md:px-12 lg:px-20 xl:px-48 text-lg z-[100] ">
        {/* md screen menu */}
        <div className="hidden z-0 md:z-10 md:flex w-1/3 md:w-[80%] 2xl:w-1/3 gap-12 items-center ">
          <Link
            href="/"
            className="h-fit flex text-sm gouache-ink rounded-[12px_10px_13px_9px] p-1 font-semibold items-center justify-center group w-[108px] relative"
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
              <span
                className={`transition-all duration-500 absolute -bottom-8 -right-10 gouache-chip gouache-cream group-hover:opacity-80 opacity-0 text-sm`}
              >
                Back to Home
              </span>
            )}
          </Link>
          {links.map((link) => (
            <NavLink link={link} key={link.title} />
          ))}
        </div>
        {/* logo */}
        <div className="md:hidden lg:flex lg:w-1/4 xl:justify-center ml-0 md:m-20 top-5 left-4 ">
          <Link href="/" className="block md:hidden z-10 md:z-0">
            <Logo />
          </Link>
        </div>
        {/* Social links */}
        <div className="hidden lg:flex text-xs gap-4 items-center justify-center w-1/3">
          <Link href="/resume" onClick={(e) => throughRoom(e, '/resume')} aria-current={pathname === "/resume" ? "page" : undefined} className={`text-xl font-bold ${pathname === "/resume" ? "gouache-underline" : "hover:animate-pulse"}`}>
            Resume
          </Link>
          <Link href="https://github.com/AticeRuan">
            <Github />
          </Link>

          <Link href="https://www.linkedin.com/in/rain-ruan/">
            <LinkedIn />
          </Link>
          <Link href="https://medium.com/@rainryy">
            <Medium />
          </Link>
          <Link href="mailto:rainryy@gmail.com">
            <Email />
          </Link>
          <SoundButton hint={soundHint} />
        </div>
        <div className="hidden md:flex lg:hidden text-xs gap-2 items-center justify-end w-1/3">
          <Link href="/resume" onClick={(e) => throughRoom(e, '/resume')} aria-current={pathname === "/resume" ? "page" : undefined} className={`font-bold ${pathname === "/resume" ? "gouache-underline" : ""}`}>
            Resume
          </Link>
          <Link href="https://github.com/AticeRuan">
            <Github width="20" height="auto" />
          </Link>
          <Link href="https://www.linkedin.com/in/rain-ruan/">
            <LinkedIn width="25" height="auto" />
          </Link>
          <Link href="https://medium.com/@rainryy">
            <Medium width="25" height="auto" />
          </Link>
          <Link href="mailto:rainryy@gmail.com">
            <Email width="25" height="auto" />
          </Link>
          <SoundButton hint={soundHint} />
        </div>
        {/* Responsive menu */}
        <div className=" md:hidden ">
          <div className="fixed top-3 right-[4.6rem]">
            <SoundButton hint={soundHint} />
          </div>
          {/* hamburger */}

          <button
            className="w-10 h-8 flex flex-col justify-between  z-50 fixed top-4 right-4 "
            aria-expanded={open}
            onClick={() => setOpen((prev) => !prev)}
          >
            <motion.div
              className="w-10 h-1.5 bg-[#17352e] rounded origin-left "
              variants={topVariants}
              animate={open ? 'open' : 'closed'}
            ></motion.div>
            <motion.div
              className="w-10 h-1.5 bg-[#17352e] rounded"
              variants={centreVariants}
              animate={open ? 'open' : 'closed'}
            ></motion.div>
            <motion.div
              className="w-10 h-1.5 bg-[#17352e] rounded origin-left"
              variants={bottomVariants}
              animate={open ? 'open' : 'closed'}
            ></motion.div>
          </button>

          {/* menu list */}
          {open && (
            <motion.div
              className="fixed top-0 left-0 w-screen h-screen gouache-ink text-[#fffdf2] font-semibold flex flex-col items-center justify-center gap-8 text-4xl z-40"
              variants={listVariants}
              initial="closed"
              animate="open"
            >
              {mobileLinks.map((link) => (
                <motion.div key={link.url} variants={listItemVariants}>
                  <Link
                    href={link.url}
                    className={`z-40 ${brush.className}`}
                    onClick={(e) => {
                      setOpen(false)
                      throughRoom(e, link.url)
                    }}
                  >
                    {link.title}
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </>
  )
}

export default Navbar
