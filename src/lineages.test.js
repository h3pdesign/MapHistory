import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile,readdir} from 'node:fs/promises'
import {startLineages} from './startLineages.js'

const root=new URL('../public/',import.meta.url)
const read=async file=>JSON.parse(await readFile(new URL(file,root),'utf8'))
const names=(await readdir(new URL('lineages/',root))).filter(f=>f.endsWith('.json')).map(f=>f.slice(0,-5))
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
      if(p.group!=='-')assert.ok(p.text&&p.sources&&(p.picture||p.nopicture),who)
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
test('the start page shows rulers with a picture and the years of the data',async()=>{
  for(const {file,people:shown} of startLineages.filter(l=>names.includes(l.file))){
    const {people}=await read(`lineages/${file}.json`)
    for(const [key,,,when] of shown){
      const p=people.find(one=>one.key===key)
      assert.ok(p?.picture,key)
      if(file==='shoguns')assert.equal(when,p.terms[0].slice(1).map(year).join('–'),key)
    }
  }
})
