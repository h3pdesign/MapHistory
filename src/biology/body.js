import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {fetch} from '../files.js'
import {layers,parts} from './anatomy.js'
import {space} from './space.js'

// The measured body in layers. scripts/anatomy.mjs writes the files.
const tint={aorta:'#c8322b',arteries:'#c8322b',coronary:'#e0503f',lungveins:'#cf4238',cava:'#3f63a8',veins:'#3f63a8',lungarteries:'#4a6fb5',heart:'#a83a34',
  lungs:'#d99a93',airway:'#e3d3bf',larynx:'#e3d3bf',oesophagus:'#c98472',stomach:'#cf8a72',liver:'#87382c',gallbladder:'#5f8a4a',pancreas:'#dcb06f',smallbowel:'#dc9d86',colon:'#c4826c',spleen:'#7a3344',kidneys:'#93412f',adrenals:'#dba851',bladder:'#dcb48a',thymus:'#d9b7a3',eyes:'#f1ece4',ears:'#d9a78a',
  frontal:'#d99a8f',parietal:'#d8b27c',temporal:'#9fb489',occipital:'#8aa9c6',insula:'#b592b8',callosum:'#eee3d0',hippocampus:'#d97f5c',ganglia:'#a88fc4',thalamus:'#cf9a45',ventricles:'#7fb9d6',cerebellum:'#c78793',stem:'#d9bf9a',opticnerve:'#ecd27a',
  discs:'#b9cdd4',ribgristle:'#c3d3d6',nosegristle:'#c3d3d6',teeth:'#fbf8ef',achilles:'#e6dccb',iliotibial:'#d9c3b2',scalp:'#c98f80',diaphragm:'#b3574a'}
let table
const files=new Map
async function layer(id){
  if(!files.has(id))files.set(id,(async()=>{
    table??=await fetch('./biology/body/index.json').then(r=>{if(!r.ok)throw Error('body');return r.json()})
    const [data]=await Promise.all([fetch(`./biology/body/${id}.bin`).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()}),MeshoptDecoder.ready]),bytes=new Uint8Array(data)
    return table[id].map(([part,n,count,x,y,z,vo,vl,io,il])=>{
      const q=new Uint8Array(n*8),index=new Uint32Array(count);MeshoptDecoder.decodeVertexBuffer(q,n,8,bytes.subarray(vo,vo+vl));MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer),count,4,bytes.subarray(io,io+il))
      const from=new Uint16Array(q.buffer),at=new Float32Array(n*3);for(let i=0;i<n;i++){at[i*3]=from[i*4]*1e-4+x;at[i*3+1]=from[i*4+1]*1e-4+y;at[i*3+2]=from[i*4+2]*1e-4+z}
      const g=new T.BufferGeometry;g.setAttribute('position',new T.BufferAttribute(at,3));g.setIndex(new T.BufferAttribute(Uint16Array.from(index),1));g.computeVertexNormals();g.computeBoundingBox()
      return [part,g]
    })
  })().catch(error=>{files.delete(id);throw error}))
  return files.get(id)
}
// Glass that shows most at its edges.
const glassy=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=.1+1.5*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'glass';return m}

