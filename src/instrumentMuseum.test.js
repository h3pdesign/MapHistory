import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {halls,instruments,subjects} from './instruments/list.js'
import {modelled} from './instruments/models/index.js'
import {sources} from './instruments/sources.js'
import {nameOf,nearest,sharedOn,voiceOf,voices} from './instruments/voices.js'
import {drumNames,hertz,rate,render} from './instruments/sound.js'
import {endOf,read,shared,tunes} from './instruments/tunes.js'
import {links} from './links.js'

const pair=(words,from)=>assert.ok(words?.length===2&&words.every(s=>typeof s==='string'&&s.trim()),from)
const ids=instruments.map(x=>x.id)
test('every instrument stands in one hall, with all texts in two languages, a voice, a model and a picture',()=>{
  assert.deepEqual(halls.flatMap(h=>h.pieces),ids)
  assert.deepEqual([...modelled].sort(),[...ids].sort())
  assert.deepEqual(Object.keys(voices).sort(),[...ids].sort())
  for(const h of halls)for(const key of ['title','dates','text'])pair(h[key],h.id+' '+key)
  for(const x of instruments){
    for(const key of ['name','short','when','where','kind','intro',...subjects.map(([id])=>id)])pair(x[key],x.id+' '+key)
    assert.ok(existsSync(new URL(`../public/instruments/${x.id}.webp`,import.meta.url)),x.id)
    for(const [href,name] of x.links){pair(name,x.id);assert.ok(links[href.slice(1).split('?')[0]],href)}
    for(const choice of voices[x.id].choices||[])pair(choice.name,x.id)
  }
})
test('links to people and inventions find them',()=>{
  const people=new Set(Object.keys(JSON.parse(readFileSync(new URL('../public/art/musicians.json',import.meta.url)))))
  for(const x of instruments)for(const [href] of x.links){const person=href.match(/person=(\w+)/)?.[1];if(person)assert.ok(people.has(person),href)}
})
test('every instrument names its sources, and every source is used',()=>{
  const cited=instruments.flatMap(x=>x.from)
  for(const id of cited)assert.ok(sources.has(id),id)
  assert.deepEqual([...sources.keys()].filter(id=>!cited.includes(id)),[])
  for(const {url} of sources.values())assert.ok(url.startsWith('https://')&&!url.includes('wikipedia'),url)
})
test('every tune can be played on its instrument, and the shared one on all that offer it',()=>{
  const fits=(id,list)=>{assert.ok(list.length>4&&endOf(list)<60,id);for(const {note} of list)if(!voices[id].free)assert.ok(voices[id].notes.some(n=>Math.abs(n-note)<.6),`${id} ${note}`)}
  for(const id of ids)if(id!=='tr808'){pair(tunes[id].name,id);assert.ok(tunes[id].ours||tunes[id].of,id);fits(id,read(tunes[id],voices[id].notes))}
  assert.ok(sharedOn.length>10)
  for(const id of sharedOn)fits(id,read({...shared,up:voices[id].shared-60}))
})
test('the tones are calculated without errors and strings are in tune',()=>{
  for(const id of ids){
    const notes=voices[id].notes,note=id==='tr808'?notes[0]:notes[notes.length>>1]
    if(id!=='tr808')pair(nameOf(id,note),id),assert.equal(nearest(id,note),note)
    if(voiceOf(id,note,0).kind==='synth')continue
    const {data}=render(voiceOf(id,note,0),note);let top=0
    for(const x of data){if(!Number.isFinite(x))assert.fail(id);top=Math.max(top,Math.abs(x))}
    assert.ok(top>.05&&top<=1.6,`${id} ${top}`)
  }
  assert.deepEqual([...voices.tr808.notes].sort(),[...drumNames].sort())
  // The length of one wave of a violin, by comparing the tone with itself
  const note=69,{data}=render(voiceOf('violin',note,0),note),from=rate*.3|0,wave=rate/hertz(note),like=by=>{let s=0;for(let i=0;i<4000;i++)s+=data[from+i]*data[from+i+by];return s}
  const best=[...Array(41).keys()].map(i=>Math.round(wave*10)-20+i).reduce((a,b)=>like(b)>like(a)?b:a)
  assert.ok(Math.abs(best/10-wave)<.15,`${best/10} ${wave}`)
})
test('the page sizes what it shows with the slider of the museums',()=>{
  assert.match(readFileSync(new URL('./instrumentMuseum.css',import.meta.url),'utf8'),/hallFloor img\.exhibitThing\{[^}]*var\(--show\)/)
})
