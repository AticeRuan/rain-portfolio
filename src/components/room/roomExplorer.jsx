'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { benchProps, roomMotion } from './roomLayout'
import RoomPicture, { roomArt } from './roomPicture'
import { canSteam, raiseSteam, steamArt } from './steam'
import { pauseForRoom } from '../kitchen/sound'
import './room.css'

const allArt=[...roomArt,...benchProps.flatMap(p=>p.srcs),...steamArt]
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
// two frames: by then what was just changed has been drawn
const drawn=()=>Promise.race([new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))),sleep(400)])

// The middle of whatever pot is on the screen, for the steam to come out of.
function potIn(selectors){
  const {innerWidth:W,innerHeight:H}=window
  for(const el of document.querySelectorAll(selectors)){
    const r=el.getBoundingClientRect(),style=getComputedStyle(el)
    const x=r.left+r.width/2,y=r.top+r.height*.3
    if(r.width&&style.visibility!=='hidden'&&style.opacity!=='0'&&x>0&&x<W&&y>0&&y<H)return [x,y]
  }
  return [W/2,H*.8]
}

// The home page coming closer. Its wall stays put behind; what stands in front
// of it grows from the middle of the bottom edge, so no edge ever shows.
function homeArrives(area){
  const home=area?.querySelector('.kitchen-home')
  if(!home)return null
  home.toggleAttribute('data-arriving',true)
  // The closing screen clips its plates, so its parts grow one by one instead.
  const layers=[...home.querySelectorAll('.kitchen-stage,.kitchen-name,.gouache-hero-spot,.talk-heading,.portfolio-talk-circle,.drifter')]
  const animations=[],origins=[]
  for(const el of layers){
    let {left,top,width,height}=el.getBoundingClientRect()
    if(!width||!height)continue
    // a plate on its way across: where it is without its drift
    if(el.matches('.drifter')){
      const sky=el.offsetParent.getBoundingClientRect()
      left=sky.left+el.offsetLeft;top=sky.top+el.offsetTop
    }
    // One centre for all, or they would drift apart. Only the round button,
    // whose size the story sets about its own middle, keeps that.
    if(!el.matches('.portfolio-talk-circle')){
      origins.push([el,el.style.transformOrigin])
      el.style.transformOrigin=`${window.innerWidth/2-left}px ${window.innerHeight-top}px`
    }
    const a=el.animate([{scale:.8},{scale:1}],{duration:roomMotion.arrive,easing:'cubic-bezier(.45,.05,.3,1)',fill:'both'})
    a.pause()
    animations.push(a)
  }
  return {
    play(){
      animations.forEach(a=>a.play())
      return Promise.all(animations.map(a=>a.finished.catch(()=>{})))
    },
    end(){
      animations.forEach(a=>a.cancel())
      origins.forEach(([el,origin])=>{el.style.transformOrigin=origin})
      home.toggleAttribute('data-arriving',false)
    },
  }
}

