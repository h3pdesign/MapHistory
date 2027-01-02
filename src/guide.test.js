import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {ages,likes,stops,times} from './guide/stops.js'
import {minutesOf,planTour,readAnswers,writeAnswers} from './guide/plan.js'
import {cityOf,links,sectionOf} from './links.js'
import {stories} from './stories/index.js'
import {walks} from './walks/index.js'
import {castles3d} from './castles/index.js'
import {battles} from './battles/index.js'
import {animals} from './biology/animals.js'
import {benches} from './workshop/list.js'
import {exhibits} from './exhibits.js'
import {homes,subjects} from './everyday/homes.js'
import {routes} from './routes/index.js'
import {planeModels} from './airRegister.js'
import {ateliers} from './ateliers/index.js'
import {depths} from './depths/index.js'

const url=name=>new URL('../'+name,import.meta.url),json=name=>JSON.parse(readFileSync(url('public/'+name))),source=name=>readFileSync(url('src/'+name),'utf8')
const every=visit=>{for(const own of [[],...likes.map(l=>[l.id]),['art','nature'],likes.map(l=>l.id)])for(const [time] of times)for(const {id:age} of ages)for(const pro of [true,false])for(const mix of [0,1,4])visit({likes:own,time,age,mix},pro)}

test('every stop is complete and has its picture',()=>{
  assert.equal(new Set(stops.map(s=>s.to)).size,stops.length)
  for(const s of stops){
    assert.ok(likes.some(l=>l.id===s.like)&&/^k?t?a?$/.test(s.who)&&s.who&&s.minutes>0,s.to)
    for(const pair of [s.name,s.text,...s.kid?[s.kid]:[]])assert.ok(pair.length===2&&pair.every(Boolean),s.to)
    assert.ok(!s.kid||s.who.includes('k'),s.to)
  }
  for(const {image} of [...stops,...likes])assert.ok(existsSync(url('public/'+image)),image)
})
test('every stop leads to something that exists',()=>{
  const works=json('art/art.json'),journeys=Object.assign({},...readdirSync(url('public/expeditions')).filter(f=>/^routes-\d/.test(f)).map(f=>json('expeditions/'+f))),ships=new Set([...json('ships/index.json'),...planeModels].map(m=>m.id))
  const maps=readdirSync(url('src/maps')).map(f=>source('maps/'+f)).join(''),moon=json('moon/missions.json').missions,labs=source('chemistry/labList.js')
  // For each parameter of an address, what it may be.
  const known={
    place:v=>walks.some(w=>w.id===v),castle:v=>castles3d.some(c=>c.id===v),battle:v=>battles.some(b=>b.id===v),animal:v=>animals.some(a=>a.id===v),bench:v=>benches.some(b=>b.id===v),lab:v=>labs.includes(`{id:'${v}'`),
    inventions:v=>!v||Object.hasOwn(exhibits,v),home:v=>homes.some(h=>h.id===v),by:v=>subjects.some(([id])=>id===v),ship:v=>ships.has(v),paint:v=>Object.hasOwn(ateliers,v),depth:v=>JSON.stringify(depths).includes(v)||Object.hasOwn(depths,v),
    work:v=>works.works.some(w=>w.id===v),person:v=>!!works.people[v],route:v=>!!journeys[v],mission:v=>moon.some(m=>m.id===v),area:v=>maps.includes(`area:{id:'${v}'`),
    hall:(v,section)=>section==='castles'?v==='parts':source({egypt:'countries/egypt/halls.js',antiquity:'countries/antiquity/halls.js',germany:'countries/germany/halls.js'}[section]).includes(`{id:'${v}'`),
    near:v=>v==='site',show:v=>v==='emperors',wing:v=>v==='shoguns',part:v=>['trains','body','life'].includes(v),specials:v=>v==='running',orders:v=>v==='day',today:()=>true,astronomers:()=>true
  }
  for(const {to} of [...stops,...likes.map(l=>({to:l.more[1]}))]){
    const section=sectionOf(to)
    assert.ok(section,to)
    for(const [key,value] of new URLSearchParams(to.split('?')[1])){
      if(key==='id')assert.ok((section==='story'?stories:routes).some(s=>s.id===value),to)
      else if(key!=='view')assert.ok(known[key]?.(value,section),to)
    }
    if(!to.includes('?'))assert.ok(Object.values(links).includes(to)||cityOf(to)||battles.some(b=>to===`#${b.id}-3d`),to)
  }
  for(const s of stops.filter(s=>s.to.startsWith('#story?')))assert.equal(s.minutes,stories.find(x=>s.to.endsWith('='+x.id)).minutes,s.to)
})
test('every tour fills its time with stops for this visitor, once each',()=>{
  every((answers,pro)=>{
    const tour=planTour(answers,pro),at=JSON.stringify(answers)+pro,minutes=minutesOf(tour),mark=ages.find(a=>a.id===answers.age).mark
    assert.ok(minutes<=answers.time&&minutes>=answers.time-3,at+minutes)
    assert.ok(tour.length>=2&&new Set(tour).size===tour.length,at)
    assert.ok(tour.every(s=>s.who.includes(mark)&&(pro||!s.pro)),at)
    if(answers.likes.length)assert.ok(answers.likes.includes(tour[0].like),at)
    assert.deepEqual(planTour(answers,pro),tour)
  })
})
test('another mix gives another tour',()=>{
  for(const {id} of likes)for(const time of [10,30]){
    const of=mix=>planTour({likes:[id],time,age:'adults',mix}).map(s=>s.to)
    assert.notDeepEqual(of(0),of(1),id)
  }
})
test('the address keeps the answers, and a wrong one does no harm',()=>{
  every(answers=>assert.deepEqual(readAnswers('#guide?'+writeAnswers(answers)),answers))
  assert.equal(readAnswers('#guide'),null)
  assert.deepEqual(readAnswers('#guide?time=7&for=x&likes=art,x&mix=-3'),{likes:['art'],time:30,age:'adults',mix:0})
})
