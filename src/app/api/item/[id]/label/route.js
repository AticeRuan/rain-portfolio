import { unstable_cache } from 'next/cache'
import { labelOf } from '@/lib/portfolio/pictures'
import { kindOf, readProject, versionOf } from '@/lib/portfolio/projects'

const NOTHING = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')

// painted once, whichever server and version of the site is asked
const painted = unstable_cache(async (img, kind) => (await labelOf(img, kind)).toString('base64'), ['pantry-label-1'])

// The painted label of a project's package, made from its picture. The address
// carries a version that changes with the picture, so once painted it is kept.
export async function GET(req, { params }) {
  try {
    const project = await readProject((await params).id)
    if (!project) return new Response(null, { status: 404 })
    const version = versionOf(project)
    const url = new URL(req.url)
    if (url.search !== `?v=${version}`) return new Response(null, { status: 307, headers: { Location: `${url.pathname}?v=${version}` } })
    return new Response(Buffer.from(await painted(project.img, kindOf[project.category]), 'base64'), {
      headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
    })
  } catch (error) {
    // The package then has a plain label: the picture given back is empty.
    console.error('No label:', error.message)
    return new Response(NOTHING, { headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store' } })
  }
}
