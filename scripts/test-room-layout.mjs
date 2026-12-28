import test from 'node:test'
import assert from 'node:assert/strict'
import { layouts, sizes, boxFor, camera } from '../src/components/room/roomLayout.js'

test('both compositions contain every room object within the artwork',()=>{
  for(const layout of Object.values(layouts)){
    for(const name of Object.keys(sizes)){
      const {x,y,w,h}=boxFor(layout,name)
      assert.ok(x>=0&&y>=0&&x+w<=layout.width&&y+h<=layout.height,name)
    }
  }
})
test('the overview is neutral and all targets have different depth transforms',()=>{
  for(const l of Object.values(layouts)){
    assert.equal(camera(l,null,1),'translate(0px, 0px) scale(1)')
    for(const target of ['bench','pantry','fridge','recipe','coffee-table']){
      assert.notEqual(camera(l,target,.7),camera(l,target,1.18))
      assert.ok(!camera(l,target,1).includes('NaN'))
    }
  }
})

test('responsive room fills the viewport without resizing individual furniture', async()=>{
  const {fitRoom,benchProps,propsFor,roomMotion}=await import('../src/components/room/roomLayout.js')
  for(const ratio of [.39,.46,.7,.94,1,1.33,1.6,1.78,2.17,3]){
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
  assert.equal(roomMotion.camera+roomMotion.handoff-roomMotion.overlap,roomMotion.total)
})
