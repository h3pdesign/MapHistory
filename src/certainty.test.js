import test from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {landLevel,levels,planSure,shipLevel,weakest} from './certainty.js'
import {borders,borderSure} from './borderSure.js'
import {landModels} from './land/register.js'
import {planeModels,planeSure} from './airRegister.js'

const pair=words=>words.length===2&&words.every(w=>w&&!/undefined|—/.test(w))&&words[0]!==words[1]

test('every map says how sure its borders are, or that it draws none',async()=>{
  const ids=(await readdir(new URL('./maps/',import.meta.url))).map(f=>f.replace('.js',''))
  assert.deepEqual(Object.keys(borders).sort(),ids.sort())
  for(const [id,stages] of Object.entries(borders)){
    if(!stages)continue
    const until=stages.map(s=>s[3]??Infinity)
    assert.ok(until.at(-1)===Infinity&&until.every((y,i)=>!i||y>until[i-1]),id)
    for(const [level,...why] of stages)assert.ok(level in levels&&level!=='unknown'&&pair(why.slice(0,2)),id)
  }
  assert.equal(borderSure('britain',1000).level,'estimated')
  assert.equal(borderSure('britain',2026).level,'measured')
  assert.equal(borderSure('no such map',1000).level,'unknown')
  assert.equal(borderSure('moon',1969),null)
  assert.ok(borderSure('weimar',1800)&&!borderSure('weimar',1800,true))
})
test('a model counts as measured only where the register names what it was measured on',async()=>{
  const {ships}=JSON.parse(await readFile(new URL('../public/ships/details.json',import.meta.url))),code=await readFile(new URL('./certainty.js',import.meta.url),'utf8')
  assert.equal(shipLevel('x',{model:{kind:'spee'}},true),'measured')
  assert.equal(shipLevel('x',{model:{kind:'scheer34'}},true),'reconstructed')
  assert.equal(shipLevel('x',{model:{kind:'iowa'}},true,1),'reconstructed')
  assert.equal(shipLevel('x',{model:{kind:'steel'}},false),'estimated')
  for(const [,id] of code.match(/const after=new Set\(\[([^\]]+)/)[1].matchAll(/'([^']+)'/g))assert.ok(id in ships,id)
  const land=[...landModels,...planeModels].map(s=>[s,landLevel(s)])
  for(const [s,level] of land){
    assert.ok(level in levels,s.id)
    if(level==='measured')assert.match(s.land.look[0],/^The outline is measured on a drawing of the U\.S\. Navy/,s.id)
  }
  assert.ok(land.some(([,l])=>l==='measured')&&land.some(([,l])=>l==='reconstructed'))
  assert.ok(planeSure('dc3')[1] in levels)
})
test('a plan counts its parts, and the weakest of several levels is shown',()=>{
  assert.equal(planSure([]),null)
  assert.equal(planSure([0,0,1]).level,'reconstructed')
  assert.equal(planSure([0,1,2]).level,'estimated')
  assert.ok(pair(planSure([0,1,2]).why)&&/year: 3\. Known outline \(solid colour\): 1\./.test(planSure([0,1,2]).why[0]))
  assert.equal(weakest(['measured','estimated','reconstructed']),'estimated')
})
