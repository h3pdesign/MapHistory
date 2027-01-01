// Made by scripts/tv-castles.mjs from TV/Castle.metal.in and the shader code in src/castles/view.js. Change those, not Castle.metal.
#include <metal_stdlib>
using namespace metal;

namespace castle {
struct Light {
    float4x4 view,shadow,above;
    /// The eye, the way to the sun, and the colour of the air above and at the horizon.
    float3 eye,sun,high,low;
    float3 grass,dry,soil,rock,tree,path,water;
    /// Middle and size of the picture of the heights.
    float4 field;
    /// The cut: what lies on the side of xyz beyond w stays.
    float4 cut;
    float fields,around,haze,bright;
    /// How far the shadow is moved off a surface, in metres.
    float off;
    /// Middle of the plan of the ground, see src/castles/regionView.js.
    float2 middle;
    /// Middle and size of the picture of a whole region, far away where there is none.
    float4 frame;
    /// 0 for a finer land within a region, which does not fade at its edge.
    float rim;
};
constexpr sampler smooth(filter::linear,mip_filter::linear,address::clamp_to_edge,max_anisotropy(4));
constexpr sampler dark(filter::linear,address::clamp_to_edge,compare_func::less_equal);

float hash(float2 p){float3 q=fract(float3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float soft(float2 p){float2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+float2(1,0)),f.x),mix(hash(i+float2(0,1)),hash(i+float2(1,1)),f.x),f.y);}
float cloud(float2 p){return soft(p)*.5+soft(p*2.1+7.3)*.27+soft(p*4.3+1.7)*.15+soft(p*8.7+3.1)*.08;}
float grain(float3 p,float3 n){float3 w=abs(n);w/=w.x+w.y+w.z;return cloud(p.zy)*w.x+cloud(p.xz)*w.y+cloud(p.xy)*w.z;}
// Small paving stones in rows, p and size in metres: how far the nearest joint is, the tone of the stone, and that of its row.
float3 setts(float2 p,float2 size){
  float row=floor(p.y/size.y),w=size.x*(.75+.5*hash(float2(row,5.))),x=p.x/w+hash(float2(row,9.))*7.;
  float2 f=float2(fract(x)*w,fract(p.y/size.y)*size.y),e=min(f,float2(w,size.y)-f);
  return float3(min(e.x,e.y),hash(float2(floor(x),row)),hash(float2(row,17.)));
}
// What paving shows from further up: fields between gutters, places laid anew, and ways worn by feet.
float laidOut(float2 p,float wide,float mid,float much,float drains){
  p+=(float2(soft(p*.11),soft(p*.11+9.))-.5)*1.3;
  float lane=floor(p.y/5.4),long_=mix(6.,15.,hash(float2(lane,4.))),x=p.x/long_+hash(float2(lane,8.));
  float2 to=(.5-abs(float2(fract(x),fract(p.y/5.4))-.5))*float2(long_,5.4),spot=floor(p/float2(2.3,1.7));
  float gutter=1.-smoothstep(.16,.2+wide,min(to.x,to.y)),mend=step(.9,hash(spot+7.))*(1.-gutter);
  return 1.+much*(.2*(hash(float2(floor(x),lane)+2.)-.5)-.14*drains*gutter+.3*mend*(hash(spot)-.4)-.12*smoothstep(.5,.75,cloud(p*.19+3.)*.6+mid*.4));
}
// Loose stones, at most one in each square of the ground: how much of one covers the point, its tone, and where on it the point lies.
float4 strewn(float2 p,float size,float share){
  float2 at=p/size,c=floor(at);float luck=hash(c+3.7),r=mix(.1,.26,hash(c*1.9+8.));
  float2 q=at-c-.3-.4*float2(hash(c+11.),hash(c+23.));q=float2(q.x*.8+q.y*.3,q.y*1.15-q.x*.3);
  return float4(step(luck,share)*(1.-smoothstep(r*.8,r,length(q))),hash(c+31.),q/r);
}

// The sky reflected in the windows and in still water.
static float3 heaven(float3 d,constant Light &light,float direct) {
    float h=max(d.y,0.f),sun=saturate(dot(d,light.sun));
    float3 k=mix(light.low,light.high,1-exp(-h*4.2f));
    float2 q=d.xz/(h+.16f);
    k=mix(k,float3(1),smoothstep(.56f,.82f,cloud(q*.85f+3))*smoothstep(0.f,.12f,h)*.55f);
    return k+float3(1,.8f,.5f)*(pow(sun,9.f)*.12f+pow(sun,260.f)*.32f*direct);
}

static float3 display(float3 c) {return select(pow(max(c,.0031308f),1/2.4f)*1.055f-.055f,c*12.92f,c<=.0031308f);}
/// The tone mapping of three.js, ACES as fitted by Stephen Hill.
static float3 toned(float3 c,float bright) {
    const float3x3 in=float3x3(float3(.59719f,.07600f,.02840f),float3(.35458f,.90834f,.13383f),float3(.04823f,.01566f,.83777f));
    const float3x3 out=float3x3(float3(1.60475f,-.10208f,-.00327f),float3(-.53108f,1.10813f,-.07276f),float3(-.07367f,-.00605f,1.07602f));
    c=in*(c*bright/.6f);
    c=(c*(c+.0245786f)-.000090537f)/(c*(.983729f*c+.4329510f)+.238081f);
    return display(saturate(out*c));
}
static float seen(float3 at,float3 side,constant Light &light,depth2d<float> shade) {
    float4 q=light.shadow*float4(at+side*light.off,1);
    if(any(abs(q.xy)>=1)||q.z>=1) return 1;
    float2 spot=float2(q.x,-q.y)*.5f+.5f;
    float step=1.f/shade.get_width(),sum=0;
    for(int i=0;i<4;i++) sum+=shade.sample_compare(dark,spot+(float2(i&1,i>>1)*1.5f-.75f)*step,q.z-.0002f);
    return sum/4;
}
/// Sun and sky on a surface, then the haze between it and the eye.
static float4 finished(float3 ink,float air,float3 side,float3 flatly,float3 at,constant Light &light,depth2d<float> shade,float shine,float3 metal,texture2d<float> heights) {
    float elevation=smoothstep(.08f,.72f,light.sun.y);
    float3 sky=float3(.451f,.597f,.823f),earth=float3(.352f,.262f,.15f);
    float3 warm=mix(float3(1,.748f,.468f),float3(1,.839f,.591f),elevation)*(3.02f+.58f*elevation);
    float facing=saturate(dot(side,light.sun));
    float direct=facing>0 ? seen(at,flatly,light,shade):0;
    float3 colour=ink/M_PI_F*(mix(earth,sky,side.y*.5f+.5f)*air*(1.89f-.14f*elevation)+warm*facing*direct*mix(.8f,1.f,air));
    if(shine>0){
        float3 back=reflect(normalize(at-light.eye),side);
        float3 env=back.y<-.05f ? light.low*.22f:heaven(back,light,direct);
        float glint=pow(saturate(dot(back,light.sun)),320.f)*direct;
        // The existing height map gives a blurred reflection of nearer
        // walls and banks without a second 3D pass on the TV.
        if(flatly.y>.92f && back.y>0 && back.y<.92f){
            float cover=0;
            for(int i=0;i<7;i++){
                float walk=2.f*exp2(float(i));
                float3 q=at+back*walk;
                float2 uv=(q.xz-light.field.xy)/light.field.zw+.5f;
                if(any(uv<0.f)||any(uv>1.f))break;
                float rise=heights.sample(smooth,uv,level(.55f*float(i))).r-q.y;
                cover=max(cover,smoothstep(.15f,.7f+walk*.04f,rise));
            }
            env=mix(env,light.rock*(.28f+.42f*air),cover*.84f);
            glint*=1-cover;
        }
        float3 seen_=env*(.23f+.77f*air)+warm*glint*.52f;
        // Bronze and gold colour what they mirror, and the sun spreads on them.
        if(metal.x<1.f || metal.y<1.f || metal.z<1.f)seen_=(mix(env,float3(dot(env,float3(.3f,.5f,.2f))),.45f)*(.23f+.77f*air)+warm*.3f*(.34f*pow(saturate(dot(back,light.sun)),7.f)+1.1f*pow(saturate(dot(back,light.sun)),60.f))*direct)*metal;
        colour=mix(colour,seen_,saturate(shine));
    }
    float far=dot(at-light.eye,normalize(float3(light.view[0].w,light.view[1].w,light.view[2].w)))*light.haze;
    return float4(mix(toned(colour,light.bright),display(light.low),1-exp(-far*far)),1);
}
static bool gone(float3 at,constant Light &light) {return dot(at,light.cut.xyz)+light.cut.w<0;}

