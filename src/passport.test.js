import test from 'node:test'
import assert from 'node:assert/strict'
import {castles3d} from './castles/index.js'
import {stories} from './stories/index.js'
import {readFileSync} from 'node:fs'
import {badges,landOf,longestRun,tally} from './passport/badges.js'

const day=86400000,empty={castles:[],stories:[],quiz:{}},full={marks:[1,1,1,1,1,1,1],live:1},some={marks:[1,0,1,1,1,1,1],live:1}
const got=of=>new Map(tally({...empty,...of}).map(b=>[b.id,b]))
const been=(...ids)=>ids.map((id,i)=>({castle:castles3d.find(c=>c.id===id),time:(i+1)*day}))

test('an empty passport has no badge',()=>{
  for(const b of tally(empty))assert.ok(b.when===undefined&&b.have===0,b.id)
})
test('every badge can be earned',()=>{
  const quiz=Object.fromEntries(Array.from({length:31},(_,i)=>['2027-03-'+String(i+1).padStart(2,'0'),full]))
  const all=tally({castles:castles3d.map((castle,i)=>({castle,time:i+1})),stories:stories.map((story,i)=>({story,time:i+1})),quiz})
  for(const b of all)assert.ok(Number.isFinite(b.when),b.id)
  assert.equal(new Set(badges.map(b=>b.id)).size,badges.length)
  for(const b of badges)assert.ok(b.name.length===2&&b.what.length===2&&b.to.startsWith('#'),b.id)
  const icons=readFileSync(new URL('./passport/seal.js',import.meta.url),'utf8').match(/const icons=\{(.+)\}/)[1]
  for(const b of badges)assert.match(icons,new RegExp('\\b'+b.id+':'),b.id)
})
test('a badge bears the day of the last castle it needed, in whatever order they come',()=>{
  const rows=been('krak','neuschwanstein','bodiam'),b=got({castles:rows.toReversed()})
  assert.equal(b.get('stamp').when,day)
  assert.equal(b.get('borders').when,3*day)
  assert.equal(b.get('wayfarer').have,3)
  assert.equal(got({castles:rows.slice(0,2)}).get('borders').when,undefined)
})
test('a town or region before the country does not make another country',()=>{
  assert.equal(new Set(castles3d.filter(c=>/France|T.rk/.test(c.place[0])).map(c=>landOf(c)[0])).size,2)
  const lands=Map.groupBy(castles3d,c=>landOf(c)[0])
  for(const [land,all] of lands)assert.equal(new Set(all.map(c=>landOf(c)[1])).size,1,land)
})
test('only days finished on their own day, one after the other, make a run',()=>{
  const runs=quiz=>longestRun({quiz}).length
  assert.equal(runs({'2027-02-28':some,'2027-03-01':some,'2027-03-02':full}),3)
  assert.equal(runs({'2027-02-28':some,'2027-03-02':full}),1)
  assert.equal(runs({'2027-02-28':some,'2027-03-01':{...some,live:undefined},'2027-03-02':full}),1)
  assert.equal(runs({'2027-02-28':{marks:[1,1]}}),0)
  const b=got({quiz:{'2027-01-01':some,'2027-01-02':some,'2027-01-03':some,'2027-02-01':some,'2027-02-02':some,'2027-02-03':some,'2027-02-04':full}})
  assert.equal(new Date(b.get('three').when).getMonth(),0)
  assert.equal(new Date(b.get('perfect').when).getMonth(),1)
})
