// Where the book hangs, closed and open, on a screen of W x H pixels. The room
// uses `closedBook` too (room/scenes.js), so its camera ends where the page's
// book hangs.
const LEAN = -4.61 // degrees: how the room's drawing of the book leans
const PICTURE = [174, 218] // the room's picture, string and nail included
const COVER = [124.4, 150.4] // the cover in it
const menu = (W) => (W < 768 ? 64 : 80)

export function closedBook(W, H) {
  const tall = W / H < 0.95
  const top = menu(W)
  // pixels to one unit of the room's picture
  const k = tall ? Math.min((H - top) * 0.0033, W * 0.0045) : Math.min((H - top) * 0.0036, W * 0.0024)
  return { k, x: W / 2, y: (top + H) / 2, h: PICTURE[1] * k }
}

// A phone on its side has no room for the discs beside the book's foot.
const discs = (W, H) => W / H < 0.95 || H > 480

export function placeBook(W, H, open) {
  const single = W / H < 0.95
  const short = !single && H < 760
  // a phone on its side: the book rises between the name and the speaker
  const between = !single && H <= 480 && W >= 768
  const top = between ? 36 : menu(W) + (single ? 36 : discs(W, H) ? 46 : 26)
  // The discs that lead elsewhere (signs.css) take their room first: in a row
  // over the book, and on an upright screen one low at the right, on a line with
  // the book's tabs.
  const under = single ? (W < 768 ? 84 : 98) : Math.max(16, H * 0.035)
  let PH = H - top - under
  const beside = between ? 166 : !discs(W, H) ? 48 : W < 1200 ? 64 : 142
  let PW = single ? Math.min(W * 0.94, PH * (W < 600 ? 0.92 : 0.8)) : Math.min(W / 2 - beside, PH * (short ? 1.18 : 0.829))
  if (single) PH = Math.min(PH, PW * 1.8)
  else PH = Math.min(PH, PW / 0.829)
  const y = top + (single ? 0 : (H - top - Math.max(20, under) - PH) * 0.3)
  const f = single
    ? Math.min(W < 600 ? 16 : 25, Math.max(13, W < 600 ? Math.min(PW / 25, PH / 29) : Math.min(PW / 25, PH / 34)))
    : Math.min(19, Math.max(12.5, Math.min(PW / 37.5, PH / (short ? 37 : 44.5))))

  const { k, y: cy } = closedBook(W, H)
  const left = W / 2 - (PICTURE[0] / 2) * k
  const above = cy - (PICTURE[1] / 2) * k
  const a = (LEAN * Math.PI) / 180
  const w = (COVER[0] * k) / 2
  const h = (COVER[1] * k) / 2
  const mid = [left + 83 * k, above + 115.75 * k]
  const nail = open ? [W / 2, y - (single ? 18 : 28)] : [left + 88 * k, above + 11 * k]
  const book = open
    ? [single ? (W - PW) / 2 : W / 2, y, 0, 1, 1]
    : [mid[0] - (w * Math.cos(a) - h * Math.sin(a)), mid[1] - (w * Math.sin(a) + h * Math.cos(a)), LEAN, (2 * w) / PW, (2 * h) / PH]
  // the string hangs from its nail; open, the wider book pulls it flat
  const string = open ? [PW / 120, (single ? 24 : 36) / 42] : [k, k]
  const px = (n) => `${n.toFixed(2)}px`
  return {
    single,
    short,
    book: `translate(${px(book[0])},${px(book[1])}) rotate(${book[2]}deg) scale(${book[3].toFixed(4)},${book[4].toFixed(4)})`,
    string: `translate(${px(nail[0])},${px(nail[1])}) scale(${string[0] / 4},${string[1] / 4}) translate(-264px,-32px)`,
    nail: `translate(${px(nail[0])},${px(nail[1])}) scale(${(open ? Math.max(k, 1.6) : k) / 6}) translate(-48px,-48px)`,
    vars: { '--PW': px(PW), '--PH': px(PH), '--f': px(f), '--ox': px(W / 2), '--by': px(y), '--bx': px(single ? (W - PW) / 2 : W / 2) },
  }
}
