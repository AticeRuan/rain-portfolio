// The parts of a project's page that a sync goes through: whether the project
// has it, where an AI can look for it, and what to ask Rain if it is not there.
// Rain can say "leave it out"; that is kept in `leaveOut` and not asked again.
export const PARTS = {
  status: { in: 'status', look: 'the README or the live site may hint at it, but only Rain knows for sure', ask: 'Where does it stand now: being built, on trial, live, finished, on hold, or no longer online?' },
  date: { in: 'date', look: 'releases, the last larger change in its history, or the day a film or song came out', ask: 'When was it finished? A year or a month is enough. If it is still going on, this can be left out.' },
  glance: { in: 'glance', look: 'README, website', ask: 'For whom was it made, and which part was yours?' },
  why: { in: 'story', look: 'a README sometimes says', ask: 'Why did you make it? Two to four sentences.' },
  solves: { in: 'story', look: 'a README sometimes says', ask: 'What was annoying before, and what is easier now? Two or three sentences.' },
  hard: { in: 'story', look: 'fixes in its commit history', ask: 'What went wrong or was hard, and how did you solve it? Up to three things.' },
  making: { in: 'story', look: 'almost never written down', ask: 'How did the work go, alone or with whom? Two to four sentences.' },
  flow: { in: 'flow', not: ['media'], look: 'README, the pages and buttons in its code', ask: 'How does somebody use it, from opening it to being done? Three to six short steps.' },
  timeline: { in: 'timeline', look: 'commit history, tags, releases', ask: 'Which three to six moments mattered, and roughly when?' },
}

const content = (project, part) => (PARTS[part].in === 'story' ? project.story?.[part] : project[part])
export const has = (project, part) => {
  const found = content(project, part)
  return Array.isArray(found) ? found.length > 0 : Boolean(found)
}
// The project without what Rain left out, also where written.js still has it.
export function without(project) {
  const left = (project.leaveOut ?? []).filter((part) => Object.hasOwn(PARTS, part) && has(project, part))
  if (!left.length) return project
  const kept = { ...project, story: { ...project.story } }
  for (const part of left) delete (PARTS[part].in === 'story' ? kept.story : kept)[part]
  return kept
}
// Chapters tell these in their own way, so a sync does not ask for them.
const TOLD = ['why', 'solves', 'making', 'timeline']
const told = (project, part) => TOLD.includes(part) && Boolean(project.blocks?.some(({ type }) => type === 'chapter'))
// given, left out, or missing
export const stateOf = (project, part) => (has(project, part) || told(project, part) ? 'given' : project.leaveOut?.includes(part) ? 'left out' : 'missing')
const suits = (project) => Object.keys(PARTS).filter((part) => !PARTS[part].not?.includes(project.category))
export const missing = (project) => suits(project).filter((part) => stateOf(project, part) === 'missing')
export const questions = (parts) => parts.map((part) => ({ part, field: PARTS[part].in === part ? part : `${PARTS[part].in}.${part}`, look: PARTS[part].look, ask: PARTS[part].ask }))

// What a sync still has to do for a project as it stands; {} for a new one.
export function syncPlan(project) {
  const state = Object.fromEntries(suits(project).map((part) => [part, stateOf(project, part)]))
  const again = []
  if (state.status === 'given') again.push('status: ask Rain if it still stands, and set `on` to today')
  if (state.timeline === 'given') again.push('timeline: look for larger things since the last moment')
  return { parts: state, find: questions(missing(project)), again }
}
