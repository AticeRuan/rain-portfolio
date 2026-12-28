import { hasKey, originOf } from '@/lib/portfolio/access'
import { open, resourceOf, SCOPE } from '@/lib/portfolio/oauth'

export async function GET(req, { params }) {
  const path = (await params).path?.join('/') ?? 'api/mcp'
  if (!hasKey() || path !== 'api/mcp') return new Response(null, { status: 404 })
  return Response.json({ resource: resourceOf(req), authorization_servers: [originOf(req)], scopes_supported: [SCOPE], bearer_methods_supported: ['header'] }, { headers: open })
}
