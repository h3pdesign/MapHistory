// Made by scripts/tv-sea.mjs from the sea shaders in src. Change those, not this file.
#include <metal_stdlib>
using namespace metal;
namespace sea {
constexpr sampler tiled(filter::linear,mip_filter::linear,address::repeat);
constexpr sampler edged(filter::linear,mip_filter::linear,address::clamp_to_edge);
constexpr sampler nearby(filter::nearest,address::clamp_to_edge);
struct Light {float4x4 projectionMatrix; float4x4 viewMatrix; float4x4 uShadowFrom; float3 uSun; float3 uSunColour; float3 uZenith; float3 uHorizon; float3 uEye; float3 uFlashAt; float4 uWave[6]; float4 uMarksAt; float4 uShoalAt; float4 uHull; float4 uShot; float2 uWind; float uTime; float uCloud; float uHaze; float uSwell; float uFlash; float uShadowOn; float uRain; float uScale; float uSpan; float uExposure;};
struct Kit {float3 uPivot[5]; float uPorts[5]; float uLength; float uWaist; float uUpper; float uTop; float uPitch; float4 uDeckBreaks; float4 uScuttles;};

static float3x3 turnOf(float4x4 m) {return float3x3(m[0].xyz,m[1].xyz,m[2].xyz);}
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

namespace water {
struct Point {packed_float3 position;};
struct Out {float4 place [[position]]; float3 vWorld; float vFlat;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position;  float3 vWorld; float vFlat; float4 gl_Position; float gl_PointSize;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

float crested(int i,float s){return i<3?s:s+.35*(s*s-1.);}
float steepened(int i,float s){return i<3?1.:1.+.7*s;}
void paint(){
  float3 p=position;p.xz+=light_.uEye.xz;
  float far=length(position.xz);
  float h=0.;
  for(int i=0;i<6;i++){float4 w=light_.uWave[i];float k=light_.uWave[i].z;h+=w.w*light_.uSwell*crested(i,sin(dot(w.xy,p.xz)*k-sqrt(9.81*k)*light_.uTime))*ramp(26./k,8./k,far);}
  p.y=h;vWorld=p;vFlat=far;
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow; texture2d<float> uMarks; texture2d<float> uShoal;
float3 vWorld; float vFlat; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;










float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}

float crested(int i,float s){return i<3?s:s+.35*(s*s-1.);}
float steepened(int i,float s){return i<3?1.:1.+.7*s;}
void paint(){
  float3 to=light_.uEye-vWorld;float far=length(to);float3 v=to/far;
  float2 slope=float2(0.);float crest=0.;
  for(int i=0;i<6;i++){
    float4 w=light_.uWave[i];float a=w.w*light_.uSwell,phase=dot(w.xy,vWorld.xz)*w.z-sqrt(9.81*w.z)*light_.uTime,near=ramp(60./w.z,10./w.z,far);
    slope+=w.xy*a*w.z*cos(phase)*steepened(i,sin(phase))*near;crest+=a*sin(phase);
  }
  float2 p=vWorld.xz,flow=light_.uWind*light_.uTime;
  float4 a=uNoise.sample(tiled,p*.021+flow*.011),b=uNoise.sample(tiled,p*.083-flow.yx*float2(.013,-.013)+.37),c=uNoise.sample(tiled,p*.0043+flow*.0016);
  // Gusts roughen the water in patches, calm streaks lie between them.
  float gust=ramp(.25,.75,c.z*.65+a.z*.35);
  float ripple=(.10+.10*light_.uSwell)*(.6+.8*gust);
  float4 e=uNoise.sample(tiled,p*.29+flow*.031+a.xy*.03);
  float2 fine=(a.xy-.5)*ripple*1.5*ramp(1800.,60.,far)+(b.xy-.5)*ripple*1.7*ramp(420.,15.,far)+(e.xy-.5)*ripple*1.5*ramp(150.,8.,far)+(c.xy-.5)*.16;
  float3 n=normalize(float3(-slope.x-fine.x,1.,-slope.y-fine.y));
  float facing=max(dot(n,v),.02);
  float mirror=.02+.98*pow(1.-facing,5.);
  mirror=min(mirror,.62+.25*ramp(3000.,200.,far));
  float3 r=reflect(-v,n);r.y=abs(r.y)+.03;
  float4 marks=float4(0.);
  float2 q=(p-light_.uMarksAt.xy)*light_.uMarksAt.z+.5;
  if(all(lessThan(abs(q-.5),float2(.495))))marks=uMarks.sample(edged,float2(q.x,q.y));
  if(marks.b>.5&&light_.uMarksAt.z>.0008){discard_fragment();gone_=true;return;}
  float lit=sunlit(vWorld+float3(0.,.3,0.));
  float day=dot(light_.uSunColour,float3(.33))*.36+.12;
  float3 deep=mix(float3(.007,.045,.062),float3(.03,.05,.055),ramp(.5,1.,light_.uCloud))*day*(.55+.45*lit);
  float3 through=float3(.03,.17,.15)*day*clamp(crest*.22/(.4+light_.uSwell*.5)+.28,0.,1.)*pow(max(dot(-v,float3(light_.uSun.x,0.,light_.uSun.z)),0.)*.6+.4,2.);
  float2 bank=(p-light_.uShoalAt.xy)*light_.uShoalAt.zw+.5;
  float shallow=all(lessThan(abs(bank-.5),float2(.5)))?uShoal.sample(edged,bank).r:0.;
  float3 colour=mix(deep+through*.55,float3(.11,.17,.11)*day*(.8+.5*c.z),shallow*.75);
  float3 up=normalize(r),sky=skyColour(up);
  // The clouds stand in the water too, washed out by the waves.
  float bank2=ramp(mix(.74,.2,light_.uCloud),mix(.94,.62,light_.uCloud),uNoise.sample(tiled,(up.xz/(up.y+.09)+light_.uEye.xz/1400.)*.045+light_.uWind*light_.uTime*.00022).z);
  sky=mix(sky,light_.uSunColour*.2+light_.uHorizon*.45+light_.uZenith*.2,bank2*.45*(1.-ramp(.5,.9,light_.uCloud)));
  sky*=.62+.3*c.z;
  colour=mix(colour,sky,mirror);
  colour*=1.-.62*marks.g;
  float3 half2=normalize(light_.uSun+v);
  float glint=pow(max(dot(n,half2),0.),mix(90.,340.,ramp(900.,20.,far)))*lit*(1.-marks.g);
  colour+=light_.uSunColour*glint*1.5*(1.-ramp(.55,.9,light_.uCloud));
  float wild=ramp(1.7,3.4,light_.uSwell);
  float cap=ramp(.62-.22*wild,.8-.16*wild,a.z*.5+b.z*.16+e.z*.09+crest/(light_.uSwell*1.35+.2)*.24+wild*.1)*mix(.2,.75,wild)*ramp(4000.,500.,far);
  float streak=wild*.35*ramp(.5,.8,uNoise.sample(tiled,float2(dot(p,light_.uWind),dot(p,float2(-light_.uWind.y,light_.uWind.x)))*float2(.004,.05)).z);
  // Foam breaks up into lace when seen from near.
  float lace=mix(b.w,e.w*.6+b.w*.4,ramp(260.,30.,far));
  float foam=clamp(cap*(.3+.7*ramp(.25,.75,lace))+streak*b.z*(.25+.75*lace)+marks.r*ramp(.36,.74,lace*.72+a.w*.3+marks.r*.24),0.,1.);
  colour=mix(colour,(light_.uSunColour*(.16+.2*lit)+light_.uHorizon*.42+light_.uZenith*.15),foam*.85);
  colour+=flashAt(vWorld)*float3(.9,.35,.08)*(.3+mirror)*.5;
  gl_FragColor=float4(inHaze(colour,vWorld),1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out waterVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vFlat=m.vFlat;
  return o;
}
fragment float4 waterInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]],texture2d<float> uMarks [[texture(2)]],texture2d<float> uShoal [[texture(3)]]) {
  Fragment m{light_,uNoise,uShadow,uMarks,uShoal};
  m.vWorld=in.vWorld;m.vFlat=in.vFlat;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace sky {
struct Point {packed_float3 position;};
struct Out {float4 place [[position]]; float3 vDir;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position;  float3 vDir; float4 gl_Position; float gl_PointSize;
void paint(){vDir=position;gl_Position=light_.projectionMatrix*float4(turnOf(light_.viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise;
float3 vDir; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}

float dice(float3 p){return fract(sin(dot(p,float3(12.99,78.23,37.72)))*43758.55);}
void paint(){
  float3 d=normalize(vDir);
  float3 c=skyColour(float3(d.x,max(d.y,0.),d.z));
  float s=max(dot(d,light_.uSun),0.);
  c+=light_.uSunColour*(ramp(.99985,.99996,s)*9.+pow(s,900.)*1.3)*(1.-ramp(.55,.95,light_.uCloud));
  // Stars on a dark night, fewer near the horizon
  float night=ramp(.17,.1,light_.uZenith.b)*(1.-ramp(.5,.85,light_.uCloud));
  if(night>.01&&d.y>.02){
    float3 g=d*150.,cell=floor(g);float n=dice(cell);
    float3 at=float3(dice(cell+3.1),dice(cell+7.7),dice(cell+11.3))*.5+.25;
    c+=float3(.75,.85,1.)*step(.972,n)*ramp(.17,.03,length(g-cell-at))*(.25+30.*(n-.972))*(.8+.2*sin(light_.uTime*3.+n*900.))*ramp(.02,.3,d.y)*night;
  }
  if(d.y>.004){
    float2 p=d.xz/(d.y+.09),drift=light_.uEye.xz/1400.;
    // Thin streaks of high cloud
    float2 q=float2(dot(p,light_.uWind),dot(p,float2(-light_.uWind.y,light_.uWind.x)));
    float high=uNoise.sample(tiled,q*float2(.012,.05)+.6).z*.6+uNoise.sample(tiled,q*float2(.05,.21)+.1).z*.4;
    c=mix(c,light_.uSunColour*(.16+.3*pow(s,8.))+light_.uHorizon*.5+light_.uZenith*.15,ramp(.5,.85,high)*.42*ramp(.02,.25,d.y)*(1.-ramp(.3,.8,light_.uCloud)));
    p+=drift;
    // The finest grain only frays the edges.
    float want=mix(.74,.2,light_.uCloud),soft=mix(.2,.42,light_.uCloud),k=cover(p)+(uNoise.sample(tiled,p*.61+light_.uWind*light_.uTime*.0009).z-.5)*.11*ramp(.02,.2,d.y);
    float body=ramp(want,want+soft,k);
    float toward=cover(p+normalize(light_.uSun.xz)*.22/(.3+light_.uSun.y));
    float light=clamp(.6+(k-toward)*3.1,0.,1.);
    float grey=ramp(.5,1.,light_.uCloud);
    float3 cloud=light_.uSunColour*(.08+.36*light)*mix(1.,.4,body*.6)+light_.uHorizon*.42+light_.uZenith*.18;
    cloud=mix(cloud,mix(light_.uZenith*.62,light_.uHorizon*1.02,ramp(.2,.8,k+(k-toward)*1.4)),grey*.8);
    cloud+=light_.uSunColour*pow(s,12.)*.35*(1.-body)*(1.-grey);
    c=mix(c,cloud,body*ramp(.0,.13,d.y)*mix(.86,.96,light_.uCloud));
  }
  c+=light_.uFlash*min(1.,light_.uFlashAt.z*.001)*float3(.5,.2,.05)*.25;
  gl_FragColor=float4(c,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out skyVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;
  m.paint();
  Out o;o.place=m.gl_Position;o.vDir=m.vDir;
  return o;
}
fragment float4 skyInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]]) {
  Fragment m{light_,uNoise};
  m.vDir=in.vDir;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace hull {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; packed_float3 aHome; float aBillow; uchar4 aColour; uchar4 aId;};
struct Each {packed_float4 iPlace; packed_float4 iTurn; packed_float4 iTrim; packed_float4 iFall; packed_float4 iTop; packed_float4 iSet;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vNormal2; float3 vColour; float2 vUv2; float4 vKind [[flat]]; float vCloth;};
struct Vertex {
constant Light &light_; constant Kit &kit_; constant float4x4 &view_;
float3 position; float3 normal; float2 uv; float3 aHome; float aBillow; float3 aColour; float4 aId; float4 iPlace; float4 iTurn; float4 iTrim; float4 iFall; float4 iTop; float4 iSet; float3 vWorld; float3 vNormal2; float3 vColour; float2 vUv2; float4 vKind; float vCloth; float4 gl_Position; float gl_PointSize;

















float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

float shotDelay(float3 g,float4 shot){return max(0.,(shot.z-g.x)*shot.w)+fract(sin(g.x*3.7+g.y*5.3)*43.7)*.25;}
float3 spin(float3 v,float4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void paint(){
  float3 p=position;
  #ifdef LINES
  float3 n=float3(0.,1.,0.);
  #else
  float3 n=normal;
  #endif
  int mast=int(aId.y+.5),role=int(aId.z+.5),slot=int(aId.w+.5);
  if(role==14||role==15){
    float s=light_.uShot.x-shotDelay(aHome,light_.uShot),in1=ramp(0.,.1,s)*(1.-ramp(2.4,3.7,s))*1.25;
    if(role==15)p.x-=in1;else if(aHome.z*light_.uShot.y>0.)p.z-=sign(aHome.z)*in1;
  }
  vCloth=1.;
  #ifndef LINES
  if(slot>0){
    float amount=slot==1?iSet.x:slot==2?iSet.y:slot==3?iSet.z:slot==4?iSet.w:slot==5?iTop.w:iTop.w;
    vCloth=amount;
    float flutter=1.+.06*sin(light_.uTime*3.+p.y*.7+iPlace.x);
    if(slot<5){p.x+=aBillow*(iTrim.y*flutter-1.);n=normalize(mix(float3(1.,0.,0.),n,abs(iTrim.y)));}
    else p.z+=aBillow*sign(iTrim.x+.0001)*-1.3*flutter;
    p+=aHome*(1.-amount);
    if(slot==4&&amount<.03)p=kit_.uPivot[mast]*float3(1.,1.,0.);
  }
  #endif
  bool spanish=role==9;
  if(spanish)role=1;
  // An oar turns about its thole: aft through the water, forward above it. iSet.z is the beat of the ship, iSet.w how hard she rows, below 0 astern.
  #ifndef LINES
  if(role==12){
    float beat=light_.uTime*2.3+iSet.z+aHome.x*.012,swing=.42*iSet.w*sin(beat),lift=.15*abs(iSet.w)*ramp(-.35,.5,cos(beat)*sign(iSet.w+.0001)),side=sign(aHome.z);
    float3 q=p-aHome;
    float c1=cos(lift),s1=sin(lift)*side;q=float3(q.x,c1*q.y+s1*q.z,c1*q.z-s1*q.y);
    float c2=cos(swing),s2=sin(swing)*side;p=float3(c2*q.x+s2*q.z,q.y,c2*q.z-s2*q.x)+aHome;
    n=float3(c2*n.x+s2*n.z,n.y,c2*n.z-s2*n.x);
    if(fract(sin(aHome.x*12.99+aHome.z*4.1+iPlace.w)*43.7)<iTrim.w*.55)role=13;
  }
  #endif
  float gone=0.;
  // Gear of ships without masts: 10 on hulks, 11 where the last mast is gone.
  if(role>11){gone=role==13?1.:0.;role=0;mast=0;}
  if(role>9){gone=role==10?(iFall.x>2.5?0.:1.):(iFall[mast-1]>0.?0.:1.);role=0;mast=0;}
  if(role>4){float c=cos(iTrim.x),s=sin(iTrim.x);p.x-=kit_.uPivot[mast].x;p=float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+float3(kit_.uPivot[mast].x,0.,0.);n=float3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);role-=4;}
  if(slot==5&&max(iFall.y,iTop.x)>.02)gone=1.;
  if(mast>0){
    float f=iFall[mast-1],g=mast>1?iTop[mast-2]:0.;
    float3 at=kit_.uPivot[mast];
    if(g>0.&&role==2){
      float a=min(g,1.)*min(g,1.)*2.7;p.yz-=float2(at.z,0.);p.yz=float2(cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z)+float2(at.z,0.);n.yz=float2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z);
      gone=max(gone,g-1.);
    }
    if(f>0.){
      float a=min(f,1.)*min(f,1.)*(mast==1?.7:1.72);
      float2 o=float2(at.y,0.);
      p.yz-=o;p.yz=float2(cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z)+o;n.yz=float2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z);
      p.x-=min(f,1.)*(p.z)*.22;
      gone=max(gone,f-1.);
    }
    #ifdef LINES
    if(f>.02||(g>.02&&role==2))gone=1.;
    if(slot==7&&(iFall[mast-2]>.02||(mast>2&&role==2&&iTop[mast-3]>.02)))gone=1.;
    #endif
  }
  vKind=float4(aId.x,iTrim.z,iTrim.w,floor(iPlace.w));
  float scale=fract(iPlace.w)*2.;
  if(spanish&&abs(floor(iPlace.w)-2.)>.5)gone=1.;
  vNormal2=spin(n,iTurn);
  float3 world=spin(p*scale,iTurn)+iPlace.xyz;
  world.y-=gone*16.;
  if(gone>=.999)world=float3(0.,-9e4,0.);
  vWorld=world;
  vColour=aColour;
  #ifdef LINES
  vUv2=float2(0.);
  #else
  vUv2=uv;
  #endif
  gl_Position=view_*float4(world,1.);
}
};
struct Fragment {
constant Light &light_; constant Kit &kit_; texture2d<float> uNoise; depth2d<float> uShadow;
float3 vWorld; float3 vNormal2; float3 vColour; float2 vUv2; float4 vKind; float vCloth; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;














float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}

float band(float a,float b,float y,float w){return clamp((y-a)/w+.5,0.,1.)*clamp((b-y)/w+.5,0.,1.);}
// Colours of the fleets of oars and of 1588: hull, first and second colour. The numbers are oaredLooks in oaredShip.js.
float3 coat(int look,int part){
  if(look==7)return part==0?float3(.04,.034,.03):part==1?float3(.4,.085,.035):float3(.6,.54,.4);
  if(look==8)return part==0?float3(.2,.12,.06):part==1?float3(.2,.045,.16):float3(.5,.33,.09);
  if(look==9)return part==0?float3(.07,.055,.045):part==1?float3(.05,.15,.28):float3(.5,.31,.09);
  if(look==10)return part==0?float3(.11,.07,.042):part==1?float3(.42,.045,.03):float3(.52,.36,.11);
  if(look==11)return part==0?float3(.19,.115,.06):part==1?float3(.055,.2,.2):float3(.58,.52,.38);
  if(look==12)return part==0?float3(.075,.05,.045):part==1?float3(.27,.05,.13):float3(.52,.35,.1);
  if(look==13)return part==0?float3(.2,.04,.15):part==1?float3(.3,.045,.24):float3(.64,.44,.12);
  if(look==14)return part==0?float3(.3,.055,.035):part==1?float3(.56,.38,.1):float3(.4,.05,.035);
  if(look==15)return part==0?float3(.2,.075,.04):part==1?float3(.5,.05,.035):float3(.6,.42,.1);
  if(look==16)return part==0?float3(.18,.11,.055):part==1?float3(.55,.42,.12):float3(.6,.56,.46);
  if(look==17)return part==0?float3(.17,.1,.05):part==1?float3(.045,.23,.12):float3(.44,.06,.04);
  if(look==18)return part==0?float3(.03,.027,.026):part==1?float3(.46,.045,.035):float3(.62,.58,.48);
  if(look==19)return part==0?float3(.2,.125,.06):part==1?float3(.055,.24,.12):float3(.6,.56,.45);
  if(look==20)return part==0?float3(.17,.1,.05):part==1?float3(.42,.05,.035):float3(.58,.5,.32);
  if(look==21)return part==0?float3(.12,.075,.045):part==1?float3(.36,.05,.03):float3(.52,.34,.09);
  if(look==23)return part==0?float3(.25,.15,.08):part==1?float3(.05,.22,.19):float3(.4,.07,.045);
  if(look==24)return part==0?float3(.05,.038,.034):part==1?float3(.4,.05,.032):float3(.55,.5,.4);
  return part==0?float3(.2,.13,.07):part==1?float3(.3,.19,.09):float3(.42,.29,.13);
}
float portsAt(float2 q,float y,float shift,float from,float to,float2 w){
  if(y<=0.)return 0.;
  float x=abs(fract(q.x/kit_.uPitch-shift)-.5)*kit_.uPitch;
  float inX=clamp((.5-x)/w.x+.5,0.,1.)*step(from*kit_.uLength,q.x)*step(q.x,to*kit_.uLength);
  inX=mix(inX,.28*step(from*kit_.uLength,q.x)*step(q.x,to*kit_.uLength),ramp(1.2,3.,w.x));
  return inX*band(y-.5,y+.46,q.y,w.y);
}
void paint(){
  int kind=int(vKind.x+.5),look=int(vKind.y+.5);
  float damage=vKind.z,nation=vKind.w;
  float3 c=vColour,n=normalize(vNormal2);
  if(!gl_FrontFacing)n=-n;
  float gloss=0.,glow=0.;
  float3 view=normalize(light_.uEye-vWorld);
  if(kind==1){
    float2 q=vUv2,w=max(fwidth(q),float2(.004));
    float3 black=float3(.021,.02,.019),ochre=float3(.40,.215,.035),red=float3(.27,.035,.022),white=float3(.62,.59,.5);
    float4 grain=uNoise.sample(tiled,q*float2(.021,.19));
    if(gl_FrontFacing){
      float stripe=0.;float3 paint=ochre;
      bool each=look==0||look==3||look==5||look==6;
      if(look==4||look==5||look==6)paint=red;
      if(look==5)paint=mix(red,ochre,.35);
      if(look==25)paint=white;
      if(look!=1){
        for(int i=0;i<4;i++){float y=kit_.uPorts[i];if(y>0.&&each)stripe=max(stripe,band(y-.72,y+.68,q.y,w.y));}
        if(!each)stripe=band(kit_.uPorts[0]-.9,(kit_.uPorts[1]>0.?kit_.uPorts[1]:kit_.uPorts[0])+.85,q.y,w.y);
      }
      c=mix(black,paint,stripe);
      if(look==6)for(int i=0;i<4;i++){float y=kit_.uPorts[i];c=mix(c,white,band(y+.74,y+1.3,q.y,w.y));}
      if(look==1||look==4)c=mix(c,float3(.33,.2,.06),band(kit_.uWaist-.42,kit_.uWaist-.24,q.y,w.y)*.8);
      if(look>25){
        // Bare oak below, painted and gilded upper works above, black wales between the rows of guns.
        float3 oak=float3(.235,.125,.042),work=look==26?float3(.026,.022,.02):look==27?float3(.02,.07,.04):float3(.014,.035,.12);
        float over=band(kit_.uWaist-.1,99.,q.y,w.y);
        c=mix(oak,work,over);
        for(int i=0;i<4;i++){float y=kit_.uPorts[i];if(y>0.)c=mix(c,black,band(y-1.14,y-.74,q.y,w.y)*.9);}
        float scroll=ramp(.5,.62,uNoise.sample(tiled,q*float2(.05,.085)).x)*(1.-ramp(.15,.6,w.x));
        float rails=0.;
        for(int i=0;i<5;i++){float y=kit_.uWaist-.05+float(i)*1.05;rails=max(rails,band(y,y+.16,q.y,w.y));}
        c=mix(c,float3(.5,.33,.09),over*max(rails*.85,scroll*.45));
      }
      float port=0.;
      for(int i=0;i<4;i++)port=max(port,portsAt(q,kit_.uPorts[i],glmod(float(i),2.)*.5,-.44,.37,w));
      port=max(port,max(portsAt(q,kit_.uPorts[4],0.,-.44,-.05,w),portsAt(q,kit_.uPorts[4],0.,.25,.36,w)));
      c=mix(c,float3(.006),port);
      float plank=abs(fract(q.y/.31)-.5)*.31;
      c*=1.-.34*(1.-ramp(.0,.02+w.y,plank))*(1.-ramp(.08,.25,w.y));
      c*=.72+.5*grain.z;
      c=mix(c,float3(.13,.085,.05)*(.6+.8*grain.w),1.-ramp(.18,.32,q.y)); // copper
      c*=mix(.5,1.,ramp(.2,1.5,q.y));
      gloss=.35;
      // Shot holes and splintered wood
      float4 hit=uNoise.sample(tiled,q*float2(.11,.15)+nation*.31+floor(kit_.uLength)*.017);
      float torn=ramp(.93-.13*damage,.97-.13*damage,hit.w);
      c=mix(c,float3(.36,.24,.13)*(.5+grain.w),torn*step(.4,q.y));
      c=mix(c,float3(.004),ramp(.96-.13*damage,.99-.13*damage,hit.w)*step(.4,q.y));
    }else c=float3(.38,.23,.075)*(.55+.6*grain.z);
  }else if(kind==2){
    float2 q=vUv2,w=max(fwidth(q),float2(.004));
    bool side=q.x>50.;
    if(side)q.x-=100.;
    float3 gold=float3(.5,.33,.09);
    c=float3(.026,.024,.022);
    float glass=0.,rail=0.;
    for(int i=1;i<5;i++){
      float y=kit_.uPorts[i];
      if(y<=0.)continue;
      float x=abs(fract(q.x/1.45+.5)-.5)*1.45;
      float pane=clamp((.52-x)/w.x+.5,0.,1.)*band(y-.55,y+.62,q.y,w.y);
      float bars=max(1.-ramp(.02,.03+w.x,abs(abs(x)-.18)),1.-ramp(.02,.03+w.y,abs(fract((q.y-y)*2.6)-.5)*.38));
      glass=max(glass,pane*(1.-.6*bars*(1.-ramp(.1,.3,w.x))));
      rail=max(rail,max(band(y-.98,y-.74,q.y,w.y),band(y+.8,y+.95,q.y,w.y)));
      float post=(1.-ramp(.07,.1+w.x,abs(x-.725)))*band(y-.74,y+.8,q.y,w.y);
      rail=max(rail,post*.8);
    }
    float3 trim=look==4||look==6?mix(gold,float3(.4,.06,.03),.45):gold;
    c=mix(c,trim,rail);
    float3 r=reflect(-view,n);
    c=mix(c,float3(.02,.03,.035)+.14*skyColour(float3(r.x,abs(r.y),r.z)),glass);
    // French ships carried a tricolour lozenge on the stern (Fraser).
    if(nation>.5&&nation<1.5&&!side){float2 d=(q-float2(0.,kit_.uUpper+.55))/float2(1.9,.75);float inside=1.-ramp(.95,1.,abs(d.x)+abs(d.y));c=mix(c,d.x<-.3?float3(.02,.05,.3):d.x<.3?float3(.7):float3(.5,.02,.02),inside);}
    c=mix(c,float3(.004),ramp(.95-.2*damage,.98-.2*damage,uNoise.sample(tiled,q*.06+.4).w));
    gloss=.4;
  }else if(kind==3){
    float2 w=fwidth(vUv2);
    float seam=abs(fract(vUv2.y/.26)-.5)*.26;
    c=float3(.36,.255,.15)*(.7+.55*uNoise.sample(tiled,vUv2*float2(.03,.4)).z);
    c*=1.-.5*(1.-ramp(0.,.018+w.y,seam))*(1.-ramp(.06,.2,w.y));
    c=mix(c,float3(.1,.05,.035),damage*.5*uNoise.sample(tiled,vUv2*.04).z);
  }else if(kind==4){
    float2 w=fwidth(vUv2);
    float4 stain=uNoise.sample(tiled,vUv2*.018+.13*nation);
    c=float3(.71,.635,.5)*(.8+.3*stain.z);
    float seam=abs(fract(vUv2.x/.75)-.5)*.75;
    c*=1.-.16*(1.-ramp(.0,.025+w.x,seam))*(1.-ramp(.2,.6,w.x));
    if(vCloth>.5)c*=1.-.14*band(1.7,1.95,vUv2.y,max(w.y,.02))-.14*band(3.4,3.65,vUv2.y,max(w.y,.02));
    c*=1.-.35*damage*stain.w;
    if(look==13)c*=float3(.32,.07,.22);
    if(look==17)c*=float3(1.,.93,.8);
    if(look==23)c*=float3(.74,.6,.42);
    // The red cross on the courses of the Armada
    if(vColour.g<.5&&look==21){float2 d=abs(vUv2-float2(0.,4.3));float ragged=.45+.12*sin(d.x*9.+d.y*9.);c=mix(c,float3(.36,.03,.02),(1.-ramp(ragged,ragged+.12+w.x,min(d.x,d.y)))*step(max(d.x,d.y),3.4));}
    if(vCloth>.4){
      float hole=uNoise.sample(tiled,vUv2*.06+.21*nation+kit_.uLength*.013).w;
      if(hole>1.-.17*damage){discard_fragment();gone_=true;return;}
    }
    float facing=dot(n,light_.uSun);
    float lit=sunlit(vWorld+n*.25);
    float3 light=light_.uSunColour*(max(facing,0.)*.62+max(-facing,0.)*.5*float3(1.,.88,.66))*mix(.25,1.,lit);
    float3 ambient=mix(light_.uHorizon*.42,light_.uZenith*.4+light_.uHorizon*.38,n.y*.5+.5);
    gl_FragColor=float4(inHaze(c*(light+ambient+flashAt(vWorld)*float3(1.,.5,.15)),vWorld),1.);
    
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

    return;
  }
  if(kind>5){
    // Planked wood in its own colour or in those of the fleet
    float2 q=vUv2,w=max(fwidth(q),float2(.004));
    float4 grain=uNoise.sample(tiled,q*float2(.03,.23));
    if(kind==7){
      if(vColour.r<.2)c=coat(look,0);
      else if(vColour.r<.55)c=coat(look,1);
      else if(vColour.r<.85)c=coat(look,2);
      else{
        // Painted lozenges of the castles and stripes of the canopies
        float2 d=abs(fract(float2(q.x*.5+q.y*.62,q.x*.5-q.y*.62))-.5);
        c=mix(coat(look,1),coat(look,2),mix(ramp(.24-w.x,.26+w.x,max(d.x,d.y)),.5,ramp(.5,1.6,w.x)));
      }
    }
    float plank=abs(fract(q.y/.29)-.5)*.29;
    c*=1.-.32*(1.-ramp(.0,.018+w.y,plank))*(1.-ramp(.07,.22,w.y));
    c*=.72+.5*grain.z;
    c*=mix(.42,1.,ramp(.0,.55,vWorld.y));
    float4 hit=uNoise.sample(tiled,q*float2(.11,.15)+kit_.uLength*.017);
    c=mix(c,float3(.36,.24,.13)*(.5+grain.w),ramp(.93-.11*damage,.97-.11*damage,hit.w)*step(.02,damage));
    c=mix(c,float3(.004),ramp(.96-.11*damage,.99-.11*damage,hit.w)*step(.02,damage));
    gloss=.22;
  }
  float lit=sunlit(vWorld+n*.18);
  float d=max(dot(n,light_.uSun),0.);
  float3 ambient=mix(light_.uHorizon*float3(.2,.25,.26),light_.uZenith*.45+light_.uHorizon*.45,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*d*lit+ambient+flashAt(vWorld)*float3(1.2,.6,.2));
  float shine=pow(max(dot(n,normalize(light_.uSun+view)),0.),42.)*gloss*lit;
  colour+=light_.uSunColour*shine*.12+skyColour(reflect(-view,n)*float3(1.,-1.,1.)*sign(reflect(-view,n).y)*-1.)*gloss*.05*pow(1.-max(dot(n,view),0.),3.);
  if(kind==5)colour=c*(light_.uSunColour*.4+light_.uHorizon*.5);
  gl_FragColor=float4(inHaze(colour,vWorld),1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out hullVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,kit_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aHome=points[id].aHome;m.aBillow=points[id].aBillow;m.aColour=float3(points[id].aColour.xyz)/255;m.aId=float4(points[id].aId);m.iPlace=all[nth].iPlace;m.iTurn=all[nth].iTurn;m.iTrim=all[nth].iTrim;m.iFall=all[nth].iFall;m.iTop=all[nth].iTop;m.iSet=all[nth].iSet;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vNormal2=m.vNormal2;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;o.vCloth=m.vCloth;
  return o;
}
fragment float4 hullInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]]) {
  Fragment m{light_,kit_,uNoise,uShadow};
  m.vWorld=in.vWorld;m.vNormal2=in.vNormal2;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.vCloth=in.vCloth;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace rope {
#define LINES
struct Point {packed_float3 position; uchar4 aColour; uchar4 aId;};
struct Each {packed_float4 iPlace; packed_float4 iTurn; packed_float4 iTrim; packed_float4 iFall; packed_float4 iTop; packed_float4 iSet;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vNormal2; float3 vColour; float2 vUv2; float4 vKind [[flat]]; float vCloth;};
struct Vertex {
constant Light &light_; constant Kit &kit_; constant float4x4 &view_;
float3 position; float3 aColour; float4 aId; float4 iPlace; float4 iTurn; float4 iTrim; float4 iFall; float4 iTop; float4 iSet; float3 vWorld; float3 vNormal2; float3 vColour; float2 vUv2; float4 vKind; float vCloth; float4 gl_Position; float gl_PointSize;

















float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

float shotDelay(float3 g,float4 shot){return max(0.,(shot.z-g.x)*shot.w)+fract(sin(g.x*3.7+g.y*5.3)*43.7)*.25;}
float3 spin(float3 v,float4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void paint(){
  float3 p=position;
  #ifdef LINES
  float3 n=float3(0.,1.,0.);
  #else
  float3 n=normal;
  #endif
  int mast=int(aId.y+.5),role=int(aId.z+.5),slot=int(aId.w+.5);
  vCloth=1.;
  #ifndef LINES
  if(slot>0){
    float amount=slot==1?iSet.x:slot==2?iSet.y:slot==3?iSet.z:slot==4?iSet.w:slot==5?iTop.w:iTop.w;
    vCloth=amount;
    float flutter=1.+.06*sin(light_.uTime*3.+p.y*.7+iPlace.x);
    if(slot<5){p.x+=aBillow*(iTrim.y*flutter-1.);n=normalize(mix(float3(1.,0.,0.),n,abs(iTrim.y)));}
    else p.z+=aBillow*sign(iTrim.x+.0001)*-1.3*flutter;
    p+=aHome*(1.-amount);
    if(slot==4&&amount<.03)p=kit_.uPivot[mast]*float3(1.,1.,0.);
  }
  #endif
  bool spanish=role==9;
  if(spanish)role=1;
  // An oar turns about its thole: aft through the water, forward above it. iSet.z is the beat of the ship, iSet.w how hard she rows, below 0 astern.
  #ifndef LINES
  if(role==12){
    float beat=light_.uTime*2.3+iSet.z+aHome.x*.012,swing=.42*iSet.w*sin(beat),lift=.15*abs(iSet.w)*ramp(-.35,.5,cos(beat)*sign(iSet.w+.0001)),side=sign(aHome.z);
    float3 q=p-aHome;
    float c1=cos(lift),s1=sin(lift)*side;q=float3(q.x,c1*q.y+s1*q.z,c1*q.z-s1*q.y);
    float c2=cos(swing),s2=sin(swing)*side;p=float3(c2*q.x+s2*q.z,q.y,c2*q.z-s2*q.x)+aHome;
    n=float3(c2*n.x+s2*n.z,n.y,c2*n.z-s2*n.x);
    if(fract(sin(aHome.x*12.99+aHome.z*4.1+iPlace.w)*43.7)<iTrim.w*.55)role=13;
  }
  #endif
  float gone=0.;
  // Gear of ships without masts: 10 on hulks, 11 where the last mast is gone.
  if(role>11){gone=role==13?1.:0.;role=0;mast=0;}
  if(role>9){gone=role==10?(iFall.x>2.5?0.:1.):(iFall[mast-1]>0.?0.:1.);role=0;mast=0;}
  if(role>4){float c=cos(iTrim.x),s=sin(iTrim.x);p.x-=kit_.uPivot[mast].x;p=float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+float3(kit_.uPivot[mast].x,0.,0.);n=float3(c*n.x-s*n.z,n.y,s*n.x+c*n.z);role-=4;}
  if(slot==5&&max(iFall.y,iTop.x)>.02)gone=1.;
  if(mast>0){
    float f=iFall[mast-1],g=mast>1?iTop[mast-2]:0.;
    float3 at=kit_.uPivot[mast];
    if(g>0.&&role==2){
      float a=min(g,1.)*min(g,1.)*2.7;p.yz-=float2(at.z,0.);p.yz=float2(cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z)+float2(at.z,0.);n.yz=float2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z);
      gone=max(gone,g-1.);
    }
    if(f>0.){
      float a=min(f,1.)*min(f,1.)*(mast==1?.7:1.72);
      float2 o=float2(at.y,0.);
      p.yz-=o;p.yz=float2(cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z)+o;n.yz=float2(cos(a)*n.y-sin(a)*n.z,sin(a)*n.y+cos(a)*n.z);
      p.x-=min(f,1.)*(p.z)*.22;
      gone=max(gone,f-1.);
    }
    #ifdef LINES
    if(f>.02||(g>.02&&role==2))gone=1.;
    if(slot==7&&(iFall[mast-2]>.02||(mast>2&&role==2&&iTop[mast-3]>.02)))gone=1.;
    #endif
  }
  vKind=float4(aId.x,iTrim.z,iTrim.w,floor(iPlace.w));
  float scale=fract(iPlace.w)*2.;
  if(spanish&&abs(floor(iPlace.w)-2.)>.5)gone=1.;
  vNormal2=spin(n,iTurn);
  float3 world=spin(p*scale,iTurn)+iPlace.xyz;
  world.y-=gone*16.;
  if(gone>=.999)world=float3(0.,-9e4,0.);
  vWorld=world;
  vColour=aColour;
  #ifdef LINES
  vUv2=float2(0.);
  #else
  vUv2=uv;
  #endif
  gl_Position=view_*float4(world,1.);
}
};
struct Fragment {
constant Light &light_; constant Kit &kit_; texture2d<float> uNoise; depth2d<float> uShadow;
float3 vWorld; float3 vNormal2; float3 vColour; float2 vUv2; float4 vKind; float vCloth; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;













float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}

float band(float a,float b,float y,float w){return clamp((y-a)/w+.5,0.,1.)*clamp((b-y)/w+.5,0.,1.);}
// Colours of the fleets of oars and of 1588: hull, first and second colour. The numbers are oaredLooks in oaredShip.js.
float3 coat(int look,int part){
  if(look==7)return part==0?float3(.04,.034,.03):part==1?float3(.4,.085,.035):float3(.6,.54,.4);
  if(look==8)return part==0?float3(.2,.12,.06):part==1?float3(.2,.045,.16):float3(.5,.33,.09);
  if(look==9)return part==0?float3(.07,.055,.045):part==1?float3(.05,.15,.28):float3(.5,.31,.09);
  if(look==10)return part==0?float3(.11,.07,.042):part==1?float3(.42,.045,.03):float3(.52,.36,.11);
  if(look==11)return part==0?float3(.19,.115,.06):part==1?float3(.055,.2,.2):float3(.58,.52,.38);
  if(look==12)return part==0?float3(.075,.05,.045):part==1?float3(.27,.05,.13):float3(.52,.35,.1);
  if(look==13)return part==0?float3(.2,.04,.15):part==1?float3(.3,.045,.24):float3(.64,.44,.12);
  if(look==14)return part==0?float3(.3,.055,.035):part==1?float3(.56,.38,.1):float3(.4,.05,.035);
  if(look==15)return part==0?float3(.2,.075,.04):part==1?float3(.5,.05,.035):float3(.6,.42,.1);
  if(look==16)return part==0?float3(.18,.11,.055):part==1?float3(.55,.42,.12):float3(.6,.56,.46);
  if(look==17)return part==0?float3(.17,.1,.05):part==1?float3(.045,.23,.12):float3(.44,.06,.04);
  if(look==18)return part==0?float3(.03,.027,.026):part==1?float3(.46,.045,.035):float3(.62,.58,.48);
  if(look==19)return part==0?float3(.2,.125,.06):part==1?float3(.055,.24,.12):float3(.6,.56,.45);
  if(look==20)return part==0?float3(.17,.1,.05):part==1?float3(.42,.05,.035):float3(.58,.5,.32);
  if(look==21)return part==0?float3(.12,.075,.045):part==1?float3(.36,.05,.03):float3(.52,.34,.09);
  if(look==23)return part==0?float3(.25,.15,.08):part==1?float3(.05,.22,.19):float3(.4,.07,.045);
  if(look==24)return part==0?float3(.05,.038,.034):part==1?float3(.4,.05,.032):float3(.55,.5,.4);
  return part==0?float3(.2,.13,.07):part==1?float3(.3,.19,.09):float3(.42,.29,.13);
}
float portsAt(float2 q,float y,float shift,float from,float to,float2 w){
  if(y<=0.)return 0.;
  float x=abs(fract(q.x/3.5-shift)-.5)*3.5;
  float inX=clamp((.5-x)/w.x+.5,0.,1.)*step(from*kit_.uLength,q.x)*step(q.x,to*kit_.uLength);
  inX=mix(inX,.28*step(from*kit_.uLength,q.x)*step(q.x,to*kit_.uLength),ramp(1.2,3.,w.x));
  return inX*band(y-.5,y+.46,q.y,w.y);
}
void paint(){
  int kind=int(vKind.x+.5),look=int(vKind.y+.5);
  float damage=vKind.z,nation=vKind.w;
  float3 c=vColour,n=normalize(vNormal2);
  if(!gl_FrontFacing)n=-n;
  float gloss=0.,glow=0.;
  float3 view=normalize(light_.uEye-vWorld);
  if(kind==1){
    float2 q=vUv2,w=max(fwidth(q),float2(.004));
    float3 black=float3(.021,.02,.019),ochre=float3(.40,.215,.035),red=float3(.27,.035,.022),white=float3(.62,.59,.5);
    float4 grain=uNoise.sample(tiled,q*float2(.021,.19));
    if(gl_FrontFacing){
      float stripe=0.;float3 paint=ochre;
      bool each=look==0||look==3||look==5||look==6;
      if(look==4||look==5||look==6)paint=red;
      if(look==5)paint=mix(red,ochre,.35);
      if(look==25)paint=white;
      if(look!=1){
        for(int i=0;i<4;i++){float y=kit_.uPorts[i];if(y>0.&&each)stripe=max(stripe,band(y-.72,y+.68,q.y,w.y));}
        if(!each)stripe=band(kit_.uPorts[0]-.9,(kit_.uPorts[1]>0.?kit_.uPorts[1]:kit_.uPorts[0])+.85,q.y,w.y);
      }
      c=mix(black,paint,stripe);
      if(look==6)for(int i=0;i<4;i++){float y=kit_.uPorts[i];c=mix(c,white,band(y+.74,y+1.3,q.y,w.y));}
      if(look==1||look==4)c=mix(c,float3(.33,.2,.06),band(kit_.uWaist-.42,kit_.uWaist-.24,q.y,w.y)*.8);
      if(look>25){
        // Bare oak below, painted and gilded upper works above, black wales between the rows of guns.
        float3 oak=float3(.235,.125,.042),work=look==26?float3(.026,.022,.02):look==27?float3(.02,.07,.04):float3(.014,.035,.12);
        float over=band(kit_.uWaist-.1,99.,q.y,w.y);
        c=mix(oak,work,over);
        for(int i=0;i<4;i++){float y=kit_.uPorts[i];if(y>0.)c=mix(c,black,band(y-1.14,y-.74,q.y,w.y)*.9);}
        float scroll=ramp(.5,.62,uNoise.sample(tiled,q*float2(.05,.085)).x)*(1.-ramp(.15,.6,w.x));
        float rails=0.;
        for(int i=0;i<5;i++){float y=kit_.uWaist-.05+float(i)*1.05;rails=max(rails,band(y,y+.16,q.y,w.y));}
        c=mix(c,float3(.5,.33,.09),over*max(rails*.85,scroll*.45));
      }
      float port=0.;
      for(int i=0;i<4;i++)port=max(port,portsAt(q,kit_.uPorts[i],glmod(float(i),2.)*.5,-.44,.37,w));
      port=max(port,max(portsAt(q,kit_.uPorts[4],0.,-.44,-.05,w),portsAt(q,kit_.uPorts[4],0.,.25,.36,w)));
      c=mix(c,float3(.006),port);
      float plank=abs(fract(q.y/.31)-.5)*.31;
      c*=1.-.34*(1.-ramp(.0,.02+w.y,plank))*(1.-ramp(.08,.25,w.y));
      c*=.72+.5*grain.z;
      c=mix(c,float3(.13,.085,.05)*(.6+.8*grain.w),1.-ramp(.18,.32,q.y)); // copper
      c*=mix(.5,1.,ramp(.2,1.5,q.y));
      gloss=.35;
      // Shot holes and splintered wood
      float4 hit=uNoise.sample(tiled,q*float2(.11,.15)+nation*.31+floor(kit_.uLength)*.017);
      float torn=ramp(.93-.13*damage,.97-.13*damage,hit.w);
      c=mix(c,float3(.36,.24,.13)*(.5+grain.w),torn*step(.4,q.y));
      c=mix(c,float3(.004),ramp(.96-.13*damage,.99-.13*damage,hit.w)*step(.4,q.y));
    }else c=float3(.38,.23,.075)*(.55+.6*grain.z);
  }else if(kind==2){
    float2 q=vUv2,w=max(fwidth(q),float2(.004));
    bool side=q.x>50.;
    if(side)q.x-=100.;
    float3 gold=float3(.5,.33,.09);
    c=float3(.026,.024,.022);
    float glass=0.,rail=0.;
    for(int i=1;i<5;i++){
      float y=kit_.uPorts[i];
      if(y<=0.)continue;
      float x=abs(fract(q.x/1.45+.5)-.5)*1.45;
      float pane=clamp((.52-x)/w.x+.5,0.,1.)*band(y-.55,y+.62,q.y,w.y);
      float bars=max(1.-ramp(.02,.03+w.x,abs(abs(x)-.18)),1.-ramp(.02,.03+w.y,abs(fract((q.y-y)*2.6)-.5)*.38));
      glass=max(glass,pane*(1.-.6*bars*(1.-ramp(.1,.3,w.x))));
      rail=max(rail,max(band(y-.98,y-.74,q.y,w.y),band(y+.8,y+.95,q.y,w.y)));
      float post=(1.-ramp(.07,.1+w.x,abs(x-.725)))*band(y-.74,y+.8,q.y,w.y);
      rail=max(rail,post*.8);
    }
    float3 trim=look==4||look==6?mix(gold,float3(.4,.06,.03),.45):gold;
    c=mix(c,trim,rail);
    float3 r=reflect(-view,n);
    c=mix(c,float3(.02,.03,.035)+.14*skyColour(float3(r.x,abs(r.y),r.z)),glass);
    // French ships carried a tricolour lozenge on the stern (Fraser).
    if(nation>.5&&nation<1.5&&!side){float2 d=(q-float2(0.,kit_.uUpper+.55))/float2(1.9,.75);float inside=1.-ramp(.95,1.,abs(d.x)+abs(d.y));c=mix(c,d.x<-.3?float3(.02,.05,.3):d.x<.3?float3(.7):float3(.5,.02,.02),inside);}
    c=mix(c,float3(.004),ramp(.95-.2*damage,.98-.2*damage,uNoise.sample(tiled,q*.06+.4).w));
    gloss=.4;
  }else if(kind==3){
    float2 w=fwidth(vUv2);
    float seam=abs(fract(vUv2.y/.26)-.5)*.26;
    c=float3(.36,.255,.15)*(.7+.55*uNoise.sample(tiled,vUv2*float2(.03,.4)).z);
    c*=1.-.5*(1.-ramp(0.,.018+w.y,seam))*(1.-ramp(.06,.2,w.y));
    c=mix(c,float3(.1,.05,.035),damage*.5*uNoise.sample(tiled,vUv2*.04).z);
  }else if(kind==4){
    float2 w=fwidth(vUv2);
    float4 stain=uNoise.sample(tiled,vUv2*.018+.13*nation);
    c=float3(.71,.635,.5)*(.8+.3*stain.z);
    float seam=abs(fract(vUv2.x/.75)-.5)*.75;
    c*=1.-.16*(1.-ramp(.0,.025+w.x,seam))*(1.-ramp(.2,.6,w.x));
    if(vCloth>.5)c*=1.-.14*band(1.7,1.95,vUv2.y,max(w.y,.02))-.14*band(3.4,3.65,vUv2.y,max(w.y,.02));
    c*=1.-.35*damage*stain.w;
    if(look==13)c*=float3(.32,.07,.22);
    if(look==17)c*=float3(1.,.93,.8);
    if(look==23)c*=float3(.74,.6,.42);
    // The red cross on the courses of the Armada
    if(vColour.g<.5&&look==21){float2 d=abs(vUv2-float2(0.,4.3));float ragged=.45+.12*sin(d.x*9.+d.y*9.);c=mix(c,float3(.36,.03,.02),(1.-ramp(ragged,ragged+.12+w.x,min(d.x,d.y)))*step(max(d.x,d.y),3.4));}
    if(vCloth>.4){
      float hole=uNoise.sample(tiled,vUv2*.06+.21*nation+kit_.uLength*.013).w;
      if(hole>1.-.17*damage){discard_fragment();gone_=true;return;}
    }
    float facing=dot(n,light_.uSun);
    float lit=sunlit(vWorld+n*.25);
    float3 light=light_.uSunColour*(max(facing,0.)*.62+max(-facing,0.)*.5*float3(1.,.88,.66))*mix(.25,1.,lit);
    float3 ambient=mix(light_.uHorizon*.42,light_.uZenith*.4+light_.uHorizon*.38,n.y*.5+.5);
    gl_FragColor=float4(inHaze(c*(light+ambient+flashAt(vWorld)*float3(1.,.5,.15)),vWorld),1.);
    
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

    return;
  }
  if(kind>5){
    // Planked wood in its own colour or in those of the fleet
    float2 q=vUv2,w=max(fwidth(q),float2(.004));
    float4 grain=uNoise.sample(tiled,q*float2(.03,.23));
    if(kind==7){
      if(vColour.r<.2)c=coat(look,0);
      else if(vColour.r<.55)c=coat(look,1);
      else if(vColour.r<.85)c=coat(look,2);
      else{
        // Painted lozenges of the castles and stripes of the canopies
        float2 d=abs(fract(float2(q.x*.5+q.y*.62,q.x*.5-q.y*.62))-.5);
        c=mix(coat(look,1),coat(look,2),mix(ramp(.24-w.x,.26+w.x,max(d.x,d.y)),.5,ramp(.5,1.6,w.x)));
      }
    }
    float plank=abs(fract(q.y/.29)-.5)*.29;
    c*=1.-.32*(1.-ramp(.0,.018+w.y,plank))*(1.-ramp(.07,.22,w.y));
    c*=.72+.5*grain.z;
    c*=mix(.42,1.,ramp(.0,.55,vWorld.y));
    float4 hit=uNoise.sample(tiled,q*float2(.11,.15)+kit_.uLength*.017);
    c=mix(c,float3(.36,.24,.13)*(.5+grain.w),ramp(.93-.11*damage,.97-.11*damage,hit.w)*step(.02,damage));
    c=mix(c,float3(.004),ramp(.96-.11*damage,.99-.11*damage,hit.w)*step(.02,damage));
    gloss=.22;
  }
  float lit=sunlit(vWorld+n*.18);
  float d=max(dot(n,light_.uSun),0.);
  float3 ambient=mix(light_.uHorizon*float3(.2,.25,.26),light_.uZenith*.45+light_.uHorizon*.45,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*d*lit+ambient+flashAt(vWorld)*float3(1.2,.6,.2));
  float shine=pow(max(dot(n,normalize(light_.uSun+view)),0.),42.)*gloss*lit;
  colour+=light_.uSunColour*shine*.12+skyColour(reflect(-view,n)*float3(1.,-1.,1.)*sign(reflect(-view,n).y)*-1.)*gloss*.05*pow(1.-max(dot(n,view),0.),3.);
  if(kind==5)colour=c*(light_.uSunColour*.4+light_.uHorizon*.5);
  gl_FragColor=float4(inHaze(colour,vWorld),1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
#undef LINES
vertex Out ropeVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,kit_,view_};
  m.position=points[id].position;m.aColour=float3(points[id].aColour.xyz)/255;m.aId=float4(points[id].aId);m.iPlace=all[nth].iPlace;m.iTurn=all[nth].iTurn;m.iTrim=all[nth].iTrim;m.iFall=all[nth].iFall;m.iTop=all[nth].iTop;m.iSet=all[nth].iSet;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vNormal2=m.vNormal2;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;o.vCloth=m.vCloth;
  return o;
}
fragment float4 ropeInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]]) {
  Fragment m{light_,kit_,uNoise,uShadow};
  m.vWorld=in.vWorld;m.vNormal2=in.vNormal2;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.vCloth=in.vCloth;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace flag {
struct Point {packed_float3 position; packed_float2 uv;};
struct Each {packed_float4 iAt; packed_float2 iWhat;};
struct Out {float4 place [[position]]; float2 vUv2; float3 vWorld; float3 vN; float vCell;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float2 uv; float4 iAt; float2 iWhat; float2 vUv2; float3 vWorld; float3 vN; float vCell; float4 gl_Position; float gl_PointSize;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  float u=position.x+.5,s=iAt.w,blow=clamp(.55+light_.uSwell*.22,0.,1.);
  // The fraction of the cell holds a direction of its own, see streaming(); without one the flag follows the wind.
  float own=fract(iWhat.x+.001),turn=(own-.021)/.45*6.283185;
  float2 dir=own>.01?float2(cos(turn),sin(turn)):light_.uWind,side=float2(-dir.y,dir.x);
  float w=u*7.-light_.uTime*(4.+light_.uSwell)+iWhat.y;
  float sway=sin(w)*.13*u*s,sway2=cos(w)*.9*u;
  float3 p=iAt.xyz+float3(dir.x,0.,dir.y)*u*s*1.5*mix(.8,1.,blow)+float3(side.x,0.,side.y)*sway;
  p.y+=(position.y-.5)*s-u*u*s*.55*(1.-blow);
  vN=normalize(float3(side.x,0.,side.y)-float3(dir.x,0.,dir.y)*sway2*.35);
  vUv2=uv;vCell=iWhat.x;vWorld=p;
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uSheet;
float2 vUv2; float3 vWorld; float3 vN; float vCell; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  // The number arrives a little off on some devices.
  float which=floor(vCell+.5);
  float2 cell=float2(glmod(which,3.),floor(which/3.));
  float3 c=uSheet.sample(edged,float2((cell.x+mix(.01,.99,vUv2.x))/3.,1.-(cell.y+mix(.01,.985,1.-vUv2.y))/14.)).rgb;
  float d=dot(normalize(vN),light_.uSun);
  c*=light_.uSunColour*(.16+.3*abs(d))+light_.uHorizon*.45+light_.uZenith*.2;
  gl_FragColor=float4(inHaze(c,vWorld),1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out flagVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.uv=points[id].uv;m.iAt=all[nth].iAt;m.iWhat=all[nth].iWhat;
  m.paint();
  Out o;o.place=m.gl_Position;o.vUv2=m.vUv2;o.vWorld=m.vWorld;o.vN=m.vN;o.vCell=m.vCell;
  return o;
}
fragment float4 flagInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uSheet [[texture(4)]]) {
  Fragment m{light_,uSheet};
  m.vUv2=in.vUv2;m.vWorld=in.vWorld;m.vN=in.vN;m.vCell=in.vCell;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace steel {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; uchar4 aColour; float aKind; packed_float4 aMount;};
struct Each {packed_float4 iPlace; packed_float4 iTurn; packed_float4 iState;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vNormal2; float3 vColour; float3 vBody; float2 vUv2; float3 vWhat [[flat]]; float vShow [[flat]];};
struct Vertex {
constant Light &light_; constant Kit &kit_; constant float4x4 &view_;
float3 position; float3 normal; float2 uv; float3 aColour; float aKind; float4 aMount; float4 iPlace; float4 iTurn; float4 iState; float3 vWorld; float3 vNormal2; float3 vColour; float3 vBody; float2 vUv2; float3 vWhat; float vShow; float4 gl_Position; float gl_PointSize;















float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

float shotDelay(float3 g,float4 shot){return max(0.,(shot.z-g.x)*shot.w)+fract(sin(g.x*3.7+g.y*5.3)*43.7)*.25;}
float3 spin(float3 v,float4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void paint(){
  float3 p=position;
  #ifdef LINES
  float3 n=float3(0.,1.,0.);float kind=0.;vUv2=float2(0.);
  #else
  float3 n=normal;float kind=aKind;vUv2=uv;
  if(aMount.z<8.){
    int kick=int(aMount.w*.1);
    if(kick>0){
      float s=light_.uShot.x-shotDelay(float3(aMount.x,0.,0.),light_.uShot)-(kick>=500?light_.uShot.y:0.);
      p.x-=float(kick>=500?kick-500:kick)*.01*ramp(0.,.08,s)*(1.-ramp(.16,1.5,s));
    }
    float want=glmod(iState.x-aMount.z+9.42478,6.28319)-3.14159,reach=glmod(aMount.w,10.); // the tens hold how far the barrel can run back
    float a=aMount.z+clamp(want,-reach,reach)*(1.-ramp(reach+.1,reach+.5,abs(want)))*iState.y;
    float c=cos(a),s=sin(a);
    p.xz-=aMount.xy;p.xz=float2(c*p.x-s*p.z,s*p.x+c*p.z)+aMount.xy;n.xz=float2(c*n.x-s*n.z,s*n.x+c*n.z);
  }
  #endif
  vBody=p;vWhat=float3(kind,iState.z,iPlace.w);vShow=iState.w;
  vNormal2=spin(n,iTurn);
  vWorld=spin(p,iTurn)+iPlace.xyz;
  vColour=aColour;
  gl_Position=view_*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; constant Kit &kit_; texture2d<float> uNoise; depth2d<float> uShadow;
float3 vWorld; float3 vNormal2; float3 vColour; float3 vBody; float2 vUv2; float3 vWhat; float vShow; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;













float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}

void paint(){
  if(abs(vWhat.z)>.5&&vBody.x*vWhat.z<4.*sin(vBody.y*1.3)*sin(vBody.z*.7)){discard_fragment();gone_=true;return;}
  if(vShow<-.004&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),float2(.0671,.00584))))>1.+vShow){discard_fragment();gone_=true;return;}
  int kind=int(vWhat.x+.5);float damage=vWhat.y;
  float3 c=vColour,n=normalize(vNormal2),view=normalize(light_.uEye-vWorld);
  if(!gl_FrontFacing)n=-n;
  float2 q=vUv2,w=max(fwidth(q),float2(.004));
  float4 grain=uNoise.sample(tiled,vBody.xy*float2(.03,.05)+vBody.z*.04);
  float gloss=.3;
  if(kind==1){
    // Plates, scuttles, rust, and the boot-topping at the waterline
    float seam=max((1.-ramp(.02,.05+w.y,abs(fract(q.y/2.1)-.5)*2.1))*(1.-ramp(.25,.7,w.y)),(1.-ramp(.02,.05+w.x,abs(fract(q.x/7.3+floor(q.y/2.1)*.5)-.5)*7.3))*(1.-ramp(.25,.7,w.x)));
    c*=1.-.16*seam;
    // Hull UVs are metres before sheer. Use the local deck, leave breaks and
    // gun batteries clear, and omit the lower row on low-freeboard sections.
    float radius=kit_.uScuttles.x,pitch=kit_.uScuttles.y,px=max(w.x,w.y);
    if(radius>0. && px<radius*2.){
      float x=(floor(q.x/pitch)+.5)*pitch;
      float deck=x<kit_.uDeckBreaks.x?kit_.uTop:(x<kit_.uDeckBreaks.z?kit_.uDeckBreaks.y:kit_.uDeckBreaks.w);
      float upper=deck*.65,lower=deck*.35;
      float y=upper-lower>1.6 && q.y<deck*.5?lower:upper;
      float gap=min(abs(x-kit_.uDeckBreaks.x),abs(x-kit_.uDeckBreaks.z));
      if(x>kit_.uLength*.09 && x<kit_.uLength*.93 && gap>.5 && (x<kit_.uScuttles.z || x>kit_.uScuttles.w) && y>1.15 && deck-y>.45){
        float2 p=float2(q.x-x,q.y-y);
        float d=length(p),aa=px*.55,fade=1.-ramp(radius*.5,radius*2.,px);
        float rim=1.-ramp(radius+.022-aa,radius+.022+aa,d);
        float pane=1.-ramp(radius-aa,radius+aa,d);
        c=mix(c,c*(1.1+.45*p.y/radius),rim*fade);
        c=mix(c,float3(.012,.02,.028)+.025*max(0.,p.y/radius),pane*fade);
        gloss=mix(gloss,.6,pane*fade);
      }
    }
    c=mix(c,float3(.2,.1,.05),ramp(.66,.95,uNoise.sample(tiled,q*float2(.09,.006)).w)*.3*ramp(kit_.uTop,0.,q.y));
    c=mix(c,float3(.02,.021,.022),1.-ramp(.75,.85+w.y,q.y));
    c=mix(c,float3(.17,.035,.025),1.-ramp(-.9,-.75,q.y));
    c*=.86+.28*grain.z;
    c*=mix(.72,1.,ramp(.6,2.2,q.y));
  }else if(kind==2){
    float2 r=vBody.xz,f=max(fwidth(r),float2(.004));
    float plank=1.-ramp(.012,.03+f.y,abs(fract(r.y/.24)-.5)*.24);
    c*=(.72+.5*uNoise.sample(tiled,r*float2(.03,.5)).z)*(1.-.4*plank*(1.-ramp(.05,.16,f.y)));
    gloss=.12;
  }else if(kind==3){
    float pane=clamp((.42-abs(fract(q.x/1.15)-.5)*1.15)/w.x+.5,0.,1.)*clamp((q.y-1.25)/w.y+.5,0.,1.)*clamp((2.05-q.y)/w.y+.5,0.,1.);
    float3 r=reflect(-view,n);
    c=mix(c*(.9+.2*grain.z),float3(.015)+.18*skyColour(float3(r.x,abs(r.y),r.z)),pane*step(abs(n.y),.5));
  }else if(kind==7){
    // Recessed glass in the deckhouses, not the riveted armour of kind 6.
    float3 r=reflect(-view,n);
    c+=.12*skyColour(float3(r.x,abs(r.y),r.z));
    gloss=.65;
  }else if(kind==0)c*=.88+.24*grain.z;
  else if(kind==6){
    // Rolled iron: one plate is one step of the pattern, with bolts along its edges. Shot leaves dents and bright scars.
    float2 g=abs(fract(q)-.5),b=float2(abs(fract(q.x)-.5),abs(fract(q.y*6.)-.5));
    float seam=max(ramp(.5-.03-w.x,.5-.01,g.x)*(1.-ramp(.2,.6,w.x)),ramp(.5-.03-w.y,.5-.01,g.y)*(1.-ramp(.2,.6,w.y)));
    float bolt=(1.-ramp(.04,.07+w.x,abs(b.x-.36)))*(1.-ramp(.1,.16+w.y*6.,b.y))*(1.-ramp(.08,.25,max(w.x,w.y*4.)));
    float4 hit=uNoise.sample(tiled,vBody.xy*.031+vBody.z*.037);
    c*=(.8+.35*grain.z)*(1.-.5*seam)*(1.+.5*bolt);
    c=mix(c,float3(.17,.075,.03),ramp(.6,.95,uNoise.sample(tiled,vBody.xz*.05+vBody.y*.21).w)*.35);
    c=mix(c,float3(.3,.29,.28)*(.6+.6*hit.x),ramp(.965-.1*damage,.99-.1*damage,hit.w)*step(.02,damage)*.7);
    gloss=.55;
  }
  // Shell holes and scorched paint
  if(kind<4){
    float4 hit=uNoise.sample(tiled,vBody.xy*.028+vBody.z*.031+kit_.uLength*.017);
    c=mix(c,float3(.03,.027,.025),ramp(.86-.3*damage,.98-.22*damage,hit.z)*.85*step(.02,damage));
    c=mix(c,float3(.004),ramp(.96-.13*damage,.985-.13*damage,hit.w)*step(.02,damage));
  }
  if(!gl_FrontFacing&&abs(vWhat.z)>.5)c=float3(.03,.026,.024);
  float lit=sunlit(vWorld+n*.18),d=max(dot(n,light_.uSun),0.);
  float3 ambient=mix(light_.uHorizon*float3(.22,.26,.27),light_.uZenith*.45+light_.uHorizon*.47,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*d*lit+ambient+flashAt(vWorld)*float3(1.2,.7,.3));
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),38.)*gloss*lit*.1;
  #ifdef LINES
  colour=c*(light_.uSunColour*.4+light_.uHorizon*.5);
  #endif
  float thick=1.;
  #ifdef LINES
  thick=clamp(260.*gl_FragCoord.w,.12,1.); // a line is never thinner than a point of the screen, so far away it covers only part of it
  #endif
  gl_FragColor=float4(inHaze(colour,vWorld),thick);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out steelVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,kit_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aColour=float3(points[id].aColour.xyz)/255;m.aKind=points[id].aKind;m.aMount=points[id].aMount;m.iPlace=all[nth].iPlace;m.iTurn=all[nth].iTurn;m.iState=all[nth].iState;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vNormal2=m.vNormal2;o.vColour=m.vColour;o.vBody=m.vBody;o.vUv2=m.vUv2;o.vWhat=m.vWhat;o.vShow=m.vShow;
  return o;
}
fragment float4 steelInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]]) {
  Fragment m{light_,kit_,uNoise,uShadow};
  m.vWorld=in.vWorld;m.vNormal2=in.vNormal2;m.vColour=in.vColour;m.vBody=in.vBody;m.vUv2=in.vUv2;m.vWhat=in.vWhat;m.vShow=in.vShow;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace stay {
#define LINES
struct Point {packed_float3 position; uchar4 aColour;};
struct Each {packed_float4 iPlace; packed_float4 iTurn; packed_float4 iState;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vNormal2; float3 vColour; float3 vBody; float2 vUv2; float3 vWhat [[flat]]; float vShow [[flat]];};
struct Vertex {
constant Light &light_; constant Kit &kit_; constant float4x4 &view_;
float3 position; float3 aColour; float4 iPlace; float4 iTurn; float4 iState; float3 vWorld; float3 vNormal2; float3 vColour; float3 vBody; float2 vUv2; float3 vWhat; float vShow; float4 gl_Position; float gl_PointSize;
















float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

float shotDelay(float3 g,float4 shot){return max(0.,(shot.z-g.x)*shot.w)+fract(sin(g.x*3.7+g.y*5.3)*43.7)*.25;}
float3 spin(float3 v,float4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void paint(){
  float3 p=position;
  #ifdef LINES
  float3 n=float3(0.,1.,0.);float kind=0.;vUv2=float2(0.);
  #else
  float3 n=normal;float kind=aKind;vUv2=uv;
  if(aMount.z<8.){
    float want=glmod(iState.x-aMount.z+9.42478,6.28319)-3.14159,reach=glmod(aMount.w,10.); // the tens hold how far the barrel can run back
    float a=aMount.z+clamp(want,-reach,reach)*(1.-ramp(reach+.1,reach+.5,abs(want)))*iState.y;
    float c=cos(a),s=sin(a);
    p.xz-=aMount.xy;p.xz=float2(c*p.x-s*p.z,s*p.x+c*p.z)+aMount.xy;n.xz=float2(c*n.x-s*n.z,s*n.x+c*n.z);
  }
  #endif
  vBody=p;vWhat=float3(kind,iState.z,iPlace.w);vShow=iState.w;
  vNormal2=spin(n,iTurn);
  vWorld=spin(p,iTurn)+iPlace.xyz;
  vColour=aColour;
  gl_Position=view_*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; constant Kit &kit_; texture2d<float> uNoise; depth2d<float> uShadow;
float3 vWorld; float3 vNormal2; float3 vColour; float3 vBody; float2 vUv2; float3 vWhat; float vShow; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;













float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}

void paint(){
  if(abs(vWhat.z)>.5&&vBody.x*vWhat.z<4.*sin(vBody.y*1.3)*sin(vBody.z*.7)){discard_fragment();gone_=true;return;}
  if(vShow<-.004&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),float2(.0671,.00584))))>1.+vShow){discard_fragment();gone_=true;return;}
  int kind=int(vWhat.x+.5);float damage=vWhat.y;
  float3 c=vColour,n=normalize(vNormal2),view=normalize(light_.uEye-vWorld);
  if(!gl_FrontFacing)n=-n;
  float2 q=vUv2,w=max(fwidth(q),float2(.004));
  float4 grain=uNoise.sample(tiled,vBody.xy*float2(.03,.05)+vBody.z*.04);
  float gloss=.3;
  if(kind==1){
    // Plates, scuttles, rust, and the boot-topping at the waterline
    float seam=max((1.-ramp(.02,.05+w.y,abs(fract(q.y/2.1)-.5)*2.1))*(1.-ramp(.25,.7,w.y)),(1.-ramp(.02,.05+w.x,abs(fract(q.x/7.3+floor(q.y/2.1)*.5)-.5)*7.3))*(1.-ramp(.25,.7,w.x)));
    c*=1.-.16*seam;
    // Hull UVs are metres before sheer. Use the local deck, leave breaks and
    // gun batteries clear, and omit the lower row on low-freeboard sections.
    float radius=kit_.uScuttles.x,pitch=kit_.uScuttles.y,px=max(w.x,w.y);
    if(radius>0. && px<radius*2.){
      float x=(floor(q.x/pitch)+.5)*pitch;
      float deck=x<kit_.uDeckBreaks.x?kit_.uTop:(x<kit_.uDeckBreaks.z?kit_.uDeckBreaks.y:kit_.uDeckBreaks.w);
      float upper=deck*.65,lower=deck*.35;
      float y=upper-lower>1.6 && q.y<deck*.5?lower:upper;
      float gap=min(abs(x-kit_.uDeckBreaks.x),abs(x-kit_.uDeckBreaks.z));
      if(x>kit_.uLength*.09 && x<kit_.uLength*.93 && gap>.5 && (x<kit_.uScuttles.z || x>kit_.uScuttles.w) && y>1.15 && deck-y>.45){
        float2 p=float2(q.x-x,q.y-y);
        float d=length(p),aa=px*.55,fade=1.-ramp(radius*.5,radius*2.,px);
        float rim=1.-ramp(radius+.022-aa,radius+.022+aa,d);
        float pane=1.-ramp(radius-aa,radius+aa,d);
        c=mix(c,c*(1.1+.45*p.y/radius),rim*fade);
        c=mix(c,float3(.012,.02,.028)+.025*max(0.,p.y/radius),pane*fade);
        gloss=mix(gloss,.6,pane*fade);
      }
    }
    c=mix(c,float3(.2,.1,.05),ramp(.66,.95,uNoise.sample(tiled,q*float2(.09,.006)).w)*.3*ramp(kit_.uTop,0.,q.y));
    c=mix(c,float3(.02,.021,.022),1.-ramp(.75,.85+w.y,q.y));
    c=mix(c,float3(.17,.035,.025),1.-ramp(-.9,-.75,q.y));
    c*=.86+.28*grain.z;
    c*=mix(.72,1.,ramp(.6,2.2,q.y));
  }else if(kind==2){
    float2 r=vBody.xz,f=max(fwidth(r),float2(.004));
    float plank=1.-ramp(.012,.03+f.y,abs(fract(r.y/.24)-.5)*.24);
    c*=(.72+.5*uNoise.sample(tiled,r*float2(.03,.5)).z)*(1.-.4*plank*(1.-ramp(.05,.16,f.y)));
    gloss=.12;
  }else if(kind==3){
    float pane=clamp((.42-abs(fract(q.x/1.15)-.5)*1.15)/w.x+.5,0.,1.)*clamp((q.y-1.25)/w.y+.5,0.,1.)*clamp((2.05-q.y)/w.y+.5,0.,1.);
    float3 r=reflect(-view,n);
    c=mix(c*(.9+.2*grain.z),float3(.015)+.18*skyColour(float3(r.x,abs(r.y),r.z)),pane*step(abs(n.y),.5));
  }else if(kind==7){
    // Recessed glass in the deckhouses, not the riveted armour of kind 6.
    float3 r=reflect(-view,n);
    c+=.12*skyColour(float3(r.x,abs(r.y),r.z));
    gloss=.65;
  }else if(kind==0)c*=.88+.24*grain.z;
  else if(kind==6){
    // Rolled iron: one plate is one step of the pattern, with bolts along its edges. Shot leaves dents and bright scars.
    float2 g=abs(fract(q)-.5),b=float2(abs(fract(q.x)-.5),abs(fract(q.y*6.)-.5));
    float seam=max(ramp(.5-.03-w.x,.5-.01,g.x)*(1.-ramp(.2,.6,w.x)),ramp(.5-.03-w.y,.5-.01,g.y)*(1.-ramp(.2,.6,w.y)));
    float bolt=(1.-ramp(.04,.07+w.x,abs(b.x-.36)))*(1.-ramp(.1,.16+w.y*6.,b.y))*(1.-ramp(.08,.25,max(w.x,w.y*4.)));
    float4 hit=uNoise.sample(tiled,vBody.xy*.031+vBody.z*.037);
    c*=(.8+.35*grain.z)*(1.-.5*seam)*(1.+.5*bolt);
    c=mix(c,float3(.17,.075,.03),ramp(.6,.95,uNoise.sample(tiled,vBody.xz*.05+vBody.y*.21).w)*.35);
    c=mix(c,float3(.3,.29,.28)*(.6+.6*hit.x),ramp(.965-.1*damage,.99-.1*damage,hit.w)*step(.02,damage)*.7);
    gloss=.55;
  }
  // Shell holes and scorched paint
  if(kind<4){
    float4 hit=uNoise.sample(tiled,vBody.xy*.028+vBody.z*.031+kit_.uLength*.017);
    c=mix(c,float3(.03,.027,.025),ramp(.86-.3*damage,.98-.22*damage,hit.z)*.85*step(.02,damage));
    c=mix(c,float3(.004),ramp(.96-.13*damage,.985-.13*damage,hit.w)*step(.02,damage));
  }
  if(!gl_FrontFacing&&abs(vWhat.z)>.5)c=float3(.03,.026,.024);
  float lit=sunlit(vWorld+n*.18),d=max(dot(n,light_.uSun),0.);
  float3 ambient=mix(light_.uHorizon*float3(.22,.26,.27),light_.uZenith*.45+light_.uHorizon*.47,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*d*lit+ambient+flashAt(vWorld)*float3(1.2,.7,.3));
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),38.)*gloss*lit*.1;
  #ifdef LINES
  colour=c*(light_.uSunColour*.4+light_.uHorizon*.5);
  #endif
  float thick=1.;
  #ifdef LINES
  thick=clamp(260.*gl_FragCoord.w,.12,1.); // a line is never thinner than a point of the screen, so far away it covers only part of it
  #endif
  gl_FragColor=float4(inHaze(colour,vWorld),thick);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
