import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {battles,fought,results} from './enlightenmentMuseum/battles.js'
import {hallOf,halls,works} from './enlightenmentMuseum/halls.js'
import {journeys,readJourneys} from './enlightenmentMuseum/journeys.js'
import {hung,mergePeople,themes} from './enlightenmentMuseum/people.js'
import {scene} from './enlightenmentMuseum/scenes.js'
import {goethe,grave,life,plays,poems} from './enlightenmentMuseum/schillerTexts.js'
import {gathered,present,shortNames,span} from './enlightenmentMuseum/circleYears.js'
import {blame,dead,estates,forster,letters,promises,quarrels,tables,tones,voices,way} from './enlightenmentMuseum/revolutionTexts.js'
import {viewOf} from './enlightenmentMuseum/ground.js'
import {curved,label} from './enlightenmentMuseum/travelMap.js'
import {writers} from './enlightenmentMuseum/writers.js'
import {museums} from './museums.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8'),json=path=>JSON.parse(read('../public/'+path+'.json')),open=path=>existsSync(new URL('../public/'+path,import.meta.url))
const data=themes.map(([area,id])=>({area,map:json(id+'/map'),campaigns:json('campaigns/'+id),stops:json('stops/'+id)}))
const people=mergePeople(data.map(({area,map})=>[area,map])),ways=readJourneys(data,people),pictures=JSON.parse(read('./enlightenmentMuseum/pictures.json'))
const both=(pair,from)=>assert.ok(pair.length===2&&pair.every(s=>s?.length>1),from)
// What the globe knows, so that no link leads nowhere.
const events=new Set(readdirSync(new URL('../public/history/',import.meta.url)).filter(f=>/^index-\d+\.json$/.test(f)).flatMap(f=>json('history/'+f.slice(0,-5))).map(row=>row[0]+' '+row[9]))

