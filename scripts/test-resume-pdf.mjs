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
  assert.ok(resume.projects.some((project) => project.title.startsWith('Danzi')))
  assert.ok(resume.projects.some((project) => project.title.startsWith('HupCast') && project.bullets.some((bullet) => bullet.includes('Model Context Protocol'))))
  const items = [...resume.skills, ...resume.tools.flatMap(({ parts }) => parts)].flatMap((part) => part.items)
  for (const skill of ['Data Modelling', 'ELT Development', 'Database Design', 'AI-Assisted Development', 'MCP Integration', 'Context Engineering', 'SAP BW', 'SQL', 'dbt Cloud', 'Power BI', 'Redshift', 'Athena', 'Excel']) {
    assert.ok(items.includes(skill))
  }
  assert.ok(resume.work[0].title.includes('Data Engineering'))
  assert.ok(resume.work[0].bullets.some((bullet) => bullet.includes('Next Gen Data programme') && bullet.includes('business stakeholders')))
  assert.ok(resume.profile.join(' ').includes('analytics engineering'))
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
    for (const { label, items, web = items } of resume.tools.flatMap(({ parts }) => parts)) {
      assert.ok(web.every((item) => items.some((full) => full.startsWith(item))))
      if (label) assert.ok(html.includes(`<li class="label">${label.replaceAll('&', '&amp;')}</li>`), label)
      for (const item of web) assert.ok(html.includes(`<li>${item.replaceAll('&', '&amp;')}</li>`), item)
    }
    for (const { label, items } of resume.skills) for (const text of [`<h3>${label}</h3>`, ...items.map((item) => `<li>${item.replaceAll('&', '&amp;')}</li>`)]) assert.ok(html.includes(text), text)
    for (const text of [resume.name, resume.title, resume.page.profileHighlight, resume.education.degree, resume.education.institution, resume.education.award]) assert.ok(html.includes(text.replaceAll('&', '&amp;')), text)
    assert.ok(html.includes('href="/resume/download"'))
    // Rain Dev: from the first page's words and from the last page
    assert.equal(html.split('href="https://rain-dev.site/en/" target="_blank"').length, 3)
    // the contents page leads to the chapters
    for (const id of ['work', 'skills', 'education', 'away']) assert.match(copy[1], new RegExp(`data-go="${id}".*?<span>${where[id] + 1}</span>`))
    assert.ok(!html.includes('undefined'))
  }
})

test('on a small screen the words go on to more pages, none lost', async () => {
  const { makePages } = await import('../src/lib/resume/pages.js')
  const words = (book) => new Set(book.copy.join(' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter((w) => w && !/^\d+$/.test(w)))
  // a rough measure: the length of the words, on ever smaller pages
  for (const phone of [false, true]) for (const room of [900, 420, 260, 160]) {
    const heightOf = (html) => html.replace(/<[^>]+>/g, '').length / room
    const book = makePages(phone, heightOf)
    assert.ok(book.copy.every((html) => heightOf(html) <= 1), `${room}: every page fits`)
    if (!phone) assert.equal(book.copy.length % 2, 0)
    const have = words(book)
    for (const word of words(makePages(phone))) assert.ok(have.has(word), `${room}: ${word}`)
    for (const n of Object.values(book.where)) assert.ok(n < book.copy.length)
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
