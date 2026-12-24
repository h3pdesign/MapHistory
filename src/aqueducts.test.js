import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {describe,standing,unpack} from './aqueducts.js'
const data=JSON.parse(await readFile(new URL('../public/aqueducts/map.json',import.meta.url)))
const items=unpack(data),named=name=>items.find(a=>a.about.names[0]===name)

test('every aqueduct has a place, a time and a source',()=>{
  assert.ok(items.length>=450)
  for(const {rank,first,kind,spots,shapes,ways,built,about} of items){
    const what=about.names[0]+' '+about.text[0]
    assert.ok(rank>=0&&rank<=3&&[0,1,2,3].includes(kind)&&first>=-600&&first<=640,what)
    assert.ok(kind||shapes.length,what)
    assert.equal(kind===3,ways.length>0,what)
    for(const {points} of [spots,...shapes,...ways,...built.map(b=>b.spot)])for(let i=0;i<points.length;i+=2)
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
test('straight lines between known places say so, and bridges name their aqueduct',()=>{
  const rough=items.filter(a=>a.kind===3)
  assert.ok(rough.length>=50&&rough.every(a=>/not the real course$/.test(a.about.text[0])))
  const bridge=named('Aqueduct of Nîmes').built.find(b=>b.about.names[0]==='Pont du Gard')
  assert.equal(bridge.about.text[1],'Brücke von: Aquädukt von Nîmes')
})
test('an aqueduct shows from its first year to the end of antiquity',()=>{
  assert.ok(standing({first:226},[200,300])&&!standing({first:226},[-100,200])&&!standing({first:226},[700,800])&&standing({first:226},null))
})
