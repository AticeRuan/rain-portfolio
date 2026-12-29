import { heard, makeRoom, output, subscribe, whooshOver } from './sound.js'

// The small sounds of every page: coming in, and what is touched there. They
// follow the speaker, like all the site's sound, and are fetched once it is on.
// tools/page-sounds/make.py computes them, each as loud as it should be.
//
// Anything pressed (a link or a button) taps like paper by itself. To give it
// another sound, or none because its own code plays one:
//   <button data-sound="say">   <button data-sound="">
const names = [
  'tap', 'say', 'collect', 'all-found',
  'enter-home', 'enter-room', 'enter-fridge', 'enter-pantry', 'enter-coffee',
  'book-open', 'page-turn', 'page-riffle',
  'open-can', 'open-bag', 'open-box', 'put-back', 'shelves', 'cupboard',
  'letter-out', 'letter-in', 'seal', 'letter-off', 'kiwi-drop', 'chirp', 'scribble',
  'cup-up', 'cup-down', 'tea', 'milk',
]
const LEVEL = 1 // all of these sounds together, but for the chime: 0.7 is a clear step softer
const AT_ONCE = 5 // no more than this many together, however fast the clicks
const buffers = {}
let sounding = []
const last = {} // when each was last started

function load() {
  const out = output()
  if (!out) return
  names.forEach(async (name) => {
    if (buffers[name]) return
    buffers[name] = 'coming'
    try {
      const answer = await fetch(`/sound/page-${name}.mp3`)
      if (!answer.ok) throw new Error(answer.status)
      buffers[name] = await out.ctx.decodeAudioData(await answer.arrayBuffer())
    } catch {
      delete buffers[name]
    }
  })
}

// `after`: seconds from now. `gap`: how soon the same sound may come again; it
// then takes the place of the one before, so nothing piles up. `over`: it sounds
// together with the music, in tune with it and without making it step back.
export function play(name, { rate = 1, level = 1, after = 0, gap, over = false } = {}) {
  const buffer = buffers[name]
  if (!heard() || typeof buffer !== 'object') return null
  gap ??= Math.min(0.3, buffer.duration * 0.6)
  const { ctx, master } = output()
  const start = ctx.currentTime + after
  sounding = sounding.filter((s) => s.ends > ctx.currentTime)
  if (start - last[name] < gap) return null
  const before = sounding.find((s) => s.name === name)
  if (!before && sounding.length >= AT_ONCE) return null
  before?.stop()
  sounding = sounding.filter((s) => s !== before)
  last[name] = start
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffer
  // never exactly the same twice
  source.playbackRate.value = rate * (over ? 1 : 0.97 + Math.random() * 0.06)
  gain.gain.value = over ? level : level * LEVEL
  source.connect(gain).connect(master)
  source.start(start)
  const one = {
    name,
    ends: start + buffer.duration / source.playbackRate.value,
    stop(time = 0.06) {
      const now = ctx.currentTime
      one.ends = now
      gain.gain.setTargetAtTime(0, now, time / 3)
      source.stop(now + time)
    },
  }
  sounding.push(one)
  if (!after && !over && buffer.duration > 0.45) makeRoom(buffer.duration - 0.1)
  return one
}

// ---- coming in. The page is there when the steam starts to lift, and its
// sound comes as the steam's own fades. Returns how to call it off.
let arriving = null
export function entrance(name) {
  arriving?.stop()
  if (!heard()) return () => {}
  const from = performance.now()
  const wait = { stop: () => clearInterval(timer) }
  const timer = setInterval(() => {
    const waited = performance.now() - from
    if (waited > 6000) return wait.stop()
    const steam = document.querySelector('.room-steam')
    if (steam ? !('lifting' in steam.dataset) : waited < 500) return
    if (whooshOver() > 0.5 || buffers[name] === 'coming') return
    wait.stop()
    const sound = play(name)
    if (sound) wait.stop = () => sound.ends > output()?.ctx.currentTime && sound.stop(0.25)
  }, 40)
  arriving = wait
  return () => wait.stop()
}
// The next steam rises: whoever goes on at once does not hear the last page.
export const leave = () => arriving?.stop()

// ---- what is pressed
if (typeof window !== 'undefined') {
  subscribe(load)
  // Which sound is settled before the page's own handlers change the page. It
  // comes after them: something dragged, not pressed, never gets that far.
  let name = ''
  window.addEventListener('click', ({ target }) => {
    const pressed = target.closest?.('a[href],button,[role="button"]')
    name = pressed ? (pressed.closest('[data-sound]')?.dataset.sound ?? 'tap') : ''
  }, true)
  window.addEventListener('click', () => name && play(name))
}
