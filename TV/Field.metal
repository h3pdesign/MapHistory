// Made by scripts/tv-fields.mjs from the shaders of the land battles in src. Change those, not this file.
#include <metal_stdlib>
using namespace metal;
#pragma clang diagnostic ignored "-Wunused-function"
namespace field {
constexpr sampler tiled(filter::linear,mip_filter::linear,address::repeat);
constexpr sampler edged(filter::linear,mip_filter::linear,address::clamp_to_edge);
constexpr sampler fine(filter::linear,mip_filter::linear,address::clamp_to_edge,max_anisotropy(6));
struct Light {float4x4 projectionMatrix; float4x4 viewMatrix; float4x4 modelMatrix; float3x3 uTurn; float3 uSun; float3 uSunColour; float3 uZenith; float3 uHorizon; float3 uEye; float3 uFlashAt; float3 tonePaper; float3 toneInk; float3 uSeason[5]; float2 uWind; float2 uSize; float2 uGrid; float2 uPlanFrom; float2 uPlanSize; float2 uCells; float uTime; float uCloud; float uHaze; float uFlash; float uRise; float uMist; float uLight; float uSnow; float uDry; float uIce; float uShore; float uField; float uPaper; float uReal; float toneColour; float dim; float sharpen; float uDetail; float uContours; float uInterval; float uMetres; float uLow; float uBuoy; float uRain; float uFlakes; float uRatio; float uExposure;};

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

namespace land {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv;};
struct Out {float4 place [[position]]; float2 vPlan; float3 vWorld; float3 vLight; float3 vAdd; float vKeep; float vOut;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 normal; float2 uv;  float2 vPlan; float3 vWorld; float3 vLight; float3 vAdd; float vKeep; float vOut; float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

void paint(){
  vPlan=uv;vOut=0.;
  float4 w=light_.modelMatrix*float4(position,1.);
  vWorld=w.xyz;
  float k=length(light_.modelMatrix[1].xyz)/length(light_.modelMatrix[0].xyz);
  vLight=litBy(float3(1.),normalize(float3(normal.x*k,normal.y,normal.z*k)),cloudShade(w.xz));
  float3 add_;vKeep=airTo(vWorld,landAt(w.xz).y,0.,add_);vAdd=add_;
  gl_Position=light_.projectionMatrix*light_.viewMatrix*w;
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight; texture2d<float> uGround; texture2d<float> chart;
float2 vPlan; float3 vWorld; float3 vLight; float3 vAdd; float vKeep; float vOut; float2 gl_PointCoord; float4 gl_FragColor;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}





float3 toned(float3 ink){
  float3 map=ink;
  if(light_.toneColour>=0.)map=light_.toneInk+(light_.tonePaper-light_.toneInk)*mix(float3(dot(ink,float3(.2126,.7152,.0722))),ink,light_.toneColour);
  return pow(max(map*light_.dim,0.),float3(2.2));
}
// The engraving lies over the land like a thin glaze: its ink stays, its paper lets the land through.
float3 glazed(float3 map,float3 ink,float3 land,float off,float far){
  float line=clamp(dot(ink,float3(.2126,.7152,.0722))/light_.uPaper,0.,1.1);
  return mix(map,land*mix(1.12,.2+.95*line*line,mix(.78,.24,ramp(700.,220.,far)))+map*.05,mix(.86,.95,off))*(1.-light_.uReal)+land*light_.uReal*mix(1.06,.72+.35*line,ramp(300.,900.,far));
}
float offMap(float2 at){float2 rim=min(at,1.-at);return 1.-ramp(.008,.022,min(rim.x,rim.y));}


void paint(){
  float2 p=vWorld.xz;
  float far=length(vWorld-light_.uEye),near=light_.uDetail*ramp(420.,60.,far);
  // The map itself, in the colours the reader has chosen
  float3 ink=chart.sample(fine,vPlan).rgb;
  if(light_.sharpen*light_.uDetail>.5){
    float2 dx=dfdx(vPlan),dy=dfdy(vPlan);
    float3 avg=.25*(chart.sample(fine,vPlan+dx).rgb+chart.sample(fine,vPlan-dx).rgb+chart.sample(fine,vPlan+dy).rgb+chart.sample(fine,vPlan-dy).rgb);
    ink=pow(clamp(ink+(ink-avg)*1.6,0.,1.),float3(1.5,1.5,1.3));
  }
  float off=offMap(vPlan);
  ink=mix(ink,float3(light_.uPaper),off);
  float3 map=toned(ink);
  float4 land=uGround.sample(fine,float2(p.x,-p.y)/light_.uSize+.5);land.rgb*=land.rgb;
  // Furrows and blades of grass come out on going near
  if(near>0.)land.rgb*=1.+near*(.4*(uNoise.sample(tiled,p*.21).a-.5)+.2*(uNoise.sample(tiled,p*1.1).a-.5)*ramp(160.,30.,far));
  float3 c=glazed(map,ink,land.rgb,off,far);
  c*=vLight;
  float wet=ramp(.38,.62,land.a);
  if(wet>.01){
    float3 toEye=normalize(light_.uEye-vWorld),level=vLight;
    float t=light_.uTime*(1.-light_.uIce);
    float2 ripple=(uNoise.sample(tiled,p*.05+light_.uWind*t*.012).rg+uNoise.sample(tiled,p*.13-light_.uWind.yx*t*.02).rg-1.)*mix(.22,.03,light_.uIce);
    if(near>0.)ripple+=(uNoise.sample(tiled,p*.43+light_.uWind*t*.05).rg-.5)*near*mix(.22,.03,light_.uIce);
    float3 w=normalize(float3(ripple.x,1.,ripple.y)),r=reflect(-toEye,w);
    float mirror=.04+.96*pow(1.-max(dot(w,toEye),0.),5.);
    float3 deep=mix(light_.uZenith*.16+float3(.008,.03,.035)*(light_.uHorizon.g+.3),float3(.55,.64,.7)*level,light_.uIce*.75);
    deep=mix(deep,map*level,.3*(1.-light_.uReal));
    float3 water=mix(deep,skyColour(float3(r.x,abs(r.y),r.z)),clamp(mirror,0.,1.)*.85);
    water+=light_.uSunColour*pow(max(dot(r,light_.uSun),0.),220.)*.8*(1.-ramp(.5,.9,light_.uCloud));
    // Surf where the land begins
    water+=light_.uHorizon*.5*(1.-light_.uIce)*ramp(.62,.45,land.a)*ramp(.45,.75,uNoise.sample(tiled,p*.09+light_.uWind*light_.uTime*.03).a);
    c=mix(c,water,wet);
  }
  if(light_.uContours>.5){
    float z=(landAt(p).x/light_.uRise*light_.uMetres+light_.uLow)/light_.uInterval;
    c*=1.-.5*(1.-ramp(0.,max(.001,fwidth(z)*1.2),abs(fract(z+.5)-.5)))*(1.-wet);
  }
  gl_FragColor=float4(c*vKeep+vAdd,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out landVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;
  m.paint();
  Out o;o.place=m.gl_Position;o.vPlan=m.vPlan;o.vWorld=m.vWorld;o.vLight=m.vLight;o.vAdd=m.vAdd;o.vKeep=m.vKeep;o.vOut=m.vOut;
  return o;
}
fragment float4 landInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]],texture2d<float> uGround [[texture(5)]],texture2d<float> chart [[texture(3)]]) {
  Fragment m{light_,uNoise,uHeight,uGround,chart};
  m.vPlan=in.vPlan;m.vWorld=in.vWorld;m.vLight=in.vLight;m.vAdd=in.vAdd;m.vKeep=in.vKeep;m.vOut=in.vOut;
  m.paint();
  return m.gl_FragColor;
}
}

