import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {unpack} from './megalithMap.js'
import {alive,dates,groups,house} from './ordersMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/orders/'+file+'.json',import.meta.url)))
const [map,list]=await Promise.all(['map','sites'].map(read))
const chunks=unpack(list),n=list.kind.length
test('every order has a family, two names and a text with its source',()=>{
  for(const [group,en,de,year,,lon,lat,count,[text,german,url]] of map.orders){
    assert.ok(groups[group],en)
    assert.ok(en&&de&&text&&german&&count>=0&&year>=250&&year<=2026,en)
    assert.ok(Math.abs(lon)<=180&&Math.abs(lat)<=90,en)
    assert.match(url,/^https:\/\//,en)
    assert.doesNotMatch(url,/wikipedia/,en)
  }
})
test('every house has an order, a place, a register number and years in order',()=>{
  assert.equal(map.total,n+map.best.length)
  assert.equal(list.counts.reduce((a,b)=>a+b),n)
  for(const part of [list.land,list.name,list.ref,list.date,list.first,list.last])assert.equal(part.length,n)
  assert.equal(list.at.length,n*2)
  assert.ok(list.kind.every(kind=>map.orders[kind])&&list.land.every(land=>list.lands[land]!==undefined))
  assert.ok(list.ref.every(ref=>Number.isInteger(ref)&&ref>0))
  assert.ok(list.first.every((first,i)=>!list.last[i]||first<=list.last[i]))
  for(const [kind,first,last,,,en,de,[text]] of map.best)assert.ok(map.orders[kind]&&(!last||first<last)&&en&&de&&text,en)
  assert.ok(list.pairs.every(i=>i>=0&&i<n+map.best.length)&&list.pairs.length%2===0)
  assert.equal(chunks.at(-1).from+chunks.at(-1).points.length/2,n)
})
test('few houses show from afar',()=>{
  const shown=size=>chunks.reduce((sum,chunk)=>sum+(chunk.step<=size?chunk.points.length/2:0),0)
  assert.ok(shown(3)<200)
  assert.equal(shown(1e4),n)
})
test('the card of a house names its order, its years and its register',()=>{
  const own={steps:[0],counts:[2],at:[-30000,470000,10,10],kind:[0,0],land:[0,0],lands:['FR'],name:['Pontigny',['Abbey','Abtei']],ref:[12,7],date:[[1114,9,1791,9],[0,1803,9]]}
  const data={orders:[['W','Cistercians','Zisterzienser',1098,'',0,0,2,['a','b','https://x']]],list:own,chunks:unpack(own)},[a,b]=[house(data,0,0),house(data,0,1)]
  assert.deepEqual(a.names,['Pontigny','Pontigny'])
  assert.deepEqual(b.names,['Abbey','Abtei'])
  assert.deepEqual(a.record[3],[['f',1114,9,0,''],['x',1791,9,0,'']])
  assert.deepEqual(b.record[3],[['x',1803,9,0,'']])
  assert.deepEqual(a.record[7],['https://www.wikidata.org/wiki/Q12'])
  assert.deepEqual(dates(),[])
})
test('a house shows from its foundation to its end, among other maps only if that year is known',()=>{
  assert.ok(alive(1114,1791,true,[1200,1300],true)&&!alive(1114,1791,true,[900,1000],false)&&!alive(1114,1791,true,[1800,1900],false))
  assert.ok(alive(1098,0,false,[1200,1300],false)&&!alive(1098,0,false,[1200,1300],true))
})
