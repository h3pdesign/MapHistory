// The guns that stand for the artillery in the land battles of the TV app, from src/land. TV/BattleGuns.swift draws them. Called by scripts/tv-collections.mjs.
import {mkdir,writeFile} from 'node:fs/promises'
import * as T from 'three'
import {cannons,buildCannon} from '../src/land/cannons.js'
import {buildGun} from '../src/land/guns.js'

/** Patches of paint do not show at this size, so that a painted part keeps its first colour. */
class Paper{
  getContext(){
    const paper=this,nothing=()=>({addColorStop(){}})
    return new Proxy({},{get:()=>nothing,set:(_,key,value)=>{if(key==='fillStyle')paper.colour??=value;return true}})
  }
}

/** Each corner takes 16 bytes: the place in shares of the length of the gun, the light it gets and its colour. x points forward, y up, z to the right. */
function mesh(id){
  const {group,box,length,dispose}=(Object.hasOwn(cannons,id)?buildCannon:buildGun)(id,.34),rows=[],p=new T.Vector3(),n=new T.Vector3(),c=new T.Color()
  const add=(p,n,metal,colour)=>{
    if(Math.max(...p.map(Math.abs))>=2)throw Error('The gun '+id+' is too large')
    const b=Buffer.alloc(16)
    p.forEach((v,k)=>b.writeInt16LE(Math.round(v*16383),2*k))
    n.forEach((v,k)=>b.writeInt8(Math.round(Math.max(-1,Math.min(1,v))*127),8+k))
    b.writeInt8(Math.round(metal*127),11)
    colour.forEach((v,k)=>b.writeUInt8(Math.round(v*255),12+k))
    rows.push(b)
  }
  for(const {geometry,material} of group.children){
    const at=geometry.attributes.position,normal=geometry.attributes.normal,order=geometry.index,turn=new T.Matrix3().getNormalMatrix(group.matrixWorld)
    c.copy(material.color)
    // The paint of a carriage lies on a white sheet. Its colour is toned down as the others are.
    if(material.map)c.set(material.map.image.colour).multiplyScalar(.62)
    const colour=c.getHexString().match(/../g).map(v=>parseInt(v,16)/255)
    for(let i=0;i<(order?.count??at.count);i++){
      const k=order?order.getX(i):i
      p.fromBufferAttribute(at,k).applyMatrix4(group.matrixWorld);n.fromBufferAttribute(normal,k).applyMatrix3(turn).normalize()
      add([(p.x-(box.max.x+box.min.x)/2)/length,(p.y-box.min.y)/length,p.z/length],n.toArray(),material.metalness,[...colour,1])
    }
  }
  dispose()
  // The plate of earth and its edge, which takes the colour of the army. Neither has a light side.
  const disc=(radius,low,colour,wide=radius)=>{
    for(let i=0;i<48;i++){
      const [a,b]=[i,i+1].map(k=>[Math.cos(k/24*Math.PI),Math.sin(k/24*Math.PI)]),flat=[0,0,0],foot=low-.045
      for(const q of [[0,low,0],[a[0]*radius,low,a[1]*radius],[b[0]*radius,low,b[1]*radius],
        [a[0]*radius,low,a[1]*radius],[a[0]*wide,foot,a[1]*wide],[b[0]*wide,foot,b[1]*wide],[a[0]*radius,low,a[1]*radius],[b[0]*wide,foot,b[1]*wide],[b[0]*radius,low,b[1]*radius]])add(q,flat,0,colour)
    }
  }
  disc(.5,-.0125,[1,1,1,0],.52)
  disc(.44,0,[0xef/255,0xe6/255,0xcf/255,1])
  return Buffer.concat(rows)
}

export async function packGuns(out,ids){
  const before=globalThis.document
  globalThis.document={createElement:()=>new Paper()}
  try{
    await mkdir(out+'/guns',{recursive:true})
    let corners=0
    for(const id of ids){
      const data=mesh(id)
      corners+=data.length/16
      await writeFile(`${out}/guns/${id}.mesh`,data)
    }
    console.log(`Guns: ${ids.length} models for the battles, ${Math.round(corners/3/ids.length)} triangles each`)
  }finally{globalThis.document=before}
}
