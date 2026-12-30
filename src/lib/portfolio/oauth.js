import { originOf } from './access'

// Two doors with the same key, but what is given for one does not open the
// other: an AI that reads letters from strangers cannot change the projects with
// it, and one that keeps the projects cannot read the letters.
const DOORS = { portfolio: '/api/mcp', letters: '/api/mcp/letters' }
export const SCOPES = Object.keys(DOORS)
export const HOUR = 3600
export const resourceOf = (req, door) => `${originOf(req)}${DOORS[door]}`
export const metadataOf = (req, door) => `${originOf(req)}/.well-known/oauth-protected-resource${DOORS[door]}`
// Which door an address belongs to, if any
export const doorOf = (req, resource) => SCOPES.find((door) => resourceOf(req, door) === resource)
// Which one a program asks for. Some name only the scope; one that names neither means the portfolio
export const doorAsked = (req, params) => (params.has('resource') ? doorOf(req, params.get('resource')) : params.get('scope') === 'letters' ? 'letters' : 'portfolio')
export const open = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Cache-Control': 'no-store' }
export const fail = (error, error_description, status = 400) => Response.json({ error, error_description }, { status, headers: open })

const isLoopback = (url) => url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)
export function isReturn(address) {
  if (typeof address !== 'string' || address.length > 500 || !URL.canParse(address)) return false
  const url = new URL(address)
  return !url.hash && !url.username && (url.protocol === 'https:' || isLoopback(url))
}
// Exactly as registered; only a program on one's own computer may change its port.
export function sameReturn(known, given) {
  if (known === given) return true
  const [a, b] = [new URL(known), new URL(given)]
  if (!isLoopback(a) || !isLoopback(b)) return false
  a.port = b.port = ''
  return a.href === b.href
}
