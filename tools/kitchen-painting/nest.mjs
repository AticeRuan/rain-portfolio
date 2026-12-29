// Writes the draft of the plated nest from the page's own strand, so the
// painted nest lands exactly on the strand that coils up on screen.
import { COUNT, nestPoint, nestTone } from '../../src/components/kitchen/noodle.js'

const tones = [
  ['#8f5a22', '#c4852f', '#d99c40'],
  ['#a86d2a', '#dda341', '#efbd61'],
  ['#b87b33', '#eebb58', '#fbdc92'],
  ['#c38a3d', '#f6cd72', '#fff0be'],
]
const at = ([x, y]) => `${(x + 150).toFixed(1)} ${(y + 165).toFixed(1)}`
let out = '<ellipse cx="152" cy="172" rx="112" ry="44" fill="#a97a3c"/><ellipse cx="150" cy="120" rx="66" ry="52" fill="#9b6426"/>'
const step = 4
for (let i = 0; i < COUNT; i += step) {
  const path = (from, to) => {
    const pts = []
    for (let j = Math.max(0, from); j <= Math.min(COUNT, to); j++) pts.push(nestPoint(j / COUNT))
    return 'M' + pts.map(at).join('L')
  }
  const [edge, body, light] = tones[nestTone((i + step / 2) / COUNT)]
  const line = (d, c, w, dx, dy) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" transform="translate(${dx} ${dy})" stroke-linejoin="round"/>`
  // the body reaches back over the last joint, so no seam shows
  const back = path(i - step, i + step)
  out += line(path(i, i + step), edge, 12, 0, 0) + line(back, body, 8.8, -0.4, -1) + line(path(i - 1, i + step), light, 2.6, -1, -2.8)
}
process.stdout.write(out)
