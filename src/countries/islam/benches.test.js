import test from 'node:test'
import assert from 'node:assert/strict'
import {grounds,motif} from './pattern.js'
import {halfDay,heightOf,sunOn} from './astrolabe.js'

test('the sun of the astrolabe stands where it should',()=>{
  const near=(a,b,by)=>assert.ok(Math.abs(a-b)<by,`${a} is not ${b}`)
  near(sunOn(172).dec,23.44,.1);near(sunOn(355).dec,-23.44,.1);near(sunOn(79).dec,0,.6)
  // Baghdad: 14 h 12 min on the longest day; at noon the sun stands 90° − latitude + declination high.
  near(halfDay(23.44,33.3)*2,14.2,.05);near(heightOf(23.44,0,33.3),80.14,.01)
})
test('every star pattern has closed lines that stay finite',()=>{
  for(const [id,{tiles,angle}] of Object.entries(grounds))for(const at of [36,angle,80])for(const tile of tiles){
    const loops=motif(tile,at)
    assert.ok(loops.length&&loops.flat(2).every(Number.isFinite),`${id} at ${at}°`)
  }
})