namespace around {
struct Point {packed_float3 position; packed_float2 uv; float out1;};
struct Out {float4 place [[position]]; float2 vPlan; float3 vWorld; float3 vLight; float3 vAdd; float vKeep; float vOut;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float2 uv; float out1;  float2 vPlan; float3 vWorld; float3 vLight; float3 vAdd; float vKeep; float vOut; float4 gl_Position; float gl_PointSize;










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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float far(float2 p){
  float hill=uNoise.sample(tiled,p*.00041+.37,metal::level(2.f)).b*.7+uNoise.sample(tiled,p*.0013,metal::level(1.f)).b*.3;
  return mix(landAt(p).x,light_.uRise*.12+hill*light_.uRise*.62,ramp(0.,330.,out1));
}
void paint(){
  vPlan=uv;vOut=out1;
  float2 p=position.xz;
  vWorld=float3(p.x,far(p),p.y);
  float e=14.;
  float3 n=normalize(float3(far(p-float2(e,0.))-far(p+float2(e,0.)),2.*e,far(p-float2(0.,e))-far(p+float2(0.,e))));
  vLight=litBy(float3(1.),n,cloudShade(p));
  float3 add_;vKeep=airTo(vWorld,landAt(p).y*(1.-ramp(0.,300.,out1)),0.,add_);vAdd=add_;
  float gone=ramp(60.,2300.,out1);float3 d=vWorld-light_.uEye;
  vKeep*=1.-gone;vAdd=mix(vAdd,skyColour(normalize(float3(d.x,0.,d.z))),gone);
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(vWorld,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight; texture2d<float> cover;
float2 vPlan; float3 vWorld; float3 vLight; float3 vAdd; float vKeep; float vOut; float2 gl_PointCoord; float4 gl_FragColor;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}




float hash(float2 p){return fract(sin(dot(p,float2(127.1,311.7)))*43758.5453);}
// what: woods, houses, water of the place at. a is the water.
float4 nature(float2 p,float2 at,float3 what,float steep,float out1){
  float4 broad=uNoise.sample(tiled,p*.0043),fine=uNoise.sample(tiled,p*.031);
  float3 grass=mix(light_.uSeason[0],light_.uSeason[1],ramp(.35,.7,broad.b)*.5),c=grass;
  float patches=(1.-light_.uDry*.75)*(1.-ramp(0.,700.,out1));
  if(patches>0.){
    float2 q=float2x2(.86,.5,-.5,.86)*p/light_.uField*float2(.62,1.25)+(uNoise.sample(tiled,p*.0016).ba-.5)*1.2;
    q.x+=floor(q.y)*.37;
    float field=hash(floor(q)),tilth=hash(floor(q)+7.);
    float2 edge=abs(fract(q)-.5);
    c=mix(grass,mix(grass*(.84+.32*tilth),field<.3?light_.uSeason[1]:light_.uSeason[2],field<.3?.46:field<.42?.38:0.),patches);
    c*=mix(1.,.8,ramp(.46,.49,max(edge.x,edge.y))*patches);
  }
  c*=.86+.3*fine.b;
  c=mix(c,light_.uSeason[4]*(.7+.6*broad.a),steep*.8);
  float wood=ramp(.25,.6,what.r+(fine.a-.5)*.25);
  // A beach: the ground up to light_.uShore south of the sea
  if(light_.uShore>0.&&out1<30.){
    float sea=0.;
    for(float k=1.;k<6.;k++)sea=max(sea,cover.sample(edged,at+float2(.12*k,.34*k)*light_.uShore*(.85+.3*fine.a)).b);
    float sand=ramp(.4,.6,sea)*(1.-steep*.6);
    c=mix(c,float3(.60,.50,.35)*(.82+.3*fine.a)*mix(1.,.72,ramp(.4,.6,cover.sample(edged,at+float2(0.,light_.uShore*.7)).b)),sand);
  }
  c=mix(c,light_.uSeason[3]*(.75+.5*fine.a),wood*.85);
  c=mix(c,light_.uSeason[2]*1.05,ramp(.2,.6,what.g)*.6);
  return float4(mix(c,float3(.74,.79,.86)*(.9+.2*fine.b),light_.uSnow*(1.-steep*.7)*(1.-wood*.45)*ramp(-.1,.25,light_.uSnow-.6*(1.-fine.b)*.5+.15)),what.b);
}





float3 toned(float3 ink){
  float3 map=ink;
  if(light_.toneColour>=0.)map=light_.toneInk+(light_.tonePaper-light_.toneInk)*mix(float3(dot(ink,float3(.2126,.7152,.0722))),ink,light_.toneColour);
  return pow(max(map*light_.dim,0.),float3(2.2));
}
// The engraving lies over the land like a thin glaze: its ink stays, its paper lets the land through.
float3 glazed(float3 map,float3 ink,float3 land,float off,float far){
  float line=clamp(dot(ink,float3(.2126,.7152,.0722))/light_.uPaper,0.,1.1);
  return mix(map,land*mix(1.12,.2+.95*line*line,mix(.78,.24,ramp(700.,220.,far)))+map*.05,mix(.86,.95,off))*(1.-light_.uReal)+land*light_.uReal*mix(1.06,.72+.35*line,ramp(300.,900.,far));
}
float offMap(float2 at){float2 rim=min(at,1.-at);return 1.-ramp(.008,.022,min(rim.x,rim.y));}


void paint(){
  float2 p=vWorld.xz;
  float far=length(vWorld-light_.uEye),near=light_.uDetail*ramp(420.,60.,far);
  // Beyond the edge there is no map, only land.
  float3 ink=float3(light_.uPaper);float off=1.;
  float3 map=toned(ink);
  // Past the edge the sea goes on, its coast bending away to the north-west. Rivers and woods do not.
  float3 what=vOut<=30.?cover.sample(edged,vPlan).rgb*float3(float2(1.-ramp(0.,14.,vOut)),1.):light_.uShore>0.?float3(0.,0.,cover.sample(edged,clamp(vPlan+float2(.6*max(0.,vPlan.y-1.),0.),.004,.996)).b):float3(0.);
  float4 land=nature(p,vPlan,what,0.,vOut);
  // Furrows and blades of grass come out on going near
  if(near>0.)land.rgb*=1.+near*(.4*(uNoise.sample(tiled,p*.21).a-.5)+.2*(uNoise.sample(tiled,p*1.1).a-.5)*ramp(160.,30.,far));
  float3 c=glazed(map,ink,land.rgb,off,far);
  c*=vLight;
  float wet=ramp(.38,.62,land.a);
  if(wet>.01){
    float3 toEye=normalize(light_.uEye-vWorld),level=vLight;
    float t=light_.uTime*(1.-light_.uIce);
    float2 ripple=(uNoise.sample(tiled,p*.05+light_.uWind*t*.012).rg+uNoise.sample(tiled,p*.13-light_.uWind.yx*t*.02).rg-1.)*mix(.22,.03,light_.uIce);
    if(near>0.)ripple+=(uNoise.sample(tiled,p*.43+light_.uWind*t*.05).rg-.5)*near*mix(.22,.03,light_.uIce);
    float3 w=normalize(float3(ripple.x,1.,ripple.y)),r=reflect(-toEye,w);
    float mirror=.04+.96*pow(1.-max(dot(w,toEye),0.),5.);
    float3 deep=mix(light_.uZenith*.16+float3(.008,.03,.035)*(light_.uHorizon.g+.3),float3(.55,.64,.7)*level,light_.uIce*.75);
    deep=mix(deep,map*level,.3*(1.-light_.uReal));
    float3 water=mix(deep,skyColour(float3(r.x,abs(r.y),r.z)),clamp(mirror,0.,1.)*.85);
    water+=light_.uSunColour*pow(max(dot(r,light_.uSun),0.),220.)*.8*(1.-ramp(.5,.9,light_.uCloud));
    // Surf where the land begins
    water+=light_.uHorizon*.5*(1.-light_.uIce)*ramp(.62,.45,land.a)*ramp(.45,.75,uNoise.sample(tiled,p*.09+light_.uWind*light_.uTime*.03).a);
    c=mix(c,water,wet);
  }
  
  gl_FragColor=float4(c*vKeep+vAdd,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out aroundVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.uv=points[id].uv;m.out1=points[id].out1;
  m.paint();
  Out o;o.place=m.gl_Position;o.vPlan=m.vPlan;o.vWorld=m.vWorld;o.vLight=m.vLight;o.vAdd=m.vAdd;o.vKeep=m.vKeep;o.vOut=m.vOut;
  return o;
}
fragment float4 aroundInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]],texture2d<float> cover [[texture(4)]]) {
  Fragment m{light_,uNoise,uHeight,cover};
  m.vPlan=in.vPlan;m.vWorld=in.vWorld;m.vLight=in.vLight;m.vAdd=in.vAdd;m.vKeep=in.vKeep;m.vOut=in.vOut;
  m.paint();
  return m.gl_FragColor;
}
}

