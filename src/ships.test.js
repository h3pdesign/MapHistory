import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {listed,moorings,onFoot,sailingIn,shipsOf,vesselFor,vessels} from './ships.js'

const read=file=>JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url)))
const {pages}=read('expeditions/manifest.json'),rows=Array.from({length:pages},(_,i)=>read(`expeditions/index-${i}.json`)).flat()
const byId=new Map(rows.map(r=>[r.id,r]))

test('every ship belongs to a journey and is drawn',()=>{
  for(const id of listed){
    assert.ok(byId.has(id),id)
    for(const {name,from} of shipsOf(id)){
      assert.ok(name===null||Object.hasOwn(vessels,name),id+' '+name)
      assert.ok(from>=1&&from<=byId.get(id).count,id+' '+from)
    }
  }
  for(const [en,de,paint] of Object.values(vessels)){assert.ok(en&&de);assert.equal(typeof paint,'function')}
  assert.equal(sailingIn('Titanic'),'titanic')
  assert.equal(sailingIn('constructor'),null)
})

test('ships change on the way',()=>{
  assert.equal(vesselFor('columbus','sea',1,1492),'santamaria')
  assert.equal(vesselFor('columbus','port',6,1492),'nina')
  assert.equal(vesselFor('shackleton','sea',4,1914),'caird')
  assert.equal(vesselFor('shackleton','polar',6,1914),null)
  assert.equal(vesselFor('fram','polar',5,1893),'framdrift')
  assert.equal(vesselFor('olearius','river',4,1635),'frederik')
  assert.equal(vesselFor('polo','land',3,1271),null)
  // A journey added later gets the type of its time.
  assert.equal(vesselFor('new-journey','sea',1,1550),'carrack')
})

test('people on foot have a sign of their own, which is no ship',()=>{
  assert.equal(onFoot('land'),'walker')
  assert.equal(onFoot('polar'),'icewalker')
  for(const mode of ['sea','river','air','port'])assert.equal(onFoot(mode),null)
  for(const name of ['walker','icewalker'])assert.ok(!Object.hasOwn(vessels,name))
})

test('every journey by water or air has a place for its ship',()=>{
  const files=Object.groupBy(rows.filter(r=>r.page!==null),r=>r.page)
  for(const [page,group] of Object.entries(files)){
    const records=read(`expeditions/routes-${page}.json`)
    for(const row of group){
      const {path,modes,stops}=records[row.id],found=moorings({type:'MultiLineString',coordinates:path,modes},stops,row.id,row.year)
      if(['sea','river','air'].includes(row.kind))assert.ok(found.length,row.id)
      for(const m of found)assert.ok(Object.hasOwn(vessels,m.name),row.id)
    }
  }
})
