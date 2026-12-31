import * as T from 'three'
import {noise} from './creature.js'
import {closeHead,closeLight,closeNormal,closeUp} from './face.js'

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
const warmth=`{vec3 p=vec3(abs(vRest.x),vRest.yz);vec2 b=(p.xy-vec2(.088,1.198))/.0125,c=(p.xy-vec2(.036,1.5))/.02;float knee=(p.y-.45)/.035,r=dot(b,b),smile=1.-pow(p.x/.027,2.),lip=p.y-1.4702;
float lips=smile<0.||p.z<.15?0.:smoothstep(-.0078*sqrt(smile),-.0055*sqrt(smile),lip)*(1.-smoothstep(.0045*sqrt(smile),.0066*sqrt(smile)-.0012*exp(-pow(p.x/.004,2.)),lip)),nipple=exp(-r*r*r)*step(.12,p.z),warm=exp(-dot(c,c))*step(.14,p.z)*.5+exp(-knee*knee)*step(.08,p.z)*step(p.x,.2)*.35+(1.-smoothstep(.66,.76,p.y))*step(.215,p.x)*.4+(1.-smoothstep(0.,.05,p.y))*smoothstep(.1,.2,p.z)*.4;
diffuseColor.rgb*=mix(vec3(1.),vec3(.8,.5,.47),clamp(lips*.8+nipple*.7+warm*.55,0.,1.));wet=lips*.45;`
// The plain eyes of the Apple TV app. The website draws those of face.js.
const eyes=`
if(p.z>.13&&p.x>.014&&p.x<.046&&abs(p.y-1.5275)<.012){
  // The open eyes: white, brown iris, pupil, and the dark line of the lashes.
  float t=clamp((p.x-.0152)/.0278,0.,1.),arc=pow(4.*t*(1.-t),.62),up=1.5252+.0028*t+.0058*arc,low=1.5252+.0028*t-.0042*arc,e=max(fwidth(p.y),.0002);
  float open=smoothstep(low-e,low+e,p.y)*(1.-smoothstep(up-e,up+e,p.y))*step(.004,arc),far=length((p.xy-vec2(.0292,1.5277))),iris=1.-smoothstep(.0056-e,.0056+e,far);
  vec3 eye=mix(vec3(.74,.69,.64),mix(vec3(.2,.1,.045),vec3(.42,.24,.1),smoothstep(.0022,.0052,far)*(.7+.3*sin(atan(p.y-1.5277,p.x-.0292)*28.))),iris);eye*=1.-(1.-smoothstep(.0021-e,.0021+e,far))*.93;eye*=.55+.45*smoothstep(0.,.0028,up-p.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,eye,open);wet=max(wet,open);
  diffuseColor.rgb*=1.-.75*(1.-smoothstep(.0003,.0011,abs(p.y-up-.0003)))*smoothstep(.0,.25,arc);diffuseColor.rgb*=1.-.3*(1.-smoothstep(.0002,.0008,abs(p.y-low)))*smoothstep(.3,.7,arc);
}}`
export const blush=warmth+eyes
// The depth of living skin: hollows are darker and redder, veins shine through on arms, hands and feet, and the man has the shadow of a beard.
const depth=`{vec3 p=vec3(abs(vRest.x),vRest.yz);float dark=clamp(vHollow,0.,1.),high=clamp(-vHollow,0.,1.);dark*=1.-.7*step(.15,p.z)*exp(-pow(p.x/.034,4.)-pow((p.y-1.4695)/.008,2.));
diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.44,.38),dark*.55);diffuseColor.rgb*=1.+high*vec3(.07,.06,.05);
float cloud=n3(vRest*38.)*.6+n3(vRest*95.)*.4;diffuseColor.rgb*=mix(vec3(.97,.925,.915),vec3(1.02,1.015,1.),smoothstep(.3,.7,cloud));
float arm=smoothstep(.17,.215,p.x)*(1.-smoothstep(1.02,1.12,p.y)),foot=1.-smoothstep(.1,.3,p.y),bend=n3(vRest*vec3(30.,16.,30.))*1.3,own=smoothstep(.84,.8,p.y)*step(.2,p.x),vein=(1.-smoothstep(.0,mix(.05,.075,own),abs(n3(vRest*vec3(34.,11.,34.)+bend)-.5)))*max(arm*.5*(1.-.45*own)*(1.-own*smoothstep(-.2,.3,(normalize(vNormal)*vBent).z)),foot*.35);
diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.82,.84),vein);
float jaw=smoothstep(1.425,1.445,p.y)*(1.-smoothstep(1.478,1.5,p.y-p.x*.42))*smoothstep(.085,.12,p.z),beard=jaw*manly*(1.-smoothstep(.02,.0,abs(p.y-1.47))*step(p.x,.02)*.6);
diffuseColor.rgb*=mix(vec3(1.),vec3(.76,.77,.79),beard*(.55+.45*step(.52,n3(vRest*2600.))));}`
// Nails of fingers and toes: NAILS holds middle, way to the tip and way up of each, with half its length and width.
export const nail=count=>`if(vRest.y<.05||(vRest.y<.9&&abs(vRest.x)>.2))for(int i=0;i<${count};i++){vec3 d=vRest-nailAt[i];if(dot(d,d)>.0004)continue;vec3 way=nailWay[i].xyz,up=nailUp[i].xyz;float v=dot(d,way)/nailWay[i].w,u=dot(d,cross(way,up))/nailUp[i].w;if(dot(d,up)<-.0045)continue;
  float tip=v>0.?.75:1.,edge=pow(abs(u),3.)+pow(abs(v)*mix(1.,.95,tip),3.),e=.06,on=1.-smoothstep(1.-e,1.+e,edge);
  diffuseColor.rgb*=1.-.3*(1.-smoothstep(.0,.35,abs(edge-1.08)));diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(.83,.55,.48),vec3(.86,.67,.6),1.-smoothstep(-.75,-.5,v+u*u*.3)),vec3(.86,.77,.68),smoothstep(.62,.74,v+u*u*.15)),on*.6);wet=max(wet,on*.35);}`
