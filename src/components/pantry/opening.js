// How a package opens. Each kind has its own way, and all of it runs backwards
// to close again, so everything here is made paused.
const paused = (node, frames, options) => {
  const a = node.animate(frames, { fill: 'both', easing: 'linear', ...options })
  a.pause()
  return a
}
export function opening(el, kind, duration) {
  const run = (node, frames) => paused(node, frames, { duration })
  const part = (name) => el.querySelector(`.${name}`)
  const inside = run(part('back'), [{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1 }])
  if (kind === 'bag') return [
    inside,
    run(el, [{ rotate: '0deg' }, { rotate: '-3deg', offset: 0.18 }, { rotate: '2.5deg', offset: 0.4 }, { rotate: '-1.5deg', offset: 0.62 }, { rotate: '0deg', offset: 0.8 }, { rotate: '0deg' }]),
    // the top is torn off from left to right, and falls
    run(part('strip'), [
      { transform: 'none', opacity: 1 },
      { transform: 'rotate(7deg)', opacity: 1, offset: 0.4, easing: 'ease-in' },
      { transform: 'translate(6%,-5%) rotate(24deg)', opacity: 1, offset: 0.68, easing: 'ease-in' },
      { transform: 'translate(46%,34%) rotate(74deg)', opacity: 0 },
    ]),
  ]
  // a lid turns on its far edge: it narrows to a line, then stands up behind
  const up = kind === 'can' ? -2.1 : -2.7
  return [
    inside,
    run(el, [{ rotate: '0deg' }, { rotate: '2deg', offset: 0.2 }, { rotate: '-2.5deg', offset: 0.42 }, { rotate: '0deg', offset: 0.75 }, { rotate: '0deg' }]),
    run(part('lid'), [
      { transform: 'scaleY(1)', zIndex: 5 },
      { transform: 'scaleY(1.12)', zIndex: 5, offset: 0.18, easing: 'ease-in' },
      { transform: 'scaleY(0)', zIndex: 5, offset: 0.48 },
      { transform: 'scaleY(0)', zIndex: 0, offset: 0.481, easing: 'ease-out' },
      { transform: `scaleY(${up * 1.12})`, zIndex: 0, offset: 0.8, easing: 'ease-in-out' },
      { transform: `scaleY(${up})`, zIndex: 0 },
    ]),
  ]
}
export const rising = (slip, duration) => paused(slip, [{ transform: 'translateY(0)', visibility: 'visible' }, { transform: 'translateY(-92%)', visibility: 'visible' }], { duration, easing: 'cubic-bezier(.3,.1,.3,1.1)' })
