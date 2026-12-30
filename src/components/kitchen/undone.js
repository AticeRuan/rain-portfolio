// How far the name in the title has come undone into the red line, 0 to 1. The
// director tells; whoever goes along with it listens (loopOfThread.jsx).
let far = 0
const ears = new Set()
export function tellUndone(k) {
  if (k === far) return
  far = k
  ears.forEach((ear) => ear(k))
}
export function hearUndone(ear) {
  ears.add(ear)
  ear(far)
  return () => ears.delete(ear)
}