namespace paint {
struct Point {packed_float3 position; packed_float2 uv;};
struct Out {float4 place [[position]]; float2 vPlan;};
struct Vertex {
constant Light &light_; 
float3 position; float2 uv;  float2 vPlan; float4 gl_Position; float gl_PointSize;
void paint(){vPlan=uv;gl_Position=float4(position.xy,0.,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uPhoto; texture2d<float> uNoise; texture2d<float> uHeight; texture2d<float> cover;
float2 vPlan; float2 gl_PointCoord; float4 gl_FragColor;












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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}




float hash(float2 p){return fract(sin(dot(p,float2(127.1,311.7)))*43758.5453);}
// what: woods, houses, water of the place at. a is the water.
float4 nature(float2 p,float2 at,float3 what,float steep,float out1){
  float4 broad=uNoise.sample(tiled,p*.0043),fine=uNoise.sample(tiled,p*.031);
  float3 grass=mix(light_.uSeason[0],light_.uSeason[1],ramp(.35,.7,broad.b)*.5),c=grass;
  float patches=(1.-light_.uDry*.75)*(1.-ramp(0.,700.,out1));
  if(patches>0.){
    float2 q=float2x2(.86,.5,-.5,.86)*p/light_.uField*float2(.62,1.25)+(uNoise.sample(tiled,p*.0016).ba-.5)*1.2;
    q.x+=floor(q.y)*.37;
    float field=hash(floor(q)),tilth=hash(floor(q)+7.);
    float2 edge=abs(fract(q)-.5);
    c=mix(grass,mix(grass*(.84+.32*tilth),field<.3?light_.uSeason[1]:light_.uSeason[2],field<.3?.46:field<.42?.38:0.),patches);
    c*=mix(1.,.8,ramp(.46,.49,max(edge.x,edge.y))*patches);
  }
  c*=.86+.3*fine.b;
  c=mix(c,light_.uSeason[4]*(.7+.6*broad.a),steep*.8);
  float wood=ramp(.25,.6,what.r+(fine.a-.5)*.25);
  // A beach: the ground up to light_.uShore south of the sea
  if(light_.uShore>0.&&out1<30.){
    float sea=0.;
    for(float k=1.;k<6.;k++)sea=max(sea,cover.sample(edged,at+float2(.12*k,.34*k)*light_.uShore*(.85+.3*fine.a)).b);
    float sand=ramp(.4,.6,sea)*(1.-steep*.6);
    c=mix(c,float3(.60,.50,.35)*(.82+.3*fine.a)*mix(1.,.72,ramp(.4,.6,cover.sample(edged,at+float2(0.,light_.uShore*.7)).b)),sand);
  }
  c=mix(c,light_.uSeason[3]*(.75+.5*fine.a),wood*.85);
  c=mix(c,light_.uSeason[2]*1.05,ramp(.2,.6,what.g)*.6);
  return float4(mix(c,float3(.74,.79,.86)*(.9+.2*fine.b),light_.uSnow*(1.-steep*.7)*(1.-wood*.45)*ramp(-.1,.25,light_.uSnow-.6*(1.-fine.b)*.5+.15)),what.b);
}

void paint(){
  float2 p=float2(vPlan.x-.5,.5-vPlan.y)*light_.uSize,e=float2(light_.uSize.x/(light_.uGrid.x-1.),0.);
  float up=normalize(float3(landAt(p-e).x-landAt(p+e).x,2.*e.x,landAt(p-e.yx).x-landAt(p+e.yx).x)).y;
  float2 at=(light_.uTurn*float3(vPlan,1.)).xy;
  float4 c=nature(p,at,cover.sample(edged,at).rgb,ramp(.72,.5,up),0.);
  // Where an air photo shows the real fields, nothing is invented.
  if(light_.uReal>.5){float3 real=uPhoto.sample(fine,at).rgb;c.rgb=pow(real,float3(2.2))*(.93+.14*uNoise.sample(tiled,p*.031).b);}
  gl_FragColor=float4(sqrt(c.rgb),c.a);
}
};
vertex Out paintVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=points[id].position;m.uv=points[id].uv;
  m.paint();
  Out o;o.place=m.gl_Position;o.place.y=-o.place.y;o.vPlan=m.vPlan;
  return o;
}
fragment float4 paintInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uPhoto [[texture(6)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]],texture2d<float> cover [[texture(4)]]) {
  Fragment m{light_,uPhoto,uNoise,uHeight,cover};
  m.vPlan=in.vPlan;
  m.paint();
  return m.gl_FragColor;
}
}

