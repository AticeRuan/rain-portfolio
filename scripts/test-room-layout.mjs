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
