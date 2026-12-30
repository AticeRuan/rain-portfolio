import { createMcpHandler } from '@modelcontextprotocol/server'
import { bearer, hasKey, open, originOf } from './access'
import { metadataOf, open as shared, resourceOf } from './oauth'

// An MCP server behind one of the doors of oauth.js. Only Rain can let an AI in:
// see README, "Connecting an AI".
export function behind(door, server) {
  async function handle(req) {
    if (!hasKey()) return new Response(null, { status: 404 })
    const pass = open('access', bearer(req))
    if (pass?.resource !== resourceOf(req, door)) {
      return Response.json({ error: 'invalid_token' }, { status: 401, headers: { ...shared, 'Access-Control-Expose-Headers': 'WWW-Authenticate', 'WWW-Authenticate': `Bearer resource_metadata="${metadataOf(req, door)}", scope="${door}"` } })
    }
    return createMcpHandler(() => server(originOf(req))).fetch(req)
  }
  return { GET: handle, POST: handle, DELETE: handle, OPTIONS: () => new Response(null, { status: 204, headers: { ...shared, 'Access-Control-Allow-Methods': 'GET, POST, DELETE' } }) }
}
