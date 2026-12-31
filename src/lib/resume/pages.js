import { resume } from './content.js'
import { byId } from '../../components/doodles/doodles.js'

// The recipe book's pages, as markup. The facts are the shared resume content,
// in its `page` wording; the kitchen words are only small labels beside plain
// titles. Projects are left to the portfolio and the PDF.
//
// Nothing scrolls: every chapter has its designed pages, and the same words as
// `parts`. Where a designed page is too tall for the screen, the chapter's parts
// are dealt out over as many pages as they need.

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
// the pictures' sizes keep their room before they have loaded
const sizes = { tools: [422, 418], cake: [600, 472], bag: [464, 552], 'dish-data': [680, 464], 'dish-app': [580, 544], 'dish-web': [648, 452] }
const img = (name, cls = '') => {
  const [w, h] = sizes[name] ?? [236, 324]
  return `<img class="${cls}" src="/paint/recipe/${name}.webp" width="${w}" height="${h}" alt="" draggable="false">`
}
const chips = (items, colour = '') => `<ul class="chips ${colour}">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
const head = (small, big) => `<header><p class="small">${small}</p><h2>${big}</h2></header>`

// one of Rain's own drawings, in the free space of a page (recipeBook.jsx)
const doodles = { contents: ['cherries', 260, 325], skills: ['pomegranate', 300, 359] }
const doodle = ([id, w, h], cls = '') => `<button type="button" class="doodle page-doodle ${cls}" data-doodle="${id}" data-sound="say" aria-label="${byId[id].name}"><span class="drawing"><img src="/paint/rain/${id}-base.webp" width="${w}" height="${h}" alt="" draggable="false"></span></button>`
// under a page's words; pages that stand in the middle go on doing so
const drawn = (html, art, cls) => `<div class="drawn"><div class="words${/^(<div class="(tight( bare)?|flow headed)">)?<header/.test(html) ? '' : ' middle'}">${html}</div>${doodle(art, cls)}</div>`

// "Ingredients" are the tools named in each job's own bullets.
const [bi, intern, web] = resume.work
const used = [
  ['SAP BW', 'SQL', 'dbt Cloud', 'AWS', 'Amazon Redshift', 'Amazon QuickSight', 'Git'],
  ['Mobile development', 'Database design', 'API development'],
  ['Next.js', 'React', 'Framer Motion', 'Tailwind CSS', 'Figma'],
]
const facts = (job) => `<p class="facts"><b>${esc(job.organisation)}</b><span>${esc(job.date)}</span></p>`
const dish = (job, art, tools) => `<section class="dish">${img(art, 'dish-art')}<h3>${esc(job.title)}</h3>${facts(job)}<p>${esc(job.page.join(' '))}</p>${chips(tools)}</section>`
const lead = (job, art) => `<div class="lead">${img(art, 'lead-art')}<h3>${esc(job.title)}</h3>${facts(job)}</div>`

// Two kinds of shelf: what Rain can do, then the tools for it.
const cans = resume.skills.map(({ label, items }) => ({ group: label, parts: [{ items }] }))
const goods = [...cans, ...resume.tools]
const jars = ['jar-back', 'jar-front', 'jar-design', 'jar-data', 'jar-cloud', 'jar-auto']
const colours = ['mint', 'yel', 'peach', 'mint', 'blue', 'yel']
// what the page shows of a shelf: each item with its part's label
const shown = (i) => goods[i].parts.flatMap(({ label, items, web = items }) => web.map((item) => [label, item]))
// a row of chips for each part, its label in front
const rows = (list, colour) => [...new Set(list.map(([label]) => label))]
  .map((name) => chips(list.filter(([label]) => label === name).map(([, item]) => item), colour).replace('<li>', name ? `<li class="label">${esc(name)}</li><li>` : '<li>')).join('')
const shelf = (i, list = shown(i)) => `<section class="shelf">${img(jars[i])}<div><h3>${esc(goods[i].group)}</h3>${rows(list, colours[i])}</div></section>`
// a long shelf on n pages
const shelfOn = (i) => (n) => {
  const list = shown(i)
  const each = Math.ceil(list.length / n)
  return Array.from({ length: Math.ceil(list.length / each) }, (_, k) => shelf(i, list.slice(k * each, (k + 1) * each)))
}
const canHead = head('What I can cook', 'Core skills')
const toolHead = head('Ingredients', 'Tools &amp; technologies')

const e = resume.education
const method = (list, start = 1) => `<ol class="method" start="${start}" style="counter-reset:m ${start - 1}">${list.map((b) => `<li>${esc(b)}</li>`).join('')}</ol>`
const biDish = `<section class="dish first">${img('dish-data', 'dish-art')}<h3>${esc(bi.title)}</h3>${facts(bi)}<h4>Ingredients</h4>${chips(used[0])}`
const school = `<h3>${esc(e.degree)}</h3><p class="facts"><b>${esc(e.institution)}</b><span>${esc(e.location)}</span><span>${esc(e.date)}</span></p><p class="award">${esc(e.award)}</p>`

const name = `<h1>${esc(resume.name)}</h1><p class="role">${esc(resume.title)}</p>`
// Rain Dev, the site of Rain's own apps
const apps = (words) => `<a class="apps" href="${resume.contact.find(({ label }) => label === 'Live apps').href}" target="_blank" rel="noopener">${words}</a>`
const profile = resume.page.profile.map((t) => `<p>${esc(t).replace('apps of my own', apps)}</p>`)
const mark = `<p class="mark"><span>${esc(resume.page.profileHighlight)}</span></p>`

const line = ([id, title, note]) => `<li><button type="button" data-sound="" data-go="${id}"><b>${title}</b><i></i><span>{${id}}</span><small>${note}</small></button></li>`
const lines = [['work', 'Work experience', 'Main dishes'], ['skills', 'Skills and tools', 'What I can cook, and with what'], ['education', 'Education', 'Cooking school'], ['away', 'Full resume', 'To take away, as a PDF']].map(line)
const contents = (list) => `<ol class="contents">${list.join('')}</ol>`

const bag = `${img('bag', 'bag')}<h2>Take it home</h2>`
const download = '<p>The whole resume on paper, projects included.</p><a class="btn red" href="/resume/download" download="Rain_Ruan_Resume.pdf">Download PDF</a>'
const more = `<p class="more"><a href="/portfolio">See my work in the Pantry</a>${apps('View my live apps')}<a href="/contact">Talk over a cup of tea</a></p>`

// A part that is a function gives itself in n pieces, for a screen too small for
// all of it.
const chapters = (phone) => [
  {
    id: 'hello',
    pages: [`<div class="hello">${img('tools', 'hello-art')}<p class="small">From the cook</p>${name}${profile.join('')}${mark}</div>`],
    parts: [`<div class="title">${img('tools', 'lead-art')}<p class="small">From the cook</p>${name}</div>`, ...profile, mark],
  },
  { id: 'contents', pages: [head('Contents', 'What’s inside') + contents(lines)], parts: [head('Contents', 'What’s inside'), ...lines.map((l) => contents([l]))] },
  {
    id: 'work',
    pages: phone
      ? [`${head('Main dishes', 'Work experience')}${biDish}</section>`, `<div class="mid"><p class="small">${esc(bi.title)}</p><h4>Method</h4>${method(bi.page)}</div>`,
        `<div class="mid two">${dish(intern, 'dish-app', used[1])}</div>`, `<div class="mid two">${dish(web, 'dish-web', used[2])}</div>`]
      : [`${head('Main dishes', 'Work experience')}${biDish}<h4>Method</h4>${method(bi.page)}</section>`, `<div class="two">${dish(intern, 'dish-app', used[1])}${dish(web, 'dish-web', used[2])}</div>`],
    parts: [head('Main dishes', 'Work experience'), lead(bi, 'dish-data'), `<div><h4>Ingredients</h4>${chips(used[0], 'yel')}</div>`,
      `<div><h4>Method</h4>${method(bi.page.slice(0, 1))}</div>`, ...bi.page.slice(1).map((b, i) => method([b], i + 2)),
      ...[[intern, 'dish-app', used[1], 'mint'], [web, 'dish-web', used[2], 'yel']].flatMap(([job, art, tools, colour]) => [lead(job, art), `<p>${esc(job.page.join(' '))}</p>`, chips(tools, colour)])],
  },
  {
    id: 'skills',
    pages: [canHead + shelf(0) + shelf(1) + shelf(2)],
    parts: [canHead, ...[0, 1, 2].map(shelfOn)],
  },
  // under the Skills tab as well, but always from the top of a page
  {
    id: 'tools',
    pages: [toolHead + shelf(3) + shelf(4), `<div class="shelves">${shelf(5)}</div>`],
    parts: [toolHead, ...[3, 4, 5].map(shelfOn)],
  },
  {
    id: 'education',
    pages: [`${head('Cooking school', 'Education')}<div class="school">${img('cake', 'cake')}${school}</div>`],
    parts: [head('Cooking school', 'Education'), `<div class="lead">${img('cake', 'lead-art')}${school}</div>`],
  },
  { id: 'away', pages: [`<div class="away">${bag}${download}${more}</div>`], parts: [`<div class="away">${bag}</div>`, `<div class="away">${download}</div>`, `<div class="away">${more}</div>`] },
]

const isHead = (part) => typeof part === 'string' && part.startsWith('<header')
const flow = (parts) => `<div class="flow${isHead(parts[0]) ? ' headed' : ''}">${parts.join('')}</div>`

// Deals parts out over the fewest pages, about equally full. `heightOf` gives a
// page's height as a share of the room there is.
function deal(parts, heightOf) {
  const all = parts.flatMap((part, i) => {
    if (typeof part === 'string') return part
    // the first one also has the chapter's title over it, if it can
    const above = i && isHead(parts[i - 1]) && heightOf(flow([parts[i - 1], part(4)[0]])) <= 1 ? [parts[i - 1]] : []
    let n = 1
    while (n < 4 && part(n).some((piece, k) => heightOf(flow(k ? [piece] : [...above, piece])) > 1)) n++
    return part(n)
  })
  const best = [{ pages: 0, cost: 0, cut: [] }]
  for (let end = 1; end <= all.length; end++) {
    for (let start = end - 1; start >= 0; start--) {
      const h = heightOf(flow(all.slice(start, end)))
      if (h > 1 && start < end - 1) break
      const before = best[start]
      // a title does not stand at the foot of a page, nor a job's name, and a
      // job's tools do not stand alone at the top
      const parted = end < all.length && (isHead(all[end - 1]) || all[end - 1].startsWith('<div class="lead"') || all[end].startsWith('<ul class="chips'))
      const cost = before.cost + (1 - h) ** 2 + (parted ? 3 : 0)
      const pages = before.pages + 1
      const now = best[end]
      if (!now || pages < now.pages || (pages === now.pages && cost < now.cost)) best[end] = { pages, cost, cut: [...before.cut, [start, end]] }
    }
  }
  return best[all.length].cut.map(([a, b]) => flow(all.slice(a, b)))
}

// The whole book: its pages, and the page each chapter opens. Without a measure
// it is the designed pages.
export function makePages(phone, heightOf = () => 0) {
  const fits = (html) => heightOf(html) <= 1
  // as designed, then with smaller pictures, then without the small notes
  const ways = [(html) => html, (html) => `<div class="tight">${html}</div>`, (html) => `<div class="tight bare">${html}</div>`]
  const made = chapters(phone).map(({ id, pages, parts }) => {
    const designed = pages.map((html) => ways.map((way) => way(html)).find(fits) ?? null)
    return { id, copy: designed.includes(null) ? deal(parts, heightOf) : designed }
  })
  // a drawing goes on the first page of its chapter with room for it, smaller or
  // with the words closer if need be; otherwise on a page of its own, so that it
  // can always be found
  const tight = (html) => (html.startsWith('<div class="flow') ? html : `<div class="tight">${html}</div>`)
  for (const { id, copy } of made) {
    const art = doodles[id]
    if (!art) continue
    const [n, html] = [(words) => drawn(words, art, phone ? 'small' : ''), (words) => drawn(words, art, 'small'), (words) => drawn(tight(words), art, 'small'),
      // beside the chapter's title
      (words) => (/^(<div class="[^"]*">)*<header/.test(words) ? drawn(words, art, 'small beside') : null)]
      .flatMap((way) => copy.map((words, i) => [i, way(words)])).find(([, page]) => page && fits(page)) ?? [copy.length, `<div class="rest">${doodle(art)}</div>`]
    copy[n] = html
  }
  // an open book shows two pages: a picture page evens it out before the last
  if (!phone && made.reduce((n, c) => n + c.copy.length, 0) % 2) made.at(-2).copy.push(`<div class="rest">${img('tools')}</div>`)
  const where = {}
  let n = 0
  for (const { id, copy } of made) {
    where[id] = n
    n += copy.length
  }
  return { where, copy: made.flatMap((c) => c.copy).map((html) => html.replace(/\{(\w+)\}/g, (_, id) => where[id] + 1)) }
}
