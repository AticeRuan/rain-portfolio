import assert from 'node:assert/strict'
import { test } from 'node:test'
import { noodlePoints, pathFrom, range, ease } from '../src/components/gouache/kitchenMotion.js'

test('reversible motion helpers remain bounded',()=>{
  for(const p of [-1,0,.12,.5,1,2]) {
    assert.ok(range(p,.2,.8)>=0 && range(p,.2,.8)<=1)
    assert.ok(ease(p,.2,.8)>=0 && ease(p,.2,.8)<=1)
  }
})
test('one strand retains identical sample count and finite coordinates throughout the film',()=>{
  for(let i=0;i<=100;i++){
    const points=noodlePoints(i/100)
    assert.equal(points.length,721)
    assert.ok(points.every(point=>point.every(Number.isFinite)))
    assert.match(pathFrom(points),/^M/)
    assert.equal((pathFrom(points).match(/M/g)||[]).length,1)
  }
  assert.deepEqual(noodlePoints(.4),noodlePoints(.4))
})
test('the final pasta is a raised compact nest rather than a straight strand',()=>{
  const straight=noodlePoints(.73)
  const nest=noodlePoints(1)
  const width=points=>Math.max(...points.map(x=>x[0]))-Math.min(...points.map(x=>x[0]))
  const height=points=>Math.max(...points.map(x=>x[1]))-Math.min(...points.map(x=>x[1]))
  assert.ok(width(nest)<width(straight)*.6)
  assert.ok(height(nest)>height(straight)*4)
})
