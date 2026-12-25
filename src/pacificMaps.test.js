import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups as hawaii} from './hawaiiMap.js'
import {groups as tahiti} from './tahitiMap.js'
const read=async id=>JSON.parse(await readFile(new URL(`../public/${id}/map.json`,import.meta.url)))
for(const [id,groups,[w,s,e,n],least] of [['hawaii',hawaii,[-160.6,18.8,-154.7,22.35],350],['tahiti',tahiti,[-152.4,-18,-149,-16.1],100]]){
  const map=await read(id)
  test(`every site of ${id} has a kind, a level, a source and a place on the islands`,()=>{
    assert.ok(map.sites.length>=least)
    for(const [group,en,de] of map.kinds)assert.ok(groups[group]&&en&&de,group)
    for(const [kind,level,first,last,dates,lon,lat,names,texts,source] of map.sites){
      assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&names[0],names[0])
      assert.ok(lon>w&&lon<e&&lat>s&&lat<n,names[0])
      assert.ok(texts?texts.length===2&&texts.every(t=>t&&!t.includes('|')):true,names[0])
      assert.ok(typeof source==='string'?/^Q\d+$/.test(source):source.length&&source.every(url=>url.startsWith('https://')||url.startsWith('http://')),names[0])
      for(const [sort,year,until] of dates)assert.ok('udo'.includes(sort)&&(sort==='d'?until===9:until>=year),names[0])
    }
    assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
  })
  test(`coast, reefs, lava and fishponds of ${id} lie in its area`,()=>{
    for(const ring of [...map.coast,...map.reefs,...map.ponds||[],...(map.lava||[]).flatMap(([,rings])=>rings)]){
      let x=0,y=0
      for(let i=0;i<ring.length;i+=2){
        x+=ring[i];y+=ring[i+1]
        assert.ok(x/1e5>w-.1&&x/1e5<e+.1&&y/1e5>s-.1&&y/1e5<n+.1)
      }
    }
  })
}
