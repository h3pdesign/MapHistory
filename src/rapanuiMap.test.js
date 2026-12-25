import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/rapanui/'+file,import.meta.url)))
const map=await read('map.json')
// The drawing module loads through Vite, so its groups are read from the text.
const text=await readFile(new URL('./rapanuiMap.js',import.meta.url),'utf8')
const groups=[...text.matchAll(/^ {2}(\w):\['#/gm)].map(m=>m[1])
test('every site of Easter Island has a kind, a level, a text, a source and a place on the island',()=>{
  assert.ok(map.sites.length>1000)
  for(const [group,en,de] of map.kinds)assert.ok(groups.includes(group)&&en&&de,group)
  for(const [kind,level,first,last,dates,lon,lat,names,texts,source] of map.sites){
    assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&names[0],names[0])
    assert.ok(lon>-109.47&&lon<-109.21&&lat>-27.22&&lat<-27.04,names[0])
    assert.ok(texts.length===2&&texts.every(t=>t&&!t.includes('#'))&&source.length&&source.every(url=>url.startsWith('https://')),names[0])
    for(const [sort,year,until] of dates)assert.ok('udo'.includes(sort)&&(sort==='d'?until===9:until>=year),names[0])
  }
  assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
})
test('the single moai of Easter Island show only close up',()=>{
  const statues=map.sites.filter(s=>map.kinds[s[0]][0]==='M')
  assert.ok(statues.length>600&&statues.every(s=>s[1]>=3))
  assert.ok(map.sites.filter(s=>s[1]===0).length<=15)
})
test('the shapes of Easter Island lie on or beside it',async()=>{
  for(const name of ['coast','gardens','lakes','rims','streams','cliffs','roads','tracks','avenues'])assert.ok(map[name].length,name)
  for(const line of [...map.coast,...map.gardens,...map.avenues,...await read('buildings.json')]){
    assert.ok(line.length%2===0&&line[0]>-10948000&&line[0]<-10920000&&line[1]>-2723000&&line[1]<-2703000)
  }
})
