import * as T from 'three'
import {fetch} from '../files.js'
import band from './trajanBand.json'
import {parts,scenes,note,sources} from './trajanScenes.js'

/**
 * Trajan's Column in metres, the door to +z. The relief is the real one: plates of the plaster casts, joined into one band and turned into heights
 * (docs/art-and-music.md, "Trajan's Column"). The band is measured in quarter turns q, from -1 below to 92 above; the door stands at q=3, 7, 11 ...
 * public/art/trajan holds the band from afar (all.webp), a sharp picture with heights for each quarter turn (1.webp to 93.webp), the base and the figures.
 */
const quarters=93,first=-1,shaftFrom=7.18,shaftHigh=26.5,topAt=35.07,depth=.05
const pi=Math.PI,clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp
const turn=q=>(q-3)*pi/2
const ledge=q=>{const x=clamp((q-band.from)*band.per,0,band.ledge.length-1.001),i=Math.floor(x);return mix(band.ledge[i],band.ledge[i+1],x-i)}
const lower=q=>q<3?0:ledge(q-4)
// Straight for a third of its height, then narrower; at the foot it widens.
const radius=y=>1.84-.195*clamp((y-8.8)/(shaftHigh-8.8),0,1)**1.25+(y<.22?.1*(1-y/.22)**2:0)
// Weathering, the same for near and far.
const worn=(a,y)=>{const n=Math.sin(a*3+y*.7+Math.sin(y*1.9+a)*1.3)*.5+Math.sin(a*11+Math.sin(y*.8)*2)*.3+Math.sin(y*5.3+a*2)*.2;return 1+n*.055}

async function picture(name){
  const answer=await fetch(`./art/trajan/${name}.webp`)
  if(!answer.ok)throw Error(name)
  return createImageBitmap(await answer.blob())
}
function pixels(bitmap,x,y,w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bitmap,x,y,w,h,0,0,w,h)
  const {data}=g.getImageData(0,0,w,h),out=new Uint8Array(w*h)
  for(let i=0;i<out.length;i++)out[i]=data[i*4]
  c.width=0
  return (u,v)=>{
    const px=clamp(u,0,1)*(w-1),py=clamp(v,0,1)*(h-1),i=Math.min(w-2,px|0),j=Math.min(h-2,py|0),a=px-i,b=py-j,k=j*w+i
    return ((out[k]*(1-a)+out[k+1]*a)*(1-b)+(out[k+w]*(1-a)+out[k+w+1]*a)*b)/255
  }
}
function texture(bitmap,sharp=4){
  const t=new T.Texture(bitmap);t.flipY=false;t.anisotropy=sharp;t.needsUpdate=true
  return t
}
/** A grid of nu by nv fields: at(u,v,p) writes a point, v runs downwards. Gives back a geometry with normals from the points and a picture from box (in parts of the texture). */
function sheet(nu,nv,at,[x,y,w,h],shade,q){
  const row=nu+1,count=row*(nv+1),position=new Float32Array(count*3),normal=new Float32Array(count*3),uv=new Float32Array(count*2),color=new Float32Array(count*3),along=new Float32Array(count).fill(-9),index=new (count>65535?Uint32Array:Uint16Array)(nu*nv*6),p=[0,0,0]
  for(let j=0,k=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){
    const u=i/nu,v=j/nv
    at(u,v,p);position.set(p,k*3);uv[k*2]=x+w*u;uv[k*2+1]=y+h*v
    const s=shade?shade(p):1;color[k*3]=s;color[k*3+1]=s*(.985+.015*s);color[k*3+2]=s*(.95+.05*s);if(q)along[k]=q[0]+(q[1]-q[0])*u
  }
  for(let j=0,k=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){
    const a=(i?k-1:k)*3,b=(i<nu?k+1:k)*3,c=(j?k-row:k)*3,d=(j<nv?k+row:k)*3
    const ax=position[b]-position[a],ay=position[b+1]-position[a+1],az=position[b+2]-position[a+2],bx=position[c]-position[d],by=position[c+1]-position[d+1],bz=position[c+2]-position[d+2]
    const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz)||1
    normal[k*3]=nx/l;normal[k*3+1]=ny/l;normal[k*3+2]=nz/l
  }
  for(let j=0,n=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*row+i,b=a+row;index[n++]=a;index[n++]=b;index[n++]=a+1;index[n++]=b;index[n++]=b+1;index[n++]=a+1}
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(position,3)).setAttribute('normal',new T.BufferAttribute(normal,3)).setAttribute('uv',new T.BufferAttribute(uv,2)).setAttribute('color',new T.BufferAttribute(color,3)).setAttribute('along',new T.BufferAttribute(along,1))
  g.setIndex(new T.BufferAttribute(index,1))
  return g
}
function joined(list){
  let points=0,corners=0
  for(const g of list){points+=g.attributes.position.count;corners+=g.index.count}
  const all=new T.BufferGeometry(),index=new Uint32Array(corners);let p=0,c=0
  for(const [name,size] of [['position',3],['normal',3],['uv',2],['color',3],['along',1]]){const a=new Float32Array(points*size);let o=0;for(const g of list){a.set(g.attributes[name].array,o);o+=g.attributes[name].array.length}all.setAttribute(name,new T.BufferAttribute(a,size))}
  for(const g of list){for(const i of g.index.array)index[c++]=i+p;p+=g.attributes.position.count;g.dispose()}
  all.setIndex(new T.BufferAttribute(index,1))
  return all
}
/** The band between q and q+1. */
const winding=(k,nu,nv,high,box)=>{
  const at=(u,v,p)=>{const q=k+u,low=lower(q),y=ledge(q)-(ledge(q)-low)*v,r=radius(y)+(high(u,v)-.35)*depth,a=turn(q);p[0]=Math.sin(a)*r;p[1]=shaftFrom+y;p[2]=Math.cos(a)*r}
  return sheet(nu,nv,at,box,p=>worn(Math.atan2(p[0],p[2]),p[1]),[k,k+1])
}

