import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {covers,describe,latin,standing,unpack,unpackDetail,yearOf} from './hadriansWall.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const data=await json('hadrian/map'),map=unpack(data),detail=unpackDetail(await json('hadrian/detail'),map.forts)

test('every part of the Wall has a place, a time and a card in two languages',()=>{
  const small=[...map.castles,...map.turrets,...map.coast]
  assert.equal(new Set(map.castles.map(c=>c.name)).size,79)
  assert.ok(map.forts.length===20&&map.turrets.length>=160)
  for(const {spot:{points:[lon,lat]},about,first} of [...map.forts,...small,...detail.rooms]){
    const what=about.names[0]
    assert.ok(lon>-3.6&&lon<-1.4&&lat>54.6&&lat<55.1,what)
    assert.ok(first>=72&&first<=410,what)
    for(const words of [about.names,about.dates,about.text])assert.ok(words.length===2&&words.every(w=>typeof w==='string'&&!/undefined|NaN/.test(w)),what)
    assert.match(about.theme.source,/^https:\/\//,what)
  }
  for(const {about} of [...map.forts,...detail.rooms])assert.ok(about.text.every(Boolean),about.names[0])
})
test('the Wall runs from Wallsend to Bowness, first of turf in the west',()=>{
  const at=year=>map.curtain.filter(c=>standing(c,year)),reach=list=>[Math.min(...list.map(c=>c.shape.centre[0]-c.shape.reach)),Math.max(...list.map(c=>c.shape.centre[0]+c.shape.reach))]
  for(const year of [123,200,410]){const [west,east]=reach(at(year));assert.ok(west<-3.2&&east>-1.54,String(year))}
  assert.ok(at(123).some(c=>c.turf)&&!at(200).some(c=>c.turf))
  assert.ok(at(123).filter(c=>c.turf).every(c=>c.shape.centre[0]<-2.59))
})
test('forts replace the turrets beneath them, and the state of the last visible year shows',()=>{
  const turret=map.turrets.find(t=>t.name==='27a'),chesters=map.forts.find(f=>f.name==='Chesters')
  assert.ok(standing(turret,123)&&!standing(turret,125)&&!standing(chesters,123)&&standing(chesters,125))
  assert.deepEqual([yearOf([-100,123]),yearOf([300,900]),yearOf([500,900]),yearOf([-100,50]),yearOf(null)],[123,410,null,null,410])
  assert.ok(covers({centre:[-2.3,55]},[100,200])&&!covers({centre:[-4,56]},[100,200])&&!covers({centre:[-2.3,55]},[500,900]))
})
test('cards say where a position is only assumed',()=>{
  const sure=describe(['37','Housesteads',1,'Restored',2.2,[20.4,22.7,0],122,410]),guess=describe(['2b','',0,'Not known',0,[],122,410],true)
  assert.deepEqual(sure.names,['Milecastle 37 · Housesteads','Meilenkastell 37 · Housesteads'])
  assert.equal(sure.text[1],'20,4 × 22,7 m außen · Mauern bis 2,2 m hoch erhalten · Reste zu besichtigen')
  assert.match(guess.text[0],/^Position assumed/)
})
test('the names that give way on the Roman map exist there',async()=>{
  const names=new Set((await json('rome/map')).places.map(p=>p[3]))
  for(const name of latin)assert.ok(names.has(name),name)
})
