// The measured mountains outside the windows of a castle that one walks through: the same files as in its 3D model, see src/castles/beyond.js.
import * as T from 'three'
import {fetch} from '../files.js'
import {NEAR,STEP,HALF,mountains,range,woods} from '../castles/beyond.js'

const air=`uniform vec3 uSun,uHorizon;vec3 haze(vec3 c,vec3 at){float d=length(at-cameraPosition);vec3 v=(at-cameraPosition)/d;return mix(c,uHorizon*(1.+.25*pow(max(0.,dot(v,uSun)),6.)),1.-exp(-d/15000.-max(0.,-v.y)*d/26000.));}`
const end=`gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>`
/**
 * castle: the id of the files. corner: [[x,z] in the model of the castle, [x,z] in the walk] of one corner that both have; turn: how many degrees the
 * x axis of the walk points north of east; level: height of the floor of the walk in the model; zero: height above the sea of the model's level 0.
 * sights: simple buildings in the distance, [x,z,draw(put)].
 */
export async function beyond({castle,corner:[there,here],turn,level,zero,houses=[]},{sun,horizon='#b4cfe0',fast=false}){
  const get=async(end,kind)=>{const r=await fetch(`./castles/alps/${castle}.${end}`);if(!r.ok)throw Error(r.status);return r[kind]()}
  const [buffer,blob]=await Promise.all([get('dem','arrayBuffer'),get('webp','blob')]),land=mountains(buffer,zero),picture=await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'})
  const a=turn*Math.PI/180,group=new T.Group(),way=new T.Vector3(...sun).normalize()
  group.rotation.y=-a;group.position.set(here[0]-(there[0]*Math.cos(a)-there[1]*Math.sin(a)),-level,here[1]-(there[0]*Math.sin(a)+there[1]*Math.cos(a)))
  // The castle covers its own rock; the land lies a little deeper there, so that it does not come in at the windows.
  const ground=(x,z)=>{const d=Math.hypot(x-there[0]+18,(z-there[1])*1.3);return land.height(x,z)-Math.max(0,1-d/75)*14}
  const map=new T.Texture(picture);map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=8;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.flipY=false;map.needsUpdate=true
  const common={uSun:{value:way},uHorizon:{value:new T.Color(horizon)}}
  const paint=new T.ShaderMaterial({uniforms:{...common,map:{value:map}},side:T.DoubleSide,
    vertexShader:'varying vec3 vAt,vHere,vFace;void main(){vHere=position;vFace=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vAt=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`${air}uniform sampler2D map;varying vec3 vAt,vHere,vFace;
      float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
      void main(){
        float r=max(length(vHere.xz),1.),span=5.85793;vec2 gx=dFdx(vHere.xz),gz=dFdy(vHere.xz),side=vec2(-vHere.z,vHere.x)/(r*r*6.28319),deep=vHere.xz/(r*r*-span);
        vec3 c=textureGrad(map,vec2(atan(vHere.x,-vHere.z)/6.28319,1.-log(r/200.)/span),vec2(dot(side,gx),dot(deep,gx)),vec2(dot(side,gz),dot(deep,gz))).rgb;
        vec3 n=normalize(vFace),v=normalize(vAt-cameraPosition);float far=length(vAt-cameraPosition),steep=1.-n.y,wet=smoothstep(.12,.4,c.b-max(c.r,c.g))*(1.-smoothstep(.03,.1,steep)),pale=smoothstep(.16,.27,c.r)*(1.-wet);
        c.b=min(c.b,max(c.r,c.g));
        float band=soft(vec2(vHere.x*.009+vHere.z*.011,vHere.y*.05)),gully=soft(vec2((vHere.x*n.z-vHere.z*n.x)*.03/max(length(n.xz),.2),vHere.y*.011)+band*.6),tops=soft(vHere.xz*.11)*.55+soft(vHere.xz*.21)*.45;
        c*=mix(mix(.5+tops,1.,smoothstep(2500.,9000.,far)),1.,pale);float crag=pale*(1.-smoothstep(5000.,16000.,far))*smoothstep(.02,.2,steep);c*=1.+crag*(1.1*(band-.5)+1.3*(gully-.5));
        c*=vec3(.5,.62,.8)*(.45+.35*n.y)+vec3(2.5,2.25,1.85)*max(0.,dot(n,uSun));
        vec3 q=reflect(v,vec3(0.,1.,0.));float f=.03+.97*pow(1.-max(0.,-v.y),5.);c=mix(c,mix(vec3(.012,.07,.085),uHorizon*.8,f)+vec3(1.,.9,.7)*pow(max(0.,dot(q,uSun)),90.)*.5,wet);
        c=haze(c,vAt);${end}
      }`})
  const put=(g,m=paint)=>{const o=new T.Mesh(g,m);group.add(o);return o}
  const near=new T.PlaneGeometry(HALF*2,HALF*2,NEAR-1,NEAR-1).rotateX(-Math.PI/2);{const p=near.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ground(p.getX(i),p.getZ(i)));near.computeVertexNormals()}put(near)
  const {at,normal,pieces}=range(land.height,fast?2:1),A=new T.BufferAttribute(at,3),N=new T.BufferAttribute(normal,3);for(const piece of pieces){const g=new T.BufferGeometry();g.setAttribute('position',A);g.setAttribute('normal',N);g.setIndex(piece);put(g)}
  // The woods near by: spruces and broad crowns, darker below.
  const reach=fast?520:900,list=woods(land,ground,(x,z)=>Math.hypot(x,z)>reach||Math.hypot(x-there[0]+18,(z-there[1])*1.3)<48)
  const wood=new T.ShaderMaterial({uniforms:common,vertexShader:'attribute vec3 ink;attribute vec4 spot;varying vec3 vAt,vInk,vFace,vHere;void main(){vec3 q=position*vec3(spot.w*.19,spot.w,spot.w*.19);vec4 p=modelMatrix*vec4(q+spot.xyz,1.);vAt=p.xyz;vFace=normalize(mat3(modelMatrix)*normal);vInk=ink*(.16+.62*position.y);vHere=q*vec3(3.,1.,3.)+spot.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:`${air}varying vec3 vAt,vInk,vFace,vHere;float h3(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){float a=n3(vHere*.9),b=n3(vHere*2.3),w=1.-smoothstep(200.,700.,length(vAt-cameraPosition));vec3 n=normalize(normalize(vFace)+vec3(a-.5,(b-.5)*.9,.5-a*.6-b*.4)*1.7*w);vec3 c=vInk*(1.+w*(1.5*(a*.55+b*.45)-.75))*(vec3(.5,.62,.8)*.7+vec3(2.5,2.25,1.85)*(.15+.85*max(0.,dot(n,uSun))));c=haze(c,vAt);${end}}`})
  const shape=(rows,n)=>{const g=new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),n);return g}
  for(const [kind,g] of [['spruce',shape([[.9,.06],[.55,.36],[.78,.34],[.38,.66],[.5,.64],[0,1]],fast?5:7)],['crown',shape([[.25,.1],[.9,.3],[1.2,.58],[.9,.86],[0,1]],fast?6:8)]]){
    const own=list.filter(t=>(t.kind.startsWith('spruce')||t.kind.startsWith('fir'))===(kind==='spruce'));if(!own.length)continue
    const spot=new Float32Array(own.length*4),ink=new Float32Array(own.length*3),c=new T.Color();own.forEach((t,i)=>{spot.set([t.x,t.y,t.z,t.h],i*4);ink.set(c.set(t.ink).toArray(),i*3)})
    const all=new T.InstancedBufferGeometry();all.index=g.index;all.setAttribute('position',g.attributes.position);all.setAttribute('normal',g.attributes.normal);all.setAttribute('spot',new T.InstancedBufferAttribute(spot,4));all.setAttribute('ink',new T.InstancedBufferAttribute(ink,3));all.instanceCount=own.length
    put(all,wood).frustumCulled=false
  }
  // Houses far away: [x, z, width, depth, height, colour of the wall, roof, turn]
  const wall=new T.ShaderMaterial({uniforms:common,vertexColors:true,vertexShader:'varying vec3 vAt,vInk,vFace;void main(){vec4 p=modelMatrix*vec4(position,1.);vAt=p.xyz;vInk=color;vFace=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`${air}varying vec3 vAt,vInk,vFace;void main(){vec3 c=vInk*(vec3(.5,.62,.8)*.7+vec3(2.5,2.25,1.85)*max(0.,dot(normalize(vFace),uSun)));c=haze(c,vAt);${end}}`})
  for(const [x,z,w,d,h,ink,roof,t=0] of houses){const box=new T.BoxGeometry(w,h+12,d).translate(0,h/2-6,0),top=new T.ConeGeometry(Math.hypot(w,d)/2,Math.min(w,d)*.45,4,1).rotateY(Math.PI/4).scale(w/Math.hypot(w,d)*1.42,1,d/Math.hypot(w,d)*1.42).translate(0,h+Math.min(w,d)*.22,0)
    for(const [g,k] of [[box,ink],[top,roof]]){const c=new T.Color(k),n=g.attributes.position.count,list=new Float32Array(n*3);for(let i=0;i<n;i++)c.toArray(list,i*3);g.setAttribute('color',new T.BufferAttribute(list,3));g.rotateY(t*Math.PI/180).translate(x,land.height(x,z),z);put(g,wall)}}
  return {group,dispose(){for(const o of group.children)o.geometry.dispose();for(const m of [paint,wood,wall])m.dispose();map.dispose();picture.close?.()}}
}
