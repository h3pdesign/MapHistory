import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {dateAt} from './mesopotamiaMap.js'
import {german} from './siteNames.js'

const read=file=>JSON.parse(readFileSync(new URL(`../public/${file}.json`,import.meta.url)))
const map=read('sumer/map'),ground=read('sumer/ground'),base=read('mesopotamia/map')

test('coast and rivers of Mesopotamia follow the date of the borders',()=>{
  assert.equal(dateAt(undefined),map.usual)
  assert.equal(dateAt([-9500,1935]),map.usual)
  assert.equal(dateAt([-2254,map.periods.at(-1)[0]]),map.usual)
  assert.equal(dateAt([-1793,-1776]),-1776)
  // The last states stay while they are in view, and later years show the later coast.
  assert.equal(dateAt([-600,-100]),Math.max(...map.shapes.map(s=>s[4])))
  assert.equal(dateAt([100,200]),200)
})

test('each period of Mesopotamia has states, and seats and years name known places',()=>{
  for(const [year,en,de] of map.periods)assert.ok(en&&de&&map.shapes.some(s=>s[3]<=year&&s[4]>=year),en)
  const names=new Set([...base.places,...base.regions,...ground.places].map(p=>p[3]))
  for(const [name,first,last] of [...ground.seats,...ground.spans])assert.ok(names.has(name)&&first<=last,name)
  assert.equal(german('site unknown'),'Lage unbekannt')
  assert.ok(ground.places.length>1000)
})
