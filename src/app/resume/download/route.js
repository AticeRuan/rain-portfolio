import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { renderResume } from '@/lib/resume/markup'
import { resumeStyles } from '@/lib/resume/styles'

export const dynamic = 'force-static'
export const runtime = 'nodejs'

const asset = (path, mime) => `data:${mime};base64,${readFileSync(join(process.cwd(), path)).toString('base64')}`

export function GET() {
  // All fonts and paint textures are embedded, so the file is self-contained.
  const brush = asset('src/assets/fonts/DarumadropOne-latin.woff2', 'font/woff2')
  const hand = asset('src/assets/fonts/PlaypenSans-latin.woff2', 'font/woff2')
  const offlineStyles = resumeStyles.replace(/url\('\/paint\/([^']+)'\)/g, (_, filename) =>
    `url('${asset(`public/paint/${filename}`, 'image/webp')}')`
  )
  const licence = readFileSync(join(process.cwd(), 'src/assets/fonts/OFL.txt'), 'utf8')
  const html = `<!doctype html>
<html lang="en-NZ">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rain Ruan | Resume</title>
<!-- Embedded fonts are distributed under the SIL Open Font License.
${licence.replace(/--/g, '- -')}
-->
<style>
@font-face { font-family: ResumeBrush; src: url('${brush}') format('woff2'); font-weight: 400; font-display: swap; }
@font-face { font-family: ResumeHand; src: url('${hand}') format('woff2'); font-weight: 100 800; font-display: swap; }
body { margin: 0; padding: 48px 3vw; background: #f6c53a; font-synthesis-weight: none; }
.resume-paper { --resume-brush: ResumeBrush, sans-serif; --resume-hand: ResumeHand, sans-serif; }
${offlineStyles}
@media (max-width: 699px) { body { padding: 36px 3vw; } }
@media print { body { background: white; padding: 0; } }
</style>
</head>
<body>
<main><article class="resume-paper">${renderResume()}</article></main>
</body>
</html>`
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': 'attachment; filename="Rain_Ruan_Resume.html"',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
