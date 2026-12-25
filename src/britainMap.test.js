import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {period} from './britainMap.js'

const {periods}=JSON.parse(readFileSync(new URL('../public/britain/map.json',import.meta.url)))
const from=(...years)=>period(periods,years).years[0]

test('the realms follow the period that fills most of the visible years',()=>{
  for(const p of periods)assert.equal(period(periods,p.years),p)
  assert.equal(from(1296,1314),1286)
  assert.equal(from(1745,1746),1707)
  assert.equal(from(1642,1660),1603)
})
test('long spans show the countries of today, or the last year beside other maps',()=>{
  assert.equal(period(periods,null),periods.at(-1))
  assert.equal(from(-9000,2026),1922)
  assert.equal(period(periods,[900,1100],true).years[0],1066)
})
test('the periods follow each other and every one after the first has realms',()=>{
  periods.slice(1).forEach((p,i)=>{
    assert.equal(p.years[0],periods[i].years[1]+1)
    assert.ok(p.realms.length&&p.realms.every(r=>r[6].length),p.name[0])
  })
})
test('close views have the realms of every period, and the Channel Islands lie on the map',()=>{
  const detail=JSON.parse(readFileSync(new URL('../public/britain/detail.json',import.meta.url)))
  assert.deepEqual(detail.periods.map(p=>p.realms.length),periods.map(p=>p.realms.length))
  assert.ok(detail.periods.every(p=>p.realms.every(cells=>cells.length)))
  assert.ok(periods.filter(p=>p.years[0]>=1286).every(p=>p.realms.some(r=>r[0]==='Channel Islands')))
  assert.ok(detail.land.some(([lon,lat])=>lon>-23000&&lon<-19000&&lat>491000&&lat<493500),'Jersey')
})
