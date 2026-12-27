import { generateResumePdf } from '@/lib/resume/pdf'

export const dynamic = 'force-static'
export const runtime = 'nodejs'

export async function GET() {
  const pdf = await generateResumePdf()
  return new Response(pdf, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': 'attachment; filename="Rain_Ruan_Resume.pdf"',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
