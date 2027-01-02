import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile,readdir} from 'node:fs/promises'
import {countries} from './countries/index.js'
import {inventions} from './countries/borrowed.js'
import {exhibits} from './exhibits.js'
import {cityLink,links,sectionOf} from './links.js'
import {museums} from './museums.js'
import {journeys} from './countries/myths/journeys.js'
import {battles} from './battles/index.js'
import {castles3d} from './castles/index.js'
import {landModels} from './land/register.js'
import {planeModels} from './airRegister.js'
import {startCities} from './startCities.js'
import {trainModels} from './trains/data.js'
import {byId as homes} from './everyday/homes.js'
import {walks} from './walks/index.js'
import {sites} from './siteMuseum/halls.js'
import {glyph,letters} from './stones/letters.js'
import {pieces as wars} from './worldWars/halls.js'
import {pieces as napoleon} from './napoleonMuseum/halls.js'

// These tests run over every museum in src/countries/index.js.
const root=new URL('../',import.meta.url),there=file=>access(new URL('public/'+file,root)),json=async file=>JSON.parse(await readFile(new URL(file,root)))
const events=new Set
for(const file of await readdir(new URL('public/history/',root)))if(/^index-\d+\.json$/.test(file))
  for(const row of await json('public/history/'+file))events.add(row[0]+' '+row[9])
const areas=new Set(await Promise.all((await readdir(new URL('src/maps/',root))).map(async file=>(await import('./maps/'+file)).default.area?.id)))
const art=new Set((await json('public/art/art.json')).works.map(w=>w.id)),has=list=>{const ids=new Set(list);return id=>ids.has(id)}
const borrowable={ww:id=>wars.has(id),napoleon:id=>napoleon.has(id),art:id=>art.has(id),battle:has(battles.map(b=>b.id)),unit:has(landModels.map(u=>u.id)),plane:has(planeModels.map(p=>p.id.slice(4))),castle:has(castles3d.map(c=>c.id)),ruler:id=>busts.rome[id],historian:id=>busts.historians[id],site:id=>sites.has(id),city:id=>startCities.some(([link])=>link===cityLink(id)),
  piece:id=>countries[id.split('/')[0]]&&ids.has(id),invention:id=>inventions[id]&&exhibits[inventions[id][0]]?.picture===`./inventions/models/${id}.webp`}
const busts=await json('public/lineages/cut/museum.json')
const exhibits=new Set((await Promise.all(['egypt','denmark'].map(async id=>(await countries[id].load()).default.works.map(w=>id+'/'+w.id)))).flat())
const both=pair=>Array.isArray(pair)&&pair.length===2&&pair.every(words=>typeof words==='string'&&words.length)
const own=Object.entries(countries).map(([id,{title,load}])=>({id,title,load}))
const ids=new Set((await Promise.all(own.map(async({id,load})=>(await load()).default.works.map(w=>id+'/'+w.id)))).flat())
async function leads(href,where){
  assert.ok(sectionOf(href),`${where}: ${href}`)
  const query=new URLSearchParams(href.split('?')[1])
  if(query.has('area'))assert.ok(areas.has(query.get('area')),`${where}: ${href}`)
  if(query.has('event'))assert.ok(events.has(query.get('event')),`${where}: ${href}`)
}

