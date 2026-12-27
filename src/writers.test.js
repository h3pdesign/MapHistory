import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
const root=new URL('../public/',import.meta.url)
const read=async name=>JSON.parse(await readFile(new URL(name+'.json',root),'utf8'))
const {writers,licences}=await read('writers/writers'),byId=new Map(writers.map(w=>[w.id,w]))
const again='Run python3 scripts/writers.py: '
const both=(pair,name)=>assert.ok(pair.length===2&&pair.every(Boolean),name)

test('every writer has a life, works and places in both languages, known friends and events',async()=>{
  const files=(await readdir(new URL('history/',root))).filter(file=>/^index-\d+\.json$/.test(file))
  const events=new Set((await Promise.all(files.map(file=>read('history/'+file.slice(0,-5))))).flat().map(row=>row[0]+' '+row[9])),maps=await read('writers/maps')
  assert.equal(byId.size,writers.length)
  for(let hall=1;hall<=10;hall++)assert.ok(writers.some(w=>w.hall===hall),'hall '+hall)
  for(const id of ['fontane','shakespeare','austen','dickens'])assert.ok(byId.has(id),id)
  for(const w of writers){
    for(const pair of [w.name,w.land,w.short,w.life])both(pair,w.id)
    assert.ok(w.hall>=1&&w.hall<=10&&w.works.length&&w.places.length&&w.sources.length,w.id)
    assert.ok(maps[w.id],again+w.id)
    for(const [[year],title,,en,de] of w.works){assert.ok(year&&title,w.id);both([en,de],title)}
    for(const [id,en,de] of w.kin){assert.ok(byId.has(id)&&id!==w.id,`${w.id}: ${id}`);both([en,de],w.id)}
    for(const [year,title] of w.events)assert.ok(events.has(year+' '+title),`${w.id}: ${year} ${title}`)
    // Whoever died less than 70 years ago is not quoted.
    if(w.quote)assert.ok(w.died[0]<1956,w.id)
  }
})

test('every portrait of a writer is there and free',async()=>{
  const portraits=new Set((await readdir(new URL('writers/people/',root))).map(file=>file.slice(0,-5)))
  assert.deepEqual([...portraits].sort(),writers.filter(w=>w.portrait).map(w=>w.id).sort(),again+'portraits')
  for(const {id,portrait} of writers)if(portrait)assert.match(licences[portrait[2]][0],/^(Public domain|CC0|CC BY(-SA)? \d.*)$/,id)
})

test('the room of Theodor Fontane has his novels, walks and ballads',async()=>{
  const {life,novels,truth,places,poems}=await read('writers/fontane')
  assert.ok(life.length&&truth.length)
  assert.equal(novels.length,17)
  assert.ok(novels.some(([,title])=>title==='Effi Briest'))
  for(const [x,y,book,name,en,de] of places){assert.ok(x>0&&x<100&&y>0&&y<100&&book>=1&&book<=5,name);both([en,de],name)}
  assert.deepEqual(poems.map(poem=>poem.id),['ribbeck','maynard','tay'])
  for(const {id,verses} of poems)for(const line of verses.flat())both(line,id)
})
