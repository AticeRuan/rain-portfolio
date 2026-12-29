import { fills } from './fills.js'
import { has, PARTS } from './parts.js'

// What a project may contain. The API and the MCP server both check what they
// are given here, so an admin page or an AI follows the same rules.
//
// A project's page is a list of blocks, drawn in the order they are given.
// Nothing is obligatory: leave out what the project has nothing to say about.
export const BLOCKS = {
  picture: { about: "a picture. Without `src` it is the project's own picture or film. With `beside: true` everything after it stands next to it", fields: { src: 'picture', alt: 'line', beside: 'flag' } },
  video: { about: 'a YouTube film', fields: { url: 'video!', title: 'line' } },
  lead: { about: 'one or two sentences in large letters', fields: { text: 'text!' } },
  text: { about: 'a paragraph; an empty line starts a new one', fields: { title: 'line', text: 'text!' } },
  chapter: { about: 'a chapter of the project told as a story, in a frame of its own with its picture on top. Chapters are numbered by themselves. For a project with a real story of two or more parts; then leave out `why`, `solves` and `making` that would say it twice', fields: { title: 'line!', when: 'when', text: 'text!', src: 'picture', alt: 'line' } },
  compare: { about: 'two pictures of the same shape over each other, old and new, with a line to pull from side to side; `from` and `to` are the words on them, such as 2024 and 2026', fields: { title: 'line', before: 'picture!', after: 'picture!', from: 'line!', to: 'line!', alt: 'line' } },
  list: { about: 'points in no order', fields: { title: 'line', items: 'lines!' } },
  steps: { about: 'points in order, numbered', fields: { title: 'line', items: 'lines!' } },
  cards: { about: 'short pieces side by side', fields: { title: 'line', cards: 'cards!' } },
  glance: { about: "the project's `glance`, short facts side by side", fields: { title: 'line' } },
  flow: { about: "the project's `flow`, how somebody uses it, as a painted path", fields: { title: 'line' } },
  timeline: { about: "the project's `timeline`, how it grew", fields: { title: 'line' } },
  why: { about: "from the project's `story`: why it was made and what it solves", fields: {} },
  making: { about: "from the project's `story`: what was hard, how the work went, what was learnt", fields: {} },
  note: { about: 'a remark on a slip of paper', fields: { text: 'text!' } },
  skills: { about: "the project's `skills`, as the ingredients", fields: { title: 'line' } },
  links: { about: "the project's `link` list, as buttons", fields: {} },
}
export const CATEGORIES = ['development', 'design', 'media']
export const SITES = ['website', 'github', 'figma', 'youtube']
// Where a project stands. The words people read are in projectPage.jsx.
export const STAGES = ['building', 'trial', 'live', 'finished', 'paused', 'retired']
export const FILLS = Object.keys(fills)

// Pictures live in the site itself, among those uploaded to it, or in the
// project's own Firebase storage. next.config.mjs allows the same places.
const STORAGE = 'https://firebasestorage.googleapis.com/v0/b/rain-portfolio.firebasestorage.app/'
const PICTURE = /^\/(assets\/[\w./-]+\.(jpe?g|png|webp)|api\/picture\/[a-f0-9]{24})$/i
export const isPicture = (src) => typeof src === 'string' && !src.includes('..') && (src.startsWith(STORAGE) || PICTURE.test(src))

// The id of a YouTube film, from any of the forms its address takes.
export function filmId(address) {
  let url
  try {
    url = new URL(address)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www|m)\./, '')
  const id = host === 'youtu.be' ? url.pathname.slice(1)
    : ['youtube.com', 'youtube-nocookie.com'].includes(host) ? url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1]
      : null
  return /^[\w-]{11}$/.test(id ?? '') ? id : null
}
export const embed = (id) => `https://www.youtube.com/embed/${id}`

const WHERE = 'an address from POST /api/picture, a file under /assets/, or the site’s Firebase storage'
const kinds = {
  line: (v) => (typeof v === 'string' && v.trim() && v.length <= 200 ? { value: v.trim() } : { error: 'must be text of at most 200 characters' }),
  text: (v) => (typeof v === 'string' && v.trim() && v.length <= 5000 ? { value: v.trim() } : { error: 'must be text of at most 5000 characters' }),
  flag: (v) => (typeof v === 'boolean' ? { value: v } : { error: 'must be true or false' }),
  picture: (v) => (isPicture(v) ? { value: v } : { error: `must be ${WHERE}` }),
  video: (v) => (filmId(v) ? { value: embed(filmId(v)) } : { error: 'must be the address of a YouTube film' }),
  address: (v) => (typeof v === 'string' && /^https?:\/\/[^\s]+$/i.test(v) && URL.canParse(v) ? { value: v } : { error: 'must be a web address' }),
  day: (v) => (typeof v === 'string' && !Number.isNaN(Date.parse(v)) ? { value: new Date(v).toISOString() } : { error: 'must be a date such as 2024-05-31' }),
  // as exact as it is known: 2024, 2024-05 or 2024-05-31
  when: (v) => (typeof v === 'string' && /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v) ? { value: v } : { error: 'must be a date such as 2024, 2024-05 or 2024-05-31' }),
  ways: (v, at, errors) => many(v, at, errors, 3, (x, where) => check('line', x, where, errors)),
  lines: (v, at, errors) => many(v, at, errors, 40, (x, where) => check('text', x, where, errors)),
  cards: (v, at, errors) => many(v, at, errors, 12, (x, where) => fields(x, { title: 'line!', text: 'text!' }, where, errors)),
}
function many(list, at, errors, most, each) {
  if (!Array.isArray(list) || list.length > most) return { error: `must be a list of at most ${most}` }
  return { value: list.map((x, i) => each(x, `${at}[${i}]`)) }
}
function check(kind, value, at, errors) {
  const { value: clean, error } = kinds[kind](value, at, errors)
  if (error) errors.push(`${at} ${error}`)
  return clean
}
// `shape` names each field's kind; a "!" marks one that has to be there
function fields(from, shape, at, errors) {
  if (!from || typeof from !== 'object' || Array.isArray(from)) {
    errors.push(`${at} must be an object`)
    return {}
  }
  const out = {}
  for (const key of Object.keys(from)) if (!Object.hasOwn(shape, key)) errors.push(`${at}.${key} is not known here; possible: ${Object.keys(shape).join(', ') || 'nothing'}`)
  for (const [key, kind] of Object.entries(shape)) {
    const value = from[key]
    if (value === undefined || value === null || value === '') {
      if (kind.endsWith('!')) errors.push(`${at}.${key} is missing`)
    } else out[key] = check(kind.replace('!', ''), value, `${at}.${key}`, errors)
  }
  return out
}
function block(from, at, errors) {
  const { type, ...rest } = from ?? {}
  if (!Object.hasOwn(BLOCKS, type ?? '')) {
    errors.push(`${at}.type must be one of ${Object.keys(BLOCKS).join(', ')}`)
    return {}
  }
  return { type, ...fields(rest, BLOCKS[type].fields, at, errors) }
}

