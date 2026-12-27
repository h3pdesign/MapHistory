import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {battles} from '../battles/index.js'
import {battleGuns,gunsOf} from '../battles/guns.js'
import {packGuns} from '../../scripts/tv-guns.mjs'
import {startRegister} from '../startRegister.js'
import {forms} from './build.js'
import {cannons} from './cannons.js'
import {fineCannon} from './fineCannons.js'
import {fineGun} from './fineGuns.js'
import {guns} from './guns.js'
import {airFacts,airshipModels,planeModels} from '../airRegister.js'
import {landFacts,landModels,landPicture} from './register.js'

const read=name=>JSON.parse(readFileSync(new URL(`../../public/${name}.json`,import.meta.url),'utf8')),ships=read('ships/index'),air=[...planeModels,...airshipModels(read('zeppelins/zeppelins'))]
test('every aircraft and airship has a picture, a kind, sources and texts in both languages',()=>{
  const taken=new Set([...ships,...landModels].map(s=>s.id)),names=new Map(read('history/manifest').pages.flatMap((_,i)=>read('history/index-'+i)).map(r=>[r[0]+' '+r[9],r[10]]))
  assert.equal(new Set(air.map(s=>s.id)).size,air.length)
  assert.equal(air.length,109,'the start page and docs/ships.md name their number')
  for(const s of air){
    assert.ok(!taken.has(s.id)&&s.c&&s.k&&Number.isFinite(s.y)&&(!s.z||s.z>=s.y),s.id)
    assert.ok(existsSync(new URL('../../public/'+s.picture,import.meta.url)),s.picture)
    for(const pair of [s.n,s.type,s.land.text,s.land.look,...s.land.links.map(l=>l[0])])assert.ok(pair.length===2&&pair.every(Boolean),`${s.id}: ${pair}`)
    assert.ok(s.land.sources.length&&s.land.sources.every(([,url])=>/^https?:/.test(url)),s.id)
    for(const b of s.land.battles||[])assert.ok(battles.some(x=>x.id===b),`${s.id}: ${b}`)
    for(const e of s.land.events||[])assert.equal(s.land.german[e],names.get(e),`${s.id}: ${e}`)
    for(const de of [false,true]){const rows=airFacts(s.land,(en,d)=>de?d:en,String);assert.ok(rows.length&&!/undefined|NaN/.test(rows.join()),`${s.id}: ${rows.join()}`)}
  }
})
test('every tank, gun and unit has a form, a picture, sources and texts in both languages',()=>{
  const ids=landModels.map(s=>s.id),taken=new Set(ships.map(s=>s.id))
  assert.equal(new Set(ids).size,ids.length)
  assert.deepEqual([...ids].sort(),Object.keys(forms).sort())
  assert.deepEqual(readdirSync(new URL('../../public/army/models/',import.meta.url)).sort(),ids.map(id=>id+'.webp').sort(),'run node scripts/land-pictures.mjs')
  for(const s of landModels){
    assert.ok(!taken.has(s.id),`${s.id} is a ship`)
    for(const pair of [s.n,s.type,s.land.text,...Object.values(s.land.facts).filter(Array.isArray).filter(v=>v.every(x=>typeof x==='string'))])assert.ok(pair.length===2&&pair.every(Boolean),`${s.id}: ${pair}`)
    assert.ok(s.land.sources.length&&s.land.sources.every(x=>x&&/^https?:/.test(x[1])),s.id)
    assert.ok(!s.z||s.z>s.y,s.id)
    for(const de of [false,true])for(const row of landFacts(s.land,(en,d)=>de?d:en,String))assert.ok(!/undefined|NaN/.test(row.join()),`${s.id}: ${row}`)
  }
})
test('every gun that a battle can show is packed for the Apple TV with its paint',async()=>{
  const out=mkdtempSync(tmpdir()+'/guns-'),ids=[...Object.keys(cannons),...Object.keys(guns)]
  try{
    await packGuns(out,ids)
    for(const id of ids){
      const data=readFileSync(`${out}/guns/${id}.mesh`),colours=new Set()
      for(let i=12;i<data.length;i+=16)colours.add(data.readUIntBE(i,3))
      assert.ok(colours.size>4&&!colours.has(0),id)
    }
  }finally{rmSync(out,{recursive:true})}
})
test('units stand after each number of a text',()=>{
  const range=(...range)=>landFacts({facts:{mm:88,range}},en=>en,String).at(-1)[1]
  assert.equal(range('14,800, up to 9,900 high','x'),'14,800 m, up to 9,900 m high')
  assert.equal(range('366 level, 2,400 at 6°','x'),'366 m level, 2,400 m at 6°')
  assert.equal(range('16,300 to 19,500','x'),'16,300 to 19,500 m')
})
test('the guns in the 3D view of the battles have a model and stand for units that exist',async()=>{
  for(const [id,list] of Object.entries(battleGuns)){
    const {default:battle}=await import(`../battles/${id}.js`),codes=Object.values(battle.records).map(r=>r[0]),own=list.at(-1)?.constructor===Object?list.at(-1):{}
    for(const gun of [...list.filter(g=>typeof g==='string'),...Object.values(own).filter(Boolean)])assert.ok(landModels.some(s=>s.id===gun&&s.k==='cannon'),`${id}: ${gun}`)
    for(const code of Object.keys(own))assert.ok(codes.includes(code),`${id}: ${code}`)
    const artillery=battle.units.filter(u=>u[1]==='Artillery').length,ships=Object.values(own).filter(g=>g===null).length
    assert.equal(gunsOf({id,...battle}).length,artillery-ships,id)
  }
  for(const {id,sea} of battles)if(!sea&&!battleGuns[id])assert.ok(!(await import(`../battles/${id}.js`)).default.units.some(u=>u[1]==='Artillery'),`${id} has no guns`)
})
test('every gun that a battle can show has a medium model for near views',()=>{
  const ids=new Set(Object.values(battleGuns).flat().flatMap(x=>typeof x==='string'?[x]:Object.values(x||{})).filter(Boolean)),before=globalThis.document
  // Camouflage is painted on a sheet; here nobody looks at it.
  const paper=new Proxy({},{get:()=>()=>paper,set:()=>true})
  globalThis.document={createElement:()=>({getContext:()=>paper})}
  try{
    for(const id of ids){
      const gun=(Object.hasOwn(cannons,id)?fineCannon:fineGun)(id,.4),triangles=gun.group.children.reduce((sum,{geometry:g})=>sum+(g.index||g.attributes.position).count/3,0)
      assert.ok(triangles>5000&&triangles<14000,id+': '+triangles);gun.dispose()
    }
  }finally{globalThis.document=before}
})
test('battles and events of the units exist',()=>{
  const names=new Map(read('history/manifest').pages.flatMap((_,i)=>read('history/index-'+i)).map(r=>[r[0]+' '+r[9],r[10]]))
  for(const {id,land} of landModels){
    for(const b of land.battles||[])assert.ok(battles.some(x=>x.id===b),`${id}: ${b}`)
    for(const e of land.events||[])assert.equal(land.german[e],names.get(e),`${id}: ${e}`)
  }
})
test('the models on the start page are in the register, with their picture',()=>{
  const all=new Map([...ships.map(s=>[s.id,`./ships/models/${s.p}.webp`]),...landModels.map(s=>[s.id,landPicture(s.id)]),...air.map(s=>[s.id,s.picture])])
  for(const [id,image] of startRegister){
    assert.equal(all.get(id),`./${image}.webp`,id)
    assert.ok(existsSync(new URL(`../../public/${image}.webp`,import.meta.url)),id)
  }
  assert.ok(existsSync(new URL('../../public/start/register.webp',import.meta.url)))
})
