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
  be stopped and run backwards. Exceptions, asked for by Rain: the pot steams all
  the time, and while "Create out of curiosity" is held it lifts its lid by
  itself; "View all projects" floats; all words write themselves on the clock
  once their scene stands still. Existing character animations and Let's Talk
  keep their own. When the page rests on a finished picture in "A little bit
  about me", the end of the red line turns into an arrow to the
  right, or down after the last picture.
- With a mouse or a trackpad, one push glides on to the next place to stop
  (`stops` in `timeline.js`, `glide.js`): once per picture in "A little bit
  about me", just before the red line leaves the screen, and one to three times
  in the later scenes. The opening, where "Rain" comes undone, goes at about the
  pace of the pictures after it (1.9 seconds). A push the other way turns it round, more pushes carry
  it further, and a click, a key or a touch lets go of it. Touch, keys, the
  scrollbar and reduced motion scroll as the browser does.
- The closing screen has the same bench as the scenes before it, and none of
  Rain's drawings, no floor and no footer drawings (other pages keep theirs; the
  files stay for other scenes). A teapot and two cups, "You" and "Rain", are
  already there when the smoke clears; the red line only makes the tag.
- "Email me" is the paper tag of the visitor's tea bag. Its place is one line in
  `teaWide` and one in `teaTall` (`director.js`), so it can move.
- Only "Rain Ruan" has a cream outline. "Email me" beats and swings a
  little. The lines
  in "A little bit about me" look like those of the later scenes and sit right
  under the title, clear of the pictures. "'s kitchen" stays small, on the same
  line as Designer.
- With a mouse a beat is shorter (`--beat` in `kitchen.css`); by touch the pace
  is the original one.
- All new art is painted by the List-to-Share program (`tools/kitchen-painting`).
  Words are always real text. Never commit unmarked source artwork or its key.
- No new dependencies, WebGL or video.

## Scenes (positions in the story; `holds` in `timeline.js` adds scroll at the pauses)

| Beats | Scene |
| --- | --- |
| 0 to 1.2 | Opening. "Rain" comes undone into the red line, which runs to the laptop as the camera moves in on it. |
| 1.2 to 7 | A little bit about me: seven pictures, one unbroken line. It draws the chart, a house, a turner over the pan (touching it nowhere), a watering can tipped over the plant (one stroke, what it pours is the line itself), a stave (as wide as the screen allows, finished early), three flashes over the camera's own flash, a road. |
| 7 to 8.5 | The camera turns down after the line. |
| 8.5 to 13.9 | Make things simpler: the red line tangles and comes undone in front of the wall (a stop); then it comes down, turns into spaghetti on the way and curls up on a plate. |
| 13.9 to 18 | Problem first. Tool second: the plate shrinks, bottles rise, the right one comes forward, then seasons it. |
| 18 to 24.6 | Automate the boring stuff: three potatoes by hand (one push or swipe), five by machine (the next). Their stretch of the page is short; `unhurried` in `director.js` keeps their pace. |
| 24.7 to 29.8 | Fresh out of the kitchen: the three newest projects by `createdAt`; then the title pops in from the left as a speech bubble. A glide does not wait here. |
| 29.9 to 32 | Create out of curiosity: the same pot, its lid, a rattle. |
| 32.1 to 35.7 | Smoke fills the screen; only then does Let's Talk show, behind it; the smoke clears, and tea for two is on the bench. |

The light on the wall goes by the clock, not by the scrolling (`createLight` in
`light.js`, at the pace of the other scenes: `REST` and `CHANGE` in
`room/roomLight.js`). At the opening it is the window and stands still. As soon as
the page is scrolled it leaves, and goes round its drawn shapes. Back at the
opening it melts into the window again. With reduced motion it stays the window.

The red line is one thing all the way: spaghetti, line, pot, line, tag (`thread.js`,
drawn by `inkLeaves`, `inkThread` and `inkEnding` in `director.js`). After the
seasoning the camera is close to the right tool and the rest is soft (a stop). The
next push first brings everything back into focus; only then, in the hold `leaves`,
one end of the spaghetti is a red line again and leaves the plate. It hangs behind
the potatoes, its end in sight below the arm. The peeling goes on (`chore`, without
sound) for as long as nobody scrolls. In the hold `gathers` the hands go and the
line becomes the red pot. The machine goes on in the same way (`grind`), potato
after potato, until somebody scrolls on. Under the projects it comes out from beneath the pot,
right to an arrow and a tiny bubble, "Keep going", so that nobody takes "View all
projects" for the end of the page. Behind the potatoes and under the lidded pot it is
an arrow only when the page rests. As the smoke comes the camera follows
the line down: the picture moves up, pot and all, and the line stays in sight in
front of the smoke, melting into it only where it comes out from under the pot. Once
the smoke lifts it gathers into the "Email me" tag. The teapot and the cups
are simply there; the line has no part in them.

