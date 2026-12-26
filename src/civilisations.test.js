import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {steps,yearName} from './civilisationYears.js'
import {sectionOf} from './links.js'
const root=new URL('../',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL('public/'+name+'.json',root)))
const data=await read('civilisations/overview'),ids=list=>new Set(list.map(x=>x.id))

test('every date of the comparison has a source or an event of the atlas',async()=>{
  const titles=new Map
  for(const file of await readdir(new URL('public/history/',root)))if(/^index-\d+\.json$/.test(file))
    for(const row of await read('history/'+file.slice(0,-5)))titles.set(row[0]+' '+row[9],[row[9],row[10]])
  const again='Run python3 scripts/civilisations.py'
  for(const cell of data.cells){
    const at=cell.civ+' '+cell.tech
    if(cell.origin!=='known')assert.ok(cell.event||data.sources[cell.source]?.[1].startsWith('https://'),at)
    if(cell.origin==='none')assert.equal(cell.year,undefined,at);else assert.ok(Number.isInteger(cell.year)&&cell.year,at)
    if(cell.event)assert.deepEqual(cell.event.slice(1),titles.get(cell.event[0]),again)
    if(cell.text)assert.ok(cell.text.length===2&&cell.text.every(Boolean),at)
  }
  for(const {inventions} of data.civs)for(const [key,...names] of inventions)assert.deepEqual(names,titles.get(key),again)
})
test('the comparison knows every civilisation, technology and place it names',()=>{
  const civs=ids(data.civs),techs=ids(data.techs),seen=new Set
  for(const {civ,tech,from} of data.cells){
    assert.ok(civs.has(civ)&&techs.has(tech)&&!seen.has(civ+tech),civ+' '+tech)
    for(const id of from)assert.ok(civs.has(id)&&id!==civ||data.places[id],civ+' '+tech)
    seen.add(civ+tech)
  }
})
test('maps of the atlas lead to a civilisation of the comparison',async()=>{
  const civs=ids(data.civs),areas=new Set
  for(const file of await readdir(new URL('src/maps/',root))){
    const {area,overview}=(await import('./maps/'+file)).default
    if(area)areas.add(area.id)
    if(overview?.[0].startsWith('#civilisations?'))assert.ok(civs.has(new URLSearchParams(overview[0].split('?')[1]).get('civ')),file)
  }
  for(const {area,id} of data.civs)assert.ok(areas.has(area),id)
  assert.equal(sectionOf('#civilisations?civ=maya'),'civilisations')
})
test('years read as rounded unless they are exact',()=>{
  assert.equal(yearName(-3200,false,false),'c. 3200 BCE')
  assert.equal(yearName(270,false,true),'um 270 n. Chr.')
  assert.equal(yearName(1446,true,false),'1446')
  assert.deepEqual(steps([{origin:'own',year:5},{origin:'known',year:3},{origin:'from',year:-2},{origin:'mixed',year:5}]),[-2,5])
})
