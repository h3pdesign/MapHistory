import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {packEnlightenment,shapeOf} from '../../scripts/tv-enlightenment.mjs'

const rows=[]
for(const file of (await readdir('public/history')).filter(f=>/^index-\d+\.json$/.test(f)))rows.push(...JSON.parse(await readFile('public/history/'+file,'utf8')))
const known=new Map(rows.map((row,i)=>[row[0]+row[9],i+1]))

test('the TV app gets the museum of the Enlightenment whole',async()=>{
  const out=await mkdtemp(tmpdir()+'/enlightenment-'),saved={},painted=[]
  try{
    await packEnlightenment({out,known,save:async(name,data)=>{saved[name]=JSON.parse(JSON.stringify(data))},paint:async(svg,name)=>{painted.push(name);assert.doesNotMatch(svg,/NaN|undefined/)}})
    const museum=saved['museums/enlightenment'],{people,works,journeys}=saved['museums/enlightenment-pages'],{schiller,revolution,circle}=saved['museums/enlightenment-rooms']
    const file=name=>existsSync(name.startsWith('art/')?'public/'+name:out+'/'+name),ids=new Set(people.map(p=>p.id)),pages=new Set([...people.map(p=>'person/'+p.id),...works.map(w=>'work/'+w.id),...journeys.map(j=>'journey/'+j.id)])
    assert.equal(museum.views[0].halls.length,11)
    for(const hall of museum.views[0].halls){
      for(const item of hall.hanging){assert.ok(file(item.picture),item.picture);assert.ok(item.ratio>.3&&item.ratio<3.5,item.picture+' '+item.ratio)}
      for(const {go} of [...hall.hanging,...hall.links])if(go[0]==='enlightenment')assert.ok(pages.has(go[1]),go[1]);else if(go[0]==='enlightenment-room')assert.ok(museum.views.some(v=>v.id===go[1]),go[1])
    }
    const ways=[...people.map(p=>p.way),...journeys.map(j=>j.way),revolution.way]
    for(const way of ways){
      assert.ok(way.stops.length);assert.ok(way.view.every(Number.isFinite)&&way.view[2]>=1)
      for(const leg of way.legs){
        assert.ok(way.stops[leg.to]&&leg.points.length>3&&leg.points.every(Number.isFinite))
        // A course begins and ends at its stops.
        const at=way.stops[leg.to].at;assert.ok(Math.abs(leg.points.at(-2)-at[0])<.002&&Math.abs(leg.points.at(-1)-at[1])<.002)
      }
    }
    for(const p of people){if(p.picture)assert.ok(file(p.picture)&&p.ratio>0,p.id);for(const m of p.met)assert.ok(ids.has(m.id));for(const w of p.works)assert.ok(pages.has('work/'+w))}
    for(const w of works)assert.ok(file(w.picture)&&file(w.small),w.id)
    // Every meeting of a person is told once, at a home or elsewhere.
    for(const p of people){const told=[...p.left,...p.way.stops.flatMap(s=>s.tales)].map(t=>t.year+t.name[0]);assert.equal(new Set(told).size,told.length,p.id)}
    assert.equal(painted.length,schiller.plays.length)
    for(const play of schiller.plays)for(const one of play.cast)assert.ok(file(one.picture),one.picture)
    for(const id of [...schiller.pictures])assert.ok(pages.has('work/'+id));for(const id of schiller.journeys)assert.ok(pages.has('journey/'+id))
    for(const d of revolution.dead)assert.ok(d.least<=d.most&&d.most<=1&&d.least>0)
    assert.ok(circle.years.length>50);for(const soul of circle.years.flat())assert.ok(ids.has(soul.id)&&circle.names[soul.id].every(Boolean))
    for(const table of circle.tables)assert.ok(table.go&&table.who.every(id=>ids.has(id)),table.name[0])
  }finally{await rm(out,{recursive:true})}
})
test('an event of the museum that the map does not know stops the build',async()=>{
  const out=await mkdtemp(tmpdir()+'/enlightenment-')
  try{await assert.rejects(packEnlightenment({out,known:new Map,save:async()=>{},paint:async()=>{}}),/Unknown event/)}finally{await rm(out,{recursive:true})}
})
test('the shape of a webp picture is read from its head',async()=>{
  const pictures=JSON.parse(await readFile('src/enlightenmentMuseum/pictures.json','utf8'))
  for(const [id,[wide,high]] of Object.entries(pictures))assert.ok(Math.abs(shapeOf(await readFile(`public/aufklaerung/${id}.webp`))-wide/high)<.02,id)
})
