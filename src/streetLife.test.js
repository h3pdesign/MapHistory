import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh} from './cityModel.js'
import {drawThing,roofDetail,shopFront,streetPlaces,when} from './streetLife.js'

const sound=m=>{for(let i=0;i<m.count*3;i++)if(!Number.isFinite(m.at[i]))return false;return m.count>0}
const square=r=>({ring:[[-r,-r],[r,-r],[r,r],[-r,r]],holes:[]}),road=[[[0,200],[900,200]],9]
const places=(year,more={})=>streetPlaces({roads:[road],squares:[[square(50),true]],at:()=>2,free:()=>true,year,...more})
const kinds=list=>new Set(list.map(p=>p[0]))

test('the streets follow the year: no cars before 1900, no horses after 1950, oxen in antiquity',()=>{
  assert.ok(!kinds(places(1850)).has('car'));assert.ok(kinds(places(1850)).has('stall'))
  const now=kinds(places(2000));assert.ok(now.has('car'));assert.ok(!now.has('cart')&&!now.has('carriage'))
  const old=kinds(places(100,{classical:true}));assert.deepEqual([...old].sort(),['booth','ox'])
})
test('nothing stands where it is not free, and the same year gives the same places',()=>{
  assert.equal(places(1900,{free:()=>false}).length,0)
  for(const [,f] of places(1900,{free:x=>x>0}))assert.ok(f.x>0)
  assert.deepEqual(places(1900),places(1900))
})
test('everything in the streets and on the houses has sound corners',()=>{
  const f={x:0,z:0,ux:1,uz:0}
  for(const year of [1600,1900,2000]){
    when.year=year
    for(const kind of ['cart','carriage','car','stall','posters','bench','ox','booth'])for(const luck of [.1,.5,.9]){const m=new Mesh();drawThing(m,[kind,f,0,luck]);assert.ok(sound(m),kind)}
    const m=new Mesh();roofDetail(m,f,12,9,0,{top:10,rise:5,ink:[.5,.2,.1],wall:[.8,.8,.7]});if(year>1800)shopFront(m,f,12,9,0,3.5,3,.4);assert.ok(sound(m))
  }
})
