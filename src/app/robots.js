import { isPreview, site } from '@/lib/site'

// A preview may be read too: only so can its "noindex" (layout.js) be seen.
export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, ...(!isPreview && { sitemap: `${site}/sitemap.xml` }) }
}
