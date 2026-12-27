import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {castleKit} from './kit.js'
import {CLOSE,NEAR,plan,SIDE,survey} from './survey.js'

// The picture of one castle. Stone, tiles and wood are painted by one shader from the kinds in kit.js. The land is a closed body
// too, so a cut through castle and hill counts the faces behind the plane in the stencil: what lies in stone or earth there
// is filled, what lies in a room stays open.
const rad=Math.PI/180,FINE=97,STEP=30,FAR=65,WIDE=400,MAP=640
// scripts/tv-castles.mjs makes Metal code from these pieces for Apple TV.
export const noise=`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float soft(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloud(vec2 p){return soft(p)*.5+soft(p*2.1+7.3)*.27+soft(p*4.3+1.7)*.15+soft(p*8.7+3.1)*.08;}
float grain(vec3 p,vec3 n){vec3 w=abs(n);w/=w.x+w.y+w.z;return cloud(p.zy)*w.x+cloud(p.xz)*w.y+cloud(p.xy)*w.z;}`
// Light from the open sky: how much higher the castle stands around a point than the point itself.
export const sky=`
uniform sampler2D uHeights;uniform vec4 uField;uniform float uAir;
float open(vec3 p,vec3 n){
  float shut=0.;vec2 rim=abs(p.xz-uField.xy)/uField.zw*2.;float fade=1.-smoothstep(.75,.98,max(rim.x,rim.y));if(fade<=0.)return 1.;
  // The horizon in six directions; a wall sees only what lies before it.
  float all=0.;
  for(int k=0;k<6;k++){
    float t=float(k)*1.0472+.4;vec2 d=vec2(cos(t),sin(t));float w=max(0.,mix(dot(n.xz,d)*1.3,1.,max(n.y,0.)));all+=w;
    if(w<=0.)continue;
    float rise=0.;
    for(int i=0;i<4;i++){float r=1.5*pow(2.2,float(i)),h=textureLod(uHeights,(p.xz+n.xz*.5+d*r-uField.xy)/uField.zw*vec2(1.,-1.)+.5,float(i)*.9).r-p.y-.2;rise=max(rise,h/sqrt(h*h+r*r));}
    shut+=w*rise*rise;
  }
  shut/=max(all,.01);
  return 1.-min(shut,1.)*.8*fade;
}`

/** The colours of the land, where a castle has none of its own. */
export const soil={uGrass:'#686f4a',uDry:'#958c6c',uSoil:'#85725a',uRock:'#98907f',uTree:'#465137',uPath:'#a3967c',uWater:'#4a6058'}