namespace sky {
struct Point {packed_float3 position;};
struct Out {float4 place [[position]]; float3 vDir;};
struct Vertex {
constant Light &light_; 
float3 position;  float3 vDir; float4 gl_Position; float gl_PointSize;
void paint(){vDir=position;gl_Position=light_.projectionMatrix*float4(turnOf(light_.viewMatrix)*position,1.);gl_Position.z=gl_Position.w*.99999;}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise;
float3 vDir; float2 gl_PointCoord; float4 gl_FragColor;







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

float cover(float2 p){return uNoise.sample(tiled,p*.045+light_.uWind*light_.uTime*.00022).z*.62+uNoise.sample(tiled,p*.17+light_.uWind*light_.uTime*.0004+.3).z*.25+uNoise.sample(tiled,p*.17+.3).w*.13;}
void paint(){
  float3 d=normalize(vDir);
  float3 c=skyColour(float3(d.x,max(d.y,0.),d.z));
  float s=max(dot(d,light_.uSun),0.);
  c+=light_.uSunColour*(ramp(.99985,.99996,s)*9.+pow(s,900.)*1.3)*(1.-ramp(.55,.95,light_.uCloud));
  if(d.y>.004){
    float2 p=d.xz/(d.y+.09);
    float want=mix(.74,.2,light_.uCloud),k=cover(p),body=ramp(want,want+mix(.2,.42,light_.uCloud),k);
    float light=clamp(.62+(k-cover(p+normalize(light_.uSun.xz)*.22/(.3+light_.uSun.y)))*2.6,0.,1.),grey=ramp(.5,1.,light_.uCloud);
    float3 cloud=light_.uSunColour*(.1+.3*light)*mix(1.,.35,body*.6)+light_.uHorizon*.42+light_.uZenith*.18;
    cloud=mix(cloud,mix(light_.uZenith*.75,light_.uHorizon*.95,k),grey*.75)+light_.uSunColour*pow(s,12.)*.35*(1.-body)*(1.-grey);
    c=mix(c,cloud,body*ramp(0.,.13,d.y)*mix(.86,.96,light_.uCloud));
  }
  c+=light_.uFlash*float3(.5,.52,.6);
  gl_FragColor=float4(c,1.);
  
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);

}
};
vertex Out skyVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=points[id].position;
  m.paint();
  Out o;o.place=m.gl_Position;o.vDir=m.vDir;
  return o;
}
fragment float4 skyInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]]) {
  Fragment m{light_,uNoise};
  m.vDir=in.vDir;
  m.paint();
  return m.gl_FragColor;
}
}

namespace tree {
struct Point {packed_float3 position; packed_float3 normal; packed_float3 aColour; float aMore;};
struct Each {packed_float4 iAt; packed_float3 iTint;};
struct Out {float4 place [[position]]; float3 vC; float3 vAdd; float vKeep; float3 vLeaf;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight; texture2d<float> uClear;
float3 position; float3 normal; float3 aColour; float aMore; float4 iAt; float3 iTint; float3 vC; float3 vAdd; float vKeep; float3 vLeaf; float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}





void paint(){
  float2 q=iAt.xy;
  float g=landAt(q).x,a=fract(iAt.w*17.31)*6.283,c=cos(a),s=sin(a);
  // Trees step aside where troops stand, so that nobody is lost in the wood.
  float open=uClear.sample(edged,(q-light_.uPlanFrom)/light_.uPlanSize,metal::level(0.f)).r,size=iAt.z*(1.-.8*open);
  float3 p=position*size;
  float w=sin(light_.uTime*1.5+iAt.x*.13+iAt.w*6.)+.5*sin(light_.uTime*3.1+iAt.y*.2);p.xz+=light_.uWind*w*.018*size*position.y*position.y*2.;
  p=float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+float3(q.x,g,q.y);
  float3 n=normalize(float3(c*normal.x-s*normal.z,normal.y,s*normal.x+c*normal.z));
  vC=mix(aColour,aColour*iTint,aMore);
  vC*=mix(1.,.55+.6*position.y,aMore);vC=mix(vC,float3(.8,.85,.92),light_.uSnow*aMore*.6*ramp(.1,.8,n.y));
  // Light and air for each corner; the leaves only show from near.
  vC=litBy(vC,n,cloudShade(q));float3 add_;vKeep=airTo(p,landAt(q).y,p.y-g,add_);vAdd=add_;
  vLeaf=float3(float2(p.x+p.y*.7,p.z-p.y*.6)*.16,ramp(420.,150.,length(p-light_.uEye)));
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise;
float3 vC; float3 vAdd; float vKeep; float3 vLeaf; float2 gl_PointCoord; float4 gl_FragColor;


void paint(){float3 c=vC;if(vLeaf.z>0.)c*=1.+.76*vLeaf.z*(uNoise.sample(tiled,vLeaf.xy).a-.5);gl_FragColor=float4(c*vKeep+vAdd,1.);

gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out treeVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]],texture2d<float> uClear [[texture(2)]]) {
  Vertex m{light_,uNoise,uHeight,uClear};
  m.position=points[id].position;m.normal=points[id].normal;m.aColour=points[id].aColour;m.aMore=points[id].aMore;m.iAt=all[nth].iAt;m.iTint=all[nth].iTint;
  m.paint();
  Out o;o.place=m.gl_Position;o.vC=m.vC;o.vAdd=m.vAdd;o.vKeep=m.vKeep;o.vLeaf=m.vLeaf;
  return o;
}
fragment float4 treeInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]]) {
  Fragment m{light_,uNoise};
  m.vC=in.vC;m.vAdd=in.vAdd;m.vKeep=in.vKeep;m.vLeaf=in.vLeaf;
  m.paint();
  return m.gl_FragColor;
}
}

namespace treeShadow {
struct Point {packed_float3 position; packed_float3 normal; packed_float3 aColour; float aMore;};
struct Each {packed_float4 iAt;};
struct Out {float4 place [[position]]; };
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight; texture2d<float> uClear;
float3 position; float3 normal; float3 aColour; float aMore; float4 iAt;  float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}




void paint(){
  float2 q=iAt.xy;
  float g=landAt(q).x,a=fract(iAt.w*17.31)*6.283,c=cos(a),s=sin(a);
  // Trees step aside where troops stand, so that nobody is lost in the wood.
  float open=uClear.sample(edged,(q-light_.uPlanFrom)/light_.uPlanSize,metal::level(0.f)).r,size=iAt.z*(1.-.8*open);
  float3 p=position*size;
  float w=sin(light_.uTime*1.5+iAt.x*.13+iAt.w*6.)+.5*sin(light_.uTime*3.1+iAt.y*.2);p.xz+=light_.uWind*w*.018*size*position.y*position.y*2.;
  p=float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+float3(q.x,g,q.y);p=laidDown(p,g);gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
 float2 gl_PointCoord; float4 gl_FragColor;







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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

void paint(){gl_FragColor=float4(.03,.04,.07,.42*clamp(dot(light_.uSunColour,float3(.33))*.55,.12,1.)*(1.-.75*ramp(.45,.95,light_.uCloud)));}
};
vertex Out treeShadowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]],texture2d<float> uClear [[texture(2)]]) {
  Vertex m{light_,uNoise,uHeight,uClear};
  m.position=points[id].position;m.normal=points[id].normal;m.aColour=points[id].aColour;m.aMore=points[id].aMore;m.iAt=all[nth].iAt;
  m.paint();
  Out o;o.place=m.gl_Position;
  return o;
}
fragment float4 treeShadowInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Fragment m{light_,uNoise,uHeight};
  
  m.paint();
  return m.gl_FragColor;
}
}

