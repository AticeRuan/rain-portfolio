import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createPushes, nextStop } from '../src/components/kitchen/glide.js'
import { createCues, effects, pencilPush } from '../src/components/kitchen/soundCues.js'
import { createLight } from '../src/components/kitchen/light.js'
import { COUNT, strand } from '../src/components/kitchen/noodle.js'
import { actAt, acts, cue, holds, length, playAt, scrollAt, scrollFor, stills, stops, storyAt } from '../src/components/kitchen/timeline.js'

const pose = (gather, untangle, coil) =>
  strand({ gather, untangle, coil, half: 480, from: [0, -900], to: [0, -112] })
const span = (points, axis) => {
  const all = points.map((p) => p[axis])
  return Math.max(...all) - Math.min(...all)
}

test('the strand is one piece from the red line to the nest', () => {
  for (const at of [[0, 0, 0], [0.5, 0, 0], [1, 0, 0], [1, 0.5, 0], [1, 1, 0], [1, 1, 0.5], [1, 1, 1]]) {
    const points = pose(...at)
    assert.equal(points.length, COUNT + 1)
    assert.ok(points.flat().every(Number.isFinite), `finite at ${at}`)
  }
})

test('untangled it is one long, nearly level strand; coiled it is a raised nest', () => {
  const long = pose(1, 1, 0)
  assert.ok(span(long, 0) > 900 && span(long, 1) < 120)
  const nest = pose(1, 1, 1)
  assert.ok(span(nest, 0) < 300)
  assert.ok(span(nest, 1) > 90, 'it has height, not a flat coil')
})

test('the light goes by the clock: still at the opening, then without a jump', () => {
  const light = createLight(14, 8)
  const numbers = () => light.look().d.match(/-?[\d.]+/g).map(Number)
  const window = light.look().d
  assert.equal(light.step(60, false), Infinity)
  assert.equal(light.look().d, window, 'it stands still until somebody sets off')
  let before = numbers()
  const run = (seconds, away) => {
    let moved = 0
    for (let i = 0; i < seconds * 30; i++) {
      light.step(1 / 30, away)
      const now = numbers()
      assert.equal(now.length, before.length)
      assert.ok(now.every((v, n) => Math.abs(v - before[n]) < 6), `jump at ${(i / 30).toFixed(2)}`)
      if (now.some((v, n) => v !== before[n])) moved++
      before = now
    }
    return moved / 30
  }
  assert.equal(light.step(0, true), 0, 'a first frame without time does not stop it')
  assert.ok(run(2, true) > 1.5, 'it sets off at once')
  assert.ok(run(5.9, true) > 5)
  assert.ok(run(0.5, true) < 0.5)
  assert.equal(run(12, true), 0, 'and rests on the shape')
  assert.ok(light.step(1.7, true) === 0 && light.look().away === 1)
  assert.ok(numbers().every((v, n) => Math.abs(v - before[n]) < 6), 'waking up is no jump either')
  before = numbers()
  run(156, true)
  assert.notEqual(light.look().d, window)
  while (!light.step(0, true) === false) light.step(0.5, true) // and in the middle of a change
  run(5, false)
  assert.equal(light.look().d, window, 'back at the opening it is the window again')
  assert.equal(light.look().away, 0)
  run(3, true)
  run(3, false)
  assert.equal(light.look().d, window, 'also when it had only just left')
})

test('the running order matches the lengths in kitchen.css', () => {
  const css = readFileSync(new URL('../src/components/kitchen/kitchen.css', import.meta.url), 'utf8')
  const beats = [...css.matchAll(/calc\(var\(--beat\) \* ([\d.]+)\)/g)].map((m) => +m[1])
  assert.ok(Math.abs(beats[0] - length) < 1e-6)
  assert.ok(Math.abs(beats[1] - (cue.end - cue.join)) < 1e-6)
  let before = -1
  for (let beat = 0; beat < length + 3; beat += 0.05) {
    const story = storyAt(beat)
    assert.ok(story >= before, 'scrolling on never runs the story back')
    if (!holds.some(([from, to]) => from === to && Math.abs(story - from) < 1e-9)) assert.ok(Math.abs(scrollAt(story) - beat) < 1e-6)
    before = story
  }
  assert.ok(Math.abs(storyAt(length + 1) - cue.join) < 1e-6)
  const order = Object.values(cue)
  assert.deepEqual(order, [...order].sort((a, b) => a - b))
  assert.ok(cue.covered < cue.join, 'the closing screen arrives behind full smoke')
  stills.forEach(([from, pose], i) => {
    assert.ok(i === 0 || from > stills[i - 1][0])
    assert.ok(pose < cue.covered)
  })
})

