import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {regions,sheetFile,smallFile,terrainFile,todayFile} from './regions.js'
import {sights,stories} from './regionStories.js'
import {readDEM} from './geo.js'

const de=JSON.parse(await readFile(new URL('./de.json',import.meta.url)))
const file=name=>new URL('../public/'+name,import.meta.url)

test('every old map has its picture, a small one, a year to sort by and a text in both languages',()=>{
  const maps=regions.flatMap(r=>r.maps)
  assert.equal(new Set(maps.map(m=>m.id)).size,maps.length)
  for(const m of maps){
    for(const name of [sheetFile(m),smallFile(m)])assert.ok(existsSync(file(name)),name)
    assert.ok(m.made>1500&&m.made<2000&&m.maker,m.id)
    assert.ok(stories[m.id]?.every(Boolean)&&stories[m.id].length===2,m.id)
    if(!/^[\ds–]+$/.test(m.year))assert.ok(de[m.year],m.year)
  }
  assert.deepEqual(Object.keys(stories).sort(),maps.map(m=>m.id).sort())
})

test('every landscape has terrain, a picture of today and sights inside it',async()=>{
  for(const r of regions){
    for(const name of [terrainFile(r),todayFile(r)])assert.ok(existsSync(file(name)),name)
    assert.ok(de[r.country],r.country)
    const data=await readFile(file(terrainFile(r)))
    const {bounds:[w,s,e,n]}=await readDEM(data.buffer.slice(data.byteOffset,data.byteOffset+data.length))
    for(const [name,[lon,lat]] of sights[r.id]||[])assert.ok(lon>w&&lon<e&&lat>s&&lat<n,name[0])
  }
})
