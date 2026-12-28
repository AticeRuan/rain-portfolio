import { brush } from '@/app/fonts'
import RecipeBook from '@/components/recipe/recipeBook'
import { makePages } from '@/lib/resume/pages'

export const metadata = {
  title: 'Resume | Rain Ruan',
  description: 'Professional experience, education and technical skills of Rain Ruan.',
}

export default function ResumePage() {
  return (
    <div style={{ '--recipe-brush': brush.style.fontFamily }}>
      <RecipeBook spread={makePages(false)} phone={makePages(true)} />
    </div>
  )
}
