import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {period} from './caliphateMap.js'

const {periods}=JSON.parse(readFileSync(new URL('../public/caliphates/map.json',import.meta.url)))
const from=(...years)=>period(periods,years)?.years[0]??null

test('the borders follow the period that fills most of the visible years',()=>{
  for(const p of periods)assert.equal(period(periods,p.years),p)
  assert.equal(from(711,759),662)
  assert.equal(from(744,756),662)
  assert.equal(from(1030,1050),1031)
  assert.equal(from(1174,1192),1151)
  assert.equal(from(1258,1258),1231)
})
test('long spans and other times show the conquests',()=>{
  assert.equal(period(periods,null),null)
  assert.equal(from(622,1258),null)
  assert.equal(from(1300,1350),null)
  assert.equal(from(500,600),null)
})
test('the periods follow each other without a gap',()=>{
  periods.slice(1).forEach((p,i)=>assert.equal(p.years[0],periods[i].years[1]+1))
})
test('each army shows only in its own years',()=>{
  const {campaigns}=JSON.parse(readFileSync(new URL('../public/campaigns/caliphates.json',import.meta.url)))
  for(const r of campaigns.flatMap(c=>c.routes)){
    const years=r[5].match(/\d{3,4}/g).map(Number)
    assert.deepEqual(r[2],[years[0],years.at(-1)],r[3])
  }
})
