// The museum of biology for the TV app: halls of animals, the human body in layers and the models on the beginning of life, from the lists of the website.
// TV/MuseumTV.swift shows the halls, src/tv/creature.js, body.js and life.js bring the models to the page of TV/TableTV.swift.
import {copyFile,readdir,mkdir,readFile,writeFile} from 'node:fs/promises'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {closed,credit,forms,layers,only,parts} from '../src/biology/anatomy.js'
import {animals,halls} from '../src/biology/animals.js'
import {look} from '../src/biology/body.js'
import {makers} from '../src/biology/lifeModels.js'
import {change} from '../src/biology/woman.js'
import {models,organs,weeks} from '../src/biology/lifeTexts.js'
import {grain} from '../src/biology/tissue.js'
import {beginnings,touches} from '../src/biology/touchList.js'
import * as life from '../src/biology/lifeWing.js'
import {discoveries} from '../src/biology/bodyWing.js'

const wave=n=>n<0?-n*2-1:n*2
/** Neighbours in a list differ little, so only the difference is kept, its low bytes first. That packs far smaller. */
function plane(list,step,bytes){
  const out=new Uint8Array(list.length*bytes)
  for(let i=0;i<list.length;i++){const v=wave(list[i]-(i<step?0:list[i-step]));for(let b=0;b<bytes;b++)out[b*list.length+i]=v>>>b*8&255}
  return out
}
/** Several meshes in one file: places, and if there are any, normals and colours, then the corners of the triangles. TV/Creature.swift reads it. */
export function packed(meshes,finest=1e-4){
  const total=meshes.reduce((n,m)=>n+m.at.length/3,0),low=[Infinity,Infinity,Infinity],high=low.map(v=>-v)
  for(const {at} of meshes)for(let i=0;i<at.length;i++){low[i%3]=Math.min(low[i%3],at[i]);high[i%3]=Math.max(high[i%3],at[i])}
  const scale=Math.max(finest,...high.map((h,c)=>(h-low[c])/65535)),place=[0,1,2].map(()=>new Int32Array(total)),normals=!!meshes[0].normal,colours=!!meshes[0].colour,way=[0,1].map(()=>new Int32Array(total)),tint=[0,1,2].map(()=>new Int32Array(total)),index=[]
  let n=0
  for(const {at,normal,colour,index:own} of meshes){
    for(let i=0;i<own.length;i++)index.push(own[i]+n)
    for(let i=0;i<at.length/3;i++,n++){
      for(let c=0;c<3;c++){place[c][n]=Math.round((at[i*3+c]-low[c])/scale);if(colours)tint[c][n]=colour[i*3+c]}
      if(normals){
        // A direction as a place on the faces of an octahedron
        let [x,y,z]=normal.slice(i*3,i*3+3);const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l;z/=l
        if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)]
        way[0][n]=Math.round((x+1)*127);way[1][n]=Math.round((y+1)*127)
      }
    }
  }
  const head=Buffer.alloc(32);head.writeInt32LE(total,0);head.writeInt32LE(index.length,4);head.writeInt32LE(+normals,8);head.writeInt32LE(+colours,12);low.concat(scale).forEach((v,i)=>head.writeFloatLE(v,16+i*4))
  return Buffer.concat([head,...place.map(p=>plane(p,1,3)),...normals?way.map(p=>plane(p,1,2)):[],...colours?tint.map(p=>plane(p,1,2)):[],plane(index,1,4)])
}

