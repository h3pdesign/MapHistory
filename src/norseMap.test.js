import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups} from './norseMap.js'
import {shape} from './vectorMap.js'
const json=async file=>JSON.parse(await readFile(new URL('../public/'+file+'.json',import.meta.url)))
const map=await json('norse/map')
test('every Norse site has a kind, a level, sources and a place in Iceland, Greenland or America',()=>{
  assert.ok(map.sites.length>=2200)
  for(const [group,en,de] of map.kinds)assert.ok(groups[group]&&en&&de,group)
  assert.equal(new Set(map.sites.map(s=>s[0])).size,map.kinds.length)
  for(const [kind,level,first,last,,lon,lat,names,text,sources] of map.sites){
    assert.ok(map.kinds[kind]&&steps[level]&&first<=last&&names[0],names[0])
    const iceland=lon>-24.7&&lon<-13.4&&lat>63.2&&lat<66.7,west=lon>-57.5&&lon<-42&&lat>51&&lat<73.5
    assert.ok(iceland||west&&!'FX'.includes(map.kinds[kind][0]),names[0])
    if(level<4)assert.ok(names.length===2&&text.length===2&&text.every(Boolean),names[0])
    assert.ok(sources.length&&sources.every(url=>url.startsWith('https://')&&!url.includes('{')),names[0])
  }
  // Levels come in order, because names are placed from the first on.
  assert.ok(map.sites.every((s,i)=>!i||s[1]>=map.sites[i-1][1]))
})
test('Norse voyages keep off the land',async()=>{
  const {campaigns}=await json('campaigns/norse'),land=[]
  for(const file of ['iceland','greenland'])for(const ring of await json('islands/'+file))land.push(shape(ring,1e4).points)
  const ashore=(x,y)=>land.some(p=>{
    let inside=false
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside
    return inside
  })
  const voyages=campaigns.flatMap(c=>c.routes).filter(r=>r[1]==='s')
  assert.equal(voyages.length,16)
  for(const voyage of voyages){
    const {points}=shape(voyage.at(-1),1e3)
    for(let i=2;i<points.length;i+=2)for(let part=0;part<=1;part+=.05){
      const x=points[i-2]+(points[i]-points[i-2])*part,y=points[i-1]+(points[i+1]-points[i-1])*part
      if(y>59&&x<-13)assert.ok(!ashore(x,y),`${voyage[3]} at ${x}, ${y}`)
    }
  }
})
