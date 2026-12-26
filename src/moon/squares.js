import * as T from 'three'
import {fetch} from '../files.js'

const {clamp}=T.MathUtils,rad=Math.PI/180,options={premultiplyAlpha:'none',colorSpaceConversion:'none'}

/** Finer square pictures over a globe. A square loads once the coarser picture below it would look soft on the screen.
 * Levels go from coarse to fine: degrees of a square, its pixels, where the count starts, and the squares there are.
 * base is the width in pixels of the picture on the globe itself. picture loads one in place of the browser. */
export function squares({picture=null,parent,radius,direction,levels,base,material,wake,limit,anisotropy}){
  const all=levels.flatMap((level,k)=>{
    const {size,west,north,pixels,tiles,file}=level,coarser=k?levels[k-1].size/levels[k-1].pixels:360/base
    const ids=tiles?[...tiles]:Array.from({length:Math.round(360/size)*Math.round(180/size)},(_,i)=>`${i%Math.round(360/size)}-${Math.floor(i/Math.round(360/size))}`)
    return ids.map(id=>{
      const [x,y]=id.split('-').map(Number),left=west+x*size,top=north-y*size,middle=direction(left+size/2,top-size/2)
      const wide=Math.max(...[0,.5,1].flatMap(a=>[0,.5,1].map(b=>middle.angleTo(direction(left+size*a,Math.max(-90,top-size*b))))))
      return {k,left,top,size,pixels,file:file(id),middle,wide,texel:coarser*rad*radius,mesh:null,state:''}
    })
  })
  const ball=new T.Sphere(),frustum=new T.Frustum(),matrix=new T.Matrix4(),eye=new T.Vector3(),toward=new T.Vector3()
  let loading=0,wanted=[]
  function build(s,map){
    // Finer nets lie a little higher, so that no coarser picture shows through.
    const n=Math.max(4,Math.ceil(s.size*2)),at=[],uv=[],index=[],middle=s.middle.clone().multiplyScalar(radius),r=radius*(1-(levels.length-s.k)*1.2e-5)
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
      const q=direction(s.left+s.size*i/n,clamp(s.top-s.size*j/n,-90,90)).multiplyScalar(r).sub(middle)
      at.push(q.x,q.y,q.z);uv.push(i/n,j/n) // the picture is not turned over
      if(i<n&&j<n){const a=j*(n+1)+i;index.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(at,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(index)
    const made=material(map)
    made.userData.middle?.value.copy(middle)
    const mesh=new T.Mesh(g,made)
    mesh.position.copy(middle)
    mesh.renderOrder=.1*(s.k+1)
    parent.add(mesh)
    return mesh
  }
  function drop(s){
    s.mesh.removeFromParent();s.mesh.geometry.dispose();s.mesh.material.userData.map?.dispose();s.mesh.material.map?.dispose();s.mesh.material.dispose()
    s.mesh=null;s.state=''
  }
  async function load(s){
    s.state='loading';loading++
    try{
      let map=await picture?.(s.file)
      if(!map){
        const reply=await fetch(s.file)
        if(!reply.ok)throw Error(s.file)
        const blob=await reply.blob()
        map=new T.Texture()
        // Decoded beside the main thread, so that a drag does not stop.
        const image=await createImageBitmap(blob,options)
        Object.assign(map,{image,flipY:false,anisotropy,needsUpdate:true})
      }
      if(wanted.includes(s)){s.mesh=build(s,map);s.state='shown'}
      else{s.state='';if(picture)map.dispose();else map.image.close?.()}
    }catch{s.state='missing'}
    loading--
    wake()
  }
  /** Chooses the squares for the view. high is the height of the picture in pixels. */
  return function update(camera,high,on=true){
    for(const s of all)if(s.mesh)s.mesh.visible=false
    if(!on){wanted=[];return}
    parent.updateWorldMatrix(true,false)
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    eye.copy(camera.position);parent.worldToLocal(eye)
    const far=eye.length(),edge=Math.acos(clamp(radius/far,-1,1)),scale=high/2/Math.tan(camera.fov*rad/2)
    toward.copy(eye).normalize()
    wanted=[]
    for(const s of all){
      const angle=Math.acos(clamp(s.middle.dot(toward),-1,1))
      if(angle-s.wide>edge)continue
      // From the eye to the nearest point of the square
      const a=Math.max(0,angle-s.wide),near=Math.sqrt(Math.max(1e-12,far*far+radius*radius-2*far*radius*Math.cos(a)))
      if(s.texel*scale/near<.9)continue
      ball.center.copy(s.middle).multiplyScalar(radius);ball.radius=2*radius*Math.sin(Math.min(Math.PI/2,s.wide)/2)*1.05
      parent.localToWorld(ball.center)
      if(!frustum.intersectsSphere(ball))continue
      s.near=near+s.k*1e-3;wanted.push(s)
    }
    wanted.sort((a,b)=>a.near-b.near)
    wanted.length=Math.min(wanted.length,limit)
    for(const s of wanted){if(s.mesh)s.mesh.visible=true;else if(!s.state&&loading<4)load(s)}
    // Keep some that are out of sight for the way back.
    const spare=all.filter(s=>s.mesh&&!s.mesh.visible)
    if(spare.length>limit/2)for(const s of spare.slice(0,spare.length-limit/2))drop(s)
  }
}
