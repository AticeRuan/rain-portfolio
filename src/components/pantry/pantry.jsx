'use client'

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { usePathname, useRouter } from 'next/navigation'
import { brush } from '@/app/fonts'
import Doodle from '@/components/doodles/doodle'
import RoomDoor from '@/components/room/roomDoor'
import { PackageParts, canvas, slipSrc } from './package'
import { fitCupboard, placeOf } from './shelves'
import { putAway, takeOut } from './unpack'
import ProjectPage from './projectPage'
import { fills } from '@/lib/portfolio/fills'
import './pantry.css'

const HOME = '/portfolio'
const filters = [
  { kind: 'all', text: 'All' },
  { kind: 'can', text: 'Development', art: 'can-fill-yellow' },
  { kind: 'bag', text: 'Design', art: 'bag-fill-red' },
  { kind: 'box', text: 'Media', art: 'box-fill-blue' },
]
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect
// On a phone the package shrinks into the bar at the top while the page is
// scrolled: --put says how far, and pantry.css does the rest.
const follows = ({ currentTarget: page }) => page.querySelector('aside').style.setProperty('--put', Math.min(1, Math.max(0, page.scrollTop / 200)))
const slugIn = (path) => decodeURIComponent(path.slice(HOME.length + 1)) || null

export default function Pantry({ projects }) {
  const router = useRouter()
  if (!projects) return (
    <div className="pantry pantry-empty">
      <h1 className={brush.className}>The pantry will not open</h1>
      <p>The projects could not be fetched just now.</p>
      <button type="button" className="pantry-plain" onClick={() => router.refresh()}>Try again</button>
      <RoomDoor from="pantry" />
    </div>
  )
  return <Shelves projects={projects} />
}

