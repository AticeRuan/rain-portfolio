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
Edit `src/lib/resume/content.js` to update the resume. Both the page and downloadable
`Rain_Ruan_Resume.html` use the same content, semantic markup and styles. The download embeds
the local fonts and painted textures, so it can be opened offline without the website.
The first HTML edition retains the content from the former 2024 PDF pending Rain's review.

## Closing-screen layout

The desktop home introduction, portfolio invitation and contact form share viewport-aware
footer sizing. The complete footer and final scene fit together on ordinary desktop screens;
mobile and exceptionally short or zoomed windows retain natural scrolling. The fixed menu
keeps its painted divider on Portfolio and other unchanged routes, but not on Home or Contact.

The Contact page opens the letter diagonally from the upper-right corner, behind the stationary
kiwi. The paper and thicker matte roll share an animated CSS progress value. The final form
is larger on desktop, with shorter-screen adjustments and a stacked layout on smaller devices.
Reduced-motion preferences and browsers without the required CSS geometry receive the fully
opened form without the roll animation.

Keep the letter animation local to Contact and avoid real form submissions during testing.

## Integration and release

The `next` branch combines the desktop closing-screen, HTML resume, home footer and latest
diagonal contact-letter updates. Overlapping layout rules use the newer tested implementations
rather than stacking conflicting rules. Preview only until Rain approves production release.

## Portfolio pinboard

Project pins use a stable pseudorandom colour derived from each project's ID. The four existing painted magnets are retained, with no positional colour cycle; filtering and sorting keep each project's assigned colour.
