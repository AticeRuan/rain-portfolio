import { useEffect } from 'react'

// A phone's keyboard lies over the page, and this page does not scroll. While
// it is up, lift the painting until the seal stands just above it, and let the
// letter begin at the top of what can still be seen (coffee.css: --lift).
const FORM = 150 // px the form needs, with two lines to write on

export default function useWriting(scene) {
  useEffect(() => {
    const el = scene.current
    const view = window.visualViewport
    if (!el || !view) return
    const settle = () => {
      const writing = el.querySelector('form').contains(document.activeElement)
      const up = document.documentElement.clientHeight - view.height > 120 && view.scale < 1.05
      if (!up || !(writing || 'writing' in el.dataset)) {
        delete el.dataset.writing
        el.style.removeProperty('--lift')
        el.style.removeProperty('--letter-top')
        return
      }
      // as the stylesheet has it, without what was set here before
      el.style.removeProperty('--letter-top')
      const css = getComputedStyle(el)
      const n = (name) => parseFloat(css.getPropertyValue(name)) || 0
      const u = el.querySelector('.ct-stage').offsetWidth / n('--w')
      const top = el.offsetHeight - (n('--h') + n('--cut')) * u // of the painting
      const edge = top + n('--env-y') * u
      const seal = edge + n('--env-w') * u * 0.41
      const from = view.offsetTop + 8
      const to = view.offsetTop + view.height - 10
      let lift = Math.max(0, seal - to)
      let letter = Math.max(top + n('--letter-top') * u, from + lift)
      if (edge - letter < FORM) {
        // too low for all of it (a phone on its side): the lines being written
        letter = Math.min(letter, Math.max(top + n('--letter-top') * u, edge - FORM))
        if (document.activeElement?.tagName === 'TEXTAREA') lift = letter - from
      }
      el.dataset.writing = ''
      el.style.setProperty('--lift', `${lift}px`)
      el.style.setProperty('--letter-top', (letter - top) / u)
    }
    view.addEventListener('resize', settle)
    view.addEventListener('scroll', settle)
    el.addEventListener('focusin', settle)
    return () => {
      view.removeEventListener('resize', settle)
      view.removeEventListener('scroll', settle)
      el.removeEventListener('focusin', settle)
    }
  }, [scene])
}
