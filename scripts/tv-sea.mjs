// Packs the 3D sea battles of the website for Apple TV: ship models, flags, coasts and the course of every ship.
// The shaders become Metal code, so the water, sky, ships and smoke stay those of the website.
import {noise as pelt,relief as pelts} from '../src/biology/creature.js'
import {look} from '../src/biology/body.js'
import {blush,kinds as tissues,nail} from '../src/biology/tissue.js'
import {mkdir,readFile,writeFile as write} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {build} from 'vite'
import {loadBattle} from '../src/battles/index.js'
import {sceneFleet} from '../src/seaScenes.js'
import {battleDrive,motorOf} from '../src/motors.js'

const src=fileURLToPath(new URL('../src/',import.meta.url))
// What the website keeps to itself in these files.
const inner={'shipModel.js':'export {classes,row,pitch}','shipStage.js':'export const standShaders={stand:[vertexShader,fragmentShader],resin:[seaVertex,seaFragment]}','seaView.js':`export {standShaders,AFT} from './shipStage.js'
export {T,seaMaterial,skyMaterial,seaMesh,wakes,rainfall,lanterns,seaLight,shipYard,pointsOf,seaSmoke,seaLand,shoalsOf}
export {classes,modelOf,lookOf,formOf,ownKind,row,pitch} from './shipModel.js'
export {hours,waves} from './seaLight.js'
export {isSteel,steelYard,steelPoints,steelGuns} from './steelShip.js'
export {craftFittings} from './craftFittings.js'
export {plans} from './smallCraftPlans.js'
export {planeLength} from './aircraft.js'
export {isOared,armsOf} from './oaredShip.js'
export {seaArrows} from './seaArrows.js'`}

/** A small picture with the few drawing commands that the flags and shoals use. */
class Paint {
  constructor(){this.size=[1,1];this.state={at:[0,0],box:[0,0,1e9,1e9]};this.kept=[];this.data=null}
  set width(w){this.size[0]=w;this.data=null} get width(){return this.size[0]}
  set height(h){this.size[1]=h;this.data=null} get height(){return this.size[1]}
  getContext(){return this}
  save(){this.kept.push(structuredClone(this.state))} restore(){this.state=this.kept.pop()}
  translate(x,y){this.state.at[0]+=x;this.state.at[1]+=y}
  beginPath(){this.path=[]} moveTo(x,y){this.path.push([x+this.state.at[0],y+this.state.at[1]])} lineTo(x,y){this.moveTo(x,y)}
  arc(x,y,r,from,to){for(let i=0;i<64;i++){const a=from+(Math.min(to-from,2*Math.PI))*i/64;this.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))}}
  rect(x,y,w,h){this.moveTo(x,y);this.moveTo(x+w,y);this.moveTo(x+w,y+h);this.moveTo(x,y+h)}
  clip(){const xs=this.path.map(p=>p[0]),ys=this.path.map(p=>p[1]),b=this.state.box;this.state.box=[Math.max(b[0],Math.min(...xs)),Math.max(b[1],Math.min(...ys)),Math.min(b[2],Math.max(...xs)),Math.min(b[3],Math.max(...ys))]}
  fillRect(...r){this.beginPath();this.rect(...r);this.fill()}
  stroke(){
    const [[a,b],[c,d]]=this.path,l=Math.hypot(c-a,d-b),x=-(d-b)/l*this.lineWidth/2,y=(c-a)/l*this.lineWidth/2
    this.path=[[a+x,b+y],[c+x,d+y],[c-x,d-y],[a-x,b-y]]
    this.fill(this.strokeStyle)
  }
  fill(colour=this.fillStyle){
    const [w,h]=this.size,b=this.state.box,path=this.path,n=4,share=new Float32Array(w*h)
    this.data??=new Uint8Array(w*h*4)
    const hex=colour.length===4?colour.replace(/\w/g,'$&$&'):colour,rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
    if(rgb.some(Number.isNaN))throw Error('Unknown colour '+colour)
    for(let y=0;y<h*n;y++){
      const v=(y+.5)/n,cuts=[]
      if(v<b[1]||v>b[3])continue
      path.forEach(([x0,y0],i)=>{const [x1,y1]=path[(i+1)%path.length];if((y0>v)!==(y1>v))cuts.push(x0+(x1-x0)*(v-y0)/(y1-y0))})
      cuts.sort((p,q)=>p-q)
      for(let i=0;i+1<cuts.length;i+=2)for(let x=Math.max(0,Math.ceil(Math.max(cuts[i],b[0])*n-.5));x<Math.min(w*n,Math.min(cuts[i+1],b[2])*n-.5);x++)share[(y/n|0)*w+(x/n|0)]+=1/(n*n)
    }
    const blur=/blur\((\d+)px\)/.exec(this.filter||'')
    if(blur)soften(share,w,h,+blur[1])
    share.forEach((k,i)=>{if(k)for(let c=0;c<4;c++)this.data[i*4+c]+=((c<3?rgb[c]:255)-this.data[i*4+c])*Math.min(1,k)})
  }
}
function soften(a,w,h,sigma){
  const reach=Math.ceil(sigma*2.5),weights=Array.from({length:2*reach+1},(_,i)=>Math.exp(-((i-reach)**2)/(2*sigma*sigma))),all=weights.reduce((p,q)=>p+q)
  for(const [step,size] of [[1,w],[w,h]]){
    const from=a.slice()
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const at=step===1?x:y
      let sum=0
      for(let k=-reach;k<=reach;k++)if(at+k>=0&&at+k<size)sum+=weights[k+reach]*from[y*w+x+k*step]
      a[y*w+x]=sum/all
    }
  }
}

async function sources(){
  const made=await build({
    configFile:false,logLevel:'error',root:src,publicDir:false,
    plugins:[{name:'inner',transform(code,id){const more=inner[id.split('/').at(-1)];return more?code+'\n'+more:null}}],
    build:{write:false,target:'esnext',minify:false,lib:{entry:src+'seaView.js',formats:['es']}}
  })
  return made[0].output[0].code
}

// Metal ---------------------------------------------------------------------------
const lightFields=[['float4x4','projectionMatrix'],['float4x4','viewMatrix'],['float4x4','uShadowFrom'],...['uSun','uSunColour','uZenith','uHorizon','uEye','uFlashAt'].map(n=>['float3',n]),
  ['float4','uWave',6],['float4','uMarksAt'],['float4','uShoalAt'],['float4','uHull'],['float4','uShot'],['float2','uWind'],...['uTime','uCloud','uHaze','uSwell','uFlash','uShadowOn','uRain','uScale','uSpan','uExposure'].map(n=>['float',n])]
