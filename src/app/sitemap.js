import { shelfProjects } from '@/lib/portfolio/projects'
import { site } from '@/lib/site'

// The projects come from the database, so a new one is listed by itself.
export const dynamic = 'force-dynamic'

export default async function sitemap() {
  const projects = await shelfProjects()
  return ['/', '/portfolio', ...projects.map(({ slug }) => `/portfolio/${encodeURIComponent(slug)}`), '/resume', '/fridge', '/contact'].map((path) => ({ url: site + path }))
}
