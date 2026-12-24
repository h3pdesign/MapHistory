import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {alive,groups,site,unpack} from './megalithMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/megaliths/'+file+'.json',import.meta.url)))
const [map,list]=await Promise.all(['map','sites'].map(read))
const chunks=unpack(list)
test('every megalithic site has a kind, a country, a source and a place on Earth',()=>{
  const n=list.kind.length
  assert.equal(map.total,n+map.best.length)
  assert.equal(list.counts.reduce((a,b)=>a+b),n)
  for(const part of [list.land,list.name,list.ref])assert.equal(part.length,n)
  assert.equal(list.at.length,n*2)
  for(const [group] of [...map.kinds,...map.best])assert.ok(groups[group],group)
  assert.ok(list.kind.every(kind=>map.kinds[kind])&&list.land.every(land=>list.lands[land]))
  assert.ok(list.ref.every(ref=>/^([nwrh]\d+|Q\d+|s.*)$/.test(ref)))
  let next=0
  for(const chunk of chunks){
    assert.equal(chunk.from,next)
    next+=chunk.points.length/2
    for(let i=0;i<chunk.points.length;i+=2)assert.ok(Math.abs(chunk.points[i])<=180&&Math.abs(chunk.points[i+1])<=80)
  }
  assert.equal(next,n)
})
test('few megalithic sites show from afar',()=>{
  const shown=size=>chunks.reduce((sum,chunk)=>sum+(chunk.step<=size?chunk.points.length/2:0),0)
  assert.ok(shown(3)<150)
  assert.ok(shown(1e4)===list.kind.length)
})
test('the card of a listed site names its kind, usual time and register',()=>{
  const kinds=[['D','Dolmen','Dolmen',-4300,-2500],['M','Menhir','Menhir',0,0]]
  const own={steps:[0],counts:[2],at:[-30000,470000,10,10],kind:[0,1],land:[0,0],lands:['FR'],name:['Pierre',''],ref:['n12','Q7']}
  const data={kinds,list:own,chunks:unpack(own)},[a,b]=[site(data,0,0),site(data,0,1)]
  assert.deepEqual(a.names,['Pierre','Pierre'])
  assert.deepEqual(b.names,['Menhir','Menhir'])
  assert.ok(Math.abs(a.points[0]+3)<1e-5&&Math.abs(b.points[1]-47.001)<1e-5)
  assert.deepEqual(a.record[3],[['u',-4300,-2500,0,'m']])
  assert.deepEqual(b.record[3],[])
  assert.deepEqual(a.record[7],['https://www.openstreetmap.org/node/12'])
  assert.deepEqual(b.record[7],['https://www.wikidata.org/wiki/Q7'])
})
test('a megalithic site shows from its beginning, among other maps only in its time',()=>{
  const dolmen=['D','','',-4300,-2500],unknown=['U','','',0,0]
  assert.ok(alive(dolmen,[-1000,-500],false)&&!alive(dolmen,[-1000,-500],true)&&!alive(dolmen,[-6000,-5000],false))
  assert.ok(alive(unknown,[-1000,-500],false)&&!alive(unknown,[-1000,-500],true)&&alive(unknown,null,true))
})
