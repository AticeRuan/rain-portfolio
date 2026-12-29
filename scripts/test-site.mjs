import assert from 'node:assert/strict'
import test from 'node:test'
import { isPreview, pageMeta, short } from '../src/lib/site.js'

test('a description ends on a whole word', () => {
  assert.equal(short('One.\n\n Two.'), 'One. Two.')
  const cut = short('An app, made for people who walk. '.repeat(9))
  assert.ok(cut.length <= 161)
  assert.match(cut, /(An|app|made|for|people|who|walk)…$/)
  // a text without spaces is cut where it is full
  assert.equal(short('字'.repeat(200)).length, 161)
})
test('a page names one address, and a picture for shared links', () => {
  const meta = pageMeta({ title: 'A', description: 'B', path: '/resume' })
  assert.equal(meta.alternates.canonical, '/resume')
  assert.equal(meta.openGraph.images[0].url, '/share.jpg')
  assert.equal(pageMeta({ title: 'A', description: 'B', path: '/x', image: { url: '/y.jpg' } }).twitter.images[0].url, '/y.jpg')
})
test('without the word of the host a page is not called a preview', () => assert.equal(isPreview, Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== 'production'))
