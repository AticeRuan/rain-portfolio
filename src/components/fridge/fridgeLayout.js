// Where the fridge stands on the screen, and where everything hangs on it.
//
// Two paintings, as in the room: `wide`, and `tall` for narrow screens, whose
// upper door is deeper. All sizes are in the painting's own units.
//   front  how wide the doors are, without the fridge's side
//   door   where the upper door ends
//   at     each link's x, y and turn, in the order of `links`; k is their size
export const fridges = {
  wide: {
    w: 880, h: 1250, front: 790, door: 557, letters: { y: 56, k: 0.63 }, towel: { x: 135, y: 640, w: 196 }, penguin: { x: 492, y: 690, w: 206, turn: 4 },
    k: 0.84, at: [[40, 216, -3], [218, 232, 2.5], [402, 222, 2], [574, 236, -3.5]],
  },
  tall: {
    w: 800, h: 1900, front: 744, door: 730, letters: { y: 58, k: 0.67 }, towel: { x: 100, y: 812, w: 225 }, penguin: { x: 336, y: 960, w: 262, turn: 4 },
    k: 0.97, at: [[428, 196, 2.5], [92, 178, -3], [104, 398, -2.5], [420, 478, 3]],
  },
}
const EDGE = 14 // the painting's margin above the fridge

// x, y: the painting's corner on the screen; k: px to a unit. `full` is the
// height painted, a little more than the visible height on phones.
export function fridgeAt(W, H, full = H) {
  const mode = W / H < 0.95 ? 'tall' : 'wide'
  const f = fridges[mode]
  const head = W < 768 ? 64 : 80 // the menu bar
  if (mode === 'tall') {
    const k = (W * 0.96) / f.w
    return { mode, k, x: (W - f.w * k) / 2, y: Math.max(head + 10, (H - f.door * k) * 0.26, full - f.h * k) }
  }
  // in a low window the whole upper door still shows
  const low = Math.min(0.62, (H - head - 16) / f.door)
  const k = Math.min(Math.max((H - head) / 850, low), (W * 0.84) / f.w)
  return { mode, k, x: (W - f.front * k) / 2, y: Math.max(head + 8, full - f.h * k) }
}

// For the room's camera (scenes.js): the page starts out at `grow` of its size
// about the middle of the upper door, and there the room's fridge has the same
// top edge, the same width and the same middle.
export function fridgeLanding(W, H, grow) {
  const { mode, k, y } = fridgeAt(W, H)
  const { front, door } = fridges[mode]
  const half = (door / 2) * k
  // the room's picture is 264 x 500; its doors run from 12 to 232, from 8 down
  const s = (front * k * grow) / 220
  return { x: 0.5, y: (y + half) / H, fx: 122 / 264, fy: (8 + ((half - EDGE * k) * grow) / s) / 500, w: (264 * s) / W }
}

// The copyright line at the foot of a phone's screen, px: nothing hangs down into it.
export const LINE = 18
// How far the towel hangs down on a phone.
export function towelLength({ mode, k, y }, foot) {
  const { towel } = fridges[mode]
  return Math.max(170, Math.min((towel.w * 644) / 392, (foot - y) / k - towel.y))
}

// Anywhere on the two doors that can be seen, but never lost off an edge.
export function onDoor(spot, w, h, { mode, k, y }, H) {
  return {
    x: Math.max(16, Math.min(fridges[mode].front - 14 - w, spot.x)),
    y: Math.max(26, Math.min((H - y) / k - h - 14, spot.y)),
  }
}

// Two of the magnets are drawings of Rain's, and speak (doodles/doodles.js).
export const links = [
  {
    id: 'github', name: 'GitHub', note: 'my code', href: 'https://github.com/AticeRuan', size: [200, 256], label: [0, 162, 200],
    magnet: { src: '/paint/rain/watermelon-base.webp', box: [41, -52, 118, 95], doodle: 'watermelon' },
  },
  {
    id: 'linkedin', name: 'LinkedIn', note: 'my work', href: 'https://www.linkedin.com/in/rain-ruan/', size: [212, 164], label: [80, 44, 122],
    magnet: { src: '/paint/fridge/fruit-berry.webp', box: [66, -34, 74, 74] },
  },
  {
    id: 'medium', name: 'Medium', note: 'my writing', href: 'https://medium.com/@rainryy', size: [200, 258], label: [0, 144, 200],
    magnet: { src: '/paint/rain/drink-base.webp', box: [66, -78, 72, 128], doodle: 'drink' },
  },
  {
    id: 'email', name: 'Email', href: 'mailto:rainryy@gmail.com', size: [220, 164], label: [0, 103, 212],
    magnet: { src: '/paint/fridge/fruit-tomato.webp', box: [146, -34, 74, 74] },
  },
]

// A magnet on its own, with some thickness, on the lower door; it speaks too.
export const penguin = { src: '/paint/doodles/penguin-magnet.webp', ratio: 357 / 502 }

// STICK AROUND: the width of each painted letter (all are 104 high), its turn
// and how far it is off the line.
const widths = [64, 79, 62, 85, 83, 100, 86, 97, 101, 96, 86]
const turns = [-7, 4, -3, 6, -5, 5, -4, 7, -6, 3, -4]
const offs = [4, -5, 6, 0, 7, 2, -6, 5, -3, 7, 0]
export function lettersOn({ front, letters: { y, k } }) {
  const gap = 26
  let x = (front - widths.reduce((sum, w) => sum + w * k, 0) - gap) / 2
  return widths.map((w, i) => {
    if (i === 5) x += gap
    const letter = { src: `/paint/fridge/letter-${i}.webp`, x, y: y + offs[i], turn: turns[i], w: w * k, h: 104 * k }
    x += w * k
    return letter
  })
}

// What the room loads ahead.
export const fridgeArt = (mode) => [
  penguin.src,
  `/paint/fridge/fridge-${mode}.webp`,
  '/paint/fridge/towel.webp',
  ...links.flatMap(({ id, magnet }) => [`/paint/fridge/a-${id}.webp`, magnet.src]),
  ...widths.map((_, i) => `/paint/fridge/letter-${i}.webp`),
]
