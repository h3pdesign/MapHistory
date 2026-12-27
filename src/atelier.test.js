import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {ateliers,easels} from './ateliers/index.js'

const {works}=JSON.parse(await readFile(new URL('../public/art/art.json',import.meta.url)))
test('every artist at work has a known painting, all pictures and complete chapters',async()=>{
  assert.deepEqual(easels.map(e=>e[0]),Object.keys(ateliers))
  for(const [id,load] of Object.entries(ateliers)){
    const data=await load(),file=name=>access(new URL('../public/'+name,import.meta.url))
    assert.ok(works.some(w=>w.id===id),id)
    for(const n of [1,2])await file(`start/atelier-${id}-${n}.webp`)
    const [,artist,title]=easels.find(e=>e[0]===id)
    for(const [names,all] of [[artist,data.artist],[title,data.title]])assert.deepEqual([names[0],names[1]||names[0]],all)
    if(data.scene.quad){
      assert.equal(data.work,id)
      await file('art/works/'+id+'.webp')
    }
    for(const name of data.scene.quad?['room.webp','front.webp','parts.png']:['work.webp','fresh.webp','room.webp','painter.webp','hand.webp','parts.png'])await file(data.folder+name)
    for(const name of ['world','europe',...data.maps||[]])await file('art/atelier/'+name+'.webp')
    assert.ok(data.steps[0].detail,id)
    for(const step of data.steps){
      const name=id+' '+step.title[0]
      for(const text of [step.title,step.text,step.easel,...step.detail?[step.detail]:[]])assert.ok(text.length===2&&text.every(Boolean),name)
      assert.ok(data.layers[step.paint]&&step.spots.length&&(step.view.length===3||data.scene[step.view]),name)
      assert.ok(step.map==='fit'||step.map.length===3,name)
    }
    for(const [part] of Object.values(data.layers).flat())assert.ok(['all','figure','lines',...Object.keys(data.oval||{}),...data.parts].includes(part),id+' '+part)
    // Whoever names a part has to paint it.
    if(data.scene.quad)assert.deepEqual(data.parts.filter(p=>!Object.values(data.layers).flat().some(l=>l[0]===p)),[],id)
    for(const layers of Object.values(data.layers))if(layers.length)assert.ok(Math.abs(layers.reduce((sum,l)=>sum+l[3],0)-1)<1e-9,id)
  }
})
