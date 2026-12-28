import Image from 'next/image'
import { brush } from '@/app/fonts'
import { slipSrc } from './package'

// A project's page, from its blocks. What each may hold is in
// lib/portfolio/schema.js; a new kind of block needs a line there and one here.
const words = { website: 'Visit the website', github: 'See the code', figma: 'Open the design', youtube: 'Watch the video' }
const kinds = { can: 'Development', bag: 'Design', box: 'Media production' }

const Head = ({ children }) => (children ? <h3 className={brush.className}>{children}</h3> : null)
const Film = ({ src, title }) => <iframe className="film" src={src} title={title} loading="lazy" allow="fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
const Picture = ({ src, alt, under }) => (
  // the small one that came out of the package holds its place meanwhile
  <Image className="shot" src={src} alt={alt} width={1200} height={900} sizes="(max-width: 767px) 94vw, 62vw" style={under && { backgroundImage: `url("${under}")` }} />
)
const Points = ({ as: List, title, items }) => items?.length ? <><Head>{title}</Head><List>{items.map((text, i) => <li key={i}>{text}</li>)}</List></> : null

const draw = {
  picture: ({ src, alt }, project) => {
    if (src) return <Picture src={src} alt={alt ?? ''} />
    if (project.film) return <Film src={project.film} title={project.title} />
    return <Picture src={project.picture} alt={alt ?? `Picture of ${project.title}`} under={slipSrc(project)} />
  },
  video: ({ url, title }, project) => <Film src={url} title={title ?? project.title} />,
  lead: ({ text }) => <p className="lead">{text}</p>,
  text: ({ title, text }) => <><Head>{title}</Head>{text.split(/\n\s*\n/).map((part, i) => <p key={i}>{part}</p>)}</>,
  list: (block) => <Points as="ul" {...block} />,
  steps: (block) => <Points as="ol" {...block} />,
  cards: ({ title, cards }) => cards?.length ? <><Head>{title}</Head><div className="cards">{cards.map((card, i) => <section key={i}><h4 className={brush.className}>{card.title}</h4><p>{card.text}</p></section>)}</div></> : null,
  note: ({ text }) => <p className="note">{text}</p>,
  skills: ({ title }, { skills }) => skills.length ? <div className="facts"><Head>{title ?? 'Ingredients'}</Head><p>{skills.join(', ')}.</p></div> : null,
  links: (_, { links }) => links.length ? <div className="links">{links.map(({ site, url }) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{words[site]}</a>)}</div> : null,
}
// for a project that has no page of its own
const usual = ({ desc }) => [{ type: 'picture' }, { type: 'text', text: desc }, { type: 'links' }, { type: 'skills' }]

export default function ProjectPage({ project }) {
  const blocks = (project.blocks ?? usual(project)).filter(({ type }) => draw[type])
  const all = (list) => list.map((block, i) => {
    const drawn = draw[block.type](block, project)
    return drawn && <div key={i} className={`block block-${block.type}`}>{drawn}</div>
  })
  const side = blocks.findIndex((block) => block.beside)
  return (
    <>
      <h2 className={brush.className}>{project.title}</h2>
      <p className="meta"><b>{kinds[project.kind]}</b>{project.hashtag && <span>{project.hashtag}</span>}</p>
      {side < 0 ? all(blocks) : <>{all(blocks.slice(0, side))}<div className="beside">{all([blocks[side]])}<div>{all(blocks.slice(side + 1))}</div></div></>}
    </>
  )
}
