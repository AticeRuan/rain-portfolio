'use client'
import { usePathname, useRouter } from 'next/navigation'
import HomeName from './homeName'
import SoundButton from './kitchen/soundButton'
import { startOver } from './room/journey'

// Rain's name, which leads to the very beginning, and the speaker. The way to the whole kitchen
// is beside it (roomDoor.jsx, roomExplorer.jsx), the ways to the other scenes
// are on the page itself (signs.jsx); the social links are on the fridge.
const Navbar = () => {
  const router = useRouter()
  const pathname = usePathname()
  const isHome = pathname === '/'
  const goHome = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    startOver(router, isHome)
  }
  return (
    <div className="h-full flex items-center justify-between pl-[calc(1rem+env(safe-area-inset-left))] md:pl-[calc(2.5rem+env(safe-area-inset-left))] z-[100]">
      <HomeName onClick={goHome} />
      <div className="nav-speaker fixed">
        <SoundButton hint={isHome || pathname === '/fridge'} />
      </div>
    </div>
  )
}

export default Navbar
