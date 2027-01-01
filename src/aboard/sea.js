import * as T from 'three'
import {common,clouds,finish} from '../seaLight.js'

// The open sea around a ship under way, seen from her deck, and the sky over it. The ship stays at the origin with her bow to +x; the water runs past her.
const TAU=Math.PI*2
/** Rings of points around the eye, close together near it. */
function rings(many,spokes,near,far){
  const at=[0,0,0],index=[];for(let i=0;i<many;i++){const r=near*(far/near)**(i/(many-1));for(let j=0;j<spokes;j++){const a=(j+(i%2)*.5)/spokes*TAU;at.push(Math.cos(a)*r,0,Math.sin(a)*r)}}
  for(let j=0;j<spokes;j++)index.push(0,1+(j+1)%spokes,1+j)
  for(let i=0;i<many-1;i++)for(let j=0;j<spokes;j++){const a=1+i*spokes+j,b=1+i*spokes+(j+1)%spokes,c=a+spokes,d=b+spokes;index.push(a,b,c,b,d,c)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);return g
}
const starry=`float dice(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}`

/** half(x): half breadth of the hull at the water, x from -1 (stern) to 1. length: of the ship. farMap, farFrom: her shadow, in her own coordinates; toShip: from the sea to those. */
export function openSea({scene,light,own,fine,half,length,phone}){
  const n=256,data=new Float32Array(n);for(let i=0;i<n;i++)data[i]=half((i+.5)/n*2-1)
  const hull=new T.DataTexture(data,n,1,T.RedFormat,T.FloatType);hull.needsUpdate=true
  const extra={uPhase:{value:new Float32Array(6)},uRun:{value:new T.Vector2()},uSpeed:{value:12},uHull:{value:hull},uLong:{value:length},uFine:{value:fine},uToShip:{value:new T.Matrix4()},uFarMap:own.uFarMap,uFarFrom:own.uFarFrom,uGale:{value:0},uTint:{value:new T.Vector3(.235,.25,.26)}}
  const uniforms={...light.uniforms,...extra}
  // uPhase holds how far each wave has come, so that large numbers never reach the graphics card.
  const waves=`uniform float uPhase[6],uSpeed,uLong,uGale;uniform vec2 uRun;uniform sampler2D uHull;uniform highp sampler2D uFine;
float crested(int i,float s){return i<2?s:s+.3*(s*s-1.);}
float hullAt(float x){return texture2D(uHull,vec2(clamp(x/uLong+.5,.002,.998),.5)).r;}
/** The wave that the bow pushes aside, and the trough behind it. */
float bowWave(vec2 p){float ahead=uLong*.5-p.x,side=abs(p.y)-hullAt(p.x),crest=2.2+ahead*.235;if(ahead<-9.||ahead>150.)return 0.;float a=exp(-pow((side-crest+2.)/(1.5+ahead*.055),2.))*smoothstep(-7.,7.,ahead)*exp(-max(ahead,0.)/52.);return a*1.75*uSpeed/12.-.55*exp(-pow((ahead-58.)/26.,2.))*exp(-max(side,0.)/9.);}`
  const water=new T.Mesh(rings(phone?150:230,phone?150:260,.9,42000),new T.ShaderMaterial({uniforms,
    vertexShader:`varying vec3 vWorld;varying float vFar;${common}${waves}
void main(){vec3 p=position;p.xz+=uEye.xz;float far=length(position.xz),h=0.;
  for(int i=0;i<6;i++){vec4 w=uWave[i];h+=w.w*uSwell*crested(i,sin(dot(w.xy,p.xz)*w.z-uPhase[i]))*smoothstep(26./w.z,8./w.z,far);}
  p.y=h+bowWave(p.xz);vWorld=p;vFar=far;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 vWorld;varying float vFar;precision highp sampler2DShadow;
uniform sampler2DShadow uFarMap;uniform mat4 uFarFrom,uToShip;uniform vec3 uTint;
${common}${clouds}${waves}
void main(){
  vec3 to=uEye-vWorld;float far=length(to);vec3 v=to/far;vec2 p=vWorld.xz,run=p+uRun;
  vec2 slope=vec2(0.);float crest=0.;
  for(int i=0;i<6;i++){vec4 w=uWave[i];float a=w.w*uSwell,s=dot(w.xy,p)*w.z-uPhase[i],near=smoothstep(60./w.z,10./w.z,far);slope+=w.xy*a*w.z*cos(s)*(i<2?1.:1.+.6*sin(s))*near;crest+=a*sin(s);}
  // The hull: how far the water is from it, and how long ago it passed here
  float inside=step(abs(p.x),uLong*.5),off=abs(p.y)-hullAt(p.x)*inside,ahead=uLong*.5-p.x,behind=-uLong*.5-p.x;
  float e=.6;slope+=vec2(bowWave(p+vec2(e,0.))-bowWave(p-vec2(e,0.)),bowWave(p+vec2(0.,e))-bowWave(p-vec2(0.,e)))/(2.*e);
  // Ripples of five sizes, each running its own way
  vec2 flow=uWind*uTime;float rip=.55+.6*min(uSwell,2.);
  vec4 a=texture2D(uNoise,run*.021+flow*.011),b=texture2D(uNoise,run*.083+flow*.02),c=texture2D(uNoise,run*.0043+flow*.0016),d=texture2D(uNoise,run.yx*.31-flow*.05+a.xy*.04),g=texture2D(uNoise,run*.97+flow*.16+b.xy*.06);
  float gust=.55+.9*smoothstep(.3,.72,c.z*.65+a.z*.35);
  vec2 rough=((a.xy-.5)*.19*smoothstep(1800.,60.,far)+(b.xy-.5)*.23*smoothstep(420.,15.,far)+(d.xy-.5)*.2*smoothstep(130.,8.,far)+(g.xy-.5)*.17*smoothstep(45.,4.,far))*rip*gust+(c.xy-.5)*.1;
  // Broken water along the side and astern
  float wash=smoothstep(7.+max(ahead,0.)*.05,0.,off)*smoothstep(-3.,9.,ahead)*step(p.x,uLong*.5+6.)*(1.-step(0.,behind)),trail=behind>0.?smoothstep(11.+behind*.05,4.,abs(p.y)+ (c.z-.5)*6.)*exp(-behind/620.):0.;
  float churn=max(wash*.8,trail);rough*=1.+churn*1.6;
  vec3 n=normalize(vec3(-slope.x-rough.x,1.,-slope.y-rough.y));
  float facing=max(dot(n,v),.02),spread=smoothstep(30.,2500.,far),mirror=.02+.98*pow(1.-facing,5.)*mix(1.,.62,spread);
  vec3 r=reflect(-v,n);r.y=abs(r.y)+.02;
  float lit=open(vWorld);vec4 s=uFarFrom*(uToShip*vec4(vWorld,1.));
  if(all(lessThan(abs(s.xyz-.5),vec3(.497)))){vec2 k=1.6/vec2(textureSize(uFarMap,0));float t=0.;for(int i=0;i<4;i++)t+=texture(uFarMap,vec3(s.xy+(vec2(float(i&1),float(i>>1))-.5)*k,s.z-.001));lit*=t*.25;}
  float cloudy=smoothstep(.5,1.,uCloud),day=dot(uSunColour,vec3(.33))*.34+dot(uZenith,vec3(.2));
  // Deep water, lit from within where a crest is thin
  vec3 deep=mix(vec3(.006,.036,.055),vec3(.018,.04,.046),cloudy)*day*(.5+.5*lit);
  float thin=clamp((crest+bowWave(p)*1.2)*.3/(.35+uSwell*.45)+.2,0.,1.)*(.35+.65*pow(max(dot(-v,normalize(vec3(uSun.x,.15,uSun.z))),0.),3.));
  deep+=vec3(.018,.135,.125)*day*thin*(1.-.6*cloudy)*(.4+.6*lit);deep=mix(deep,vec3(.045,.16,.165)*day*(.55+.45*lit),churn*.75);
  vec3 sky=skyColour(r);float bank=smoothstep(mix(.74,.2,uCloud),mix(.94,.62,uCloud),texture2D(uNoise,(r.xz/(r.y+.09)+uEye.xz/1400.)*.045+uWind*uTime*.00022).z);
  sky=mix(sky,uSunColour*.16+uHorizon*.45+uZenith*.2,bank*.4*(1.-smoothstep(.5,.9,uCloud)));
  // The side of the ship stands in the water.
  if(off>0.&&off<34.&&abs(p.x)<uLong*.52){float across=-r.z*sign(p.y);if(across>.01){float high=off/across*r.y;float x=p.x+r.x*off/across;float there=(1.-smoothstep(5.,7.5,high))*step(abs(x),uLong*.5);sky=mix(sky,uTint*(uHorizon*.5+uZenith*.2+uSunColour*.25*max(0.,uSun.z*sign(p.y))),there*.92);}}
  vec3 colour=mix(deep,sky,mirror);
  vec3 h=normalize(uSun+v);float nh=max(dot(n,h),0.),shine=mix(900.,140.,smoothstep(5.,900.,far));
  colour+=uSunColour*(pow(nh,shine)*shine*.011+pow(nh,shine*.12)*.05)*lit*(1.-smoothstep(.55,.92,uCloud));
  // Foam: caps that the wind tears, the bow wave, the wash along the side and the wake
  vec2 stretched=vec2(run.x*.55,run.y);vec4 f1=texture2D(uFine,run*.052),f2=texture2D(uFine,stretched*.19+rough*.4),f3=texture2D(uFine,run*.61+rough*.3);
  float lace=max(f2.y*.9,f3.y*.75*smoothstep(50.,10.,far)+.3*smoothstep(10.,50.,far)),body=f1.x*.6+f2.x*.4;
  float wild=smoothstep(1.,3.2,uSwell),cap=smoothstep(.69-.2*wild,.86-.17*wild,a.z*.5+b.z*.18+crest/(uSwell*1.3+.25)*.27+.03)*mix(.45,1.,wild);
  float arm=abs(off-(1.4+max(ahead,0.)*.235)),bow=smoothstep(2.4+max(ahead,0.)*.05,0.,arm)*smoothstep(-5.,5.,ahead)*exp(-max(ahead,0.)/95.)*(1.-step(0.,behind)*.5);
  float side=exp(-max(off,0.)/(.9+max(ahead,0.)*.028))*smoothstep(-2.,10.,ahead)*(1.-step(0.,behind))*(.55+.45*smoothstep(0.,120.,ahead)),stem=smoothstep(4.5,0.,length(vec2(p.x-uLong*.5,p.y)))*.9;
  float wakeFoam=trail*(.3+.7*exp(-behind/190.)),edge=behind>0.?exp(-pow((abs(p.y)-10.-behind*.045)/(1.6+behind*.012),2.))*exp(-behind/420.)*.6:0.;
  float streak=uGale*.5*smoothstep(.5,.72,texture2D(uFine,vec2(dot(run,uWind)*.006,dot(run,vec2(-uWind.y,uWind.x))*.06)).x);
  float much=clamp(max(max(cap,bow*1.15),max(max(side*1.1,stem),max(wakeFoam,edge)))+streak*.45,0.,1.3);
  float foam=smoothstep(1.02-much*.95,1.3-much*.72,body*.55+lace*.75);foam*=smoothstep(.02,.16,much);
  foam=max(foam,smoothstep(.9,1.25,much+body*.5)*.9);
  vec3 white=uSunColour*(.13+.24*lit*max(dot(normalize(vec3(n.x*.5,1.,n.z*.5)),uSun),0.))+uHorizon*.34+uZenith*.3;
  colour=mix(colour,white*(.72+.28*f3.x),clamp(foam,0.,1.)*.93);
  colour+=flashAt(vWorld)*vec3(.9,.45,.15)*(.25+mirror)*.5;
  gl_FragColor=vec4(inHaze(colour,vWorld),1.);${finish}
}`}))
  water.frustumCulled=false
  const dome=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader:`varying vec3 vDir;uniform highp sampler2D uFine;uniform vec2 uRun;${common}${clouds}${starry}
// Thickness of the cloud at a place of the layer
float mass(vec2 p){vec4 a=texture2D(uNoise,p*.045+uWind*uTime*.00022),b=texture2D(uNoise,p*.17+uWind*uTime*.0004+.3);vec4 e=texture2D(uFine,p*.34+uWind*uTime*.0007);return a.z*.56+b.z*.24+b.w*.08+(e.x-.5)*.3+(texture2D(uFine,p*1.3).x-.5)*.1+.06;}
void main(){
  vec3 d=normalize(vDir);vec3 c=skyColour(vec3(d.x,max(d.y,0.),d.z));float s=max(dot(d,uSun),0.),closed=smoothstep(.55,.95,uCloud),night=smoothstep(.17,.1,uZenith.b);
  float low=smoothstep(.16,0.,d.y);c=mix(c,uHorizon*1.03+uSunColour*pow(s,10.)*.16*(1.-closed),low*.35);
  float disc=night>.5?smoothstep(.99990,.99993,s)*(1.1+1.5*texture2D(uFine,d.xy*7.).x):smoothstep(.99988,.99995,s)*14.;c+=uSunColour*(disc+pow(s,1400.)*(night>.5?.25:1.6)+pow(s,160.)*.16)*(1.-closed);
  if(night>.01&&d.y>.02){for(int k=0;k<2;k++){vec3 g=d*(k==0?150.:260.),cell=floor(g);float m=dice(cell+float(k)*17.);vec3 at=vec3(dice(cell+3.1),dice(cell+7.7),dice(cell+11.3))*.5+.25;c+=mix(vec3(.72,.82,1.),vec3(1.,.86,.7),dice(cell+1.7))*step(.965,m)*smoothstep(.15,.02,length(g-cell-at))*(.12+26.*pow(m-.965,1.1))*(.82+.18*sin(uTime*3.+m*900.))*smoothstep(.02,.3,d.y)*night*(1.-closed);}
    vec3 band=normalize(vec3(.5,.45,-.74));float way=exp(-pow(dot(d,band)/.2,2.));c+=vec3(.05,.055,.075)*way*night*texture2D(uFine,d.xz*.6).x*(1.-closed)*smoothstep(.05,.4,d.y);}
  if(d.y>.003){
    vec2 p=d.xz/(d.y+.09)+(uEye.xz+uRun)/1400.,q=vec2(dot(p,uWind),dot(p,vec2(-uWind.y,uWind.x)));
    float high=texture2D(uFine,q*vec2(.03,.11)+.6).x*.6+texture2D(uFine,q*vec2(.12,.5)+.1).x*.4;
    c=mix(c,uSunColour*(.14+.34*pow(s,8.))+uHorizon*.5+uZenith*.15,smoothstep(.5,.8,high)*.5*smoothstep(.02,.25,d.y)*(1.-smoothstep(.3,.8,uCloud)));
    float want=mix(.78,.16,uCloud),m=mass(p),cloud=smoothstep(want,want+.16,m);
    if(cloud>.004){
      // Light that has to come through the cloud towards us from the side of the sun
      vec2 on=uSun.xz/(uSun.y+.12)*.1;float between=0.;for(int i=1;i<=3;i++)between+=max(0.,mass(p+on*float(i)*.6)-want);
      float through=exp(-between*5.2),thick=smoothstep(want,want+.45,m),rim=pow(s,24.)*(1.-thick);
      vec3 lit=uSunColour*(.05+.5*through*(.35+.65*pow(s,3.))+.2*through+rim*.9)+uHorizon*.42+uZenith*.3;
      vec3 under=uHorizon*.36+uZenith*.3+uSunColour*.035;lit=mix(lit,under,thick*mix(.6,.82,closed));
      lit*=.92+.16*texture2D(uFine,p*.6).x;
      c=mix(c,lit,cloud*smoothstep(.003,.1,d.y)*.96);
    }
  }
  c+=uFlash*vec3(.5,.28,.12)*.05*exp(-abs(d.y)*4.);
  gl_FragColor=vec4(c,1.);${finish}
}`}))
  dome.frustumCulled=false;dome.renderOrder=-1
  scene.add(water,dome)
  const phase=extra.uPhase.value
  return {uniforms:extra,
    /** Moves the sea on by dt seconds while the ship makes v metres in a second. */
    move(dt,v){
      light.set.forEach(([dx,,k,,w],i)=>{phase[i]=(phase[i]+(w-dx*k*v)*dt)%TAU});extra.uSpeed.value=v
      // The pictures of ripples and foam repeat, so the way is counted only up to where all of them begin again.
      extra.uRun.value.x=(extra.uRun.value.x+v*dt)%1e5
    },
    /** Height and slope of the long waves at a place of the sea: what the ship feels. */
    height:(x,z)=>light.set.slice(0,3).reduce((h,[dx,dz,k,a],i)=>h+a*light.uniforms.uSwell.value*Math.sin((dx*x+dz*z)*k-phase[i]),0),
    dispose(){for(const m of [water,dome]){scene.remove(m);m.geometry.dispose();m.material.dispose()}hull.dispose()}}
}
