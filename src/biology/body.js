import {landmarks,soften} from './surface.js'
import * as T from 'three'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {fetch} from '../files.js'
import {anterior,closed,layers,only as single,parts} from './anatomy.js'
import {lesson,pose,section,studyColour,views} from './study.js'
import {space} from './space.js'
import {calm,hairline,lashes} from './face.js'
import {strands} from './hair.js'
import {grain,hollow,tissue} from './tissue.js'
import {change as reshape,woman} from './woman.js'

// The measured body in layers. scripts/anatomy.mjs writes the files.
export const tint={aorta:'#c8322b',arteries:'#c8322b',coronary:'#e0503f',lungveins:'#cf4238',cava:'#3f63a8',veins:'#3f63a8',lungarteries:'#4a6fb5',heart:'#a83a34',
  lungs:'#d99a93',airway:'#e3d3bf',larynx:'#e3d3bf',oesophagus:'#c98472',stomach:'#cf8a72',liver:'#87382c',gallbladder:'#5f8a4a',pancreas:'#dcb06f',smallbowel:'#dc9d86',colon:'#c4826c',spleen:'#7a3344',kidneys:'#93412f',adrenals:'#dba851',bladder:'#dcb48a',thymus:'#d9b7a3',womb:'#d0697c',ovaries:'#ecd2b2',vagina:'#d98a86',clitoris:'#c9607a',testicles:'#ead8c8',ducts:'#8aa6cf',vesicles:'#e3b56c',prostate:'#c9805e',penis:'#cf8f86',eyes:'#f1ece4',ears:'#d9a78a',hair:'#33201a',breasts:'#d89a7c',longhair:'#4f2c1c',
  frontal:'#d99a8f',parietal:'#d8b27c',temporal:'#9fb489',occipital:'#8aa9c6',insula:'#b592b8',callosum:'#eee3d0',hippocampus:'#d97f5c',ganglia:'#a88fc4',thalamus:'#cf9a45',ventricles:'#7fb9d6',cerebellum:'#c78793',stem:'#d9bf9a',opticnerve:'#ecd27a',
  // Distinguish neighbouring muscle groups and the deeper muscles under them.
  deltoid:'#bb5546',pectoral:'#a43c36',trapezius:'#b64e42',cuff:'#8c3833',shoulderdeep:'#903830',serratus:'#c46551',latissimus:'#9e3b32',
  biceps:'#b94b3e',brachialis:'#8d332d',forearmext:'#be5948',abs:'#be5542',intercostal:'#8b3731',erector:'#96352f',hipdeep:'#8b312d',
  quadriceps:'#b94e40',sartorius:'#d57a63',hamstrings:'#943b35',calf:'#b24a3b',deepcalf:'#8b3933',shin:'#be5948',
  discs:'#b9cdd4',ribgristle:'#c3d3d6',nosegristle:'#c3d3d6',teeth:'#fbf8ef',achilles:'#e6dccb',iliotibial:'#d9c3b2',scalp:'#c98f80',diaphragm:'#b3574a'}
