import { createHash, randomUUID } from 'node:crypto'
import { isSpent, open as read, sign, spend } from '@/lib/portfolio/access'
import { doorOf, fail, HOUR, open } from '@/lib/portfolio/oauth'

const LONG = 60 * 24 * HOUR // signed in for as long as it is used once in 60 days

// `line` ties together all the tokens that follow from one sign-in
function tokens(req, { client, resource, line }) {
  return Response.json(
    { access_token: sign('access', { client, resource, line }, HOUR), token_type: 'Bearer', expires_in: HOUR, refresh_token: sign('refresh', { client, resource, line }, LONG), scope: doorOf(req, resource) },
    { headers: open },
  )
}
export async function POST(req) {
  const params = new URLSearchParams(await req.text())
  const client = read('client', params.get('client_id'))
  if (!client) return fail('invalid_client', 'This program is not known here', 401)
  // for the door that was agreed on, and no other
  const elsewhere = ({ resource }) => !doorOf(req, resource) || (params.get('resource') ?? resource) !== resource
  const refuse = () => fail('invalid_target', 'These tokens are only for what was agreed on when signing in')
  try {
    if (params.get('grant_type') === 'authorization_code') {
      const code = read('code', params.get('code'))
      const proof = createHash('sha256').update(params.get('code_verifier') ?? '').digest('base64url')
      if (!code || code.client !== client.id || code.back !== params.get('redirect_uri') || code.challenge !== proof) return fail('invalid_grant', 'This code does not work, or no longer')
      if (elsewhere(code)) return refuse()
      if (!(await spend(code))) return fail('invalid_grant', 'This code does not work, or no longer')
      return tokens(req, { client: client.id, resource: code.resource, line: randomUUID() })
    }
    if (params.get('grant_type') === 'refresh_token') {
      const old = read('refresh', params.get('refresh_token'))
      if (!old || old.client !== client.id || (await isSpent(old.line))) return fail('invalid_grant', 'Sign in again')
      if (elsewhere(old)) return refuse()
      if (!(await spend(old))) {
        // used twice: someone else may have it, so that sign-in ends here
        await spend({ id: old.line, until: Math.floor(Date.now() / 1000) + LONG })
        return fail('invalid_grant', 'Sign in again')
      }
      return tokens(req, old)
    }
    return fail('unsupported_grant_type', 'Use authorization_code or refresh_token')
  } catch (error) {
    console.error('Token:', error)
    return fail('temporarily_unavailable', 'Try again shortly', 503)
  }
}
export const OPTIONS = () => new Response(null, { status: 204, headers: open })
