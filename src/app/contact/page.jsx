import CoffeeTable from '@/components/coffee/coffeeTable'
import RoomDoor from '@/components/room/roomDoor'
import { pageMeta, tabTitle } from '@/lib/site'

export const metadata = pageMeta({
  title: tabTitle('Contact'),
  description: 'Write a letter to Rain Ruan, a designer and developer based in New Zealand.',
  path: '/contact',
})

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
