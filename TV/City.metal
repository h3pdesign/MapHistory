// Made by scripts/tv-cities.mjs from TV/City.metal.in and the wall patterns in src/cityView.js. Change those, not City.metal.
#include <metal_stdlib>
using namespace metal;

namespace city {
struct Light {
    float4x4 view,shadow;
    float3 eye,haze;
    /// Middle, half width and presence of the sharp sheet.
    float4 near;
    float2 fog;
    /// Half the size of the ground, and half the width that the shadow covers.
    float2 half_;
    float reach;
};
constant float3 sun=float3(-.6026,.6609,.4471);
constexpr sampler sheet(filter::linear,mip_filter::linear,address::clamp_to_edge,max_anisotropy(8));
constexpr sampler dark(filter::linear,address::clamp_to_edge,compare_func::less_equal);

static float ramp(float a,float b,float x) {float k=saturate((x-a)/(b-a));return k*k*(3-2*k);}
static float3 display(float3 c) {return select(pow(max(c,.0031308f),1/2.4f)*1.055f-.055f,c*12.92f,c<=.0031308f);}
/// The light on a surface: the sky from above, the ground from below, and the sun with its shadows.
static float3 lit(float3 ink,float3 side,float3 place,constant Light &light,depth2d<float> shade) {
    const float3 sky=float3(.7913,.8632,.956)*1.9f,earth=float3(.3515,.2623,.1384)*1.9f;
    float facing=saturate(dot(side,sun)),seen=1;
    if(facing>0) {
        float4 q=light.shadow*float4(place+side*light.reach/900,1);
        float2 at=float2(q.x,-q.y)*.5+.5;
        if(all(abs(q.xy)<1)&&q.z<1) {
            float step=1.f/shade.get_width(),sum=0;
            for(int i=0;i<4;i++) sum+=shade.sample_compare(dark,at+(float2(i&1,i>>1)*1.4f-.7f)*step,q.z-.0004f);
            seen=1-.75f*(1-sum/4);
        }
    }
    return ink/M_PI_F*(mix(earth,sky,side.y*.5f+.5f)+float3(1,.8714,.6376)*2.6f*facing*seen);
}
static float4 veiled(float3 colour,float3 place,constant Light &light) {
    float far=dot(place-light.eye,normalize(float3(light.view[0].w,light.view[1].w,light.view[2].w)));
    return float4(mix(display(colour),light.haze,saturate((far-light.fog.x)/(light.fog.y-light.fog.x))),1);
}

struct Corner {packed_float3 at;char side[3];uchar kind;uchar ink[3];uchar tall;packed_float2 pattern;};
struct Wall {float4 place [[position]];float3 at,side,ink;float2 pattern;int kind [[flat]];float tall;};

/// New buildings rise out of the ground one after another. start: when one starts, as a part of `spread`; depth: how far
/// below its place it stands then. Walls and aqueducts rise along their course around the middle of the city.
struct Rise {float clock,spread,start,depth;float2 middle;float course;};
static float3 risen(float3 at,float start,float depth,constant Rise &rise) {
    at.y-=depth*pow(1-saturate((rise.clock-start*rise.spread)/.9f),3.f);
    return at;
}
static float3 risen(float3 at,constant Rise &rise) {
    float start=rise.start;
    if(rise.course>0) start=start*.6f+.4f*(atan2(at.z-rise.middle.y,at.x-rise.middle.x)/(2*M_PI_F)+.5f);
    return risen(at,start,rise.depth,rise);
}
/// The start and the depth of a house.
static float3 risen(float3 at,uchar2 birth,constant Rise &rise) {return risen(at,birth.x/255.f,birth.y,rise);}

static Wall wall(Corner c,float3 at,constant Light &light) {
    Wall o;
    o.at=at;
    o.place=light.view*float4(o.at,1);
    o.side=float3(c.side[0],c.side[1],c.side[2])/127;
    o.ink=float3(c.ink[0],c.ink[1],c.ink[2])/255;
    o.pattern=c.pattern;o.kind=c.kind;o.tall=c.tall/25.f;
    return o;
}
vertex Wall cityWall(uint id [[vertex_id]],const device Corner *corners [[buffer(0)]],constant Light &light [[buffer(1)]],constant Rise &rise [[buffer(2)]]) {
    return wall(corners[id],risen(corners[id].at,rise),light);
}
vertex float4 cityWallShadow(uint id [[vertex_id]],const device Corner *corners [[buffer(0)]],constant Light &light [[buffer(1)]],constant Rise &rise [[buffer(2)]]) {
    return light.shadow*float4(risen(corners[id].at,rise),1);
}
vertex Wall cityHome(uint id [[vertex_id]],const device Corner *corners [[buffer(0)]],constant Light &light [[buffer(1)]],constant Rise &rise [[buffer(2)]],const device uchar2 *births [[buffer(3)]]) {
    return wall(corners[id],risen(corners[id].at,births[id],rise),light);
}
vertex float4 cityHomeShadow(uint id [[vertex_id]],const device Corner *corners [[buffer(0)]],constant Light &light [[buffer(1)]],constant Rise &rise [[buffer(2)]],const device uchar2 *births [[buffer(3)]]) {
    return light.shadow*float4(risen(corners[id].at,births[id],rise),1);
}

/// The picture of the period before lies over the city and fades.
struct Veil {float4 place [[position]];float2 at;};
vertex Veil cityVeil(uint id [[vertex_id]]) {
    float2 at=float2((id<<1)&2,id&2);
    return {float4(at.x*2-1,1-at.y*2,0,1),at};
}
fragment float4 cityVeilInk(Veil in [[stage_in]],constant float &left [[buffer(0)]],texture2d<float> old [[texture(0)]]) {
    return float4(old.sample(sampler(filter::linear),in.at).rgb,left);
}

struct Colour {float3 rgb;};
struct Painter {
    float2 at;int kind;float tall;Colour diffuseColor;
float arch(float2 p,float half_,float spring){return p.y<spring?abs(p.x)-half_:length(float2(p.x,p.y-spring))-half_;}
      float chance(float2 p){return fract(sin(dot(p,float2(127.1,311.7)))*43758.5453);}
    void paint() {
{
        
        
        float2 p=at,wide=fwidth(p),cell=floor(p);
        // Details blur into an even tone before they flicker.
        float far=clamp(1.6-2.2*max(wide.x,wide.y),0.,1.);
        // c counts in bays; q has the same measure in both directions, the width of a bay.
        float2 c=float2(fract(p.x)-.5,fract(p.y)),q=float2(c.x,c.y*tall),soft=float2(wide.x,wide.y*tall)+.01;
        float up=step(0.,p.y),k=1.,edge=max(soft.x,soft.y);
        float3 paint=diffuseColor.rgb;
        #define WITHIN(at_,half_) (1.-ramp((half_)-soft.x,(half_)+soft.x,abs(at_)))
        #define BAND(at_,from_,to_) (ramp((from_)-wide.y,(from_)+wide.y,at_)*(1.-ramp((to_)-wide.y,(to_)+wide.y,at_)))
        if(kind==1){
          float hole=WITHIN(c.x,.15)*BAND(c.y,.32,.72),trim=WITHIN(c.x,.21)*BAND(c.y,.27,.78);
          k=mix(.92,1.+.1*trim-.7*hole-.12*BAND(c.y,.93,.98),far*up);
        }else if(kind==2||kind==4||kind==7||kind==14){
          float half_=min(kind==4?.36:kind==14?.34:.31,tall*.4),top=tall*(kind==4?.92:kind==14?.86:.8);
          float d=arch(q,half_,top-half_);
          if(kind==4){if(d<0.){discard_fragment();return;}k=1.-.14*far*(1.-ramp(.0,.05,d-.02));}
          else{
            float hole=(1.-ramp(-edge,edge,d))*up,ring_=(1.-ramp(-edge,edge,d-.055))*up-hole;
            if(kind==14){
              // Large windows with bars.
              float2 g=abs(fract(float2(q.x,q.y)*5.)-.5);
              float bar=max(step(.42,g.x),step(.42,g.y))*far;
              k=mix(.84,1.+.08*ring_-(.62-.3*bar)*hole-.1*BAND(c.y,.94,.985)*up,far);
            }else{
              // Inside an arch it gets darker towards the top.
              k=mix(.76,1.+.1*ring_-(.56+.2*c.y)*hole-.14*BAND(c.y,.93,.98)*up,far);
              if(kind==7){
                float post=1.-WITHIN(c.x,.415),line=1.-WITHIN(c.x,.4);
                k=mix(.8,k+up*(.13*post*step(c.y,.86)-.16*(line-post)*step(c.y,.86)+.08*step(.86,c.y)-.16*BAND(c.y,.85,.872)),far);
              }
            }
          }
        }else if(kind==3){
          float2 g=float2(p.x/.95,p.y/1.25),slab=floor(g);
          float roll=abs(fract(g.x)-.5),near_=clamp(1.6-2.2*max(wide.x,wide.y),0.,1.);
          k=mix(.97,(.84+.22*ramp(.12,.5,roll))*(.93+.14*chance(slab))*(1.-.13*step(.88,fract(g.y))),near_)*(.95+.1*chance(floor(p/float2(9.,5.))));
        }else if(kind==5){
          float near_=clamp(1.6-2.2*wide.y,0.,1.);
          k=mix(.9,.8+.24*step(.45,fract(p.y*.55)),near_)*(1.-.12*step(.48,abs(fract(p.y/11.)-.5)));
          k=mix(k,1.06,step(p.x,.8)*step(.3,near_)*.7);
        }else if(kind==6){
          float gap=WITHIN(c.x,.27)*step(c.y,.86);
          k=mix(.62,1.-.68*gap,far);
        }else if(kind==8){
          float odd_=step(.5,fract(floor(p.x)*.5)),hole=WITHIN(c.x,.1)*BAND(c.y,.34,.34+.2/max(tall,.3))*max(odd_,step(1.6,tall));
          k=mix(.96,1.+up*(.1*(1.-WITHIN(c.x,.43))-.14*(1.-WITHIN(c.x,.415))*WITHIN(c.x,.43)-.7*hole-.14*BAND(c.y,.9,.94)),far);
        }else if(kind==9){
          k=mix(.94,.82+.2*ramp(.1,.42,abs(fract(p.x*2.)-.5)),clamp(1.6-4.4*wide.x,0.,1.));
        }else if(kind==10){
          float dent=step(.5,fract(p.x*2.))*BAND(c.y,.76,.9);
          k=mix(.95,1.-.16*BAND(c.y,.34,.38)-.07*BAND(c.y,.38,.72)-.14*BAND(c.y,.72,.755)-.32*dent,clamp(1.6-4.4*wide.x,0.,1.));
        }else if(kind==11){
          float2 g=abs(c-float2(0.,.5));
          k=mix(1.,(.95+.09*chance(cell))*(1.-.14*step(.485,max(g.x,g.y))),far);
        }else if(kind==12){
          if(c.y>.42&&c.x>.08){discard_fragment();return;}
        }else if(kind==13){
          float2 g=float2(p.x+.5*fmod(cell.y,2.),p.y);
          k=mix(.98,(.95+.08*chance(floor(g)))*(1.-.12*max(step(.95,fract(g.x)),step(.92,fract(g.y)))),far);
        }else if(kind==15){
          // The band of pictures that winds around a column.
          float turn=p.y+p.x,near_=clamp(1.6-2.6*fwidth(p.y),0.,1.);
          float2 g=float2(p.x*46.,turn*3.);
          k=mix(.93,(1.-.3*step(.9,fract(turn)))*(.86+.2*chance(floor(g))),near_);
        }else if(kind==16){
          // Shops at street level, windows with shutters above.
          float luck=chance(cell),shop=step(p.y,1.)*up,upper=step(1.,p.y);
          float open_=WITHIN(c.x,.36)*BAND(c.y,-1.,.72)*step(luck,.72),lintel=WITHIN(c.x,.4)*BAND(c.y,.72,.79)*step(luck,.72);
          float hole=WITHIN(c.x,.13)*BAND(c.y,.34,.74)*step(.1,luck),shut=WITHIN(abs(c.x)-.2,.065)*BAND(c.y,.32,.76)*step(.52,luck);
          float3 wood=mix(float3(.13,.065,.03),float3(.07,.1,.05),step(.8,luck));
          float3 near_=paint*(1.-.07*chance(cell+7.));
          near_=mix(near_,paint*float3(.62,.4,.32),shop*step(c.y,.3)*.75);
          near_=mix(near_,mix(paint*.16,wood*1.3,step(luck,.3)),shop*open_);near_=mix(near_,wood*1.7,shop*lintel);
          near_=mix(near_,paint*.2,upper*hole);near_=mix(near_,wood*1.6,upper*shut);
          near_*=1.-.13*BAND(c.y,.95,1.1)*up;
          paint=mix(paint*.88,near_,far);
        }
        diffuseColor.rgb=paint*k;
      }
    }
};
fragment float4 cityWallInk(Wall in [[stage_in]],bool front [[front_facing]],constant Light &light [[buffer(1)]],depth2d<float> shade [[texture(0)]]) {
    Painter p{in.pattern,in.kind,in.tall,{in.ink}};
    p.paint();
    float3 side=normalize(in.side);
    return veiled(lit(p.diffuseColor.rgb,front ? side:-side,in.at,light,shade),in.at,light);
}

/// Ploughed strips and gardens around a city, from src/cityTown.js.
struct Fields {
float luck(float2 p){float3 q=fract(float3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  float3 screen(float3 c){return pow(c,float3(2.2));}
  float3 fields(float2 p,float garden){
    float2 g=p/290.;g+=.16*sin(g.yx*2.3+1.);
    float2 i=floor(g),f=fract(g),id=float2(0.);float first=9.,second=9.;
    for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){
      float2 o=float2(float(a),float(b)),q=i+o+400.,r=o+float2(luck(q),luck(q+61.7))-f;float d=dot(r,r);
      if(d<first){second=first;first=d;id=q;}else if(d<second)second=d;
    }
    float turn=luck(id+9.1)*3.1416,broad=mix(10.,27.,luck(id+3.7)),deep=mix(80.,240.,luck(id+5.3)),wide=max(fwidth(p.x),fwidth(p.y));
    float2 q=float2(cos(turn)*p.x+sin(turn)*p.y,cos(turn)*p.y-sin(turn)*p.x);
    float strip=floor(q.x/broad),piece=floor(q.y/deep+luck(float2(strip,id.x))*.6),tone=luck(float2(strip+500.,piece*7.+id.x*3.+id.y+500.));
    float3 crop=tone<.27?float3(.84,.79,.56):tone<.47?float3(.69,.74,.48):tone<.70?float3(.58,.67,.40):tone<.88?float3(.77,.76,.52):float3(.72,.63,.48);
    float3 bed=tone<.3?float3(.52,.60,.34):tone<.6?float3(.60,.66,.39):tone<.85?float3(.45,.54,.30):float3(.66,.63,.42);
    float3 plain=mix(float3(.70,.72,.48),luck(id+1.9)<.55?float3(.61,.69,.42):float3(.80,.76,.53),.6);
    plain=mix(plain,float3(.55,.65,.37),garden);crop=mix(crop,bed,garden);
    crop=mix(plain,crop,.78*clamp(1.5-1.7*wide/broad,0.,1.));
    // Yards between dense houses.
    crop=mix(crop,float3(.64,.64,.44),ramp(.62,.97,garden));
    // Furrows show from close up.
    crop*=1.-.09*step(.5,fract(q.x/2.4))*clamp(1.6-1.4*wide,0.,1.)*(1.-ramp(.4,.8,garden));
    // Grass and a path between two parts of the land.
    crop=mix(crop,float3(.62,.63,.40),.3*(1.-garden)*(1.-ramp(.01,.035,sqrt(second)-sqrt(first)))*clamp(1.4-wide*.06,0.,1.));
    return screen(crop*(.95+.1*luck(id+2.2)));
  }
};
fragment float4 cityFieldInk(Wall in [[stage_in]],constant Light &light [[buffer(1)]],depth2d<float> shade [[texture(0)]]) {
    return veiled(lit(Fields().fields(in.at.xz,0),normalize(in.side),in.at,light,shade),in.at,light);
}

struct Ground {float4 place [[position]];float3 at,side;};
struct Spot {packed_float3 at,side;};
vertex Ground cityGround(uint id [[vertex_id]],const device Spot *spots [[buffer(0)]],constant Light &light [[buffer(1)]]) {
    Ground o;
    o.at=spots[id].at;o.side=spots[id].side;
    o.place=light.view*float4(o.at,1);
    return o;
}
vertex float4 cityGroundShadow(uint id [[vertex_id]],const device Spot *spots [[buffer(0)]],constant Light &light [[buffer(1)]]) {
    return light.shadow*float4(float3(spots[id].at),1);
}
static float dot_(float2 q) {return fract(sin(dot(q,float2(127.1,311.7)))*43758.5453);}
static float grain(float2 p) {
    float2 i=floor(p),f=fract(p);
    f=f*f*(3-2*f);
    return mix(mix(dot_(i),dot_(i+float2(1,0)),f.x),mix(dot_(i+float2(0,1)),dot_(i+1),f.x),f.y);
}
fragment float4 cityGroundInk(Ground in [[stage_in]],constant Light &light [[buffer(1)]],depth2d<float> shade [[texture(0)]],texture2d<float> wide [[texture(1)]],texture2d<float> close [[texture(2)]]) {
    float2 p=in.at.xz,at=(p-light.near.xy)/light.near.z;
    float3 ink=wide.sample(sheet,p/light.half_*.5f+.5f).rgb,sharp=close.sample(sheet,at*.5f+.5f).rgb;
    ink=mix(ink,sharp,light.near.w*(1-ramp(.82,.98,max(abs(at.x),abs(at.y)))));
    // Earth and stone are never quite even.
    float far=saturate(1.4f-1.2f*max(fwidth(p.x),fwidth(p.y)));
    if(far>0) ink*=1+far*(.09f*(grain(p*1.7f)-.5f)+.09f*(grain(p*.23f)-.5f));
    return veiled(lit(ink,normalize(in.side),in.at,light,shade),in.at,light);
}
/// The same ground with fields: only streets, gardens and water are painted, with their own transparency.
fragment float4 cityMeadowInk(Ground in [[stage_in]],constant Light &light [[buffer(1)]],depth2d<float> shade [[texture(0)]],texture2d<float> wide [[texture(1)]],texture2d<float> close [[texture(2)]],texture2d<float> gardens [[texture(3)]]) {
    float2 p=in.at.xz,at=(p-light.near.xy)/light.near.z,all=p/light.half_*.5f+.5f;
    float4 ink=mix(wide.sample(sheet,all),close.sample(sheet,at*.5f+.5f),light.near.w*(1-ramp(.82,.98,max(abs(at.x),abs(at.y)))));
    float3 land=Fields().fields(p,gardens.sample(sheet,all).r),drawn=pow(ink.rgb/max(ink.a,.004f),2.2f);
    return veiled(lit(mix(land,drawn,ink.a),normalize(in.side),in.at,light,shade),in.at,light);
}
}
