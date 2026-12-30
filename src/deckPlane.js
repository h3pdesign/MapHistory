import * as T from 'three'
import {buildPlane,sign} from './planeModel.js'
import {navalPlaneForms} from './navalPlaneForms.js'
import {wheel} from './navalPlaneParts.js'
import {start} from './partMarks.js'

// The flight models have their wheels stowed. For parking, take the tyre radii and
// approximate attachment points from their wheel wells. Extension is estimated.
const legs={sbd:[2.74,-.6,1.75,.38],tbd:[3.05,-.8,1.98,.41],tbf:[3.95,.05,2.35,.42],sb2c:[4.07,-.4,2.4,.4],
  f4f:[2.25,-.32,.72,.325],f6f:[2.62,-.48,1.62,.4],judy:[3,-.32,1.8,.31],kate:[2.52,-.65,1.9,.4],zero:[2.32,-.52,1.68,.32]}
function parked(name,form){
  const gear=legs[({martlet:'f4f',hellcat:'f6f',avenger:'tbf',zero44:'zero'})[name]||name]
  if(!gear)return form
  return {...form,extra(kit){
    form.extra({...kit,lowering:true})
    const [x,y,z,r]=gear,h=-form.L*.2+r
    for(const s of [-1,1]){
      const axle=[x-.25,h,s*(z+.15)]
      kit.rod([x,y,s*z],axle,.065,kit.materials.steel)
      kit.rod([x+.45,y,s*z*.85],axle,.035,kit.materials.steel)
      wheel(kit,...axle,r)
    }
  }}
}

// Project the gallery's vector markings onto the actual wing and fuselage.
// A small offset separates each layer from the underlying paint.
function markings(form,group,points,triangles){
  if(!form.signs)return
  const {kind,wing,body}=form.signs
  const ray=new T.Raycaster()
  function badge(flat,side,x,y,r){
    const skin=group.children.filter(o=>o.geometry?.userData.marks?.[0]?.[1]?.kind===(flat?'wing':'fuselage'))
    let path=[],lift=.008
    function project(u,v){
      ray.ray.origin.set(.44*form.L-x-(flat?v:u),flat?10:y-v,flat?y-u:side*10)
      ray.ray.direction.set(0,flat?-1:0,flat?0:-side)
      const hit=ray.intersectObjects(skin,false)[0]
      if(!hit)return
      const {x:a,y:b,z:c}=hit.point
      return [a-.02*form.L,b+(flat?lift:0),c+(flat?0:lift*side),0,flat?1:0,flat?0:side]
    }
    const ink={
      beginPath(){path=[]},lineTo(u,v){path.push([u,v])},closePath(){},save(){},restore(){},translate(){},
      arc(a,b,r){for(let i=0;i<20;i++)path.push([r*Math.cos(i*Math.PI/10),r*Math.sin(i*Math.PI/10)])},
      fillRect(a,b,w,h){path=[[a,b],[a+w,b],[a+w,b+h],[a,b+h]];this.fill()},
      fill(){
        lift+=.006
        const face=[[0,0],...path].map(([u,v])=>project(u,v))
        if(face.some(p=>!p))return
        const colour=new T.Color(this.fillStyle).toArray(),first=points.length
        for(const p of face)points.push([...p,colour])
        for(let i=1;i<face.length;i++)triangles.push(first,first+i,first+(i===face.length-1?1:i+1))
      }
    }
    sign(ink,flat&&kind==='raf'?'rafB':kind,0,0,r,true,side)
  }
  for(const s of [-1,1]){
    if(body)badge(false,s,...body)
    if(!wing||s>0&&kind==='usa')continue
    const [z,f,r]=wing,i=form.wing.findIndex(row=>row[0]>=z)
    if(i<1)continue
    const a=form.wing[i-1],b=form.wing[i],t=(z-a[0])/(b[0]-a[0])
    badge(true,s,(a[1]+f*a[2])*(1-t)+(b[1]+f*b[2])*t,s*z,r)
  }
}

// Flatten the gallery model once per type on this ship. Keep the propeller transforms,
// local normals and paint in the hull mesh, without textures or extra draw calls.
function airframe(name,form){
  const model=parked(name,form),made=buildPlane(model,{mounted:true}),points=[],triangles=[]
  const p=new T.Vector3(),n=new T.Vector3(),normal=new T.Matrix3()
  made.group.updateMatrixWorld(true)
  made.group.traverse(o=>{
    if(!o.isMesh||!o.visible)return
    const {index,attributes:{position,normal:direction,color}}=o.geometry,first=points.length
    const paint=o.material.transparent?[.075,.16,.22]:o.material.color.toArray()
    normal.getNormalMatrix(o.matrixWorld)
    for(let i=0;i<position.count;i++){
      p.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld)
      n.fromBufferAttribute(direction,i).applyNormalMatrix(normal)
      const tint=color?[color.getX(i),color.getY(i),color.getZ(i)]:paint
      points.push([p.x-.02*form.L,p.y,p.z,n.x,n.y,n.z,tint])
    }
    for(let i=0;i<(index?.count??position.count);i++)triangles.push(first+(index?index.getX(i):i))
  })
  markings(form,made.group,points,triangles)
  // Rotate a parked taildragger until its main wheels and tailwheel both touch the deck.
  if(model!==form||['swordfish','val','aeromarine'].includes(name)){
    const contact=rear=>points.reduce((best,p)=>(p[0]<-.28*form.L)===rear&&p[1]<best[1]?p:best,[0,Infinity])
    const [x,y]=contact(false),[tx,ty]=contact(true),pitch=Math.atan2(ty-y,x-tx),c=Math.cos(pitch),s=Math.sin(pitch)
    for(const p of points)for(const i of [0,3]){
      const a=p[i],b=p[i+1]
      p[i]=a*c-b*s;p[i+1]=a*s+b*c
    }
  }
  const low=points.reduce((y,p)=>Math.min(y,p[1]),Infinity)
  for(const p of points)p[1]-=low
  made.dispose()
  return {points,triangles}
}

/** Coordinates in metres, bearing in degrees. The old ship mounts are 42% aft of the nose, the gallery origin is at 44%. */
export function mountedAircraft({using,tint,vertex,index}){
  const built=new Map()
  return (name,x,y,z,turn=0,form=navalPlaneForms[name])=>{
    if(!form)return false
    if(!built.has(name))built.set(name,airframe(name,form))
    const {points,triangles}=built.get(name),angle=turn*Math.PI/180,s=Math.sin(angle),d=Math.cos(angle)
    start('aircraft')
    using({kind:5},()=>{
      let first
      for(const [u,v,w,a,b,c,colour] of points){
        tint(colour)
        const i=vertex([x+u*d-w*s,y+v,z+u*s+w*d],[a*d-c*s,b,a*s+c*d])
        first??=i
      }
      for(const i of triangles)index.push(first+i)
    })
    return true
  }
}
