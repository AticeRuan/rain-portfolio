import { PDFDocument, PDFString, rgb } from 'pdf-lib'
import fontkit from '@pdf-lib/fontkit'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { resume } from './content.js'

// Formal, text-selectable A4 layout inspired by Rain's 2024 CV. The PDF
// uses the same content as the site, with its own typography and pagination.
const PAGE = { width: 595.28, height: 841.89 }
const MARGIN = { left: 34, right: 30, top: 31, bottom: 39 }
const DIVIDER = 369
const LEFT = { x: MARGIN.left, width: DIVIDER - MARGIN.left - 15 }
const RIGHT = { x: DIVIDER + 15, width: PAGE.width - MARGIN.right - DIVIDER - 15 }
const FULL_WIDTH = PAGE.width - MARGIN.left - MARGIN.right
const palette = {
  paper: rgb(0.987, 0.974, 0.951),
  heading: rgb(0.53, 0.38, 0.22),
  ink: rgb(0.12, 0.12, 0.12),
  muted: rgb(0.34, 0.34, 0.34),
  line: rgb(0.64, 0.7, 0.72),
}

// Word wrap using the actual PDF font metrics; split an exceptionally long
// word too, so URLs or later edits cannot spill outside a column.
function wrap(value, font, size, width) {
  const words = value.trim().split(/\s+/)
  const lines = []
  let line = ''
  for (const word of words) {
    let rest = word
    while (font.widthOfTextAtSize(rest, size) > width) {
      if (line) { lines.push(line); line = '' }
      let end = 1
      while (end < rest.length && font.widthOfTextAtSize(rest.slice(0, end + 1), size) <= width) end++
      lines.push(rest.slice(0, end))
      rest = rest.slice(end)
    }
    if (!rest) continue
    const candidate = line ? `${line} ${rest}` : rest
    if (font.widthOfTextAtSize(candidate, size) > width && line) {
      lines.push(line)
      line = rest
    } else line = candidate
  }
  if (line) lines.push(line)
  return lines
}

const spacer = (height) => ({ height })
const heightOf = (lines) => lines.reduce((sum, line) => sum + line.height, 0)

function makeLayout(fonts) {
  const text = (value, width, options = {}) => {
    const { font = fonts.body, size = 9.5, leading = size * 1.24, indent = 0, colour = palette.ink, bullet = false, link } = options
    return wrap(value, font, size, width - indent).map((line, index) => ({
      text: line, font, size, height: leading, indent, colour,
      bullet: bullet && index === 0, link,
    }))
  }
  const heading = (value, width) => [
    ...text(value, width, { font: fonts.serif, size: 17, leading: 20, colour: palette.heading }),
    spacer(4),
  ]
  const entry = (item, width) => [
    ...text(item.title, width, { font: fonts.bold, size: 10.3, leading: 12.8 }),
    ...text(item.organisation, width, { font: fonts.italic, size: 9.1, leading: 11.1, colour: palette.muted }),
    ...text(item.date, width, { font: fonts.italic, size: 9.1, leading: 11.1, colour: palette.muted }),
    spacer(2),
    ...item.bullets.flatMap((bullet) => [
      ...text(bullet, width, { indent: 12, bullet: true }), spacer(1.5),
    ]),
    spacer(6),
  ]
  const section = (title, groups) => groups.map((lines, index) => ({ title, first: index === 0, lines }))
  const contact = (width) => section('Contact', resume.contact.map(({ label, text: value, href }) => [
    ...text(`${label}: ${value}`, width, { size: 9.4, leading: 11.8, link: href }),
    spacer(4),
  ]))
  const { education } = resume
  const educationBlocks = (width) => section('Education History', [[
    ...text(education.institution, width, { font: fonts.bold, size: 10.1, leading: 12.8 }),
    ...text(education.location, width, { size: 9.1, leading: 11.4, colour: palette.muted }),
    spacer(6),
    ...text(education.degree, width, { font: fonts.italic, size: 9.8, leading: 12.3 }),
    ...text(education.date, width, { size: 9.4, leading: 12 }),
    spacer(5),
    ...text('Relevant Coursework:', width, { font: fonts.bold, size: 9.4, leading: 12 }),
    ...text(education.coursework, width, { size: 9.35, leading: 12 }),
    spacer(11),
  ]])
  const skills = (width, groups, continued = false) => section(continued ? 'More Technical Skills' : 'Technical Skills', groups.map(({ group, items }) => [
    ...text(group, width, { font: fonts.bold, size: 9.5, leading: 12 }),
    ...text(items.join(', '), width, { size: 9.25, leading: 11.9 }),
    spacer(7),
  ]))
  return { text, heading, entry, section, contact, educationBlocks, skills }
}

