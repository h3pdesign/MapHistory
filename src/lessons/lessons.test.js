import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {course,lessons,loadLesson,periods} from './index.js'
import {mixed,squares} from './sheet.js'
import {cityOf,sectionOf} from '../links.js'
import {castles3d} from '../castles/index.js'
import {halls as castleHalls} from '../castles/halls.js'
import {stories} from '../stories/index.js'
import {exhibits} from '../exhibits.js'
import {engines} from '../engines/list.js'
import {trainModels} from '../trains/data.js'

const file=name=>new URL('../../public/'+name,import.meta.url)
const all=await Promise.all(lessons.map(async l=>({...l,data:await loadLesson(l)})))
const events=new Set()
for(const name of (await readdir(file('history'))).filter(f=>f.startsWith('index-')))for(const row of JSON.parse(await readFile(file('history/'+name))))events.add(row[0]+' '+row[9])

// Every text stands there in both languages.
function pairs(value,at){
  if(!Array.isArray(value)||!value.every(v=>typeof v==='string'))return Object.values(value??{}).forEach(v=>typeof v==='object'&&pairs(v,at))
  assert.ok(value.length===2&&value.every(s=>s.trim()),at+': '+value)
}
test('every lesson is complete in both languages',async()=>{
  assert.equal(course.reduce((sum,[minutes])=>sum+minutes,0),45)
  const codes=JSON.parse(await readFile(new URL('codes.json',import.meta.url)))
  for(const {id,period,image,data,...rest} of all){
    assert.ok(periods.some(p=>p.id===period),id)
    pairs({...rest,years:0,ages:0},id)
    pairs(data,id)
    assert.ok(data.goals.length===3&&data.story.length===3&&data.words.length>3&&data.look.length>2&&data.tasks.length>3,id)
    for(const task of data.tasks){
      assert.ok(task.kind==='match'||task.kind==='truth'||task.ask,id)
      if(task.kind==='open')assert.ok(task.lines&&task.answer,id)
      if(task.picture)assert.match(task.ask[0],/picture|globe|statue|mill|plan|woodcut|men |David|painter/i,id)
    }
    await Promise.all([image,data.picture.file].map(f=>stat(file(f))))
    assert.ok(codes[id],id+' needs scripts/lesson-codes.py')
    assert.match(squares(...codes[id]),/^M0 0h7/)
  }
})
test('the rows of an order task are in order, and the events exist',()=>{
  for(const {id,data} of all)for(const {rows} of data.tasks.filter(t=>t.kind==='order')){
    const years=rows.map(r=>r[1]).filter(w=>w!==undefined)
    for(const when of years)if(typeof when==='string')assert.ok(events.has(when),id+': '+when)
    years.map(w=>parseInt(w)).forEach((y,i,list)=>assert.ok(!i||list[i-1]<=y,id+': '+y))
  }
})
test('no sheet shows the solution',()=>{
  for(const {id,data} of all){
    for(const rows of [data.words,...data.tasks.map(t=>t.kind==='order'?t.rows:t.points).filter(Boolean)]){
      const other=mixed(rows,id)
      assert.notDeepEqual(other,rows,id)
      assert.deepEqual(new Set(other),new Set(rows))
    }
  }
})
test('every station exists',async()=>{
  const folder=new URL('../maps/',import.meta.url),maps=(await Promise.all((await readdir(folder)).map(f=>readFile(new URL(f,folder),'utf8')))).join('')
  const sources={egypt:'countries/egypt',antiquity:'countries/antiquity',germany:'countries/germany',worldwars:'worldWars',slavetrade:'slaveTradeMuseum'},texts={}
  for(const [id,path] of Object.entries(sources)){
    const at=new URL('../'+path+'/',import.meta.url)
    texts[id]=(await Promise.all((await readdir(at)).filter(f=>f.endsWith('.js')&&!f.endsWith('.test.js')).map(f=>readFile(new URL(f,at),'utf8')))).join('')
  }
  for(const {id,data} of all)for(const {to,flat} of data.look)for(const link of [to,flat].filter(Boolean)){
    const query=new URLSearchParams(link.split('?')[1]),at=id+': '+link,section=sectionOf(link)
    assert.ok(section,at)
    if(texts[section]){for(const key of ['hall','piece'])if(query.has(key))assert.ok(texts[section].includes(`'${query.get(key)}'`),at)}
    else if(section==='castles')assert.ok(castles3d.some(c=>c.id===query.get('castle'))||query.get('hall')==='parts'||castleHalls.some(h=>h.id===query.get('hall')),at)
    else if(section==='story')assert.ok(stories.some(s=>s.id===query.get('id')),at)
    else if(section==='ships')assert.ok(trainModels.some(m=>m.id===query.get('ship')),at)
    else if(query.has('event'))assert.ok(events.has(query.get('event')),at)
    else if(query.has('inventions'))assert.ok(Object.hasOwn(exhibits,query.get('inventions')),at)
    else if(query.has('specials'))assert.ok(engines.some(e=>e.id===query.get('specials')),at)
    else if(query.has('area'))assert.ok(maps.includes(`area:{id:'${query.get('area')}'`),at)
    else assert.ok(cityOf(link)||['aufklaerung','rulers'].includes(section),at)
  }
})
