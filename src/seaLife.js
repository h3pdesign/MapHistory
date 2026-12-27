import * as T from 'three'
import {common,shade,finish} from './seaLight.js'

// Small things that make the sea a place: gulls near a coast, and spars, planks and casks where ships were wrecked.
// Both are invented. The graphics card moves them, so they cost next to nothing.

const lit='c*=uSunColour*(.2+.5*abs(dot(n,uSun)))+uHorizon*.45+uZenith*.25;'

/** Gulls that circle round a place. */
export function gulls(scene,light,many){
  // Two wings of two parts and a body, 1.3 m across
  const g=new T.InstancedBufferGeometry(),wing=s=>[[.16,0,0],[-.14,0,0],[.1,.0,.32*s],[-.16,0,.3*s],[-.1,0,.68*s]]
  g.setAttribute('position',new T.Float32BufferAttribute([...wing(1),...wing(-1),[.3,0,0],[-.32,.02,.06],[-.32,.02,-.06],[-.05,-.07,0]].flat(),3))
  g.setIndex([0,1,2,1,3,2,2,3,4,5,6,7,6,8,7,7,8,9,10,11,12,10,13,11,10,12,13])
  g.setAttribute('iSeed',new T.InstancedBufferAttribute(Float32Array.from({length:many*4},()=>Math.random()),4))
  const at={value:new T.Vector4()}
  const mesh=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...light.uniforms,uFlock:at},
    vertexShader:`attribute vec4 iSeed;uniform vec4 uFlock;varying vec3 vWorld,vN;varying float vTip;
${common}
void main(){
  float r=(22.+130.*iSeed.y)*uFlock.w,way=iSeed.w>.5?1.:-1.,a=iSeed.x*6.283+way*uTime*8.5/r+.5*sin(uTime*.21+iSeed.z*9.);
  vec3 p=vec3(uFlock.x+cos(a)*r,10.+42.*iSeed.z+4.*sin(uTime*.37+iSeed.x*20.),uFlock.z+sin(a)*r*.8);
  vec3 ahead=vec3(-sin(a)*way,0.,cos(a)*way),side=vec3(ahead.z,0.,-ahead.x)*way;
  // They beat for a while, then they glide.
  float beat=smoothstep(-.1,.5,sin(uTime*.45+iSeed.x*40.)),flap=sin(uTime*(8.+3.*iSeed.y)+iSeed.z*30.)*.55*beat+.14,span=abs(position.z);
  float lean=.35*way;
  vec3 q=position;q.y+=span*sin(flap)-max(span-.3,0.)*flap*.7;q.y+=q.z*lean;
  vWorld=p+ahead*q.x*1.15+side*q.z*1.15+vec3(0.,q.y*1.15,0.);
  vN=normalize(vec3(0.,1.,0.)-side*sign(position.z)*flap*.7);vTip=span;
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`,
    fragmentShader:`varying vec3 vWorld,vN;varying float vTip;
${common}
void main(){
  vec3 n=normalize(vN),c=mix(vec3(.72,.73,.72),vec3(.1,.1,.11),smoothstep(.52,.62,vTip));
  ${lit}
  gl_FragColor=vec4(inHaze(c,vWorld),1.);
  ${finish}
}`}))
  g.instanceCount=many
  mesh.frustumCulled=false
  scene.add(mesh)
  let placed=false
  return {
    /** Where they circle, and how much the noise has driven them apart. */
    set(shown,x,z,wide,dt){
      mesh.visible=shown
      if(!shown){placed=false;return}
      const k=placed?1-Math.exp(-dt*.25):1,v=at.value
      if(Math.hypot(v.x-x,v.z-z)>900)v.set(x,0,z,wide)
      else v.set(v.x+(x-v.x)*k,0,v.z+(z-v.z)*k,v.w+(wide-v.w)*k)
      placed=true
    },
    dispose(){g.dispose();mesh.material.dispose()}
  }
}

