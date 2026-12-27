import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {sectionOf} from './links.js'
import {startFields,startScience} from './startScience.js'
import {labOf,labs,labsIn} from './scienceLabs.js'
import {parsed} from './formula.js'
import {cultures,fields,filtersOf,leads,matching,periods,placeOf} from './scienceData.js'
const root=new URL('../',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL('public/'+name+'.json',root)))
const {rows,paths}=await read('science/science'),{pictures,licences}=await read('science/pictures')
const files=(await readdir(new URL('public/history/',root))).filter(file=>/^index-\d+\.json$/.test(file))
const events=new Map((await Promise.all(files.map(file=>read('history/'+file.slice(0,-5))))).flat().map(row=>[row[0]+' '+row[9],row]))

test('every entry of the science section matches its event',()=>{
  const again='Run python3 scripts/science.py'
  assert.equal(rows.length,[...events.values()].filter(row=>row[2].includes('ś')).length,again)
  for(const row of rows){
    const event=events.get(row[0]+' '+row[1])
    assert.ok(event,again+': '+row[1])
    assert.equal(row[5],event[10],again)
    assert.ok(fields.some(({id})=>id===row[2])&&cultures.some(({id})=>id===row[3]),row[1])
    assert.ok(row[11]&&row[12]&&/^https?:/.test(row[13]),row[1])
    for(const [year,name] of row[16])assert.ok(events.has(year+' '+name),again+': '+name)
  }
})
test('every picture of the science section exists with author and licence',async()=>{
  for(const row of rows)for(const file of [row[4],row[18]])if(file)await stat(new URL('public/'+file,root))
  for(const row of rows)if(row[4])assert.ok(licences[pictures[row[4].slice(8,-5)][2]],row[1])
  for(const [name,[,,,large]] of Object.entries(pictures))if(large)await stat(new URL(`public/science/large/${name}.avif`,root))
  for(const [key,image] of startScience){
    assert.ok(rows.some(row=>row[0]+' '+row[1]===key),key)
    await stat(new URL(`public/science/${image}.webp`,root))
  }
})
test('the periods hold every entry and the timeline never runs backwards',()=>{
  for(const [year] of rows)assert.equal(periods.filter(([from,to])=>year>=from&&year<=to).length,1,String(year))
  const places=rows.map(([year])=>placeOf(year))
  assert.ok(places.every((x,i)=>x>=0&&x<=1&&(!i||x>=places[i-1])))
})
test('addresses and search choose entries',()=>{
  assert.equal(sectionOf('#science?culture=greek'),'science')
  assert.deepEqual(filtersOf('#science?culture=greek&field=none',rows),{field:'',culture:'greek',path:'',entry:null})
  assert.equal(filtersOf('#science?entry='+encodeURIComponent('-100 Antikythera mechanism'),rows).entry[1],'Antikythera mechanism')
  assert.equal(filtersOf('#science?path=light',rows,paths).path,'light')
  assert.ok(matching(rows,{culture:'greek'}).every(row=>row[3]==='greek'))
  assert.ok(matching(rows,{words:'durer'}).some(row=>row[1].startsWith('Dürer')))
  assert.equal(matching(rows,{words:'xyzzy'}).length,0)
})
test('paths, follow-ups and large entries name entries that exist',async()=>{
  const known=new Set(rows.map(row=>row[0]+' '+row[1])),followed=await read('science/followed')
  assert.equal(new Set(paths.map(([id])=>id)).size,paths.length)
  for(const [id,field,,,,,steps] of paths){
    assert.ok(fields.some(own=>own.id===field)&&steps.length>4,id)
    for(const [i,[year,name,en,de]] of steps.entries())assert.ok(known.has(year+' '+name)&&en&&de&&(!i||year>=steps[i-1][0]),id+': '+name)
  }
  for(const [name,texts] of Object.entries(followed))assert.ok(known.has(name)&&texts.length===2,name)
  leads.forEach((name,i)=>assert.ok(rows.some(row=>row[1]===name&&row[0]>=periods[i][0]&&row[0]<=periods[i][1]),name))
})
test('every field has a colour of its own, the same on the start page',()=>{
  assert.equal(new Set(fields.map(({colour})=>colour)).size,fields.length)
  assert.deepEqual(startFields,fields.map(({id,name,colour})=>[id,...name,colour.match(/#\w+/g)[1]]))
})
test('every experiment belongs to entries, has a still and can be loaded',async()=>{
  const known=new Map(rows.map(row=>[row[0]+' '+row[1],row]))
  assert.equal(new Set(labs.map(({id})=>id)).size,labs.length)
  for(const lab of labs){
    for(const entry of lab.entries)assert.ok(known.has(entry),entry)
    assert.equal(labOf(lab.entries[0]),lab,lab.id+' shares its first entry')
    assert.equal(known.get(lab.entries[0])[2],lab.field,lab.id)
    assert.ok(lab.title.length===2&&lab.ask.length===2,lab.id)
    await stat(new URL(`public/science/labs/${lab.id}.webp`,root))
  }
  for(const {id} of fields)assert.ok(labsIn(id).length>1,id)
  assert.equal(filtersOf('#science?lab=gears',rows).entry[1],'Antikythera mechanism')
})
test('what was measured names entries, in both languages, with formulas that can be drawn',async()=>{
  const known=new Set(rows.map(row=>row[0]+' '+row[1])),measured=await read('science/measured')
  for(const [name,{ask,how,found,formula,value}] of Object.entries(measured)){
    assert.ok(known.has(name),name)
    for(const pair of [ask,how,found])assert.ok(pair.length===2&&pair.every(Boolean),name)
    if(formula){assert.ok(parsed(formula[0]),name);assert.equal(!formula[1],!formula[2],name)}
    if(value){assert.ok(value[0]&&value[1],name);assert.equal(!value[2],!value[3],name)}
  }
  assert.deepEqual(parsed('a=\\frac{b_1}{2}'),['mrow',['mi','a'],['mo','='],['mfrac',['msub',['mi','b'],['mn','1']],['mn','2']]])
  assert.throws(()=>parsed('\\frac{a}{b'))
})