On a phone the picture runs on below `100svh`, behind the browser's bar. Things are
placed by `L.H` (100svh); whatever leaves the screen at the bottom must go on to
`L.deep`.

At the opening there is no scroll icon. When nobody scrolls for 6 seconds, the tail
of "Rain" grows a little and points down, a tiny "scroll down" beside it (`hanging`
in `director.js`). It stays until somebody scrolls; the name stays written.
Scrolling at any moment goes on with the story as usual.

Three dots half way down the right edge (`actDots.jsx`; `acts` in `timeline.js`)
go straight to an act's finished picture: Hello ("A little bit about me"), How I
work (from the tangled line to "Create out of curiosity", projects included) and Let's
talk. Nothing in between is played; the two pictures dissolve into each other
where the browser can do that. A mouse or the keyboard opens the dots into the
names. No dot is red during the opening.

The two cacti on the opening desk speak when clicked, tapped or reached with Tab
and Enter (`gouache/deskCactus.jsx`; the words are in `deskScene.jsx`). The
juggler names Rain, so visitors learn early who draws the doodles; the ukulele
player only hints. They do not wiggle and do not count as hidden doodles.

## How it works

- `kitchenStory.jsx` renders once. `director.js` reads the scroll position and
  sets transforms and opacity itself, so scrolling never re-renders React.
- The red line and the pasta are the same 961 points, drawn on one canvas with
  painted tiles, then replaced by a painting of exactly the same nest.
- Pictures are fetched about nine beats ahead of the camera.
- `prefers-reduced-motion`: the page steps between finished still pictures and
  Let's Talk follows without smoke.
- The project cards can be reached with Tab; focusing one brings its scene up. So does the
  "Email me" tag.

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
- One push of the wheel or one trackpad swipe moves one stop, down and up
  alike; turning round, spinning fast and keys work in the middle of a glide.
  Simulated input only: not yet felt with a real mouse or trackpad.
- Smoke covers every pixel from beat 33.5 until it clears, at six window sizes.
- Three newest projects, details window, View all, Email me, keyboard order,
  error with retry, empty list, reduced motion, arriving from another page.
- Script time per frame while scrolling on a 390x844 screen: under 2 ms.
- Not measured: frame rate on a real phone (the test machine has no GPU).

## Sound (the whole site)

Off until the visitor presses the speaker in the menu, which is on every page and
in the room. No audio file is fetched until then. `kitchen/sound.js` holds it all,
outside the pages, so Rain's 73-second ukulele recording goes on from page to page
without starting again. It has one steady level, and steps back a little while
something else sounds.

- Short sounds are matched by measurement: the loudest tenth of a second of each
  comes out at about -16 LUFS (`loudness` in `sound.js`; the magnets in
  `fridge/doorThing.jsx` are softer). Longer ones are softer.
- Scene changes: `raiseSteam` plays one soft breath of steam, fullest when the
  screen is covered, a little lower on the way back to the whole kitchen. The
  smoke inside the home story stays silent.
- The closing scene pours hot water as the tea appears, and again every 20
  seconds, at most three more times.
- Each accepted forward mouse wheel or trackpad push through the red line
  triggers one 0.6-second pencil scratch. Quick pushes while a sound is playing
  are ignored, not queued. Native scrolling gets one scratch per separate burst.
- The soup bubbles for 1.5 seconds once on entry to the pot scene. Short effects
  of the story never overlap each other or the motor.
- "Email me": the steam comes out of the visitor's cup; then the way is the same
  as for "View all projects", to the Coffee Table.
- "View all projects" and the menu's Portfolio, Contact and Resume, pressed on
  the home page, pass through the room: steam, the whole kitchen, then its camera
  goes on to the piece and its page (`throughRoom` in `room/journey.js`). It
  leaves no history entry for the room, so Back returns to the same spot here.
- Credit: Rain's Ukulele Strumming, performed by Rain Ruan. ℗ 2026 Rain Ruan.
  All rights reserved in this recording. A public web MP3 cannot be protected
  against all downloading or copying; credit and tags assert recording ownership.
- The other pages (`kitchen/effects.js`): each scene has a sound of its own on
  coming in (`entrance`), which waits until the steam lifts and its breath fades;
  then its things sound when used (`play`): packages, pages, letter, cups. Every
  link and button taps like paper by itself; `data-sound="say"` gives it another
  sound, `data-sound=""` none. The same sound pressed quickly takes its own place
  instead of piling up, and no more than five sound together.
- `page-*.mp3` come from `tools/page-sounds/make.py`, where each one's loudness is
  set. They are meant to be about as loud as the music (Rain's wish), so they lie
  5 to 12 dB below the story's own; so do the steam, the magnets and the pouring.
  To turn all of them up or down at once: `LEVEL` in `effects.js`.
- `steam-whoosh` comes from `tools/kitchen-sounds/make.py new`; for
  the other files see `public/sound/README.md`.
