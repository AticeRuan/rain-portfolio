import Image from 'next/image'
import { Cooking, useCooked } from '../cooking'
import Compare from './compare'
import { slipSrc } from './package'

// A project's page, from its blocks. What each may hold is in
// lib/portfolio/schema.js; a new kind of block needs a line there and one here.
const words = { website: 'Visit the website', github: 'See the code', figma: 'Open the design', youtube: 'Watch the video' }
const kinds = { can: 'Development', bag: 'Design', box: 'Media production' }

const stages = { building: 'In development', trial: 'On trial', live: 'Live', finished: 'Finished', paused: 'On hold', retired: 'No longer online' }
const day = (when) => new Date(when).toLocaleDateString('en-NZ', { timeZone: 'UTC', year: 'numeric', ...(when.length > 4 && { month: when.length > 7 ? 'short' : 'long' }), ...(when.length > 7 && { day: 'numeric' }) })

const numbers = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']

// What is over needs no "as of" day, which would read as the day it ended.
const Status = ({ stage, text, on }) => stage === 'finished'
  ? <p className="status finished"><b>{text ?? stages.finished}</b></p>
  : <p className={`status ${stage}`}><b>{stages[stage]}</b>{text && <span>{text}</span>}<small>{day(on)}</small></p>
const Head = ({ children }) => (children ? <h3>{children}</h3> : null)
const Film = ({ src, title }) => <iframe className="film" src={src} title={title} loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
function Picture({ src, alt, under, size: [width, height] = [1200, 900] }) {
  const [here, img] = useCooked()
  return (
    <span className="frame">
      {!here && <Cooking />}
      {/* the small one that came out of the package holds its place meanwhile */}
      <Image className="shot" src={src} alt={alt} width={width} height={height} sizes="(max-width: 767px) 94vw, 62vw" style={under && { backgroundImage: `url("${under}")` }} {...img} />
    </span>
  )
}
const Text = ({ of }) => of.split(/\n\s*\n/).map((part, i) => <p key={i}>{part}</p>)
const Points = ({ as: List, title, items }) => items?.length ? <><Head>{title}</Head><List>{items.map((text, i) => <li key={i}>{text}</li>)}</List></> : null

