import test from 'node:test'
import assert from 'node:assert/strict'
import {linerModel} from './linerModels.js'
import {linerPlan,openings} from './linerPorts.js'
import {steamers} from './steamerModels.js'

// Collect the glass faces in the same part runs used for picking on screen.
function lights(size,form){
  const {mesh}=linerModel(size,form)
  const {position}=mesh.attributes,out=[]
  mesh.userData.marks.forEach(([start,mark],i,marks)=>{
    if(mark?.kind!=='windows')return
    const end=marks[i+1]?.[0]??position.count
    for(let n=start;n<end;n+=16){
      const x=(position.getX(n)+position.getX(n+8))/2+size[0]/2
      const y=position.getY(n),r=(position.getX(n)-position.getX(n+8))/2+.02
      out.push([x,y,r,Math.sign(position.getZ(n))])
    }
  })
  return out
}

test('liner profiles and 3D models share porthole stations on both sides',t=>{
  const brush=new Proxy(()=>brush,{get:(_,key)=>key==='data'?new Uint8ClampedArray(4):key==='width'?560:brush,set:()=>true})
  const previous=globalThis.document
  globalThis.document={createElement:()=>({getContext:()=>brush})}
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document})
  for(const [size,form,count] of [
    [[269,28.2],steamers.titanic.form,534],
    [[269,28.2],{...steamers.titanic.form,name:'Olympic'},534],
    [[240.8,26.8],{name:'Mauretania',year:1907,free:10.6,fore:88,tiers:'10-84:1:1,14-82:1:.98'},407]
  ]){
    const measured=openings(linerPlan(form.name,size[0])).holes,found=lights(size,form)
    assert.equal(measured.length,count)
    assert.equal(found.length,count*2,form.name)
    for(const [x,y,r] of measured)for(const side of [-1,1]){
      assert.ok(found.some(([a,b,c,s])=>s===side&&Math.abs(a-x)<.001&&Math.abs(b-y)<.45&&Math.abs(c-r)<.001),form.name+' at '+x)
    }
  }
  assert.equal(linerPlan('Britannic',269),undefined)
  assert.deepEqual(lights([90,12],{ports:0,fore:82,year:1900}),[])
})
