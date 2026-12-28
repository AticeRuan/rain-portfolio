'use client'

import { useEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { layouts, boxFor, camera } from './roomLayout'
import { pauseForRoom } from '../kitchen/sound'
import './room.css'

const names={bench:'Kitchen Bench',pantry:'Pantry',fridge:'Fridge',recipe:'Recipe Book','coffee-table':'Coffee Table'}
const ordered=['window','recipe','pantry','fridge','side-table','bench','rug','chair','coffee-table']
const depth={window:.77,recipe:.8,pantry:.92,fridge:.92,'side-table':.94,bench:1,rug:1.1,chair:1.12,'coffee-table':1.18}
const art=id=>`/paint/room/${id}.webp`
const allArt=['room-wide','room-tall',...ordered].map(art).concat(['/paint/laptop.webp','/paint/kitchen/pots.webp'])
const motionOff=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))

function RoomPicture({layout,mode,target,instant,choose,enabled}) {
  const style=d=>({transform:camera(layout,target,d),transitionDuration:instant?'0ms':undefined})
  return (
    <svg className="room-picture" viewBox={`0 0 ${layout.width} ${layout.height}`} aria-label="A hand-painted kitchen and sitting room" preserveAspectRatio="xMidYMid meet">
      <g className="room-depth" style={style(.7)}>
        <image href={art(`room-${mode}`)} width={layout.width} height={layout.height} />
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
              {id==='bench'&&Object.entries(layout.props).map(([prop,[px,py,pw]])=>
                <image key={prop} href={prop==='laptop'?'/paint/laptop.webp':'/paint/kitchen/pots.webp'}
                  x={px} y={py} width={pw} height={pw*(prop==='laptop'?.67:.76)} preserveAspectRatio="xMidYMax meet" />)}
            </g>
          </g>
        )
      })}
    </svg>
  )
}

// Keep the real story mounted at exactly its previous scroll position. The
// View Transition API captures what is actually on screen (including canvas
// drawings); then the independent room layers pull away from the bench.
// The hash is a shareable preview location without changing the old routes.
export default function RoomExplorer() {
  const [open,setOpen]=useState(false)
  const [target,setTarget]=useState(null)
  const [mode,setMode]=useState('wide')
  const [busy,setBusy]=useState(false)
  const [instant,setInstant]=useState(false)
  const openRef=useRef(false), busyRef=useRef(false), assets=useRef(null)
  const homeButton=useRef(null), roomButton=useRef(null)
  const lock=useRef(null), mounted=useRef(true)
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
  const snapshot=async (direction,change)=>{
    if(motionOff()||!document.startViewTransition){flushSync(change);return}
    const html=document.documentElement
    html.dataset.roomTransition=direction
    try{
      const transition=document.startViewTransition(()=>flushSync(change))
      await transition.finished.catch(()=>{})
    } finally { delete html.dataset.roomTransition }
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
      await snapshot('enter',()=>{setInstant(true);setTarget('bench');show()})
      // A real scene is on screen now, not a screenshot of the room.
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      if(!mounted.current)return
      flushSync(()=>{setInstant(false);setTarget(null)})
      await sleep(1100)
    }
    if(!mounted.current)return
    setInstant(false);markBusy(false);roomButton.current?.focus({preventScroll:true})
    if(location.hash!=='#room')leave()
  }
  const leave=async ()=>{
    if(!openRef.current||busyRef.current)return
    markBusy(true)
    if(!motionOff()){
      setInstant(false);setTarget('bench')
      await sleep(1100)
    }
    if(!mounted.current)return
    await snapshot('exit',hide)
    setTarget(null);markBusy(false);homeButton.current?.focus({preventScroll:true})
    if(location.hash==='#room')enter()
  }
  useEffect(()=>{
    mounted.current=true
    const measure=()=>setMode(window.innerWidth/window.innerHeight<.95?'tall':'wide')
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
    if(id==='bench'){closeRoom();return}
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
    {open&&createPortal(
      <section className="room-overlay" role="dialog" aria-modal="true" aria-label="Explore the room" onKeyDown={onKeyDown}>
        <div className="room-top">
          <button ref={roomButton} type="button" className="room-return"
            onClick={target&&!busy?()=>{setTarget(null);roomButton.current?.focus()}:closeRoom} disabled={busy}>
            {target&&!busy?'Explore the Room':'Back to Kitchen'}
          </button>
        </div>
        <div className="room-viewport">
          <RoomPicture layout={layouts[mode]} mode={mode} target={target} instant={instant} choose={choose} enabled={!busy}/>
        </div>
      </section>,document.body)}
  </>
}
