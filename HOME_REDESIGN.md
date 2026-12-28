# Kitchen home: approved direction and implementation

Round 2, branch `feature/kitchen-home-v2`, continued from `feature/kitchen-home`.
Preview only: no production merge before Rain's approval. Rain's round 2 brief
replaces the round 1 plan; the round 1 scenes (stirring machine, ingredients of
imagination) are gone.

## Rules

- Keep the opening (Developer / Designer / Rain Ruan, the desk, the laptop), the
  fonts, the yellow wall, the mint and blue counter, and a lot of empty space.
  No slogan, no real window, no shelves.
- One vertical scrollbar. Everything new follows the scroll position, so it can
  be stopped and run backwards. Two exceptions, asked for by Rain: while "Create
  out of curiosity" is held, the pot boils and lifts its lid by itself; and all
  words write themselves on the clock once their scene stands still. Existing
  character animations and Let's Talk keep their own.
- Rain's campervan is their own artwork: on this page it is only on a plate in
  Let's Talk. (The site footer, on every page, has it too.)
- Only Rain's original drawings go on the blue plates, and the "Fun fact" claims
  only those. The clouds are studies after others' work: never on a plate.
- The words in "A little bit about me" and Let's Talk have a thick cream
  outline and stay in front of the red line; the later titles have none.
- With a mouse a beat is shorter (`--beat` in `kitchen.css`), so a scene takes
  about five notches of the wheel; by touch the pace is the original one.
- All new art is painted by the List-to-Share program (`tools/kitchen-painting`).
  Words are always real text. Never commit unmarked source artwork or its key.
- No new dependencies, WebGL or video.

## Scenes (positions in the story; `holds` in `timeline.js` adds scroll at the pauses)

| Beats | Scene |
| --- | --- |
| 0 to 1.2 | Opening. "Rain" comes undone into the red line, which runs to the laptop as the camera moves in on it. |
| 1.2 to 7 | A little bit about me: seven pictures, one unbroken line. |
| 7 to 8.5 | The camera turns down after the line. |
| 8.5 to 13.9 | Make things simpler: line, tangle, pasta, one strand, a nest on a plate. |
| 13.9 to 18 | Problem first. Tool second: the plate shrinks, bottles rise, the right one comes forward, then seasons it. |
| 18 to 24.6 | Automate the boring stuff: three potatoes by hand, five by machine. |
| 24.7 to 29.8 | Fresh out of the kitchen: the three newest projects by `createdAt`. |
| 29.9 to 32 | Create out of curiosity: the same pot, its lid, a rattle. |
| 32.1 to 35.7 | Smoke fills the screen; Let's Talk takes its place behind it; the smoke clears. |

The light on the wall changes slowly over the whole page: window, `</>`,
database, cloud, cat, arrow, atom.

## How it works

- `kitchenStory.jsx` renders once. `director.js` reads the scroll position and
  sets transforms and opacity itself, so scrolling never re-renders React.
- The red line and the pasta are the same 961 points, drawn on one canvas with
  painted tiles, then replaced by a painting of exactly the same nest.
- Pictures are fetched about nine beats ahead of the camera.
- `prefers-reduced-motion`: the page steps between finished still pictures and
  Let's Talk follows without smoke.
- The project cards can be reached with Tab; focusing one brings its scene up.

## Not in this round

Portfolio (pantry), CV (recipe book), Contact (tea) and social links (fridge)
keep their current design. Let's Talk was moved from Portfolio to Home in round 1.

## Checks (28 Dec 2026, local production build)

- Lint, build and `npm run test:kitchen` pass. No dependency changes. `npm audit`:
  nothing in production packages, one moderate advisory in a development-only
  package (`semver`, below eslint) that was there before.
- Chromium at 1920x950, 1440x900, 1366x650, 1280x600, 820x1180, 390x844,
  393x645, 320x568 and 844x390: every scene looked at, no sideways or second scrollbar.
- Fifteen positions give the same picture scrolling forwards and backwards.
- Smoke covers every pixel from beat 33.5 until it clears, at six window sizes.
- Three newest projects, details window, View all, Email me, keyboard order,
  error with retry, empty list, reduced motion, arriving from another page.
- Script time per frame while scrolling on a 390x844 screen: under 2 ms.
- Not measured: frame rate on a real phone (the test machine has no GPU).
