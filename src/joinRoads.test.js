import assert from 'node:assert/strict'
import test from 'node:test'
import {gates,joined} from './joinRoads.js'
import {measured} from './vectorMap.js'

const M=1/111195,at=points=>points.map(v=>v*M),line=points=>measured(at(points),1e7)
const town={areas:[line([0,0,1000,0,1000,1000,0,1000])]},box=at([-4000,-4000,5000,5000])
const metres=points=>Array.from(points,v=>v/M)

test('a road leads to the street that leaves the town, and stops there',()=>{
  const ends=gates([town],[{rank:0,lines:[line([500,500,1000,500])]},{rank:4,lines:[line([500,700,1000,700])]}])
  assert.equal(ends.length,1)
  const road={...line([4500,800,-3000,800]),course:2,period:'c'},parts=joined(road,[town],ends,box)
  assert.equal(parts.length,2)
  const east=metres(parts[0].points),west=metres(parts[1].points)
  assert.ok(Math.hypot(east.at(-2)-1000,east.at(-1)-500)<1&&Math.hypot(east[0]-4500,east[1]-800)<1)
  assert.equal(parts[0].period,'c')
  // No street leaves the town in the west, and none is near enough.
  assert.ok(Math.abs(west[1]-800)<1)
})
test('a road meets a street that reaches out of the town at its end',()=>{
  const ends=gates([town],[{rank:1,lines:[line([500,500,2000,500])]}])
  const [part]=joined({...line([4500,650,500,650]),course:2},[town],ends,box),p=metres(part.points)
  assert.ok(Math.hypot(p.at(-2)-2000,p.at(-1)-500)<1)
})
test('a road of certain course keeps its place, and so does one that passes the town',()=>{
  const ends=[[1000*M,500*M,0]],sure={...line([4500,800,500,800]),course:1},past={...line([4500,1200,-3000,1200]),course:2}
  assert.deepEqual(joined(sure,[town],ends,box),[sure])
  assert.deepEqual(joined(past,[town],ends,box),[past])
})