/// The website's paint. vAt is the place, vFace the direction of the surface, bend tilts it.
struct Painter {
    constant Light &light;
    texture2d<float> heights,plan,wide;
    float3 vAt,vFace;
    float4 vInk;
    float2 vWall;
    float3 bend,colour;
    float air,shine;
    /// What bronze and gold do to the light they mirror; white for water and glass.
    float3 metal;
    float3 glaze(float3 ink,float3 tint,float weight) {
        shine=weight;
        return ink;
    }
// A shore is where the surrounding relief rises above this sheet of
// water. The same field includes the edges of quays and retaining walls.
float bankAt(float3 p,float reach){
  float2 spot=(p.xz-light.field.xy)/light.field.zw*float2(1.,1.)+.5;
  float edge_=max(abs(spot.x-.5),abs(spot.y-.5));
  if(edge_>=.5)return 0.;
  float2 dx=float2(reach/light.field.z,0.),dz=float2(0.,reach/light.field.w);
  float nearX=max(heights.sample(smooth,spot+dx,level(0.f)).r,heights.sample(smooth,spot-dx,level(0.f)).r);
  float nearZ=max(heights.sample(smooth,spot+dz,level(0.f)).r,heights.sample(smooth,spot-dz,level(0.f)).r);
  return (1.-smoothstep(.46,.5,edge_))*smoothstep(.06,.68,max(nearX,nearZ)-p.y);
}
float open(float3 p,float3 n){
  float shut=0.;float2 rim=abs(p.xz-light.field.xy)/light.field.zw*2.;float fade=1.-smoothstep(.75,.98,max(rim.x,rim.y));if(fade<=0.)return 1.;
  // The horizon in six directions; a wall sees only what lies before it.
  float all=0.;
  for(int k=0;k<6;k++){
    float t=float(k)*1.0472+.4;float2 d=float2(cos(t),sin(t));float w=max(0.,mix(dot(n.xz,d)*1.3,1.,max(n.y,0.)));all+=w;
    if(w<=0.)continue;
    float rise=0.;
    for(int i=0;i<4;i++){float r=1.5*pow(2.2,float(i)),h=heights.sample(smooth,(p.xz+n.xz*.5+d*r-light.field.xy)/light.field.zw*float2(1.,1.)+.5,level(float(i)*.9)).r-p.y-.2;rise=max(rise,h/sqrt(h*h+r*r));}
    shut+=w*rise*rise;
  }
  shut/=max(all,.01);
  return 1.-min(shut,1.)*.8*fade;
}
    void stone(bool room) {
        float3 face=normalize(vFace);
        air=room ? .62f:open(vAt,face);
float3 ink=vInk.rgb*vInk.rgb;float kind=floor(vInk.a*255.+.5),wide=max(length(dfdx(vWall)),length(dfdy(vWall)))+1e-5,near=1.-smoothstep(.12,.5,wide/.42);
float big=grain(vAt*.045,face),mid=grain(vAt*.42+big*3.,face);
float3 along=abs(face.y)>.8?float3(1,0,0):normalize(float3(face.z,0.,-face.x)+1e-5);
// Floors and courts are laid along the walls.
bool floor_=face.y>.9&&(kind==8.||kind==20.);float2 lain=floor_?float2(dot(vAt.xz,float2(.94,.342)),dot(vAt.xz,float2(-float2(.94,.342).y,float2(.94,.342).x))):vWall;
if(kind<2.5||kind==7.||kind==8.){
  float tall=kind==7.?.09:kind==2.?.27:kind==8.?.62:.43,long_=kind==7.?.28:kind==2.?.44:kind==8.?.78:.86,joint=kind==7.?.012:kind==2.?.03:.017;
  float row=floor(lain.y/tall),jump=hash(float2(row,kind)),wise=long_*(.8+.5*hash(float2(row,3.)));
  float x=lain.x/wise+jump*7.,col=floor(x);float2 cell=float2(fract(x)*wise,fract(lain.y/tall)*tall);
  float2 edge=min(cell,float2(wise,tall)-cell);float d=min(edge.x,edge.y);
  float line=1.-smoothstep(joint*.5,joint*.5+max(joint*.8,wide*1.2),d);line*=min(1.,joint*1.6/max(wide,joint*.6));
  float tone=hash(float2(col+row*17.,row));
  if(kind>.5){
    ink*=1.+(tone-.5)*(kind==2.?.42:.27)*mix(.35,1.,near);ink=mix(ink,ink*float3(1.06,.97,.86),hash(float2(row*3.,col))*.5*near);
    ink*=1.-line*(kind==8.?.3:.42);
    float2 lean=(step(cell,float2(wise,tall)*.5)*2.-1.)*(1.-smoothstep(0.,.05,edge))*near*(1.-smoothstep(.01,.05,wide));
    bend+=-(along*lean.x)*.35;if(abs(face.y)<.8)bend.y-=lean.y*.4;
    bend+=along*(grain(vAt*5.,face)-.5)*.22*near;
  }
  // Rain, dust and lichen of centuries.
  float run=abs(face.y)<.6?cloud(float2(vWall.x*1.7,vWall.y*.09)):.5;
  ink*=.70+.42*big+.16*(mid-.5)+.24*(run-.5);ink=mix(ink,ink*float3(.74,.75,.72),smoothstep(.55,.85,mid*.55+run*.5)*.55);
  ink=mix(ink,float3(.36,.33,.24),face.y>.8?smoothstep(.5,.75,mid)*.28:0.);
}else if(kind==3.||kind==4.){
  float tall=kind==3.?.32:.22,wise=kind==3.?.21:.2,row=floor(vWall.y/tall),x=vWall.x/wise+(kind==4.?fmod(row,2.)*.5:0.),col=floor(x),fx=fract(x),fy=fract(vWall.y/tall),fine=1.-smoothstep(.06,.24,wide);
  ink*=1.+(hash(float2(col,row))-.5)*.5*mix(.3,1.,fine);ink*=1.-(1.-smoothstep(0.,.14,fy))*.45*fine;
  if(kind==3.){float c=fx*2.-1.;bend+=along*c*.8*fine;ink*=mix(1.,.72+.4*(1.-c*c),fine);}else ink*=1.-(1.-smoothstep(0.,.07,min(fx,1.-fx)))*.4*fine;
  ink*=.72+.6*big;ink=mix(ink,float3(.13,.14,.07),smoothstep(.55,.8,mid)*.35);
}else if(kind==5.||kind==12.){
  float board=floor(vWall.y/.22),f=fract(vWall.y/.22),fine=1.-smoothstep(.04,.18,wide);
  ink*=1.+(hash(float2(board,1.))-.5)*.35;ink*=1.-(1.-smoothstep(0.,.09,min(f,1.-f)))*.5*fine;ink*=.82+.4*cloud(float2(vWall.x*.8,vWall.y*14.));
}else if(kind==6.){ink*=.84+.3*mid;ink=mix(ink,ink*.72,smoothstep(.6,.85,cloud(float2(vWall.x*1.3,vWall.y*.1))));}
else if(kind==13.){ink=float3(.012,.01,.008);air=0.;}
else if(kind==9.){ink*=.9+.2*mid;}
else if(kind==11.){
  // Trodden earth, gravel and beds, or grass where the colour is green, by the place in space.
  float fine_=1.-smoothstep(.1,.8,wide),close_=1.-smoothstep(.03,.16,wide),turf=smoothstep(1.02,1.16,ink.g/max(ink.r,1e-4)),tuft=grain(vAt*2.3,face),grit=close_>0.?soft(vAt.xz*13.+vAt.y*9.):.5;float4 pebble=strewn(vAt.xz,.33,.45);
  ink*=.86+.16*big+.14*mid+fine_*(tuft-.5)*mix(.3,.5,turf)+close_*(grit-.5)*.34;ink*=1.+close_*(1.-turf)*step(.5,face.y)*pebble.x*(pebble.y-.35)*.5;
  ink=mix(ink,ink*mix(float3(.84,.8,.74),float3(1.12,1.,.8),turf),smoothstep(.55,.72,mid)*.5);bend+=(float3(grit,.5,soft(vAt.zx*11.+5.))-.5)*.5*close_+(float3(tuft,.5,soft(vAt.zx*2.1))-.5)*.3*fine_;
}
else if(kind==14.){float leaf=grain(vAt*2.6,face);ink*=.45+1.1*leaf;bend+=(float3(leaf,soft(vAt.xz*3.),soft(vAt.zy*3.))-.5)*1.1;}
else if(kind==15.){float f=min(fract(vWall.x/.17+vWall.y/.17),fract(vWall.x/.17-vWall.y/.17));ink=mix(ink*.45,ink*(.7+.9*hash(floor(float2(vWall.x/.17+vWall.y/.17,vWall.x/.17-vWall.y/.17)))),smoothstep(.0,.16,f));}
else if(kind>18.5&&kind<20.5){
  // Rubble of uneven stones (19) and cobbles (20): cells around scattered points, the mortar where two cells meet.
  float2 size=kind==19.?float2(.46,.27):float2(.2,.17),q=lain/size,at=floor(q),f=q-at,first=float2(9.),second=float2(9.),own=at;float d1=9.,d2=9.;
  for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){float2 g=float2(i,j),o=g+.12+.76*float2(hash(at+g+kind),hash((at+g)*1.7+31.))-f;float d=dot(o,o);if(d<d1){d2=d1;second=first;d1=d;first=o;own=at+g;}else if(d<d2){d2=d;second=o;}}
  float2 way=normalize(second-first+1e-5);float gap=dot(.5*(first+second),way),blur=wide/size.y,joint=1.-smoothstep(.03,.1+blur,gap),fine=1.-smoothstep(.25,.9,blur),tone=hash(own+3.),hue=hash(own*2.3+11.);
  ink*=1.+(tone-.5)*(kind==19.?.62:.36)*mix(.3,1.,fine);ink=mix(ink,ink*(hue>.78?float3(1.16,.88,.7):hue<.3?float3(.86,.92,.98):float3(1.04,1.,.9)),.75*fine);
  ink=mix(ink,kind==19.?vInk.rgb*vInk.rgb*float3(.96,.93,.86):ink*.5,joint*fine*.8);bend+=(along*way.x+(abs(face.y)<.8?float3(0,1,0):float3(0,0,1))*way.y)*(1.-smoothstep(0.,.24,gap))*.34*fine;bend+=along*(grain(vAt*5.,face)-.5)*.3*near;
  float run=abs(face.y)<.6?cloud(float2(vWall.x*1.7,vWall.y*.09)):.5;ink*=.74+.36*big+.18*(mid-.5)+.24*(run-.5);ink=mix(ink,ink*float3(.7,.73,.66),smoothstep(.55,.85,mid*.55+run*.5)*.5);
}
else if(kind==18.){
  // Limestone: weathered patches, beds, clefts and grain, by the place in space, so that nothing is stretched on a steep wall.
  float3 q=vAt+(float3(big,mid,grain(vAt*.21,face))-.5)*3.;float near_=1.-smoothstep(.1,.6,wide),bed=grain(q*float3(.4,1.1,.4),face),stone=grain(vAt*2.1,face),fine=grain(vAt*7.,face);
  float cleft=(1.-smoothstep(0.,.02+wide*.1,abs(grain(vAt*float3(.2,.5,.2)+big*2.,face)-.5)))*smoothstep(.5,.66,mid);
  ink*=.7+.3*big+.3*bed+.26*(stone-.5)+.3*(fine-.5)*near_;ink*=1.-.4*cleft;ink=mix(ink,ink*float3(1.08,1.,.88),smoothstep(.52,.7,mid)*.5);
  bend+=(float3(bed,stone,grain(vAt*1.7+9.,face))-.5)*.8+(float3(fine,grain(vAt*6.+3.,face),grain(vAt*5.+17.,face))-.5)*.5*near_;
}
else if(kind==28.){
  // Turf and heaped earth, as rough as the land around.
  float tuft=cloud(vAt.xz*3.1),patch_=cloud(vAt.xz*.33+vAt.y*.2);ink*=.56+.5*tuft+.32*patch_;ink=mix(ink,ink*float3(1.12,.98,.8),smoothstep(.45,.7,patch_)*.6);bend+=(float3(soft(vAt.xz*2.3),.5,soft(vAt.zx*2.1+4.))-.5)*.4*near;
}else if(kind==21.){
  // Reed: stalks down the slope, layer above layer, weathered grey and with moss.
  float near_=1.-smoothstep(.03,.14,wide),stalk=soft(float2(vWall.x*34.,vWall.y*2.3)),tuft=cloud(float2(vWall.x*5.,vWall.y*1.1)),layer=fract(vWall.y/.46+(tuft-.5)*1.3);
  ink*=.62+.5*tuft+.3*big;ink*=1.+(stalk-.5)*.55*near_;ink*=1.-(1.-smoothstep(0.,.3,layer))*.07*(1.-smoothstep(.1,.4,wide));
  ink=mix(ink,ink*float3(.82,.98,.6),smoothstep(.5,.72,mid)*.4);bend+=along*(stalk-.5)*.5*near_;bend.y-=(1.-smoothstep(0.,.3,layer))*.06*near_;
}
else if(kind==27.){
  // Smooth casing: large blocks set so closely that a joint is only a hair. u and v count blocks and courses.
  float row=floor(vWall.y),x=vWall.x*(.8+.4*hash(float2(row,3.)))+hash(float2(row,24.))*7.;float2 cell=float2(fract(x),fract(vWall.y)),edge=min(cell,1.-cell);float fine=1.-smoothstep(.06,.4,wide),line=1.-smoothstep(.008,.02+wide*1.3,min(edge.x*1.6,edge.y));
  ink*=.9+.1*big+.07*(mid-.5);ink*=1.+(hash(float2(floor(x)+row*17.,row))-.5)*.09*fine;ink*=1.-line*.26*fine;
}
else if(kind==23.){
  // Wattle: rods that run before one stake and behind the next.
  float fine=1.-smoothstep(.012,.05,wide),rod=vWall.y/.05,row=floor(rod),x=vWall.x/.38+fmod(row,2.),over=sin(x*3.1416),f=fract(rod)*2.-1.;
  ink*=.76+.5*cloud(float2(vWall.x*.8,vWall.y*4.));ink*=1.+(hash(float2(row,floor(x)))-.5)*.4*fine;ink*=mix(.8,(.66+.42*over)*(1.-.6*f*f*f*f),fine);
  if(abs(face.y)<.8)bend.y+=f*.5*fine;bend+=along*cos(x*3.1416)*.3*fine;
}else if(kind==24.){
  // Clay on wattle: patched, cracked by drying, darkened by splashes at the foot. v counts from the floor.
  float near_=1.-smoothstep(.01,.05,wide),patch_=smoothstep(.52,.6,cloud(vWall*.8+7.)),crack=1.-smoothstep(0.,.02+wide*.5,abs(soft(vWall*3.1+mid*3.)-.5));
  ink*=.8+.26*mid+.12*(big-.5);ink=mix(ink,ink*float3(1.14,1.08,.97),patch_*.6);ink*=1.-.26*crack*near_*(1.-patch_);ink*=.94+.12*soft(vWall*float2(9.,26.));
  ink*=1.-.34*(1.-smoothstep(0.,.55,vWall.y+(mid-.5)*.5));bend+=along*(soft(vWall*4.)-.5)*.3*near_;
}else if(kind==25.){
  // Open ground, by the place in space: earth with mud and straw where the colour is brown, grass where it is green. u above 10000: earth that turns to grass, the rest its share.
  float2 p=vAt.xz;float wide_=length(fwidth(p)),near_=1.-smoothstep(.05,.3,wide_),spots=cloud(p*.33),fine_=cloud(p*1.9),grit=soft(p*8.);
  if(vWall.x>1e4)ink=mix(ink,float3(.205,.29,.08),smoothstep(.4,.62,vWall.x-1e4+(spots-.5)*.9+(fine_-.5)*.5));
  float turf=smoothstep(.98,1.12,ink.g/max(ink.r,1e-4));ink*=.8+.34*spots+.3*(fine_-.5)+.34*(grit-.5)*near_;
  ink=mix(ink,ink*mix(float3(.6,.55,.5),float3(1.2,1.05,.8),turf),smoothstep(.5,.72,spots)*.6);
  ink=mix(ink,float3(.42,.35,.19),step(.982,hash(floor(float2(p.x*.8+p.y*.6,p.y*.8-p.x*.6)*float2(4.2,26.))))*near_*(1.-turf)*.45);ink*=1.+(soft(p*21.)-.5)*.7*turf*near_;
  bend+=(float3(grit,0.,soft(p*7.+5.))-.5)*float3(1.,0.,1.)*mix(.5,.9,turf)*near_;
}
else if(kind==17.){
  // The front of a town house: u counts its bays, v its floors.
  float2 c=fract(vWall),cell=floor(vWall);float a=max(wide,.012),low=step(vWall.y,1.),tone=hash(cell+vInk.xy*40.);
  float2 q=abs(c-float2(.5,mix(.5,.47,low)))-mix(float2(.19,.27),float2(.23,.33),low);float d=max(q.x,q.y),there=step(0.,vWall.y)*(1.-smoothstep(.3,.9,wide));
  ink*=.84+.18*big+.14*mid;ink*=1.-(1.-smoothstep(.03,.03+a,c.y))*.14*there;ink=mix(ink,ink*.72,1.-smoothstep(0.,.22,vWall.y));
  float frame=1.-smoothstep(.035,.035+a,d),pane=1.-smoothstep(-a*.5,a*.5,d),bar=1.-smoothstep(.012,.012+a,min(abs(c.x-.5),abs(c.y-.6)));
  ink=mix(ink,float3(.72,.69,.62),frame*.8*there);ink=mix(ink,mix(float3(.035,.045,.055),float3(.2,.26,.32),tone*tone),pane*there);ink=mix(ink,float3(.62,.6,.54),pane*bar*there*.75);ink=glaze(ink,ink,pane*there*(1.-bar*.75));
  ink*=1.-smoothstep(.3,.9,wide)*.22;
}
else if(kind==22.){
  // The front of an apartment house in Paris: u counts its bays, and in its hundreds its floors, v the floors. Shops or a gate below, two
  // floors with deep joints, the noble floor with hoods and a balcony, a balcony under the cornice and the top floor in a roof of zinc.
  float floors=floor(vWall.x/512.),a=max(wide,.012),there=step(0.,vWall.y)*(1.-smoothstep(.3,.9,wide)),fine=1.-smoothstep(.03,.12,wide);
  float2 w=float2(fmod(vWall.x,512.),vWall.y),c=fract(w)-float2(.5,0.),cell=floor(w);float level=cell.y,tone=hash(cell+vInk.xy*40.),own=hash(vInk.xz*70.+floors);
  float roof_=step(floors-1.,vWall.y),shop=step(vWall.y,1.),lower=step(vWall.y,2.)*(1.-shop),noble=step(1.5,level)*step(level,2.5),upper=step(floors-2.5,level)*(1.-roof_)*step(4.,floors),balcony=max(noble,upper);
  float3 pale=ink*1.22+.02,zinc=float3(.2,.235,.27);
  ink*=.88+.14*big+.12*mid;ink*=1.+fine*.1*(hash(floor(float2(w.x*2.6+.5*fmod(floor(w.y*7.),2.),w.y*7.)))-.5);
  float course=fract(w.y*5.);ink*=1.-.36*max(shop,lower)*step(.88,course)*(1.-smoothstep(.05,.2,wide));
  float half_=.19-.02*roof_,low=mix(.07,.17,max(lower,roof_)),high=.83-.05*lower-.1*roof_;float2 q=float2(abs(c.x)-half_,abs(c.y-(low+high)*.5)-(high-low)*.5);float d=max(q.x,q.y);
  float frame=1.-smoothstep(.05,.05+a,d),pane=1.-smoothstep(-a*.5,a*.5,d),bar=1.-smoothstep(.012,.012+a,min(min(abs(c.x),abs(abs(c.x)-half_+.012)),abs(c.y-mix(low,high,.74))));
  // Zinc with its seams, dormers with a small gable of stone.
  ink=mix(ink,zinc*(.86+.3*mid)*(1.+.3*(step(.9,fract(w.x*4.4))-.5*step(fract(w.x*4.4),.12))*fine),roof_);
  float gable=step(high,c.y)*step(c.y,high+.17*(1.-abs(c.x)/(half_+.1)));frame=max(frame,gable*roof_);
  ink=mix(ink,pale,frame*.85*there*(1.-lower*.6));
  float hood=step(abs(c.x),half_+.1)*max(step(high+.06,c.y)*step(c.y,high+.1),step(.5,fract(cell.x*.5+.25))*step(high+.09,c.y)*step(c.y,high+.09+.055*(1.-abs(c.x)/(half_+.1))));
  ink=mix(ink,pale*1.06,hood*noble*there);ink*=1.-.35*noble*there*step(abs(c.x),half_+.09)*step(high+.035,c.y)*step(c.y,high+.06);
  ink=mix(ink,pale*1.03,step(abs(c.x),.035+.02*c.y)*step(high-.01,c.y)*step(c.y,high+.075)*there*(1.-roof_));
  float2 g=float2(abs(abs(c.x)-.5),(c.y-.5)*.55);float leaf=step(length(g-float2(0.,.05+.03*sin(c.y*60.))),.045+.018*sin(c.y*90.))*step(.3,c.y)*step(c.y,.74);ink*=1.+noble*fine*leaf*.25;
  pane*=1.-shop;ink=mix(ink,mix(mix(float3(.035,.045,.055),float3(.2,.26,.32),tone*tone),float3(.42,.4,.36),step(.45,tone)*step(tone,.7)*smoothstep(.03,half_,abs(c.x))*.6),pane*there);ink=mix(ink,float3(.6,.58,.52),pane*bar*there*.8);
  // Folding shutters on some houses, railings of cast iron, blocks below the cornice.
  ink=mix(ink,float3(.5,.49,.45)*(1.-.2*step(.5,fract(c.y*30.))*fine),step(abs(abs(c.x)-half_-.03),.028)*step(low,c.y)*step(c.y,high)*step(own,.4)*(1.-shop)*(1.-lower)*(1.-roof_)*there);
  float r=c.y-low;float2 o=float2(fract(c.x*9.)-.5,(r-.13)*9.);float iron=max(max(step(.245,r)*step(r,.262),step(0.,r)*step(r,.014)),step(0.,r)*step(r,.25)*max(step(abs(length(o)-.33),.09),step(.44,abs(o.x))*step(.3,abs(o.y))));
  ink=mix(ink,float3(.02,.02,.022),step(abs(c.x),mix(half_+.02,.5,balcony))*(1.-lower)*(1.-shop)*(1.-roof_)*there*mix(step(0.,r)*step(r,.25)*.4,iron,fine));
  // Shops of painted wood with a sign, and a gate for carriages.
  float gate=step(abs(fmod(cell.x,7.)-3.),.1),arch=length(float2(c.x,max(0.,c.y-.56)))-.3;float3 timber=own<.25?float3(.05,.12,.09):own<.5?float3(.25,.05,.045):own<.75?float3(.05,.07,.13):float3(.07,.06,.055);
  float3 front=mix(c.y<.2?timber*1.5:mix(float3(.05,.045,.04),float3(.3,.25,.17),.5*tone),timber*1.3,max(step(.38,abs(c.x)),step(abs(c.x),.012)));front=mix(front,timber*1.2,step(.7,c.y));front=mix(front,float3(.68,.55,.3),step(.745,c.y)*step(c.y,.795)*step(abs(c.x),.26)*step(.35,fract(c.x*17.))*fine*.8);
  front=mix(front,float3(.055,.09,.07)*(1.-.6*step(abs(c.x),.008)),gate);ink=mix(ink,front,shop*there*mix(step(abs(c.x),.44)*step(c.y,.84),1.-smoothstep(0.,a,arch),gate));
  ink*=1.+there*(.12*step(.955,c.y)-.26*step(.915,c.y)*step(c.y,.955))*(1.-roof_);ink*=1.-.25*upper*step(.87,c.y)*step(c.y,.915)*step(.5,fract(c.x*12.))*fine;
  ink=glaze(ink,ink,pane*there*(1.-bar*.75));ink*=1.-smoothstep(.3,.9,wide)*.2;
}
else if(kind==29.||kind==30.){
  // Cast bronze and gold (29): the colour lies in what it mirrors, see glowing. A greenish ink is old bronze, dull and streaked by rain.
  // Giant statues (30) show the courses they were cast in, with plates that differ a little and seams between them.
  float old=smoothstep(1.24,1.06,vInk.r/max(vInk.g,.01)),run=cloud(float2(vAt.x*1.3+vAt.z*1.1,vAt.y*.12));
  if(kind==30.){
    float row=floor(vWall.y/1.45),x=vWall.x/2.1+hash(float2(row,5.)),col=floor(x);float2 cell=float2(fract(x)*2.1,fract(vWall.y/1.45)*1.45),edge=min(cell,float2(2.1,1.45)-cell);
    float tone=hash(float2(col+row*13.,row)),far_=1.-smoothstep(.15,.6,wide),line=1.-smoothstep(.02,.03+wide*1.3,edge.y),post=1.-smoothstep(.015,.025+wide*1.3,edge.x);
    ink*=1.+(tone-.5)*.2;ink*=1.-max(line*.42,post*.13)*far_;bend.y+=(cell.y<.7?-1.:1.)*(1.-smoothstep(0.,.07,edge.y))*.3*far_;
  }
  ink*=.8+.4*mid;ink=mix(ink,ink*float3(.55,.5,.42),(1.-smoothstep(.35,.9,air))*.6);
  ink=mix(ink,mix(ink*.5,float3(.16,.27,.2),smoothstep(.45,.75,run)),old*smoothstep(.42,.7,run*.6+mid*.4)*.75);bend+=(float3(soft(vAt.zy*3.1),soft(vAt.xz*2.7),soft(vAt.xy*3.3))-.5)*(.05+.16*old);
  ink=glaze(ink,ink,mix(.62,.14,old));ink*=mix(.62,1.,old);
}
else if(kind==16.){
  // Slow swell, short waves and the sky at a low angle; far off the waves lie flat, so that nothing flickers.
  float2 p=vAt.xz;float3 eye=light.eye-vAt;float d=length(eye),calm=1.-smoothstep(90.,700.,d),swell=soft(p*float2(.05,.09)+cloud(p*.013)*2.),chop=soft(p*float2(.34,.6)+swell*2.),w=cloud(p*1.3);
  ink*=.8+.2*cloud(p*.008)+.24*(swell-.5)+(.4*(chop-.5)+.3*(w-.5))*calm;
  float bank=bankAt(vAt,.8+.85*swell);
  ink=mix(ink,ink*float3(.63,.78,.67),bank*(.6+.4*chop));
  bend+=float3(w+chop-1.,0.,soft(p.yx*1.7)-.5)*.19*calm*(1.-bank*.45);
  float glance=1.-clamp(dot(eye/max(d,.01),normalize(face+bend*.35)),0.,1.);
  ink=glaze(ink,float3(.44,.55,.61),(.075+.78*pow(glance,4.2))*(1.-bank*.22));
}
if(floor_)ink*=laidOut(lain,wide,mid,(1.-smoothstep(.15,.9,wide))*(kind==20.?1.:.85),kind==20.?1.:.8);
        if(kind==15. || kind==17.){
            float pane=kind==15. ? 1.f:shine;
            float grazing=1.f-saturate(dot(normalize(light.eye-vAt),face));
            shine=(.16f+.75f*pow(grazing,4.f))*pane;
            if(kind==15. && vInk.r>.95f && vInk.b<.4f)shine=0;
        }
        if(kind==29. || kind==30.){
            float3 hue=vInk.rgb/max(vInk.r,max(vInk.g,vInk.b));
            float grazing=pow(1.f-saturate(dot(normalize(light.eye-vAt),normalize(face+bend))),5.f);
            metal=mix(hue*hue,float3(1),grazing*.5f)*.999f;
            shine*=1.f+.4f*grazing;
        }
        colour=ink;
    }
    void ground() {
        float3 face=normalize(vFace);
        air=open(vAt,face);
float big=cloud(vAt.xz*.012),mid=cloud(vAt.xz*.11+big*5.),fine=cloud(vAt.xz*1.1),steep=1.-face.y;
float3 ink=mix(light.grass,light.dry,smoothstep(.3,.68,mid*.55+big*.5));ink=mix(ink,light.soil,smoothstep(.5,.72,fine*.35+mid*.65)*.65);
float rocks=smoothstep(.16,.42,steep+(fine-.5)*.25);ink=mix(ink,light.rock*(.75+.5*cloud(vAt.xy*float2(.7,2.4)+vAt.z*.7)),rocks);
// What can be told apart from where the eye is: grass and sand, loose stones, beds and clefts of rock. Everything fades before it gets smaller than a pixel.
float2 at_=float2(dot(vAt.xz,float2(.94,.342)),dot(vAt.xz,float2(-float2(.94,.342).y,float2(.94,.342).x)));
float pixel_=max(length(dfdx(vAt.xz)),length(dfdy(vAt.xz)))+1e-5,seen_=1.-smoothstep(.1,.8,pixel_),close_=1.-smoothstep(.03,.16,pixel_);
float turf=smoothstep(.98,1.1,light.grass.g/max(light.grass.r,1e-4)),town=(1.-turf)*(1.-smoothstep(.2,.32,(light.grass.r-light.grass.b)/max(light.grass.r,1e-4)));
float3 dent=float3(0.);
if(seen_>0.){
  float open_=1.-rocks,tuft=soft(vAt.xz*2.7+mid*3.),blade=close_>0.?soft(vAt.xz*float2(17.,9.)+tuft*2.):.5;
  // Grass: tussocks, darker where it stands high, worn thin in places.
  float high=smoothstep(.5,.66,cloud(vAt.xz*.37+21.)),lawn=turf*open_;
  ink*=1.+lawn*seen_*((tuft-.5)*(.42+.3*high)-.2*high)+lawn*close_*(blade-.5)*.5;
  dent+=float3(tuft-.5,0.,blade-.5)*lawn*seen_*.5;
  // Sand: ripples across the wind, that part and join.
  float sand=(1.-turf)*(1.-town)*open_,wave_=vAt.x*.8+vAt.z*.6+(mid-.5)*3.,ripple=sin(wave_*9.+soft(vAt.xz*1.3)*4.),dune=sin(wave_*1.1+big*9.);
  ink*=1.+sand*(.07*dune*seen_+.1*ripple*close_*smoothstep(.35,.6,mid));dent+=float3(.8,0.,.6)*sand*(.16*ripple*close_+.1*dune*seen_);
  // Loose stones, more of them below rock and on bare earth.
  float bare=clamp(rocks+(1.-turf)*.35+smoothstep(.5,.72,fine*.35+mid*.65)*.5,0.,1.)*(1.-town)*(1.-smoothstep(.3,.5,steep));
  if(bare>.05){
    float4 one=strewn(vAt.xz,1.9,.34*bare),two=strewn(vAt.xz+40.,.62,.4*bare);float n=one.x*(1.-smoothstep(.12,.4,pixel_)),m=two.x*close_*(1.-n);
    ink=mix(ink,light.rock*(.62+.75*one.y)*(1.+.25*(one.w-one.z)),n*.85);ink=mix(ink,light.rock*(.6+.7*two.y)*(1.+.25*(two.w-two.z)),m*.8);
    dent+=float3(one.z,0.,one.w)*n*.7+float3(two.z,0.,two.w)*m*.6;
  }
  if(rocks>.02){
    float bed=grain(vAt*float3(.35,1.35,.35)+mid*2.,face),chip=soft(vAt.xz*3.1+vAt.y*2.3);
    float cleft=1.-smoothstep(0.,.03+pixel_*.12,abs(grain(vAt*float3(.24,.6,.24)+big*2.,face)-.5));
    ink*=1.+rocks*seen_*(.55*(bed-.5)+.3*(chip-.5)*close_-.38*cleft);dent+=(float3(bed,chip,soft(vAt.zy*2.9))-.5)*rocks*seen_*.9;
  }
}
float2 rim_=abs(vAt.xz-light.frame.xy)/light.frame.zw*2.;float in_=1.-smoothstep(.95,1.,max(rim_.x,rim_.y)*light.rim),d=length(vAt.xz)*(1.-in_);
// Fields and groves on the gentle ground further away.
float2 plot=vAt.xz/float2(92.,61.)+cloud(vAt.xz*.003)*4.;float tone=hash(floor(plot));float2 e=min(fract(plot),1.-fract(plot));
float field=smoothstep(330.,620.,d)*(1.-smoothstep(.05,.2,steep))*light.fields;ink=mix(ink,mix(ink,mix(light.grass*.72,light.dry*1.12,tone),.72),field);
// Each field is ploughed its own way.
if(field>0.){float way_=tone*19.,row_=dot(vAt.xz,float2(cos(way_),sin(way_))),apart=mix(3.,7.,fract(tone*7.));ink*=1.+field*.16*sin(row_*6.2832/apart)*(1.-smoothstep(.16,.5,pixel_/apart));}
ink*=1.-field*.3*(1.-smoothstep(.0,.045,min(e.x,e.y)))*(1.-smoothstep(2000.,5000.,d));
float grove=smoothstep(.56,.7,cloud(vAt.xz*.006+9.)*.7+soft(vAt.xz*.05)*.3)*smoothstep(280.,520.,d);ink=mix(ink,light.tree*(.6+.8*soft(vAt.xz*.17)),grove*.8);
float2 near_=vAt.xz-light.middle;float4 lies=light.around>0.&&max(abs(near_.x),abs(near_.y))<light.around*.5?plan.sample(smooth,near_/light.around*float2(1.,1.)+.5):in_>0.?wide.sample(smooth,(vAt.xz-light.frame.xy)/light.frame.zw*float2(1.,1.)+.5):float4(0.);
ink=mix(ink,light.tree*(.55+.5*mid),lies.b*.85*(1.-rocks));
// Courts between walls and the streets of a town are laid with small stones, in fields between gutters; open ways and squares are gravel,
// with such stones only along the houses, where the water drips from the roofs.
float trod=smoothstep(.35,.65,lies.r+(fine-.5)*.2),narrow=1.-smoothstep(.72,.76,air+(mid-.5)*.03),laid=max(town*(1.-trod),trod*max(town,narrow))*(1.-rocks);
if(trod>0.){
  float3 way=light.path*(.84+.2*fine)*(.92+.16*mid);
  if(seen_>0.){
    // Gravel: grit, puddled hollows, and tracks that run on for some metres.
    float grit=close_>0.?soft(at_*13.):.5,track=soft(float2(at_.x*.07,at_.y*.9)+mid)*.6+soft(float2(at_.x*.13,at_.y*3.1))*.4,hollow=smoothstep(.6,.74,cloud(vAt.xz*.21+13.));float4 pebble=strewn(vAt.xz,.33,.5);
    way*=1.+seen_*(.3*(track-.5)-.14*hollow)+close_*(.5*(grit-.5)+pebble.x*(pebble.y-.35)*.5);dent+=float3(grit-.5,0.,soft(at_*11.+5.)-.5)*.5*close_*trod;
  }
  // Grass grows in from the edge.
  ink=mix(ink,way,trod*.94);ink*=1.-.16*seen_*trod*(1.-trod)*4.*turf;
}
if(laid>.01){
  float3 stone_=mix(light.path,light.grass,town)*(.86+.16*mid);
  stone_*=laidOut(at_,pixel_,mid,seen_,1.);
  float fine_=1.-smoothstep(.07,.22,pixel_);
  if(fine_>0.){
    float3 one=setts(at_,float2(.34,.25));float joint=(1.-smoothstep(.012,.03+pixel_*.6,one.x))*min(1.,.05/max(pixel_,.05));
    stone_*=1.+fine_*(.42*(one.y-.5)+.1*(one.z-.5));stone_=mix(stone_,mix(light.soil*.5,light.tree*.9,smoothstep(.5,.7,mid)*turf),joint*fine_*.6);
    dent+=float3(one.y-.5,0.,one.z-.5)*.22*fine_*laid;
  }
  ink=mix(ink,stone_,laid*.95);
}
// Keep the surveyed bank in place. Vary only the damp soil at its margin.
float footprint=max(.07,fwidth(lies.g)*.55),margin=lies.g+(fine-.5)*.12;
float wet=smoothstep(.5-footprint,.5+footprint,margin)*(1.-smoothstep(.1,.25,steep));
float bank=smoothstep(.03,.35,lies.g)*(1.-smoothstep(.56,.94,lies.g));
ink=mix(ink,mix(light.soil*.62,light.grass*.76,smoothstep(.32,.68,mid)),bank*(1.-rocks)*.8);
air=mix(1.,air,.6);ink*=mix(.78+.44*fine,.94+.12*fine,max(trod,laid));
if(wet>0.){
  float glance=1.-clamp(normalize(light.eye-vAt).y,0.,1.);
  float contact=max(bank,bankAt(vAt,.75+mid));
  ink=mix(ink,light.water*(.8+.4*mid)*mix(float3(1.),float3(.66,.8,.68),contact),wet);
  ink=glaze(ink,float3(.55,.66,.74),(.068+.77*pow(glance,4.))*wet*(1.-.3*contact));
}
bend+=dent*(1.-wet)+(1.-wet*.8)*(1.-.75*max(trod,laid))*float3(soft(vAt.xz*2.3)-.5,0.,soft(vAt.zx*2.1+4.)-.5)*.5*(1.-smoothstep(40.,260.,length(vAt-light.eye)));
        colour=ink;
    }
    void sea(float3 deep,float surf) {
        air=open(vAt,float3(0,1,0));
        float w=cloud(vAt.xz*.35f),l=cloud(vAt.xz*.02f);
        float calm=1-smoothstep(90.f,720.f,length(vAt-light.eye));
        bend=float3(soft(vAt.xz*.9f)-.5f,0,soft(vAt.zx*1.1f+3)-.5f)*.16f*calm*(.46f+.54f*surf);
        float coast=bankAt(vAt,1.6f+l*2.7f);
        float lace=smoothstep(.5f,.82f,w*.6f+soft(vAt.xz*1.4f)*.4f)*coast*calm*surf;
        float glance=1-saturate(dot(normalize(light.eye-vAt),normalize(float3(0,1,0)+bend)));
        shine=(.055f+.89f*pow(glance,4.5f))*(1-lace*.66f);
        colour=deep*(.8f+.4f*l)*mix(float3(1),mix(float3(.66f,.81f,.77f),float3(.74f,1.14f,1.04f),surf),coast*.7f);
        colour=mix(colour,float3(.63f,.71f,.67f),lace*.53f);
    }
};