/** Changes a Lambert material: paint gives the colour, `lit` how much light from the sky it gets, `bend` tilts the normal. */
function painted(uniforms,{head='',varyings='',vertex='',paint,room=false}){
  const mist=uniforms.uFade
  const material=new T.MeshLambertMaterial({color:'#fff'})
  material.onBeforeCompile=s=>{
    Object.assign(s.uniforms,uniforms)
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\nvarying vec3 vAt;varying vec3 vFace;${varyings.replace(/IN/g,'out')}\n${head}`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>\nvAt=position;vFace=normal;${vertex}`)
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vAt;varying vec3 vFace;${varyings.replace(/IN/g,'in')}\n${noise}${sky}`)
      .replace('#include <color_fragment>',`vec3 face=normalize(vFace),bend=vec3(0.);float air=${room?'.62':'open(vAt,face)'};${paint}\ndiffuseColor.rgb=ink;`)
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>\nnormal=normalize(normal+(viewMatrix*vec4(bend,0.)).xyz);`)
      .replace('#include <aomap_fragment>','reflectedLight.indirectDiffuse*=air;reflectedLight.directDiffuse*=mix(.8,1.,air);')
    // A castle with `fade` melts into the colour of the horizon between two distances from its middle.
    if(mist)s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uFade;').replace('#include <fog_fragment>','#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(uFade.x,uFade.y,length(vAt.xz)));\n#endif')
  }
  material.customProgramCacheKey=()=>paint.length+(room?'r':'')+(mist?'f':'')
  return material
}
export const masonry=`
vec3 ink=vInk.rgb*vInk.rgb;float kind=floor(vInk.a*255.+.5),wide=max(length(dFdx(vWall)),length(dFdy(vWall)))+1e-5,near=1.-smoothstep(.12,.5,wide/.42);
float big=grain(vAt*.045,face),mid=grain(vAt*.42+big*3.,face);
vec3 along=abs(face.y)>.8?vec3(1,0,0):normalize(vec3(face.z,0.,-face.x)+1e-5);
if(kind<2.5||kind==7.||kind==8.){
  float tall=kind==7.?.09:kind==2.?.27:kind==8.?.62:.43,long_=kind==7.?.28:kind==2.?.44:kind==8.?.78:.86,joint=kind==7.?.012:kind==2.?.03:.017;
  float row=floor(vWall.y/tall),jump=hash(vec2(row,kind)),wise=long_*(.8+.5*hash(vec2(row,3.)));
  float x=vWall.x/wise+jump*7.,col=floor(x);vec2 cell=vec2(fract(x)*wise,fract(vWall.y/tall)*tall);
  float shift=hash(vec2(col,row))*.3*wise;
  vec2 edge=min(cell,vec2(wise,tall)-cell);float d=min(edge.x,edge.y);
  float line=1.-smoothstep(joint*.5,joint*.5+max(joint*.8,wide*1.2),d);line*=min(1.,joint*1.6/max(wide,joint*.6));
  float tone=hash(vec2(col+row*17.,row));
  if(kind>.5){
    ink*=1.+(tone-.5)*(kind==2.?.42:.27)*mix(.35,1.,near);ink=mix(ink,ink*vec3(1.06,.97,.86),hash(vec2(row*3.,col))*.5*near);
    ink*=1.-line*(kind==8.?.3:.42);
    vec2 lean=(step(cell,vec2(wise,tall)*.5)*2.-1.)*(1.-smoothstep(0.,.05,edge))*near*(1.-smoothstep(.01,.05,wide));
    bend+=-(along*lean.x)*.35;if(abs(face.y)<.8)bend.y-=lean.y*.4;
    bend+=along*(grain(vAt*5.,face)-.5)*.22*near;
  }
  // Rain, dust and lichen of centuries.
  float run=abs(face.y)<.6?cloud(vec2(vWall.x*1.7,vWall.y*.09)):.5;
  ink*=.70+.42*big+.16*(mid-.5)+.24*(run-.5);ink=mix(ink,ink*vec3(.74,.75,.72),smoothstep(.55,.85,mid*.55+run*.5)*.55);
  ink=mix(ink,vec3(.36,.33,.24),face.y>.8?smoothstep(.5,.75,mid)*.28:0.);
}else if(kind==3.||kind==4.){
  float tall=kind==3.?.32:.22,wise=kind==3.?.21:.2,row=floor(vWall.y/tall),x=vWall.x/wise+(kind==4.?mod(row,2.)*.5:0.),col=floor(x),fx=fract(x),fy=fract(vWall.y/tall),fine=1.-smoothstep(.06,.24,wide);
  ink*=1.+(hash(vec2(col,row))-.5)*.5*mix(.3,1.,fine);ink*=1.-(1.-smoothstep(0.,.14,fy))*.45*fine;
  if(kind==3.){float c=fx*2.-1.;bend+=along*c*.8*fine;ink*=mix(1.,.72+.4*(1.-c*c),fine);}else ink*=1.-(1.-smoothstep(0.,.07,min(fx,1.-fx)))*.4*fine;
  ink*=.72+.6*big;ink=mix(ink,vec3(.13,.14,.07),smoothstep(.55,.8,mid)*.35);
}else if(kind==5.||kind==12.){
  float board=floor(vWall.y/.22),f=fract(vWall.y/.22),fine=1.-smoothstep(.04,.18,wide);
  ink*=1.+(hash(vec2(board,1.))-.5)*.35;ink*=1.-(1.-smoothstep(0.,.09,min(f,1.-f)))*.5*fine;ink*=.82+.4*cloud(vec2(vWall.x*.8,vWall.y*14.));
}else if(kind==6.){ink*=.84+.3*mid;ink=mix(ink,ink*.72,smoothstep(.6,.85,cloud(vec2(vWall.x*1.3,vWall.y*.1))));}
else if(kind==13.){ink=vec3(.012,.01,.008);air=0.;}
else if(kind==9.){ink*=.9+.2*mid;}
else if(kind==14.){float leaf=grain(vAt*2.6,face);ink*=.45+1.1*leaf;bend+=(vec3(leaf,soft(vAt.xz*3.),soft(vAt.zy*3.))-.5)*1.1;}
else if(kind==15.){float f=min(fract(vWall.x/.17+vWall.y/.17),fract(vWall.x/.17-vWall.y/.17));ink=mix(ink*.45,ink*(.7+.9*hash(floor(vec2(vWall.x/.17+vWall.y/.17,vWall.x/.17-vWall.y/.17)))),smoothstep(.0,.16,f));}
else if(kind==17.){
  // The front of a town house: u counts its bays, v its floors.
  vec2 c=fract(vWall),cell=floor(vWall);float a=max(wide,.012),low=step(vWall.y,1.),tone=hash(cell+vInk.xy*40.);
  vec2 q=abs(c-vec2(.5,mix(.5,.47,low)))-mix(vec2(.19,.27),vec2(.23,.33),low);float d=max(q.x,q.y),there=step(0.,vWall.y)*(1.-smoothstep(.3,.9,wide));
  ink*=.84+.18*big+.14*mid;ink*=1.-(1.-smoothstep(.03,.03+a,c.y))*.14*there;ink=mix(ink,ink*.72,1.-smoothstep(0.,.22,vWall.y));
  float frame=1.-smoothstep(.035,.035+a,d),pane=1.-smoothstep(-a*.5,a*.5,d),bar=1.-smoothstep(.012,.012+a,min(abs(c.x-.5),abs(c.y-.6)));
  ink=mix(ink,vec3(.72,.69,.62),frame*.8*there);ink=mix(ink,mix(vec3(.035,.045,.055),vec3(.2,.26,.32),tone*tone),pane*there);ink=mix(ink,vec3(.62,.6,.54),pane*bar*there*.75);
  ink*=1.-smoothstep(.3,.9,wide)*.22;
}
else if(kind==16.){
  // Slow swell, short waves and the sky at a low angle; far off the waves lie flat, so that nothing flickers.
  vec2 p=vAt.xz;vec3 eye=cameraPosition-vAt;float d=length(eye),calm=1.-smoothstep(90.,700.,d),swell=soft(p*vec2(.05,.09)+cloud(p*.013)*2.),chop=soft(p*vec2(.34,.6)+swell*2.),w=cloud(p*1.3);
  ink*=.8+.2*cloud(p*.008)+.24*(swell-.5)+(.4*(chop-.5)+.3*(w-.5))*calm;
  ink=mix(ink,vec3(.44,.55,.61),min(.7,.03+.95*pow(1.-max(eye.y/d,0.),4.4))*(.8+.4*(chop*calm+swell*(1.-calm))));
  bend+=vec3(w+chop-1.,0.,soft(p.yx*1.7)-.5)*.3*calm;
}
`
export const land=`
float big=cloud(vAt.xz*.012),mid=cloud(vAt.xz*.11+big*5.),fine=cloud(vAt.xz*1.1),steep=1.-face.y;
vec3 ink=mix(uGrass,uDry,smoothstep(.3,.68,mid*.55+big*.5));ink=mix(ink,uSoil,smoothstep(.5,.72,fine*.35+mid*.65)*.65);
float rocks=smoothstep(.16,.42,steep+(fine-.5)*.25);ink=mix(ink,uRock*(.75+.5*cloud(vAt.xy*vec2(.7,2.4)+vAt.z*.7)),rocks);
float d=length(vAt.xz);
// Fields and groves on the gentle ground further away.
vec2 plot=vAt.xz/vec2(92.,61.)+cloud(vAt.xz*.003)*4.;float tone=hash(floor(plot));vec2 e=min(fract(plot),1.-fract(plot));
float field=smoothstep(330.,620.,d)*(1.-smoothstep(.05,.2,steep))*uFields;ink=mix(ink,mix(ink,mix(uGrass*.72,uDry*1.12,tone),.72),field);ink*=1.-field*.3*(1.-smoothstep(.0,.045,min(e.x,e.y)))*(1.-smoothstep(2000.,5000.,d));
float grove=smoothstep(.56,.7,cloud(vAt.xz*.006+9.)*.7+soft(vAt.xz*.05)*.3)*smoothstep(280.,520.,d);ink=mix(ink,uTree*(.6+.8*soft(vAt.xz*.17)),grove*.8);
vec4 lies=max(abs(vAt.x),abs(vAt.z))<uAround*.5?texture2D(uPlan,vAt.xz/uAround*vec2(1.,-1.)+.5):vec4(0.);
ink=mix(ink,uTree*(.55+.5*mid),lies.b*.85*(1.-rocks));
ink=mix(ink,uPath*(.8+.3*fine)*(.88+.24*mid),smoothstep(.35,.65,lies.r+(fine-.5)*.2)*.92);
float wet=smoothstep(.4,.6,lies.g)*(1.-smoothstep(.1,.25,steep));
air=mix(1.,air,.6);ink*=.78+.44*fine;
if(wet>0.){float glance=pow(1.-max(normalize(cameraPosition-vAt).y,0.),4.);ink=mix(ink,mix(uWater*(.8+.4*mid),vec3(.55,.66,.74),glance*.8),wet);}
bend+=(1.-wet*.8)*vec3(soft(vAt.xz*2.3)-.5,0.,soft(vAt.zx*2.1+4.)-.5)*.5*(1.-smoothstep(40.,260.,length(vAt-cameraPosition)));
`
/** Heights around a castle from its .dem: gives height(x, z) above level 0. */
export function natural(buffer,zero){
  const all=new Int16Array(buffer),read=(from,n,step,list=all)=>(x,z)=>{
    const u=Math.max(0,Math.min(n-1.001,x/step+(n-1)/2)),v=Math.max(0,Math.min(n-1.001,z/step+(n-1)/2)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(p,q)=>list[from+q*n+p]
    return ((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)/10-zero
  }
  const fine=read(0,FINE,STEP),far=read(FINE*FINE,FAR,WIDE),edge=(FINE-1)/2*STEP,HEAD=FINE*FINE+FAR*FAR
  // Castles from a survey have a third, closer grid, stored as differences, see scripts/castle_survey.py.
  let close,rim=(CLOSE-1)/2*NEAR
  if(all.length>HEAD){const grid=new Int16Array(CLOSE*CLOSE);let sum=0;for(let i=0;i<grid.length;i++)grid[i]=sum+=all[HEAD+i];close=read(0,CLOSE,NEAR,grid)}
  return (x,z)=>{
    const d=Math.max(Math.abs(x),Math.abs(z)),k=Math.max(0,Math.min(1,(d-edge*.7)/(edge*.28)))
    if(close&&d<rim){const c=Math.max(0,(d-rim*.8)/(rim*.2));return c?close(x,z)*(1-c)+fine(x,z)*c:close(x,z)}
    return k<=0?fine(x,z):k>=1?far(x,z):fine(x,z)*(1-k)+far(x,z)*k
  }
}
/** The lines of the grid of the land: close under the castle, wide far off; wide: the widest step within 1.4 km, for a valley with a town. */
export function gridLines(reach,wide=1e4){
  const near=reach*1.02,out=[]
  let x=0,step=2.3
  while(x<12700){out.push(x);if(x>near)step*=1.17;if(x<1400)step=Math.min(step,wide);x+=step}
  out.push(12760)
  return [...out.slice(1).reverse().map(v=>-v),...out]
}
/** Builds a castle: sheets of triangles by years and the height of the ground. */
export function raise(castle,buffer){
  const heights=buffer?natural(buffer,castle.zero):()=>0,ground=(x,z,year=castle.usual)=>castle.land(x,z,heights(x,z),year),kit=castleKit(castle.seed)
  const data=buffer&&survey(buffer)
  castle.build(kit,ground,data)
  return {ground,around:data?.around,sheets:[...kit.sheets.values()].filter(s=>s.n),count:kit.count()}
}

export function castleStage(host,castle,buffer,{small=false,onPick,onMove}={}){
  const {ground,sheets,around}=raise(castle,buffer),reach=castle.reach||150
  const renderer=new T.WebGLRenderer({antialias:true,stencil:true,powerPreference:'high-performance'}),canvas=renderer.domElement
  renderer.localClippingEnabled=true;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=castle.bright||.98
  host.append(canvas);canvas.tabIndex=0
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1.5,1,30000),air=castle.air||['#8fb4d6','#dfe3dd']
  scene.fog=new T.FogExp2(air[1],castle.haze||.000115)
  const heights=new T.WebGLRenderTarget(MAP,MAP,{type:T.HalfFloatType,format:T.RedFormat,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true})
  const field=castle.field||[0,0,reach*2,reach*2],uniforms={uHeights:{value:heights.texture},uField:{value:new T.Vector4(...field)},uAir:{value:1},...Object.fromEntries(Object.entries({...soil,...castle.soil}).map(([n,c])=>[n,{value:new T.Color(c)}])),uFields:{value:castle.fields??1},uAround:{value:around?SIDE:0},uPlan:{value:null},...castle.fade&&{uFade:{value:new T.Vector2(...castle.fade)}}}
  const keep=[],own=x=>{keep.push(x);return x}
  if(around){const t=own(new T.CanvasTexture(plan(around,small?1024:2048)));t.anisotropy=8;uniforms.uPlan.value=t}

  // Light: a warm sun and the blue of the sky.
  const [east,high]=castle.sun||[232,38],sun=new T.DirectionalLight('#fff0d6',3.1),way=new T.Vector3(),c=castle.shade||[0,0,reach*1.25]
  // Bearing and height of the sun; some sights have a time of day of their own.
  function setSun([from,up]=[east,high]){
    if(way.w===from)return
    way.set(Math.sin(from*rad)*Math.cos(up*rad),Math.sin(up*rad),-Math.cos(from*rad)*Math.cos(up*rad));way.w=from
    sun.position.set(c[0],0,c[1]).addScaledVector(way,900);dirty=true
  }
  let dirty=true
  setSun();sun.target.position.set(c[0],0,c[1]);sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-c[2],right:c[2],top:c[2],bottom:-c[2],near:300,far:1500});sun.shadow.mapSize.set(small?2048:4096,small?2048:4096);sun.shadow.bias=-.0002;sun.shadow.normalBias=.12
  scene.add(sun,sun.target,new T.HemisphereLight('#c4d3e2','#a8957a',2.1))
  const dome=new T.Mesh(own(new T.SphereGeometry(24000,24,16)),own(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(air[0])},b:{value:new T.Color(air[1])},s:{value:way}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;uniform vec3 a,b,s;${noise}void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 k=mix(b,a,1.-exp(-h*4.2));vec2 q=d.xz/(h+.16);float w=smoothstep(.56,.82,cloud(q*.85+3.))*smoothstep(.0,.12,h);k=mix(k,vec3(1.),w*.55);k+=vec3(1.,.8,.5)*pow(max(dot(d,s),0.),9.)*.12;gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
}`})))
  dome.renderOrder=-6;scene.add(dome)

  // The castle.
  const clip=new T.Plane(new T.Vector3(-1,0,0),0),clips=[clip],group=new T.Group();scene.add(group)
  const parts={varyings:'\nvarying vec4 vInk;varying vec2 vWall;',head:'attribute vec4 ink;',vertex:'vInk=ink;vWall=wall;',paint:masonry}
  parts.head+='attribute vec2 wall;'
  const stone=own(painted(uniforms,parts)),inner=own(painted(uniforms,{...parts,room:true})),earth=own(painted(uniforms,{head:'',vertex:'',paint:land}))
  earth.onBeforeCompile=(old=>s=>{old(s);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uGrass,uDry,uSoil,uRock,uTree,uPath,uWater;uniform float uFields,uAround;uniform sampler2D uPlan;')})(earth.onBeforeCompile)
  inner.side=T.DoubleSide
  // Marks: 128 a room, 64 stone; the six bits below count.
  // Counting faces behind the plane, see above. The plane first writes its depth, which is wiped again before the picture.
  const count=(side,op,mask)=>own(Object.assign(new T.MeshBasicMaterial({side,colorWrite:false,depthWrite:false,depthFunc:T.GreaterDepth}),{stencilWrite:true,stencilFunc:T.AlwaysStencilFunc,stencilWriteMask:mask,stencilZPass:op}))
  const back=count(T.BackSide,T.IncrementWrapStencilOp,255),front=count(T.FrontSide,T.DecrementWrapStencilOp,255),back7=count(T.BackSide,T.IncrementWrapStencilOp,63),front7=count(T.FrontSide,T.DecrementWrapStencilOp,63)
  const cutting=new T.Group(),counted=[];cutting.visible=false;scene.add(cutting)
  const tally=(geometry,order,room)=>[room?back:back7,room?front:front7].map(m=>{const mesh=new T.Mesh(geometry,m);mesh.renderOrder=order;mesh.frustumCulled=false;cutting.add(mesh);return mesh})
  const sheet=new T.PlaneGeometry(60000,60000);own(sheet)
  const fill=(order,func,ref,mask,colour)=>{
    const material=own(colour?new T.ShaderMaterial({side:T.DoubleSide,depthTest:false,uniforms:{ink:{value:new T.Color(colour[0])},line:{value:new T.Color(colour[1])},across:{value:new T.Vector3(0,0,1)}},vertexShader:'varying vec3 v;void main(){vec4 p=modelMatrix*vec4(position,1.);v=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 v;uniform vec3 ink,line,across;${noise}void main(){vec2 p=vec2(dot(v,across),v.y);float w=fwidth(p.x+p.y),f=abs(fract((p.x+p.y)/${colour[2]})-.5)*${colour[2]},k=1.-smoothstep(.05,.05+w*1.4,f);k*=min(1.,.16/max(w,.02));vec3 c=ink*(.86+.28*cloud(p*.7));${colour[3]||''}gl_FragColor=vec4(mix(c,line,k*.5),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}):new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false,side:T.DoubleSide}))
    Object.assign(material,{stencilWrite:true,stencilRef:ref,stencilFunc:func,stencilFuncMask:mask,stencilWriteMask:255,stencilFail:T.KeepStencilOp,stencilZFail:T.KeepStencilOp,stencilZPass:T.ReplaceStencilOp})
    const mesh=new T.Mesh(sheet,material);mesh.renderOrder=order;mesh.frustumCulled=false;cutting.add(mesh);counted.push(mesh)
  }
  const meshes=sheets.map(s=>{
    const g=own(new T.BufferGeometry()),add=(name,list,width,normalized)=>g.setAttribute(name,new T.BufferAttribute(list.slice(0,s.n*width),width,normalized))
    add('position',s.at,3);add('normal',s.normal,4,true);add('wall',s.uv,2);add('ink',s.colour,4,true)
    for(const key of ['at','normal','uv','colour'])s[key]=null
    g.computeBoundingSphere()
    const mesh=new T.Mesh(g,s.part==='solid'?stone:inner);mesh.castShadow=mesh.receiveShadow=true;mesh.userData=s;group.add(mesh)
    if(!s.loose)mesh.userData.tally=tally(g,s.part==='room'?-19:s.part==='solid'?-17:-15,s.part==='room')
    return mesh
  })
  // The land: a grid, close under the castle and wide far off, with sides and a bottom.
  const lines=gridLines(reach,castle.wide),n=lines.length
  const field_=new T.Group(),soils=[...castle.lands||[],1e4].map((last,k,all)=>{
    const soil=own(new T.BufferGeometry())
    const total=n*n,at=new Float32Array((total+4*n+4)*3),normal=new Float32Array(at.length),h=new Float32Array(total),index=[]
    let low=1e9
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){const y=ground(lines[i],lines[j],last);h[j*n+i]=y;low=Math.min(low,y)}
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const k=j*n+i,a=Math.max(0,i-1),b=Math.min(n-1,i+1),c=Math.max(0,j-1),d=Math.min(n-1,j+1),gx=(h[j*n+b]-h[j*n+a])/(lines[b]-lines[a]),gz=(h[d*n+i]-h[c*n+i])/(lines[d]-lines[c]),l=Math.hypot(gx,1,gz)
      at.set([lines[i],h[k],lines[j]],k*3);normal.set([-gx/l,1/l,-gz/l],k*3)
      if(i<n-1&&j<n-1){const p=k,q=k+1,r=k+n,s=k+n+1;Math.abs(h[p]-h[s])<Math.abs(h[q]-h[r])?index.push(p,r,s,p,s,q):index.push(p,r,q,q,r,s)}
    }
    const rim=[...lines.keys()].map(i=>i).concat([...lines.keys()].slice(1).map(j=>j*n+n-1),[...lines.keys()].slice(0,-1).reverse().map(i=>(n-1)*n+i),[...lines.keys()].slice(1,-1).reverse().map(j=>j*n)),floor=low-300
    rim.forEach((k,i)=>{at.set([at[k*3],floor,at[k*3+2]],(total+i)*3);normal[(total+i)*3+1]=1})
    rim.forEach((k,i)=>{const m=(i+1)%rim.length;index.push(k,rim[m],total+i,rim[m],total+m,total+i)})
    const mid=total+rim.length;at.set([0,floor,0],mid*3);normal[mid*3+1]=1;rim.forEach((_,i)=>index.push(total+i,total+(i+1)%rim.length,mid))
    soil.setAttribute('position',new T.BufferAttribute(at,3));soil.setAttribute('normal',new T.BufferAttribute(normal,3));soil.setIndex(index)
    const mesh=new T.Mesh(soil,earth);mesh.receiveShadow=mesh.castShadow=true;mesh.frustumCulled=false;mesh.userData={from:k?all[k-1]+1:-1e4,last,tally:tally(soil,-12,false)};field_.add(mesh)
    return mesh
  })
  scene.add(field_)
  if(castle.sea){
    const g=own(new T.BufferGeometry()),r=12700;g.setAttribute('position',new T.Float32BufferAttribute([-r,castle.sea.y,-r,-r,castle.sea.y,r,r,castle.sea.y,r,r,castle.sea.y,-r],3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,1,2,0,2,3])
    const water=own(painted(uniforms,{paint:`float d=length(vAt-cameraPosition),calm=1.-smoothstep(120.,900.,d);vec3 eye=normalize(cameraPosition-vAt);
