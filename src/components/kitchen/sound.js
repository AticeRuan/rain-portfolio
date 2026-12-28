import { createCues, musicLevel, pencilPush } from './soundCues.js'

// The sound switch is shared by the home page and the menu. Nothing is fetched
// or played until a visitor deliberately turns sound on.
const assets = {
  pencil: 'kitchen-pencil',
  peel: 'kitchen-peel',
  pop: 'kitchen-pop',
  plop: 'plop',
  sprinkle: 'kitchen-sprinkle',
  motor: 'kitchen-motor',
  simmer: 'kitchen-soup-1.5s',
  music: 'rains-ukulele-strumming',
}
const loudness = { pencil: 0.65, peel: 0.68, pop: 0.6, plop: 0.8, sprinkle: 0.7, motor: 0.27, simmer: 0.85, music: 1 }
let ctx = null
let master = null
let on = false
let roomPaused = false
const buffers = {}
const listeners = new Set()
const between = (a, b) => a + Math.random() * (b - a)
const ready = (name) => typeof buffers[name] === 'object'

export const isOn = () => on
// Where another page's sounds go: nowhere while the speaker is off.
export const output = () => (on && ctx ? { ctx, master } : null)
// Exploring the room pauses the story without changing the visitor’s sound preference.
export function pauseForRoom(value) {
  roomPaused = value
  listeners.forEach(listener => listener())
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
  master.connect(ctx.destination)
}

function fetchAll() {
  Object.entries(assets).forEach(async ([name, path]) => {
    if (buffers[name]) return
    buffers[name] = 'coming'
    try {
      const answer = await fetch(`/sound/${path}.mp3`)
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
    ctx.resume().catch(() => {})
    fetchAll()
  }
  if (ctx) {
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.04)
  }
  listeners.forEach((listener) => listener())
}

// A source owns its gain and can be stopped only once. Loop offsets include
// the full recording; the short effects were exported with tiny edge fades.
function sounding(name, { loop = false, rate = 1, level = 1, fadeIn = 0 } = {}) {
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffers[name]
  source.playbackRate.value = rate
  let target = loudness[name] * level
  let stopped = false
  gain.gain.setValueAtTime(fadeIn ? 0 : target, ctx.currentTime)
  if (fadeIn) gain.gain.linearRampToValueAtTime(target, ctx.currentTime + fadeIn)
  source.connect(gain).connect(master)
  source.loop = loop
  source.start()
  return {
    ends: loop ? Infinity : ctx.currentTime + source.buffer.duration / rate,
    level(value, seconds = 0.18) {
      if (stopped || Math.abs(value - target) < 0.003) return
      target = value
      gain.gain.cancelScheduledValues(ctx.currentTime)
      gain.gain.setTargetAtTime(target, ctx.currentTime, seconds)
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
  let music = null
  let motor = null
  let effect = null
  let place = 0
  let resting = true
  let lastNativeMotion = -Infinity
  const now = () => performance.now() / 1000
  const audible = () => on && !roomPaused && !document.hidden && ctx
  const busy = () => effect && ctx.currentTime < effect.ends

  // Do not interrupt, queue or overlap a short sound. Fast scrolls simply
  // skip any additional requested effects until the current clip ends.
  function one(name, options) {
    if (!audible() || busy() || motor || !ready(name)) return false
    effect = sounding(name, options)
    return true
  }
  function stroke() {
    return one('pencil', { rate: between(0.91, 1.09), level: between(0.9, 1) })
  }

  function follow({ play, pencil, motor: wantsMotor }, native = false) {
    if (!audible()) return hush()
    if (!wantsMotor && motor) { motor.stop(); motor = null }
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
    }
    if (ready('music')) {
      const level = musicLevel(place) * (busy() || motor ? 0.6 : 1)
      if (!music) music = sounding('music', { loop: true, level, fadeIn: 0.7 })
      else music.level(level)
    }
  }
  function hush() {
    if (effect && ctx.currentTime < effect.ends) effect.stop()
    effect = null
    motor?.stop()
    motor = null
    music?.stop()
    music = null
    lastNativeMotion = -Infinity
  }

  const stand = () => follow(cues(place, now(), 0, true))
  // Also update while stationary: the file could arrive late, or the effect
  // may finish and the background music should recover from ducking.
  const watch = setInterval(() => { if (on && resting) stand() }, 100)
  const change = () => {
    if (!audible()) return hush()
    ctx.resume().catch(() => {})
    stand()
  }
  const unsubscribe = subscribe(change)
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
      hush()
      clearInterval(watch)
      unsubscribe()
      document.removeEventListener('visibilitychange', change)
    },
  }
}
