import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {alive,reach,site,steps} from './islandMap.js'
import {groups} from './maltaMap.js'
const map=JSON.parse(await readFile(new URL('../public/malta/map.json',import.meta.url)))
test('every site of Malta has a kind, a level, a source and a place on the islands',()=>{
  assert.ok(map.sites.length>1200)
  for(const [group,en,de] of map.kinds)assert.ok(groups[group]&&en&&de,group)
  for(const s of map.sites){
    const [kind,level,first,last,dates,lon,lat,names,text,source]=s
    assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&names[0],names[0])
    assert.ok(lon>14.17&&lon<14.6&&lat>35.78&&lat<36.1,names[0])
    assert.ok(text?text.length===2&&text.every(Boolean)&&source.every(url=>url.startsWith('https://')):/^Q\d+$/.test(source),names[0])
    for(const [sort,year,until] of dates)assert.ok('udo'.includes(sort)&&(sort==='d'?until===9:until>=year),names[0])
  }
  // Levels come in order, because names are placed from the first on.
  assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
})
test('few sites of Malta show from afar, and fewer among other maps',()=>{
  const shown=(size,together)=>map.sites.filter(s=>steps[s[1]]<=reach(size,together)).length
  assert.equal(shown(200),0)
  assert.ok(shown(400)<40)
  assert.equal(shown(800,true),0)
  assert.equal(shown(5e4),map.sites.length)
})
test('a site shows from its beginning, among other maps only in its time',()=>{
  const temple=[0,0,-3600,-2400]
  assert.ok(alive(temple,[1500,1600])&&!alive(temple,[1500,1600],true)&&alive(temple,[-3000,-2900],true)&&!alive(temple,[-5000,-4000]))
})
test('the card of a site names its kind, dates and sources',()=>{
  const find=name=>site(map,map.sites.find(s=>s[7][0]===name)).record
  assert.deepEqual(find('Ġgantija')[3],[['o',-3600,-2400,1,'']])
  assert.equal(find('Ġgantija')[5][0],'Megalithic temple')
  assert.deepEqual(find('Qawra Tower')[3],[['d',1638,9,0,'']])
  assert.match(find('Qawra Tower')[7][0],/wikidata\.org\/wiki\/Q/)
})
