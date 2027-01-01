import * as T from 'three'
import {common,clouds,finish} from '../seaLight.js'
import {shotDelay} from '../firing.js'

// The surfaces of the ship one walks on: planks, painted plates, glass, ropes. All places are those of the ship herself, which moves as a whole.

/** A tile with what makes a surface look worn: soft patches, cells of foam, fine grain, streaks. It repeats without a seam. */
export function fineTile(renderer,size=1024){
  const target=new T.WebGLRenderTarget(size,size,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,depthBuffer:false,anisotropy:8})
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 vAt;void main(){vAt=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vAt;
vec2 dice(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
float soft(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  #define D(a,b) dice(mod(i+vec2(a,b),n)).x
  return mix(mix(D(0.,0.),D(1.,0.),f.x),mix(D(0.,1.),D(1.,1.),f.x),f.y);}
float cloud(vec2 p,float n,int k){float s=0.,a=.5,t=0.;for(int i=0;i<k;i++){s+=a*soft(p*n,n);t+=a;a*=.55;n*=2.;}return s/t;}
vec2 cells(vec2 p,float n){p*=n;vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=dice(mod(i+g,n)+.37);float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
void main(){
  vec2 w=vAt+.03*vec2(cloud(vAt,6.,4),cloud(vAt+.31,6.,4));
  // Foam: threads between bubbles of several sizes
  float lace=0.;for(int i=0;i<3;i++){float n=i==0?9.:i==1?21.:47.;vec2 c=cells(w+float(i)*.17,n);lace=max(lace*.96,(1.-smoothstep(.0,i==0?.16:.24,c.y-c.x))*(i==0?1.:i==1?.85:.66));}
  gl_FragColor=vec4(cloud(vAt,8.,6),lace,cloud(vAt+.53,96.,3),cloud(vec2(vAt.x,vAt.y),24.,5));
}`}))
  const scene=new T.Scene();scene.add(quad);const was=renderer.getRenderTarget();renderer.setRenderTarget(target);renderer.render(scene,new T.Camera());renderer.setRenderTarget(was)
  quad.geometry.dispose();quad.material.dispose();return target
}

const LAMPS=6
/** What the light of the ship needs besides src/seaLight.js. */
export const shipLight=()=>({
  uSunB:{value:new T.Vector3(0,1,0)},uOpen:{value:null},uOpenFrom:{value:new T.Vector3()},uOpenSize:{value:new T.Vector3(1,1,1)},uFine:{value:null},
  uNearMap:{value:null},uNearFrom:{value:new T.Matrix4()},uFarMap:{value:null},uFarFrom:{value:new T.Matrix4()},uPixel:{value:.001},uWet:{value:0},uNight:{value:0},
  uLamp:{value:Array.from({length:LAMPS},()=>new T.Vector4(0,-99,0,0))},uShot:{value:new T.Vector4(-1,0,0,0)},uAim:{value:new T.Vector2(0,0)}
})
// Turrets turn to their bearing, and the barrels run back when they fire, as in src/steelShip.js.
const turned=`attribute vec4 aMount;uniform vec4 uShot;uniform vec2 uAim;
${shotDelay.replace('uniform vec4 uShot;','')}
void mounted(inout vec3 p,inout vec3 n){
  if(aMount.z>=8.)return;
  int kick=int(aMount.w*.1);
  if(kick>0){float s=uShot.x-shotDelay(vec3(aMount.x,0.,0.),uShot)-(kick>=500?uShot.y:0.);p.x-=float(kick>=500?kick-500:kick)*.01*smoothstep(0.,.08,s)*(1.-smoothstep(.16,1.5,s));}
  float want=mod(uAim.x-aMount.z+9.42478,6.28319)-3.14159,reach=mod(aMount.w,10.),heavy=step(500.,float(kick))<.5&&kick>0?1.:0.;
  float a=aMount.z+clamp(want,-reach,reach)*(1.-smoothstep(reach+.1,reach+.5,abs(want)))*uAim.y,c=cos(a),s=sin(a);
  p.xz-=aMount.xy;p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z)+aMount.xy;n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z);
}`
export const lighting=(phone)=>`
precision highp sampler3D;precision highp sampler2DShadow;
uniform vec3 uSunB,uOpenFrom,uOpenSize;uniform sampler3D uOpen;uniform sampler2D uFine;
uniform sampler2DShadow uNearMap,uFarMap;uniform mat4 uNearFrom,uFarFrom;
uniform float uWet,uNight;uniform vec4 uLamp[${LAMPS}];
float shadeIn(sampler2DShadow map,vec3 p,float r){
  vec2 px=r/vec2(textureSize(map,0));float s=0.;
  ${phone?'for(int i=0;i<4;i++)s+=texture(map,vec3(p.xy+(vec2(float(i&1),float(i>>1))-.5)*px,p.z));return s*.25;'
    :'for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(map,vec3(p.xy+vec2(x,y)*px,p.z));return s/9.;'}
}
/** How much sun reaches a place of the ship. */
float sunAt(vec3 body,vec3 n){
  vec3 q=body+n*.035;vec4 p=uNearFrom*vec4(q,1.);vec2 e=abs(p.xy-.5);float edge=smoothstep(.42,.49,max(e.x,e.y));
  float near=1.,far=1.;
  if(edge<1.)near=shadeIn(uNearMap,p.xyz-vec3(0.,0.,.0004),1.);
  if(edge>0.){vec4 f=uFarFrom*vec4(body+n*.1,1.);if(all(lessThan(abs(f.xyz-.5),vec3(.498))))far=shadeIn(uFarMap,f.xyz-vec3(0.,0.,.0006),.9);}
  return mix(near,far,edge);
}
/** How much of the sky a place sees, by the way its surface looks. */
// Where the part stands when the guns look ahead: the map of the sky knows them only so.
vec3 rest;
float openAt(vec3 body,vec3 n){
  vec3 q=(body+n*.42-uOpenFrom)/uOpenSize;vec4 a=texture(uOpen,clamp(q.xyz,0.,1.));if(q.y>.99)return 1.;
  float up=max(n.y,0.)+.12,wx=abs(n.x)*.9,wz=abs(n.z)*.9;
  return (dot(a,vec4(.25))*up+(n.x>0.?a.x:a.y)*wx+(n.z>0.?a.z:a.w)*wz)/(up+wx+wz);
}
/** Light on a surface: colour, normal, how rough it is, whether it is bare metal. world: the same place at sea. */
vec3 lightOn(vec3 body,vec3 world,vec3 flat_,vec3 n,vec3 view,vec3 c,float rough,float metal,mat3 turnB){
  float sun=max(dot(n,uSunB),0.)*step(0.,dot(flat_,uSunB)),lit=sun>0.?sunAt(body,flat_)*open(world):0.,seen=openAt(rest,flat_);seen=.27+.73*seen*(.6+.4*seen);
  vec3 f0=mix(vec3(.04),c,metal),base=c*(1.-metal);
  // Sky above, sea below, and the sun that the deck throws back against the walls
  vec3 ambient=mix(uHorizon*vec3(.2,.24,.25)+uZenith*.05,uZenith*.5+uHorizon*.46,n.y*.5+.5)*seen;
  ambient*=1.3;ambient+=uSunColour*max(uSunB.y,0.)*(.5-.5*n.y)*.1*(.25+.75*seen)*(1.-.8*smoothstep(.5,1.,uCloud));
  vec3 colour=base*(uSunColour*sun*lit+ambient);
  vec3 h=normalize(view+uSunB);float nv=max(dot(n,view),.02),nh=max(dot(n,h),0.),a=rough*rough,a2=a*a,d=a2/(3.1416*pow(nh*nh*(a2-1.)+1.,2.)),k=a*.5+.03,g=.25/((sun*(1.-k)+k)*(nv*(1.-k)+k));
  vec3 fr=f0+(1.-f0)*pow(1.-max(dot(h,view),0.),5.);colour+=uSunColour*fr*min(d*g*sun,24.)*lit*.8;
  vec3 r=turnB*reflect(-view,n);vec3 env=mix(skyColour(vec3(r.x,abs(r.y),r.z)),uHorizon*.25,smoothstep(.1,-.25,r.y));
  colour+=env*(f0+(max(vec3(1.-rough),f0)-f0)*pow(1.-nv,5.))*seen*(1.-.55*rough);
  for(int i=0;i<${LAMPS};i++){vec4 l=uLamp[i];if(l.w<=0.)continue;vec3 to=l.xyz-body;float q=dot(to,to);colour+=base*vec3(.22,.42,1.)*l.w*max(dot(n,to)/sqrt(q)*.7+.3,0.)/(.35+q*1.9);}
  return colour+base*flashAt(world)*vec3(1.4,.8,.36)*(.4+.6*max(dot(n,normalize(vec3(uFlashAt.x,14.,uFlashAt.y)-world)),0.));
}`

/** The ship. phone: fewer touches of the shadow map. */
export function shipMaterial(light,own,{phone,men=false}){
  return new T.ShaderMaterial({side:T.DoubleSide,defines:men?{MEN:1}:{},uniforms:{...light.uniforms,...own},
    vertexShader:`
attribute vec3 aColour;attribute float aKind;
#ifdef MEN
attribute vec4 iMan;uniform float uTime;
#endif
varying vec3 vWorld,vN,vColour,vBody,vRest;varying vec2 vUv2;flat varying int vKind;varying vec3 vEyeB;
#ifndef MEN
${turned}
#endif
void main(){vec3 p=position,n=normal;
  #ifdef MEN
  // He shifts his weight now and then, and breathes.
  float t=uTime*.5+iMan.x*3.,lean=.012*sin(t)*p.y;p.z+=lean;p.x+=.006*sin(t*1.7)*p.y;float a=iMan.w+.12*sin(t*.37)*smoothstep(1.,1.7,p.y),c=cos(a),s=sin(a);
  p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+iMan.xyz;n=vec3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);
  #else
  mounted(p,n);
  #endif
  vBody=p;vN=n;vColour=aColour;
  #ifdef MEN
  vRest=p;
  #else
  vRest=position;
  #endif

  #ifdef MEN
  vUv2=vec2(0.);
  #else
  vUv2=uv;
  #endif
  
  #ifdef MEN
  vKind=5;
  #else
  vKind=int(aKind+.5);
  #endif
  vWorld=(modelMatrix*vec4(p,1.)).xyz;vEyeB=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`
varying vec3 vWorld,vN,vColour,vBody,vRest,vEyeB;varying vec2 vUv2;flat varying int vKind;uniform mat4 modelMatrix;
${common}${clouds}${lighting(phone)}
float line(float x,float half_,float w){return 1.-smoothstep(half_,half_+w,abs(x));}
float roll(float v){return fract(sin(v*91.17)*4375.85);}
// How a groove or a weld bends the light, along one axis
float bend(float x,float half_){return clamp(x/half_,-1.,1.)*step(abs(x),half_);}
void main(){
  rest=vRest;vec3 c=vColour,n=normalize(vN),view=normalize(vEyeB-vBody);if(!gl_FrontFacing)n=-n;if(dot(n,view)<0.&&vKind!=1)n=normalize(n-view*dot(n,view)*1.02);
  vec3 flat_=n,an=abs(n);float far=length(vEyeB-vBody),rough=.62,metal=0.;int kind=vKind;
  // The surface laid flat: along the ship or the wall, and upwards
  vec2 q=an.y>.7?vBody.xz:an.x>an.z?vBody.zy:vBody.xy;vec3 U=an.y>.7?vec3(1.,0.,0.):an.x>an.z?vec3(0.,0.,1.):vec3(1.,0.,0.),V=an.y>.7?vec3(0.,0.,1.):vec3(0.,1.,0.);
  vec2 w=max(fwidth(q),vec2(.0004));float px=max(w.x,w.y);
  vec4 soft=texture2D(uFine,q*.043),fine=texture2D(uFine,q*.37);vec2 tilt=vec2(0.);float wet=uWet*smoothstep(.1,.6,n.y)*smoothstep(.15,.6,openAt(rest,vec3(0.,1.,0.)));
  bool wood=kind==2&&c.r>c.b*1.5;
  if(wood){
    // Planks of teak, 13 cm broad, laid along the ship, with pitch between them
    const float B=.13;float row=floor(q.y/B),z=(fract(q.y/B)-.5)*B,s=roll(row),length_=6.2+1.6*roll(row+7.),x=q.x+s*length_*3.,plank=floor(x/length_)+row*13.,u=(fract(x/length_)-.5)*length_;
    float seam=line(abs(z)-B*.5,.0035,w.y)*min(1.,.008/w.y),butt=line(abs(u)-length_*.5,.003,w.x)*min(1.,.008/w.x),gap=max(seam,butt);
    vec4 grain=texture2D(uFine,vec2(q.x*.11+roll(plank)*7.,q.y*2.1+roll(plank+3.))),broad=texture2D(uFine,q*.011);
    c=mix(vec3(.335,.275,.195),vec3(.25,.215,.17),roll(plank+1.))*(.8+.42*grain.x)*(.84+.34*broad.x);
    c*=1.-.3*smoothstep(.52,.75,grain.w)*smoothstep(.02,.004,px);
    // Plugs over the bolts at the ends of the planks
    vec2 bolt=vec2(abs(abs(u)-length_*.5+.07),abs(abs(z)-.03));float plug=1.-smoothstep(.0085,.0095+px,length(bolt));c=mix(c,c*.62,plug*smoothstep(.012,.003,px));
    c=mix(c,vec3(.018,.017,.016),gap*.93);
    tilt.y+=bend(abs(z)-B*.5,.012)*sign(z)*.5*smoothstep(.02,.004,px);tilt+=(grain.xw-.5)*.1*smoothstep(.03,.004,px);
    rough=.82;
    float stain=smoothstep(.56,.72,texture2D(uFine,q*.06+.4).x);c*=1.-.16*stain;
    // Water stands in the seams longest.
    float film=wet*(.55+.45*smoothstep(.35,.65,soft.x+.5*gap));c*=1.-.48*film;rough=mix(rough,.2,film*.9);tilt*=1.-.6*film;
  }else if(kind==0||kind==2||kind==1){
    vec2 plate=kind==1?vec2(7.3,2.1):an.y>.7?vec2(5.4,1.9):vec2(3.6,2.35);float row=floor(q.y/plate.y),shift=roll(row+floor(vBody.y*.3))*plate.x;vec2 g=vec2(fract((q.x+shift)/plate.x)-.5,fract(q.y/plate.y)-.5)*plate,d=plate*.5-abs(g);
    float fade=smoothstep(.05,.008,px);
    if(far<90.){
      // Plates that the heat of the welding has drawn a little, and the beads between them
      float bead=.011;tilt+=vec2(bend(d.x-bead,bead)*sign(g.x),bend(d.y-bead,bead)*sign(g.y))*.55*fade*(kind==1?.6:1.);
      float groove=max(line(d.x,.004,w.x)*min(1.,.01/w.x),line(d.y,.004,w.y)*min(1.,.01/w.y));c*=1.-.2*groove;
      tilt+=(soft.xw-.5)*.085+(fine.xw-.5)*.05*fade;
    }
    c*=(.72+.28*soft.x)*(.95+.1*fine.z);
    if(an.y<.7){
      // Rust and salt run down from the seams and the edges.
      float streak=texture2D(uFine,vec2(q.x*.9,q.y*.05)).w*texture2D(uFine,vec2(q.x*.31,q.y*.021)+.3).x;
      c=mix(c,vec3(.135,.062,.03),smoothstep(.36,.5,streak)*.42*(kind==1?1.:.55));c=mix(c,vec3(.42,.43,.42),smoothstep(.34,.46,texture2D(uFine,vec2(q.x*.6+.5,q.y*.03)).x*texture2D(uFine,vec2(q.x*.23,q.y*.03)).w)*.1);
    }else{float trodden=smoothstep(.4,.7,soft.w);c=mix(c,c*1.35+.012,trodden*.35);if(kind==2){tilt+=(texture2D(uFine,q*2.3).xz-.5)*.22*smoothstep(.012,.002,px);rough=.78;}c*=1.-.35*wet;rough=mix(rough,.16,wet*(.45+.55*smoothstep(.35,.6,soft.x)));}
    if(kind==1){
      float pitch=3.4,x=(floor(vUv2.x/pitch)+.5)*pitch,f=vUv2.x/251.05;
      for(int i=0;i<2;i++){float y=i==0?4.35:2.05;if(f>.1&&f<.9){vec2 p=vUv2-vec2(x,y);float r=length(p),e=px*.6;c=mix(c,c*(1.12+.5*p.y/.15),1.-smoothstep(.2-e,.2+e,r));float pane=1.-smoothstep(.145-e,.145+e,r);c=mix(c,vec3(.012,.018,.022),pane);rough=mix(rough,.1,pane);}}
      c=mix(c,vec3(.02,.021,.022),1.-smoothstep(.75,.8+w.y,vUv2.y));c=mix(c,vec3(.15,.032,.024),1.-smoothstep(-.9,-.86,vUv2.y));float splash=1.-smoothstep(.8,3.+soft.x*2.,vUv2.y);c*=1.-.35*splash;rough=mix(rough,.2,splash);
    }
  }else if(kind==3){
    vec2 r=max(fwidth(vUv2),vec2(.002));float a=abs(fract(vUv2.x/1.15)-.5)*1.15,pane=clamp((.42-a)/r.x+.5,0.,1.)*clamp((vUv2.y-1.25)/r.y+.5,0.,1.)*clamp((2.05-vUv2.y)/r.y+.5,0.,1.)*step(an.y,.5),frame=clamp((.48-a)/r.x+.5,0.,1.)*clamp((vUv2.y-1.19)/r.y+.5,0.,1.)*clamp((2.11-vUv2.y)/r.y+.5,0.,1.)*step(an.y,.5);
    c*=(.86+.3*soft.x);c=mix(c,c*.55,frame);c=mix(c,vec3(.01,.014,.016),pane);rough=mix(rough,.06,pane);tilt+=(fine.xw-.5)*.02;
  }else if(kind==7){rough=.05;tilt+=(fine.xw-.5)*.02;}
  else if(kind==4){metal=.75;rough=.34+.25*fine.x;c=c*(.8+.5*fine.w)+.015;tilt+=(fine.xw-.5)*.06;}
  else{c*=.84+.32*fine.x;rough=.88;tilt+=(fine.xw-.5)*.16*smoothstep(.03,.004,px);if(n.y>.5){c*=1.-.3*wet;}}
  n=normalize(n+U*tilt.x+V*tilt.y);
  // Dirt gathers where the sky hardly reaches.
  float nook=openAt(rest,flat_);c*=mix(.72,1.,smoothstep(.1,.55,nook));
  vec3 colour=lightOn(vBody,vWorld,flat_,n,view,c,rough,metal,mat3(modelMatrix));
  gl_FragColor=vec4(inHaze(colour,vWorld),1.);
  ${finish}
}`})
}