export async function build(){
  const [farPicture,basePicture,figures]=await Promise.all([picture('all'),picture('base'),fetch('./art/trajan/figures.bin').then(r=>{if(!r.ok)throw Error('figures');return r.arrayBuffer()})])
  const group=new T.Group(),shaft=new T.Group(),today=new T.Group(),old=new T.Group(),inside=new T.Group(),gone=[],range={value:new T.Vector2(-99,-99)}
  group.add(shaft,today,old,inside);old.visible=inside.visible=false
  // The chosen scene stays light, the rest of the band steps back.
  const stone=options=>{
    const m=new T.MeshStandardMaterial({roughness:.86,vertexColors:true,color:new T.Color(.88,.78,.62),...options})
    m.onBeforeCompile=s=>{
      s.uniforms.range=range
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float along;varying float vAlong;').replace('#include <begin_vertex>','#include <begin_vertex>\nvAlong=along;')
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 range;varying float vAlong;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=pow(sampledDiffuseColor.r*1.85,.75);\nif(range.x>-50.)diffuseColor.rgb*=mix(.4,1.,smoothstep(range.x-.02,range.x,vAlong)*(1.-smoothstep(range.y,range.y+.02,vAlong)));')
    }
    gone.push(m)
    return m
  }
  const mesh=(g,m,to,{cast=true,take=true}={})=>{const o=new T.Mesh(g,m);o.castShadow=cast;o.receiveShadow=take;to.add(o);gone.push(g);return o}
  /* The shaft */
  const farMap=texture(farPicture),farStone=stone({map:farMap}),fw=farPicture.width,fh=farPicture.height,rows=Math.ceil(quarters/8);gone.push(farMap)
  const far=Array.from({length:quarters},(_,i)=>{
    const c=i%8,r=i/8|0,high=pixels(farPicture,c*48,rows*108+r*20,48,20)
    const tile=mesh(winding(i+first,48,20,high,[(c*256+.5)/fw,(r*108+.5)/fh,255/fw,107/fh]),farStone,shaft,{take:false})
    tile.userData.k=i+first
    return tile
  })
  // Closes the hair lines where two pieces meet.
  const core=mesh(new T.CylinderGeometry(1.6,1.795,shaftHigh,48,1,true).translate(0,shaftFrom+shaftHigh/2,0),new T.MeshStandardMaterial({color:'#8f8371',roughness:1}),shaft,{cast:false,take:false});gone.push(core.material)
  /* The base after Piranesi and the photographs of its sides */
  const baseMap=texture(basePicture,8),marble=stone({map:baseMap,side:T.DoubleSide}),bw=basePicture.width,bh=basePicture.height,A=band.atlas;gone.push(baseMap)
  const part=(name,u0=0,u1=1,share=1)=>{const [x,y,w,h]=A[name];return [(x+1+(w-2)*u0)/bw,(y+1)/bh,(w-2)*(u1-u0)/bw,(h-2)*share/bh]}
  // How much of the plain stone a piece takes, so that it is not drawn out: its height by its width, and the width of the cut.
  const grain=(name,high,wide,u=1)=>name==='plain'?part(name,0,u,clamp(high/wide*u*A.plain[2]/A.plain[3],.02,1)):part(name,0,u)
  const base=[],door=.695,tint=p=>worn(Math.atan2(p[0],p[2]),p[1])*.98
  const side=(s,x,y,z,p)=>{const a=s*pi/2,c=Math.cos(a),n=Math.sin(a);p[0]=x*c+z*n;p[1]=y;p[2]=z*c-x*n}
  const lengthOf=profile=>profile.reduce((sum,[x,y],i)=>i?sum+Math.hypot(x-profile[i-1][0],y-profile[i-1][1]):0,0)
  // A moulding around the square: profile from the top down as [half width, height]. The front leaves the door free where cut is true.
  function course(profile,name,every,cut=false,to=base){
    const n=profile.length-1,point=v=>{const x=Math.min(n-1e-6,v*n),i=x|0,f=x-i;return [mix(profile[i][0],profile[i+1][0],f),mix(profile[i][1],profile[i+1][1],f)]}
    for(let s=0;s<4;s++)for(const [from,till] of cut&&s===0?[[-1,-door],[door,1]]:[[-1,1]]){
      const long=(cut&&s===0?profile[0][0]-door:2*profile[0][0]),pieces=Math.max(1,Math.round(long/every))
      for(let i=0;i<pieces;i++)to.push(sheet(2,Math.max(1,n),(u,v,p)=>{const [half,y]=point(v),a=from===-1?-half:from,b=till===1?half:till;side(s,mix(a,b,(i+u)/pieces),y,half,p)},grain(name,lengthOf(profile),long/pieces),tint))
    }
  }
  const curve=(f,n)=>Array.from({length:n+1},(_,i)=>f(i/n))
  const flat=(half,top,down)=>[[half,top],[half,down]],step=(a,b,y)=>[[a,y],[b,y]]
  const die=2.68
  course(step(2.6,3.07,.81),'plain',3,true);course(flat(3.07,.81,.46),'plain',1.6,true);course(step(3.07,3.11,.46),'plain',3,true);course(flat(3.11,.46,0),'plain',1.6,true)
  course(curve(t=>[2.93+.13*Math.sin(pi*t),.955-.145*t],8),'braid',1.5,true)
  course(step(2.88,2.93,.955),'plain',3,true)
  course(curve(t=>[die+.05+.17*(t*t*(3-2*t))+.03*t,1.12-.165*t],9),'acanthus',.62,true)
  course(curve(t=>[die+.01+.04*Math.sin(pi*t),1.165-.045*t],5),'rope',1.2,true)
  // The cornice, seen from below upwards in reverse
  course(curve(t=>[die+.035*Math.sin(pi*t),4.265-.05*t],5),'rope',1.2)
  course(curve(t=>[die+.03+.17*(1-t)**1.7,4.37-.105*t],8),'leaf',1.15)
  course(curve(t=>[die+.21+.055*Math.cos(pi/2*t),4.425-.055*t],5),'egg',1.1)
  course(step(3.03,2.9,4.425),'plain',3);course(flat(3.03,4.55,4.425),'plain',1.6)
  course(curve(t=>[3.04+.05*(1-t),4.59-.04*t],3),'dart',1.35);course(flat(3.1,4.64,4.59),'plain',1.6);course(step(2.9,3.1,4.64),'plain',3)
  // Below the column the block rises in a hollow curve; its last 68 centimetres are upright.
  course(curve(t=>[2.62+.36*t**3,5.478-.838*t],12),'plain',1.8);course(flat(2.62,6.155,5.478),'plain',1.8);course(step(1.6,2.62,6.155),'plain',3)
  const inDoor=(x,y)=>Math.abs(x)<door&&y<2.42
  for(let s=0;s<4;s++){
    const box=A['h'+s],high=pixels(basePicture,...box),nu=s?110:150,nv=s?64:84
    const g=sheet(nu,nv,(u,v,p)=>{const x=mix(-die,die,u),y=mix(4.215,1.165,v),edge=Math.min(1,Math.min(u,1-u)*40);side(s,x,y,die-.035+(high(u,v)*.06+.01)*edge+.03*(1-edge),p)},part('s'+s),tint)
    if(!s){ // the opening of the door
      const at=g.index.array,p=g.attributes.position.array,keep=[]
      for(let i=0;i<at.length;i+=3)if(![0,1,2].every(j=>inDoor(p[at[i+j]*3],p[at[i+j]*3+1])))keep.push(at[i],at[i+1],at[i+2])
      g.setIndex(keep)
    }
    base.push(g)
  }
  // The frame of the door runs through the mouldings, behind it the passage to the chamber.
  const out=3.115,frame=(w0,w1,y0,y1,z)=>base.push(sheet(1,1,(u,v,p)=>{p[0]=mix(w0,w1,u);p[1]=mix(y1,y0,v);p[2]=z},part('plain',0,.3),tint))
  const cheek=(x,z0,z1,y0,y1,name='plain')=>base.push(sheet(1,1,(u,v,p)=>{p[0]=x;p[1]=mix(y1,y0,v);p[2]=mix(z0,z1,u)},part(name,.3,.6),tint))
  for(const s of [-1,1]){
    let edge=door
    for(const [to,z] of [[.64,2.77],[.57,2.74],[.505,2.71]]){frame(s>0?to:-edge,s>0?edge:-to,.22,2.24+(to-.505)*1.33,z);cheek(s*edge,s>0?z-.12:z,s>0?z:z-.12,.22,2.42);edge=to}
    cheek(s*.505,s<0?2.72:1.4,s<0?1.4:2.72,.22,2.24)
    // the lower blocks beside the threshold
    cheek(s*door,s>0?2.6:out,s>0?out:2.6,0,1.17)
  }
  for(const [y0,y1,z,w] of [[2.24,2.3,2.71,.57],[2.3,2.36,2.74,.64],[2.36,2.42,2.77,door]])frame(-w,w,y0,y1,z)
  const dark=new T.MeshStandardMaterial({color:'#2b2520',roughness:1});gone.push(dark);mesh(new T.BoxGeometry(1.01,2.02,.02).translate(0,1.23,1.4),dark,group,{cast:false})
  base.push(sheet(1,1,(u,v,p)=>{p[0]=mix(-.505,.505,u);p[1]=2.24;p[2]=mix(2.72,1.4,v)},part('plain'),tint))
  base.push(sheet(1,1,(u,v,p)=>{p[0]=mix(-door,door,u);p[1]=.22;p[2]=mix(1.4,out,v)},part('plain'),tint));frame(-door,door,0,.22,out)
  /* Torus of laurel and the plate above it */
  const ring=(profile,name,times,round,to=base,shade=tint)=>{for(let i=0;i<times;i++)to.push(sheet(round,profile.length-1,(u,v,p)=>{const [r,y]=profile[Math.round(v*(profile.length-1))],a=(i+u)/times*2*pi;p[0]=Math.sin(a)*r;p[1]=y;p[2]=Math.cos(a)*r},grain(name,lengthOf(profile),2*pi*Math.max(profile[0][0],profile.at(-1)[0])/times),shade))}
  ring(curve(t=>[2.08+.435*Math.sin(pi*t),6.5825+.4275*Math.cos(pi*t)],14),'torus',5,26)
  ring([[1.7,7.18],[2.1,7.18]],'plain',4,24);ring([[2.1,7.18],[2.1,7.01]],'plain',6,16)
  /* The capital */
  const top=[],capital=(f,y0,y1,name,times,round,rows)=>{for(let i=0;i<times;i++)top.push(sheet(round,rows,(u,v,p)=>{const y=mix(y1,y0,v),a=(i+u)/times*2*pi,r=f(v,(i+u)/times);p[0]=Math.sin(a)*r;p[1]=y;p[2]=Math.cos(a)*r},grain(name,y1-y0,2*pi*1.9/times,.25),tint))}
  capital(()=>1.68,33.68,33.76,'plain',8,12,1)
  const beads=48;capital((v,a)=>{const s=(a*beads)%1,b=s<.72?Math.sqrt(Math.max(0,1-((s-.36)/.36)**2)):.55*Math.sqrt(Math.max(0,1-((s-.86)/.12)**2));return 1.67+.075*Math.sin(pi*v)*(.25+.75*b)},33.76,33.87,'plain',12,56,6)
  // Eggs, each in its shell, with darts between them
  const eggs=24;capital((v,a)=>{const s=((a*eggs)%1)*2-1,y=1-v,curveOut=1.72+.44*Math.sin(y*pi/2)**.8,x=s/.62,d=x*x+((y-.55)/.62)**2;return curveOut+(d<1?.1*Math.sqrt(1-d):d<1.55?.045*Math.sin((d-1)/.55*pi):Math.abs(s)>.93?.035*(1-y*.3):-.02)},33.87,34.39,'plain',12,48,14)
  course(step(2.17,2.05,34.39),'plain',2.2,false,top);course(curve(t=>[2.17,topAt-.68*t],1),'plain',2.2,false,top);course(step(1.05,2.17,topAt),'plain',2.2,false,top)
  /* The round block above, once below the emperor */
  const cap=(list,to)=>ring(list,'plain',6,12,to)
  cap([[1.05,37.05],[1.05,35.25]],top);cap([[1.05,35.25],[1.16,35.22],[1.16,topAt]],top);cap([[1.3,37.3],[1.3,37.22]],top);cap([[1.3,37.22],[1.2,37.12],[1.05,37.05]],top);cap([[.6,37.3],[1.3,37.3]],top)
  const under=[];cap([[.78,37.78],[.78,37.3]],under);cap([[.02,37.78],[.78,37.78]],under)
  const dome=[];cap(curve(t=>[.5+.62*Math.sin(t*pi/2)**.9,38.62-1.32*t**1.5],9),dome);cap([[.62,39.42],[.62,39.3],[.5,39.24],[.5,38.6]],dome);cap([[.02,39.42],[.62,39.42]],dome)
  mesh(joined(base),marble,group);mesh(joined(top),marble,group);mesh(joined(under),marble,old);mesh(joined(dome),marble,today)
  /* Garlands, eagles and the two statues */
  const vine=[],hang=t=>[mix(-2.5,2.5,t),5.3-.42*Math.sin(pi*t),2.62+.36*clamp((5.478-(5.3-.42*Math.sin(pi*t)))/.838,0,1)**3+.06]
  for(let s=0;s<4;s++)for(let i=0;i<5;i++)vine.push(sheet(16,10,(u,v,p)=>{
    const t=(i+u)/5,a=v*2*pi,[x,y,z]=hang(t),r=(.1+.05*Math.sin(pi*t))*(1+.1*Math.sin(t*160+Math.sin(a*5))*Math.sin(a*6+t*40));side(s,x,y+Math.cos(a)*r,z+Math.sin(a)*r,p)
  },part('torus',0,.5),p=>tint(p)*.95))
  mesh(joined(vine),marble,group)
  const shapes={};let offset=0
  for(const {name,points,faces,low,high} of band.figures){
    const raw=new Uint16Array(figures,offset,points*3),position=new Float32Array(points*3);offset+=points*6
    for(let i=0;i<raw.length;i++)position[i]=low[i%3]+(high[i%3]-low[i%3])*raw[i]/65535
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(position,3));g.setIndex(new T.BufferAttribute(new Uint16Array(figures.slice(offset,offset+faces*6)),1));offset+=faces*6;g.computeVertexNormals();shapes[name]=g
  }
  const plain=new T.MeshStandardMaterial({color:'#d8cbb4',roughness:.85}),bronze=new T.MeshStandardMaterial({color:'#4c5a4e',metalness:.55,roughness:.52}),gold=new T.MeshStandardMaterial({color:'#c99a45',metalness:.8,roughness:.38}),iron=new T.MeshStandardMaterial({color:'#3b3a37',roughness:.6,metalness:.4});gone.push(plain,bronze,gold,iron)
  for(let i=0;i<4;i++){const a=pi/4+i*pi/2,o=mesh(shapes.eagle,plain,group);o.position.set(Math.sin(a)*3.72,5.3,Math.cos(a)*3.72);o.rotation.y=a;o.scale.setScalar(.8)}
  const peter=mesh(shapes.peter,bronze,today);peter.position.y=39.4
  const emperor=mesh(shapes.trajan,gold,old);emperor.position.y=37.76;emperor.scale.setScalar(1.18)
  /* The railing of today */
  const posts=[],bar=(a,b,r)=>{const g=new T.CylinderGeometry(r,r,a.distanceTo(b),5);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize()));g.translate(...a.clone().lerp(b,.5).toArray());posts.push(g)}
  for(let s=0;s<4;s++){
    const at=(x,y)=>{const p=[];side(s,x,y,2.1,p);return new T.Vector3(...p)}
    for(let i=0;i<20;i++)bar(at(-2.1+i*.21,topAt),at(-2.1+i*.21,topAt+1.02),i%5?.009:.018)
    for(const y of [.12,1.02])bar(at(-2.1,topAt+y),at(2.1,topAt+y),.018)
  }
  let n=0,m=0
  for(const g of posts){n+=g.attributes.position.count;m+=g.index.count}
  const railing=new T.BufferGeometry(),railAt=new Float32Array(n*3),railNormal=new Float32Array(n*3),railIndex=new Uint16Array(m);n=m=0
  for(const g of posts){railAt.set(g.attributes.position.array,n*3);railNormal.set(g.attributes.normal.array,n*3);for(const i of g.index.array)railIndex[m++]=i+n;n+=g.attributes.position.count;g.dispose()}
  railing.setAttribute('position',new T.BufferAttribute(railAt,3)).setAttribute('normal',new T.BufferAttribute(railNormal,3)).setIndex(new T.BufferAttribute(railIndex,1))
  mesh(railing,iron,today,{cast:false})
  /* Inside: the stair, once the front of the shaft is lifted off. 14 steps make a turn, each 19 cm high */
  function stairs(){
    const list=[],rise=.1905,core=.46,wall=1.21,steps=156,start=5.43,floor=n=>start+n*rise,at0=n=>turn(4+(floor(n)-6.78)/.6667)
    const put=(nu,nv,at)=>list.push(sheet(nu,nv,at,part('plain',.1,.5),p=>worn(Math.atan2(p[0],p[2]),p[1])))
    const on=(r,y,a,p)=>{p[0]=Math.sin(a)*r;p[1]=y;p[2]=Math.cos(a)*r}
    for(let i=0;i<steps;i++){
      const a=at0(i),b=at0(i+1),y=floor(i)
      put(3,1,(u,v,p)=>on(mix(core,wall,v),y,mix(a,b,u),p))
      put(1,1,(u,v,p)=>on(mix(wall,core,u),mix(y,y-rise,v),a,p))
      put(3,1,(u,v,p)=>on(wall,mix(y,y-.42-rise*(1-u),v),mix(a,b,u),p))
      put(3,1,(u,v,p)=>on(mix(wall,core,v),y-.42-rise*(1-u),mix(a,b,u),p))
    }
    put(24,60,(u,v,p)=>on(core,mix(topAt,start-.5,v),u*2*pi,p))
    // the wall behind, seen from within, and its cut faces
    put(32,60,(u,v,p)=>on(wall,mix(topAt,7.18,v),-pi/2-u*pi,p))
    for(const s of [-1,1])put(1,40,(u,v,p)=>{const y=mix(33.68,7.18,v),r=radius(y-shaftFrom);p[0]=s*(s<0?mix(r,wall,u):mix(wall,r,u));p[1]=y;p[2]=0})
    mesh(joined(list),marble,inside)
    const light=[]
    for(let j=0;j<38;j++){const k=4+j%4+4*Math.round((j-j%4)/4),a=turn(k);if(Math.cos(a)>.5||Math.abs(Math.cos(a))<.1)continue;light.push(sheet(1,1,(u,v,p)=>{const x=mix(.05,-.05,u),y=8.07+j*.6667+mix(.12,-.12,v);p[0]=-x;p[1]=y;p[2]=-wall+.012},[0,0,1,1]))}
    mesh(joined(light),new T.MeshBasicMaterial({color:'#fff4d8'}),inside,{cast:false,take:false})
  }
  let state='today',redraw=()=>{},over=false
  const front=k=>state==='inside'&&((k%4)+4)%4>1
  function show(next){
    if(next===state)return
    state=next
    if(state==='inside'&&!inside.children.length)stairs()
    today.visible=state!=='antiquity';old.visible=state==='antiquity';inside.visible=state==='inside'
    core.visible=state!=='inside'
    for(const tile of far)tile.visible=!front(tile.userData.k)&&!near.has(tile.userData.k)
    for(const [k,{tile}] of near)tile.visible=!front(k)
    redraw()
  }
  /* Sharp pictures and finer stone where the viewer is close */
  const near=new Map(),small=matchMedia('(pointer:coarse)').matches,most=small?10:22;let waiting=0,seen={eye:new T.Vector3(0,20,60),way:new T.Vector3(0,0,-1),aspect:1}
  const middle=k=>{const q=k+.5,a=turn(q),y=(lower(q)+ledge(q))/2;return new T.Vector3(Math.sin(a)*radius(y),shaftFrom+y,Math.cos(a)*radius(y))},middles=far.map((_,i)=>middle(i+first))
  function drop(k){const {tile,map,made}=near.get(k);near.delete(k);shaft.remove(tile);tile.geometry.dispose();map.dispose();map.image?.close?.();made.dispose();far[k-first].visible=!front(k)}
  async function fine(k){
    waiting++;near.set(k,null)
    try{
      const image=await picture(k-first+1)
      if(over)return image.close()
      const high=pixels(image,0,512,608,128),map=texture(image,8),made=stone({map});gone.pop()
      const tile=new T.Mesh(winding(k,small?200:304,small?84:120,high,[.5/1216,.5/640,1215/1216,511/640]),made)
      tile.visible=!front(k);near.set(k,{tile,map,made});shaft.add(tile);far[k-first].visible=false;redraw(true)
    }catch(e){near.delete(k);far[k-first].broken=true;console.error(e)}
    finally{waiting--}
  }
  let planned=0
  function look(renderer,camera){
    camera.getWorldPosition(seen.eye);camera.getWorldDirection(seen.way);seen.aspect=camera.aspect
    const sharp=renderer.domElement.height/(2*Math.tan(camera.fov*pi/360)),eye=seen.eye.clone(),matrix=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    clearTimeout(planned)
    planned=setTimeout(()=>{
      if(over)return
      const wanted=[]
      for(const [i,m] of middles.entries()){
        const d=m.distanceTo(eye),face=(m.x*(eye.x-m.x)+m.z*(eye.z-m.z))/(Math.hypot(m.x,m.z)*Math.hypot(eye.x-m.x,eye.z-m.z))
        if(sharp/Math.max(.6,d-.8)<130||face<-.35||far[i].broken)continue
        const p=m.clone().applyMatrix4(matrix);if(p.z>1||Math.abs(p.x)>1.7||Math.abs(p.y)>1.5)continue
        wanted.push([Math.hypot(p.x,p.y),i+first])
      }
      wanted.sort((a,b)=>a[0]-b[0]);wanted.length=Math.min(wanted.length,most)
      const keep=new Set(wanted.map(w=>w[1]))
      if(near.size>most)for(const [k,v] of near)if(v&&!keep.has(k)&&near.size>most)drop(k)
      for(const [,k] of wanted)if(waiting<3&&!near.has(k))fine(k)
    },30)
  }
  const eyes=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(9),3)),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));gone.push(eyes.geometry,eyes.material)
  eyes.frustumCulled=false;eyes.onBeforeRender=(renderer,_,camera)=>{if(camera.isPerspectiveCamera)look(renderer,camera)};group.add(eyes)
  /* What there is to see: parts of the building and all scenes, reached by a flight around the shaft */
  const tan=Math.tan(12*pi/180)
  const angle=(x,z)=>Math.atan2(x,z)
  function flight(goal,long){
    let from=null,last=2
    const go=t=>{
      if(!from||t<last&&t<.05){
        const d=Math.max(.8,Math.hypot(seen.eye.x,seen.eye.z)-2),at=seen.eye.clone().addScaledVector(seen.way,d)
        from={a:angle(seen.eye.x,seen.eye.z),r:Math.hypot(seen.eye.x,seen.eye.z),y:seen.eye.y,at};from.goal=goal()
        let turnBy=from.goal.a0-from.a;turnBy-=Math.round(turnBy/(2*pi))*2*pi;from.turnBy=turnBy
      }
      last=t
      const g=from.goal,share=g.pan?.42:1,k=Math.min(1,t/share),e=k*k*(3-2*k),w=t>share?(t-share)/(1-share):0,ease=x=>x*x*(3-2*x),p=w<.72?ease(w/.72):1-ease((w-.72)/.28)/2 // along the scene and back to its middle
      const pan=g.pan?.(p)||g,a=from.a+from.turnBy*e+(g.pan?pan.a-g.a0:0),far=Math.abs(g.y-from.y)+Math.abs(from.turnBy)*2,r=mix(from.r,g.r,e)+Math.sin(pi*e)*Math.min(7,far*.35)*(from.r<14?1:0)
      const y=mix(from.y,pan.y,e),eye=new T.Vector3(Math.sin(a)*r,y+(g.up||0)*e,Math.cos(a)*r),aim=(g.aim??1.7),at=new T.Vector3(Math.sin(a)*aim,y+(g.down||0),Math.cos(a)*aim)
      return {eye,at:from.at.clone().lerp(at,e)}
    }
    return {path:go,long}
  }
  const place=(q,wide)=>{const y=(lower(q)+ledge(q))/2,high=Math.max(.8,ledge(q)-lower(q));return {y:shaftFrom+y,r:radius(y)+clamp(Math.max(high*1.14,Math.min(wide,2.9)*1.04/seen.aspect)/(2*tan),1.6,16)}}
  const scenePath=i=>{
    const a=band.scenes[i],b=band.scenes[i+1],long=(b-a)*2.75,wide=()=>Math.min(long,Math.max(1.25,1.3*seen.aspect))
    const free=()=>Math.max(0,(long-wide())/2.75)
    return flight(()=>{
      const spare=free(),mid=(a+b)/2,q0=mid-spare/2,s=place(q0,wide())
      if(spare<.12){const p=place(mid,long);return {a0:turn(mid),...p}}
      return {a0:turn(q0),...s,pan:t=>{const q=q0+spare*t;return {a:turn(q),y:place(q,wide()).y}}}
    },1900+Math.max(0,long-1.6)*1700)
  }
  const partPath=({at:[a,y,r],up=0,down=0,aim=1.7})=>flight(()=>({a0:a*pi/180,y,r:r*Math.max(1,.95/seen.aspect),up,down,aim}),2300)
  const stops=[...parts.before,...scenes.map((s,i)=>({...s,scene:i,count:[`Scene ${i+1} of 155`,`Szene ${i+1} von 155`]})),...parts.after].map(s=>({...s,...s.scene===undefined?partPath(s):scenePath(s.scene)}))
  const firstScene=parts.before.length
  function focus(i=-1){const s=stops[i]?.scene;range.value.set(...s===undefined?[-99,-99]:[band.scenes[s],band.scenes[s+1]])}
  function pick(ray){
    const {origin:o,direction:d}=ray,hits=[];let best=Infinity,found=-1
    const take=(t,i)=>{if(t>0&&t<best&&i>=0){best=t;found=i}},named=id=>stops.findIndex(s=>s.id===id)
    // the shaft, as a cylinder that follows its width
    let r=1.8,t=0
    for(let n=0;n<4;n++){
      const A=d.x*d.x+d.z*d.z,B=o.x*d.x+o.z*d.z,C=o.x*o.x+o.z*o.z-r*r,D=B*B-A*C
      if(D<0){t=-1;break}
      t=(-B-Math.sqrt(D))/A;r=radius(clamp(o.y+d.y*t-shaftFrom,0,shaftHigh))
    }
    if(t>0){
      const y=o.y+d.y*t-shaftFrom,a=angle(o.x+d.x*t,o.z+d.z*t)
      if(y>=0&&y<=shaftHigh){
        const q0=((a/(pi/2)+3)%4+4)%4
        for(let q=q0-4;q<92;q+=4)if(q>=band.scenes[0]&&q<=band.scenes[155]&&y>=lower(q)&&y<=ledge(q)){let i=0;while(i<154&&band.scenes[i+1]<=q)i++;take(t,firstScene+i)}
      }
    }
    const box=(half,y0,y1)=>{const p=ray.intersectBox(new T.Box3(new T.Vector3(-half,y0,-half),new T.Vector3(half,y1,half)),new T.Vector3());return p&&[p.distanceTo(o),p]}
    const foot=box(2.75,0,4.64)
    if(foot){const [t,p]=foot;take(t,named(Math.abs(p.x)>Math.abs(p.z)?p.x>0?'northeast':'southwest':p.z<0?'northwest':Math.abs(p.x)<.75&&p.y<2.45?'door':p.y>2.8?'inscription':'front'))}
    for(const [half,y0,y1,id] of [[2.7,4.64,7.18,'laurel'],[2.17,33.7,36.2,'capital'],[1.2,37.3,43.6,state==='antiquity'?'emperor':'peter'],[1.2,36.2,37.3,'capital']]){const h=box(half,y0,y1);if(h)take(h[0],named(id))}
    return found
  }
  return {group,box:new T.Box3(new T.Vector3(-3.12,0,-3.12),new T.Vector3(3.12,43.1,3.12)),look:[24,4,1],level:'measured',note,sources,stops,pick,focus,
    states:{list:[['today',['Today','Heute']],['antiquity',['In antiquity','In der Antike']],['inside',['The stair inside','Die Treppe innen']]],get now(){return state},show},
    ready(again){redraw=again},
    dispose(){over=true;clearTimeout(planned);for(const [k,v] of near)if(v)drop(k);for(const x of gone)x.dispose();for(const g of Object.values(shapes))g.dispose();farPicture.close();basePicture.close()}}
}
