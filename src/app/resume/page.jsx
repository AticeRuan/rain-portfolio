import { brush } from '@/app/fonts'
import RecipeBook from '@/components/recipe/recipeBook'
import { pageMeta, tabTitle } from '@/lib/site'

export const metadata = pageMeta({
  title: tabTitle('Resume'),
  description: 'Professional experience, education and technical skills of Rain Ruan.',
  path: '/resume',
})

export default function ResumePage() {
  return (
    <div style={{ '--recipe-brush': brush.style.fontFamily }}>
      <RecipeBook />
    </div>
  )
}
