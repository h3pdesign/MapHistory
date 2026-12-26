import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {isPlane} from './aircraft.js'
import {modelList} from './modelList.js'
import {craft,navalPlanes,rockets} from './modelsData.js'
import {models} from './moon/craft.js'
import {sectionOf} from './links.js'
import {landModels} from './land/register.js'

const read=name=>JSON.parse(readFileSync(new URL(`../public/${name}.json`,import.meta.url),'utf8'))
// The words of the register stand in a module with a style sheet, which node cannot load.
const source=readFileSync(new URL('./shipRegister.js',import.meta.url),'utf8').match(/^const periods=\[[\s\S]*?(?=^export const known)/m)[0]
const known=new Function(source+'return {periods,kinds,countries}')()

test('every model of the overview has a picture, a name and an address',()=>{
  const {kinds,list}=modelList({ships:read('ships/index'),airships:read('zeppelins/zeppelins').ships,missions:read('moon/missions').missions,machines:read('specials/specials'),known,land:landModels})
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
  const planes=[...readFileSync(new URL('./aircraft.js',import.meta.url),'utf8').matchAll(/^  (\w+):\{L:[\d.]+,look/gm)].map(m=>m[1])
  assert.deepEqual(navalPlanes.map(([id])=>id).sort(),planes.sort())
  assert.ok(planes.every(isPlane))
})
