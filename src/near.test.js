import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {squares} from '../scripts/near.mjs'
import {around,bearing,castlePlaces,eventPlaces,kilometres,onMap,placesNamed,reachFor,sitePlaces} from './nearData.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/'+name+'.json',import.meta.url)))
const events=read('history/manifest').pages.flatMap((_,i)=>read('history/index-'+i))
const castles=castlePlaces(read('castles/map')),sites=sitePlaces(read('megaliths/map'),read('megaliths/sites')),all=[...castles,...sites,...eventPlaces(events)]

test('distances and directions on the Earth',()=>{
  assert.ok(Math.abs(kilometres([13.4,52.52],[2.35,48.86])-878)<5)
  assert.ok(kilometres([179.9,0],[-179.9,0])<23)
  assert.equal(Math.round(bearing([0,0],[1,0])),90)
  assert.equal(Math.round(bearing([0,10],[0,0])),180)
})
test('places lie on the map where Mercator puts them',()=>{
  const here=[9.49,51.31],[x,y]=onMap(here,[9.69,51.41])
  assert.ok(Math.abs(Math.hypot(x,y)-kilometres(here,[9.69,51.41]))<.1)
  assert.ok(x>0&&y<0)
  assert.ok(onMap([179.9,0],[-179.9,0])[0]<23)
})
test('every place has a position, both names and a way to it',()=>{
  for(const p of all){
    assert.ok(p.at.length===2&&p.at.every(Number.isFinite)&&Math.abs(p.at[0])<=180&&Math.abs(p.at[1])<=90,p.name[0])
    assert.ok(p.name.length===2&&p.name.every(Boolean),p.name[0])
    assert.ok(p.events?p.events.every(e=>e.to):p.to.startsWith('#')&&p.note.every(Boolean),p.name[0])
  }
})
test('places come nearest first and only within the circle',()=>{
  const found=around(all,[9.49,51.31],50),far=found.map(p=>p.far)
  assert.deepEqual(far,far.toSorted((a,b)=>a-b))
  assert.ok(far.at(-1)<=50)
  assert.ok(found.some(p=>p.kind==='castle'&&/Wilhelmshöhe/.test(p.name[1])))
  assert.ok(reachFor(found)<50)
  // A town stands once in the list, with all its events.
  assert.equal(found.filter(p=>p.kind==='event'&&p.name[0]==='Kassel').length,1)
})
test('a site of two lists stands once, and a typed name finds its town',()=>{
  assert.equal(around(all,[-1.8262,51.1789],2).filter(p=>p.kind==='site'&&p.name[0]==='Stonehenge').length,1)
  assert.equal(placesNamed(all,'münchen')[0].name[1],'München')
  assert.deepEqual(placesNamed(all,' '),[])
})
test('the Watch gets every castle and site, each in its square',async()=>{
  const cells=await squares()
  assert.equal(Object.values(cells).flat().length,castles.length+sites.length)
  for(const [name,rows] of Object.entries(cells))for(const {at:[lon,lat]} of rows)assert.equal(Math.floor(lon/5)+'_'+Math.floor(lat/5),name)
})
