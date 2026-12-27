import * as T from 'three'
import {common} from './seaLight.js'

// Smoke, flashes, splashes and fire. A puff is written once when it starts; the shader moves and ages it.
// Steam moves on sideways as it began, with the wind that the model feels. What follows its point is soot, .45 for smoke that is all black.
// What follows the point of a kind is its glow: puff.dark+glow(.3) is smoke that a fire lights from below while it is young.
export const puff={smoke:0,flash:1,splash:2,fire:3,dark:4,ember:5,dust:6,steam:7}

export const glow=k=>Math.min(.45,k)
/** Splinters and torn canvas fly like embers, but do not shine. */
export const chip=puff.ember-.4

/** solid: the scene stands on a light page, on which a flash that only adds light would be white. Its clouds are thicker and swell at once. */
export function seaSmoke(scene,light,most,solid=false){
  const g=new T.InstancedBufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
  g.setIndex([0,1,2,0,2,3])
  const data=['iFrom','iMove','iForm'].map(name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(most*4),4).setUsage(T.DynamicDrawUsage)
    g.setAttribute(name,a)
    return a
  })
  g.instanceCount=most
  const [from,move,form]=data
  const material=new T.ShaderMaterial({uniforms:{...light.uniforms},transparent:true,depthWrite:false,premultipliedAlpha:true,
    blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:`
attribute vec4 iFrom,iMove,iForm;
varying vec2 vAt;varying vec3 vWorld;varying float vAge,vSeed,vFade,vGlow;flat varying int vKind;
${common}
void main(){
  float s=uTime-iFrom.w,age=s/max(iMove.w,.001);
  float which=floor(iForm.x+.5);vKind=int(which);vGlow=iForm.x-which;vSeed=iForm.w;vAge=age;
  if(age<0.||age>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  bool falls=vKind==2||vKind==5;
  vec3 p=iFrom.xyz+(falls?iMove.xyz*s-vec3(0.,4.9*s*s,0.):iMove.xyz*(1.-exp(-1.9*s))/1.9);
  float drift=falls||vKind==1?.0:1.;
  if(vKind==7){drift=0.;p.xz=iFrom.xz+iMove.xz*s;p.y+=s*iForm.z*.16;}
  p.xz+=uWind*s*(1.5+.7*fract(vSeed*7.3))*drift;
  if(vKind==0)p.y+=s*.16;
  if(vKind==4)p.y+=s*2.6;
  if(vKind==3)p.y+=s*4.;
  float size=mix(iForm.y,iForm.z,vKind==1?sqrt(age):${solid?'mix(1.-exp(-3.2*s),age,.3)':'1.-pow(1.-age,2.2)'});
  if(vKind==0||vKind==4||vKind==6)p.y=max(p.y,size*.5);
  if(vKind==2&&p.y<-1.){gl_Position=vec4(2.,2.,2.,1.);return;}
  float a=vSeed*6.283+(vKind==0?s*.03*(fract(vSeed*3.7)-.5):0.),c=cos(a),d=sin(a);
  if(vKind==2||vKind==3){c=1.;d=0.;}
  vAt=position.xy;
  vec2 q=vec2(c*vAt.x-d*vAt.y,d*vAt.x+c*vAt.y)*size;
  // Columns of water and tongues of flame stand up.
  if(vKind==2)q*=vec2(.72,1.3);
  if(vKind==3)q*=vec2(.8,1.35);
  vec4 mv=viewMatrix*vec4(p,1.);
  vFade=clamp((-mv.z-size*.35)/(size*.9+4.),0.,1.);
  mv.xy+=q;
  vWorld=p;
  gl_Position=projectionMatrix*mv;
}`,
    fragmentShader:`
varying vec2 vAt;varying vec3 vWorld;varying float vAge,vSeed,vFade,vGlow;flat varying int vKind;
${common}
void main(){
  float r=length(vAt);
  if(r>1.)discard;
  vec4 n=texture2D(uNoise,vAt*.11+vec2(vSeed,vSeed*1.7)+vAge*.02);
  vec4 m=texture2D(uNoise,vAt*.27+vec2(vSeed*2.3,vSeed*.6)-vAge*.03);
  // Smoke frays into wisps as it grows old.
  float body=smoothstep(1.,.3,r+(n.z-.5)*.8+(m.w-.5)*(.35+.45*vAge))*smoothstep(1.,.72,r);
  // cover hides what lies behind; fire hides less than it shines.
  vec3 c;float a,cover=1.;
  if(vKind==1){
    float core=smoothstep(.75,0.,r+(m.w-.5)*.7);
    a=pow(1.-vAge,1.5)*(core+.22*pow(1.-r,2.))*vFade;
    c=${solid?'mix(vec3(1.5,.24,.015),vec3(4.2,1.9,.36),smoothstep(.05,.8,a));cover=1.':'vec3(5.,2.4,.7);cover=.4'};
  }else if(vKind==3){
    // A flame narrows towards its tip and is torn upwards.
    vec4 torn=texture2D(uNoise,vec2(vAt.x*.2+vSeed*3.1,vAt.y*.09+vSeed-uTime*.16));
    float up=vAt.y*.5+.5,f=smoothstep(.75,.2,abs(vAt.x)/(1.02-.75*up)+(torn.z-.5)*1.5+(torn.w-.5)*.7)*smoothstep(1.,.6,r);
    f*=(1.-vAge)*smoothstep(0.,.12,vAge)*vFade;
    a=f*${solid?'1.':'.75'};cover=${solid?'.92':'.55'};c=mix(vec3(1.7,.2,.012),vec3(4.2,1.9,.38),smoothstep(.25,1.05,f*.7+(.6-up)*.7+(m.z-.5)*.8));
  }else if(vKind==5){
    a=smoothstep(1.,.3,r);
    c=vGlow<-.1?vec3(.12,.085,.055)*(uSunColour*.25+uHorizon*.6):vec3(1.6,.55,.12)*(1.-vAge)+.02;
  }else{
    // A round, lumpy shape gives the puff a sunlit and a shaded side.
    float seed=vSeed*6.283;
    vec2 e=vec2(cos(seed)*vAt.x-sin(seed)*vAt.y,sin(seed)*vAt.x+cos(seed)*vAt.y)*(vKind==2?0.:1.)+(m.xy-.5)*.9+(n.xy-.5)*.9;
    vec3 sun=normalize((viewMatrix*vec4(uSun,0.)).xyz);
    float lit=.5+.5*dot(normalize(vec3(e,.75)),sun);
    c=(vKind==7?mix(vec3(.93,.94,.95),vec3(.085,.08,.075),clamp(vGlow/.45,0.,1.)):vKind==4?vec3(.07,.06,.055):vKind==6?vec3(.5,.41,.29):vKind==2?vec3(.85):vec3(.6,.585,.55))*(uSunColour*(.1+.46*lit*lit)*mix(.72,1.12,smoothstep(.25,.75,n.z*.6+m.z*.4))+uZenith*.35+uHorizon*.42);
    // The light of a fire reaches the foot of a cloud, not its top.
    float lift=max(vWorld.y,0.)/(uFlashAt.z*.4+4.);c+=flashAt(vWorld)*vec3(1.,.42,.12)*.6/(1.+lift*lift);
    if(vGlow>.02&&vKind!=7)c=mix(c,vec3(1.5,.5,.1),clamp(vGlow*1.6*pow(max(0.,1.-vAge*7.),2.)*smoothstep(.35,.7,m.z*.6+n.z*.4),0.,1.));
    a=body*(vKind==2?smoothstep(1.,.5,vAge)*.8:smoothstep(0.,.03,vAge)*pow(1.-vAge,1.1)*(vKind==4?.9:vKind==6?.42:${solid?'.95':'.8'}))*vFade;
    if(vKind==7){c*=mix(.5,1.,smoothstep(.25,.95,lit));a=min(1.,a*1.45)*(1.-vAge*.35);}
    c=inHaze(c,vWorld);
  }
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*a,a*cover);
}`})
  const mesh=new T.Mesh(g,material)
  mesh.frustumCulled=false
  mesh.renderOrder=5
  scene.add(mesh)
  let next=0,low=most,high=0
  return {
    clear(){move.array.fill(0);from.array.fill(-1e6);low=0;high=most-1},
    puff(kind,[x,y,z],[vx,vy,vz],birth,life,small,big,seed=Math.random()){
      from.setXYZW(next,x,y,z,birth);move.setXYZW(next,vx,vy,vz,life);form.setXYZW(next,kind,small,big,seed)
      low=Math.min(low,next);high=Math.max(high,next)
      next=(next+1)%most
    },
    flush(){
      if(high<low)return
      for(const a of data){a.clearUpdateRanges();a.addUpdateRange(low*4,(high-low+1)*4);a.needsUpdate=true}
      low=most;high=-1
    },
    dispose(){g.dispose();material.dispose()}
  }
}
