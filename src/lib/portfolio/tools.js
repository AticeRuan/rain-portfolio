import { McpServer } from '@modelcontextprotocol/server'
import mongoose from 'mongoose'
import { z } from 'zod'
import { sign } from './access'
import { HOUR } from './oauth'
import { addProject, changeProject, readProject, readProjects } from './projects'
import { BLOCKS, CATEGORIES, FILLS, SITES } from './schema'

// What an AI can do with the portfolio: look, add and change, not delete.
// schema.js has the last word on what is let in; here it is described.
const line = z.string().max(200)
const text = z.string().max(5000)
const fields = {
  line, text, flag: z.boolean(), picture: z.string(), video: z.string(),
  lines: z.array(text).max(40),
  cards: z.array(z.object({ title: line, text })).max(12),
}
const blocks = z.array(z.discriminatedUnion('type', Object.entries(BLOCKS).map(([type, block]) => z.object({
  type: z.literal(type),
  ...Object.fromEntries(Object.entries(block.fields).map(([name, kind]) => [name, kind.endsWith('!') ? fields[kind.slice(0, -1)] : fields[kind].optional()])),
}).describe(block.about)))).max(40)
const project = {
  title: line.describe('The full title, shown on its page'),
  desc: text.describe('The project in a paragraph. It is shown as the page when there are no blocks'),
  category: z.enum(CATEGORIES).describe('development stands on the shelf as a tin, design as a snack bag, media as a carton'),
  img: z.string().describe('The picture that is painted onto the package: a `src` from picture_upload_link, or one the project has already. For media: the address of the YouTube film'),
  name: z.string().max(24).optional().describe('The short name printed on the package, one or two short words are best. Made from the title if left out'),
  hashtag: line.optional().describe('Such as #MCP'),
  date: z.string().optional().describe('When it was finished, such as 2024-05-31. The shelves are in this order, newest first'),
  link: z.array(z.object({ site: z.enum(SITES), url: z.string() })).max(8).optional(),
  skills: z.array(line).max(40).optional().describe('Technologies and skills'),
  blocks: blocks.optional().describe('The page of the project, from top to bottom. Choose what suits this project; no two need the same'),
  fill: z.enum(FILLS).optional().describe('The colour of the package. Best left out: it is chosen from the picture'),
}
const all = z.object(project)
const some = z.object({ id: z.string(), ...Object.fromEntries(Object.entries(project).map(([name, kind]) => [name, ['title', 'desc', 'category', 'img'].includes(name) ? kind.optional() : kind.unwrap().nullable().optional().describe(kind.description ?? "")])) })

const say = (content, isError = false) => ({ content: [{ type: 'text', text: typeof content === 'string' ? content : JSON.stringify(content, null, 1) }], isError })
const no = (errors) => say(`Nothing was saved. ${errors.join('. ')}.`, true)

export function portfolioServer(origin) {
  const server = new McpServer({ name: 'rain-portfolio', title: "Rain's portfolio", version: '1.0.0' }, {
    instructions: "Rain's own portfolio. What you save is on the public site within a minute, so show Rain what you are about to add or change and wait for a yes. Write only what Rain told you or what the project itself shows; never make up facts, numbers or quotes. Leave out what a project has nothing to say about.",
  })
  server.registerTool('list_projects', { title: 'List the projects', description: 'All projects, newest first, with their ids. Use get_project for the whole of one.', annotations: { readOnlyHint: true } }, async () =>
    say((await readProjects()).map(({ _id, title, name, category, date, createdAt }) => ({ id: _id, title, name, category, date: date ?? createdAt }))))
  server.registerTool('get_project', { title: 'Read a project', description: 'Everything about one project, its page included.', inputSchema: z.object({ id: z.string() }), annotations: { readOnlyHint: true } }, async ({ id }) => {
    const found = await readProject(id)
    return found ? say(found) : no(['No such project'])
  })
  server.registerTool('picture_upload_link', { title: 'Get a link for adding a picture', description: 'Gives a link for Rain to open and choose a picture, and the `src` that picture will have. Give Rain the link, wait until they say it is done, then use the `src`. The link works once, for an hour.', annotations: { readOnlyHint: false, destructiveHint: false } }, async () => {
    const picture = String(new mongoose.Types.ObjectId())
    return say({ link: `${origin}/api/picture?link=${sign('picture', { picture }, HOUR)}`, src: `/api/picture/${picture}` })
  })
  server.registerTool('add_project', { title: 'Add a project', description: 'Puts a new project on the shelf. Its package is painted from `img` by itself. Show it to Rain first.', inputSchema: all, annotations: { readOnlyHint: false, destructiveHint: false } }, async (given) => {
    const { project: added, errors } = await addProject(given)
    return errors ? no(errors) : say({ saved: true, id: added._id, see: `${origin}/portfolio` })
  })
  server.registerTool('update_project', { title: 'Change a project', description: 'Changes the fields you give and leaves the rest; null empties an optional one. A list such as `blocks` is replaced as a whole, so read the project first and send all of it. Show it to Rain first.', inputSchema: some, annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true } }, async ({ id, ...given }) => {
    const { errors } = await changeProject(id, given)
    return errors ? no(errors) : say({ saved: true, id, see: `${origin}/portfolio` })
  })
  return server
}
