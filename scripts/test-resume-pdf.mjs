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
  for (const skill of ['Enterprise Solutions', 'Vibe Coding', 'MCP Configuration & Integration', 'Context Engineering', 'SAP BW', 'SQL', 'dbt Cloud', 'ETL', 'Power BI', 'Database Design', 'AWS', 'Amazon Athena']) {
    assert.ok(items.includes(skill))
  }
  assert.ok(resume.work[0].title.includes('Data Engineering'))
  assert.ok(resume.work[0].bullets.some((bullet) => bullet.includes('Next Gen Data programme') && bullet.includes('business stakeholders')))
  assert.ok(resume.profile.join(' ').includes('analytics engineering skills'))
  assert.equal('awards' in resume, false)
})

test('the recipe book holds the same facts on both kinds of page', async () => {
  const { makePages } = await import('../src/lib/resume/pages.js')
  const spread = makePages(false)
  const phone = makePages(true)
  assert.equal(spread.copy.length % 2, 0, 'an open book shows two pages')
  for (const { where, copy } of [spread, phone]) {
    const html = copy.join('')
    for (const job of resume.work) for (const text of [job.title, job.organisation, job.date]) assert.ok(html.includes(text), text)
    for (const group of resume.skills) {
      assert.ok(group.webItems.every((item) => group.items.includes(item)))
      for (const item of group.webItems) assert.ok(html.includes(`<li>${item.replaceAll('&', '&amp;')}</li>`), item)
    }
    for (const text of [resume.name, resume.title, resume.profileHighlight, resume.education.degree, resume.education.institution]) assert.ok(html.includes(text.replaceAll('&', '&amp;')), text)
    assert.ok(html.includes('href="/resume/download"'))
    // the contents page leads to the chapters
    for (const id of ['work', 'skills', 'education', 'away']) assert.match(copy[1], new RegExp(`data-go="${id}".*?<span>${where[id] + 1}</span>`))
    assert.ok(!html.includes('undefined'))
  }
})

test('the page starts with the book where the room leaves it', async () => {
  const { closedBook, placeBook } = await import('../src/components/recipe/place.js')
  const { scenes } = await import('../src/components/room/scenes.js')
  for (const [W, H] of [[1440, 900], [1280, 640], [390, 664], [375, 553], [844, 390], [1024, 1366]]) {
    const book = closedBook(W, H)
    const land = scenes.recipe.wide(W, H)
    assert.ok(Math.abs(land.y * H - book.y) < 1e-6 && Math.abs(land.h * H - book.h) < 1e-6)
    assert.ok(book.y - book.h / 2 > 0 && book.y + book.h / 2 < H, `${W}x${H} fits`)
    const { vars } = placeBook(W, H, true)
    assert.ok(parseFloat(vars['--by']) + parseFloat(vars['--PH']) <= H, `${W}x${H} open`)
  }
})
