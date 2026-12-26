import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {above,ease,pass,read,soften,unwound} from './steady.js'
import {plan} from './zeppelins/flight.js'
import {voyageTrack} from './voyage.js'

test('softened heights stay above the ground and have no corners',()=>{
  const ground=Array.from({length:200},(_,i)=>i>90&&i<94?5:i>150?2:0),air=above(ground,4)
  ground.forEach((g,i)=>assert.ok(air[i]>=g-1e-9,String(i)))
  const steps=Array.from({length:1900},(_,i)=>read(air,(i+1)/10)-read(air,i/10))
  steps.slice(1).forEach((s,i)=>assert.ok(Math.abs(s-steps[i])<.02,String(i)))
  assert.deepEqual([...soften([3,3,3,3],2)],[3,3,3,3])
})
test('bearings go on past south and eases rest at both ends',()=>{
  assert.deepEqual(unwound([3,-3,3]).map(a=>+a.toFixed(6)),[3,+(2*Math.PI-3).toFixed(6),3])
  assert.deepEqual([ease(-1),ease(0),ease(.5),ease(2)],[0,0,.5,1])
})
test('a way passes its places on time, never turns back and halts only where wanted',()=>{
  const at=pass([[0,0],[1,10],[2,40],[3,41,true],[5,80]]),speed=t=>(at(t+1e-4)-at(t-1e-4))/2e-4
  assert.deepEqual([0,1,2,3,5,9].map(at),[0,10,40,41,80,80])
  for(let t=0;t<5;t+=.01)assert.ok(at(t+.01)>=at(t)-1e-9)
  assert.ok(speed(1)>5&&speed(3)<.1)
})
test('the eye of a flyover comes closer without a leap',async()=>{
  const {flights}=JSON.parse(await readFile(new URL('../public/zeppelins/zeppelins.json',import.meta.url)))
  for(const f of flights){
    const p=plan(f)
    for(let t=20;t<=p.total;t+=20)assert.ok(Math.abs(p.reach(t)/p.reach(t-20)-1)<.05,f.id+' '+t)
  }
})
test('an aircraft on an expedition flies past its stops without a halt, a ship stays there',()=>{
  const places=[[0,0],[10,0],[20,0],[30,0]],stops=places.map((coordinates,i)=>({geometry:{coordinates},properties:{name:String(i)}}))
  const track=mode=>voyageTrack({geometry:{type:'MultiLineString',coordinates:[places],modes:[{start:0,mode}]}},stops)
  const air=track('air'),sea=track('sea')
  assert.ok(air(1.1).location[0]>10.5&&Math.abs(sea(1.1).location[0]-10)<1e-6)
  places.forEach((p,i)=>assert.ok(Math.abs(air(i).location[0]-p[0])<1e-6))
})
