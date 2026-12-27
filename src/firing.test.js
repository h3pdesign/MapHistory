import test from 'node:test'
import assert from 'node:assert/strict'
import {delayOf,runBack} from './firing.js'
import {buildLand} from './land/build.js'
import {landModels} from './land/register.js'
import {unitForms} from './land/unitForms.js'
import {archery,poseAt} from './land/archery.js'
import {bowSounds} from './bowSound.js'
import {armKinds,lockTime,rattleOf,shotOf,smallArms,volley} from './smallArms.js'
import {steelGuns} from './steelShip.js'
import {battery,cannonRate,cannonShot,poundsOf} from './shipCannon.js'

// The forms paint their cloth and camouflage on a canvas, which node does not have.
const paint=new Proxy(()=>paint,{get:(_,k)=>k===Symbol.toPrimitive?()=>0:paint,set:()=>true})
const length=v=>Math.hypot(...v)
test('a gun runs back and comes to rest where it stood, without a jump',()=>{
  let last=0
  for(let s=0;s<4;s+=1/60){const k=runBack(s,.1,.1,1.5);assert.ok(k>=0&&k<=1&&Math.abs(k-last)<.35,`${s}: ${k}`);last=k}
  assert.equal(last,0)
  assert.ok(delayOf([-20,2],{z:20,w:.05})>delayOf([20,2],{z:20,w:.05}),'the bow fires first')
})
test('every tank and gun with a barrel can fire',()=>{
  const silent=[],before=globalThis.document
  globalThis.document={createElement:()=>paint}
  for(const s of landModels.filter(s=>s.k==='tank'||s.k==='cannon')){
    const {muzzles=[]}=buildLand(s.id)
    for(const m of muzzles){assert.ok([...m.at,...m.way].every(Number.isFinite)&&m.cal>0&&m.cal<1,s.id);assert.ok(Math.abs(length(m.way)-1)<1e-6,s.id)}
    if(!muzzles.length)silent.push(s)
  }
  globalThis.document=before
  // Only those without arms are silent, and the Goliath, which is itself the charge.
  assert.deepEqual(silent.filter(s=>s.k==='tank'&&!/^none/.test(s.land.facts.guns?.[0])).map(s=>s.id),['sdkfz303'])
  // Of the V-3 only the lower part of the barrel is shown.
  assert.deepEqual(silent.filter(s=>s.k==='cannon'&&s.y>1400).map(s=>s.id),['de-v3'])
})
test('every engine from before the cannon shoots, is wound and loaded again without a jump',()=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>paint}
  for(const {id} of landModels.filter(s=>s.k==='cannon'&&s.y<1400)){
    const {cycle,parts,muzzles,length:long}=buildLand(id)
    if(muzzles.length)continue
    assert.ok(cycle?.time>3&&cycle.sounds.length>5&&cycle.sounds.every(([t,s])=>t>=0&&t<=cycle.time&&s.wood),id)
    const moved=parts.filter(p=>p.kind==='motion'),places=t=>{const s=cycle.state(t);return moved.map(p=>p.pose(s)?.elements)},first=places(0);let last=first,gone=0
    for(let t=0;t<=cycle.time+.05;t+=1/60){
      const now=places(t)
      now.forEach((e,i)=>{
        if(!e){gone++;return}
        assert.ok(e.every(Number.isFinite),`${id} ${i} at ${t}`)
        if(last[i])assert.ok(length([12,13,14].map(j=>e[j]-last[i][j]))<Math.max(.7,long*.16),`${id} ${i} jumps at ${t.toFixed(2)}`)
      })
      last=now
    }
    assert.ok(gone,id+': nothing flies off')
    last.forEach((e,i)=>e.forEach((v,j)=>assert.ok(Math.abs(v-first[i][j])<1e-6,id+' does not come to rest')))
  }
  globalThis.document=before
})
test('every unit has a form without a hole in its numbers, and a man who shoots or strikes',()=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>paint}
  for(const s of landModels.filter(s=>unitForms[s.id])){
    const {box,muzzles=[]}=buildLand(s.id);assert.ok([...box.min,...box.max].every(Number.isFinite),s.id)
    assert.ok(muzzles.length&&muzzles.every(m=>[...m.at,...m.way].every(Number.isFinite)),s.id+' cannot attack')
  }
  globalThis.document=before
})
test('archers move without a jump from the shot back to where they stood',()=>{
  const before=globalThis.document
  globalThis.document={createElement:()=>paint}
  for(const [kind,plan] of Object.entries(archery)){
    let last=2
    for(let s=plan.ring;s<=plan.long;s+=1/60){const at=poseAt(plan,s);assert.ok(at>=last-.12&&at-last<.4,`${kind} ${s}: ${last} ${at}`);last=at}
    assert.equal(poseAt(plan,0),0);assert.ok(plan.sounds.every(([s,name])=>s<plan.every&&bowSounds.includes(name)),kind)
    const man=buildLand(kind==='bow'?'longbowman':'crossbowman').parts.find(p=>p.kind==='act')
    assert.equal(plan.run.at(-1)[3],man.poses-1);assert.ok(plan.long<=plan.every)
    // Every pose has the same shapes as the first one, with as many corners.
    const count=i=>[...man.redraw(i)].map(([key,g])=>{assert.ok(g.attributes.position.array.every(Number.isFinite));return key+g.attributes.position.count}).join()
    const first=count(0);for(let i=1;i<man.poses-1;i++)assert.equal(count(i),first,`${kind} ${i}`)
  }
  globalThis.document=before
})
test('warships of steel and U-boats with a deck gun know their guns',()=>{
  for(const kind of ['bismarck41','uviic','uix'])assert.ok(steelGuns(kind).length,kind)
  assert.equal(steelGuns('uxxi').length,0)
})
test('each firearm of a soldier has its own sound, and muskets differ from rifles and cannons',()=>{
  const before=globalThis.document,used=new Set()
  globalThis.document={createElement:()=>paint}
  for(const s of landModels.filter(s=>unitForms[s.id]))for(const m of buildLand(s.id).muzzles)if(m.cal){assert.ok(smallArms[m.arm],s.id);used.add(m.arm)}
  globalThis.document=before
  assert.ok(used.size>20)
  // Zero crossings a second in the first hundredth after the bang: how sharp it is
  const sharp=kind=>{const {data,early}=shotOf(kind,44100),d=data.slice(early*44100,early*44100+441);let n=0;for(let i=1;i<d.length;i++)if(d[i]*d[i-1]<0)n++;return n}
  for(const kind of armKinds)assert.ok(shotOf(kind,44100).data.every(v=>Math.abs(v)<=1),kind)
  for(const kind of armKinds)assert.equal(shotOf(kind,8000).early,lockTime[kind]||0)
  assert.ok(sharp('rifle')>sharp('cap')&&sharp('cap')>sharp('match'),armKinds.map(k=>k+sharp(k)).join())
  for(const year of [1600,1800,1863,1870,1900,1916,1944])assert.ok(rattleOf(year,8000).some(v=>Math.abs(v)>.5),year)
  assert.ok(volley('bess')&&!volley('gewehr98'))
})
test('every gun of a ship under sail has its own sound, heavier ones darker and longer',()=>{
  const heard=(gun,seed)=>{const d=cannonShot(gun,seed);assert.ok(d.every(v=>Math.abs(v)<=.951));return d}
  // Where nine tenths of the shot are over, and how much of it lies above 1,200 Hz: on a telephone that is the whole difference.
  const long=d=>{let sum=0,s=0,i=0;for(const v of d)sum+=v*v;while(s<sum*.9)s+=d[i++]**2;return i/cannonRate},bright=d=>{let y=0,a=0,b=0;const k=1-Math.exp(-6.283*1200/cannonRate);for(const v of d){y+=k*(v-y);a+=v*v;b+=(v-y)**2}return b/a}
  const of=(pounds,make,lock='flint')=>{const d=heard({pounds,make,lock});return [long(d),bright(d)]}
  const [light,middle,heavy]=[3,12,32].map(p=>of(p,'long'))
  assert.ok(light[1]>middle[1]*1.2&&middle[1]>heavy[1]*1.2,`${light} | ${middle} | ${heavy}`)
  assert.ok(heavy[0]>light[0]*1.4&&of(32,'carronade')[0]<heavy[0]*.7,'a carronade is short')
  assert.ok(of(6,'bronze','match')[0]>of(6,'long','match')[0],'bronze rings on')
  heard({pounds:24,make:'forged',lock:'match'},2)
})
test('a ship fires the guns that her sources name, and else those usual for her size and time',()=>{
  const victory=battery({weapons:['30x32pdr lower','30x24pdr middle','32x12pdr upper','12x12pdr ends'],count:100,year:1795})
  assert.deepEqual([0,.4,.9].map(p=>victory(p).pounds),[32,24,12]);assert.equal(victory(0).lock,'flint')
  assert.deepEqual(battery({count:18,year:1805})(0),{pounds:32,make:'carronade',lock:'flint'})
  assert.deepEqual([battery({count:4,year:1492})(0).make,battery({count:60,year:1628})(0).make,battery({count:5,year:1571,oared:true})(0).pounds],['forged','bronze',24])
  assert.equal(poundsOf(.053*Math.cbrt(18)),18)
})
