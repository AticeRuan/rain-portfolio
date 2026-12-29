// The story's running order, in beats of scroll (one beat is --beat in
// kitchen.css). Position 0 is the end of the opening screen's own height.
export const PANEL = 0.95 // beats per picture in "A little bit about me"
export const DONE = 0.14 // of a panel past the middle, a picture is finished...
export const DRAWN = 0.24 // ...and its line is about to leave the screen: the hold
export const cue = {
  about: 1.2, // first picture centred; the rest follow every PANEL beats
  turn: 7.2, // the camera leaves the last picture...
  pasta: 8.5, // ...and has come down to the counter
  tools: 13.9,
  automate: 18.0,
  machine: 21.2,
  projects: 24.7,
  curious: 30.0,
  smoke: 32.1,
  covered: 33.7, // the whole screen is smoke; the closing screen is behind it
  join: 33.9, // the closing screen reaches its place and is held there
  clear: 34.2,
  end: 36.3,
}
export const POTATOES = [18.0, 23.9]
const PEELED = 21.04 // all three are done, and the hands about to go
const TANGLE = 9.6 // the whole line is one tangle, about to come undone
// The acts, for the dots at the side: where each begins, and the finished
// picture that its dot shows (the last: the end of the page). The opening
// comes before them all.
export const acts = [
  { name: 'Hello', from: 0.6, at: cue.about + DRAWN * PANEL },
  { name: 'How I work', from: 9.2, at: TANGLE },
  { name: "Let's talk", from: cue.smoke + 0.2, at: Infinity },
]
export const actAt = (story) => acts.findLastIndex(({ from }) => story >= from)
// With reduced motion the page steps between these still pictures instead.
export const stills = [
  [-9, -0.3],
  ...Array.from({ length: 7 }, (_, i) => [cue.about - 0.6 + i * PANEL, cue.about + (i + DRAWN) * PANEL]),
  [cue.turn + 0.6, TANGLE],
  [10.3, 13.6],
  [cue.tools + 0.2, 17.7],
  [cue.automate + 0.4, PEELED],
  [cue.machine, 22.75],
  [cue.projects - 0.4, 27.5],
  [cue.curious - 0.3, 31.6],
]

// Where the story lingers: [from, to, extra beats of scroll, name]. With
// `from` equal to `to` the story stands still while the page scrolls on.
export const holds = [
  [-0.25, 1.05, 0.5, 'name'],
  // every picture about me, once it stands in the middle and is drawn
  ...Array.from({ length: 7 }, (_, i) => {
    const at = cue.about + (i + DRAWN) * PANEL
    return [at, at, 0.8, `about-${i}`]
  }),
  [10.85, 10.85, 0.8, 'undone'],
  [13.4, 13.72, 1.1, 'pasta'],
  [15.66, 15.66, 1.7, 'tool'],
  [17.6, 17.7, 1.4, 'seasoned'],
  // less scroll than story: one swipe for the potatoes peeled by hand, one for
  // the machine (`unhurried` in director.js keeps the pace)
  [POTATOES[0], PEELED, POTATOES[0] - PEELED + 0.45],
  [PEELED, PEELED, 1.05, 'by-hand'],
  [PEELED, 23.4, PEELED - 23.4 + 0.6],
  [23.4, POTATOES[1], 0.6, 'by-machine'],
  [26.2, 28.6, 1, 'projects'],
  [31.6, 31.6, 2.4, 'pot'],
]
export const length = cue.join - 1 + holds.reduce((sum, h) => sum + h[2], 0)

// From beats of scroll to the place in the story, and back.
export function storyAt(scroll) {
  let before = 0
  for (const [from, to, extra] of holds) {
    const start = from + before
    if (scroll <= start) break
    const span = to - from + extra
    if (scroll < start + span) return from + ((scroll - start) * (to - from)) / span
    before += extra
  }
  return scroll - before
}
export function scrollAt(story) {
  let before = 0
  for (const [from, to, extra] of holds) {
    if (story <= from) break
    if (story < to) return from + before + ((story - from) * (to - from + extra)) / (to - from)
    before += extra
  }
  return story + before
}
// how much of a hold has been scrolled through, 0 to 1
export function held(scroll, name) {
  let before = 0
  for (const [from, to, extra, id] of holds) {
    if (id === name) return Math.min(1, Math.max(0, (scroll - from - before) / (to - from + extra)))
    before += extra
  }
  return 0
}

// What a glide plays through, at an even pace: the story without its pauses,
// but with the moment in which the right tool comes forward, and hardly any of
// the stretch in which the projects just wait to be read.
const TOOL = 15.66
const COMES = 0.4 // of the tool's hold
const toolHold = holds.find((h) => h[3] === 'tool')[2]
const WAIT = [26.3, 28.6]
const HASTE = 0.03
const waited = (WAIT[1] - WAIT[0]) * (1 - HASTE)
const squeeze = (story) => story - Math.min(1, Math.max(0, (story - WAIT[0]) / (WAIT[1] - WAIT[0]))) * waited
function stretch(play) {
  if (play <= WAIT[0]) return play
  return Math.min(WAIT[0] + (play - WAIT[0]) / HASTE, play + waited)
}
const after = (story) => squeeze(story) + COMES // a place later than the tool
export function playAt(scroll) {
  const story = storyAt(scroll)
  if (story < TOOL) return story
  return story === TOOL ? TOOL + Math.min(COMES, held(scroll, 'tool')) : after(story)
}
export function scrollFor(play) {
  if (play <= TOOL) return scrollAt(play)
  if (play <= TOOL + COMES) return scrollAt(TOOL) + (play - TOOL) * toolHold
  return scrollAt(stretch(play - COMES))
}
// Where a glide comes to rest: once per picture about me, once to three times
// in each of the scenes after that. The top and the bottom are added to these.
export const stops = [
  ...Array.from({ length: 7 }, (_, i) => cue.about + (i + DRAWN) * PANEL),
  10.85, // the tangle has come undone: one red line in front of the wall
  13.6, // on its plate
  TOOL + COMES, // the right tool, forward
  after(17.65), // the pasta seasoned
  after(PEELED), // by hand
  after(23.4), // by machine
  after(27), // the projects
  after(31.6), // the pot
]
