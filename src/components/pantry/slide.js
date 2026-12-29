// Moves the row of cupboards sideways: it follows a finger or the mouse and
// comes to rest on a cupboard. All of it is done here rather than by the
// browser's own scrolling, so that a hand, a mouse and a trackpad do the same
// everywhere, wherever on the page they begin.
//
// `row()` gives the element that moves and `state()` the distance from one
// cupboard to the next, how many there are and which one is in front; `rest(n)`
// is told where it comes to rest.
const FAR = 8 // px before a press is a drag
const SPEED = 0.3 // px per ms that count as a flick

export function slide(area, { row, state, rest }) {
  let from = null, dragged = false, quiet = 0, turned = false, sum = 0
  const at = () => new DOMMatrix(getComputedStyle(row()).transform).e
  const put = (x) => Object.assign(row().style, { transition: 'none', transform: `translate3d(${x}px,0,0)` })
  const down = (e) => {
    dragged = false
    if (e.button || !e.isPrimary || state().count < 2) return
    from = { id: e.pointerId, x: e.clientX, y: e.clientY, row: at(), trail: [] }
  }
  const move = (e) => {
    if (e.pointerId !== from?.id) return
    const dx = e.clientX - from.x
    if (!dragged) {
      if (Math.abs(dx) < FAR || Math.abs(dx) < Math.abs(e.clientY - from.y)) return
      dragged = true
      area.setPointerCapture(e.pointerId)
      area.dataset.dragging = ''
    }
    const { step, count } = state()
    const x = from.row + dx
    const least = -(count - 1) * step
    // past the first and the last it gives only a little
    put(x > 0 ? x * 0.25 : x < least ? least + (x - least) * 0.25 : x)
    from.trail = [...from.trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]]
  }
  const up = (e) => {
    if (e.pointerId !== from?.id) return
    const { trail } = from
    from = null
    if (!dragged) return
    delete area.dataset.dragging
    const { step, count, screen } = state()
    const [first] = trail
    const speed = first && e.timeStamp - first[0] > 0 && e.timeStamp - trail.at(-1)[0] < 60 ? (e.clientX - first[1]) / (e.timeStamp - first[0]) : 0
    const gone = -at() / step - screen
    const way = Math.abs(speed) > SPEED ? -Math.sign(speed) : Math.abs(gone) > 0.2 ? Math.sign(gone) : 0
    rest(Math.min(count - 1, Math.max(0, screen + way)))
  }
  // what ends a drag is not a click on the package under it
  const click = (e) => {
    if (!dragged || !e.detail) return
    dragged = false
    e.preventDefault()
    e.stopPropagation()
  }
  const still = (e) => dragged && from && e.cancelable && e.preventDefault()
  const noDrag = (e) => e.preventDefault()
  // a trackpad pushed sideways: one cupboard for each push, however long it
  // glides on
  const wheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    e.preventDefault()
    if (e.timeStamp - quiet > 140) { sum = 0; turned = false }
    quiet = e.timeStamp
    sum += e.deltaX * (e.deltaMode ? 30 : 1)
    const { count, screen } = state()
    if (turned || Math.abs(sum) < 40) return
    turned = true
    rest(Math.min(count - 1, Math.max(0, screen + Math.sign(sum))))
  }
  const all = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['click', click, true], ['dragstart', noDrag], ['touchmove', still, { passive: false }], ['wheel', wheel, { passive: false }]]
  all.forEach(([type, fn, how]) => area.addEventListener(type, fn, how))
  return () => all.forEach(([type, fn, how]) => area.removeEventListener(type, fn, how))
}
