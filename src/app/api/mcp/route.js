import { createMcpHandler } from '@modelcontextprotocol/server'
import { bearer, hasKey, open, originOf } from '@/lib/portfolio/access'
import { metadataOf, open as shared, resourceOf, SCOPE } from '@/lib/portfolio/oauth'
import { portfolioServer } from '@/lib/portfolio/tools'

// The portfolio for an AI. Only Rain can let one in: see README, "Connecting an AI".
async function handle(req) {
  if (!hasKey()) return new Response(null, { status: 404 })
  const pass = open('access', bearer(req))
  if (pass?.resource !== resourceOf(req)) {
    return Response.json({ error: 'invalid_token' }, { status: 401, headers: { ...shared, 'Access-Control-Expose-Headers': 'WWW-Authenticate', 'WWW-Authenticate': `Bearer resource_metadata="${metadataOf(req)}", scope="${SCOPE}"` } })
  }
  return createMcpHandler(() => portfolioServer(originOf(req))).fetch(req)
}
export { handle as GET, handle as POST, handle as DELETE }
export const OPTIONS = () => new Response(null, { status: 204, headers: { ...shared, 'Access-Control-Allow-Methods': 'GET, POST, DELETE' } })
