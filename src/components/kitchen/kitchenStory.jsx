'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { brush } from '@/app/fonts'
import FunFact from '@/components/gouache/funFact'
import DeskScene from '@/components/gouache/deskScene'
import Written from './written'
import ActDots from './actDots'
import PortfolioItem from '@/components/PortfolioItem'
import Doodle from '@/components/doodles/doodle'
import { Cooking, useCooked } from '@/components/cooking'
import useRead from '@/hooks/useRead'
import { createDirector } from './director'
import { prepareScene, throughRoom } from '../room/journey'
import './kitchen.css'

// A painted layer. `s` is its name on the stage ("spud#fly1" is one more copy
// of spud); it is fetched when the story comes within reach of beat `from`.
const Paint = ({ s, from = 0 }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img data-s={s} data-from={from} data-src={`/paint/kitchen/${s.split('#')[0]}.webp`} alt="" draggable={false} />
)
const paints = (from, names) => names.map((s) => <Paint key={s} s={s} from={from} />)
const copies = (name, n) => Array.from({ length: n }, (_, i) => `${name}${i}`)

const Counter = () => (
  <div className="kitchen-counter">
    <span className="counter-surface"></span>
    <span className="counter-front"></span>
  </div>
)

const Words = ({ id, title, sub }) => (
  <div className="kitchen-words">
    <Written as="h2" s={id} text={title} brush className={brush.className} />
    {sub && <Written s={`${id}-sub`} text={sub} />}
  </div>
)

const about = [
  'By day, I work with data, write code and solve problems.',
  "At home, I'm a mum of two.",
  "You'll often find me in the kitchen, cooking up something new.",
  'I love growing things.',
  'I play the ukulele, guitar and piano, and sometimes write songs of my own.',
  'I enjoy capturing the little things in life.',
  "And exploring places I've never been.",
]

// what each bottle is labelled with; the jug gets the point of the scene
const tools = [
  ['oil-tall', 'AI'],
  ['jar-herb', 'React'],
  ['tin', 'Python'],
  ['oil-clear', 'SQL'],
  ['jar-chilli', 'Cloud'],
  ['mill', 'CSS'],
  ['jug', 'The right tool for the job.'],
]
const Bottle = ({ name, text }) => (
  <div data-s={name} className={`kitchen-bottle bottle-${name}`}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img data-from={13} data-src={`/paint/kitchen/${name}.webp`} alt="" draggable={false} />
    <span className={brush.className}>{text}</span>
  </div>
)

const kinds = { development: 'Development', design: 'Design', media: 'Media production' }
function Cover({ src }) {
  const [here, img] = useCooked()
  return <>{!here && <Cooking />}<Image src={src} alt="" fill sizes="(max-width: 767px) 45vw, 30vw" {...img} /></>
}

const LatestProjects = ({ onFocus, onChange }) => {
  const { data, loading, error, refetch } = useRead()
  // they come in the order of the pantry's shelves, newest first
  const latest = data.slice(0, 3)
  useEffect(onChange, [data, error, loading, onChange])
  return (
    <div data-s="projects" className="kitchen-projects" onFocus={onFocus}>
      <div className="kitchen-cards">
        {latest.map((project) => (
          <PortfolioItem
            key={project._id}
            data={project}
            card={(open) => (
              <button type="button" className="kitchen-card gouache-paper" onClick={open}>
                <span className="card-cover">
                  {project.category !== 'media' && project.img ? (
                    <Cover src={project.img} />
                  ) : (
                    <span className="card-media" aria-hidden="true">
                      ▶
                    </span>
                  )}
                </span>
                <span className="card-words">
                  <strong>{project.title}</strong>
                  {project.subtitle && <em>{project.subtitle}</em>}
                  <small>{kinds[project.category]}</small>
                  <span>{project.desc}</span>
                </span>
              </button>
            )}
          />
        ))}
        {!latest.length && (
          <div className="kitchen-card kitchen-card-note gouache-paper" role="status">
            {loading ? (
              <p>Getting the latest projects…</p>
            ) : error ? (
              <>
                <p>Couldn&apos;t load the latest projects.</p>
                <button className="gouache-button gouache-white" onClick={refetch}>
                  Try again
                </button>
              </>
            ) : (
              <p>Explore my work in the portfolio.</p>
            )}
          </div>
        )}
      </div>
      <Link data-s="all-projects" href="/portfolio" className={`kitchen-all ${brush.className}`} onClick={(e) => throughRoom(e, '/portfolio')}>
        View all projects
        <svg viewBox="0 0 54 26" aria-hidden="true">
          <path d="M3 15C16 8 30 9 48 13M36 4C41 8 45 11 50 13C45 15 40 18 37 23" />
        </svg>
      </Link>
    </div>
  )
}

