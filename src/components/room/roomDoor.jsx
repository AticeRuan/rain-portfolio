'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { goToRoom } from './journey'
import { Disc } from './signs'
import './room.css'

// The way back into the room from a page: put one on it, with the piece that
// led there. The room then opens on that piece and draws back from it.
export default function RoomDoor({ from }) {
  const router = useRouter()
  useEffect(() => router.prefetch('/'), [router])
  return (
    <button type="button" className="room-entry" aria-label="Explore the Kitchen" onClick={() => goToRoom(router, from)}>
      <Disc picture="room" say="See the whole kitchen">Explore the Kitchen</Disc>
    </button>
  )
}
