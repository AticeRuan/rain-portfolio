import { byId, doodles } from './doodles'

// Which doodles this visitor has put in the bag. Kept in their own browser, so
// it lasts from page to page and from visit to visit.
const KEY = 'rain-doodles'
const none = []
let found = null
const listeners = new Set()

function read() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY))
    // only what is still on the site, and each once
    return Array.isArray(kept) ? doodles.map((d) => d.id).filter((id) => kept.includes(id)) : none
  } catch {
    return none
  }
}
function change(next) {
  found = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // private windows may refuse: then it lasts as long as the visit
  }
  listeners.forEach((tell) => tell())
}

export const collection = {
  get: () => (found ??= read()),
  server: () => none,
  subscribe(tell) {
    // changed in another tab
    const other = (e) => {
      if (e.key !== KEY && e.key !== null) return
      found = read()
      tell()
    }
    listeners.add(tell)
    window.addEventListener('storage', other)
    return () => {
      listeners.delete(tell)
      window.removeEventListener('storage', other)
    }
  },
  add: (id) => byId[id] && !collection.get().includes(id) && change([...collection.get(), id]),
  empty: () => change(none),
}

// ---- a doodle speaks. There is one bubble for the whole site (doodleBag.jsx).
let speaker = null
export const onSay = (listen) => {
  speaker = listen
  return () => {
    if (speaker === listen) speaker = null
  }
}
export const say = (id, el, byKey = false) => speaker?.({ id, el, byKey })
export const hush = () => speaker?.(null)
