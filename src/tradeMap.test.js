import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read=file=>JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url)))
const ids=new Set(read('ships/index.json').map(s=>s.id))

test('trade: every place has its kind, both languages, sources and ships of the register',()=>{
  const {kinds,sites}=read('trade/map.json')
  assert.ok(sites.length>60)
  for(const [kind,,first,last,,lon,lat,names,text,sources,ships=[]] of sites){
    assert.ok('PCGMW'.includes(kinds[kind][0]??kinds[kind]),names[0])
    assert.ok(Math.abs(lon)<=180&&Math.abs(lat)<=90&&(!last||first<=last),names[0])
    assert.ok(names.every(Boolean)&&text.every(Boolean)&&sources.length&&sources.every(u=>u.startsWith('https://')&&!u.includes('wikipedia')),names[0])
    assert.ok(ships.every(([name,id])=>name&&ids.has(id)),names[0])
  }
})

test('trade: links of the ship comparison lead somewhere and its periods follow each other',()=>{
  const code=readFileSync(new URL('./tradeMap.js',import.meta.url),'utf8'),events=new Set()
  for(let i=0;i<read('history/manifest.json').pages.length;i++)for(const e of read(`history/index-${i}.json`))events.add(e[0]+' '+e[9])
  const rows=code.match(/export const cargo=\[(.*?)\n\]/s)[1],links=[...rows.matchAll(/,(\d+),'([^']+)'\]/g)].map(m=>m[2])
  assert.ok(links.length>7)
  for(const to of links)assert.ok(to.includes(' ')?events.has(to):ids.has(to),to)
  const spans=[...code.match(/export const periods=\[(.*?)\n\]/s)[1].matchAll(/\[(-?\d+),(-?\d+),'/g)].map(m=>[+m[1],+m[2]])
  spans.slice(1).forEach(([from],i)=>assert.equal(from,spans[i][1]+1))
})
