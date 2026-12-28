'use client'
import { AnimatePresence, motion } from 'framer-motion'
import React, { useEffect, useState } from 'react'
import Navbar from './navbar'
import MenuBar from './gouache/menuBar'
import { usePathname } from 'next/navigation'
import Footer from './footer'
import { arrive, travelling } from './room/journey'


const TransitionProvider = ({ children }) => {
  const path = usePathname()
  // the shelves and the projects on them are one page
  const pathName = path.startsWith('/portfolio/') ? '/portfolio' : path
  // Reached through the room's steam, a page needs no wipe of its own: the
  // steam lifts from it instead. Decided once per page.
  const [entry, setEntry] = useState({ pathName, steamed: false })
  if (entry.pathName !== pathName) setEntry({ pathName, steamed: travelling() })
  useEffect(() => {
    arrive()
  }, [pathName])
  const scene = (
    <div key={pathName} className="w-full h-auto area">
      {/* Contact's paper unroll is its entrance animation. Do not cover
          it with the site wipe or delay it while the page hydrates. */}
      {pathName !== '/contact' && !entry.steamed && (
        <>
          <motion.div
              className="absolute  top-0 bottom-0 right-full h-screen w-screen z-[73] rounded-r-[100px] gouache-mint-wash"
              initial={{
                x: '100%',
                width: '100%',
                borderTopRightRadius: 'none',
                borderBottomRightRadius: 'none',
              }}
              animate={{
                x: 0,
                width: '0',
                borderTopRightRadius: '100px',
                borderBottomRightRadius: '100px',
              }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
          />
          <motion.div
              className="absolute  top-0 bottom-0 right-full h-screen w-screen z-[72] rounded-r-[100px] bg-[#fbf0d9]"
              initial={{ x: '100%', width: '100%' }}
              animate={{ x: 0, width: 0 }}
              transition={{ delay: 0.2, duration: 0.8, ease: 'easeInOut' }}
          />
          <motion.div
              className="absolute  top-0 bottom-0 right-full h-screen w-screen  rounded-r-[100px] z-[71] gouache-ink"
              initial={{ x: '100%', width: '100%' }}
              animate={{ x: 0, width: 0 }}
              transition={{ delay: 0.4, duration: 0.8, ease: 'easeInOut' }}
          />
        </>
      )}
      {/* keeps the space the fixed menu bar covers */}
      <div className="h-24 "></div>
      <MenuBar showDivider={pathName !== '/' && pathName !== '/contact'}>
        <Navbar />
      </MenuBar>
      <div className=" md:h-auto z-20">
        {children}
        <Footer />
      </div>
    </div>
  )

  // The letter is already animated on entry, so mount Contact directly to
  // prevent the previous route's retained transition from replaying it.
  return pathName === '/contact' ? scene : (
    <AnimatePresence>{scene}</AnimatePresence>
  )
}

export default TransitionProvider