#undef LINES
vertex Out stayVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,kit_,view_};
  m.position=points[id].position;m.aColour=float3(points[id].aColour.xyz)/255;m.iPlace=all[nth].iPlace;m.iTurn=all[nth].iTurn;m.iState=all[nth].iState;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vNormal2=m.vNormal2;o.vColour=m.vColour;o.vBody=m.vBody;o.vUv2=m.vUv2;o.vWhat=m.vWhat;o.vShow=m.vShow;
  return o;
}
fragment float4 stayInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],constant Kit &kit_ [[buffer(3)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]]) {
  Fragment m{light_,kit_,uNoise,uShadow};
  m.vWorld=in.vWorld;m.vNormal2=in.vNormal2;m.vColour=in.vColour;m.vBody=in.vBody;m.vUv2=in.vUv2;m.vWhat=in.vWhat;m.vShow=in.vShow;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace beam {
struct Point {packed_float3 position;};
struct Each {packed_float4 iFrom; packed_float4 iTo;};
struct Out {float4 place [[position]]; float vK; float vPower; float3 vN; float3 vV;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float4 iFrom; float4 iTo; float vK; float vPower; float3 vN; float3 vV; float4 gl_Position; float gl_PointSize;

void paint(){
  float3 a=iTo.xyz-iFrom.xyz;float far=length(a);a/=far;
  float3 s=normalize(cross(a,float3(0.,1.,0.))),t=cross(s,a),p=iFrom.xyz+(s*position.x+t*position.y)*far*.045+a*position.z*far;
  vK=position.z;vPower=iFrom.w;vN=normalize(s*position.x+t*position.y);vV=normalize(light_.uEye-p);
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; 
float vK; float vPower; float3 vN; float3 vV; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
void paint(){gl_FragColor=float4(float3(.8,.88,1.)*pow(abs(dot(normalize(vN),normalize(vV))),2.)*mix(.5,.13,vK)*vPower,1.);}
};
vertex Out beamVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.iFrom=all[nth].iFrom;m.iTo=all[nth].iTo;
  m.paint();
  Out o;o.place=m.gl_Position;o.vK=m.vK;o.vPower=m.vPower;o.vN=m.vN;o.vV=m.vV;
  return o;
}
fragment float4 beamInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vK=in.vK;m.vPower=in.vPower;m.vN=in.vN;m.vV=in.vV;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace wake {
struct Point {packed_float3 position;};
struct Each {packed_float4 iAt; packed_float4 iForm;};
struct Out {float4 place [[position]]; float2 vAt; float4 vForm;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float4 iAt; float4 iForm; float2 vAt; float4 vForm; float4 gl_Position; float gl_PointSize;

void paint(){
  float2 q=position.xy*float2(iForm.x*2.1,iForm.y*3.);q.x-=iForm.x*1.1;
  vAt=q;vForm=iForm;
  float2 f=iAt.zw,p=iAt.xy+f*q.x+float2(-f.y,f.x)*q.y;
  gl_Position=float4((p-light_.uMarksAt.xy)*light_.uMarksAt.z*2.,0.,1.);
}
};
struct Fragment {
constant Light &light_; 
float2 vAt; float4 vForm; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;

void paint(){
  float L=vForm.x*.5,B=vForm.y*.5;
  float2 e=float2(vAt.x/L,vAt.y/B);
  float hull=length(float2(pow(abs(e.x),1.6),e.y));
  float ring=ramp(1.55,1.02,hull)*ramp(.6,1.,hull)*(.35+.5*glmod(vForm.w,2.));
  float back=-(vAt.x+L);
  float tail=back>-4.?exp(-back/(L*2.4))*ramp(B*(.75+back/L*.35),0.,abs(vAt.y))*ramp(-4.,3.,back)*max(vForm.z,0.):0.;
  float bow=ramp(3.2,0.,abs(abs(vAt.y)-max(0.,(L-vAt.x)*.24+1.)))*ramp(L*1.15,L*.8,vAt.x)*ramp(-L*1.4,L*.6,vAt.x)*abs(vForm.z);
  float dark=ramp(2.3,.7,hull)*.85;
  // Room inside the hull that the sea leaves out, on ships that float.
  float s=e.x*.5,wide=B*(s>.24?sqrt(max(0.,1.-pow((s-.24)/.26,2.1))):1.-.6*pow(max(0.,(-.2-s)/.3),1.6));
  // The edge runs over two points of the picture, so that the sea can cut it off without steps.
  float dry=step(1.5,vForm.w)*clamp(.5+min((.98-abs(e.x))*L,wide*.94-.1-abs(vAt.y))*light_.uMarksAt.z*4.0,0.,1.);
  gl_FragColor=float4(max(ring,max(tail,bow*.8)),dark,dry,1.);
}
};
vertex Out wakeVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.iAt=all[nth].iAt;m.iForm=all[nth].iForm;
  m.paint();
  Out o;o.place=m.gl_Position;o.place.y=-o.place.y;o.vAt=m.vAt;o.vForm=m.vForm;
  return o;
}
fragment float4 wakeInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vAt=in.vAt;m.vForm=in.vForm;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace rain {
struct Point {packed_float3 position; float aEnd;};
struct Out {float4 place [[position]]; float vA;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float aEnd;  float vA; float4 gl_Position; float gl_PointSize;

void paint(){float3 v=float3(light_.uWind.x*9.,-17.,light_.uWind.y*9.),box=float3(46.,34.,46.);float3 p=position*box+v*light_.uTime;p=glmod(p-light_.uEye+box*.5,box)-box*.5+light_.uEye;vA=ramp(23.,6.,length(p-light_.uEye));p+=v*aEnd*.032;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);}
};
struct Fragment {
constant Light &light_; 
float vA; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
void paint(){gl_FragColor=float4(float3(.62,.68,.72),.42*light_.uRain*vA);}
};
vertex Out rainVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.aEnd=points[id].aEnd;
  m.paint();
  Out o;o.place=m.gl_Position;o.vA=m.vA;
  return o;
}
fragment float4 rainInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vA=in.vA;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace lantern {
struct Point {packed_float4 position;};
struct Out {float4 place [[position]]; float dot [[point_size]]; float vA;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float4 position;  float vA; float4 gl_Position; float gl_PointSize;
void paint(){float4 p=light_.viewMatrix*float4(position.xyz,1.);vA=1.;gl_Position=light_.projectionMatrix*p;gl_PointSize=clamp(900./-p.z,2.5,26.);}
};
struct Fragment {
constant Light &light_; 
float vA; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
void paint(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=float4(float3(1.,.72,.34)*pow(max(0.,1.-r),2.)*1.6,1.);}
};
vertex Out lanternVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;
  m.paint();
  Out o;o.place=m.gl_Position;o.dot=m.gl_PointSize;o.vA=m.vA;
  return o;
}
fragment float4 lanternInk(Out in [[stage_in]],bool front [[front_facing]],float2 spot [[point_coord]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vA=in.vA;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;m.gl_PointCoord=spot;
  m.paint();
  return m.gl_FragColor;
}
}

namespace smoke {
struct Point {packed_float3 position;};
struct Each {packed_float4 iFrom; packed_float4 iMove; packed_float4 iForm;};
struct Out {float4 place [[position]]; float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind [[flat]];};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float4 iFrom; float4 iMove; float4 iForm; float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind; float4 gl_Position; float gl_PointSize;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  float s=light_.uTime-iFrom.w,age=s/max(iMove.w,.001);
  float which=floor(iForm.x+.5);vKind=int(which);vGlow=iForm.x-which;vSeed=iForm.w;vAge=age;
  if(age<0.||age>=1.){gl_Position=float4(2.,2.,2.,1.);return;}
  bool falls=vKind==2||vKind==5;
  float3 p=iFrom.xyz+(falls?iMove.xyz*s-float3(0.,4.9*s*s,0.):iMove.xyz*(1.-exp(-1.9*s))/1.9);
  float drift=falls||vKind==1?.0:1.;
  if(vKind==7){drift=0.;p.xz=iFrom.xz+iMove.xz*s;p.y+=s*iForm.z*.16;}
  p.xz+=light_.uWind*s*(1.5+.7*fract(vSeed*7.3))*drift;
  if(vKind==0)p.y+=s*.16;
  if(vKind==4)p.y+=s*2.6;
  if(vKind==3)p.y+=s*4.;
  float size=mix(iForm.y,iForm.z,vKind==1?sqrt(age):1.-pow(1.-age,2.2));
  if(vKind==0||vKind==4||vKind==6)p.y=max(p.y,size*.5);
  if(vKind==2&&p.y<-1.){gl_Position=float4(2.,2.,2.,1.);return;}
  float a=vSeed*6.283+(vKind==0?s*.03*(fract(vSeed*3.7)-.5):0.),c=cos(a),d=sin(a);
  if(vKind==2||vKind==3){c=1.;d=0.;}
  vAt=position.xy;
  float2 q=float2(c*vAt.x-d*vAt.y,d*vAt.x+c*vAt.y)*size;
  // Columns of water and tongues of flame stand up.
  if(vKind==2)q*=float2(.72,1.3);
  if(vKind==3)q*=float2(.8,1.35);
  float4 mv=light_.viewMatrix*float4(p,1.);
  vFade=clamp((-mv.z-size*.35)/(size*.9+4.),0.,1.);
  mv.xy+=q;
  vWorld=p;
  gl_Position=light_.projectionMatrix*mv;
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise;
float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  float r=length(vAt);
  if(r>1.){discard_fragment();gone_=true;return;}
  float4 n=uNoise.sample(tiled,vAt*.11+float2(vSeed,vSeed*1.7)+vAge*.02);
  float4 m=uNoise.sample(tiled,vAt*.27+float2(vSeed*2.3,vSeed*.6)-vAge*.03);
  // Smoke frays into wisps as it grows old.
  float body=ramp(1.,.3,r+(n.z-.5)*.8+(m.w-.5)*(.35+.45*vAge))*ramp(1.,.72,r);
  // cover hides what lies behind; fire hides less than it shines.
  float3 c;float a,cover=1.;
  if(vKind==1){
    float core=ramp(.75,0.,r+(m.w-.5)*.7);
    a=pow(1.-vAge,1.5)*(core+.22*pow(1.-r,2.))*vFade;
    c=float3(5.,2.4,.7);cover=.4;
  }else if(vKind==3){
    // A flame narrows towards its tip and is torn upwards.
    float4 torn=uNoise.sample(tiled,float2(vAt.x*.2+vSeed*3.1,vAt.y*.09+vSeed-light_.uTime*.16));
    float up=vAt.y*.5+.5,f=ramp(.75,.2,abs(vAt.x)/(1.02-.75*up)+(torn.z-.5)*1.5+(torn.w-.5)*.7)*ramp(1.,.6,r);
    f*=(1.-vAge)*ramp(0.,.12,vAge)*vFade;
    a=f*.75;cover=.55;c=mix(float3(1.7,.2,.012),float3(4.2,1.9,.38),ramp(.25,1.05,f*.7+(.6-up)*.7+(m.z-.5)*.8));
  }else if(vKind==5){
    a=ramp(1.,.3,r);
    c=vGlow<-.1?float3(.12,.085,.055)*(light_.uSunColour*.25+light_.uHorizon*.6):float3(1.6,.55,.12)*(1.-vAge)+.02;
  }else{
    // A round, lumpy shape gives the puff a sunlit and a shaded side.
    float seed=vSeed*6.283;
    float2 e=float2(cos(seed)*vAt.x-sin(seed)*vAt.y,sin(seed)*vAt.x+cos(seed)*vAt.y)*(vKind==2?0.:1.)+(m.xy-.5)*.9+(n.xy-.5)*.9;
    float3 sun=normalize((light_.viewMatrix*float4(light_.uSun,0.)).xyz);
    float lit=.5+.5*dot(normalize(float3(e,.75)),sun);
    c=(vKind==7?mix(float3(.93,.94,.95),float3(.085,.08,.075),clamp(vGlow/.45,0.,1.)):vKind==4?float3(.07,.06,.055):vKind==6?float3(.5,.41,.29):vKind==2?float3(.85):float3(.6,.585,.55))*(light_.uSunColour*(.1+.46*lit*lit)*mix(.72,1.12,ramp(.25,.75,n.z*.6+m.z*.4))+light_.uZenith*.35+light_.uHorizon*.42);
    // The light of a fire reaches the foot of a cloud, not its top.
    float lift=max(vWorld.y,0.)/(light_.uFlashAt.z*.4+4.);c+=flashAt(vWorld)*float3(1.,.42,.12)*.6/(1.+lift*lift);
    if(vGlow>.02&&vKind!=7)c=mix(c,float3(1.5,.5,.1),clamp(vGlow*1.6*pow(max(0.,1.-vAge*7.),2.)*ramp(.35,.7,m.z*.6+n.z*.4),0.,1.));
    a=body*(vKind==2?ramp(1.,.5,vAge)*.8:ramp(0.,.03,vAge)*pow(1.-vAge,1.1)*(vKind==4?.9:vKind==6?.42:.8))*vFade;
    if(vKind==7){c*=mix(.5,1.,ramp(.25,.95,lit));a=min(1.,a*1.45)*(1.-vAge*.35);}
    c=inHaze(c,vWorld);
  }
  gl_FragColor=float4(c,1.);
  gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
  gl_FragColor.rgb=display(gl_FragColor.rgb);
  gl_FragColor=float4(gl_FragColor.rgb*a,a*cover);
}
};
vertex Out smokeVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.iFrom=all[nth].iFrom;m.iMove=all[nth].iMove;m.iForm=all[nth].iForm;
  m.paint();
  Out o;o.place=m.gl_Position;o.vAt=m.vAt;o.vWorld=m.vWorld;o.vAge=m.vAge;o.vSeed=m.vSeed;o.vFade=m.vFade;o.vGlow=m.vGlow;o.vKind=m.vKind;
  return o;
}
fragment float4 smokeInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]]) {
  Fragment m{light_,uNoise};
  m.vAt=in.vAt;m.vWorld=in.vWorld;m.vAge=in.vAge;m.vSeed=in.vSeed;m.vFade=in.vFade;m.vGlow=in.vGlow;m.vKind=in.vKind;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace cloud {
struct Point {packed_float3 position;};
struct Each {packed_float4 iFrom; packed_float4 iMove; packed_float4 iForm;};
struct Out {float4 place [[position]]; float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind [[flat]];};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float4 iFrom; float4 iMove; float4 iForm; float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind; float4 gl_Position; float gl_PointSize;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  float s=light_.uTime-iFrom.w,age=s/max(iMove.w,.001);
  float which=floor(iForm.x+.5);vKind=int(which);vGlow=iForm.x-which;vSeed=iForm.w;vAge=age;
  if(age<0.||age>=1.){gl_Position=float4(2.,2.,2.,1.);return;}
  bool falls=vKind==2||vKind==5;
  float3 p=iFrom.xyz+(falls?iMove.xyz*s-float3(0.,4.9*s*s,0.):iMove.xyz*(1.-exp(-1.9*s))/1.9);
  float drift=falls||vKind==1?.0:1.;
  if(vKind==7){drift=0.;p.xz=iFrom.xz+iMove.xz*s;p.y+=s*iForm.z*.16;}
  p.xz+=light_.uWind*s*(1.5+.7*fract(vSeed*7.3))*drift;
  if(vKind==0)p.y+=s*.16;
  if(vKind==4)p.y+=s*2.6;
  if(vKind==3)p.y+=s*4.;
  float size=mix(iForm.y,iForm.z,vKind==1?sqrt(age):mix(1.-exp(-3.2*s),age,.3));
  if(vKind==0||vKind==4||vKind==6)p.y=max(p.y,size*.5);
  if(vKind==2&&p.y<-1.){gl_Position=float4(2.,2.,2.,1.);return;}
  float a=vSeed*6.283+(vKind==0?s*.03*(fract(vSeed*3.7)-.5):0.),c=cos(a),d=sin(a);
  if(vKind==2||vKind==3){c=1.;d=0.;}
  vAt=position.xy;
  float2 q=float2(c*vAt.x-d*vAt.y,d*vAt.x+c*vAt.y)*size;
  // Columns of water and tongues of flame stand up.
  if(vKind==2)q*=float2(.72,1.3);
  if(vKind==3)q*=float2(.8,1.35);
  float4 mv=light_.viewMatrix*float4(p,1.);
  vFade=clamp((-mv.z-size*.35)/(size*.9+4.),0.,1.);
  mv.xy+=q;
  vWorld=p;
  gl_Position=light_.projectionMatrix*mv;
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise;
float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  float r=length(vAt);
  if(r>1.){discard_fragment();gone_=true;return;}
  float4 n=uNoise.sample(tiled,vAt*.11+float2(vSeed,vSeed*1.7)+vAge*.02);
  float4 m=uNoise.sample(tiled,vAt*.27+float2(vSeed*2.3,vSeed*.6)-vAge*.03);
  // Smoke frays into wisps as it grows old.
  float body=ramp(1.,.3,r+(n.z-.5)*.8+(m.w-.5)*(.35+.45*vAge))*ramp(1.,.72,r);
  // cover hides what lies behind; fire hides less than it shines.
  float3 c;float a,cover=1.;
  if(vKind==1){
    float core=ramp(.75,0.,r+(m.w-.5)*.7);
    a=pow(1.-vAge,1.5)*(core+.22*pow(1.-r,2.))*vFade;
    c=mix(float3(1.5,.24,.015),float3(4.2,1.9,.36),ramp(.05,.8,a));cover=1.;
  }else if(vKind==3){
    // A flame narrows towards its tip and is torn upwards.
    float4 torn=uNoise.sample(tiled,float2(vAt.x*.2+vSeed*3.1,vAt.y*.09+vSeed-light_.uTime*.16));
    float up=vAt.y*.5+.5,f=ramp(.75,.2,abs(vAt.x)/(1.02-.75*up)+(torn.z-.5)*1.5+(torn.w-.5)*.7)*ramp(1.,.6,r);
    f*=(1.-vAge)*ramp(0.,.12,vAge)*vFade;
    a=f*1.;cover=.92;c=mix(float3(1.7,.2,.012),float3(4.2,1.9,.38),ramp(.25,1.05,f*.7+(.6-up)*.7+(m.z-.5)*.8));
  }else if(vKind==5){
    a=ramp(1.,.3,r);
    c=vGlow<-.1?float3(.12,.085,.055)*(light_.uSunColour*.25+light_.uHorizon*.6):float3(1.6,.55,.12)*(1.-vAge)+.02;
  }else{
    // A round, lumpy shape gives the puff a sunlit and a shaded side.
    float seed=vSeed*6.283;
    float2 e=float2(cos(seed)*vAt.x-sin(seed)*vAt.y,sin(seed)*vAt.x+cos(seed)*vAt.y)*(vKind==2?0.:1.)+(m.xy-.5)*.9+(n.xy-.5)*.9;
    float3 sun=normalize((light_.viewMatrix*float4(light_.uSun,0.)).xyz);
    float lit=.5+.5*dot(normalize(float3(e,.75)),sun);
    c=(vKind==7?mix(float3(.93,.94,.95),float3(.085,.08,.075),clamp(vGlow/.45,0.,1.)):vKind==4?float3(.07,.06,.055):vKind==6?float3(.5,.41,.29):vKind==2?float3(.85):float3(.6,.585,.55))*(light_.uSunColour*(.1+.46*lit*lit)*mix(.72,1.12,ramp(.25,.75,n.z*.6+m.z*.4))+light_.uZenith*.35+light_.uHorizon*.42);
    // The light of a fire reaches the foot of a cloud, not its top.
    float lift=max(vWorld.y,0.)/(light_.uFlashAt.z*.4+4.);c+=flashAt(vWorld)*float3(1.,.42,.12)*.6/(1.+lift*lift);
    if(vGlow>.02&&vKind!=7)c=mix(c,float3(1.5,.5,.1),clamp(vGlow*1.6*pow(max(0.,1.-vAge*7.),2.)*ramp(.35,.7,m.z*.6+n.z*.4),0.,1.));
    a=body*(vKind==2?ramp(1.,.5,vAge)*.8:ramp(0.,.03,vAge)*pow(1.-vAge,1.1)*(vKind==4?.9:vKind==6?.42:.95))*vFade;
    if(vKind==7){c*=mix(.5,1.,ramp(.25,.95,lit));a=min(1.,a*1.45)*(1.-vAge*.35);}
    c=inHaze(c,vWorld);
  }
  gl_FragColor=float4(c,1.);
  gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
  gl_FragColor.rgb=display(gl_FragColor.rgb);
  gl_FragColor=float4(gl_FragColor.rgb*a,a*cover);
}
};
vertex Out cloudVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.iFrom=all[nth].iFrom;m.iMove=all[nth].iMove;m.iForm=all[nth].iForm;
  m.paint();
  Out o;o.place=m.gl_Position;o.vAt=m.vAt;o.vWorld=m.vWorld;o.vAge=m.vAge;o.vSeed=m.vSeed;o.vFade=m.vFade;o.vGlow=m.vGlow;o.vKind=m.vKind;
  return o;
}
fragment float4 cloudInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]]) {
  Fragment m{light_,uNoise};
  m.vAt=in.vAt;m.vWorld=in.vWorld;m.vAge=in.vAge;m.vSeed=in.vSeed;m.vFade=in.vFade;m.vGlow=in.vGlow;m.vKind=in.vKind;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace arrow {
struct Point {float aTail;};
struct Each {packed_float4 aFrom; packed_float4 aGo;};
struct Out {float4 place [[position]]; float3 vWorld;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float aTail; float4 aFrom; float4 aGo; float3 vWorld; float4 gl_Position; float gl_PointSize;







float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){
  float s=light_.uTime-aFrom.w;
  if(s<.06||s>aGo.w){gl_Position=float4(2.,2.,2.,1.);return;}
  s-=aTail*.055;
  vWorld=aFrom.xyz+aGo.xyz*s-float3(0.,4.9*s*s,0.);
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; 
float3 vWorld; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;







float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

void paint(){gl_FragColor=float4(inHaze(float3(.05,.04,.03)+light_.uHorizon*.08,vWorld),1.);
  gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
  gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out arrowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.aTail=points[id].aTail;m.aFrom=all[nth].aFrom;m.aGo=all[nth].aGo;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;
  return o;
}
fragment float4 arrowInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vWorld=in.vWorld;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace stand {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; packed_float3 aColour; float aKind;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind [[flat]];};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 normal; float2 uv; float3 aColour; float aKind;  float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 gl_Position; float gl_PointSize;


#ifndef LINES

#endif

void paint(){
  float3 p=position;
    #ifdef LINES
  vKind=0.;vN=float3(0.,1.,0.);vUv2=float2(0.);
  #else
  vKind=aKind;float3 n=normal;vUv2=uv;
  #endif
    #ifndef LINES
  vN=n;
  #endif
  vColour=aColour;vWorld=(float4(p,1.)).xyz;gl_Position=view_*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow; texture2d<float> uSide; texture2d<float> uCloth;
float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}


void paint(){
    int kind=int(vKind+.5);
  float3 c=vColour,n=normalize(vN),view=normalize(light_.uEye-vWorld);
  bool front=gl_FrontFacing;if(!front)n=-n;
  float2 q=vUv2;float gloss=.12,through=0.;
  float4 grain=uNoise.sample(tiled,vWorld.xy*float2(.05,.09)/light_.uScale+vWorld.z*.07/light_.uScale);
  if(kind==1){
    // The painted side, and bare planks within
    if(front){c=uSide.sample(edged,q).rgb;gloss=.22;}
    else c*=.75+.4*uNoise.sample(tiled,vWorld.xy*float2(.08,.9)/light_.uScale).z;
    c*=.88+.24*grain.z;
  }else if(kind==2){
    float2 r=vWorld.xz/light_.uScale,f=max(fwidth(r),float2(.004));float row=floor(r.y/.26);
    float seam=1.-ramp(.012,.03+f.y,abs(fract(r.y/.26)-.5)*.26),butt=(1.-ramp(.02,.05+f.x,abs(fract(r.x/5.2+row*.37)-.5)*5.2));
    c*=(.72+.42*uNoise.sample(tiled,float2(r.x*.03+row*.17,row*.13)).z+.12*uNoise.sample(tiled,r*float2(.05,1.1)).w)*(1.-.45*max(seam,butt)*(1.-ramp(.06,.2,f.y)));
  }else if(kind==3){
    float2 w=max(fwidth(q),float2(.004));
    float pane=clamp((.4-abs(fract(q.x/1.7)-.5)*1.7)/w.x+.5,0.,1.)*clamp((q.y-1.05)/w.y+.5,0.,1.)*clamp((1.85-q.y)/w.y+.5,0.,1.)*step(abs(n.y),.5);
    float3 r=reflect(-view,n);c=mix(c*(.92+.16*grain.z),float3(.02,.03,.04)+.2*skyColour(float3(r.x,abs(r.y),r.z)),pane);
  }else if(kind==4){c*=uCloth.sample(edged,q).rgb*(.9+.2*grain.z);through=.5;gloss=0.;}
  else if(kind==5||kind==8){c*=.62+.75*uNoise.sample(tiled,float2(q.x*.05,q.y*.8)/light_.uScale+vWorld.y*.01/light_.uScale).z;gloss=.3;}
  else if(kind==6)gloss=1.2;
  else if(kind==7){c*=.7+.5*uNoise.sample(tiled,float2(q.x*.3,q.y*2.3)).w+.12*sin(q.y*110.);gloss=.05;}
  else if(kind==8){float f=fwidth(q.x);c*=mix(float3(1.),float3(.27,.18,.04),.3*clamp(1.-abs(fract(q.x*3.+.5)-.5)/3./(.04+f*.7),0.,1.)*(1.-ramp(.1,.3,f)));through=.25;gloss=.05;}
  else if(kind==9){float f=fwidth(q.x)*8.;c*=mix(mix(.4,1.15,1.-abs(fract(q.x*8.)-.5)*2.),.78,ramp(.35,1.1,f));gloss=.7;}
  else if(kind==10){float2 f=fwidth(q),g=.5-abs(fract(q)-.5),e=float2(1.-ramp(.008+f.x*.4,.02+f.x*1.2,g.x),1.-ramp(.008+f.y*.4,.02+f.y*1.2,g.y));c*=1.-.35*max(e.x,e.y)*(1.-ramp(.1,.4,max(f.x,f.y)));gloss=1.;}
  else if(kind==11){float4 s=uSide.sample(edged,q);if(s.a<.5){discard_fragment();gone_=true;return;}c=s.rgb;gloss=.2;}
  else if(kind==18)gloss=1.6;
  else if(kind>=12){
    // The fine sheets of the soldiers, see sheets() in src/tv/stand.js: cloth, leather, fur, mail, scales and tartan shade the colour and stand in relief.
    int k=kind-12;float2 qx=dfdx(q),qy=dfdy(q),size=float2(.875/6.,.875);
    float relief=k==0?.7:k==1?.5:k==2?1.4:k==3?2.:k==4?2.2:.4;
    float2 tx=clamp(qx*size,-size/28.,size/28.),ty=clamp(qy*size,-size/28.,size/28.),cell=float2(float(k)/6.+.0625/6.,.0625);
    float3 s=uCloth.sample(edged,cell+fract(q)*size,gradient2d(tx,ty)).rgb;
    float3 way=float3(.3,.6,.1);float at=dot(s,way),far=1.-ramp(.1,.5,max(length(qx),length(qy)));
    float2 rise=float2(dot(uCloth.sample(edged,cell+fract(q+qx)*size,gradient2d(tx,ty)).rgb,way)-at,dot(uCloth.sample(edged,cell+fract(q+qy)*size,gradient2d(tx,ty)).rgb,way)-at)*relief*far;
    float3 sx=normalize(dfdx(vWorld)),sy=normalize(dfdy(vWorld)),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
    n=normalize(abs(det)*n-sign(det)*(rise.x*r1+rise.y*r2));
    c*=s*(.95+.1*grain.z);gloss=k==3||k==4?.9:k==1?.25:.05;
  }
  else c*=.9+.2*grain.z;
    float lit=sunlit(vWorld+n*.0035*light_.uSpan),d=dot(n,light_.uSun);
  float3 ambient=mix(light_.uHorizon*float3(.26,.28,.28),light_.uZenith*.45+light_.uHorizon*.5,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*(max(d,0.)*lit+max(-d,0.)*through*mix(.45,1.,lit))+ambient*(1.+through*.25));
  float edge=pow(1.-max(dot(n,view),0.),4.);
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),kind==6?60.:30.)*gloss*lit*.12;
  if(kind==18){float3 r=reflect(-view,n);colour+=skyColour(float3(r.x,abs(r.y),r.z))*(.05+.6*edge);}
  if(kind==6){float3 r=reflect(-view,n);colour+=c*skyColour(float3(r.x,abs(r.y),r.z))*.55;}
  colour+=light_.uHorizon*edge*gloss*.1+c*flashAt(vWorld)*float3(1.2,.6,.2);
  #ifdef LINES
  colour=c*(light_.uSunColour*.35+light_.uHorizon*.5);
  #endif
  gl_FragColor=float4(colour,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out standVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aColour=points[id].aColour;m.aKind=points[id].aKind;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vN=m.vN;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;
  return o;
}
fragment float4 standInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]],texture2d<float> uSide [[texture(5)]],texture2d<float> uCloth [[texture(6)]]) {
  Fragment m{light_,uNoise,uShadow,uSide,uCloth};
  m.vWorld=in.vWorld;m.vN=in.vN;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace pane {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; packed_float3 aColour; float aKind;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind [[flat]];};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 normal; float2 uv; float3 aColour; float aKind;  float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 gl_Position; float gl_PointSize;


#ifndef LINES

#endif

void paint(){
  float3 p=position;
    #ifdef LINES
  vKind=0.;vN=float3(0.,1.,0.);vUv2=float2(0.);
  #else
  vKind=aKind;float3 n=normal;vUv2=uv;
  #endif
    #ifndef LINES
  vN=n;
  #endif
  vColour=aColour;vWorld=(float4(p,1.)).xyz;gl_Position=view_*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow; texture2d<float> uSide; texture2d<float> uCloth;
float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}


void paint(){
    int kind=int(vKind+.5);
  float3 c=vColour,n=normalize(vN),view=normalize(light_.uEye-vWorld);
  bool front=gl_FrontFacing;if(!front)n=-n;
  float2 q=vUv2;float gloss=.12,through=0.;
  float4 grain=uNoise.sample(tiled,vWorld.xy*float2(.05,.09)/light_.uScale+vWorld.z*.07/light_.uScale);
  if(kind==1){
    // The painted side, and bare planks within
    if(front){c=uSide.sample(edged,q).rgb;gloss=.22;}
    else c*=.75+.4*uNoise.sample(tiled,vWorld.xy*float2(.08,.9)/light_.uScale).z;
    c*=.88+.24*grain.z;
  }else if(kind==2){
    float2 r=vWorld.xz/light_.uScale,f=max(fwidth(r),float2(.004));float row=floor(r.y/.26);
    float seam=1.-ramp(.012,.03+f.y,abs(fract(r.y/.26)-.5)*.26),butt=(1.-ramp(.02,.05+f.x,abs(fract(r.x/5.2+row*.37)-.5)*5.2));
    c*=(.72+.42*uNoise.sample(tiled,float2(r.x*.03+row*.17,row*.13)).z+.12*uNoise.sample(tiled,r*float2(.05,1.1)).w)*(1.-.45*max(seam,butt)*(1.-ramp(.06,.2,f.y)));
  }else if(kind==3){
    float2 w=max(fwidth(q),float2(.004));
    float pane=clamp((.4-abs(fract(q.x/1.7)-.5)*1.7)/w.x+.5,0.,1.)*clamp((q.y-1.05)/w.y+.5,0.,1.)*clamp((1.85-q.y)/w.y+.5,0.,1.)*step(abs(n.y),.5);
    float3 r=reflect(-view,n);c=mix(c*(.92+.16*grain.z),float3(.02,.03,.04)+.2*skyColour(float3(r.x,abs(r.y),r.z)),pane);
  }else if(kind==4){c*=uCloth.sample(edged,q).rgb*(.9+.2*grain.z);through=.5;gloss=0.;}
  else if(kind==5||kind==8){c*=.62+.75*uNoise.sample(tiled,float2(q.x*.05,q.y*.8)/light_.uScale+vWorld.y*.01/light_.uScale).z;gloss=.3;}
  else if(kind==6)gloss=1.2;
  else if(kind==7){c*=.7+.5*uNoise.sample(tiled,float2(q.x*.3,q.y*2.3)).w+.12*sin(q.y*110.);gloss=.05;}
  else if(kind==8){float f=fwidth(q.x);c*=mix(float3(1.),float3(.27,.18,.04),.3*clamp(1.-abs(fract(q.x*3.+.5)-.5)/3./(.04+f*.7),0.,1.)*(1.-ramp(.1,.3,f)));through=.25;gloss=.05;}
  else if(kind==9){float f=fwidth(q.x)*8.;c*=mix(mix(.4,1.15,1.-abs(fract(q.x*8.)-.5)*2.),.78,ramp(.35,1.1,f));gloss=.7;}
  else if(kind==10){float2 f=fwidth(q),g=.5-abs(fract(q)-.5),e=float2(1.-ramp(.008+f.x*.4,.02+f.x*1.2,g.x),1.-ramp(.008+f.y*.4,.02+f.y*1.2,g.y));c*=1.-.35*max(e.x,e.y)*(1.-ramp(.1,.4,max(f.x,f.y)));gloss=1.;}
  else if(kind==11){float4 s=uSide.sample(edged,q);if(s.a<.5){discard_fragment();gone_=true;return;}c=s.rgb;gloss=.2;}
  else if(kind==18)gloss=1.6;
  else if(kind>=12){
    // The fine sheets of the soldiers, see sheets() in src/tv/stand.js: cloth, leather, fur, mail, scales and tartan shade the colour and stand in relief.
    int k=kind-12;float2 qx=dfdx(q),qy=dfdy(q),size=float2(.875/6.,.875);
    float relief=k==0?.7:k==1?.5:k==2?1.4:k==3?2.:k==4?2.2:.4;
    float2 tx=clamp(qx*size,-size/28.,size/28.),ty=clamp(qy*size,-size/28.,size/28.),cell=float2(float(k)/6.+.0625/6.,.0625);
    float3 s=uCloth.sample(edged,cell+fract(q)*size,gradient2d(tx,ty)).rgb;
    float3 way=float3(.3,.6,.1);float at=dot(s,way),far=1.-ramp(.1,.5,max(length(qx),length(qy)));
    float2 rise=float2(dot(uCloth.sample(edged,cell+fract(q+qx)*size,gradient2d(tx,ty)).rgb,way)-at,dot(uCloth.sample(edged,cell+fract(q+qy)*size,gradient2d(tx,ty)).rgb,way)-at)*relief*far;
    float3 sx=normalize(dfdx(vWorld)),sy=normalize(dfdy(vWorld)),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
    n=normalize(abs(det)*n-sign(det)*(rise.x*r1+rise.y*r2));
    c*=s*(.95+.1*grain.z);gloss=k==3||k==4?.9:k==1?.25:.05;
  }
  else c*=.9+.2*grain.z;
    float lit=sunlit(vWorld+n*.0035*light_.uSpan),d=dot(n,light_.uSun);
  float3 ambient=mix(light_.uHorizon*float3(.26,.28,.28),light_.uZenith*.45+light_.uHorizon*.5,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*(max(d,0.)*lit+max(-d,0.)*through*mix(.45,1.,lit))+ambient*(1.+through*.25));
  float edge=pow(1.-max(dot(n,view),0.),4.);
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),kind==6?60.:30.)*gloss*lit*.12;
  if(kind==18){float3 r=reflect(-view,n);colour+=skyColour(float3(r.x,abs(r.y),r.z))*(.05+.6*edge);}
  if(kind==6){float3 r=reflect(-view,n);colour+=c*skyColour(float3(r.x,abs(r.y),r.z))*.55;}
  colour+=light_.uHorizon*edge*gloss*.1+c*flashAt(vWorld)*float3(1.2,.6,.2);
  #ifdef LINES
  colour=c*(light_.uSunColour*.35+light_.uHorizon*.5);
  #endif
  gl_FragColor=float4(colour,clamp(q.x+.5*edge,0.,1.));
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out paneVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aColour=points[id].aColour;m.aKind=points[id].aKind;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vN=m.vN;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;
  return o;
}
fragment float4 paneInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]],texture2d<float> uSide [[texture(5)]],texture2d<float> uCloth [[texture(6)]]) {
  Fragment m{light_,uNoise,uShadow,uSide,uCloth};
  m.vWorld=in.vWorld;m.vN=in.vN;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace line {
#define LINES
struct Point {packed_float3 position; packed_float3 aColour;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind [[flat]];};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 aColour;  float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 gl_Position; float gl_PointSize;



#ifndef LINES

#endif

void paint(){
  float3 p=position;
    #ifdef LINES
  vKind=0.;vN=float3(0.,1.,0.);vUv2=float2(0.);
  #else
  vKind=aKind;float3 n=normal;vUv2=uv;
  #endif
    #ifndef LINES
  vN=n;
  #endif
  vColour=aColour;vWorld=(float4(p,1.)).xyz;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow; texture2d<float> uSide; texture2d<float> uCloth;
float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}


void paint(){
    int kind=int(vKind+.5);
  float3 c=vColour,n=normalize(vN),view=normalize(light_.uEye-vWorld);
  bool front=gl_FrontFacing;if(!front)n=-n;
  float2 q=vUv2;float gloss=.12,through=0.;
  float4 grain=uNoise.sample(tiled,vWorld.xy*float2(.05,.09)/light_.uScale+vWorld.z*.07/light_.uScale);
  if(kind==1){
    // The painted side, and bare planks within
    if(front){c=uSide.sample(edged,q).rgb;gloss=.22;}
    else c*=.75+.4*uNoise.sample(tiled,vWorld.xy*float2(.08,.9)/light_.uScale).z;
    c*=.88+.24*grain.z;
  }else if(kind==2){
    float2 r=vWorld.xz/light_.uScale,f=max(fwidth(r),float2(.004));float row=floor(r.y/.26);
    float seam=1.-ramp(.012,.03+f.y,abs(fract(r.y/.26)-.5)*.26),butt=(1.-ramp(.02,.05+f.x,abs(fract(r.x/5.2+row*.37)-.5)*5.2));
    c*=(.72+.42*uNoise.sample(tiled,float2(r.x*.03+row*.17,row*.13)).z+.12*uNoise.sample(tiled,r*float2(.05,1.1)).w)*(1.-.45*max(seam,butt)*(1.-ramp(.06,.2,f.y)));
  }else if(kind==3){
    float2 w=max(fwidth(q),float2(.004));
    float pane=clamp((.4-abs(fract(q.x/1.7)-.5)*1.7)/w.x+.5,0.,1.)*clamp((q.y-1.05)/w.y+.5,0.,1.)*clamp((1.85-q.y)/w.y+.5,0.,1.)*step(abs(n.y),.5);
    float3 r=reflect(-view,n);c=mix(c*(.92+.16*grain.z),float3(.02,.03,.04)+.2*skyColour(float3(r.x,abs(r.y),r.z)),pane);
  }else if(kind==4){c*=uCloth.sample(edged,q).rgb*(.9+.2*grain.z);through=.5;gloss=0.;}
  else if(kind==5||kind==8){c*=.62+.75*uNoise.sample(tiled,float2(q.x*.05,q.y*.8)/light_.uScale+vWorld.y*.01/light_.uScale).z;gloss=.3;}
  else if(kind==6)gloss=1.2;
  else if(kind==7){c*=.7+.5*uNoise.sample(tiled,float2(q.x*.3,q.y*2.3)).w+.12*sin(q.y*110.);gloss=.05;}
  else if(kind==8){float f=fwidth(q.x);c*=mix(float3(1.),float3(.27,.18,.04),.3*clamp(1.-abs(fract(q.x*3.+.5)-.5)/3./(.04+f*.7),0.,1.)*(1.-ramp(.1,.3,f)));through=.25;gloss=.05;}
  else if(kind==9){float f=fwidth(q.x)*8.;c*=mix(mix(.4,1.15,1.-abs(fract(q.x*8.)-.5)*2.),.78,ramp(.35,1.1,f));gloss=.7;}
  else if(kind==10){float2 f=fwidth(q),g=.5-abs(fract(q)-.5),e=float2(1.-ramp(.008+f.x*.4,.02+f.x*1.2,g.x),1.-ramp(.008+f.y*.4,.02+f.y*1.2,g.y));c*=1.-.35*max(e.x,e.y)*(1.-ramp(.1,.4,max(f.x,f.y)));gloss=1.;}
  else if(kind==11){float4 s=uSide.sample(edged,q);if(s.a<.5){discard_fragment();gone_=true;return;}c=s.rgb;gloss=.2;}
  else if(kind==18)gloss=1.6;
  else if(kind>=12){
    // The fine sheets of the soldiers, see sheets() in src/tv/stand.js: cloth, leather, fur, mail, scales and tartan shade the colour and stand in relief.
    int k=kind-12;float2 qx=dfdx(q),qy=dfdy(q),size=float2(.875/6.,.875);
    float relief=k==0?.7:k==1?.5:k==2?1.4:k==3?2.:k==4?2.2:.4;
    float2 tx=clamp(qx*size,-size/28.,size/28.),ty=clamp(qy*size,-size/28.,size/28.),cell=float2(float(k)/6.+.0625/6.,.0625);
    float3 s=uCloth.sample(edged,cell+fract(q)*size,gradient2d(tx,ty)).rgb;
    float3 way=float3(.3,.6,.1);float at=dot(s,way),far=1.-ramp(.1,.5,max(length(qx),length(qy)));
    float2 rise=float2(dot(uCloth.sample(edged,cell+fract(q+qx)*size,gradient2d(tx,ty)).rgb,way)-at,dot(uCloth.sample(edged,cell+fract(q+qy)*size,gradient2d(tx,ty)).rgb,way)-at)*relief*far;
    float3 sx=normalize(dfdx(vWorld)),sy=normalize(dfdy(vWorld)),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
    n=normalize(abs(det)*n-sign(det)*(rise.x*r1+rise.y*r2));
    c*=s*(.95+.1*grain.z);gloss=k==3||k==4?.9:k==1?.25:.05;
  }
  else c*=.9+.2*grain.z;
    float lit=sunlit(vWorld+n*.0035*light_.uSpan),d=dot(n,light_.uSun);
  float3 ambient=mix(light_.uHorizon*float3(.26,.28,.28),light_.uZenith*.45+light_.uHorizon*.5,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*(max(d,0.)*lit+max(-d,0.)*through*mix(.45,1.,lit))+ambient*(1.+through*.25));
  float edge=pow(1.-max(dot(n,view),0.),4.);
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),kind==6?60.:30.)*gloss*lit*.12;
  if(kind==18){float3 r=reflect(-view,n);colour+=skyColour(float3(r.x,abs(r.y),r.z))*(.05+.6*edge);}
  if(kind==6){float3 r=reflect(-view,n);colour+=c*skyColour(float3(r.x,abs(r.y),r.z))*.55;}
  colour+=light_.uHorizon*edge*gloss*.1+c*flashAt(vWorld)*float3(1.2,.6,.2);
  #ifdef LINES
  colour=c*(light_.uSunColour*.35+light_.uHorizon*.5);
  #endif
  gl_FragColor=float4(colour,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
#undef LINES
vertex Out lineVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.aColour=points[id].aColour;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vN=m.vN;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;
  return o;
}
fragment float4 lineInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]],texture2d<float> uSide [[texture(5)]],texture2d<float> uCloth [[texture(6)]]) {
  Fragment m{light_,uNoise,uShadow,uSide,uCloth};
  m.vWorld=in.vWorld;m.vN=in.vN;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace used {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; packed_float3 aColour; float aKind;};
struct Each {packed_float4 iX; packed_float4 iY; packed_float4 iZ; packed_float4 iTint; packed_float4 iGlow; packed_float4 iLamp; packed_float4 iShine;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind [[flat]]; float4 vGlow; float4 vLamp; float4 vShine; float vRough;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 normal; float2 uv; float3 aColour; float aKind; float4 iX; float4 iY; float4 iZ; float4 iTint; float4 iGlow; float4 iLamp; float4 iShine; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 vGlow; float4 vLamp; float4 vShine; float vRough; float4 gl_Position; float gl_PointSize;


#ifndef LINES

#endif


void paint(){
  float4 q=float4(position,1.);float3 p=float3(dot(iX,q),dot(iY,q),dot(iZ,q));if(aKind>21.5){float3 at=float3(iX.w,iY.w,iZ.w),f=normalize(light_.uEye-at),r=normalize(cross(float3(0.,1.,0.),f));if(aKind!=23.&&aKind!=25.)p=at+r*position.x*iX.x+cross(f,r)*position.y*iY.y;}vGlow=iGlow;vRough=iTint.w-1.;vLamp=iLamp;vShine=iShine;
    #ifdef LINES
  vKind=0.;vN=float3(0.,1.,0.);vUv2=float2(0.);
  #else
  vKind=aKind;float3 n=float3(dot(iX.xyz,normal),dot(iY.xyz,normal),dot(iZ.xyz,normal));vUv2=uv;
  #endif
    #ifndef LINES
  vN=n;
  #endif
  vColour=aColour*iTint.xyz;vWorld=(float4(p,1.)).xyz;gl_Position=view_*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow; texture2d<float> uSide; texture2d<float> uCloth;
float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 vGlow; float4 vLamp; float4 vShine; float vRough; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}



void paint(){
    int kind=int(vKind+.5);if(kind>20&&kind!=23&&kind!=25){float4 s=uSide.sample(edged,vUv2);gl_FragColor=kind==24?float4(display(vColour),1.)*s.a*vGlow.w:float4(display(s.rgb)*vGlow.w,kind==21?s.a*vGlow.w:0.);return;}
  float3 c=vColour,n=normalize(vN),view=normalize(light_.uEye-vWorld);
  bool front=gl_FrontFacing;if(!front)n=-n;
  float2 q=vUv2;float gloss=.12,through=0.;
  float4 grain=uNoise.sample(tiled,vWorld.xy*float2(.05,.09)/light_.uScale+vWorld.z*.07/light_.uScale);
  if(kind==1){
    // The painted side, and bare planks within
    if(front){c=uSide.sample(edged,q).rgb;gloss=.22;}
    else c*=.75+.4*uNoise.sample(tiled,vWorld.xy*float2(.08,.9)/light_.uScale).z;
    c*=.88+.24*grain.z;
  }else if(kind==2){
    float2 r=vWorld.xz/light_.uScale,f=max(fwidth(r),float2(.004));float row=floor(r.y/.26);
    float seam=1.-ramp(.012,.03+f.y,abs(fract(r.y/.26)-.5)*.26),butt=(1.-ramp(.02,.05+f.x,abs(fract(r.x/5.2+row*.37)-.5)*5.2));
    c*=(.72+.42*uNoise.sample(tiled,float2(r.x*.03+row*.17,row*.13)).z+.12*uNoise.sample(tiled,r*float2(.05,1.1)).w)*(1.-.45*max(seam,butt)*(1.-ramp(.06,.2,f.y)));
  }else if(kind==3){
    float2 w=max(fwidth(q),float2(.004));
    float pane=clamp((.4-abs(fract(q.x/1.7)-.5)*1.7)/w.x+.5,0.,1.)*clamp((q.y-1.05)/w.y+.5,0.,1.)*clamp((1.85-q.y)/w.y+.5,0.,1.)*step(abs(n.y),.5);
    float3 r=reflect(-view,n);c=mix(c*(.92+.16*grain.z),float3(.02,.03,.04)+.2*skyColour(float3(r.x,abs(r.y),r.z)),pane);
  }else if(kind==4){c*=uCloth.sample(edged,q).rgb*(.9+.2*grain.z);through=.5;gloss=0.;}
  else if(kind==5||kind==8){c*=.62+.75*uNoise.sample(tiled,float2(q.x*.05,q.y*.8)/light_.uScale+vWorld.y*.01/light_.uScale).z;gloss=.3;}
  else if(kind==6)gloss=1.2;
  else if(kind==7){c*=.7+.5*uNoise.sample(tiled,float2(q.x*.3,q.y*2.3)).w+.12*sin(q.y*110.);gloss=.05;}
  else if(kind==8){float f=fwidth(q.x);c*=mix(float3(1.),float3(.27,.18,.04),.3*clamp(1.-abs(fract(q.x*3.+.5)-.5)/3./(.04+f*.7),0.,1.)*(1.-ramp(.1,.3,f)));through=.25;gloss=.05;}
  else if(kind==9){float f=fwidth(q.x)*8.;c*=mix(mix(.4,1.15,1.-abs(fract(q.x*8.)-.5)*2.),.78,ramp(.35,1.1,f));gloss=.7;}
  else if(kind==10){float2 f=fwidth(q),g=.5-abs(fract(q)-.5),e=float2(1.-ramp(.008+f.x*.4,.02+f.x*1.2,g.x),1.-ramp(.008+f.y*.4,.02+f.y*1.2,g.y));c*=1.-.35*max(e.x,e.y)*(1.-ramp(.1,.4,max(f.x,f.y)));gloss=1.;}
  else if(kind==11){float4 s=uSide.sample(edged,q);if(s.a<.5){discard_fragment();gone_=true;return;}c=s.rgb;gloss=.2;}
  else if(kind==20){c*=uSide.sample(edged,q).rgb;gloss=.05;}
  else if(kind==23)gloss=1.6;
  else if(kind==25){float4 s=uSide.sample(edged,q);c*=s.rgb/max(s.a,.02);gloss=.05;}
  else if(kind==18)gloss=1.6;
  else if(kind>=12){
    // The fine sheets of the soldiers, see sheets() in src/tv/stand.js: cloth, leather, fur, mail, scales and tartan shade the colour and stand in relief.
    int k=kind-12;float2 qx=dfdx(q),qy=dfdy(q),size=float2(.875/6.,.875);
    float relief=k==0?.7:k==1?.5:k==2?1.4:k==3?2.:k==4?2.2:.4;
    float2 tx=clamp(qx*size,-size/28.,size/28.),ty=clamp(qy*size,-size/28.,size/28.),cell=float2(float(k)/6.+.0625/6.,.0625);
    float3 s=uCloth.sample(edged,cell+fract(q)*size,gradient2d(tx,ty)).rgb;
    float3 way=float3(.3,.6,.1);float at=dot(s,way),far=1.-ramp(.1,.5,max(length(qx),length(qy)));
    float2 rise=float2(dot(uCloth.sample(edged,cell+fract(q+qx)*size,gradient2d(tx,ty)).rgb,way)-at,dot(uCloth.sample(edged,cell+fract(q+qy)*size,gradient2d(tx,ty)).rgb,way)-at)*relief*far;
    float3 sx=normalize(dfdx(vWorld)),sy=normalize(dfdy(vWorld)),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
    n=normalize(abs(det)*n-sign(det)*(rise.x*r1+rise.y*r2));
    c*=s*(.95+.1*grain.z);gloss=k==3||k==4?.9:k==1?.25:.05;
  }
  else c*=.9+.2*grain.z;
    float lit=sunlit(vWorld+n*.0035*light_.uSpan),d=dot(n,light_.uSun);
  float3 ambient=mix(light_.uHorizon*float3(.26,.28,.28),light_.uZenith*.45+light_.uHorizon*.5,n.y*.5+.5);
  float3 colour=(kind==6?.4:1.)*c*(light_.uSunColour*(max(d,0.)*lit+max(-d,0.)*through*mix(.45,1.,lit))+ambient*(1.+through*.25));
  float edge=pow(1.-max(dot(n,view),0.),4.);
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),kind==6?60.:30.)*gloss*lit*.12;
  if(kind==18){float3 r=reflect(-view,n);colour+=skyColour(float3(r.x,abs(r.y),r.z))*(.05+.6*edge);}
  if(kind==6){float3 r=reflect(-view,n);float dim=max(vRough-.1,0.)*.45,pane=ramp(.45-dim,.7+dim*.6,r.y)*ramp(.15-dim,.5+dim,abs(fract(r.x*1.3+r.z*.6)-.5)*2.);colour*=vRough>0.?.55:1.;colour+=(vRough>0.?1.25:1.)*c*(mix(light_.uHorizon*(.06+dim*.4),light_.uHorizon*.55+light_.uZenith*.35,ramp(-.35-dim,.8+dim,r.y))+pane*light_.uHorizon*.55);}
  float seen=1.;if(kind==23){float3 r=reflect(-view,n);float rim=pow(1.-max(dot(n,view),0.),2.2),pane=ramp(.45,.6,r.y)*ramp(.2,.4,abs(fract(r.x*1.3+r.z*.6)-.5)*2.);seen=clamp(mix(vGlow.w,.75,rim)+pane*.22,0.,1.);colour+=(light_.uHorizon*.35+light_.uZenith*.2)*(rim+pane);}
  if(vRough>0.&&kind==0){float3 r=reflect(-view,n);colour+=skyColour(float3(r.x,abs(r.y),r.z))*(.04+.5*edge)*(1.-min(vRough,1.));}
  colour+=light_.uHorizon*edge*gloss*.1+c*flashAt(vWorld)*float3(1.2,.6,.2);
  #ifdef LINES
  colour=c*(light_.uSunColour*.35+light_.uHorizon*.5);
  #endif
  float3 lamp=vLamp.xyz-vWorld;float away=max(length(lamp),.04);
  if(kind==25)seen=uSide.sample(edged,q).a*vGlow.w;colour+=vGlow.xyz*(kind==20||kind==25?uSide.sample(edged,q).rgb:float3(1.))+c*vShine.xyz*max(dot(n,lamp/away),0.)*pow(away,-1.7)*.32;
  gl_FragColor=float4(colour,kind==23||kind==25?seen:vGlow.w>.94?1.:clamp(vGlow.w+.5*edge,0.,1.));
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out usedVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aColour=points[id].aColour;m.aKind=points[id].aKind;m.iX=all[nth].iX;m.iY=all[nth].iY;m.iZ=all[nth].iZ;m.iTint=all[nth].iTint;m.iGlow=all[nth].iGlow;m.iLamp=all[nth].iLamp;m.iShine=all[nth].iShine;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vN=m.vN;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;o.vGlow=m.vGlow;o.vLamp=m.vLamp;o.vShine=m.vShine;o.vRough=m.vRough;
  return o;
}
fragment float4 usedInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]],texture2d<float> uSide [[texture(5)]],texture2d<float> uCloth [[texture(6)]]) {
  Fragment m{light_,uNoise,uShadow,uSide,uCloth};
  m.vWorld=in.vWorld;m.vN=in.vN;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.vGlow=in.vGlow;m.vLamp=in.vLamp;m.vShine=in.vShine;m.vRough=in.vRough;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace skin {
struct Point {packed_float3 position; packed_float3 normal; uchar4 aColour; uchar4 aBone; uchar4 aWeight;};
struct Each {packed_float4 iX; packed_float4 iY; packed_float4 iZ; packed_float4 iTint; packed_float4 iGlow;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind [[flat]]; float4 vGlow; float3 vRest; float3 vBentX; float3 vBentY; float3 vBentZ; float vShiny; float3 vGrain;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 normal; float3 aColour; float4 aBone; float4 aWeight; float4 iX; float4 iY; float4 iZ; float4 iTint; float4 iGlow; float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 vGlow; float3 vRest; float3 vBentX; float3 vBentY; float3 vBentZ; float vShiny; float3 vGrain; float4 gl_Position; float gl_PointSize;


#ifndef LINES

#endif


void paint(){
  float4 q=float4(position,1.);float3 limbNormal=normal;vGlow=iGlow;
  if(aBone.w>=37.){
    float arm=iGlow.x,leg=iGlow.y,cut=iGlow.z,angle=0.,py=0.,pz=0.,dz=0.;
    if(arm!=0.&&abs(q.x)>.153&&q.y>.636){
      angle=-(arm<0.?1.:ramp(.153,.183,abs(q.x))*(1.-ramp(1.008,1.094,q.y)))*(arm>3.?arm-3.:abs(arm));
      py=1.052;pz=.065;
      if(arm>3.)dz=.014*sin(arm-3.)*ramp(1.058,1.17,q.y)*(1.-ramp(1.19,1.32,q.y));
    }else if(leg!=0.){
      angle=(leg<0.?1.:1.-ramp(.352,.466,q.y))*(leg>3.?leg-3.:abs(leg));py=.407;pz=.068;
      if(leg>3.)dz=-.012*sin(leg-3.)*ramp(.42,.54,q.y)*(1.-ramp(.59,.75,q.y));
    }
    float ca=cos(angle),sa=sin(angle);
    q.yz=float2(py+ca*(q.y-py)-sa*(q.z-pz),pz+sa*(q.y-py)+ca*(q.z-pz)+dz);
    limbNormal.yz=float2(ca*normal.y-sa*normal.z,sa*normal.y+ca*normal.z);
    vGlow.xyz=float3(0.,0.,cut==0.?1.:cut<2.?cut-1.-q.x:cut<5.?cut-4.-q.z:cut-6.-q.y);
  }
  float3 p=float3(dot(iX,q),dot(iY,q),dot(iZ,q));vShiny=aWeight.w/255.;vRest=position/max(iTint.w,.001);vBentX=iX.xyz;vBentY=iY.xyz;vBentZ=iZ.xyz;
    #ifdef LINES
  vKind=0.;vN=float3(0.,1.,0.);vUv2=float2(0.);
  #else
  vKind=aBone.w;float3 n=normalize(float3(dot(iX.xyz,limbNormal),dot(iY.xyz,limbNormal),dot(iZ.xyz,limbNormal))+1e-6);vUv2=float2(0.);
  #endif
    #ifndef LINES
  vN=n;
  #endif
  vGrain=aColour*2.-1.;vColour=(aBone.w==37.||aBone.w==40.?float3(1.):aColour*aColour)*iTint.xyz;vWorld=(float4(p,1.)).xyz;gl_Position=view_*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow; texture2d<float> uSide; texture2d<float> uCloth;
float3 vWorld; float3 vN; float3 vColour; float2 vUv2; float vKind; float4 vGlow; float3 vRest; float3 vBentX; float3 vBentY; float3 vBentZ; float vShiny; float3 vGrain; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;









float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}




float h3(float3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(float3 x){float3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+float3(1,0,0)),f.x),mix(h3(i+float3(0,1,0)),h3(i+float3(1,1,0)),f.x),f.y),mix(mix(h3(i+float3(0,0,1)),h3(i+float3(1,0,1)),f.x),mix(h3(i+float3(0,1,1)),h3(i+float3(1,1,1)),f.x),f.y),f.z);}
float crack(float3 p,float w){return ramp(0.,w,abs(n3(p)-.5));}
float coat0(float3 p){float3 q=p+n3(p*.3)*1.5;return n3(q*float3(.28,1.,1.))*.4+n3(q*float3(.6,2.4,2.4))*.35+n3(q*float3(1.1,5.,5.))*.25;}
float coat1(float3 p){return n3(p*.55)*.65+n3(p*1.7)*.35;}
float coat2(float3 p){float w=n3(p*.22);return n3(p*float3(1.,.13,1.)+w*2.)*.7+n3(p*float3(3.,.3,3.))*.3;}
float coat3(float3 p){float3 q=p+float3(n3(p*.35),n3(p*.35+9.),n3(p*.35+21.))*2.4;return crack(q*float3(.3,.75,.5),.2)*.24+crack(q*float3(1.1,.8,.9)+4.,.3)*.2+crack(q*2.3,.4)*.16+n3(p*4.)*.12+n3(p*.18)*.28;}
float coat4(float3 p){float3 q=p*1.15,i=floor(q);float a=9.,b=9.;for(int k=0;k<27;k++){float3 c=i+float3(float(k%3)-1.,float((k/3)%3)-1.,float(k/9)-1.),d=c+.5+.38*(float3(h3(c),h3(c+7.),h3(c+13.))-.5)*2.-q;float l=dot(d,d);if(l<a){b=a;a=l;}else if(l<b)b=l;}return ramp(.0,.28,sqrt(b)-sqrt(a))*.6+n3(p*.2)*.25+n3(p*3.)*.15;}
float coat5(float3 p){float3 q=p*float3(.42,1.,1.)+float3(0.,.35,.2)*n3(p*.25);float3 i=floor(q);float a=9.,b=9.,lie=0.;for(int k=0;k<27;k++){float3 c=i+float3(float(k%3)-1.,float((k/3)%3)-1.,float(k/9)-1.),d=c+.5+.3*(float3(h3(c),h3(c+7.),h3(c+13.))-.5)*2.-q;float l=dot(d,d);if(l<a){b=a;a=l;lie=d.x;}else if(l<b)b=l;}return ramp(0.,.3,sqrt(b)-sqrt(a))*.14+clamp(.5+lie*.7,0.,1.)*.46+n3(p*float3(1.,6.,6.))*.26+.07;}
float coat6(float3 p){return n3(p*.2)*.5+n3(p*.05)*.5;}
float tissue0(float3 p){float3 g=normalize(vGrain+1e-5);float l=dot(p,g);float3 q=p-g*l+n3(p*.12)*1.2;return n3(q*.5+g*l*.025)*.45+n3(q*1.25+g*l*.05)*.35+n3(q*3.+g*l*.1)*.2;}
float tissue1(float3 p){return n3(p*.22)*.4+n3(p*.9)*.3+n3(p*3.1)*.3;}
float tissue2(float3 p){return n3(p*.16)*.5+n3(p*1.1)*.2+ramp(.2,.42,n3(p*4.2))*.3;}
float tissue3(float3 p){return n3(p*.3)*.35+(1.-abs(n3(p*2.6)-.5)*2.)*.65;}

