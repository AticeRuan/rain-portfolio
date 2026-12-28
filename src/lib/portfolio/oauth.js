import { originOf } from './access'

export const SCOPE = 'portfolio'
export const HOUR = 3600
export const resourceOf = (req) => `${originOf(req)}/api/mcp`
export const metadataOf = (req) => `${originOf(req)}/.well-known/oauth-protected-resource/api/mcp`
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