// Tendons, teeth, cartilage and glass-like parts stay smooth.
const smooth=new Set(['teeth','eyes','achilles','iliotibial','discs','ribgristle','nosegristle','ventricles','callosum']),net={heart:.55,stomach:.3,smallbowel:.45,colon:.3,bladder:.3,lungs:.25,womb:.35,penis:.3,frontal:.35,parietal:.35,temporal:.35,occipital:.35,insula:.35,cerebellum:.2,eyes:.2}
export const look=(layer,id)=>/hair$/.test(id)?{kind:'hair',size:.0016}:smooth.has(id)?{kind:'organ',size:.003,deep:.25}:layer==='muscles'?{kind:'fibre',size:.0011}:layer==='bones'?{kind:'bone',size:.0016}:layer==='skin'?{kind:'skin',size:.0009}:{kind:'organ',size:id==='lungs'||id==='liver'?.0016:.0011,vessels:net[id]||0}
// The hand-shaped male surface joins the shaft and scrotum in one continuous mesh.
// Recess their shared contour in the diagram, leaving the skin attachment and internal organs fixed.
function separateContour(g){
  const at=g.attributes.position.array
  for(let i=0;i<at.length;i+=3){
    const x=Math.abs(at[i]),y=at[i+1],z=at[i+2]
    if(z<=.155||y>=.748||y<=.684||x>=.03)continue
    const front=T.MathUtils.smoothstep(z,.155,.176),upper=1-T.MathUtils.smoothstep(y,.724,.748)
    const edge=Math.hypot(x,Math.max(0,.708-y))
    const fold=1-T.MathUtils.smoothstep(Math.abs(edge-.0145),0,.009)
    at[i+2]-=.0055*front*upper*fold
  }
  g.computeVertexNormals()
}
/** Restore the measured landmarks, then round long, curved edges. Both the atlas and TV use this mesh. */
export function bodyMesh(bytes,[part,n,count,x,y,z,vo,vl,io,il,step=.1]){
  const q=new Uint8Array(n*8),index=new Uint32Array(count)
  MeshoptDecoder.decodeVertexBuffer(q,n,8,bytes.subarray(vo,vo+vl))
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer),count,4,bytes.subarray(io,io+il))
  const from=new Uint16Array(q.buffer),at=new Float32Array(n*3),base=[x,y,z]
  for(let i=0;i<n;i++)for(let c=0;c<3;c++)at[i*3+c]=from[i*4+c]*step/1e3+base[c]
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(at,3))
  g.setIndex(new T.BufferAttribute(Uint16Array.from(index),1))
  g.computeVertexNormals()
  if(!/hair$/.test(part))roundEdges(g)
  // The two skin shapes share their topology. Split long edges locally before morphing
  // so the chest and pelvic contours have support even on the flatter reference surface.
  if(part==='skin'){
    soften(g)
    roundEdges(g,'surface')
    roundEdges(g,'skin')
    g.userData.surface=true
    landmarks(g)
    roundEdges(g,'face')
    calm(g)
    soften(g)
  }
  if(['humerus','forearm','femur','patella','tibia','fibula'].includes(part))roundEdges(g,'joints')
  if(part==='vagina')roundEdges(g,'vagina')
  if(part==='outer')separateContour(g)
  g.computeBoundingBox()
  return g
}

