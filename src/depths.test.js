import test from 'node:test'
import assert from 'node:assert/strict'
import {access,readFile} from 'node:fs/promises'
import {depths} from './depths/index.js'

const {works}=JSON.parse(await readFile(new URL('../public/art/art.json',import.meta.url))),file=name=>access(new URL('../public/'+name,import.meta.url))
test('every painting to step into is known, has all its pictures and complete steps in both languages',async()=>{
  for(const [id,load] of Object.entries(depths)){
    const {work,folder,scene,title,artist,theme,steps}=await load(),whole=pair=>pair.length===2&&pair.every(Boolean)
    assert.equal(work,id)
    assert.ok(works.some(w=>w.id===id)&&[title,artist,theme].every(whole),id)
    let layers=[]
    if(scene.flat)await file(scene.flat.src.slice(2))
    else{
      const about=JSON.parse(await readFile(new URL('../public/'+folder+'about.json',import.meta.url)));layers=about.layers.map(l=>l.name)
      assert.ok(about.near[0]>0&&about.near[1]>=about.near[0],id)
      for(const l of about.layers)for(const end of ['.webp','-q.png',...l.light?['-n.webp','-c.webp']:[]])await file(folder+l.name+end)
    }
    for(const layer of [scene.wall,scene.walk?.layer].filter(Boolean))assert.ok(layers.includes(layer),id+' '+layer)
    for(const s of steps){
      assert.ok([s.title,s.text,...[s.detail,s.done,s.word].filter(Boolean)].every(whole),id+' '+s.title[0])
      assert.equal(!!s.goal,!!s.done,s.title[0])
      // What a step sets differently from the others must be there to change.
      if(s.tools.some(tool=>['sun','height'].includes(tool)))assert.ok(scene.light.sun,s.title[0])
      if(s.tools.includes('glow')||s.hold)assert.ok(scene.light.candle,s.title[0])
    }
    assert.ok(steps.at(-1).save,id)
  }
})
