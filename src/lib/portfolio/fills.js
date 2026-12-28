// The ready-made packages: the colour of each, and the lighter tint of its page.
export const fills = {
  red: ['#dc382d', '#fbd9cc'],
  orange: ['#ee8a3c', '#fce0c4'],
  yellow: ['#f2b632', '#fbe6ac'],
  green: ['#6aa65a', '#dcecca'],
  teal: ['#3f8f8c', '#d0ebe8'],
  blue: ['#4f86c6', '#d6e5f5'],
  plum: ['#74598c', '#e4d8ec'],
  pink: ['#ec9a94', '#fcded2'],
  navy: ['#2b4664', '#d3deeb'],
}
export const hue = (r, g, b) => {
  const m = Math.max(r, g, b)
  const d = m - Math.min(r, g, b)
  return d ? ((m === r ? (g - b) / d + 6 : m === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60) % 360 : 0
}
// The colour nearest to a picture's own that its neighbours on the shelf do
// not have already. A grey picture, null, goes on a navy package.
export function fillFor(colour, near = []) {
  const far = (name) => {
    if (colour === null) return name === 'navy' ? 0 : 1
    const v = parseInt(fills[name][0].slice(1), 16)
    const d = Math.abs(hue(v >> 16, (v >> 8) & 255, v & 255) - colour)
    return Math.min(d, 360 - d)
  }
  return Object.keys(fills).filter((name) => !near.includes(name)).sort((a, b) => far(a) - far(b))[0]
}
