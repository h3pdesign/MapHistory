import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir,stat} from 'node:fs/promises'
import {stepTime,stories} from './index.js'
import {battles} from '../battles/index.js'
import {cityOf,sectionOf} from '../links.js'
import {planeModels} from '../airRegister.js'
import {landModels} from '../land/register.js'
import {exhibits} from '../exhibits.js'
import {castles3d} from '../castles/index.js'
import {halls as siteHalls} from '../siteMuseum/halls.js'
import {flight} from '../moon/flight.js'
import {halls,pieces} from '../napoleonMuseum/halls.js'

const file=name=>new URL('../../public/'+name,import.meta.url)
const json=async name=>JSON.parse(await readFile(file(name)))

test('every story has the steps, minutes and picture that the start page promises',async()=>{
  for(const story of stories){
    const {default:steps}=await story.load()
    assert.equal(steps.length,story.steps,story.id)
    const minutes=[0,1].map(i=>steps.reduce((sum,s)=>sum+stepTime(s,i),0)/6e4)
    assert.equal(Math.round((minutes[0]+minutes[1])/2),story.minutes,story.id+' '+minutes)
    await stat(file(story.image))
    for(const {name,when,text} of steps)for(const both of [name,when,text])assert.ok(both.length===2&&both.every(Boolean),name[0])
  }
})
test('every step of a story leads to something that exists',async()=>{
  const events=new Set()
  for(const name of (await readdir(file('history'))).filter(f=>f.startsWith('index-')))for(const row of await json('history/'+name))events.add(row[0]+' '+row[9])
  const works=new Set((await json('art/art.json')).works.map(w=>w.id))
  const models=new Set([...await json('ships/index.json'),...planeModels,...landModels].map(m=>m.id))
  const folder=new URL('../maps/',import.meta.url),maps=(await Promise.all((await readdir(folder)).map(f=>readFile(new URL(f,folder),'utf8')))).join('')
  const {missions,pads}=await json('moon/missions.json'),journeys=Object.assign({},...await Promise.all((await readdir(file('expeditions'))).filter(f=>/^routes-\d/.test(f)).map(f=>json('expeditions/'+f))))
  const rulers=await readFile(file('lineages/rome.json'),'utf8')
  for(const story of stories)for(const {to,flat,tv,name} of [...(await story.load()).default,...story.more.map(([name,to])=>({name,to}))])for(const link of [to,flat,tv].filter(Boolean)){
    const query=new URLSearchParams(link.split('?')[1]),at=name[0]+': '+link,section=sectionOf(link)
    assert.ok(section,at)
    if(query.has('area'))assert.ok(maps.includes(`area:{id:'${query.get('area')}'`),at)
    if(section==='napoleon')assert.ok(!link.includes('?')||pieces.has(query.get('piece'))||halls.some(h=>h.id===query.get('hall')),at)
    else if(section==='battlefields')assert.ok(battles.some(b=>b.id===query.get('battle'))||query.get('kind')==='sea',at)
    else if(section==='rulers')assert.ok(query.get('show')==='emperors'||rulers.includes(`"${query.get('person')}"`),at)
    else if(query.has('inventions'))assert.ok(Object.hasOwn(exhibits,query.get('inventions'))&&events.has(query.get('inventions')),at)
    else if(section==='science'||query.get('view')==='museum')assert.ok(link==='#science?astronomers'||section==='ships',at)
    else if(section==='battles'){
      const {phases}=(await import('../battles/'+link.slice(1).split('-')[0]+'.js')).default
      assert.ok(battles.some(b=>link.startsWith('#'+b.id+'-3d'))&&(!query.has('phase')||phases[+query.get('phase')]),at)
    }else if(section==='ships')assert.ok(models.has(query.get('ship')),at)
    else if(section==='expeditions')assert.ok(journeys[query.get('route')]?.stops[query.get('stop')??0],at)
    else if(section==='sites')assert.ok(siteHalls.some(h=>h.id===query.get('hall')),at)
    else if(section==='castles')assert.ok(castles3d.some(c=>c.id===query.get('castle')),at)
    else if(section==='worldwars')assert.ok(['1','2'].includes(query.get('war')),at)
    else if(section==='moon'){
      const m=missions.find(m=>m.id===query.get('mission')),part=query.get('fly')
      assert.ok(m||link==='#moon',at)
      if(part)assert.ok(flight(m,pads).phases.some(p=>p.id===part),at)
      if(query.has('spot'))assert.ok(m.s[query.get('spot')],at)
      if(query.has('near'))assert.ok(['site','earth'].includes(query.get('near')),at)
    }
    else if(section==='art')assert.ok(works.has(query.get('work')),at)
    else if(query.has('days')){
      const [data,id]=query.get('days').split(':')
      assert.ok((await json('days/'+data+'.json'))[id].moments[+query.get('moment')],at)
    }else if(query.has('event'))assert.ok(events.has(query.get('event')),at)
    else assert.ok(cityOf(link)||query.has('years')||query.has('area'),at)
  }
})
