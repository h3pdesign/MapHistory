import * as T from 'three'
import {thin} from './face.js'

// Single hairs on the carved hair of the head. Each leaf is a tuft that follows the surface, and parts into thin hairs near by.
const dice=seed=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
/** mesh: the hair in the shape it is shown in, with points and normals as plain arrays. long: true for hair that falls to the waist. edge: how far each point lies from the edge of the hair. */
export function strands(at,normal,index,long,edge){
  const rand=dice(11),tris=index.length/3,sum=new Float32Array(tris);let area=0
  for(let i=0;i<tris;i++){const [a,b,c]=[index[i*3]*3,index[i*3+1]*3,index[i*3+2]*3],u=[0,1,2].map(o=>at[b+o]-at[a+o]),v=[0,1,2].map(o=>at[c+o]-at[a+o]);area+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2;sum[i]=area}
  let top=-9,bottom=9,back=0,n=at.length/3;for(let i=0;i<at.length;i+=3){top=Math.max(top,at[i+1]);bottom=Math.min(bottom,at[i+1]);back+=at[i+2]/n}
  // Which points lie in a cube of eight millimetres, to find the surface again under a hair.
  const cell=.008,near=new Map,key=(x,y,z)=>(Math.floor(x/cell)+200)*1e6+Math.floor(y/cell)*1e3+Math.floor(z/cell)+200
  for(let i=0;i<at.length;i+=3){const k=key(at[i],at[i+1],at[i+2]);near.has(k)?near.get(k).push(i):near.set(k,[i])}
  const under=p=>{let best=-1,least=2e-4;for(let k=0;k<27;k++)for(const i of near.get(key(p[0]+(k%3-1)*cell,p[1]+((k/3|0)%3-1)*cell,p[2]+((k/9|0)-1)*cell))||[]){const d=(at[i]-p[0])**2+(at[i+1]-p[1])**2+(at[i+2]-p[2])**2;if(d<least){least=d;best=i}}return best}
  const flat3=(f,q)=>{const d=f[0]*q[0]+f[1]*q[1]+f[2]*q[2],g=f.map((w,o)=>w-d*q[o]),m=Math.hypot(...g)||1;return g.map(w=>w/m)}
  const few=globalThis.matchMedia?.('(pointer:coarse)').matches?.6:1,most=Math.round((long?24000:26000)*few),root=new Float32Array(most*3),mid=new Float32Array(most*3),tip=new Float32Array(most*4),up=new Float32Array(most*3)
  const mix1=(l,t,u,v)=>l?l[index[t*3]]*(1-u-v)+l[index[t*3+1]]*u+l[index[t*3+2]]*v:1
  let count=0
  for(let i=0;i<most;i++){
    const goal=rand()*area;let lo=0,hi=tris-1;while(lo<hi){const m=lo+hi>>1;if(sum[m]<goal)lo=m+1;else hi=m}
    let u=rand(),v=rand();if(u+v>1){u=1-u;v=1-v}
    const mix=(l,o)=>l[index[lo*3]*3+o]*(1-u-v)+l[index[lo*3+1]*3+o]*u+l[index[lo*3+2]*3+o]*v;let p=[0,1,2].map(o=>mix(at,o)),q=[0,1,2].map(o=>mix(normal,o));const l=Math.hypot(...q)||1;q=q.map(w=>w/l)
    // Hair becomes shorter and thinner towards the hairline and in front of the ears.
    const rim=long?1:Math.min(1,.35+mix1(edge,lo,u,v)/.016)*(p[1]<1.535&&p[2]>.07?.45:1),by=[0,0,0].map(()=>(rand()-.5)*(long?.1:.45))
    // Long hair falls from the parting to both sides, short hair grows from the crown forward and down.
    const flow=p=>{const low=top-p[1];return (long?[Math.sign(p[0])*(Math.max(0,1-low*14)*1.2+(p[2]>.09&&low<.09?2*Math.exp(-((p[0]/.045)**2)):0)),-1,low<.05?-.25:0]:[p[0]*7,-.15-low*7,p[2]>back-.02?1-low*5:-.5]).map((w,o)=>w+by[o])}
    const steps=6,far=rim*(long?.075:.024)*(.6+rand()*.8)/steps,lift=(long?.0012:.0032)*rim*(.3+rand()),first=p,normal0=q;let middle
    for(let t=1;t<=steps;t++){
      const f=flat3(flow(p),q);p=p.map((w,o)=>w+f[o]*far)
      const i=under(p);if(i>=0&&normal[i+1]>-.55){q=[normal[i],normal[i+1],normal[i+2]];const d=q[0]*(p[0]-at[i])+q[1]*(p[1]-at[i+1])+q[2]*(p[2]-at[i+2])-lift*Math.sin(t/steps*2.2);p=p.map((w,o)=>w-q[o]*d*.8)}
      if(t===steps/2)middle=p
    }
    if(p[1]>bottom+.03&&under(p)<0)continue // Lost the surface.
    if(long?p[2]>.06&&top-p[1]>.2:mix1(edge,lo,u,v)<.0015)continue
    if(p[2]>.11&&Math.abs(p[0])<(long?.052:.045)&&top-p[1]>.052)continue // Face and brow stay free.
    root.set(first,count*3);up.set(normal0,count*3);mid.set(middle,count*3);tip.set([...p,(long?.0016:.001)/Math.sqrt(few)],count*4);count++
  }
  const leaf=new T.InstancedBufferGeometry,rows=5,flat=[],corners=[];for(let r=0;r<=rows;r++){flat.push(-1,r/rows,0,1,r/rows,0);if(r<rows)corners.push(r*2,r*2+1,r*2+2,r*2+1,r*2+3,r*2+2)}
  leaf.setAttribute('position',new T.Float32BufferAttribute(flat,3));leaf.setIndex(corners)
  for(const [k,a,w] of [['root',root,3],['middle',mid,3],['tip',tip,4],['normal',up,3]])leaf.setAttribute(k,new T.InstancedBufferAttribute(a.slice(0,count*w),w))
  leaf.instanceCount=count
  const material=thin(new T.MeshPhysicalMaterial({color:long?'#4c3022':'#33211a',side:T.DoubleSide,roughness:.62,specularIntensity:.35}))
  material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 root,middle;attribute vec4 tip;varying vec2 vAlong;varying float vOne;varying vec3 vWay;')
      .replace('#include <begin_vertex>',`float t=position.y,one=fract(sin(dot(root,vec3(127.1,311.7,74.7))*91.)*437.5);vAlong=vec2(position.x,t);vOne=one;
        vec3 turn=2.*middle-.5*(root+tip.xyz),way=normalize(mix(turn-root,tip.xyz-turn,t)+1e-6);vWay=normalize(normalMatrix*way);
        vec3 transformed=mix(mix(root,turn,t),mix(turn,tip.xyz,t),t)+normal*.0006+normalize(cross(normal,way))*position.x*tip.w;`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vAlong;varying float vOne;varying vec3 vWay;')
      .replace('#include <normal_fragment_begin>','float faceDirection=1.;vec3 normal=normalize(vNormal),seen=normalize(vViewPosition);normal=normalize(normal+seen*max(0.,.3-dot(normal,seen)));vec3 nonPerturbedNormal=normal;')
      .replace('#include <color_fragment>',`#include <color_fragment>
        {float t=vAlong.y,u=vAlong.x*3.+3.,far=fwidth(u),i=floor(u),h=fract(sin(i*12.9+vOne*78.2)*437.5),part=1.-smoothstep(.35,.9,far);
        float side=abs(u-i-.5)*2.,edge=mix(1.3,1.-.7*t,part),whole=1.05-t*.75;
        diffuseColor.a=mix(1.-smoothstep(whole-fwidth(vAlong.x),whole+.02,abs(vAlong.x)),(1.-smoothstep(edge-far*1.6,edge+far*.4,side))*(1.-smoothstep(.96-.4*h,1.-.4*h,t)),part);if(diffuseColor.a<.03)discard;diffuseColor.rgb*=1.+(h-.5)*.7*part;
        diffuseColor.rgb*=(.72+vOne*.62)*mix(.7,1.15,smoothstep(0.,.6,t));}`)
      // The band of light that runs across hair.
      .replace('#include <opaque_fragment>',`{vec3 seen=normalize(vViewPosition),lit=normalize(vec3(.35,.8,.6)+seen);float along=dot(normalize(vWay+normal*(vOne-.5)*.3),lit);outgoingLight+=diffuseColor.rgb*pow(max(0.,1.-along*along),22.)*.9;}\n#include <opaque_fragment>`)
  }
  material.customProgramCacheKey=()=>'strands'+!!long
  const hairs=new T.Mesh(leaf,material);hairs.frustumCulled=false;hairs.renderOrder=1;hairs.receiveShadow=true;hairs.raycast=()=>{};return hairs
}