struct Stone {float4 place [[position]];float3 at,side;float4 ink;float2 wall;};
vertex Stone castleStone(uint id [[vertex_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]],const device packed_char4 *side [[buffer(2)]],const device packed_float2 *wall [[buffer(3)]],const device packed_uchar4 *ink [[buffer(4)]]) {
    Stone o;
    o.at=at[id];
    o.place=light.view*float4(o.at,1);
    o.side=float3(char4(side[id]).xyz)/127;
    o.ink=float4(uchar4(ink[id]))/255;
    o.wall=wall[id];
    return o;
}
/// A tree of a wood: its place and height, and its colour. The corners are those of a tree 1 high.
static float3 grown(float3 at,float4 tree) {
    // Turned by its place, so that no two beside each other look the same.
    float a=fract(sin(tree.x*12.9898f+tree.z*78.233f)*437.5f)*6.283f,c=cos(a),s=sin(a),w=tree.w*(.85f+.3f*fract(a*7));
    return tree.xyz+float3((at.x*c-at.z*s)*w,at.y*tree.w,(at.x*s+at.z*c)*w);
}
vertex Stone castleTree(uint id [[vertex_id]],uint n [[instance_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]],const device packed_char4 *side [[buffer(2)]],const device packed_float2 *wall [[buffer(3)]],const device packed_uchar4 *ink [[buffer(4)]],const device packed_float4 *trees [[buffer(5)]],const device packed_uchar4 *inks [[buffer(6)]]) {
    Stone o;
    float4 tree=trees[n];
    o.at=grown(at[id],tree);
    o.place=light.view*float4(o.at,1);
    float a=fract(sin(tree.x*12.9898f+tree.z*78.233f)*437.5f)*6.283f,c=cos(a),s=sin(a);
    float3 d=float3(char4(side[id]).xyz)/127;
    o.side=float3(d.x*c-d.z*s,d.y,d.x*s+d.z*c);
    o.ink=float4(float3(uchar4(inks[n]).xyz)/255,float(uchar4(ink[id]).w)/255);
    o.wall=wall[id]*tree.w;
    return o;
}
/// Only the place of a point: for shadows, heights and the counting at a cut.
struct Bare {float4 place [[position]];float3 at;};
vertex Bare castleBare(uint id [[vertex_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]]) {return {light.view*float4(float3(at[id]),1),at[id]};}
vertex Bare castleShade(uint id [[vertex_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]]) {return {light.shadow*float4(float3(at[id]),1),at[id]};}
vertex Bare castleAbove(uint id [[vertex_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]]) {return {light.above*float4(float3(at[id]),1),at[id]};}
vertex Bare castleTreeShade(uint id [[vertex_id]],uint n [[instance_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]],const device packed_float4 *trees [[buffer(5)]]) {float3 p=grown(at[id],trees[n]);return {light.shadow*float4(p,1),p};}
fragment void castleShadeCut(Bare in [[stage_in]],constant Light &light [[buffer(0)]]) {if(gone(in.at,light)) discard_fragment();}
fragment float castleHeight(Bare in [[stage_in]]) {return in.at.y;}

