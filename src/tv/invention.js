// The inventions of src/inventions as models that can be used, for the Apple TV app. three.js only keeps their parts here: the corners go to
// the app once, and for each picture the places of all parts, their light and the sheets that were painted anew. TV/SeaView.swift draws them.
import * as T from 'three'
import {buildInvention} from '../inventions/index.js'
import {start} from '../inventions/use.js'
import {buildObject} from '../napoleonMuseum/models.js'
import {buildAtom,buildSpecimen,fine} from '../chemistry/specimens.js'
import {elementOf} from '../chemistry/elements.js'
import {say} from '../labs/bench.js'
import {modelKit,tint,METAL,PAINT,SIDE,WOOD} from '../modelKit.js'
import {flush} from './canvas.js'
import {FINE,LACQUER,give,plate,reliefs,sheets,show} from './stand.js'

const native=globalThis.native
// Kinds of the shader in scripts/tv-sea.mjs that only these models have: a sheet, a picture that shines by itself, a halo that faces the viewer,
// blown glass, a halo that also shows on a bright wall, and signs without a ground.
const SHEET=20,LAMP=21,HALO=22,GLASS=23,VEIL=24,SIGNS=25,CARD=[[-.5,-.5,0,0],[.5,-.5,1,0],[.5,.5,1,1],[-.5,-.5,0,0],[.5,.5,1,1],[-.5,.5,0,1]]
/** The numbers of a part for each picture: its place, colour and whether it is seen, light of its own and how clear it is. */
const EACH=20
const kindOf=m=>m.userData.clear?GLASS:m.map?m.isMeshBasicMaterial?LAMP:m.polygonOffset||m.emissiveMap?SIGNS:m.bumpMap?FINE+reliefs.indexOf(m.bumpScale):SHEET:m.metalness>.7?METAL:m.clearcoat>0?LACQUER:PAINT
let night=null,model=null,items=[],off=null,lamps=[],numbers=null,before=null,painted=new Map()

