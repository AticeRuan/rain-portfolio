'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { layouts, fitRoom, boxFor, camera, benchProps, propsFor, roomMotion } from './roomLayout'
import { pauseForRoom } from '../kitchen/sound'
import './room.css'

const names={bench:'Kitchen Bench',pantry:'Pantry',fridge:'Fridge',recipe:'Recipe Book','coffee-table':'Coffee Table'}
const ordered=['window','recipe','pantry','fridge','side-table','bench','rug','chair','coffee-table']
const depth={window:.77,recipe:.8,pantry:.92,fridge:.92,'side-table':.94,bench:1,rug:1.1,chair:1.12,'coffee-table':1.18}
const art=id=>`/paint/room/${id}.webp`
const steamArt=['a','b','c'].map(n=>`/paint/kitchen/smoke-${n}.webp`)
const allArt=['room-wide','room-tall',...ordered].map(art).concat(benchProps.flatMap(p=>p.srcs),steamArt)
const motionOff=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

// The same painted billows used when the kitchen pot opens. Each layer
// rises and expands from the cookware area while a separate translucent
// white wash softens the handoff. Kept above both views until the end.
const billows=[
  [-41,-47,-18,0],[-13,-59,12,55],[27,-56,-8,75],
  [48,-29,18,115],[-38,-19,-13,120],[5,-31,9,30],
  [-4,-79,-5,150],
]
function RoomSteam(){
  return <div className="room-steam" aria-hidden="true" style={{'--room-motion':`${roomMotion.total}ms`}}>
    <div className="room-steam-billows">
      {billows.map(([x,y,spin,delay],i)=>
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={steamArt[i%3]} alt="" draggable={false}
          style={{'--drift-x':`${x}vw`,'--drift-y':`${y}vh`,'--spin':`${spin}deg`,'--delay':`${delay}ms`}} />
      )}
    </div>
    <div className="room-white-wash"/>
  </div>
}

function RoomPicture({layout,mode,target,instant,choose,enabled}) {
  const style=d=>({transform:camera(layout,target,d),transitionDuration:instant?'0ms':`${roomMotion.camera}ms`})
  return (
    <svg className="room-picture" viewBox={`0 0 ${layout.width} ${layout.height}`} aria-label="A hand-painted kitchen and sitting room" preserveAspectRatio="none">
      <g className="room-depth" style={style(.7)}>
        {/* Extend just the painted wall and floor, keeping their seam aligned
            with furniture. Neither the objects nor their shadows stretch. */}
        <svg x="0" y="0" width={layout.width} height={layout.ground}
          viewBox={`0 0 ${layout.source.width} ${layout.source.ground}`} preserveAspectRatio="none">
          <image href={art(`room-${mode}`)} width={layout.source.width} height={layout.source.height}/>
        </svg>
        <svg x="0" y={layout.ground} width={layout.width} height={layout.height-layout.ground}
          viewBox={`0 ${layout.source.ground} ${layout.source.width} ${layout.source.height-layout.source.ground}`} preserveAspectRatio="none">
          <image href={art(`room-${mode}`)} width={layout.source.width} height={layout.source.height}/>
        </svg>
      </g>
      {ordered.map(id=>{
        const {x,y,w,h}=boxFor(layout,id)
        const isTarget=!!names[id]
        const canChoose=enabled&&isTarget&&!target
        return (
          <g key={id} className="room-depth" style={style(depth[id])}>
            {!['window','recipe','rug'].includes(id)&&
              <ellipse cx={x+w*.53} cy={y+h*.97} rx={w*.43} ry={Math.max(5,w*.035)} fill="#704a2c" opacity=".17" />}
            <g className={canChoose?'room-object room-object-clickable':'room-object'}
              role={canChoose?'button':undefined} tabIndex={canChoose?0:undefined}
              aria-label={canChoose?names[id]:undefined}
              onClick={canChoose?()=>choose(id):undefined}
              onKeyDown={canChoose?e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(id)}}:undefined}>
              <image href={art(id)} x={x} y={y} width={w} height={h} />
              {id==='bench'&&propsFor(layout).map(p=>{
                const pw=w*p.w,ph=pw*p.ratio,px=x+w*p.x,py=y+h*p.foot-ph
                return <g key={p.id} data-bench-prop={p.id}>
                  {p.srcs.map(src=><image key={src} href={src} x={px} y={py} width={pw} height={ph}/>)}
                </g>
              })}
            </g>
          </g>
        )
      })}
    </svg>
  )
}

