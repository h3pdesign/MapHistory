import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {by,causes,groups,hit,periods,wreck} from './uboatsMap.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url),'utf8'))
test('every place of the U-boats has a kind, a level, both languages and sources',async()=>{
  const {kinds,sites}=await json('uboats/map')
  assert.ok(sites.length>=94)
  for(const [group,en,de] of kinds)assert.ok(groups[group]&&en&&de,group)
  for(const [kind,level,first,last,,lon,lat,names,text,sources] of sites){
    assert.ok(kinds[kind]&&steps[level]&&first<=last&&Math.abs(lon)<=180&&Math.abs(lat)<=90,names[0])
    assert.ok(names.length===2&&text.length===2&&[...names,...text].every(Boolean),names[0])
    assert.ok(sources.length&&sources.every(url=>url.startsWith('https://')),names[0])
  }
})
test('951 boats were lost, each once, on a day of its war and with a known cause',async()=>{
  const {lost}=await json('uboats/map'),boats=lost.flatMap(l=>l[3]),seen=new Set()
  assert.equal(boats.filter(b=>b[1]<'1920').length,172)
  assert.equal(boats.filter(b=>b[1]>'1939').length,779)
  for(const [name,date,cause] of boats){
    const key=name+date.slice(0,2)+(date<'1920')
    assert.ok(!seen.has(key),name);seen.add(key)
    assert.ok(groups[causes[cause]]&&date.slice(0,4) in hit,name+' '+date)
  }
})
test('cards of lost boats tell the day, the cause and who sank them',()=>{
  const {record}=wreck([-12,61,0,[['U 99','1941-03-17','D','HMS Walker'],['U 100','1941-03-17','D','HMS Vanoc']]])
  assert.equal(record[6][0],'U 99: 17 Mar 1941, sunk by ships (HMS Walker). U 100: 17 Mar 1941, sunk by ships (HMS Vanoc).')
  assert.match(record[6][1],/17\. März 1941, von Schiffen versenkt/)
  assert.deepEqual(record[7],['https://uboat.net/boats/u99.htm','https://uboat.net/boats/u100.htm'])
  assert.equal(by('RAF 120, HMS Vidette',0),'No. 120 Squadron RAF, HMS Vidette')
  assert.equal(by('VC-9 (USS Bogue)',1),'Staffel VC-9 der US-Marine (USS Bogue)')
  assert.equal(by('RAF 120',1),'Staffel 120 der RAF')
})
test('lost boats of both World Wars lead to pages that the ships register has',async()=>{
  const {lost}=await json('uboats/map'),ids=new Set((await json('ships/index')).map(s=>s.id)),links=lost.flatMap(spot=>wreck(spot).ships)
  assert.equal(links.length,944)
  assert.deepEqual(links.filter(([,id])=>!ids.has(id)),[])
  assert.deepEqual(links.find(([name])=>name==='U 47'),['U 47','u-47'])
  assert.deepEqual(links.find(([name])=>name==='U 15'),['U 15','u-15-1911'])
})
test('the periods of the U-boats cover both wars',()=>{
  for(const year of Object.keys(hit))assert.ok(periods.some(([first,last])=>year>=first&&year<=last),year)
})
