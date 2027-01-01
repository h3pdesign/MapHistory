import test from 'node:test'
import assert from 'node:assert/strict'
import {buildAboard} from './aboard/build.js'
import {stops} from './aboard/tour.js'
import {columns,floors,walkable} from './walkGround.js'
import {sources} from './shipyard/bismarck/texts.js'

test('every stop of the tour of the Bismarck can be reached on foot',()=>{
  const {mesh,ropes,links}=buildAboard(),cut=columns({parts:[{position:mesh.attributes.position.array,index:mesh.index.array,mount:mesh.attributes.aMount.array}],lines:ropes.ends,box:[-128,132,-19,19],low:3,high:36}),ground=walkable(floors(cut),links)
  assert.equal(ground.gates.length,links.length*2,'both ends of every ladder and door stand on a deck')
  let at=ground.nearest(-100,6.2,7.4,1.5,1.5);assert.ok(at)
  for(const {id,at:to} of stops){
    const place=ground.nearest(...to,1,1.2);assert.ok(place,id+' stands on a deck')
    const way=ground.way(at,place);assert.ok(way?.length,'a way to '+id);const end=way.at(-1).to
    assert.ok(Math.hypot(...end.map((v,i)=>v-to[i]))<1.5,`${id}: ${end}`);at=end
  }
})
test('the tour speaks two languages and names its sources',()=>{
  assert.equal(new Set(stops.map(s=>s.id)).size,stops.length)
  for(const s of stops){for(const pair of [s.name,s.text])assert.ok(pair.length===2&&pair.every(Boolean)&&pair[0]!==pair[1],s.id);assert.ok(s.from.length&&s.from.every(k=>sources[k]),s.id)}
})
