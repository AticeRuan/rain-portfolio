import { hasKey, originOf } from '@/lib/portfolio/access'
import { doorOf, open } from '@/lib/portfolio/oauth'

export async function GET(req, { params }) {
  const path = (await params).path?.join('/') ?? 'api/mcp'
  const resource = `${originOf(req)}/${path}`
  const door = doorOf(req, resource)
  if (!hasKey() || !door) return new Response(null, { status: 404 })
  return Response.json({ resource, authorization_servers: [originOf(req)], scopes_supported: [door], bearer_methods_supported: ['header'] }, { headers: open })
}