async function body(out,save){
  await MeshoptDecoder.ready
  const table=JSON.parse(await readFile('public/biology/body/index.json','utf8')),kinds=['fibre','organ','bone','skin','','hair'],made={},rough=v=>{if(v<-.5||v>255.5)throw Error('The woman differs too much from the measured body');return Math.max(0,Math.min(255,Math.round(v)))}
  // The woman is made from the measured man, as src/biology/woman.js tells. What only one of the two has is in one file only.
  for(const {id:form} of forms){made[form]={};for(const {id} of layers){
    if(forms.some(f=>f.layer===id&&f.id!==form))continue
    const bytes=new Uint8Array(await readFile(`public/biology/body/${id}.bin`)),meshes=[],own=[]
    let from=0
    for(const [part,n,count,x,y,z,vo,vl,io,il,step=.1] of table[id]){
      if((closed[part]||only[part]||form)!==form)continue
      const q=new Uint8Array(n*8),index=new Uint32Array(count),at=new Float32Array(n*3)
      MeshoptDecoder.decodeVertexBuffer(q,n,8,bytes.subarray(vo,vo+vl));MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer),count,4,bytes.subarray(io,io+il))
      const corners=new Uint16Array(q.buffer);for(let i=0;i<n;i++)for(let c=0;c<3;c++)at[i*3+c]=corners[i*4+c]*step/1e3+[x,y,z][c]
      const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(at,3));g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingBox()
      // Muscles have the way of their fibres in place of a colour.
      let colour
      if(id==='muscles'){grain(g);colour=Array.from(g.attributes.grain.array,v=>Math.round((v+1)*127.5))}
      if(form==='woman'){
        g.computeVertexNormals()
        const [to]=change(g,id)
        // The skin keeps the way back to the measured body, where eyes, lips and nails are drawn. TV/Shaders reads it, see scripts/tv-sea.mjs.
        if(id==='skin')colour=Array.from(to,(v,i)=>rough(-v/.12*255+(i%3===1?21:128)))
        for(let i=0;i<at.length;i++)at[i]+=to[i]
        g.computeBoundingBox()
      }else if(id==='skin')colour=Array.from(at,(_,i)=>i%3===1?21:128)
      const {kind,size,vessels=0,deep=1}=look(id,part),{min,max}=g.boundingBox
      if(colour&&kind!=='fibre'&&kind!=='skin')colour.fill(255)
      own.push({id:part,corners:n,from,count,kind:deep<1?11:7+kinds.indexOf(kind),size,vessels,box:[...min.toArray(),...max.toArray()].map(v=>+v.toFixed(4))})
      meshes.push({at,index,colour});from+=count
    }
    await writeFile(`${out}/biology/${form}-${id}.mesh`,packed(meshes))
    made[form][id]=own
  }}
  await save('biology/body',made)
}

/**
 * The models of the wing on the beginning of life. Their meshes are made here, because the formulas take long. What moves is taken down at some
 * moments: for each thing the three rows of its place, or nothing where it is not to be seen.
 */
async function living(out,save){
  const spot=new T.Matrix4,made={}
  for(const {id,view} of models){
    const model=id==='child'?makers.child(weeks.slice(1))():makers[id](),steps=id==='child'?weeks.length-1:id==='germ'?6:id==='egg'?3:1,between=id==='egg'?8:1,meshes=[],known=new Map,things=[]
    // Weeks and steps come into being when they are first asked for.
    for(let i=0;i<steps;i++)model.jump?.(i)
    const box=new T.Box3
    model.jump?.(0);model.group.updateMatrixWorld(true)
    let from=0
    const range=g=>{
      if(!known.has(g)){
        if(!g.attributes.normal)g.computeVertexNormals()
        const at=g.attributes.position.array,index=g.index?.array||Uint32Array.from({length:at.length/3},(_,i)=>i),c=g.attributes.color?.array
        known.set(g,{from,count:index.length});from+=index.length
        meshes.push({at,normal:g.attributes.normal.array,index,colour:Array.from({length:at.length},(_,i)=>c?Math.round(Math.sqrt(Math.max(0,Math.min(1,c[i])))*255):255)})
      }
      return known.get(g)
    }
    model.group.traverse(o=>{
      if(!o.isMesh)return
      const {color,opacity,transparent,userData}=o.material,look=userData.tissue||{},common={...range(o.geometry),tint:color.toArray().map(v=>+v.toFixed(4)),clear:transparent?opacity:1,size:look.size||.05,vessels:look.vessels||0}
      for(let i=0;i<(o.isInstancedMesh?o.count:1);i++)things.push({o,i:o.isInstancedMesh?i:-1,common})
    })
    const seen=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true}
    const moments=[],marks=[]
    for(let k=0;k<=(steps-1)*between;k++){
      if(between>1)model.moment(k/between);else model.jump?.(k)
      model.group.updateMatrixWorld(true);box.expandByObject(model.group)
      moments.push(things.flatMap(({o,i})=>{
        if(!seen(o))return Array(12).fill(0)
        spot.copy(o.matrixWorld);if(i>=0){const own=new T.Matrix4;o.getMatrixAt(i,own);spot.multiply(own)}
        const {elements:e}=spot
        return [0,1,2].flatMap(r=>[0,1,2,3].map(c=>+e[c*4+r].toFixed(4)))
      }))
      if(k%between===0)marks.push(Object.fromEntries(Object.entries(model.marks).map(([part,at])=>[part,[...at]])))
    }
    const dot=range(new T.SphereGeometry(1,20,14))
    await writeFile(`${out}/biology/life-${id}.mesh`,packed(meshes,1e-6))
    // Equal things in a row are told once.
    const groups=[]
    for(const {common} of things){const last=groups.at(-1);if(last&&last.from===common.from&&last.clear===common.clear&&String(last.tint)===String(common.tint))last.many++;else groups.push({...common,many:1})}
    made[id]={view,between,dot,corners:meshes.map(m=>m.at.length/3),box:[...box.min.toArray(),...box.max.toArray()].map(v=>+v.toFixed(3)),things:groups,moments,marks}
  }
  await save('biology/life',made)
}

