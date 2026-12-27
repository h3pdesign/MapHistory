import test from 'node:test'
import assert from 'node:assert/strict'
import {delayOf,runBack} from './firing.js'
import {buildLand} from './land/build.js'
import {landModels} from './land/register.js'
import {unitForms} from './land/unitForms.js'
import {steelGuns} from './steelShip.js'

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
  assert.deepEqual(silent.filter(s=>s.k==='tank').map(s=>s.id),[])
  assert.deepEqual(silent.filter(s=>s.k==='cannon'&&s.y>1400).map(s=>s.id),[])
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
test('warships of steel and U-boats with a deck gun know their guns',()=>{
  for(const kind of ['bismarck41','uviic','uix'])assert.ok(steelGuns(kind).length,kind)
  assert.equal(steelGuns('uxxi').length,0)
})
