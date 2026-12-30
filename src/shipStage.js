import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {seaLight,common,shade,finish} from './seaLight.js'
import {shipYard,pointsOf,lookOf,formOf,ownKind} from './shipModel.js'
import {mountStudy,isSteel,steelYard,steelPoints,steelGuns} from './steelShip.js'
import {steelFittings} from './steelFittings.js'
import './uboatModel.js'
import './smallCraft.js'
import './submarineModel.js'
import './nuclearBoat.js'
import './famousCraft.js'
import './unbuiltModel.js'
import './unbuiltClasses.js'
import './sovietClasses.js'
import './missileShip.js'
import './coldWarClasses.js'
import './superCarrier.js'
import './merchantClasses.js'
import './civilClasses.js'
import './navies/index.js'
import {craftFittings} from './craftFittings.js'
import {isOared} from './oaredShip.js'
import {firing,delayOf,shotDelay} from './firing.js'
import {gunSound} from './gunSound.js'
import {navalCalibres,byWeight} from './navalGuns.js'
import {battery} from './shipCannon.js'
import {flagLocker,flagOf,streaming} from './seaView.js'
import {modelKit,tint,WOOD,METAL} from './modelKit.js'
import {voyageModel} from './voyageModels.js'
import {linerModel} from './linerModels.js'
import {warshipModel} from './warshipModel.js'
import {oaredModel,isOaredModel} from './oaredModel.js'
import {warships,warshipFlags} from './warshipModels.js'
import {beside} from './beside.js'
import {sharpness} from './sharpness.js'
import {partTap} from './partTap.js'
import {moveZoomed} from './trackpad.js'

// One ship as a model on a wooden stand, for the ships register. Ships of the battles come from the yards of the 3D
// battles, the vessels of the expeditions from src/voyageModels.js, the famous liners from src/linerModels.js. All of them lie in the same light.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rad=Math.PI/180
// No sea and no stand inside an open hull that is seen down to her keel. uWater is half her breadth at the water at 33 places.
const openHull=`
#ifdef OPEN
uniform float uWater[33],uFinds;uniform vec4 uHull;
#endif
`,dryInside=`#ifdef OPEN
  float along=(vWorld.x/uHull.x+.5)*32.;
  if(uFinds<.5&&along>0.&&along<32.){int i=int(along);if(abs(vWorld.z)<mix(uWater[i],uWater[i+1],fract(along)))discard;}
  #endif`
const vertexShader=`
attribute vec3 aColour;
#ifndef LINES
attribute float aKind;
#endif
#ifdef FINDS
attribute float aFound;flat varying float vFound;
#endif
#ifdef GUNS
attribute vec3 aHome;uniform float uTime;
${shotDelay}
#endif
varying vec3 vWorld,vN,vColour;varying vec2 vUv2;flat varying float vKind;
void main(){
  vec3 p=position;
  #ifdef FINDS
  vFound=aFound;
  #endif
  #ifdef LINES
  vKind=0.;vN=vec3(0.,1.,0.);vUv2=vec2(0.);
  #else
  vKind=aKind;vec3 n=normal;vUv2=uv;
  #endif
  #ifdef GUNS
  // A gun of the side that fires runs in and slowly out again.
  if(aKind>7.5){
    // An oar turns about its thole: aft through the water, forward above it, as in src/shipModel.js.
    float beat=uTime*2.3+aHome.x*.012,swing=.126*sin(beat),lift=.045*smoothstep(-.35,.5,cos(beat)),side=sign(aHome.z),c1=cos(lift),s1=sin(lift)*side,c2=cos(swing),s2=sin(swing)*side;
    vec3 q=p-aHome;q=vec3(q.x,c1*q.y+s1*q.z,c1*q.z-s1*q.y);p=vec3(c2*q.x+s2*q.z,q.y,c2*q.z-s2*q.x)+aHome;n=vec3(c2*n.x+s2*n.z,n.y,c2*n.z-s2*n.x);
  }else if(aHome.z*uShot.y>0.){float s=uShot.x-shotDelay(aHome,uShot);p.z-=sign(aHome.z)*smoothstep(0.,.1,s)*(1.-smoothstep(2.4,3.7,s))*1.1;}
  #endif
  #ifndef LINES
  vN=n;
  #endif
  vColour=aColour;vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`
