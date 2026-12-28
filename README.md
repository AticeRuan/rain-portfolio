# Rain Portfolio

A personal portfolio website built with Next.js, React and MongoDB. The site showcases portfolio work and includes a MongoDB-backed API for portfolio content.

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


## Resume

The Resume navigation item opens `/resume`, a responsive HTML CV in the site's gouache style.
Edit `src/lib/resume/content.js` to update the resume. Both the gouache-style page and
the downloadable `Rain_Ruan_Resume.pdf` use a shared content model. The page uses concise
`webSummary` descriptions and curated `webItems` skill tags; the PDF retains full bullets,
skills and coursework. The static download route
generates a formal, text-selectable A4 PDF with clickable contact links, cream paper,
brown serif headings and two columns, inspired by the 2024 CV. It embeds open-licence Liberation Serif and Sans
fonts rather than the original CV’s custom fonts.
The updated resume preserves the 2024 development history and adds generalised current-role
experience focused on software development, digital design and technical problem-solving.
The current BI Analyst role explicitly covers data engineering across SAP BW and AWS,
including SQL, dbt and database design; the profile highlights ongoing analytics engineering learning.
The current role also describes collaboration on the Next Gen Data programme and enterprise problem-solving.
The newest projects are Danzi (in development) and HupCast. The skills include MCP configuration
and integration, prompt engineering and AI-assisted development.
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

The Contact page opens the letter diagonally from the upper-right corner, behind the stationary
kiwi. Its reverse uses the site’s hand-painted cream swatch and the roll starts immediately on entry,
without the general route wipe or a delayed fade. The paper and thicker matte roll share an animated
CSS progress value. The final form
is larger on desktop, with shorter-screen adjustments and a stacked layout on smaller devices.
Reduced-motion preferences and browsers without the required CSS geometry receive the fully
opened form without the roll animation.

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

## Portfolio pinboard

Project pins use a stable pseudorandom colour derived from each project's ID. The four existing painted magnets are retained, with no positional colour cycle; filtering and sorting keep each project's assigned colour.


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

See [room painting and camera notes](tools/room-painting/README.md). The temporary homepage Explore the Room link opens the layered room at /#room and returns to the same scroll position. The other page designs and the final Explore menu have not been integrated.
