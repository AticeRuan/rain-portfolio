import assert from 'node:assert/strict'
import test from 'node:test'
import { checkLetter, LONGEST } from '../src/lib/letters/check.js'
import { ALL, EACH, fromHere, markOf, postLetter } from '../src/lib/letters/post.js'
import { markForwarded, MOST, readLetters } from '../src/lib/letters/read.js'

const id = (n = 0) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const hello = { id: id(), message: ' Hello Rain ', email: 'a@b.co' }

// The four calls the server makes, over a list.
function shelf(kept = []) {
  return {
    kept,
    exists: async ({ _id }) => kept.some((l) => l._id === _id),
    countDocuments: async ({ visitor, createdAt }) => kept.filter((l) => (!visitor || l.visitor === visitor) && l.createdAt > createdAt.$gt).length,
    create: async (l) => {
      if (kept.some((k) => k._id === l._id)) throw Object.assign(new Error('twice'), { code: 11000 })
      kept.push({ createdAt: new Date(), ...l })
    },
  }
}

test('a letter is tidied, and may come without an address', () => {
  assert.deepEqual(checkLetter(hello), { letter: { _id: id(), message: 'Hello Rain', email: 'a@b.co' } })
  assert.equal(checkLetter({ ...hello, email: '' }).letter.email, '')
})
test('what is wrong is named', () => {
  for (const message of ['', '  ', undefined, { $gt: '' }, 'a'.repeat(LONGEST + 1)]) assert.equal(checkLetter({ ...hello, message }).error, 'message')
  for (const email of ['a', 'a@b', 'a@b.co\nBcc: c@d.co', 'a@b.co,c@d.co', { $ne: 1 }]) assert.equal(checkLetter({ ...hello, email }).error, 'email')
  for (const bad of [undefined, 'x', { $ne: 1 }]) assert.equal(checkLetter({ ...hello, id: bad }).error, 'id')
  assert.equal(checkLetter(null).error, 'message')
})
test('a letter is kept once, however often it is sent', async () => {
  const letters = shelf()
  assert.deepEqual(await postLetter(hello, 'v', letters), { status: 201 })
  assert.deepEqual(await postLetter(hello, 'v', letters), { status: 200 })
  letters.exists = async () => false // both at the same moment
  assert.deepEqual(await postLetter(hello, 'v', letters), { status: 201 })
  assert.equal(letters.kept.length, 1)
})
test('machines and floods are stopped', async () => {
  const letters = shelf()
  assert.equal((await postLetter({ ...hello, fold: 'x' }, 'v', letters)).status, 400)
  for (let n = 1; n <= EACH; n++) assert.equal((await postLetter({ ...hello, id: id(n) }, 'v', letters)).status, 201)
  assert.equal((await postLetter({ ...hello, id: id(99) }, 'v', letters)).status, 429)
  assert.equal((await postLetter({ ...hello, id: id(99) }, 'w', letters)).status, 201)
  const full = shelf(Array.from({ length: ALL }, (_, n) => ({ _id: id(n + 200), visitor: `${n}`, createdAt: new Date() })))
  assert.equal((await postLetter(hello, 'v', full)).status, 429)
})
test('a database that fails is not taken for a yes', async () => {
  await assert.rejects(postLetter(hello, 'v', { ...shelf(), create: async () => { throw new Error('down') } }))
})
test('only the site itself may post, and no address is kept', () => {
  const from = (origin) => new Headers({ host: 'rain.example', ...(origin && { origin }) })
  assert.ok(fromHere(from('https://rain.example')))
  for (const other of ['https://other.example', 'null', undefined]) assert.ok(!fromHere(from(other)))
  const at = new Headers({ 'x-real-ip': '203.0.113.7' })
  assert.match(markOf(at, 's', 0), /^[0-9a-f]{24}$/)
  assert.equal(markOf(at, 's', 0), markOf(at, 's', 1000))
  assert.notEqual(markOf(at, 's', 0), markOf(at, 's', 864e5))
  assert.equal(markOf(new Headers(), 's'), '')
})

// Enough of the database to read and mark.
function drawer(kept) {
  const has = (which) => kept.filter((l) => (!('forwarded' in which) || l.forwarded === null) && (!which._id || which._id.$in.includes(l._id)))
  return {
    find: (which) => {
      let found = has(which)
      const chain = {
        sort: ({ createdAt }) => ((found = [...found].sort((a, b) => createdAt * (a.createdAt - b.createdAt))), chain),
        limit: (n) => ((found = found.slice(0, n)), chain),
        lean: async () => found,
      }
      return chain
    },
    countDocuments: async (which) => has(which).length,
    updateMany: async (which, { $set }) => ({ modifiedCount: has(which).map((l) => Object.assign(l, $set)).length }),
  }
}
test('new letters are read oldest first, and once marked not again', async () => {
  const kept = Array.from({ length: MOST + 2 }, (_, n) => ({ _id: id(n), message: `${n}`, email: '', visitor: 'secret', forwarded: null, createdAt: new Date(n) })).reverse()
  const letters = drawer(kept)
  const first = await readLetters(false, letters)
  assert.equal(first.letters.length, MOST)
  assert.equal(first.more, 2)
  assert.deepEqual(first.letters[0], { id: id(0), sent: new Date(0), from: null, message: '0', forwarded: null })
  const ids = first.letters.map((l) => l.id)
  assert.equal(await markForwarded(ids, letters, new Date(5)), MOST)
  assert.equal(await markForwarded(ids, letters, new Date(9)), 0)
  assert.deepEqual(kept.at(-1).forwarded, new Date(5))
  const second = await readLetters(false, letters)
  assert.deepEqual(second.letters.map((l) => l.message), [`${MOST}`, `${MOST + 1}`])
  assert.equal(second.more, 0)
  assert.equal((await readLetters(true, letters)).letters[0].message, `${MOST + 1}`)
})
