import { closedBook } from '../recipe/place.js'
import { cupboardLanding } from '../pantry/shelves.js'
import { fridgeArt, fridgeLanding } from '../fridge/fridgeLayout.js'

// Where each piece of the room leads, and where that page shows the piece.
//
// The room's camera ends with the piece exactly there, and starts from there
// on the way back, so the room and the page join up. `wide` and `tall` are the
// room's two compositions (tall: the view is narrower than 0.95 of its height).
//   x, y  the middle of the piece, as shares of the visible screen
//   h     its height as a share of the screen's height, or
//   w     its width as a share of the screen's width
//   fx, fy  measure from this point of the picture instead of its middle
// Without a size it is as large as fits comfortably. Where the page's own
// layout is less simple, give a function of the screen's width and height (px)
// that returns the same.
//
// `steam: [x, y]`, shares of the piece's picture, lets the steam come out of the
// piece itself (a cup, say) instead of the pot on the bench.
//
// `art: ['/paint/...']` lists the pictures the page shows first. The room loads
// them ahead, so the steam need not wait for them.
//
// Until a page is ready its `href` stays null: choosing the piece only brings
// it closer. How a page joins in is in tools/room-painting/README.md.

// The coffee table of the contact page, in the units of its coffee.css: how
// large one is, how high the painting, and where the table's top lies in it.
const coffeeTable = (W, H, u, high, middle, wide) => ({
  x: 0.5, y: (Math.max(H, high * u) - (high - middle) * u) / H, fy: 0.37, w: (wide * u * 1.02) / W,
})

// the recipe book of the resume page, hanging closed
const hungBook = (W, H) => {
  const { y, h } = closedBook(W, H)
  return { x: 0.5, y: y / H, h: h / H }
}

export const scenes = {
  pantry: {
    href: '/portfolio',
    wide: cupboardLanding,
    tall: cupboardLanding,
    art: ['cupboard-wide', 'cupboard-tall', 'can-lid', ...['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'plum', 'pink', 'navy'].flatMap((colour) => [`can-fill-${colour}`, `bag-fill-${colour}`, `box-fill-${colour}`])].map((name) => `/paint/pantry/${name}.webp`),
  },
  fridge: {
    href: '/fridge',
    art: [...new Set([...fridgeArt('wide'), ...fridgeArt('tall')])],
    wide: (W, H) => fridgeLanding(W, H, GROW),
    tall: (W, H) => fridgeLanding(W, H, GROW),
  },
  recipe: {
    href: '/resume', wide: hungBook, tall: hungBook,
    art: ['/paint/recipe/nail.webp', '/paint/recipe/string.webp', '/paint/recipe/board.webp', '/paint/recipe/cover.webp', '/paint/recipe/block.webp', '/paint/recipe/sheet-wide.webp', '/paint/recipe/sheet-tall.webp', '/paint/recipe/tools.webp'],
  },
  'coffee-table': {
    href: '/contact',
    steam: [0.6, 0.15],
    art: [
      ...['chair-back', 'chair-front', 'cup-rain', 'cup-you', 'envelope-back', 'envelope-flap', 'envelope-front', 'frame', 'frame-back', 'milk-jug', 'rug', 'seal', 'steam-a', 'steam-b', 'table', 'tea', 'tea-milk', 'teapot'].map((n) => `/paint/coffee/${n}.webp`),
      ...['sheep-base', 'sheep-bubble', 'letter-kiwi-body', 'letter-kiwi-legs'].map((n) => `/paint/rain/${n}.webp`),
    ],
    wide: (W, H) => coffeeTable(W, H, Math.min(W / 1440, Math.max(H / 860, 0.75)), 860, 630, 1235),
    tall: (W, H) => coffeeTable(W, H, Math.min(W / 390, Math.max(H / 794, 1)), 794, 655, 720),
  },
}
export const modeOf = (width, height) => (width / height < 0.95 ? 'tall' : 'wide')

// How much smaller a page starts, before it grows into its place.
export const GROW = 0.8

// The home page's counter, by the front edge of its worktop: that line is met
// by the same line of the room's bench. Its size puts the plants, the pots and
// the laptop where the home page has its cacti, pots and laptop.
const EDGE = 0.245 // of the bench's height
export const benchLanding = (mode, y = 0.9) => ({ x: 0.5, y, fy: EDGE, w: mode === 'tall' ? 1.25 : 1.06 })

export function landingOf(piece, width, height, counter) {
  const mode = modeOf(width, height)
  if (piece === 'bench') return benchLanding(mode, counter)
  const land = scenes[piece]?.[mode]
  return typeof land === 'function' ? land(width, height) : land
}
