# Rain Portfolio

A personal portfolio website built with Next.js, React and MongoDB. The site showcases portfolio work and includes a MongoDB-backed API for portfolio content and for the letters sent from the contact page.

## Tech Stack

- Next.js 15
- React 19
- NextUI
- Tailwind CSS
- Framer Motion
- MongoDB and Mongoose
- Vercel for hosting and deployment
- GitHub Actions for CI validation
- Dependabot for automated dependency updates

## Getting Started

Install dependencies:

```bash
npm ci
```

Create a local `.env` file and add the MongoDB connection string:

```env
MONGODB_URI=your_mongodb_connection_string
```

Do not commit `.env` or database credentials to Git.

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Production Build

Run a production build locally with:

```bash
npm run build
```

Then start the production server with:

```bash
npm run start
```

## Environment Variables

The application requires:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Server-side connection string for the MongoDB portfolio database |
| `PORTFOLIO_KEY` | Optional. Opens adding and changing projects, for the API and for an AI, and reading the letters, for an AI. At least 20 characters, best a random one from a password manager; without it nothing can be changed from outside |

`MONGODB_URI` is intentionally server-only and should not use the `NEXT_PUBLIC_` prefix.

For deployment, configure this variable in Vercel. For GitHub Actions validation, configure it as a GitHub Actions secret and a Dependabot secret when dependency PRs need to run the production build.

## Dependency Upgrade Automation

The repository uses Dependabot and GitHub Actions to help keep dependencies current.

- Patch updates can be automatically merged after required CI checks pass.
- Minor updates create a pull request for review and can be tested using the Vercel preview deployment before merging.
- Major version upgrades are excluded from routine Dependabot version updates and should be reviewed manually.

The CI workflow validates dependency installation, reports security findings, blocks critical vulnerabilities and verifies that the Next.js production build succeeds.

## Deployment

The project is deployed with Vercel and connected to the GitHub repository. Changes merged into the production branch are deployed automatically, while pull requests can receive isolated preview deployments for testing.

## Project Notes

This repository is actively maintained as both a personal portfolio and a practical project for improving modern web development, deployment and dependency-management workflows.


## Search engines and shared links

`src/lib/site.js` holds the site's address and `pageMeta`, which gives a page its
title, description, one true address and the picture shown with a shared link. A
new page calls it in its `metadata` and is added to `src/app/sitemap.js`; projects
are listed there by themselves, from the database, and take their title,
description and picture from it too. Previews tell search engines not to list
them. The picture for all other pages is `public/share.jpg` (1200 x 630).
`npm run test:site` checks it.

## Resume

The Resume navigation item opens `/resume`, a responsive HTML CV in the site's gouache style.
Edit `src/lib/resume/content.js` to update the resume. The page and the downloadable
`Rain_Ruan_Resume.pdf` hold the same facts in two voices: `bullets` and `profile` are the PDF's
formal words, each `page` is the recipe book's short, friendly version. Change a fact in both.
The page shows curated `webItems` skill tags; the PDF lists every skill and adds the projects.
The PDF is a formal, text-selectable A4 document on white, work first and projects on page two, with clickable contact
links and the embedded open-licence fonts Liberation Serif and Sans, so it can be sent anywhere.
The updated resume preserves the 2024 development history and adds generalised current-role
experience focused on software development, digital design and technical problem-solving.
The current BI Analyst role explicitly covers data engineering across SAP BW and AWS,
including SQL, dbt and database design; the profile highlights ongoing analytics engineering learning.
The current role also describes collaboration on the Next Gen Data programme and enterprise problem-solving.
The newest projects are Danzi (in development) and HupCast. The skills include MCP configuration
and integration, context engineering and AI-assisted development.
The profile also describes AI-assisted development (vibe coding) as a human-led practice,
with user-centred evaluation, code review, testing and iterative UX refinement.
Recheck employment dates, prototype status and public wording with Rain when updating future editions.
Workplace evidence, internal links, proprietary code and real business data must not be
committed to the public repository. The profile highlights automation aptitude in both formats.

## Closing-screen layout

