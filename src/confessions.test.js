import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {byFaith,faithIn,first,last,yearOf} from './confessions.js'

const map=JSON.parse(await readFile(new URL('../public/reformation/map.json',import.meta.url)))
test('a confession changes in the years named',()=>{
  assert.equal(faithIn(2,1600),2)
  const england=[1,[1534,4],[1554,1],[1559,4]]
  assert.deepEqual([1533,1534,1553,1554,1558,1559,1600].map(year=>faithIn(england,year)),[1,4,4,1,1,4,4])
})
test('a stage is cut at each change',()=>{
  const parts=byFaith({first:1529,last:1547,realms:[{k:[1,[1523,2],[1534,3]]},{k:1}]},r=>r.k,(r,kind)=>({kind}))
  assert.deepEqual(parts.map(p=>[p.first,p.last,...p.realms.map(r=>r.kind)]),[[1529,1533,2,1],[1534,1547,3,1]])
})
test('the layers follow the last visible year between 1517 and 1700',()=>{
  assert.equal(yearOf([1500,1510]),null)
  assert.equal(yearOf([1701,1800]),null)
  assert.equal(yearOf([1500,1560]),1560)
  assert.equal(yearOf([1600,1900]),1700)
  assert.equal(yearOf([1384,1618],{span:[1517,1618]}),1618)
  assert.equal(yearOf(null,{year:1560}),1560)
})
test('the stages of the Reformation follow each other, with known confessions in order',()=>{
  const {periods}=map
  assert.equal(periods[0].first,first)
  assert.equal(periods.at(-1).last,last)
  periods.slice(1).forEach((p,i)=>assert.equal(p.first,periods[i].last+1))
  for(const p of periods)for(const [name,,,,kind] of p.realms){
    const steps=Array.isArray(kind)?kind.slice(1):[]
    for(const k of [Array.isArray(kind)?kind[0]:kind,...steps.map(s=>s[1])])assert.ok(k>=0&&k<=7,name)
    steps.slice(1).forEach(([year],i)=>assert.ok(year>steps[i][0],name))
  }
})
