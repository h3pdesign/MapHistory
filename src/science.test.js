import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {sectionOf} from './links.js'
import {startScience} from './startScience.js'
import {labOf,labs,labsIn} from './scienceLabs.js'
import {exhibits,exhibitsIn} from './exhibits/list.js'
import {benches} from './workshop/list.js'
import {expected,ratio} from './workshop/heredity.js'
import {arrival} from './workshop/earthquakes.js'
import {weigh} from './workshop/minerals.js'
import {absolute,apparent,cepheid} from './workshop/stars.js'
import orbits,{sky} from './workshop/orbits.js'
import {columnsOf,fit,readSetup,ticks,writeSetup} from './workshop/notebook.js'
import {parsed} from './formula.js'
import {museums} from './museums.js'
import {cultures,fields,filtersOf,halls,leads,matching,ofAtoms,periods,placeOf,within} from './scienceData.js'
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
test('every cut-out and frame of the science section has its files, and every culture a hall',async()=>{
  const {wings}=await import('./scienceWings.js')
  for(const row of rows)if(row[20]){
    const [kind,wide,high,path,large]=row[20],name=(row[4]||'').slice(8,-5)
    assert.ok('cfsgm'.includes(kind)&&wide>0&&high>0,row[1])
    if(kind==='m')await stat(new URL('public/'+path,root))
    else if(kind==='c'||kind==='g')for(const file of [`cut/${name}.webp`,large&&`cut/large/${name}.avif`])if(file)await stat(new URL('public/science/'+file,root))
  }
  assert.deepEqual(Object.keys(wings).sort(),cultures.map(({id})=>id).sort())
  for(const {id,text} of cultures){
    assert.ok(text?.length===2,id)
    for(const [museum] of wings[id].ways)await stat(new URL('public/start/'+(museums.find(own=>own.id===museum)?.image.slice(6)||museum+'.webp'),root))
    const {piece}=wings[id],own=rows.filter(row=>row[3]===id)
    if(typeof piece==='string'&&piece.endsWith('.webp'))await stat(new URL('public/'+piece,root))
    else assert.ok(own.some(row=>typeof piece==='string'?row[1]===piece:piece.test(row[1])),id)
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
test('every field has a colour of its own',()=>{
  assert.equal(new Set(fields.map(({colour})=>colour)).size,fields.length)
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
  for(const {id} of halls)assert.ok(labsIn(id).length>1,id)
  // The section on atoms has the entries of its experiments, and each of the others it names exists
  const atoms=rows.filter(row=>within(row,'atoms'))
  for(const lab of labsIn('atoms'))for(const entry of lab.entries)assert.ok(atoms.includes(known.get(entry)),entry)
  for(const entry of ofAtoms)assert.ok(known.has(entry),entry)
  assert.ok(atoms.length>40&&matching(rows,{field:'atoms'}).length===atoms.length)
  assert.equal(filtersOf('#science?field=atoms',rows).field,'atoms')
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
test('every bench of the open lab has known experiments that can be built, saved and opened again',async()=>{
  const known=new Set(rows.map(row=>row[0]+' '+row[1]))
  for(const {id,name,text,field,load} of benches){
    const bench=(await load()).default
    assert.equal(bench.id,id)
    assert.ok(name.length===2&&text.length===2&&fields.some(own=>own.id===field),id)
    await stat(new URL(`public/science/labs/bench-${id}.webp`,root))
    for(const [type,tool] of Object.entries(bench.tools))for(const {k,name:own} of tool.props)assert.ok(k in tool.base&&own.length===2,id+' '+type+' '+k)
    assert.equal(new Set(bench.presets.map(preset=>preset.id)).size,bench.presets.length)
    for(const preset of bench.presets){
      const where=id+' '+preset.id,parts=preset.parts.map(p=>({a:0,...bench.tools[p.t].base,...p})),env={...Object.fromEntries(bench.env.map(({k,value})=>[k,value])),...preset.env}
      assert.ok(!preset.entry||known.has(preset.entry),where+': '+preset.entry)
      for(const pair of [preset.name,preset.who,preset.text,...preset.tasks])assert.ok(pair.length===2&&pair.every(Boolean),where)
      // A link holds the same setup, and what cannot be is kept out of it
      const again=readSetup(bench,writeSetup(bench,{parts,env})),first=writeSetup(bench,again)
      assert.equal(again.parts.length,preset.parts.length,where)
      assert.equal(writeSetup(bench,readSetup(bench,first)),first,where)
      const from=bench.simulate(structuredClone({parts,env})),to=bench.simulate(again),close=(a,b)=>Number.isFinite(a)?Math.abs(a-b)<=1e-3*Math.max(1,Math.abs(a)):Object.is(a,b)
      for(let i=0;i<90;i++){from.step?.(1/60);to.step?.(1/60)}
      for(const [i,{id:own,value}] of from.values(0).entries())assert.ok(close(value,to.values(0)[i].value),`${where} ${own}: ${value}, ${to.values(0)[i].value}`)
    }
  }
  const bench=(await benches[0].load()).default
  assert.equal(readSetup(bench,'nothing'),null)
  assert.deepEqual(readSetup(bench,'[[["lens",{"x":9999,"y":"<b>"}],["constructor",{}]],{}]').parts.map(({t,x,y})=>[t,x,y]),[['lens',bench.world[0],bench.world[1]/2]])
})
test('planets, earthquakes and peas keep to measured values',()=>{
  const {parts}=orbits.presets.find(({id})=>id==='planets'),it=sky({parts:parts.map(p=>({a:0,...orbits.tools[p.t].base,...p})),env:{view:'inner'}})
  for(let i=0;i<60*18;i++)it.step(it.view.pace/60)
  // Years of the planets, and travel times of the United States Geological Survey for an earthquake 33 km deep
  for(const [i,year] of [[1,.2408],[2,.6152],[3,1],[4,1.8809]])assert.ok(Math.abs(it.round(it.bodies[i])/it.view.time[0]-year)<.002,i+'')
  for(const [degrees,p,gap] of [[10,141.3,111.9],[30,365.5,296.6],[60,603.2,490.9]]){const first=arrival('real','p',33,degrees).t;assert.ok(Math.abs(first-p)<3&&Math.abs(arrival('real','s',33,degrees).t-first-gap)<2,degrees+'')}
  assert.equal(arrival('real','p',33,107),null)
  assert.equal(arrival('real','s',33,120),null)
  const pea={t:'pea',R:1,Y:1,P:2,T:2},sweet={t:'sweet',F:1,L:1,phase:'joined'}
  assert.deepEqual(ratio(expected(pea,pea,['R','Y'],.5)),[9,3,3,1])
  assert.deepEqual(ratio(expected(sweet,sweet,['F','L'],.5)),[9,3,3,1])
  assert.deepEqual(ratio(expected(sweet,sweet,['F','L'],0)),[3,1])
  // Magnitudes of Sirius, Vega and Rigel (Chandra X-ray Center), and of Delta Cephei
  for(const [t,r,M] of [[9940,1.71,1.8],[9600,2.5,.6],[12100,79,-6.7]])assert.ok(Math.abs(absolute(t,r)-M)<.7,t+': '+absolute(t,r))
  assert.ok(Math.abs(apparent(cepheid(5.366),273)-3.9)<.2)
  // The crown and the gold weigh the same, but not in water
  const gold=weigh({what:'gold',size:51.8}),crown=weigh({what:'crown',size:64.8})
  assert.ok(Math.abs(gold.air-crown.air)<1&&gold.water-crown.water>12)
})
test('readings make a table, and curves through them are found',()=>{
  const line=fit('line',[[1,5],[2,7],[4,11]]),square=fit('square',[[1,3],[2,12],[3,27]])
  assert.ok(Math.abs(line.a-2)<1e-9&&Math.abs(line.b-3)<1e-9&&line.r2>.9999)
  assert.ok(Math.abs(square.a-3)<1e-9)
  assert.equal(fit('line',[[1,1],[1,2]]),null)
  assert.deepEqual(ticks(0,10).all,[0,2,4,6,8,10])
  const row=(length,mass)=>({length:{kind:'set',value:length},mass:{kind:'set',value:mass},time:{kind:'read',value:length*2}})
  assert.deepEqual(columnsOf([row(1,5),row(2,5)]),['length','time'])
})

test('every exhibit stands in a hall, belongs to an entry and can be opened',async()=>{
  const {rows}=JSON.parse(await readFile(new URL('../public/science/science.json',import.meta.url),'utf8')),known=new Set(rows.map(row=>row[0]+' '+row[1]))
  for(const {id} of halls)assert.ok(exhibitsIn(id).length>=3,id)
  assert.equal(new Set(exhibits.map(({id})=>id)).size,exhibits.length)
  for(const {id,hall,entry,title,hint,load} of exhibits){
    assert.ok(halls.some(own=>own.id===hall)&&known.has(entry),id)
    for(const pair of [title,hint])assert.ok(pair.length===2&&pair.every(Boolean),id)
    assert.equal(typeof (await load())[id],'function',id)
  }
})

test('every astronomer has texts, places on a map, known events, instruments and friends',async()=>{
  const read=async name=>JSON.parse(await readFile(new URL('../public/science/'+name,import.meta.url),'utf8'))
  const {licences,people}=await read('astronomers.json'),maps=await read('astronomers-maps.json'),{rows}=await read('science.json'),known=new Set(rows.map(row=>row[0]+' '+row[1])),ids=new Set(people.map(([id])=>id))
  const portraits=new Set(await readdir(new URL('../public/science/people/',import.meta.url)))
  assert.equal(ids.size,people.length)
  assert.equal(portraits.size,people.filter(person=>person.at(-1)).length)
  for(const person of people){
    const [id,,,,,room]=person,[places,events,instruments,others,sources,portrait]=person.slice(-6)
    assert.ok(room>=1&&room<=6&&person.slice(7,11).every(Boolean)&&places.length&&sources.length,id)
    assert.equal(maps[id][1].length,places.length,id)
    for(const [year,title,,,entry] of events)assert.ok(!entry||known.has(year+' '+title),`${id}: ${year} ${title}`)
    for(const lab of instruments)assert.ok(labs.some(own=>own.id===lab),`${id}: ${lab}`)
    for(const [other] of others)assert.ok(ids.has(other),`${id}: ${other}`)
    if(portrait)assert.ok(portraits.has(id+'.webp')&&licences[portrait[2]],id)
  }
})