// Once the smoke has gone, tea for two stands on the same bench as everything
// before it. The tag on the visitor's tea bag is the button.
const Cup = ({ name, text }) => (
  <div data-s={name} className="kitchen-cup" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img data-from={26} data-src={`/paint/kitchen/${name}.webp`} alt="" draggable={false} />
    <span className={brush.className}>{text}</span>
  </div>
)
const Tea = ({ onFocus }) => {
  // the steam of the visitor's own cup covers the page and lifts off the whole
  // kitchen, on the way to the coffee table
  const write = (e) => {
    const cup = document.querySelector('[data-s="cup-you"] img').getBoundingClientRect()
    throughRoom(e, '/contact', [cup.left + cup.width * 0.45, cup.top + cup.height * 0.2])
  }
  return (
  <div className="kitchen-stage kitchen-tea">
    <div data-s="set-tea" className="kitchen-set">
      <Counter />
      <div aria-hidden="true">{paints(26, ['teapot'])}</div>
      <Cup name="cup-rain" text="Rain" />
      <Cup name="cup-you" text="You" />
      <div aria-hidden="true">{paints(26, copies('steam#tea', 6))}</div>
    </div>
    <div data-s="tea-tag" className="tea-tag">
      <Link className="talk-button" href="/contact" onFocus={onFocus} onClick={write}>
        Email me
      </Link>
    </div>
  </div>
  )
}

const Talk = () => (
  <div className="kitchen-talk-hold">
    <div
      id="lets-talk"
      className="portfolio-talk kitchen-talk w-full min-h-screen flex flex-col gap-16 items-center justify-center text-center"
    >
      <div className="talk-heading">
        <h1 className={`portfolio-talk-title font-semibold ${brush.className}`}>Let&apos;s talk about your project!</h1>
        <FunFact>Ukulele strumming by me.</FunFact>
      </div>
    </div>
    <div className="kitchen-talk-pause"></div>
  </div>
)

