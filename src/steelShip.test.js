import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {classOf,fineSteel,steelGuns,steelYard} from './steelShip.js'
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

test('both Kingfishers on Iowa keep their gallery span, mount heights and opposite bearings on web and TV',()=>{
  const {L,aircraft}=classOf('iowa')
  const check=mesh=>{
    const p=mesh.attributes.position,marks=mesh.userData.marks
    const planes=marks.flatMap(([first,mark],i)=>mark?.kind==='aircraft'?[[first,marks[i+1]?.[0]??p.count]]:[])
    assert.equal(planes.length,2)
    for(const [i,[first,last]] of planes.entries()){
      const [name,f,z,y,turn]=aircraft[i],a=turn*Math.PI/180
      assert.equal(name,'kingfisher')
      assert.ok(last-first>3000)
      let low=Infinity,left=Infinity,right=-Infinity
      for(let j=first;j<last;j++){
        const span=(p.getZ(j)-z)*Math.cos(a)-(p.getX(j)-(.5-f)*L)*Math.sin(a)
        low=Math.min(low,p.getY(j));left=Math.min(left,span);right=Math.max(right,span)
      }
      assert.ok(Math.abs(low-y)<.001)
      assert.ok(Math.abs(left+5.46)<.01&&Math.abs(right-5.46)<.01)
    }
  }
  const {mesh,lines}=fineSteel('iowa',3,steelFittings)
  try{check(mesh)}finally{mesh.dispose();lines?.dispose()}
  const scene=new T.Scene(),yard=steelYard(scene,{uniforms:{}},1,null,null,null,{near(){}})
  try{
    yard.add('iowa',2,{x:0,y:0,z:0,q:new T.Quaternion()})
    check(scene.children.find(o=>o.isMesh).geometry)
  }finally{yard.dispose()}
})

test('the Essex strike group uses the gallery aircraft and stands on the deck',()=>{
  const {mesh,lines}=fineSteel('essex',3,steelFittings)
  try{
    const p=mesh.attributes.position,marks=mesh.userData.marks
    let many=0
    marks.forEach(([first,mark],i)=>{
      if(mark?.kind!=='aircraft')return
      many++
      const last=marks[i+1]?.[0]??p.count
      let low=Infinity
      for(let j=first;j<last;j++)low=Math.min(low,p.getY(j))
      assert.ok(last-first>3000)
      assert.ok(Math.abs(low-classOf('essex').flight.high-.05)<.001)
    })
    assert.equal(many,15)
  }finally{mesh.dispose();lines?.dispose()}
})

test('French fast battleships keep paired gun axes and their own quarterdeck equipment',async()=>{
  await import('./navies/latin.js')
  for(const name of ['richelieu','jeanbart','dunkerque','strasbourg']){
    const c=classOf(name),large=['richelieu','jeanbart'].includes(name)
    const guns=steelGuns(name),[a,b]=guns
    assert.ok(a.x>b.x&&b.x>0&&a.dir===0&&b.dir===0)
    assert.ok(Math.abs(a.x-b.x-(large?33.5:27))<1e-5)
    for(const gun of [a,b])assert.deepEqual(gun.mouths.map(m=>m[2]),large?[-3.425,-1.475,1.475,3.425]:[-2.96,-1.27,1.27,2.96])
    assert.equal(c.aviation?.[3].length??0,name==='jeanbart'?0:large?2:1)
    const {mesh,lines}=fineSteel(name,3,steelFittings)
    try{
      const marks=mesh.userData.marks.map(([,mark])=>mark).filter(Boolean)
      assert.equal(marks.some(m=>m.kind==='hangar'),name!=='jeanbart')
      for(const attr of Object.values(mesh.attributes))assert.ok(attr.array.every(Number.isFinite),name)
      assert.equal(marks.filter(m=>m.bore===(large?380:330)).length,2)
      assert.equal(marks.filter(m=>m.bore===(large?100:130)&&m.barrels===2).length,large?(name==='jeanbart'?12:6):2)
    }finally{mesh.dispose();lines?.dispose()}
  }
})

test('sister ships retain their individual batteries and refits',()=>{
  assert.equal(steelGuns('fuso')[2].dir,0)
  assert.equal(steelGuns('yamashiro')[2].dir,Math.PI)
  assert.deepEqual(classOf('kgv41').guns.slice(0,3).map(g=>g[4]),['b14q','b14t','b14q'])
  assert.deepEqual(steelGuns('kgv41').slice(0,3).map(g=>g.mouths.length),[4,2,4])
  for(const name of ['tennessee','westvirginia','pennsylvania']){
    assert.equal(classOf(name).guns.filter(g=>g[4]==='u38').length,8,name)
  }
  assert.equal(classOf('westvirginia').funnels.length,1)
  assert.equal(classOf('maryland').funnels.length,2)
})

test('Surigao Strait uses the October 1944 US battleships, including separate Colorado-class refits',async()=>{
  const {loadBattle}=await import('./battles/index.js')
  const {pacificGuns}=await import('./pacificClasses.js'),{usGuns}=await import('./iowa.js')
  const {units,sea}=await loadBattle('leyte')
  for(const [name,id,heavy,twins,casemates,open] of [
    ['Tennessee','tennessee',12,8,0,0],['California','tennessee',12,8,0,0],
    ['West Virginia','westvirginia',8,8,0,0],['Maryland','maryland',8,0,8,8],
    ['Pennsylvania','pennsylvania',12,8,0,0],['Mississippi','mississippi',12,0,6,8]
  ]){
    assert.equal(sea.ships[units.findIndex(u=>u[2]===name)].kind,id)
    const c=classOf(id),main=steelGuns(id).filter(g=>!g.light)
    assert.equal(c.funnels.length,name==='Maryland'?2:1)
    assert.equal(main.length,4)
    assert.equal(main.flatMap(g=>g.mouths).length,heavy)
    assert.equal(c.guns.filter(g=>g[4]==='u38').length,twins)
    assert.equal(c.guns.filter(g=>g[4]==='u5o').length,open)
    assert.equal((c.battery||[]).reduce((n,g)=>n+2*g[2],0),casemates)
    // Clearance between the mounts at their resting bearings.
    const boxes=c.guns.map(([f,z,y,a,type])=>{
      const [l,w,h]=pacificGuns[type]||usGuns[type]
      return {x:f*c.L,z,y,h,l:a%180?w:l,w:a%180?l:w}
    })
    for(const [i,p] of boxes.entries())for(const q of boxes.slice(i+1)){
      assert.ok(Math.abs(p.x-q.x)>=(p.l+q.l)/2||Math.abs(p.z-q.z)>=(p.w+q.w)/2||p.y>=q.y+q.h||q.y>=p.y+p.h,name+' mount '+i)
    }
  }
})
