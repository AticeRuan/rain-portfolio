import { useSyncExternalStore } from 'react'
import { restartMusic } from '../kitchen/sound'

// The very beginning, which Rain's name leads to: the home page's story is made
// anew (page.js takes `useBeginning` for its key), and the music starts over.
let count = 0
const listeners = new Set()
const subscribe = (listener) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export const useBeginning = () => useSyncExternalStore(subscribe, () => count, () => 0)
export function beginAgain() {
  restartMusic()
  count += 1
  listeners.forEach((listener) => listener())
}
