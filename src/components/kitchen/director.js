import { arc, clamp, ease, mix, pulse, range, smooth } from './math.js'
import { COUNT, nestTone, strand } from './noodle.js'
import { lightAt } from './light.js'
import { sizes } from './sizes.js'
import { PANEL, cue, stills } from './timeline.js'

const PI = Math.PI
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
  'about-laptop': [255, 318],
  boots: [225, 214],
  cooking: [235, 262],
  'flower-pot': [110, 174],
  'leaf-a': [10, 88],
  'leaf-b': [10, 88],
  guitar: [100, 414],
  ukulele: [100, 414],
  keys: [216, 118],
  camera: [172, 254],
  hills: [360, 318],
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
    through(list) {
      const all = points.length ? [points.at(-1), ...list] : list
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
function drawAbout(pitch, start, k, turnX, turnR) {
  const p = pen()
  const ends = []
  // on a narrow screen the pictures stand closer: leave out what would cross
  // into the next one, so the line never doubles back
  const near = (list) => list.filter(([x]) => Math.abs(x * k) <= pitch / 2 + 2)
  const at = (i, list) => near(list).map(([x, y]) => [i * pitch + x * k, y * k])
  const rest = (LINE * 1) / k
  p.points.push(start)
  // data: a curve over the bars on the laptop screen
  p.through(at(0, [[-330, rest - 6], [-215, rest - 14], [-126, -146], [-66, -180], [-6, -160], [54, -214], [114, -248], [176, -262], [250, -214], [330, rest]]))
  ends.push(p.points.length)
  // home: up the walls, over the roof, down again
  p.through(at(1, [[-420, rest + 4], [-330, rest + 34], [-262, -34]]))
  for (const q of at(1, [[-250, -212], [-292, -186], [-12, -398], [4, -400], [118, -314], [118, -372], [158, -374], [160, -284], [292, -184], [252, -212], [256, -40]])) p.to(...q)
  p.through(at(1, [[300, rest + 20], [400, rest]]))
  ends.push(p.points.length)
  // cooking: steam curling off the pan
  p.through(at(2, [[-400, rest - 10], [-250, -210], [-110, -250], [-36, -212], [-58, -262], [-98, -300], [-52, -336], [-14, -296], [-52, -268], [-6, -262], [52, -300], [30, -356], [-14, -372], [6, -412], [62, -398], [58, -340], [96, -296], [190, -262], [290, -214], [400, rest]]))
  ends.push(p.points.length)
  // plants: down into the pot and up as the stem
  p.through(at(3, [[-400, rest + 6], [-250, rest + 26], [-120, -178], [-40, -196], [-8, -150], [4, -190], [-10, -250], [8, -320], [2, -392], [38, -440], [92, -432], [116, -384], [150, -322], [220, -240], [310, -178], [420, rest]]))
  ends.push(p.points.length)
  // music: five lines of a stave, drawn without lifting the pen
  const stave = [[-430, rest - 10], [-350, -250], [-318, -424]]
  for (let n = 0; n < 5; n++) {
    const y = -424 + n * 21
    const [a, b] = n % 2 ? [292, -292] : [-292, 292]
    for (let m = 0; m <= 6; m++) {
      const x = mix(a, b, m / 6)
      stave.push([x, y + 9 * Math.sin(x / 95)])
    }
    if (n < 4) stave.push([b + Math.sign(b) * 13, y + 10.5 + 9 * Math.sin(b / 95)])
  }
  p.through(at(4, [...stave, [350, -300], [420, rest]]))
  ends.push(p.points.length)
  // photographs: round the outside of the camera
  p.through(at(5, [[-420, rest], [-300, rest + 30], [-190, -20], [-174, -60]]))
  for (const q of at(5, [[-172, -212], [-70, -222], [-52, -262], [56, -264], [74, -222], [172, -214], [176, -40]])) p.to(...q)
  p.through(at(5, [[214, rest + 40], [310, rest + 6], [420, rest]]))
  ends.push(p.points.length)
  // travel: a road over the hills
  p.through(at(6, [[-430, rest - 4], [-330, -96], [-210, -70], [-90, -86], [-40, -122], [-110, -154], [-60, -186], [70, -178], [180, -168], [290, -150], [390, rest]]))
  ends.push(p.points.length)
  // and on, level, until the camera turns down after it
  p.to(turnX - turnR, LINE)
  for (let i = 1; i <= 26; i++) {
    const a = (PI / 2) * (i / 26)
    p.points.push([turnX - turnR + turnR * Math.sin(a), LINE + turnR - turnR * Math.cos(a)])
  }
  ends.push(p.points.length)
  return { points: p.points, ends }
}

export function createDirector(root) {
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
  const tiles = {}
  let L = {}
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
  function words(name, inn, out = [900, 901]) {
    return (t) => {
      const el = els[name]
      const a = ease(t, ...inn)
      const b = ease(t, ...out)
      css(el, 'opacity', (Math.min(1, a * 2.5) * (1 - b)).toFixed(3))
      css(el, 'transform', `translate3d(0,${((1 - a) * 16 - b * 22).toFixed(1)}px,0)`)
      css(el, 'clipPath', a < 1 && !L.tall ? `inset(-20% ${((1 - a) * 100).toFixed(1)}% -20% -2%)` : 'none')
    }
  }

  // ---- layout -------------------------------------------------------------
  function measure() {
    const W = doc.clientWidth
    const H = els.probe.offsetHeight
    const tall = W / H < 0.82
    const u = tall ? Math.min(H / 1150, W / 640) : Math.min(H / 900, W / 1180)
    const beat = run.offsetHeight / (cue.join - 1)
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    L = { W, H, tall, u, beat, cx: W / 2, by: tall ? H * 0.75 : H * 0.765, ratio }
    canvas.width = Math.round(W * ratio)
    canvas.height = Math.round(H * ratio)
    // counters: the far edge, the near edge, and the cupboards under it
    L.back = 138
    L.front = tall ? 150 : 112
    css(root, '--u', `${u}px`)
    css(root, '--counter-top', `${L.by - L.back * u}px`)
    css(root, '--counter-deep', `${(L.back + L.front) * u}px`)

    // the projects and the paper label stop just above the small pot
    const [potY, potS] = SMALL_POT[+tall]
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
    const copy = Math.max(...all('.about-copy').map((el) => el.offsetHeight))
    const lift = tall ? 470 : 446
    const k = Math.min(tall ? 1.22 : 1.12, (H - 48 - L.head - copy - 14) / (lift * u))
    const pitch = tall ? W / u + 110 : Math.max(W / u * 0.86, 1000)
    L.pitch = pitch
    L.k = k
    L.ground = H - 48 // where things stand on the lowered desk
    L.drop = root.querySelector('.gouache-desk').offsetHeight - 100
    L.turnX = 6 * pitch + (tall ? 520 : 760)
    L.turnR = 130
    // it starts at the side of the opening's laptop, which slides away left
    const laptop = root.querySelector('.desk-laptop')
    const start = [
      (laptop.offsetLeft + laptop.offsetWidth * 0.86 - L.cx) / u - pitch,
      -((laptop.offsetHeight * 0.62) / u),
    ]
    line = drawAbout(pitch, start, k, L.turnX, L.turnR)
    line.length = [0]
    for (let i = 1; i < line.points.length; i++) {
      const [a, b] = [line.points[i - 1], line.points[i]]
      line.length.push(line.length[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1]))
    }
    const by = L.by
    L.by = L.ground
    const set = (name, i, x, y, o = {}) => put(name, i * pitch + x * k, y * k, { ...o, s: (o.s ?? 1) * k })
    set('about-laptop', 0, 0, 0)
    set('boots', 1, 4, 0, { s: 0.98 })
    set('cooking', 2, 0, 0)
    set('leaf-b', 3, -4, -268, { sx: -1, r: 14, s: 0.86 })
    set('leaf-a', 3, 4, -300, { r: 4, s: 0.96 })
    set('leaf-a#2', 3, 2, -196, { r: 22, s: 0.62 })
    set('leaf-b#2', 3, 0, -352, { sx: -1, r: -8, s: 0.7 })
    set('leaf-a#3', 3, 126, -368, { r: 40, s: 0.6 })
    set('flower-pot', 3, 0, 0)
    set('guitar', 4, -176, 4, { r: -13, s: 0.82 })
    set('ukulele', 4, 190, 4, { r: 12, s: 0.6 })
    set('keys', 4, 6, 10, { s: 0.72 })
    ;[[-196, -374], [-92, -352], [34, -392], [146, -362], [238, -398]].forEach(([x, y], n) =>
      set(`note#${n}`, 4, x, y, { s: 0.86, r: n % 2 ? 5 : -4 }),
    )
    set('polaroid', 5, -262, -84, { r: -11 })
    set('polaroid#2', 5, 268, -92, { r: 9, s: 0.92 })
    set('camera', 5, 0, 0)
    set('hills', 6, 0, 0, { s: 1.06 })
    L.by = by
    all('.about-copy').forEach((el, i) => {
      css(el, 'left', `${L.cx + i * pitch * u}px`)
      css(el, 'bottom', `${H - L.ground + lift * k * u}px`)
    })
    const van = root.querySelector('.about-van')
    css(van, 'width', `${190 * k * u}px`)
    css(van, 'left', `${L.cx + (6 * pitch - 6 * k) * u}px`)
    css(van, 'top', `${L.ground - 296 * k * u}px`)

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
    const cell = Math.max(W / cols, H / rows)
    L.puffs = puffs.map((el, i) => {
      const c = i % cols
      const r = Math.floor(i / cols)
      return {
        el,
        x: ((c + 0.5 + (r % 2 ? 0.22 : -0.22)) / cols) * W,
        y: ((r + 0.5) / rows) * H,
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

  function inkLine(t, camX, camY) {
    // which picture the pen has reached
    const pos = (t - cue.about) / PANEL
    let tip = 0
    line.ends.forEach((end, i) => {
      const before = i ? line.ends[i - 1] : 0
      const k = i < 7 ? range(pos, i - 0.78, i + 0.04) : range(t, cue.turn - 0.25, cue.turn + 0.45)
      if (k > 0) {
        const from = line.length[before]
        const want = mix(from, line.length[end - 1], k)
        while (tip < end - 1 && line.length[tip] < want) tip++
      }
    })
    if (tip < 1) return
    const { u, W } = L
    const pattern = paints(0)
    const x0 = L.cx - camX * u
    const y0 = L.ground - camY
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
      if (down) ink.lineTo(x0 + x * u, y0 + y * u)
      else ink.moveTo(x0 + x * u, y0 + y * u)
      down = true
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
    const food = ease(t, 9.35, 10.15)
    const coil = range(t, 11.35, 12.7)
    const gather = range(t, cue.pasta - 0.1, 9.6)
    const points = strand({
      gather,
      untangle: range(t, 10.0, 11.1),
      coil,
      half: tall ? 285 : 480,
      from: [side, top],
      to: [side, mix(top, -112, smooth(reach))],
    })
    const px = points.map(([x, y]) => {
      const k = mix(1, NEST, ease(t, 11.4, 12.7))
      return [L.cx + x * k * u, L.by + drop + (y * k + 6 * coil) * u]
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

  // ---- scenes -------------------------------------------------------------
  const aboutTitle = words('about-title', [0.55, 0.95], [cue.turn + 0.1, cue.turn + 0.5])
  function about(t) {
    const pos = clamp((t - cue.about) / PANEL, -1, 6)
    // rest a little on each picture, but never quite stop
    const whole = Math.floor(pos)
    const f = pos - whole
    const first = smooth(range(t, 0.12, cue.about)) - 1
    const pan = pos < 0 ? first : whole + mix(f, smooth(f), 0.75)
    const camX = pan * L.pitch + (L.turnX - 6 * L.pitch) * ease(t, cue.turn - 0.25, cue.pasta - 0.3)
    const camY = L.H * ease(t, cue.turn + 0.2, cue.pasta)
    const on = t < cue.pasta + 0.05
    const strip = root.querySelector('.about-strip')
    show(els.desk, on)
    show(strip, on && t > 0.1)
    aboutTitle(t)
    if (on) {
      const dx = -camX * L.u
      slide(strip, dx, -camY)
      const rolled = (pan + 1) * L.pitch * L.u + (camX - pan * L.pitch) * L.u
      css(els.desk, 'transform', `translate3d(0,${(L.drop * ease(t, 0, 0.95) - camY).toFixed(1)}px,0)`)
      css(els.desk, '--roll', `${(-(rolled % 1200)).toFixed(1)}px`)
      css(els.desk, '--pan', `${(-rolled).toFixed(1)}px`)
      all('.about-copy').forEach((el, i) => {
        const near = 1 - ease(Math.abs(pan - i), 0.3, 0.72)
        css(el, 'opacity', (near * (1 - ease(t, cue.turn + 0.1, cue.turn + 0.5))).toFixed(3))
      })
    }
    ink.setTransform(1, 0, 0, 1, 0, 0)
    if (t > 0.1 && t < 13.1) {
      show(canvas, true)
      ink.clearRect(0, 0, canvas.width, canvas.height)
      ink.setTransform(L.ratio, 0, 0, L.ratio, 0, 0)
      if (on) inkLine(t, camX, camY)
      if (t > cue.turn && t < 12.98) inkStrand(t, camX, camY)
    } else show(canvas, false)
    return camY
  }

  const simpler = words('simpler', [9.25, 9.65], [13.75, 14.1])
  const simplerSub = words('simpler-sub', [12.95, 13.3], [13.75, 14.1])
  const problem = words('problem', [15.1, 15.5], [17.85, 18.2])
  const problemSub = words('problem-sub', [16.95, 17.3], [17.85, 18.2])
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
  function cooking(t, camY) {
    const on = t > cue.turn + 0.1 && t < 18.95
    const layers = [els['set-pasta'], els['set-pasta-front']]
    layers.forEach((el) => show(el, on))
    if (!on) return
    // it comes up from below, and later leaves upwards
    const up = ease(t, cue.automate - 0.05, cue.automate + 0.85)
    layers.forEach((el) => slide(el, 0, L.H - camY - L.H * up))
    simpler(t)
    simplerSub(t)
    problem(t)
    problemSub(t)

    // the plate itself gets smaller, and the food with it
    const small = ease(t, cue.tools + 0.05, 14.75)
    const s = mix(1, L.tall ? 0.62 : 0.66, small)
    const y = mix(0, L.tall ? 74 : 58, small)
    const arrive = ease(t, 11.1, 11.65)
    const wideS = L.tall ? 0.95 : 1
    put('plate', 0, y + (1 - arrive) * 420, { s: s * wideS, o: range(t, 11.0, 11.2) })
    const painted = range(t, 12.68, 12.95)
    put('nest', 0, y + 6 * s, { s: s * NEST, o: painted })
    const sauce = ease(t, 12.8, 13.05)
    put('sauce', 0, y - (88 + (1 - sauce) * 150) * s, { s: s * mix(0.8, 0.92, sauce), o: range(t, 12.8, 12.88) })
    const basil = ease(t, 13.0, 13.28)
    put('basil', 4 * s, y - (100 + (1 - basil) * 190) * s, { s: s * 0.8, r: (1 - basil) * -70, o: range(t, 13.0, 13.08) })

    // bottles come up from below the counter, one behind another
    const shelf = L.tall ? shelfTall : shelfWide
    const picked = ease(t, 15.65, 16.0) * (1 - ease(t, 17.25, 17.6))
    shelf.forEach(([name, x, y0, k], i) => {
      const a = ease(t, 14.25 + i * 0.09, 14.8 + i * 0.09)
      put(name, x, y0 + (1 - a) * 760, { s: k, r: Math.sin(a * PI) * (i % 2 ? 5 : -5), o: a > 0 ? mix(1, 0.86, picked) : 0 })
    })
    const j = ease(t, 14.5, 15.1)
    const lift = pulse(t, 15.7, 16.15, 17.05, 17.5)
    const tip = pulse(t, 16.1, 16.4, 16.85, 17.1)
    const js = L.tall ? 0.86 : 0.98
    const home = L.tall ? [10, -128] : [8, -128]
    const over = [L.tall ? 150 : 160, Math.max(-322, (L.head - L.by) / L.u + 180)]
    put('jug', mix(home[0], over[0], lift), mix(home[1], over[1], lift) + (1 - j) * 760, {
      s: js * mix(0.94, 1.06, lift),
      r: -40 * tip,
      o: j > 0 ? 1 : 0,
    })
    const flow = range(t, 16.35, 16.55)
    const stop = range(t, 16.86, 17.0)
    const mouth = [over[0] - 147 * js, over[1] + 8]
    put('oil', mouth[0], mouth[1], { s: (y - 104 * s - mouth[1]) / 200, sx: 0.9, o: flow > 0 && stop < 1 ? 1 : 0, clip: `inset(${(stop * 100).toFixed(1)}% -20% ${((1 - flow) * 100).toFixed(1)}% -20%)` })
    put('gloss', 0, y - 66 * s, { s, o: ease(t, 16.5, 16.9) })
  }

  const boring = words('boring', [19.0, 19.35], [24.35, 24.65])
  const boringSub = words('boring-sub', [22.35, 22.7], [24.35, 24.65])
  const fresh = words('fresh', [24.75, 25.1], [28.75, 29.05])
  const curious = words('curious', [30.6, 30.95], [32.1, 32.35])
  const curiousSub = words('curious-sub', [31.15, 31.5], [32.1, 32.35])

  const SMALL_POT = [[100, 0.36], [128, 0.4]] // y and scale under the projects: wide, tall
  const BY_HAND = 3
  const HAND = 0.7 // beats to peel one
  const BY_MACHINE = 5
  function peeling(t) {
    const { tall } = L
    const at = cue.automate + 0.95
    const hs = tall ? 0.86 : 1
    const hold = tall ? [-70, -196] : [-96, -212]
    const basket = tall ? [-206, 108, 0.62] : [-440, 88, 0.86]
    const gone = ease(t, 21.05, 21.5)
    const wait = 1 - ease(t, cue.automate + 0.45, cue.automate + 0.95)
    const n = clamp(Math.floor((t - at) / HAND), 0, BY_HAND - 1)
    const f = clamp((t - at) / HAND - n, 0, 1)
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
      put('hand-right', hx + (bx + off * 74) * hs + gone * 1280 + wait * 1100, hy + (by - off * 34 - back * 26) * hs, { s: hs, r: mix(-6, 7, reach) })
      // the curl hanging off the blade
      put('peel#live', hx + (bx + 4) * hs, hy + (by + 6) * hs, { s: 0.2 + 0.62 * pull, r: -8 + 20 * pull, o: pulling ? 1 : 0 })
    } else hide('hand-left', 'hand-left-thumb', 'spud#hand', 'spud-peeled#hand', 'hand-right', 'peel#live')

    const heap = tall ? [-30, 88, 0.86] : [-130, 74, 1]
    // each finished curl drops onto the pile
    const cuts = []
    for (let i = 0; i < BY_HAND; i++) cuts.push(at + (i + 0.44) * HAND, at + (i + 0.76) * HAND)
    cuts.forEach((c, i) => {
      const k = range(t, c, c + 0.2)
      const p = arc(k * k, [hold[0] + 54, hold[1] + 20], [heap[0] + ((i * 37) % 60) - 30, heap[1] - 24], 0)
      put(`peel#${i}`, ...p, { s: 0.82 * mix(1, 0.7, k), r: 12 + 200 * k, o: k > 0 && k < 1 ? 1 : 0 })
    })
    const landed = cuts.filter((c) => t > c + 0.19).length
    const machineLeaves = ease(t, 23.93, 24.45)
    const grown = landed ? 0.42 + 0.58 * (cuts.reduce((sum, c) => sum + range(t, c + 0.15, c + 0.25), 0) / cuts.length) : 0
    put('peel-pile', heap[0] - machineLeaves * 1100, heap[1], { s: heap[2] * grown, o: landed ? 1 : 0 })
    return { at, hold, basket, hs, machineLeaves }
  }

  const cardsOn = (t) => t > cue.projects + 0.2 && t < 29.6
  function kitchen(t) {
    const on = t > cue.automate - 0.1 && t < cue.covered + 0.2
    show(els['set-pot'], on)
    if (!on) return
    const { tall } = L
    const up = ease(t, cue.automate - 0.05, cue.automate + 0.85)
    slide(els['set-pot'], 0, L.H * (1 - up))
    boring(t)
    boringSub(t)
    fresh(t)
    curious(t)
    curiousSub(t)

    // ---- the pot: one pot from here to the smoke
    const pot = tall ? [178, 122, 0.52] : [404, 104, 0.74]
    const enter = ease(t, 21.2, 21.75)
    const centre = ease(t, 23.98, 24.62)
    const shrink = ease(t, cue.projects, cue.projects + 0.75) * (1 - ease(t, 29.05, 29.85))
    const big = tall ? 0.98 : 0.9
    const ps = mix(mix(pot[2], big, centre), SMALL_POT[+tall][1], shrink)
    const px = mix(pot[0] + (1 - enter) * 900, 0, centre)
    const py = mix(mix(pot[1], tall ? 104 : 88, centre), SMALL_POT[+tall][0], shrink)
    const inPot = (lx, ly) => [px + (lx - 230) * ps, py + (ly - 336) * ps]
    const rattle = t > 30.95 && t < 31.75 ? Math.sin(t * 58) * pulse(t, 30.95, 31.1, 31.6, 31.75) : 0
    const o = enter > 0 ? 1 : 0
    put('pot-back', px, py, { s: ps, o })
    put('soup', px, py, { s: ps, o })
    put('pot-front', px, py, { s: ps, o })
    const heat = pulse(t, 24.0, 24.7, 31.8, 32.2)
    for (let i = 0; i < 7; i++) {
      // the bubbles come and go with the scroll, not with a clock
      const turn = (t * 2.6 + i * 0.37) % 1
      const [bx, by] = inPot(118 + ((i * 97) % 224), 100 + ((i * 41) % 26))
      put(`bubble#${i}`, bx, by - 5 * turn, { s: ps * (0.45 + 0.5 * ((i * 5) % 3) / 2) * Math.sin(PI * turn) * heat, o: heat > 0.05 ? 1 : 0 })
    }
    for (let i = 0; i < 3; i++) {
      const turn = (t * 1.1 + i / 3) % 1
      const [sx, sy] = inPot(150 + i * 80, 84)
      const lidOff = 1 - pulse(t, 30.2, 30.4, 31.75, 32.0)
      put(`steam#${i}`, sx + Math.sin(t * 3 + i * 2) * 8, sy - turn * 70 * ps, { s: ps * (0.6 + 0.5 * turn), o: 0.75 * Math.sin(PI * turn) * heat * lidOff * (1 - 0.7 * shrink) })
    }

    // ---- by hand, then by machine
    const working = t < 24.75
    show(els['peel-group'], working)
    show(els['peel-group-2'], working)
    if (working) {
      const { at, hold, basket, hs, machineLeaves } = peeling(t)
      const leave = -machineLeaves * 1200
      const [bx, by, bs] = basket
      put('basket-back', bx + leave, by, { s: bs })
      put('basket-front', bx + leave, by, { s: bs })
      // the heap goes down as potatoes are taken from it
      const taken = [...Array(BY_HAND - 1).keys()].map((i) => at + (i + 1) * HAND).concat([...Array(BY_MACHINE).keys()].map((i) => 21.92 + i * 0.22))
      const heap = [[-92, -150], [96, -148], [40, -140], [-34, -142], [-62, -176], [66, -176], [2, -178]]
      heap.forEach(([x, y], i) => {
        const left = taken[heap.length - 1 - i]
        put(`${i % 2 ? 'spud-b' : 'spud'}#heap${i}`, bx + leave + x * bs, by + y * bs, { s: bs * 0.86, r: ((i * 47) % 60) - 30, o: t < left ? 1 : 0 })
      })
      const from = [bx, by - 190 * bs]
      const mk = tall ? 0.74 : 0.9
      const mx = (tall ? -110 : -24) + (1 - enter) * 1000 + leave
      const my = tall ? -46 : 34
      const inMachine = (lx, ly) => [mx + (lx - 218) * mk, my + (ly - 434) * mk]
      const running = range(t, 21.8, 23.7)
      const shake = running > 0 && running < 1 ? Math.sin(t * 80) * 0.5 : 0
      const m = { s: mk, r: shake, o: enter > 0 ? 1 : 0 }
      put('machine-back', mx, my, m)
      put('machine-front', mx, my, m)
      put('roller', ...inMachine(217, 245), { s: mk, r: running * 1500, o: m.o })
      put('wheel', ...inMachine(352, 176), { s: mk * 0.86, r: -running * 900, o: m.o })

      // potatoes finished by hand wait on the counter, then hop in as well
      const inPotAt = inPot(230, 104)
      for (let i = 0; i < BY_HAND; i++) {
        const done = at + (i + 0.82) * HAND
        const rest = tall ? [96 + i * 74, 66 + (i % 2) * 34] : [250 + i * 104, 40 + (i % 2) * 34]
        const k = range(t, done, done + 0.24)
        const go = range(t, 21.72 + i * 0.1, 21.98 + i * 0.1)
        const p = go > 0 ? arc(go, rest, inPotAt, 210) : arc(k, hold, rest, 60)
        const sink = range(go, 0.93, 1)
        put(`spud-peeled#done${i}`, p[0], p[1], { s: hs * mix(1, ps, go) * 0.95, r: k * 180 + go * 260, o: k > 0 && go < 1 ? 1 - sink : 0 })
        put(`spud-shadow#${i}`, rest[0], rest[1] + 34 * hs, { s: 0.8 * hs, o: k >= 1 && go <= 0 ? 1 : k * (go > 0 ? 0 : 1) })
      }
      // raw ones fly from the basket to the hand
      for (let i = 0; i < BY_HAND - 1; i++) {
        const k = range(t, taken[i], taken[i] + 0.16 * HAND)
        put(`spud#next${i}`, ...arc(k, from, hold, 90), { s: mix(bs, hs, k), r: 300 * k, o: k > 0 && k < 1 ? 1 : 0 })
      }
      // and through the machine: funnel, window, chute, pot
      for (let i = 0; i < BY_MACHINE; i++) {
        const t0 = taken[BY_HAND - 1 + i]
        const hop = range(t, t0, t0 + 0.3)
        const spin = range(t, t0 + 0.34, t0 + 0.72)
        const out = range(t, t0 + 0.72, t0 + 0.88)
        const fall = range(t, t0 + 0.88, t0 + 1.12)
        const spud = mk * 0.92
        const mouth = inMachine(219, 24)
        const a = arc(hop, from, mouth, tall ? 90 : 130)
        const gulp = range(hop, 0.88, 1)
        put(`spud#fly${i}`, a[0], a[1], { s: mix(bs, spud, hop), r: 330 * hop * (1 - gulp), o: hop > 0 && hop < 1 ? 1 : 0, clip: gulp ? `inset(0 0 ${(gulp * 100).toFixed(0)}% 0)` : '' })
        const w = inMachine(mix(217, 226, spin) + 20 * Math.sin(spin * 9), mix(150, 250, ease(spin, 0, 0.35)) + 9 * Math.sin(spin * 21))
        const seen = spin > 0 && spin < 1
        put(`spud#in${i}`, ...w, { s: spud, r: spin * 760, o: seen ? 1 : 0 })
        put(`spud-peeled#in${i}`, ...w, { s: spud, r: spin * 760, o: seen ? ease(spin, 0.3, 0.8) : 0 })
        const c0 = inMachine(392, 254)
        const c1 = inMachine(478, 296)
        const p = fall > 0 ? arc(fall, c1, inPotAt, tall ? 26 : 34) : [mix(c0[0], c1[0], out), mix(c0[1], c1[1], out)]
        put(`spud-peeled#out${i}`, ...p, { s: mix(spud * 0.86, ps * 0.9, fall), r: out * 160 + fall * 200, o: out > 0 && fall < 1 ? range(out, 0, 0.2) * (1 - range(fall, 0.92, 1)) : 0 })
        // its peel comes out of the drawer
        const k = range(t, t0 + 0.5, t0 + 0.8)
        const d0 = inMachine(133, 396)
        const d1 = inMachine(120 + ((i * 31) % 40), 470)
        put(`peel-b#${i}`, mix(d0[0], d1[0], k), mix(d0[1], d1[1], k * k), { s: mk * (0.4 + 0.5 * k), r: 160 * k + i * 40, o: k > 0 ? 1 : 0 })
      }
    }

    for (const n of ['done', 'out']) for (let i = 0; i < (n === 'done' ? BY_HAND : BY_MACHINE); i++) if (!working) hide(`spud-peeled#${n}${i}`)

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

    // ---- the lid
    const lid = ease(t, 29.9, 30.35)
    const open = ease(t, 31.75, 32.2)
    const rim = inPot(230, 92)
    put('lid', rim[0] + (1 - lid) * 560 - open * 330, rim[1] + 24 * ps - Math.sin(lid * PI) * 130 - (1 - lid) * 260 - open * 210 - Math.abs(rattle) * 9, {
      s: ps * 0.93,
      r: (1 - lid) * 24 - open * 38 + rattle * 2.6,
      o: lid > 0 ? 1 : 0,
    })
    L.mouth = [L.cx + rim[0] * L.u, L.by + rim[1] * L.u]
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

  function light(t) {
    const k = (t - 0.5) / (cue.clear - 0.8)
    const { d, away, blur, alpha } = lightAt(k)
    const { x, y, w, h, restW, restX, restY } = L.light
    const el = els.light
    const a = smooth(away)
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

  function render(raw) {
    let t = raw
    if (reduced.matches) {
      if (raw < cue.covered - 0.6) for (const [from, pose] of stills) if (raw >= from) t = pose
      if (raw >= cue.covered - 0.6) t = cue.end + 1
    }
    load(raw)
    light(t)
    const stage = root.querySelector('.kitchen-stage')
    const on = t < cue.covered + 0.25
    show(stage, on)
    root.toggleAttribute('data-closing', !on)
    // these stay reachable by keyboard, so they do not hide with the stage
    css(els.projects, 'opacity', cardsOn(t) ? '1' : '0')
    css(els.projects, 'pointerEvents', t > 26.05 && t < 28.7 ? 'auto' : 'none')
    root.toggleAttribute('data-clear', t > cue.clear + 1.5)
    if (on) {
      const camY = about(t)
      cooking(t, camY)
      kitchen(t)
    }
    smoke(t)
    shown = t
  }

  // ---- scroll -------------------------------------------------------------
  let target = 0
  let now = null
  const position = () => cue.join - (talk.parentElement.getBoundingClientRect().top - L.menu) / L.beat
  let last = 0
  function tick(time) {
    frame = 0
    // follow the wheel closely, but take the corners off its steps: the same
    // pace whatever the screen's frame rate
    const follow = 1 - Math.exp(-Math.min(100, last ? time - last : 16) / 46)
    last = time
    const gap = target - now
    now = Math.abs(gap) < 0.002 || Math.abs(gap) > 2.5 || reduced.matches ? target : now + gap * follow
    render(now)
    if (now !== target) frame = requestAnimationFrame(tick)
    else last = 0
  }
  function onScroll() {
    if (!line) return
    target = position()
    if (now === null) now = target
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function redraw() {
    if (shown !== null) render(now)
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
    measure()
    L.menu = parseFloat(getComputedStyle(talk).top) || 0
    target = now = position()
    render(now)
  }
  layout()
  loadTiles()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  reduced.addEventListener('change', layout)
  let ran = run.offsetHeight
  const watch = new ResizeObserver(() => {
    if (run.offsetHeight !== ran) layout()
    ran = run.offsetHeight
  })
  watch.observe(run)

  return {
    layout,
    // for keyboard users: bring the projects on stage when one takes focus
    showProjects() {
      if (!line || (now > 26.05 && now < 28.7)) return
      window.scrollBy({ top: (27 - position()) * L.beat, behavior: 'instant' })
    },
    destroy() {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      reduced.removeEventListener('change', layout)
      watch.disconnect()
    },
  }
}
