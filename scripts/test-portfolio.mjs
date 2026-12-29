import assert from 'node:assert/strict'
import test from 'node:test'
import { fillFor } from '../src/lib/portfolio/fills.js'
import { labelSize, mainHue, paintLabel } from '../src/lib/portfolio/gouache.js'
import { missing, PARTS, stateOf, syncPlan, without } from '../src/lib/portfolio/parts.js'
import { fullTitle, nameFrom } from '../src/lib/portfolio/names.js'
import { cleanProject, filmId, isPicture } from '../src/lib/portfolio/schema.js'
import { cupboardLanding, fitCupboard, placeOf } from '../src/components/pantry/shelves.js'
import { written } from '../src/lib/portfolio/written.js'

const least = { title: 'A thing', desc: 'What it is.', category: 'development', img: '/assets/projects/hupcast.jpg' }

test('a project with only the old fields is let in as it is', () => {
  assert.deepEqual(cleanProject(least), { value: least, errors: [] })
})
test('every page in written.js follows the rules', () => {
  assert.equal(Object.keys(written).length, 21)
  for (const page of Object.values(written)) assert.deepEqual(cleanProject({ ...least, ...page }), { value: { ...least, ...page }, errors: [] })
})
test('what does not fit is named', () => {
  const { errors } = cleanProject({ ...least, colour: 'red', blocks: [{ type: 'cards', cards: [{ title: 'One' }] }, { type: 'poem' }, { type: 'constructor' }, { type: 'text', text: 'a', html: 'b' }] })
  assert.deepEqual(errors.map((e) => e.split(' ')[0]), ['colour', 'blocks[0].cards[0].text', 'blocks[1].type', 'blocks[2].type', 'blocks[3].html'])
  assert.equal(cleanProject(null).errors.length, 1)
  assert.equal(cleanProject({ ...least, link: [{ site: 'website', url: 'javascript:alert(1)' }] }).errors.length, 1)
})
test('a change is checked against the project as it stands', () => {
  assert.deepEqual(cleanProject({ name: null, date: '2024-05-31' }, { partial: true, kept: least }), { value: { name: null, date: '2024-05-31T00:00:00.000Z' }, errors: [] })
  assert.equal(cleanProject({ category: 'media' }, { partial: true, kept: least }).errors.length, 1)
  assert.equal(cleanProject({ title: null }, { partial: true, kept: least }).errors.length, 1)
})
test('the parts of a page: checked, and never empty by accident', () => {
  const full = {
    status: { stage: 'live', on: '2024-05' }, glance: [{ label: 'Made for', value: 'Me' }], flow: [{ title: 'Open it', ways: ['On a phone', 'At a desk'] }],
    timeline: [{ when: '2023', title: 'Begun' }, { title: 'And then' }, { next: true, title: 'More' }], story: { why: 'I missed it.', hard: [{ title: 'Sound', text: 'It was silent.' }] },
  }
  assert.deepEqual(cleanProject({ ...least, ...full }), { value: { ...least, ...full }, errors: [] })
  const wrong = cleanProject({ ...least, status: { stage: 'great', on: '2024-02-31' }, timeline: [{ title: 'Some day' }], leaveOut: ['title'], story: { moral: 'x' } })
  assert.deepEqual(wrong.errors.map((e) => e.split(' ')[0]).sort(), ['leaveOut[0]', 'status.on', 'status.stage', 'story.moral', 'timeline[0].when'])
})
test('a sync asks for what is missing, and not again for what is left out', () => {
  assert.deepEqual(missing(least), Object.keys(PARTS))
  assert.ok(!missing({ ...least, category: 'media' }).includes('flow'))
  const old = { ...least, leaveOut: Object.keys(PARTS).filter((part) => part !== 'why') }
  assert.deepEqual(missing(old), ['why'])
  assert.equal(stateOf(old, 'timeline'), 'left out')
  assert.deepEqual(syncPlan({ ...old, story: { why: 'Fun' } }).find, [])
  assert.equal(syncPlan({ ...least, status: { stage: 'live', on: '2024' } }).again.length, 1)
  const page = without({ ...least, timeline: [{ when: '2024', title: 'Begun' }], story: { why: 'Fun', hard: [] }, leaveOut: ['why', 'timeline'] })
  assert.deepEqual([page.timeline, page.story], [undefined, { hard: [] }])
  // what is left out cannot be there as well
  assert.equal(cleanProject({ story: { why: 'Fun' } }, { partial: true, kept: { ...least, leaveOut: ['why'] } }).errors.length, 1)
  assert.equal(cleanProject({ story: { why: 'Fun' }, leaveOut: null }, { partial: true, kept: { ...least, leaveOut: ['why'] } }).errors.length, 0)
})
test('chapters tell the story, so a sync does not ask for it again', () => {
  const chapter = { type: 'chapter', title: 'The start', when: '2024', text: 'Once.' }
  assert.deepEqual(cleanProject({ blocks: [chapter] }, { partial: true }).errors, [])
  assert.equal(cleanProject({ blocks: [{ type: 'chapter', when: 'long ago', title: 'x' }] }, { partial: true }).errors.length, 2)
  assert.equal(stateOf({ blocks: [chapter] }, 'why'), 'given')
  assert.equal(stateOf({ blocks: [chapter] }, 'hard'), 'missing')
})
test('the name is what a title ends with', () => {
  assert.equal(nameFrom('Voice-Coached Workout Timer: HupCast'), 'HupCast')
  assert.equal(nameFrom('A thing'), 'A thing')
  assert.equal(fullTitle({ title: 'Workout Timer', subtitle: 'HupCast' }), 'Workout Timer: HupCast')
  assert.equal(fullTitle({ title: 'A thing' }), 'A thing')
  assert.deepEqual(cleanProject({ ...least, subtitle: 'HupCast' }).errors, [])
})
test('pictures and films only from where they may come', () => {
  for (const url of ['https://youtu.be/bFXmKAyjGJk', 'https://www.youtube.com/watch?v=bFXmKAyjGJk&t=3', 'https://www.youtube.com/embed/bFXmKAyjGJk']) assert.equal(filmId(url), 'bFXmKAyjGJk')
  for (const url of ['https://evil.example/embed/bFXmKAyjGJk', 'nothing', undefined]) assert.equal(filmId(url), null)
  for (const src of ['/assets/../../.env.jpg', 'https://firebasestorage.googleapis.com/v0/b/other/x.jpg', '//evil.example/x.jpg', '/api/item']) assert.equal(isPicture(src), false)
})
test('a label is painted, and the same picture always gives the same one', () => {
  for (const kind of ['can', 'bag', 'box']) {
    const { width, height } = labelSize(kind)
    const px = new Uint8ClampedArray(width * height * 4)
    for (let i = 0; i < px.length; i += 4) px.set([40, 90, 200, 255], i)
    const a = paintLabel(px, kind)
    assert.deepEqual(a.data, paintLabel(px, kind).data)
    assert.equal(a.data[3], 0)
    assert.equal(a.data[(((a.height * 0.4) | 0) * a.width + a.width / 2) * 4 + 3], 255)
    assert.equal(fillFor(mainHue(px)), 'blue')
  }
  assert.equal(fillFor(null), 'navy')
  assert.notEqual(fillFor(212, ['blue', 'navy']), 'blue')
})
test('the shelves fit one screen, however many projects there are', () => {
  for (const [W, H] of [[320, 568], [375, 667], [390, 664], [430, 932], [844, 390], [820, 1180], [1024, 768], [1280, 640], [1440, 900], [2560, 1300]]) {
    for (const count of [1, 5, 21, 22, 60, 200]) {
      const fit = fitCupboard(W, H, count)
      const where = `${W}x${H}, ${count}`
      assert.ok(fit.left >= 0 && fit.left + fit.width <= W + 1 && fit.top >= 60 && fit.top + fit.height <= H, where)
      const seen = new Set()
      for (let i = 0; i < count; i++) for (const kind of ['can', 'bag', 'box']) {
        const { screen, x, y, width } = placeOf(fit, kind, i, count)
        const left = x - screen * fit.step
        assert.ok(width > 55 && left > 0 && left + width < fit.width && y > 0 && y < fit.height, where)
        if (kind === 'can') seen.add(`${Math.round(x)} ${Math.round(y)}`)
      }
      assert.equal(seen.size, count, where)
    }
    assert.ok(cupboardLanding(W, H).y < 1)
  }
})
