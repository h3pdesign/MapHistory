import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {sectionOf} from './links.js'
import {startWars} from './startWars.js'
import {themes,toll} from './worldWarsData.js'
import {battles} from './battles/index.js'
import {planeModels} from './airRegister.js'
import {landModels} from './land/register.js'
import {halls,pieces} from './worldWars/halls.js'
import {works} from './worldWars/works.js'
const root=new URL('../',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL('public/'+name+'.json',root)))
const titles=new Map
for(const file of await readdir(new URL('public/history/',root)))if(/^index-\d+\.json$/.test(file))
  for(const row of await read('history/'+file.slice(0,-5)))titles.set(row[0]+' '+row[9],[row[9],row[10]])

test('the overview of the World Wars has the texts and events of both themes',async()=>{
  const introductions=await read('history/introductions'),wars=await read('worldwars/overview')
  assert.deepEqual(wars,['1','2'].map(area=>{
    const {text,chapters}=introductions[area]
    return {text,chapters:chapters.map(c=>({...c,events:c.events.map(key=>[key,...titles.get(key)||[]])}))}
  }),'Run python3 scripts/worldwars_overview.py')
})
test('the cards of the World Wars lead to themes, events and battles that exist',async()=>{
  const areas=new Set(await Promise.all((await readdir(new URL('src/maps/',root))).map(async file=>(await import('./maps/'+file)).default.area?.id)))
  const cards=[...themes.flatMap(({cards})=>cards.map(([href,image])=>[href,image])),...halls.flatMap(h=>h.doors.filter(Array.isArray)),...startWars]
  for(const [href,image] of cards){
    const query=new URLSearchParams(href.split('?')[1])
    assert.ok(sectionOf(href),href)
    if(query.has('area'))assert.ok(areas.has(query.get('area')),href)
    if(query.has('event'))assert.ok(titles.has(query.get('event')),href)
    if(image)await stat(new URL('public/'+image,root))
  }
  for(const {soldiers,civilians} of toll)assert.ok(Number.isInteger(soldiers+civilians))
})
test('every theme of the World Wars has its place in one hall of the museum',()=>{
  const doors=halls.flatMap(h=>h.doors.filter(d=>typeof d==='string'))
  assert.deepEqual([...doors].sort(),themes.flatMap(row=>row.cards.map(([href])=>href)).sort())
})
test('every picture hangs once in the museum of the World Wars, is free, has its files and texts in two languages, and its event exists',async()=>{
  const pictures=JSON.parse(await readFile(new URL('src/worldWars/pictures.json',root))),hung=halls.flatMap(h=>h.hang)
  assert.equal(new Set(hung).size,hung.length)
  assert.deepEqual([...pieces.keys()].sort(),works.map(w=>w.id).sort())
  assert.deepEqual(Object.keys(pictures).sort(),works.map(w=>w.id).sort())
  for(const {id,name,text,year,event} of works){
    assert.ok(year&&[name,text].every(pair=>pair.length===2&&pair.every(s=>s?.length>1)),id)
    if(event)assert.ok(titles.has(event),id+' leads to '+event)
    const [w,h,file,,licence]=pictures[id]
    assert.ok(w>0&&h>0&&file&&/^(Public domain|CC0|CC BY)/.test(licence),id)
    await stat(new URL(`public/worldwars/museum/${id}.webp`,root))
    // page.js takes the large file for every picture that is not small.
    if(w>460||h>560)await stat(new URL(`public/worldwars/museum/large/${id}.avif`,root))
  }
})
test('what stands in the halls of the World Wars exists, and no weapons stand in the halls of the victims',()=>{
  for(const {id,title,text,stand,course} of halls){
    assert.ok(title.length===2&&(course!==undefined||text.length===2&&text.every(s=>s.length>1)),id)
    for(const ref of stand){
      const [kind,own]=ref.split(':')
      assert.ok({battle:()=>battles.some(b=>b.id===own),unit:()=>landModels.some(m=>m.id===own),plane:()=>planeModels.some(p=>p.id==='air-'+own)}[kind](),ref)
    }
  }
  for(const id of ['armenians','crimes','holocaust','dead','memory'])assert.equal(halls.find(h=>h.id===id).stand.length,0,id)
})
