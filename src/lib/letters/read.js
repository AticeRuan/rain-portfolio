export const MOST = 50 // letters in one answer

// New letters, the oldest first; or the latest of all, the newest first.
export async function readLetters(all, Letter) {
  const which = all ? {} : { forwarded: null }
  const [found, count] = await Promise.all([
    Letter.find(which, 'message email createdAt forwarded').sort({ createdAt: all ? -1 : 1 }).limit(MOST).lean(),
    Letter.countDocuments(which),
  ])
  return {
    letters: found.map(({ _id, message, email, createdAt, forwarded }) => ({ id: _id, sent: createdAt, from: email || null, message, forwarded: forwarded ?? null })),
    more: Math.max(0, count - found.length),
  }
}

// Marks letters as passed on. One that has the mark keeps its first time.
export async function markForwarded(ids, Letter, now = new Date()) {
  const { modifiedCount } = await Letter.updateMany({ _id: { $in: ids }, forwarded: null }, { $set: { forwarded: now } })
  return modifiedCount
}
