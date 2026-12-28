import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { lightAt } from '../src/components/kitchen/light.js'
import { COUNT, strand } from '../src/components/kitchen/noodle.js'
import { cue, holds, length, scrollAt, stills, storyAt } from '../src/components/kitchen/timeline.js'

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