function Shelves({ projects }) {
  const path = usePathname()
  const wanted = path.startsWith(HOME) ? slugIn(path) : null
  const [only, setOnly] = useState('all')
  const [fit, setFit] = useState(null)
  // the project whose page is written, and how far out of its package it is
  const [shown, setShown] = useState(() => projects.find((p) => p.slug === wanted) ?? null)
  const [hand, setHand] = useState(null) // the element that holds the opened package
  const parts = useRef({})
  const at = useCallback((name) => (el) => { parts.current[name] = el }, [])
  const list = useMemo(() => projects.filter((p) => only === 'all' || p.kind === only), [projects, only])

  // ---- the cupboard, as large as the window allows
  useBeforePaint(() => {
    const { root, top } = parts.current
    let width = 0
    const measure = () => {
      // a phone's bars sliding away change only the height
      if (root.clientWidth === width && window.innerWidth < 768) return
      width = root.clientWidth
      const above = root.getBoundingClientRect().top + window.scrollY + top.offsetHeight
      setFit(fitCupboard(width, window.innerHeight - above - 34, projects.length))
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [projects.length])

  // ---- out of the package and back in, following the address
  const state = useRef({ busy: false, held: null, wanted })
  const follow = useCallback(async () => {
    const s = state.current
    if (s.busy) return
    s.busy = true
    // out of any effect this was called from: React draws nothing at once there
    await null
    try {
      while ((s.held?.project.slug ?? null) !== s.wanted) {
        if (s.held) {
          // straight from one project to another the shelf is not seen
          await putAway(s.held, parts.current, s.wanted !== null)
          s.held = null
          flushSync(() => { setShown(null); setHand(null) })
          continue
        }
        const project = projects.find((p) => p.slug === s.wanted)
        if (!project) break
        const el = Object.assign(document.createElement('div'), { className: `pack ${project.kind} in-hand` })
        el.onclick = () => parts.current.back.click()
        el.style.aspectRatio = canvas[project.kind].join('/')
        flushSync(() => { setShown(project); setHand(el) })
        s.held = { project, el, home: parts.current[`p-${project.id}`] }
        await takeOut(s.held, parts.current, s.first)
      }
    } finally {
      s.busy = false
      s.first = false
    }
  }, [projects])
  useEffect(() => {
    if (state.current.first === undefined) state.current.first = wanted !== null
    state.current.wanted = wanted
    if (fit) follow()
  }, [wanted, fit, follow])
  const go = useCallback((slug) => {
    const s = state.current
    if (slug === s.wanted) return
    // back over our own step, so the visitor's Back button does not reopen it
    if (!slug && s.stepped) { s.stepped = false; window.history.back() }
    else { s.stepped = Boolean(slug); window.history.pushState(null, '', slug ? `${HOME}/${encodeURIComponent(slug)}` : HOME) }
    s.wanted = slug
    follow()
  }, [follow])
  useEffect(() => {
    if (!shown) return
    const onKey = (e) => e.key === 'Escape' && !e.defaultPrevented && go(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown, go])
  useEffect(() => {
    document.title = shown ? `${shown.title} | Rain Ruan` : 'Pantry | Rain Ruan'
  }, [shown])

  // ---- what a package shows once it is open is fetched ahead, so that a
  // click is answered at once
  useEffect(() => {
    const ahead = []
    const timer = setTimeout(() => {
      for (const src of [...['can', 'bag', 'box'].map((kind) => `/paint/pantry/${kind}-back.webp`), ...projects.map(slipSrc)]) ahead.push(Object.assign(new Image(), { src }))
    }, 1500)
    return () => clearTimeout(timer)
  }, [projects])

  return (
    <div className="pantry" ref={at('root')} style={{ '--brush': brush.style.fontFamily }}>
      <div ref={at('scene')} className="pantry-scene">
        <div ref={at('top')} className="pantry-top" data-scene-slide style={fit && !fit.tall ? { width: fit.width } : undefined}>
          <div>
            <h1 className={brush.className}>Pantry</h1>
            <p>Everything I&apos;ve made, kept on the shelf. Open one.</p>
          </div>
          <div className="pantry-kinds" role="group" aria-label="Show">
            {filters.map(({ kind, text, art }) => (
              <button key={kind} type="button" aria-pressed={only === kind} onClick={() => setOnly(kind)}>
                {art && <img src={`/paint/pantry/${art}.webp`} alt="" />}
                {text}
              </button>
            ))}
          </div>
        </div>
        <div className="pantry-stand" data-scene-grow>
          <div ref={at('cupboard')} className="pantry-cupboard" style={fit ? { width: fit.width, height: fit.height, left: fit.shift } : { visibility: 'hidden' }}>
            <div className="pantry-wood" aria-hidden="true">{fit?.wood.map((style, i) => <div key={i} style={style} />)}</div>
            {fit && <Doodle id="cactus-llama" className="pantry-doodle" data-tall={fit.tall || undefined} style={{ '--k': fit.k }} />}
            {projects.map((project) => {
              const i = list.indexOf(project)
              const place = fit && i >= 0 ? placeOf(fit, project.kind, i, list.length) : null
              return (
                <a
                  key={project.id}
                  ref={at(`p-${project.id}`)}
                  href={`${HOME}/${encodeURIComponent(project.slug)}`}
                  className={`pack ${project.kind}${i < 0 ? ' out' : ''}`}
                  aria-label={`Open ${project.title}`}
                  tabIndex={i < 0 ? -1 : undefined}
                  aria-hidden={i < 0 || undefined}
                  draggable={false}
                  style={{
                    aspectRatio: canvas[project.kind].join('/'),
                    ...(place && { width: place.width, transform: `translate(${place.x}px,${place.y}px)`, zIndex: i + 1 }),
                  }}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    if (!state.current.busy) go(project.slug)
                  }}
                >
                  <PackageParts project={project} />
                </a>
              )
            })}
          </div>
        </div>
      </div>
      <RoomDoor from="pantry" />

      <div ref={at('dim')} className="pantry-dim" aria-hidden="true" />
      {shown && (
        <div ref={at('detail')} className="pantry-detail" tabIndex={-1} role="dialog" aria-modal="true" aria-label={shown.title} style={{ '--tint': fills[shown.fill][1] }} onScroll={follows}>
          <div className="pantry-spread">
            <aside className={shown.kind}>
              <div ref={at('dish')} className="pantry-dish" />
              <button ref={at('back')} type="button" className="pantry-plain" onClick={() => go(null)}>Put it back</button>
            </aside>
            <article ref={at('sheet')} className="pantry-sheet"><ProjectPage project={shown} /></article>
          </div>
        </div>
      )}
      <div ref={at('flight')} className="pantry-flight" aria-hidden="true" />
      {hand && shown && createPortal(<PackageParts project={shown} inHand />, hand)}
    </div>
  )
}