// A cubic Hermite midpoint, with the chord projected onto each endpoint's tangent plane.
// Leave sharp seams and tiny triangles alone. Adjacent triangles share the same new vertex.
function roundEdges(g,region){
  const at=g.attributes.position.array,normal=g.attributes.normal.array,ix=g.index.array
  const n=at.length/3,edges=new Map,added=[],faces=new Uint32Array(ix.length*4)
  // A shift smaller than a sixth of the shortest adjacent altitude keeps thin faces from folding over.
  const limit=new Float32Array(n).fill(.00055)
  const a=new T.Vector3,b=new T.Vector3,c=new T.Vector3
  for(let k=0;k<ix.length;k+=3){
    const i=ix[k],j=ix[k+1],l=ix[k+2]
    a.fromArray(at,i*3);b.fromArray(at,j*3).sub(a);c.fromArray(at,l*3).sub(a)
    const span=Math.max(b.lengthSq(),c.lengthSq(),b.distanceToSquared(c))
    const shift=span?Math.sqrt(b.cross(c).lengthSq()/span)/6:0
    limit[i]=Math.min(limit[i],shift);limit[j]=Math.min(limit[j],shift);limit[l]=Math.min(limit[l],shift)
  }
  function middle(a,b){
    const i=a*3,j=b*3,x=at[j]-at[i],y=at[j+1]-at[i+1],z=at[j+2]-at[i+2]
    const length2=x*x+y*y+z*z
    let threshold=.0018
    if(region==='joints'){
      const yMid=at[i+1]+y*.5
      if(Math.abs(yMid-1.052)>.052&&Math.abs(yMid-.407)>.058&&Math.abs(yMid-.815)>.034&&Math.abs(yMid-.074)>.032&&Math.abs(yMid-1.323)>.042&&Math.abs(yMid-.81)>.047)return -1
      threshold=.0028
    }else if(region==='skin'||region==='surface'){
      const side=Math.abs(at[i]+x*.5),height=at[i+1]+y*.5,front=at[i+2]+z*.5
      if(side<.043&&height>.687&&height<.827&&front>.096)threshold=.0024
      else if(side<.15&&height>1.125&&height<1.32&&front>.13)threshold=.004
      else if(region==='surface'){
        // Keep small digits and facial features, with a coarser budget for the trunk.
        const digits=height<.115||side>.212&&height<.86
        const joint=height>.35&&height<.49||height>1.28&&height<1.38||height>.985&&height<1.12&&side>.159
        threshold=(digits||height>1.42) ? .003 : joint ? .0045 : .01
      }else return -1
    }else if(region==='face'){
      const side=Math.abs(at[i]+x*.5),height=at[i+1]+y*.5
      if(side>.07||height<1.435||height>1.575||at[i+2]+z*.5<.13)return -1
      threshold=Math.abs(height-1.5265)<.013||Math.abs(height-1.4695)<.013||Math.abs(height-1.49)<.012&&side<.024?.0014:.0021
    }else if(region==='vagina')threshold=.00135
    if(length2<threshold**2||Math.min(limit[a],limit[b])<.00003)return -1
    const dot=normal[i]*normal[j]+normal[i+1]*normal[j+1]+normal[i+2]*normal[j+2]
    if(dot<.45||(!region&&dot>.999))return -1
    const key=Math.min(a,b)*n+Math.max(a,b)
    if(edges.has(key))return edges.get(key)
    const u=x*normal[i]+y*normal[i+1]+z*normal[i+2]
    const v=x*normal[j]+y*normal[j+1]+z*normal[j+2]
    if(!region&&(Math.abs(v-u)<.0006||u*v>0))return -1
    const mid=n+added.length/3,scale=u*v>0?0:Math.min(.125,Math.min(limit[a],limit[b])/Math.max(1e-9,Math.abs(v-u)))
    for(let k=0;k<3;k++)added.push((at[i+k]+at[j+k])*.5+scale*(v*normal[j+k]-u*normal[i+k]))
    edges.set(key,mid)
    return mid
  }
  let end=0
  function triangle(a,b,c){faces[end++]=a;faces[end++]=b;faces[end++]=c}
  // Rotate a triangle so its one split edge is AB or its two split edges are AB and BC.
  function split(a,b,c,ab,bc){
    triangle(a,ab,c)
    if(bc<0)triangle(ab,b,c)
    else{triangle(ab,b,bc);triangle(ab,bc,c)}
  }
  for(let k=0;k<ix.length;k+=3){
    const a=ix[k],b=ix[k+1],c=ix[k+2],ab=middle(a,b),bc=middle(b,c),ca=middle(c,a)
    if(ab<0&&bc<0&&ca<0)triangle(a,b,c)
    else if(ab>=0&&ca<0)split(a,b,c,ab,bc)
    else if(bc>=0&&ab<0)split(b,c,a,bc,ca)
    else if(ca>=0&&bc<0)split(c,a,b,ca,ab)
    else{triangle(a,ab,ca);triangle(ab,b,bc);triangle(ca,bc,c);triangle(ab,bc,ca)}
  }
  if(!added.length)return
  const points=new Float32Array(at.length+added.length)
  points.set(at);points.set(added,at.length)
  g.setAttribute('position',new T.BufferAttribute(points,3))
  g.setIndex(new T.BufferAttribute(points.length/3>=65535?faces.slice(0,end):new Uint16Array(faces.subarray(0,end)),1))
  g.deleteAttribute('normal')
  g.computeVertexNormals()
}

