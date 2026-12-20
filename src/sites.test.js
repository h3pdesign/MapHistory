import { test } from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import { inBounds,filterSites,matchingCategory } from './sites.js'
import { period,sitePeriod,badge,category,shapes,colors } from './symbols.js'
import {readDEM} from './geo.js'

const asset=async name=>readFile(new URL('../public/'+name,import.meta.url))
const data=JSON.parse(await asset('sites.json'))
test('The bundled site index has unique keys and complete symbols',()=>{
  assert.equal(new Set(data.map(s=>s.key)).size,data.length)
  for(const s of data){
    assert.ok(badge(s).ring && badge(s).color)
    for(const i of s.items)assert.ok(colors[category(i)] && shapes[category(i)])
  }
})
test('Period boundaries and ambiguous dates retain uncertainty',()=>{
  assert.equal(period(['','',750,1066]),'Viking Age')
  assert.equal(period(['','',-1700,-501]),'Bronze Age')
  assert.equal(period(['','',-250000,1066]),'Broad or multiple')
  assert.equal(sitePeriod({items:[]}),'Undated')
  const mixed={items:[['Begravelse','Rundhøj',-1700,-501],['Bosættelse','Hus',750,1066]]}
  assert.equal(sitePeriod(mixed),'Broad or multiple')
  assert.equal(filterSites([mixed],'','Burial','Viking Age',false).length,0)
})
test('Legend filters match category and period on the same find and count each site once',()=>{
  const site={items:[['Begravelse','Rundhøj',-1700,-501],['Bosættelse','Hus',750,1066]]}
  const chosen=new Set(['Settlement','Burial'])
  assert.equal(filterSites([site],'',chosen,'',false).length,1)
  assert.equal(matchingCategory(site,chosen,'Viking Age'),'Settlement')
  chosen.delete('Settlement')
  assert.equal(filterSites([site],'',chosen,'Viking Age',false).length,0)
  assert.equal(filterSites([site],'',new Set(),'',false).length,0)
  assert.equal(matchingCategory({items:[]},new Set(['Other sites']),'Undated'),'Other sites')
})
test('Both Aarhus views, Bryrup and Rügen have terrain, modern map and records',async()=>{
  for(const key of ['aarhus','city','bryrup','rugen']){
    const b=await asset(key+'.tif')
    const d=await readDEM(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
    const local=inBounds(data,d.bounds)
    assert.ok(local.length>100)
    assert.ok(d.max>d.min)
    assert.ok((await asset(key+'-modern.webp')).length>100000)
    if(key==='rugen')assert.equal(filterSites(local,'Jaromarsburg','Defence','Slavic period',false).length,1)
  }
})
