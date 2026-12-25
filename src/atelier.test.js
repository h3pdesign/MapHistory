import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {ateliers} from './ateliers/index.js'

const {works}=JSON.parse(await readFile(new URL('../public/art/art.json',import.meta.url)))
test('every artist at work has a known painting, all pictures and complete chapters',async()=>{
  for(const [id,load] of Object.entries(ateliers)){
    const data=await load(),file=name=>access(new URL('../public/'+name,import.meta.url))
    assert.ok(works.some(w=>w.id===id),id)
    for(const name of ['work.webp','fresh.webp','room.webp','painter.webp','hand.webp','parts.png'])await file(data.folder+name)
    for(const name of ['world','europe',...data.maps||[]])await file('art/atelier/'+name+'.webp')
    for(const step of data.steps){
      const name=id+' '+step.title[0]
      for(const text of [step.title,step.text,step.easel])assert.ok(text.length===2&&text.every(Boolean),name)
      assert.ok(data.layers[step.paint]&&step.spots.length&&step.view.length===3,name)
      assert.ok(step.map==='fit'||step.map.length===3,name)
    }
    for(const layers of Object.values(data.layers))if(layers.length)assert.ok(Math.abs(layers.reduce((sum,l)=>sum+l[3],0)-1)<1e-9,id)
  }
})