test('everybody and everything hangs once in the museum of the Enlightenment, with texts in two languages',()=>{
  assert.equal(new Set(hung).size,hung.length)
  for(const key of hung)assert.ok(people.has(key),key)
  for(const {id,title,text,works:own} of halls){both(title,id);both(text,id);for(const w of own)assert.ok(works.has(w),w)}
  for(const [id,w] of works){
    both(w.text,id)
    assert.ok(w.name[0]&&w.by[0]&&w.year[0],id)
    for(const key of w.people)assert.ok(people.has(key),id+' shows '+key)
    assert.ok(w.hall||id.startsWith('schiller-'),id+' has a room')
  }
  for(const key of people.keys())assert.ok(hallOf(key),key)
})
test('pictures of the museum are free and have their files',()=>{
  const figures=plays.flatMap(p=>p.cast.map(([id])=>id))
  assert.deepEqual(Object.keys(pictures).sort(),[...works.keys(),...figures].sort())
  for(const [id,[w,h,file,,licence]] of Object.entries(pictures)){
    assert.ok(w>0&&h>0&&file&&/^(Public domain|CC0|CC BY)/.test(licence),id)
    assert.ok(open(`aufklaerung/${id}.webp`),id)
  }
  for(const id of works.keys())assert.ok(open(`aufklaerung/large/${id}.avif`),id)
})
test('a person of both themes has the meetings of both, each once',()=>{
  const lessing=people.get('lessing'),of=map=>map.meetings.filter(m=>m[1].some(i=>map.people[i][0]==='lessing')).map(m=>m[4])
  const names=lessing.meetings.map(m=>m.name[0])
  assert.equal(new Set(names).size,names.length)
  assert.ok(names.length>=Math.max(...data.map(d=>of(d.map).length)))
  for(const p of people.values())for(const m of p.meetings){assert.ok(events.has(m.year+' '+m.name[0]),m.year+' '+m.name[0]);for(const key of m.who)assert.ok(people.has(key),key)}
})
test('every journey has its way, its stops in two languages and travellers',()=>{
  assert.deepEqual(ways.map(j=>j.id).sort(),Object.keys(journeys).sort())
  for(const j of ways){
    both(j.name,j.id);both(j.text,j.id)
    assert.equal(j.who.length,journeys[j.id][0].split(' ').length,j.id)
    assert.ok(j.legs.length&&j.stops.length>1,j.id)
    for(const s of j.stops){both(s.name,j.id);assert.ok(s.at.every(Number.isFinite),j.id)}
    for(const leg of j.legs){
      assert.ok(leg.to>leg.from&&leg.points.length>1,j.id)
      for(const [end,stop] of [[leg.points[0],leg.from],[leg.points.at(-1),leg.to]])assert.ok(end.every((v,i)=>Math.abs(v-j.stops[stop].at[i])<.06),j.id+' '+j.stops[stop].name[0])
    }
  }
  assert.ok(ways.some(j=>j.stops.some(s=>s.tales.length)))
  const own=museums.find(m=>m.id==='enlightenment')
  for(const text of [...own.text,...own.more.flat(2)].filter(s=>/\d+ (journeys|Reisen)/.test(s)))assert.ok(text.includes(String(ways.length)),text)
})
test('every battle has its event, its result and a place on the journeys of its commander',()=>{
  for(const [id,own] of Object.entries(battles)){
    const found=fought(people.get(id)),told=new Set(ways.filter(j=>j.who[0]===id).flatMap(j=>j.stops.flatMap(s=>s.tales.map(m=>m.year+' '+m.name[0]))))
    assert.equal(found.length,own.length)
    for(const {meeting:m,day,result,place} of found){both(day,m.name[0]);both(place,m.name[0]);assert.ok(results[result]&&!/ (of|bei) /.test(place),m.name[0]);assert.ok(told.has(m.year+' '+m.name[0]),m.name[0])}
  }
})
test('Schiller’s room has nine plays with a backdrop, and its links lead to events',()=>{
  assert.equal(plays.length,9)
  for(const p of plays){
    for(const pair of [p.title,p.first,p.about,p.truth,p.line])both(pair,p.id)
    assert.equal(p.cast.length,3)
    assert.match(scene(p.id),/^<svg/)
  }
  for(const p of [...plays,...poems])if(p.event)assert.ok(events.has(p.event[0]),p.event[0])
  for(const p of poems){both(p.about,p.id);for(const line of p.verses.flat())both(line,p.id)}
  for(const [,title,text] of life){both(title,title[0]);both(text,title[0])}
  for(const [title,text] of grave){both(title,title[0]);both(text,title[0])}
  both(goethe.words,'Goethe')
  const known=new Set(json('writers/writers').writers.map(w=>w.id))
  for(const id of writers)assert.ok(known.has(id)&&people.has(id),id)
})
test('the room of the French Revolution has texts in two languages and links to events',()=>{
  for(const [article,words,verdict,text,links] of promises){for(const pair of [article,words,verdict,text])both(pair,article[0]);for(const [title,name] of links){assert.ok(events.has(title),title);both(name,title)}}
  for(const [name,least,most,note] of dead){both(name,name[0]);both(note,name[0]);assert.ok(least>0&&least<=most,name[0])}
  assert.equal(estates.reduce((sum,[,part])=>sum+part,0),100)
  for(const [id,key,...pairs] of voices){if(key)assert.ok(people.has(key),key);for(const pair of pairs.slice(0,4))both(pair,id)}
  for(const [title,text] of [...blame,...forster.life.map(l=>l.slice(1))]){both(title,title[0]);both(text,title[0])}
  for(const [title,points] of [forster.against,forster.pro]){both(title,title[0]);for(const p of points)both(p,title[0])}
  for(const [when,where,words,note,tone] of letters){for(const pair of [when,where,words,note])both(pair,when[0]);assert.ok(tones[tone],when[0])}
  assert.ok(events.has('1793 Republic of Mainz'))
  assert.equal(way.between.length,way.stops.length-1)
  for(const [at,name,when,title,text] of way.stops){assert.ok(at.every(Number.isFinite));for(const pair of [name,when,title,text])both(pair,name[0])}
})
test('the circle of Weimar and Jena fills and empties with the years',()=>{
  const all=gathered(people),at=year=>present(people,year),names=shortNames(people)
  assert.equal(at(1799).get('goethe').town,'Weimar')
  assert.equal(at(1796).get('schiller').town,'Jena')
  assert.ok(at(1799).size>at(span[0]).size&&at(1799).size>at(span[1]).size)
  for(const [name,year,title] of tables){both(name,title);assert.ok(all.some(m=>m.year===year&&m.name[0]===title),title)}
  const told=new Set([...people.values()].flatMap(p=>[...p.meetings,...p.stories].map(s=>s.name[0])))
  for(const title of quarrels)assert.ok(told.has(title),title)
  for(let year=span[0];year<=span[1];year++){const here=[...at(year).keys()].map(key=>names.get(key));assert.equal(new Set(here).size,here.length,String(year))}
})
test('the map frames all points, bends its ways and keeps names off each other',()=>{
  for(const j of ways){
    const legs=j.legs.map((_,i)=>curved(j.legs,i)),{projection}=viewOf(legs.flat(),800,500)
    legs.forEach((points,i)=>{for(const [k,n] of [[0,0],[-1,-1]])assert.deepEqual(points.at(k),j.legs[i].points.at(n),j.id)})
    for(const [x,y] of legs.flat().map(projection))assert.ok(x>40&&x<760&&y>40&&y<460,j.id)
  }
  // So do the ways between the homes of all lives, also where two homes follow each other in one town.
  for(const p of people.values()){
    const legs=p.homes.slice(1).map((h,i)=>({points:[p.homes[i].at,h.at]}))
    legs.forEach(({points},i)=>{const line=curved(legs,i);assert.ok(line.length>1,p.id);assert.deepEqual([line[0],line.at(-1)],points,p.id)})
  }
  // Two legs that meet at a stop go on in one direction there.
  const [a1,b1]=[0,1].map(i=>curved([{points:[[8,50],[10,50]]},{points:[[10,50],[10,52]]}],i)),turn=(p,q)=>Math.atan2(q[1]-p[1],(q[0]-p[0])*Math.cos(50*Math.PI/180))
  assert.ok(Math.abs(turn(a1.at(-2),a1.at(-1))-turn(b1[0],b1[1]))<.35)
  const [a,b]=label([[100,100,'Weimar'],[104,100,'Jena']],400,300,14)
  assert.ok(a&&(!b||a[0]!==b[0]||a[1]!==b[1]))
})
