import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {joinArcs} from './arcs.js'
import {over,stageAt} from './realmsMap.js'
const read=async file=>JSON.parse(await readFile(new URL('../public/prussia/'+file+'.json',import.meta.url)))
test('the borders of Prussia follow the last visible year',async()=>{
  const {stages,usual}=await read('map'),year=(a,b)=>stageAt(stages,usual,[a,b])[0]
  assert.equal(year(-3000,2026),usual)
  assert.equal(year(1700,1750),1766)
  assert.equal(year(1740,1771),1766)
  assert.equal(year(1000,1100),1290)
  assert.equal(year(1950,1990),1930)
  assert.deepEqual([[1938,1944],[1938,1947],[-3000,2026]].map(y=>over(stages,y)),[false,true,false])
  stages.slice(1).forEach((s,i)=>assert.equal(s[1],stages[i][2]+1))
  for(const [name] of stages)for(const file of [name,name+'-detail'])assert.ok((await read(file)).shapes.length)
})
test('shared lines join to closed rings in both directions',()=>{
  // Two squares side by side. Line 0 is their common edge.
  const arcs=[[1,0,0,1],[1,1,-1,0,0,-1,1,0],[1,0,1,0,0,1,-1,0]]
  assert.deepEqual(joinArcs(arcs,[0,1]),[1,0,0,1,-1,0,0,-1,1,0])
  assert.deepEqual(joinArcs(arcs,[2,~0]),[1,0,1,0,0,1,-1,0,0,-1])
})
test('every ring of the map of Louis XIV is closed and has valid years',async()=>{
  for(const name of ['map','detail']){
    const {arcs,shapes}=JSON.parse(await readFile(new URL(`../public/louis/${name}.json`,import.meta.url)))
    for(const [,,rings,first,last] of shapes){
      assert.ok(1643<=first&&first<=last&&last<=1715)
      for(const ring of rings){
        const steps=joinArcs(arcs,ring)
        for(const k of [0,1])assert.equal(steps.filter((v,i)=>i>1&&i%2===k).reduce((a,b)=>a+b,0),0)
      }
    }
  }
})
