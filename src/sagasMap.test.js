import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {steps} from './islandMap.js'
import {groups} from './sagasMap.js'
import {shape} from './vectorMap.js'
const read=file=>readFile(new URL('../'+file,import.meta.url),'utf8'),json=async file=>JSON.parse(await read('public/'+file+'.json'))
const within=(p,x,y)=>{
  let inside=false
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)if(p[i+1]>y!==p[j+1]>y&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside
  return inside
}
test('every place of the sagas has a kind, a level, both languages and sources',async()=>{
  const {kinds,sites}=await json('sagas/map')
  assert.ok(sites.length>=57)
  for(const [group,en,de] of kinds)assert.ok(groups[group]&&en&&de,group)
  for(const [kind,level,first,last,,lon,lat,names,text,sources] of sites){
    assert.ok(kinds[kind]&&steps[level]&&first<=last&&names[0],names[0])
    assert.ok(lon>=-60&&lon<=46&&lat>=31&&lat<=73,names[0])
    assert.ok(names.length===2&&text.length===2&&text.every(Boolean),names[0])
    assert.ok(sources.length&&sources.every(url=>url.startsWith('https://')),names[0])
  }
})
test('voyages of the sagas keep off the land, and their routes say who tells them',async()=>{
  const {campaigns,told}=await json('campaigns/sagas'),land=[]
  assert.ok(told.length===2&&told.every(Boolean))
  for(const file of ['iceland','greenland'])for(const ring of await json('islands/'+file))land.push(shape(ring,1e4).points)
  const voyages=campaigns.flatMap(c=>c.routes).filter(r=>r[1]==='s')
  assert.equal(voyages.length,28)
  for(const voyage of voyages){
    const {points}=shape(voyage.at(-1),1e3)
    for(let i=2;i<points.length;i+=2)for(let part=0;part<=1;part+=.05){
      const x=points[i-2]+(points[i]-points[i-2])*part,y=points[i-1]+(points[i+1]-points[i-1])*part
      if(y>59&&x<-13)assert.ok(!land.some(p=>within(p,x,y)),`${voyage[3]} at ${x}, ${y}`)
    }
  }
})
test('events that only a saga tells carry a mark of their own and stay out of the themes of their place',async()=>{
  const rows=[]
  for(let i=0;;i++)try{rows.push(...await json('history/index-'+i))}catch{break}
  const told=rows.filter(r=>r[2].includes('Þ'))
  assert.equal(told.length,85)
  for(const r of told)assert.ok(r[2].includes('þ')&&!/[UD]/.test(r[2]),r[9])
  assert.ok(rows.filter(r=>r[2].includes('þ')).length>told.length)
})
