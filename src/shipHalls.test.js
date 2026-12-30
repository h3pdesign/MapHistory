import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {arrangeHall,hallOf,shipDesign,shipHalls,shipStacks} from './shipHalls.js'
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

test('ship stacks preserve every vessel and never merge different model parameters',()=>{
  const {ships:details,classes}=JSON.parse(readFileSync(new URL('../public/ships/details.json',import.meta.url),'utf8'))
  const list=ships.map(s=>{
    const d=details[s.id],model={...d,...classes[d.as]}.model
    return {...s,model,design:shipDesign(s,model)}
  })
  for(const byHall of [false,true]){
    const stacks=shipStacks(list,byHall),heads=list.filter(s=>stacks.get(s)[0]===s)
    assert.equal(heads.length,byHall?2070:2044)
    for(const id of ['yamashiro','west-virginia','maryland','mississippi']){
      const ship=list.find(s=>s.id===id)
      assert.equal(ship.model.kind,id.replace('-',''))
      assert.equal(stacks.get(ship).length,1,id)
    }
    assert.equal(heads.filter(s=>s.k==='coast').length,94)
    assert.deepEqual(new Set(heads.flatMap(s=>stacks.get(s))),new Set(list))
    for(const head of heads)for(const member of stacks.get(head)){
      assert.deepEqual(member.model,head.model)
      assert.equal(member.k,head.k)
      if(byHall)assert.equal(hallOf(member,shipHalls.ships),hallOf(head,shipHalls.ships))
    }
  }
  const filtered=list.filter(s=>s.c==='germany'),stacks=shipStacks(filtered)
  assert.equal(stacks.size,filtered.length)
  for(const group of new Set(stacks.values()))assert.ok(group.every(s=>s.c==='germany'))
})