let table
const files=new Map
async function layer(id){
  if(!files.has(id))files.set(id,(async()=>{
    table??=await fetch('./biology/body/index.json').then(r=>{if(!r.ok)throw Error('body');return r.json()})
    const [data]=await Promise.all([fetch(`./biology/body/${id}.bin`).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()}),MeshoptDecoder.ready]),bytes=new Uint8Array(data)
    return table[id].map(row=>{
      const g=bodyMesh(bytes,row)
      if(id==='muscles')grain(g)
      if(row[0]==='skin')hollow(g)
      if(/hair$/.test(row[0]))hairline(g)
      return [row[0],g]
    })
  })().catch(error=>{files.delete(id);throw error}))
  return files.get(id)
}
// Glass that shows most at its edges.
const glassy=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','diffuseColor.a*=.1+1.5*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.4);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'glass';return m}

/** The body on a stage. change({part}) tells what was tapped. show(ids) sets the layers, choose(part) lights up one of them and flies there, shape('woman'|'man') changes the body. only names the parts of a single model. */
export function bodyStage(host,{label,rests,change,still,only,phase}={}){
  const meshes=new Map,on=new Set,whole=new T.Box3(new T.Vector3(-.34,0,-.05),new T.Vector3(.34,1.65,.24))
  const s=space(host,{label,still,rests,floor:!still,tap(ray){
    const hits=ray.intersectObjects([...meshes.values()].filter(m=>m.visible&&(m.userData.layer!=='skin'||on.size===1)))
    change?.(hits.find(h=>!cut||cut.distanceToPoint(h.point)>=0)?.object.userData.part||'')
  }})
  const group=new T.Group;s.scene.add(group);s.fit(whole);s.look(whole,[24,4,1],false)
  const manly={value:1}
  // The backs of the hands look away from the sun.
  const lamp=new T.DirectionalLight('#fff1dc',0);lamp.position.set(.9,1.5,-1.2);s.scene.add(lamp)
  let chosen='',time=0,beating=false,asked=0,form=0,goal=0
  let isolated=false,cut=null,mode='natural',cycle='rest',elbow=0,knee=0,highlight=''
  const opacity={}
  function study(options){
    const moving=elbow!==options.elbow||knee!==options.knee
    if(options.cycle!==cycle){
      if(cycle==='food')for(const id of ['oesophagus','stomach','smallbowel','colon'])swell(id,1)
      time=0;highlight='';phase?.('')
    }
    ;({mode,cycle,elbow,knee}=options)
    Object.assign(opacity,options.opacity)
    const plane=section(options.plane,options.depth)
    cut=plane?new T.Plane(new T.Vector3().setComponent(plane.axis,-1),plane.d):null
    s.renderer.clippingPlanes=cut?[cut]:[]
    if(moving)for(const [id,m] of meshes)pose(m.geometry,id,elbow,knee)
    if(options.frame==='section')s.look(whole,plane?[plane.angle,plane.elevation,1]:[24,4,1],false)
    if(options.frame==='joint')s.look(whole,[68,6,1],false)
    if(options.frame==='lesson'){
      const focus=new T.Box3(new T.Vector3(-.2,.72,-.03),new T.Vector3(.2,1.44,.24))
      s.look(focus,[12,4,1])
    }
    dress();s.each(move)
  }
  function dress(){
    const deep=on.size>1,home=meshes.get(chosen)?.userData.layer
    for(const [id,m] of meshes){
      const {layer:own}=m.userData,mine=id===chosen||id==='coronary'&&chosen==='heart',skin=own==='skin',ghost=closed[id]||skin&&closed[chosen]?false:skin?deep||chosen&&!mine:chosen&&!mine&&!(own===home&&(own==='female'||own==='male')) // These organs are understood together.
      m.visible=(!isolated||mine)&&on.has(own)&&(!only||only.includes(id))&&(!closed[id]||!deep&&closed[id]===(goal?'woman':'man'))&&(!single[id]||single[id]===(goal?'woman':'man'))
      const alpha=opacity[own]??1
      if(alpha===0)m.visible=false
      if(/hair$/.test(id)&&m.visible){
        comb(m)
        for(const child of m.children)child.visible=alpha===1
      }
      const material=m.material
      const veil=id==='breasts'&&!mine,glass=veil||skin&&ghost||!!ghost
      if(material.userData.glass!==glass){
        material.dispose()
        const colour=tint[id]||layers.find(l=>l.id===own).colour
        m.material=glass?glassy(new T.MeshStandardMaterial({color:colour,transparent:true,depthWrite:false,roughness:.5,opacity:veil?1.4:skin?.55:.38}))
          :tissue(new T.MeshPhysicalMaterial({color:colour,roughness:own==='bones'?.62:own==='skin'?.6:.44,clearcoat:own==='bones'||own==='skin'?0:.3,clearcoatRoughness:.4,sheen:own==='skin'&&!/hair$/.test(id)?.4:0,sheenColor:new T.Color('#ffb59a')}),{...look(own,id),nails:id==='skin'&&table.nails,manly:id==='skin'&&manly})
        if(!glass&&/hair$/.test(id))Object.assign(m.material,{roughness:1,specularIntensity:.15})
        m.material.userData.glass=glass
      }
      const mat=m.material,fade=glass||alpha<1,side=cut?T.DoubleSide:T.FrontSide
      if(mat.side!==side||mat.transparent!==fade)mat.needsUpdate=true
      mat.side=side;mat.transparent=fade;mat.depthWrite=!fade
      mat.opacity=alpha*(glass?veil?1.4:skin?.55:.38:1)
      mat.color.set(studyColour(mode,id,own,tint[id]||layers.find(l=>l.id===own).colour))
      if(/hair$/.test(id)&&mode==='natural')mat.color.multiplyScalar(.6) // The ground between the single hairs.
      m.castShadow=!fade;m.receiveShadow=!fade;m.renderOrder=fade?skin?3:2:0
      mat.emissive.set(mine?'#2a0f04':'#000');mat.emissiveIntensity=1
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
        const m=new T.Mesh(g.clone(),new T.MeshStandardMaterial);m.userData={part,layer:id};meshes.set(part,m);group.add(m);if(goal)bend(m);pose(m.geometry,part,elbow,knee)
      }
    }
    if(chosen&&!on.has(meshes.get(chosen)?.userData.layer))chosen=''
    // What beats and breathes.
    beating=!s.calm&&(on.has('blood')||on.has('organs'))
    dress();s.each(move)
  }
  /** Lays single hairs on the hair, once it is seen. They stand in the shape of the one who wears them. */
  function comb(m){
    if(m.children.length)return
    const g=m.geometry,own=(name)=>{const list=g.attributes[name].array.slice(),other=closed[m.userData.part]==='woman'&&g.morphAttributes[name]?.[0].array;if(other)for(let i=0;i<list.length;i++)list[i]+=other[i];return list}
    m.add(strands(own('position'),own('normal'),g.index.array,closed[m.userData.part]==='woman',g.userData.edge))
    const skin=meshes.get('skin')?.geometry;if(skin)m.add(lashes(skin.attributes.position.array,skin.attributes.normal.array,closed[m.userData.part]==='woman'&&skin.morphAttributes.position?.[0].array))
  }
  /** Gives a mesh the second shape, once it is needed. */
  function bend(m){
    const g=m.geometry
    if(!g.morphAttributes.position){
      pose(g,m.userData.part,0,0)
      const [at,normal]=reshape(g,m.userData.layer)
      pose(g,m.userData.part,elbow,knee)
      g.morphTargetsRelative=true;g.morphAttributes={position:[new T.BufferAttribute(at,3)],normal:[new T.BufferAttribute(normal,3)]}
      m.updateMorphTargets();m.material.needsUpdate=true
    }
    m.morphTargetInfluences[0]=form
  }
  // The box of a part in the shape that is shown or is coming.
  const box=id=>{const {geometry:g}=meshes.get(id);if(!goal)return g.boundingBox.clone();const b=new T.Box3,p=new T.Vector3,{array:a}=g.attributes.position,{array:d}=g.morphAttributes.position[0];for(let i=0;i<a.length;i+=3)b.expandByPoint(p.set(a[i]+d[i],a[i+1]+d[i+1],a[i+2]+d[i+2]));return b}
  const pivot=new Map
  const swell=(id,by,lift=0)=>{
    const m=meshes.get(id);if(!m)return
    if(!pivot.has(id))pivot.set(id,box(id).getCenter(new T.Vector3))
    const p=pivot.get(id);m.scale.setScalar(by);m.position.copy(p).multiplyScalar(1-by);m.position.y+=lift
  }
  function move(past){
    const change=form!==goal
    if(change){
      form=goal>form?Math.min(goal,form+past/.9):Math.max(goal,form-past/.9)
      for(const m of meshes.values())if(m.morphTargetInfluences)m.morphTargetInfluences[0]=form*form*(3-2*form)
      manly.value=1-form
    }
    if(cycle==='pause'||cycle==='rest'&&!beating)return change
    time+=past
    const cue=lesson(cycle,time)
    if(cue){
      if(highlight!==cue.id){
        const previous=meshes.get(highlight)
        if(previous)previous.material.emissive.set(highlight===chosen?'#2a0f04':'#000')
        highlight=cue.id;phase?.(highlight)
      }
      const m=meshes.get(highlight)
      if(m){m.material.emissive.set('#ff9a35');m.material.emissiveIntensity=.08+.46*cue.amount}
    }
    // Seventy beats and fourteen breaths a minute.
    const b=time*70/60%1,pump=Math.exp(-(((b-.18)/.09)**2)),breath=Math.sin(time*14/60*2*Math.PI)*.5+.5
    swell('heart',1-.055*pump);swell('coronary',1-.055*pump)
    for(const id of ['lungs','airway','lungarteries','lungveins'])swell(id,1+(id==='lungs'?.028:.008)*breath)
    swell('diaphragm',1,-.006*breath);swell('liver',1,-.004*breath);swell('stomach',1,-.004*breath);swell('spleen',1,-.003*breath)
    if(cue&&cycle==='food')for(const id of ['oesophagus','stomach','smallbowel','colon'])swell(id,1-(id===highlight?.035*cue.amount:0))
    return true
  }
  /** Woman or man. The body changes in about a second, or at once for those who want no movement. */
  function shape(name){
    const next=+(name==='woman');if(next===goal)return
    goal=next;pivot.clear();if(s.calm){form=goal;manly.value=1-form}
    for(const m of meshes.values())if(goal||m.morphTargetInfluences)bend(m)
    dress();s.each(move)
  }
  return {show,shape,study,layers:on,canvas:s.canvas,free:s.free,paint:s.paint,
    async choose(id,fly=true,study=false){
      const part=parts.find(p=>p.id===id)
      if(part&&!on.has(part.layer))await show([...on,part.layer])
      chosen=part?id:''
      isolated=study&&anterior.includes(chosen)
      if(fly)lamp.intensity=0
      dress()
      if(!fly)return
      if(!part)return s.look(whole,[24,4,1])
      const own=box(id),size=own.getSize(new T.Vector3)
      own.expandByScalar(Math.max(.015,size.length()*.11))
      if(anterior.includes(id))return s.look(own,[0,0,1])
      const back=['trapezius','latissimus','erector','gluteus','hamstrings','calf','achilles','deepcalf','shoulderdeep','hipdeep','triceps','scapula','occipital','sacrum','kidneys','cuff'].includes(id)
      s.look(own,[back?205:id==='callosum'||part.layer==='brain'?68:24,part.layer==='brain'?12:5,1])
    },
    /** Flies close to the face or a hand on the closed skin. */
    near(id){
      const {box:corners,from,lamp:lit}=views.find(v=>v.id===id),own=new T.Box3
      for(const corner of corners)own.expandByPoint(new T.Vector3(...goal?woman(...corner,'skin'):corner))
      lamp.intensity=lit?1.9:0;s.look(own,from)
    },
    view(angle,height=4){const all=new T.Box3;if(only)for(const id of only)all.union(box(id));s.look(only?all:whole,[angle,height,1],!still)},
    dispose(){s.dispose()}}
}
