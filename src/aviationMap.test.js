import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,stat} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups,periods} from './aviationMap.js'
import {craft,craftBy,craftOf,crewOf,firmOf,firms,people} from './aviationData.js'
import {earlyPlaneForms} from './earlyPlaneForms.js'
import {liners} from './planes/index.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url),'utf8'))
const events=async()=>{
  const {pages}=await json('history/manifest'),list=new Map
  for(let i=0;i<pages.length;i++)for(const r of await json('history/index-'+i))list.set(r[0]+' '+r[9],r[2])
  return list
}
test('every place of early aviation has a kind, both languages, sources and pages of the overview',async()=>{
  const {kinds,sites}=await json('aviation/map'),named=new Set
  assert.ok(sites.length>=70)
  for(const [kind,level,first,last,,lon,lat,names,text,sources,pages] of sites){
    assert.ok(groups[kinds[kind][0]]&&steps[level]&&first<=last&&Math.abs(lon)<=180&&Math.abs(lat)<=90,names[0])
    assert.ok([...names,...text].every(Boolean)&&sources.length&&sources.every(url=>url.startsWith('https://')),names[0])
    for(const id of pages){assert.ok(craftOf(id)||firmOf(id),names[0]+': '+id);named.add(id)}
  }
  // "Show on the map" leads from every maker and airline to a place.
  for(const f of firms)assert.ok(named.has(f.id),f.id)
})
test('every aircraft has a model, a picture, both languages, a source and an event of the theme',async()=>{
  const list=await events(),forms={...earlyPlaneForms,...liners}
  assert.deepEqual(craft.map(p=>p.id).sort(),Object.keys(forms).sort())
  for(const p of craft){
    const form=forms[p.id]
    if(p.span)assert.ok(Math.abs(p.span-form.span)<.35,p.id+' span')
    if(p.length)assert.ok(Math.abs(p.length-form.L)<.5,p.id+' length')
    for(const pair of [p.role,p.text,p.engine,p.built].filter(Boolean))assert.ok(pair.length===2&&pair.every(Boolean),p.id)
    assert.ok(p.links.length&&'PRLS'.includes(p.group)&&p.firms.every(firmOf),p.id)
    if(p.event)assert.ok(list.get(p.event)?.includes('ă'),p.event)
    await stat(new URL('../public/aviation/planes/'+p.id+'.webp',import.meta.url))
  }
})
test('makers and airlines stand in the order of their founding, with sources and an event of the theme',async()=>{
  const list=await events()
  for(const kind of 'MA'){
    const years=firms.filter(f=>f.kind===kind).map(f=>+f.years.match(/\d{4}/)[0])
    assert.deepEqual(years,years.toSorted((a,b)=>a-b))
  }
  for(const f of firms){
    assert.ok(f.text.length===2&&f.links.length&&f.home&&f.land[1]&&(!f.years.startsWith('from')||f.jahre),f.id)
    assert.ok(list.get(f.event)?.includes('ă'),f.event)
  }
  assert.ok(craftBy('junkers').length>2)
})
test('the pioneers stand in the order of their flights, with sources, an event or a journey, and their aircraft',async()=>{
  const list=await events(),trips=await readFile(new URL('../data/expeditions.txt',import.meta.url),'utf8'),years=people.map(p=>p.year)
  assert.deepEqual(years,years.toSorted((a,b)=>a-b))
  for(const p of people){
    assert.ok(p.text.length===2&&p.land.length===2&&p.links.length&&(p.event||p.trip)&&p.craft.every(craftOf)&&!craftOf(p.id)&&!firmOf(p.id),p.id)
    if(p.event)assert.ok(list.get(p.event)?.includes('ă'),p.event)
  }
  const {pictures}=await json('expeditions/explorers')
  for(const {id,trip} of [...people,...craft])if(trip)assert.ok(trips.includes(`\n${trip}|`)&&pictures[trip],id)
  assert.equal(new Set(people.map(p=>p.id)).size,people.length)
  assert.equal(crewOf('spirit')[0].id,'lindbergh')
})
test('the periods follow each other',()=>periods.forEach(([first,last],i)=>assert.ok(first<=last&&(!i||first===periods[i-1][1]+1))))
