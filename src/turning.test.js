import test from 'node:test'
import assert from 'node:assert/strict'
import {geoOrthographic} from 'd3-geo'
import {carry,framing,leaves,widen} from './turning.js'
import {screenPoint} from './vectorMap.js'

const look=(lon,lat,scale=400,turned=0)=>({lon,lat,turned,globe:true,w:800,h:600,projection:geoOrthographic().scale(scale).translate([400,290]).rotate([-lon,-lat])})
test('the picture turns with the Earth',()=>{
  const before=look(10,45,400,20),after=look(17,41,460,-35)
  for(const place of [[10,45],[-3,52],[31,30],[25,60]]){
    const [x,y]=screenPoint(place,after),[u,v]=screenPoint(place,before),at=carry(framing(after),framing(before),x,y)
    assert.ok(Math.hypot(at[0]-u,at[1]-v)<1e-6&&at[2]>0)
  }
  assert.equal(carry(framing(after),framing(before),5000,0),null)
})
test('the wider picture shows the view with a margin',()=>{
  const view=look(10,45,900,15),wide=widen(view),[x,y]=screenPoint([20,40],view),[u,v]=screenPoint([20,40],wide)
  assert.ok(Math.abs(u-x-wide.mx)<1e-9&&Math.abs(v-y-wide.my)<1e-9)
  assert.equal(wide.w,view.w+2*wide.mx)
})
test('a new picture is due before the view leaves the old one',()=>{
  const start=look(10,45,3000),wide=widen(start),picture={...wide,then:framing(wide)}
  assert.equal(leaves(picture,start),false)
  assert.equal(leaves(picture,look(10.5,45,3000)),false)
  assert.equal(leaves(picture,look(13,45,3000)),true)
  assert.equal(leaves(picture,look(10,45,3900)),true)
  assert.equal(leaves(picture,look(10,45,2300)),true)
  // A quick zoom lets the picture grow further.
  assert.equal(leaves(picture,look(10,45,3900),3),false)
})