for(const {id,title,load} of own){
  const {default:country}=await load(),{halls,works,pictures}=country,shown=halls.flatMap(h=>[...h.hang,...h.stand])
  test(`the ${title[0]} is linked, and its halls have texts in two languages and links that exist`,async()=>{
    assert.equal(country.id,id)
    assert.equal(links[id],'#'+id)
    await there(museums.find(m=>m.id===id).image)
    // A is the whole world, for a museum without a region.
    assert.ok((country.area==='A'||areas.has(country.area))&&both(title)&&both(country.heading)&&both(country.intro))
    const names=new Set(halls.map(h=>h.id))
    assert.equal(names.size,halls.length)
    for(const [to,name] of country.ways){assert.ok(to[0]==='#'||names.has(to),to);assert.ok(both(name))}
    for(const h of halls){
      assert.ok(both(h.title)&&both(h.text)&&(typeof h.dates==='string'||both(h.dates))&&/^#[0-9a-f]{6}$/.test(h.wall),h.id)
      for(const [figure,words] of h.facts||[])assert.ok((typeof figure==='string'?/^[\d →–%]+$/.test(figure):both(figure))&&both(words),`${h.id}: ${figure}`)
      for(const [href,words,note] of h.doors||[]){assert.ok(both(words)&&both(note),href);await leads(href,h.id)}
      assert.ok(!h.area||areas.has(h.area),h.id)
      if(h.map!==undefined)await there(`countries/${id}/maps/${h.map}.webp`)
    }
  })
  test(`every exhibit of the ${title[0]} hangs once and has texts, a free picture and links that exist`,async()=>{
    assert.equal(new Set(shown).size,shown.length)
    assert.deepEqual(shown.filter(piece=>!piece.includes(':')).sort(),works.map(w=>w.id).sort())
    assert.deepEqual(Object.keys(pictures).sort(),works.map(w=>w.id).sort())
    for(const w of works){
      assert.ok((typeof w.year==='string'||both(w.year))&&both(w.name)&&both(w.text)&&(!w.unsure||both(w.unsure)),w.id)
      if(!['egypt','antiquity'].includes(id)||w.what)assert.ok(both(w.what)&&both(w.today||w.where),w.id+' needs what it is and where')
      if(w.event)assert.ok(events.has(w.event),`${w.id} leads to ${w.event}`)
      for(const [words,href] of w.links||[]){assert.ok(both(words),w.id);await leads(href,w.id)}
      for(const [name,href] of w.source||[])assert.ok(name&&/^https:\/\/(?!\S*wikipedia)\S+$/.test(href),w.id)
      const [wide,high,file,,licence]=pictures[w.id]
      // Without a file it is a model of this site, which turns on its page or is linked.
      assert.ok(wide>0&&high>0&&(file?/^(Public domain|CC0|CC BY(-SA)? )/.test(licence):w.model||w.links?.some(([,href])=>href.startsWith('#ships?ship='))),w.id)
      assert.ok(!w.model||country.build&&!file,w.id)
      await there(`countries/${id}/${w.id}.webp`)
      if(wide>460||high>560)await there(`countries/${id}/large/${w.id}.avif`)
    }
  })
  test(`what the ${title[0]} borrows exists, and no weapons stand in its quiet halls`,()=>{
    for(const h of halls)for(const piece of [...h.hang,...h.stand])if(piece.includes(':')){
      const [kind,name]=piece.split(':')
      assert.ok(borrowable[kind]?.(name),`${h.id}: ${piece}`)
      assert.ok(!h.quiet||!['unit','plane','battle'].includes(kind),`${h.id}: ${piece}`)
    }
  })
}
test('every letter of an inscription can be drawn, and every word is explained',async()=>{
  const {works}=(await countries.antiquity.load()).default
  for(const {id,stone} of works.filter(w=>w.stone))for(const word of stone.words)if(word!=='/'){
    const [carved,whole,en,de]=word
    assert.ok(whole&&both([en,de]),`${id}: ${carved}`)
    for(const sign of letters(carved))if(sign.c)assert.ok(glyph(sign.c)?.[1],`${id}: ${carved}`)
  }
})
test('the stories of the myths have texts in two languages, real places and exhibits that exist',async()=>{
  const {works}=(await countries.myths.load()).default,ids=new Set(works.map(w=>w.id))
  assert.equal(new Set(journeys.map(j=>j.id)).size,journeys.length)
  for(const j of journeys){
    assert.ok(both(j.title)&&both(j.told)&&j.stops[0].length>2&&j.stops.at(-1).length>2,j.id)
    for(const [lon,lat,sure,name,text,piece] of j.stops){
      assert.ok(Math.abs(lon)<60&&lat>20&&lat<70,j.id)
      if(name)assert.ok([0,1,2].includes(sure)&&both(name)&&both(text)&&(!piece||ids.has(piece)),`${j.id}: ${name}`)
    }
  }
})
