import test from 'node:test'
import assert from 'node:assert/strict'
import {flight} from './flight.js'

const near=(a,b,by=1e-6)=>a.forEach((n,i)=>assert.ok(Math.abs(n-b[i])<=by*Math.max(1,Math.abs(b[i])),`${a} is not ${b}`))

test('a flight begins and ends where it should',()=>{
  for(const [from,to] of [[[10,50,1],[12.5,41.9,900]],[[2.3,48.8,4000],[13.4,52.5,4000]],[[5,5,3],[5,5,80]],[[5,5,3],[5,5,3]],[[0,0,40],[0.0001,0,40]],[[2.3,48.8,20000],[151,-33,20000]]]){
    const {at,length}=flight(from,to)
    near(at(0),from,1e-4);near(at(.999999),to,1e-3);assert.deepEqual(at(1),to)
    assert.ok(length>=320&&length<=1500)
    for(let p=0;p<=1;p+=.05)assert.ok(at(p).every(Number.isFinite)&&at(p)[2]>=1)
  }
})
test('a far flight rises on its way and comes closer evenly',()=>{
  const {at}=flight([2.3,48.8,400],[12.5,41.9,400])
  assert.ok(at(.5)[2]<60)
  const down=flight([10,45,1],[10,45,10000]),parts=[.25,.5,.75].map(p=>Math.log10(down.at(p)[2]))
  near(parts,[1,2,3])
})
test('a flight over the date line takes the short way',()=>{
  const {at}=flight([170,0,2],[-170,0,2])
  assert.ok(Math.abs(at(.5)[0])>175)
})