const kitFields=[['float3','uPivot',5],['float','uPorts',5],['float','uLength'],['float','uWaist'],['float','uUpper'],['float','uTop'],['float','uPitch'],['float4','uDeckBreaks'],['float4','uScuttles']]
const textures={uNoise:['texture2d<float>',0,'tiled'],uShadow:['depth2d<float>',1,'nearby'],uMarks:['texture2d<float>',2,'edged'],uShoal:['texture2d<float>',3,'edged'],uSheet:['texture2d<float>',4,'edged'],uSide:['texture2d<float>',5,'edged'],uCloth:['texture2d<float>',6,'edged']}
export const types={float:'float',vec2:'float2',vec3:'float3',vec4:'float4',int:'int',mat4:'float4x4'}
export const list=(source,word)=>[...source.matchAll(new RegExp('(flat )?'+word+' (\\w+) ([^;]+);','g'))].flatMap(([,flat,type,names])=>names.split(',').map(n=>({flat:!!flat,type:types[type],name:n.trim()})))
export const once=a=>a.filter((v,i)=>a.findIndex(w=>w.name===v.name)===i)
export const struct=(name,fields)=>`struct ${name} {${fields.map(([t,n,k])=>`${t} ${n}${k?`[${k}]`:''};`).join(' ')}};\n`
function body(source,ship){
  let s=source.replace(/(flat )?(varying|attribute|uniform) [^;]+;(\s*\/\/[^\n]*)?/g,'').replace(/precision \w+ \w+;/g,'').replace(/\bmodelMatrix\*/g,'')
    .replace(/#include <tonemapping_fragment>/g,'gl_FragColor.rgb=filmic(gl_FragColor.rgb*uExposure);').replace(/#include <colorspace_fragment>/g,'gl_FragColor.rgb=display(gl_FragColor.rgb);')
    .replace(/texture2D\(uShadow,((?:[^()]|\([^()]*\))+)\)\.r/g,'uShadow.sample(nearby,$1)')
    .replace(/texture2D\((\w+),/g,(_,n)=>`${n}.sample(${textures[n][2]},`)
    .replace(/textureGrad\((\w+),((?:[^(),]|\([^()]*\))+),([^,()]+),([^,()]+)\)/g,(_,n,at,x,y)=>`${n}.sample(${textures[n][2]},${at},gradient2d(${x},${y}))`)
    .replace(/dFdx\(/g,'dfdx(').replace(/dFdy\(/g,'dfdy(').replace(/textureSize\((\w+),0\)/g,'int2($1.get_width(),$1.get_height())')
    .replace(/void main\(\)/g,'void paint()').replace(/\bmat3\(/g,'turnOf(').replace(/\bmod\(/g,'glmod(').replace(/\bsmoothstep\(/g,'ramp(')
    .replace(/\bdiscard;/g,'{discard_fragment();gone_=true;return;}').replace(/\b(vec[234])\b/g,(_,t)=>types[t])
  const left=/#include|texture2D|\bmat[234]\b/.exec(s)
  if(left)throw Error('Shader code not known to the TV app: '+left[0])
  for(const [,n] of lightFields)s=s.replace(new RegExp('\\b'+n+'\\b','g'),'light_.'+n)
  s=s.replace(/\buView\b/g,'view_')
  if(ship)for(const [,n] of kitFields)s=s.replace(new RegExp('\\b'+n+'\\b','g'),'kit_.'+n)
  return s
}
/** The app draws barrels, wheels and propellers of a stand one by one, each with a view of its own, and the shadow with that of the sun. */
const moving=material=>{
  const of='projectionMatrix*viewMatrix*vec4(vWorld,1.)'
  if(material.vertexShader.split(of).length!==2)throw Error('The shader of src/shipStage.js has changed, see moving() in scripts/tv-sea.mjs')
  return {...material,vertexShader:'uniform mat4 uView;'+material.vertexShader.replace(of,'uView*vec4(vWorld,1.)')}
}
/** One vertex and one fragment function. given: what a vertex holds, in the order of the packed file; each: what an instance holds. */
function metal(name,material,given,each=[],{ship=false,flip=false,points=false}={}){
  const {vertexShader:v,fragmentShader:f}=material,varying=once([...list(v,'varying'),...list(f,'varying')])
  for(const {name:n} of [...list(v,'uniform'),...list(f,'uniform')])if(![...lightFields,...kitFields].some(q=>q[1]===n.split('[')[0])&&!textures[n]&&n!=='uView')throw Error('Uniform not known to the TV app: '+n)
  const uses=n=>new RegExp('\\b'+n+'\\b').test(f.replace(/uniform [^;]+;/g,'')),maps=Object.entries(textures).filter(([n])=>uses(n))
  const packed={float:'float',float2:'packed_float2',float3:'packed_float3',float4:'packed_float4',bytes:'uchar4',colour:'uchar4'}
  const read=([t,n],from)=>t==='bytes'?`m.${n}=float4(${from}.${n});`:t==='colour'?`m.${n}=float3(${from}.${n}.xyz)/255;`:`m.${n}=${from}.${n};`
  const plain=t=>t==='bytes'?'float4':t==='colour'?'float3':t,member=a=>a.map(([t,n])=>`${plain(t)} ${n};`).join(' ')
  const lines=/#define LINES/.test(v)
  const heads='constant Light &light_ [[buffer(2)]]'+(ship?',constant Kit &kit_ [[buffer(3)]]':'')
  return `
namespace ${name} {
${lines?'#define LINES\n':''}struct Point {${given.map(([t,n])=>`${packed[t]} ${n};`).join(' ')}};
${each.length?`struct Each {${each.map(([t,n])=>`${packed[t]} ${n};`).join(' ')}};\n`:''}struct Out {float4 place [[position]];${points?' float dot [[point_size]];':''} ${varying.map(q=>`${q.type} ${q.name}${q.flat||q.type==='int'?' [[flat]]':''};`).join(' ')}};
struct Vertex {
constant Light &light_;${ship?' constant Kit &kit_;':''} constant float4x4 &view_;
${member(given)} ${member(each)} ${varying.map(q=>`${q.type} ${q.name};`).join(' ')} float4 gl_Position; float gl_PointSize;
${body(vertexOnly(v),ship).replace(/#define LINES/,'')}
};
struct Fragment {
constant Light &light_;${ship?' constant Kit &kit_;':''} ${maps.map(([n,[t]])=>`${t} ${n};`).join(' ')}
${varying.map(q=>`${q.type} ${q.name};`).join(' ')} bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
${body(f,ship)}
};
${lines?'#undef LINES\n':''}vertex Out ${name}Vertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],${each.length?'const device Each *all [[buffer(1)]],':''}${heads},constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,${ship?'kit_,':''}view_};
  ${given.map(g=>read(g,'points[id]')).join('')}${each.map(g=>read(g,'all[nth]')).join('')}
  m.paint();
  Out o;o.place=m.gl_Position;${flip?'o.place.y=-o.place.y;':''}${points?'o.dot=m.gl_PointSize;':''}${varying.map(q=>`o.${q.name}=m.${q.name};`).join('')}
  return o;
}
fragment float4 ${name}Ink(Out in [[stage_in]],bool front [[front_facing]],${points?'float2 spot [[point_coord]],':''}${heads}${maps.map(([n,[t,i]])=>`,${t} ${n} [[texture(${i})]]`).join('')}) {
  Fragment m{light_,${ship?'kit_,':''}${maps.map(q=>q[0]).join(',')}};
  ${varying.map(q=>`m.${q.name}=in.${q.name};`).join('')}m.gl_FrontFacing=front;m.gl_FragCoord=in.place;${points?'m.gl_PointCoord=spot;':''}
  m.paint();
  return m.gl_FragColor;
}
}
`
}
// A beam goes from the lamp to the ship it has found. The website turns one cone for each, which takes matrices the app does not have.
const beam={
  vertexShader:`attribute vec3 position;attribute vec4 iFrom,iTo;varying float vK,vPower;varying vec3 vN,vV;
void main(){
  vec3 a=iTo.xyz-iFrom.xyz;float far=length(a);a/=far;
  vec3 s=normalize(cross(a,vec3(0.,1.,0.))),t=cross(s,a),p=iFrom.xyz+(s*position.x+t*position.y)*far*.045+a*position.z*far;
  vK=position.z;vPower=iFrom.w;vN=normalize(s*position.x+t*position.y);vV=normalize(uEye-p);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`,
  fragmentShader:'varying float vK,vPower;varying vec3 vN,vV;void main(){gl_FragColor=vec4(vec3(.8,.88,1.)*pow(abs(dot(normalize(vN),normalize(vV))),2.)*mix(.5,.13,vK)*vPower,1.);}'
}
// A picture on the stand of a ship: her name plate, or the soft shadow on the table. And what lies behind it all.
const card={vertexShader:'attribute vec3 position;attribute vec2 uv;varying vec2 vUv2;void main(){vUv2=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUv2;uniform sampler2D uSide;void main(){gl_FragColor=texture2D(uSide,vUv2);\n#include <colorspace_fragment>\n}'}
const shadow={vertexShader:card.vertexShader,fragmentShader:'varying vec2 vUv2;void main(){float r=(length(vUv2-.5)*128.-10.)/54.;gl_FragColor=vec4(0.,0.,0.,r<.55?mix(.62,.32,clamp(r/.55,0.,1.)):mix(.32,0.,clamp((r-.55)/.45,0.,1.)));}'}
const ground={vertexShader:'attribute vec3 position;varying vec2 vUv2;void main(){vUv2=position.xy*.5+.5;gl_Position=vec4(position.xy,.99999,1.);}',
  fragmentShader:'varying vec2 vUv2;void main(){vec2 p=(vUv2-vec2(.5,.7))/vec2(1.2,.9);gl_FragColor=vec4(mix(mix(vec3(.973,.98,.976),vec3(.875,.91,.91),clamp(length(p),0.,1.)),mix(vec3(.106,.133,.149),vec3(.043,.059,.071),clamp(length(p),0.,1.)),uRain),1.);}'}
// The light functions that a vertex shader never calls would need textures there.
const vertexOnly=s=>s
/** What the shaders of the website call and Metal does not have. */
export const helpers=`static float3x3 turnOf(float4x4 m) {return float3x3(m[0].xyz,m[1].xyz,m[2].xyz);}
static float glmod(float a,float b) {return a-b*floor(a/b);}
static float3 glmod(float3 a,float3 b) {return a-b*floor(a/b);}
template<typename T> static T greaterThanOf(T a,T b) {return T(a>b);}
static bool3 greaterThan(float3 a,float3 b) {return a>b;}
static bool2 lessThan(float2 a,float2 b) {return a<b;}
// Edges may run downwards, which the standard function does not promise.
static float ramp(float a,float b,float x) {float k=saturate((x-a)/(b-a));return k*k*(3-2*k);}
static float2 ramp(float a,float b,float2 x) {float2 k=saturate((x-a)/(b-a));return k*k*(3-2*k);}
static float3 display(float3 c) {return select(pow(max(c,0.0031308f),1/2.4f)*1.055f-.055f,c*12.92f,c<=.0031308f);}
static float3 filmic(float3 c) {
    const float3x3 into=float3x3(float3(.59719,.076,.0284),float3(.35458,.90834,.13383),float3(.04823,.01566,.83777));
    const float3x3 back=float3x3(float3(1.60475,-.10208,-.00327),float3(-.53108,1.10813,-.07276),float3(-.07367,-.00605,1.07602));
    c=into*(c/.6f);
    c=(c*(c+.0245786f)-.000090537f)/(c*(.983729f*c+.432951f)+.238081f);
    return saturate(back*c);
}
`
const head=`// Made by scripts/tv-sea.mjs from the sea shaders in src. Change those, not this file.
#include <metal_stdlib>
using namespace metal;
namespace sea {
constexpr sampler tiled(filter::linear,mip_filter::linear,address::repeat);
constexpr sampler edged(filter::linear,mip_filter::linear,address::clamp_to_edge);
constexpr sampler nearby(filter::nearest,address::clamp_to_edge);
${struct('Light',lightFields)}${struct('Kit',kitFields)}
${helpers}`

/** out is the folder of the packed files, shaders the file for the Metal code. Either can be left out. */
export async function packSea(out,battles,shaders,models={},measured={}){
  const writeFile=(file,data)=>out||file===shaders?write(file,data):undefined
  const M=await import('data:text/javascript;base64,'+Buffer.from(await sources()).toString('base64')),{T}=M
  const before=globalThis.document
  globalThis.document={createElement:()=>new Paint()}
  try{
    const added=[],scene={add:(...o)=>added.push(...o)},add=T.Object3D.prototype.add
    const capture=T.Object3D.prototype.add=function(...o){added.push(...o);return this}
    const last=()=>added.at(-1)
    const light=M.seaLight({wind:0,swell:0,sky:[[0,30,0,0,1,0]]})
    if(out)await mkdir(out+'/sea',{recursive:true})
    const floats=a=>Buffer.from(Float32Array.from(a).buffer),words=a=>Buffer.from(Uint32Array.from(a).buffer)
    /** Interleaves attributes. short: rounds to a millimetre. */
    const weave=(g,given,short)=>{
      const n=g.attributes.position.count,parts=given.map(([t,k])=>[t,g.attributes[k],{float:1,float2:2,float3:3,float4:4}[t]]),size=parts.reduce((s,[t,,c])=>s+(c?c*4:4),0),data=Buffer.alloc(n*size)
      for(let i=0,o=0;i<n;i++)for(const [,a,c] of parts){
        if(c)for(let j=0;j<c;j++,o+=4){const v=a.array[i*a.itemSize+j]??0;data.writeFloatLE(short?Math.round(v*1024)/1024:v,o)}
        else for(let j=0;j<4;j++,o++)data[o]=j<a.itemSize?a.array[i*a.itemSize+j]:0
      }
      return data
    }
    // Both pack into a third of the room, and hull() and steps() in TV/SeaView.swift put them back: the corners of a hull
    // stand byte by byte, first the first byte of all of them, and an index as the distance from the one before.
    const columns=(g,given,short)=>{
      const data=weave(g,given,short),n=g.attributes.position.count,each=data.length/n,turned=Buffer.alloc(data.length)
      if(each!==56)throw Error('A corner of a hull no longer has 56 bytes')
      for(let k=0;k<each;k++)for(let i=0;i<n;i++)turned[k*n+i]=data[i*each+k]
      return turned
    }
    const steps=a=>{let last=0;return Buffer.from(Int32Array.from(a,v=>{const by=v-last;last=v;return by}).buffer)}
    const f3='float3',hull=[[f3,'position'],[f3,'normal'],['float2','uv'],[f3,'aHome'],['float','aBillow'],['colour','aColour'],['bytes','aId']],rope=[[f3,'position'],['colour','aColour'],['bytes','aId']]
    const berth=['iPlace','iTurn','iTrim','iFall','iTop','iSet'].map(n=>['float4',n]),shot={value:new T.Vector4(-1,0,0,0)},yard=M.shipYard(scene,light,1,shot)
    // Of the hulls by navy and time only those that a battle or the register shows.
    const shown=new Set([...battles.flatMap(b=>b.sea.ships),...Object.values(models),...Object.values(measured)].map(s=>M.modelOf[M.formOf(s)]?.[0]))
    const kinds=Object.fromEntries(Object.entries(M.classes).filter(([name,c])=>!c.form||shown.has(name)).map(([name])=>[name,Object.entries(M.modelOf).find(([,[n]])=>n===name)[0]]))
    const kits=[]
    let model
    for(const [name,kind] of Object.entries(kinds))for(const detail of [0,1,2]){
      added.length=0
      yard.begin()
      yard.add(kind,detail,{x:0,y:0,z:0,q:{x:0,y:0,z:0,w:1},nation:0,trim:[0,0,0,0],fall:[0,0,0,0],top:[0,0,0,0],set:[0,0,0,0]})
      const [body,lines]=added,u=body.material.uniforms,file=name+detail
      model??={hull:body.material};if(lines)model.rope??=lines.material
      await writeFile(out+'/sea/'+file+'.hull',columns(body.geometry,hull))
      await writeFile(out+'/sea/'+file+'.index',steps(body.geometry.index.array))
      if(lines)await writeFile(out+'/sea/'+file+'.rope',weave(lines.geometry,rope))
      kits.push({name,detail,pivots:u.uPivot.value.flatMap(p=>[p.x,p.y,p.z]),ports:u.uPorts.value,length:u.uLength.value,waist:u.uWaist.value,upper:u.uUpper.value})
    }
    // Ships with their own length, beam and ports, see ownKind() in src/shipModel.js. They only stand in the register, so the finest model is enough.
    const single={}
    for(const [id,spec] of Object.entries(out?measured:{})){
      const kind=M.ownKind(M.formOf(spec),spec.own),same=Object.values(single).find(s=>s.kind===kind),file=same?.file||'own-'+id
      single[id]={kind,file}
      if(same)continue
      added.length=0
      yard.add(kind,2,{x:0,y:0,z:0,q:{x:0,y:0,z:0,w:1},nation:0,trim:[0,0,0,0],fall:[0,0,0,0],top:[0,0,0,0],set:[0,0,0,0]})
      const [body,lines]=added,u=body.material.uniforms
      await writeFile(out+'/sea/'+file+'2.hull',columns(body.geometry,hull,true))
      await writeFile(out+'/sea/'+file+'2.index',steps(body.geometry.index.array))
      await writeFile(out+'/sea/'+file+'2.rope',weave(lines.geometry,rope,true))
      kits.push({name:file,detail:2,own:true,pivots:u.uPivot.value.flatMap(p=>[p.x,p.y,p.z]),ports:u.uPorts.value,length:u.uLength.value,waist:u.uWaist.value,upper:u.uUpper.value,pitch:M.classes[kind].pitch})
    }
    // Steel ships: one model for each class that sails in a battle.
    const steelHull=[[f3,'position'],[f3,'normal'],['float2','uv'],['colour','aColour'],['float','aKind'],['float4','aMount']],steelRope=[[f3,'position'],['colour','aColour']]
    // Flags that the sheet does not have are painted into the model, as in src/shipStage.js and src/smallCraft.js.
    const painted=new Set(Object.values(models).filter(m=>m.flag==='own').map(m=>m.kind)),near=(kit,c,name)=>{
      const flag=c.flies||M.plans[name]?.banner?.[0]
      if(!painted.has(name)||!flag)return
      const {ensign:[x,y,z=0],flag:h}=M.steelPoints(name)
      M.craftFittings(kit).banner(flag,[x,y+h/2,z],h)
    }
    const own={value:null},steel=M.steelYard(scene,light,1,own,own,shot,{near}),classes=new Set(battles.flatMap(b=>b.sea.ships.map(s=>s.kind)).filter(M.isSteel)),plates={}
    // The register shows more of them than the battles.
    for(const {kind} of Object.values(models))if(kind&&M.isSteel(kind))classes.add(kind)
    // The planes over a battle come from the same yard, with their bombs and torpedoes.
    const planes=new Set(battles.flatMap(b=>b.sea.planes||[]).map(p=>p[2].split('*')[0]))
    if(planes.size)for(const arm of ['bomb','torpedo'])planes.add(arm)
    // Steel ships use scene.add directly. Their aircraft need normal child
    // transforms, and those children must never be packed as ship hulls.
    T.Object3D.prototype.add=add
    for(const name of out?[...classes,...planes]:['lion'])for(const detail of [0,1,2]){
      added.length=0
      steel.add(name,detail,{x:0,y:0,z:0,q:{x:0,y:0,z:0,w:1}})
      const [body,lines]=added,file=name+detail
      plates.hull??=body.material;if(lines)plates.rope??={vertexShader:'#define LINES\n'+lines.material.vertexShader,fragmentShader:lines.material.fragmentShader}
      await writeFile(out+'/sea/'+file+'.hull',columns(body.geometry,steelHull))
      await writeFile(out+'/sea/'+file+'.index',steps(body.geometry.index.array))
      if(lines)await writeFile(out+'/sea/'+file+'.rope',weave(lines.geometry,steelRope))
      const {uLength,uTop,uDeckBreaks,uScuttles}=body.material.uniforms
      kits.push({name,detail,steel:true,pivots:[],ports:[],length:uLength.value,waist:0,upper:0,top:uTop.value,
        deckBreaks:uDeckBreaks.value.toArray(),scuttles:uScuttles.value.toArray()})
    }
    T.Object3D.prototype.add=capture
    const grid=M.seaMesh(150,170)
    await writeFile(out+'/sea/water.mesh',floats(grid.attributes.position.array));await writeFile(out+'/sea/water.index',steps(grid.index.array))
    const noise=light.uniforms.uNoise.value.image
    await writeFile(out+'/sea/noise.rgba',Buffer.from(noise.data))
    M.flagLocker(scene,light,1)
    const flag=last(),sheet=flag.material.uniforms.uSheet.value.image
    await writeFile(out+'/sea/flags.rgba',Buffer.from(sheet.data))
    const cloth=flag.geometry
    await writeFile(out+'/sea/flag.mesh',weave(cloth,[[f3,'position'],['float2','uv']]));await writeFile(out+'/sea/flag.index',steps(cloth.index.array))
    if(shaders){
      const marks={uMarksAt:{value:null}},corner=[[f3,'position']],puff=['iFrom','iMove','iForm'].map(n=>['float4',n])
      let code=head
      code+=metal('water',M.seaMaterial(light,marks,{uShoal:{},uShoalAt:{}}),corner)+metal('sky',M.skyMaterial(light),corner)
      // The distance of the ports is written into the shader of the website. Here each ship brings hers along.
      const ports=M.row(M.pitch),spaced={...model.hull,vertexShader:model.hull.vertexShader,fragmentShader:'uniform float uPitch;\n'+model.hull.fragmentShader.replaceAll(ports,'abs(fract(q.x/uPitch-shift)-.5)*uPitch')}
      if(!model.hull.fragmentShader.includes(ports))throw Error('Ports not found in the shader of the ships')
      code+=metal('hull',spaced,hull,berth,{ship:true})+metal('rope',model.rope,rope,berth,{ship:true})
      code+=metal('flag',flag.material,[[f3,'position'],['float2','uv']],[['float4','iAt'],['float2','iWhat']])
      const berthed=['iPlace','iTurn','iState'].map(n=>['float4',n])
      code+=metal('steel',plates.hull,steelHull,berthed,{ship:true})+metal('stay',plates.rope,steelRope,berthed,{ship:true})
      code+=metal('beam',beam,corner,[['float4','iFrom'],['float4','iTo']])
      M.wakes(light,1,8);code+=metal('wake',last().material,corner,[['float4','iAt'],['float4','iForm']],{flip:true})
      M.rainfall(scene,light);code+=metal('rain',last().material,[[f3,'position'],['float','aEnd']])
      M.lanterns(scene,light,1);code+=metal('lantern',last().material,[['float4','position']],[],{points:true})
      M.seaSmoke(scene,light,1);code+=metal('smoke',last().material,corner,puff)
      // The guns of a stand fire before a light page, on which their clouds are thicker.
      M.seaSmoke(scene,light,1,true);code+=metal('cloud',last().material,corner,puff)
      M.seaArrows(scene,light,1);code+=metal('arrow',last().material,[['float','aTail']],[['float4','aFrom'],['float4','aGo']])
      const corners=[[f3,'position'],[f3,'normal'],['float2','uv'],[f3,'aColour'],['float','aKind']],{stand,resin}=M.standShaders
      // The skins of the early aircraft on their stands, as sheet() of src/earlyPlaneModel.js paints them: linen over ribs, corrugated metal, sheets of metal, and letters without a ground.
      const plain='  else c*=.9+.2*grain.z;'
      if(!stand[1].includes(plain))throw Error('Kinds of paint not found in the shader of the stand')
      stand[1]=stand[1].replace(plain,`  else if(kind==8){float f=fwidth(q.x);c*=mix(vec3(1.),vec3(.27,.18,.04),.3*clamp(1.-abs(fract(q.x*3.+.5)-.5)/3./(.04+f*.7),0.,1.)*(1.-smoothstep(.1,.3,f)));through=.25;gloss=.05;}
  else if(kind==9){float f=fwidth(q.x)*8.;c*=mix(mix(.4,1.15,1.-abs(fract(q.x*8.)-.5)*2.),.78,smoothstep(.35,1.1,f));gloss=.7;}
  else if(kind==10){vec2 f=fwidth(q),g=.5-abs(fract(q)-.5),e=vec2(1.-smoothstep(.008+f.x*.4,.02+f.x*1.2,g.x),1.-smoothstep(.008+f.y*.4,.02+f.y*1.2,g.y));c*=1.-.35*max(e.x,e.y)*(1.-smoothstep(.1,.4,max(f.x,f.y)));gloss=1.;}
  else if(kind==11){vec4 s=texture2D(uSide,q);if(s.a<.5)discard;c=s.rgb;gloss=.2;}
  else if(kind==18)gloss=1.6;
  else if(kind>=12){
    // The fine sheets of the soldiers, see sheets() in src/tv/stand.js: cloth, leather, fur, mail, scales and tartan shade the colour and stand in relief.
    int k=kind-12;vec2 qx=dFdx(q),qy=dFdy(q),size=vec2(.875/6.,.875);
    float relief=k==0?.7:k==1?.5:k==2?1.4:k==3?2.:k==4?2.2:.4;
    vec2 tx=clamp(qx*size,-size/28.,size/28.),ty=clamp(qy*size,-size/28.,size/28.),cell=vec2(float(k)/6.+.0625/6.,.0625);
    vec3 s=textureGrad(uCloth,cell+fract(q)*size,tx,ty).rgb;
    vec3 way=vec3(.3,.6,.1);float at=dot(s,way),far=1.-smoothstep(.1,.5,max(length(qx),length(qy)));
    vec2 rise=vec2(dot(textureGrad(uCloth,cell+fract(q+qx)*size,tx,ty).rgb,way)-at,dot(textureGrad(uCloth,cell+fract(q+qy)*size,tx,ty).rgb,way)-at)*relief*far;
    vec3 sx=normalize(dFdx(vWorld)),sy=normalize(dFdy(vWorld)),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
    n=normalize(abs(det)*n-sign(det)*(rise.x*r1+rise.y*r2));
    c*=s*(.95+.1*grain.z);gloss=k==3||k==4?.9:k==1?.25:.05;
  }
`+plain)
      // The clear lacquer of the cars mirrors the sky, more so at its edges.
      const mirror='  if(kind==6){vec3 r=reflect(-view,n);',end='  gl_FragColor=vec4(colour,1.);'
      if(stand[1].split(mirror).length!==2||stand[1].split(end).length!==2)throw Error('Mirror or end not found in the shader of the stand')
      stand[1]=stand[1].replace(mirror,'  if(kind==18){vec3 r=reflect(-view,n);colour+=skyColour(vec3(r.x,abs(r.y),r.z))*(.05+.6*edge);}\n'+mirror)
      const pane=[stand[0],stand[1].replace(end,'  gl_FragColor=vec4(colour,clamp(q.x+.5*edge,0.,1.));')]
      // The recoil of the models built from plans, what was found of a wreck and the dry inside of its hull are left out in the app.
      const bare=code=>code.replace(/#ifdef (GUNS|FINDS|OPEN)[^]*?#endif\n/g,''),shaded=([vertexShader,fragmentShader],lines='')=>({vertexShader:lines+bare(vertexShader),fragmentShader:bare(fragmentShader)})
      code+=metal('stand',moving(shaded(stand)),corners)+metal('pane',moving(shaded(pane)),corners)+metal('line',shaded(stand,'#define LINES\n'),[[f3,'position'],[f3,'aColour']])
      // The parts of an invention, see src/tv/invention.js: each has its place, its colour, light of its own and the lamp that shines on it.
      // Kind 20 is a sheet of paper or glass with a picture, 21 a picture that shines by itself, 22 a halo that faces the viewer.
      const swap=(code,...pairs)=>pairs.reduce((code,[from,to])=>{if(code.split(from).length!==2)throw Error('Not found in the shader of the stand: '+from);return code.replace(from,()=>to)},code)
      const used=[swap(bare(stand[0]),['void main(){','attribute vec4 iX,iY,iZ,iTint,iGlow,iLamp,iShine;varying vec4 vGlow,vLamp,vShine;varying float vRough;\nvoid main(){'],
        ['vec3 p=position;','vec4 q=vec4(position,1.);vec3 p=vec3(dot(iX,q),dot(iY,q),dot(iZ,q));if(aKind>21.5){vec3 at=vec3(iX.w,iY.w,iZ.w),f=normalize(uEye-at),r=normalize(cross(vec3(0.,1.,0.),f));if(aKind!=23.&&aKind!=25.)p=at+r*position.x*iX.x+cross(f,r)*position.y*iY.y;}vGlow=iGlow;vRough=iTint.w-1.;vLamp=iLamp;vShine=iShine;'],
        ['vec3 n=normal;','vec3 n=vec3(dot(iX.xyz,normal),dot(iY.xyz,normal),dot(iZ.xyz,normal));'],['vColour=aColour;','vColour=aColour*iTint.xyz;']),
        swap(bare(stand[1]),['int kind=int(vKind+.5);','int kind=int(vKind+.5);if(kind>20&&kind!=23&&kind!=25){vec4 s=texture2D(uSide,vUv2);gl_FragColor=kind==24?vec4(display(vColour),1.)*s.a*vGlow.w:vec4(display(s.rgb)*vGlow.w,kind==21?s.a*vGlow.w:0.);return;}'],
          ['void main(){','varying vec4 vGlow,vLamp,vShine;varying float vRough;\nvoid main(){'],
          ['  else if(kind==18)gloss=1.6;','  else if(kind==20){c*=texture2D(uSide,q).rgb;gloss=.05;}\n  else if(kind==23)gloss=1.6;\n  else if(kind==25){vec4 s=texture2D(uSide,q);c*=s.rgb/max(s.a,.02);gloss=.05;}\n  else if(kind==18)gloss=1.6;'],
          // Metal shows the room it stands in more than its own colour: a dark floor, bright walls and windows above.
          ['vec3 colour=c*(','vec3 colour=(kind==6?.4:1.)*c*('],
          ['colour+=c*skyColour(vec3(r.x,abs(r.y),r.z))*.55;','float dim=max(vRough-.1,0.)*.45,pane=smoothstep(.45-dim,.7+dim*.6,r.y)*smoothstep(.15-dim,.5+dim,abs(fract(r.x*1.3+r.z*.6)-.5)*2.);colour*=vRough>0.?.55:1.;colour+=(vRough>0.?1.25:1.)*c*(mix(uHorizon*(.06+dim*.4),uHorizon*.55+uZenith*.35,smoothstep(-.35-dim,.8+dim,r.y))+pane*uHorizon*.55);'],
          ['  colour+=uHorizon*edge*gloss*.1','  float seen=1.;if(kind==23){vec3 r=reflect(-view,n);float rim=pow(1.-max(dot(n,view),0.),2.2),pane=smoothstep(.45,.6,r.y)*smoothstep(.2,.4,abs(fract(r.x*1.3+r.z*.6)-.5)*2.);seen=clamp(mix(vGlow.w,.75,rim)+pane*.22,0.,1.);colour+=(uHorizon*.35+uZenith*.2)*(rim+pane);}\n  if(vRough>0.&&kind==0){vec3 r=reflect(-view,n);colour+=skyColour(vec3(r.x,abs(r.y),r.z))*(.04+.5*edge)*(1.-min(vRough,1.));}\n  colour+=uHorizon*edge*gloss*.1'],
          [end,`  vec3 lamp=vLamp.xyz-vWorld;float away=max(length(lamp),.04);
  if(kind==25)seen=texture2D(uSide,q).a*vGlow.w;colour+=vGlow.xyz*(kind==20||kind==25?texture2D(uSide,q).rgb:vec3(1.))+c*vShine.xyz*max(dot(n,lamp/away),0.)*pow(away,-1.7)*.32;
  gl_FragColor=vec4(colour,kind==23||kind==25?seen:vGlow.w>.94?1.:clamp(vGlow.w+.5*edge,0.,1.));`])]
      code+=metal('used',moving({vertexShader:used[0],fragmentShader:used[1]}),corners,['iX','iY','iZ','iTint','iGlow','iLamp','iShine'].map(n=>['float4',n]))
      // The animals of the museum of biology and the human body, see src/tv/creature.js: a corner follows up to three bones, and coats are drawn as in
      // src/biology/creature.js. Each bone has its place, a colour with the size of the coat, light of its own and how clear it is.
      const coats=['fur','wool','shaggy','hide','scale','feather','wet'],hairy=coats.map((name,i)=>{if(!pelts[name])throw Error('No coat '+name);return pelts[name].replace('coat(vec3 p)','coat'+i+'(vec3 p)')}).join('\n')
      // After the coats come the tissues of the body, see src/biology/tissue.js. A smooth one is an organ with less relief.
      const inside=['fibre','organ','bone','skin','organ','hair'],insides=inside.map(name=>tissues[name]),made=inside.map((name,i)=>i===4?'':insides[i][0].replace('coat(vec3 p)','tissue'+i+'(vec3 p)')).join('\n')
      // Eyes, lips and nails are drawn at places of the measured body. A woman's skin holds the way back there in place of a colour, see scripts/tv-biology.mjs.
      const {nails}=JSON.parse(await readFile('public/biology/body/index.json','utf8')),list=(name,type,row)=>`const ${type} ${name}[${nails.length}]={${nails.map(n=>`${type}(${row(n).map(v=>v.toFixed(5)).join()})`).join()}};`
      const face=`if(k==10){vec3 rest=vRest*${look('skin','skin').size.toFixed(6)}+vec3((vGrain.x*.5+.5)*.12-.0602353,(vGrain.y*.5+.5)*.12-.0098824,(vGrain.z*.5+.5)*.12-.0602353),dye=c;float wet=0.;${list('nailAt','vec3',n=>n.slice(0,3))}${list('nailWay','vec4',n=>[...n.slice(3,6),n[9]])}${list('nailUp','vec4',n=>[...n.slice(6,9),n[10]])}
${(blush+nail(nails.length)).replaceAll('vRest','rest').replaceAll('diffuseColor.rgb','dye').replaceAll('atan(','atan2(')}
c=dye;gloss+=wet*.8;}`
      const skinned=[swap(bare(stand[0]),['void main(){','attribute vec4 aBone,aWeight,iX,iY,iZ,iTint,iGlow;varying vec4 vGlow;varying vec3 vRest,vBentX,vBentY,vBentZ;varying float vShiny;varying vec3 vGrain;\nvoid main(){'],
        // The last three colour channels of each human body part carry flexion and the section offset.
        // Match pose() in src/biology/study.js. Animal bones still use their original weighted transforms.
        ['vec3 p=position;',`vec4 q=vec4(position,1.);vec3 limbNormal=normal;vGlow=iGlow;
  if(aBone.w>=37.){
    float arm=iGlow.x,leg=iGlow.y,cut=iGlow.z,angle=0.,py=0.,pz=0.,dz=0.;
    if(arm!=0.&&abs(q.x)>.153&&q.y>.636){
      angle=-(arm<0.?1.:smoothstep(.153,.183,abs(q.x))*(1.-smoothstep(1.008,1.094,q.y)))*(arm>3.?arm-3.:abs(arm));
      py=1.052;pz=.065;
      if(arm>3.)dz=.014*sin(arm-3.)*smoothstep(1.058,1.17,q.y)*(1.-smoothstep(1.19,1.32,q.y));
    }else if(leg!=0.){
      angle=(leg<0.?1.:1.-smoothstep(.352,.466,q.y))*(leg>3.?leg-3.:abs(leg));py=.407;pz=.068;
      if(leg>3.)dz=-.012*sin(leg-3.)*smoothstep(.42,.54,q.y)*(1.-smoothstep(.59,.75,q.y));
    }
    float ca=cos(angle),sa=sin(angle);
    q.yz=vec2(py+ca*(q.y-py)-sa*(q.z-pz),pz+sa*(q.y-py)+ca*(q.z-pz)+dz);
    limbNormal.yz=vec2(ca*normal.y-sa*normal.z,sa*normal.y+ca*normal.z);
    vGlow.xyz=vec3(0.,0.,cut==0.?1.:cut<2.?cut-1.-q.x:cut<5.?cut-4.-q.z:cut-6.-q.y);
  }
  vec3 p=vec3(dot(iX,q),dot(iY,q),dot(iZ,q));vShiny=aWeight.w/255.;vRest=position/max(iTint.w,.001);vBentX=iX.xyz;vBentY=iY.xyz;vBentZ=iZ.xyz;`],
        ['vec3 n=normal;','vec3 n=normalize(vec3(dot(iX.xyz,limbNormal),dot(iY.xyz,limbNormal),dot(iZ.xyz,limbNormal))+1e-6);'],['vColour=aColour;','vGrain=aColour*2.-1.;vColour=(aBone.w==37.||aBone.w==40.?vec3(1.):aColour*aColour)*iTint.xyz;'],['vKind=aKind;','vKind=aBone.w;'],['vUv2=uv;','vUv2=vec2(0.);']),
        swap(bare(stand[1]),['void main(){',`varying vec4 vGlow;varying vec3 vRest,vBentX,vBentY,vBentZ;varying float vShiny;varying vec3 vGrain;\n${pelt}\n${hairy}\n${made}
float coat(int k,vec3 p){return ${coats.map((_,i)=>`k==${i}?coat${i}(p):`).join('')}${inside.map((_,i)=>i===4?'':`k==${coats.length+i}?tissue${i}(p):`).join('')}tissue1(p)${''};}\nvoid main(){`],
          ['  else if(kind==18)gloss=1.6;',`  else if(kind>=30){
    int k=kind-30;float far=1.-smoothstep(.45,2.,length(fwidth(vRest))),high=mix(.5,coat(k,vRest),far);
    if(k<7){c*=.72*(k==6?.92+.16*high:.66+.62*high);gloss=k==6?1.1:k==3||k==4?.3:.1;through=k<3?.12:0.;}
    else{
      c*=${insides.map(([,shade],i)=>(i<insides.length-1?`k==${coats.length+i}?`:'')+shade+'*high').join(':')};gloss=k==9||k==10?.12:k==12?.4:.8;through=k==10?.1:0.;${face}
      if(vShiny>.01){vec3 v=vRest*.13+n3(vRest*.3)*.7;float net=(1.-smoothstep(.0,.045,abs(n3(v)-.5)))*.8+(1.-smoothstep(.0,.05,abs(n3(v*2.3+7.)-.5)))*.4;c=mix(c,vec3(.42,.03,.05),net*vShiny*far);}
    }
    if(far>.02){
      vec3 slope=vec3(coat(k,vRest+vec3(.2,0.,0.)),coat(k,vRest+vec3(0.,.2,0.)),coat(k,vRest+vec3(0.,0.,.2)))-coat(k,vRest);
      vec3 lean=vec3(dot(vBentX,slope),dot(vBentY,slope),dot(vBentZ,slope))*(k==6?.4:k==5?.9:k==0?1.1:k<7?1.7:k==11?.13:k==8?.5:k==7?.95:k==9?.55:k==12?1.5:.3)*far;
      n=normalize(n-lean+n*dot(n,lean));
    }
  }
  else if(kind==0)gloss=.1+vShiny*1.8;
  else if(kind==18)gloss=1.6;`],
          [end,'  if(kind>=37){if(vGlow.z<0.)discard;}else{colour+=vGlow.xyz;}\n  gl_FragColor=vec4(colour,vGlow.w>.94?1.:clamp(vGlow.w*(.25+1.6*pow(1.-abs(dot(n,view)),2.)),0.,1.));'])]
      const bones=metal('skin',moving({vertexShader:skinned[0],fragmentShader:skinned[1]}),[[f3,'position'],[f3,'normal'],['colour','aColour'],['bytes','aBone'],['bytes','aWeight']],['iX','iY','iZ','iTint','iGlow'].map(n=>['float4',n]))
      const single=/m\.(i[XYZ])=all\[nth\]\.\1;/g,one=/m\.(iTint|iGlow)=all\[nth\]\.\1;/g
      if(bones.match(single)?.length!==3||bones.match(one)?.length!==2)throw Error('Bones not found in the shader of the skin')
      code+=bones.replace(single,(_,n)=>`m.${n}=(float4(all[points[id].aBone.x].${n})*m.aWeight.x+float4(all[points[id].aBone.y].${n})*m.aWeight.y+float4(all[points[id].aBone.z].${n})*m.aWeight.z)/255;`).replace(one,(_,n)=>`m.${n}=all[points[id].aBone.x].${n};`)
      code+=metal('resin',{vertexShader:resin[0].replaceAll('uv.x','aLift'),fragmentShader:bare(resin[1])},[[f3,'position'],[f3,'normal'],['float','aLift']])
      code+=metal('card',card,[[f3,'position'],['float2','uv']])+metal('shadow',shadow,[[f3,'position'],['float2','uv']])+metal('ground',ground,corner)
      const some=battles.find(b=>b.sea.land)
      M.seaLand(scene,light,some.sea,some.sea.ships,some.units,{metres:some.sea.metres,height:some.plan.height})
      code+=metal('coast',last().material,[[f3,'position'],[f3,'normal'],[f3,'aColour']])+'}\n'
      const old=await readFile(shaders,'utf8').catch(()=>'')
      if(old!==code)await writeFile(shaders,code)
    }
    const flagName=n=>{if(!(n in M.flagOf))throw Error('Unknown flag '+n);return M.flagOf[n]}
    for(const data of out?battles:[]){
      const {sea,units,barrages}=data,{ships,scenes}=sea,metres=scenes?1:sea.metres,height=scenes?1200:data.plan.height,file=out+'/battle-'+data.id,step=.02
      const {approach=[0,0],flight=[99,99],gale=99,ensigns=['white','french','spanish'],jack='jack',nations=[0,1,2],flags={},banners={},sailing={}}=sea,ensign=n=>n===null?-1:flagName(n)
      const start=data.start,held=ships.map(()=>null)
      let course,fleet=data.fleet
      if(scenes){
        // Every phase is a scene in its own waters, so each has rows of its own, with one more before and after for the curves.
        const rows=Math.round(1/step)+3,n=ships.length*3
        fleet=sceneFleet(data)
        course=new Float32Array(scenes.length*rows*n)
        scenes.forEach((_,k)=>{
          const row=j=>(k*rows+j)*n
          held.fill(null)
          for(let j=1;j<rows-1;j++)fleet.at(k+Math.min(1-1e-7,(j-1)*step+1e-7)).forEach((at,i)=>{
            if(at)held[i]=[at.x-600,at.y-600,held[i]?held[i][2]+((at.h-held[i][2])%360+540)%360-180:at.h]
            if(held[i])course.set(held[i],row(j)+i*3)
          })
          for(let c=0;c<n;c++){course[row(0)+c]=2*course[row(1)+c]-course[row(2)+c];course[row(rows-1)+c]=2*course[row(rows-2)+c]-course[row(rows-3)+c]}
        })
      }else{
      const steps=Math.round((data.phases.length-1)/step)+1
      course=new Float32Array(steps*ships.length*3)
      // A ship that arrives later waits where she will appear.
      ships.forEach((s,i)=>{if(s.since){const at=fleet.at(s.since)[i];held[i]=[(at.x-600)*metres,(at.y-height/2)*metres,at.h]}})
      for(let s=0;s<steps;s++)fleet.at(start+s*step).forEach((at,i)=>{
        const was=held[i]
        // A ship that is gone keeps her last place. Headings run on without a jump at north.
        if(at)held[i]=[(at.x-600)*metres,(at.y-height/2)*metres,was?was[2]+((at.h-was[2])%360+540)%360-180:at.h]
        course.set(held[i],(s*ships.length+i)*3)
      })
      }
      await writeFile(file+'.course',Buffer.from(course.buffer))
      added.length=0
      M.seaLand(scene,light,sea,ships,units,{metres,height})
      const coast=added.at(-1)
      if(coast){await writeFile(file+'.coast',weave(coast.geometry,[[f3,'position'],[f3,'normal'],[f3,'aColour']]));await writeFile(file+'.coastindex',words(coast.geometry.index.array))}
      const shoal=sea.shoals&&M.shoalsOf(sea.shoals,metres,height).uShoal.value.image
      if(shoal)await writeFile(file+'.shoal',Buffer.from(shoal.data))
      const number=Object.fromEntries(units.map((u,i)=>[u,i])),code=Object.fromEntries(ships.map((s,i)=>[s.code,i])),at=p=>typeof p==='string'?{ship:code[p]}:{x:(p[0]-600)*metres,z:(p[1]-height/2)*metres}
      const oars=c=>{const {kind}=ships[code[c]];return M.isOared(kind)&&M.pointsOf(kind).oars}
      // What is heard of the nearest ship and aircraft, for PassingSound in TV/MotorSound.swift. Ships that sound alike share one order.
      const drives=[],heard=m=>{if(!m)return null;const order=JSON.stringify(m),i=drives.indexOf(order);return i<0?drives.push(order)-1:i}
      const sounds=ships.map((s,i)=>s.kind==='fort'?null:heard(battleDrive(s.kind,units[i][1],{y:data.year,steam:M.isSteel(s.kind),oars:M.isOared(s.kind),length:(M.isSteel(s.kind)?M.steelPoints(s.kind):M.pointsOf(M.formOf(s))).length})))
      const motors=Object.fromEntries([...new Set((sea.planes||[]).map(p=>p[2].split('*')[0]))].map(kind=>[kind,heard(motorOf('air-'+kind))]).filter(([,i])=>i!==null))
      await writeFile(file+'.sea.json',JSON.stringify({
        drives,sounds,motors,
        step,start,gale,approach,flight,wind:sea.wind,winds:sea.winds,anchored:!!sea.anchored,...sea.fireArrows&&{fireArrows:true},
        rams:sea.grapples.filter(g=>oars(g[2])&&oars(g[3])).map(([from,to,a,b])=>[from,to,code[a],code[b]]),lanterns:!!sea.lanterns,coast:!!coast,shoal:shoal?[shoal.width,shoal.height]:null,size:[1200*metres,height*metres],
        pace:sea.pace??null,scenes:scenes?.map(s=>({long:s[2]*60,away:(s[6]||'').split(' ').filter(Boolean).map(c=>code[c])})),beams:sea.beams?.map(([from,to,a,b])=>[from,to,code[a],code[b]]),...sea.oil&&{oil:true},...sea.founder&&{founder:sea.founder},...sea.stars&&{stars:sea.stars.map(([from,to,c])=>[from,to,code[c]])},
        planes:sea.planes?.map(([from,to,what,act,home,target,{from:bearing,...more}={}])=>{const [kind,count='1']=what.split('*');return {from,to,kind,act,count:+count,size:M.planeLength(kind),home:code[home]??null,target:code[target]??null,bearing,...more,fore:!!more.fore}}),
        nations,ensigns:ensigns.map(ensign),jack:flagName(jack),waves:M.waves(sea.swell).map(w=>w.slice(0,4)),sky:sea.sky,moon:sea.moon??null,
        ships:ships.map((s,i)=>{
          if(M.isSteel(s.kind)){
            const p=M.steelPoints(s.kind)
            return {battery:data.batteries?.[i],model:s.kind,steel:true,small:p.small,german:ensigns[s.army]!=='white',low:p.low,stands:!!s.stands,scale:1,army:s.army,look:0,big:false,schooner:false,hulk:false,wreck:false,bare:false,until:units[i][5]??null,since:s.since??null,masts:Array(7).fill(null),
              struck:null,blast:s.blast??null,sinking:s.sinking??null,fire:s.fire??null,lead:s.flag?+(s.flag==='Admiral'):null,colours:s.flag?flagName(flags[s.code]||'george'):0,label:[s.label,data.de?.[s.label]||s.label],
              length:p.length,beam:p.beam,height:p.height,deck:p.deck,ports:[],tops:p.masts,ensign:p.ensign,flagSize:p.flag,staff:p.staff,jacks:p.jack,funnels:p.funnels,flight:p.flight,barrels:p.guns.map(g=>[g.x,g.y,g.z,g.dir,g.reach,g.out,g.size,data.batteries?.[i]?.at?.(g)??g.size*.4])}
          }
          // A ship of oars or a galleon: when her sails are set, when she is held alongside another ship, and the flag that she shows.
          const oared=M.isOared(s.kind)?{oared:true,arms:M.armsOf(s.kind)==='side'?null:M.armsOf(s.kind),sailing:sailing[s.code]??sailing[s.army]??null,
            held:sea.grapples.filter(g=>g[2]===s.code||g[3]===s.code).map(g=>g.slice(0,2)),banner:ensign(banners[s.code]??ensigns[s.army]),own:flags[s.code]?flagName(flags[s.code]):null}:{}
          const p=M.pointsOf(M.formOf(s)),[model,scale]=M.modelOf[M.formOf(s)],m=s.masts
          return {battery:data.batteries?.[i],model:s.kind==='fort'?null:model,scale,army:s.army,look:M.lookOf[s.look]??0,big:s.kind>=50,schooner:s.kind==='schooner'||s.kind==='gunboat',hulk:!!s.hulk,wreck:!!s.wreck,bare:!!s.bare,until:units[i][5]??null,since:s.since??null,
            masts:['b','f','m','z','ft','mt','zt'].map(k=>m[k]??null),struck:s.struck??null,blast:s.blast??null,sinking:s.sinking??null,fire:s.fire??null,
            lead:s.flag?{Admiral:1,'Vice-Admiral':0,'Rear-Admiral':2}[s.flag]:null,colours:s.flag?flagName(flags[s.code]||'george'):0,label:[s.label,data.de?.[s.label]||s.label],
            length:p.length,beam:p.beam,height:p.height,deck:p.deck,ports:p.ports,tops:p.masts,ensign:p.ensign,staff:p.staff,jacks:p.jack,funnels:p.funnels,...oared,...oared.oared&&{sails:p.sails,oars:p.oars,ancient:p.ancient,bow:p.bow,tower:p.tower||null}}
        }),
        guns:barrages.map(b=>[b[0],b[1],number[b[2]],number[b[3]]]),
        shots:sea.shots.map(([t,p,...rest])=>({t,...at(p),view:rest})),
        views:sea.views.map(([p,...rest])=>typeof p==='string'&&!rest.length?{...at(p),name:null}:{...at(rest[0]),name:data.say(p),view:rest.slice(1)})
      }))
    }
    // The guns of a stand, one file for each kind of ship.
    const armed=new Map(),arms=async(spec,own)=>{
      if(spec.model!=='battle')return
      const steely=M.isSteel(spec.kind),kind=steely||M.isOared(spec.kind)?spec.kind:own||M.formOf({kind:spec.kind,hull:spec.hull}),r=v=>+v.toFixed(3)
      if(!armed.has(kind)){
        if(!steely){yard.begin();yard.add(kind,2,{x:0,y:0,z:0,q:{x:0,y:0,z:0,w:1},nation:0,trim:[0,0,0,0],fall:[0,0,0,0],top:[0,0,0,0],set:[0,0,0,0]})}
        const guns=steely?M.steelGuns(kind):yard.guns(kind,2),name='guns-'+kind
        armed.set(kind,guns.length?name:undefined)
        if(guns.length)await writeFile(out+'/sea/'+name+'.json',JSON.stringify(steely?{turrets:guns.map(g=>({x:r(g.x),z:r(g.z),dir:r(g.dir),reach:r(g.reach),cal:r(g.cal),light:!!g.light,mouths:g.mouths.map(m=>m.map(r))}))}
          :{side:guns.map(g=>({at:g.at.map(r),way:g.way.map(r),cal:r(g.cal),home:g.home.map(r)}))}))
      }
      return armed.get(kind)
    }
    if(out)for(const spec of Object.values(models))spec.arms=await arms(spec)
    if(out)for(const [id,spec] of Object.entries(measured))spec.arms=await arms(spec,single[id].kind)
    if(out)await writeFile(out+'/sea/stands.json',JSON.stringify(Object.fromEntries([...Object.entries(models).map(([key,spec])=>[key,standOf(M,spec,flagName)]),...Object.entries(measured).map(([id,spec])=>['own-'+id,standOf(M,spec,flagName,single[id])])])))
    await writeFile(out+'/sea/kits.json',JSON.stringify({kits,hours:M.hours,flags:[sheet.width,sheet.height],noise:noise.width}))
    T.Object3D.prototype.add=add
  }finally{globalThis.document=before}
}
/** How a ship of the register stands: a vessel of the expeditions by her name, an ocean liner by her size and form, or the model of a battle as modelOfSpec() of src/shipStage.js sets it. */
function standOf(M,spec,flagName,single){
  if(spec.model==='voyage')return {name:spec.name}
  if(spec.model==='fine')return {name:spec.kind}
  if(spec.model==='liner')return {name:spec.name,size:spec.size,form:Object.fromEntries(Object.entries(spec.form).map(([name,value])=>[name,String(value)]))}
  const ship=single?{kind:single.kind}:{kind:spec.kind,hull:spec.hull},steel=M.isSteel(spec.kind),oared=M.isOared(spec.kind),p=steel?M.steelPoints(spec.kind):M.pointsOf(M.formOf(ship)),look=M.lookOf[spec.look]??0,flags=[]
  const three=v=>[v[0],v[1],v[2]||0],size=steel?p.flag:p.length*.1
  // The flag 'own' is not on the sheet but painted into the model, as src/shipStage.js does it.
  if(spec.flag&&spec.flag!=='own'){
    const flown=name=>M.streaming(flagName(name),...M.AFT),cell=flown(spec.flag)
    flags.push([...three(p.oars?p.tower||p.ensign:p.ensign),p.oars&&!p.sails?3:size,cell,1])
    if(p.oars&&p.masts[1])flags.push([p.masts[1][0],p.masts[1][1]+.4,0,2,cell,2])
    if(spec.jack&&p.jack&&!p.oars&&!p.small)flags.push([...three(p.jack[0]),size*.6,flown(spec.jack),3])
  }
  const [model,scale]=steel?[spec.kind]:M.modelOf[M.formOf(ship)],at=[0,0,0],straight=[0,0,0,1]
  const row=steel?[...at,0,...straight,0,0,0,0]:[...at,(spec.nation||0)+scale/2,...straight,
    ...oared?[.3,.8,look,0]:[.32,.85,look,0],0,0,0,0,0,0,0,oared?1:.9,...!oared?[1,1,1,0]:p.sails?[1,1,0,p.oars?.3:0]:[1,0,0,p.oars?.3:0]]
  const masts=Math.max(...p.masts.map(m=>m[1]),p.height||0),fore=!steel&&!p.oars?.2:steel?.03:.08
  return {model:single?.file||model,arms:spec.arms,steel,row,flags,length:p.length,beam:p.beam,wide:p.oars?p.beam*2.9:0,box:[-p.length*.54,-2,-p.beam*.6,p.length*(.5+fore),Math.max(masts,p.length*.12)*1.03,p.beam*.6]}
}
// Alone, it only brings the shaders up to date before the app is compiled.
if(process.argv[1]===fileURLToPath(import.meta.url))await packSea(null,[await loadBattle('nile')],process.argv[2])
