import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {models,carOf} from './build.js'
import {carFacts,carModels} from './data.js'

const read=name=>JSON.parse(readFileSync(new URL(`../../public/${name}.json`,import.meta.url),'utf8'))
test('every car has a model, a picture, sources and texts in both languages',()=>{
  const names=new Map(read('history/manifest').pages.flatMap((_,i)=>read('history/index-'+i)).map(r=>[r[0]+' '+r[9],r[10]])),maps=new URL('../maps/',import.meta.url),marks=new Set(readdirSync(maps).flatMap(f=>[...readFileSync(new URL(f,maps),'utf8').matchAll(/area:\{id:'(.)'/g)].map(m=>m[1])))
  assert.deepEqual(carModels.map(s=>s.id.slice(4)).sort(),Object.keys(models).sort())
  assert.deepEqual(readdirSync(new URL('../../public/cars/',import.meta.url)).sort(),Object.keys(models).map(id=>id+'.webp').sort(),'run node scripts/car-pictures.mjs')
  for(const s of carModels){
    assert.ok(existsSync(new URL('../../public/'+s.picture,import.meta.url))&&s.l>2&&Number.isFinite(s.y)&&(!s.z||s.z>s.y),s.id)
    assert.ok([...s.a].every(id=>marks.has(id)),`${s.id}: ${s.a}`)
    for(const pair of [s.n,s.type,s.land.text,s.land.look,...s.land.links.map(l=>l[0])])assert.ok(pair.length===2&&pair.every(Boolean),`${s.id}: ${pair}`)
    assert.ok(s.land.sources.length&&s.land.sources.every(([,url])=>/^https:/.test(url)&&!/wikipedia/.test(url)),s.id)
    for(const e of s.land.events||[])assert.equal(s.land.german[e],names.get(e),`${s.id}: ${e}`)
    for(const de of [false,true]){const rows=carFacts(s.land,(en,d)=>de?d:en,String);assert.ok(rows.length>4&&!/undefined|NaN/.test(rows.join()),`${s.id}: ${rows.join()}`)}
  }
})
test('every car stands on its wheels and has the size of its sources',async()=>{
  const before=globalThis.document,c=new Proxy({},{get:(o,k)=>o[k]||(()=>({width:100,addColorStop(){}})),set:(o,k,v)=>(o[k]=v,true)})
  globalThis.document={createElement:()=>({getContext:()=>c})}
  try{
    for(const s of carModels){
      const car=(await carOf(s.id)).build(),{long,wide}=s.land.facts;let corners=0
      car.group.traverse(m=>{if(m.geometry){const p=m.geometry.attributes.position;corners+=(m.geometry.index||p).count;assert.ok(p.array.every(Number.isFinite),s.id)}})
      assert.ok(Math.abs(car.box.min.y)<.03,`${s.id}: ${car.box.min.y}`)
      // The length of the Benz in its source does not fit its own wheels, see its page. Mirrors make some cars wider.
      if(s.id!=='car-benz')assert.ok(Math.abs(car.length/long-1)<.045&&Math.abs(car.span/wide-1)<.1,`${s.id}: ${car.length} × ${car.span}`)
      assert.ok(car.props.length>=3&&corners/3<200000,`${s.id}: ${corners/3} triangles`)
      car.dispose()
    }
  }finally{globalThis.document=before}
})
