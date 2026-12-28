import { NextResponse } from 'next/server'
import { turnAway } from '@/lib/portfolio/access'
import { answer, refuse } from '@/lib/portfolio/answers'
import { addProject, readProjects } from '@/lib/portfolio/projects'

// Adds a project. What it may contain is in lib/portfolio/schema.js.
export async function POST(req) {
  const no = turnAway(req)
  if (no) return no
  return answer(async () => {
    const { project, errors } = await addProject(await req.json().catch(() => null))
    if (errors) return refuse(errors)
    return NextResponse.json({ success: true, data: project, message: 'Portfolio item created successfully' }, { status: 201 })
  })
}

export async function GET() {
  try {
    const portfolioItems = await readProjects()

    return NextResponse.json(
      {
        success: true,
        count: portfolioItems.length,
        data: portfolioItems,
      },
      { status: 200 },
    )
  } catch (error) {
    console.error('Error fetching portfolio items:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Failed to fetch portfolio items',
        error: error.message,
      },
      { status: 500 },
    )
  }
}
