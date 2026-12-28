import { NextResponse } from 'next/server'
import { hasKey, isKey, bearer, open, spend, turnAway } from '@/lib/portfolio/access'
import { answer, refuse } from '@/lib/portfolio/answers'
import { keepPicture } from '@/lib/portfolio/pictures'

const MOST = 4 * 1024 * 1024 // Vercel takes no more than 4.5 MB

// Takes a picture as the body of the request and gives back its address, for a
// project's `img` or a block's `src`. It needs the key, or an upload link.
export async function POST(req) {
  const link = open('picture', new URL(req.url).searchParams.get('link'))
  if (!link && !(hasKey() && isKey(bearer(req)))) return turnAway(req) ?? refuse(['This link has run out'], 401)
  if (Number(req.headers.get('content-length')) > MOST) return refuse(['The picture is larger than 4 MB'], 413)
  return answer(async () => {
    const bytes = Buffer.from(await req.arrayBuffer())
    if (bytes.length > MOST) return refuse(['The picture is larger than 4 MB'], 413)
    let src
    try {
      if (link && !(await spend(link))) return refuse(['This link has been used already'], 401)
      src = await keepPicture(bytes, link?.picture)
    } catch (error) {
      if (/unsupported image|corrupt|exceeds pixel limit|Input/i.test(error.message)) return refuse(['This is not a picture that can be read'], 415)
      throw error
    }
    return NextResponse.json({ success: true, src }, { status: 201 })
  })
}

// The page behind an upload link.
export function GET(req) {
  const link = new URL(req.url).searchParams.get('link')
  if (!open('picture', link)) return new Response('This upload link has run out. Ask for a new one.', { status: 404 })
  return new Response(PAGE, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' },
  })
}
const PAGE = `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Add a picture</title>
<style>body{font:18px/1.5 system-ui;background:#f6c94c;color:#17352e;display:grid;place-items:center;min-height:90vh;margin:0}main{background:#fffdf2;padding:32px;border-radius:16px;width:min(420px,86vw)}h1{font-size:24px;margin:0 0 12px}input{font:inherit;width:100%}img{display:block;max-width:100%;max-height:40vh;margin-top:16px}</style>
<main><h1>Add a picture</h1><p id="say" role="status">Choose the picture for your project.</p><input type="file" accept="image/*" aria-label="Picture"><div id="shown"></div></main>
<script>
const say=(t)=>{document.getElementById('say').textContent=t}
document.querySelector('input').onchange=async(e)=>{
  const file=e.target.files[0]; if(!file)return
  e.target.disabled=true; say('Sending…')
  try{
    const picture=await createImageBitmap(file,{imageOrientation:'from-image'})
    const s=Math.min(1,1800/Math.max(picture.width,picture.height))
    const c=document.createElement('canvas'); c.width=Math.round(picture.width*s); c.height=Math.round(picture.height*s)
    c.getContext('2d').drawImage(picture,0,0,c.width,c.height)
    const body=await new Promise((r)=>c.toBlob(r,'image/jpeg',.9))
    const answer=await fetch(location.href,{method:'POST',body})
    const {src,message}=await answer.json()
    if(!answer.ok)throw new Error(message)
    const img=new Image(); img.src=src; img.alt='The picture you added'; document.getElementById('shown').replaceChildren(img)
    e.target.remove(); say('It is there. You can go back to your chat now.')
  }catch(error){ e.target.disabled=false; say(error.message||'That did not work. Please try again.') }
}
</script></html>`
