'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { goToRoom } from './journey'
import './room.css'

// The way back into the room from a page: put one on it, with the piece that
// led there. The room then opens on that piece and draws back from it.
export default function RoomDoor({ from, className = 'room-entry', children = 'Explore the Kitchen' }) {
  const router = useRouter()
  useEffect(() => router.prefetch('/'), [router])
  return (
    <button type="button" className={className} onClick={() => goToRoom(router, from)}>
      {children}
    </button>
  )
}