The desktop home introduction, portfolio invitation and contact form share viewport-aware
footer sizing. The complete footer and final scene fit together on ordinary desktop screens;
mobile and exceptionally short or zoomed windows retain natural scrolling. The fixed menu
keeps its painted divider on Portfolio and other unchanged routes, but not on Home or Contact.

On the Contact page the letter waits in its envelope and comes up once the smoke of the scene
change, or of the opening, has gone. With reduced motion it is simply there.

Keep the letter animation local to Contact and avoid real form submissions during testing.

The Portfolio page leaves scrolling to the document, rather than putting the project list
inside a full-height overflow container. The final invitation keeps a viewport-aware
minimum height, so it and the footer fit on standard desktop sizes without inner scrolling;
on smaller screens or with enlarged text, the content can grow naturally. Project detail
modals scroll only their content area, while the title and link footer remain accessible.

## Integration and release

The `next` branch combines the desktop closing-screen, resume page, home footer and latest
diagonal contact-letter updates, random portfolio pins and formal PDF resume. Overlapping layout rules use the newer tested implementations
rather than stacking conflicting rules. Publish only with Rain’s approval.

## Pantry: the portfolio

`/portfolio` is a cupboard with a package for every project, and
`/portfolio/<name>` the same page with that package opened. Development stands
there as tins, design as snack bags, media as cartons, newest first. Everything
comes from the database: adding a project needs no code and no drawing.

- The package is painted from the project's picture when it is first shown
  (`/api/item/<id>/label`), and kept from then on. A media project uses the
  cover of its YouTube film. Its colour is chosen from the picture.
- The page is one screen and never scrolls. `shelves.js` picks the cupboard and
  the number of shelves that show the most packages at a size one can read; what
  is left stands in further cupboards beside it, reached by a swipe or the
  buttons on the drawers. On a computer all of it fits until there are many more.
- The page of a project is made of blocks, or, without any, of its picture,
  description, links and skills.

`src/components/pantry/` is the page: `shelves.js` where things stand,
`unpack.js` and `opening.js` how a package opens, `projectPage.jsx` the blocks.
`src/lib/portfolio/` is what lies behind it: `schema.js` the rules, `projects.js`
reading and saving, `gouache.js` the painting. `written.js` holds the pages of
the projects from before there were blocks; saving `blocks` for one of them in
the database replaces its page there. The blank packages and the cupboard are
painted by `tools/pantry-painting`.

### What a project holds

`title`, `desc`, `category` and `img` are needed; projects with only the fields
from before work as they are.

| Field | |
| --- | --- |
| `title`, `desc` | what it is, short, key words first (`Voice-Coached Workout Timer`); the project in a paragraph |
| `subtitle` | its own name (`HupCast`), shown under the title |
| `category` | `development`, `design` or `media` |
| `img` | a picture (see below), or for `media` the address of a YouTube film |
| `name` | what is printed on the package, at most 24 characters. The web address comes from it. Made from the subtitle, or the title, without it |
| `date` | when it was finished, such as `2024-05-31`. The shelves go by it, or by the day it was added |
| `hashtag`, `link`, `skills` | as before. `link` is a list of `{ site, url }`, `site` one of `website`, `github`, `figma`, `youtube` |
| `fill` | the package's colour, to choose it yourself: `red orange yellow green teal blue plum pink navy` |
| `status` | where it stands: `{ stage, text, on }`, `stage` one of `building trial live finished paused retired`, `on` the day this was true |
| `glance` | up to six short facts, `{ label, value }` |
| `story` | `{ why, solves, hard: [{ title, text }], making, learnt, outcome }` |
| `flow` | how somebody uses it: `{ title, text, ways }`, `ways` being up to three choices |
| `timeline` | how it grew: `{ when, title, text }`, or `next: true` for what is still to come. Only the first needs a date: leave `when` out where moments are close together. Dates as exact as known: `2024`, `2024-05`, `2024-05-31` |
| `leaveOut` | parts Rain does not want shown; a sync does not ask for them again |
| `blocks` | the rest of its page, from top to bottom |

What a project does not have leaves no trace on its page, no heading either.
These parts find their usual place by themselves; a block of type `glance`,
`why`, `flow`, `timeline` or `making` puts one somewhere else.

