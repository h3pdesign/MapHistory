import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {battles} from './battles/index.js'
import {landModels} from './land/register.js'
import {event,halls,maps,pieces} from './napoleonMuseum/halls.js'
import {people} from './napoleonMuseum/people.js'
import {works} from './napoleonMuseum/works.js'
import {objects} from './napoleonMuseum/objects.js'
import {modelled} from './napoleonMuseum/models.js'
import {advance,cold,places,retreat,steps,wings} from './napoleonMuseum/minard.js'
import {chart,until} from './napoleonMuseum/march.js'
import {battles as fought} from './napoleonMuseum/battles.js'
import {marshals,ranking,rate,tally,views} from './napoleonMuseum/marshals.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8'),open=path=>existsSync(new URL('../public/'+path,import.meta.url))
const art=new Set(JSON.parse(read('../public/art/art.json')).works.map(w=>w.id))
function leads(ref,from){
  const [kind,id]=ref.split(':'),found={battle:()=>battles.some(b=>b.id===id),unit:()=>landModels.some(m=>m.id===id),piece:()=>pieces.has(id),art:()=>art.has(id)}[kind]
  assert.ok(found?.(),from+' leads to '+ref)
}
test('every person, painting and object hangs or stands once in the Napoleon museum, with texts in two languages and links that exist',()=>{
  assert.equal(halls.flatMap(h=>[...h.hang,...h.stand]).length,new Set(halls.flatMap(h=>[...h.hang,...h.stand])).size)
  assert.deepEqual([...pieces.keys()].sort(),[...people,...works,...objects,{id:'march'}].map(p=>p.id).sort())
  for(const p of [...people,...works,...objects]){
    for(const pair of [p.name,p.text,p.role||p.what||p.painter])assert.ok(pair.length===2&&pair.every(s=>s?.length>1),p.id)
    for(const ref of p.links)leads(ref,p.id)
  }
  for(const {id,title,text,hang,stand} of halls){
    assert.ok([...title,...text].every(s=>s?.length>1),id)
    for(const ref of [...hang,...stand])if(ref.includes(':'))leads(ref,id)
  }
  assert.equal(halls.find(h=>h.id==='marshals').hang.length,26)
})
test('every painting and portrait is free and has its files, every object its model and picture',()=>{
  const pictures=JSON.parse(read('./napoleonMuseum/pictures.json'))
  assert.deepEqual(Object.keys(pictures).sort(),[...people,...works].map(p=>p.id).sort())
  for(const [id,[w,h,file,,licence]] of Object.entries(pictures)){
    assert.ok(w>0&&h>0&&file&&/^(Public domain|CC0|CC BY)/.test(licence),id)
    assert.ok(open(`napoleon/museum/${id}.webp`),id)
  }
  for(const {id} of works)assert.ok(open(`napoleon/museum/large/${id}.avif`),id)
  assert.deepEqual(objects.map(o=>o.id).sort(),[...modelled].sort())
  for(const {id} of objects)assert.ok(open(`napoleon/museum/objects/${id}.webp`),id)
})
test('pieces with a place on the map lead to an event',()=>{
  const events=new Set(readdirSync(new URL('../data/',import.meta.url)).filter(f=>f.startsWith('chronology')).flatMap(f=>read('../data/'+f).split('\n')).map(row=>{const [head,en]=row.split('|');return head.replace('~','').split('/')[0].trim()+' '+en?.trim()}))
  const listed=halls.flatMap(h=>h.battles.filter(([,key])=>!key.startsWith('battle:')||leads(key,h.id)).map(([,key])=>[h.hang[0],event(key,9)]))
  assert.ok(listed.length>15)
  for(const [id,to] of [...Object.entries(maps),...listed]){
    assert.ok(pieces.has(id),id)
    const key=new URLSearchParams(to.split('?')[1]).get('event')
    assert.ok([...events].some(e=>e.startsWith(key.split(' ')[0])&&e.includes(key.slice(5)))||read('./stories/napoleon.js').includes(key),key)
  }
})
test('the temperature falls on the chart as it falls on Minard’s sheet',()=>{
  const drawn=[...chart().matchAll(/<circle class="cold" cx="[^"]+" cy="([^"]+)"/g)].map(m=>+m[1])
  assert.equal(drawn.length,cold.length)
  cold.forEach(([,r],i)=>cold.forEach(([,other],j)=>{if(r<other)assert.ok(drawn[i]>drawn[j])}))
})
test('the march on Moscow adds up as on Minard’s chart',()=>{
  // 340,000 in the middle and 82,000 on the left wing cross the Niemen, 4,000 and 6,000 come back.
  assert.equal(advance[0][2]+wings.reduce((s,w)=>s+w.out[0][2],0),steps[0].men)
  assert.equal(retreat.at(-1)[2]+wings[1].back.at(-1)[2],steps.at(-1).men)
  for(const way of [advance,retreat,...wings.flatMap(w=>[w.out,w.back])])for(let i=1;i<way.length;i++)assert.ok(way[i][3]>way[i-1][3])
  for(let i=1;i<steps.length;i++)assert.ok(steps[i].day>steps[i-1].day)
  assert.equal(until(advance,82).at(-1)[2],100000)
  assert.deepEqual(until(advance,1).at(-1).slice(0,3),[24.25,54.95,340000])
  for(const {title,text,links} of steps){assert.ok([...title,...text].every(s=>s?.length>1));for(const ref of links)leads(ref,title[0])}
  for(const [,,name] of places)assert.ok(name.every(Boolean))
})

test('every marshal has marks, both sides and battles that lead to an event or a table',()=>{
  assert.deepEqual([...marshals.keys()].sort(),[...halls.find(h=>h.id==='marshals').hang].sort())
  const events=new Set(readdirSync(new URL('../data/',import.meta.url)).filter(f=>f.startsWith('chronology')).flatMap(f=>read('../data/'+f).split('\n')).map(row=>{const [head,en]=row.split('|');return head.replace('~','').split(/[ /]/)[0]+' '+en}))
  for(const b of fought.values()){
    assert.match(b.day,/^(179|18[01])\d-\d\d(-\d\d)?$/,b.id)
    assert.ok(['won','open','lost'].includes(b.result)&&b.name.every(Boolean),b.id)
    if(b.table)leads('battle:'+b.table,b.id)
    if(b.event)assert.ok(events.has(b.event),b.event)
    if(b.source)assert.ok(b.source[0]&&URL.canParse(b.source[1]),b.id)
  }
  for(const m of marshals.values()){
    assert.ok(m.marks.length===5&&m.marks.every(n=>Number.isInteger(n)&&n>=0&&n<=10),m.id)
    assert.ok([...m.plus,...m.minus].every(Boolean),m.id)
    assert.equal(m.battles.length,new Set(m.battles.map(b=>b.id)).size,m.id+' names a battle twice')
  }
  assert.ok([...fought.keys()].every(id=>[...marshals.values()].some(m=>m.battles.some(b=>b.id===id))))
})
test('the result of a marshal follows the calculation that his page explains',()=>{
  const one=(...battles)=>({marks:[5,5,5,5,5],battles:battles.map(([role,result,odds=''])=>({role,result,odds}))})
  assert.equal(rate(one()).total,50)
  // Four undecided battles and one won: 3 points by a weight of 5.
  assert.equal(rate(one(['led','won'])).record,60)
  assert.equal(rate(one(['led','won','<'])).record,65)
  assert.equal(rate(one(['under','won'])).record,2.25/4.25*100)
  assert.equal(rate(one(['led','won'])).total,55)
  assert.equal(rate(one(['led','won']),'battles').total,60)
  assert.deepEqual(tally(one(['led','won'],['under','lost'],['with','open']),'led'),{won:1,open:0,lost:0,all:1})
  for(const view of Object.keys(views)){
    const all=ranking(view)
    assert.equal(all.length,26)
    all.forEach((m,i)=>{assert.ok(m.total>=0&&m.total<=100);if(i)assert.ok(all[i-1].total>=m.total&&all[i-1].place<=m.place)})
  }
})
