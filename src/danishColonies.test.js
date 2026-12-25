import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups} from './danishColonies.js'
import {SEA,smooth} from './curve.js'
import {shape} from './vectorMap.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const map=await json('danishcolonies/sites'),world=await json('danishcolonies/map'),{campaigns,unit}=await json('campaigns/danishcolonies')
test('every site of the Danish and Brandenburg colonies has a kind, a level and sources',()=>{
  assert.ok(map.sites.filter(s=>s[8]).length>=120)
  for(const [group,en,de] of map.kinds)assert.ok(groups[group]&&en&&de,group)
  assert.deepEqual(new Set(map.kinds.map(k=>k[0])),new Set(Object.keys(groups)))
  for(const [kind,level,first,last,dates,lon,lat,names,text,sources] of map.sites){
    assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&Math.abs(lon)<180&&Math.abs(lat)<80,names[0])
    assert.ok(sources.length&&sources.every(url=>url.startsWith('https://')&&!url.includes('{')),names[0])
    // Only the names of estates go without a text.
    if(map.kinds[kind][0]!=='L')assert.ok(names.length===2&&text.every(Boolean),names[0])
    for(const [sort,year,until] of dates)assert.ok(sort==='d'?until===9:sort==='o'&&until>=year,names[0])
  }
  assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
})
test('the shore of each town lies within its patch',()=>{
  for(const [[west,south,east,north],...rings] of map.patches)for(const ring of rings.flat()){
    const {points}=shape(ring,1e5)
    for(let i=0;i<points.length;i+=2)assert.ok(points[i]>west-.001&&points[i]<east+.001&&points[i+1]>south-.001&&points[i+1]<north+.001)
  }
})
test('sea routes and lanes keep off the islands',()=>{
  const islands=map.coast.map(ring=>shape(ring,1e5).points)
  const inside=(x,y,p)=>{
    let odd=false
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])odd=!odd
    return odd
  }
  const lines=[...campaigns.flatMap(c=>c.routes.filter(r=>r[1]==='s').map(r=>[r[3],shape(r.at(-1),unit)])),...world.lanes.map(l=>[l[0],shape(l.at(-1),1000)])]
  assert.ok(lines.length>30)
  for(const [name,{points}] of lines){
    const flat=smooth(points,SEA)
    for(let i=0;i+3<flat.length;i+=2)for(let t=0;t<1;t+=.05){
      const x=flat[i]+(flat[i+2]-flat[i])*t,y=flat[i+1]+(flat[i+3]-flat[i+1])*t
      if(x>-65.2&&x<-64.4&&y>17.6&&y<18.5||x>92&&x<94.5&&y>6&&y<10)assert.ok(!islands.some(p=>inside(x,y,p)),`${name} at ${x},${y}`)
    }
  }
})
