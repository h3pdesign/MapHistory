import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {sectionOf} from './links.js'
import {startWars} from './startWars.js'
import {themes,toll} from './worldWarsData.js'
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
  const cards=[...themes.flatMap(({cards})=>cards.map(([href,image])=>[href,image])),...startWars]
  for(const [href,image] of cards){
    const query=new URLSearchParams(href.split('?')[1])
    // The comparison of the navies is a page of its own, and its card waits until it is there.
    if(href!=='#navies')assert.ok(sectionOf(href),href)
    if(query.has('area'))assert.ok(areas.has(query.get('area')),href)
    if(query.has('event'))assert.ok(titles.has(query.get('event')),href)
    if(image)await stat(new URL('public/'+image,root))
  }
  for(const {soldiers,civilians} of toll)assert.ok(Number.isInteger(soldiers+civilians))
})
