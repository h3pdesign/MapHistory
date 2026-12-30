import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadBattle} from './battles/index.js'
import {navalRegister,fleetBatteries,navalCalibres} from './navalGuns.js'
import {steelPoints,steelGuns} from './steelShip.js'

const read=name=>JSON.parse(readFileSync(new URL('../public/ships/'+name+'.json',import.meta.url)))
const details=read('details'),register=navalRegister(read('index'),details)
async function aboard(id,year,name){
  const data=await loadBattle(id),i=data.units.findIndex(u=>u[2]===name)
  assert.ok(i>=0,name)
  return fleetBatteries(data,year,register)[i]
}

test('the ships of sail and early ironclads use the weights and locks of their batteries',async()=>{
  const {gun}=await aboard('trafalgar',1805,'HMS Victory')
  assert.deepEqual(gun(0),{pounds:32,make:'long',lock:'flint'})
  assert.equal(gun(.5).pounds,24)
  assert.equal(gun(1).pounds,12)
  assert.deepEqual((await aboard('lissa1866',1866,'Affondatore')).gun(0),{pounds:300,make:'long',lock:'cap'})
})

test('the gun mounts of the sea battle and the model use the same listed bore',async()=>{
  for(const [id,year,name,ship,metres] of [['bismarck',1941,'Bismarck','bismarck',.38],['leyte',1944,'Yamato','yamato',.46],['hamptonroads',1862,'USS Monitor','monitor',.2794]]){
    const {cal,at}=await aboard(id,year,name),{model,arms}=details.ships[ship]
    const main=Math.max(...steelGuns(model.kind).map(g=>g.cal))
    assert.ok(Math.abs(cal-metres)<1e-8,name)
    assert.equal(cal,navalCalibres(details.arms[arms].w,main)(main))
    assert.equal(cal,Math.max(...steelPoints(model.kind).guns.map(at)))
    assert.equal(at({x:Infinity,z:0}),0)
  }
})
