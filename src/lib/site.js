// Where the site lives, and what each page tells search engines and shared links.
export const site = 'https://www.rain-ruan.info'
export const me = 'Rain Ruan'
const card = { url: '/share.jpg', width: 1200, height: 630, alt: 'The hand-painted kitchen of Rain Ruan, developer and designer' }

// Only a preview says so itself: without the variable a page counts as live.
export const isPreview = Boolean(process.env.VERCEL_ENV) && process.env.VERCEL_ENV !== 'production'

// The name of a tab, also when the page changes without loading (pantry.jsx)
export const tabTitle = (title) => `${title} | ${me}`

// Whole words, as many as a search result has room for
export function short(text, most = 160) {
  const line = text.replace(/\s+/g, ' ').trim()
  if (line.length <= most) return line
  const cut = line.slice(0, most)
  const end = cut.lastIndexOf(' ')
  return `${cut.slice(0, end > most / 2 ? end : most).replace(/[\s,;:.–—-]+$/, '')}…`
}

// `path` is the page's one true address: the same page under another one (the
// deployment's own, or with something behind a "?") counts as this.
export function pageMeta({ title, description, path, image }) {
  const images = [image ?? card]
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', siteName: me, locale: 'en_NZ', title, description, url: path, images },
    twitter: { card: 'summary_large_image', title, description, images },
  }
}
