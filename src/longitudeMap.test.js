import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {groups,misses,missed,pages,periods,zeros} from './longitudeMap.js'

const read=file=>JSON.parse(readFileSync(new URL('../public/'+file,import.meta.url)))
const astronomers=readFileSync(new URL('../data/astronomers.txt',import.meta.url),'utf8')
const ids=new Set(read('ships/index.json').map(s=>s.id)),events=new Set()
for(let i=0;i<read('history/manifest.json').pages.length;i++)for(const e of read(`history/index-${i}.json`))events.add(e[0]+' '+e[9])

test('longitude: every place has its kind, both languages, sources and pages that exist',()=>{
  const {kinds,sites}=read('longitude/map.json')
  assert.ok(sites.length>40)
  for(const [kind,,first,last,,lon,lat,names,text,sources,more] of sites){
    assert.ok(groups[kinds[kind][0]],names[0])
    assert.ok(Math.abs(lon)<=180&&Math.abs(lat)<=90&&first<=last,names[0])
    assert.ok(names.every(Boolean)&&text.every(Boolean)&&sources.length&&sources.every(u=>u.startsWith('https://')&&!u.includes('wikipedia')),names[0])
    assert.ok(more.every(id=>pages[id]),names[0])
  }
  for(const [en,de,to] of Object.values(pages)){
    const query=new URLSearchParams(to.split('?')[1])
    assert.ok(en&&de&&(query.has('ship')?ids.has(query.get('ship')):query.has('astronomer')?astronomers.includes(`\n@${query.get('astronomer')}|`):events.has(query.get('inventions')||query.get('event'))),to)
  }
})

test('longitude: lists lead to events, shares add up and periods follow each other',()=>{
  for(const [,,,,to] of misses)assert.ok(events.has(to),to)
  assert.equal(zeros.reduce((sum,[,,share])=>sum+share,0),100)
  periods.slice(1).forEach(([from],i)=>assert.equal(from,periods[i][1]+1))
})

test('longitude: a clock that loses 2.8 seconds a day wins the prize, one that loses 6 does not',()=>{
  assert.deepEqual([2.8,3.5,5.5,6].map(rate=>missed(rate).prize),[20000,15000,10000,0])
  assert.ok(Math.abs(missed(120/42).km-55.6)<.2)
})
