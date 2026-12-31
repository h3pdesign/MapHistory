import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {castles3d,planned} from './castles/index.js'
import {cities} from './plans.js'
import {hallOf,halls,parts,placeOf} from './castles/halls.js'
import {castleKit,PLASTER,TILES} from './castles/kit.js'
import {raise} from './castles/view.js'
import {sectionOf} from './links.js'
import {planOf} from './plans.js'
import {DEG,H,W,frame,names,picture} from './castleWhere.js'

const file=name=>new URL('../public/'+name,import.meta.url)
const plans=new Set(JSON.parse(readFileSync(file('castles/map.json'),'utf8')).map(c=>c.at(-1)))
const both=text=>Array.isArray(text)&&text.length===2&&text.every(s=>typeof s==='string'&&s)

test('every castle stands in one hall of the museum, and every part of a castle has its place and picture',async()=>{
  assert.equal(halls.flatMap(h=>h.castles).length,castles3d.length)
  for(const h of halls)assert.ok(h.castles.length&&[h.title,h.dates,h.text].every(both),h.id)
  for(const c of castles3d)assert.ok(hallOf(c),c.id)
  // A hall that names a castle must name one that exists.
  for(const id of halls.flatMap(h=>[...h.also||[],...h.not||[]]))assert.ok(castles3d.some(c=>c.id===id),id)
  for(const p of parts){
    const place=placeOf(await p.castle.load(),p)
    assert.ok([p.name,p.text].every(both)&&(place.cut||place[1]),p.id)
    assert.ok(existsSync(file(p.picture)),`${p.picture}: run node scripts/castle-pictures.mjs --parts ${p.id}`)
  }
})
// Without its table a castle hangs in its hall as a framed view. That is no mistake, only not finished.
test('tables of the museum',t=>{const missing=castles3d.filter(c=>!existsSync(file(c.table))).map(c=>c.id);if(missing.length)t.diagnostic(`node scripts/castle-pictures.mjs --tables ${missing.join(' ')}`)})

test('events of a castle stand in the timeline, and castles without one are named',t=>{
  const events=JSON.parse(readFileSync(file('castles/events.json'),'utf8')),known=new Set()
  for(let i=0;existsSync(file(`history/index-${i}.json`));i++)for(const r of JSON.parse(readFileSync(file(`history/index-${i}.json`),'utf8')))known.add(r[0]+' '+r[9])
  for(const [id,list] of Object.entries(events)){
    assert.ok(plans.has(id)||cities.some(c=>c.id===id),id)
    for(const [year,,en] of list)assert.ok(known.has(year+' '+en),`${id}: ${year} ${en}: run python3 scripts/history.py`)
  }
  const missing=castles3d.filter(c=>!events[c.plan]).map(c=>c.id)
  if(missing.length)t.diagnostic('no event yet, see docs/castles-3d.md: '+missing.join(' '))
})

for(const entry of castles3d)test(`${entry.id}: texts, pictures and masonry of the castle in 3D`,async()=>{
  assert.ok(plans.has(entry.plan)||entry.list in planned&&cities.some(c=>c.id===entry.plan),entry.plan+' is not in data/castles.txt')
  assert.ok(sectionOf(entry.link)&&[entry.name,entry.place,entry.about].every(both))
  for(const name of [entry.picture,`castles/${entry.id}.webp`])assert.ok(existsSync(file(name)),`${name}: run node scripts/castle-pictures.mjs ${entry.id}`)
  assert.ok(statSync(file(entry.picture)).size<120e3)
  const castle=await entry.load(),land=readFileSync(file(`castles/${entry.id}.dem`))
  // Castles from a survey carry their measured buildings behind the heights.
  assert.ok(castle.survey||castle.unit?land.length>2*(97*97+65*65+201*201):land.length===2*(97*97+65*65),`run python3 scripts/castle_land.py ${entry.id}, then castle_survey.py`)
  assert.equal(castle.id,entry.id)
  assert.ok(castle.stages.some(s=>s[0]===castle.usual)&&castle.stages.every((s,i,a)=>(!i||s[0]>a[i-1][0])&&both(s[1])&&both(s[2])))
  assert.ok(castle.sights.every(s=>both(s[0])&&(s[1]===null||s.slice(1,5).flat().every(Number.isFinite))&&(!s[5]||castle.stages.some(q=>q[0]===s[5]))))
  assert.ok(castle.cuts.every(c=>both(c[0])&&c.slice(1).flat(3).every(Number.isFinite)))
  assert.ok([...castle.story,castle.about,...castle.themes.map(t=>t[1])].every(both)&&castle.sources.every(s=>s[1].startsWith('https://')))
  const {sheets,count}=raise(castle,land.buffer.slice(land.byteOffset,land.byteOffset+land.length))
  assert.ok(count<420e3,`${count} triangles`)
  for(const s of sheets){
    let bad=0
    for(let i=0;i<s.n*3;i++)bad+=!Number.isFinite(s.at[i])
    assert.equal(bad,0)
  }
  // Every body is closed, so the areas of its faces cancel out. Otherwise a cut through the castle fills wrongly.
  if(castle.cuts.length)for(const s of sheets.filter(s=>!s.loose)){
    const sum=[0,0,0],p=s.at
    for(let t=0;t<s.n*3;t+=9){
      const [a,b,c,d,e,f]=[p[t+3]-p[t],p[t+4]-p[t+1],p[t+5]-p[t+2],p[t+6]-p[t],p[t+7]-p[t+1],p[t+8]-p[t+2]]
      sum[0]+=(b*f-c*e)/2;sum[1]+=(c*d-a*f)/2;sum[2]+=(a*e-b*d)/2
    }
    assert.ok(Math.hypot(...sum)<.05,`${s.part} ${s.span}: ${sum.map(v=>v.toFixed(2))}`)
  }
})