const fragmentShader=`
varying vec3 vWorld,vN,vColour;varying vec2 vUv2;flat varying float vKind;
uniform sampler2D uSide,uCloth;uniform float uScale;
#ifdef FINDS
flat varying float vFound;uniform float uFinds,uRestore;
#endif
${common}${shade}${openHull}
void main(){
  ${dryInside}
  int kind=int(vKind+.5);
  vec3 c=vColour,n=normalize(vN),view=normalize(uEye-vWorld);
  bool front=gl_FrontFacing;if(!front)n=-n;
  vec2 q=vUv2;float gloss=.12,through=0.;
  vec4 grain=texture2D(uNoise,vWorld.xy*vec2(.05,.09)/uScale+vWorld.z*.07/uScale);
  if(kind==1){
    // The painted side, and bare planks within
    if(front){c=texture2D(uSide,q).rgb;gloss=.22;}
    else c*=.75+.4*texture2D(uNoise,vWorld.xy*vec2(.08,.9)/uScale).z;
    c*=.88+.24*grain.z;
  }else if(kind==2){
    vec2 r=vWorld.xz/uScale,f=max(fwidth(r),vec2(.004));float row=floor(r.y/.26);
    float seam=1.-smoothstep(.012,.03+f.y,abs(fract(r.y/.26)-.5)*.26),butt=(1.-smoothstep(.02,.05+f.x,abs(fract(r.x/5.2+row*.37)-.5)*5.2));
    c*=(.72+.42*texture2D(uNoise,vec2(r.x*.03+row*.17,row*.13)).z+.12*texture2D(uNoise,r*vec2(.05,1.1)).w)*(1.-.45*max(seam,butt)*(1.-smoothstep(.06,.2,f.y)));
  }else if(kind==3){
    vec2 w=max(fwidth(q),vec2(.004));
    float pane=clamp((.4-abs(fract(q.x/1.7)-.5)*1.7)/w.x+.5,0.,1.)*clamp((q.y-1.05)/w.y+.5,0.,1.)*clamp((1.85-q.y)/w.y+.5,0.,1.)*step(abs(n.y),.5);
    vec3 r=reflect(-view,n);c=mix(c*(.92+.16*grain.z),vec3(.02,.03,.04)+.2*skyColour(vec3(r.x,abs(r.y),r.z)),pane);
  }else if(kind==4){c*=texture2D(uCloth,q).rgb*(.9+.2*grain.z);through=.5;gloss=0.;}
  else if(kind==5||kind==8){c*=.62+.75*texture2D(uNoise,vec2(q.x*.05,q.y*.8)/uScale+vWorld.y*.01/uScale).z;gloss=.3;}
  else if(kind==6)gloss=1.2;
  else if(kind==7){c*=.7+.5*texture2D(uNoise,vec2(q.x*.3,q.y*2.3)).w+.12*sin(q.y*110.);gloss=.05;}
  else c*=.9+.2*grain.z;
  #ifdef FINDS
  // What the wreck kept is dark, what is rebuilt pale, what is kept in part lies between.
  if(vFound<.25&&uRestore<1.&&vWorld.x/uSpan+.5>uRestore)discard;
  if(uFinds>.5){float light=dot(c,vec3(.3,.6,.1));c=(vFound>.75?vec3(.2,.088,.034):vFound>.25?vec3(.5,.27,.07):vec3(.62,.68,.7))*(.75+min(light,.35));gloss=.08;}
  #endif
  float lit=sunlit(vWorld+n*.0035*uSpan),d=dot(n,uSun);
  vec3 ambient=mix(uHorizon*vec3(.26,.28,.28),uZenith*.45+uHorizon*.5,n.y*.5+.5);
  vec3 colour=c*(uSunColour*(max(d,0.)*lit+max(-d,0.)*through*mix(.45,1.,lit))+ambient*(1.+through*.25));
  float edge=pow(1.-max(dot(n,view),0.),4.);
  colour+=uSunColour*pow(max(dot(n,normalize(uSun+view)),0.),kind==6?60.:30.)*gloss*lit*.12;
  if(kind==6){vec3 r=reflect(-view,n);colour+=c*skyColour(vec3(r.x,abs(r.y),r.z))*.55;}
  colour+=uHorizon*edge*gloss*.1+c*flashAt(vWorld)*vec3(1.2,.6,.2);
  #ifdef LINES
  colour=c*(uSunColour*.35+uHorizon*.5);
  #endif
  gl_FragColor=vec4(colour,1.);
  ${finish}
}`.replace('uniform float uScale;','uniform float uScale,uSpan;')
// Low crossing swells on the stand. Keep their height small relative to the freeboard.
const seaVertex=`varying vec3 vWorld;varying float vSide;varying vec2 vSlope;uniform float uSpan;uniform vec4 uHull;
${common}
float relief(vec2 p){
  vec2 e=vec2(p.x*2.,p.y*uSpan*2./uHull.y);
  float nearHull=smoothstep(.86,1.34,length(vec2(pow(abs(e.x),2.2),e.y)));
  vec2 sea=p+vec2(uHull.z,0.);
  float swell=sin(dot(sea,vec2(21.,9.))-uTime*1.35)
    +sin(dot(sea,vec2(13.,-25.))+uTime*1.12)*.7
    +sin(dot(sea,vec2(31.,47.))-uTime*1.73)*.35;
  float shoulder=abs(e.y)-(.1+2.25*(1.-e.x));
  float bow=smoothstep(.45,.87,e.x)*(1.-smoothstep(.97,1.08,e.x));
  float ridge=bow*exp(-shoulder*shoulder*19.)*(.86+.14*sin(48.*p.x+uTime*3.));
  float trail=(1.-smoothstep(-1.04,-.85,e.x))*exp(-e.y*e.y*3.);
  float underway=max(0.,uHull.w-1.);
  return (.0012+.0026*nearHull)*swell+min(1.,uHull.w)*(.25+.75*underway)*(.005*ridge+.003*trail*sin(90.*sea.x+uTime*4.));
}
void main(){
  vec3 p=position;vSide=normal.y;vSlope=vec2(0.);
  if(vSide>.5){
    vec2 q=p.xz/uSpan;float h=relief(q);
    float lift=smoothstep(0.,1.,uv.x);
    p.y=h*uSpan*lift;
    vSlope=vec2(relief(q+vec2(.002,0.))-h,relief(q+vec2(0.,.002))-h)*lift/.002;
  }
  vWorld=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const seaFragment=`varying vec3 vWorld;varying float vSide;varying vec2 vSlope;uniform float uSpan;
