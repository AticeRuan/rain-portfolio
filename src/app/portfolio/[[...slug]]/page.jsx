import { fullTitle, MOVED } from '@/lib/portfolio/names'
import { cache } from 'react'
import { notFound, permanentRedirect } from 'next/navigation'
import Pantry from '@/components/pantry/pantry'
import { shelfProjects } from '@/lib/portfolio/projects'
import { pageMeta, short, tabTitle } from '@/lib/site'

// One page for the shelves and for every project on them, so that opening a
// package only changes the address and the package can be seen opening.
export const dynamic = 'force-dynamic'

const read = cache(() =>
  shelfProjects().catch((error) => {
    console.error('The pantry has no projects:', error)
    return null
  }),
)
async function find(params) {
  const [slug, ...more] = ((await params).slug ?? []).map(decodeURIComponent)
  const projects = await read()
  const project = slug && projects?.find((p) => p.slug === slug)
  if (!project && !more.length && Object.hasOwn(MOVED, slug ?? '')) permanentRedirect(`/portfolio/${MOVED[slug]}`)
  if (more.length || (slug && projects && !project)) notFound()
  return { projects, project }
}

export async function generateMetadata({ params }) {
  const { projects, project } = await find(params)
  // with the database away nothing is said about the address asked for
  if (!projects) return { title: tabTitle('Portfolio') }
  if (!project) return pageMeta({ title: tabTitle('Portfolio'), description: 'Everything Rain Ruan has made, kept on the shelf: apps, websites, designs, films and music.', path: '/portfolio' })
  return pageMeta({
    title: tabTitle(fullTitle(project)),
    description: short(project.desc),
    path: `/portfolio/${encodeURIComponent(project.slug)}`,
    image: { url: project.picture, alt: `Picture of ${project.title}` },
  })
}

export default async function Portfolio({ params }) {
  const { projects } = await find(params)
  return <Pantry projects={projects} />
}