/** The ship and her ropes as the sun sees them, for the shadows. uFrom: the matrix of the sun. */
export const castMaterial=(own,from,men)=>new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uShot:own.uShot,uAim:own.uAim,uFrom:from},vertexShader:`uniform mat4 uFrom;${men?'attribute vec4 iMan;void main(){vec3 p=position;float c=cos(iMan.w),s=sin(iMan.w);p=vec3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+iMan.xyz;':turned+'void main(){vec3 p=position,n=normal;mounted(p,n);'}gl_Position=uFrom*vec4(p,1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})

// A rope is a thin tube. It is never drawn thinner than a point of the screen, far away it covers only a part of that.
const ropeAt=`attribute vec3 iA,iB;attribute vec3 iColour;
vec3 along(out vec3 n,float r){vec3 d=iB-iA;float l=length(d);d/=max(l,1e-5);vec3 s=normalize(cross(d,abs(d.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),t=cross(d,s);n=s*position.x+t*position.y;return iA+d*l*position.z+n*r;}`
export function ropesOf(ends,colours,light,own,{phone}){
  const g=new T.InstancedBufferGeometry(),at=[],index=[];for(let k=0;k<2;k++)for(let i=0;i<5;i++){const a=i/5*Math.PI*2;at.push(Math.cos(a),Math.sin(a),k)}
  for(let i=0;i<5;i++){const j=(i+1)%5;index.push(i,j,i+5,j,j+5,i+5)}
  g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index)
  const both=new T.InstancedInterleavedBuffer(ends,6),tint=new T.InstancedInterleavedBuffer(colours,6)
  g.setAttribute('iA',new T.InterleavedBufferAttribute(both,3,0));g.setAttribute('iB',new T.InterleavedBufferAttribute(both,3,3));g.setAttribute('iColour',new T.InterleavedBufferAttribute(tint,3,0,true));g.instanceCount=ends.length/6
  const material=new T.ShaderMaterial({alphaToCoverage:true,uniforms:{...light.uniforms,...own},vertexShader:`uniform float uPixel;varying vec3 vWorld,vN,vBody,vColour,vEyeB;varying float vThick;${ropeAt}
void main(){const float R=.0105;vec3 n,p=along(n,0.);float far=length((modelViewMatrix*vec4(p,1.)).xyz),r=max(R,far*uPixel*.6);vThick=clamp(R/r,.12,1.);p+=n*r;vN=n;vBody=p;vColour=iColour;vEyeB=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vWorld=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 vWorld,vN,vBody,vColour,vEyeB;varying float vThick;uniform mat4 modelMatrix;${common}${clouds}${lighting(phone)}
void main(){rest=vBody;vec3 n=normalize(vN);gl_FragColor=vec4(inHaze(lightOn(vBody,vWorld,n,n,normalize(vEyeB-vBody),vColour,.5,0.,mat3(modelMatrix)),vWorld),vThick);${finish}}`})
  const mesh=new T.Mesh(g,material);mesh.frustumCulled=false
  const cast=from=>new T.ShaderMaterial({uniforms:{uFrom:from},vertexShader:`uniform mat4 uFrom;${ropeAt}void main(){vec3 n;gl_Position=uFrom*vec4(along(n,.014),1.);}`,fragmentShader:'void main(){gl_FragColor=vec4(1.);}'})
  return {mesh,cast}
}
