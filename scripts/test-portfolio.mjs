import assert from 'node:assert/strict'
import test from 'node:test'
import { fillFor } from '../src/lib/portfolio/fills.js'
import { labelSize, mainHue, paintLabel } from '../src/lib/portfolio/gouache.js'
import { cleanProject, filmId, isPicture } from '../src/lib/portfolio/schema.js'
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
