'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { brush } from '@/app/fonts'
import Circle from '@/components/svg/circle'
import SkyScene from './skyScene'
import useRead from '@/hooks/useRead'
import { clamp, range, ease, noodlePoints, pathFrom, mix } from './kitchenMotion'
import './kitchenStory.css'

// Update only a scene's paint properties, not the entire React tree on scroll.
function useScene(ref, paint) {
  const latest = useRef(paint)
  latest.current = paint
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0, previous = -1, active = true
    const update = () => {
      frame=0
      const top=parseFloat(getComputedStyle(el).getPropertyValue('--kitchen-top')) || 96
      const sticky=el.firstElementChild
      const distance=Math.max(1,el.offsetHeight-sticky.offsetHeight)
      const p=media.matches?1:clamp((top-el.getBoundingClientRect().top)/distance)
      if(p!==previous) {
        previous=p
        el.style.setProperty('--progress',p)
        latest.current?.(el,p,media.matches)
      }
    }
    const queue=()=>{ if(active&&!frame) frame=requestAnimationFrame(update) }
    const resize=()=>{ previous=-1; queue() }
    const observer=new IntersectionObserver(entries=>{
      active=entries[0].isIntersecting
      if(active){ previous=-1; queue() }
      el.toggleAttribute('data-active',active)
    },{rootMargin:'160px'})
    observer.observe(el)
    window.addEventListener('scroll',queue,{passive:true})
    window.addEventListener('resize',resize)
    media.addEventListener('change',resize)
    update()
    return ()=>{
      cancelAnimationFrame(frame); observer.disconnect()
      window.removeEventListener('scroll',queue)
      window.removeEventListener('resize',resize)
      media.removeEventListener('change',resize)
    }
  },[ref])
}
function set(el,key,val){el.style.setProperty('--'+key,val)}
function Caption({title,children}) {
  return <div className="kitchen-caption"><h2 className={brush.className}>{title}</h2><p>{children}</p></div>
}
function Scene({id, length=2.5, paint, children, className=''}) {
  const ref=useRef(null)
  useScene(ref,paint)
  return <section id={id} ref={ref} className={`kitchen-scene ${className}`} style={{'--length':length}}>
    <div className="kitchen-sticky">{children}</div>
  </section>
}
function Art({children, className='', label}) {
  return <svg className={`kitchen-art ${className}`} viewBox="0 0 600 370" role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true}>{children}</svg>
}
function Counter() {
  return <div className="kitchen-counter" aria-hidden="true"><span className="kitchen-counter-edge"/></div>
}
function Line({d, className=''}) {
  return <path className={`kitchen-line ${className}`} d={d} fill="none" stroke="#b45339" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round"/>
}
const panels=[
  {name:'Work',copy:'By day, I work with data, write code and solve problems.'},
  {name:'Home',copy:"At home, I'm a mum of two."},
  {name:'Kitchen',copy:"You'll often find me in the kitchen, cooking up something new."},
  {name:'Plants',copy:'I love growing things.'},
  {name:'Music',copy:'I play the ukulele, guitar and piano, and sometimes write songs of my own.'},
  {name:'Photography',copy:'I enjoy capturing the little things in life.'},
  {name:'Travel',copy:"And exploring places I've never been."}
]
function AboutPicture({index}) {
  return <Art className="about-art">
    <g filter="url(#kitchen-paint)" className="about-objects" stroke="#17352e" strokeWidth="2.2" strokeLinejoin="round">
    {index===0&&<>
      <rect x="135" y="72" width="330" height="211" rx="12" fill="#285447"/>
      <rect x="148" y="84" width="304" height="185" rx="5" fill="#fffdf2"/>
      <path d="M116 283H484L461 299H139Z" fill="#a6c5b5"/>
      <path d="M180 240V110M180 240H421" opacity=".35" fill="none"/>
      {[0,1,2,3,4].map((n)=><rect key={n} x={190+n*43} y={228-[35,62,46,95,125][n]} width="26" height={[35,62,46,95,125][n]} fill={n%2?'#e3a257':'#7fa88d'} stroke="none"/>)}
      <path d="M197 191L236 164 279 183 322 137 366 122 414 102" fill="none" stroke="#b45339" strokeWidth="4"/>
      <g stroke="#17352e" opacity=".4"><path d="M199 103H242M199 116H225"/></g>
    </>}
    {index===1&&<>
      <path d="M114 273V155L300 44 486 155V273Z" fill="#fffdf2"/>
      <path d="M99 155L300 35 501 155" stroke="#b45339" strokeWidth="12" fill="none" strokeLinecap="round"/>
      <rect x="145" y="175" width="65" height="70" rx="2" fill="#b5dfce"/>
      <path d="M177 175V245M145 210H210" stroke="#fffdf2" strokeWidth="4"/>
      {[{x:300,y:160,r:24,h:89,c:'#b45339'},{x:367,y:179,r:19,h:74,c:'#659586'},{x:247,y:219,r:13,h:42,c:'#e3a257'}].map((v,i)=><g key={i}><circle cx={v.x} cy={v.y} r={v.r} fill="#dfae83"/><path d={`M${v.x-v.r*1.15} ${v.y+v.h}Q${v.x-v.r} ${v.y+v.r} ${v.x} ${v.y+v.r}Q${v.x+v.r} ${v.y+v.r} ${v.x+v.r*1.15} ${v.y+v.h}Z`} fill={v.c}/></g>)}
    </>}
    {index===2&&<>
      <ellipse cx="300" cy="297" rx="165" ry="24" fill="#b79158" opacity=".16" stroke="none"/>
      <path d="M140 184Q98 157 94 190Q94 219 149 220M460 184Q502 157 506 190Q506 219 451 220" fill="#b5dfce" strokeWidth="5"/>
      <path d="M134 166Q300 146 466 166L445 272Q300 307 155 272Z" fill="#b5dfce"/>
      <ellipse cx="300" cy="167" rx="166" ry="25" fill="#fffdf2"/>
      <path d="M134 165Q300 139 466 165" stroke="#779f8d" fill="none"/>
      <path d="M257 135Q213 103 253 66M300 130Q346 93 300 56M342 135Q308 91 355 63" fill="none" stroke="#fffdf2" strokeWidth="8" strokeLinecap="round"/>
    </>}
    {index===3&&<>
      <path d="M300 244Q288 161 310 62M300 198Q235 157 204 114M300 174Q365 114 389 77" fill="none" stroke="#52775d" strokeWidth="5" strokeLinecap="round"/>
      {[['M299 172Q220 177 216 117Q275 100 299 172','#578567'],['M305 140Q361 69 395 88Q398 138 305 140','#7da88a'],['M306 96Q261 27 303 24Q339 40 306 96','#86a97e'],['M298 214Q365 171 392 207Q363 244 298 214','#52795e'],['M246 153Q185 158 173 105Q217 83 246 153','#92ad77']].map(([d,c])=><path key={d} d={d} fill={c} stroke="#547b60"/>)}
      <path d="M238 231H362L344 307Q300 319 256 307Z" fill="#c96d51"/>
      <rect x="230" y="222" width="140" height="21" rx="5" fill="#dc8868"/>
    </>}
    {index===4&&<>
      <g transform="translate(169 146) rotate(18)"><path d="M0 0Q-35 -28 -46 15Q-56 56 -25 72Q-77 120 -41 153Q0 177 41 153Q77 120 25 72Q56 56 46 15Q35 -28 0 0Z" fill="#ba7849"/><path d="M-10 -79H10V92H-10Z" fill="#8c5c3f"/><circle cx="0" cy="89" r="17" fill="#493b31"/><rect x="-23" y="125" width="46" height="10" rx="3" fill="#604739"/>{[-4,0,4].map(x=><path key={x} d={`M${x} -79V135`} stroke="#fff1d1" strokeWidth="1"/>)}</g>
      <g transform="translate(300 185)"><rect width="218" height="94" rx="7" fill="#547d70"/>{Array.from({length:12},(_,i)=><rect key={i} x={7+i*17} y="8" width="16" height="75" rx="1" fill="#fffdf2" stroke="#688078" strokeWidth="1"/>)}{[0,1,3,4,5,7,8,10].map(i=><rect key={i} x={18+i*17} y="7" width="10" height="45" rx="1" fill="#17352e" stroke="none"/>)}</g>
      <g transform="translate(360 100) rotate(-10)"><ellipse rx="11" ry="7" fill="#b45339"/><path d="M10 0V-42Q36 -36 31 -20" fill="none" stroke="#b45339" strokeWidth="4"/></g>
    </>}
    {index===5&&<>
      <g transform="translate(105 229) rotate(-9)"><rect width="132" height="104" fill="#fffdf2"/><rect x="9" y="9" width="114" height="77" fill="#b5dfce"/><path d="M9 86L51 33 77 65 99 42 123 69V86Z" fill="#769e7a" stroke="none"/></g>
      <rect x="196" y="107" width="236" height="150" rx="18" fill="#8daf95"/>
      <rect x="215" y="89" width="69" height="27" rx="5" fill="#dbaa66"/>
      <rect x="205" y="128" width="217" height="108" rx="9" fill="#aad0c1" stroke="none"/>
      <circle cx="311" cy="182" r="68" fill="#496457"/><circle cx="311" cy="182" r="53" fill="#273e3b"/><circle cx="311" cy="182" r="37" fill="#668b80"/><circle cx="311" cy="182" r="24" fill="#263c37"/><ellipse cx="298" cy="166" rx="12" ry="9" fill="#e5ebd9" opacity=".65" stroke="none"/>
    </>}
    {index===6&&<>
      <path d="M28 280L155 95 223 176 337 54 574 280Z" fill="#b5dfce" stroke="none"/>
      <path d="M104 280L254 125 325 214 411 127 562 280Z" fill="#82a687" stroke="none"/>
      <path d="M28 280Q158 224 277 276T574 257V327H28Z" fill="#d9ba6a" stroke="none"/>
      <path d="M32 309Q170 244 291 286T568 280" stroke="#fffdf2" strokeWidth="17" fill="none"/>
      <g transform="translate(227 228)"><rect width="144" height="62" rx="15" fill="#fffdf2"/><path d="M1 38H143V51H1Z" fill="#c96750" stroke="none"/><rect x="13" y="7" width="48" height="24" rx="4" fill="#b5dfce"/><rect x="76" y="7" width="55" height="24" rx="4" fill="#b5dfce"/><circle cx="27" cy="61" r="13" fill="#17352e"/><circle cx="115" cy="61" r="13" fill="#17352e"/></g>
    </>}
    </g>
    <Line d={['M0 174H135 M465 174H600','M0 174Q55 174 99 155L300 35 501 155Q550 174 600 174','M0 174Q80 174 134 166M466 166Q520 174 600 174','M0 174Q95 174 185 155Q300 126 400 150T600 174','M0 174Q90 142 146 174M450 174Q520 140 600 174','M0 174Q126 174 196 182M432 182Q530 174 600 174','M0 174Q95 174 145 247Q212 278 291 286T568 280Q585 231 600 174'][index]}/>
  </Art>
}
function About() {
  return <Scene id="about" className="kitchen-about" length={7.5} paint={(el,p)=>{
    const n=panels.length-1
    let t=p*n
    // A short reading beat per shot, then continuous horizontal movement.
    const part=Math.min(n-1,Math.floor(t)); const fraction=t-part
    const position=part+ease(fraction,.14,.86)
    set(el,'slide',-position*100+'%')
    el.querySelectorAll('.about-panel').forEach((panel,i)=>{
      set(panel,'write',Math.max(.02,1-ease(Math.abs(position-i),.12,.84)))
    })
  }}>
    <Counter/>
    <h2 className={`about-heading ${brush.className}`}>A little bit about me.</h2>
    <div className="about-strip">
      {panels.map((panel,i)=><div className="about-panel" key={panel.name}>
        <AboutPicture index={i}/>
        <p>{panel.copy}</p>
      </div>)}
    </div>
  </Scene>
}
function paintCaption(el,p,title,copy) {
  set(el,'title-reveal',ease(p,...title))
  set(el,'copy-reveal',ease(p,...copy))
}
const chunks=30
function PastaNest({scale=1,x=0,y=0}) {
  const points=noodlePoints(1)
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeLinecap="butt" strokeLinejoin="round">
    {Array.from({length:chunks},(_,i)=>{
      const d=pathFrom(points.slice(i*24,i*24+25))
      return <g key={i}>
        <path d={d} stroke="#a67d42" strokeWidth="7.5"/>
        <path d={d} stroke="#e8b962" strokeWidth="5.9"/>
        <path d={d} stroke="#f8d68b" strokeWidth="1.7" transform="translate(0 -1.15)"/>
      </g>
    })}
  </g>
}
function Pasta() {
  return <Scene id="simplicity" length={3.5} paint={(el,p)=>{
    paintCaption(el,p,[.14,.30],[.60,.72])
    const points=noodlePoints(p), food=ease(p,.22,.37)
    set(el,'plate',ease(p,.20,.38))
    const segments=el.querySelectorAll('.pasta-segment')
    for(let i=0;i<segments.length;i++){
      const start=i*24,end=Math.min(points.length,start+25)
      const d=pathFrom(points.slice(start,end))
      const paths=segments[i].querySelectorAll('path')
      paths.forEach(path=>path.setAttribute('d',d))
      paths[0].setAttribute('stroke',food>0.01?'#a67d42':'#b45339')
      paths[0].setAttribute('stroke-width',mix(3.3,7.5,food))
      paths[1].setAttribute('stroke-width',mix(0,5.9,food))
      paths[2].setAttribute('stroke-width',mix(0,1.7,food))
    }
  }}>
    <Counter/>
    <Caption title="Make things simpler.">Complex doesn&apos;t have to be complicated.</Caption>
    <Art label="One line tangles, becomes a pasta strand, untangles and coils into a raised nest">
      <g className="pasta-plate">
        <ellipse cx="300" cy="284" rx="210" ry="46" fill="#9e7635" opacity=".15"/>
        <ellipse cx="300" cy="239" rx="215" ry="91" fill="#ded2ad" stroke="#c9b181" strokeWidth="2"/>
        <ellipse cx="300" cy="232" rx="214" ry="89" fill="#fffdf2" stroke="#d8c7a3" strokeWidth="2"/>
        <ellipse cx="300" cy="232" rx="176" ry="65" fill="#eee4ca" stroke="#e1d4b6" strokeWidth="1.8"/>
        <ellipse cx="300" cy="228" rx="171" ry="60" fill="#fffdf2"/>
      </g>
      {Array.from({length:chunks},(_,i)=><g className="pasta-segment" key={i} fill="none" strokeLinecap="butt" strokeLinejoin="round">
        <path d="" stroke="#b45339" strokeWidth="3.3"/><path d="" stroke="#e8b962" strokeWidth="0"/><path d="" stroke="#f8d68b" strokeWidth="0" transform="translate(0 -1.15)"/>
      </g>)}
    </Art>
  </Scene>
}
const seasonings=[['AI','#a6c5b5',92],['React','#c6b8d1',112],['Python','#e5ad61',95],['SQL','#b5dfce',103],['Cloud','#a9c5d3',116],['dbt','#d99b84',98]]
function Seasoning() {
  return <Scene id="technology" length={2.65} paint={(el,p)=>{
    paintCaption(el,p,[.06,.23],[.66,.82])
    set(el,'chosen',ease(p,.29,.55));set(el,'tip',ease(p,.50,.69)-ease(p,.78,.97));set(el,'sprinkle',ease(p,.58,.70)*(1-ease(p,.77,.88)));set(el,'quiet',1-.35*ease(p,.30,.55))
  }}>
    <Counter/>
    <Caption title="Problem first. Tool second.">Use technology with purpose.</Caption>
    <Art label="Technology spice jars are considered. The right tool for the job is selected.">
      <g filter="url(#kitchen-paint)" className="seasoning-shelf">
      {seasonings.map(([n,c,h],i)=><g key={n} transform={`translate(${28+i*91} ${174-h})`}>
        <rect width="68" height={h} rx="13" fill={c} stroke="#47645a" strokeWidth="1.8"/>
        <path d="M8 22V79" stroke="#fffdf2" strokeWidth="3.5" opacity=".42" strokeLinecap="round"/>
        <rect x="-2" y="-7" width="72" height="19" rx="3" fill="#54675a"/>
        <path d="M4 0H64" stroke="#b6b69c" strokeWidth="2"/>
        <rect x="5" y="38" width="58" height="38" rx="2" fill="#fffdf2"/>
        <text x="34" y="62" fontSize="14" textAnchor="middle" fill="#17352e">{n}</text>
      </g>)}
      </g>
      <g>
        <ellipse cx="300" cy="302" rx="151" ry="42" fill="#deccaa" stroke="#c9b181"/>
        <ellipse cx="300" cy="296" rx="150" ry="42" fill="#fffdf2" stroke="#d0bf9c"/>
        <PastaNest scale={.77} x={69} y={96}/>
      </g>
      <g filter="url(#kitchen-paint)" className="chosen-jar">
        <rect x="254" y="53" width="92" height="145" rx="17" fill="#b5dfce" stroke="#466557" strokeWidth="2"/>
        <rect x="250" y="41" width="100" height="25" rx="5" fill="#b45339" stroke="#8c4537"/>
        <path d="M264 78V180" stroke="#fffdf2" opacity=".45" strokeWidth="4" strokeLinecap="round"/>
        <rect x="263" y="91" width="74" height="80" rx="2" fill="#fffdf2"/>
        <text x="300" y="112" fontSize="12" fill="#17352e" textAnchor="middle"><tspan x="300">The right</tspan><tspan x="300" dy="18">tool for</tspan><tspan x="300" dy="18">the job.</tspan></text>
      </g>
      <g className="seasoning-drops" fill="#789568">{Array.from({length:18},(_,i)=><ellipse key={i} cx={282+i*2+7*Math.sin(i*3)} cy={201+i*5} rx="2.8" ry="1.7" transform={`rotate(${i*21} ${282+i*2+7*Math.sin(i*3)} ${201+i*5})`}/>)}</g>
    </Art>
  </Scene>
}
function Pot({children}) {
  return <>
    <g filter="url(#kitchen-paint)">
    <ellipse cx="300" cy="316" rx="190" ry="28" fill="#a78252" opacity=".18"/>
    <path d="M122 182Q74 163 75 194Q73 227 138 223M478 182Q526 163 525 194Q527 227 462 223" stroke="#486d5e" fill="none" strokeWidth="13" strokeLinecap="round"/>
    <path d="M121 169Q300 143 479 169L451 296Q300 336 149 296Z" fill="#b5dfce" stroke="#52786a" strokeWidth="2.5"/>
    <path d="M148 208L163 280Q194 302 237 306" stroke="#e7f0da" strokeWidth="8" opacity=".5" fill="none" strokeLinecap="round"/>
    <ellipse cx="300" cy="169" rx="179" ry="36" fill="#fffdf2" stroke="#52786a" strokeWidth="2"/>
    <ellipse cx="300" cy="171" rx="164" ry="27" fill="#cf934b"/>
    </g>
    {children}
  </>
}
function Automation() {
  return <Scene id="automation" length={2.7} paint={(el,p)=>{
    paintCaption(el,p,[.08,.22],[.63,.79])
    set(el,'motor',ease(p,.38,.62));set(el,'hand',1-ease(p,.38,.62));set(el,'stir',Math.sin(p*34)*19+'deg');set(el,'gear',p*760+'deg')
  }}>
    <Counter/>
    <Caption title="Automate the boring stuff.">Less repetition, more creativity.</Caption>
    <Art label="A spoon stirs soup by hand, then a small motor takes over">
      <g className="auto-machine">
        <path d="M102 295V45Q102 28 120 28H309" stroke="#506c60" strokeWidth="14" fill="none" strokeLinecap="round"/>
        <path d="M64 311H157" stroke="#6b8b79" strokeWidth="18" strokeLinecap="round"/>
        <rect x="252" y="13" width="106" height="65" rx="12" fill="#b5dfce" stroke="#385c4f" strokeWidth="2"/>
        <g className="auto-gear" fill="#e8c67b" stroke="#8c784f" strokeWidth="1.5">{Array.from({length:10},(_,i)=><rect key={i} x="300" y="23" width="10" height="11" rx="1" transform={`rotate(${i*36} 305 45)`}/>)}<circle cx="305" cy="45" r="18"/><circle cx="305" cy="45" r="6" fill="#547d6e"/></g>
        <path d="M305 77V121" stroke="#526856" strokeWidth="7"/>
      </g>
      <Pot><g className="soup-swirl"><ellipse cx="300" cy="171" rx="114" ry="16" fill="none" stroke="#e0b56c" strokeWidth="3" strokeDasharray="130 40 68 20"/><path d="M232 171Q322 145 369 173Q320 189 271 175" fill="none" stroke="#eac27d" strokeWidth="3"/></g></Pot>
      <g className="stir-spoon">
        <path d="M305 91V171" stroke="#96704b" strokeWidth="11" strokeLinecap="round"/>
        <path d="M303 91V167" stroke="#d9a76c" strokeWidth="4" strokeLinecap="round"/>
        <ellipse cx="305" cy="174" rx="14" ry="9" fill="#9e7349"/>
      </g>
      <g className="stir-hand">
        <path d="M600 26L384 70Q355 61 328 78L300 85Q286 91 300 100L320 102Q347 111 371 101L600 61Z" fill="#e6bc94" stroke="#c49670" strokeWidth="2"/>
        <path d="M328 87L348 85M330 94L351 92" stroke="#b58a67" strokeWidth="2" fill="none"/>
      </g>
    </Art>
  </Scene>
}
function ProjectPreview() {
  const {data,loading,error,refetch}=useRead()
  const projects=[...data].sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,3)
  return <section id="latest-projects" className="kitchen-projects">
    <Counter/>
    <div className="kitchen-project-content">
      <h2 className={brush.className}>Fresh from the kitchen.</h2>
      <p>A few things I&apos;ve been working on lately.</p>
      {loading?<p role="status">Getting the latest projects…</p>:error?<div role="status"><p>Couldn&apos;t load the latest projects.</p><button className="gouache-button gouache-white" onClick={refetch}>Try again</button></div>:projects.length===0?<p>Explore my work in the portfolio.</p>:<div className="kitchen-project-grid">
        {projects.map(project=><article className="kitchen-project gouache-paper" key={project._id}>
          {project.category!=='media'&&project.img?<div className="kitchen-project-photo"><Image src={project.img} alt="" fill sizes="(max-width: 767px) 80vw, 28vw" className="object-contain" loading="lazy"/></div>:<div className="kitchen-project-photo kitchen-media"><span aria-hidden="true">▶</span><span>Media production</span></div>}
          <h3>{project.title}</h3>
          <p>{project.category==='media'?'Media production':project.category==='development'?'Development':'Design'}</p>
        </article>)}
      </div>}
      <Link className="gouache-button gouache-red" href="/portfolio">Explore my projects</Link>
    </div>
  </section>
}
function Imagination() {
  return <Scene id="curiosity" length={3.15} paint={(el,p)=>{
    paintCaption(el,p,[.06,.22],[.52,.69])
    set(el,'pour',ease(p,.04,.30))
    set(el,'lid',ease(p,.34,.45)*(1-ease(p,.70,.82)))
    set(el,'wonder',ease(p,.22,.38)*(1-ease(p,.47,.56)))
    set(el,'smoke',ease(p,.75,.94));set(el,'smoke-scale',.4+ease(p,.75,1)*2.8)
  }}>
    <Counter/>
    <Caption title="Create out of curiosity.">Sometimes, just because I want to.</Caption>
    <Art label="Ideas go into the pot, the lid closes and opens to release a cloud of imagination">
      <g className="imagination-pot">
        <Pot/>
      </g>
      <g className="idea-pieces">
        <path d="M164 85Q185 70 201 92L185 115Z" fill="#c96b4d"/>
        <circle cx="250" cy="60" r="12" fill="#74a68a"/>
        <text x="300" y="58" fontSize="30" fill="#b45339" textAnchor="middle">♫</text>
        <text x="385" y="89" fontSize="22" fill="#547d6e" textAnchor="middle">{'</>'}</text>
        <path d="M435 53l5 14 15 4-15 6-5 14-5-14-15-6 15-4Z" fill="#c69235"/>
      </g>
      <g filter="url(#kitchen-paint)" className="imagination-lid">
        <path d="M120 160Q300 86 480 160L477 175Q300 191 123 175Z" fill="#accfbc" stroke="#52786a" strokeWidth="2"/>
        <path d="M284 123Q263 97 300 97Q337 97 316 123" fill="#698e7a" stroke="#52786a" strokeWidth="3"/>
        <path d="M145 156Q300 111 455 156" stroke="#e7f0da" strokeWidth="5" fill="none" opacity=".75"/>
      </g>
    </Art>
    <div className="imagination-smoke" aria-hidden="true">{Array.from({length:9},(_,i)=><span key={i} style={{'--i':i,'--row':i%3,'--drift':Math.sin(i)}}/>)}</div>
  </Scene>
}
function Closing() {
  const ref=useRef(null)
  useEffect(()=>{
    const el=ref.current
    let frame=0
    const update=()=>{
      frame=0
      const top=el.getBoundingClientRect().top
      set(el,'smoke',ease(top/window.innerHeight,.18,.82))
    }
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)}
    const observer=new IntersectionObserver(entries=>el.toggleAttribute('data-visible',entries[0].isIntersecting))
    observer.observe(el)
    window.addEventListener('scroll',queue,{passive:true})
    window.addEventListener('resize',queue)
    update()
    return ()=>{cancelAnimationFrame(frame);observer.disconnect();window.removeEventListener('scroll',queue);window.removeEventListener('resize',queue)}
  },[])
  return <div ref={ref} className="portfolio-talk kitchen-talk w-full min-h-screen relative flex flex-col gap-16 items-center justify-center text-center">
    <SkyScene />
    <div className="closing-smoke" aria-hidden="true">{Array.from({length:9},(_,i)=><span key={i} style={{'--i':i,'--row':i%3,'--drift':Math.sin(i)}}/>)}</div>
    <h1 className={`portfolio-talk-title relative font-semibold text-4xl mx-10 md:text-7xl ${brush.className}`}>Let&apos;s talk about your project!</h1>
    <div className="portfolio-talk-circle relative lg:-my-20">
      <Circle />
      <Link className="gouache-big-magnet w-32 h-32 md:w-52 md:h-52 lg:w-[42%] lg:h-[42%] lg:text-2xl absolute top-0 left-0 right-0 bottom-0 m-auto font-bold flex items-center justify-center z-30" href="/contact">Email me</Link>
    </div>
  </div>
}
export default function KitchenStory() {
  return <div className="kitchen-story">
    <svg className="kitchen-filters" aria-hidden="true" width="0" height="0">
      <defs>
        <filter id="kitchen-paint" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency=".42" numOctaves="3" seed="12" result="grain"/>
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 .26  0 0 0 0 .22  0 0 0 0 .13  0 .3 0 0 -.06" result="ink"/>
          <feComposite in="ink" in2="SourceAlpha" operator="in" result="masked"/>
          <feBlend in="SourceGraphic" in2="masked" mode="multiply" result="painted"/>
          <feTurbulence type="fractalNoise" baseFrequency=".12" numOctaves="2" seed="7" result="edge"/>
          <feDisplacementMap in="painted" in2="edge" scale="1.7" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
    </svg>
    <About/>
    <Pasta/>
    <Seasoning/>
    <Automation/>
    <ProjectPreview/>
    <Imagination/>
    <Closing/>
  </div>
}
