// The story's running order, in beats of scroll (one beat is --beat in
// kitchen.css). Position 0 is the end of the opening screen's own height.
export const PANEL = 0.95 // beats per picture in "A little bit about me"
export const cue = {
  about: 1.2, // first picture centred; the rest follow every PANEL beats
  turn: 7.05, // the camera leaves the last picture...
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
// With reduced motion the page steps between these still pictures instead.
export const stills = [
  [-9, -0.3],
  ...Array.from({ length: 7 }, (_, i) => [cue.about - 0.6 + i * PANEL, cue.about + i * PANEL]),
  [cue.turn + 0.6, 13.6],
  [cue.tools + 0.2, 17.7],
  [cue.automate + 0.4, 20.6],
  [cue.machine, 22.75],
  [cue.projects - 0.4, 27.5],
  [cue.curious - 0.3, 31.6],
]