static float4 stone(Stone in,bool front,bool room,constant Light &light,depth2d<float> shade,texture2d<float> heights) {
    Painter p{light,heights,heights,heights,in.at,in.side,in.ink,in.wall,float3(0),float3(0),1,0,float3(1)};
    p.stone(room);
    float3 side=normalize(in.side);
    if(!front) side=-side;
    return finished(p.colour,p.air,normalize(side+p.bend),side,in.at,light,shade,p.shine,p.metal,heights);
}
fragment float4 castleStoneInk(Stone in [[stage_in]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]]) {return stone(in,true,false,light,shade,heights);}
fragment float4 castleStoneCut(Stone in [[stage_in]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]]) {
    if(gone(in.at,light)) discard_fragment();
    return stone(in,true,false,light,shade,heights);
}
fragment float4 castleRoomCut(Stone in [[stage_in]],bool front [[front_facing]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]]) {
    if(gone(in.at,light)) discard_fragment();
    return stone(in,front,true,light,shade,heights);
}

struct Ground {float4 place [[position]];float3 at,side;};
vertex Ground castleGround(uint id [[vertex_id]],constant Light &light [[buffer(0)]],const device packed_float3 *at [[buffer(1)]],const device packed_float3 *side [[buffer(2)]]) {
    return {light.view*float4(float3(at[id]),1),at[id],side[id]};
}
static float4 ground(Ground in,constant Light &light,depth2d<float> shade,texture2d<float> heights,texture2d<float> plan,texture2d<float> wide) {
    Painter p{light,heights,plan,wide,in.at,in.side,float4(0),float2(0),float3(0),float3(0),1,0,float3(1)};
    p.ground();
    float3 side=normalize(in.side);
    return finished(p.colour,p.air,normalize(side+p.bend),side,in.at,light,shade,p.shine,p.metal,heights);
}
fragment float4 castleGroundInk(Ground in [[stage_in]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]],texture2d<float> plan [[texture(2)]],texture2d<float> wide [[texture(3)]]) {return ground(in,light,shade,heights,plan,wide);}
fragment float4 castleGroundCut(Ground in [[stage_in]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]],texture2d<float> plan [[texture(2)]],texture2d<float> wide [[texture(3)]]) {
    if(gone(in.at,light)) discard_fragment();
    return ground(in,light,shade,heights,plan,wide);
}
/// The sea around a castle.
fragment float4 castleSea(Bare in [[stage_in]],constant Light &light [[buffer(0)]],constant float4 &ink [[buffer(1)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]]) {
    if(gone(in.at,light)) discard_fragment();
    Painter p{light,heights,heights,heights,in.at,float3(0,1,0),float4(0),float2(0),float3(0),float3(0),1,0,float3(1)};
    p.sea(ink.xyz,ink.w);
    return finished(p.colour,p.air,normalize(float3(0,1,0)+p.bend),float3(0,1,0),in.at,light,shade,p.shine,p.metal,heights);
}