const oneOf = (list) => (v) => (list.includes(v) ? { value: v } : { error: `must be one of ${list.join(', ')}` })
const PROJECT = {
  title: kinds.line,
  subtitle: kinds.line,
  desc: kinds.text,
  category: oneOf(CATEGORIES),
  img: (v) => (filmId(v) ? { value: embed(filmId(v)) } : kinds.picture(v)),
  name: (v) => (typeof v === 'string' && v.trim() && v.length <= 24 ? { value: v.trim() } : { error: 'must be at most 24 characters: it is printed on the package' }),
  fill: oneOf(FILLS),
  date: kinds.day,
  hashtag: kinds.line,
  link: (v, at, errors) => many(v, at, errors, 8, (x, where) => {
    const { site, url } = fields(x, { site: 'line!', url: 'address!' }, where, errors)
    if (site && !SITES.includes(site)) errors.push(`${where}.site must be one of ${SITES.join(', ')}`)
    return { site, url }
  }),
  skills: (v, at, errors) => many(v, at, errors, 40, (x, where) => check('line', x, where, errors)),
  // Shown wherever a block of the same name stands, or at the usual place
  status: (v, at, errors) => {
    const status = fields(v, { stage: 'line!', text: 'line', on: 'when!' }, at, errors)
    if (status.stage && !STAGES.includes(status.stage)) errors.push(`${at}.stage must be one of ${STAGES.join(', ')}`)
    return { value: status }
  },
  story: (v, at, errors) => ({ value: fields(v, { why: 'text', solves: 'text', hard: 'cards', making: 'text', learnt: 'text', outcome: 'text' }, at, errors) }),
  glance: (v, at, errors) => many(v, at, errors, 6, (x, where) => fields(x, { label: 'line!', value: 'line!' }, where, errors)),
  flow: (v, at, errors) => many(v, at, errors, 9, (x, where) => fields(x, { title: 'line!', text: 'line', ways: 'ways' }, where, errors)),
  timeline: (v, at, errors) => {
    if (Array.isArray(v) && v[0] && !v[0].when && !v[0].next) errors.push(`${at}[0].when is missing; only the moments after the first may go without`)
    return many(v, at, errors, 12, (x, where) => fields(x, { when: 'when', title: 'line!', text: 'text', next: 'flag' }, where, errors))
  },
  // what Rain does not want on the page, so that nobody asks again
  leaveOut: (v, at, errors) => many(v, at, errors, 20, (x, where) => {
    if (!Object.hasOwn(PARTS, x)) errors.push(`${where} must be one of ${Object.keys(PARTS).join(', ')}`)
    return x
  }),
  blocks: (v, at, errors) => many(v, at, errors, 40, (x, where) => block(x, where, errors)),
}
const NEEDED = ['title', 'desc', 'category', 'img']

// Returns { value, errors }. With `partial` only what is given is checked, and
// a null takes a field away again. `kept` is the project as it stands.
export function cleanProject(from, { partial = false, kept = {} } = {}) {
  const errors = []
  if (!from || typeof from !== 'object' || Array.isArray(from)) return { value: {}, errors: ['A project must be an object'] }
  const value = {}
  for (const key of Object.keys(from)) if (!Object.hasOwn(PROJECT, key)) errors.push(`${key} is not known here; possible: ${Object.keys(PROJECT).join(', ')}`)
  for (const [key, test] of Object.entries(PROJECT)) {
    const given = from[key]
    if (given === undefined) {
      if (!partial && NEEDED.includes(key)) errors.push(`${key} is missing`)
    } else if (given === null || given === '') {
      if (NEEDED.includes(key)) errors.push(`${key} cannot be empty`)
      else if (partial) value[key] = null
    } else {
      const { value: clean, error } = test(given, key, errors)
      if (error) errors.push(`${key} ${error}`)
      value[key] = clean
    }
  }
  const whole = { ...kept, ...value }
  if (!errors.length && (whole.category === 'media') !== Boolean(filmId(whole.img))) {
    errors.push(whole.category === 'media' ? 'img must be a YouTube address for a media project' : 'img must be a picture; a YouTube address is only for media projects')
  }
  if (!errors.length) {
    for (const part of whole.leaveOut ?? []) if (has(whole, part)) errors.push(`${part} is there and also in leaveOut; take it away in one of the two`)
  }
  return { value, errors }
}
