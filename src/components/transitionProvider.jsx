'use client'
import React, { useEffect, useState } from 'react'
import Navbar from './navbar'
import MenuBar from './gouache/menuBar'
import Signs from './room/signs'
import { usePathname } from 'next/navigation'
import Footer from './footer'
import OpeningSmoke from './room/openingSmoke'
import { arrive, travelling } from './room/journey'


const TransitionProvider = ({ children }) => {
  const path = usePathname()
  // the shelves and the projects on them are one page
  const pathName = path.startsWith('/portfolio/') ? '/portfolio' : path
  // Reached through the room's steam, a page needs no smoke of its own: the
  // steam lifts from it instead. Decided once per page.
  const [entry, setEntry] = useState({ pathName, steamed: false })
  if (entry.pathName !== pathName) setEntry({ pathName, steamed: travelling() })
  useEffect(() => {
    arrive()
  }, [pathName])
  const scene = (
    <div key={pathName} className="w-full h-auto area">
      {!entry.steamed && <OpeningSmoke />}
      {/* keeps the space the fixed menu bar covers */}
      <div className="h-24 "></div>
      <MenuBar showDivider={pathName !== '/' && pathName !== '/contact'}>
        <Navbar />
      </MenuBar>
      <Signs path={pathName} />
      <div className=" md:h-auto z-20">
        {children}
        <Footer />
      </div>
    </div>
  )

  // Only the present page is ever mounted. Kept on for a leaving transition,
  // the old one would show the new route a second time, room and all.
  return scene
}

export default TransitionProvider
