import { arc, clamp, ease, mix, pulse, range, smooth } from './math.js'
import { COUNT, nestTone, strand } from './noodle.js'
import { createLight } from './light.js'
import { NAME, dot, traceName } from './name.js'
import { sizes } from './sizes.js'
import { createPushes, glideEase, glideTime, nextStop } from './glide.js'
import { createSound } from './sound.js'
import { DONE, DRAWN, GATHERS, LEAVES, PANEL, PEELED, UNHURRIED, actAt, acts, cue, held, length, playAt, scrollAt, scrollFor, stills, stops, storyAt } from './timeline.js'
import { TAGGED, createEnding, createWay, curve, lifted } from './thread.js'
import { tellUndone } from './undone.js'
import { createWriting } from './write.js'
import { CHANGE, REST } from '../room/roomLight.js'

const PI = Math.PI
const MUSIC = 4 // which of the pictures about me
const EDGE = 0.465 // of the screen's width from its middle: as far as the line goes
const SAID = 26.15 // once the three projects are out, somebody says so
const NEST = 1.25 // the painted nest and the live strand share this scale

// The point of each painting that sits at the position it is given, and that
// it turns around. Without an entry it is the middle of the picture.
const pivots = {
  plate: [300, 128],
  nest: [150, 165],
  sauce: [110, 64],
  basil: [75, 98],
  oil: [13, 6],
  'oil-tall': [65, 326],
  'oil-clear': [60, 238],
  tin: [72, 182],
  mill: [50, 254],
  'jar-chilli': [81, 192],
  'jar-herb': [64, 219],
  jug: [126, 150],
  'pot-back': [230, 336],
  soup: [230, 336],
  'pot-front': [230, 336],
  lid: [200, 120],
  steam: [55, 200],
  'basket-back': [165, 208],
  'basket-front': [165, 208],
  'hand-left': [970, 132],
  'hand-left-thumb': [210, 132],
  'hand-right': [55, 208],
  'peel-pile': [120, 76],
  peel: [30, 14],
  'machine-back': [218, 434],
  'machine-front': [218, 434],
  roller: [95, 95],
  wheel: [60, 60],
  pots: [160, 250],
  boots: [225, 214],
  cooking: [235, 262],
  'flower-pot': [110, 174],
  'leaf-a': [10, 88],
  'leaf-b': [10, 88],
  stem: [60, 250],
  guitar: [100, 414],
  ukulele: [100, 414],
  keys: [216, 118],
  camera: [172, 254],
  hills: [360, 318],
  // Rain's drawings: the point they stand on
  'mask-framed': [57, 134],
  strawberry: [48, 73],
  'cactus-sombrero': [86, 206],
  campervan: [64, 84],
  icecream: [38, 126],
  pie: [50, 98],
  tent: [85, 112],
  teapot: [190, 278],
  'cup-you': [148, 168],
  'cup-rain': [130, 168],
  'tea-tag': [150, 25],
}

// ---- the red line through "A little bit about me" -------------------------
function pen() {
  const points = []
  const api = {
    points,
    to(x, y) {
      const [a, b] = points.at(-1) ?? [x, y]
      const n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 7))
      for (let i = 1; i <= n; i++) points.push([mix(a, x, i / n), mix(b, y, i / n)])
      return api
    },
    // a hand-drawn curve through every point given
    through(list, smooth = false) {
      const all = points.length ? [points.at(-1), ...list] : list
      if (smooth) {
        // carry on in the direction the line already has
        const [a, b] = [points.at(-4), points.at(-1)]
        const k = Math.min(90, Math.hypot(all[1][0] - b[0], all[1][1] - b[1])) / Math.hypot(b[0] - a[0], b[1] - a[1])
        all[-1] = [b[0] - (b[0] - a[0]) * k, b[1] - (b[1] - a[1]) * k]
      }
      for (let i = 0; i < all.length - 1; i++) {
        const p0 = all[i - 1] ?? all[i]
        const [p1, p2] = [all[i], all[i + 1]]
        const p3 = all[i + 2] ?? p2
        const n = Math.max(3, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 6))
        for (let k = 1; k <= n; k++) {
          const t = k / n
          const f = (j) =>
            0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)
          points.push([f(0), f(1)])
        }
      }
      return api
    },
  }
  return api
}

const LINE = -150 // its resting height above the counter
function drawAbout(pitch, k, turnX, turnR, half) {
  const p = pen()
  const ends = []
  // on a narrow screen the pictures stand closer: leave out what would cross
  // into the next one, so the line never doubles back
  const near = (list) => list.filter(([x]) => Math.abs(x * k) <= pitch / 2 + 2)
  const at = (i, list) => near(list).map(([x, y]) => [i * pitch + x * k, y * k])
  const rest = (LINE * 1) / k
  // data: it starts on the laptop's screen, as the curve over the bars
  p.through(at(0, [[-146, -146], [-110, -180], [-56, -208], [-2, -192], [51, -241], [104, -274], [170, -282], [250, -238], [330, -178], [395, rest - 3], [450, rest]]))
  ends.push(p.points.length)
  // home: up the walls, over the roof, down again
  p.through(at(1, [[-420, rest + 4], [-330, rest + 34], [-262, -34]]), true)
  for (const q of at(1, [[-250, -212], [-292, -186], [-12, -398], [4, -400], [118, -314], [118, -372], [158, -374], [160, -284], [292, -184], [252, -212], [256, -40]])) p.to(...q)
  p.through(at(1, [[300, rest + 20], [400, rest]]))
  ends.push(p.points.length)
  const turned = (cx, cy, angle, list) => {
    const [c, s] = [Math.cos(angle), Math.sin(angle)]
    return list.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c])
  }
  // cooking: a turner held over the pan, clear of it all round
  const grip = Array.from({ length: 9 }, (_, n) => [-10 * Math.cos((n / 8) * PI), -236 - 10 * Math.sin((n / 8) * PI)])
  const turner = turned(-34, -226, 0.5, [[-40, 0], [-40, -62], [-32, -74], [-14, -82], [-7, -94], [-7, -160], ...grip, [7, -160], [7, -94], [14, -82], [32, -74], [40, -62], [40, 0]])
  p.through(at(2, [[-400, rest - 10], [-270, rest - 12], [-190, -232], [-134, -262], [-100, -262], turner[0]]), true)
  for (const q of at(2, turner)) p.to(...q)
  p.through(at(2, [[60, -222], [120, -236], [200, -226], [290, -196], [360, rest - 14], [420, rest]]))
  ends.push(p.points.length)
  // plants: a watering can tipped over the plant, one stroke from its back
  // round the handle, over the rim and out along the spout. Its floor and the
  // lines inside are left out, so the stroke never doubles back; what is poured
  // is the line itself
  const tilted = (list) => turned(-150, -338, 0.42, list)
  p.through(at(3, [[-380, rest], [-310, rest - 6], [-220, -164], [-138, -188], [-112, -222], ...tilted([[42, 84]])]), true)
  for (const q of at(3, tilted([[-46, 82], [-48, 34]]))) p.to(...q)
  p.through(at(3, tilted([[-76, 30], [-100, 4], [-102, -38], [-84, -70], [-62, -74], [-48, -60]])))
  for (const q of at(3, tilted([[48, -60], [47, 38], [118, -54], [102, -90], [170, -40], [142, -38]]))) p.to(...q)
  p.through(at(3, [[-16, -246], [6, -200], [46, -180], [104, -176], [190, -172], [300, rest - 6], [420, rest]]))
  ends.push(p.points.length)
  // music: five lines of a stave, `half` to each side, drawn without lifting the pen
  const stave = [[-138 - half, rest - 10], [-58 - half, -250], [-26 - half, -424]]
  for (let n = 0; n < 5; n++) {
    const y = -424 + n * 21
    const [a, b] = n % 2 ? [half, -half] : [-half, half]
    for (let m = 0; m <= 6; m++) {
      const x = mix(a, b, m / 6)
      stave.push([x, y + 9 * Math.sin(x / 95)])
    }
    if (n < 4) stave.push([b + Math.sign(b) * 13, y + 10.5 + 9 * Math.sin(b / 95)])
  }
  p.through(at(4, [...stave, [half + 58, -300], [half + 128, rest]]), true)
  ends.push(p.points.length)
  // photographs: round the outside of the camera, with three flashes over the
  // little window of its flash
  const flash = [[88, -224], [82, -292], [118, -243], [147, -294], [142, -234], [199, -254], [154, -210]]
  p.through(at(5, [[-420, rest], [-300, rest + 30], [-190, -20], [-174, -60]]), true)
  for (const q of at(5, [[-172, -212], [-66, -214], [-50, -258], [48, -260], [64, -214], ...flash, [174, -206], [176, -40]])) p.to(...q)
  p.through(at(5, [[214, rest + 40], [310, rest + 6], [420, rest]]))
  ends.push(p.points.length)
  // travel: a road over the hills
  p.through(at(6, [[-430, rest - 4], [-330, -96], [-210, -70], [-90, -86], [-40, -122], [-110, -154], [-60, -186], [70, -178], [180, -168], [290, -150], [390, rest]]), true)
  ends.push(p.points.length)
  // and on, level, until the camera turns down after it
  p.to(turnX - turnR, LINE)
  for (let i = 1; i <= 26; i++) {
    const a = (PI / 2) * (i / 26)
    p.points.push([turnX - turnR + turnR * Math.sin(a), LINE + turnR - turnR * Math.cos(a)])
  }
  ends.push(p.points.length)
  // round off the way from one picture to the next, most of all at the join
  const sharp = p.points.map((q) => [...q])
  for (const end of ends.slice(0, 6)) {
    for (let d = -30; d <= 30; d++) {
      const r = Math.round(16 * (1 - Math.abs(d) / 31))
      const list = sharp.slice(end + d - r, end + d + r + 1)
      p.points[end + d] = [0, 1].map((j) => list.reduce((sum, q) => sum + q[j], 0) / list.length)
    }
  }
  // where each picture is finished and the line only travels on to the next
  const done = ends.slice(0, 7).map((end, i) => {
    let j = end - 1
    while (j > (i ? ends[i - 1] : 0) && p.points[j][0] > i * pitch + (i === MUSIC ? half + 8 : 300) * k) j--
    return j
  })
  return { points: p.points, ends, done }
}

// where the red pot stands: [x, y, scale], on a wide screen and on a tall one
const POT_BESIDE = [[404, 104, 0.74], [178, 122, 0.52]] // the machine
const POT_ALONE = [[0, 88, 0.9], [0, 104, 0.98]]
const POT_SMALL = [[0, 100, 0.36], [0, 128, 0.4]] // under the projects