/** Wreckage. sites: {at: phase it starts, until, x, z, many, wide, steel}. It drifts a little and rides on the waves. */
export function wreckage(scene,light,sites){
  const all=sites.flatMap((s,i)=>Array.from({length:s.many},()=>[s,i]))
  if(!all.length)return null
  const g=new T.InstancedBufferGeometry(),box=new T.BoxGeometry(1,1,1),place=new Float32Array(all.length*4),form=new Float32Array(all.length*4),span=new Float32Array(all.length*2)
  g.setAttribute('position',box.attributes.position);g.setAttribute('normal',box.attributes.normal);g.setIndex(box.index)
  all.forEach(([s],i)=>{
    const a=Math.random()*6.283,r=Math.sqrt(Math.random())*s.wide,kind=Math.random(),spar=!s.steel&&kind<.22
    place.set([s.x+Math.cos(a)*r,s.z+Math.sin(a)*r,Math.random()*6.283,Math.random()],i*4)
    form.set(spar?[7+Math.random()*9,.38,.38,0]:kind<.8?[1.2+Math.random()*2.6,.14,.3+Math.random()*.5,1]:[1.1,.7,.7,2],i*4)
    span.set([s.at+Math.random()*(s.over??.05),s.until??1e9],i*2)
  })
  for(const [name,data,size] of [['iPlace',place,4],['iForm',form,4],['iSpan',span,2]])g.setAttribute(name,new T.InstancedBufferAttribute(data,size))
  const now={value:0}
  const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...light.uniforms,uNow:now},
    vertexShader:`attribute vec4 iPlace,iForm;attribute vec2 iSpan;uniform float uNow;varying vec3 vWorld,vN,vC;
${common}
void main(){
  float age=uNow-iSpan.x;
  if(age<0.||uNow>=iSpan.y){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec2 at=iPlace.xy+uWind*age*(20.+30.*iPlace.w),slope=vec2(0.);float h=0.;
  for(int i=0;i<4;i++){vec4 w=uWave[i];float q=dot(w.xy,at)*w.z-sqrt(9.81*w.z)*uTime;h+=w.w*uSwell*sin(q);slope+=w.xy*w.w*uSwell*w.z*cos(q);}
  float a=iPlace.z+.2*sin(uTime*.13+iPlace.w*20.),c=cos(a),s=sin(a),roll=.18*sin(uTime*(.9+iPlace.w)+iPlace.z*5.);
  vec3 p=position*iForm.xyz*min(1.,age*40.),n=normal;
  p.y+=p.z*roll;p.xz=vec2(c*p.x-s*p.z,s*p.x+c*p.z);n.xz=vec2(c*n.x-s*n.z,s*n.x+c*n.z);
  vWorld=vec3(at.x+p.x,h+p.y+dot(slope,p.xz)+.06*sin(uTime*1.7+iPlace.w*30.)+.04,at.y+p.z);
  vN=normalize(n+vec3(-slope.x,0.,-slope.y));
  vC=iForm.w<.5?vec3(.2,.13,.065):iForm.w<1.5?mix(vec3(.11,.075,.045),vec3(.3,.2,.09),iPlace.w):vec3(.16,.085,.04);
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`,
    fragmentShader:`varying vec3 vWorld,vN,vC;
${common}${shade}
void main(){
  vec3 n=normalize(vN),c=vC*(.7+.6*texture2D(uNoise,vWorld.xz*.21).z);
  c*=uSunColour*max(dot(n,uSun),0.)*sunlit(vWorld+n*.2)+uHorizon*.42+uZenith*.35+flashAt(vWorld)*vec3(1.1,.55,.2);
  gl_FragColor=vec4(inHaze(c,vWorld),1.);
  ${finish}
}`}))
  g.instanceCount=all.length
  mesh.frustumCulled=false
  scene.add(mesh)
  return {set(t){now.value=t;mesh.visible=sites.some(s=>t>=s.at&&t<(s.until??1e9))},dispose(){g.dispose();box.dispose();mesh.material.dispose()}}
}
