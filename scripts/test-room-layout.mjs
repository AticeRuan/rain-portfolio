import test from 'node:test'
import assert from 'node:assert/strict'
import { layouts, sizes, boxFor, camera, depth, pose, backdropPose, timing, fitRoom, roomMotion, inFocus, sunlight, wayTo } from '../src/components/room/roomLayout.js'
import { landingOf, scenes } from '../src/components/room/scenes.js'
import { billows } from '../src/components/room/steam.js'
import { placeLight, roomLightAt, REST, CHANGE, lightSeconds, runLight } from '../src/components/room/roomLight.js'

const targets=['bench','pantry','fridge','recipe','coffee-table']
const ratios=[.39,.46,.7,.94,1,1.33,1.6,1.78,2.17,3]

test('a tail points one way there and the opposite way back',()=>{
  for(const mode of Object.keys(layouts)){
    for(const a of targets)for(const b of targets)if(a!==b){
      const [x,y]=wayTo(a,b,mode),[u,v]=wayTo(b,a,mode)
      assert.ok(Math.abs(Math.hypot(x,y)-1)<1e-9&&Math.abs(x+u)<1e-9&&Math.abs(y+v)<1e-9)
    }
    assert.ok(wayTo('bench','fridge',mode)[0]<0&&wayTo('fridge','pantry',mode)[0]>.9)
    assert.ok(wayTo('bench','coffee-table',mode)[1]>0&&wayTo('bench','recipe',mode)[1]<0)
  }
})
test('both compositions contain every room object within the artwork',()=>{
  for(const layout of Object.values(layouts)){
    for(const name of Object.keys(sizes)){
      const {x,y,w,h}=boxFor(layout,name)
      assert.ok(x>=0&&y>=0&&x+w<=layout.width&&y+h<=layout.height,name)
    }
  }
})
test('what stands, stands on the floor, and not on the wall',()=>{
  for(const [mode,l] of Object.entries(layouts))for(const id of Object.keys(sizes)){
    const {y,h}=boxFor(l,id)
    if(['picture','recipe'].includes(id))assert.ok(y+h<l.ground,`${mode} ${id}`)
    // the feet are painted a little above the lower edge of the picture
    else assert.ok(y+h*.97>l.ground+20,`${mode} ${id}`)
  }
})
test('the overview is neutral and all targets have different depth transforms',()=>{
  for(const l of Object.values(layouts)){
    assert.deepEqual(camera(l,null,1),{x:0,y:0,s:1})
    for(const target of targets){
      assert.notDeepEqual(camera(l,target,.7),camera(l,target,1.18))
      assert.ok(Object.values(camera(l,target,1)).every(Number.isFinite))
    }
  }
})

test('responsive room fills the viewport without resizing individual furniture', async()=>{
  const {benchProps,propsFor}=await import('../src/components/room/roomLayout.js')
  for(const ratio of ratios){
    const base=ratio<.95?layouts.tall:layouts.wide
    const scene=fitRoom(base,ratio)
    assert.ok(Math.abs(scene.width/scene.height-ratio)<1e-9)
    for(const id of Object.keys(sizes)){
      const b=boxFor(scene,id),original=boxFor(base,id)
      assert.equal(b.w,original.w)
      assert.equal(b.h,original.h)
      assert.ok(b.x>=0&&b.y>=0&&b.x+b.w<=scene.width&&b.y+b.h<=scene.height,id)
    }
  }
  const props=Object.fromEntries(benchProps.map(p=>[p.id,p]))
  assert.ok(props['cactus-round'].x<props['cactus-tall'].x&&props['cactus-tall'].x<props.pots.x&&props.pots.x<props.laptop.x)
  for(const layout of Object.values(layouts)){
    assert.deepEqual(propsFor(layout).map(p=>p.id),['cactus-round','cactus-tall','pots','laptop'])
    for(const p of propsFor(layout)){
      assert.ok(p.x>=0&&p.x+p.w<=1)
      assert.ok(p.srcs.every(src=>!src.includes('/rain/')))
    }
  }
})