// Keep the real story mounted at exactly its previous scroll position. Either
// way, steam hides the scene being left completely, the scenes are swapped
// behind it, and the new one's camera moves. The kitchen stands still while it
// is covered; the room zooms in meanwhile, and the kitchen carries that on.
// The hash is a shareable preview location without changing the old routes.
export default function RoomExplorer() {
  const [open,setOpen]=useState(false)
  // in the page but not to be seen yet: painted ahead, under the steam
  const [staged,setStaged]=useState(false)
  const [target,setTarget]=useState(null)
  const [size,setSize]=useState(null)
  const focused=useRef(null) // the same as target, for handlers made earlier
  useEffect(()=>{focused.current=target},[target])
  const [busy,setBusy]=useState(false)
  const [instant,setInstant]=useState(false)
  const [away,setAway]=useState(false)
  const openRef=useRef(false), busyRef=useRef(false), assets=useRef(null)
  const homeButton=useRef(null), roomButton=useRef(null), overlay=useRef(null), visible=useRef(null)
  const lock=useRef(null), mounted=useRef(true), benchEntry=useRef(false)
  const loadArt=()=>{
    if (!assets.current) assets.current=Promise.allSettled(allArt.map(src=>{
      const img=new Image(); img.src=src; return img.decode()
    }))
    return assets.current
  }
  const unlock=()=>{
    if(!lock.current)return
    const {area,oldOverflow,oldPaper,wasInert}=lock.current
    document.body.style.overflow=oldOverflow
    document.documentElement.style.backgroundColor=oldPaper
    if(area)area.inert=wasInert
    lock.current=null
    pauseForRoom(false)
  }
  const show=()=>{
    if(!lock.current){
      const area=homeButton.current?.closest('.area')
      lock.current={area,oldOverflow:document.body.style.overflow,oldPaper:document.documentElement.style.backgroundColor,wasInert:area?.inert??false}
      document.body.style.overflow='hidden'
      // phones tint the space around their own bars with this
      document.documentElement.style.backgroundColor='#d9b27c'
      if(area)area.inert=true
      pauseForRoom(true)
    }
    openRef.current=true
    setOpen(true)
    setStaged(false)
  }
  const hide=()=>{
    openRef.current=false
    setOpen(false)
    unlock()
  }
  const markBusy=value=>{busyRef.current=value;setBusy(value)}
  const enter=async (direct=false)=>{
    if(openRef.current||busyRef.current)return
    markBusy(true)
    await loadArt()
    if(!mounted.current)return
    if(direct||!canSteam()){
      flushSync(()=>{setTarget(null);setInstant(true);show()})
      await drawn()
    } else {
      const steam=raiseSteam(potIn('.desk-pots,[data-s="pot-front"]'))
      try {
        flushSync(()=>{setInstant(true);setTarget('bench');setStaged(true);setOpen(true)})
        await steam.covered
        if(!mounted.current)return
        flushSync(show)
        await drawn()
        if(!mounted.current)return
        flushSync(()=>{setInstant(false);setTarget(null)})
        await Promise.all([steam.clear(),sleep(roomMotion.arrive)])
      } finally {steam.remove()}
    }
    if(!mounted.current)return
    setInstant(false);markBusy(false);roomButton.current?.focus({preventScroll:true})
    if(location.hash!=='#room')leave()
  }
  const leave=async ()=>{
    if(!openRef.current||busyRef.current)return
    markBusy(true)
    const steam=canSteam()?raiseSteam(potIn('[data-bench-prop="pots"]')):null
    let home=null
    if(steam){
      // towards the bench, or further towards the piece already in front
      if(focused.current)overlay.current?.querySelector('.room-picture')?.animate([{scale:1},{scale:1.35}],{duration:roomMotion.cover,easing:'cubic-bezier(.25,.2,.7,.85)',fill:'forwards'})
      else flushSync(()=>{setAway(true);setTarget('bench')})
    }
    try {
      await steam?.covered
      if(!mounted.current)return
      if(benchEntry.current){window.scrollTo({top:0,behavior:'instant'});benchEntry.current=false}
      flushSync(hide)
      if(steam){
        home=homeArrives(homeButton.current?.closest('.area'))
        await drawn()
        if(!mounted.current)return
        await Promise.all([steam.clear(),home?.play()])
      }
    } finally {home?.end();steam?.remove()}
    if(!mounted.current)return
    setAway(false);setTarget(null);markBusy(false);homeButton.current?.focus({preventScroll:true})
    if(location.hash==='#room')enter()
  }
  useEffect(()=>{
    mounted.current=true
    const sync=()=>{
      if(location.hash==='#room')enter()
      else leave()
    }
    if(location.hash==='#room')enter(true)
    // have the room ready before it is asked for, once the page has settled
    const early=navigator.connection?.saveData?0:setTimeout(loadArt,4000)
    window.addEventListener('popstate',sync)
    window.addEventListener('hashchange',sync)
    return ()=>{
      mounted.current=false
      clearTimeout(early)
      window.removeEventListener('popstate',sync)
      window.removeEventListener('hashchange',sync)
      unlock()
    }
    // Entry handlers read refs and the current media query rather than render state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  // The composition fits the part of the screen that no browser bar can cover;
  // the overlay is taller than any, and its floor simply runs on. So bars that
  // slide away uncover floor, and nothing jumps.
  useLayoutEffect(()=>{
    if(!open)return
    const measure=()=>{
      const width=visible.current.offsetWidth,height=visible.current.offsetHeight,full=overlay.current.offsetHeight
      if(width&&height)setSize(old=>old&&old.width===width&&old.height===height&&old.full===full?old:{width,height,full})
    }
    measure()
    const observe=new ResizeObserver(measure)
    observe.observe(visible.current)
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
    // the piece is no longer a button: keep the keyboard (Escape) in the room
    roomButton.current?.focus({preventScroll:true})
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
      onPointerEnter={loadArt} onFocus={loadArt} disabled={busy||open} hidden={open&&!staged} aria-haspopup="dialog">
      Explore the Room
    </button>
    {open&&createPortal(
      <section ref={overlay} className={staged?"room-overlay room-staged":"room-overlay"} role="dialog" aria-modal="true" aria-label="Explore the room" onKeyDown={onKeyDown}>
        <div className="room-top">
          <button ref={roomButton} type="button" className="room-return"
            onClick={target&&!busy?()=>{setTarget(null);roomButton.current?.focus()}:closeRoom} disabled={busy}>
            {target&&!busy?'Explore the Room':'Back to Kitchen'}
          </button>
        </div>
        <div ref={visible} className="room-visible" aria-hidden="true"/>
        {size&&<RoomPicture {...size} target={target} instant={instant} away={away} choose={choose} enabled={!busy}/>}
      </section>,document.body)}
  </>
}
