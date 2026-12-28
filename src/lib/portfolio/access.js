import { createHmac, hkdfSync, randomUUID, timingSafeEqual } from 'node:crypto'
import { NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import Spent from '@/models/spent'

// One key, PORTFOLIO_KEY, opens everything that changes the portfolio. It is
// kept only in the environment. Without it, or if it is too short to be safe,
// nothing can be changed from outside.
const key = () => (process.env.PORTFOLIO_KEY?.length >= 20 ? process.env.PORTFOLIO_KEY : null)
export const hasKey = () => key() !== null
const digest = (text) => createHmac('sha256', 'compare').update(text).digest()
export const isKey = (given) => hasKey() && typeof given === 'string' && timingSafeEqual(digest(given), digest(key()))

// ---- signed notes: what was agreed, for what use, and until when. A new key
// makes all of them worthless at once.
const seal = (body) => createHmac('sha256', Buffer.from(hkdfSync('sha256', key(), '', 'portfolio notes', 32))).update(body).digest('base64url')
export function sign(use, content, seconds) {
  const body = Buffer.from(JSON.stringify({ ...content, use, id: randomUUID(), until: Math.floor(Date.now() / 1000) + seconds })).toString('base64url')
  return `${body}.${seal(body)}`
}
export function open(use, note) {
  if (!hasKey() || typeof note !== 'string') return null
  const [body, mark, more] = note.split('.')
  if (!mark || more !== undefined) return null
  if (!timingSafeEqual(digest(mark), digest(seal(body)))) return null
  const content = JSON.parse(Buffer.from(body, 'base64url').toString())
  return content.use === use && content.until > Date.now() / 1000 ? content : null
}
// true the first time only
export async function spend({ id, until }) {
  await dbConnect()
  try {
    await Spent.create({ _id: id, until: new Date(until * 1000) })
    return true
  } catch (error) {
    if (error.code === 11000) return false
    throw error
  }
}
export async function isSpent(id) {
  await dbConnect()
  return Boolean(await Spent.exists({ _id: id }))
}

export const bearer = (req) => req.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? null
// For the API: an answer that turns the request away, or nothing.
export function turnAway(req) {
  if (!hasKey()) return NextResponse.json({ success: false, message: 'Changes are switched off: PORTFOLIO_KEY is not set' }, { status: 503 })
  if (!isKey(bearer(req))) return NextResponse.json({ success: false, message: 'This needs the portfolio key' }, { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } })
}

// The address people use for the site, not the one the server has behind it.
export const originOf = (req) => {
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  const scheme = req.headers.get('x-forwarded-proto')?.split(',')[0] ?? new URL(req.url).protocol.replace(':', '')
  return `${scheme}://${host}`
}