test('closing in, everything but the target leaves the view, floor below included',()=>{
  for(const ratio of ratios)for(const tail of [0,260]){
    const l=fitRoom(ratio<.95?layouts.tall:layouts.wide,ratio)
    for(const target of targets)for(const id of Object.keys(sizes)){
      const p=pose(l,id,target,tail),b=boxFor(l,id)
      const x=b.x*p.s+p.x,y=b.y*p.s+p.y,w=b.w*p.s,h=b.h*p.s
      const seen=x<l.width&&x+w>0&&y<l.height+tail&&y+h>0
      const stays=id===target||(target==='coffee-table'&&['rug','chair'].includes(id))
      assert.equal(seen,stays,`${ratio} ${target} ${id}`)
    }
  }
})
test('from the bench, pieces leave towards the side they stand on',()=>{
  for(const l of Object.values(layouts)){
    const go=id=>{const p=pose(l,id,'bench'),b=boxFor(l,id);return [b.x*p.s+p.x-b.x,b.y*p.s+p.y-b.y]}
    assert.ok(go('fridge')[0]<0&&go('pantry')[0]>0&&go('picture')[1]<0&&go('coffee-table')[1]>0)
  }
})
test('nearer pieces are quicker, and all are quicker than the target',()=>{
  const time=id=>timing(id,'bench',true,1000).duration
  const byDepth=Object.keys(depth).filter(id=>id!=='bench').sort((a,b)=>depth[a]-depth[b]).map(time)
  assert.ok(byDepth.every((t,i)=>t<time('bench')&&(!i||t<=byDepth[i-1])))
  for(const id of Object.keys(depth)){
    const back=timing(id,'bench',false,1000)
    assert.equal(back.delay+back.duration,1000)
  }
})
test('the wall and floor cover the whole view in every pose',()=>{
  for(const ratio of ratios)for(const tail of [0,260]){
    const l=fitRoom(ratio<.95?layouts.tall:layouts.wide,ratio)
    for(const target of [null,...targets]){
      const p=backdropPose(l,target)
      assert.ok(p.x<=1e-9&&p.y<=1e-9&&p.x+l.width*p.s>=l.width-1e-9&&p.y+(l.height+tail)*p.s>=l.height+tail-1e-9)
    }
  }
})
test('a change of scene takes 1.4 to 1.6 seconds',()=>{
  const total=roomMotion.cover+roomMotion.arrive
  assert.ok(total>=1400&&total<=1600)
})
test('billows overlap every part of any screen',()=>{
  // the solid part of the painted billow, as shares of its picture
  const rx=.33*320,ry=.31*270
  for(const [W,H] of [[1440,900],[390,844],[844,390],[1920,1080],[768,1024],[2560,1080],[320,568]]){
    const puffs=billows(W,H)
    for(let i=0;i<=20;i++)for(let j=0;j<=20;j++){
      const [x,y]=[W*i/20,H*j/20]
      const hit=puffs.some(p=>{
        const a=-p.spin*Math.PI/180,dx=(x-p.x)/p.size,dy=(y-p.y)/p.size
        return ((dx*Math.cos(a)-dy*Math.sin(a))/rx)**2+((dx*Math.sin(a)+dy*Math.cos(a))/ry)**2<1
      })
      assert.ok(hit,`${W}x${H} at ${x},${y}`)
    }
  }
})
test('the window light rests, then changes slowly: no jump, no flicker, always on the wall',()=>{
  const numbers=l=>l.d.match(/-?[\d.]+/g).map(Number)
  let before=roomLightAt(0)
  for(let t=.05;t<200;t+=.05){
    const now=roomLightAt(t),a=numbers(before),b=numbers(now)
    assert.equal(a.length,b.length)
    // in units of a light 100 wide, per twentieth of a second
    assert.ok(Math.max(...a.map((v,i)=>Math.abs(v-b[i])))<1.6,`jump at ${t}`)
    assert.ok(Math.abs(now.alpha-before.alpha)<.012&&Math.abs(now.skew-before.skew)<.1&&now.alpha>.25&&now.alpha<.8)
    before=now
  }
  assert.ok(REST>CHANGE)
  // the drawn shapes keep their proportions, however long the box
  for(const box of [{x:0,y:0,w:900,h:200},{x:9,y:9,w:100,h:700}])for(const spot of [undefined,{x:50,y:60,side:80}]){
    const p=placeLight(roomLightAt(REST+CHANGE+1),box,spot);assert.ok(Math.abs(p.w-p.h)<1e-9)
  }
  assert.equal(roomLightAt(0).away,0)
  assert.equal(roomLightAt(0).d,roomLightAt(REST-1).d)
  runLight(true,1000);assert.equal(lightSeconds(990),0);runLight(false,3000);assert.equal(lightSeconds(9000),2)
  for(const mode of ['wide','tall']){
    const [x,y,w,h]=sunlight[mode]
    assert.ok(x>0&&y>0&&x+w<=layouts[mode].width&&y+h<layouts[mode].ground)
  }
})
test('leaving the room, everything keeps moving until it is covered',()=>{
  const total=roomMotion.lead+roomMotion.cover
  for(const id of Object.keys(depth)){
    const {duration,delay}=timing(id,'bench',true,total,true)
    assert.ok(delay===0&&duration<=total&&duration>total*.8,id)
  }
  assert.equal(timing('bench','bench',true,total,true).duration,total)
})
test('the counter meets the home page counter, whatever its height, without an edge showing',()=>{
  for(const ratio of ratios)for(const y of [undefined,.6,.75,.9]){
    const l=fitRoom(ratio<.95?layouts.tall:layouts.wide,ratio),land=landingOf('bench',ratio,1,y)
    const b=boxFor(l,'bench'),p=pose(l,'bench','bench',0,land),wall=backdropPose(l,'bench',land)
    assert.ok(Math.abs((b.y+b.h*.245)*p.s+p.y-l.height*(y??.9))<1e-6)
    assert.ok(b.x*p.s+p.x<=0&&(b.x+b.w)*p.s+p.x>=l.width,`${ratio}`)
    assert.ok(p.s>1.2)
    assert.ok(wall.x<=1e-9&&wall.y<=1e-9&&wall.x+l.width*wall.s>=l.width-1e-9&&wall.y+l.height*wall.s>=l.height-1e-9)
  }
})
test('a piece ends exactly where its page has it, and the rest is out of view',()=>{
  for(const ratio of ratios)for(const land of [{x:.5,y:.5},{x:.4,y:.6,h:.9},{x:.55,y:.5,w:.8}]){
    const l=fitRoom(ratio<.95?layouts.tall:layouts.wide,ratio)
    for(const target of Object.keys(scenes)){
      const b=boxFor(l,target),p=pose(l,target,target,0,land)
      assert.ok(Math.abs((b.x+b.w/2)*p.s+p.x-land.x*l.width)<1e-6&&Math.abs((b.y+b.h/2)*p.s+p.y-land.y*l.height)<1e-6)
      if(land.h)assert.ok(Math.abs(b.h*p.s-land.h*l.height)<1e-6)
      if(land.w)assert.ok(Math.abs(b.w*p.s-land.w*l.width)<1e-6)
      for(const id of Object.keys(sizes)){
        if(inFocus(id,target))continue
        const o=boxFor(l,id),q=pose(l,id,target,0,land),x=o.x*q.s+q.x,y=o.y*q.s+q.y
        assert.ok(!(x<l.width&&x+o.w*q.s>0&&y<l.height&&y+o.h*q.s>0),`${target} ${id}`)
      }
    }
  }
})

test('where only the window fits, its light still changes slowly and without a jump',()=>{
  const at=t=>roomLightAt(t,true)
  let least=1,most=0
  for(let t=0;t<900;t+=.1){
    const a=at(t),b=at(t+.1)
    assert.equal(a.away,0)
    assert.ok(Math.abs(a.x-b.x)<.002&&Math.abs(a.skew-b.skew)<.1&&Math.abs(a.alpha-b.alpha)<.01)
    least=Math.min(least,a.alpha);most=Math.max(most,a.alpha)
  }
  assert.ok(least>.3&&most-least>.3)
})
