import { createCues, pencilPush } from './soundCues.js'
import { cue } from './timeline.js'

// The site's sound. One switch, the speaker in the menu, holds for every page.
// Nothing is fetched or played until a visitor deliberately turns it on. Then
// the music goes on from page to page without starting again, scenes change
// with a breath of steam, and the home page's story adds its own short sounds.
const assets = {
  music: 'rains-ukulele-strumming',
  'music-found': 'brainstorming', // once every doodle is in the bag
  whoosh: 'steam-whoosh',
  pencil: 'kitchen-pencil',
  peel: 'kitchen-peel',
  pop: 'kitchen-pop',
  plop: 'plop',
  sprinkle: 'kitchen-sprinkle',
  motor: 'kitchen-motor',
  simmer: 'kitchen-soup-1.5s',
  pour: 'tea-pour',
}
const everywhere = ['music', 'music-found', 'whoosh']
const story = Object.keys(assets).filter((name) => !everywhere.includes(name))
// Set by measurement, not by ear: the loudest tenth of a second of each short
// sound comes out equal (about -16 LUFS). What lasts longer is softer: the
// motor, and much softer the pouring and the steam. The music keeps one level throughout.
const loudness = { music: 0.25, 'music-found': 0.33, whoosh: 0.27, pencil: 1.26, peel: 0.86, pop: 1, plop: 1.22, sprinkle: 0.84, motor: 0.76, simmer: 2.7, pour: 0.21 }
const FULL = 0.77 // a browser's limiter adds 2.3 dB of its own; this takes it off again
const UNDER = 0.7 // the music makes this much room while something else sounds
const POUR_AGAIN = 20 // seconds between two pourings, for whoever stays at the tea
const POURS = 4
let ctx = null
let master = null
let tune = null
let song = 'music'
let next = null // a song that may be wanted soon
let on = false
let roomPaused = false
let whooshEnds = 0
const buffers = {}
const listeners = new Set()
const between = (a, b) => a + Math.random() * (b - a)
const ready = (name) => typeof buffers[name] === 'object'
export const heard = () => on && ctx && !document.hidden

export const isOn = () => on
// Where another page's sounds go: nowhere while the speaker is off.
export const output = () => (on && ctx ? { ctx, master } : null)
// Exploring the room pauses the story's own sounds; the music goes on.
export function pauseForRoom(value) {
  roomPaused = value
  listeners.forEach((listener) => listener())
}
export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function start() {
  if (ctx) return
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  master = ctx.createGain()
  master.gain.value = 0
  // only for the rare moment when two loud sounds meet
  const limit = ctx.createDynamicsCompressor()
  limit.threshold.value = -4
  limit.knee.value = 0
  limit.ratio.value = 20
  limit.attack.value = 0.002
  limit.release.value = 0.15
  master.connect(limit).connect(ctx.destination)
  // standing still, the clock and the music keep their place
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) ctx.suspend().catch(() => {})
    else if (on) ctx.resume().catch(() => {})
  })
}

function load(names) {
  names.forEach(async (name) => {
    if (buffers[name]) return
    buffers[name] = 'coming'
    try {
      const answer = await fetch(`/sound/${assets[name]}.mp3`)
      if (!answer.ok) throw new Error(answer.status)
      buffers[name] = await ctx.decodeAudioData(await answer.arrayBuffer())
      if (name === song) tune ??= sounding(song, { loop: true, fadeIn: 0.7 })
    } catch {
      delete buffers[name]
    }
  })
}

export function toggle() {
  on = !on
  if (on) {
    start()
    ctx.resume().catch(() => {})
    load([song, 'whoosh', ...(next ? [next] : [])])
  }
  master.gain.cancelScheduledValues(ctx.currentTime)
  master.gain.setTargetAtTime(on ? FULL : 0, ctx.currentTime, 0.04)
  if (!on) setTimeout(() => on || ctx.suspend().catch(() => {}), 300)
  listeners.forEach((listener) => listener())
}

// From its first note again. With the sound off it stays silent, and will start
// there once it is turned on.
export function restartMusic() {
  if (!tune) return
  tune.stop(0.3)
  tune = sounding(song, { loop: true, fadeIn: 0.7 })
}

// Fetches a song ahead, so that it can start the moment it is wanted.
export function prepareMusic(name) {
  next = name
  if (on) load([name])
}

// Another tune from here on, on every page. It starts at once, while the one
// before fades out.
export function setMusic(name) {
  if (name === song) return
  song = name
  if (!ctx) return
  tune?.stop(0.9)
  tune = null
  if (ready(song)) tune = sounding(song, { loop: true, fadeIn: 0.1 })
  else if (on) load([song])
}

// The music steps back at once and returns after `seconds`.
export function makeRoom(seconds) {
  tune?.level(loudness[song] * UNDER, 0.06)
  if (seconds < Infinity) tune?.level(loudness[song], 0.35, seconds)
}

// seconds until the breath of steam is over
export const whooshOver = () => (ctx ? Math.max(0, whooshEnds - ctx.currentTime) : 0)

