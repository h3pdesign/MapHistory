import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {sectionOf} from './links.js'
import {startScience} from './startScience.js'
import {cultures,fields,filtersOf,matching,periods,placeOf} from './scienceData.js'
const root=new URL('../',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL('public/'+name+'.json',root)))
const {rows}=await read('science/science'),{pictures,licences}=await read('science/pictures')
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
  assert.deepEqual(filtersOf('#science?culture=greek&field=none',rows),{field:'',culture:'greek',entry:null})
  assert.equal(filtersOf('#science?entry='+encodeURIComponent('-100 Antikythera mechanism'),rows).entry[1],'Antikythera mechanism')
  assert.ok(matching(rows,{culture:'greek'}).every(row=>row[3]==='greek'))
  assert.ok(matching(rows,{words:'durer'}).some(row=>row[1].startsWith('Dürer')))
  assert.equal(matching(rows,{words:'xyzzy'}).length,0)
})
