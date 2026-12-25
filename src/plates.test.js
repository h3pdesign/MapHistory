import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'

const read=name=>JSON.parse(readFileSync(new URL('../public/inventions/'+name,import.meta.url)))
test('every original drawing belongs to an invention, says where it comes from and has its picture',()=>{
  const known=new Set(read('browse.json').inventions.map(([year,title])=>year+' '+title))
  for(const [event,plates] of Object.entries(read('plates/plates.json'))){
    assert(known.has(event),event)
    for(const {picture,title,kind,credit,licence,source,parts} of plates){
      assert(existsSync(new URL('../public/inventions/plates/'+picture,import.meta.url)),picture)
      assert(title.length===2&&title.every(Boolean)&&credit&&licence,event)
      assert(['original','redrawn'].includes(kind),event)
      assert(source.startsWith('https://'),event)
      for(const part of parts)assert.equal(part.length,3,event)
    }
  }
})
