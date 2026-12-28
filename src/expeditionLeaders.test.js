import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {overview} from '../scripts/expedition-overview.mjs'
import {records} from './expeditionLeaders/records.js'
import {byPeriod} from './catalogue.js'
import {squares} from './expeditionLeaders/charts.js'
import {scale,swarm} from './expeditionLeaders/timeline.js'
import {cut,drawn} from './expeditionLeaders/pictures.js'

const read=file=>JSON.parse(fs.readFileSync(new URL('../public/expeditions/'+file,import.meta.url)))
const rows=[0,1,2,3].flatMap(i=>read(`index-${i}.json`)),{pictures}=read('explorers.json')

test('lengths and lines of the overview belong to the routes of today',()=>{
  const now=overview()
  assert.deepEqual(read('overview.json'),now,'run node scripts/expedition-overview.mjs')
  assert.deepEqual(rows.filter(r=>!(now.journeys[r.id]?.[0]>0)).map(r=>r.id),[])
})
test('figures on crew and supplies are complete, in both languages and with a source',()=>{
  const ids=new Set(rows.map(r=>r.id)),pair=p=>Array.isArray(p)&&p.length===2&&p.every(w=>typeof w==='string'&&w)
  for(const [id,r] of Object.entries(records)){
    assert.ok(ids.has(id),id)
    assert.ok(r.sources?.length&&r.sources.every(([name,url])=>name&&/^https:\/\//.test(url)),id+' has no source')
    if(r.note)assert.ok(pair(r.note),id)
    for(const [n,en,de] of [...r.carried||[],...r.brought||[],...r.load||[],...r.costs||[],...r.animals?[r.animals]:[]])assert.ok((typeof n==='number'||typeof n==='string'||pair(n))&&en&&de,id+': '+en)
    if(typeof r.out==='number')assert.ok((r.back||0)+(r.lost||0)<=r.out,id+' counts more people than set out')
  }
})
test('every picture without background exists and is a known one',()=>{
  for(const key of cut){assert.ok(pictures[key],key);assert.ok(fs.existsSync(new URL(`../public/expeditions/cut/${key}.webp`,import.meta.url)),key)}
  for(const key of drawn)assert.ok(pictures[key]&&!cut.has(key),key)
})
test('the globe comes first only for those who chose it',async()=>{
  const {openFirst,overviewFirst}=await import('./expeditionLeaders/first.js'),kept={}
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}}})
  try{assert.equal(overviewFirst(),true);openFirst('globe');assert.equal(overviewFirst(),false);openFirst('overview');assert.equal(overviewFirst(),true)}
  finally{before?Object.defineProperty(globalThis,'localStorage',before):delete globalThis.localStorage}
})
test('circles of the time line keep their year and do not overlap',()=>{
  const periods=byPeriod(rows),{starts,at}=scale(periods,10,1000),years=[...new Set(rows.map(r=>r.year))].sort((a,b)=>a-b).map(at)
  assert.ok(years[0]>=10&&years.at(-1)<=1000&&years.every((x,i)=>!i||x>years[i-1]))
  periods.forEach((p,i)=>assert.ok(p.rows.every(r=>at(r.year)>=starts[i]&&at(r.year)<(starts[i+1]??1001)),p.names[0]))
  const spots=rows.map((r,i)=>({x:at(r.year),r:3+i%12})),{up,down}=swarm(spots)
  for(const [i,a] of spots.entries()){
    assert.ok(a.y-a.r>=-up&&a.y+a.r<=down)
    for(const b of spots.slice(0,i))assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=a.r+b.r)
  }
})
test('areas of a store are as large as their weights and fill the field',()=>{
  for(const {load} of Object.values(records).filter(r=>r.load)){
    const values=load.map(([n])=>n).sort((a,b)=>b-a),sum=values.reduce((a,b)=>a+b)
    squares(values,1.7).forEach(([x,y,w,h],i)=>{
      assert.ok(Math.abs(w*h/1e4-values[i]/sum)<1e-9)
      assert.ok(x>-1e-6&&y>-1e-6&&x+w<100.001&&y+h<100.001)
    })
  }
})
