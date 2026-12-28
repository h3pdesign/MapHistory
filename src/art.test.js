import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {parts,scenes} from './sculptures/trajanScenes.js'
import * as pergamon from './sculptures/pergamonFigures.js'

const read=async path=>JSON.parse(await readFile(new URL('../public/'+path,import.meta.url)))
const {licences,museums,people,works,pieces,halls}=await read('art/art.json')
const {pages}=await read('history/manifest.json')
const events=new Map((await Promise.all(Array.from({length:pages.length},(_,i)=>read(`history/index-${i}.json`)))).flat().map(r=>[r[0]+' '+r[9],r]))

test('every work and musician has texts, a museum and a picture that may be shown',async()=>{
  const files=new Set([...(await readdir(new URL('../public/art/works',import.meta.url))).map(f=>'works/'+f),...(await readdir(new URL('../public/art/artists',import.meta.url))).map(f=>'artists/'+f)])
  const shown=[...works.map(w=>['works/'+w.id,w]),...Object.entries(people).filter(([,p])=>p.p).map(([key,p])=>['artists/'+key,p])]
  for(const [name,{p:[file,,licence]}] of shown){
    assert.ok(files.has(name+'.webp')&&files.has(name+'-s.webp')&&file,name)
    assert.match(licences[licence][0],/^(Public domain|No restrictions|CC0|CC BY(-SA)? \d)/,name)
  }
  assert.equal(files.size,2*shown.length)
  for(const x of [...works,...pieces,...Object.values(people)])assert.ok(x.n.every(Boolean)&&x.t.length===2&&x.t.every(Boolean),x.n[0])
  for(const w of works)assert.ok(people[w.by]&&(w.m==='street'||museums[w.m]),w.id)
  assert.equal(new Set(works.map(w=>w.id)).size,works.length)
})
test('every work and piece leads to its event on the globe',()=>{
  for(const x of [...works,...pieces]){
    const key=x.e||x.y+' '+(x.by.startsWith('anon-')?'':people[x.by].n[0]+': ')+x.n[0]
    assert.ok(events.get(key)?.[2].includes('œ'),key)
  }
})
test('recordings on the pages of musicians exist',async()=>{
  const known=new Set(JSON.parse(await readFile(new URL('./pieces.json',import.meta.url))).map(p=>p.id))
  for(const p of Object.values(people))for(const id of p.listen||[])assert.ok(known.has(id),id)
})
test('every person names a source, and teachers are people of the collection',()=>{
  for(const [key,p] of Object.entries(people)){
    if(!key.startsWith('anon-'))assert.match(p.src,/^https:\/\//,key)
    assert.ok((p.by||[]).every(id=>people[id]&&id!==key),key)
  }
})
test('every work hangs in one hall, has a size, and stands free of its background where the hall needs it',async()=>{
  assert.deepEqual(halls.flatMap(h=>h.w).sort(),works.map(w=>w.id).sort())
  for(const h of halls)assert.ok(/^#[0-9a-f]{6}$/.test(h.c)&&[h.n,h.d,h.t].every(texts=>texts.length===2&&texts.every(Boolean)),h.n[0])
  for(const w of works)assert.ok(w.cm.every(v=>v>0)&&'pnmftsbrvoc'.includes(w.k)&&(w.cut||!'ocn'.includes(w.k)),w.id)
  for(const folder of ['cut','cut/large'])assert.deepEqual((await readdir(new URL('../public/art/'+folder,import.meta.url))).filter(f=>f!=='large').sort(),works.filter(w=>w.cut).map(w=>w.id+'.webp').sort())
})
test('every scene of Trajan’s Column is explained in both languages and leads to events that exist',()=>{
  assert.equal(scenes.length,155)
  for(const [i,s] of [...scenes,...parts.before,...parts.after].entries()){
    for(const pair of [s.name,s.text,s.chapter,...s.more?[s.more]:[],...s.place?[s.place[1]]:[]])assert.ok(pair.length===2&&pair.every(Boolean),`${i+1} ${s.name[0]}`)
    if(s.place)assert.ok(events.has(decodeURIComponent(s.place[0].split('=')[1])),s.place[0])
  }
})
test('every figure of the Pergamon Altar is explained in both languages, and the groups fill each wall without a gap',()=>{
  const {figures,scenes:life,parts:building,places,note}=pergamon,whole=pair=>pair.length===2&&pair.every(Boolean)
  assert.ok(whole(note))
  for(const f of [...figures,...life])assert.ok(whole(f.name)&&whole(f.text)&&(!f.more||whole(f.more))&&f.from<f.to&&f.low<f.high,f.name[0])
  for(const [key,,...texts] of [...building,...places])assert.ok(texts.length>1&&texts.every(whole),key)
  for(const [list,ends] of [[figures,{east:31.07,north:28.25,south:28.25,west:22.75}],[life,{first:29.34,second:25.57}]])for(const [side,end] of Object.entries(ends)){
    let at=0;for(const f of list.filter(f=>f.side===side)){assert.ok(f.from<=at,`${side} ${f.name[0]}`);at=Math.max(at,f.to)}
    assert.equal(at,end,side)
  }
})
