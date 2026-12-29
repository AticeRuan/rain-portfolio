'use client'
import { usePathname, useRouter } from 'next/navigation'
import HomeName from './homeName'
import SoundButton from './kitchen/soundButton'
import { goThrough } from './room/journey'

const scenes = { '/contact': 'coffee-table', '/fridge': 'fridge', '/resume': 'recipe' }

// Rain's name, which leads home, and the speaker. The way to the whole kitchen
// is beside it (roomDoor.jsx, roomExplorer.jsx), the ways to the other scenes
// are on the page itself (signs.jsx); the social links are on the fridge.
const Navbar = () => {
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
      <HomeName onClick={goHome} />
      <div className="nav-speaker fixed">
        <SoundButton hint={isHome || pathname === '/fridge'} />
      </div>
    </div>
  )
}

export default Navbar