#ifndef OPEN
uniform vec4 uHull;
#endif
${common}${shade}${openHull}
void main(){
  ${dryInside}
  vec3 view=normalize(uEye-vWorld);vec2 p=vWorld.xz/uSpan+vec2(uHull.z,0.);
  // Wind ripples cross the displaced surface at two finer scales.
  vec4 a=texture2D(uNoise,p*vec2(1.7,3.8)+vec2(.008,-.003)*uTime);
  vec4 b=texture2D(uNoise,p*vec2(5.2,9.3)+vec2(-.004,.012)*uTime);
  vec2 slope=vSlope+(a.xy-.502)*.34+(b.xy-.502)*.17;
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y));
  float lit=sunlit(vWorld+vec3(0.,.004*uSpan,0.));
  vec3 deep=vec3(.004,.033,.068),shallow=vec3(.014,.166,.197);
  float foam=0.;
  vec3 c=mix(deep,shallow,smoothstep(.22,.91,.72*a.z+.28*b.w));
  if(vSide>.5){
    vec2 e=vec2(vWorld.x/uHull.x*2.,vWorld.z/uHull.y*2.);
    float hull=length(vec2(pow(abs(e.x),2.2),e.y));
    float spray=texture2D(uNoise,p*vec2(9.,16.)+vec2(.045*uTime,0.)).w;
    float bubbles=smoothstep(.35,.76,spray*.65+b.z*.35);
    float edge=abs(hull-1.+.11*(a.z-.5));
    float fringe=(1.-smoothstep(.012,.19,edge))*bubbles;
    float shoulder=abs(abs(e.y)-(.1+2.25*(1.-e.x)+.12*(b.w-.5)));
    float bow=smoothstep(.44,.9,e.x)*(1.-smoothstep(.99,1.08,e.x))*(1.-smoothstep(.03,.24,shoulder));
    float trail=abs(e.y+.22*(a.w-.5));
    float wake=(1.-smoothstep(-1.04,-.85,e.x))*(1.-smoothstep(.04,.77,trail));
    float crest=smoothstep(.72,.91,a.z*.63+b.w*.37);
    float underway=max(0.,uHull.w-1.);
    float diverging=abs(abs(e.y)-(1.01+.36*(.72-e.x)+.13*(a.z-.5)));
    float wash=(1.-smoothstep(.0,.28,diverging))*(1.-smoothstep(.31,.77,e.x));
    foam=clamp(fringe*(.29+.46*underway)+(bow*.99+wake*.92+wash*.54)*bubbles*(.12+underway)+crest*.14,0.,.9)*min(1.,uHull.w);
    c*=1.-.35*(1.-smoothstep(.0,.32,edge))*min(1.,uHull.w);
  }else{
    // A band of light under the meniscus gives the exposed edge depth.
    n=vec3(0.,0.,sign(view.z));
    float depth=max(0.,-vWorld.y/uSpan);
    c=mix(deep*.54,shallow*(.58+.37*a.z),exp(-depth*120.));
    c+=vec3(.05,.13,.13)*exp(-depth*550.)*(.25+b.z);
  }
  float f=.035+.965*pow(1.-clamp(dot(n,view),0.,1.),5.);
  vec3 r=reflect(-view,n),colour=c*(uSunColour*(.25+.75*lit)*max(n.y,.25)*.6+uHorizon*.55+uZenith*.3);
  colour=mix(colour,skyColour(vec3(r.x,abs(r.y),r.z)),f*(vSide>.5?.69:.11));
  float shine=clamp(dot(n,normalize(uSun+view)),0.,1.);
  colour+=uSunColour*(pow(shine,85.)*.14+pow(shine,420.)*.93)*lit*(1.-foam);
  colour=mix(colour,vec3(.78,.89,.87)*(.48+.52*lit),foam);
  colour+=flashAt(vWorld)*vec3(.9,.42,.12)*(.12+f);
  gl_FragColor=vec4(colour,1.);
  ${finish}
}`

/** Oil on the name plate: the ship's name in brass. */
function plateTexture(text,sub){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=192
  const c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1024,192);g.addColorStop(0,'#c9a24a');g.addColorStop(.45,'#efd58c');g.addColorStop(1,'#b98f38')
  c.fillStyle=g;c.fillRect(0,0,1024,192);c.strokeStyle='#6d4f16';c.lineWidth=5;c.strokeRect(14,14,996,164)
  c.fillStyle='#000';c.textAlign='center';c.textBaseline='middle'
  let size=72;do c.font=`300 ${size}px "Helvetica Neue","Inter Variable",sans-serif`;while(c.measureText(text).width>930&&(size-=4)>30)
  c.fillText(text,512,sub?80:98);if(sub){let s=32;do c.font=`300 ${s}px "Helvetica Neue","Inter Variable",sans-serif`;while(c.measureText(sub).width>930&&(s-=2)>18);c.fillText(sub,512,145)}
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
  return texture
}
/** Guns that point where they stand: those of one side fire from the bow aft, with those over the bow. */
function broadsides(guns,year){
  if(!guns?.length)return null
  const xs=guns.map(g=>g.home[0]),first=Math.max(...xs),long=year<1650?2.3:year<1760?1.8:1.4,rate=Math.min(.033*long,long/(first-Math.min(...xs)||1)) // crews became quicker
  return {black:true,rest:3.1+long,order(side,shot){
    shot.set(0,side,first,rate)
    return guns.filter(g=>g.way[2]*side>=0||g.way[0]>.5).map(g=>({at:g.at,way:g.way,cal:g.cal,height:g.home[1],after:delayOf(g.home,shot)}))
  }}
}
/** Guns that are trained first: the heavy ones fire, then the lighter ones. */
function turrets(guns,train){
  if(!guns.length)return null
  const xs=guns.map(g=>g.x),first=Math.max(...xs),rate=Math.min(.012,1.3/(first-Math.min(...xs)||1)),both=guns.some(g=>g.light)&&guns.some(g=>!g.light)
  return {train,rest:both?4.5:2.6,order(side,shot,aim){
    shot.set(0,both?1.7:0,first,rate)
    return guns.flatMap(g=>{
      const want=Math.atan2(Math.sin(aim-g.dir),Math.cos(aim-g.dir))
      if(Math.abs(want)>g.reach+.1)return []
      const a=g.dir+clamp(want,-g.reach,g.reach),c=Math.cos(a),s=Math.sin(a)
      return g.mouths.map(([x,y,z])=>({at:[g.x+c*x-s*z,y,g.z+s*x+c*z],way:[c*.997,.07,s*.997],cal:g.cal,after:delayOf([g.x,0],shot)+(both&&g.light?shot.y:0)}))
    })
  }}
}
/** Where the flags of all models stream: aft along the ship, a little to the lee side. */
export const AFT=[-.99,-.12]
/** Ships of the battles that have a fine model for the table; those of steel are drawn by src/steelShip.js. */
const isWarship=spec=>spec.model==='battle'&&!isSteel(spec.kind)
const cellOf=name=>name in flagOf?streaming(flagOf[name],...AFT):undefined
export function modelOfSpec(spec,{scene,light,title,year}){
  const q=new T.Quaternion(),flat={x:0,y:0,z:0,q}
  const steam=spec.model==='battle'&&warships[spec.kind]
  if(spec.model!=='battle'||steam||isWarship(spec)){
    const v=steam?linerModel(steam.size,{...steam.form,flag:warshipFlags[spec.flag]||'none'}):isWarship(spec)?isOaredModel(spec.kind)?oaredModel(spec.kind,spec):warshipModel(spec.own?ownKind(formOf(spec),spec.own):formOf(spec),{look:spec.look,hull:spec.hull,title,year}):spec.model==='liner'?linerModel(spec.size,spec.form):voyageModel(spec.name||spec.kind),recoil=v.mesh.hasAttribute('aHome'),finds=v.finds,shot={value:new T.Vector4(-1,0,0,0)},side=new T.CanvasTexture(v.side),cloth=new T.CanvasTexture(v.cloth)
    for(const t of [side,cloth]){t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter}
    const uniforms={...light.uniforms,uSide:{value:side},uCloth:{value:cloth},uScale:{value:clamp(v.length/34,.16,2.4)},uSpan:{value:v.length},uShot:shot,uFinds:{value:0},uRestore:{value:1}}
    if(finds)v.mesh.setAttribute('aFound',new T.Float32BufferAttribute(finds.parts,1))
    const mesh=new T.Mesh(v.mesh,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{...recoil?{GUNS:1}:{},...finds?{FINDS:1}:{}},side:T.DoubleSide})),lines=v.lines&&new T.LineSegments(v.lines,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,defines:{LINES:1}}))
    scene.add(mesh);if(lines)scene.add(lines)
    const box=new T.Box3().setFromBufferAttribute(v.mesh.getAttribute('position'))
    // Flags of the battles come from their common sheet.
    const flags=v.flags&&flagLocker(scene,light,2)
    if(flags){
      const ensign=cellOf(spec.flag),jack=cellOf(spec.jack)??(isOaredModel(spec.kind)?ensign:undefined)
      flags.begin();if(ensign!==undefined&&v.flags.ensign)flags.add(v.flags.ensign,v.flags.size,ensign,1);if(jack!==undefined&&v.flags.jack)flags.add(v.flags.jack,v.flags.size*.6,jack,3);flags.end()
    }
    return {length:v.length,beam:v.beam,wide:v.wide,box,dry:v.dry,triangles:v.mesh.index.count/3,casters:()=>[mesh],shot:recoil&&shot.value,guns:broadsides(v.guns,year),oared:v.oars,water:v.water,lifted:uniforms.uFinds,
      // The bare hull as the wreck kept it, lifted out of the water so that its bottom is seen
      finds:finds&&{text:finds.text,keys:[1,.5,0].map(v=>finds.parts.includes(v)),restore(f){this.show(false);uniforms.uRestore.value=f;if(lines)lines.visible=f===1},show(on){uniforms.uRestore.value=1;uniforms.uFinds.value=+on;v.mesh.setDrawRange(0,on?finds.end:Infinity);mesh.position.y=on?finds.lift:0;if(lines)lines.visible=!on}},update(){},dispose(){flags?.dispose();v.mesh.dispose();v.lines?.dispose();mesh.material.dispose();lines&&lines.material.dispose();side.dispose();cloth.dispose()}}
  }
  // Flags that the sheet does not have are painted into the model.
  const rigged=(kit,c,ship)=>{if(c.flies)craftFittings(kit).banner(c.flies,[p.ensign[0],p.ensign[1]+p.flag/2,p.ensign[2]],p.flag);return steelFittings(kit,c,ship)}
  const shot={value:new T.Vector4(-1,0,0,0)},yard=shipYard(scene,light,1,shot),flags=flagLocker(scene,light,6),steel=isSteel(spec.kind)&&steelYard(scene,light,1,yard.view,yard.shadowView,shot,rigged)
  const ship=spec.own?{kind:ownKind(formOf(spec),spec.own)}:{kind:spec.kind,hull:spec.hull},p=steel?steelPoints(spec.kind):pointsOf(formOf(ship)),cell=cellOf(spec.flag),jack=cellOf(spec.jack)
  if(steel)steel.add(spec.kind,3,{...flat,aim:0,trained:0})
  yard.end();steel&&steel.end()
  // Turrets are turned by drawing up the one ship of the yard again.
  const train=(aim,trained)=>{steel.begin();steel.add(spec.kind,3,{...flat,aim,trained});steel.end()}
  const three=v=>[v[0],v[1],v[2]||0],size=steel?p.flag:p.length*.1
  flags.begin();if(cell!==undefined){
    flags.add(three(p.oars?p.tower||p.ensign:p.ensign),p.oars&&!p.sails?3:size,cell,1);if(p.oars&&p.masts[1])flags.add([p.masts[1][0],p.masts[1][1]+.4,0],2,cell,2)
    if(jack!==undefined&&p.jack&&!p.oars&&!p.small)flags.add(three(p.jack[0]),size*.6,jack,3)
  }flags.end()
  const masts=Math.max(...p.masts.map(m=>m[1]),p.height||0),out=!steel&&!p.oars?.2:steel?.03:.08
  const box=new T.Box3(new T.Vector3(-p.length*.54,-2,-p.beam*.6),new T.Vector3(p.length*(.5+out)+(p.ahead||0),Math.max(masts,p.length*.12)*1.03,p.beam*.6))
  return {length:p.length,beam:p.beam,keel:p.keel,ashore:p.ashore,wide:p.oars?p.beam*2.9:0,box,flags,casters:()=>[...yard.casters(),...steel?steel.casters():[]],shot:shot.value,guns:steel?turrets(steelGuns(spec.kind),train):broadsides(yard.guns(isOared(spec.kind)?spec.kind:formOf(ship),2),year),oared:!!p.oars,update(view){yard.view.value.copy(view)},shadow(view){yard.shadowView.value.copy(view)},dispose(){yard.dispose();steel&&steel.dispose();flags.dispose()}}
}
/**
 * Shows a model. spec: {model:'voyage',name}, {model:'liner',size,form}, {model:'fine',kind} or {model:'battle',kind,look,hull,nation,flag,jack,own}, where own are
 * the measurements of a single ship for ownKind in shipModel.js. Gives back
 * {canvas,resize,view(angle,height,zoom),dispose}. weapons are ids of src/land/ordnance.js that lie in front of the stand. still renders single pictures only, for scripts/ship-pictures.mjs.
 */
export function shipStage(host,spec,{title='',sub='',still=false,label='',year=1800,named=false,weapons=[],arms={}}={}){
  const calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(pointer:coarse)').matches||innerWidth<700
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.setClearColor(0,0)
  canvas.tabIndex=0;canvas.setAttribute('role','img');if(label)canvas.setAttribute('aria-label',label)
  host.append(canvas)
  const scene=new T.Scene(),light=seaLight({wind:252,swell:250,sky:[[0,36,142,.18,.28,0]]}),u=light.uniforms;light.at(0);u.uHaze.value=0
  const ship=modelOfSpec(spec,{scene,light,title:named?title:'',year}),{length:L,beam:B,box}=ship,model=[...scene.children]
  // The stand
  const from=Math.min(box.min.x,-L/2)-L*.07,to=Math.max(box.max.x,L/2)+L*.05,mid=(from+to)/2,long=to-from,wide=Math.max(B*1.75,L*.2,(ship.wide||0)*1.04),sea=L*.016,high=Math.max(L*.062,(ship.keel||0)*1.03-sea),lip=L*.012
  const kit=modelKit(),step=(l,w,y0,y1)=>kit.box(mid,y0,0,l,y1-y0,w,{cut:lip*.5})
  kit.using({kind:WOOD,colour:tint('#4a2817')},()=>{step(long+lip*3,wide+lip*3,-sea-high*.14,-sea);step(long+lip*1.6,wide+lip*1.6,-sea-high*.8,-sea-high*.14);step(long+lip*3.4,wide+lip*3.4,-sea-high,-sea-high*.8)})
  if(ship.ashore)kit.using({kind:WOOD,colour:tint('#7a5230')},()=>step(long,wide,-sea,0)) // the first submarines stand dry
  kit.using({kind:METAL,colour:tint('#b98f38')},()=>{for(const s of [1,-1]){kit.spar([mid-long/2-lip,-sea+lip*.05,s*(wide/2+lip*.8)],[mid+long/2+lip,-sea+lip*.05,s*(wide/2+lip*.8)],lip*.09);kit.spar([mid+s*(long/2+lip*.8),-sea+lip*.05,-wide/2-lip],[mid+s*(long/2+lip*.8),-sea+lip*.05,wide/2+lip],lip*.09)}})
  const none=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);none.needsUpdate=true
  const span={value:L},hull={value:new T.Vector4(L,B,0,ship.dry?0:1)},open=ship.water?{uWater:{value:ship.water},uFinds:ship.lifted,uHull:hull}:{},defines=ship.water?{OPEN:1}:{},base=new T.Mesh(kit.made().mesh,new T.ShaderMaterial({uniforms:{...u,uSide:{value:none},uCloth:{value:none},uScale:{value:L/22},uSpan:span,...open},defines,vertexShader,fragmentShader,side:T.DoubleSide}));scene.add(base)
  const top=new T.PlaneGeometry(long,wide,144,64).rotateX(-Math.PI/2),rim=top.getAttribute('position'),lift=top.getAttribute('uv');for(let i=0;i<rim.count;i++)lift.setXY(i,Math.min(1,(long/2-Math.abs(rim.getX(i)))/(L*.03),(wide/2-Math.abs(rim.getZ(i)))/(L*.03)),0)
  const walls=new T.BoxGeometry(long,sea,wide).translate(0,-sea/2,0),seaMaterial=new T.ShaderMaterial({uniforms:{...u,uHull:hull,uSpan:span,...open},defines,vertexShader:seaVertex,fragmentShader:seaFragment})
  for(const g of ship.ashore?[]:[walls,top]){if(g===walls){const a=g.getAttribute('uv');for(let i=0;i<a.count;i++)a.setXY(i,0,0);const n=g.getAttribute('normal'),index=[...g.index.array].filter((_,i,all)=>n.getY(all[i-i%3])<.5);g.setIndex(index)}g.translate(mid,0,0);const m=new T.Mesh(g,seaMaterial);m.frustumCulled=false;scene.add(m)}
  const text=title&&plateTexture(title,sub),wPlate=Math.min(long*.5,high*.54*1024/192),plate=text&&new T.Mesh(new T.PlaneGeometry(wPlate,wPlate*192/1024),new T.MeshBasicMaterial({map:text,toneMapped:false}))
  if(plate){const h=wPlate*192/1024,room=high*.54;plate.scale.setScalar(Math.min(1,room/h));plate.position.set(mid,-sea-high*.47,wide/2+lip*.8+.002*L);scene.add(plate)}
  const load=weapons.length?beside(weapons,L,[mid-Math.max(wPlate*.56,long*.12),-sea-high,wide/2+lip*4],{lit:false,left:true}):null
  if(load){const lamp=new T.DirectionalLight('#fff2dc',3.2);lamp.position.copy(u.uSun.value);scene.add(load.group,lamp,new T.HemisphereLight('#dbe9f4','#6b5d49',1.7))}
  // A soft shadow on the table
  const soft=document.createElement('canvas');soft.width=soft.height=128;const sc=soft.getContext('2d'),g=sc.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.55,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=g;sc.fillRect(0,0,128,128)
  const softMap=new T.CanvasTexture(soft),table=new T.Mesh(new T.PlaneGeometry(long*1.42,wide*2).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:softMap,transparent:true,depthWrite:false,toneMapped:false}));table.position.set(mid,-sea-high,0);table.renderOrder=-1;scene.add(table)
  // Shadows of the ship on herself, the sea and the stand. She stands still, so they are drawn once, and again only while turrets turn.
  let castShadows
  const shades=new T.Scene(),size=phone?2048:4096,shadow=new T.WebGLRenderTarget(size,size);shadow.depthTexture=new T.DepthTexture(size,size)
  {
    const camera=new T.OrthographicCamera(-1,1,1,-1,1,1),centre=new T.Vector3(mid,box.max.y*.42,0),r=Math.hypot(long/2,box.max.y*.55,wide/2)*1.04,both=new T.Matrix4(),casts=[]
    Object.assign(camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:r*4});camera.position.copy(centre).addScaledVector(u.uSun.value,r*2);camera.lookAt(centre);camera.updateProjectionMatrix();camera.updateMatrixWorld()
    both.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);ship.shadow?.(both)
    u.uShadowFrom.value.multiplyMatrices(new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),both)
    for(const m of ship.casters()){const c=spec.model!=='battle'||warships[spec.kind]||isWarship(spec)?new T.Mesh(m.geometry,new T.MeshBasicMaterial({side:T.DoubleSide})):m;if(c!==m)casts.push([c,m]);shades.add(c)}
    castShadows=()=>{for(const [c,m] of casts)c.position.copy(m.position);renderer.setRenderTarget(shadow);renderer.clear();renderer.render(shades,camera);renderer.setRenderTarget(null)}
    castShadows();u.uShadow.value=shadow.depthTexture;u.uShadowOn.value=1
  }
  const camera=new T.PerspectiveCamera(27,1,L*.01,L*30),controls=new OrbitControls(camera,canvas),centre=new T.Vector3(mid,(box.max.y-sea-high)*.47,0)
  Object.assign(controls,{enableDamping:!calm,maxPolarAngle:1.6,minPolarAngle:.12,rotateSpeed:.7,autoRotate:!calm,autoRotateSpeed:-.7})
  controls.target.copy(centre)
  let whole=L
  const moved=moveZoomed(controls,{centre,low:new T.Vector3(from,-sea-high,-wide/2),high:new T.Vector3(to,box.max.y,wide/2),far:()=>whole})
  // The distance from which the whole model fits into the picture
  function fit(angle,height,zoom=1){
    const a=angle*rad,e=height*rad,dir=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),above=new T.Vector3().crossVectors(dir,right),v=Math.tan(camera.fov/2*rad)*.96,h=v*camera.aspect
    let far=L*.4
    const y0=-sea-high,rig=B*1.25
    for(const [x,y,z] of [...[from-lip*2.6,to+lip*2.6].flatMap(x=>[wide/2+lip*2.6,-wide/2-lip*2.6].map(z=>[x,y0,z])),...[box.min.x,box.max.x].flatMap(x=>[[x,box.max.y*.35,0]]),[-L*.25,box.max.y*.97,0],[L*.22,box.max.y,0],...[-L*.25,L*.22].flatMap(x=>[rig,-rig].map(z=>[x,box.max.y*.55,Math.min(1.6*wide,z)])),...load?[[load.box.min.x,y0,load.box.max.z],[load.box.max.x,y0,load.box.max.z]]:[]]){
      const p=new T.Vector3(x,y,z).sub(centre),d=p.dot(dir);far=Math.max(far,Math.abs(p.dot(right))/h+d,Math.abs(p.dot(above))/v+d)
    }
    whole=far;controls.minDistance=L*.12;controls.maxDistance=far*1.6
    // Whoever has taken the model keeps the view when the size of the picture changes.
    if(own)return
    controls.target.copy(centre);camera.position.copy(centre).addScaledVector(dir,far/zoom);controls.update()
  }
  let w=0,h=0,frame=0,last=0,time=2,shown=true,at=[28,13,1],own=false;const both=new T.Matrix4()
  // The smoke of her funnels while the engine is heard, made with the first start
  let plume=null,steaming=false,run=0,gone=false
  // The guns. salvo is what is going on: the side, when the first gun fires and how far the turrets are trained.
  const stand=scene.children.filter(o=>!model.includes(o)),fire=ship.guns&&!still?firing(scene,light,{limit:L*.18,water:wide/2,most:1500}):null
  const black=ship.guns?.black||year<1892
  let salvo=null,aim=0,trained=0
  function guns(){
    const now=u.uTime.value=time
    if(salvo){
      const {from,side,start}=salvo
      if(ship.guns.train&&!salvo.done){
        // The turrets come round, wait for the smoke to clear, and go back.
        const back=ease((now-start-9)/3.5),on=ease((now-from)/salvo.turning),a=salvo.aim+(side*1.45-salvo.aim)*on,k=Math.max(salvo.trained,on)*(1-back)
        if(a!==aim||k!==trained){aim=a;trained=k;ship.guns.train(aim,trained);castShadows()}
        salvo.done=back>=1
      }
      if(!salvo.fired&&now>=start){
        salvo.fired=true
        const rounds=ship.guns.order(side,ship.shot||new T.Vector4(),side*1.45)
        for(const g of rounds)fire.shot({...g,black},start+g.after,rounds.length>24?.27:rounds.length>8?.4:.6)
        sounds(rounds)
      }
      if(ship.shot&&salvo.fired)ship.shot.x=now-start
    }
    const {level,at}=fire.glow(now)
    u.uFlash.value=level;if(at)u.uFlashAt.value.set(at[0],at[2],Math.max(B*.4,L*.05))
    fire.flush()
  }
  // On a ship under sail every gun is heard, by its weight and from its place on her side. Her heaviest guns stand lowest.
  const steam=spec.model==='battle'&&warships[spec.kind]
  const deck=!still&&ship.guns&&(ship.guns.black&&!steam||byWeight(arms.weapons))?battery({...arms,count:arms.count||fire&&2*ship.guns.order(1,new T.Vector4()).length,year,oared:ship.oared}):null
  function sounds(list){
    if(deck)return list.sort((a,b)=>ship.oared?b.cal-a.cal:a.height-b.height).forEach((g,i,{length:n})=>{const pan=(camera.position.z<0?-1:1)*g.at[0]/L*1.5;gunSound.play({gun:deck((i+.5)/n),pan,delay:g.after,loud:1.8/n**.36})})
    // Many guns at once are heard as a few that are louder.
    const step=Math.max(1,Math.ceil(list.length/16)),largest=Math.max(...list.map(g=>g.cal))
    const main=steam?Math.max(0,...steelGuns(spec.kind).map(g=>g.cal))||largest:largest,bore=navalCalibres(arms.weapons,main)
    list.sort((a,b)=>a.after-b.after).forEach((g,i)=>{if(i%step===0)gunSound.play({cal:bore(g.cal===largest?main:g.cal),naval:true,black:year<1892,delay:g.after,loud:.75/Math.sqrt(Math.min(6,list.length/3+1))})})
  }
  const ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},busy=()=>!!salvo&&(fire.busy(time)||!!ship.guns.train&&!salvo.done||!salvo.fired||ship.shot?.x<5)
  // The travelling view follows the vessel. Only the ship, rigging and effects
  // move together; the base, nameplate and water stay in the display frame.
  const aboard=camera.clone(),motion=new T.Matrix4(),angles=new T.Euler()
  let engine=null,engineX=0
  const projected=new T.Vector3()
  let underway=false,pace=0,speed=1,voyageTime=2
  for(const item of stand)item.traverse(o=>o.layers.set(1))
  camera.layers.enable(1)
  const parts=partTap({renderer,camera:aboard,canvas,model,stand,request:()=>request()})
  function draw(){
    if(fire)guns()
    u.uEye.value.copy(camera.position);u.uTime.value=time
    camera.updateMatrixWorld()
    aboard.copy(camera,false)
    if(pace){
      const phase=voyageTime*1.52
      angles.set(.038*pace*Math.sin(phase*.79),0,.009*pace*Math.sin(phase+.6))
      motion.makeRotationFromEuler(angles).setPosition(L*.013*pace,L*.002*pace*Math.sin(phase),0)
      aboard.matrixWorldInverse.multiply(motion)
      aboard.matrixWorld.copy(aboard.matrixWorldInverse).invert()
      aboard.matrixWorldAutoUpdate=false
      aboard.layers.set(0)
    }
    if(engine?.place){
      projected.set(engineX,0,0).project(aboard)
      engine.place(Math.max(0,camera.position.distanceTo(controls.target)/L-1)*11,projected.x*.75)
    }
    both.multiplyMatrices(aboard.projectionMatrix,aboard.matrixWorldInverse);ship.update(both)
    if(pace){
      camera.layers.set(1);renderer.render(scene,camera);camera.layers.enable(0)
      renderer.autoClear=false;renderer.render(scene,aboard);renderer.autoClear=true
    }else renderer.render(scene,camera)
    parts.train(aim,trained);parts.draw()
  }
  function tick(now){
    frame=0;const dt=Math.min(.05,(now-last)/1000||0);last=now;if(!calm||fire&&busy())time+=dt
    const moving=underway&&gunSound.on&&!ship.lifted?.value
    pace+=((moving?1:0)-pace)*(1-Math.exp(-dt*1.7))
    if(!moving&&pace<.002)pace=0
    voyageTime+=dt*speed
    hull.value.z+=dt*pace*.12*speed
    hull.value.w=ship.dry?0:1+pace
    if(plume){run+=((steaming?1:0)-run)*Math.min(1,dt*.7);plume.step(time,run<.02&&!steaming?0:run,dt)}
    controls.update(dt);draw();if((!calm||fire&&busy())&&shown&&w)request()
  }
  const request=()=>{if(!frame&&!still)frame=requestAnimationFrame(tick)}
  function resize(){
    const {clientWidth,clientHeight}=host;if(!clientWidth||!clientHeight||clientWidth===w&&clientHeight===h)return
    w=clientWidth;h=clientHeight;renderer.setPixelRatio(still?1:sharpness(w,h));renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();fit(...at);request()
  }
  controls.addEventListener('start',()=>{own=true;controls.autoRotate=false});controls.addEventListener('change',()=>{if(calm)request()})
  const keys=event=>{if(moved(event)){own=true;return request()}
    const step={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[event.key],zoom={'+':1.15,'=':1.15,'-':1/1.15}[event.key];if(!step&&!zoom)return
    event.preventDefault();event.stopPropagation();own=true;controls.autoRotate=false;const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    if(step){s.theta+=step[0]*rad;s.phi=clamp(s.phi-step[1]*rad,.12,1.6)}else s.radius=clamp(s.radius/zoom,controls.minDistance,controls.maxDistance);camera.position.setFromSpherical(s).add(controls.target);controls.update();request()}
  canvas.addEventListener('keydown',keys)
  const watch=new ResizeObserver(resize),seen=new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(shown)request()});watch.observe(host);seen.observe(host);resize()
  const setSpeed=value=>{
    if(!Number.isFinite(value))return
    const next=clamp(value,.25,3)
    if(next===speed)return
    speed=next
    window.dispatchEvent(new CustomEvent('orbiseum-speed',{detail:speed}))
  }
  return {canvas,draw,resize,setSpeed,get speed(){return speed},
    inspection:{host,scene,camera,renderer,model,stand,box,controls,request,u,castShadows,marine:true,
      length:L,beam:B,scale:1,canDrive:!ship.ashore&&!ship.dry&&!calm,
      study:()=>mountStudy(spec.kind),arms:arms.weapons},
    times:load?.times,armed:!!fire,triangles:ship.triangles,parts,
    /** Fires the guns of the side that is seen. Gives back the seconds until they can fire again. */
    fire(){
      const side=camera.position.z<0?-1:1,turning=ship.guns.train?trained>.99&&Math.sign(aim)===side?.05:2:.02
      salvo={from:time,side,aim:trained?aim:side*1.45,trained,turning,start:time+turning+.05,fired:false}
      if(ship.shot)ship.shot.x=-1
      gunSound.ready(true);last=performance.now();request()
      return turning+ship.guns.rest
    },
    /** Move the hull and wake with the engine, adding smoke for steam propulsion. line is what src/motors.js has on her. */
    drive(on,motor,line){
      engine=on?motor:null
      underway=on&&!calm&&!ship.ashore&&!ship.dry
      steaming=underway&&line?.drive==='steam'&&line.plant!=='nuclear'
      if(!steaming||calm||plume)return
      import('./plume.js').then(({funnelsOf,shipPlume})=>{
        if(plume||gone)return
        // Of the Olympic, Titanic and Britannic the last funnel only aired the ship.
        const all=funnelsOf(model),mouths=all.length===4&&/^(Olympic|Titanic|Britannic)\b/.test(title)?all.slice(0,3):all
        // Centre the running plant on the active uptakes, excluding dummy funnels.
        if(mouths.length)engineX=mouths.reduce((sum,m)=>sum+m[0],0)/mouths.length
        if(mouths.length)plume=shipPlume(scene,light,{mouths,length:L,year,horn:line.horn,blow:L>150?2.2:1.4})
      })
    },
    /** For ships after a wreck: what of the hull was found. */
    finds:ship.finds&&{...ship.finds,restore(f){ship.finds.restore(f);request()},show(on){ship.finds.show(on);castShadows();still?draw():request()}},
    measures:{length:L,beam:B,height:box.max.y},
    view(angle,height,zoom=1,turning=false){own=false;at=[angle,height,zoom];controls.autoRotate=turning&&!calm;fit(angle,height,zoom);still?draw():request()},
    dispose(){setSpeed(1);gone=true;plume?.dispose();cancelAnimationFrame(frame);frame=1;watch.disconnect();seen.disconnect();controls.dispose();parts.dispose();fire?.dispose();gunSound.hush();load?.dispose();ship.dispose();base.geometry.dispose();base.material.dispose();top.dispose();walls.dispose();seaMaterial.dispose();text&&text.dispose();softMap.dispose();none.dispose();shadow.depthTexture.dispose();shadow.dispose();light.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}}
}
