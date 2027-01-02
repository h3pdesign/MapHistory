import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {halls,items} from './spaceflight/halls.js'
import {shown} from './spaceflight/models/index.js'
import {row} from './spaceflight/row.js'
import {sources} from './spaceflight/sources.js'
import {fuels,goals,reach,reached} from './spaceflight/rocket.js'
import {begin,drift,push} from './spaceflight/docking.js'
import {links} from './links.js'

const pair=(words,from)=>assert.ok(words?.length===2&&words.every(s=>typeof s==='string'&&s.trim()),from)
const there=path=>existsSync(new URL('../public/'+path,import.meta.url))
test('every exhibit stands in one hall, with all texts in two languages and a model or a portrait',()=>{
  const ids=items.map(x=>x.id)
  assert.equal(new Set(ids).size,ids.length)
  assert.deepEqual(halls.flatMap(h=>h.items).sort(),[...ids].sort())
  assert.deepEqual([...shown].sort(),items.filter(x=>!x.person).map(x=>x.id).sort())
  for(const h of halls)for(const key of ['title','dates','text'])pair(h[key],h.id+' '+key)
  for(const x of items){
    for(const key of ['name','when','who','intro','text'])pair(x[key],x.id+' '+key)
    x.big.forEach(words=>pair(words,x.id+' big'))
    assert.ok(there(x.id==='gagarin'?'expeditions/cut/gagarin.webp':`spaceflight/${x.person?'people/':''}${x.id}.webp`),x.id)
    for(const [href,name] of x.links){
      pair(name,x.id)
      const page=href.slice(1).split('?')[0]
      assert.ok(links[page]||page.endsWith('-3d'),href)
    }
  }
  for(const {id} of row)assert.ok(there(`spaceflight/row-${id}.webp`),id)
})
test('every exhibit names its sources, and every source is used',()=>{
  const cited=[...halls,...items].flatMap(x=>x.from??[])
  for(const x of items)assert.ok(x.from.length,x.id)
  for(const id of cited)assert.ok(sources.has(id),id)
  assert.deepEqual([...sources.keys()].filter(id=>!cited.includes(id)),[])
  for(const {url} of sources.values())assert.ok(url.startsWith('https://')&&!url.includes('wikipedia'),url)
})
test('the rocket teaches what its text says: one stage never reaches orbit, three reach the Moon',()=>{
  const [orbit,moon]=['orbit','moon'].map(id=>goals.find(g=>g.id===id))
  for(const fuel of fuels)assert.ok(reach({payload:.1,stages:1,...fuel})<orbit.need,fuel.id)
  assert.equal(reached(reach({payload:1,stages:3,...fuels[1]})),moon)
  assert.equal(reached(1),undefined)
})
test('a ship docks when it is slow and in the middle, and not otherwise',()=>{
  const fly=s=>{while(!s.end)s=drift(s,.05);return s.end}
  const middle={...begin(),x:0,y:0}
  assert.equal(fly({...middle,vz:.3}),'docked')
  assert.equal(fly({...middle,vz:.5}),'fast')
  assert.equal(fly(begin()),'off')
  assert.equal(fly({...middle,vz:-.3}),'lost')
  assert.equal(push({...begin(),fuel:0},'left').pushes,0)
  assert.ok(push(begin(),'back').vz<begin().vz)
})
test('the page sizes what it shows with the slider of the museums',()=>{
  assert.match(readFileSync(new URL('./spaceflight.css',import.meta.url),'utf8'),/var\(--show\)/)
})