/// The sky lies behind everything on one large triangle.
struct Air {float4 place [[position]];float3 way;};
vertex Air castleSky(uint id [[vertex_id]],constant float4x4 &back [[buffer(0)]],constant Light &light [[buffer(1)]]) {
    float2 at=float2((id<<1)&2,id&2)*2-1;
    float4 far=back*float4(at,.5f,1);
    return {float4(at,1,1),far.xyz/far.w-light.eye};
}
fragment float4 castleSkyInk(Air in [[stage_in]],constant Light &light [[buffer(0)]]) {
    return float4(display(heaven(normalize(in.way),light,1.f)),1);
}

/// What a cut goes through: stone or earth, hatched.
struct Fill {float4 ink,line,across;};
fragment float4 castleFill(Bare in [[stage_in]],constant Light &light [[buffer(0)]],constant Fill &fill [[buffer(1)]]) {
    float2 p=float2(dot(in.at,fill.across.xyz),in.at.y);
    float w=fwidth(p.x+p.y),f=abs(fract((p.x+p.y)/fill.across.w)-.5f)*fill.across.w,k=(1-smoothstep(.05f,.05f+w*1.4f,f))*min(1.f,.16f/max(w,.02f));
    return float4(toned(mix(fill.ink.rgb*(.86f+.28f*cloud(p*.7f)),fill.line.rgb,k*.5f),light.bright),1);
}
/// Wipes the depth again after the counting at a cut.
vertex float4 castleWipe(uint id [[vertex_id]]) {return float4(float2((id<<1)&2,id&2)*2-1,1,1);}
/// The part of a castle that was chosen shines.
fragment float4 castleGlow(Bare in [[stage_in]],constant Light &light [[buffer(0)]]) {
    if(gone(in.at,light)) discard_fragment();
    return float4(display(float3(1,.4564f,.0273f)),.3f);
}
}
