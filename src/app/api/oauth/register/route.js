import { hasKey, sign } from '@/lib/portfolio/access'
import { fail, HOUR, isReturn, open } from '@/lib/portfolio/oauth'

// A program introduces itself. Nothing is kept: its id is a signed note of
// what it said. This gives it no access; that takes the key, on the next page.
export async function POST(req) {
  if (!hasKey()) return new Response(null, { status: 404 })
  const { redirect_uris: returns, client_name: name } = (await req.json().catch(() => null)) ?? {}
  if (!Array.isArray(returns) || !returns.length || returns.length > 5 || !returns.every(isReturn)) return fail('invalid_redirect_uri', 'redirect_uris must be one to five https or loopback addresses')
  const client = { name: String(name ?? 'An AI program').slice(0, 80), returns }
  return Response.json(
    { client_id: sign('client', client, 10 * 365 * 24 * HOUR), client_name: client.name, redirect_uris: returns, grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' },
    { status: 201, headers: open },
  )
}
export const OPTIONS = () => new Response(null, { status: 204, headers: open })
