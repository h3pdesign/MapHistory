import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {describe,standing,unpack} from './aqueducts.js'
const data=JSON.parse(await readFile(new URL('../public/aqueducts/map.json',import.meta.url)))
const items=unpack(data),named=name=>items.find(a=>a.about.names[0]===name)

test('every aqueduct has a place, a time and a source',()=>{
  assert.ok(items.length>=350)
  for(const {rank,first,kind,spots,shapes,about} of items){
    const what=about.names[0]+' '+about.text[0]
    assert.ok(rank>=0&&rank<=3&&[0,1,2].includes(kind)&&first>=-600&&first<=640,what)
    assert.ok(kind||shapes.length,what)
    for(const {points} of [spots,...shapes])for(let i=0;i<points.length;i+=2)
      assert.ok(points[i]>-12&&points[i]<50&&points[i+1]>20&&points[i+1]<58,what)
    for(const words of [about.names,about.dates])assert.ok(words.length===2&&words.every(w=>w&&!/undefined|\?/.test(w)),what)
    assert.match(about.theme.source,/^https?:\/\//,what)
  }
})
test('a card tells what is known and what is not',()=>{
  const nimes=named('Aqueduct of Nîmes').about
  assert.equal(nimes.dates[0],'around 50 CE')
  assert.match(nimes.text[0],/^Supplied Nemausus, today Nîmes · 50 km long · /)
  const row=[3,['?','Pag','Pag'],0,-30,'r',0,0,'p1',2]
  const {names,dates,text,theme}=describe(row,2,[])
  assert.deepEqual([names[1],dates[1],text[1]],['Römischer Aquädukt bei Pag','Römisch','Bei der Stadt markiert, Verlauf nicht gezeigt'])
  assert.equal(theme.source,'https://pleiades.stoa.org/places/1')
})
test('an aqueduct shows from its first year to the end of antiquity',()=>{
  assert.ok(standing({first:226},[200,300])&&!standing({first:226},[-100,200])&&!standing({first:226},[700,800])&&standing({first:226},null))
})
