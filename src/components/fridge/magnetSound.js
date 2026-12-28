import { output } from '../kitchen/sound'

// The sounds of a magnet: let go, slid along the door, stuck on again. They
// follow the speaker in the menu, and are fetched only once that is on.
const names = ['lift', 'slide', 'stick']
const buffers = {}
const LEAD = 0.15 // the loop's spare ends, see tools/kitchen-sounds/make.py

export function loadMagnetSounds() {
  const out = output()
  if (!out) return
  names.forEach(async (name) => {
    if (buffers[name]) return
    buffers[name] = 'coming'
    try {
      const answer = await fetch(`/sound/fridge-${name}.mp3`)
      if (!answer.ok) throw new Error(answer.status)
      buffers[name] = await out.ctx.decodeAudioData(await answer.arrayBuffer())
    } catch {
      delete buffers[name]
    }
  })
}

export function playMagnet(name, { level = 1, rate = 1, loop = false } = {}) {
  const out = output()
  const buffer = buffers[name]
  if (!out || !buffer || buffer === 'coming') return null
  const { ctx, master } = out
  const source = ctx.createBufferSource()
  const gain = ctx.createGain()
  source.buffer = buffer
  source.playbackRate.value = rate
  gain.gain.value = level
  if (loop) {
    source.loop = true
    source.loopStart = LEAD
    source.loopEnd = buffer.duration - LEAD
  }
  source.connect(gain).connect(master)
  source.start(0, loop ? LEAD : 0)
  return {
    level: (value) => gain.gain.setTargetAtTime(value, ctx.currentTime, 0.05),
    stop() {
      gain.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
      source.stop(ctx.currentTime + 0.2)
    },
  }
}
