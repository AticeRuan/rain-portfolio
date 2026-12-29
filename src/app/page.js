import Homepage from '@/components/home/homepage'
import { links } from '@/components/fridge/fridgeLayout'
import { me, pageMeta, site } from '@/lib/site'

const about = 'Rain Ruan makes websites, apps and designs in New Zealand.'
const description = `${about} Step into the hand-painted kitchen to see the projects and say hello.`

export const metadata = pageMeta({ title: `${me}'s Kitchen | Portfolio of a Creative Technologist`, description, path: '/' })

// Tells search engines whose site this is, and which profiles are the same Rain Ruan.
const who = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${site}/#website`, url: `${site}/`, name: me, publisher: { '@id': `${site}/#rain` } },
    {
      '@type': 'ProfilePage', '@id': `${site}/#page`, url: `${site}/`, isPartOf: { '@id': `${site}/#website` },
      mainEntity: {
        '@type': 'Person', '@id': `${site}/#rain`, name: me, url: `${site}/`,
        jobTitle: 'Designer and Developer', description: about,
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
