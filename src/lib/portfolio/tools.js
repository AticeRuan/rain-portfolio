import { McpServer } from '@modelcontextprotocol/server'
import mongoose from 'mongoose'
import { z } from 'zod'
import { sign } from './access'
import { HOUR } from './oauth'
import { missing, PARTS, questions, syncPlan } from './parts'
import { addProject, changeProject, readProject, readProjects } from './projects'
import { BLOCKS, CATEGORIES, FILLS, SITES, STAGES } from './schema'

// What an AI can do with the portfolio: look, add and change, not delete.
// schema.js has the last word on what is let in; here it is described.
const line = z.string().max(200)
const text = z.string().max(5000)
const fields = {
  line, text, when: z.string(), flag: z.boolean(), picture: z.string(), video: z.string(),
  lines: z.array(text).max(40),
  cards: z.array(z.object({ title: line, text })).max(12),
}
const blocks = z.array(z.discriminatedUnion('type', Object.entries(BLOCKS).map(([type, block]) => z.object({
  type: z.literal(type),
  ...Object.fromEntries(Object.entries(block.fields).map(([name, kind]) => [name, kind.endsWith('!') ? fields[kind.slice(0, -1)] : fields[kind].optional()])),
}).describe(block.about)))).max(40)
const when = z.string().describe('As exact as it is known: 2024, 2024-05 or 2024-05-31')
const project = {
  title: line.describe('What it actually is, short, professional and technical, with the key words first and without its name; every word must be true for the project: "Voice-Coached Workout Timer". At most about 40 characters'),
  subtitle: line.optional().describe('The project’s own name, shown small under the title: "HupCast"'),
  desc: text.describe('The project in a paragraph. It is shown as the page when there are no blocks'),
  category: z.enum(CATEGORIES).describe('development stands on the shelf as a tin, design as a snack bag, media as a carton'),
  img: z.string().describe('The picture that is painted onto the package: a `src` from picture_upload_link, or one the project has already. For media: the address of the YouTube film'),
  name: z.string().max(24).optional().describe('The short name printed on the package, one or two short words are best. Always give one: the web address is made from it. Without it the subtitle is used'),
  hashtag: line.optional().describe('Such as #MCP'),
  date: z.string().optional().describe('When it was finished, such as 2024-05-31. The shelves are in this order, newest first'),
  link: z.array(z.object({ site: z.enum(SITES), url: z.string() })).max(8).optional(),
  skills: z.array(line).max(40).optional().describe('Technologies and skills'),
  status: z.object({ stage: z.enum(STAGES), text: line.optional(), on: when.describe('The day this was true') }).optional().describe('Where the project stands now'),
  story: z.object({ why: text, solves: text, hard: fields.cards, making: text, learnt: text, outcome: text }).partial().optional().describe('The story behind it, only in Rain’s own words or from the project itself'),
  glance: z.array(z.object({ label: line, value: line })).max(6).optional().describe('Short facts, such as who it was made for'),
  flow: z.array(z.object({ title: line, text: line.optional(), ways: z.array(line).max(3).optional() })).max(9).optional().describe('How somebody uses it, step by step. `ways` are choices within a step'),
  timeline: z.array(z.object({ when: when.optional(), title: line, text: text.optional(), next: z.boolean().optional() })).max(12).optional().describe('How it grew, oldest first. If its moments are only days or a few weeks apart, date the first one and leave `when` out of the others. `next: true` marks what is still to come and needs no date'),
  leaveOut: z.array(z.enum(Object.keys(PARTS))).optional().describe('Parts Rain said to leave out. They are not shown and not asked for again. Never decide this yourself'),
  blocks: blocks.optional().describe('The page of the project, from top to bottom. Choose what suits this project; no two need the same'),
  fill: z.enum(FILLS).optional().describe('The colour of the package. Best left out: it is chosen from the picture'),
}
const all = z.object(project)
const some = z.object({ id: z.string(), ...Object.fromEntries(Object.entries(project).map(([name, kind]) => [name, ['title', 'desc', 'category', 'img'].includes(name) ? kind.optional() : kind.unwrap().nullable().optional().describe(kind.description ?? "")])) })

const say = (content, isError = false) => ({ content: [{ type: 'text', text: typeof content === 'string' ? content : JSON.stringify(content, null, 1) }], isError })
const no = (errors) => say(`Nothing was saved. ${errors.join('. ')}.`, true)