test('a roof in the plane of a wall top lies before it, whichever is drawn first, so that nothing flickers',()=>{
  const ring=[[0,0],[0,9],[9,9],[9,0]],draw=[k=>k.using({kind:PLASTER,ink:'#d8cdb8'},()=>k.solid(ring,0,5)),k=>k.using({kind:TILES,ink:'#a4523a'},()=>k.lid(ring,5))]
  for(const order of [draw,[...draw].reverse()]){
    const kit=castleKit();order.forEach(f=>f(kit))
    const [s]=[...kit.sheets.values()].filter(s=>s.n),top=kind=>Array.from({length:s.n},(_,i)=>i).filter(i=>s.colour[i*4+3]===kind&&s.normal[i*4+1]===127).map(i=>s.at[i*3+1])
    assert.ok(Math.min(...top(TILES))-Math.max(...top(PLASTER))>.01)
  }
})

test('the ground plan that a castle leads to is its own, or that of its town',()=>{
  const rows=JSON.parse(readFileSync(file('castles/map.json'),'utf8'))
  for(const c of castles3d.filter(c=>rows.some(r=>r.at(-1)===c.plan)||!(c.list in planned))){
    const [,,lon,lat,en,de,,,,plan]=rows.find(r=>r.at(-1)===c.plan),found=planOf({points:[lon,lat],plan},[en,de])
    assert.equal(!!found,!!plan,c.id)
    if(found)assert.ok(Math.hypot(found.view[0]-lon,found.view[1]-lat)<.02,c.id)
  }
})

test('the small map beside a castle reaches to its edges and shows the land, a border or coast, and towns around it',()=>{
  const data=JSON.parse(readFileSync(file('castles/around.json'),'utf8')),rows=JSON.parse(readFileSync(file('castles/map.json'),'utf8'))
  for(const c of castles3d){
    const row=rows.find(r=>r.at(-1)===c.plan),spot=row?row.slice(2,4):cities.find(p=>p.id===c.plan).view.slice(0,2),[lon,lat]=spot
    const wide=W/2/DEG/Math.cos(lat*Math.PI/180),high=H/2/DEG+.05
    assert.ok(data.reach.some(([w,s,e,n])=>lon-wide>=w&&lon+wide<=e&&lat-high>=s&&lat+high<=n),`${c.id}: run python3 scripts/castle_around.py`)
    assert.deepEqual(frame(spot)(...spot),[W/2,H/2])
    for(const german of [false,true]){
      const {labels}=names(data,frame(spot),german)
      assert.ok(labels.filter(l=>l[4]!=='country').length>1&&labels.some(l=>l[4]==='country'),`${c.id}: ${labels.map(l=>l[0])}`)
    }
    const drawn=picture(data,spot,false)
    assert.ok(!/NaN|undefined|Infinity/.test(drawn)&&/class="land" d="M/.test(drawn)&&drawn.length<80e3,`${c.id} ${drawn.length}`)
  }
})
