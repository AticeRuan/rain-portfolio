import FridgeScene from '@/components/fridge/fridgeScene'
import { pageMeta, tabTitle } from '@/lib/site'

export const metadata = pageMeta({
  title: tabTitle('Social links'),
  description: 'Where to find Rain Ruan: GitHub, LinkedIn, Medium and email, all on the fridge door.',
  path: '/fridge',
})

export default function FridgePage() {
  return <FridgeScene />
}
