import test from 'node:test'
import assert from 'node:assert/strict'
import {calibreOf,distanceIn} from './battleSound.js'
import {gunsOf} from './battles/guns.js'
import {battles,loadBattle} from './battles/index.js'

test('every battery and ship that fires has a calibre that can be',async()=>{
  assert.ok(Math.abs(calibreOf('Artillery','fr-12',1815)-.121)<.002)
  assert.ok(calibreOf('Battleship',undefined,1916)>calibreOf('Cruiser',undefined,1916))
  for(const {id,year} of battles){
    const data=await loadBattle(id),models=new Map(data.sea?[]:gunsOf(data).map(([i,m])=>[data.units[i],m]))
    for(const [,,unit] of data.barrages){const cal=calibreOf(unit[1],models.get(unit),year);assert.ok(cal>=.05&&cal<.5,`${id}: ${unit[2]} ${cal}`)}
  }
})
test('a close view is louder than a wide one, and the middle louder than the edge',()=>{
  assert.ok(distanceIn(0,0,4)<distanceIn(0,0,1))
  assert.ok(distanceIn(0,0,1)<distanceIn(1,0,1))
})
