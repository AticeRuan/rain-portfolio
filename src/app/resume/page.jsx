import { brush } from '@/app/fonts'
import RecipeBook from '@/components/recipe/recipeBook'

export const metadata = {
  title: 'Resume | Rain Ruan',
  description: 'Professional experience, education and technical skills of Rain Ruan.',
}

export default function ResumePage() {
  return (
    <div style={{ '--recipe-brush': brush.style.fontFamily }}>
      <RecipeBook />
    </div>
  )
}
