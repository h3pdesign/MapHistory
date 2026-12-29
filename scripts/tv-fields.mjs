// Prepares the landscapes of the land battles for Apple TV: TV/Field.metal from the shader code of the website, and light, weather and dress
// of every battle. Woods, villages and troops are built in the app, see src/tv/fields.js and packFields in scripts/tv-maps.mjs.
import {copyFile,readFile,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import * as T from 'three'
import {groundMaterial,skyDome,weather} from '../src/battleLand.js'
import {materials} from '../src/battleGrowth.js'
import {troops} from '../src/battleTroops.js'
import {battleBanners} from '../src/battleBanners.js'
import {hours,seaLight} from '../src/seaLight.js'
import {seaSmoke} from '../src/seaSmoke.js'
import {ranks} from '../src/battles/ranks.js'
import {sceneOf,skyOf} from '../src/battles/scenes.js'
import {packFields} from './tv-maps.mjs'
import {helpers,list,once,struct,types} from './tv-sea.mjs'

const root=new URL('../',import.meta.url)
// What the shaders read. FieldLight in TV/FieldScene.swift holds the same fields in the same order.
const fields=[...['projectionMatrix','viewMatrix','modelMatrix'].map(n=>['float4x4',n]),['float3x3','uTurn'],
  ...['uSun','uSunColour','uZenith','uHorizon','uEye','uFlashAt','tonePaper','toneInk'].map(n=>['float3',n]),['float3','uSeason',5],
  ...['uWind','uSize','uGrid','uPlanFrom','uPlanSize','uCells'].map(n=>['float2',n]),
  ...['uTime','uCloud','uHaze','uFlash','uRise','uMist','uLight','uSnow','uDry','uIce','uShore','uField','uPaper','uReal','toneColour','dim','sharpen','uDetail',
    'uContours','uInterval','uMetres','uLow','uBuoy','uRain','uFlakes','uRatio','uExposure'].map(n=>['float',n])]
const textures={uNoise:[0,'tiled'],uHeight:[1,'edged'],uClear:[2,'edged'],chart:[3,'fine'],cover:[4,'edged'],uGround:[5,'fine'],uPhoto:[6,'fine'],uSheet:[7,'fine']}

/** GLSL as members of a Metal struct. Gives the code and the pictures it reads. */
function body(source){
  const samplers=[...source.matchAll(/uniform sampler2D ([^;]+);/g)].flatMap(m=>m[1].split(',').map(s=>s.trim()))
  let s=source.replace(/(flat )?(varying|attribute|uniform) [^;]+;(\s*\/\/[^\n]*)?/g,'')
    .replace(/#include <tonemapping_fragment>/g,'gl_FragColor.rgb=filmic(gl_FragColor.rgb*uExposure);').replace(/#include <colorspace_fragment>/g,'gl_FragColor.rgb=display(gl_FragColor.rgb);')
    // The last argument of textureLod is always a plain number.
    .replace(/textureLod\((\w+),((?:[^()]|\((?:[^()]|\([^()]*\))*\))+),([\d.]+)\)/g,(_,n,at,level)=>`${n}.sample(${textures[n][1]},${at},metal::level(${level}f))`)
    .replace(/texture2D\((\w+),/g,(_,n)=>`${n}.sample(${textures[n][1]},`)
    // Metal takes no member of a struct where a function gives something back.
    .replace(/vKeep=airTo\((.*?),vAdd\);/g,'float3 add_;vKeep=airTo($1,add_);vAdd=add_;').replace(/\bout (vec\d|float) (\w+)([,)])/g,'thread $1 &$2$3')
    .replace(/dFdx\(/g,'dfdx(').replace(/dFdy\(/g,'dfdy(').replace(/void main\(\)/g,'void paint()').replace(/\bmat3\(/g,'turnOf(').replace(/\bmat2\(/g,'float2x2(').replace(/\bmod\(/g,'glmod(')
    .replace(/\bsmoothstep\(/g,'ramp(').replace(/\bdiscard;/g,'{discard_fragment();return;}').replace(/\b(vec[234])\b/g,(_,t)=>types[t])
  const left=/#include|texture2D|textureLod|\bmat[234]\b/.exec(s)
  if(left)throw Error('Shader code not known to the TV app: '+left[0])
  for(const [,n] of fields)s=s.replace(new RegExp('\\b'+n+'\\b','g'),'light_.'+n)
  const maps=samplers.filter((n,i)=>samplers.indexOf(n)===i&&new RegExp('\\b'+n+'\\b').test(s))
  for(const n of maps)if(!textures[n])throw Error('Picture not known to the TV app: '+n)
  for(const {name} of list(source,'uniform')){const n=name.split('[')[0];if(!textures[n]&&!fields.some(f=>f[1]===n)&&new RegExp('\\b'+n+'\\b').test(s))throw Error('Uniform not known to the TV app: '+n)}
  return [s,maps]
}
// How the app stores what a corner or an instance holds: [type in the file, name], and what the shader makes of it.
const stored={float:['float','float',v=>v],float2:['packed_float2','float2',v=>v],float3:['packed_float3','float3',v=>v],float4:['packed_float4','float4',v=>v],
  place:['packed_short3','float3',v=>`float3(short3(${v}))/16383`],gap:['short','float',v=>v],turned:['packed_char3','float3',v=>`float3(char3(${v}))/127`],share:['char','float',v=>`float(${v})/127`],paint:['uchar4','float4',v=>`float4(${v})/255`]}
/** One vertex and one fragment function. given: what a corner holds, in the order of the file; each: what an instance holds. */
function metal(name,{vertexShader,fragmentShader},given,each=[],{flip=false,points=false,lines=''}={}){
  const varying=once([...list(vertexShader,'varying'),...list(fragmentShader,'varying')]),[v,far]=body(vertexShader),[f,near]=body(fragmentShader)
  const member=a=>a.map(([t,n])=>`${stored[t][1]} ${n};`).join(' '),read=(a,from)=>a.map(([t,n])=>`m.${n}=${stored[t][2](from+'.'+n)};`).join('')
  const held=maps=>maps.map(n=>`texture2d<float> ${n};`).join(' '),handed=maps=>maps.map(n=>`,texture2d<float> ${n} [[texture(${textures[n][0]})]]`).join(''),own=maps=>['light_',...maps].join(',')
  const flat=q=>q.flat||q.type==='int'?' [[flat]]':''
  return `
namespace ${name} {
struct Point {${given.map(([t,n])=>`${stored[t][0]} ${n};`).join(' ')}};
${each.length?`struct Each {${each.map(([t,n])=>`${stored[t][0]} ${n};`).join(' ')}};\n`:''}struct Out {float4 place [[position]];${points?' float dot [[point_size]];':''} ${varying.map(q=>`${q.type} ${q.name}${flat(q)};`).join(' ')}};
struct Vertex {
constant Light &light_; ${held(far)}
${member(given)} ${member(each)} ${varying.map(q=>`${q.type} ${q.name};`).join(' ')} float4 gl_Position; float gl_PointSize;
${v}
};
struct Fragment {
constant Light &light_; ${held(near)}
${varying.map(q=>`${q.type} ${q.name};`).join(' ')} float2 gl_PointCoord; float4 gl_FragColor;
${f}
};
vertex Out ${name}Vertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],${each.length?'const device Each *all [[buffer(1)]],':''}constant Light &light_ [[buffer(2)]]${handed(far)}) {
  Vertex m{${own(far)}};
  ${read(given,'points[id]')}${read(each,'all[nth]')}
  m.paint();
  Out o;o.place=m.gl_Position;${flip?'o.place.y=-o.place.y;':''}${points?'o.dot=m.gl_PointSize;':''}${varying.map(q=>`o.${q.name}=m.${q.name};`).join('')}
  return o;
}
fragment float4 ${name}Ink(Out in [[stage_in]],${points?'float2 spot [[point_coord]],':''}constant Light &light_ [[buffer(2)]]${handed(near)}) {
  Fragment m{${own(near)}};
  ${varying.map(q=>`m.${q.name}=in.${q.name};`).join('')}${points?'m.gl_PointCoord=spot;':''}
  m.paint();
  return m.gl_FragColor;
}
}
`
}
const head=`// Made by scripts/tv-fields.mjs from the shaders of the land battles in src. Change those, not this file.
#include <metal_stdlib>
using namespace metal;
#pragma clang diagnostic ignored "-Wunused-function"
namespace field {
constexpr sampler tiled(filter::linear,mip_filter::linear,address::repeat);
constexpr sampler edged(filter::linear,mip_filter::linear,address::clamp_to_edge);
constexpr sampler fine(filter::linear,mip_filter::linear,address::clamp_to_edge,max_anisotropy(6));
${struct('Light',fields)}
${helpers}`
// The guns are models of their own, lit as src/battleGuns.js lights them, with a soft dark patch below the wheels.
const gun={vertexShader:`attribute vec3 position,normal;attribute vec4 iAt,iGun;attribute vec4 aColour;varying vec3 vC;
vec3 turned(vec3 p){float c=cos(iAt.w),s=sin(iAt.w);return vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);}
void main(){
  vec3 p=vec3(position.x-iGun.y*.16,position.y,position.z),n=turned(normal);
  vec3 sky=(uZenith+uHorizon+uLight)*1.7;
  vC=pow(aColour.rgb,vec3(2.2))*(sky*mix(.45,1.,n.y*.5+.5)+uSunColour*1.25*max(dot(n,uSun),0.))*.3183;
  // Neither the plate of earth nor its edge belongs to a gun in a landscape.
  gl_Position=dot(normal,normal)<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(iAt.xyz+turned(p)*iGun.x,1.);
}`,fragmentShader:'varying vec3 vC;void main(){gl_FragColor=vec4(vC,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}
const patch={vertexShader:'attribute vec3 position;attribute vec4 iAt,iGun;varying vec2 vAt;void main(){vAt=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(iAt.xyz+vec3(position.x*.52,.03,position.y*.52)*iGun.x,1.);}',
  fragmentShader:'varying vec2 vAt;void main(){gl_FragColor=vec4(.03,.03,.04,.5*smoothstep(1.,.35,length(vAt)));}'}

async function shaders(file){
  const drawn=[],scene={add:(...m)=>drawn.push(...m)},last=()=>drawn.at(-1).material,light=seaLight({wind:0,swell:0,sky:[[0,30,0,0,1,0]]}),f3='float3',f4='float4'
  light.uniforms.uSize={value:new T.Vector2(1,1)}
  const land=groundMaterial(light,{season:'summer'})
  let painted
  land.paint({setRenderTarget(){},render(quad){painted=quad.material}},8)
  const [tree,treeShadow]=materials({},true),[house,houseShadow]=materials({},false)
  const corner=[[f3,'position']],ground=[[f3,'position'],[f3,'normal'],['float2','uv']],plant=[[f3,'position'],[f3,'normal'],[f3,'aColour'],['float','aMore']],spot=[[f4,'iAt'],[f3,'iTint']],shade=[[f4,'iAt']]
  let code=head+metal('land',land.inside,ground)+metal('around',land.outside,[[f3,'position'],['float2','uv'],['float','out1']])+metal('paint',painted,[[f3,'position'],['float2','uv']],[],{flip:true})+metal('sky',skyDome(light).material,corner)
  code+=metal('tree',tree,plant,spot)+metal('treeShadow',treeShadow,plant,shade)+metal('house',house,plant,spot)+metal('houseShadow',houseShadow,plant,shade)
  troops(scene,{},{colours:['#fff'],dress:[{foot:'shako'}],kinds:new Set(['foot0']),phone:false})
  const man=[[f3,'position'],[f3,'aAim'],[f3,'normal'],[f4,'aColour'],['float','aLimb']],post=[[f4,'iAt'],[f4,'iPose'],[f3,'iTint']]
  code+=metal('man',drawn[0].material,man,post)+metal('manShadow',drawn[1].material,man,post)
  // The standards of Rome have no cloth, so this needs no picture. The code is the same for all flags.
  battleBanners(scene,{},'cannae',[[1,'','']])
  const banner=[[f3,'position'],[f3,'normal'],['float2','uv'],[f4,'aColour'],['float2','aCloth']],held=[[f4,'iAt'],['float2','iFlag']]
  code+=metal('banner',drawn.at(-2).material,banner,held)+metal('bannerShadow',last(),banner,held)
  seaSmoke(scene,light,1);code+=metal('smoke',last(),corner,['iFrom','iMove','iForm'].map(n=>[f4,n]))
  weather(scene,light,1)
  code+=metal('rain',drawn.at(-2).material,[[f3,'position'],['float','aEnd']])+metal('snow',last(),[[f3,'position'],['float','aEnd']],[],{points:true})
  const each=[[f4,'iAt'],[f4,'iGun']]
  code+=metal('gun',gun,[['place','position'],['gap','gap'],['turned','normal'],['share','metalness'],['paint','aColour']],each)+metal('patch',patch,corner,each)+'}\n'
  if(code!==await readFile(file,'utf8').catch(()=>''))await writeFile(file,code)
}

/** battles: what loadBattle() gives for each land battle, with its entry in the list. */
export async function packLandscapes(out,battles){
  const colour=c=>{const {r,g,b}=new T.Color(c);return [r,g,b].map(v=>+v.toFixed(4))},round=v=>+v.toFixed(3),made={}
  for(const {data,entry} of battles){
    const look=sceneOf(data.id),light=groundMaterial({uniforms:{}},look).uniforms
    made[data.id]={sky:skyOf(data,entry,look).map(r=>r.map(round)),weather:look.weather.map(r=>[...r,0,0,0,0,0].slice(0,6)),wind:look.wind,season:light.uSeason.value.map(c=>c.toArray().map(v=>+v.toFixed(4))),
      dry:light.uDry.value>0,ice:look.ice||0,snow:look.snow||0,shore:light.uShore.value,photo:!!look.photo,dust:!look.snow&&['summer','desert'].includes(look.season),modern:entry.year>1900,old:!!look.old,
      fires:look.fires.map(f=>[...f,1].slice(0,5)),colours:data.colours.map(colour),coats:look.dress.map(d=>(d.coat||[]).map(colour)),pikes:look.dress.map(d=>!!d.pikes),flags:look.dress.map(d=>d.flags!==false),paint:data.colours}
    for(const what of ['land',...look.photo?['ground']:[]])await copyFile(new URL(`public/battles/${data.id}-${what}.webp`,root),`${out}/${data.id}-${what}.webp`)
  }
  const shapes=[['line',36],['column',36],['block',36],['square',36],['open',36],['horse',16],['trot',16],['crew',5],['tanks',5],['boats',2],['boats',4]]
  await writeFile(out+'/fields.json',JSON.stringify({hours,ranks:Object.fromEntries(shapes.map(([shape,n])=>[shape+n,ranks(shape,n).map(p=>p.map(round))])),battles:made}))
  await packFields(out)
  console.log(`Landscapes: ${battles.length}`)
}
if(process.argv[1]===fileURLToPath(import.meta.url))await shaders(process.argv[2])
