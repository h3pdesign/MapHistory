import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {joinArcs} from './realmsMap.js'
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
