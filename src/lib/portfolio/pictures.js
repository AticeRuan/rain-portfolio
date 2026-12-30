import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import dbConnect from '@/lib/dbConnect'
import Picture from '@/models/picture'
import { labelSize, mainHue, paintLabel } from './gouache'
import { filmId, isPicture } from './schema'

const get = async (url) => {
  const answer = await fetch(url, { signal: AbortSignal.timeout(6000), cache: 'no-store' })
  if (!answer.ok) throw new Error(`${answer.status} for ${new URL(url).hostname}`)
  return Buffer.from(await answer.arrayBuffer())
}
// The picture a project shows on its package: its own, or its film's cover.
async function load(img) {
  const film = filmId(img)
  if (film) return get(`https://i.ytimg.com/vi/${film}/maxresdefault.jpg`).catch(() => get(`https://i.ytimg.com/vi/${film}/mqdefault.jpg`))
  if (!isPicture(img)) throw new Error('Not a picture this site may show')
  if (img.startsWith('/api/picture/')) return readPicture(img.split('/').pop())
  // next.config.mjs sends these files along with the server
  if (img.startsWith('/')) return readFile(path.join(process.cwd(), 'public', img))
  return get(img)
}
async function forLabel(img, kind) {
  const { width, height } = labelSize(kind)
  const { data } = await sharp(await load(img)).rotate().resize(width, height, { fit: 'cover' }).flatten({ background: '#fffdf2' }).toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return data
}
export const colourOf = async (img, kind) => mainHue(await forLabel(img, kind))
// as it is shown, so that a page can keep its place
export async function sizeOf(img) {
  const { width, height, orientation } = await sharp(await load(img)).metadata()
  return orientation > 4 ? [height, width] : [width, height]
}
export async function labelOf(img, kind) {
  const { data, width, height } = paintLabel(await forLabel(img, kind), kind)
  return sharp(data, { raw: { width, height, channels: 4 } }).webp({ quality: 85 }).toBuffer()
}

// ---- pictures uploaded to the site
export async function keepPicture(bytes, id) {
  const data = await sharp(bytes, { limitInputPixels: 50e6 }).rotate().resize(1800, 1800, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 84 }).toBuffer()
  await dbConnect()
  const { _id } = await Picture.create(id ? { _id: id, data } : { data })
  return `/api/picture/${_id}`
}
export async function readPicture(id) {
  await dbConnect()
  const found = await Picture.findById(id)
  if (!found) throw new Error('No such picture')
  return found.data
}
