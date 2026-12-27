import assert from 'node:assert/strict'
import { test } from 'node:test'
import { PDFDocument } from 'pdf-lib'
import { generateResumePdf } from '../src/lib/resume/pdf.js'
import { resume } from '../src/lib/resume/content.js'

test('resume generates a two-page A4 PDF with contact links', async () => {
  const bytes = await generateResumePdf()
  assert.equal(Buffer.from(bytes.subarray(0, 5)).toString(), '%PDF-')
  const document = await PDFDocument.load(bytes)
  assert.equal(document.getPageCount(), 2)
  for (const page of document.getPages()) {
    assert.ok(Math.abs(page.getWidth() - 595.28) < 0.1)
    assert.ok(Math.abs(page.getHeight() - 841.89) < 0.1)
  }
  assert.equal(document.getTitle(), `${resume.name} | Resume`)
  assert.ok(document.getPage(0).node.Annots().size() >= resume.contact.length)
})

test('latest projects and AI integration skills remain in the shared data', () => {
  assert.ok(resume.projects.some((project) => project.title.startsWith('Danzi') && project.organisation.includes('In development')))
  assert.ok(resume.projects.some((project) => project.title.startsWith('HupCast') && project.bullets.some((bullet) => bullet.includes('Model Context Protocol'))))
  const items = resume.skills.flatMap((group) => group.items)
  for (const skill of ['Vibe Coding', 'MCP Configuration & Integration', 'Prompt Engineering', 'SAP BW', 'SQL', 'dbt', 'Database Design', 'AWS', 'Amazon Athena']) {
    assert.ok(items.includes(skill))
  }
  assert.ok(resume.work[0].title.includes('Data Engineering'))
  assert.ok(resume.work[0].bullets.some((bullet) => bullet.includes('Next Gen Data programme') && bullet.includes('business stakeholders')))
  assert.ok(resume.profile.join(' ').includes('analytics engineering skills'))
  assert.equal('awards' in resume, false)
})

test('web resume summarises every entry and preserves key skills', async () => {
  const { renderResume } = await import('../src/lib/resume/markup.js')
  const html = renderResume()
  const entries = [...resume.work, ...resume.projects]
  assert.equal((html.match(/class="resume-summary"/g) || []).length, entries.length)
  for (const entry of entries) {
    assert.ok(entry.webSummary)
    assert.ok(entry.webSummary.length < entry.bullets.join(' ').length)
  }
  for (const skill of ['SAP BW', 'SQL', 'dbt', 'Database Design', 'AWS', 'Amazon Athena', 'Vibe Coding', 'MCP Configuration &amp; Integration', 'Prompt Engineering']) {
    assert.ok(html.includes(skill), `Missing online skill: ${skill}`)
  }
  assert.ok(html.includes('<strong>' + resume.profileHighlight + '</strong>'))
  assert.ok(resume.profileHighlight.includes('automating repetitive tasks'))
  assert.ok(html.includes('Next Gen Data programme'))
  assert.ok(html.includes('In development'))
  assert.ok(!html.includes('Relevant Coursework'))
  assert.ok(!html.includes('full-refresh testing'))
  assert.ok(!html.includes('server-side input validation'))
  assert.ok(resume.work[0].bullets.some((bullet) => bullet.includes('full-refresh testing')))
  assert.ok(resume.projects.find((item) => item.title.startsWith('HupCast')).bullets.some((bullet) => bullet.includes('server-side input validation')))
  for (const group of resume.skills) {
    assert.ok(group.webItems.every((item) => group.items.includes(item)))
  }
})
