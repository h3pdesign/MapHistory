import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {nextYear,economyPoints} from './historyLens.js'

const read=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
test('continuous playback crosses BCE without year zero and stops at the endpoint',()=>{
  assert.equal(nextYear(-1,1,100),1)
  assert.equal(nextYear(-2,5,100),4)
  assert.equal(nextYear(2019,25,2023),2023)
})
test('national series preserve missing values, zeros and the reference year',async()=>{
  const data=await read('history/economies')
  for(const [code,name,x,y,density,gdp] of data.rows){
    assert.ok(code&&name&&Math.abs(x)<=180&&Math.abs(y)<=90)
    for(const values of [density,gdp])assert.ok(!values.length||values.length===data.last-data.first+1)
  }
  assert.ok(economyPoints(data,2020,0).length>170)
  assert.ok(economyPoints(data,2020,1).length>170)
  assert.deepEqual(economyPoints(data,2024,0),[])
  const sample={first:2000,last:2001,rows:[['AA','A',1,2,[null,0],[]]]}
  assert.deepEqual(economyPoints(sample,2000,0),[])
  assert.deepEqual(economyPoints(sample,2001,0),[['AA','A',1,2,0]])
})
test('reverse ship links resolve to catalogued models and published events',async()=>{
  const ships=new Set((await read('ships/index')).map(s=>s.id))
  const {pages}=await read('history/manifest')
  const rows=(await Promise.all(pages.map((_,i)=>read('history/index-'+i)))).flat()
  const keys=new Set(rows.map(r=>r[0]+' '+r[9]))
  for(const [key,list] of Object.entries(await read('history/event-ships'))){
    assert.ok(keys.has(key),key)
    for(const [id,en,de] of list)assert.ok(ships.has(id)&&en&&de,id)
    assert.equal(new Set(list.map(s=>s[0])).size,list.length)
  }
})