function drawLines(doc, page, lines, x, top) {
  let y = top
  for (const line of lines) {
    if (line.text !== undefined) {
      const tx = x + line.indent
      const baseline = y - line.size
      if (line.bullet) page.drawText('•', { x: x + 3, y: baseline, size: line.size, font: line.font, color: line.colour })
      page.drawText(line.text, { x: tx, y: baseline, size: line.size, font: line.font, color: line.colour })
      if (line.link) {
        const width = line.font.widthOfTextAtSize(line.text, line.size)
        page.drawLine({ start: { x: tx, y: baseline - 1.4 }, end: { x: tx + width, y: baseline - 1.4 }, thickness: 0.45, color: palette.muted })
        const annotation = doc.context.obj({
          Type: 'Annot', Subtype: 'Link', Rect: [tx, baseline - 2, tx + width, y],
          Border: [0, 0, 0], A: { Type: 'Action', S: 'URI', URI: PDFString.of(line.link) },
        })
        page.node.addAnnot(doc.context.register(annotation))
      }
    }
    y -= line.height
  }
  return y
}

export async function generateResumePdf() {
  const doc = await PDFDocument.create()
  doc.setTitle(`${resume.name} | Resume`)
  doc.setAuthor(resume.name)
  doc.setSubject(resume.title)
  doc.setLanguage('en-NZ')
  doc.registerFontkit(fontkit)
  // Embed open-licence fonts so the formal typography is consistent across PDF viewers.
  const fontDirectory = path.join(process.cwd(), 'src/lib/resume/fonts')
  const embed = async (filename) => doc.embedFont(await readFile(path.join(fontDirectory, filename)), { subset: true })
  const fonts = {
    body: await embed('LiberationSans-Regular.ttf'),
    bold: await embed('LiberationSans-Bold.ttf'),
    italic: await embed('LiberationSans-Italic.ttf'),
    serif: await embed('LiberationSerif-Regular.ttf'),
    serifBold: await embed('LiberationSerif-Bold.ttf'),
  }
  const layout = makeLayout(fonts)
  const pages = []

  const startPage = (withProfile) => {
    const page = doc.addPage([PAGE.width, PAGE.height])
    pages.push(page)
    page.drawRectangle({ x: 0, y: 0, width: PAGE.width, height: PAGE.height, color: palette.paper })
    let y = PAGE.height - MARGIN.top
    const nameSize = withProfile ? 34 : 24
    page.drawText(resume.name.toUpperCase(), { x: MARGIN.left, y: y - nameSize, font: fonts.serifBold, size: nameSize, color: palette.heading })
    y -= withProfile ? 43 : 33
    y = drawLines(doc, page, layout.text(resume.title, FULL_WIDTH, { font: fonts.serif, size: withProfile ? 17.7 : 13.2, colour: palette.heading, leading: withProfile ? 23 : 17 }), MARGIN.left, y)
    y -= 6
    if (withProfile) {
      for (const paragraph of resume.profile) {
        y = drawLines(doc, page, layout.text(paragraph, FULL_WIDTH, { size: 10, leading: 12.5 }), MARGIN.left, y)
        y -= 4
      }
      if (resume.profileHighlight) {
        y = drawLines(doc, page, layout.text(resume.profileHighlight, FULL_WIDTH, { font: fonts.bold, size: 10, leading: 12.5 }), MARGIN.left, y)
        y -= 4
      }
    }
    page.drawLine({ start: { x: 0, y }, end: { x: PAGE.width, y }, thickness: 0.6, color: palette.line })
    page.drawLine({ start: { x: DIVIDER, y }, end: { x: DIVIDER, y: MARGIN.bottom }, thickness: 0.6, color: palette.line })
    return { page, top: y - 12 }
  }

  // Keep entries whole and repeat the section heading when it continues onto
  // a new page. Overflow creates another A4 page instead of reducing font size.
  const drawColumn = (page, top, column, blocks) => {
    let y = top
    let index = 0
    for (const block of blocks) {
      let heading = []
      if (block.first || index === 0) {
        const title = block.first ? block.title : `${block.title} (continued)`
        heading = layout.heading(title, column.width)
        if (index > 0) heading.unshift(spacer(5))
      }
      const lines = [...heading, ...block.lines]
      if (y - heightOf(lines) < MARGIN.bottom) break
      y = drawLines(doc, page, lines, column.x, y)
      index++
    }
    return blocks.slice(index)
  }

  const spread = (left, right, withProfile = false) => {
    do {
      const { page, top } = startPage(withProfile)
      const remainingLeft = drawColumn(page, top, LEFT, left)
      const remainingRight = drawColumn(page, top, RIGHT, right)
      if (remainingLeft.length === left.length && remainingRight.length === right.length && (left.length || right.length)) {
        // A profile might grow enough to consume the first page. Continue at
        // the normal header size, but reject a single overlong entry clearly.
        if (!withProfile) throw new Error('A resume entry is too long to fit on an A4 page.')
      }
      left = remainingLeft
      right = remainingRight
      withProfile = false
    } while (left.length || right.length)
  }

  const recent = resume.projects.filter((item) => item.recent)
  const earlier = resume.projects.filter((item) => !item.recent)
  const currentWork = resume.work.slice(0, 1)
  const earlierWork = resume.work.slice(1)
  const projectBlocks = (title, items, width) => layout.section(title, items.map((item) => layout.entry(item, width)))

  const primaryGroups = ['Data Engineering & Analytics', 'Development & Automation', 'Design & Prototyping', 'Frontend & Mobile Development']
  const primarySkills = primaryGroups.map((group) => resume.skills.find((skill) => skill.group === group)).filter(Boolean)
  const remainingSkills = resume.skills.filter((skill) => !primaryGroups.includes(skill.group))

  // Put recent product work and current data engineering experience on
  // the opening page, with earlier projects and work on the following page.
  spread([
    ...projectBlocks('Recent Project Experience', recent, LEFT.width),
    ...projectBlocks('Work Experience', currentWork, LEFT.width),
  ], [
    ...layout.contact(RIGHT.width),
    ...layout.educationBlocks(RIGHT.width),
    ...layout.skills(RIGHT.width, primarySkills),
  ], true)
  if (earlier.length || earlierWork.length) {
    spread([
      ...projectBlocks('Earlier Project Experience', earlier, LEFT.width),
    ], [
      ...projectBlocks('Earlier Work Experience', earlierWork, RIGHT.width),
      ...layout.skills(RIGHT.width, remainingSkills, true),
    ])
  }

  pages.forEach((page, index) => {
    const number = `${index + 1} / ${pages.length}`
    const size = 8.6
    page.drawText(number, { x: (PAGE.width - fonts.body.widthOfTextAtSize(number, size)) / 2, y: 19, font: fonts.body, size, color: palette.muted })
  })
  return doc.save()
}
