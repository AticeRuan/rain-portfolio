import Homepage from '@/components/home/homepage'
import { links } from '@/components/fridge/fridgeLayout'
import { me, pageMeta, site } from '@/lib/site'

const description = 'A portfolio website for Rain Ruan, a designer and developer based in New Zealand.'

export const metadata = pageMeta({ title: `${me}'s Kitchen | Portfolio of a Developer & Designer`, description, path: '/' })

// Tells search engines whose site this is, and which profiles are the same Rain Ruan.
const who = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: me, publisher: { '@id': `${site}/#rain` } },
    {
      '@type': 'ProfilePage', '@id': `${site}/#page`, url: `${site}/`, isPartOf: { '@id': `${site}/#website` },
      mainEntity: {
        '@type': 'Person', '@id': `${site}/#rain`, name: me, url: `${site}/`,
        jobTitle: 'Designer and Developer', description,
        sameAs: links.map(({ href }) => href).filter((href) => href.startsWith('https:')),
      },
    },
  ],
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(who) }} />
      <Homepage />
    </>
  )
}