// The steam between two scenes: it swells while the steam rises and is loudest
// when the screen is covered. `low`: on the way back to the whole kitchen.
export function whoosh({ low = false } = {}) {
  if (!heard() || !ready('whoosh') || ctx.currentTime < whooshEnds) return
  whooshEnds = sounding('whoosh', { rate: low ? 0.88 : 1 }).ends
  makeRoom(whooshEnds - ctx.currentTime - 0.4)
}

// A source owns its gain and can be stopped only once. Loop offsets include
// the full recording; the short effects were exported with tiny edge fades.
function sounding(name, { loop = false, rate = 1, level = 1, fadeIn = 0 } = {}) {
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffers[name]
  source.playbackRate.value = rate
  const target = loudness[name] * level
  let stopped = false
  gain.gain.setValueAtTime(fadeIn ? 0 : target, ctx.currentTime)
  if (fadeIn) gain.gain.linearRampToValueAtTime(target, ctx.currentTime + fadeIn)
  source.connect(gain).connect(master)
  source.loop = loop
  source.start()
  return {
    ends: loop ? Infinity : ctx.currentTime + source.buffer.duration / rate,
    level(value, seconds = 0.18, later = 0) {
      if (stopped) return
      if (!later) gain.gain.cancelScheduledValues(ctx.currentTime)
      gain.gain.setTargetAtTime(value, ctx.currentTime + later, seconds)
    },
    stop(time = 0) {
      if (stopped) return
      stopped = true
      if (time > 0) {
        gain.gain.cancelScheduledValues(ctx.currentTime)
        gain.gain.setTargetAtTime(0, ctx.currentTime, time / 3)
        source.stop(ctx.currentTime + time)
      } else source.stop()
    },
  }
}

export function createSound() {
  const cues = createCues()
  let motor = null
  let effect = null
  let place = 0
  let poured = 0
  let nextPour = 0
  let resting = true
  let lastNativeMotion = -Infinity
  const now = () => performance.now() / 1000
  const audible = () => heard() && !roomPaused
  const busy = () => effect && ctx.currentTime < effect.ends

  // Do not interrupt, queue or overlap a short sound. Fast scrolls simply
  // skip any additional requested effects until the current clip ends.
  function one(name, options) {
    if (!audible() || busy() || motor || !ready(name)) return false
    effect = sounding(name, options)
    makeRoom(effect.ends - ctx.currentTime - 0.1)
    return true
  }
  function stroke() {
    return one('pencil', { rate: between(0.91, 1.09), level: between(0.9, 1) })
  }

  // Hot water into the cups as the last scene appears, and now and then again.
  function tea() {
    if (place < cue.smoke) poured = 0
    if (place < cue.clear - 0.2 || poured >= POURS || ctx.currentTime < nextPour) return
    if (!one('pour')) return
    poured += 1
    nextPour = ctx.currentTime + POUR_AGAIN
  }

  function follow({ play, pencil, motor: wantsMotor }, native = false) {
    if (!audible()) return hush()
    if (!wantsMotor && motor) {
      motor.stop(0.1)
      motor = null
      makeRoom(0)
    }
    if (play) {
      const name = play.startsWith('pop-') ? 'pop' : play
      one(name, { rate: name === 'peel' ? between(0.95, 1.05) : 1 })
    }
    // Desktop uses one accepted wheel push. Native touch and reduced-motion
    // scrolling get one stroke per separated burst, never per animation frame.
    if (native && pencil) {
      const time = now()
      if (time - lastNativeMotion > 0.18) stroke()
      lastNativeMotion = time
    }
    if (wantsMotor && !motor && !busy() && ready('motor')) {
      motor = sounding('motor', { loop: true, fadeIn: 0.08 })
      makeRoom(Infinity)
    }
    tea()
  }
  function hush() {
    if (effect && ctx.currentTime < effect.ends) effect.stop(0.15)
    effect = null
    if (motor) makeRoom(0)
    motor?.stop(0.1)
    motor = null
    lastNativeMotion = -Infinity
  }

  const stand = () => follow(cues(place, now(), 0, true))
  // Also while standing still: a file can arrive late, and the tea is poured again.
  const watch = setInterval(() => { if (on && resting) stand() }, 100)
  const change = () => {
    if (on) load(story)
    if (!audible()) return ctx && hush()
    stand()
  }
  const unsubscribe = subscribe(change)
  if (on) load(story) // sound was already on when this page came
  document.addEventListener('visibilitychange', change)

  return {
    push(from, to, way) {
      if (pencilPush(from, to, way)) stroke()
    },
    move(t, dt, native = false) {
      place = t
      resting = false
      follow(cues(t, now(), dt), native)
    },
    rest(t) {
      place = t
      resting = true
      stand()
    },
    destroy() {
      if (ctx) hush()
      clearInterval(watch)
      unsubscribe()
      document.removeEventListener('visibilitychange', change)
    },
  }
}