test('a glide knows its stops and tells one push from the next', () => {
  assert.deepEqual(stops, [...stops].sort((a, b) => a - b))
  stops.forEach((stop, i) => {
    assert.ok(Math.abs(playAt(scrollFor(stop)) - stop) < 1e-6)
    assert.equal(nextStop(stops, stop, 1), stops[i + 1] ?? null)
    assert.equal(nextStop(stops, stop, -1), stops[i - 1] ?? null)
  })
  const count = (events) => {
    const push = createPushes()
    return events.map(([delta, time]) => push(delta, time)).filter(Boolean)
  }
  const swipe = (from) => Array.from({ length: 70 }, (_, i) => [i < 8 ? 6 + 9 * i : 70 * 0.94 ** (i - 7), from + i * 12])
  assert.deepEqual(count(swipe(0)), [1], 'the tail of a swipe is not another push')
  assert.deepEqual(count([...swipe(0).slice(0, 50), ...swipe(600)]), [1, 1], 'a second swipe during the tail is')
  assert.deepEqual(count([[100, 0], [100, 300], [-100, 350]]), [1, 1, -1])
})

test('sounds keep up with the story and never pile up', () => {
  // scroll from a to b at some speed, and note what is played
  const pass = (cues, a, b, speed, clock) => {
    const heard = []
    const dt = 1 / 60
    const n = Math.ceil(Math.abs(b - a) / speed / dt)
    for (let i = 0; i <= n; i++) {
      const { play } = cues(a + ((b - a) * i) / n, (clock.now += dt), dt)
      if (play) heard.push(play)
    }
    const { play } = cues(b, (clock.now += dt), 0, true)
    return play ? [...heard, play] : heard
  }
  const all = effects.map(([name]) => name)
  assert.deepEqual(pass(createCues(), 11, 34, 1.2, { now: 0 }), all, 'at reading pace every one, once')
  assert.deepEqual(pass(createCues(), 11, 30, 12, { now: 0 }), [], 'rushing past: silence')
  assert.deepEqual(pass(createCues(), 5, 13.6, 12, { now: 0 }), ['plop'], 'rushing in: only where it stops')
  assert.deepEqual(pass(createCues(), 34, 11, 1.2, { now: 0 }), [], 'backwards: silence')
  const cues = createCues()
  const clock = { now: 0 }
  assert.deepEqual(pass(cues, 12, 13, 1, clock), ['plop'])
  pass(cues, 13, 12.4, 2, clock)
  assert.deepEqual(pass(cues, 12.4, 13, 2, clock), [], 'back and forth: not again at once')
})

test('the pencil is heard only while the red line grows', () => {
  const cues = createCues()
  cues(3, 0, 0, true)
  assert.equal(cues(3.02, 0.016, 0.016).pencil, true)
  assert.equal(cues(3.02, 0.032, 0.016).pencil, false)
  assert.equal(cues(3, 0.048, 0.016).pencil, false)
  cues(11, 1, 0, true)
  assert.equal(cues(11.02, 1.016, 0.016).pencil, false)
})

test('only a push forward through the red line is a pencil stroke', () => {
  assert.equal(pencilPush(1, 2, 1), true)
  assert.equal(pencilPush(2, 1, -1), false)
  assert.equal(pencilPush(12, 14, 1), false)
})