// Long swell, short waves and ripples; the far ones lie flat, so that nothing flickers.
vec2 p=vAt.xz,s=p*.045+cloud(p*.012)*2.;float swell=soft(s*vec2(1.,2.2)),chop=soft(p*vec2(.32,.62)+swell*2.),fine_=cloud(p*1.4+chop);
vec3 up=normalize(vec3((swell-.5)*.05+(chop-.5)*.16*calm+(fine_-.5)*.2*(1.-smoothstep(30.,220.,d)),1.,(soft(s.yx+5.)-.5)*.05+(soft(p.yx*vec2(.4,.55)+9.)-.5)*.16*calm+(soft(p*2.3+3.)-.5)*.14*(1.-smoothstep(30.,220.,d))));
vec3 ink=uTree*(.8+.16*cloud(p*.006)+.22*(swell-.5)+.3*(chop-.5)*calm);
float glance=.04+.96*pow(1.-max(dot(eye,up),0.),4.5);vec3 back=reflect(-eye,up);
ink=mix(ink,mix(vec3(.6,.68,.74),vec3(.3,.44,.6),clamp(back.y*1.6,0.,1.)),min(.85,glance));
float glow=max(dot(back,uSun),0.),near_=1.-smoothstep(60.,260.,d);ink+=vec3(1.,.9,.72)*(pow(glow,40.)*.09+pow(glow,260.)*near_*smoothstep(.5,.8,soft(p*3.1))*1.2);bend+=up-vec3(0.,1.,0.);`}))
    water.onBeforeCompile=(old=>s=>{old(s);s.uniforms.uTree={value:new T.Color(castle.sea.ink||'#3f6470')};s.uniforms.uSun={value:way};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uTree,uSun;')})(water.onBeforeCompile);water.customProgramCacheKey=()=>'sea'+(castle.fade?'f':'')
    const mesh=new T.Mesh(g,water);mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.userData.sea=true;scene.add(mesh);field_.userData.sea=mesh
  }
  const depth=new T.Mesh(sheet,own(new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide,depthFunc:T.AlwaysDepth}))),wipe=new T.Mesh(sheet,own(new T.ShaderMaterial({colorWrite:false,side:T.DoubleSide,depthFunc:T.AlwaysDepth,vertexShader:'void main(){gl_Position=vec4(sign(position.xy),1.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'})))
  depth.renderOrder=-30;wipe.renderOrder=-9;for(const m of [depth,wipe]){m.frustumCulled=false;cutting.add(m)}
  counted.push(depth)
  fill(-18,T.NotEqualStencilFunc,128,127);fill(-16,T.EqualStencilFunc,128,128);fill(-14,T.NotEqualStencilFunc,64,63);fill(-11,T.EqualStencilFunc,128,128)
  fill(8,T.EqualStencilFunc,192,64,castle.cutStone||['#cdb48c','#7b5a36','1.1']);fill(9,T.NotEqualStencilFunc,128,63,castle.cutEarth||['#8d7355','#4f3d2a','3.4'])

  // Heights of the castle from above, for the light in yards and corners.
  const tallness=own(new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'varying float h;void main(){h=(modelMatrix*vec4(position,1.)).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'}))
  const above=new T.OrthographicCamera(-field[2]/2,field[2]/2,field[3]/2,-field[3]/2,1,1000);above.position.set(field[0],500,field[1]);above.up.set(0,0,-1);above.lookAt(field[0],0,field[1])
  function survey(){
    const old=[scene.overrideMaterial,dome.visible,cutting.visible,renderer.toneMapping],hide=meshes.filter(m=>m.visible&&(m.userData.loose||m.userData.part!=='solid')),shadows=renderer.shadowMap.enabled
    for(const m of hide)m.visible=false
    if(field_.userData.sea)field_.userData.sea.visible=false
    dome.visible=cutting.visible=false;scene.overrideMaterial=tallness;renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=false
    renderer.setClearColor(0,1);renderer.setRenderTarget(heights);renderer.clear();renderer.render(scene,above);renderer.setRenderTarget(null)
    ;[scene.overrideMaterial,dome.visible,cutting.visible,renderer.toneMapping]=old;renderer.shadowMap.enabled=shadows
    for(const m of hide)m.visible=true
    if(field_.userData.sea)field_.userData.sea.visible=true
  }

  const controls=new OrbitControls(camera,canvas);Object.assign(controls,{enableDamping:true,dampingFactor:.09,minDistance:6,maxDistance:castle.farthest||1500,maxPolarAngle:Math.PI*.497,zoomToCursor:false,screenSpacePanning:false})
  let year=castle.usual,section=null,asked=0,flight=null,chosen=null,seen=true
  const ask=()=>{asked||=requestAnimationFrame(draw)}
  controls.addEventListener('change',ask);controls.addEventListener('start',()=>{flight=null})
  function shown(){
    for(const m of meshes){
      const s=m.userData,on=s.span[0]<=year&&year<=s.span[1];m.visible=on&&(s.part==='solid'||!!section)
      for(const t of s.tally||[])t.visible=on
    }
    for(const m of soils){m.visible=m.userData.from<=year&&year<=m.userData.last;for(const t of m.userData.tally)t.visible=m.visible}
  }
  function setYear(y){year=y;shown();dirty=true;select(null);ask()}
  function setCut(cut){
    section=cut;cutting.visible=!!cut
    for(const m of [stone,inner,earth,...field_.userData.sea?[field_.userData.sea.material]:[]]){const next=cut?clips:null;if(!!m.clippingPlanes!==!!next){m.clippingPlanes=next;m.clipShadows=!!next;m.needsUpdate=true}}
    if(cut){
      const [[x,z],at]=cut;clip.normal.set(-x,0,-z);clip.constant=at
      for(const m of counted){m.position.set(x*at,0,z*at);m.lookAt(x*(at+1),0,z*(at+1));m.material.uniforms?.across.value.set(z,0,x)}
    }
    shown();dirty=true;ask()
  }
  // Raycasts through what is shown. Gives [name, text] and marks the part.
  const ray=new T.Raycaster(),glow=own(new T.MeshBasicMaterial({color:'#ffb42e',transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})),lit=new T.Group();scene.add(lit)
  function select(item){
    chosen=item
    for(const m of [...lit.children]){lit.remove(m);m.geometry.dispose()}
    if(item)for(const m of meshes)if(m.visible)for(const [a,b,i] of m.userData.marks)if(i===item){const g=new T.BufferGeometry();g.setAttribute('position',m.geometry.attributes.position);g.setDrawRange(a*3,(b-a)*3);const mesh=new T.Mesh(g,glow);mesh.frustumCulled=false;lit.add(mesh)}
    glow.clippingPlanes=section?clips:null
    ask()
  }
  function pick(x,y){
    const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera)
    const hit=ray.intersectObjects([...meshes.filter(m=>m.visible&&!m.userData.loose),...soils.filter(m=>m.visible)],false).find(h=>!section||clip.distanceToPoint(h.point)>=-.01)
    if(!hit||soils.includes(hit.object))return null
    let best=null
    for(const [a,b,item] of hit.object.userData.marks)if(hit.faceIndex>=a&&hit.faceIndex<b&&(!best||b-a<best[1]-best[0]))best=[a,b,item]
    return best?.[2]||null
  }
  /** Named parts of the present year with the place of their label. */
  function names(){
    const all=new Map(),v=new T.Vector3()
    for(const m of meshes)if(m.visible&&m.userData.part==='solid'){
      const p=m.geometry.attributes.position
      for(const [a,b,item] of m.userData.marks){const box=all.get(item.name[0])||{item,box:new T.Box3()};for(let i=a*3;i<b*3;i+=3)box.box.expandByPoint(v.fromBufferAttribute(p,i));all.set(item.name[0],box)}
    }
    return [...all.values()].map(({item,box})=>({item,at:[(box.min.x+box.max.x)/2,box.max.y+1.5,(box.min.z+box.max.z)/2]}))
  }
  let down=null
  canvas.addEventListener('pointerdown',e=>{down=e.isPrimary?[e.clientX,e.clientY,performance.now()]:null})
  canvas.addEventListener('pointerup',e=>{if(!down||!e.isPrimary)return;const [x,y,at]=down;down=null;if(Math.hypot(e.clientX-x,e.clientY-y)<6&&performance.now()-at<500){const item=pick(e.clientX,e.clientY);select(item);onPick?.(item)}})
  /** view: [place [x,y,z], bearing the eye looks from, its height in degrees, distance]. */
  const eye=([p,from,up,far])=>{const wide=Math.max(1,1.25/camera.aspect);far*=wide;return [new T.Vector3(...p),new T.Vector3(p[0]+Math.sin(from*rad)*Math.cos(up*rad)*far,p[1]+Math.sin(up*rad)*far,p[2]-Math.cos(from*rad)*Math.cos(up*rad)*far)]}
  function look(view,quick=false){
    const [to,at]=eye(view)
    if(quick||matchMedia('(prefers-reduced-motion:reduce)').matches){controls.target.copy(to);camera.position.copy(at);flight=null;controls.update();return ask()}
    const from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target)),goal=new T.Spherical().setFromVector3(at.sub(to));let turn=goal.theta-from.theta;turn-=Math.round(turn/(2*Math.PI))*2*Math.PI
    flight={t:0,last:performance.now(),a:controls.target.clone(),b:to,from,goal,turn};ask()
  }
  function draw(now){
    asked=0
    if(!seen)return
    if(flight){
      const f=flight;f.t=Math.min(1,f.t+Math.min(60,Math.max(0,now-f.last))/1600);f.last=now
      const k=f.t*f.t*f.t*(f.t*(f.t*6-15)+10),s=new T.Spherical(Math.exp(Math.log(f.from.radius)*(1-k)+Math.log(f.goal.radius)*k),f.from.phi+(f.goal.phi-f.from.phi)*k,f.from.theta+f.turn*k)
      controls.target.lerpVectors(f.a,f.b,k);camera.position.setFromSpherical(s).add(controls.target)
      if(f.t>=1)flight=null
      ask()
    }
    controls.update()
    paint()
  }
  function paint(){
    const t=controls.target;t.x=Math.max(-900,Math.min(900,t.x));t.z=Math.max(-900,Math.min(900,t.z))
    const low=Math.max(ground(camera.position.x,camera.position.z),castle.sea?.y??-1e9)+1.7;if(camera.position.y<low)camera.position.y=low
    const far=camera.position.distanceTo(t);camera.near=Math.max(.3,Math.min(8,far*.03));camera.updateProjectionMatrix();camera.lookAt(t)
    // From behind the cut there is nothing to fill.
    if(section)cutting.visible=clip.distanceToPoint(camera.position)<0
    if(dirty){survey();renderer.shadowMap.needsUpdate=true;dirty=false}
    renderer.render(scene,camera);onMove?.()
  }
  function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,small?1.75:2));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();ask()}
  const watch=new ResizeObserver(resize);watch.observe(host);resize()
  shown();look(castle.home,true)
  const spot=new T.Vector3()
  return {
    canvas,castle,look,setYear,setCut,select,names,setSun,ask,paint,get chosen(){return chosen},get triangles(){return renderer.info.render.triangles},
    /** Where a place is on the picture, or null behind the eye. */
    place(p){spot.set(...p).project(camera);return spot.z>1?null:[(spot.x+1)/2*host.clientWidth,(1-spot.y)/2*host.clientHeight,camera.position.distanceTo(new T.Vector3(...p))]},
    zoom(by){const v=camera.position.clone().sub(controls.target);v.setLength(Math.max(controls.minDistance,Math.min(controls.maxDistance,v.length()*by)));camera.position.copy(controls.target).add(v);controls.update();ask()},
    state:()=>[camera.position.toArray(),controls.target.toArray()],
    restore([p,t]){flight=null;camera.position.fromArray(p);controls.target.fromArray(t);controls.update();ask()},
    /** Only the castle above the height `foot`, without land and sky, for its picture on the map. */
    bare(foot){
      paint();field_.visible=dome.visible=false;if(field_.userData.sea)field_.userData.sea.visible=false;scene.fog=null;renderer.setClearColor(0,0)
      for(const m of meshes)if(m.userData.loose===true)m.visible=false
      stone.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-foot)];stone.side=T.DoubleSide;stone.needsUpdate=true
      renderer.render(scene,camera)
    },
    /** What scripts/castleTable/table.js needs to set the castle on a table, for its picture in the museum. */
    parts:()=>({scene,camera,renderer,ground,solid:[stone,inner,earth,...field_.userData.sea?[field_.userData.sea.material]:[]],dome,water:castle.sea?.y??-1e9}),
    /** Stops drawing while the page is hidden. */
    show(on){seen=on;if(on)ask()},
    dispose(){seen=false;cancelAnimationFrame(asked);watch.disconnect();controls.dispose();heights.dispose();sun.shadow.map?.dispose();for(const x of keep)x.dispose();for(const m of [...lit.children])m.geometry.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
