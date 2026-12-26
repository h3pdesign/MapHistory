import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {names,sources,wars} from './armiesData.js'
import {generals} from './armiesGenerals.js'
import {portraits} from './armiesPortraits.js'
import {landModels} from './land/register.js'
import {battles as places} from './battles/index.js'
import {sectionOf} from './links.js'

const both=(pair,what)=>assert.ok(pair?.length===2&&pair[0]&&pair[1],what)
const cited=(ids,what)=>{for(const id of ids)assert.ok(sources[id]?.[1]?.startsWith('http'),`${what}: ${id}`)}
const read=name=>JSON.parse(readFileSync(`public/history/${name}.json`))
const events=new Set(read('manifest').pages.flatMap((_,i)=>read('index-'+i)).map(r=>r[0]+' '+r[9]))

test('every battle is complete, dated within its war and leads somewhere',()=>{
  const years={seven:[1756,1763],napoleon:[1803,1815],1:[1914,1918],2:[1937,1945]}
  for(const w of wars){
    assert.equal(new Set(w.battles.map(b=>b.id)).size,w.battles.length)
    assert.deepEqual(w.battles.map(b=>b.date),w.battles.map(b=>b.date).sort(),w.id)
    for(const b of w.battles){
      const what=w.id+' '+b.id
      both(b.name,what);both(b.text,what)
      assert.ok(new Date(b.date+'T00:00Z').toISOString().startsWith(b.date),what)
      assert.ok(+b.date.slice(0,4)>=years[w.id][0]&&+b.date.slice(0,4)<=years[w.id][1],what)
      assert.ok([0,1,null].includes(b.winner)&&b.sides.length===2,what)
      if(b.source)cited(b.source.split(' '),what)
      else assert.ok(places.some(p=>'#'+p.id===b.target),what)
      if(b.target?.startsWith('#'))assert.ok(places.some(p=>'#'+p.id===b.target)&&existsSync(`public/battles/${b.target.slice(1)}-thumb.webp`),what)
      else if(b.target)assert.ok(events.has(b.target),what+' '+b.target)
      for(const s of b.sides){
        for(const id of s.who)assert.ok(id==='ot'?b.other:names[id],what+' '+id)
        for(const v of [s.strength,s.losses])if(v!==null)for(const n of [v].flat())assert.ok(n>0&&n<5000,what)
        if(Array.isArray(s.losses))assert.ok(s.losses[0]<s.losses[1],what)
      }
    }
  }
})
test('strength, the dead and the models of every war are sourced',()=>{
  for(const w of wars){
    both(w.hero);both(w.deadText)
    for(const id of w.armies)both(names[id],id)
    for(const [id,men,note,from,dead=0] of w.strength||[]){assert.ok(w.armies.includes(id)&&men>dead,id);both(note);cited(from,id)}
    for(const [id,list] of w.years7||[])assert.ok(w.armies.includes(id)&&list.length===7,id)
    for(const [,n,text,from] of w.dead){assert.ok(n>0);both(text);cited(from,w.id)}
    for(const id of w.picture)assert.ok(landModels.some(s=>s.id===id),id)
  }
})
test('every general has a portrait with credit, both languages and battles of the war',()=>{
  const all=[]
  for(const w of wars){
    assert.deepEqual(Object.keys(generals[w.id]).sort(),[...w.armies].sort())
    for(const g of Object.values(generals[w.id]).flat()){
      all.push(g.id)
      both(g.name,g.id);both(g.text,g.id)
      assert.ok(g.died-g.born>25&&g.died-g.born<103,g.id)
      assert.ok(existsSync(`public/army/generals/${g.id}.webp`)&&portraits[g.id]?.[0]&&portraits[g.id][2],g.id)
      for(const b of g.battles)assert.ok(w.battles.some(x=>x.id===b),g.id+' '+b)
    }
  }
  assert.equal(new Set(all).size,all.length)
  assert.deepEqual(all.sort(),Object.keys(portraits).sort())
})
test('the address of the comparison is known',()=>{
  assert.equal(sectionOf('#armies'),'armies')
  assert.equal(sectionOf('#armies?war=napoleon'),'armies')
})