namespace house {
struct Point {packed_float3 position; packed_float3 normal; packed_float3 aColour; float aMore;};
struct Each {packed_float4 iAt; packed_float3 iTint;};
struct Out {float4 place [[position]]; float3 vC; float3 vAdd; float vKeep; float3 vLeaf;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 normal; float3 aColour; float aMore; float4 iAt; float3 iTint; float3 vC; float3 vAdd; float vKeep; float3 vLeaf; float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}





void paint(){
  float2 q=iAt.xy;
  float g=landAt(q).x,a=fract(iAt.w*17.31)*6.283,c=cos(a),s=sin(a);
  c=cos(iAt.w);s=sin(iAt.w);float size=iAt.z;
  float3 p=position*size;
  
  p=float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+float3(q.x,g,q.y);
  float3 n=normalize(float3(c*normal.x-s*normal.z,normal.y,s*normal.x+c*normal.z));
  vC=mix(aColour,aColour*iTint,aMore);
  vC=mix(vC,float3(.8,.85,.92),light_.uSnow*.85*step(1.5,aMore)*ramp(.2,.6,n.y));
  // Light and air for each corner; the leaves only show from near.
  vC=litBy(vC,n,cloudShade(q));float3 add_;vKeep=airTo(p,landAt(q).y,p.y-g,add_);vAdd=add_;
  vLeaf=float3(float2(p.x+p.y*.7,p.z-p.y*.6)*.16,ramp(420.,150.,length(p-light_.uEye)));
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; 
float3 vC; float3 vAdd; float vKeep; float3 vLeaf; float2 gl_PointCoord; float4 gl_FragColor;


void paint(){float3 c=vC;gl_FragColor=float4(c*vKeep+vAdd,1.);

gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out houseVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.normal=points[id].normal;m.aColour=points[id].aColour;m.aMore=points[id].aMore;m.iAt=all[nth].iAt;m.iTint=all[nth].iTint;
  m.paint();
  Out o;o.place=m.gl_Position;o.vC=m.vC;o.vAdd=m.vAdd;o.vKeep=m.vKeep;o.vLeaf=m.vLeaf;
  return o;
}
fragment float4 houseInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_};
  m.vC=in.vC;m.vAdd=in.vAdd;m.vKeep=in.vKeep;m.vLeaf=in.vLeaf;
  m.paint();
  return m.gl_FragColor;
}
}

namespace houseShadow {
struct Point {packed_float3 position; packed_float3 normal; packed_float3 aColour; float aMore;};
struct Each {packed_float4 iAt;};
struct Out {float4 place [[position]]; };
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 normal; float3 aColour; float aMore; float4 iAt;  float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}




void paint(){
  float2 q=iAt.xy;
  float g=landAt(q).x,a=fract(iAt.w*17.31)*6.283,c=cos(a),s=sin(a);
  c=cos(iAt.w);s=sin(iAt.w);float size=iAt.z;
  float3 p=position*size;
  
  p=float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)+float3(q.x,g,q.y);p=laidDown(p,g);gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
 float2 gl_PointCoord; float4 gl_FragColor;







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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

void paint(){gl_FragColor=float4(.03,.04,.07,.42*clamp(dot(light_.uSunColour,float3(.33))*.55,.12,1.)*(1.-.75*ramp(.45,.95,light_.uCloud)));}
};
vertex Out houseShadowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.normal=points[id].normal;m.aColour=points[id].aColour;m.aMore=points[id].aMore;m.iAt=all[nth].iAt;
  m.paint();
  Out o;o.place=m.gl_Position;
  return o;
}
fragment float4 houseShadowInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Fragment m{light_,uNoise,uHeight};
  
  m.paint();
  return m.gl_FragColor;
}
}

namespace man {
struct Point {packed_float3 position; packed_float3 aAim; packed_float3 normal; packed_float4 aColour; float aLimb;};
struct Each {packed_float4 iAt; packed_float4 iPose; packed_float3 iTint;};
struct Out {float4 place [[position]]; float3 vC; float3 vAdd; float vKeep;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 aAim; float3 normal; float4 aColour; float aLimb; float4 iAt; float4 iPose; float3 iTint; float3 vC; float3 vAdd; float vKeep; float4 gl_Position; float gl_PointSize;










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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}


float3 posed(thread float &ground,thread float2 &turned){
  // iAt: x, z, way he looks, height of a man. iPose: step, pace, aim, own number.
  float pace=iPose.y,seed=iPose.w;
  float3 p=mix(position,aAim,iPose.z);
  if(aLimb==1.||aLimb==2.){
    float a=sin(iPose.x+(aLimb==2.?3.14159:0.))*.62*pace,k=p.y-.48;
    p=float3(p.x+sin(a)*k,.48+cos(a)*k,p.z);
  }else if(aLimb==5.||aLimb==6.){
    float a=sin(iPose.x*1.15+(aLimb==6.?2.1:0.)+(p.x>0.?.6:0.))*.66*pace,k=p.y-.68,x=p.x>0.?.36:-.4;
    p=float3(x+(p.x-x)+sin(a)*k,.68+cos(a)*k,p.z);
  }else if(aLimb==4.){
    float k=.1-p.x;
    p.z+=k*(.16*sin(k*9.-light_.uTime*5.+seed*9.)+.1*sin(k*17.-light_.uTime*7.3+p.y*3.));
    p.y-=k*k*.16;
  }
  p.y+=abs(sin(iPose.x))*.035*pace;
  p.x+=(p.y*.055)*pace;
  // Men are not all of one height, and never stand quite still.
  p*=.94+.12*fract(seed*7.7);
  p.x+=sin(light_.uTime*(.7+seed)+seed*40.)*.012*p.y*(1.-light_.uBuoy);
  float c=cos(iAt.z),s=sin(iAt.z);
  ground=landAt(iAt.xy).x;
  if(light_.uBuoy>.5){float w=sin(light_.uTime*1.3+seed*20.)*.05;p.y+=sin(light_.uTime*1.1+seed*30.)*.05+p.x*w*.6-.06;p.y+=p.z*sin(light_.uTime*.9+seed*11.)*.05;}
  turned=float2(c,s);
  return float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)*iAt.w+float3(iAt.x,ground,iAt.y);
}


