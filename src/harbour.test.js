import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from './cityModel.js'
import {harbourQuay,ship} from './harbour.js'
import {hedgerows} from './cityTown.js'

const way=Array.from({length:40},(_,i)=>[i*10,0]),land=(x,z)=>z>0?2:0
const quay=(year,options,clear)=>{const m=new Mesh();harbourQuay(m,way,0,land,2.3,year,clear,options);return m}
const sound=m=>{for(let i=0;i<m.count*3;i++)if(!Number.isFinite(m.at[i]))return false;return m.count>0}

test('a quay is drawn in every age, with the railway only from its year on',()=>{
  for(const year of [1600,1780,1900])assert.ok(sound(quay(year)),String(year))
  const bare={ships:0,goods:0}
  assert.ok(quay(1900,{...bare,rail:1884}).count>quay(1900,{...bare,rail:9999}).count)
})
test('ships and goods stay away from quiet places',()=>{
  assert.equal(quay(1900,{rail:9999},[[200,0,1000]]).count,quay(1900,{rail:9999,ships:.31,goods:0},[[200,0,1000]]).count)
  assert.ok(quay(1900,{rail:9999}).count>quay(1900,{rail:9999},[[200,0,1000]]).count)
})
test('ships of all kinds and river boats have sound corners',()=>{
  for(const year of [1600,1780,1900])for(const more of [{},{barge:true,flag:false}]){const m=new Mesh();ship(m,{x:0,z:0,ux:1,uz:0},0,40,8,{year,luck:.4,...more});assert.ok(sound(m))}
})
test('hedgerows keep to the ground that is free',()=>{
  const out=hedgerows(600,600,(x)=>x>0)
  assert.ok(out.length>0)
  for(const h of out)assert.ok((h.x??h[0])>=-20)
})
