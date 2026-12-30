import { createHash } from 'node:crypto'
import { revalidateTag, unstable_cache } from 'next/cache'
import dbConnect from '@/lib/dbConnect'
import PortfolioItem from '@/models/item'
import { fillFor } from './fills'
import { nameFrom } from './names'
import { without } from './parts'
import { colourOf, sizeOf } from './pictures'
import { cleanProject, filmId } from './schema'
import { written } from './written'

export const kindOf = { development: 'can', design: 'bag', media: 'box' }

// A project as it stands: what is in the database, and for those from before
// there were blocks, the page in written.js until one is saved.
const whole = (item) => without({ ...written[item._id], ...item })
const plain = (doc) => JSON.parse(JSON.stringify(doc))
const time = (item) => Date.parse(item.date ?? item.createdAt)

export async function readProjects() {
  await dbConnect()
  const items = plain(await PortfolioItem.find().select('-__v').lean())
  return items.map(whole).sort((a, b) => time(b) - time(a) || Date.parse(b.createdAt) - Date.parse(a.createdAt))
}

// on two lines, as even as its words allow
function lines(name) {
  const words = name.split(' ')
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  return cuts.length && name.length > 8 ? cuts.sort((a, b) => Math.max(...a.map((s) => s.length)) - Math.max(...b.map((s) => s.length)))[0] : [name]
}
const slugOf = (name) => name.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '')

// a picture's colour never changes, so it is worked out once
const colour = unstable_cache(colourOf, ['pantry-colour-1'])
// nor does its size: [width, height], or nothing if it cannot be read
const readSize = unstable_cache(sizeOf, ['pantry-size-1'])
const size = (src) => (src && !filmId(src) ? readSize(src).catch(() => undefined) : undefined)

// Everything the pantry shows, newest first.
export const shelfProjects = unstable_cache(async () => {
  const items = await readProjects()
  // side by side, or the first visit after a release takes too long
  const [colours, sizes, pages] = await Promise.all([
    Promise.all(items.map((item) => (item.fill ? null : colour(item.img, kindOf[item.category]).catch(() => null)))),
    Promise.all(items.map((item) => size(item.img))),
    Promise.all(items.map((item) => Promise.all((item.blocks ?? []).map(async (block) => ({ ...block, size: await size(block.src) }))))),
  ])
  const slugs = new Set()
  const used = []
  return items.map((item, i) => {
    const name = item.name ?? nameFrom(item.subtitle ?? item.title)
    let slug = slugOf(name) || item._id
    if (slugs.has(slug)) slug = `${slug}-${item._id.slice(-4)}`
    slugs.add(slug)
    const fill = item.fill ?? fillFor(colours[i], used.slice(-3))
    used.push(fill)
    const kind = kindOf[item.category]
    const film = filmId(item.img)
    return {
      id: item._id,
      slug,
      kind,
      name: lines(name),
      title: item.title,
      subtitle: item.subtitle ?? null,
      desc: item.desc,
      hashtag: item.hashtag ?? null,
      picture: film ? `https://i.ytimg.com/vi/${film}/mqdefault.jpg` : item.img,
      film: film && item.img,
      size: sizes[i],
      links: (item.link ?? []).map(({ site, url }) => ({ site, url })),
      skills: item.skills ?? [],
      status: item.status ?? null,
      story: item.story ?? {},
      glance: item.glance ?? [],
      flow: item.flow ?? [],
      timeline: item.timeline ?? [],
      blocks: pages[i].length ? pages[i] : null,
      fill,
      label: `/api/item/${item._id}/label?v=${versionOf(item)}`,
    }
  })
}, ['pantry-projects-5'], { tags: ['projects'], revalidate: 60 })

// changes with the picture, so a painted label can be kept for good
export const versionOf = (item) => createHash('sha256').update(`1 ${item.category} ${item.img}`).digest('hex').slice(0, 10)

// ---- changing them. Each gives back { project } or { errors }.
export async function addProject(from) {
  const { value, errors } = cleanProject(from)
  if (errors.length) return { errors }
  await dbConnect()
  const project = plain(await PortfolioItem.create(value))
  revalidateTag('projects')
  return { project }
}
export async function changeProject(id, from) {
  const project = await readProject(id)
  if (!project) return { missing: true, errors: ['No such project'] }
  const { value, errors } = cleanProject(from, { partial: true, kept: project })
  if (errors.length) return { errors }
  // the address is made from the name, so a new title or subtitle must not change it
  if ((value.title || value.subtitle !== undefined) && !value.name && !project.name) value.name = nameFrom(project.subtitle ?? project.title)
  const given = Object.entries(value)
  const $set = Object.fromEntries(given.filter(([, v]) => v !== null))
  const $unset = Object.fromEntries(given.filter(([, v]) => v === null).map(([key]) => [key, 1]))
  const change = { ...(Object.keys($set).length && { $set }), ...(Object.keys($unset).length && { $unset }) }
  const saved = await PortfolioItem.findByIdAndUpdate(id, change, { returnDocument: 'after', runValidators: true }).lean()
  revalidateTag('projects')
  return { project: whole(plain(saved)) }
}
export async function removeProject(id) {
  if (!isId(id)) return false
  await dbConnect()
  const gone = await PortfolioItem.findByIdAndDelete(id)
  revalidateTag('projects')
  return Boolean(gone)
}
export const isId = (id) => /^[a-f0-9]{24}$/i.test(id)
export async function readProject(id) {
  if (!isId(id)) return null
  await dbConnect()
  const found = await PortfolioItem.findById(id).select('-__v').lean()
  return found && whole(plain(found))
}
