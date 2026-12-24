import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {moments,storm,unpack,year} from './dybbol.js'
import {cities,yearShown} from './plans.js'
const items=unpack(JSON.parse(await readFile(new URL('../public/dybbol/siege.json',import.meta.url)))),plan=cities.find(c=>c.id==='dybbol')
const at=(moment,kind)=>items.filter(i=>i.kind===kind&&i.from<=moment&&i.to>=moment)

test('every part of the siege has a place, a moment and a card in two languages',()=>{
  const [w,s,e,n]=plan.box
  for(const {kind,from,to,shapes,about} of items){
    const what=about?.names[0]||kind
    assert.ok(from>=0&&from<=to&&to<moments.length,what)
    for(const {points} of shapes)for(let i=0;i<points.length;i+=2)assert.ok(points[i]>w&&points[i]<e&&points[i+1]>s&&points[i+1]<n,what)
    if(!about)continue
    for(const words of [about.names,about.dates,about.text])assert.ok(words.length===2&&words.every(t=>typeof t==='string')&&Boolean(words[0])===Boolean(words[1]),what)
    assert.match(about.theme.source,/^https:\/\//,what)
  }
  for(const {label,date,title,text} of moments)for(const words of [label,date,title,text])assert.ok(words.length===2&&words.every(Boolean))
})
test('the parallels come closer and six columns take six redoubts',()=>{
  const east=name=>items.find(i=>i.label[0]===name).shapes[0].centre[0]
  assert.ok(east('First parallel')<east('Second parallel')&&east('Second parallel')<east('Third parallel'))
  assert.equal(at(storm,'a').length,6)
  assert.deepEqual([storm-1,storm,storm+1,storm+2].map(m=>at(m,'q').flatMap(i=>i.shapes).length),[0,6,8,10])
  assert.equal(yearShown(plan,null),year)
})