void paint(){
  float ground;float2 r;float3 p=posed(ground,r);
  float3 n=normalize(float3(r.x*normal.x-r.y*normal.z,normal.y,r.y*normal.x+r.x*normal.z));
  float shade=cloudShade(iAt.xy)*(.62+.38*ramp(0.,.5,position.y));
  vC=litBy(mix(aColour.rgb,iTint,aColour.a)*(.86+.28*fract(iPose.w*31.7)),n,shade)*(.8+.2*shade);
  float3 add_;vKeep=airTo(p,landAt(iAt.xy).y,p.y-ground,add_);vAdd=add_;
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; 
float3 vC; float3 vAdd; float vKeep; float2 gl_PointCoord; float4 gl_FragColor;

void paint(){gl_FragColor=float4(vC*vKeep+vAdd,1.);

gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out manVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.aAim=points[id].aAim;m.normal=points[id].normal;m.aColour=points[id].aColour;m.aLimb=points[id].aLimb;m.iAt=all[nth].iAt;m.iPose=all[nth].iPose;m.iTint=all[nth].iTint;
  m.paint();
  Out o;o.place=m.gl_Position;o.vC=m.vC;o.vAdd=m.vAdd;o.vKeep=m.vKeep;
  return o;
}
fragment float4 manInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_};
  m.vC=in.vC;m.vAdd=in.vAdd;m.vKeep=in.vKeep;
  m.paint();
  return m.gl_FragColor;
}
}

namespace manShadow {
struct Point {packed_float3 position; packed_float3 aAim; packed_float3 normal; packed_float4 aColour; float aLimb;};
struct Each {packed_float4 iAt; packed_float4 iPose; packed_float3 iTint;};
struct Out {float4 place [[position]]; };
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 aAim; float3 normal; float4 aColour; float aLimb; float4 iAt; float4 iPose; float3 iTint;  float4 gl_Position; float gl_PointSize;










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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}


float3 posed(thread float &ground,thread float2 &turned){
  // iAt: x, z, way he looks, height of a man. iPose: step, pace, aim, own number.
  float pace=iPose.y,seed=iPose.w;
  float3 p=mix(position,aAim,iPose.z);
  if(aLimb==1.||aLimb==2.){
    float a=sin(iPose.x+(aLimb==2.?3.14159:0.))*.62*pace,k=p.y-.48;
    p=float3(p.x+sin(a)*k,.48+cos(a)*k,p.z);
  }else if(aLimb==5.||aLimb==6.){
    float a=sin(iPose.x*1.15+(aLimb==6.?2.1:0.)+(p.x>0.?.6:0.))*.66*pace,k=p.y-.68,x=p.x>0.?.36:-.4;
    p=float3(x+(p.x-x)+sin(a)*k,.68+cos(a)*k,p.z);
  }else if(aLimb==4.){
    float k=.1-p.x;
    p.z+=k*(.16*sin(k*9.-light_.uTime*5.+seed*9.)+.1*sin(k*17.-light_.uTime*7.3+p.y*3.));
    p.y-=k*k*.16;
  }
  p.y+=abs(sin(iPose.x))*.035*pace;
  p.x+=(p.y*.055)*pace;
  // Men are not all of one height, and never stand quite still.
  p*=.94+.12*fract(seed*7.7);
  p.x+=sin(light_.uTime*(.7+seed)+seed*40.)*.012*p.y*(1.-light_.uBuoy);
  float c=cos(iAt.z),s=sin(iAt.z);
  ground=landAt(iAt.xy).x;
  if(light_.uBuoy>.5){float w=sin(light_.uTime*1.3+seed*20.)*.05;p.y+=sin(light_.uTime*1.1+seed*30.)*.05+p.x*w*.6-.06;p.y+=p.z*sin(light_.uTime*.9+seed*11.)*.05;}
  turned=float2(c,s);
  return float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z)*iAt.w+float3(iAt.x,ground,iAt.y);
}
void paint(){float g;float2 r;float3 p=laidDown(posed(g,r),g);gl_Position=aLimb==7.?float4(2.,2.,2.,1.):light_.projectionMatrix*light_.viewMatrix*float4(p,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
 float2 gl_PointCoord; float4 gl_FragColor;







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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

void paint(){gl_FragColor=float4(.03,.04,.07,.42*clamp(dot(light_.uSunColour,float3(.33))*.55,.12,1.)*(1.-.75*ramp(.45,.95,light_.uCloud)));}
};
vertex Out manShadowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.aAim=points[id].aAim;m.normal=points[id].normal;m.aColour=points[id].aColour;m.aLimb=points[id].aLimb;m.iAt=all[nth].iAt;m.iPose=all[nth].iPose;m.iTint=all[nth].iTint;
  m.paint();
  Out o;o.place=m.gl_Position;
  return o;
}
fragment float4 manShadowInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Fragment m{light_,uNoise,uHeight};
  
  m.paint();
  return m.gl_FragColor;
}
}

namespace banner {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; packed_float4 aColour; packed_float2 aCloth;};
struct Each {packed_float4 iAt; packed_float2 iFlag;};
struct Out {float4 place [[position]]; float2 vUv2; float vCloth; float3 vC; float3 vLit; float3 vAdd; float vKeep;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 normal; float2 uv; float4 aColour; float2 aCloth; float4 iAt; float2 iFlag; float2 vUv2; float vCloth; float3 vC; float3 vLit; float3 vAdd; float vKeep; float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}


float3 hung(thread float &ground,thread float3 &n){
  // iAt: x, z, height of a man, height of the staff in men. iFlag: cell on the sheet, own number.
  float3 p=position;n=normal;
  if(aColour.a<.5){p.y+=iAt.w*(aCloth.y);}
  else{
    float k=p.x,sway=.13*sin(k*5.2-light_.uTime*5.+iFlag.y*9.)+.05*sin(k*9.-light_.uTime*7.3+p.y*3.),bend=cos(k*5.2-light_.uTime*5.+iFlag.y*9.)*.55;
    float2 w=light_.uWind,side=float2(-w.y,w.x);
    p=float3(w.x*k+side.x*sway*k,p.y+iAt.w-.04-k*k*.1,w.y*k+side.y*sway*k);
    n=normalize(float3(side.x,.15,side.y)-float3(w.x,0.,w.y)*bend*k);
  }
  vUv2=uv;vCloth=aColour.a;
  ground=landAt(iAt.xy).x;
  return p*iAt.z+float3(iAt.x,ground,iAt.y);
}