test('one pencil per accepted push, no overlapping short effects, one soundtrack for the site', async () => {
  const started = []
  const fetched = []
  let clock = 0
  class AudioMock {
    get currentTime() { return clock }
    get destination() { return {} }
    resume() { return Promise.resolve() }
    suspend() { return Promise.resolve() }
    createDynamicsCompressor() {
      const node = { connect: (to) => to }
      for (const name of ['threshold', 'knee', 'ratio', 'attack', 'release']) node[name] = {}
      return node
    }
    createGain() {
      return {
        gain: {
          value: 0, targets: [],
          setValueAtTime(v) { this.value = v },
          linearRampToValueAtTime(v) { this.value = v },
          cancelScheduledValues() {},
          setTargetAtTime(v) { this.value = v; this.targets.push(v) },
        },
        connect() { return this },
      }
    }
    createBufferSource() {
      return {
        playbackRate: { value: 1 },
        connect(gain) { this.gain = gain; return gain },
        start() { started.push(this) },
        stop() { assert.ok(!this.stopped); this.stopped = true },
      }
    }
    async decodeAudioData(name) {
      return { name, duration: name.includes('pencil') ? 0.6 : name.includes('soup') ? 1.5 : name.includes('pour') ? 2.7 : name.includes('whoosh') ? 1.5 : 73 }
    }
  }
  const oldFetch = globalThis.fetch
  globalThis.window = { AudioContext: AudioMock }
  globalThis.document = { hidden: false, addEventListener() {}, removeEventListener() {} }
  globalThis.fetch = async (url) => {
    fetched.push(url)
    return { ok: true, arrayBuffer: async () => url }
  }
  const { createSound, pauseForRoom, toggle, whoosh } = await import('../src/components/kitchen/sound.js')
  const sound = createSound()
  const count = (part) => started.filter((x) => x.buffer.name.includes(part)).length
  try {
    sound.push(1, 2, 1)
    assert.equal(started.length, 0, 'nothing until the visitor opts in')
    toggle()
    await new Promise(setImmediate)
    sound.rest(1)
    assert.equal(count('ukulele'), 1)
    sound.push(1, 2, 1)
    clock = 0.2
    sound.push(2, 3, 1)
    assert.equal(count('pencil'), 1, 'fast push is ignored')
    clock = 1
    sound.push(2, 1, -1)
    assert.equal(count('pencil'), 1)
    sound.push(2, 3, 1)
    assert.equal(count('pencil'), 2)
    sound.move(3.05, 0.016)
    sound.move(3.10, 0.016)
    assert.equal(count('pencil'), 2, 'glide frames do not restart pencil')
    clock = 3
    sound.rest(30.3)
    sound.move(30.5, 0.3)
    assert.equal(count('soup'), 1)
    sound.rest(31)
    assert.equal(count('soup'), 1)
    clock = 5
    sound.rest(cue.clear)
    assert.equal(count('pour'), 1, 'the tea is poured as it appears')
    clock = 20
    sound.rest(cue.clear)
    assert.equal(count('pour'), 1, 'not again so soon')
    for (clock = 26; clock < 200; clock += 1) sound.rest(cue.clear)
    assert.equal(count('pour'), 4, 'now and then, three more times')
    whoosh()
    whoosh()
    assert.equal(count('whoosh'), 1, 'two scene changes at once: one sound')
    pauseForRoom(true)
    sound.push(1, 2, 1)
    assert.equal(count('pencil'), 2, 'the story is silent behind the room')
    sound.destroy()
    pauseForRoom(false)
    const music = started.filter((x) => x.buffer.name.includes('ukulele'))
    assert.equal(music.length, 1, 'same recording; no restart')
    assert.ok(!music[0].stopped, 'and it goes on after leaving the page')
  } finally {
    toggle()
    globalThis.fetch = oldFetch
    delete globalThis.window
    delete globalThis.document
  }
})

test('the acts follow one another, and each dot shows a picture of its own act', () => {
  assert.equal(actAt(-5), -1)
  assert.equal(actAt(27), 1, 'the projects are part of how I work')
  assert.equal(actAt(31.6), 1, 'and so is curiosity')
  assert.equal(actAt(cue.end), 2)
  acts.forEach(({ from, at }, i) => {
    if (i) assert.ok(from > acts[i - 1].from)
    assert.equal(actAt(at), i)
// how I work starts with the tangle still whole, one push before it is undone
    if (i === 1) assert.ok(at < 9.75 && nextStop(stops, playAt(scrollAt(at)), 1) === 10.85)
  })
})

test('every sound that is asked for has its file', async () => {
  const { readdirSync, existsSync } = await import('node:fs')
  const src = new URL('../src/', import.meta.url)
  const code = readdirSync(src, { recursive: true }).filter((f) => /\.jsx?$/.test(f)).map((f) => readFileSync(new URL(f, src), 'utf8')).join('\n')
  const listed = [...readFileSync(new URL('components/kitchen/effects.js', src), 'utf8').split(']')[0].matchAll(/'([a-z-]+)',/g)].map((m) => m[1])
  assert.ok(listed.length > 20)
  for (const name of listed) assert.ok(existsSync(new URL(`../public/sound/page-${name}.mp3`, import.meta.url)), name)
  for (const [, name] of code.matchAll(/(?:\bplay\(|\bentrance\(|data-sound=)['"]([a-z-]+)['"]/g)) assert.ok(listed.includes(name), name)
})
