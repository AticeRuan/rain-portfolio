import { isKey, open, originOf, sign } from '@/lib/portfolio/access'
import { doorAsked, resourceOf, sameReturn } from '@/lib/portfolio/oauth'

const safe = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const page = (body, status = 200) => new Response(
  `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Connect to Rain's portfolio</title>
<style>body{font:18px/1.5 system-ui;background:#f6c94c;color:#17352e;display:grid;place-items:center;min-height:90vh;margin:0}main{background:#fffdf2;padding:32px;border-radius:16px;width:min(440px,86vw);overflow-wrap:anywhere}h1{font-size:24px;line-height:1.2;margin:0 0 12px}input,button{font:inherit;box-sizing:border-box;width:100%;min-height:48px;padding:8px 12px;border-radius:10px;border:1.5px solid #17352e}button{margin-top:16px;background:#b3231f;color:#fff;border:0;font-weight:700}.bad{color:#b3231f;font-weight:600}</style>
<main>${body}</main></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'", 'Referrer-Policy': 'no-referrer' } },
)

// What is asked for, or null if there is nowhere safe to send an answer.
function read(params) {
  const client = open('client', params.get('client_id'))
  const back = params.get('redirect_uri')
  if (!client || !back || !URL.canParse(back) || !client.returns.some((known) => sameReturn(known, back))) return null
  return { client, back }
}
const sendBack = (req, back, params, answer) => {
  const url = new URL(back)
  const all = { ...answer, iss: originOf(req), ...(params.get('state') !== null && { state: params.get('state') }) }
  for (const [name, value] of Object.entries(all)) url.searchParams.set(name, value)
  return new Response(null, { status: 303, headers: { Location: url.href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } })
}
const wrong = (req, params) =>
  params.get('response_type') !== 'code' ? 'unsupported_response_type'
    : params.get('code_challenge_method') !== 'S256' || !/^[\w-]{43}$/.test(params.get('code_challenge') ?? '') ? 'invalid_request'
      : !doorAsked(req, params) ? 'invalid_target'
        : null

const DOES = {
  portfolio: (name) => `<h1>Let ${name} change your portfolio?</h1><p>It will be able to add projects and change them. It cannot delete any, and it cannot read your letters.</p>`,
  letters: (name) => `<h1>Let ${name} read your letters?</h1><p>It will be able to read what visitors wrote to you on the contact page, with their email addresses, and to mark letters as passed on. It cannot change your projects.</p>`,
}

function ask({ client, back }, params, door, bad) {
  const kept = [...params].filter(([name]) => name !== 'key').map(([name, value]) => `<input type="hidden" name="${safe(name)}" value="${safe(value)}">`).join('')
  const { hostname, protocol } = new URL(back)
  return page(
    `${DOES[door](safe(client.name))}<p>You will be sent to <b>${safe(hostname)}</b>.</p>${
      protocol === 'http:' ? '<p>That is a program on this computer. Go on only if you started this yourself.</p>' : ''
    }${bad ? '<p class="bad" role="alert">That is not the key.</p>' : ''}<form method="post"><label>Portfolio key<input type="password" name="key" required autofocus autocomplete="current-password"></label>${kept}<button>Connect</button></form>`,
    bad ? 401 : 200,
  )
}
const lost = () => page('<h1>This cannot be connected</h1><p>The program did not introduce itself properly. Start again from its settings.</p>', 400)

export function GET(req) {
  const { searchParams: params } = new URL(req.url)
  const asked = read(params)
  if (!asked) return lost()
  const error = wrong(req, params)
  return error ? sendBack(req, asked.back, params, { error }) : ask(asked, params, doorAsked(req, params))
}
export async function POST(req) {
  const params = new URLSearchParams(await req.text())
  const asked = read(params)
  if (!asked) return lost()
  const error = wrong(req, params)
  if (error) return sendBack(req, asked.back, params, { error })
  if (!isKey(params.get('key'))) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    return ask(asked, params, doorAsked(req, params), true)
  }
  const code = sign('code', { client: asked.client.id, back: asked.back, challenge: params.get('code_challenge'), resource: resourceOf(req, doorAsked(req, params)) }, 120)
  return sendBack(req, asked.back, params, { code })
}