void paint(){
  float ground;float3 n,p=hung(ground,n);
  // A thin cloth is light on both sides.
  float shade=cloudShade(iAt.xy);if(vCloth>.5&&dot(n,light_.uSun)<0.)n=-n;
  vC=aColour.rgb;vLit=litBy(float3(1.),n,shade)*(.8+.2*shade);
  float3 add_;vKeep=airTo(p,landAt(iAt.xy).y,p.y-ground,add_);vAdd=add_;
  vUv2=(float2(glmod(iFlag.x,light_.uCells.x),light_.uCells.y-1.-floor(iFlag.x/light_.uCells.x))+mix(float2(.012),float2(.988),vUv2))/light_.uCells;
  gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);
}
};
struct Fragment {
constant Light &light_; texture2d<float> uSheet;
float2 vUv2; float vCloth; float3 vC; float3 vLit; float3 vAdd; float vKeep; float2 gl_PointCoord; float4 gl_FragColor;

void paint(){float3 c=vCloth>.5?uSheet.sample(fine,vUv2).rgb:vC;gl_FragColor=float4(c*vLit*vKeep+vAdd,1.);

gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out bannerVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aColour=points[id].aColour;m.aCloth=points[id].aCloth;m.iAt=all[nth].iAt;m.iFlag=all[nth].iFlag;
  m.paint();
  Out o;o.place=m.gl_Position;o.vUv2=m.vUv2;o.vCloth=m.vCloth;o.vC=m.vC;o.vLit=m.vLit;o.vAdd=m.vAdd;o.vKeep=m.vKeep;
  return o;
}
fragment float4 bannerInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uSheet [[texture(7)]]) {
  Fragment m{light_,uSheet};
  m.vUv2=in.vUv2;m.vCloth=in.vCloth;m.vC=in.vC;m.vLit=in.vLit;m.vAdd=in.vAdd;m.vKeep=in.vKeep;
  m.paint();
  return m.gl_FragColor;
}
}

namespace bannerShadow {
struct Point {packed_float3 position; packed_float3 normal; packed_float2 uv; packed_float4 aColour; packed_float2 aCloth;};
struct Each {packed_float4 iAt; packed_float2 iFlag;};
struct Out {float4 place [[position]]; float2 vUv2; float vCloth;};
struct Vertex {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float3 position; float3 normal; float2 uv; float4 aColour; float2 aCloth; float4 iAt; float2 iFlag; float2 vUv2; float vCloth; float4 gl_Position; float gl_PointSize;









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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

float3 laidDown(float3 p,float ground){
  float h=max(p.y-ground,0.);
  float2 q=p.xz-light_.uSun.xz/max(light_.uSun.y,.3)*h;
  return float3(q.x,landAt(q).x+.05,q.y);
}


float3 hung(thread float &ground,thread float3 &n){
  // iAt: x, z, height of a man, height of the staff in men. iFlag: cell on the sheet, own number.
  float3 p=position;n=normal;
  if(aColour.a<.5){p.y+=iAt.w*(aCloth.y);}
  else{
    float k=p.x,sway=.13*sin(k*5.2-light_.uTime*5.+iFlag.y*9.)+.05*sin(k*9.-light_.uTime*7.3+p.y*3.),bend=cos(k*5.2-light_.uTime*5.+iFlag.y*9.)*.55;
    float2 w=light_.uWind,side=float2(-w.y,w.x);
    p=float3(w.x*k+side.x*sway*k,p.y+iAt.w-.04-k*k*.1,w.y*k+side.y*sway*k);
    n=normalize(float3(side.x,.15,side.y)-float3(w.x,0.,w.y)*bend*k);
  }
  vUv2=uv;vCloth=aColour.a;
  ground=landAt(iAt.xy).x;
  return p*iAt.z+float3(iAt.x,ground,iAt.y);
}
void paint(){float g;float3 n,p=laidDown(hung(g,n),g);gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);}
};
struct Fragment {
constant Light &light_; texture2d<float> uNoise; texture2d<float> uHeight;
float2 vUv2; float vCloth; float2 gl_PointCoord; float4 gl_FragColor;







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




float2 landAt(float2 p){
  float2 k=clamp(p/light_.uSize+.5,0.,1.);
  return uHeight.sample(edged,(k*(light_.uGrid-1.)+.5)/light_.uGrid,metal::level(0.f)).rg*float2(light_.uRise,1.);
}
float cloudShade(float2 p){
  float c=uNoise.sample(tiled,p*.0011-light_.uWind*light_.uTime*.0035,metal::level(0.f)).b*.65+uNoise.sample(tiled,p*.0031-light_.uWind*light_.uTime*.006,metal::level(0.f)).a*.35;
  return 1.-.42*ramp(.5,.68,c)*ramp(.05,.3,light_.uCloud)*(1.-ramp(.6,.95,light_.uCloud));
}
float3 litBy(float3 c,float3 n,float sun){
  float3 sky=mix(light_.uHorizon*.62+light_.uZenith*.12,light_.uZenith*.62+light_.uHorizon*.5,n.y*.5+.5);
  return c*(light_.uSunColour*max(dot(n,light_.uSun),0.)*sun*.5+sky*.8+light_.uLight);
}
// Mist and haze before a place: what is left of its colour, then the colour that is added. Worked out for corners, not for pixels.
// low says how deep the ground lies below the land around it.
float airTo(float3 w,float low,float above,thread float3 &add){
  float3 d=w-light_.uEye;float far=length(d),m=0.;
  if(light_.uMist>.01){
    float wisps=uNoise.sample(tiled,w.xz*.004-light_.uWind*light_.uTime*.0016,metal::level(3.f)).b*.6+uNoise.sample(tiled,w.xz*.013-light_.uWind*light_.uTime*.003,metal::level(3.f)).a*.4;
    m=clamp(light_.uMist*ramp(-.25,.95,low+(wisps-.5)*1.3)*exp(-above*.09)*ramp(10.,240.,far),0.,.86);
  }
  float k=1.-exp(-pow(far*(.000035+.00013*light_.uHaze)/(1.+light_.uEye.y/700.),1.25));
  add=mix((light_.uHorizon*.75+light_.uZenith*.2+light_.uSunColour*.09)*m,skyColour(float3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
  return (1.-m)*(1.-k);
}

void paint(){gl_FragColor=float4(.03,.04,.07,.42*clamp(dot(light_.uSunColour,float3(.33))*.55,.12,1.)*(1.-.75*ramp(.45,.95,light_.uCloud)));}
};
vertex Out bannerShadowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Vertex m{light_,uNoise,uHeight};
  m.position=points[id].position;m.normal=points[id].normal;m.uv=points[id].uv;m.aColour=points[id].aColour;m.aCloth=points[id].aCloth;m.iAt=all[nth].iAt;m.iFlag=all[nth].iFlag;
  m.paint();
  Out o;o.place=m.gl_Position;o.vUv2=m.vUv2;o.vCloth=m.vCloth;
  return o;
}
fragment float4 bannerShadowInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]],texture2d<float> uHeight [[texture(1)]]) {
  Fragment m{light_,uNoise,uHeight};
  m.vUv2=in.vUv2;m.vCloth=in.vCloth;
  m.paint();
  return m.gl_FragColor;
}
}

namespace smoke {
struct Point {packed_float3 position;};
struct Each {packed_float4 iFrom; packed_float4 iMove; packed_float4 iForm;};
struct Out {float4 place [[position]]; float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind [[flat]];};
struct Vertex {
constant Light &light_; 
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
float2 vAt; float3 vWorld; float vAge; float vSeed; float vFade; float vGlow; int vKind; float2 gl_PointCoord; float4 gl_FragColor;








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
  if(r>1.){discard_fragment();return;}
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
vertex Out smokeVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=points[id].position;m.iFrom=all[nth].iFrom;m.iMove=all[nth].iMove;m.iForm=all[nth].iForm;
  m.paint();
  Out o;o.place=m.gl_Position;o.vAt=m.vAt;o.vWorld=m.vWorld;o.vAge=m.vAge;o.vSeed=m.vSeed;o.vFade=m.vFade;o.vGlow=m.vGlow;o.vKind=m.vKind;
  return o;
}
fragment float4 smokeInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]],texture2d<float> uNoise [[texture(0)]]) {
  Fragment m{light_,uNoise};
  m.vAt=in.vAt;m.vWorld=in.vWorld;m.vAge=in.vAge;m.vSeed=in.vSeed;m.vFade=in.vFade;m.vGlow=in.vGlow;m.vKind=in.vKind;
  m.paint();
  return m.gl_FragColor;
}
}

