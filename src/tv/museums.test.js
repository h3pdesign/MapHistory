import assert from 'node:assert/strict'
import {castles3d} from '../castles/index.js'
import {existsSync} from 'node:fs'
import {mkdtemp,readFile,readdir} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {test} from 'node:test'
import {battles} from '../battles/index.js'
import {landModels} from '../land/register.js'
import {packMuseums} from '../../scripts/tv-museums.mjs'
import {maps} from '../napoleonMuseum/halls.js'
import {objects} from '../napoleonMuseum/objects.js'
import {people as portrayed} from '../napoleonMuseum/people.js'
import {works} from '../napoleonMuseum/works.js'
import {groups as families} from '../ordersMap.js'
import {regions} from '../regions.js'
import {labs} from '../scienceLabs.js'
import {experiments} from '../chemistry/labList.js'
import {benches} from '../workshop/list.js'

test('every exhibit of the TV museums has its picture and a page to open',async()=>{
  const out=await mkdtemp(tmpdir()+'/museums-'),read=async file=>JSON.parse(await readFile('public/'+file)),museums={},painted=new Set()
  const events=new Map((await Promise.all((await readdir('public/history')).filter(f=>/^index-\d+\.json$/.test(f)).map(f=>read('history/'+f)))).flat().map((row,i)=>[row[0]+row[9],i+1]))
  await packMuseums({out,known:events,families,sips:'',pair:text=>[text,text],save:(name,data)=>{museums[name.replace('museums/','')]=JSON.parse(JSON.stringify(data))},run:async(tool,how)=>{if(how.includes('--out'))painted.add(how.at(-1).slice(out.length+1))}})
  const keys=async file=>new Set((await read(file)).people.map(p=>p.key||p[0])),consuls=JSON.stringify(await read('lineages/rome-consuls.json'))
  const known={rome:await keys('lineages/rome.json'),shoguns:await keys('lineages/shoguns.json'),historian:await keys('historians/map.json'),order:new Set((await read('orders/overview.json')).map(way=>way[0])),battle:new Set(battles.map(b=>b.id)),astronomer:new Set((await read('science/astronomers.json')).people.map(p=>p[0]))}
  let shown=0
  const stars=museums['astronomers-people'];delete museums['astronomers-people']
  // The Napoleon museum: a page for each picture, and links that lead somewhere.
  const pieces=museums['napoleon-pieces'],tables=museums['napoleon/tables'],march=museums['napoleon/march'],own=new Map(museums.napoleon.views[0].halls.flatMap(hall=>[...hall.hanging,...hall.standing]).map(item=>[item.go[1],item]))
  for(const name of ['napoleon-pieces','napoleon/tables','napoleon/march'])delete museums[name]
  Object.assign(known,{castle:new Set(castles3d.map(c=>c.id)),napoleon:new Set(pieces.map(p=>p.id)),object:new Set(tables.map(p=>p.id)),unit:new Set(landModels.map(m=>m.id)),art:new Set((await read('art/art.json')).works.map(w=>w.id)),'napoleon-march':new Set(['march'])})
  assert.equal(pieces.length+tables.length,portrayed.length+works.length+objects.length)
  for(const p of [...pieces,...tables]){
    assert.ok(own.has(p.id)&&existsSync(out+'/'+p.picture),p.id)
    assert.ok([p.name,p.text,...p.about||[p.ask]].every(pair=>pair.length===2&&pair.every(Boolean)),p.id)
  }
  const ways=[...pieces,...tables,...march.steps,march].flatMap(p=>p.links)
  assert.equal(ways.filter(({go})=>go[0]==='event').length,Object.keys(maps).length)
  for(const {name,go:[kind,id,event]} of ways)assert.ok(name.every(Boolean)&&(kind==='event'?+event>0:known[kind].has(id)),kind+' '+id)
  assert.equal(march.steps.length,9)
  // The museum of writers: every book on a shelf leads to its place on the page of its writer.
  const people=museums['writers-people'],fontane=museums['writers-fontane'],authors=new Map(people.map(p=>[p.id,p])),shelved=museums.writers.views[0].halls.flatMap(hall=>hall.books)
  delete museums['writers-people'];delete museums['writers-fontane']
  known.writer=new Set(authors.keys())
  assert.equal(shelved.length,people.reduce((sum,p)=>sum+p.works.length,0));assert.equal(new Set(shelved.map(b=>b.go.join())).size,shelved.length)
  for(const {title,written,go:[,id,number]} of shelved)assert.ok(title.every(Boolean)&&authors.get(id).works[number].written===written,written)
  assert.deepEqual([authors.get('storm').works[2].title,authors.get('shakespeare').works[0].title],[['The Rider on the White Horse','Der Schimmelreiter'],['Romeo and Juliet','Romeo und Julia']])
  for(const p of people){
    assert.ok([p.name,p.lived,p.home,p.room,p.short,p.text,p.credit,...p.works.flatMap(w=>[w.when,w.title,w.text]),...p.places.flatMap(w=>[w.when,w.name,w.text])].every(pair=>pair.length===2&&pair.every(word=>word&&!/undefined|NaN/.test(word))),p.id)
    assert.ok(p.kin.every(({id})=>authors.has(id))&&p.events.every(({event})=>event>0)&&(!p.dots||p.dots.length===p.places.length),p.id)
  }
  assert.deepEqual([fontane.life.length,fontane.novels.length,fontane.poems.length,fontane.places.length,fontane.volumes.length],[13,17,3,27,5])
  assert.ok(existsSync(out+'/'+fontane.picture)&&fontane.places.every(({book})=>fontane.volumes[book])&&fontane.poems.every(({verses})=>verses.every(verse=>verse.every(Boolean))))
  // The museum of chemistry: all elements and experiments, with facts in both languages and links that lead somewhere.
  const chemistry=museums['chemistry/tables'],signs=new Set(chemistry.filter(t=>t.kind==='element').map(t=>t.id)),discoveries=new Set((await read('science/science.json')).rows.map(([year,title])=>year+' '+title))
  delete museums['chemistry/tables']
  // Its shelf: every way to the table names things that stand there, and a temperature that the table has.
  const shelf=museums['chemistry/shelf'],ready=new Set(shelf.things.map(t=>t.id)),laid=([kind,id])=>{
    const [things,heat]=id.split('@')
    assert.equal(kind,'mix');assert.ok(things.split(',').length<=3&&things.split(',').every(t=>ready.has(t))&&(!heat||+heat>20&&+heat<=3000),id)
  }
  delete museums['chemistry/shelf']
  assert.equal(ready.size,shelf.things.length);assert.equal(shelf.things.filter(t=>t.group==='elements').length,118)
  for(const t of shelf.things)assert.ok(t.name.length===2&&t.name.every(Boolean)&&/^#[\da-f]{6}$/i.test(t.colour)&&t.signs.length&&(t.group==='elements'||shelf.groups.some(g=>g.id===t.group)),t.id)
  for(const {go,name} of shelf.ideas){laid(go);assert.ok(name.every(Boolean))}
  Object.assign(known,{element:signs,chemistry:new Set(chemistry.filter(t=>t.kind==='chemistry').map(t=>t.id)),bench:new Set(benches.map(b=>b.id)),lab:new Set(labs.filter(l=>!l.space).map(l=>l.id))})
  assert.equal(signs.size,118);assert.equal(known.chemistry.size,experiments.length)
  for(const t of chemistry){
    assert.ok(existsSync(out+'/'+t.picture),t.id)
    assert.ok([t.name,t.ask,t.text,...t.facts?.flatMap(f=>[f.name,f.value])||[]].every(pair=>pair.length===2&&pair.every(word=>word&&!/undefined|\bNaN\b/.test(word))),t.id)
    for(const {name,what,go} of [...t.deeds||[],...t.compounds||[]]){laid(go);assert.ok([...name,...what].every(word=>word&&!/undefined|\bNaN\b/.test(word)),t.id+' '+go)}
    if(t.kind==='element')assert.ok(t.use.every(Boolean)&&(t.few||t.deeds.length>5)&&t.more.every(f=>f.value.every(word=>word&&!/undefined|\bNaN\b/.test(word))),t.id)
    for(const {name,go:[kind,id]} of t.links)assert.ok(name.every(Boolean)&&(kind==='science'?discoveries.has(id):known[kind].has(id)),kind+' '+id)
  }
  const fact=(sign,name)=>chemistry.find(t=>t.id===sign).facts.find(f=>f.name[0]===name)?.value
  assert.deepEqual(fact('U','Half-life of form 238'),['4.5 billion years','4,5 Milliarden Jahre']);assert.deepEqual(fact('Hg','Melts at'),['-38.8 °C','-38,8 °C'])
  assert.equal(museums.chemistry.elements.length,118);assert.equal(new Set(museums.chemistry.elements.map(e=>e.at.join())).size,118)
  for(const {views} of Object.values(museums))for(const {id,halls} of views)for(const hall of halls){
    assert.match(hall.wall,/^#[\da-f]{6}$/,id+' '+hall.title)
    for(const item of [hall.hanging,hall.standing,hall.coins,hall.others].flat().filter(Boolean)){
      const [kind,key,sheet]=item.go,{picture}=item
      shown++
      assert.ok(item.name.length===2&&item.lines.every(line=>line.length===2&&line.every(Boolean)),key)
      assert.ok(!picture||painted.has(picture)||existsSync(out+'/'+picture)||existsSync('public/'+picture)||existsSync('public/'+picture.replace('models/start-','start/'))||/^(orders|ships)\//.test(picture),picture)
      if(kind==='map')assert.ok(regions.find(r=>r.id===key).maps[sheet],key)
      else if(kind==='plan')assert.ok(item.wide>0&&item.years[0]<=item.years[1]&&item.at.length===2,key)
      else assert.ok(known[kind].has(key)||kind==='rome'&&consuls.includes('"'+key+'"'),kind+' '+key)
    }
  }
  assert.ok(shown>500,String(shown))
  // Every battle hangs in one hall, and every line of an astronomer leads to a page.
  assert.deepEqual(museums.battles.views[0].halls.flatMap(hall=>hall.standing.map(item=>item.go[1])).sort(),battles.map(b=>b.id).sort())
  for(const {id,kin,works,places,dots} of stars){
    assert.ok(kin.every(other=>known.astronomer.has(other.id)),id)
    assert.ok(works.length&&(!dots||dots.length===places.length),id)
  }
  // Every castle stands in one hall.
  assert.deepEqual(museums.castles.views[0].halls.flatMap(hall=>hall.standing?.map(item=>item.go[1])||[]).sort(),castles3d.map(c=>c.id).sort())
  assert.equal(museums.orders.days.length,3)
  assert.ok(museums.orders.models.every(({rooms})=>rooms.every(room=>!room.name||room.at?.length===2)))
})
