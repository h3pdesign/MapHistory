import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {trainFacts,trainModels} from './data.js'
import {buildTrain,trainForms} from './build.js'

test('every train has a model, a picture, facts, sources and texts in both languages',()=>{
  assert.deepEqual(trainModels.map(s=>s.id.slice(5)).sort(),Object.keys(trainForms).sort())
  for(const s of trainModels){
    assert.ok(existsSync(new URL('../../public/'+s.picture,import.meta.url)),`${s.picture}: run node scripts/train-pictures.mjs`)
    for(const pair of [s.n,s.type,s.land.text,s.land.look,...s.land.links.map(l=>l[0])])assert.ok(pair.length===2&&pair.every(Boolean),s.id)
    assert.ok(s.land.sources.length&&s.land.sources.every(([[name],url])=>name&&/^https:/.test(url)&&!/wikipedia/.test(url)),s.id)
    for(const say of [en=>en,(en,de)=>de])for(const [name,text] of trainFacts(s.land,say,String))assert.ok(name&&text&&!/undefined|NaN/.test(text),`${s.id}: ${name}`)
  }
})
test('the events of the trains exist under both names',()=>{
  const folder=new URL('../../public/history/',import.meta.url),known=new Set(readdirSync(folder).filter(f=>/^index-.*\.json$/.test(f)).flatMap(f=>{const all=JSON.parse(readFileSync(new URL(f,folder),'utf8'));return (Array.isArray(all)?all:Object.values(all).find(Array.isArray)).map(r=>`${r[0]} ${r[9]}|${r[10]}`)}))
  for(const s of trainModels)for(const e of s.land.events||[])assert.ok(known.has(`${e}|${s.land.german[e]}`),`${s.id}: ${e}`)
})
test('the models stand on the rails, roll and stay light',()=>{
  // Node has no canvas for the grain of wood and metal.
  const nothing=new Proxy(()=>nothing,{get:(_,key)=>key==='data'?new Uint8ClampedArray(4):nothing,set:()=>true})
  globalThis.document={createElement:()=>({getContext:()=>nothing})}
  for(const {id} of trainModels){
    const model=buildTrain(id),meshes=[];let triangles=0
    model.group.traverse(m=>{if(m.isMesh){meshes.push(m);triangles+=(m.geometry.index||m.geometry.attributes.position).count/3*(m.count||1)}})
    assert.ok(meshes.length<130&&triangles<90000,`${id}: ${meshes.length} meshes, ${triangles} triangles`)
    const before=meshes.map(m=>m.matrix.toArray().join())
    model.run(.3)
    assert.ok(meshes.some((m,i)=>m.matrix.toArray().join()!==before[i]),`${id} does not move`)
    assert.ok(meshes.every(m=>m.matrix.elements.every(Number.isFinite)),id)
  }
})