namespace rain {
struct Point {packed_float3 position; float aEnd;};
struct Out {float4 place [[position]]; float vA;};
struct Vertex {
constant Light &light_; 
float3 position; float aEnd;  float vA; float4 gl_Position; float gl_PointSize;

void paint(){float3 v=float3(light_.uWind.x*7.,-24.,light_.uWind.y*7.),box=float3(46.,34.,46.);float3 p=position*box+v*light_.uTime;p=glmod(p-light_.uEye+box*.5,box)-box*.5+light_.uEye;vA=ramp(23.,6.,length(p-light_.uEye));p+=v*aEnd*.04;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);}
};
struct Fragment {
constant Light &light_; 
float vA; float2 gl_PointCoord; float4 gl_FragColor;
void paint(){gl_FragColor=float4(float3(.62,.68,.72),.5*light_.uRain*vA);}
};
vertex Out rainVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=points[id].position;m.aEnd=points[id].aEnd;
  m.paint();
  Out o;o.place=m.gl_Position;o.vA=m.vA;
  return o;
}
fragment float4 rainInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_};
  m.vA=in.vA;
  m.paint();
  return m.gl_FragColor;
}
}

namespace snow {
struct Point {packed_float3 position; float aEnd;};
struct Out {float4 place [[position]]; float dot [[point_size]]; float vA;};
struct Vertex {
constant Light &light_; 
float3 position; float aEnd;  float vA; float4 gl_Position; float gl_PointSize;

void paint(){float3 v=float3(light_.uWind.x*5.,-3.4,light_.uWind.y*5.),box=float3(52.,38.,52.);float3 p=position*box+v*light_.uTime;p.xz+=float2(sin(light_.uTime*1.3+position.y*40.),cos(light_.uTime*1.1+position.x*40.))*.5;p=glmod(p-light_.uEye+box*.5,box)-box*.5+light_.uEye;
float d=length(p-light_.uEye);vA=ramp(26.,9.,d);gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(p,1.);gl_PointSize=clamp(46./d,1.5,7.)*light_.uRatio;}
};
struct Fragment {
constant Light &light_; 
float vA; float2 gl_PointCoord; float4 gl_FragColor;
void paint(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=float4(float3(.93,.95,.98),ramp(1.,.35,r)*.85*light_.uFlakes*vA);}
};
vertex Out snowVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=points[id].position;m.aEnd=points[id].aEnd;
  m.paint();
  Out o;o.place=m.gl_Position;o.dot=m.gl_PointSize;o.vA=m.vA;
  return o;
}
fragment float4 snowInk(Out in [[stage_in]],float2 spot [[point_coord]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_};
  m.vA=in.vA;m.gl_PointCoord=spot;
  m.paint();
  return m.gl_FragColor;
}
}

namespace gun {
struct Point {packed_short3 position; short gap; packed_char3 normal; char metalness; uchar4 aColour;};
struct Each {packed_float4 iAt; packed_float4 iGun;};
struct Out {float4 place [[position]]; float3 vC;};
struct Vertex {
constant Light &light_; 
float3 position; float gap; float3 normal; float metalness; float4 aColour; float4 iAt; float4 iGun; float3 vC; float4 gl_Position; float gl_PointSize;

float3 turned(float3 p){float c=cos(iAt.w),s=sin(iAt.w);return float3(c*p.x-s*p.z,p.y,s*p.x+c*p.z);}
void paint(){
  float3 p=float3(position.x-iGun.y*.16,position.y,position.z),n=turned(normal);
  float3 sky=(light_.uZenith+light_.uHorizon+light_.uLight)*1.7;
  vC=pow(aColour.rgb,float3(2.2))*(sky*mix(.45,1.,n.y*.5+.5)+light_.uSunColour*1.25*max(dot(n,light_.uSun),0.))*.3183;
  // Neither the plate of earth nor its edge belongs to a gun in a landscape.
  gl_Position=dot(normal,normal)<.01?float4(2.,2.,2.,1.):light_.projectionMatrix*light_.viewMatrix*float4(iAt.xyz+turned(p)*iGun.x,1.);
}
};
struct Fragment {
constant Light &light_; 
float3 vC; float2 gl_PointCoord; float4 gl_FragColor;
void paint(){gl_FragColor=float4(vC,1.);
gl_FragColor.rgb=filmic(gl_FragColor.rgb*light_.uExposure);
gl_FragColor.rgb=display(gl_FragColor.rgb);
}
};
vertex Out gunVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=float3(short3(points[id].position))/16383;m.gap=points[id].gap;m.normal=float3(char3(points[id].normal))/127;m.metalness=float(points[id].metalness)/127;m.aColour=float4(points[id].aColour)/255;m.iAt=all[nth].iAt;m.iGun=all[nth].iGun;
  m.paint();
  Out o;o.place=m.gl_Position;o.vC=m.vC;
  return o;
}
fragment float4 gunInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_};
  m.vC=in.vC;
  m.paint();
  return m.gl_FragColor;
}
}

namespace patch {
struct Point {packed_float3 position;};
struct Each {packed_float4 iAt; packed_float4 iGun;};
struct Out {float4 place [[position]]; float2 vAt;};
struct Vertex {
constant Light &light_; 
float3 position; float4 iAt; float4 iGun; float2 vAt; float4 gl_Position; float gl_PointSize;
void paint(){vAt=position.xy;gl_Position=light_.projectionMatrix*light_.viewMatrix*float4(iAt.xyz+float3(position.x*.52,.03,position.y*.52)*iGun.x,1.);}
};
struct Fragment {
constant Light &light_; 
float2 vAt; float2 gl_PointCoord; float4 gl_FragColor;
void paint(){gl_FragColor=float4(.03,.03,.04,.5*ramp(1.,.35,length(vAt)));}
};
vertex Out patchVertex(uint id [[vertex_id]],uint nth [[instance_id]],const device Point *points [[buffer(0)]],const device Each *all [[buffer(1)]],constant Light &light_ [[buffer(2)]]) {
  Vertex m{light_};
  m.position=points[id].position;m.iAt=all[nth].iAt;m.iGun=all[nth].iGun;
  m.paint();
  Out o;o.place=m.gl_Position;o.vAt=m.vAt;
  return o;
}
fragment float4 patchInk(Out in [[stage_in]],constant Light &light_ [[buffer(2)]]) {
  Fragment m{light_};
  m.vAt=in.vAt;
  m.paint();
  return m.gl_FragColor;
}
}
}
