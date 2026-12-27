import * as T from 'three'
import {noise} from './creature.js'

// The surface of organs, muscles and bones: fine relief and shades, computed on the graphics card. Nothing is downloaded for it.
export const kinds={
  // Bundles along the grain, which stands in the attribute grain.
  fibre:['float coat(vec3 p){vec3 g=normalize(vGrain+1e-5);float l=dot(p,g);vec3 q=p-g*l+n3(p*.12)*1.2;return n3(q*.5+g*l*.025)*.45+n3(q*1.25+g*l*.05)*.35+n3(q*3.+g*l*.1)*.2;}','.7+.5',.95],
  // Soft organs: fine grain, and a net of thin vessels.
  organ:['float coat(vec3 p){return n3(p*.22)*.4+n3(p*.9)*.3+n3(p*3.1)*.3;}','.8+.36',.5],
  hair:['float coat(vec3 p){float w=n3(p*.05)*3.;return n3(p*vec3(1.,.035,1.)+w)*.6+n3(p*vec3(3.1,.06,3.1)+w)*.4;}','.45+1.1',1.5],
  bone:['float coat(vec3 p){return n3(p*.16)*.5+n3(p*1.1)*.2+smoothstep(.2,.42,n3(p*4.2))*.3;}','.76+.3',.55],
  skin:['float coat(vec3 p){return n3(p*.3)*.35+(1.-abs(n3(p*2.6)-.5)*2.)*.65;}','.88+.2',.3]
}
// Lips, nipples, cheeks, elbows, knees, fingers and toes are redder, as places of the measured body.
const blush=`{vec3 p=vec3(abs(vRest.x),vRest.yz);vec2 a=(p.xy-vec2(0.,1.4695))/vec2(.021,.0085),b=(p.xy-vec2(.088,1.198))/.0125,c=(p.xy-vec2(.036,1.5))/.02;a*=a;float knee=(p.y-.45)/.035,r=dot(b,b);
float lips=exp(-a.x*a.x-a.y*a.y)*step(.15,p.z),nipple=exp(-r*r*r)*step(.12,p.z),warm=exp(-dot(c,c))*step(.14,p.z)*.5+exp(-knee*knee)*step(.08,p.z)*step(p.x,.2)*.35+(1.-smoothstep(.66,.76,p.y))*step(.215,p.x)*.5+(1.-smoothstep(0.,.05,p.y))*smoothstep(.1,.2,p.z)*.5;
diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.5,.47),clamp(lips*.75+nipple*.7+warm*.55,0.,1.));}`
/** Gives a standard material the look of a tissue. size: width of its grain in units of the model. vessels: how clearly a net of blood vessels shows. */
export function tissue(m,{kind='organ',size=.0012,vessels=0,deep=1}={}){
  const [coat,shade,relief]=kinds[kind],fibre=kind==='fibre'
  m.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying mat3 vBent;${fibre?'attribute vec3 grain;varying vec3 vGrain;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvRest=position;vBent=normalMatrix;${fibre?'vGrain=grain;':''}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying mat3 vBent;${fibre?'varying vec3 vGrain;':''}float coatHigh,coatFar;vec3 coatAt;${noise}${coat}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\ncoatAt=vRest/${size.toFixed(6)};coatFar=1.-smoothstep(.35,1.6,length(fwidth(coatAt)));coatHigh=mix(.5,coat(coatAt),coatFar);diffuseColor.rgb*=${shade}*coatHigh;${vessels?`{vec3 v=coatAt*.13+n3(coatAt*.3)*.7;float net=(1.-smoothstep(.0,.045,abs(n3(v)-.5)))*.8+(1.-smoothstep(.0,.05,abs(n3(v*2.3+7.)-.5)))*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.03,.05),net*${vessels.toFixed(2)}*coatFar);}`:''}${kind==='skin'?blush:''}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(coatFar>.02){vec3 slope=vec3(coat(coatAt+vec3(.25,0,0)),coat(coatAt+vec3(0,.25,0)),coat(coatAt+vec3(0,0,.25)))-coat(coatAt);vec3 lean=vBent*slope*${(relief*deep).toFixed(3)}*coatFar;normal=normalize(normal-lean+normal*dot(normal,lean));}`)
  }
  m.userData.tissue={size,vessels}
  m.customProgramCacheKey=()=>['tissue',kind,size,vessels,deep].join()
  return m
}
/** Tells every point of a mesh which way its fibres run: the long axis of the piece that it belongs to. */
export function grain(g){
  const at=g.attributes.position.array,ix=g.index.array,n=at.length/3,up=Uint32Array.from({length:n},(_,i)=>i),root=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i}
  for(let k=0;k<ix.length;k+=3){const a=root(ix[k]);up[root(ix[k+1])]=a;up[root(ix[k+2])]=a}
  const sums=new Map
  for(let i=0;i<n;i++){const r=root(i);let s=sums.get(r);if(!s)sums.set(r,s=new Float64Array(10));const x=at[i*3],y=at[i*3+1],z=at[i*3+2];s[0]++;s[1]+=x;s[2]+=y;s[3]+=z;s[4]+=x*x;s[5]+=x*y;s[6]+=x*z;s[7]+=y*y;s[8]+=y*z;s[9]+=z*z}
  const ways=new Map
  for(const [r,s] of sums){
    const [m,x,y,z]=s,a=s[4]-x*x/m,b=s[5]-x*y/m,c=s[6]-x*z/m,d=s[7]-y*y/m,e=s[8]-y*z/m,f=s[9]-z*z/m;let v=[.3,1,.2]
    for(let i=0;i<24;i++){const w=[a*v[0]+b*v[1]+c*v[2],b*v[0]+d*v[1]+e*v[2],c*v[0]+e*v[1]+f*v[2]],l=Math.hypot(...w)||1;v=w.map(q=>q/l)}
    ways.set(r,v)
  }
  const out=new Float32Array(n*3);for(let i=0;i<n;i++)out.set(ways.get(root(i)),i*3)
  g.setAttribute('grain',new T.BufferAttribute(out,3))
}
