import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile,readdir} from 'node:fs/promises'
import {forest,joined} from './lineageData.js'
import {startLineages} from './startLineages.js'

const root=new URL('../public/',import.meta.url)
const read=async file=>JSON.parse(await readFile(new URL(file,root),'utf8'))
const names=(await readdir(new URL('lineages/',root))).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5)).filter(name=>name!=='rome-consuls') // which only adds to rome
const year=date=>Number(date.match(/^~?(-?\d+)/)[1])

test('people of the lineages: families, texts, pictures and events lead somewhere',async()=>{
  const {pages}=await read('history/manifest.json')
  const archive=new Set((await Promise.all(pages.map((_,i)=>read(`history/index-${i}.json`)))).flat().map(row=>row[0]+' '+row[9]))
  for(const name of names){
    const {title,lead,offices,groups,people}=await read(`lineages/${name}.json`)
    const both=text=>assert.ok(text.length===2&&text.every(Boolean),name+' '+text)
    const byKey=new Map(people.map(p=>[p.key,p]))
    assert.equal(byKey.size,people.length)
    for(const text of [title,lead,...Object.values(offices),...groups.map(g=>g.name)])both(text)
    for(const p of people){
      const who=name+' '+p.key
      both(p.name)
      if(p.text)both(p.text)
      assert.ok(groups.some(g=>g.id===p.group),who)
      for(const other of [p.father,p.mother,p.adopted,...p.partners||[]])assert.ok(other===undefined||byKey.has(other),who+' '+other)
      for(const other of p.partners||[])assert.ok(byKey.get(other).partners.includes(p.key),who+' '+other)
      for(const [office,first,last] of p.terms||[])assert.ok(offices[office]&&year(first)<=year(last),who)
      if(p.born&&p.died)assert.ok(year(p.born[0])<=year(p.died[0]),who)
      for(const [when,event] of p.events||[])assert.ok(archive.has(when+' '+event),`${who}: ${when} ${event}`)
      if(p.group!=='-')assert.ok(p.text&&(p.sources||p.wd)&&(p.picture||p.nopicture),who)
      if(!p.picture)continue
      both(p.picture.caption)
      assert.match(p.picture.licence,/^(Public domain|CC0|No restrictions|CC BY(-SA)? [\d.]+.*)$/,who)
      assert.ok(p.picture.author||!p.picture.licence.startsWith('CC BY'),who)
      for(const end of ['','-s'])await access(new URL(`lineages/${name}/${p.key}${end}.webp`,root))
    }
  }
})
test('every shogun is there, one after the other',async()=>{
  const {people}=await read('lineages/shoguns.json')
  const count=group=>people.filter(p=>p.group===group&&p.terms).length
  assert.deepEqual(['kamakura','ashikaga','tokugawa'].map(count),[9,15,15])
  for(const group of ['kamakura','ashikaga','tokugawa']){
    const terms=people.filter(p=>p.group===group).flatMap(p=>p.terms).sort((a,b)=>year(a[1])-year(b[1]))
    for(const [i,term] of terms.slice(1).entries())assert.ok(year(terms[i][2])<=year(term[1]),group+' '+term)
  }
})

test('a consul or a reason for every year from 509 BCE to 541 CE',async()=>{
  const rome=(await read('lineages/rome.json')).people,{people,years,notes}=await read('lineages/rome-consuls.json')
  const own=new Set(people.map(p=>p.key)),known=new Map([...rome,...people].map(p=>[p.key,p]))
  assert.equal(known.size,rome.length+people.length)
  assert.deepEqual(years.map(([y])=>y),Array.from({length:1050},(_,i)=>i<509?i-509:i-508))
  const named=new Set()
  for(const [y,first,second=[],note] of years){
    assert.ok(first.length===2||notes[note]?.every(Boolean),String(y))
    for(const key of [...first,...second]){assert.ok(known.has(key),y+' '+key);named.add(key)}
    assert.equal(new Set([...first,...second]).size,first.length+second.length,String(y))
  }
  const fathers=new Set([...known.values()].map(p=>p.father))
  for(const p of people){
    assert.ok(named.has(p.key)||fathers.has(p.key),p.key)
    assert.ok(p.name.length===2&&p.name.every(Boolean),p.key)
    assert.ok(!p.father||known.has(p.father),p.key)
    if(!p.picture)continue
    assert.ok(p.picture.caption.every(Boolean)&&(p.picture.author||!p.picture.licence.startsWith('CC BY')),p.key)
    for(const end of ['','-s'])await access(new URL(`lineages/rome-consuls/${p.key}${end}.webp`,root))
  }
  for(const key of ['q1541','q2253','caesar','augustus','q546433'])assert.ok(named.has(key),key)
  assert.ok(own.size>2000)
})
test('trees joined by marriages hold everybody once, below somebody named before',async()=>{
  for(const name of names){
    const people=new Map((await read(`lineages/${name}.json`)).people.map(p=>[p.key,Object.assign(p,{ruler:Boolean(p.terms)&&p.group!=='-'})]))
    const rulers=[...people.values()].filter(p=>p.ruler).map(p=>p.key),{trees,alone}=joined(people,forest(people,new Set(rulers))),seen=new Set(alone)
    for(const rows of trees)for(const [i,[key,parent]] of rows.entries()){
      assert.ok(!seen.has(key),key)
      assert.ok(i?seen.has(parent):!parent,key)
      seen.add(key)
    }
    assert.ok(rulers.every(key=>seen.has(key)),name)
    if(name==='rome')assert.ok(trees[0].some(([key,parent,kind])=>key==='claudius'&&parent==='agrippinaminor'&&kind===3))
  }
})
test('the start page shows people and pictures that exist',async()=>{
  for(const {file:name,cut,people} of startLineages){
    const known=new Set((await read(`lineages/${name}.json`)).people.map(p=>p.key))
    for(const [key] of people){assert.ok(known.has(key),key);await access(new URL(`lineages/${cut?`cut/${cut.includes(key)?'start':name}/${key}`:`${name}/${key}-s`}.webp`,root))}
  }
})
