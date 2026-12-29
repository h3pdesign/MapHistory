import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {arrangeHall,coastalStacks,shipHalls} from './shipHalls.js'
import {planeModels} from './airRegister.js'
import {carModels} from './cars/data.js'
import {trainModels} from './trains/data.js'
import {landModels} from './land/register.js'

const ships=JSON.parse(readFileSync(new URL('../public/ships/index.json',import.meta.url),'utf8'))
const all=[...ships,...planeModels,...carModels,...trainModels,...landModels,{id:'zeppelin',k:'airship',y:1900}],halls=Object.values(shipHalls).flat()
const fits=(h,s)=>h.k.includes(s.k)&&s.y>=(h.from??-Infinity)&&s.y<=(h.to??Infinity)

test('every model of the register stands in just one hall of the museum',()=>{
  for(const s of all)assert.equal(halls.filter(h=>fits(h,s)).length,1,`${s.id}: ${s.k} of ${s.y} needs one hall in src/shipHalls.js`)
  for(const h of halls){
    assert.ok(all.some(s=>fits(h,s)),`${h.k} is empty`)
    assert.match(h.wall,/^#[\da-f]{6}$/)
    for(const pair of [h.text,...h.title?[h.title]:[]])assert.ok(pair.length===2&&pair.every(Boolean))
  }
})
test('plinths and drawers of a hall hold each model once',()=>{
  const boats=ships.filter(s=>s.k==='submarine'),{shown,drawers}=arrangeHall(boats,{fame:()=>0,alike:s=>s.p}),out=[...shown,...drawers.flatMap(d=>d[1])]
  assert.equal(shown.length,12)
  assert.equal(new Set(shown.map(s=>s.p)).size,12)
  assert.equal(new Set(out).size,boats.length)
  assert.equal(out.length,boats.length)
  assert.equal(arrangeHall(boats.slice(0,15),{fame:()=>0,alike:s=>s.p}).drawers.length,0)
})

test('every coastal vessel is selectable and each stack shares one 3D model',()=>{
  const {ships:details,classes}=JSON.parse(readFileSync(new URL('../public/ships/details.json',import.meta.url),'utf8'))
  const coast=ships.filter(s=>s.k==='coast'),stacks=coastalStacks(ships)
  assert.deepEqual(new Set([...stacks.values()].flat()),new Set(coast))
  assert.ok(stacks.size<coast.length)
  for(const [key,group] of stacks){
    const models=group.map(({id})=>({...details[id],...classes[details[id].as]}).model)
    assert.ok(models[0],key)
    for(const model of models)assert.deepEqual(model,models[0],key)
  }
})
