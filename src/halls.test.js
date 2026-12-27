import {existsSync,readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {halls} from './halls.js'
import {exhibits} from './exhibits.js'
import {looks} from './inventions/index.js'

const file=path=>new URL('../public/'+path,import.meta.url),read=path=>JSON.parse(readFileSync(file(path),'utf8'))
const {subjects,inventions}=read('inventions/browse.json'),known=new Set(inventions.map(([year,title])=>year+' '+title))

test('every subject of the inventions has a hall',()=>assert.deepEqual(Object.keys(halls).sort(),subjects.map(([id])=>id).sort()))

test('every model of the museum stands for an invention and has its picture',()=>{
  for(const [key,{picture}] of Object.entries(exhibits)){
    assert.ok(known.has(key),key)
    assert.ok(existsSync(file(picture)),picture)
  }
  const {ships}=read('ships/details.json')
  for(const {ship} of Object.values(exhibits))if(ship)assert.ok(ships[ship]?.model,ship)
})

test('every model made for the museum is shown, and says what it follows',()=>assert.deepEqual(Object.values(exhibits).flatMap(({own})=>own||[]).sort(),Object.keys(looks).sort()))

test('every vehicle, ship and gun of the museum of inventions has its place in the register',async()=>{
  const {motorOf}=await import('./motors.js'),{landModels}=await import('./land/register.js')
  for(const {tools,ship} of Object.values(exhibits))if(tools&&!ship)assert.ok(/^(car|rail|air)-/.test(tools)?motorOf(tools):landModels.find(s=>s.id===tools),tools)
})
test('machines are marked as usable when their model has controls',()=>{
  for(const {own,used} of Object.values(exhibits)){
    const path=new URL(`./inventions/${own}.js`,import.meta.url)
    if(own&&existsSync(path))assert.equal(/^export function use\(/m.test(readFileSync(path,'utf8')),!!used,own)
  }
})

test('photographs of the museum belong to an invention',()=>{
  const {pictures,licences}=read('inventions/museum.json')
  for(const [key,[picture,,,original,,licence]] of Object.entries(pictures)){
    assert.ok(known.has(key),key)
    assert.ok(existsSync(file(picture)),picture)
    if(original)assert.ok(licences[licence],key)
  }
})
