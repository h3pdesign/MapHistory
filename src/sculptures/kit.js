import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {fetch} from '../files.js'

// Tools for the works of art in 3D: marble, mouldings along a wall, Ionic columns, and what scripts/sculpt carves. Metres, y up.
const noise=`
float hash3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float soft3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}`
/**
 * Weathered stone. joints are width and height of its blocks, fine makes the grain smaller for small works. With carved, a texture made by scripts/sculpt, red and green are the direction of
 * the surface and blue the light in the depths.
 */
export function stone({colour='#e4dccb',stain='#a58f6f',rough=.72,joints,carved,grain=1,fine=1}={}){
  const m=new T.MeshStandardMaterial({color:colour,roughness:rough,normalMap:carved||null}),v=n=>n.toFixed(4)
  m.onBeforeCompile=s=>{
    s.uniforms.uStain={value:new T.Color(stain)}
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAt;varying vec3 vWay;').replace('#include <begin_vertex>',`#include <begin_vertex>
      #ifdef USE_INSTANCING
      vAt=(instanceMatrix*vec4(position,1.)).xyz;vWay=mat3(instanceMatrix)*normal;
      #else
      vAt=position;vWay=normal;
      #endif`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vAt;varying vec3 vWay;uniform vec3 uStain;float depths=1.;${noise}`)
      .replace('#include <normal_fragment_maps>',carved?`vec3 q=texture2D(normalMap,vNormalMapUv).xyz;vec2 b=q.xy*2.-1.;depths=q.z;normal=normalize(tbn*vec3(b,sqrt(max(.04,1.-dot(b,b)))));`:'')
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 face=abs(normalize(vWay));vec3 vein=vAt*${v(fine)};float cloud=soft3(vein*.9)*.55+soft3(vein*3.7)*.3+soft3(vein*vec3(15.,6.,15.))*.15;
        ${carved?'float deep=texture2D(normalMap,vNormalMapUv).z;':'float deep=1.;'}
        diffuseColor.rgb=mix(diffuseColor.rgb,uStain,clamp((cloud-.42)*.9,0.,.42)+(1.-deep)*.3);
        diffuseColor.rgb*=.93+.14*soft3(vein*42.)*${v(grain)};
        ${joints?`{vec2 w=face.y>.7?vAt.xz:vec2(face.x>face.z?vAt.z:vAt.x,vAt.y);float row=floor(w.y/${v(joints[1])});w.x+=mod(row,2.)*${v(joints[0]/2)};
          vec2 e=min(fract(w/vec2(${v(joints[0])},${v(joints[1])})),1.-fract(w/vec2(${v(joints[0])},${v(joints[1])})))*vec2(${v(joints[0])},${v(joints[1])});
          float line=min(e.x,e.y),px=fwidth(w.x)+fwidth(w.y);diffuseColor.rgb*=1.-.4*(1.-smoothstep(.004,.006+px,line))*min(1.,.012/max(px,.004));
          diffuseColor.rgb*=.95+.1*hash3(vec3(floor(w.x/${v(joints[0])}),row,3.));}`:''}`)
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=depths;reflectedLight.directDiffuse*=mix(.5,1.,depths);reflectedLight.indirectSpecular*=depths;')
  }
  m.customProgramCacheKey=()=>JSON.stringify([!!carved,joints,grain,fine])
  return m
}
/** Painted and gilded wood, for statues with colours. worn lets the ground show through on the edges and in the depths. */
export function painted({worn=.5,fine=4}={}){
  const m=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1})
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 gilt;varying vec2 vGilt;varying vec3 vAt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGilt=gilt;vAt=position;')
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec2 vGilt;varying vec3 vAt;${noise}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\nfloat age=soft3(vAt*${(fine*2).toFixed(2)})*.6+soft3(vAt*${(fine*11).toFixed(2)})*.4;diffuseColor.rgb*=1.-${worn.toFixed(2)}*.6*smoothstep(.45,.8,age);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(vGilt.y+(age-.5)*.25,.08,1.);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=vGilt.x;')
  }
  m.customProgramCacheKey=()=>'painted'+worn+fine
  return m
}
/** A moulding along a path of [x,z]: profile are [out,y] from bottom to top, out to the right of the way. */
export function moulding(path,profile,closed=false){
  const n=path.length,side=i=>{const a=path[(i+n)%n],b=path[(i+1+n)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}
  const corner=i=>{
    if(!closed&&(i===0||i===n-1)){const s=side(i?n-2:0);return s}
    const p=side(i-1),q=side(i),k=1+p[0]*q[0]+p[1]*q[1];return [(p[0]+q[0])/k,(p[1]+q[1])/k]
  }
  const at=(i,[o,y])=>{const c=corner(i%n),p=path[i%n];return [p[0]+c[0]*o,y,p[1]+c[1]*o]},pos=[]
  for(let i=0;i<(closed?n:n-1);i++)for(let k=0;k<profile.length-1;k++){
    const a=at(i,profile[k]),b=at(i+1,profile[k]),c=at(i+1,profile[k+1]),d=at(i,profile[k+1]);pos.push(...a,...c,...b,...a,...d,...c)
  }
  return flat(pos)
}
const flat=pos=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g}
export const block=(x0,x1,y0,y1,z0,z1)=>{const g=new T.BoxGeometry(x1-x0,y1-y0,z1-z0).translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2).toNonIndexed();g.deleteAttribute('uv');return g}
/** A flat area of [x,z] with holes, looking up or down. */
export function slab(ring,y,holes=[],up=true){
  const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));shape.holes=holes.map(h=>new T.Path(h.map(([x,z])=>new T.Vector2(x,-z))))
  const g=new T.ShapeGeometry(shape).rotateX(-Math.PI/2).translate(0,y,0).toNonIndexed();g.deleteAttribute('uv')
  if(!up){const p=g.attributes.position.array;for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const t=p[i+3+k];p[i+3+k]=p[i+6+k];p[i+6+k]=t}g.computeVertexNormals()}
  return g
}
export const merged=list=>{const g=mergeGeometries(list);for(const x of list)x.dispose();return g}
/** Rings of points one above the other: rings are arrays of the same length. */
function skin(rings){
  const n=rings[0].length,pos=rings.flat(2),index=[]
  for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;index.push(a,a+n,b,b,a+n,b+n)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g.toNonIndexed()
}
const round=(r,y,n)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return [Math.sin(a)*r,y,Math.cos(a)*r]})
/** An Ionic column with base and capital from y 0 to high, whose volutes look along z. r is the radius below. */
export function ionic(high,r,flutes=20){
  const parts=[],plinth=r*.42,turned=(list,n=24)=>skin(list.map(([q,y])=>round(q*r,y*r,n)))
  parts.push(block(-r*1.4,r*1.4,0,plinth,-r*1.4,r*1.4))
  const tore=(y,h,q,k=4)=>Array.from({length:k+1},(_,i)=>{const a=(i/k-.5)*Math.PI;return [q+Math.cos(a)*h/2,y+h/2+Math.sin(a)*h/2]})
  parts.push(turned([...tore(.42,.3,1.2),[1.16,.74],[1.08,.84],[1.1,.96],[1.17,1],...tore(1,.22,1.08),[1.06,1.24],[1.04,1.3]]))
  const capital=r*1.05,low=1.3*r,top=high-capital,waves=3
  const section=(y,k,deep)=>Array.from({length:flutes*waves},(_,i)=>{const f=(i%waves)/waves,a=(i/waves)/flutes*Math.PI*2,q=r*k*(1-deep*Math.sin(f*Math.PI));return [Math.sin(a)*q,y,Math.cos(a)*q]})
  const shaft=[section(low,1.05,0),section(low+r*.12,1,0),section(low+r*.3,.995,.12)]
  // A slight swelling, as Greek columns have.
  for(let i=1;i<=3;i++){const t=i/4;shaft.push(section(low+(top-low)*t,1-.15*t**1.7,.12))}
  shaft.push(section(top-r*.3,.85,.12),section(top-r*.12,.85,0),section(top,.88,0));parts.push(skin(shaft))
  // Egg moulding, the cushion with its volutes, the slab.
  parts.push(skin([[.88,0],[1,.06],[1.12,.2],[1.14,.3]].map(([q,y])=>Array.from({length:36},(_,i)=>{const a=i/36*Math.PI*2,k=q*(1+(y>.05?.05:0)*Math.cos(a*12));return [Math.sin(a)*r*k,top+y*r,Math.cos(a)*r*k]}))))
  parts.push(block(-r*1.12,r*1.12,top+r*.26,top+r*.72,-r*.94,r*.94))
  for(const s of [-1,1]){
    const cx=s*r*1.17,cy=top+r*.24
    // The bolster behind each volute, drawn in at the middle.
    parts.push(skin([[-.99,.46],[-.85,.47],[0,.34],[.85,.47],[.99,.46]].map(([z,q])=>Array.from({length:14},(_,i)=>{const a=-i/14*Math.PI*2;return [cx+Math.cos(a)*q*r,cy+Math.sin(a)*q*r,z*r]}))))
    for(const f of [-1,1]){
      parts.push(new T.CircleGeometry(r*.46,14).rotateY(f>0?0:Math.PI).translate(cx,cy,f*r*.97).toNonIndexed())
      const turns=2.4,k=26,line=[]
      for(let i=0;i<=k;i++){const t=i/k,a=Math.PI/2-s*t*turns*Math.PI*2,q=r*(.46*(1-t)**1.05+.05),w=r*(.055*(1-t)+.016);line.push([cx+Math.cos(a)*q,cy+Math.sin(a)*q,w])}
      const pos=[],z=f*r*.99,o=f*r*.055
      for(let i=0;i<k;i++){
        const [x,y,w]=line[i],[u,v,w2]=line[i+1],p=(px,py,k_,zz)=>[cx+(px-cx)*k_,cy+(py-cy)*k_,zz],q=Math.hypot(x-cx,y-cy),q2=Math.hypot(u-cx,v-cy)
        const a=p(x,y,1,z),b=p(x,y,1-w/2/q,z+o),c=p(x,y,1-w/q,z),a2=p(u,v,1,z),b2=p(u,v,1-w2/2/q2,z+o),c2=p(u,v,1-w2/q2,z)
        for(const [e,g,h,j] of [[a,b,a2,b2],[b,c,b2,c2]])f*s>0?pos.push(...e,...h,...g,...g,...h,...j):pos.push(...e,...g,...h,...g,...j,...h)
      }
      parts.push(flat(pos),new T.SphereGeometry(r*.085,6,4).translate(cx,cy,z).toNonIndexed())
    }
  }
  parts.push(block(-r*1.2,r*1.2,top+r*.72,top+r*.86,-r*1.02,r*1.02),block(-r*1.28,r*1.28,top+r*.86,high,-r*1.1,r*1.1))
  for(const g of parts)g.deleteAttribute('uv')
  return merged(parts)
}
/** The same geometry in many places: [x,y,z,turn in degrees,scale]. */
export function many(geometry,material,places){
  const mesh=new T.InstancedMesh(geometry,material,places.length),o=new T.Object3D()
  places.forEach(([x,y,z,turn=0,s=1],i)=>{o.position.set(x,y,z);o.rotation.y=turn*Math.PI/180;o.scale.setScalar(s);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)})
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
}
/** The mirror image of a statue. */
export function flipped(geometry){
  const g=geometry.clone(),{position:p,normal:n}=g.attributes,i=g.index.array
  for(let k=0;k<p.count;k++){p.setX(k,-p.getX(k));n.setX(k,-n.getX(k))}
  for(let k=0;k<i.length;k+=3)[i[k+1],i[k+2]]=[i[k+2],i[k+1]]
  return g
}
export const solid=(geometry,material)=>{const m=new T.Mesh(geometry,material);m.castShadow=m.receiveShadow=true;return m}

const seen=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url);return createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'})}
/** Loads the two pictures of a relief from scripts/sculpt: normals as a texture, heights as numbers from 0 to 1 with at(u,v), v from the top. */
export async function loadRelief(name){
  const [n,h]=await Promise.all(['normals','height'].map(k=>seen(`./art/models/${name}-${k}.webp`))),c=new OffscreenCanvas(h.width,h.height).getContext('2d',{willReadFrequently:true})
  c.drawImage(h,0,0);const {data,width:w,height:t}=c.getImageData(0,0,h.width,h.height);h.close()
  const normals=new T.Texture(n);normals.flipY=false;normals.anisotropy=8;normals.generateMipmaps=true;normals.minFilter=T.LinearMipmapLinearFilter;normals.needsUpdate=true
  return {normals,width:w,height:t,at(x,y){
    x=Math.max(0,Math.min(w-1.001,x));y=Math.max(0,Math.min(t-1.001,y));const i=x|0,j=y|0,u=x-i,v=y-j,q=(a,b)=>data[(b*w+a)*4]/255
    return (q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v
  }}
}
/** One wall of a relief: its lower left corner seen from outside, the way to the right as [x,z], length and height, the row of the picture it shows (0 to 1, from and to), and how far 1 stands out. */
export function reliefWall(relief,{corner:[x,y,z],way:[a,b],long,high,rows:[r0,r1],from,to,deep,step=.045}){
  const nu=Math.max(2,Math.round(long/step)),nv=Math.max(2,Math.round(high/step)),pos=[],uv=[],nor=[],tan=[],index=[],out=[-b,a]
  const {width:w,height:h}=relief,pad=1.2/h
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
    const u=i/nu,v=j/nv,s=from+(to-from)*u,t=r1-pad+(r0+pad-(r1-pad))*v,edge=i===0||i===nu||j===0||j===nv,d=edge?0:relief.at(s*w-.5,t*h-.5)*deep
    pos.push(x+a*long*u+out[0]*d,y+high*v,z+b*long*u+out[1]*d);uv.push(s,t);nor.push(out[0],0,out[1]);tan.push(a,0,b,1)
    if(i<nu&&j<nv){const k=j*(nu+1)+i;index.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('tangent',new T.Float32BufferAttribute(tan,4));g.setIndex(index)
  return g
}
/**
 * The statues that pack() of scripts/sculpt/figure.py put into one file. With colours in the file, palette is a list of [colour,metal from 0 to 1,roughness],
 * and the material is painted().
 */
export async function loadStatues(name,palette){
  const inks=palette?.map(([colour,metal=0,rough=.6])=>[...new T.Color(colour).toArray(),metal,rough])
  const r=await fetch(`./art/models/${name}.bin`);if(!r.ok)throw Error(name)
  const buffer=await r.arrayBuffer(),count=Math.abs(new Float32Array(buffer,0,1)[0]),head=new Float32Array(buffer,0,1+6*count),list=[],shades=head[0]<0?1:0;let o=head.byteLength
  for(let i=0;i<count;i++){
    const [n,f,x,y,z,span]=head.subarray(1+i*6),p=new Uint16Array(buffer,o,n*3),index=new Uint16Array(buffer,o+n*6,f*3),nor=new Int8Array(buffer,o+n*6+f*6,n*3),ink=shades&&new Uint8Array(buffer,o+n*9+f*6,n)
    const long=n*(9+shades)+f*6;o+=long+(4-long%4)%4
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,(v,k)=>v/65535*span+[x,y,z][k%3]),3));g.setAttribute('normal',new T.BufferAttribute(nor,3,true));g.setIndex(new T.BufferAttribute(index,1))
    if(ink){
      const c=new Float32Array(n*3),m=new Float32Array(n*2);for(let k=0;k<n;k++){const q=inks[ink[k]];c.set(q.slice(0,3),k*3);m.set(q.slice(3),k*2)}
      g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('gilt',new T.BufferAttribute(m,2))
    }
    list.push(g)
  }
  return list
}
