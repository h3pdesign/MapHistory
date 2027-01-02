import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {stat} from 'node:fs/promises'
import {museums} from './museums.js'
import {wings,tries,wingOf} from './museumWings.js'
import {openLayer,closedLayer,wingLayer} from './museumBuilding.js'
import {rooms,picturesOf} from '../scripts/museumBuilding/rooms.js'
import {sectionOf} from './links.js'

test('every museum stands in exactly one wing, with one thing to do',()=>{
  assert.deepEqual(wings.flatMap(w=>w.museums).sort(),museums.map(m=>m.id).sort())
  assert.deepEqual(Object.keys(tries).sort(),museums.map(m=>m.id).sort())
  for(const [id,[words,to]] of Object.entries(tries)){
    assert.ok(words.length===2&&words.every(Boolean),id)
    assert.ok(sectionOf(to),to)
  }
  assert.equal(wingOf('request'),undefined)
})
test('the building has a room for every museum, furnished with pictures that exist, and its layers fit',async()=>{
  assert.equal(new Set(wings.map(w=>w.side+'/'+w.row)).size,wings.length)
  const names=w=>w.name[0]
  for(const view of ['wide','tall']){
    const svg=openLayer({wings,names,view})
    for(const {id} of museums)assert.ok(svg.includes(`data-museum="${id}"`),id)
    assert.ok(!/NaN|undefined/.test(svg))
  }
  for(const wing of wings){
    const svg=wingLayer({wing,names:id=>id})
    for(const id of wing.museums)assert.ok(svg.includes(`data-museum="${id}"`),id)
    assert.ok(!/NaN|undefined/.test(svg))
  }
  for(const view of ['front','upright'])assert.ok(!/NaN|undefined/.test(closedLayer({wings,view})))
  for(const name of ['wide','tall','front','upright',...wings.map(w=>w.id)])await stat(new URL(`../public/start/building-${name}.webp`,import.meta.url))
  assert.deepEqual(Object.keys(rooms).sort(),museums.map(m=>m.id).sort())
  for(const [id,room] of Object.entries(rooms))for(const name of picturesOf(room))
    assert.ok(['.webp','.avif'].some(end=>existsSync(new URL('../public/'+name+end,import.meta.url))),id+': '+name)
})
