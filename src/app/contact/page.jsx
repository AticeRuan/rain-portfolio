import CoffeeTable from '@/components/coffee/coffeeTable'
import RoomDoor from '@/components/room/roomDoor'

// the keyboard lies over the page instead of making it lower: useWriting.js
export const viewport = { interactiveWidget: 'resizes-visual' }

export default function Contact() {
  return (
    <>
      <CoffeeTable />
      <RoomDoor from="coffee-table" />
    </>
  )
}
