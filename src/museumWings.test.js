import test from 'node:test'
import assert from 'node:assert/strict'
import {stat} from 'node:fs/promises'
import {museums} from './museums.js'
import {wings,tries,wingOf} from './museumWings.js'
import {museumBuilding} from './museumBuilding.js'
import {sectionOf} from './links.js'

test('every museum stands in exactly one wing, with one thing to do and a picture for its room',async()=>{
  assert.deepEqual(wings.flatMap(w=>w.museums).sort(),museums.map(m=>m.id).sort())
  assert.deepEqual(Object.keys(tries).sort(),museums.map(m=>m.id).sort())
  for(const [id,[words,to]] of Object.entries(tries)){
    assert.ok(words.length===2&&words.every(Boolean),id)
    assert.ok(sectionOf(to),to)
    await stat(new URL(`../public/start/rooms/${id}.webp`,import.meta.url))
  }
  assert.equal(wingOf('request'),undefined)
})
test('the building has a room for every museum, and is small where it stands on the start page',()=>{
  const places=wings.map(w=>w.side+'/'+w.row)
  assert.equal(new Set(places).size,wings.length)
  for(const tall of [false,true]){
    const {svg}=museumBuilding({wings,pictures:id=>id+'.webp',names:w=>w.name[0],tall})
    for(const {id} of museums)assert.ok(svg.includes(`data-museum="${id}"`),id)
    assert.ok(!/NaN|undefined/.test(svg))
  }
  const {svg}=museumBuilding({wings})
  assert.ok(svg.length<15000&&!/NaN|undefined|<image/.test(svg))
})