float tissue5(float3 p){float w=n3(p*.05)*3.;return n3(p*float3(1.,.035,1.)+w)*.6+n3(p*float3(3.1,.06,3.1)+w)*.4;}
float coat(int k,float3 p){return k==0?coat0(p):k==1?coat1(p):k==2?coat2(p):k==3?coat3(p):k==4?coat4(p):k==5?coat5(p):k==6?coat6(p):k==7?tissue0(p):k==8?tissue1(p):k==9?tissue2(p):k==10?tissue3(p):k==12?tissue5(p):tissue1(p);}
void paint(){
    int kind=int(vKind+.5);
  float3 c=vColour,n=normalize(vN),view=normalize(light_.uEye-vWorld);
  bool front=gl_FrontFacing;if(!front)n=-n;
  float2 q=vUv2;float gloss=.12,through=0.;
  float4 grain=uNoise.sample(tiled,vWorld.xy*float2(.05,.09)/light_.uScale+vWorld.z*.07/light_.uScale);
  if(kind==1){
    // The painted side, and bare planks within
    if(front){c=uSide.sample(edged,q).rgb;gloss=.22;}
    else c*=.75+.4*uNoise.sample(tiled,vWorld.xy*float2(.08,.9)/light_.uScale).z;
    c*=.88+.24*grain.z;
  }else if(kind==2){
    float2 r=vWorld.xz/light_.uScale,f=max(fwidth(r),float2(.004));float row=floor(r.y/.26);
    float seam=1.-ramp(.012,.03+f.y,abs(fract(r.y/.26)-.5)*.26),butt=(1.-ramp(.02,.05+f.x,abs(fract(r.x/5.2+row*.37)-.5)*5.2));
    c*=(.72+.42*uNoise.sample(tiled,float2(r.x*.03+row*.17,row*.13)).z+.12*uNoise.sample(tiled,r*float2(.05,1.1)).w)*(1.-.45*max(seam,butt)*(1.-ramp(.06,.2,f.y)));
  }else if(kind==3){
    float2 w=max(fwidth(q),float2(.004));
    float pane=clamp((.4-abs(fract(q.x/1.7)-.5)*1.7)/w.x+.5,0.,1.)*clamp((q.y-1.05)/w.y+.5,0.,1.)*clamp((1.85-q.y)/w.y+.5,0.,1.)*step(abs(n.y),.5);
    float3 r=reflect(-view,n);c=mix(c*(.92+.16*grain.z),float3(.02,.03,.04)+.2*skyColour(float3(r.x,abs(r.y),r.z)),pane);
  }else if(kind==4){c*=uCloth.sample(edged,q).rgb*(.9+.2*grain.z);through=.5;gloss=0.;}
  else if(kind==5||kind==8){c*=.62+.75*uNoise.sample(tiled,float2(q.x*.05,q.y*.8)/light_.uScale+vWorld.y*.01/light_.uScale).z;gloss=.3;}
  else if(kind==6)gloss=1.2;
  else if(kind==7){c*=.7+.5*uNoise.sample(tiled,float2(q.x*.3,q.y*2.3)).w+.12*sin(q.y*110.);gloss=.05;}
  else if(kind==8){float f=fwidth(q.x);c*=mix(float3(1.),float3(.27,.18,.04),.3*clamp(1.-abs(fract(q.x*3.+.5)-.5)/3./(.04+f*.7),0.,1.)*(1.-ramp(.1,.3,f)));through=.25;gloss=.05;}
  else if(kind==9){float f=fwidth(q.x)*8.;c*=mix(mix(.4,1.15,1.-abs(fract(q.x*8.)-.5)*2.),.78,ramp(.35,1.1,f));gloss=.7;}
  else if(kind==10){float2 f=fwidth(q),g=.5-abs(fract(q)-.5),e=float2(1.-ramp(.008+f.x*.4,.02+f.x*1.2,g.x),1.-ramp(.008+f.y*.4,.02+f.y*1.2,g.y));c*=1.-.35*max(e.x,e.y)*(1.-ramp(.1,.4,max(f.x,f.y)));gloss=1.;}
  else if(kind==11){float4 s=uSide.sample(edged,q);if(s.a<.5){discard_fragment();gone_=true;return;}c=s.rgb;gloss=.2;}
  else if(kind>=30){
    int k=kind-30;float far=1.-ramp(.45,2.,length(fwidth(vRest))),high=mix(.5,coat(k,vRest),far);
    if(k<7){c*=.72*(k==6?.92+.16*high:.66+.62*high);gloss=k==6?1.1:k==3||k==4?.3:.1;through=k<3?.12:0.;}
    else{
      c*=k==7?.7+.5*high:k==8?.8+.36*high:k==9?.76+.3*high:k==10?.88+.2*high:k==11?.8+.36*high:.45+1.1*high;gloss=k==9||k==10?.12:k==12?.4:.8;through=k==10?.1:0.;if(k==10){float3 rest=vRest*0.000900+float3((vGrain.x*.5+.5)*.12-.0602353,(vGrain.y*.5+.5)*.12-.0098824,(vGrain.z*.5+.5)*.12-.0602353),dye=c;float wet=0.;const float3 nailAt[20]={float3(0.32520,0.73490,0.16090),float3(0.30770,0.67270,0.17720),float3(0.27700,0.66420,0.18540),float3(0.24970,0.67590,0.18630),float3(0.22090,0.68810,0.17420),float3(-0.32650,0.73510,0.16110),float3(-0.30890,0.67280,0.17710),float3(-0.27840,0.66410,0.18550),float3(-0.25060,0.67580,0.18650),float3(-0.22250,0.68800,0.17420),float3(-0.08530,0.01200,0.22340),float3(0.08410,0.01200,0.22330),float3(-0.10600,0.00800,0.22910),float3(0.10500,0.00840,0.22860),float3(-0.12030,0.00590,0.22200),float3(0.11930,0.00570,0.22200),float3(-0.13350,0.00340,0.20830),float3(0.13200,0.00360,0.20790),float3(-0.14330,0.00240,0.18980),float3(0.14240,0.00210,0.18940)};const float4 nailWay[20]={float4(0.36400,-0.83500,0.41300,0.00710),float4(0.14600,-0.60600,0.78200,0.00530),float4(0.07300,-0.57200,0.81700,0.00580),float4(0.06400,-0.39100,0.91800,0.00530),float4(-0.09200,-0.67000,0.73600,0.00430),float4(-0.39700,-0.79700,0.45500,0.00720),float4(-0.14600,-0.60500,0.78300,0.00560),float4(-0.10500,-0.57600,0.81100,0.00570),float4(0.00900,-0.38700,0.92200,0.00550),float4(0.10300,-0.67100,0.73400,0.00410),float4(-0.33500,-0.08200,0.93800,0.00680),float4(0.37300,-0.05500,0.92600,0.00680),float4(-0.27700,-0.18700,0.94200,0.00350),float4(0.24100,-0.12400,0.96200,0.00350),float4(-0.02800,-0.10800,0.99400,0.00350),float4(0.01900,-0.16500,0.98600,0.00350),float4(-0.17300,-0.29600,0.93900,0.00260),float4(0.12100,-0.24400,0.96200,0.00270),float4(-0.12300,-0.16700,0.97800,0.00180),float4(0.17800,-0.12800,0.97600,0.00190)};const float4 nailUp[20]={float4(0.75400,0.00400,-0.65700,0.00610),float4(0.18400,-0.76000,-0.62400,0.00460),float4(0.10300,-0.81000,-0.57700,0.00510),float4(0.14900,-0.90600,-0.39700,0.00460),float4(-0.10100,-0.72900,-0.67700,0.00380),float4(-0.75500,0.00100,-0.65600,0.00620),float4(-0.18400,-0.76100,-0.62300,0.00490),float4(-0.14600,-0.79700,-0.58600,0.00500),float4(0.02100,-0.92200,-0.38700,0.00480),float4(0.11200,-0.72500,-0.67900,0.00350),float4(0.03500,0.99400,0.10000,0.00850),float4(-0.04800,0.99600,0.07900,0.00850),float4(0.00000,0.98100,0.19500,0.00440),float4(-0.01600,0.99100,0.13200,0.00440),float4(0.00300,0.99400,0.10800,0.00440),float4(-0.00100,0.98600,0.16500,0.00440),float4(-0.01800,0.95500,0.29700,0.00330),float4(0.00600,0.96900,0.24600,0.00330),float4(0.00300,0.98600,0.16900,0.00230),float4(-0.01200,0.99100,0.13300,0.00230)};
{float3 p=float3(abs(rest.x),rest.yz);float2 b=(p.xy-float2(.088,1.198))/.0125,c=(p.xy-float2(.036,1.5))/.02;float knee=(p.y-.45)/.035,r=dot(b,b),smile=1.-pow(p.x/.027,2.),lip=p.y-1.4702;
float lips=smile<0.||p.z<.15?0.:ramp(-.0078*sqrt(smile),-.0055*sqrt(smile),lip)*(1.-ramp(.0045*sqrt(smile),.0066*sqrt(smile)-.0012*exp(-pow(p.x/.004,2.)),lip)),nipple=exp(-r*r*r)*step(.12,p.z),warm=exp(-dot(c,c))*step(.14,p.z)*.5+exp(-knee*knee)*step(.08,p.z)*step(p.x,.2)*.35+(1.-ramp(.66,.76,p.y))*step(.215,p.x)*.4+(1.-ramp(0.,.05,p.y))*ramp(.1,.2,p.z)*.4;
dye*=mix(float3(1.),float3(.8,.5,.47),clamp(lips*.8+nipple*.7+warm*.55,0.,1.));wet=lips*.45;
if(p.z>.13&&p.x>.014&&p.x<.046&&abs(p.y-1.5275)<.012){
  // The open eyes: white, brown iris, pupil, and the dark line of the lashes.
  float t=clamp((p.x-.0152)/.0278,0.,1.),arc=pow(4.*t*(1.-t),.62),up=1.5252+.0028*t+.0058*arc,low=1.5252+.0028*t-.0042*arc,e=max(fwidth(p.y),.0002);
  float open=ramp(low-e,low+e,p.y)*(1.-ramp(up-e,up+e,p.y))*step(.004,arc),far=length((p.xy-float2(.0292,1.5277))),iris=1.-ramp(.0056-e,.0056+e,far);
  float3 eye=mix(float3(.74,.69,.64),mix(float3(.2,.1,.045),float3(.42,.24,.1),ramp(.0022,.0052,far)*(.7+.3*sin(atan2(p.y-1.5277,p.x-.0292)*28.))),iris);eye*=1.-(1.-ramp(.0021-e,.0021+e,far))*.93;eye*=.55+.45*ramp(0.,.0028,up-p.y);
  dye=mix(dye,eye,open);wet=max(wet,open);
  dye*=1.-.75*(1.-ramp(.0003,.0011,abs(p.y-up-.0003)))*ramp(.0,.25,arc);dye*=1.-.3*(1.-ramp(.0002,.0008,abs(p.y-low)))*ramp(.3,.7,arc);
}}if(rest.y<.05||(rest.y<.9&&abs(rest.x)>.2))for(int i=0;i<20;i++){float3 d=rest-nailAt[i];if(dot(d,d)>.0004)continue;float3 way=nailWay[i].xyz,up=nailUp[i].xyz;float v=dot(d,way)/nailWay[i].w,u=dot(d,cross(way,up))/nailUp[i].w;if(dot(d,up)<-.0045)continue;
  float tip=v>0.?.75:1.,edge=pow(abs(u),3.)+pow(abs(v)*mix(1.,.95,tip),3.),e=.06,on=1.-ramp(1.-e,1.+e,edge);
  dye*=1.-.3*(1.-ramp(.0,.35,abs(edge-1.08)));dye=mix(dye,mix(mix(float3(.83,.55,.48),float3(.86,.67,.6),1.-ramp(-.75,-.5,v+u*u*.3)),float3(.86,.77,.68),ramp(.62,.74,v+u*u*.15)),on*.6);wet=max(wet,on*.35);}
c=dye;gloss+=wet*.8;}
      if(vShiny>.01){float3 v=vRest*.13+n3(vRest*.3)*.7;float net=(1.-ramp(.0,.045,abs(n3(v)-.5)))*.8+(1.-ramp(.0,.05,abs(n3(v*2.3+7.)-.5)))*.4;c=mix(c,float3(.42,.03,.05),net*vShiny*far);}
    }
    if(far>.02){
      float3 slope=float3(coat(k,vRest+float3(.2,0.,0.)),coat(k,vRest+float3(0.,.2,0.)),coat(k,vRest+float3(0.,0.,.2)))-coat(k,vRest);
      float3 lean=float3(dot(vBentX,slope),dot(vBentY,slope),dot(vBentZ,slope))*(k==6?.4:k==5?.9:k==0?1.1:k<7?1.7:k==11?.13:k==8?.5:k==7?.95:k==9?.55:k==12?1.5:.3)*far;
      n=normalize(n-lean+n*dot(n,lean));
    }
  }
  else if(kind==0)gloss=.1+vShiny*1.8;
  else if(kind==18)gloss=1.6;
  else if(kind>=12){
    // The fine sheets of the soldiers, see sheets() in src/tv/stand.js: cloth, leather, fur, mail, scales and tartan shade the colour and stand in relief.
    int k=kind-12;float2 qx=dfdx(q),qy=dfdy(q),size=float2(.875/6.,.875);
    float relief=k==0?.7:k==1?.5:k==2?1.4:k==3?2.:k==4?2.2:.4;
    float2 tx=clamp(qx*size,-size/28.,size/28.),ty=clamp(qy*size,-size/28.,size/28.),cell=float2(float(k)/6.+.0625/6.,.0625);
    float3 s=uCloth.sample(edged,cell+fract(q)*size,gradient2d(tx,ty)).rgb;
    float3 way=float3(.3,.6,.1);float at=dot(s,way),far=1.-ramp(.1,.5,max(length(qx),length(qy)));
    float2 rise=float2(dot(uCloth.sample(edged,cell+fract(q+qx)*size,gradient2d(tx,ty)).rgb,way)-at,dot(uCloth.sample(edged,cell+fract(q+qy)*size,gradient2d(tx,ty)).rgb,way)-at)*relief*far;
    float3 sx=normalize(dfdx(vWorld)),sy=normalize(dfdy(vWorld)),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
    n=normalize(abs(det)*n-sign(det)*(rise.x*r1+rise.y*r2));
    c*=s*(.95+.1*grain.z);gloss=k==3||k==4?.9:k==1?.25:.05;
  }
  else c*=.9+.2*grain.z;
    float lit=sunlit(vWorld+n*.0035*light_.uSpan),d=dot(n,light_.uSun);
  float3 ambient=mix(light_.uHorizon*float3(.26,.28,.28),light_.uZenith*.45+light_.uHorizon*.5,n.y*.5+.5);
  float3 colour=c*(light_.uSunColour*(max(d,0.)*lit+max(-d,0.)*through*mix(.45,1.,lit))+ambient*(1.+through*.25));
  float edge=pow(1.-max(dot(n,view),0.),4.);
  colour+=light_.uSunColour*pow(max(dot(n,normalize(light_.uSun+view)),0.),kind==6?60.:30.)*gloss*lit*.12;
  if(kind==18){float3 r=reflect(-view,n);colour+=skyColour(float3(r.x,abs(r.y),r.z))*(.05+.6*edge);}
  if(kind==6){float3 r=reflect(-view,n);colour+=c*skyColour(float3(r.x,abs(r.y),r.z))*.55;}
  colour+=light_.uHorizon*edge*gloss*.1+c*flashAt(vWorld)*float3(1.2,.6,.2);
  #ifdef LINES
  colour=c*(light_.uSunColour*.35+light_.uHorizon*.5);
  #endif
  if(kind>=37){if(vGlow.z<0.){discard_fragment();gone_=true;return;}}else{colour+=vGlow.xyz;}
  gl_FragColor=float4(colour,vGlow.w>.94?1.:clamp(vGlow.w*(.25+1.6*pow(1.-abs(dot(n,view)),2.)),0.,1.));
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out skinVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.aColour=float3(points[id].aColour.xyz)/255;m.aBone=float4(points[id].aBone);m.aWeight=float4(points[id].aWeight);m.iX=(float4(all[points[id].aBone.x].iX)*m.aWeight.x+float4(all[points[id].aBone.y].iX)*m.aWeight.y+float4(all[points[id].aBone.z].iX)*m.aWeight.z)/255;m.iY=(float4(all[points[id].aBone.x].iY)*m.aWeight.x+float4(all[points[id].aBone.y].iY)*m.aWeight.y+float4(all[points[id].aBone.z].iY)*m.aWeight.z)/255;m.iZ=(float4(all[points[id].aBone.x].iZ)*m.aWeight.x+float4(all[points[id].aBone.y].iZ)*m.aWeight.y+float4(all[points[id].aBone.z].iZ)*m.aWeight.z)/255;m.iTint=all[points[id].aBone.x].iTint;m.iGlow=all[points[id].aBone.x].iGlow;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vN=m.vN;o.vColour=m.vColour;o.vUv2=m.vUv2;o.vKind=m.vKind;o.vGlow=m.vGlow;o.vRest=m.vRest;o.vBentX=m.vBentX;o.vBentY=m.vBentY;o.vBentZ=m.vBentZ;o.vShiny=m.vShiny;o.vGrain=m.vGrain;
  return o;
}
fragment float4 skinInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]],texture2d<float> uSide [[texture(5)]],texture2d<float> uCloth [[texture(6)]]) {
  Fragment m{light_,uNoise,uShadow,uSide,uCloth};
  m.vWorld=in.vWorld;m.vN=in.vN;m.vColour=in.vColour;m.vUv2=in.vUv2;m.vKind=in.vKind;m.vGlow=in.vGlow;m.vRest=in.vRest;m.vBentX=in.vBentX;m.vBentY=in.vBentY;m.vBentZ=in.vBentZ;m.vShiny=in.vShiny;m.vGrain=in.vGrain;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace resin {
struct Point {packed_float3 position; packed_float3 normal; float aLift;};
struct Out {float4 place [[position]]; float3 vWorld; float vSide; float2 vSlope;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 normal; float aLift;  float3 vWorld; float vSide; float2 vSlope; float4 gl_Position; float gl_PointSize;







float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}

float relief(float2 p){
  float2 e=float2(p.x*2.,p.y*light_.uSpan*2./light_.uHull.y);
  float nearHull=ramp(.86,1.34,length(float2(pow(abs(e.x),2.2),e.y)));
  float2 sea=p+float2(light_.uHull.z,0.);
  float swell=sin(dot(sea,float2(21.,9.))-light_.uTime*1.35)
    +sin(dot(sea,float2(13.,-25.))+light_.uTime*1.12)*.7
    +sin(dot(sea,float2(31.,47.))-light_.uTime*1.73)*.35;
  float shoulder=abs(e.y)-(.1+2.25*(1.-e.x));
  float bow=ramp(.45,.87,e.x)*(1.-ramp(.97,1.08,e.x));
  float ridge=bow*exp(-shoulder*shoulder*19.)*(.86+.14*sin(48.*p.x+light_.uTime*3.));
  float trail=(1.-ramp(-1.04,-.85,e.x))*exp(-e.y*e.y*3.);
  float underway=max(0.,light_.uHull.w-1.);
  return (.0012+.0026*nearHull)*swell+min(1.,light_.uHull.w)*(.25+.75*underway)*(.005*ridge+.003*trail*sin(90.*sea.x+light_.uTime*4.));
}
void paint(){
  float3 p=position;vSide=normal.y;vSlope=float2(0.);
  if(vSide>.5){
    float2 q=p.xz/light_.uSpan;float h=relief(q);
    float lift=ramp(0.,1.,aLift);
    p.y=h*light_.uSpan*lift;
    vSlope=float2(relief(q+float2(.002,0.))-h,relief(q+float2(0.,.002))-h)*lift/.002;
  }
  vWorld=p;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow;
float3 vWorld; float vSide; float2 vSlope; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;

#ifndef OPEN

#endif






float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}


void paint(){
    float3 view=normalize(light_.uEye-vWorld);float2 p=vWorld.xz/light_.uSpan+float2(light_.uHull.z,0.);
  // Wind ripples cross the displaced surface at two finer scales.
  float4 a=uNoise.sample(tiled,p*float2(1.7,3.8)+float2(.008,-.003)*light_.uTime);
  float4 b=uNoise.sample(tiled,p*float2(5.2,9.3)+float2(-.004,.012)*light_.uTime);
  float2 slope=vSlope+(a.xy-.502)*.34+(b.xy-.502)*.17;
  float3 n=normalize(float3(-slope.x,1.,-slope.y));
  float lit=sunlit(vWorld+float3(0.,.004*light_.uSpan,0.));
  float3 deep=float3(.004,.033,.068),shallow=float3(.014,.166,.197);
  float foam=0.;
  float3 c=mix(deep,shallow,ramp(.22,.91,.72*a.z+.28*b.w));
  if(vSide>.5){
    float2 e=float2(vWorld.x/light_.uHull.x*2.,vWorld.z/light_.uHull.y*2.);
    float hull=length(float2(pow(abs(e.x),2.2),e.y));
    float spray=uNoise.sample(tiled,p*float2(9.,16.)+float2(.045*light_.uTime,0.)).w;
    float bubbles=ramp(.35,.76,spray*.65+b.z*.35);
    float edge=abs(hull-1.+.11*(a.z-.5));
    float fringe=(1.-ramp(.012,.19,edge))*bubbles;
    float shoulder=abs(abs(e.y)-(.1+2.25*(1.-e.x)+.12*(b.w-.5)));
    float bow=ramp(.44,.9,e.x)*(1.-ramp(.99,1.08,e.x))*(1.-ramp(.03,.24,shoulder));
    float trail=abs(e.y+.22*(a.w-.5));
    float wake=(1.-ramp(-1.04,-.85,e.x))*(1.-ramp(.04,.77,trail));
    float crest=ramp(.72,.91,a.z*.63+b.w*.37);
    float underway=max(0.,light_.uHull.w-1.);
    float diverging=abs(abs(e.y)-(1.01+.36*(.72-e.x)+.13*(a.z-.5)));
    float wash=(1.-ramp(.0,.28,diverging))*(1.-ramp(.31,.77,e.x));
    foam=clamp(fringe*(.29+.46*underway)+(bow*.99+wake*.92+wash*.54)*bubbles*(.12+underway)+crest*.14,0.,.9)*min(1.,light_.uHull.w);
    c*=1.-.35*(1.-ramp(.0,.32,edge))*min(1.,light_.uHull.w);
  }else{
    // A band of light under the meniscus gives the exposed edge depth.
    n=float3(0.,0.,sign(view.z));
    float depth=max(0.,-vWorld.y/light_.uSpan);
    c=mix(deep*.54,shallow*(.58+.37*a.z),exp(-depth*120.));
    c+=float3(.05,.13,.13)*exp(-depth*550.)*(.25+b.z);
  }
  float f=.035+.965*pow(1.-clamp(dot(n,view),0.,1.),5.);
  float3 r=reflect(-view,n),colour=c*(light_.uSunColour*(.25+.75*lit)*max(n.y,.25)*.6+light_.uHorizon*.55+light_.uZenith*.3);
  colour=mix(colour,skyColour(float3(r.x,abs(r.y),r.z)),f*(vSide>.5?.69:.11));
  float shine=clamp(dot(n,normalize(light_.uSun+view)),0.,1.);
  colour+=light_.uSunColour*(pow(shine,85.)*.14+pow(shine,420.)*.93)*lit*(1.-foam);
  colour=mix(colour,float3(.78,.89,.87)*(.48+.52*lit),foam);
  colour+=flashAt(vWorld)*float3(.9,.42,.12)*(.12+f);
  gl_FragColor=float4(colour,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out resinVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.aLift=points[id].aLift;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vSide=m.vSide;o.vSlope=m.vSlope;
  return o;
}
fragment float4 resinInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]]) {
  Fragment m{light_,uNoise,uShadow};
  m.vWorld=in.vWorld;m.vSide=in.vSide;m.vSlope=in.vSlope;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace card {
struct Point {packed_float3 position; packed_float2 uv;};
struct Out {float4 place [[position]]; float2 vUv2;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float2 uv;  float2 vUv2; float4 gl_Position; float gl_PointSize;
void paint(){vUv2=uv;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(position,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uSide;
float2 vUv2; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
void paint(){gl_FragColor=uSide.sample(edged,vUv2);
gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out cardVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.uv=points[id].uv;
  m.paint();
  Out o;o.place=m.gl_Position;o.vUv2=m.vUv2;
  return o;
}
fragment float4 cardInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uSide [[texture(5)]]) {
  Fragment m{light_,uSide};
  m.vUv2=in.vUv2;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace shadow {
struct Point {packed_float3 position; packed_float2 uv;};
struct Out {float4 place [[position]]; float2 vUv2;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float2 uv;  float2 vUv2; float4 gl_Position; float gl_PointSize;
void paint(){vUv2=uv;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(position,1.);}
};
struct Fragment {
constant Light &light_; 
float2 vUv2; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
void paint(){float r=(length(vUv2-.5)*128.-10.)/54.;gl_FragColor=float4(0.,0.,0.,r<.55?mix(.62,.32,clamp(r/.55,0.,1.)):mix(.32,0.,clamp((r-.55)/.45,0.,1.)));}
};
vertex Out shadowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.uv=points[id].uv;
  m.paint();
  Out o;o.place=m.gl_Position;o.vUv2=m.vUv2;
  return o;
}
fragment float4 shadowInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vUv2=in.vUv2;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace ground {
struct Point {packed_float3 position;};
struct Out {float4 place [[position]]; float2 vUv2;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position;  float2 vUv2; float4 gl_Position; float gl_PointSize;
void paint(){vUv2=position.xy*.5+.5;gl_Position=float4(position.xy,.99999,1.);}
};
struct Fragment {
constant Light &light_; 
float2 vUv2; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;
void paint(){float2 p=(vUv2-float2(.5,.7))/float2(1.2,.9);gl_FragColor=float4(mix(mix(float3(.973,.98,.976),float3(.875,.91,.91),clamp(length(p),0.,1.)),mix(float3(.106,.133,.149),float3(.043,.059,.071),clamp(length(p),0.,1.)),light_.uRain),1.);}
};
vertex Out groundVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;
  m.paint();
  Out o;o.place=m.gl_Position;o.vUv2=m.vUv2;
  return o;
}
fragment float4 groundInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_,};
  m.vUv2=in.vUv2;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}

namespace coast {
struct Point {packed_float3 position; packed_float3 normal; packed_float3 aColour;};
struct Out {float4 place [[position]]; float3 vWorld; float3 vN; float3 vC;};
struct Vertex {
constant Light &light_; constant float4x4 &view_;
float3 position; float3 normal; float3 aColour;  float3 vWorld; float3 vN; float3 vC; float4 gl_Position; float gl_PointSize;
void paint(){vWorld=position;vN=normal;vC=aColour;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(position,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; depth2d<float> uShadow;
float3 vWorld; float3 vN; float3 vC; bool gl_FrontFacing; float2 gl_PointCoord; float4 gl_FragCoord; float4 gl_FragColor; bool gone_;








float3 skyColour(float3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),light_.uSun),0.);
  float3 c=mix(light_.uHorizon,light_.uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*ramp(.45,1.,light_.uCloud);
  return c+light_.uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(float3 world){float d=length(world.xz-light_.uFlashAt.xy)/light_.uFlashAt.z;return light_.uFlash/(1.+d*d);}
float3 inHaze(float3 c,float3 world){
  float3 d=world-light_.uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  return mix(c,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}


float cover(float2 p){
  float4 a=uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022),b=uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(float3 world){
  float broken=ramp(.2,.36,light_.uCloud)*(1.-ramp(.6,.9,light_.uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,light_.uCloud);
  return 1.-.62*broken*ramp(want,want+.2,cover(world.xz/1400.+light_.uSun.xz/(light_.uSun.y+.09)));
}



float sunlit(float3 world){
  float sky=open(world);
  if(light_.uShadowOn<.5)return sky;
  float4 p=light_.uShadowFrom*float4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),float3(.495))))return sky;
  float2 px=1./float2(int2(uShadow.get_width(),uShadow.get_height()));
  float s=0.;
  for(int i=0;i<4;i++){float2 o=(float2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,uShadow.sample(nearby,p.xy+o*px));}
  float2 edge=ramp(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}

void paint(){
  float4 a=uNoise.sample(tiled,vWorld.xz*.004),b=uNoise.sample(tiled,vWorld.xz*.031+vWorld.y*.05);
  float3 c=vC*(.72+.35*a.z+.25*b.z),n=normalize(vN);
#ifdef HILLS
  // Woods and scrub in patches, bare rock and earth where it is steep.
  float4 w=uNoise.sample(tiled,vWorld.xz*.00071+.3),d=uNoise.sample(tiled,vWorld.xz*.0113+vWorld.y*.013),t=uNoise.sample(tiled,vWorld.xz*.09+vWorld.y*.06);
  float near=ramp(2600.,500.,length(light_.uEye-vWorld));
  // Dry grass and green grass, then trees that stand closer together inside a wood than at its edge.
  c=mix(c,c*float3(1.45,1.2,.85),ramp(.45,.75,w.w*.6+a.w*.4)*.8);
  float scrub=ramp(.47,.6,w.z*.45+a.w*.3+d.z*.25+(t.z-.5)*.3*near)*ramp(3.,9.,vWorld.y);
  c=mix(c,float3(.02,.036,.014)*(.55+b.z*.6+(t.z-.35)*1.1*near),scrub*.88);
  c=mix(c,float3(.2,.175,.13)*(.7+.6*b.x),ramp(.93,.8,n.y+(d.z-.5)*.2)*(1.-scrub*.7)*.75);
#endif
  c=mix(c,float3(.36,.31,.2),ramp(1.4,.3,vWorld.y)*.7);
  // Surf runs up and down the beach.
  float reach=.75+.45*sin(light_.uTime*.7+a.z*9.+vWorld.x*.02)+(b.w-.5)*1.1;
  c=mix(c,float3(.62,.64,.62),ramp(reach,reach-.35,vWorld.y)*(.35+.5*b.w)*clamp(light_.uSwell,.35,1.));
  float lit=sunlit(vWorld+n*.4);
  c*=light_.uSunColour*max(dot(n,light_.uSun),0.)*lit+light_.uZenith*.4+light_.uHorizon*.4+flashAt(vWorld)*float3(.5,.22,.06);
  gl_FragColor=float4(inHaze(c,vWorld),1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out coastVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],constant float4x4 &view_ [[buffer(4)]]) {
  Vertex m{light_,view_};
  m.position=points[id].position;m.normal=points[id].normal;m.aColour=points[id].aColour;
  m.paint();
  Out o;o.place=m.gl_Position;o.vWorld=m.vWorld;o.vN=m.vN;o.vC=m.vC;
  return o;
}
fragment float4 coastInk(Out in [[stage_in]],bool front [[front_facing]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],depth2d<float> uShadow [[texture(1)]]) {
  Fragment m{light_,uNoise,uShadow};
  m.vWorld=in.vWorld;m.vN=in.vN;m.vC=in.vC;m.gl_FrontFacing=front;m.gl_FragCoord=in.place;
  m.paint();
  return m.gl_FragColor;
}
}
}
