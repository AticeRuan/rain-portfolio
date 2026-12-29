// The row of cupboards on a computer. Fingers scroll `rail` by themselves; a
// mouse cannot, so it is done for it: the row follows, and on letting go comes
// to rest on a cupboard. A sideways push on a trackpad leads one cupboard on.
// `state()` gives the distance from one cupboard to the next and how many there
// are.
const FAR = 6 // px before a press is a drag
const FLICK = 0.3 // px per ms

export function dragging(area, rail, state) {
  let held = null, dragged = false, frame = 0
  // to a cupboard, and only then may the browser hold on to it again
  const settle = (to) => {
    const start = rail.scrollLeft, began = performance.now()
    const time = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 380
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - began) / time))
      rail.scrollLeft = start + (to - start) * (1 - (1 - p) ** 3)
      if (p < 1) frame = requestAnimationFrame(step)
      else rail.style.scrollSnapType = ''
    }
    frame = requestAnimationFrame(step)
  }
  const down = (e) => {
    dragged = false
    if (e.pointerType !== 'mouse' || e.button || state().count < 2) return
    held = { x: e.clientX, left: rail.scrollLeft, screen: Math.round(rail.scrollLeft / state().step), trail: [] }
  }
  const move = (e) => {
    if (!held) return
    const gone = held.x - e.clientX
    if (!dragged) {
      if (Math.abs(gone) < FAR) return
      dragged = true
      cancelAnimationFrame(frame)
      held.left = rail.scrollLeft
      rail.style.scrollSnapType = 'none'
      area.setPointerCapture(e.pointerId)
      area.dataset.dragging = ''
    }
    rail.scrollLeft = held.left + gone
    held.trail = [...held.trail.filter(([t]) => e.timeStamp - t < 90), [e.timeStamp, e.clientX]]
  }
  const up = (e) => {
    if (!held) return
    const { trail, screen } = held
    held = null
    if (!dragged) return
    delete area.dataset.dragging
    const { step, count } = state()
    const time = trail.length > 1 && e.timeStamp - trail.at(-1)[0] < 60 ? trail.at(-1)[0] - trail[0][0] : 0
    const speed = time ? (trail[0][1] - trail.at(-1)[1]) / time : 0
    const gone = rail.scrollLeft / step - screen
    const way = Math.abs(speed) > FLICK ? Math.sign(speed) : Math.abs(gone) > 0.2 ? Math.sign(gone) : 0
    settle(Math.min(count - 1, Math.max(0, screen + way)) * step)
  }
  // letting go over a package is not a click on it
  const click = (e) => {
    if (!dragged || !e.detail) return
    dragged = false
    e.preventDefault()
    e.stopPropagation()
  }
  // one cupboard for each push, however long the trackpad glides on after it
  let last = 0, sum = 0, turned = false
  const wheel = (e) => {
    const { step, count } = state()
    if (count < 2 || e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return
    e.preventDefault()
    if (e.timeStamp - last > 150) { sum = 0; turned = false }
    last = e.timeStamp
    sum += e.deltaX * (e.deltaMode ? 30 : 1)
    if (turned || held || Math.abs(sum) < 40) return
    turned = true
    cancelAnimationFrame(frame)
    const screen = Math.round(rail.scrollLeft / step) + Math.sign(sum)
    rail.style.scrollSnapType = 'none'
    settle(Math.min(count - 1, Math.max(0, screen)) * step)
  }
  const never = (e) => e.preventDefault()
  const all = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['click', click, true], ['dragstart', never], ['wheel', wheel, { passive: false }]]
  all.forEach(([type, fn, how]) => area.addEventListener(type, fn, how))
  return () => {
    cancelAnimationFrame(frame)
    all.forEach(([type, fn, how]) => area.removeEventListener(type, fn, how))
  }
}