/** Gives a standard material the look of a tissue. size: width of its grain in units of the model. vessels: how clearly a net of blood vessels shows. */
export function tissue(m,{kind='organ',size=.0012,vessels=0,deep=1,nails=0,manly}={}){
  const [coat,shade,relief]=kinds[kind],fibre=kind==='fibre',live=!!manly
  m.onBeforeCompile=s=>{
    if(live)s.uniforms.manly=manly
    if(nails)Object.assign(s.uniforms,{nailAt:{value:nails.map(n=>new T.Vector3(...n.slice(0,3)))},nailWay:{value:nails.map(n=>new T.Vector4(...n.slice(3,6),n[9]))},nailUp:{value:nails.map(n=>new T.Vector4(...n.slice(6,9),n[10]))}})
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying mat3 vBent;${fibre?'attribute vec3 grain;varying vec3 vGrain;':''}${live?'attribute float hollow;varying float vHollow;':''}`).replace('#include <begin_vertex>',`#include <begin_vertex>\nvRest=position;vBent=normalMatrix;${fibre?'vGrain=grain;':''}${live?'vHollow=hollow;':''}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vRest;varying mat3 vBent;${fibre?'varying vec3 vGrain;':''}${nails?`uniform vec3 nailAt[${nails.length}];uniform vec4 nailWay[${nails.length}],nailUp[${nails.length}];`:''}${live?'uniform float manly;varying float vHollow;':''}float coatHigh,coatFar;vec3 coatAt;${noise}${coat}${live?closeHead:''}`)
      .replace('#include <color_fragment>',`#include <color_fragment>\ncoatAt=vRest/${size.toFixed(6)};coatFar=1.-smoothstep(.35,1.6,length(fwidth(coatAt)));coatHigh=mix(.5,coat(coatAt),coatFar);diffuseColor.rgb*=${shade}*coatHigh;${vessels?`{vec3 v=coatAt*.13+n3(coatAt*.3)*.7;float net=(1.-smoothstep(.0,.045,abs(n3(v)-.5)))*.8+(1.-smoothstep(.0,.05,abs(n3(v*2.3+7.)-.5)))*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.03,.05),net*${vessels.toFixed(2)}*coatFar);}`:''}${kind==='skin'?`float wet=0.;${live?depth:''}${live?warmth.replace('lips*.8+','lips*.8*smoothstep(0.,.5,smile)+')+'}':blush}${nails?nail(nails.length):''}${live?'vec3 normal0=normalize(vNormal);'+closeUp:''}`:''}`)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>${kind==='skin'?'\nroughnessFactor*=1.-.8*wet;'+(live?'roughnessFactor=mix(roughnessFactor,.07,eyeOn);':''):''}`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        if(coatFar>.02){vec3 slope=vec3(coat(coatAt+vec3(.25,0,0)),coat(coatAt+vec3(0,.25,0)),coat(coatAt+vec3(0,0,.25)))-coat(coatAt);vec3 lean=vBent*slope*${(relief*deep).toFixed(3)}*coatFar;normal=normalize(normal-lean+normal*dot(normal,lean));}${live?closeNormal:''}`)
    if(live)s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+closeLight)
  }
  m.userData.tissue={size,vessels}
  m.customProgramCacheKey=()=>['tissue',kind,size,vessels,deep,!!nails,live].join()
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
/** Tells every point of the skin how hollow (above 0) or raised it is. The groin stays plain. */
export function hollow(g){
  const at=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index.array,m=at.length/3,many=new Uint8Array(m);let own=new Float32Array(m)
  for(let k=0;k<ix.length;k+=3)for(let c=0;c<3;c++){const a=ix[k+c],b=ix[k+(c+1)%3];for(const [i,j] of [[a,b],[b,a]]){const x=at[j*3]-at[i*3],y=at[j*3+1]-at[i*3+1],z=at[j*3+2]-at[i*3+2];own[i]+=(x*n[i*3]+y*n[i*3+1]+z*n[i*3+2])/Math.max(x*x+y*y+z*z,1e-6);many[i]++}}
  for(let i=0;i<m;i++)own[i]=Math.max(-90,Math.min(90,own[i]/(many[i]||1)))
  for(let t=0;t<5;t++){const next=own.slice(),seen=new Uint8Array(m).fill(1);for(let k=0;k<ix.length;k++){const i=ix[k],j=ix[k-k%3+(k+1)%3];next[i]+=own[j];seen[i]++}for(let i=0;i<m;i++)next[i]/=seen[i];own=next}
  for(let i=0;i<m;i++){const x=Math.abs(at[i*3]),y=at[i*3+1];own[i]=x<.1&&y>.68&&y<.85?0:own[i]/(x<.025&&y>1.35&&y<1.43?70:22)}
  g.setAttribute('hollow',new T.BufferAttribute(own,1))
}