const draw = {
  picture: ({ src, alt, size }, project) => {
    if (src) return <Picture src={src} alt={alt ?? ''} size={size} />
    if (project.film) return <Film src={project.film} title={project.title} />
    return <Picture src={project.picture} alt={alt ?? `Picture of ${project.title}`} under={slipSrc(project)} size={project.size} />
  },
  video: ({ url, title }, project) => <Film src={url} title={title ?? project.title} />,
  lead: ({ text }) => <p className="lead">{text}</p>,
  text: ({ title, text }) => <><Head>{title}</Head><Text of={text} /></>,
  chapter: ({ title, when, text, src, alt, size, number }) => <section className="chapter">
    <p className="number">Chapter {numbers[number - 1] ?? number}{when && <span>{day(when)}</span>}</p>
    {src && <Picture src={src} alt={alt ?? ''} size={size} />}
    <Head>{title}</Head>
    <div className="told"><Text of={text} /></div>
  </section>,
  compare: ({ title, ...pictures }) => <><Head>{title}</Head><Compare {...pictures} /></>,
  list: (block) => <Points as="ul" {...block} />,
  steps: (block) => <Points as="ol" {...block} />,
  cards: ({ title, cards }) => cards?.length ? <><Head>{title}</Head><div className="cards">{cards.map((card, i) => <section key={i}><h4>{card.title}</h4><p>{card.text}</p></section>)}</div></> : null,
  glance: ({ title }, { glance }) => glance.length ? <><Head>{title}</Head><dl className="glance">{glance.map(({ label, value }, i) => <div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></> : null,
  flow: ({ title }, { flow }) => flow.length ? <><Head>{title ?? 'How it is used'}</Head><ol className="flow">{flow.map((step, i) => <Step key={i} {...step} i={i} last={i === flow.length - 1} />)}</ol></> : null,
  timeline: ({ title }, { timeline }) => timeline.length ? <><Head>{title ?? 'How it grew'}</Head><ol className="timeline">{timeline.map(({ when, title, text, next }, i) => <li key={i} className={next ? 'next' : undefined}><span>{next ? 'Next' : when && when !== timeline[i - 1]?.when && day(when)}</span><div><h4>{title}</h4>{text && <p>{text}</p>}</div></li>)}</ol></> : null,
  why: (_, { story }) => <div className="why">{story.why && <section><Head>Why I made it</Head><Text of={story.why} /></section>}{story.solves && <section><Head>What it solves</Head><Text of={story.solves} /></section>}</div>,
  making: (_, { story }) => <>
    {story.hard?.length > 0 && <><Head>What was hard</Head><div className="hard">{story.hard.map(({ title, text }, i) => <section key={i}><h4>{title}</h4><Text of={text} /></section>)}</div></>}
    {story.making && <><Head>How it was made</Head><Text of={story.making} /></>}
    {story.learnt && <><Head>What I learnt</Head><Text of={story.learnt} /></>}
    {story.outcome && <><Head>Outcome</Head><Text of={story.outcome} /></>}
  </>,
  note: ({ text }) => <p className="note">{text}</p>,
  skills: ({ title }, { skills }) => skills.length ? <div className="facts"><Head>{title ?? 'Ingredients'}</Head><p>{skills.join(', ')}.</p></div> : null,
  links: (_, { links }) => links.length ? <div className="links">{links.map(({ site, url }) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{words[site]}</a>)}</div> : null,
}
// The path runs there and back, three steps wide; on a phone straight down.
function Step({ title, text, ways, i, last }) {
  const row = Math.floor(i / 3), back = row % 2, place = i % 3
  const to = last ? null : place === 2 ? 'down' : back ? 'left' : 'right'
  return (
    <li style={{ '--row': row + 1, '--col': back ? 3 - place : place + 1 }}>
      <b>{i + 1}</b>
      <h4>{title}</h4>
      {text && <p>{text}</p>}
      {ways?.length > 0 && <ul>{ways.map((way, i) => <li key={i}>{way}</li>)}</ul>}
      {to && <svg className={to} viewBox="0 0 44 26" aria-hidden="true"><path d="M2 14.5C9 10.6 19 10.2 30 12.1L25.3 4.6C24.6 2.3 27.4 1 29 2.9L42 12.6C43 13.6 42.9 14.8 41.8 15.6L29.4 24.3C27.2 25.4 25 23.4 26.4 21.4L30.3 16.6C19 15.6 10.6 16.2 4 18.4C1.300 18.900 .4 15.700 2 14.500Z" /></svg>}
    </li>
  )
}

// What a project has and its page gives no place yet goes to the usual one:
// the facts above the first piece of text, the rest before the ingredients.
function placed(blocks, project) {
  const list = [...blocks]
  const { why, solves, hard, making, learnt, outcome } = project.story
  const has = { why: why || solves, making: hard?.length || making || learnt || outcome }
  const missing = (type) => (type in has ? has[type] : project[type].length) && !list.some((block) => block.type === type)
  const before = (types) => { const at = list.findIndex(({ type }) => types.includes(type)); return at < 0 ? list.length : at }
  const start = () => { const at = list.findIndex(({ type }) => !['lead', 'picture', 'video'].includes(type)); return at < 0 ? list.length : at }
  if (missing('flow')) list.splice(start(), 0, { type: 'flow' })
  if (missing('why')) list.splice(start(), 0, { type: 'why' })
  if (missing('glance')) list.splice(start(), 0, { type: 'glance' })
  if (missing('timeline')) list.splice(before(['skills', 'links', 'note']), 0, { type: 'timeline' })
  if (missing('making')) list.splice(before(['skills', 'links', 'note']), 0, { type: 'making' })
  return list
}

// for a project that has no page of its own
const usual = ({ desc }) => [{ type: 'picture' }, { type: 'text', text: desc }, { type: 'links' }, { type: 'skills' }]

export default function ProjectPage({ project }) {
  const blocks = placed(project.blocks ?? usual(project), project).filter(({ type }) => draw[type])
    .map((block, i, list) => (block.type === 'chapter' ? { ...block, number: list.slice(0, i + 1).filter(({ type }) => type === 'chapter').length } : block))
  const all = (list) => list.map((block, i) => {
    const drawn = draw[block.type](block, project)
    return drawn && <div key={i} className={`block block-${block.type}`}>{drawn}</div>
  })
  const side = blocks.findIndex((block) => block.beside)
  return (
    <>
      <h2>{project.title}</h2>
      {project.subtitle && <p className="subtitle">{project.subtitle}</p>}
      <p className="meta"><b>{kinds[project.kind]}</b>{project.hashtag && <span>{project.hashtag}</span>}</p>
      {project.status && <Status {...project.status} />}
      {side < 0 ? all(blocks) : <>{all(blocks.slice(0, side))}<div className="beside">{all([blocks[side]])}<div>{all(blocks.slice(side + 1))}</div></div></>}
    </>
  )
}