| Block | |
| --- | --- |
| `{ type: 'picture' }` | the project's own picture or film. `src` and `alt` for another one; `beside: true` puts all that follows next to it |
| `{ type: 'video', url, title }` | a YouTube film |
| `{ type: 'lead', text }` | a sentence or two in large letters |
| `{ type: 'text', title, text }` | a paragraph; an empty line starts a new one |
| `{ type: 'chapter', title, when, text, src, alt }` | a chapter of the project told as a story, framed, its picture on top; numbered by itself |
| `{ type: 'compare', title, before, after, from, to, alt }` | an old and a new picture of the same shape, with a line to pull from side to side |
| `{ type: 'list', title, items }` | points |
| `{ type: 'steps', title, items }` | numbered points |
| `{ type: 'cards', title, cards: [{ title, text }] }` | short pieces side by side |
| `{ type: 'note', text }` | a remark on a slip of paper |
| `{ type: 'skills' }`, `{ type: 'links' }` | where the ingredients and the buttons go |

Every `title` is optional, except in a card and a chapter.

### The API

An admin page needs only this. Reading is open; everything else takes the header
`Authorization: Bearer <PORTFOLIO_KEY>`.

| | |
| --- | --- |
| `GET /api/item`, `GET /api/item/<id>` | all projects, or one |
| `POST /api/item` | adds one |
| `PATCH /api/item/<id>` | changes the fields it is given; `null` takes an optional one away |
| `DELETE /api/item/<id>` | removes one |
| `POST /api/picture` | takes a picture as the body, up to 4 MB, and answers with its `src` for `img` or a block |

What does not fit is refused as a whole with status 422 and a list in `errors`
saying what and where. Changes show on the site within a minute. Keep the key out
of the browser: an admin page should ask for it, or hold it on its server.

### Connecting an AI

`https://<the site>/api/mcp` is an MCP server. Set `PORTFOLIO_KEY`, add the
address as a custom connector in the AI's settings, and type the key on the page
that opens. The AI can then list, read, add and change projects, and make a link
for adding a picture; it cannot delete, and it cannot read letters. A connection lasts until it has not been
used for 60 days. A new `PORTFOLIO_KEY` ends all of them at once.

`https://<the site>/api/mcp/letters` is a second one, for the letters from the
contact page, connected in the same way and with the same key. The AI can read
them (`new_letters`, `latest_letters`) and mark them as passed on
(`mark_forwarded`, the field `forwarded`), so none needs access to MongoDB. The
two are apart on purpose: letters are private, and strangers write them, so an AI
that reads them gets nothing with which it could change the projects.

Told to "sync this project", the AI begins with `sync_project`. It answers which
parts of the page are there, missing or left out, where to look for each and what
to ask Rain (`parts.js`). A new project is not saved while a part is neither
given nor left out; after a change, the answer names what is still missing.

Preview deployments use the same database as the live site if they have the same
`MONGODB_URI`: what is saved there is saved for real.

`npm run test:portfolio` checks the rules and the painting.

## Kitchen home (preview branch)

The home page is one scroll-driven story: the opening, "A little bit about me",
pasta, bottles, potatoes, the three newest projects, a pot, smoke, and then the
existing Let's Talk section. [HOME_REDESIGN.md](HOME_REDESIGN.md) records the
approved direction, what was built and how it was checked.

- `src/components/kitchen/`: `timeline.js` is the running order, `director.js`
  moves the layers from the scroll position, `noodle.js` is the red line and
  pasta, `light.js` the light on the wall, `kitchenStory.jsx` the markup.
- `public/paint/kitchen/`: the painted layers. They are made by
  [`tools/kitchen-painting`](tools/kitchen-painting/README.md) from code, and
  contain none of Rain's original drawings.
- `npm run test:kitchen` checks the strand, the light and the running order.

No extra runtime dependencies. Other pages keep their design for a later round.


### Room exploration (development preview)

See [room painting and camera notes](tools/room-painting/README.md). The temporary homepage Explore the Kitchen link opens the layered room at /#menu and returns to the same scroll position. The other page designs and the final Explore menu have not been integrated.
