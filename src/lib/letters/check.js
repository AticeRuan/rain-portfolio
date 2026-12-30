// What a letter may be. The page and the server both go by this.
export const LONGEST = 5000
export const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

// Gives the letter to keep, or `error`: which part of it is wrong.
export function checkLetter(given) {
  const { id, message, email = '' } = given && typeof given === 'object' ? given : {}
  if (typeof message !== 'string' || !message.trim() || message.length > LONGEST) return { error: 'message' }
  if (typeof email !== 'string') return { error: 'email' }
  const from = email.trim()
  // one line, one address: it will be the reply address of an email one day
  if (from && (from.length > 254 || !/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(from))) return { error: 'email' }
  if (typeof id !== 'string' || !ID.test(id)) return { error: 'id' }
  return { letter: { _id: id, message: message.trim(), email: from } }
}