// Keep the real story mounted at exactly its previous scroll position. The
// Live home layers crossfade with the independently moving room layers.
// The hash is a shareable preview location without changing the old routes.
export default function RoomExplorer() {
  const [open,setOpen]=useState(false)
  const [target,setTarget]=useState(null)
  const [size,setSize]=useState({mode:'wide',ratio:1.6})
  const [busy,setBusy]=useState(false)
  const [instant,setInstant]=useState(false)
  const [steam,setSteam]=useState(false)
  const openRef=useRef(false), busyRef=useRef(false), assets=useRef(null)
  const homeButton=useRef(null), roomButton=useRef(null), overlay=useRef(null)
  const lock=useRef(null), mounted=useRef(true), benchEntry=useRef(false)
  const loadArt=()=>{
    if (!assets.current) assets.current=Promise.allSettled(allArt.map(src=>{
      const img=new Image(); img.src=src; return img.decode()
    }))
    return assets.current
  }
  const unlock=()=>{
    if(!lock.current)return
    const {area,oldOverflow,wasInert}=lock.current
    document.body.style.overflow=oldOverflow
    if(area)area.inert=wasInert
    lock.current=null
    pauseForRoom(false)
  }
  const show=()=>{
    if(!lock.current){
      const area=homeButton.current?.closest('.area')
      lock.current={area,oldOverflow:document.body.style.overflow,wasInert:area?.inert??false}
      document.body.style.overflow='hidden'
      if(area)area.inert=true
      pauseForRoom(true)
    }
    openRef.current=true
    setOpen(true)
  }
  const hide=()=>{
    openRef.current=false
    setOpen(false)
    unlock()
  }
  // Animate the live home instead of relying on browser screenshots.
  // Fixed layers keep their original containing blocks (including iOS).
  // A single opacity envelope on the home composites them over the room.
  const handoff=async(direction,change)=>{
    if(motionOff()||typeof Element.prototype.animate!=='function'){flushSync(change);return}
    const area=homeButton.current?.closest('.area')
    if(!area){flushSync(change);return}
    const entering=direction==='enter'
    if(entering)flushSync(change)
    const oldZ=area.style.zIndex,oldOpacity=area.style.opacity
    area.style.zIndex='151'
    const duration=roomMotion.handoff,easing='cubic-bezier(.42,0,.22,1)'
    const layers=[...area.querySelectorAll('.kitchen-wall,.kitchen-stage,.kitchen-name,.gouache-hero-spot,.kitchen-talk,.kitchen-smoke,.room-entry, header.fixed')]
    const animations=[]
    const origins=[]
    for(const el of layers){
      const rect=el.getBoundingClientRect()
      if(!rect.width||!rect.height||rect.bottom<0||rect.top>window.innerHeight)continue
      origins.push([el,el.style.transformOrigin])
      // All layers share one viewport-space centre, rather than each
      // scaling in its own centre and pulling the composition apart.
      el.style.transformOrigin=`${window.innerWidth*.5-rect.left}px ${window.innerHeight*.72-rect.top}px`
      animations.push(el.animate(entering?[{scale:1},{scale:.74}]:[{scale:.74},{scale:1}],{duration,easing,fill:'both'}))
    }
    animations.push(area.animate(entering?[{opacity:1},{opacity:.7,offset:.43},{opacity:0}]:[{opacity:0},{opacity:.7,offset:.57},{opacity:1}],{duration,easing:'ease-in-out',fill:'both'}))
    try {await Promise.all(animations.map(a=>a.finished.catch(()=>{})))}
    finally {
      // Commit the visibility change before removing animation styles,
      // preventing even a single flash of the unscaled home.
      if(!entering)flushSync(change)
      area.style.zIndex=oldZ;area.style.opacity=oldOpacity
      animations.forEach(a=>a.cancel())
      origins.forEach(([el,origin])=>{el.style.transformOrigin=origin})
    }
  }
  const markBusy=value=>{busyRef.current=value;setBusy(value)}
  const enter=async (direct=false)=>{
    if(openRef.current||busyRef.current)return
    markBusy(true)
    await loadArt()
    if(!mounted.current)return
    const reduce=motionOff()
    if(direct||reduce){
      flushSync(()=>{setTarget(null);setInstant(true);show()})
    } else {
      const hand=handoff('enter',()=>{setInstant(true);setTarget('bench');setSteam(true);show()})
      // Begin moving the room before the page handoff finishes.
      await sleep(roomMotion.handoff-roomMotion.overlap)
      if(!mounted.current)return
      flushSync(()=>{setInstant(false);setTarget(null)})
      await Promise.all([hand,sleep(roomMotion.camera)])
    }
    if(!mounted.current)return
    setSteam(false);setInstant(false);markBusy(false);roomButton.current?.focus({preventScroll:true})
    if(location.hash!=='#room')leave()
  }
  const leave=async ()=>{
    if(!openRef.current||busyRef.current)return
    markBusy(true)
    const reduce=motionOff()
    if(!reduce){
      flushSync(()=>{setSteam(true);setInstant(false);setTarget('bench')})
      await sleep(roomMotion.camera-roomMotion.overlap)
    }
    if(!mounted.current)return
    if(benchEntry.current){
      window.scrollTo({top:0,behavior:'instant'});benchEntry.current=false
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    }
    await handoff('exit',hide)
    setSteam(false)
    setTarget(null);markBusy(false);homeButton.current?.focus({preventScroll:true})
    if(location.hash==='#room')enter()
  }
  useEffect(()=>{
    mounted.current=true
    const measure=()=>{const ratio=window.innerWidth/(overlay.current?.clientHeight||window.innerHeight);setSize({mode:ratio<.95?'tall':'wide',ratio})}
    const sync=()=>{
      if(location.hash==='#room')enter()
      else leave()
    }
    measure()
    if(location.hash==='#room')enter(true)
    window.addEventListener('resize',measure)
    window.addEventListener('popstate',sync)
    window.addEventListener('hashchange',sync)
    return ()=>{
      mounted.current=false
      window.removeEventListener('resize',measure)
      window.removeEventListener('popstate',sync)
      window.removeEventListener('hashchange',sync)
      unlock()
    }
    // Entry handlers read refs and the current media query rather than render state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  useEffect(()=>{
    if(!open||!overlay.current)return
    const observe=new ResizeObserver(([entry])=>{
      const {width,height}=entry.contentRect
      if(width&&height){const ratio=width/height;setSize({mode:ratio<.95?'tall':'wide',ratio})}
    })
    observe.observe(overlay.current)
    return ()=>observe.disconnect()
  },[open])
  const openRoom=()=>{
    if(busyRef.current)return
    history.pushState({...history.state,rainRoom:true},'',`${location.pathname}${location.search}#room`)
    enter()
  }
  const closeRoom=()=>{
    if(busyRef.current)return
    if(history.state?.rainRoom)history.back()
    else {history.replaceState(history.state,'',location.pathname+location.search);leave()}
  }
  const choose=id=>{
    if(busyRef.current)return
    if(id==='bench'){
      // The bench chooses the opening view; the Back button still restores
      // the visitor's current story position.
      benchEntry.current=true
      closeRoom();return
    }
    setTarget(id)
  }
  const onKeyDown=e=>{
    if(e.key==='Escape'){
      e.preventDefault()
      if(target)setTarget(null)
      else closeRoom()
    }
    if(e.key==='Tab'){
      const items=[...e.currentTarget.querySelectorAll('button:not([disabled]),[role="button"][tabindex="0"]')]
      if(!items.length){e.preventDefault();return}
      if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}
      if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
    }
  }
  return <>
    <button ref={homeButton} className="room-entry" type="button" onClick={openRoom}
      onPointerEnter={loadArt} onFocus={loadArt} disabled={busy||open} hidden={open} aria-haspopup="dialog">
      Explore the Room
    </button>
    {steam&&createPortal(<RoomSteam/>,document.body)}
    {open&&createPortal(
      <section ref={overlay} className="room-overlay" role="dialog" aria-modal="true" aria-label="Explore the room" onKeyDown={onKeyDown}>
        <div className={busy?"room-top room-top-busy":"room-top"}>
          <button ref={roomButton} type="button" className="room-return"
            onClick={target&&!busy?()=>{setTarget(null);roomButton.current?.focus()}:closeRoom} disabled={busy}>
            {target&&!busy?'Explore the Room':'Back to Kitchen'}
          </button>
        </div>
        <div className="room-viewport">
          <RoomPicture layout={fitRoom(layouts[size.mode],size.ratio)} mode={size.mode} target={target} instant={instant} choose={choose} enabled={!busy}/>
        </div>
      </section>,document.body)}
  </>
}
