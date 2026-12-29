import { createHmac } from 'node:crypto'
import { checkLetter } from './check.js'

const HOUR = 3600e3
export const BIGGEST = 32 * 1024 // bytes of a request; 5000 characters fit in any script
export const EACH = 5 // letters an hour from one visitor
export const ALL = 100 // letters a day from everybody

// Only the site's own page may post: a browser always says where from.
export function fromHere(headers) {
  try {
    return new URL(headers.get('origin')).host === headers.get('host')
  } catch {
    return false
  }
}

// One visitor, for one day, without keeping their address.
export function markOf(headers, secret, now = Date.now()) {
  const address = headers.get('x-real-ip') || headers.get('x-forwarded-for')?.split(',')[0].trim() || ''
  return address && createHmac('sha256', secret).update(`${new Date(now).toISOString().slice(0, 10)} ${address}`).digest('hex').slice(0, 24)
}

// Answers with an HTTP status and, unless the letter is kept, why it is not.
export async function postLetter(given, visitor, Letter, now = Date.now()) {
  // a field nobody sees: only a machine writes in it
  if (given?.fold) return { status: 400, error: 'refused' }
  const { letter, error } = checkLetter(given)
  if (error) return { status: 400, error }
  if (await Letter.exists({ _id: letter._id })) return { status: 200 }
  const [mine, all] = await Promise.all([
    visitor ? Letter.countDocuments({ visitor, createdAt: { $gt: new Date(now - HOUR) } }) : 0,
    Letter.countDocuments({ createdAt: { $gt: new Date(now - 24 * HOUR) } }),
  ])
  if (mine >= EACH || all >= ALL) return { status: 429, error: 'many' }
  try {
    await Letter.create({ ...letter, visitor })
  } catch (problem) {
    // the same letter came twice at once: it is there
    if (problem?.code !== 11000) throw problem
  }
  return { status: 201 }
}
