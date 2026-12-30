import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {classOf,fineSteel,steelYard} from './steelShip.js'
import {steelFittings} from './steelFittings.js'

test('generic hull scuttles follow deck breaks and clear the side battery',()=>{
  const scene=new T.Scene(),yard=steelYard(scene,{uniforms:{}},1)
  try{
    const c=classOf('chitose'),[,[a,h],[b,k]]=c.deck
    yard.add('chitose',1,{x:0,y:0,z:0,q:new T.Quaternion()})
    const {uDeckBreaks,uScuttles}=scene.children.find(o=>o.isMesh).material.uniforms
    assert.deepEqual(uDeckBreaks.value.toArray(),[a*c.L,h,b*c.L,k])
    for(const [from,to] of c.battery){
      assert.ok(uScuttles.value.z<from*c.L)
      assert.ok(uScuttles.value.w>to*c.L)
    }
  }finally{yard.dispose()}
})

test('deckhouse panes are finite circular faces at the scale of the fittings',()=>{
  const {mesh,lines}=fineSteel('mikasa',3,steelFittings)
  try{
    const {position,aKind}=mesh.attributes
    for(const attr of Object.values(mesh.attributes))assert.ok(attr.array.every(Number.isFinite))
    const panes=[...aKind.array.keys()].filter(i=>aKind.getX(i)===7)
    assert.ok(panes.length>0&&panes.length%16===0)
    for(let i=0;i<panes.length;i+=16){
      const points=panes.slice(i,i+16).map(j=>new T.Vector3().fromBufferAttribute(position,j))
      const centre=points.reduce((p,q)=>p.add(q),new T.Vector3()).divideScalar(points.length)
      for(const p of points)assert.ok(Math.abs(centre.distanceTo(p)-.15)<.0001)
    }
  }finally{mesh.dispose();lines?.dispose()}
})

import {hullLight} from './craftFittings.js'

test('scuttles retain their radius and face out on both sides of a flared hull',()=>{
  const skin=(p,y,s)=>[50-p*100,y,s*(3+4*p+.3*y)]
  for(const s of [-1,1]){
    const faces=[]
    hullLight({using:(_,draw)=>draw(),face:(points,_,n)=>faces.push({points,n})},skin,.3,2,s,100,.11,[.3,.3,.3])
    const {points,n}=faces[1]
    assert.ok(n[2]*s>0)
    const centre=new T.Vector3(...skin(.3,2,s)).addScaledVector(new T.Vector3(...n),.017)
    for(const point of points){
      const offset=new T.Vector3(...point).sub(centre)
      assert.ok(Math.abs(offset.length()-.11)<1e-8)
      assert.ok(Math.abs(offset.dot(new T.Vector3(...n)))<1e-8)
    }
  }
})