/** Builds the model and gives what the app needs to know of it. bench is that of src/labs/bench.js. */
export async function invention(id,title,sub){
  const made=await buildInvention(id)
  // Illustrated studies turn on the stand. Where a motion is provided, the remote can also run and stop it.
  made.use??=bench=>{
    bench.tell(say('Illustrative reconstruction. Details and proportions are approximate.','Anschauliche Rekonstruktion. Details und Proportionen sind geschätzt.'))
    if(!made.run)return
    let moving=false
    const button=bench.button(say(...(made.motion||['Run the model','Modell starten'])),()=>{
      moving=!moving
      button.setAttribute('aria-pressed',String(moving))
    })
    button.setAttribute('aria-pressed','false')
    return dt=>{if(moving)made.run(dt)}
  }
  return stand(made,title,sub)
}
/** An object of the Napoleon museum. Only the arms of the telegraph can be moved. */
export async function object(id,title,sub){
  const made=await buildObject(id)
  // The beam of the telegraph and its arms rise far above the mast.
  if(made.send)made.box.max.y+=.6
  made.use=bench=>{
    if(made.send)for(const [i,...words] of [[1,'One arm','Ein Arm'],[0,'Beam','Balken'],[2,'Other arm','Anderer Arm']])bench.button(say(...words),()=>made.send(i,1))
    return made.run
  }
  return stand(made,title,sub)
}
/** An element of the museum of chemistry: the piece in its show case and its atom. What a browser draws many times at once stands here as single parts. */
export async function element(sign,title,sub){
  fine.share=.6
  const piece=buildSpecimen(sign),atom=buildAtom(elementOf(sign)),group=new T.Group(),shown=new T.Group(),box=new T.Box3(),spot=new T.Vector3()
  shown.add(piece.group);shown.updateMatrixWorld(true)
  piece.group.traverse(o=>{if(o.isInstancedMesh){const p=o.geometry.attributes.position,m=new T.Matrix4();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);for(let k=0;k<p.count;k++)box.expandByPoint(spot.fromBufferAttribute(p,k).applyMatrix4(m))}}else if(o.isMesh)box.expandByObject(o)})
  for(const own of [shown,atom.group])single(own)
  const {x,y,z}=box.getSize(new T.Vector3()),size=Math.max(x,y,z),wide=new T.Box3().setFromObject(atom.group).getSize(spot).x,holder=new T.Group()
  holder.add(atom.group);holder.scale.setScalar(size*1.15/wide);holder.position.set((box.min.x+box.max.x)/2,box.min.y+size*.42,(box.min.z+box.max.z)/2);holder.visible=false
  group.add(shown,holder)
  let time=0,view='piece'
  const made={group,box,span:x,length:z,felt:'#24443a',look:piece.view||[24,14,1.05],run(){},use(bench){
    const press=(words,on,act)=>{const b=bench.button(say(...words),()=>{on=!on;b.setAttribute('aria-pressed',String(on));act(on)});b.setAttribute('aria-pressed',String(on));return b},own=[]
    const choice=bench.choice(say('Shown','Gezeigt'),[['piece',say('Element','Element')],['atom','Atom']],view,id=>{
      view=id;choice.set(id);shown.visible=id==='piece';holder.visible=id==='atom';for(const b of own)b.hidden=id==='atom'
      if(night&&id==='atom'){night=false;piece.lightOff(false);own.at(-1).setAttribute('aria-pressed','false')}
      bench.tell(id==='atom'?say('Shells after Bohr, to count the electrons. Real electrons have no paths, and an atom is far emptier than this.','Schalen nach Bohr, um die Elektronen zu zählen. Echte Elektronen haben keine Bahnen, und ein Atom ist weit leerer als hier.'):'')
    })
    if(piece.act)own.push(press(piece.act.name,piece.act.on,on=>piece.act.run(on)))
    if(piece.dark)own.push(press(['Switch off the light','Licht ausschalten'],false,on=>{night=on;piece.lightOff(on)}))
    night=false
    return past=>{time+=past;(view==='atom'?atom:piece).step?.(time,past)}
  }}
  return stand(made,title,sub)
}
/** Takes instanced meshes apart: small ones become one mesh, of larger ones each piece is drawn with the same corners. */
function single(root){
  const all=[];root.traverse(o=>{if(o.isInstancedMesh)all.push(o)})
  for(const many of all){
    const {geometry,material,parent,count}=many,m=new T.Matrix4(),place=new T.Group()
    many.updateMatrix();place.applyMatrix4(many.matrix);place.visible=many.visible
    if((geometry.index||geometry.attributes.position).count*count<12000){
      const flat=geometry.index?geometry.toNonIndexed():geometry,p=flat.attributes.position,n=flat.attributes.normal,at=new Float32Array(p.count*count*3),to=new Float32Array(at.length),tone=many.instanceColor&&new Float32Array(at.length),v=new T.Vector3(),turn=new T.Matrix3()
      for(let i=0,o=0;i<count;i++){
        many.getMatrixAt(i,m);turn.getNormalMatrix(m)
        for(let k=0;k<p.count;k++,o+=3){v.fromBufferAttribute(p,k).applyMatrix4(m).toArray(at,o);v.fromBufferAttribute(n,k).applyMatrix3(turn).normalize().toArray(to,o);if(tone)for(let j=0;j<3;j++)tone[o+j]=many.instanceColor.array[i*3+j]}
      }
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('normal',new T.BufferAttribute(to,3))
      if(tone)g.setAttribute('color',new T.BufferAttribute(tone,3))
      place.add(new T.Mesh(g,material))
    }else for(let i=0;i<count;i++){const one=new T.Mesh(geometry,material);many.getMatrixAt(i,m);one.applyMatrix4(m);place.add(one)}
    parent.add(place);parent.remove(many)
  }
}
/** Whether the light in the room was switched on or off since the last time, else nothing. */
export function lights(){const was=toldNight;toldNight=night;return night!==was&&night!==null?night:undefined}
let toldNight=null
export function stand(made,title,sub){
  return bench=>{
    endInvention()
    model=made
    const canvas=document.createElement('canvas'),{group}=made
    bench.screen.append(canvas)
    made.live=null
    start(bench,made,{canvas,camera:null,settle(){}})
    group.updateMatrixWorld(true)
    const min=made.box.min.clone(),max=made.box.max.clone(),foot=made.foot||made.box,x0=(foot.min.x+foot.max.x)/2,z0=(foot.min.z+foot.max.z)/2,size=Math.max(made.span,made.length,max.y),soil=size*.018
    off=new T.Matrix4().makeTranslation(-x0,-min.y,-z0)
    const parts=[]
    group.traverse(o=>{if(o.isMesh)parts.push(o);else if(o.isSprite&&o.renderOrder!==9)parts.push(o);else if(o.isPointLight)lamps.push(o)})
    // Glass comes after what is seen through it, and halos last of all.
    const rank=o=>o.isSprite?3:o.material.isMeshBasicMaterial?1:o.material.userData.clear||o.material.transparent&&(o.material.polygonOffset||o.material.emissiveMap)?2:o.material.transparent&&o.material.opacity<.95?2:0
    parts.sort((a,b)=>rank(a)-rank(b)||a.renderOrder-b.renderOrder)
    sheets(parts.filter(o=>o.isMesh))
    const rows=[],drawn=new Map()
    let at=0
    items=parts.map(part=>{
      const from=at,g=part.geometry,m=part.material,kind=part.isSprite?m.blending===T.NormalBlending?VEIL:HALO:kindOf(m),image=m.map&&kind>=SHEET?m.map.image:null,same=!part.isSprite&&drawn.get(g)
      if(same?.kind===kind)return {part,from:same.from,count:same.count,rank:rank(part),image}
      if(part.isSprite){for(const [x,y,u,v] of CARD)rows.push([x,y,0,0,0,1,u,v,1,1,1,kind]);at+=6}
      else{
        const p=g.attributes.position.array,n=g.attributes.normal.array,t=g.attributes.uv?.array,weave=kind>=FINE&&kind<LACQUER?m.map.repeat.x:1,tone=m.vertexColors||g.attributes.color?g.attributes.color?.array:null,index=g.index?.array,count=index?.length??p.length/3
        const own=new Float32Array(count*12)
        for(let k=0,o=0;k<count;k++,o+=12){
          const i=index?index[k]:k
          for(let j=0;j<3;j++){own[o+j]=p[i*3+j];own[o+3+j]=n[i*3+j];own[o+8+j]=tone?tone[i*3+j]:1}
          if(t){own[o+6]=t[i*2]*weave;own[o+7]=t[i*2+1]*weave}
          own[o+11]=kind
        }
        if(m.flatShading)facet(own)
        rows.push(own);drawn.set(g,{from:at,count,kind});at+=count
      }
      return {part,from,count:at-from,rank:rank(part),image}
    })
    const all=new Float32Array(at*12)
    let to=0
    for(const row of rows){all.set(row,to);to+=row.length}
    native.mesh('ship',all,null)
    numbers=new Float32Array(items.length*EACH+8);before=null;painted=new Map()
    // The base of the website: felt on a wooden foot with the name on it.
    const long=foot.max.x-foot.min.x+size*.12,deep=foot.max.z-foot.min.z+size*.12,high=size*.055,kit=modelKit()
    kit.using({kind:PAINT,colour:tint(made.felt)},()=>kit.box(0,-soil,0,long*.965,soil,deep*.965-size*.012,{cut:soil*.4}))
    kit.using({kind:WOOD,colour:tint('#4a2a18')},()=>{kit.box(0,-soil-high,0,long,high,deep,{cut:high*.25});kit.box(0,-soil-high*1.31,0,long*1.07,high*.42,deep*1.13,{cut:high*.15})})
    give('stand',kit.made().mesh)
    const name=plate(title,sub),broad=Math.min(long*.62,high*.8*1024/192)
    flush()
    show('plate',name)
    const look=made.look||[34,12,1.02]
    return {length:size,beam:made.span,box:[min.x-x0,0,min.z-z0,max.x-x0,max.y-min.y,max.z-z0],dry:true,land:true,from:-long/2,to:long/2,mid:0,long,wide:deep,sea:soil,high:high*1.31,lip:0,
      plate:[0,-soil-high*.5,deep/2+.004*size,broad,broad*192/1024],look,items:items.map(({from,count,rank,image})=>({from,count,rank,picture:image?'sheet'+image.canvas.id:undefined}))}
  }
}
/** Three corners of a face with one direction, as for things that are cut. */
function facet(rows){
  for(let o=0;o<rows.length;o+=36){
    const [ax,ay,az,bx,by,bz]=[0,1,2,12,13,14].map((k,i)=>i<3?rows[o+12+k]-rows[o+k]:rows[o+12+k]-rows[o+k-12]),x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1
    for(let k=0;k<3;k++){rows[o+k*12+3]=x/l;rows[o+k*12+4]=y/l;rows[o+k*12+5]=z/l}
  }
}
const world=new T.Matrix4(),spot=new T.Vector3()
/** Lets the time go on. The places of the parts go to the app as the mesh 'live', and new pictures by their names. True if anything moved. */
export function moveInvention(past){
  if(!model)return false
  model.live?.(past)
  model.group.updateMatrixWorld(true)
  items.forEach(({part,image},i)=>{
    const o=i*EACH,m=part.material
    let seen=part.visible&&m.opacity>.003
    for(let up=part.parent;up&&seen;up=up.parent)seen=up.visible
    const {elements:e}=world.multiplyMatrices(off,part.matrixWorld)
    for(let r=0;r<3;r++)for(let k=0;k<4;k++)numbers[o+r*4+k]=e[k*4+r]
    // A halo only has a place and its size across and upwards.
    if(part.isSprite){numbers[o]=Math.hypot(e[0],e[1],e[2]);numbers[o+5]=Math.hypot(e[4],e[5],e[6])}
    numbers[o+12]=m.color.r;numbers[o+13]=m.color.g;numbers[o+14]=m.color.b;numbers[o+15]=seen?night===null||m.roughness===undefined?1:1.02+m.roughness:0
    const power=m.emissive?m.emissiveIntensity:0
    numbers[o+16]=power&&m.emissive.r*power;numbers[o+17]=power&&m.emissive.g*power;numbers[o+18]=power&&m.emissive.b*power;numbers[o+19]=m.userData.clear??(m.transparent?m.opacity:1)
    if(image&&seen&&painted.get(image)!==image.canvas.marks){painted.set(image,image.canvas.marks);flush();native.paint('sheet'+image.canvas.id,image.canvas.id)}
  })
  // One lamp lights the parts around it.
  const o=items.length*EACH,lamp=lamps[0]
  if(lamp){
    lamp.getWorldPosition(spot).applyMatrix4(off)
    numbers.set([spot.x,spot.y,spot.z,0,lamp.color.r*lamp.intensity,lamp.color.g*lamp.intensity,lamp.color.b*lamp.intensity,0],o)
  }
  if(before&&numbers.every((v,i)=>v===before[i]))return false
  before=numbers.slice()
  native.mesh('live',numbers,null)
  return true
}
export function endInvention(){
  model?.dispose?.()
  model=null;night=toldNight=null;items=[];lamps=[];numbers=before=null;painted=new Map()
}
