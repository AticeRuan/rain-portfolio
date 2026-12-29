'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal, flushSync } from 'react-dom'
import { awayEase, benchProps, roomMotion } from './roomLayout'
import RoomPicture, { roomArt } from './roomPicture'
import { useRouter } from 'next/navigation'
import { canSteam, raiseSteam, steamArt } from './steam'
import { pauseForRoom } from '../kitchen/sound'
import SoundButton from '../kitchen/soundButton'
import { GROW, scenes } from './scenes'
import { drawn, handOn, offerPassage, potIn, sleep, takeOver } from './journey'
import { Disc } from './signs'
import './room.css'

const allArt=[...roomArt,...benchProps.flatMap(p=>p.srcs),...steamArt]

// The other pages' pictures, held here so they are still at hand on the page.
let pageArt=null

// The front edge of the home page's counter, as a share of the screen's height
// (nothing, where the story has no counter in view).
function homeCounter(){
  const H=window.innerHeight
  for(const el of document.querySelectorAll('.kitchen-set .counter-front,.kitchen-desk .desk-top')){
    const r=el.getBoundingClientRect()
    // the desk is one painting, its edge a third of the way down
    const y=(el.matches('.desk-top')?r.top+r.height*.32:r.top)/H
    if(getComputedStyle(el).visibility!=='hidden'&&y>.35&&y<1)return y
  }
}
// The home page coming closer. Its wall stays put behind; what stands in front
// of it grows from the middle of the bottom edge, so no edge ever shows.
function homeArrives(area){
  const home=area?.querySelector('.kitchen-home')
  if(!home)return null
  home.toggleAttribute('data-arriving',true)
  const layers=[...home.querySelectorAll('.kitchen-stage,.kitchen-name,.gouache-hero-spot,.talk-heading')]
  const animations=[],origins=[]
  for(const el of layers){
    const {left,top,width,height}=el.getBoundingClientRect()
    if(!width||!height)continue
    // one centre for all, or they would drift apart
    origins.push([el,el.style.transformOrigin])
    el.style.transformOrigin=`${window.innerWidth/2-left}px ${window.innerHeight-top}px`
    const a=el.animate([{scale:GROW},{scale:1}],{duration:roomMotion.arrive,easing:'cubic-bezier(.45,.05,.3,1)',fill:'both'})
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
  const [counter,setCounter]=useState()
  const router=useRouter()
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
  // `onward`: only passing through, to this piece's page. That leaves no entry of
  // its own in the history, so Back returns to the page the visitor came from.
  const enter=async (direct=false,onward=null)=>{
    if(openRef.current||busyRef.current)return
    markBusy(true)
    await loadArt()
    if(!mounted.current)return
    const journey=takeOver('room')
    if(!journey&&(direct||!canSteam())){
      flushSync(()=>{setTarget(null);setInstant(true);show()})
      await drawn()
    } else {
      // from another page the steam is up already, and that page's piece is
      // where the room opens; from here, it is the counter
      const steam=journey?.steam??raiseSteam(potIn('.desk-pots,[data-s="pot-front"]'),{low:true})
      try {
        flushSync(()=>{setCounter(homeCounter());setInstant(true);setTarget(journey?.piece??'bench');setStaged(true);setOpen(true)})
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
    onward??=journey?.onward
    // home from another page: at its beginning, and no stop here in the history
    if(onward==='bench'){
      benchEntry.current=true
      history.replaceState(history.state,'',location.pathname+location.search)
      busyRef.current=false
      leave();return
    }
    if(onward){goToScene(onward,!!journey);return}
    // the room itself takes the focus: no ring on a button nobody asked for
    flushSync(()=>{setInstant(false);markBusy(false)});overlay.current?.focus({preventScroll:true})
    if(location.hash!=='#room')leave()
  }
  const leave=async ()=>{
    if(!openRef.current||busyRef.current)return
    markBusy(true)
    let steam=null,home=null
    if(canSteam()){
      // towards the bench, or further towards the piece already in front
      if(focused.current)overlay.current?.querySelector('.room-picture')?.animate([{scale:1},{scale:1.4}],{duration:roomMotion.lead+roomMotion.cover,easing:awayEase,fill:'forwards'})
      else {
        // the home page starts out smaller, from its bottom edge: meet it there
        const edge=benchEntry.current?null:homeCounter()
        flushSync(()=>{setAway(true);setCounter(edge?1-GROW*(1-edge):undefined);setTarget('bench')})
      }
      await sleep(roomMotion.lead)
      if(!mounted.current)return
      steam=raiseSteam(potIn('[data-bench-prop="pots"]'))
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
    // drawn first: a button still disabled cannot take the focus
    flushSync(()=>{setAway(false);setTarget(null);markBusy(false)});homeButton.current?.focus({preventScroll:true})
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
    const withdraw=offerPassage(id=>enter(false,id))
    window.addEventListener('popstate',sync)
    window.addEventListener('hashchange',sync)
    return ()=>{
      mounted.current=false
      clearTimeout(early)
      withdraw()
      window.removeEventListener('popstate',sync)
      window.removeEventListener('hashchange',sync)
      unlock()
    }
    // Entry handlers read refs and the current media query rather than render state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  // the pages behind the furniture, ready to be stepped into
  useEffect(()=>{
    if(open)Object.values(scenes).forEach(({href})=>href&&router.prefetch(href))
  },[open,router])
  // and their pictures, once the room itself has arrived
  useEffect(()=>{
    if(!open||busy||pageArt||navigator.connection?.saveData)return
    pageArt=Object.values(scenes).flatMap(({href,art})=>href&&art||[]).map(src=>{
      const img=new Image(); img.fetchPriority='low'; img.src=src; return img
    })
  },[open,busy])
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
  // Into another page: the piece grows to where that page has it, under steam
  // that the page then takes over (journey.js).
  // `passing`: from another page, whose entry in the history comes before this one.
  const goToScene=async (id,passing=false)=>{
    const {href,steam:spout}=scenes[id]
    if(!canSteam()){router.push(href);return}
    markBusy(true)
    flushSync(()=>{setAway(true);setTarget(id)})
    await sleep(roomMotion.lead)
    if(!mounted.current)return
    const piece=spout&&overlay.current.querySelector(`[data-room="${id}"]`).getBoundingClientRect()
    const steam=raiseSteam(piece?[piece.left+piece.width*spout[0],piece.top+piece.height*spout[1]]:potIn('[data-bench-prop="pots"]'))
    await steam.covered
    if(!mounted.current){steam.remove();return}
    handOn(steam,id,'page',()=>passing?router.replace(href):router.push(href))
  }
  const choose=id=>{
    if(busyRef.current)return
    if(id==='bench'){
      // The bench chooses the opening view; the Back button still restores
      // the visitor's current story position.
      benchEntry.current=true
      closeRoom();return
    }
    if(scenes[id].href){goToScene(id);return}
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
      if(e.shiftKey&&[items[0],e.currentTarget].includes(document.activeElement)){e.preventDefault();items.at(-1).focus()}
      if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}
    }
  }
  return <>
    <button ref={homeButton} className="room-entry" type="button" onClick={openRoom}
      onPointerEnter={loadArt} onFocus={loadArt} disabled={busy||open} hidden={open&&!staged} aria-haspopup="dialog" aria-label="Explore the Kitchen">
      <Disc picture="room">Explore the Kitchen</Disc>
    </button>
    {open&&createPortal(
      <section ref={overlay} className={staged?"room-overlay room-staged":"room-overlay"} role="dialog" tabIndex={-1} aria-modal="true" aria-label="Explore the kitchen" onKeyDown={onKeyDown}>
        <div className="room-top">
          <SoundButton />
          <button ref={roomButton} type="button" className="room-return"
            onClick={target&&!busy?()=>{setTarget(null);roomButton.current?.focus()}:closeRoom} disabled={busy}>
            {target&&!busy?'Explore the Kitchen':'Back to Home'}
          </button>
        </div>
        <div ref={visible} className="room-visible" aria-hidden="true"/>
        {size&&<RoomPicture {...size} target={target} instant={instant} away={away} counter={counter} choose={choose} enabled={!busy}/>}
      </section>,document.body)}
  </>
}
