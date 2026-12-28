import { resume } from './content.js'

// The recipe book's pages, as markup. The words are the shared resume content;
// the kitchen words are only small labels beside plain titles. Projects are
// left to the portfolio and the PDF.

const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const img = (name, cls = '') => `<img class="${cls}" src="/paint/recipe/${name}.webp" alt="" draggable="false">`
const chips = (items) => `<ul class="chips">${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
const head = (small, big) => `<header><p class="small">${small}</p><h2>${big}</h2></header>`

// "Ingredients" are the tools named in each job's own bullets.
const [bi, intern, web] = resume.work
const used = [
  ['SAP BW', 'SQL', 'dbt', 'AWS', 'Amazon Redshift', 'Amazon QuickSight', 'Git'],
  ['Mobile development', 'Database design', 'API development'],
  ['Next.js', 'React', 'Framer Motion', 'Tailwind CSS', 'Figma'],
]
const facts = (job) => `<p class="facts"><b>${esc(job.organisation)}</b><span>${esc(job.date)}</span></p>`
const dish = (job, art, tools) => `<section class="dish">${img(art, 'dish-art')}<h3>${esc(job.title)}</h3>${facts(job)}<p>${esc(job.webSummary)}</p>${chips(tools)}</section>`

const jars = ['jar-data', 'jar-auto', 'jar-front', 'jar-back', 'jar-design']
const shelf = (from, to) =>
  resume.skills.slice(from, to).map((s, i) => `<section class="shelf">${img(jars[from + i])}<div><h3>${esc(s.group)}</h3>${chips(s.webItems)}</div></section>`).join('')

const e = resume.education
const method = `<h4>Method</h4><ol class="method">${[0, 1, 2].map((i) => `<li>${esc(bi.bullets[i])}</li>`).join('')}</ol>`
const biDish = `<section class="dish first">${img('dish-data', 'dish-art')}<h3>${esc(bi.title)}</h3>${facts(bi)}<h4>Ingredients</h4>${chips(used[0])}`

// [chapter it opens, or null, copy]. A phone has the same words on smaller pages.
export function makePages(phone) {
  const list = [
    ['hello', `<div class="hello">${img('tools', 'hello-art')}<p class="small">From the cook</p><h1>${esc(resume.name)}</h1><p class="role">${esc(resume.title)}</p>
      ${resume.profile.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="mark"><span>${esc(resume.profileHighlight)}</span></p></div>`],
    [null, (at) => {
      const line = (id, name, note) => `<li><button type="button" data-go="${id}"><b>${name}</b><i></i><span>${at(id)}</span><small>${note}</small></button></li>`
      return `${head('Contents', 'What’s inside')}<ol class="contents">${line('work', 'Work experience', 'Main dishes')}${line('skills', 'Technical skills', 'Ingredients')}${line('education', 'Education', 'Cooking school')}${line('away', 'Full resume', 'To take away, as a PDF')}</ol>`
    }],
    ...(phone
      ? [['work', `${head('Main dishes', 'Work experience')}${biDish}</section>`], [null, `<div class="mid"><p class="small">${esc(bi.title)}</p>${method}</div>`],
        [null, `<div class="mid two">${dish(intern, 'dish-app', used[1])}</div>`], [null, `<div class="mid two">${dish(web, 'dish-web', used[2])}</div>`]]
      : [['work', `${head('Main dishes', 'Work experience')}${biDish}${method}</section>`], [null, `<div class="two">${dish(intern, 'dish-app', used[1])}${dish(web, 'dish-web', used[2])}</div>`]]),
    ['skills', `${head('Ingredients', 'Technical skills')}${shelf(0, 2)}`],
    [null, `<div class="shelves">${shelf(2, 5)}</div>`],
    ['education', `${head('Cooking school', 'Education')}<div class="school">${img('cake', 'cake')}<h3>${esc(e.degree)}</h3><p class="facts"><b>${esc(e.institution)}</b><span>${esc(e.location)}</span><span>${esc(e.date)}</span></p><h4>What was on the course</h4><p>${esc(e.coursework)}</p></div>`],
    ['away', `<div class="away">${img('bag', 'bag')}<h2>Take it home</h2><p>The full resume, with every project and skill.</p><a class="btn red" href="/resume/download" download="Rain_Ruan_Resume.pdf">Download PDF</a>
      <p class="more"><a href="/portfolio">See my work in the Pantry</a><a href="/contact">Talk over a cup of tea</a></p></div>`],
  ]
  const where = (id) => list.findIndex((p) => p[0] === id)
  return { where: Object.fromEntries(list.flatMap(([id], i) => (id ? [[id, i]] : []))), copy: list.map(([, c]) => (typeof c === 'function' ? c((id) => where(id) + 1) : c)) }
}
