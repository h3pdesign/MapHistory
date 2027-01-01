import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {halls,homes,byId,subjects} from './everyday/homes.js'
import {modelled} from './everyday/models/index.js'
import {sources} from './everyday/sources.js'
import {wages,without} from './everyday/wages.js'
import {links} from './links.js'

const pair=(words,from)=>assert.ok(words?.length===2&&words.every(s=>typeof s==='string'&&s.trim()),from)
test('every home stands in one hall, with all texts in two languages, a model and a picture',()=>{
  assert.deepEqual(halls.flatMap(h=>h.homes),homes.map(h=>h.id))
  assert.deepEqual(modelled,homes.map(h=>h.id))
  for(const h of halls)for(const key of ['title','dates','text'])pair(h[key],h.id+' '+key)
  for(const h of homes){
    for(const key of ['name','short','when','where','who','intro','made',...subjects.map(([id])=>id)])pair(h[key],h.id+' '+key)
    assert.ok(existsSync(new URL(`../public/everyday/${h.id}.webp`,import.meta.url)),h.id)
    for(const [href,name] of h.links){
      pair(name,h.id)
      const page=href.slice(1).split('?')[0]
      assert.ok(links[page]||page.endsWith('-3d'),href)
    }
  }
})
test('every home and bar names its sources, and every source is used',()=>{
  const cited=[...homes.flatMap(h=>h.from),...wages.map(row=>row[4])]
  for(const id of cited)assert.ok(sources.has(id),id)
  assert.deepEqual([...sources.keys()].filter(id=>!cited.includes(id)),[])
  for(const {url} of sources.values())assert.ok(url.startsWith('https://')&&!url.includes('wikipedia'),url)
})
test('each home has a bar in the chart or a reason why not, and the bars follow from the numbers',()=>{
  assert.deepEqual([...wages.map(row=>row[0]),...without.map(([id])=>id)].sort(),[...byId.keys()].sort())
  const bought=id=>wages.find(row=>row[0]===id)[2],near=(a,b)=>assert.ok(Math.abs(a-b)<.5,a+' and '+b)
  near(bought('egypt'),5.5*77/30)
  // Wheat at 5s 11.75d a quarter of 290.9 litres; bread at 1.8d a pound; bread at 0.85 marks a kilogram
  near(bought('england'),4.276/(71.75/290.9))
  near(bought('birmingham'),48/1.8*.4536)
  near(bought('flat1960'),2.684*8/.85)
})
test('the page sizes what it shows with the slider of the museums',()=>{
  assert.match(readFileSync(new URL('./everyday.css',import.meta.url),'utf8'),/hallFloor img\.exhibitThing\{[^}]*var\(--show\)/)
})
