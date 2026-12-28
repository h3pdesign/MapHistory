import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {overview} from '../scripts/expedition-overview.mjs'
import {records} from './expeditionLeaders/records.js'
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
