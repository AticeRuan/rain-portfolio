import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createPushes, nextStop } from '../src/components/kitchen/glide.js'
import { createCues, effects } from '../src/components/kitchen/soundCues.js'
import { lightAt } from '../src/components/kitchen/light.js'
import { COUNT, strand } from '../src/components/kitchen/noodle.js'
import { cue, holds, length, playAt, scrollAt, scrollFor, stills, stops, storyAt } from '../src/components/kitchen/timeline.js'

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

test('the light changes without a jump and always has the same points', () => {
  const numbers = (k) => lightAt(k).d.match(/-?[\d.]+/g).map(Number)
  let before = numbers(0)
  for (let k = 0.002; k <= 1; k += 0.002) {
    const now = numbers(k)
    assert.equal(now.length, before.length)
    assert.ok(now.every((v, i) => Math.abs(v - before[i]) < 6), `jump at ${k.toFixed(3)}`)
    before = now
  }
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