/** known gives the number of an event by its year and English title, entry the place of a discovery in the science section. */
export async function packBiology({out,save,copy,known,run,sips}){
  await Promise.all(['biology','biology/animals','museums'].map(name=>mkdir(out+'/'+name,{recursive:true})))
  const eventOf=text=>{
    if(!text)return undefined
    const cut=text.indexOf(' '),id=known.get(text.slice(0,cut)+text.slice(cut+1))
    if(!id)throw Error('No event for an animal: '+text)
    return id
  }
  for(const {id} of animals)await copy('biology/animals/'+id+'.webp')
  await copy('start/biology.webp','biology/body.webp')
  // Photographs of the app itself: its models of life and its exhibits to touch.
  for(const file of await readdir('scripts/tv-biology'))await copyFile('scripts/tv-biology/'+file,`${out}/biology/${file}`)
  await Promise.all([body(out,save),living(out,save)])
  const {bodies,contact,birth,more,methods,lifeFound,sources}=life
  // The sections of the pelvis as pictures. sips knows no style sheets, so each shape gets the colours of src/biology.css itself.
  const css=await readFile('src/biology.css','utf8'),rules=[...css.matchAll(/\.lifeArt ((?:\.\w)+)\{([^}]*)\}/g)].map(([,names,rule])=>[names.slice(1).split('.'),rule.split(';').map(pair=>pair.split(':'))]),lines=/\.lifeArt svg\{([^}]*)\}/.exec(css)[1]
  if(rules.length<15||!lines.includes('stroke:'))throw Error('The colours of the sections in src/biology.css have changed, see scripts/tv-biology.mjs')
  const shown=art=>`<g ${lines.split(';').filter(pair=>pair.startsWith('stroke')).map(pair=>pair.replace(':','="')+'"').join(' ')}>`+art.replace(/<(\w+) ([^>]*?)(\/?)>/g,(_,tag,rest,end)=>{
    const own=(/class="([^"]*)"/.exec(rest)?.[1]||'').split(' '),given=new Map([...rest.matchAll(/([\w-]+)="([^"]*)"/g)].map(([,key,value])=>[key,value]))
    given.delete('class')
    for(const [names,pairs] of rules)if(names.every(name=>own.includes(name)))for(const [key,value] of pairs)given.set(key,value)
    return `<${tag} ${[...given].map(([key,value])=>`${key}="${value}"`).join(' ')}${end}>`
  })+'</g>'
  const sections=[]
  for(const [i,{name,view,art,parts:own}] of bodies.entries()){
    await writeFile(`${out}/biology/section-${i}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="990" viewBox="0 0 440 330">${shown(art)}</svg>`)
    await run(sips,['-s','format','png',`${out}/biology/section-${i}.svg`,'--out',`${out}/biology/section-${i}.png`]);await run('/bin/rm',[`${out}/biology/section-${i}.svg`])
    sections.push({name,about:view,picture:`biology/section-${i}.png`,parts:own.map(([x,y,id])=>{const words=organs[id]||id;return {at:[x/440,y/330],name:words.slice(0,2),text:words.slice(2)}})})
  }
  const chapter=(title,list,text)=>({title,text,cards:list.map(own=>({title:own[0],small:own.length>2?own[1]:undefined,text:own.at(-1)}))})
  await save('biology/tables',[
    ...animals.map(({id,hall,name,what,text,size,source,event})=>({kind:'animal',id,halls:[hall],name,ask:what,when:what,entries:[],picture:`biology/animals/${id}.webp`,event:eventOf(event),text,note:size.map((s,i)=>s+(i?' · Quelle: ':' · Source: ')+source)})),
    {kind:'body',id:'body',halls:['body'],name:['The human body','Der menschliche Körper'],ask:['Skin, muscles, bones, organs, blood and brain in layers','Haut, Muskeln, Knochen, Organe, Blut und Gehirn in Schichten'],when:['Woman and man, after scans of an adult man','Frau und Mann, nach Aufnahmen eines erwachsenen Mannes'],entries:[],
      note:[`Model: ${credit.name}, ${credit.licence}, simplified and coloured. The shapes were measured from scans of an adult man. The woman, her organs and the penis were shaped by hand after textbooks. Every body differs a little. This is no medical advice.`,`Modell: ${credit.name}, ${credit.licence}, vereinfacht und gefärbt. Die Formen wurden aus Aufnahmen eines erwachsenen Mannes gemessen. Die Frau, ihre Organe und der Penis wurden nach Lehrbüchern von Hand geformt. Jeder Körper ist ein wenig anders. Kein medizinischer Rat.`]},
    ...models.map(({id,name,text})=>({kind:'life',id,halls:['life'],name,picture:`biology/life-${id}.webp`,ask:['Beginning of life','Beginn des Lebens'],text,entries:[],note:['Made for this museum. This is no medical advice.','Für dieses Museum gemacht. Kein medizinischer Rat.']})),
    ...[[touches,'touch'],[beginnings,'begin']].flatMap(([list,hall])=>list.map(({id,title,hint})=>({kind:'touch',id,halls:[hall],picture:`biology/touch-${id}.webp`,name:title,ask:hint,entries:[]})))])
  const found=list=>list.map(([key,...name])=>({name,lines:[[key.split(' ')[0].replace(/^-(.*)/,'$1 BCE'),key.split(' ')[0].replace(/^-(.*)/,'$1 v. Chr.')]],go:['science',key]}))
  await save('museums/biology',{title:['Museum of biology','Museum der Biologie'],views:[
    {id:'animals',tab:['Famous animals','Berühmte Tiere'],title:['Famous animals','Berühmte Tiere'],text:['Each animal stands on a stage of its own: it walks, swims or flies, and shows how large it was beside a person.','Jedes Tier steht auf einer eigenen Bühne: Es geht, schwimmt oder fliegt und zeigt, wie groß es neben einem Menschen war.'],
      halls:halls.map(({id,wall,title,text})=>({title,wall,text,standing:animals.filter(a=>a.hall===id).map(a=>({picture:`biology/animals/${a.id}.webp`,ratio:1.25,name:a.name,lines:[a.what],go:['animal',a.id]}))}))},
    {id:'body',tab:['Human body','Menschlicher Körper'],halls:[]},{id:'life',tab:['Beginning of life','Beginn des Lebens'],halls:[]}],
  biology:{body:found(discoveries),life:found(lifeFound),sections,
    chapters:[chapter(['Sexual intercourse','Geschlechtsverkehr'],contact,['What happens in the body.','Was dabei im Körper geschieht.']),chapter(['Birth','Die Geburt'],birth),chapter(['More questions','Weitere Fragen'],more)],
    methods:methods.map(([name,daily,best])=>({name,daily,best})),sources:sources.map(([name])=>name)}})
}
