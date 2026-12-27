import * as T from 'three'
import {markRuns,part,start} from './partMarks.js'

// Tools for building a ship model out of planks, spars, sails and lines. The bow points to +x, starboard is +z, the water
// lies at y 0, all in metres. src/voyageModels.js uses them; the shader of src/shipStage.js reads aKind.
export const PAINT=0,SIDE=1,DECK=2,WINDOWS=3,CLOTH=4,WOOD=5,METAL=6,REED=7
export const mix=(a,b,k)=>a+(b-a)*k
export const smooth=(a,b,x)=>{const k=Math.max(0,Math.min(1,(x-a)/(b-a)));return k*k*(3-2*k)}
const sub=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)}
const linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4
/** '#rrggbb' as linear light, darker by k. */
export const tint=(hex,k=1)=>{const h=hex.length<5?[...hex.slice(1)].map(q=>q+q).join(''):hex.slice(1);return [0,2,4].map(i=>linear(parseInt(h.slice(i,i+2),16)/255)*k)}

export function modelKit(){
  const pos=[],nor=[],uv=[],col=[],kind=[],index=[],rope=[],ropeCol=[],marks=markRuns()
  start()
  let pen={kind:PAINT,colour:[.3,.3,.3]}
  // Cloth and decks are named by what they are drawn with, the rest by the builders.
  const using=(next,draw)=>{const old=pen;pen={...pen,...next};next.kind===CLOTH?part('sail',draw):next.kind===DECK?part('deck',draw):draw();pen=old}
  function vertex(p,n,t=[p[0],p[2]]){
    marks.note(pos.length/3)
    pos.push(...p);nor.push(...n);uv.push(...t);col.push(...pen.colour);kind.push(pen.kind)
    return pos.length/3-1
  }
  function face(points,tex,out){
    // The sum over all edges also works where points lie on each other.
    let n=unit(points.reduce((sum,p,i)=>cross(sub(p,points[0]),sub(points[(i+1)%points.length],points[0])).map((v,k)=>v+sum[k]),[0,0,0]))
    if(out&&n.reduce((s,v,i)=>s+v*out[i],0)<0)n=n.map(v=>-v)
    const k=points.map((p,i)=>vertex(p,n,tex?.[i]))
    for(let i=1;i<k.length-1;i++)index.push(k[0],k[i],k[i+1])
  }
  /** A curved sheet: at(u,v) gives a place for u and v from 0 to 1, map(u,v,place) what a texture reads there. */
  function sheet(nu,nv,at,map){
    const e=.004,first=[]
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
      const u=i/nu,v=j/nv,p=at(u,v),s=sub(at(Math.min(1,u+e),v),at(Math.max(0,u-e),v)),t=sub(at(u,Math.min(1,v+e)),at(u,Math.max(0,v-e)))
      first.push(vertex(p,unit(cross(s,t)),map?.(u,v,p)))
    }
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;index.push(first[a],first[b],first[a+1],first[a+1],first[b],first[b+1])}
  }
  /** A block between two outlines of the same number of points [x,z], from y0 to y1; y may be a function of x. */
  function prism(low,high,y0,y1,{lid=true,lidKind,lidColour}={}){
    const h0=typeof y0==='function'?y0:()=>y0,h1=typeof y1==='function'?y1:()=>y1
    const a=low.map(([x,z])=>[x,h0(x),z]),b=high.map(([x,z])=>[x,h1(x),z]),m=[0,1,2].map(i=>[...a,...b].reduce((s,p)=>s+p[i],0)/(2*a.length));let run=0
    for(let i=0;i<a.length;i++){
      const j=(i+1)%a.length,wide=Math.hypot(a[j][0]-a[i][0],a[j][2]-a[i][2]),out=[(a[i][0]+a[j][0]+b[i][0]+b[j][0])/4-m[0],0,(a[i][2]+a[j][2]+b[i][2]+b[j][2])/4-m[2]]
      face([a[i],a[j],b[j],b[i]],[[run,0],[run+wide,0],[run+wide,b[j][1]-a[j][1]],[run,b[i][1]-a[i][1]]],out);run+=wide
    }
    if(lid)using({...lidKind===undefined?{}:{kind:lidKind},...lidColour?{colour:lidColour}:{}},()=>face(b,null,[0,1,0]))
  }
  const rect=(x,z,l,w,cut=0)=>cut?[[x+l/2-cut,z-w/2],[x+l/2,z-w/2+cut],[x+l/2,z+w/2-cut],[x+l/2-cut,z+w/2],[x-l/2+cut,z+w/2],[x-l/2,z+w/2-cut],[x-l/2,z-w/2+cut],[x-l/2+cut,z-w/2]]:[[x+l/2,z-w/2],[x+l/2,z+w/2],[x-l/2,z+w/2],[x-l/2,z-w/2]]
  const box=(x,y,z,l,h,w,{cut=0,...more}={})=>prism(rect(x,z,l,w,cut),rect(x,z,l,w,cut),y,typeof y==='function'?u=>y(u)+h:y+h,more)
  const ring=(x,z,a,b,n)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*2*Math.PI),z+b*Math.sin(i/n*2*Math.PI)])
  /** An upright tube: half length a, half width b. lean moves its top along the ship. */
  function tube(x,z,a,b,y0,y1,{lid=true,taper=1,n=20,lean=0}={}){
    const first=pos.length/3
    for(let i=0;i<=n;i++){const w=i/n*2*Math.PI,s=Math.cos(w),t=Math.sin(w),q=unit([s*b,0,t*a]);vertex([x+a*s,y0,z+b*t],q,[w*a,0]);vertex([x+a*s*taper+lean,y1,z+b*t*taper],q,[w*a,y1-y0])}
    for(let i=0;i<n;i++){const k=first+i*2;index.push(k,k+1,k+2,k+1,k+3,k+2)}
    if(lid)face(ring(x+lean,z,a*taper,b*taper,n).map(([u,v])=>[u,y1,v]),null,[0,1,0])
  }
  function spar(a,b,r0,r1=r0,n=8){
    const axis=unit(sub(b,a)),s=unit(cross(axis,Math.abs(axis[1])>.9?[1,0,0]:[0,1,0])),t=cross(axis,s),first=pos.length/3,far=Math.hypot(...sub(b,a))
    for(const [p,r,l] of [[a,r0,0],[b,r1,far]])for(let i=0;i<=n;i++){const w=i/n*Math.PI*2,q=s.map((v,k)=>v*Math.cos(w)+t[k]*Math.sin(w));vertex(p.map((v,k)=>v+q[k]*r),q,[l,w*r])}
    for(let i=0;i<n;i++){const k=first+i,m=k+n+1;index.push(k,m,k+1,k+1,m,m+1)}
    if(r1>.03)face(Array.from({length:n},(_,i)=>{const w=i/n*Math.PI*2;return b.map((v,k)=>v+(s[k]*Math.cos(w)+t[k]*Math.sin(w))*r1)}),null,axis)
  }
  /** A round bar along a row of places. r may be a function of the part of the way. */
  function bar(points,r,n=8){
    const at=typeof r==='function'?r:()=>r,m=points.length,rows=points.map((p,i)=>{
      const axis=unit(sub(points[Math.min(m-1,i+1)],points[Math.max(0,i-1)])),s=unit(cross(axis,Math.abs(axis[1])>.95?[1,0,0]:[0,1,0])),t=cross(axis,s)
      return Array.from({length:n+1},(_,j)=>{const w=j/n*Math.PI*2,q=s.map((v,k)=>v*Math.cos(w)+t[k]*Math.sin(w));return vertex(p.map((v,k)=>v+q[k]*at(i/(m-1))),q,[i,j/n])})
    })
    for(let i=0;i<m-1;i++)for(let j=0;j<n;j++)index.push(rows[i][j],rows[i+1][j],rows[i][j+1],rows[i][j+1],rows[i+1][j],rows[i+1][j+1])
  }
  function ball(x,y,z,a,b=a,c=a,n=12){
    sheet(n,n>>1,(u,v)=>{const w=u*2*Math.PI,h=(v*.998+.001)*Math.PI;return [x+a*Math.sin(h)*Math.cos(w),y+b*Math.cos(h),z+c*Math.sin(h)*Math.sin(w)]})
  }
  const line=(a,b,colour=[.045,.034,.024])=>{rope.push(...a,...b);ropeCol.push(...colour,...colour)}
  function made(){
    // Wind every triangle to match its normals.
    for(let i=0;i<index.length;i+=3){
      const p=k=>pos.slice(3*index[i+k],3*index[i+k]+3),f=cross(sub(p(1),p(0)),sub(p(2),p(0)));let same=0
      for(let k=0;k<3;k++)for(let j=0;j<3;j++)same+=f[j]*nor[3*index[i+k]+j]
      if(same<0)[index[i+1],index[i+2]]=[index[i+2],index[i+1]]
    }
    const mesh=new T.BufferGeometry(),lines=rope.length?new T.BufferGeometry():null
    for(const [name,list,size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['aColour',col,3],['aKind',kind,1]])mesh.setAttribute(name,new T.Float32BufferAttribute(list,size))
    mesh.setIndex(index);mesh.userData.marks=marks.list;start()
    if(lines){lines.setAttribute('position',new T.Float32BufferAttribute(rope,3));lines.setAttribute('aColour',new T.Float32BufferAttribute(ropeCol,3))}
    return {mesh,lines}
  }
  return {using,vertex,index,face,sheet,prism,rect,box,ring,tube,spar,bar,ball,line,made,size:()=>pos.length/3}
}
