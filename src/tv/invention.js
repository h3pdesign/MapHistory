// The inventions of src/inventions as models that can be used, for the Apple TV app. three.js only keeps their parts here: the corners go to
// the app once, and for each picture the places of all parts, their light and the sheets that were painted anew. TV/SeaView.swift draws them.
import * as T from 'three'
import {buildInvention} from '../inventions/index.js'
import {start} from '../inventions/use.js'
import {buildObject} from '../napoleonMuseum/models.js'
import {say} from '../labs/bench.js'
import {modelKit,tint,METAL,PAINT,SIDE,WOOD} from '../modelKit.js'
import {flush} from './canvas.js'
import {FINE,LACQUER,give,plate,reliefs,sheets,show} from './stand.js'

const native=globalThis.native
// Kinds of the shader in scripts/tv-sea.mjs that only these models have: a sheet, a picture that shines by itself, and a halo that faces the viewer.
const SHEET=20,LAMP=21,HALO=22,CARD=[[-.5,-.5,0,0],[.5,-.5,1,0],[.5,.5,1,1],[-.5,-.5,0,0],[.5,.5,1,1],[-.5,.5,0,1]]
/** The numbers of a part for each picture: its place, colour and whether it is seen, light of its own and how clear it is. */
const EACH=20
const kindOf=m=>m.map?m.isMeshBasicMaterial?LAMP:m.bumpMap?FINE+reliefs.indexOf(m.bumpScale):SHEET:m.metalness>.7?METAL:m.clearcoat>0?LACQUER:PAINT
let model=null,items=[],off=null,lamps=[],numbers=null,before=null,painted=new Map()

/** Builds the model and gives what the app needs to know of it. bench is that of src/labs/bench.js. */
export async function invention(id,title,sub){
  return stand(await buildInvention(id),title,sub)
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
function stand(made,title,sub){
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
    const rank=o=>o.isSprite?3:o.material.isMeshBasicMaterial?1:o.material.transparent&&o.material.opacity<.95?2:0
    parts.sort((a,b)=>rank(a)-rank(b))
    sheets(parts.filter(o=>o.isMesh))
    const rows=[]
    let at=0
    items=parts.map(part=>{
      const from=at,g=part.geometry,m=part.material,kind=part.isSprite?HALO:kindOf(m),image=kind>=SHEET?m.map.image:null
      if(part.isSprite){for(const [x,y,u,v] of CARD)rows.push([x,y,0,0,0,1,u,v,1,1,1,HALO]);at+=6}
      else{
        const p=g.attributes.position.array,n=g.attributes.normal.array,t=g.attributes.uv?.array,fine=kind>=FINE&&kind<LACQUER?m.map.repeat.x:1,index=g.index?.array,count=index?.length??p.length/3
        const own=new Float32Array(count*12)
        for(let k=0,o=0;k<count;k++,o+=12){
          const i=index?index[k]:k
          for(let j=0;j<3;j++){own[o+j]=p[i*3+j];own[o+3+j]=n[i*3+j];own[o+8+j]=1}
          if(t){own[o+6]=t[i*2]*fine;own[o+7]=t[i*2+1]*fine}
          own[o+11]=kind
        }
        rows.push(own);at+=count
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
    numbers[o+12]=m.color.r;numbers[o+13]=m.color.g;numbers[o+14]=m.color.b;numbers[o+15]=seen?1:0
    const power=m.emissive?m.emissiveIntensity:0
    numbers[o+16]=power&&m.emissive.r*power;numbers[o+17]=power&&m.emissive.g*power;numbers[o+18]=power&&m.emissive.b*power;numbers[o+19]=m.transparent?m.opacity:1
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
  model=null;items=[];lamps=[];numbers=before=null;painted=new Map()
}