// The home page after (and behind) its opening: one stage that stays put
// while the document scrolls. `director.js` moves everything on it from the
// scroll position; React only renders it once.
const KitchenStory = ({ children }) => {
  const root = useRef(null)
  const director = useRef(null)
  const [act, setAct] = useState(-1)
  const relayout = useRef(() => director.current?.layout())
  useEffect(() => {
    director.current = createDirector(root.current, setAct)
    // the coffee table's pictures, once the closing screen is near
    const near = new IntersectionObserver(([talk]) => {
      if (!talk.isIntersecting) return
      prepareScene('coffee-table')
      near.disconnect()
    }, { rootMargin: '150% 0px' })
    near.observe(root.current.querySelector('.kitchen-talk-hold'))
    return () => {
      near.disconnect()
      director.current.destroy()
    }
  }, [])

  return (
    <div className="kitchen-home" ref={root}>
      <div className="kitchen-wall" aria-hidden="true">
        <svg data-s="light" viewBox="0 0 100 100" width="150" height="150" preserveAspectRatio="none">
          <path fill="#fde58e" />
        </svg>
      </div>
      <div data-s="probe" className="kitchen-probe" aria-hidden="true"></div>

      <div className="kitchen-stage">
        <div data-s="desk" className="kitchen-desk">
          <DeskScene>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="desk-pots" src="/paint/kitchen/pots.webp" alt="" loading="lazy" />
          </DeskScene>
        </div>

        {/* the opening's own laptop: the camera moves in on it for the first
            picture, where its screen turns to a chart */}
        <div data-s="laptop" className="story-laptop" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/paint/laptop.webp" alt="" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="laptop-chart" data-from={0} data-src="/paint/kitchen/chart.webp" alt="" draggable={false} />
        </div>

        {/* a little bit about me */}
        <div className="about-strip">
          {/* Rain's own drawings hide among the painted things; director.js
              has their places */}
          <Doodle id="mask-framed" data-s="mask-framed" />
          <Doodle id="cactus-sombrero" data-s="cactus-sombrero" />
          <div aria-hidden="true">
            {paints(0, ['boots', 'cooking', 'flower-pot', 'stem', 'leaf-b', 'leaf-a', 'leaf-a#2', 'leaf-b#2', 'leaf-a#3'])}
            {paints(3, ['guitar', 'ukulele', 'keys', 'polaroid', 'polaroid#2', 'camera', 'hills', 'tent'])}
          </div>
          <Doodle id="strawberry" data-s="strawberry" />
          <Doodle id="campervan" data-s="campervan" />
        </div>

        {/* make things simpler; problem first */}
        <div data-s="set-pasta" className="kitchen-set">
          <Counter />
          {tools.slice(0, 6).map(([name, text]) => (
            <Bottle key={name} name={name} text={text} />
          ))}
          <div aria-hidden="true">{paints(10, ['plate'])}</div>
          <Doodle id="icecream" data-s="icecream" />
        </div>
        <canvas data-s="ink" className="kitchen-ink" aria-hidden="true"></canvas>
        {/* the red line runs behind the notes */}
        <div className="about-strip about-notes" aria-hidden="true">
          {copies('note#', 5).map((name) => (
            // placed by the director, swaying by itself
            <div key={name} data-s={name} className="about-note">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-from={3} data-src="/paint/kitchen/note.webp" alt="" draggable={false} />
            </div>
          ))}
        </div>
        <div data-s="set-pasta-front" className="kitchen-set">
          <div data-s="food" className="kitchen-food" aria-hidden="true">{paints(10, ['nest', 'sauce', 'basil', 'gloss', 'oil'])}</div>
          <Bottle name="jug" text={tools[6][1]} />
          <Words id="simpler" title="Make things simpler." sub="Complex doesn't have to be complicated." />
          <Words id="problem" title="Problem first. Tool second." sub="Use technology with purpose." />
        </div>

        {/* automate; fresh out of the kitchen; create */}
        <div data-s="set-pot" className="kitchen-set">
          <Counter />
          {/* the red line again, behind everything that happens here */}
          <canvas data-s="thread" className="kitchen-ink" aria-hidden="true"></canvas>
          <div data-s="peel-group" aria-hidden="true">
            {paints(17, ['machine-back', 'roller'])}
            {paints(17, copies('spud#in', 8))}
            {paints(17, copies('spud-peeled#in', 8))}
            {paints(17, ['machine-front', 'wheel'])}
            {paints(17, copies('peel-b#', 8))}
            {paints(17, copies('spud-shadow#', 3))}
          </div>
          <div aria-hidden="true">
            {paints(17, ['pot-back', 'soup'])}
            {paints(17, copies('bubble#', 7))}
            {paints(17, [...copies('spud-peeled#done', 3), 'spud-peeled#more'])}
            {paints(17, copies('spud-peeled#out', 8))}
            {paints(17, copies('steam#', 3))}
          </div>
          <LatestProjects onFocus={() => director.current?.showProjects()} onChange={relayout.current} />
          <div aria-hidden="true">
            {paints(17, ['pot-front', 'lid'])}
          </div>
          <Doodle id="pie" data-s="pie" />
          {/* said by the red line, at its arrow */}
          <p data-s="more" className="kitchen-more">
            <svg viewBox="0 0 120 62" preserveAspectRatio="none" aria-hidden="true">
              <path d="M43 49.5C34 49 27 47.6 21 45.2C10 41 2.5 34.5 2.6 26C2.8 11.5 28 2.6 62 2.7C95 2.8 117.4 11 117.4 26C117.4 41 94 50.4 58 50C52 55 38 60.6 25 60.4C33.5 58 40 54.5 43 49.5Z" />
            </svg>
            <span>Keep going</span>
          </p>
          <div data-s="peel-group-2" aria-hidden="true">
            {paints(17, ['hand-left', 'basket-back'])}
            {paints(17, copies('heap', 7).map((n, i) => `${i % 2 ? 'spud-b' : 'spud'}#${n}`))}
            {paints(17, ['basket-front', 'peel-pile'])}
            {paints(17, copies('spud#fly', 8))}
            {paints(17, ['spud#hand', 'spud-peeled#hand', 'hand-left-thumb', 'peel#live', 'hand-right'])}
            {paints(17, copies('spud#next', 2))}
            {paints(17, copies('peel#', 6))}
          </div>
          <Words id="boring" title="Automate the boring stuff." sub="So that you can just enjoy the fun part." />
          {/* said by someone just off the left of the screen */}
          <div className="kitchen-words kitchen-speech">
            <div data-s="speech" className="speech">
              <Written as="h2" s="fresh" text="Fresh out of the kitchen." brush className={brush.className} />
            </div>
          </div>
          <Words id="curious" title="Create out of curiosity." sub="Sometimes, just because I want to." />
        </div>

        {/* over the red line, so nothing crosses the words */}
        <div className="kitchen-words">
          <Written as="h2" s="about-title" text="A little bit about me." brush className={brush.className} />
        </div>
        {about.map((text, i) => (
          <Written key={text} s={`about-${i}`} text={text} className="about-copy" />
        ))}
      </div>

      {children}
      <canvas data-s="name" className="kitchen-ink kitchen-name" aria-hidden="true"></canvas>
      <p data-s="down" className="kitchen-down" aria-hidden="true">scroll down</p>
      <div className="kitchen-run"></div>
      <Tea onFocus={() => director.current?.showTalk()} />
      <Talk />

      <div className="kitchen-smoke" aria-hidden="true">
        {Array.from({ length: 15 }, (_, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={i} data-from={26} data-src={`/paint/kitchen/smoke-${'abc'[i % 3]}.webp`} alt="" />
        ))}
      </div>
      <ActDots act={act} go={(i) => director.current?.goTo(i)} prepare={() => director.current?.prepare()} />
    </div>
  )
}

export default KitchenStory