export function createDirector(root, onAct = () => {}) {
  const els = {}
  root.querySelectorAll('[data-s]').forEach((el) => {
    els[el.dataset.s] = el
  })
  const all = (name) => [...root.querySelectorAll(name)]
  const doc = document.documentElement
  const talk = root.querySelector('#lets-talk')
  const canvas = els.ink
  const ink = canvas.getContext('2d')
  const run = root.querySelector('.kitchen-run')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  // a mouse wheel moves in steps: fewer of them per scene (--beat), glided over
  const wheel = window.matchMedia('(hover: hover) and (pointer: fine)')
  const tiles = {}
  const letters = traceName()
  const sound = createSound()
  const nameInk = els.name.getContext('2d')
  const nameText = root.querySelector('.hero-rain')
  let L = {}
  // [name, x, y, scale] on the bench of the closing screen: wide, tall
  const teaWide = [['teapot', -352, -86, 1.08], ['cup-rain', 348, -80, 1.14], ['cup-you', 0, -58, 1.3], ['tea-tag', 0, -20, 0.98]]
  const teaTall = [['teapot', -146, -108, 0.74], ['cup-rain', 178, -98, 0.74], ['cup-you', 10, -8, 1.12], ['tea-tag', 10, 25, 0.96]]
  let line = null
  let frame = 0
  let shown = null
  let nextLoad = 0

  // ---- small drawing helpers ----------------------------------------------
  const cache = new WeakMap()
  const css = (el, prop, value) => {
    let seen = cache.get(el)
    if (!seen) cache.set(el, (seen = {}))
    if (seen[prop] === value) return
    seen[prop] = value
    if (prop.startsWith('--')) el.style.setProperty(prop, value)
    else el.style[prop] = value
  }
  const show = (el, on) => css(el, 'visibility', on ? 'inherit' : 'hidden')
  // x and y are stage units from the middle of the plate
  function put(name, x, y, { s = 1, sx = 1, r = 0, o = 1, clip = '' } = {}) {
    const el = els[name]
    if (o <= 0.002) return css(el, 'visibility', 'hidden')
    css(el, 'visibility', 'inherit')
    const [px, py] = el.pivot
    const X = L.cx + x * L.u - px * L.u
    const Y = L.by + y * L.u - py * L.u
    css(el, 'transform', `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) rotate(${r.toFixed(2)}deg) scale(${(s * sx).toFixed(4)},${s.toFixed(4)})`)
    css(el, 'opacity', o >= 0.998 ? '1' : o.toFixed(3))
    css(el, 'clipPath', clip)
  }
  const hide = (...names) => names.forEach((n) => css(els[n], 'visibility', 'hidden'))
  const slide = (el, x, y) => css(el, 'transform', `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`)
  // Words write themselves once their scene stands still, whatever the wheel
  // does then; [name, from, to] in the story.
  const writing = [
    ['about-title', 0.75, cue.turn + 0.1],
    ...Array.from({ length: 7 }, (_, i) => {
      const at = (n) => cue.about + (i + n) * PANEL
      return [`about-${i}`, at(-0.08), Math.min(at(0.52), cue.turn + 0.1)]
    }),
    ['simpler', 9.4, 13.8],
    ['simpler-sub', 13.0, 13.8],
    ['problem', 15.2, 17.8],
    ['problem-sub', 17.0, 17.8],
    ['boring', 19.05, 24.4],
    ['boring-sub', 22.4, 24.4],
    ['fresh', SAID, 28.8],
    ['curious', 30.6, 32.1],
    ['curious-sub', 31.2, 32.1],
  ].map(([name, from, to]) => [createWriting(els[name], reduced), from, to])

  // ---- layout -------------------------------------------------------------
  function measure() {
    const W = doc.clientWidth
    const H = els.probe.offsetHeight
    const tall = W / H < 0.82
    const u = tall ? Math.min(H / 1150, W / 640) : Math.min(H / 900, W / 1180)
    const beat = run.offsetHeight / length
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    // on a phone the picture runs on below H, behind the browser's bar
    const deep = Math.max(H, root.querySelector('.kitchen-stage').offsetHeight)
    L = { W, H, deep, tall, u, beat, cx: W / 2, by: tall ? H * 0.75 : H * 0.765, ratio }
    for (const c of [canvas, els.name, els.thread]) {
      c.width = Math.round(W * ratio)
      c.height = Math.round(deep * ratio)
      c.style.height = `${deep}px`
    }
    // counters: the far edge, the near edge, and the cupboards under it
    L.back = 138
    L.front = tall ? 150 : 112
    css(root, '--u', `${u}px`)
    css(root, '--counter-top', `${L.by - L.back * u}px`)
    css(root, '--counter-deep', `${(L.back + L.front) * u}px`)

    // a phone on its side has no room for that: the title is just above the pot
    L.teaUp = tall ? 60 : H < 520 ? -30 : 24
    // the bench of the closing screen stands a little higher than the others
    css(els['set-tea'], '--counter-top', `${L.by - (L.back + L.teaUp) * u}px`)

    // the red line after the spaghetti
    const [, tagX, tagY, tagS] = (tall ? teaTall : teaWide)[3]
    L.way = createWay(L, POT_BESIDE[+tall])
    L.ending = createEnding((lift) => L.way.out(POT_ALONE[+tall], lift), [L.cx + tagX * u, L.by + (tagY - L.teaUp) * u, tagS * u], W, H, deep, u, tall)
    css(els.more, 'left', `${L.way.end[0] + 14 * u}px`)
    css(els.more, 'top', `${L.way.end[1] - 22 * u}px`)

    // the projects and the paper label stop just above the small pot
    const [, potY, potS] = POT_SMALL[+tall]
    css(root, '--above-pot', `${H - L.by - (potY - 282 * potS - 16) * u}px`)

    for (const [name, el] of Object.entries(els)) {
      const key = name.split('#')[0]
      const size = sizes[key]
      if (!size) continue
      el.pivot = pivots[key] ?? [size[0] / 2, size[1] / 2]
      css(el, 'width', `${size[0] * u}px`)
      css(el, 'height', `${size[1] * u}px`)
      css(el, 'transformOrigin', `${el.pivot[0] * u}px ${el.pivot[1] * u}px`)
    }

    // the strip of pictures beside the opening
    // which may only be as big as the space between the title and the desk
    const title = els['about-title']
    L.head = title.parentElement.offsetTop + title.offsetHeight
    const copies = all('.about-copy')
    const copy = Math.max(...copies.map((el) => el.offsetHeight)) + parseFloat(getComputedStyle(copies[0]).marginTop)
    const lift = tall ? 492 : 470
    const k = Math.min(tall ? 1.22 : 1.12, (H - 48 - L.head - copy - 18) / (lift * u))
    const pitch = tall ? W / u + 110 : Math.max(W / u * 0.86, 1000)
    L.pitch = pitch
    L.k = k
    L.ground = H - 48 // where things stand on the lowered desk
    L.drop = root.querySelector('.gouache-desk').offsetHeight - 100
    // what of the desk's painting is still below the screen once it stands lower
    const top = root.querySelector('.desk-top')
    L.under = Math.max(0, top.parentElement.offsetTop + top.offsetTop + top.offsetHeight + L.drop - H) + 4
    L.turnX = 6 * pitch + (tall ? 520 : 760)
    L.turnR = 130
    // the whole stave stands on the screen, however narrow that is
    const half = Math.min(292, (EDGE * W) / u / k - 30)
    line = drawAbout(pitch, k, L.turnX, L.turnR, half)
    line.top = line.points.findIndex(([x, y], i) => i > line.ends[MUSIC - 1] && y < -380 * k && x > MUSIC * pitch + (half - 4) * k)
    // reach[i]: how far right the line has been by point i
    line.reach = []
    line.points.forEach(([x], i) => line.reach.push(Math.max(x, line.reach[i - 1] ?? x)))
    // edge[i]: where it is about to leave the screen, seen from picture i
    line.edge = line.done.map((done, i) => {
      let n = done
      while (n < line.points.length - 1 && line.reach[n + 1] <= i * pitch + (EDGE * W) / u) n++
      return n
    })
    // the name in the title, and where the page opens
    const box = nameText.getBoundingClientRect()
    L.name = { x: box.left, y: box.top + box.height / 2, em: parseFloat(getComputedStyle(nameText).fontSize) }
    L.open = storyAt(length + 1 - (talk.parentElement.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(talk).top) || 0)) / beat)
    // the laptop: where it stands on the opening's desk, and moved in on
    const old = root.querySelector('.desk-laptop')
    const big = 510 * k * u
    L.laptop = {
      from: [old.offsetLeft, H - root.querySelector('.gouache-desk').offsetHeight + old.offsetTop, old.offsetWidth / big],
      to: [L.cx - big / 2, L.ground - big * 0.685],
    }
    css(els.laptop, 'width', `${big}px`)
    line.length = [0]
    for (let i = 1; i < line.points.length; i++) {
      const [a, b] = [line.points[i - 1], line.points[i]]
      line.length.push(line.length[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
    }
    const by = L.by
    L.by = L.ground
    const set = (name, i, x, y, o = {}) => put(name, i * pitch + x * k, y * k, { ...o, s: (o.s ?? 1) * k })
    set('boots', 1, 4, 0, { s: 0.98 })
    set('cooking', 2, 0, 0)
    set('flower-pot', 3, 102, 0)
    set('stem', 3, 102, -155)
    set('leaf-b', 3, 104, -226, { sx: -1, r: 4, s: 0.6 })
    set('leaf-a', 3, 110, -258, { r: 6, s: 0.68 })
    set('leaf-a#2', 3, 108, -196, { r: 20, s: 0.52 })
    set('leaf-b#2', 3, 104, -322, { sx: -1, r: 2, s: 0.5 })
    set('leaf-a#3', 3, 108, -380, { r: -20, s: 0.4 })
    set('guitar', 4, -176, 4, { r: -13, s: 0.82 })
    set('ukulele', 4, 190, 4, { r: 12, s: 0.6 })
    set('keys', 4, 6, 10, { s: 0.72 })
    ;[[-196, -374], [-92, -352], [34, -392], [146, -362], [238, -398]].forEach(([x, y], n) =>
      set(`note#${n}`, 4, (x * half) / 292, y, { s: 0.86, r: n % 2 ? 5 : -4 }),
    )
    set('polaroid', 5, -262, -84, { r: -11 })
    set('polaroid#2', 5, 268, -92, { r: 9, s: 0.92 })
    set('camera', 5, 0, 0)
    set('hills', 6, 0, 0, { s: 1.06 })
    set('tent', 6, 104, -190, { s: 0.92 })
    set('mask-framed', 1, 74, -136, { r: 1.5 })
    set('strawberry', 3, -62, 2)
    set('cactus-sombrero', 4, 16, -52)
    set('campervan', 6, 60, -4)
    L.by = by
    copies.forEach((el) => css(el, 'top', `${L.head}px`))

    // the light: the opening's window is where the wall painting had it
    const base = W < 768 ? [450, 900, 130, -40, 0.75] : [1600, 1000, 330, -60, 1.25]
    const cover = Math.max(W / base[0], H / base[1])
    const size = base[4] * cover
    L.light = {
      x: (W - base[0] * cover) / 2 + base[2] * cover,
      y: base[3] * cover,
      w: 456 * size,
      h: 489 * size,
      skew: (-95 / 250) * 1,
      restW: tall ? Math.min(W * 0.62, 330) : Math.min(H * 0.44, W * 0.34),
    }
    L.light.restX = tall ? W * 0.5 - L.light.restW * 0.42 : Math.max(W * 0.09, L.cx - 520 * u)
    L.light.restY = tall ? H * 0.19 : H * 0.2

    // project cards are laid out by CSS; remember where, to throw them there
    L.cards = all('.kitchen-card').map((el) => {
      let x = el.offsetWidth / 2
      let y = el.offsetHeight / 2
      for (let n = el; n && !n.classList.contains('kitchen-stage'); n = n.offsetParent) {
        x += n.offsetLeft
        y += n.offsetTop
      }
      return { el, x: (x - L.cx) / u, y: (y - L.by) / u }
    })

    // enough smoke to hide any screen: a grid of billows, thrown out of order
    const puffs = all('.kitchen-smoke img')
    const cols = tall ? 3 : 5
    const rows = Math.ceil(puffs.length / cols)
    const cell = Math.max(W / cols, deep / rows)
    L.puffs = puffs.map((el, i) => {
      const c = i % cols
      const r = Math.floor(i / cols)
      return {
        el,
        x: ((c + 0.5 + (r % 2 ? 0.22 : -0.22)) / cols) * W,
        y: ((r + 0.5) / rows) * deep,
        s: (cell * 3.6) / 320,
        lag: ((i * 7) % puffs.length) / puffs.length,
        spin: ((i * 53) % 44) - 22,
      }
    })
  }

  // ---- the strand ---------------------------------------------------------
  function loadTiles() {
    const names = ['ink-red', 'pasta-0', 'pasta-1', 'pasta-2', 'pasta-3']
    names.forEach((n) => {
      const img = new Image()
      img.onload = () => {
        tiles[n] = img
        redraw()
      }
      img.src = `/paint/kitchen/${n}.webp`
    })
  }
  const mixing = [0, 1, 2, 3].map(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 110
    return c
  })
  const lerpColour = (a, b, k) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], k))).join(',')})`
  const INSIDE = [16, 16, 188, 188] // of a painted tile, clear of its rough edge
  function paints(food) {
    if (!tiles['ink-red']) return null
    return mixing.map((c, i) => {
      const g = c.getContext('2d')
      g.globalAlpha = 1
      g.drawImage(tiles['ink-red'], ...INSIDE, 0, 0, 110, 110)
      if (food > 0 && tiles[`pasta-${i}`]) {
        g.globalAlpha = food
        g.drawImage(tiles[`pasta-${i}`], ...INSIDE, 0, 0, 110, 110)
      }
      return ink.createPattern(c, 'repeat')
    })
  }
  const RED_D = [150, 27, 27]

  // The first name comes undone: from its last letter it runs to the laptop's
  // screen and, without stopping there, on into the first picture (inkLine
  // takes over its tip at ARRIVE). The rest of the name is pulled along behind.
  const ARRIVE = 0.55

  // Nobody scrolls: after a while the tail of the last letter grows a little and
  // points down, until somebody does. "Rain" stays written all the time.
  const WAITS = 6 // seconds
  let calling = 0 // how much of the tail there is
  let called = 0 // seconds since it began to grow
  let callTimer = 0
  let callFrame = 0
  let callLast = 0
  const opening = () => line && shown !== null && shown <= (reduced.matches ? 0 : L.open + 0.015)
  function call(time) {
    callFrame = 0
    const dt = callLast ? Math.min(60, time - callLast) / 1000 : 0
    callLast = time
    called += dt
    // somebody has set off: it is drawn in again while the name comes undone
    calling = reduced.matches ? +!!opening() : clamp(calling + (opening() ? dt / 0.9 : -dt / 0.3))
    if (line && !frame) render(now)
    if (reduced.matches ? !calling : !opening() && !calling) callLast = 0
    else if (!reduced.matches) callFrame = requestAnimationFrame(call)
  }
  function mindCall() {
    if (!opening()) {
      clearTimeout(callTimer)
      callTimer = 0
      if (calling && !callFrame) callFrame = requestAnimationFrame(call)
    } else if (!callTimer && !callFrame && !calling)
      callTimer = setTimeout(() => {
        callTimer = 0
        called = 0
        if (opening() && !callFrame) callFrame = requestAnimationFrame(call)
      }, WAITS * 1000)
  }
  // (the still picture of the opening lies a little after its beginning)
  const undone = (t) => (reduced.matches && t < 0 ? 0 : range(t, L.open + 0.015, 1.04))
  function inkName(t, laptop) {
    if (reduced.matches && t < 0) t = L.open // the still picture of the opening
    const k = undone(t)
    const text = (t > L.open + 0.015 && !reduced.matches) || calling > 0
    css(nameText, 'opacity', text ? '0' : '1')
    const above = text && t < 0.62
    show(els.name, above)
    if (above) {
      css(els.name, 'zIndex', '')
      css(els.name, 'opacity', '1')
      nameInk.setTransform(1, 0, 0, 1, 0, 0)
      nameInk.clearRect(0, 0, canvas.width, canvas.height)
      nameInk.setTransform(L.ratio, 0, 0, L.ratio, 0, 0)
    }
    if (!text) downWords(null)
    if (!text && !(reduced.matches && t > 1)) return
    const g = above ? nameInk : ink
    const { u, W } = L
    const { x, y, em } = L.name
    const [lx, ly, ls] = laptop
    // the first point of the line on the screen, and the way it sets off there
    const door = [lx + (L.cx - L.laptop.to[0] + line.points[0][0] * u) * ls, ly + (L.ground - L.laptop.to[1] + line.points[0][1] * u) * ls]
    const slope = -0.94
    const from = [x + letters[NAME][0] * em, y + letters[NAME][1] * em]
    const far = Math.hypot(door[0] - from[0], door[1] - from[1])
    const q = range(t, L.open + 0.015, ARRIVE) ** 1.4
    const tip = [0, 1].map((n) => {
      const c = [from[n], from[n] + far * [0.3, 0.15][n], door[n] + far * [-0.32, 0.12][n], door[n]]
      return c[0] * (1 - q) ** 3 + 3 * c[1] * q * (1 - q) ** 2 + 3 * c[2] * q * q * (1 - q) + c[3] * q ** 3
    })
    const tail = [mix(x, -W * 0.25, ease(k, 0.1, 0.85)), mix(y + em * 0.2, L.ground - 150 * u, ease(k, 0.2, 0.9))]
    const px = letters.map(([ex, ey, w], i) => {
      const s = i / NAME
      const free = smooth(clamp(k * 1.75 - (1 - s) * 0.75))
      // it hangs in loose waves until it is pulled straight
      const slack = Math.sin(PI * s) * (1 - ease(k, 0.45, 1))
      const tx = mix(tail[0], tip[0], s) + Math.sin(s * 21 + 1) * 34 * slack * u
      // near the screen it already heads the way the chart's line sets off
      const back = (1 - s) * Math.abs(tip[0] - tail[0])
      const turn = -slope * back * Math.exp(-back / (60 * u)) * ease(q, 0.6, 1)
      const ty = mix(tail[1], tip[1], smooth(s)) + turn + Math.sin(s * 15) * 74 * slack * u + Math.sin(s * 9) * 9 * u * Math.sin(PI * s)
      return [mix(x + ex * em, tx, free), mix(y + ey * em, ty, free), mix(w * em, 6.4 * u, ease(free, 0, 0.7)), free]
    })
    g.lineCap = g.lineJoin = 'round'
    const stroke = (colour, extra, alpha) => {
      g.strokeStyle = colour
      for (let i = 0; i < NAME; i += 3) {
        const [, , w, free] = px[i + 1]
        g.globalAlpha = alpha(free)
        if (g.globalAlpha < 0.01) continue
        g.beginPath()
        g.moveTo(px[i][0], px[i][1])
        for (let j = 1; j <= 3; j++) if (px[i + j]) g.lineTo(px[i + j][0], px[i + j][1])
        g.lineWidth = w + extra(free)
        g.stroke()
      }
      g.globalAlpha = 1
    }
    const [dx, dy, size] = dot
    const at = px[Math.round(NAME * 0.78)]
    const join = ease(k, 0.12, 0.34)
    const point = (colour, r) => {
      if (join >= 1) return
      g.beginPath()
      g.arc(mix(x + dx * em, at[0], join), mix(y + dy * em, at[1], join), r, 0, PI * 2)
      g.fillStyle = colour
      g.fill()
    }
    // the cream edge goes as the letters do; the line keeps a thin dark one
    const edge = 0.072 * em
    const hang = calling && t < 0.3 ? hanging(px[NAME]) : null
    stroke('#fffdf2', (f) => edge * (1 - f), (f) => 1 - ease(f, 0.25, 0.7))
    if (hang) inkHanging(g, hang, '#fffdf2', edge + 5.6 * u)
    downWords(hang)
    if (join < 0.5) point('#fffdf2', (size * em) / 2 + (edge / 2) * (1 - join * 2))
    stroke(`rgb(${RED_D})`, () => 1.4 * u, (f) => ease(f, 0.5, 0.9))
    stroke(paints(0)?.[0] ?? '#dc2f24', () => 0.022 * em * (1 - ease(k, 0.2, 0.6)), () => 1)
    if (hang) inkHanging(g, hang, paints(0)?.[0] ?? '#dc2f24', 5.6 * u)
    point('#dc2f24', (size * em * (1 - join * 0.7)) / 2)
  }

  // the tail of the "n", from its end [x, y]
  function hanging([x, y]) {
    const { u } = L
    const { em } = L.name
    const bob = (reduced.matches ? 0 : 5 - 5 * Math.cos(called * 3.2)) * u
    const long = 0.3 * em + 34 * u
    const points = curve([[x, y], [x + 0.1 * em, y - 0.01 * em], [x + 0.17 * em, y + 0.12 * em], [x + 0.16 * em, y + long * 0.6 + bob * 0.5], [x + 0.17 * em, y + long + bob]], 40)
    return points.slice(0, 1 + Math.round(40 * smooth(calling)))
  }
  function inkHanging(g, points, colour, width) {
    const { u } = L
    const head = ease(calling, 0.6, 1) * u
    const [x, y] = points.at(-1)
    g.beginPath()
    points.forEach((p) => g.lineTo(...p))
    if (head) {
      g.moveTo(x - 13 * head, y - 14 * head)
      g.lineTo(x, y)
      g.lineTo(x + 13 * head, y - 14 * head)
    }
    g.lineWidth = width
    g.strokeStyle = colour
    g.stroke()
  }
  function downWords(points) {
    const o = points ? ease(calling, 0.7, 1) : 0
    show(els.down, o > 0)
    if (!o) return
    const [x, y] = points.at(-1)
    css(els.down, 'opacity', o.toFixed(3))
    slide(els.down, x + 20 * L.u, y - 10 * L.u)
  }

  function inkLine(t, camX, camY, laptop) {
    // The pen draws each picture as it arrives and while it is looked at, then
    // travels on with the camera; it never runs ahead off the screen.
    let tip = 0
    const drawTo = (from, to, k) => {
      if (k <= 0) return
      const want = mix(line.length[from], line.length[to], k)
      while (tip < to && line.length[tip] < want) tip++
    }
    const at = (i, part) => cue.about + (i + part) * PANEL
    // the first one carries straight on from the name, at the same pace
    drawTo(0, line.done[0], 1 - (1 - range(t, ARRIVE, at(0, DONE))) ** 1.5)
    line.done.forEach((done, i) => {
      // the last picture's line is already on its way down
      if (i === MUSIC) {
        // the stave is there early, and stays: first the way to it and its top
        // line, as they come into view, then all the others
        const [from, top, full] = [line.edge[i - 1], line.top, at(i, L.tall ? 0.02 : 0.08)]
        drawTo(from, top, range(t, at(i - 1, DRAWN), at(i, -0.2)))
        drawTo(top, done, range(t, at(i, -0.2), full))
      } else if (i) drawTo(line.edge[i - 1], done, range(t, at(i - 1, DRAWN), at(i, DONE)))
      drawTo(done, line.edge[i], range(t, at(i, DONE), at(i, DRAWN)))
    })
    drawTo(line.edge[6], line.ends[7] - 1, range(t, cue.turn, cue.turn + 0.45))
    if (t < cue.turn) {
      const edge = Math.max(0, camX) + (EDGE * L.W) / L.u
      while (tip > 0 && line.reach[tip] > edge) tip--
    }
    if (tip < 1) return
    const { u, W } = L
    const pattern = paints(0)
    // while the page rests on a picture, the end of the line draws back a
    // little, to have room, and turns into an arrow: to the right, or down after
    // the last picture, where the line goes next
    const hint = smooth(arrow)
    const spare = W / 2 - (line.points[tip][0] - Math.max(0, camX)) * u
    const back = hint * clamp(62 - spare / u, 0, 60)
    const last = line.length[tip] - back
    while (tip > 1 && line.length[tip - 1] >= last) tip--
    let x0 = L.cx - camX * u
    let y0 = L.ground - camY
    let zoom = 1
    if (camX <= 0) {
      // still moving in on the laptop: the line stays on its screen
      zoom = laptop[2]
      x0 = laptop[0] + (L.cx - L.laptop.to[0]) * zoom
      y0 = laptop[1] + (L.ground - L.laptop.to[1]) * zoom
    }
    const left = (-40 - x0) / u
    const right = (W + 40 - x0) / u
    ink.beginPath()
    let down = false
    for (let i = 0; i <= tip; i++) {
      const [x, y] = line.points[i]
      if (x < left || x > right) {
        down = false
        continue
      }
      if (down) ink.lineTo(x0 + x * u * zoom, y0 + y * u * zoom)
      else ink.moveTo(x0 + x * u * zoom, y0 + y * u * zoom)
      down = true
    }
    if (hint > 0) {
      const [[ax, ay], [bx, by]] = [line.points[Math.max(0, tip - 4)], line.points[tip]]
      const far = Math.hypot(bx - ax, by - ay) || 1
      // out slowly, and back
      const reach = hint * mix(20, 40, 0.5 - 0.5 * Math.cos(pointing * 2.4))
      const [mx, my] = [bx + ((bx - ax) / far) * reach * 0.45, by + ((by - ay) / far) * reach * 0.45]
      const to = (x, y) => [x0 + x * u * zoom, y0 + y * u * zoom]
      const down = camX > 5.5 * L.pitch
      const [ex, ey] = down ? [mx, by + reach * 1.3] : [bx + reach, my]
      const head = (side) => (down ? to(ex + side * 14 * hint, ey - 17 * hint) : to(ex - 17 * hint, ey + side * 14 * hint))
      ink.moveTo(...to(bx, by))
      ink.quadraticCurveTo(...to(mx, my), ...to(ex, ey))
      ink.moveTo(...head(-1))
      ink.lineTo(...to(ex, ey))
      ink.lineTo(...head(1))
    }
    ink.lineCap = ink.lineJoin = 'round'
    ink.lineWidth = 7.4 * u
    ink.strokeStyle = `rgb(${RED_D})`
    ink.stroke()
    ink.lineWidth = 5.4 * u
    ink.strokeStyle = pattern?.[0] ?? '#dc382d'
    ink.stroke()
  }

  function inkStrand(t, camX, camY) {
    const { u, H, tall } = L
    const drop = H - camY
    const reach = range(t, cue.turn + 0.42, cue.pasta + 0.1)
    if (reach <= 0) return
    const side = L.turnX - camX
    const top = (L.ground + (LINE + L.turnR) * u - camY - (L.by + drop)) / u
    // it stays a red line in front of the wall until it is undone; only then
    // does it come down to the counter and turn into spaghetti
    const float = clamp((L.by - L.head) / u - 262, 84, 172) * (1 - ease(t, 10.95, 11.75))
    const food = ease(t, 10.95, 11.75)
    const coil = range(t, 11.55, 12.7)
    const gather = range(t, cue.pasta - 0.1, 9.6)
    const points = strand({
      gather,
      untangle: range(t, 9.75, 10.8),
      coil,
      half: tall ? 285 : 480,
      from: [side, top + float],
      to: [side, mix(top + float, -112, smooth(reach))],
    })
    const px = points.map(([x, y]) => {
      const k = mix(1, NEST, ease(t, 11.5, 12.7))
      return [L.cx + x * k * u, L.by + drop + ((y - float) * k + 6 * coil) * u]
    })
    const fill = paints(food)
    const width = mix(1, NEST, food) * u
    const edges = [
      [143, 90, 34],
      [168, 109, 42],
      [184, 123, 51],
      [195, 138, 61],
    ].map((c) => lerpColour(RED_D, c, food))
    const lights = ['#d99c40', '#efbd61', '#fbdc92', '#fff0be']
    const path = (a, b) => {
      ink.beginPath()
      ink.moveTo(...px[a])
      for (let i = a + 1; i <= b; i++) ink.lineTo(...px[i])
    }
    const step = 4
    ink.lineJoin = 'round'
    for (let i = 0; i < COUNT; i += step) {
      const at = (i + step / 2) / COUNT
      const plated = clamp(coil * 1.9 - at * 0.9) > 0.6
      const tone = plated ? nestTone(at) : 1 + Math.round(0.9 + Math.sin(at * 61) * 0.9)
      const end = Math.min(COUNT, i + step)
      ink.lineCap = i === 0 || end === COUNT ? 'round' : 'butt'
      path(i, end)
      ink.lineWidth = mix(7.4, 12, food) * width
      ink.strokeStyle = edges[tone]
      ink.stroke()
      path(Math.max(0, i - step), end)
      ink.lineWidth = mix(5.4, 8.8, food) * width
      ink.strokeStyle = fill?.[tone] ?? '#dc382d'
      ink.stroke()
      if (food > 0.3) {
        path(Math.max(0, i - 1), end)
        ink.globalAlpha = range(food, 0.3, 1)
        ink.lineWidth = 2.6 * width
        ink.strokeStyle = lights[tone]
        ink.translate(-u, -2.6 * u)
        ink.stroke()
        ink.translate(u, 2.6 * u)
        ink.globalAlpha = 1
      }
    }
  }

  // Seasoned, one end of the spaghetti is a red line again and leaves the plate.
  let gathering = 0 // 0 to 1: the hands go, the line becomes the pot
  let leaving = 0 // 0 to 1: first everything is sharp again, then the line goes
  // the camera leans in on the right tool, and stands on this point
  const leaning = (t) => ease(t, 17.1, 17.58) * (1 - ease(leaving, 0, 0.42))
  const eye = [8, -210]
  function inkLeaves(t) {
    const { W, H, deep, u, tall, way } = L
    const side = tall ? -1 : 1
    const s = tall ? 0.62 : 0.66
    const plate = ([x, y]) => [L.cx + side * x * s * u, L.by + ((tall ? 74 : 58) + y * s) * u]
    const [x0] = way.top
    const points = curve([
      ...[[30, -62], [96, -26], [170, -2], [262, 4], [330, 50]].map(plate),
      ...(tall ? [[-0.01, 0.95], [-0.06, 0.985]] : [[0.78, 0.93], [0.88, 0.955]]).map(([x, y]) => [x * W, y * H]),
      [x0, H],
      [x0, deep + 8],
    ])
    const up = -H * ease(t, cue.automate - 0.05, cue.automate + 0.85)
    stroke(ink, points.map(([x, y]) => [x, y + up]), 0, ease(leaving, 0.45, 1), { food: 0.34, thick: NEST * s })
  }
  let redInk = null
  // One length of the red line, from share `a` to share `b` of its points. The
  // first `food` of it is still spaghetti, `thick` times as wide.
  function stroke(g, points, a, b, { food = 0, thick = 1, head = 0 } = {}) {
    const n = points.length - 1
    const [i0, i1] = [Math.round(a * n), Math.round(b * n)]
    if (i1 <= i0) return
    redInk ??= paints(0)?.[0]
    const red = redInk ?? '#dc382d'
    const { u } = L
    g.lineJoin = 'round'
    g.lineCap = 'round'
    const last = Math.min(i1, Math.round(food * n))
    const run = (from, to, width, colour) => {
      g.beginPath()
      g.moveTo(...points[from])
      for (let i = from + 1; i <= to; i++) g.lineTo(...points[i])
      g.lineWidth = width * u
      g.strokeStyle = colour
      g.stroke()
    }
    for (const [pasta, wide, thin] of [[[168, 109, 42], 12, 7.4], [[239, 189, 97], 8.8, 5.4]]) {
      if (i1 > last) {
        run(Math.max(i0, last), i1, thin, thin > 6 ? `rgb(${RED_D})` : red)
        if (head) {
          const [x, y] = points[i1]
          g.beginPath()
          g.moveTo(x - 15 * u * head, y - 17 * u * head)
          g.lineTo(x, y)
          g.lineTo(x + 15 * u * head, y - 17 * u * head)
          g.stroke()
        }
      }
      for (let i = i0; i < last; i++) {
        const k = smooth(range(i / n, food * 0.35, food))
        run(i, i + 1, mix(wide * thick, thin, k), lerpColour(pasta, thin > 6 ? RED_D : [220, 56, 45], k))
      }
    }
  }
  const clean = (c) => {
    const g = c.getContext('2d')
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, c.width, c.height)
    g.setTransform(L.ratio, 0, 0, L.ratio, 0, 0)
    return g
  }
  // Behind the potatoes, then out from under the pot. Under the projects it
  // points on at once; elsewhere it does so when the page rests.
  function inkThread(t, pot) {
    const { way, u } = L
    const said = way.points(t)
    show(els.more, said > 0.02)
    css(els.more, 'opacity', said.toFixed(3))
    css(els.more, 'scale', mix(0.6, 1, said).toFixed(3))
    const g = clean(els.thread)
    const hint = smooth(arrow)
    // pointing: down and up again, on the clock
    const draw = (points, from, to, head, clock) => {
      const n = points.length - 1
      const tip = Math.round(to * n)
      const nudge = head * (reduced.matches ? 0 : 9 - 9 * Math.cos(clock * 3.2)) * u
      stroke(g, points.map(([x, y], i) => [x, y + nudge * smooth(clamp(1 - (tip - i) / (n * 0.12)))]), from, to, { head: head * 1.35 })
    }
    // out from under the pot it lies on top of the pot's shadow
    css(els.thread, 'zIndex', gathering < 1 ? '' : '1')
    if (gathering < 1) {
      const now = way.hands(t, gathering)
      css(els.thread, 'opacity', now.alpha.toFixed(3))
      return draw(now.points, now.from, now.to, hint, pointing)
    }
    css(els.thread, 'opacity', '1')
    const come = way.comes(t)
    if (!come) return
    const { points, tip } = way.out(pot)
    const rest = t > 30 ? hint : 0
    draw(points, 0, come * mix(tip, 1, way.leaves(t) * (1 - rest)), Math.max(said, rest), said ? steam : pointing)
  }
  // In front of the smoke, and into the tag on the closing screen.
  function inkEnding(t) {
    const now = !reduced.matches && L.ending(t, smooth(arrow))
    if (!now) return t > 2 && show(els.name, false)
    show(els.name, true)
    css(els.name, 'zIndex', '41')
    css(els.name, 'opacity', now.alpha.toFixed(3))
    const g = clean(els.name)
    stroke(g, now.points, now.from, now.to)
    if (!now.melts || now.melts[1] < 0) return
    const fade = g.createLinearGradient(0, now.melts[0], 0, now.melts[1])
    fade.addColorStop(0, '#000')
    fade.addColorStop(0.3, '#000')
    fade.addColorStop(1, 'transparent')
    g.globalCompositeOperation = 'destination-out'
    g.fillStyle = fade
    g.fillRect(0, 0, L.W, now.melts[1])
    g.globalCompositeOperation = 'source-over'
  }

  // ---- scenes -------------------------------------------------------------
  // Rain's drawings among the pictures about me, and in which one each is
  const hidden = [['mask-framed', 1], ['strawberry', 3], ['cactus-sombrero', 4], ['campervan', 6]]
  function about(t) {
    const pos = clamp((t - cue.about) / PANEL, -1, 6)
    // stand still on each picture until it is drawn, then move on
    const whole = Math.floor(pos)
    const f = pos - whole
    const first = smooth(range(t, 0.12, cue.about)) - 1
    const pan = pos < 0 ? first : whole + smooth(range(f, DRAWN, 1))
    const camX = pan * L.pitch + (L.turnX - 6 * L.pitch) * ease(t, cue.turn - 0.1, cue.pasta - 0.3)
    const camY = L.H * ease(t, cue.turn + 0.2, cue.pasta)
    const on = t < cue.pasta + 0.05
    const strips = all('.about-strip')
    const things = root.querySelector('.desk-things')
    show(els.desk, on)
    strips.forEach((strip) => show(strip, on && t > 0.1))
    show(els.laptop, on)
    let screen = [0, 0, 1]
    if (on) {
      const dx = -camX * L.u
      strips.forEach((strip) => slide(strip, dx, -camY))
      // the camera moves in on the laptop while the rest of the desk slides by
      const drop = L.drop * ease(t, 0, 0.95)
      const near = ease(t, -0.05, 1.04)
      const { from, to } = L.laptop
      const lx = mix(from[0], to[0], near) + Math.min(0, dx) * (pos >= 0 ? 1 : 0)
      const ly = mix(from[1] + drop, to[1], near) - camY
      screen = [lx, ly, mix(from[2], 1, near)]
      css(els.laptop, 'transform', `translate3d(${lx.toFixed(1)}px,${ly.toFixed(1)}px,0) scale(${mix(from[2], 1, near).toFixed(4)})`)
      css(els.laptop.lastElementChild, 'opacity', ease(t, 0.35, 0.85).toFixed(3))
      const rolled = (pan + 1) * L.pitch * L.u + (camX - pan * L.pitch) * L.u
      // the last of it leaves by the top as well, before it is taken away
      const rest = L.under * ease(t, cue.pasta - 0.55, cue.pasta)
      css(els.desk, 'transform', `translate3d(0,${(drop - camY - rest).toFixed(1)}px,0)`)
      css(els.desk, '--roll', `${(-(rolled % 1200)).toFixed(1)}px`)
      css(els.desk, '--pan', `${(-rolled).toFixed(1)}px`)
      // out of the picture, out of reach of the Tab key
      show(things, rolled < window.innerWidth)
    }
    // the drawings can be clicked, so only the one in the picture is there
    for (const [name, i] of hidden) show(els[name], on && t > 0.1 && Math.abs(pan - i) < 0.95)
    ink.setTransform(1, 0, 0, 1, 0, 0)
    if (t > 0.1 && t < 13.1) {
      show(canvas, true)
      ink.clearRect(0, 0, canvas.width, canvas.height)
      ink.setTransform(L.ratio, 0, 0, L.ratio, 0, 0)
      if (on) inkLine(t, camX, camY, screen)
      if (camX < L.pitch * 1.2) inkName(t, screen)
      else show(els.name, false)
      if (t > cue.turn && t < 12.98) inkStrand(t, camX, camY)
    } else if (leaving > 0.45 && t < 18.95) {
      show(canvas, true)
      ink.clearRect(0, 0, canvas.width, canvas.height)
      ink.setTransform(L.ratio, 0, 0, L.ratio, 0, 0)
      inkLeaves(t)
      show(els.name, false)
    } else {
      show(canvas, false)
      inkName(t, screen)
    }
    return camY
  }

  // [name, x, y, scale] standing along the back of the counter
  const shelfWide = [
    ['oil-tall', -452, -72, 0.9],
    ['jar-herb', -352, -34, 0.86],
    ['tin', -246, -78, 0.86],
    ['oil-clear', 262, -84, 0.92],
    ['jar-chilli', 358, -36, 0.86],
    ['mill', 462, -78, 0.94],
  ]
  const shelfTall = [
    ['oil-tall', -248, -88, 0.86],
    ['jar-herb', -176, -30, 0.78],
    ['tin', -104, -104, 0.76],
    ['oil-clear', 118, -106, 0.82],
    ['jar-chilli', 196, -34, 0.78],
    ['mill', 262, -92, 0.88],
  ]
  function cooking(t, camY, raw) {
    const on = t > cue.turn + 0.1 && t < 18.95
    const layers = [els['set-pasta'], els['set-pasta-front']]
    layers.forEach((el) => show(el, on))
    if (!on) return
    // it comes up from below, and later leaves upwards
    const up = ease(t, cue.automate - 0.05, cue.automate + 0.85)
    const rise = L.H - camY - L.H * up
    slide(layers[1], 0, rise)
    // seasoned: the camera leans in on the right tool, the rest goes soft
    const focus = leaning(t)
    const zoom = 1 + 0.2 * focus
    const px = L.cx + eye[0] * L.u
    const py = L.by + eye[1] * L.u
    const soft = focus > 0.01 ? `blur(${(focus * 5 * L.u).toFixed(1)}px)` : 'none'
    for (const [el, y] of [[layers[0], rise], [els.food, 0]]) {
      css(el, 'transformOrigin', `${px.toFixed(1)}px ${py.toFixed(1)}px`)
      css(el, 'transform', `translate3d(0,${y.toFixed(1)}px,0) scale(${zoom.toFixed(4)})`)
      css(el, 'filter', soft)
    }

    // the plate itself gets smaller, and the food with it
    const small = ease(t, cue.tools + 0.05, 14.75)
    const s = mix(1, L.tall ? 0.62 : 0.66, small)
    const y = mix(0, L.tall ? 74 : 58, small)
    const arrive = ease(t, 11.35, 11.9)
    const wideS = L.tall ? 0.95 : 1
    put('plate', 0, y + (1 - arrive) * 420, { s: s * wideS, o: range(t, 11.25, 11.45) })
    const painted = range(t, 12.68, 12.95)
    put('nest', 0, y + 6 * s, { s: s * NEST, o: painted })
    const sauce = ease(t, 12.8, 13.05)
    put('sauce', 0, y - (88 + (1 - sauce) * 150) * s, { s: s * mix(0.8, 0.92, sauce), o: range(t, 12.8, 12.88) })
    const basil = ease(t, 13.0, 13.28)
    put('basil', 4 * s, y - (100 + (1 - basil) * 190) * s, { s: s * 0.8, r: (1 - basil) * -70, o: range(t, 13.0, 13.08) })

    // bottles come up from below the counter, one behind another
    const shelf = L.tall ? shelfTall : shelfWide
    // the right tool comes forward and is looked at before it is used
    const chosen = ease(held(raw, 'tool'), 0.02, 0.36)
    const picked = ease(t, 15.65, 16.0) * (1 - ease(t, 17.25, 17.6))
    shelf.forEach(([name, x, y0, k], i) => {
      const a = ease(t, 14.25 + i * 0.09, 14.8 + i * 0.09)
      put(name, x, y0 + (1 - a) * 760, { s: k, r: Math.sin(a * PI) * (i % 2 ? 5 : -5), o: a > 0 ? mix(1, 0.72, Math.max(picked, chosen * (t < 16 ? 1 : 0))) : 0 })
    })
    // and with them something for afterwards
    const sweet = ease(t, 14.75, 15.3)
    put('icecream', L.tall ? -252 : -262, (L.tall ? 92 : 76) + (1 - sweet) * 760, { o: sweet > 0 ? 1 : 0 })
    const j = ease(t, 14.5, 15.1)
    const lift = pulse(t, 15.7, 16.15, 17.05, 17.5)
    const tip = pulse(t, 16.1, 16.4, 16.85, 17.1)
    const js = L.tall ? 0.86 : 0.98
    const home = L.tall ? [10, -128] : [8, -128]
    const over = [L.tall ? 150 : 160, Math.max(-322, (L.head - L.by) / L.u + 180)]
    const forward = t < 16.6 ? chosen : 0
    const near = Math.max(-190, (L.head - L.by) / L.u + 236)
    const close = Math.max(forward, focus)
    put('jug', mix(mix(home[0], 0, close), over[0], lift), mix(mix(home[1], near, close), over[1], lift) + (1 - j) * 760, {
      s: js * mix(mix(0.94, mix(1.5, 1.62, focus), close), 1.06, lift),
      r: -40 * tip,
      o: j > 0 ? 1 : 0,
    })
    const flow = range(t, 16.35, 16.55)
    const stop = range(t, 16.86, 17.0)
    const mouth = [over[0] - 147 * js, over[1] + 8]
    put('oil', mouth[0], mouth[1], { s: (y - 104 * s - mouth[1]) / 200, sx: 0.9, o: flow > 0 && stop < 1 ? 1 : 0, clip: `inset(${(stop * 100).toFixed(1)}% -20% ${((1 - flow) * 100).toFixed(1)}% -20%)` })
    put('gloss', 0, y - 66 * s, { s, o: ease(t, 16.5, 16.9) })
  }


  const BY_HAND = 3
  const HAND = 0.7 // beats to peel one
  const BY_MACHINE = 5
  const MORE = 3 // potatoes on their way at once while the machine just goes on
  let boil = 0 // seconds the pot has been boiling by itself
  let steam = 0 // seconds it has been steaming, whatever the wheel does
  let idle = 0 // seconds the page has been resting on a finished picture about me
  let arrow = 0 // how much of an arrow the end of the red line has become
  let pointing = 0 // seconds it has been pointing
  const byHand = (t) => t > PEELED - 0.002 && t < GATHERS && !gathering
  const curious = (t) => t > 31.55 && t < 31.62
  const finished = (t) => {
    if (byHand(t) || curious(t)) return true
    const part = ((t - cue.about) / PANEL) % 1
    return t > cue.about && t < cue.turn - 0.02 && part > DONE - 0.01 && part < DRAWN + 0.02
  }
  const steaming = (t) => !reduced.matches && ((t > 21.3 && t < 32.2) || teaOn(t))
  const livelyAt = (t) => (reduced.matches ? 0 : pulse(t, 30.6, 30.95, 31.66, 31.76))
  // Potatoes are peeled for as long as nobody scrolls on. When somebody does,
  // the one in hand leaves with the hands, or is quickly done on the way back.
  const chores = { long: 1.6, done: 0 } // seconds for one; how many
  function chore(t, dt) {
    if (reduced.matches || Math.abs(t - PEELED) > 0.6 || gathering > 0.4) chores.done = 0
    else if (byHand(t) || (chores.done && gathering)) chores.done += dt / chores.long
    else if (chores.done) {
      const next = chores.done + (4 * dt) / chores.long
      chores.done = Math.floor(next) > Math.floor(chores.done) ? 0 : next
    }
  }
  // The machine goes on in the same way: it has a clock of its own (`on`, in
  // beats) from the moment the page rests, and more potatoes follow the first
  // five. Scrolled on, those on their way are finished; scrolled back, they fade.
  const FEEDS = [GATHERS, 23.92] // the pot is there; the machine leaves
  const mill = { on: 0, first: 0, last: Infinity, there: 0, spun: 0, at: 0 }
  function grind(t, dt, rests) {
    const back = t < mill.at - 1e-4
    mill.at = t
    const fed = t > FEEDS[0] && t < FEEDS[1]
    if (reduced.matches || t > 24.75 || t <= FEEDS[0]) mill.on = mill.there = 0
    if (!mill.on) {
      if (!rests || !fed || reduced.matches) return
      mill.first = Math.max(23.24, t + 0.05)
      mill.last = Infinity
      mill.there = 1
    }
    if (back || mill.there < 1) {
      mill.there = Math.max(0, mill.there - dt / 0.25)
      if (!mill.there) mill.on = 0
      return
    }
    mill.on += dt * 0.62
    mill.spun += dt * 0.62
    if (!fed) mill.last = Math.min(mill.last, t + mill.on)
  }
  function peeling(t) {
    const { tall } = L
    const at = cue.automate + 0.95
    const hs = tall ? 0.86 : 1
    const hold = tall ? [-70, -196] : [-96, -212]
    const basket = tall ? [-206, 108, 0.62] : [-440, 88, 0.86]
    const gone = ease(gathering, 0, 0.35)
    const wait = 1 - ease(t, cue.automate + 0.45, cue.automate + 0.95)
    const n = clamp(Math.floor((t - at) / HAND), 0, BY_HAND - 1)
    const more = chores.done
    const f = more ? more % 1 : clamp((t - at) / HAND - n, 0, 1)
    // two pulls of the peeler for each potato: along the top, then below
    const one = range(f, 0.2, 0.44)
    const two = range(f, 0.52, 0.76)
    const pull = two > 0 ? two : one
    const pulling = (one > 0 && one < 1) || (two > 0 && two < 1)
    const bob = Math.sin(clamp(f / 0.76) * PI * 2) * 4
    const hx = hold[0] - (gone + wait) * 900
    const hy = hold[1] + bob
    const tilt = (two > 0 ? 7 : 0) * ease(f, 0.44, 0.52) * (1 - ease(f, 0.8, 0.95))
    const handsOn = t > cue.automate + 0.3 && gone < 1
    if (handsOn) {
      put('hand-left', hx, hy, { s: hs, r: tilt })
      put('hand-left-thumb', hx, hy, { s: hs, r: tilt })
      const got = n === 0 ? 1 : ease(f, 0.02, 0.16)
      const away = f > 0.82 ? 1 : 0
      const inHand = got >= 1 && !away
      put('spud#hand', hx, hy, { s: hs, r: tilt, o: inHand ? 1 : 0 })
      const line1 = one * 100
      const line2 = two * 100
      put('spud-peeled#hand', hx, hy, {
        s: hs,
        r: tilt,
        o: inHand && one > 0 ? 1 : 0,
        clip: `polygon(0 0,${line1}% 0,${Math.max(0, line1 - 9)}% 54%,${Math.max(0, line2 - 4)}% 50%,${line2}% 100%,0 100%,0 ${line2 > 0 ? 100 : 54}%)`,
      })
      // the blade rides on the potato, then lifts back for the next pull
      const row = two > 0 || f > 0.48 ? 1 : 0
      const back = f > 0.44 && f < 0.52 ? 1 - range(f, 0.44, 0.52) : 0
      const reach = f <= 0.2 ? 0 : row && !back ? pull : back ? back : pull
      const bx = -52 + 104 * reach
      const by = row && !back ? 12 - 5 * Math.sin(PI * reach) : -24 - 14 * Math.sin(PI * reach)
      const off = 1 - pulse(f, 0.08, 0.19, 0.78, 0.9)
      // it leaves the picture whole, however wide that is
      const out = Math.max(1280, 1060 + (L.W - L.cx) / L.u)
      put('hand-right', hx + (bx + off * 74) * hs + gone * out + wait * 1100, hy + (by - off * 12 - back * 20) * hs, { s: hs, r: mix(-1, 6, reach) })
      // the curl hanging off the blade
      put('peel#live', hx + (bx + 4) * hs, hy + (by + 6) * hs, { s: 0.2 + 0.62 * pull, r: -8 + 20 * pull, o: pulling ? 1 : 0 })
    } else hide('hand-left', 'hand-left-thumb', 'spud#hand', 'spud-peeled#hand', 'hand-right', 'peel#live')

    const heap = tall ? [-30, 88, 0.86] : [-130, 74, 1]
    // each finished curl drops onto the pile
    const cuts = []
    for (let i = 0; i < BY_HAND; i++) cuts.push(at + (i + 0.44) * HAND, at + (i + 0.76) * HAND)
    cuts.forEach((c, i) => {
      const k = range(t, c, Math.min(c + 0.2, PEELED - 0.005))
      const p = arc(k * k, [hold[0] + 54, hold[1] + 20], [heap[0] + ((i * 37) % 60) - 30, heap[1] - 24], 0)
      put(`peel#${i}`, ...p, { s: 0.82 * mix(1, 0.7, k), r: 12 + 200 * k, o: k > 0 && k < 1 ? 1 : 0 })
    })
    if (more) {
      for (const [i, c] of [0.44, 0.76].entries()) {
        const k = range(f, c, c + 0.24)
        put(`peel#${i}`, ...arc(k * k, [hold[0] + 54, hold[1] + 20], [heap[0] + i * 34 - 20, heap[1] - 24], 0), { s: 0.82 * mix(1, 0.7, k), r: 12 + 200 * k, o: k > 0 && k < 1 ? 1 - gone : 0 })
      }
    }
    const landed = cuts.filter((c) => t > Math.min(c + 0.19, PEELED - 0.01)).length
    const machineLeaves = ease(t, 23.93, 24.45)
    const grown = landed ? 0.42 + 0.58 * (cuts.reduce((sum, c) => sum + range(t, c + 0.12, Math.min(c + 0.25, PEELED - 0.005)), 0) / cuts.length) : 0
    put('peel-pile', heap[0] - machineLeaves * 1100, heap[1], { s: heap[2] * grown, o: landed ? 1 : 0 })
    return { at, hold, basket, hs, machineLeaves, more, f, gone }
  }

  const teaOn = (t) => t > cue.covered
  function tea(t) {
    const on = teaOn(t)
    show(els['set-tea'].parentElement, on)
    show(els['set-tea'], on)
    // the button stays reachable by keyboard, so it does not hide with the rest
    css(els['tea-tag'], 'pointerEvents', t > TAGGED - 0.2 ? 'auto' : 'none')
    const places = (L.tall ? teaTall : teaWide).map(([name, x, y, s]) => [name, x, y - L.teaUp, s])
    for (const [name, x, y, s] of places) put(name, x, y, { s })
    // the red line has gathered into it
    css(els['tea-tag'], 'opacity', range(t, TAGGED - 0.2, TAGGED).toFixed(3))
    css(els['tea-tag'], 'visibility', 'visible')
    if (!on) return
    // the two cups steam towards each other, as if they were talking
    const cups = [places[2], places[1]]
    for (let i = 0; i < 6; i++) {
      const [, x, y, s] = cups[i % 2]
      const towards = i % 2 ? -1 : 1
      const turn = reduced.matches ? 0.3 + 0.12 * i : (steam * 0.17 + i / 6 + (i % 2) * 0.08) % 1
      const across = [-34, 30, 4][i >> 1] * s
      put(`steam#tea${i}`, x + across + towards * 74 * turn ** 1.6 * s + Math.sin(steam * 0.9 + i * 2) * 7 * s, y - (112 + 128 * turn) * s, {
        s: s * (0.46 + 0.5 * turn),
        sx: i % 2 ? -1 : 1,
        r: towards * 14 * turn,
        o: 0.8 * Math.sin(PI * turn),
      })
    }
  }

  const cardsOn = (t) => t > cue.projects + 0.2 && t < 29.6
  function kitchen(t) {
    const on = t > cue.automate - 0.1 && t < cue.covered + 0.2
    show(els['set-pot'], on)
    if (!on) return
    const { tall } = L
    const up = ease(t, cue.automate - 0.05, cue.automate + 0.85)
    // at the end the camera follows the line down, so the picture moves up
    const lift = L.H * lifted(t)
    slide(els['set-pot'], 0, L.H * (1 - up) - lift)

    // ---- the pot: one pot from here to the smoke. The red line becomes it
    const pot = POT_BESIDE[+tall]
    const alone = POT_ALONE[+tall]
    const small = POT_SMALL[+tall]
    const enter = ease(mill.there < 1 ? t : t + mill.on, 21.2, 21.75)
    const centre = ease(t, 23.98, 24.62)
    const shrink = ease(t, cue.projects, cue.projects + 0.75) * (1 - ease(t, 29.05, 29.85))
    const [px, py, ps] = pot.map((v, i) => mix(mix(v, alone[i], centre), small[i], shrink))
    inkThread(t, [px, py, ps])
    const inPot = (lx, ly) => [px + (lx - 230) * ps, py + (ly - 336) * ps]
    // While this scene is held the pot goes on by itself: the lid rattles, is
    // pushed up by the steam, drops back, and starts again.
    const alive = livelyAt(t)
    const turn = boil / 1.9
    const cycle = turn % 1
    const side = Math.floor(turn) % 2 ? 1 : -1
    const pop = alive * (ease(cycle, 0.3, 0.44) * (1 - ease(cycle, 0.74, 0.86)))
    const rattle = alive * Math.sin(boil * 34) * (1 - 0.75 * ease(cycle, 0.3, 0.42) * (1 - ease(cycle, 0.8, 0.9)))
    const sway = alive * (Math.sin(boil * 17) * 0.7 + Math.sin(boil * 5) * 0.5)
    const o = ease(gathering, 0.72, 1)
    for (const name of ['pot-back', 'soup', 'pot-front']) put(name, px, py, { s: ps, r: sway, o })
    const heat = pulse(t, 24.0, 24.7, 31.8, 32.2)
    for (let i = 0; i < 7; i++) {
      const turn = (steam * 0.8 + i * 0.37) % 1
      const [bx, by] = inPot(118 + ((i * 97) % 224), 100 + ((i * 41) % 26))
      put(`bubble#${i}`, bx, by - 5 * turn, { s: ps * (0.45 + 0.5 * ((i * 5) % 3) / 2) * Math.sin(PI * turn) * heat, o: heat > 0.05 ? 1 : 0 })
    }
    for (let i = 0; i < 3; i++) {
      const turn = (steam * 0.45 + i / 3) % 1
      const [sx, sy] = inPot(150 + i * 80, 84)
      const lidOff = 1 - pulse(t, 30.2, 30.4, 31.75, 32.0)
      put(`steam#${i}`, sx + Math.sin(steam * 1.4 + i * 2) * 14 * ps, sy - turn * mix(70, 110, shrink) * ps, { s: ps * (0.6 + 0.5 * turn) * mix(1, 1.35, shrink), o: 0.75 * Math.sin(PI * turn) * heat * Math.max(lidOff, pop)})
    }

    // ---- by hand, then by machine
    const working = t < 24.75
    show(els['peel-group'], working)
    show(els['peel-group-2'], working)
    if (working) {
      const { at, hold, basket, hs, machineLeaves, more, f, gone } = peeling(t)
      const leave = -machineLeaves * 1200
      const [bx, by, bs] = basket
      put('basket-back', bx + leave, by, { s: bs })
      put('basket-front', bx + leave, by, { s: bs })
      // the heap goes down as potatoes are taken from it
      const taken = [...Array(BY_HAND - 1).keys()].map((i) => at + (i + 1) * HAND).concat([...Array(BY_MACHINE).keys()].map((i) => 21.92 + i * 0.22))
      const heap = [[-92, -150], [96, -148], [40, -140], [-34, -142], [-62, -176], [66, -176], [2, -178]]
      heap.forEach(([x, y], i) => {
        const left = i > 3 ? taken[heap.length - 1 - i] : Infinity // never empty
        put(`${i % 2 ? 'spud-b' : 'spud'}#heap${i}`, bx + leave + x * bs, by + y * bs, { s: bs * 0.86, r: ((i * 47) % 60) - 30, o: t < left ? 1 : 0 })
      })
      const from = [bx + leave, by - 190 * bs]
      // the machine's own time, and what is left of the first round on the way back
      const v = t + mill.on
      const first = mill.on && mill.there < 1 ? 1 - mill.there : 1
      const mk = tall ? 0.74 : 0.9
      const mx = (tall ? -110 : -24) + (1 - enter) * 1000 + leave
      const my = tall ? -46 : 34
      const inMachine = (lx, ly) => [mx + (lx - 218) * mk, my + (ly - 434) * mk]
      const running = range(t, 21.8, 23.7)
      const shake = running > 0 && running < 1 ? Math.sin(v * 80) * 0.5 : 0
      const m = { s: mk, r: shake, o: enter > 0 ? 1 : 0 }
      put('machine-back', mx, my, m)
      put('machine-front', mx, my, m)
      put('roller', ...inMachine(217, 245), { s: mk, r: running * 1500 + mill.spun * 790, o: m.o })
      put('wheel', ...inMachine(352, 176), { s: mk * 0.86, r: -running * 900 - mill.spun * 474, o: m.o })

      // potatoes finished by hand wait on the counter, then hop in as well
      const inPotAt = inPot(230, 104)
      const places = [0, 1, 2].map((i) => (tall ? [96 + i * 74, 66 + (i % 2) * 34] : [250 + i * 104, 40 + (i % 2) * 34]))
      for (let i = 0; i < BY_HAND; i++) {
        const done = at + (i + 0.82) * HAND
        const rest = places[i]
        const k = range(t, done, Math.min(done + 0.24, PEELED - 0.005))
        const go = range(mill.there < 1 ? t : v, 21.72 + i * 0.1, 21.98 + i * 0.1)
        const p = go > 0 ? arc(go, rest, inPotAt, 210) : arc(k, hold, rest, 60)
        const sink = range(go, 0.93, 1)
        put(`spud-peeled#done${i}`, p[0], p[1], { s: hs * mix(1, ps, go) * 0.95, r: k * 180 + go * 260, o: k > 0 && go < 1 ? 1 - sink : 0 })
        put(`spud-shadow#${i}`, rest[0], rest[1] + 34 * hs, { s: 0.8 * hs, o: k >= 1 && go <= 0 ? 1 : k * (go > 0 ? 0 : 1) })
      }
      // one more, and it lands where one like it already lies
      const nth = Math.floor(more) % BY_HAND
      const thrown = more ? range(f, 0.82, 1) : 0
      put('spud-peeled#more', ...arc(thrown, hold, places[nth], 60), { s: hs * 0.95, r: thrown * 180, o: thrown > 0 ? 1 - gone : 0 })
      // raw ones fly from the basket to the hand
      for (let i = 0; i < BY_HAND - 1; i++) {
        const k = more && !i ? range(f, 0, 0.16) : range(t, taken[i], taken[i] + 0.16 * HAND)
        put(`spud#next${i}`, ...arc(k, from, hold, 90), { s: mix(bs, hs, k), r: 300 * k, o: k > 0 && k < 1 ? 1 - gone : 0 })
      }
      // and through the machine: funnel, window, chute, pot
      const through = (i, t, t0, there) => {
        const hop = range(t, t0, t0 + 0.3)
        const spin = range(t, t0 + 0.34, t0 + 0.72)
        const out = range(t, t0 + 0.72, t0 + 0.88)
        const fall = range(t, t0 + 0.88, t0 + 1.12)
        const spud = mk * 0.92
        const mouth = inMachine(219, 24)
        const a = arc(hop, from, mouth, tall ? 90 : 130)
        const gulp = range(hop, 0.88, 1)
        put(`spud#fly${i}`, a[0], a[1], { s: mix(bs, spud, hop), r: 330 * hop * (1 - gulp), o: hop > 0 && hop < 1 ? there : 0, clip: gulp ? `inset(0 0 ${(gulp * 100).toFixed(0)}% 0)` : '' })
        const w = inMachine(mix(217, 226, spin) + 20 * Math.sin(spin * 9), mix(150, 250, ease(spin, 0, 0.35)) + 9 * Math.sin(spin * 21))
        const seen = spin > 0 && spin < 1
        put(`spud#in${i}`, ...w, { s: spud, r: spin * 760, o: seen ? there : 0 })
        put(`spud-peeled#in${i}`, ...w, { s: spud, r: spin * 760, o: seen ? there * ease(spin, 0.3, 0.8) : 0 })
        const c0 = inMachine(392, 254)
        const c1 = inMachine(478, 296)
        const p = fall > 0 ? arc(fall, c1, inPotAt, tall ? 26 : 34) : [mix(c0[0], c1[0], out), mix(c0[1], c1[1], out)]
        put(`spud-peeled#out${i}`, ...p, { s: mix(spud * 0.86, ps * 0.9, fall), r: out * 160 + fall * 200, o: out > 0 && fall < 1 ? there * range(out, 0, 0.2) * (1 - range(fall, 0.92, 1)) : 0 })
        // its peel comes out of the drawer
        const k = range(t, t0 + 0.5, t0 + 0.8)
        const d0 = inMachine(133, 396)
        const d1 = inMachine(120 + ((i * 31) % 40), 470)
        put(`peel-b#${i}`, mix(d0[0], d1[0], k), mix(d0[1], d1[1], k * k), { s: mk * (0.4 + 0.5 * k), r: 160 * k + i * 40, o: k > 0 && (i < BY_MACHINE || k < 1) ? there : 0 })
      }
      for (let i = 0; i < BY_MACHINE; i++) through(i, mill.there < 1 ? t : v, taken[BY_HAND - 1 + i], first)
      // one of these is long in the pot before its turn comes again
      const EVERY = 0.44
      const begun = Math.floor((v - mill.first) / EVERY)
      for (let i = 0; i < MORE; i++) {
        const nth = begun - ((((begun - i) % MORE) + MORE) % MORE)
        const t0 = mill.first + nth * EVERY
        through(BY_MACHINE + i, v, t0, mill.on && nth >= 0 && t0 < mill.last ? mill.there : 0)
      }
    }

    for (const n of ['done', 'out']) for (let i = 0; i < (n === 'done' ? BY_HAND : BY_MACHINE + MORE); i++) if (!working) hide(`spud-peeled#${n}${i}`, 'spud-peeled#more')

    // ---- three projects jump out of the pot
    if (cardsOn(t)) {
      const mouth = inPot(230, 90)
      L.cards.forEach(({ el, x, y }, i) => {
        const k = range(t, cue.projects + 0.35 + i * 0.24, cue.projects + 0.95 + i * 0.24)
        const off = ease(t, 28.75 + i * 0.13, 29.35 + i * 0.13)
        const p = arc(smooth(k), mouth, [x, y], 170)
        const open = ease(k, 0.25, 1)
        const tilt = L.W < 768 ? [-0.8, 0.7, -0.5][i] : [-2.2, 1.3, -1.4][i]
        css(el, 'transform', `translate3d(${((p[0] - x) * L.u).toFixed(1)}px,${((p[1] - y) * L.u - off * L.H * 1.15).toFixed(1)}px,0) rotate(${(mix(i % 2 ? 200 : -200, tilt, smooth(k)) + off * (i - 1) * 9).toFixed(2)}deg) scale(${mix(0.08, 1, open).toFixed(3)})`)
        css(el, 'opacity', k > 0 ? '1' : '0')
      })
      const link = pulse(t, 25.95, 26.2, 28.7, 28.95)
      css(els['all-projects'], 'opacity', link.toFixed(3))
      css(els['all-projects'], 'transform', `translate3d(0,${((1 - link) * 18).toFixed(1)}px,0) rotate(-2.5deg)`)
    }

    // a pie left of the small pot, the line has the other side, for as long as the projects are out
    const pie = pulse(t, 26.0, 26.3, 28.7, 28.95)
    put('pie', -186, (tall ? 122 : 98) + (1 - pie) * 24, { s: mix(0.8, 1, pie), o: pie })

    // ---- the lid
    const lid = ease(t, 29.9, 30.35)
    const open = ease(t, 31.75, 32.2)
    const rim = inPot(230, 92)
    // it comes in from outside the picture, however wide that is
    const away = Math.max(560, (L.W - L.cx) / L.u - rim[0] + 230 * ps)
    put('lid', rim[0] + (1 - lid) * away - open * 330, rim[1] + 24 * ps - Math.sin(lid * PI) * 130 - (1 - lid) * 260 - open * 210 - Math.abs(rattle) * 5 - pop * 62 * ps, {
      s: ps * 0.93,
      r: (1 - lid) * 24 - open * 38 + rattle * 1.5 + pop * 11 * side + sway,
      o: lid > 0 ? 1 : 0,
    })
    L.mouth = [L.cx + rim[0] * L.u, L.by + rim[1] * L.u - lift]
  }

  function smoke(t) {
    const on = t > cue.smoke - 0.1 && t < cue.end + 0.3 && !reduced.matches
    const box = root.querySelector('.kitchen-smoke')
    show(box, on)
    if (!on) return
    const [mx, my] = L.mouth ?? [L.cx, L.by]
    L.puffs.forEach(({ el, x, y, s, lag, spin }) => {
      const k = range(t, cue.smoke + lag * 0.55, cue.smoke + 0.85 + lag * 0.6)
      const e = 1 - (1 - k) ** 2.2
      const gone = ease(t, cue.clear + lag * 0.75, cue.clear + 0.75 + lag * 0.75)
      const away = [(x - L.W / 2) * 0.7 * gone, -L.H * 0.25 * gone - Math.sin(PI * e) * L.H * 0.1]
      const size = mix(0.1, s, smooth(k) * 0.7 + e * 0.3) * (1 + 0.35 * gone)
      css(el, 'transform', `translate3d(${(mix(mx, x, e) + away[0] - 160).toFixed(1)}px,${(mix(my, y, e) + away[1] - 135).toFixed(1)}px,0) rotate(${(spin * e + gone * spin * 0.6).toFixed(1)}deg) scale(${size.toFixed(3)})`)
      css(el, 'opacity', (Math.min(1, k * 5) * (1 - gone) ** 1.8).toFixed(3))
    })
  }

  // The light on the wall. It has a clock and frames of its own, so the rest of
  // the page may stand still while it changes.
  const glow = createLight(REST, CHANGE)
  let lightFrame = 0
  let lightLast = 0
  let lightNext = 0
  const setOff = () => !reduced.matches && shown > L.open + 0.04
  function shine(time) {
    lightFrame = 0
    const passed = lightLast ? time - lightLast : 0
    if (lightLast && passed < 30) return (lightFrame = requestAnimationFrame(shine))
    lightLast = time
    const quiet = glow.step(Math.min(100, passed) / 1000, setOff())
    light()
    if (!quiet) return (lightFrame = requestAnimationFrame(shine))
    lightLast = 0
    if (quiet < Infinity) lightNext = setTimeout(() => {
      lightNext = 0
      glow.step(quiet, setOff())
      wakeLight()
    }, quiet * 1000)
  }
  function wakeLight() {
    if (!lightFrame && !lightNext) lightFrame = requestAnimationFrame(shine)
  }
  // leaving the opening, or coming back to it
  let gone = false
  function mindLight() {
    if (setOff() === gone) return
    gone = !gone
    clearTimeout(lightNext)
    lightNext = 0
    wakeLight()
  }
  function light() {
    if (!line) return
    const { d, away, blur, alpha } = glow.look()
    const { x, y, w, h, restW, restX, restY } = L.light
    const el = els.light
    const a = away
    const width = mix(w, restW, a)
    const height = mix(h, restW, a)
    el.firstElementChild.setAttribute('d', d)
    // painted small and enlarged: that is what makes it soft and cheap
    const SMALL = 150
    css(el, 'transform', `translate3d(${mix(x, restX, a).toFixed(1)}px,${mix(y, restY, a).toFixed(1)}px,0) skewX(${mix(-20.8, -11, a).toFixed(2)}deg) scale(${(width / SMALL).toFixed(4)},${(height / SMALL).toFixed(4)})`)
    css(el, 'opacity', alpha.toFixed(3))
    css(el, 'filter', `blur(${blur.toFixed(2)}px)`)
  }

  // Pictures for the next few scenes are fetched ahead of the camera; the
  // rest wait until the visitor starts to scroll towards them.
  function load(t) {
    if (t < nextLoad) return
    nextLoad = Infinity
    all('img[data-from]').forEach((img) => {
      const from = +img.dataset.from
      if (from <= t + 9) {
        img.decoding = 'async'
        img.src = img.dataset.src
        img.removeAttribute('data-from')
      } else nextLoad = Math.min(nextLoad, from - 9)
    })
  }

  let act = -1
  function still(raw) {
    if (raw >= cue.covered - 0.6) return cue.end + 1
    return stills.findLast(([from]) => raw >= from)?.[1] ?? raw
  }
  function render(scrolled) {
    const raw = storyAt(scrolled)
    const t = reduced.matches ? still(raw) : raw
    gathering = t === GATHERS ? held(scrolled, 'gathers') : t > GATHERS ? 1 : 0
    leaving = t === LEAVES ? held(scrolled, 'leaves') : t > LEAVES ? 1 : 0
    load(raw)
    tellUndone(undone(t))
    const stage = root.querySelector('.kitchen-stage')
    const on = t < cue.covered + 0.25
    show(stage, on)
    root.toggleAttribute('data-closing', !on)
    // these stay reachable by keyboard, so they do not hide with the stage
    css(els.projects, 'opacity', cardsOn(t) ? '1' : '0')
    css(els.projects, 'pointerEvents', t > 26.05 && t < 28.7 ? 'auto' : 'none')
    els.speech.toggleAttribute('data-said', t >= SAID && t < 28.8)
    root.toggleAttribute('data-clear', t > cue.clear + 1.5)
    if (on) {
      const camY = about(t)
      cooking(t, camY, scrolled)
      kitchen(t)
    } else show(els.name, false)
    tea(t)
    smoke(t)
    inkEnding(t)
    // the closing screen waits until the smoke hides everything, however far
    // it has already been scrolled in
    css(talk, 'opacity', t < cue.covered ? '0' : '1')
    css(talk.firstElementChild, 'pointerEvents', t < cue.covered ? 'none' : '')
    for (const [w, from, to] of writing) w.turn(t >= from && t < to)
    shown = t
    mindLight()
    mindCall()
    if (actAt(raw) !== act) onAct((act = actAt(raw)))
  }

  // ---- scroll -------------------------------------------------------------
  let target = 0
  let now = null
  const position = () => length + 1 - (talk.parentElement.getBoundingClientRect().top - L.menu) / L.beat
  let last = 0
  let glide = null
  const bounds = () => [0, doc.scrollHeight - window.innerHeight].map((y) => playAt(position() + (y - window.scrollY) / L.beat))
  // One push of the wheel carries the page on to the next place to stop. It
  // can be turned round, or pushed on further, at any moment on the way.
  function push(way) {
    const [top, bottom] = bounds()
    const at = playAt(now)
    const on = glide && glide.way === way
    const to = nextStop([top, ...stops.filter((s) => s > top && s < bottom - 0.3), bottom], on ? glide.to : at, way)
    if (to === null) return
    sound.push(at, to, way)
    // "Rain" comes undone at the pace of the pictures after it; there is time
    // to see the red line leave the plate, and become the pot
    const undoes = Math.min(at, to) < 0.6
    const leaves = Math.min(at, to) < UNHURRIED[1] - 0.6 && Math.max(at, to) > UNHURRIED[0]
    glide = { from: at, to, way, time: glideTime(to - at, undoes ? 1.9 : leaves ? 6 : 4.2) * (on ? 0.7 : 1), start: null }
    if (!frame) frame = requestAnimationFrame(tick)
  }
  const pushes = createPushes()
  function onWheel(e) {
    if (!line || !wheel.matches || reduced.matches || e.defaultPrevented || e.ctrlKey || e.shiftKey) return
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('[role="dialog"]')) return
    e.preventDefault()
    const way = pushes(e.deltaY * [1, 33, 800][e.deltaMode], e.timeStamp)
    if (way) push(way)
  }
  // The potatoes take one swipe by hand and one by machine, so their stretch of
  // the page is short, and so are those of the red line between them; they still take their time, and the page catches up afterwards.
  function unhurried(from, to, gap, dt) {
    const [a, b] = [playAt(from), playAt(to)]
    if (Math.max(a, b) <= UNHURRIED[0] || Math.min(a, b) >= UNHURRIED[1]) return to
    const most = 1.7 * Math.max(1, gap / 1.5) * dt
    return Math.abs(b - a) <= most ? to : scrollFor(a + Math.sign(b - a) * most)
  }
  const letGo = () => {
    glide = null
  }
  function step(time) {
    glide.start ??= time
    const p = Math.min(1, (time - glide.start) / 1000 / glide.time)
    now = target = scrollFor(mix(glide.from, glide.to, glideEase(p)))
    window.scrollTo({ top: window.scrollY + (now - position()) * L.beat, behavior: 'instant' })
    if (p === 1) glide = null
  }
  function tick(time) {
    frame = 0
    // follow the wheel closely, but take the corners off its steps: the same
    // pace whatever the screen's frame rate
    const follow = 1 - Math.exp(-Math.min(100, last ? time - last : 16) / (wheel.matches ? 105 : 46))
    const dt = last && !document.hidden ? Math.min(60, time - last) / 1000 : 0
    boil += dt * livelyAt(shown ?? 0)
    if (steaming(shown)) steam += dt
    last = time
    if (glide) step(time)
    const resting = !glide && now === target && finished(shown)
    idle = resting ? idle + dt : 0
    if (reduced.matches) arrow = finished(still(storyAt(target))) ? 1 : 0
    // at once; a finger may stand still for a moment between two moves
    else arrow = clamp(arrow + (idle > (wheel.matches ? 0.1 : 0.22) ? dt / 0.35 : -dt / 0.25))
    pointing = arrow ? pointing + (reduced.matches ? 0 : dt) : 0
    if (shown !== null) {
      chore(shown, dt)
      grind(shown, dt, !glide && now === target)
    }
    const gap = target - now
    const far = Math.abs(gap) > (wheel.matches ? 7 : 4) // the End key, a dragged scrollbar
    const next = Math.abs(gap) < 0.002 || far || reduced.matches ? target : now + gap * follow
    now = glide || far || reduced.matches ? next : unhurried(now, next, Math.abs(gap), dt || 1 / 60)
    render(now)
    sound.move(shown, dt, !wheel.matches || reduced.matches)
    const busy = writing.filter(([w]) => w.play(dt)).length
    if (busy || glide || now !== target || livelyAt(shown) || steaming(shown) || arrow || chores.done || finished(shown)) frame = requestAnimationFrame(tick)
    else {
      last = 0
      sound.rest(shown)
    }
  }
  function onScroll() {
    if (!line) return
    target = position()
    if (now === null) now = target
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function redraw() {
    if (line && shown !== null) render(now)
  }
  function onResize() {
    if (!line) return
    // phones resize the window when their bars slide away: only the width,
    // or a real change of height, is worth a new layout
    if (L.W === doc.clientWidth && L.H === els.probe.offsetHeight) return onScroll()
    layout()
  }
  function layout() {
    // coming from another page, the styles can arrive after the page itself;
    // until then there is nothing to measure
    if (!els.probe.offsetHeight || !run.offsetHeight) return
    letGo()
    measure()
    L.menu = parseFloat(getComputedStyle(talk).top) || 0
    target = now = position()
    render(now)
    light()
    onScroll()
  }
  // Straight to an act, one picture dissolving into the other: nothing in
  // between is played. Its paintings are fetched first, if need be.
  let going = 0
  async function goTo(i) {
    if (!line) return
    letGo()
    const mine = ++going
    const { at } = acts[i]
    load(Math.min(at, cue.end))
    const coming = all('img').filter((img) => img.src && !img.complete)
    await Promise.race([Promise.allSettled(coming.map((img) => img.decode())), new Promise((done) => setTimeout(done, 1500))])
    if (!line || mine !== going) return
    letGo()
    const jump = () => {
      if (!line) return
      const top = Number.isFinite(at) ? window.scrollY + (scrollAt(at) - position()) * L.beat : doc.scrollHeight
      window.scrollTo({ top, behavior: 'instant' })
      target = now = position()
      render(now)
      onScroll()
    }
    if (reduced.matches || !document.startViewTransition) return jump()
    const dissolve = document.startViewTransition(jump)
    // a second choice, or a hidden tab, cuts it short: that is no error
    dissolve.ready.catch(() => {})
    dissolve.finished.catch(() => {})
  }
  layout()
  root.toggleAttribute('data-ready', true)
  loadTiles()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('wheel', onWheel, { passive: false })
  const takeOver = ['pointerdown', 'keydown', 'touchstart']
  takeOver.forEach((name) => window.addEventListener(name, letGo, { passive: true }))
  window.addEventListener('resize', onResize)
  reduced.addEventListener('change', layout)
  document.fonts?.ready.then(() => line && layout())
  let ran = run.offsetHeight
  const watch = new ResizeObserver(() => {
    if (run.offsetHeight !== ran) layout()
    ran = run.offsetHeight
  })
  watch.observe(run)

  return {
    layout,
    goTo,
    // somebody is about to choose an act
    prepare: () => line && load(cue.end),
    // for keyboard users: bring the projects on stage when one takes focus
    showProjects() {
      if (!line || (shown > 26.05 && shown < 28.7)) return
      window.scrollBy({ top: (scrollAt(27) - position()) * L.beat, behavior: 'instant' })
    },
    // and the closing screen when its button does
    showTalk() {
      if (!line || shown > cue.clear + 1) return
      letGo()
      window.scrollTo({ top: doc.scrollHeight, behavior: 'instant' })
    },
    destroy() {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(lightFrame)
      clearTimeout(lightNext)
      cancelAnimationFrame(callFrame)
      clearTimeout(callTimer)
      tellUndone(0)
      sound.destroy()
      line = null
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('wheel', onWheel)
      takeOver.forEach((name) => window.removeEventListener(name, letGo))
      window.removeEventListener('resize', onResize)
      reduced.removeEventListener('change', layout)
      watch.disconnect()
    },
  }
}
