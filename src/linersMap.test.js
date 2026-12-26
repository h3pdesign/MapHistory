import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups,periods,riband} from './linersMap.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url),'utf8'))
test('every place of the liners has a kind, both languages, sources and ships of the register',async()=>{
  const {kinds,sites}=await json('liners/map'),ids=new Set((await json('ships/index')).map(s=>s.id))
  assert.ok(sites.length>=70)
  for(const [kind,level,first,last,,lon,lat,names,text,sources,ships] of sites){
    assert.ok(groups[kinds[kind][0]]&&steps[level]&&first<=last&&Math.abs(lon)<=180&&Math.abs(lat)<=90,names[0])
    assert.ok([...names,...text].every(Boolean)&&sources.length&&sources.every(url=>url.startsWith('https://')),names[0])
    assert.ok(ships.length&&ships.every(([name,id])=>name&&ids.has(id)),names[0])
  }
})
test('the Blue Riband only gets faster, and its ships are in the register',async()=>{
  const ids=new Set((await json('ships/index')).map(s=>s.id))
  riband.forEach(([year,name,knots,id],i)=>{
    assert.ok(ids.has(id),name)
    if(i)assert.ok(year>=riband[i-1][0]&&knots>riband[i-1][2],name)
  })
})
test('the periods follow each other',()=>periods.forEach(([first,last],i)=>assert.ok(first<=last&&(!i||first===periods[i-1][1]+1))))
test('links of the ships register to events lead somewhere',async()=>{
  const {ships}=await json('ships/details'),{pages}=await json('history/manifest'),events=new Set
  for(let i=0;i<pages.length;i++)for(const r of await json('history/index-'+i))events.add(r[0]+' '+r[9])
  for(const [id,{days}] of Object.entries(ships))if(days)assert.ok(events.has(decodeURIComponent(days[0].split('event=')[1])),id)
})
