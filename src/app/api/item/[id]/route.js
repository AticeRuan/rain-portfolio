import { NextResponse } from 'next/server'
import { turnAway } from '@/lib/portfolio/access'
import { answer, refuse } from '@/lib/portfolio/answers'
import { changeProject, readProject, removeProject } from '@/lib/portfolio/projects'

const none = () => refuse(['No such project'], 404)

export const GET = (req, { params }) => answer(async () => {
  const project = await readProject((await params).id)
  return project ? NextResponse.json({ success: true, data: project }) : none()
})

// Changes only the fields it is given; null takes an optional one away.
export async function PATCH(req, { params }) {
  const no = turnAway(req)
  if (no) return no
  return answer(async () => {
    const { project, errors, missing } = await changeProject((await params).id, await req.json().catch(() => null))
    if (missing) return none()
    return errors ? refuse(errors) : NextResponse.json({ success: true, data: project })
  })
}

export async function DELETE(req, { params }) {
  const no = turnAway(req)
  if (no) return no
  return answer(async () => ((await removeProject((await params).id)) ? NextResponse.json({ success: true }) : none()))
}
