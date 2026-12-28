import { NextResponse } from 'next/server'
import dbConnect from '@/lib/dbConnect'
import { BIGGEST, fromHere, markOf, postLetter } from '@/lib/letters/post'
import Letter from '@/models/letter'

const say = ({ status, error }) => NextResponse.json(error ? { success: false, error } : { success: true }, { status, headers: { 'Cache-Control': 'no-store' } })

// Takes a letter from the contact page and keeps it in the database. There is
// no way to read letters here.
export async function POST(req) {
  if (!fromHere(req.headers)) return say({ status: 403, error: 'refused' })
  if (Number(req.headers.get('content-length')) > BIGGEST) return say({ status: 413, error: 'message' })
  let given
  try {
    const body = await req.text()
    if (Buffer.byteLength(body) > BIGGEST) return say({ status: 413, error: 'message' })
    given = JSON.parse(body)
  } catch {
    return say({ status: 400, error: 'refused' })
  }
  try {
    await dbConnect()
    return say(await postLetter(given, markOf(req.headers, process.env.MONGODB_URI), Letter))
  } catch (problem) {
    console.error('A letter was not kept:', problem.name, problem.code ?? '')
    return say({ status: 503, error: 'failed' })
  }
}
