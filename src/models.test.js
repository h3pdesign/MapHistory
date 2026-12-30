import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {aircraftTypes,isPlane} from './aircraft.js'
import {modelList} from './modelList.js'
import {craft,navalPlanes,rockets} from './modelsData.js'
import {models} from './moon/craft.js'
import {drawings,navalFacts} from './navalPlaneData.js'
import {morePlanes} from './planes/more/data.js'
import {navalPlaneForms} from './navalPlaneForms.js'
import {castles3d} from './castles/index.js'
import {sectionOf} from './links.js'
import {landModels} from './land/register.js'
import {carModels} from './cars/data.js'
import {trainModels} from './trains/data.js'

const read=name=>JSON.parse(readFileSync(new URL(`../public/${name}.json`,import.meta.url),'utf8'))
// The words of the register stand in a module with a style sheet, which node cannot load.
const source=readFileSync(new URL('./shipRegister.js',import.meta.url),'utf8').match(/^const periods=\[[\s\S]*?(?=^export const known)/m)[0]
const known=new Function(source+'return {periods,kinds,countries}')()

test('every model of the overview has a picture, a name and an address',()=>{
  const {kinds,list}=modelList({ships:read('ships/index'),airships:read('zeppelins/zeppelins').ships,missions:read('moon/missions').missions,machines:read('specials/specials'),known,land:landModels,cars:carModels,trains:trainModels,castles:castles3d})
  const planeLinks=new Map(list.filter(m=>m.group==='planes').map(m=>[m.picture,m.link]))
  for(const id of [...aircraftTypes,...morePlanes.map(p=>p.id)]){
    assert.equal(planeLinks.get('./models/plane-'+id+'.webp'),'#ships?ship=air-'+id,id)
  }
  const space=list.filter(m=>['rockets','craft'].includes(m.group))
  assert.equal(new Set(space.map(m=>m.link)).size,rockets.length+craft.length)
  for(const m of space){
    assert.equal(m.link,'#models?space='+m.space)
    assert.equal(m.picture,'./models/'+m.space+'.webp')
    assert.equal(m.space,m.model.rocket?'rocket-'+m.model.rocket:'craft-'+m.model.craft)
    assert.match(m.mission,/^#moon\?mission=.+/)
  }
  // A ship of an unknown kind keeps the whole register from opening.
  for(const {id,k,c} of read('ships/index'))assert.ok(known.kinds[k]&&(!c||known.countries[c]),id)
  assert.ok(kinds.length>10&&list.length>3800)
  for(const m of [...kinds,...list]){
    assert.ok(existsSync(new URL('../public/'+m.picture,import.meta.url)),`${m.picture}: run node scripts/model-pictures.mjs`)
    assert.ok(m.name.every(Boolean)&&m.name[0],m.link)
    assert.ok(m.year===undefined||Number.isFinite(m.year),m.link)
    assert.ok(sectionOf(m.link),m.link)
  }
})
test('the overview knows every rocket, spacecraft and aircraft that is modelled',()=>{
  assert.deepEqual(rockets.map(([id])=>id).sort(),[...models.rockets].sort())
  // The Apollo craft with the rover looks like the one without.
  assert.deepEqual(craft.map(([id])=>id).filter(id=>!id.startsWith('rover-')).sort(),models.craft.filter(id=>id!=='apollorover').sort())
  const planes=[...aircraftTypes]
  assert.deepEqual(navalPlanes.map(([id])=>id).sort(),planes.sort())
  assert.ok(planes.every(isPlane))
})
test('every fine model of a naval aircraft has its drawing and keeps the measures of its type',()=>{
  for(const [id,form] of Object.entries(navalPlaneForms)){
    const f=navalFacts[id],list=[...form.body,...form.wing,...form.tail,...form.fins.flatMap(q=>q.s)]
    assert.ok(id in drawings,id)
    assert.ok(list.flat().every(Number.isFinite),id)
    assert.ok(form.body.every((r,i,a)=>!i||r[0]>a[i-1][0])&&form.wing.every((r,i,a)=>!i||r[0]>a[i-1][0]),id)
    assert.ok(Math.abs(form.wing.at(-1)[0]*2-form.span)<.12,id)
    if(f.span)assert.ok(Math.abs(f.span-form.span)<.15,id)
    if(f.length)assert.ok(Math.abs(f.length-form.L)<.45,id)
  }
  assert.deepEqual(Object.keys(drawings).sort(),Object.keys(navalPlaneForms).sort())
})
