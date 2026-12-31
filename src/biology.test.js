import {bodyMesh} from './biology/body.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {woman,change} from './biology/woman.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {Box3} from 'three'
import {animals,halls} from './biology/animals.js'
import {models,planOf} from './biology/models.js'
import {creature} from './biology/creature.js'
import {layers,parts} from './biology/anatomy.js'
import {beginnings,touches} from './biology/touchList.js'
import {makers} from './biology/lifeModels.js'
import {inner,sinew} from './biology/inner.js'
import {makers as skinMakers} from './biology/skinBlock.js'
import {skinModels,skinParts} from './biology/skinTexts.js'
import {grain,hollow} from './biology/tissue.js'
import {models as lifeList,organs,weeks} from './biology/lifeTexts.js'

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const events=new Set(readdirSync(new URL('../data/',import.meta.url)).filter(f=>f.startsWith('chronology')).flatMap(f=>read('../data/'+f).split('\n')).map(row=>{const [head,en]=row.split('|');return head.replace('~','').split(' ')[0]+' '+en}))

test('every animal has a hall, a story in two languages, a source, a model and a picture',()=>{
  const stills=JSON.parse(read('./biology/stills.json'))
  assert.equal(new Set(animals.map(a=>a.id)).size,animals.length)
  for(const {id,hall,name,what,text,size,source,href,event} of animals){
    assert.ok(halls.some(h=>h.id===hall),id)
    for(const pair of [name,what,text,size])assert.ok(pair.length===2&&pair.every(s=>s?.length>1),id)
    assert.ok(source&&/^https:\/\//.test(href)&&!/wikipedia/.test(href),id)
    assert.ok(models[id],id+' has no model')
    assert.equal(stills[id]?.length,2,id+' has no picture')
    assert.ok(existsSync(new URL(`../public/biology/animals/${id}.webp`,import.meta.url)),id)
    if(event)assert.ok(events.has(event),id+': no event '+event)
  }
  assert.deepEqual(Object.keys(models).sort(),animals.map(a=>a.id).sort())
})

test('every model builds, moves and stays finite',()=>{
  for(const {id} of animals){
    const animal=creature(planOf(id),{fine:34})
    animal.turn(1.3,1,1)
    const box=new Box3().setFromObject(animal.group,true)
    assert.ok([...box.min.toArray(),...box.max.toArray()].every(v=>Number.isFinite(v)&&Math.abs(v)<40),id)
    // What walks stands on the ground.
    if(!planOf(id).sea&&!planOf(id).air)assert.ok(Math.abs(animal.box.min.y)<animal.box.max.y*.06,id+' hovers at '+animal.box.min.y)
  }
})

test('coats have their hairs, and an animal passes smoothly from standing to running',()=>{
  for(const id of ['marengo','hachiko','dolly','cherami','mammoth','trex']){
    const animal=creature(planOf(id),{fine:34,hairs:400}),[skin,hair]=animal.group.children,bones=skin.skeleton.bones,was=bones.map(b=>b.rotation.z)
    assert.equal(!!hair,id!=='trex',id)
    if(hair){assert.ok(hair.geometry.instanceCount>20,id);assert.ok([...hair.geometry.attributes.root.array,...hair.geometry.attributes.way.array].every(Number.isFinite),id)}
    for(let i=0;i<240;i++){
      animal.turn(i/60,Math.min(2,i/40),0,1/60)
      bones.forEach((b,k)=>{assert.ok(Math.abs(b.rotation.z-was[k])<.45,id+': '+b.name+' jerks');was[k]=b.rotation.z})
    }
  }
})

test('every part of the body has its shape and every shape its text',()=>{
  const index=JSON.parse(read('../public/biology/body/index.json'))
  for(const {id} of layers)assert.deepEqual(index[id].map(row=>row[0]).sort(),parts.filter(p=>p.layer===id).map(p=>p.id).sort(),id)
  for(const {id,name,text} of parts)assert.ok([...name,...text].every(s=>s?.length>1),id)
})

test('the refined body meshes retain measured points, valid triangles and the full range of vertex indices',async()=>{
  await MeshoptDecoder.ready
  const table=JSON.parse(read('../public/biology/body/index.json'))
  for(const {id} of layers){
    const bytes=readFileSync(new URL('../public/biology/body/'+id+'.bin',import.meta.url))
    let original=0,refined=0
    for(const row of table[id]){
      const [part,n,count]=row,g=bodyMesh(bytes,row),{position,normal}=g.attributes
      assert.ok(position.count>=n&&normal.count===position.count,part)
      assert.ok(position.array.every(Number.isFinite)&&normal.array.every(Number.isFinite),part)
      assert.ok(g.index.count%3===0&&g.index.count>=count,part)
      assert.ok(g.index.array.every(i=>i<position.count),part)
      if(position.count>65535)assert.ok(g.index.array.some(i=>i>65535),part)
      original+=count;refined+=g.index.count
    }
    assert.ok(refined>original&&refined<=4*original,id)
  }
})

test('the woman is shaped from the measured man: wider arch and hips, narrower shoulders, no point torn away',()=>{
  const wider=(x,y,z,layer='bones')=>woman(x,y,z,layer)[0]/x
  assert.ok(wider(.035,.765,.07)>1.1&&wider(.13,1.33,.07)<.9&&wider(.12,.9,.05)>1)
  assert.ok(woman(0,1.6,.1,'bones')[0]===0)
  for(const layer of ['skin','muscles','bones','organs','blood'])for(let y=.01;y<1.64;y+=.01)for(let x=.005;x<.34;x+=.005){
    const a=woman(x,y,.08,layer),b=woman(x+.001,y+.001,.081,layer)
    assert.ok(a.every(Number.isFinite)&&Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<.006,`${layer} ${x} ${y}`)
  }
})

test('every exhibit is drawn, named in two languages, and leads to a part of the body',()=>{
  for(const [list,file] of [[touches,'touch'],[beginnings,'beginning']]){
    const code=read(`./biology/${file}.js`)
    for(const {id,title,hint,organ} of list){
      assert.ok(code.includes(`export function ${id}(s){`),id)
      assert.ok([...title,...hint].length===4,id)
      if(organ)assert.ok(parts.some(p=>p.id===organ),organ)
    }
  }
})

test('the discoveries about the body lead to entries of the museum of science',()=>{
  const source=[['bodyWing','found'],['lifeWing','lifeFound']].map(([file,list])=>read(`./biology/${file}.js`).split(`const ${list}=[[`)[1].split(']]')[0]).join('],['),keys=[...source.matchAll(/(?:^|\[)'(-?\d+ (?:[^'\\]|\\')+)',/g)].map(m=>m[1].replaceAll("\\'","'"))
  assert.ok(keys.length>=15)
  const entries=new Set(JSON.parse(read('../public/science/science.json')).rows.map(r=>r[0]+' '+r[1]))
  for(const key of keys)assert.ok(entries.has(key),key)
})

test('every model of the beginning of life builds, and each number on it has a text in two languages',()=>{
  for(const {id,parts:own,steps} of lifeList){
    const model=id==='child'?makers.child(weeks.slice(1))():makers[id](),shown=new Set
    for(let i=0;i<(id==='child'?weeks.length-1:steps?.length||1);i+=id==='child'?5:1){model.jump?.(i);for(const [part,at] of Object.entries(model.marks)){assert.ok(own.includes(part)&&at.every(Number.isFinite),id+' '+part);shown.add(part)}}
    assert.deepEqual([...shown].sort(),[...own].sort(),id)
    const box=new Box3().setFromObject(model.group);assert.ok([...box.min.toArray(),...box.max.toArray()].every(Number.isFinite),id)
  }
  const drawn=[...read('./biology/lifeWing.js').matchAll(/\[\d+,\d+,'(\w+)'\]/g)].map(m=>m[1])
  assert.ok(drawn.length>20)
  for(const id of [...drawn,...lifeList.flatMap(m=>m.parts)])assert.ok(organs[id]?.length===4&&organs[id].every(s=>s.length>1),id)
})

test('adult female skin has bilateral contours and fits the Apple TV morph encoding',async()=>{
  await MeshoptDecoder.ready
  const row=JSON.parse(read('../public/biology/body/index.json')).skin.find(([part])=>part==='skin')
  const g=bodyMesh(readFileSync(new URL('../public/biology/body/skin.bin',import.meta.url)),row)
  const [offset,normal]=change(g,'skin'),at=g.attributes.position.array
  assert.ok(normal.every(Number.isFinite))
  const points=at.map((a,i)=>a+offset[i])
  assert.ok(offset.every((d,i)=>Math.round(-d/.12*255+(i%3===1?21:128))>=0&&Math.round(-d/.12*255+(i%3===1?21:128))<=255))
  const front=(x,y,r)=>{
    let z=-Infinity
    for(let i=0;i<points.length;i+=3)if(Math.abs(points[i]-x)<r&&Math.abs(points[i+1]-y)<r)z=Math.max(z,points[i+2])
    assert.ok(Number.isFinite(z))
    return z
  }
  for(const s of [-1,1]){
    assert.ok(front(s*.011,.704,.004)>front(0,.704,.003)+.005)
    assert.ok(front(s*.06,1.12,.01)>front(0,1.12,.01)+.03)
  }
  g.dispose()
})

test('study labels cover each structure, sections cross the trunk and joints return to neutral',async()=>{
  const {latin,pose,section,lesson,stages}=await import('./biology/study.js')
  const {BufferGeometry,Float32BufferAttribute}=await import('three')
  for(const p of parts)assert.ok(latin[p.id]?.length,p.id)
  for(const [name,ids] of Object.entries(stages)){
    const seen=new Set()
    for(let t=0;t<10;t+=.1)seen.add(lesson(name,t).id)
    assert.deepEqual(seen,new Set(ids))
    for(const id of ids)assert.ok(latin[id])
  }
  assert.deepEqual(['sagittal','coronal','axial'].map(name=>section(name,50).axis),[0,2,1])
  for(const [id,pivot,sign] of [['forearm',[.21,1.052,.065],1],['tibia',[.08,.407,.068],-1]]){
    const g=new BufferGeometry(),[x,y,z]=pivot
    g.setAttribute('position',new Float32BufferAttribute([...pivot,x,y-.2,z,x+.01,y-.2,z],3))
    const {position}=g.attributes,rest=position.array.slice()
    pose(g,id,90,90)
    assert.ok(Math.abs(position.getY(1)-y)<1e-6&&Math.abs(position.getZ(1)-z-.2*sign)<1e-6)
    pose(g,id,0,0)
    assert.deepEqual(position.array,rest)
    g.dispose()
  }
})

test('the block of skin shows every part that it names',()=>{
  const {group,marks}=skinMakers.skin(),box=new Box3().setFromObject(group)
  assert.deepEqual(Object.keys(marks).sort(),Object.keys(skinParts).sort());assert.deepEqual(skinModels[0].parts,Object.keys(skinParts))
  for(const [id,at] of Object.entries(marks))assert.ok(at.every(Number.isFinite)&&box.min.y<=at[1]&&at[1]<=box.max.y,id)
  for(const [id,words] of Object.entries(skinParts))assert.ok(words.length===4&&words.every(s=>s.length>3),id)
})

test('muscles end in tendons, and the inside has its close looks, but not the skin and the organs of reproduction',async()=>{
  await MeshoptDecoder.ready
  for(const {id,layer} of parts)if(['skin','female','male'].includes(layer))assert.equal(inner(layer,id),'',id)
  const bytes=readFileSync(new URL('../public/biology/body/muscles.bin',import.meta.url)),rows=JSON.parse(read('../public/biology/body/index.json')).muscles
  for(const id of ['biceps','quadriceps','calf']){
    const g=bodyMesh(bytes,rows.find(r=>r[0]===id));grain(g);sinew(g);hollow(g)
    const cord=g.attributes.sinew.array;let tendon=0,flesh=0;for(const v of cord){assert.ok(v>=0&&v<=1,id);v>.6?tendon++:v<.2&&flesh++}
    assert.ok(tendon>cord.length*.01&&flesh>cord.length*.5,`${id}: ${tendon} ${flesh} ${cord.length}`)
    assert.ok(g.attributes.hollow.array.every(Number.isFinite),id)
  }
})