/** The body on a stage. change({part}) tells what was tapped. show(ids) sets the layers, choose(part) lights up one of them and flies there. */
export function bodyStage(host,{label,rests,change,still}={}){
  const meshes=new Map,on=new Set,whole=new T.Box3(new T.Vector3(-.34,0,-.05),new T.Vector3(.34,1.65,.24))
  const s=space(host,{label,still,rests,tap(ray){
    const hits=ray.intersectObjects([...meshes.values()].filter(m=>m.visible&&(m.userData.layer!=='skin'||on.size===1)))
    change?.(hits[0]?.object.userData.part||'')
  }})
  const group=new T.Group;s.scene.add(group);s.fit(whole);s.look(whole,[24,4,1],false)
  let chosen='',time=0,beating=false,asked=0
  function dress(){
    const deep=on.size>1
    for(const [id,m] of meshes){
      const {layer:own}=m.userData,mine=id===chosen,skin=own==='skin',ghost=skin?deep||chosen&&!mine:chosen&&!mine
      m.visible=on.has(own)
      const material=m.material
      const glass=skin&&ghost||!!ghost
      if(material.userData.glass!==glass){
        material.dispose()
        const colour=tint[id]||layers.find(l=>l.id===own).colour
        m.material=glass?glassy(new T.MeshStandardMaterial({color:colour,transparent:true,depthWrite:false,roughness:.5,opacity:skin?.55:.38}))
          :new T.MeshPhysicalMaterial({color:colour,roughness:own==='bones'?.62:own==='skin'?.6:.42,clearcoat:own==='bones'||own==='skin'?0:.35,clearcoatRoughness:.45,sheen:own==='skin'?.4:0,sheenColor:new T.Color('#ffb59a')})
        m.material.userData.glass=glass
      }
      m.castShadow=!glass;m.receiveShadow=!glass;m.renderOrder=glass?skin?3:2:0
      if(!glass)m.material.emissive.set(mine?'#5a2408':'#000')
    }
    s.request()
  }
  async function show(ids){
    const mine=++asked,sets=await Promise.all(ids.map(async id=>[id,await layer(id)]))
    if(mine!==asked)return
    on.clear()
    for(const [id,list] of sets){
      on.add(id)
      for(const [part,g] of list)if(!meshes.has(part)){
        const m=new T.Mesh(g.clone(),new T.MeshStandardMaterial);m.userData={part,layer:id};meshes.set(part,m);group.add(m)
      }
    }
    if(chosen&&!on.has(meshes.get(chosen)?.userData.layer))chosen=''
    // What beats and breathes.
    beating=!s.calm&&(on.has('blood')||on.has('organs'))
    dress();s.each(move)
  }
  const pivot=new Map
  const swell=(id,by,lift=0)=>{
    const m=meshes.get(id);if(!m)return
    if(!pivot.has(id))pivot.set(id,m.geometry.boundingBox.getCenter(new T.Vector3))
    const p=pivot.get(id);m.scale.setScalar(by);m.position.copy(p).multiplyScalar(1-by);m.position.y+=lift
  }
  function move(past){
    if(!beating)return false
    time+=past
    // Seventy beats and fourteen breaths a minute.
    const b=time*70/60%1,pump=Math.exp(-(((b-.18)/.09)**2)),breath=Math.sin(time*14/60*2*Math.PI)*.5+.5
    swell('heart',1-.055*pump);swell('coronary',1-.055*pump)
    for(const id of ['lungs','airway','lungarteries','lungveins'])swell(id,1+(id==='lungs'?.028:.008)*breath)
    swell('diaphragm',1,-.006*breath);swell('liver',1,-.004*breath);swell('stomach',1,-.004*breath);swell('spleen',1,-.003*breath)
    return true
  }
  return {show,layers:on,canvas:s.canvas,free:s.free,paint:s.paint,
    async choose(id,fly=true){
      const part=parts.find(p=>p.id===id)
      if(part&&!on.has(part.layer))await show([...on,part.layer])
      chosen=part?id:''
      dress()
      if(!fly)return
      if(!part)return s.look(whole,[24,4,1])
      const box=meshes.get(id).geometry.boundingBox.clone(),size=box.getSize(new T.Vector3)
      box.expandByScalar(Math.max(.03,size.length()*.18))
      const back=['trapezius','latissimus','erector','gluteus','hamstrings','calf','achilles','deepcalf','shoulderdeep','hipdeep','triceps','scapula','occipital','sacrum','kidneys','cuff'].includes(id)
      s.look(box,[back?205:id==='callosum'||part.layer==='brain'?68:24,part.layer==='brain'?12:5,1])
    },
    view(angle){s.look(whole,[angle,4,1])},
    dispose(){s.dispose()}}
}