const HOW = [
  'Look for everything under `find` in the project itself first: its repository, README, history and website. Do not guess.',
  'Then ask Rain for what you did not find, one question at a time, in the language Rain writes. Tell Rain that "leave it out" is an answer too; put those parts in leaveOut. Do not skip a part without asking.',
  'Dates, steps and problems that you read from the project: ask Rain to confirm them. Do not tell of things that are private or secret in a repository.',
  'The title says what it actually is, short and professional, key words first: "Voice-Coached Workout Timer". Its own name, "HupCast", goes in `subtitle`, so that people see what Rain did before they see a name.',
  'The page is in English, short and plain, and the story is in the first person, close to what Rain said.',
  'If a new part says the same as an older block, offer to take the block away. New parts find their place on the page by themselves.',
  'Show Rain the finished text and wait for a yes. Then save with add_project, or with update_project and only what changed; `story` and lists are replaced as a whole, so send all of them.',
]

export function portfolioServer(origin) {
  const server = new McpServer({ name: 'rain-portfolio', title: "Rain's portfolio", version: '1.0.0' }, {
    instructions: "Rain's own portfolio. What you save is on the public site within a minute, so show Rain what you are about to add or change and wait for a yes. Write only what Rain told you or what the project itself shows; never make up facts, numbers or quotes. When Rain asks to sync, add or update a project, begin with sync_project and follow it.",
  })
  server.registerTool('list_projects', { title: 'List the projects', description: 'All projects, newest first, with their ids. Use get_project for the whole of one.', annotations: { readOnlyHint: true } }, async () =>
    say((await readProjects()).map(({ _id, title, subtitle, name, category, date, createdAt }) => ({ id: _id, title, subtitle, name, category, date: date ?? createdAt }))))
  server.registerTool('get_project', { title: 'Read a project', description: 'Everything about one project, its page included.', inputSchema: z.object({ id: z.string() }), annotations: { readOnlyHint: true } }, async ({ id }) => {
    const found = await readProject(id)
    return found ? say(found) : no(['No such project'])
  })
  server.registerTool('sync_project', { title: 'Sync a project', description: 'Begin here when Rain says to sync, add or update a project. Says which parts of its page are there, which are missing, where to look for them and what to ask Rain. Saves nothing. Give the id of a project that is on the site (see list_projects), or no id for a new one.', inputSchema: z.object({ id: z.string().optional(), category: z.enum(CATEGORIES).optional().describe('For a new project') }), annotations: { readOnlyHint: true } }, async ({ id, category }) => {
    const found = id ? await readProject(id) : null
    if (id && !found) return no(['No such project'])
    return say({ now: found ?? 'not on the site yet', ...syncPlan(found ?? { category }), how: HOW })
  })
  server.registerPrompt('sync', { title: 'Sync a project', description: 'Bring a project on the portfolio up to date', argsSchema: z.object({ project: z.string().describe('Its name') }) }, ({ project }) => ({
    messages: [{ role: 'user', content: { type: 'text', text: `Sync the project "${project}" to my portfolio: use sync_project, gather what you can from the project itself, and ask me for what you cannot find.` } }],
  }))
  server.registerTool('picture_upload_link', { title: 'Get a link for adding a picture', description: 'Gives a link for Rain to open and choose a picture, and the `src` that picture will have. Give Rain the link, wait until they say it is done, then use the `src`. The link works once, for an hour.', annotations: { readOnlyHint: false, destructiveHint: false } }, async () => {
    const picture = String(new mongoose.Types.ObjectId())
    return say({ link: `${origin}/api/picture?link=${sign('picture', { picture }, HOUR)}`, src: `/api/picture/${picture}` })
  })
  server.registerTool('add_project', { title: 'Add a project', description: 'Puts a new project on the shelf. Its package is painted from `img` by itself. Every part that sync_project names must be given or, if Rain said so, be in `leaveOut`; otherwise nothing is saved. Show it to Rain first.', inputSchema: all, annotations: { readOnlyHint: false, destructiveHint: false } }, async (given) => {
    const open = missing(given)
    if (open.length) return say({ saved: false, why: 'These parts are missing. Look for them, then ask Rain. If Rain wants one left out, put it in leaveOut.', find: questions(open) }, true)
    const { project: added, errors } = await addProject(given)
    return errors ? no(errors) : say({ saved: true, id: added._id, see: `${origin}/portfolio` })
  })
  server.registerTool('update_project', { title: 'Change a project', description: 'Changes the fields you give and leaves the rest; null empties an optional one. A list such as `blocks` is replaced as a whole, so read the project first and send all of it. Show it to Rain first.', inputSchema: some, annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true } }, async ({ id, ...given }) => {
    const { project: saved, errors } = await changeProject(id, given)
    return errors ? no(errors) : say({ saved: true, id, ...(missing(saved).length && { stillMissing: questions(missing(saved)) }), see: `${origin}/portfolio` })
  })
  return server
}
