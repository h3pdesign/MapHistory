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
static float3 lit(float3 ink,float3 side,float3 place,constant Light &light,depth2d<float> shade,float wet=0) {
    const float3 sky=float3(.568,.754,.984)*1.66f,earth=float3(.434,.337,.231)*1.66f;
    float facing=saturate(dot(side,sun)),seen=1;
    if(facing>0) {
        float texel=2.f*light.reach/shade.get_width();
        float4 q=light.shadow*float4(place+side*texel*1.35f,1);
        float2 at=float2(q.x,-q.y)*.5+.5;
        if(all(abs(q.xy)<1)&&q.z<1) {
            float step=1.f/shade.get_width(),sum=0;
            for(int i=0;i<4;i++) sum+=shade.sample_compare(dark,at+(float2(i&1,i>>1)*1.4f-.7f)*step,q.z-texel*.38f/12900.f);
            seen=1-.9f*(1-sum/4);
        }
    }
    // Cool reflected daylight on the faces turned away from the sun.
    float bounce=.44f*saturate(dot(side,normalize(float3(-.007,.275,-.75))));
    float3 colour=ink/M_PI_F*(mix(earth,sky,side.y*.5f+.5f)+sky*bounce+float3(1,.876,.735)*3.33f*facing*seen);
    if(wet<=0) return colour;
    // The daylight sky above the city, with ripples resolved only up close.
    float2 p=place.xz;
    float footprint=length(light.eye-place)*.0015f;
    float calm=1-ramp(.65,3,footprint);
    float2 w=p+float2(sin(p.y*.043f+p.x*.017f)*9,sin(p.x*.037f-p.y*.021f)*11);
    float2 tilt=float2(sin(w.x*.7f+sin(w.y*.31f)*1.7f)+sin(w.y*1.1f+w.x*.4f),sin(w.y*.8f+sin(w.x*.27f)*1.9f)+sin(w.x*1.3f-w.y*.5f))*.022f*calm;
    tilt+=float2(sin(w.x*.095f+w.y*.05f),sin(w.y*.081f-w.x*.047f))*.014f*(1-ramp(4,24,footprint));
    float3 n=normalize(float3(tilt.x,1,tilt.y)),eye=normalize(light.eye-place);
    float up=saturate(dot(n,eye)),glint=pow(saturate(dot(n,normalize(sun+eye))),160.f);
    float3 skyColour=mix(pow(light.haze,2.2f),float3(.074,.25,.60),ramp(0,.9,up));
    float slope=clamp(dot(tilt,sun.xz),-.09f,.09f);
    float3 water=mix(colour*(1+1.35f*slope),skyColour,.06f+.8f*pow(1-up,4.f));
    return mix(colour,water+float3(1,.876,.735)*seen*glint*(.19f+.41f*calm),wet);
}
static float4 veiled(float3 colour,float3 place,constant Light &light) {
    float far=dot(place-light.eye,normalize(float3(light.view[0].w,light.view[1].w,light.view[2].w)));
    float fog=ramp(light.fog.x,light.fog.y,far);
    fog+=(1-fog)*.14f*ramp(80,3500,far);
    return float4(mix(display(colour),light.haze,fog),1);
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

/// How far the look slips along a wall for each metre that it goes in behind it, in units of the pattern.
static float2 leaning(float3 eye,float2 p) {
    float3 a=dfdx(eye),b=dfdy(eye),n=cross(a,b),way=normalize(eye);
    float area=dot(n,n),into=dot(way,n)/sqrt(max(area,1e-20f));
    if(area<1e-12f||abs(into)<.08f) return float2(0);
    float3 slip=(way-n*dot(way,n)/area)/abs(into);
    float u=dot(cross(b,n),slip)/dot(cross(b,n),a),v=dot(cross(n,a),slip)/dot(cross(n,a),b);
    return dfdx(p)*u+dfdy(p)*v;
}
struct Colour {float3 rgb;};
struct Painter {
    float2 at;int kind;float tall;Colour diffuseColor;float3 site;float2 lean;
float arch(float2 p,float half_,float spring){return p.y<spring?abs(p.x)-half_:length(float2(p.x,p.y-spring))-half_;}
      float chance(float2 p){return fract(sin(dot(p,float2(127.1,311.7)))*43758.5453);}
      // A repeating seam. Integrate across the footprint of a pixel, then
      // blend into the mean coverage when the pattern is too small to see.
      float seamAt(float u,float radius,float span_){
        float d=abs(fract(u+.5)-.5),w=max(.001,span_*.55);
        return mix(clamp((radius+w-d)/(2.*w),0.,min(1.,radius/w)),2.*radius,ramp(.22,.6,span_));
      }
      float brickCourse(float2 uv,float2 span_,float mortar){
        float resolved=1.-ramp(.17,.55,max(span_.x,span_.y));
        if(resolved<=0.)return 1.;
        uv.x+=.5*step(.5,fract(uv.y*.5));
        float joint=max(seamAt(uv.y,.067,span_.y),seamAt(uv.x,.026,span_.x));
        return 1.+resolved*((chance(floor(uv))-.5)*.15+mortar*(joint-.17));
      }
      // Soft spots without a pattern, from 0 to 1.
      float grain(float2 p){float2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(chance(i),chance(i+float2(1.,0.)),f.x),mix(chance(i+float2(0.,1.)),chance(i+1.),f.x),f.y);}
      // How far a point lies outside a pointed arch: two circles whose middles are the feet of the arch.
      float ogive(float2 p,float half_,float spring){return p.y<spring?abs(p.x)-half_:length(float2(abs(p.x)+half_,p.y-spring))-2.*half_;}
      // A standing figure of the height 1, seen from the front.
      float person(float2 p){return max(step(p.y,.8)*step(0.,p.y)*step(abs(p.x),.2-.09*abs(p.y-.62)),step(length(p-float2(0.,.89)),.1));}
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
        // Walls get darker where they meet the ground.
        float base_=mix(.8,1.,clamp(p.y*2.2,0.,1.));
        #define BAND(at_,from_,to_) (ramp((from_)-wide.y,(from_)+wide.y,at_)*(1.-ramp((to_)-wide.y,(to_)+wide.y,at_)))
        if(kind==1){
          // The side and the sill of an opening catch the light, its depth stays dark.
          float hole=WITHIN(c.x,.15)*BAND(c.y,.32,.72),deep,trim=WITHIN(c.x,.21)*BAND(c.y,.27,.78);
          float2 s=c+lean*.35;
          deep=step(abs(s.x),.15)*step(.32,s.y)*step(s.y,.72);
          k=mix(.92,(1.+.1*trim+.08*trim*step(c.y,.32))*(1.-hole*mix(s.y<.32?.05:s.x<0.?.18:.4,.78,deep))-.12*BAND(c.y,.93,.98),far*up)*base_;
        }else if(kind==2||kind==4||kind==7||kind==14||kind==18){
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
              float2 s=q+lean*float2(1.,tall)*1.2;
              float back_=step(arch(s,half_,top-half_),0.)*step(0.,s.y),side_=s.y<0.?.12:abs(s.x)<half_?.5:s.x<0.?.16:.42;
              k=mix(.76,1.+.1*ring_-hole*mix(side_,.66+.16*c.y,back_)-.14*BAND(c.y,.93,.98)*up,far)*base_;
              if(kind==18){float2 g=float2(q.x,q.y-tall*.12)/(tall*.44);k=mix(k,.92-.22*step(.02,g.x),max(person(g),step(abs(q.x),.1)*step(q.y,tall*.12))*hole*far);}
              if(kind==7||kind==18){
                float post=1.-WITHIN(c.x,.415),line=1.-WITHIN(c.x,.4);
                k=mix(.8,k+up*(.13*post*step(c.y,.86)-.16*(line-post)*step(c.y,.86)+.08*step(.86,c.y)-.16*BAND(c.y,.85,.872)),far);
              }
            }
          }
        }else if(kind==3||kind==27){
          // A slate lies under the next course. A narrow bright lip sits
          // directly above the contact shadow. Clay cover tiles are rounded.
          bool flat_=kind==27||paint.b>paint.r;
          float2 pitch_=flat_?float2(.31,.23):float2(.54,.56);
          float2 t=p/pitch_,pixel=wide/pitch_;
          float detail=1.-ramp(.18,.67,max(pixel.x,pixel.y));
          k=flat_?.965:.93;
          if(detail>0.){
            if(flat_)t.x+=.5*step(.5,fract(t.y*.5));
            float fired=chance(floor(t))-.5;
            float contact=seamAt(t.y+.041,.055,pixel.y),lip=seamAt(t.y-.043,.035,pixel.y);
            float bed=1.-.23*contact+.125*lip;
            if(flat_){
              float slit=seamAt(t.x,.023,pixel.x);
              k=mix(k,(.99+.17*fired)*bed*(1.-.18*slit),detail);
            }else{
              float crown=seamAt(t.x,.12,pixel.x+.13),recess=seamAt(t.x,.193,pixel.x+.055);
              paint*=float3(1.)+detail*fired*float3(.23,.29,.33);
              k=mix(k,bed*(.965+.285*crown-.224*recess),detail);
            }
          }
        }else if(kind==5){
          float near_=clamp(1.6-2.2*wide.y,0.,1.);
          k=mix(.9,.8+.24*step(.45,fract(p.y*.55)),near_)*(1.-.12*step(.48,abs(fract(p.y/11.)-.5)));
          k=mix(k,1.06,step(p.x,.8)*step(.3,near_)*.7);
          // Doors to the stairs below the seats.
          float2 g=float2(abs(p.x-3.),abs(fract(p.y/11.)*11.-6.5));
          k*=1.-.6*step(g.x,.75)*step(g.y,1.1)*near_;k*=1.+.12*step(g.x,1.05)*step(.75,g.x)*step(g.y,1.4)*near_;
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
        }else if(kind==13||kind==31){
          // Dressed stone with alternate half-bond courses. A shallow bevel
          // catches light on the upper edge and shades the mortar below it.
          float2 g=float2(p.x+.5*step(.5,fract(p.y*.5)),p.y);
          float detail=1.-ramp(.16,.62,max(wide.x,wide.y)),luck=chance(floor(g));
          float joint=max(seamAt(g.x,.019,wide.x),seamAt(g.y,.036,wide.y));
          float bevel=seamAt(g.y+.064,.03,wide.y)-seamAt(g.y-.064,.03,wide.y);
          float tone=kind==31?.95+.21*(luck-.5)-.11*step(.94,luck):.99+.085*(luck-.5);
          k=mix(kind==31?.95:.97,tone*(1.+(kind==31&&paint.r<.36?.24:-.15)*joint+.075*bevel),detail);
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
          float2 s=c+lean*.3;
          near_=mix(near_,paint*mix(s.y<.34?.8:s.x<0.?.72:.42,.13,step(abs(s.x),.13)*step(.34,s.y)*step(s.y,.74)),upper*hole);near_=mix(near_,wood*1.6,upper*shut);
          near_*=(1.-.13*BAND(c.y,.95,1.1)*up)*base_;
          paint=mix(paint*.88,near_,far);
        }else if(kind==30){
          // A house of ancient Rome: shops with a small window above their wide doors, flats with larger ones under flat arches of brick.
          float luck=chance(cell),shop=step(p.y,1.)*up,upper=step(1.,p.y),bricks=step(paint.b*3.5,paint.r),fine=clamp(1.7-26.*max(wide.x,wide.y),0.,1.);
          float3 wood=mix(float3(.15,.075,.035),float3(.09,.05,.03),step(.6,luck)),pale=float3(.62,.5,.33),wall_=paint*(1.-.06*chance(cell+7.));
          // Thin courses of brick with pale joints; plaster has a painted foot.
          if(bricks>.5)wall_*=brickCourse(p*float2(9.,48.),wide*float2(9.,48.),.22);
          wall_=mix(wall_,paint*float3(.6,.33,.26),(1.-bricks)*shop*step(c.y,.3)*.85);
          float low=.3+.02*step(.5,luck),wide_=mix(.14,.19,step(.55,chance(cell+2.)))*step(.06,luck),high=.74-.05*step(.8,luck);
          // The arch over an opening is flat and rises a little towards its middle.
          float rise_=high+.05*(1.-c.x*c.x/.05),arch_=WITHIN(c.x,.25)*step(high+.02,c.y)*(1.-ramp(rise_+.05,rise_+.05+wide.y,c.y))*upper;
          wall_=mix(wall_,mix(wall_*1.12,wall_*mix(1.,.8+.4*step(.5,fract(c.x*22.)),fine),bricks),arch_*step(.06,luck));
          float hole=WITHIN(c.x,wide_)*BAND(c.y,low,high)*upper,sill=WITHIN(c.x,wide_+.05)*BAND(c.y,low-.035,low)*upper*step(.06,luck);
          float2 s=c+lean*.4;
          float in_=step(abs(s.x),wide_)*step(low,s.y)*step(s.y,high),bar=max(step(abs(s.x),.014),step(abs(s.y-low-(high-low)*.62),.016));
          float3 near_=mix(wall_,pale,sill*.8);
          near_=mix(near_,mix(wall_*(s.y<low?.85:s.x<0.?.75:.4),mix(float3(.028,.024,.022),wood*1.5,bar*(.35+.65*fine)),in_),hole);
          float shut=WITHIN(abs(c.x)-wide_-.06,.055)*BAND(c.y,low,high)*step(.5,luck)*upper;
          near_=mix(near_,mix(wood*1.5,float3(.1,.14,.09),step(.86,luck))*(1.-.35*step(.55,fract(c.y*20.))*fine),shut);
          // Below: a beam of wood or stone, boards that slide in a groove, the door beside them, and the dark room behind.
          float gate_=step(luck,.8),half_=mix(.13,.37,gate_),door_=WITHIN(c.x,half_)*BAND(c.y,-1.,.62)*shop,beam_=WITHIN(c.x,half_+.05)*BAND(c.y,.62,.69)*shop;
          float2 d=c+lean*.5;
          float inner=step(abs(d.x),half_)*step(d.y,.62),board=max(step(.36,luck)*step(c.x,half_*(luck*1.6-1.)),1.-gate_);
          float3 room=mix(float3(.025,.019,.015),wood*.9,step(d.y,.24)*step(d.x,.12)*gate_);room=mix(room,float3(.2,.1,.05),step(abs(d.y-.42),.012)*step(.02,d.x)*fine);
          near_=mix(near_,mix(mix(wall_*(d.x<0.?.7:.35),room,inner),wood*1.7*(1.-.35*step(.86,fract(c.x*18.))*fine),board),door_);
          near_=mix(near_,mix(wood*1.5,pale,bricks),beam_);
          float loft_=WITHIN(c.x,.075)*BAND(c.y,.76,.88)*shop*gate_;
          near_=mix(near_,float3(.03,.026,.024),loft_);
          near_*=(1.+.1*BAND(c.y,.965,1.1)-.17*BAND(c.y,.93,.965)*up)*base_;
          paint=mix(paint*mix(.82,.88,bricks),near_,far);
        }else if(kind==17){
          // Small waves.
          float wave=sin(p.x*.9+sin(p.y*.37)*2.)*sin(p.y*1.3+sin(p.x*.21)*2.);
          k=1.+.1*wave*clamp(1.5-wide.x,0.,1.)+.05*sin(p.x*.06+sin(p.y*.045)*2.);
        }else if(kind==19){
          // Reliefs in a gable. tall says how many figures stand on each side of the middle.
          float room=1.-abs(cell.x+.5)/(tall*2.),luck=chance(float2(cell.x,3.));
          float2 g=float2(c.x*(1.-.3*luck)+(luck-.5)*.12,p.y/max(.12,room*.86));g.x/=max(.3,room*3.);
          float figure=person(float2(g.x*1.2,g.y)),shade=person(float2(g.x*1.2-.09,g.y-.02));
          k=mix(.9,mix(.76-.2*shade*(1.-figure),1.12-.16*step(.05,g.x),figure*step(.14,room)),clamp(1.6-2.*wide.x,0.,1.));
        }else if(kind==20){
          // Doric beams in their colours: grooved blocks in blue, between them figures on red.
          float near_=clamp(1.6-3.*wide.x,0.,1.),band=BAND(c.y,.47,.87),block_=1.-step(.38,fract(p.x)),groove=step(.72,abs(sin(fract(p.x)*24.8)));
          float2 g=float2((fract(p.x)-.69)*1.9,(c.y-.48)/.36);
          float3 blue=float3(.1,.17,.33),red=float3(.42,.13,.08),field=mix(red,paint*1.05,person(g));
          paint=mix(paint*.86,mix(paint*(1.-.16*BAND(c.y,.41,.46)-.2*BAND(c.y,.87,.9)),mix(field,blue*(1.-.45*groove),block_),band),near_);
          paint=mix(paint,red,near_*BAND(c.y,.425,.45)*.8);
        }else if(kind==21||kind==25){
          // Tall windows with small panes. 21: in frames of stone, on walls of brick with chains of stone. 25: houses, with shutters and shops.
          bool home=kind==25;
          float luck=chance(cell),shop=home?step(p.y,1.)*up:0.,half_=home?.18:.17,low=home?.24:.14,high=home?.8:.8;
          float3 stone=float3(.69,.6,.42),wall_=paint*(1.-.05*chance(cell+7.));
          if(!home&&paint.r>paint.b*3.){wall_=mix(wall_*brickCourse(p*float2(9.,26.),wide*float2(9.,26.),.16),stone,step(.4+.035*step(.5,fract(p.y*5.)),abs(c.x)));wall_=mix(wall_,stone,BAND(c.y,.9,1.1));}
          float frame_=WITHIN(c.x,half_+.055)*BAND(c.y,low-.05,high+.07),hole=WITHIN(c.x,half_)*BAND(c.y,low,high);
          float2 s=c+lean*.22,panes=float2(2./half_,(home?4.:5.)/(high-low));
          float bar=max(WITHIN(s.x,.016),max(seamAt((s.x+half_)*panes.x,.05,wide.x*panes.x),seamAt((s.y-low)*panes.y,.06,wide.y*panes.y)));
          // Panes and bars show only from close up. From further away a window is one dark tone.
          float pane=clamp(1.7-22.*max(wide.x,wide.y),0.,1.);
          float3 glass=mix(float3(.06,.068,.072),mix(float3(.035,.045,.055),float3(.16,.2,.23),step(.6,chance(floor(float2(c.x/half_*2.,c.y*6.))+cell*9.))*.5),pane);
          float3 near_=mix(wall_,home?wall_*1.12:stone*1.08,frame_);
          near_*=1.-.22*WITHIN(c.x,half_+.075)*BAND(c.y,high+.07,high+.1);
          // The panes lie behind the wall.
          float reveal=WITHIN(s.x,half_)*BAND(s.y,low,high);
          glass*=.86+.26*ramp(low,high,s.y);
          near_=mix(near_,mix(wall_*(s.y<low?.95:s.x<0.?.8:.45),mix(glass,home?float3(.5,.46,.38):float3(.56,.52,.42),mix(.2,bar,pane)),reveal),hole);
          near_*=1.+.13*WITHIN(c.x,half_+.075)*BAND(c.y,low-.045,low-.012)-.16*WITHIN(c.x,half_+.068)*BAND(c.y,low-.075,low-.045);
          near_=mix(near_,near_*.45,hole*BAND(c.y,high-.05,high+.02));
          if(home){
            float3 wood=luck<.35?float3(.16,.08,.04):luck<.6?float3(.1,.15,.1):luck<.8?float3(.13,.17,.2):float3(.3,.12,.07);
            float shut=WITHIN(abs(c.x)-half_-.075,.07)*BAND(c.y,low,high)*step(.45,luck)*step(1.,p.y);
            near_=mix(near_,wood*(1.27-.37*seamAt(c.y*22.,.095,wide.y*22.)),shut);
            // At street level a door or the open front of a shop below its sign.
            float open_=WITHIN(c.x,luck<.5?.2:.38)*BAND(c.y,-1.,.68),sign_=WITHIN(c.x,.42)*BAND(c.y,.7,.82)*step(.5,luck);
            near_=mix(near_,mix(wall_,luck<.5?wood*1.5*(1.-.3*step(.9,fract(c.x*10.))):mix(float3(.045,.03,.02),wood*2.2,step(c.y,.2)),open_),shop);
            near_=mix(near_,wood*2.6,sign_*shop);
          }else near_*=1.-.09*step(.9,fract(p.y*6.))*step(p.y,1.)*(1.-frame_);
          near_*=(1.+.07*BAND(c.y,.94,1.1)-.2*BAND(c.y,.9,.935)*up)*base_;
          paint=mix(paint*(home?.88:.84),near_,far);
        }else if(kind==22||kind==26){
          float half_=min(kind==26?.46:.35,tall*.4),top=tall*(kind==26?.97:.9),spring=max(top-1.732*half_,tall*.12),d=ogive(q,half_,spring);
          float hole=(1.-ramp(-edge,edge,d))*step(kind==26?0.:tall*.1,q.y)*up;
          if(kind==22){
            // Pointed windows: two lights and a round one above them.
            float a=ogive(float2(abs(q.x)-half_*.5,q.y),half_*.4,spring-half_*.12),ring_=length(float2(q.x,q.y-spring-half_*.72))-half_*.3;
            float open_=(1.-ramp(-edge,edge,min(a,ring_)))*step(tall*.13,q.y)*up;
            // Stained glass is dark from outside.
            float3 glass=mix(float3(.03,.04,.06),float3(.06,.04,.045),step(.66,chance(floor(q*14.)+cell)))*(1.+.9*chance(floor(q*14.)));
            // The high openings of a belfry have slats and no glass.
            glass=mix(glass,float3(.05,.045,.04)*(.5+step(.45,fract(q.y*9.))),step(2.6,tall));
            float moulding=(1.-ramp(-edge,edge,d-.075))-(1.-ramp(-edge,edge,d-.035));
            float3 near_=paint*(1.+.05*hole-.28*moulding-.2*(hole-open_)*step(.02,a)-.15*BAND(c.y,.95,.985)*up);
            paint=mix(paint*.78,mix(near_*base_,glass,open_),far);
          }else{
            // A portal: rows of figures around a relief of the last judgement, and doors of wood below it.
            float inner=half_*.62,e=ogive(q,inner,spring),rows=fract((d+half_)*18.),lintel=spring*.98;
            float relief_=person(float2(fract(q.x*16.)-.5,fract((q.y-lintel)*7.)));
            float3 near_=paint*(.62+.4*step(.45,rows))*(1.-.3*step(.6,fract(q.y*9.+q.x*3.)));
            near_=mix(near_,paint*(.66+.4*relief_),step(e,0.)*step(lintel,q.y));
            near_=mix(near_,float3(.2,.07,.035)*(1.-.4*step(.88,fract(abs(q.x)/inner*4.))),step(abs(q.x),inner)*step(q.y,lintel)*step(.02,abs(q.x)));
            paint=mix(paint,mix(paint,near_,hole),far);
          }
        }else if(kind==23){
          // A rose window: twelve petals within, twenty-four around them.
          float2 v=(p-.5)*2.;float r=length(v);
          if(r>1.){discard_fragment();return;}
          float n=r>.56?24.:12.,s=abs(fract(atan2(v.y,v.x)/6.28319*n)-.5)*2.,bar=(1.-s)*r*3.1416/n;
          float open_=step(.03,bar)*step(.045,abs(r-.56))*step(.05,abs(r-.17))*step(r,.88-.05*s*s);
          float3 glass=mix(float3(.035,.045,.085),float3(.085,.04,.05),step(.5,fract(floor(atan2(v.y,v.x)/6.28319*n)*.5)))*(.7+.7*chance(floor(v*18.)));
          float near_=clamp(1.7-30.*wide.x,0.,1.);
          paint=mix(paint*mix(1.,.6,step(r,.9)),mix(paint*(1.+.08*step(.92,r)),glass,open_),near_);
        }else if(kind==28||kind==29||kind==32){
          // 28: plaster, windows with small panes, shops of wood. 29: dressed stone, arches at street level, windows in frames.
          // 32: plaster with frames of pale stone, a stone storey with arches at the street, for Lisbon.
          bool plain_=kind==32,cut_=kind==29||plain_;
          float luck=chance(cell),own=chance(float2(floor(p.x/7.),3.)),level_=cell.y,shop=step(level_,.5)*up,high=min(.84,cut_?.86:.8)-.025*min(level_,6.);
          float half_=cut_?.2:.19,low=cut_?.13:.2;
          float3 pale=plain_?float3(.74,.70,.60):cut_?paint*1.1:float3(.74,.68,.55),wall_=paint*(cut_?1.:.94+.1*grain(p*float2(1.7,2.3)));if(plain_)wall_=mix(wall_,pale*.93,shop);
          // Joints between the stones.
          if(cut_&&!(plain_&&shop<.5)){float2 s=float2(p.x*3.4,p.y*7.);s.x+=.5*step(.5,fract(floor(s.y)*.5));float close_=clamp(1.5-3.*max(wide.x*3.4,wide.y*7.),0.,1.);wall_*=(1.-.13*close_*max(step(.93,fract(s.x)),step(.9,fract(s.y))))*(.95+.09*chance(floor(s))*close_);}
          // The head of a window is a flat arch in stone and straight in plaster.
          float bow=cut_?.045*(1.-c.x*c.x/(half_*half_)):0.,frame_=WITHIN(c.x,half_+.045)*BAND(c.y,low-.035,high+bow+.05),hole=WITHIN(c.x,half_)*BAND(c.y,low,high+bow);
          float2 s=c+lean*.2;
          float pane=clamp(1.7-22.*max(wide.x,wide.y),0.,1.);
          float bar=max(step(abs(s.x),.017),max(step(.86,fract((s.x+half_)/half_*2.)),step(.86,fract((s.y-low)/(high-low)*5.))));
          float3 glass=mix(float3(.055,.062,.066),mix(float3(.03,.038,.045),float3(.15,.19,.21),step(.62,chance(floor(float2(s.x/half_*2.,s.y*7.))+cell*9.))*.6),pane);
          float3 near_=mix(wall_,pale,frame_*(plain_?.95:cut_?.75:.5));
          near_=mix(near_,mix(wall_*(s.y<low?.95:s.x<0.?.78:.42),mix(glass,float3(.42,.39,.33),mix(.16,bar,pane)),step(abs(s.x),half_)*step(low,s.y)*step(s.y,high+bow)),hole);
          near_=mix(near_,near_*.5,hole*BAND(c.y,high+bow-.05,high+bow+.02));
          // A rail of iron or wood before the window.
          near_=mix(near_,cut_?float3(.03,.028,.026):float3(.16,.1,.06),WITHIN(c.x,half_+.01)*max(BAND(c.y,low+.2,low+.225),BAND(c.y,low,low+.21)*step(.72,fract(c.x*26.))*pane)*step(.5,level_));
          if(!cut_){
            // Shutters on some houses, on all their windows.
            float3 wood=own<.55?float3(.3,.25,.18):own<.75?float3(.14,.17,.14):float3(.2,.11,.07);
            near_=mix(near_,wood*(1.3-.35*step(.5,fract(c.y*20.))),WITHIN(abs(c.x)-half_-.07,.062)*BAND(c.y,low,high)*step(own,.42)*step(.12,luck)*step(.5,level_));
          }
          // At street level: shops with a counter below a beam, or arches of stone, and here and there a door.
          bool door=luck<.3;
          float3 timber=own<.3?float3(.16,.09,.05):own<.55?float3(.09,.13,.1):own<.8?float3(.2,.07,.045):float3(.1,.12,.15);
          float arch_=arch(float2(c.x,c.y*tall),door?.24:.36,(door?.24:.36)*.9+tall*.28),mouth=cut_?(1.-ramp(-edge,edge,arch_)):WITHIN(c.x,door?.2:.41)*BAND(c.y,-1.,.7);
          float3 inner=door?timber*(1.1-.3*step(.9,fract(c.x*9.))):c.y<.24?timber*1.5*(1.-.25*step(.9,fract(c.x*7.))):mix(float3(.035,.026,.02),float3(.2,.17,.12),step(.88,fract(c.x*8.+.5))*.6);
          float3 street_=mix(wall_,pale,cut_?(1.-ramp(-edge,edge,arch_-.05))*.6:0.);
          street_=mix(street_,inner*(1.-.5*BAND(c.y,.6,.72)),mouth);
          if(!cut_)street_=mix(street_,timber*1.8,WITHIN(c.x,.5)*BAND(c.y,.7,.83)*step(luck,.86));
          near_=mix(near_,street_,shop);
          // Bands between the storeys, soot and rain below the sills.
          near_*=(1.+.08*BAND(c.y,.95,1.1)-.16*BAND(c.y,.92,.95)*up)*base_*(1.-.1*WITHIN(c.x,half_)*BAND(c.y,-.1,low)*(1.-shop));
          paint=mix(paint*(cut_?.86:.84),near_,far);
        }else if(kind==33){
          // An apartment house of Haussmann's time, of dressed stone. Its number of floors is written in the hundreds of the bays. Shops
          // or a gate below, deep joints on the two lowest floors, the noble floor with hoods above its windows, plainer ones over it.
          float floors_=floor(p.x/512.),level_=cell.y,yard=step(9.5,level_),own=chance(floor(paint.rg*255.+.5)+floors_);
          cell.x=fmod(cell.x,512.);
          float luck=chance(cell),shop=step(level_,.5)*up,low_=step(level_,1.5)*(1.-shop)*up,noble=step(1.5,level_)*step(level_,2.5),fifth=step(floors_-1.5,level_)*step(3.5,floors_)*(1.-yard);
          float half_=.19-.015*step(2.5,level_),low=mix(.07,.2,max(yard,low_)),high=.83-.05*low_-.02*step(2.5,level_)-.06*yard;
          float3 pale=min(paint*1.24+.03,float3(.94)),wall_=paint*(.92+.09*grain(p*float2(.9,1.6)));
          // Blocks of stone, and channels between the courses of the lower floors.
          float2 b=float2(p.x*2.6,p.y*7.);b.x+=.5*step(.5,fract(floor(b.y)*.5));float close_=clamp(1.5-3.*max(wide.x*2.6,wide.y*7.),0.,1.);
          wall_*=1.+close_*(.06*(chance(floor(b))-.5)-.08*max(step(.96,fract(b.x)),step(.94,fract(b.y))));
          float course=fract(p.y*5.),deep_=max(shop,low_)*clamp(1.6-3.*wide.y*5.,0.,1.);wall_*=1.-.34*deep_*step(.88,course)+.1*deep_*step(.8,course)*step(course,.88);
          // Frames, a keystone, and hoods on brackets above the windows of the noble floor.
          float frame_=WITHIN(c.x,half_+.055)*BAND(c.y,low-.03,high+.05),hole=WITHIN(c.x,half_)*BAND(c.y,low,high),fine=clamp(1.7-20.*max(wide.x,wide.y),0.,1.);
          float3 near_=mix(wall_,pale,frame_*(1.-.7*yard)*(1.-low_*.6));
          near_*=1.-.2*WITHIN(abs(c.x)-half_-.028,.006)*BAND(c.y,low,high+.02)*fine*(1.-yard);
          near_=mix(near_,pale*1.03,WITHIN(c.x,.035+.02*c.y)*BAND(c.y,high-.01,high+.075)*(1.-yard));
          float hood=noble*WITHIN(c.x,half_+.1)*BAND(c.y,high+.06,high+.1),bow_=noble*step(.5,fract(cell.x*.5+.25))*step(high+.09,c.y)*step(c.y,high+.09+.055*(1.-abs(c.x)/(half_+.1)));
          near_=mix(near_,pale*1.05,max(hood,bow_));near_*=1.-.32*noble*WITHIN(c.x,half_+.09)*BAND(c.y,high+.035,high+.06);
          near_*=1.-.3*noble*WITHIN(abs(c.x)-half_-.06,.018)*BAND(c.y,high-.04,high+.05)*fine;
          // Carved garlands between the windows of the noble floor and under the top one.
          float2 g=float2(abs(abs(c.x)-.5),c.y-.5);float leaf=step(length(g*float2(1.,.55)-float2(0.,.05+.03*sin(c.y*60.))),.045+.018*sin(c.y*90.))*BAND(c.y,.3,.74);
          near_*=1.+(noble*leaf*.24-noble*step(length(g*float2(1.,.55)-float2(.012,.04)),.05)*(1.-leaf)*.22)*fine;
          // Casements of white wood: two wings, a bar high up, and a net curtain behind some panes.
          float2 s=c+lean*.2;
          float bar=max(step(abs(s.x),.02),max(step(half_-.022,abs(s.x)),max(step(abs(s.y-mix(low,high,.74)),.011),step(high-.02,s.y)))),pane=clamp(1.7-14.*max(wide.x,wide.y),0.,1.);
          float3 glass=mix(float3(.05,.058,.066),float3(.17,.2,.22),.6*step(.7,luck)+.35*(1.-c.y));glass=mix(glass,float3(.42,.41,.38),step(.45,luck)*step(luck,.7)*ramp(.03,half_,abs(s.x))*.6);
          near_=mix(near_,mix(wall_*(s.y<low?.95:s.x<0.?.74:.4),mix(glass,float3(.62,.6,.55),mix(.2,bar,pane)),step(abs(s.x),half_)*step(low,s.y)*step(s.y,high)),hole);
          near_=mix(near_,near_*.45,hole*BAND(c.y,high-.05,high+.01));
          // Folding shutters on some houses.
          near_=mix(near_,mix(float3(.55,.54,.5),float3(.3,.31,.31),step(.18,own))*(1.-.2*step(.5,fract(c.y*30.))*fine),WITHIN(abs(c.x)-half_-.03,.028)*BAND(c.y,low,high)*step(own,.4)*(1.-shop)*(1.-low_));
          // Railings of cast iron with rings and bars, along the whole front where a balcony runs.
          float rail_=max(noble,fifth),reach_=mix(half_+.02,.5,rail_),r_=c.y-low;float2 o=float2(fract(c.x*9.)-.5,(r_-.13)*9.*max(tall,.6));
          float iron_=max(max(BAND(r_,.245,.262),BAND(r_,.0,.014)),BAND(r_,.0,.25)*max(step(abs(length(o)-.33),.09),step(.44,abs(o.x))*step(.3,abs(o.y)))*pane);
          near_=mix(near_,float3(.022,.022,.024),step(abs(c.x),reach_)*max(iron_,BAND(r_,.0,.25)*.4*(1.-pane))*(1.-low_)*(1.-yard)*(1.-shop));
          // Shops with fronts of painted wood under a sign and an awning, and a gate for carriages in an arch.
          bool gate=fmod(cell.x,7.)==3.;
          float3 timber=own<.25?float3(.05,.12,.09):own<.5?float3(.25,.05,.045):own<.75?float3(.05,.07,.13):float3(.07,.06,.055);
          float arch_=arch(float2(c.x,c.y*tall),.3,tall*.62),mouth=gate?1.-ramp(-edge,edge,arch_):WITHIN(c.x,.44)*BAND(c.y,-1.,.84);
          float3 inner=gate?float3(.055,.09,.07)*(1.+.5*step(.4,abs(fract(c.x*6.6)-.5))*fine)*(1.-.6*step(abs(c.x),.008)):mix(c.y<.2?timber*1.5:mix(float3(.05,.045,.04),float3(.3,.25,.17),.5*grain(float2(p.x*5.,c.y*7.)+own*20.)),timber*1.3,max(step(.38,abs(c.x)),step(abs(c.x),.012)));
          if(!gate){inner=mix(inner,timber*1.2,BAND(c.y,.7,.84));inner=mix(inner,float3(.68,.55,.3),BAND(c.y,.745,.795)*WITHIN(c.x,.26)*step(.35,fract(c.x*17.))*fine*.8);if(luck>.6)inner=mix(inner,mix(timber*2.2,float3(.75,.72,.65),step(.5,fract(c.x*8.))*step(.5,own)),BAND(c.y,.54,.7));}
          near_=mix(near_,mix(mix(wall_,pale,gate?(1.-ramp(-edge,edge,arch_-.06))*.7:0.),inner,mouth),shop);
          // String courses with their shadow, and small blocks under that of the top floor.
          near_*=1.+(.12*BAND(c.y,.955,1.1)-.24*BAND(c.y,.915,.955))*up*(1.-yard);near_*=1.-.2*fifth*BAND(c.y,.87,.915)*step(.5,fract(c.x*12.))*fine;
          near_*=base_*(1.-.07*WITHIN(c.x,half_)*BAND(c.y,-.1,low)*(1.-shop));
          paint=mix(paint*.86,near_,far);
        }else if(kind==34){
          // Sheets of zinc with upright seams, each weathered in its own way.
          float2 g=float2(p.x/.62,p.y/1.9);g.y+=.5*step(.5,fract(floor(g.x)*.5));float near_=clamp(1.6-2.4*wide.x/.62,0.,1.),seam=fract(g.x);
          k=mix(.98,(.93+.12*chance(floor(g)))*(1.+.16*step(.9,seam)-.22*step(seam,.09)-.12*step(.95,fract(g.y))),near_)*(.94+.1*grain(p*float2(.5,.35)));
        }else if(kind==45){
          float sort_=floor(p.x/512.);cell.x=fmod(cell.x,512.);
          bool rich_=sort_==1.||sort_==3.||sort_==5.,store_=sort_==2.,framed_=sort_>5.5;
          float luck=chance(cell+.5),own=chance(float2(floor(cell.x/7.),11.)),yard=step(9.5,cell.y),shop=step(cell.y,.5)*up,first_=step(.5,cell.y)*step(cell.y,1.5);
          bool bricks=sort_>2.5?sort_!=3.&&paint.g<paint.r*.46:paint.r>paint.b*2.1;
          float fine=clamp(1.7-20.*max(wide.x,wide.y),0.,1.);
          float3 white_=float3(.8,.78,.7),wall_=paint*(bricks?1.:.95+.1*grain(p*float2(1.7,2.3)));
          if(bricks){wall_*=brickCourse(p*float2(10.,38.),wide*float2(10.,38.),-.3);wall_*=.9+.2*grain(p*float2(.7,1.1)+own*9.);}
          // Blocks of sandstone with thin joints, and rain that has run down them.
          if(sort_==3.){float2 b=float2(p.x*2.4,p.y*6.);b.x+=.5*step(.5,fract(floor(b.y)*.5));float close_=clamp(1.5-3.*max(wide.x*2.4,wide.y*6.),0.,1.);wall_*=1.+close_*(.1*(chance(floor(b))-.5)-.1*max(step(.95,fract(b.x)),step(.92,fract(b.y))));}
          // Glazed tiles, in a pattern of four that changes from house to house.
          if(sort_==7.&&own>.3){float2 t=p*float2(9.,11.),q_=abs(fract(t)-.5);float close_=clamp(1.4-2.5*max(wide.x*9.,wide.y*11.),0.,1.),flower=own<.55?step(abs(length(q_)-.3),.07):own<.8?step(q_.x+q_.y,.3)+step(.84,q_.x+q_.y):step(abs(q_.x-q_.y),.07);
            float3 glaze=own<.5?float3(.12,.22,.42):own<.7?float3(.14,.3,.2):own<.85?float3(.5,.3,.07):float3(.3,.13,.1);wall_=mix(wall_,mix(float3(.72,.71,.64),glaze,mix(.3,min(1.,flower),close_)),(1.-shop)*.85);}
          // A foot of fieldstone or dark paint.
          wall_=mix(wall_,bricks?paint*.5:mix(float3(.16,.15,.14),paint*.55,step(.5,own)),shop*step(p.y,.13));
          float half_=store_?.12:rich_?.18:.19,low=store_?.3:framed_&&cell.y<2.5?.07:rich_?.2:.25,high=store_?.62:rich_?.82:.79;
          // The head of a window in brick is a low arch of standing stones, in rich plaster a cornice on small brackets.
          float bow=bricks?.05*(1.-c.x*c.x/(half_*half_)):0.,round_=WITHIN(c.x,half_+.03)*BAND(c.y,high,high+bow+.085);
          if(bricks)wall_=mix(wall_,paint*mix(1.25,.8+.6*step(.4,fract(c.x*26.)),fine),round_);
          else if(rich_){
            float hood_=WITHIN(c.x,half_+.085)*BAND(c.y,high+.05,high+.095),peak_=first_*step(high+.09,c.y)*step(c.y,high+.09+.07*(1.-abs(c.x)/(half_+.085)));
            wall_=mix(wall_,paint*.72,WITHIN(c.x,half_+.085)*BAND(c.y,high+.015,high+.05));
            wall_=mix(wall_,min(paint*1.3+.05,float3(.9)),max(max(hood_,peak_),WITHIN(c.x,half_+.05)*BAND(c.y,low-.02,high+.03)));
            // Deep joints at street level, pilasters between the bays above.
            wall_*=1.-.26*shop*step(.86,fract(p.y*6.))*clamp(1.6-14.*wide.y,0.,1.);
          }
          wall_=mix(wall_,min(paint*1.2+.04,float3(.88))*mix(1.,.9,step(c.y,low-.045)),WITHIN(c.x,half_+.06)*BAND(c.y,low-.07,low-.02)*(1.-shop));
          // Frames: broad and of pale stone in Lisbon, a flat band of plaster on the old houses of other cities.
          if(!bricks&&(framed_||sort_==4.&&own>.3))wall_=mix(wall_,framed_?float3(.72,.68,.58):min(paint*1.28+.05,float3(.9)),WITHIN(c.x,half_+(framed_?.055:.04))*BAND(c.y,low-.03,high+(framed_?.07:.045)));
          float hole=WITHIN(c.x,half_)*BAND(c.y,low,high+bow);
          // White wood: an outer frame, a post, a bar across, and small panes in the lower wings of old houses.
          float2 s=c+lean*.16;float in_=step(abs(s.x),half_)*step(low,s.y)*step(s.y,high+bow);
          float cross_=low+(high-low)*.66,frame_=max(step(half_-.032,abs(s.x)),max(step(s.y,low+.03),step(high+bow-.03,s.y)));
          float bar=max(max(step(abs(s.x),.017),step(abs(s.y-cross_),.016)),rich_?0.:max(step(.9,fract((s.y-low)/(cross_-low)*2.))*step(s.y,cross_),step(abs(abs(s.x)-half_*.52),.007))*fine);
          // Curtains hang to both sides, a plant or a lace blind stands below, the sky lies on the glass.
          float drape=step(half_*(.95-.55*luck),abs(s.x)+.25*max(0.,cross_-s.y)*.2)*step(.3,luck),lace=step(s.y,low+(high-low)*.36)*step(.62,chance(cell+8.));
          float3 glass=mix(float3(.022,.028,.034),float3(.17,.22,.27),.75*ramp(low,high,s.y)*step(.35,chance(cell+2.))+.12);
          glass=mix(glass,float3(.5,.48,.42)*(.8+.2*sin(s.x*190.)*fine),max(drape,lace)*.75);
          float3 wood=own<.55?white_:own<.75?float3(.13,.2,.15):own<.9?float3(.3,.13,.08):float3(.14,.19,.26);
          float3 opening=mix(mix(glass,wood,mix(.22,1.,fine)*max(frame_,bar)),wall_*(s.y<low?.95:s.x<0.?.7:.45),1.-in_);
          opening*=1.-.45*BAND(c.y,high+bow-.045,high+bow+.01);
          float3 near_=mix(wall_,opening,hole*(store_?step(.25,luck):1.));
          near_*=1.-.2*WITHIN(c.x,half_+.04)*BAND(c.y,low-.1,low-.07)*(1.-shop);
          // Shutters on storehouses and on some of the old houses.
          float shut=store_?step(.25,luck):(rich_||framed_||bricks&&own<.4?0.:step(own,.34))*step(.5,cell.y);
          near_=mix(near_,(store_?float3(.2,.1,.06):float3(.1,.17,.13))*(1.15-.3*step(.5,fract(c.y*24.))*fine),shut*WITHIN(abs(c.x)-half_-.065,.055)*BAND(c.y,low,high));
          // Street level: a door with a light above it and steps, or a shop between posts of painted wood.
          if(shop>.5&&!store_&&yard<.5){
            float door=step(luck,.3),trade=step(.42,own)*(1.-door);
            float3 timber=own<.5?float3(.05,.14,.1):own<.62?float3(.28,.07,.05):own<.74?float3(.07,.11,.2):own<.87?float3(.2,.11,.06):float3(.32,.28,.2);
            float way=WITHIN(c.x,.19)*BAND(c.y,-1.,.8),case_=WITHIN(c.x,.235)*BAND(c.y,-1.,.85);
            float3 leaf=timber*(1.25-.45*max(step(abs(c.x),.008),step(abs(abs(abs(c.x)-.095)-.055),.006)*step(.12,c.y)*step(c.y,.58))*fine);
            leaf=mix(leaf,float3(.04,.05,.06),step(.66,c.y)*step(c.y,.77)*step(abs(c.x),.165)*(1.-step(.9,fract(atan2(c.y-.64,c.x)*2.2))*fine));
            float3 entry=mix(mix(wall_,white_,case_),leaf,way);entry=mix(entry,float3(.4,.39,.37),WITHIN(c.x,.27)*step(c.y,.09));
            // The pane of the shop with goods behind it, its board with pale letters above.
            float pane_=WITHIN(c.x,.43)*BAND(c.y,.25,.72),board=WITHIN(c.x,.5)*BAND(c.y,.75,.9);
            float3 goods=mix(float3(.035,.033,.03),mix(float3(.45,.28,.14),float3(.3,.36,.3),chance(floor(float2(c.x*13.,3.))+cell)),step(c.y,.32+.14*chance(floor(float2(c.x*13.,1.))+cell))*.6);
            goods=mix(goods,float3(.2,.25,.29),.35*ramp(.35,.72,c.y));
            float3 front_=mix(timber*1.15,goods,pane_*(1.-step(.94,fract(c.x*3.3+.5))));
            front_=mix(front_,mix(timber*.7,float3(.72,.6,.32),step(abs(c.y-.825),.03)*step(.42,chance(floor(float2(p.x*17.,2.))))*step(abs(c.x),.36)*fine),board);
            front_*=1.-.4*BAND(c.y,.7,.75);
            near_=mix(near_,entry,door*case_+door*WITHIN(c.x,.27)*step(c.y,.09)*(1.-case_));near_=mix(near_,front_,trade*step(c.y,.9));
          }
          // Bands between the storeys, rain below the sills.
          near_*=(1.+.1*BAND(c.y,.955,1.1)-.17*BAND(c.y,.925,.955)*up*(store_?0.:1.))*base_*(1.-.1*WITHIN(c.x,half_)*BAND(c.y,-.1,low)*(1.-shop));
          paint=mix(paint*(rich_?.9:.86),near_,far);
        }else if(kind==24){
          // Leaves in tufts.
          float2 g=p+.3*sin(p.yx*3.1),h=p*1.7+.4*sin(p.yx*2.3+1.);
          float near_=clamp(1.7-2.6*max(wide.x,wide.y),0.,1.),tuft=chance(floor(g*2.6)),leaf=chance(floor(h*4.));
          k=mix(.96,.66+.36*tuft+.3*leaf,near_);
        }else if(kind==40){
          // A procession in relief on blue: riders, chariots and people on foot, one after another.
          float luck=chance(float2(cell.x,5.)),near_=clamp(1.6-2.*wide.x,0.,1.);
          float2 g=float2(c.x*1.5+(luck-.5)*.2,c.y*1.06),b=float2(c.x-.02,c.y-.4);
          float man=person(float2(g.x*1.25,g.y)),steed=max(max(step(length(b*float2(1.,2.1)),.33),step(abs(abs(b.x)-.24)+.12*b.y,.055)*step(c.y,.42)),step(length(float2((b.x-.32)*1.2-(b.y-.18)*.5,b.y-.2)*float2(2.2,1.)),.2)),up_=person(float2((c.x+.04)*2.1,(c.y-.42)*1.75));
          float shape_=luck<.55?max(steed,up_):man;
          float3 ground=paint.b>paint.r?paint*.8:mix(paint,float3(.12,.2,.36),.75);
          paint=mix(mix(ground,float3(.7,.63,.52),.5),mix(ground,float3(.74,.67,.55)*(.82+.2*chance(floor(g*9.)+cell)),shape_*up),near_);
        }else if(kind==41){
          // Bare limestone: grey and yellow spots, cracks, thin layers.
          float w=max(wide.x,wide.y),big=grain(p*.13),mid=grain(p*.6+3.),small=grain(p*2.7);
          float2 g=float2(.8*p.x-.6*p.y,.6*p.x+.8*p.y)+.7*float2(grain(p*.5),grain(p*.5+5.)),s=float2(g.x*.16+.37*floor(g.y*.33),g.y*.33),cut=abs(fract(s)-.5);
          float gap=max(ramp(.485,.498,cut.x),ramp(.47,.495,cut.y))*step(.35,chance(floor(s+.5)));
          paint=mix(paint,paint*float3(1.1,1.,.86),ramp(.45,.8,big));
          k=.84+.2*mid+.1*(chance(floor(s))-.5)+clamp(1.4-.9*w,0.,1.)*(.24*(small-.5)-.22*gap);
        }else if(kind>=42&&kind<=44){
          // Greek houses, p.y in metres above the floor: a base of stone, plaster on clay bricks. 42: few openings, high up. 43: towards the yard. 44: none.
          float upper=step(2.9,p.y);cell.y=upper*3.+1.;
          float luck=chance(cell),near_=clamp(1.5-3.*max(wide.x,wide.y*.5),0.,1.),x_=c.x*2.5;
          float y_=p.y-upper*2.85,rough=grain(float2(p.x*2.5+cell.x*3.,p.y)*1.3);
          float2 s=float2(p.x*3.4+.5*step(.5,fract(p.y*1.25)),p.y*2.5);
          float3 stone=float3(.42,.37,.28)*(.75+.5*chance(floor(s)))*(1.-.4*max(step(.93,fract(s.x)),step(.88,fract(s.y))));
          float3 brick=float3(.38,.255,.15)*brickCourse(p*float2(5.5,8.),wide*float2(5.5,8.),-.28);
          float3 wall_=paint*(.9+.16*rough);
          wall_=mix(wall_,brick,step(.86,rough)*step(p.y,2.6)*.7);
          wall_=mix(wall_,stone,step(p.y,.55+.12*rough));
          float w_=0.,lo=0.,hi=0.;
          if(kind==42){if(upper>.5){if(luck>.38){w_=.3;lo=1.35;hi=2.05;}}else if(luck>.8){w_=.2;lo=1.95;hi=2.35;}}
          else if(kind==43){if(upper>.5){if(luck>.3){w_=.42;lo=.85;hi=2.;}}else if(luck>.45){w_=.5;hi=2.05;}else if(luck>.12){w_=.36;lo=1.;hi=1.95;}}
          if(w_>0.){
            float2 g=float2(x_,y_)+lean*.2;
            float hole=step(abs(x_),w_)*step(lo,y_)*step(y_,hi),rim=step(abs(x_),w_+.12)*step(lo-.1,y_)*step(y_,hi+.14);
            float3 wood=luck<.6?float3(.17,.085,.045):luck<.85?float3(.13,.13,.08):float3(.27,.09,.05);
            wall_=mix(wall_,wood*1.5,rim);
            float back_=step(abs(g.x),w_)*step(lo,g.y)*step(g.y,hi),shut=step(.55,fract(luck*17.))*(1.-.35*step(.9,fract(x_*5.)));
            wall_=mix(wall_,mix(paint*.3,shut>.1?wood*shut:float3(.045,.035,.028),back_),hole);
          }
          paint=mix(paint*(kind==43?.86:.93),wall_,near_);
        }
        // Rain, dust and moss: streaks down the walls, spots and lichen on the roofs. No two buildings wear alike.
        if(kind!=17&&kind!=24){
          float footprint=length(fwidth(site));
          float spots=mix(grain(float2(dot(site.xz,float2(.31,.23)),site.y*.3+dot(site.xz,float2(-.11,.17)))),.5,ramp(1.1,3.8,footprint));
          if(kind==3||kind==27){
            float roofScale=max(wide.x,wide.y);
            float moss=ramp(.55,.95,mix(grain(site.xz*.45),.5,ramp(.9,2.,roofScale))*.6+mix(grain(site.xz*1.9),.5,ramp(.18,.55,roofScale))*.5);
            paint=mix(paint*(.8+.36*spots),paint.b>paint.r?float3(.16,.18,.13):float3(.17,.14,.085),moss*(paint.b>.42?.12:.5));
          }else{
            // Small mineral grains in limewash and dressed façades. Use a
            // world-space sample so the finish continues across bay seams.
            if(footprint<.12&&(kind==1||kind==16||kind==21||kind==25||kind==28||kind==29||kind==30||kind==32||kind==33||kind>=42)){
              float2 surface_=float2(dot(site.xz,float2(.8,.6)),site.y+dot(site.xz,float2(-.35,.47)));
              float fleck=grain(surface_*float2(9.,13.))-.5;
              paint*=1.+.105*fleck*(1.-ramp(.025,.12,footprint));
            }
            float streak=mix(grain(site.xz*2.3),.5,ramp(.14,.46,footprint))*(.35+.65*grain(float2(site.y*.22,dot(site.xz,float2(.13,.19)))));
            paint*=mix(float3(1.),float3(.7,.66,.6),.6*streak*clamp(1.5-.35*footprint,0.,1.))*(.93+.2*spots);
          }
        }
        diffuseColor.rgb=paint*k;
      }
    }
};
fragment float4 cityWallInk(Wall in [[stage_in]],bool front [[front_facing]],constant Light &light [[buffer(1)]],depth2d<float> shade [[texture(0)]]) {
    Painter p{in.pattern,in.kind,in.tall,{in.ink},in.at,leaning(in.at-light.eye,in.pattern)};
    p.paint();
    float3 side=normalize(in.side);
    return veiled(lit(p.diffuseColor.rgb,front ? side:-side,in.at,light,shade,in.kind==17 ? 1.f:0.f),in.at,light);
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
    return veiled(lit(ink,normalize(in.side),in.at,light,shade,ramp(.015,.05,ink.b-ink.r)),in.at,light);
}
/// The same ground with fields: only streets, gardens and water are painted, with their own transparency.
fragment float4 cityMeadowInk(Ground in [[stage_in]],constant Light &light [[buffer(1)]],depth2d<float> shade [[texture(0)]],texture2d<float> wide [[texture(1)]],texture2d<float> close [[texture(2)]],texture2d<float> gardens [[texture(3)]]) {
    float2 p=in.at.xz,at=(p-light.near.xy)/light.near.z,all=p/light.half_*.5f+.5f;
    float4 ink=mix(wide.sample(sheet,all),close.sample(sheet,at*.5f+.5f),light.near.w*(1-ramp(.82,.98,max(abs(at.x),abs(at.y)))));
    float3 land=Fields().fields(p,gardens.sample(sheet,all).r),drawn=pow(ink.rgb/max(ink.a,.004f),2.2f);
    float3 surface=mix(land,drawn,ink.a);
    return veiled(lit(surface,normalize(in.side),in.at,light,shade,ramp(.015,.05,surface.b-surface.r)),in.at,light);
}
}
