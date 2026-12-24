import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {lanes,overlaps,smooth} from './campaignMap.js'
test('smooth routes pass through every place without large detours',()=>{
  const places=[2.35,48.86,8.4,49,10,48.4,16.4,48.2,16.76,49.13],line=smooth(places,7)
  for(let i=0;i<5;i++)for(const k of [0,1])assert.ok(Math.abs(line[i*14+k]-places[i*2+k])<1e-9)
  assert.ok(line.every((v,i)=>i%2?v>47&&v<50:v>2&&v<17.5))
  assert.ok(overlaps([1808,1814],[1812,1812])&&!overlaps([-49,-45],[1,10]))
})
test('routes on the same road get lanes of their own',()=>{
  const road=[1,1,2,2,3,3]
  assert.deepEqual(lanes([road,[3,3,2,2],[8,8,9,9],[0,0,1,1,2,2]]),[0,1,0,1])
})
test('campaigns have dated bilingual routes',async()=>{
  const folder=new URL('../public/campaigns/',import.meta.url)
  for(const file of await readdir(folder)){
    const {sides,campaigns}=JSON.parse(await readFile(new URL(file,folder)))
    assert.ok(campaigns.length,file)
    for(const {years,view,name,routes} of campaigns){
      assert.ok(years[0]<=years[1]&&view.length===3&&name.every(Boolean)&&routes.length,file+' '+name[0])
      for(const [side,kind,span,...rest] of routes){
        const points=rest.pop()
        assert.ok(sides[side]&&'arsltf'.includes(kind)&&overlaps(span,years)&&rest.length===4&&rest.every(Boolean),name[0])
        assert.ok(points.length>=4&&points.length%2===0,name[0])
      }
    }
  }
})
