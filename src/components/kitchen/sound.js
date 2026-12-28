import { createCues } from './soundCues.js'

// The sounds of the home page. They are off until the visitor turns them on
// (browsers allow no sound before a click), and nothing is fetched until then.
// tools/kitchen-sounds/make.py makes the files.
const LEAD = 0.15 // seconds of itself a loop carries on both sides
const many = (name, n) => Array.from({ length: n }, (_, i) => `${name}-${i}`)
const files = [...many('pencil', 6), ...many('peel', 3), ...many('pop', 3), 'plop', 'sprinkle', 'steam', 'motor', 'simmer', 'ukulele']
const loudness = { pencil: 0.55, peel: 0.62, pop: 0.6, plop: 0.95, sprinkle: 0.68, steam: 0.6, motor: 0.2, simmer: 0.65, ukulele: 0.55 }
// seconds to come in, and to go
const loops = { motor: [0.12, 0.2], simmer: [0.6, 0.5], ukulele: [1.6, 0.6] }

let ctx = null
let master = null
let on = false
const buffers = {}
const listeners = new Set()
const between = (a, b) => a + Math.random() * (b - a)

export const isOn = () => on
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function start() {
  if (ctx) return
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0
  master.connect(ctx.destination)
}
// a file that could not be fetched is tried again the next time
function fetchAll() {
  files.forEach(async (name) => {
    if (buffers[name]) return
    buffers[name] = 'coming'
    try {
      const answer = await fetch(`/sound/${name}.mp3`)
      if (!answer.ok) throw new Error(answer.status)
      buffers[name] = await ctx.decodeAudioData(await answer.arrayBuffer())
    } catch {
      delete buffers[name]
    }
  })
}

export function toggle() {
  on = !on
  if (on) {
    start()
    ctx.resume()
    fetchAll()
  }
  if (ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.04)
  }
  listeners.forEach((listener) => listener())
}

const ready = (name) => typeof buffers[name] === 'object'
function sounding(name, { loop = false, rate = 1, level = 1, fadeIn = 0 } = {}) {
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffers[name]
  source.playbackRate.value = rate
  const full = loudness[name.split('-')[0]] * level
  gain.gain.setValueAtTime(fadeIn ? 0 : full, ctx.currentTime)
  if (fadeIn) gain.gain.linearRampToValueAtTime(full, ctx.currentTime + fadeIn)
  source.connect(gain).connect(master)
  if (loop) {
    source.loop = true
    source.loopStart = LEAD
    source.loopEnd = source.buffer.duration - LEAD
    source.start(0, LEAD)
  } else source.start()
  return {
    ends: ctx.currentTime + source.buffer.duration / rate,
    stop(time) {
      gain.gain.cancelScheduledValues(ctx.currentTime)
      gain.gain.setTargetAtTime(0, ctx.currentTime, time / 3)
      source.stop(ctx.currentTime + time * 1.5)
    },
  }
}

// One page's worth of sound: the director tells it where the story is.
export function createSound() {
  const cues = createCues()
  const running = {}
  let effect = null // only ever one short sound at a time
  let last = ''
  let next = 0 // when the pencil comes down again
  let strokes = 0
  let place = 0

  function one(name, options) {
    effect?.stop(0.05)
    effect = sounding(name, options)
  }
  const pick = (name, n) => {
    let choice
    do choice = `${name}-${Math.floor(Math.random() * n)}`
    while (choice === last)
    last = choice
    return choice
  }
  function stroke() {
    const name = pick('pencil', 6)
    if (!ready(name)) return
    one(name, { rate: between(0.88, 1.12), level: between(0.65, 1) })
    // a few strokes, then the hand lifts for a moment
    strokes = strokes ? strokes - 1 : Math.floor(between(2, 5))
    next = effect.ends + (strokes ? between(0.05, 0.16) : between(0.3, 0.55))
  }
  function follow({ play, pencil, ...wanted }) {
    if (!on || document.hidden) return hush()
    const file = play === 'peel' ? pick('peel', 3) : play
    if (file && ready(file)) {
      one(file, { rate: file.startsWith('pop') ? 1 : between(0.95, 1.05) })
      next = 0
    } else if (pencil) {
      if (ctx.currentTime >= next) stroke()
    } else if (next) {
      if (ctx.currentTime < effect.ends) effect.stop(0.12)
      next = strokes = 0
    }
    for (const name of Object.keys(loops)) {
      if (wanted[name] && !running[name] && ready(name)) running[name] = sounding(name, { loop: true, fadeIn: loops[name][0] })
      if (!wanted[name] && running[name]) {
        running[name].stop(loops[name][1])
        delete running[name]
      }
    }
  }
  function hush() {
    effect?.stop(0.05)
    effect = null
    next = strokes = 0
    for (const name of Object.keys(running)) {
      running[name].stop(0.15)
      delete running[name]
    }
  }

  const now = () => performance.now() / 1000
  let greet = false // one stroke of the pencil answers the click
  const stand = () => {
    follow(cues(place, now(), 0, true))
    if (greet && files.every(ready)) {
      greet = false
      if (!effect) stroke()
      next = 0
    }
  }
  // while the page stands still nothing else would start a loop whose file has
  // only just arrived, or stop one when the visitor looks at another tab
  const watch = setInterval(() => on && resting && stand(), 250)
  let resting = true
  const change = () => {
    if (!on || document.hidden) return hush()
    ctx.resume() // a phone may have stopped it meanwhile
    stand()
  }
  const unsubscribe = subscribe(() => {
    greet = on
    change()
  })
  document.addEventListener('visibilitychange', change)

  return {
    move(t, dt) {
      place = t
      resting = false
      follow(cues(t, now(), dt))
    },
    rest(t) {
      place = t
      resting = true
      stand()
    },
    // the end of the red line turns into an arrow
    arrow() {
      if (on && !document.hidden) {
        stroke()
        next = 0
      }
    },
    destroy() {
      hush()
      clearInterval(watch)
      unsubscribe()
      document.removeEventListener('visibilitychange', change)
    },
  }
}
