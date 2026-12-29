import { createDecipheriv } from 'node:crypto'
import { gunzipSync } from 'node:zlib'
import sealed from './preview.json'

// For a preview: fields that go over those of a project, by its id. An id that
// is not in the database is a project of its own. The texts are not agreed yet
// and this repository is public, so they are sealed (tools/preview-texts), and
// only this branch's previews have the key. Without it, as on the live site,
// there is nothing.
function open(key) {
  const [iv, tag, data] = ['iv', 'tag', 'data'].map((part) => Buffer.from(sealed[part], 'base64'))
  const box = createDecipheriv('aes-256-gcm', Buffer.from(key, 'hex'), iv).setAuthTag(tag)
  return JSON.parse(gunzipSync(Buffer.concat([box.update(data), box.final()])))
}
export const texts = process.env.PREVIEW_TEXTS_KEY && process.env.VERCEL_ENV !== 'production' ? open(process.env.PREVIEW_TEXTS_KEY) : {}
// goes into the name of what is kept, so that new texts show at once
export const edition = Object.keys(texts).length ? sealed.tag : ''
