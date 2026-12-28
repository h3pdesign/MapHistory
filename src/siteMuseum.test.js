import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {castles3d} from './castles/index.js'
import {cities,stands} from './plans.js'
import {museums} from './museums.js'
import {extent,metric,sheet} from './siteMuseum/drawing.js'
import {halls,sites} from './siteMuseum/halls.js'
import {sites as rows} from './siteMuseum/sites.js'

const file=path=>new URL('../public/'+path,import.meta.url),pair=(words,from)=>assert.ok(words?.length===2&&words.every(s=>typeof s==='string'&&s.trim()),from)
test('every site hangs in one hall, with texts in two languages, a ground plan and its picture',()=>{
  assert.equal(rows.length,sites.size)
  for(const {id,hall,land,about,plan} of sites.values()){
    assert.ok(plan&&halls.some(h=>h.id===hall),id);pair(land,id);pair(about,id)
    assert.ok(existsSync(file(`plans/${id}.json`))&&existsSync(file(`sites/${id}.webp`)),`${id}: node scripts/site-plans.mjs ${id}`)
  }
  assert.equal(readdirSync(file('sites')).length,sites.size)
  for(const h of halls){pair(h.title,h.id);pair(h.dates,h.id);pair(h.text,h.id);assert.ok(h.sites.length+h.models.length,h.id+' is empty')}
  // The start page names their number.
  for(const text of museums.find(m=>m.id==='sites').text)assert.ok(text.includes(String(sites.size)))
})
test('ancient sites in 3D and with a plan have a place in the museum',()=>{
  const shown=halls.flatMap(h=>h.models.map(c=>c.id))
  assert.equal(new Set(shown).size,shown.length)
  for(const list of ['egypt','vikings','maya','inca','monasteries','churches','forts'])for(const c of castles3d.filter(c=>c.list===list))assert.ok(shown.includes(c.id),c.id)
  // A new plan in one of these regions needs a line in src/siteMuseum/sites.js.
  for(const c of cities.filter(c=>c.region==='sites'))assert.ok(sites.has(c.id),c.id)
})
test('a sheet draws what stood in its year, in metres',()=>{
  const {plan}=sites.get('giza'),parts=metric({...JSON.parse(readFileSync(file('plans/giza.json'),'utf8')),view:plan.view}),box=extent(parts.filter(p=>stands(p.row,plan.usual)),plan.view[2])
  assert.ok(box[2]-box[0]>1000&&box[2]-box[0]<5000)
  const early=sheet(parts,{box,year:-2550,live:true}),late=sheet(parts,{box,year:plan.usual,live:true}),named=svg=>svg.split('data-part=').length
  assert.ok(named(late)>named(early))
  assert.ok(!/NaN|undefined|Infinity/.test(late))
})
