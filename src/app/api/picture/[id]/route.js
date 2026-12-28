import { readPicture } from '@/lib/portfolio/pictures'
import { isId } from '@/lib/portfolio/projects'

export async function GET(req, { params }) {
  const { id } = await params
  const data = isId(id) && (await readPicture(id).catch(() => null))
  if (!data) return new Response(null, { status: 404 })
  return new Response(data, { headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } })
}
