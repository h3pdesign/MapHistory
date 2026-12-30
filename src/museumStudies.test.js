import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {auditModel,histories,planIds,planFor,volumes} from './museumStudies.js'
import {mountStudy,classOf} from './steelShip.js'

const {ships,classes,arms}=JSON.parse(readFileSync(new URL('../public/ships/details.json',import.meta.url)))
const entry=id=>({...ships[id],...classes[ships[id].as]})
test('paired fits refer to different models and retain their individual register identities',()=>{
  assert.equal(new Set(histories.flat()).size,histories.flat().length)
  for(const [a,b] of histories)assert.notDeepEqual(entry(a).model,entry(b).model,a)
})
test('each ship with an overlay has a scaled drawing and finite compartment volumes',async()=>{
  for(const id of Object.keys(planIds)){
    assert.ok(entry(id).model,id)
    const p=await planFor(id),boxes=volumes(p)
    assert.ok(p.length>0&&p.beam>0&&p.water>0,id)
    for(const key of ['side','long'])assert.match(p.draw[key]({}),/<svg [^>]*viewBox="/,id)
    assert.ok(boxes.some(b=>b.group===1),id)
    for(const b of boxes){
      assert.ok(Object.values(b).every(Number.isFinite),id)
      assert.ok(b.l>0&&b.h>0&&b.w>0,id)
    }
  }
})
test('inspection distinguishes conflicting dimensions, overlaps, unsupported and misplaced mounts and battery mismatches',()=>{
  const mount={x:2,y:5,z:0,bore:305,barrels:2,drum:{foot:4,radius:.8,deck:3,half:1.5}}
  const bad=auditModel({length:10,beam:3,expected:[16,3],mounts:[mount,mount,{...mount,x:20}],weapons:['4x12in 2t2']})
  assert.deepEqual(bad.sort(),['battery','extent','overlap','size','support'])
  const d=entry('iowa'),study=mountStudy(d.model.kind)
  assert.ok(study.mounts.some(m=>m.bore===406.4))
  assert.deepEqual(auditModel({length:270.4,beam:33,expected:d.size,weapons:arms[d.arms].w,...study}),[])
})
test('concentric seats on separate decks clear one another, intersecting drums and floating feet fail',()=>{
  const base={x:0,y:8,z:0,drum:{radius:2,foot:3,deck:4,half:5}}
  const check=m=>auditModel({length:50,beam:14,mounts:[base,m]})
  assert.deepEqual(check({...base,x:3.5}),['overlap'])
  assert.deepEqual(check({...base,x:4}),[])
  assert.deepEqual(check({...base,y:12,drum:{...base.drum,foot:8,deck:8}}),[])
  assert.deepEqual(check({...base,x:6,drum:{...base.drum,foot:4.2}}),['support'])
  assert.deepEqual(check({...base,z:7.4}),['support'])
})
test('registered steel barbettes reach the local deck at their own station and clear adjacent seats',()=>{
  const kinds=new Set(Object.keys(ships).map(id=>entry(id).model?.kind).filter(Boolean))
  let checked=0
  for(const kind of kinds){
    const drums=mountStudy(kind).mounts?.filter(m=>m.drum)
    if(!drums?.length)continue
    checked+=drums.length
    const {L,B}=classOf(kind),issues=auditModel({length:L,beam:B,mounts:drums})
    assert.deepEqual(issues,[],kind)
  }
  assert.ok(checked>=500)
  const second=mountStudy('iowa').mounts.filter(m=>m.type==='u16')[1].drum
  assert.ok(second.deck<6&&second.foot<second.deck)
})
