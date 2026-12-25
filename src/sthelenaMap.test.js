import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups} from './sthelenaMap.js'
import {shape} from './vectorMap.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const map=await json('sthelena/map')
const [west,south,east,north]=[-5.81,-16.05,-5.62,-15.88]
test('every site of St Helena has a kind, a level, sources and a place at the island',()=>{
  assert.ok(map.sites.length>=100)
  for(const [group,en,de] of map.kinds)assert.ok(groups[group]&&en&&de,group)
  assert.equal(new Set(map.sites.map(s=>s[0])).size,map.kinds.length)
  for(const [kind,level,first,last,dates,lon,lat,names,text,sources] of map.sites){
    assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&names.length===2,names[0])
    assert.ok(lon>west&&lon<east&&lat>south&&lat<north,names[0])
    assert.ok(text.every(Boolean)&&sources.length&&sources.every(url=>url.startsWith('https://')&&!url.includes('{')),names[0])
    for(const [sort,year,until] of dates)assert.ok(sort==='d'?until===9:sort==='o'&&until>=year,names[0])
  }
  // Levels come in order, because names are placed from the first on.
  assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
})
test('the ground of St Helena lies within its box',()=>{
  assert.deepEqual(map.relief.map(v=>Math.round(v*100)/100),[west,south,east,north])
  const lines=[...map.coast,...map.contours.map(c=>c[1]),...map.streams,...map.roads.map(r=>r[2]),...map.buildings.map(b=>b[1])]
  assert.ok(lines.length>7000)
  for(const line of lines){
    const {points}=shape(line,1e5)
    for(let i=0;i<points.length;i+=2)assert.ok(points[i]>west-.01&&points[i]<east+.01&&points[i+1]>south-.01&&points[i+1]<north+.01)
  }
})
test('Napoleon’s ways join his houses and his grave',async()=>{
  const {campaigns}=await json('campaigns/sthelena'),site=name=>map.sites.find(s=>s[7][0]===name).slice(5,7)
  const close=([a,b],[c,d])=>Math.hypot(a-c,b-d)<.0015
  const ends=(id,en)=>{const {points}=shape(campaigns.find(c=>c.id===id).routes.find(r=>r[3]===en).at(-1),1e5);return [[points[0],points[1]],[points.at(-2),points.at(-1)]]}
  const [from,to]=ends('exile1815','Funeral')
  assert.ok(close(from,site('Longwood House'))&&close(to,site('Napoleon’s Tomb')))
  assert.ok(close(ends('exile1815','Move into Longwood')[0],site('The Briars')))
})
