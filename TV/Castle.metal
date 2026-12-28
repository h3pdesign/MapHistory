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

/// The website lets glass and water mirror the sky by the time of day, see glaze in src/castles/view.js. Here they take a fixed colour.
static float3 glaze(float3 a,float3 b,float w) {return mix(a,b,w);}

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
static float4 finished(float3 ink,float air,float3 side,float3 flatly,float3 at,constant Light &light,depth2d<float> shade) {
    const float3 sky=float3(.5520f,.6514f,.7605f)*2.1f,earth=float3(.3916f,.3005f,.1946f)*2.1f,warm=float3(1,.8714f,.6724f)*3.1f;
    float facing=saturate(dot(side,light.sun));
    if(facing>0) facing*=seen(at,flatly,light,shade);
    float3 colour=ink/M_PI_F*(mix(earth,sky,side.y*.5f+.5f)*air+warm*facing*mix(.8f,1.f,air));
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
    float air;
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
if(kind<2.5||kind==7.||kind==8.){
  float tall=kind==7.?.09:kind==2.?.27:kind==8.?.62:.43,long_=kind==7.?.28:kind==2.?.44:kind==8.?.78:.86,joint=kind==7.?.012:kind==2.?.03:.017;
  float row=floor(vWall.y/tall),jump=hash(float2(row,kind)),wise=long_*(.8+.5*hash(float2(row,3.)));
  float x=vWall.x/wise+jump*7.,col=floor(x);float2 cell=float2(fract(x)*wise,fract(vWall.y/tall)*tall);
  float shift=hash(float2(col,row))*.3*wise;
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
else if(kind==14.){float leaf=grain(vAt*2.6,face);ink*=.45+1.1*leaf;bend+=(float3(leaf,soft(vAt.xz*3.),soft(vAt.zy*3.))-.5)*1.1;}
else if(kind==15.){float f=min(fract(vWall.x/.17+vWall.y/.17),fract(vWall.x/.17-vWall.y/.17));ink=mix(ink*.45,ink*(.7+.9*hash(floor(float2(vWall.x/.17+vWall.y/.17,vWall.x/.17-vWall.y/.17)))),smoothstep(.0,.16,f));}
else if(kind>18.5&&kind<20.5){
  // Rubble of uneven stones (19) and cobbles (20): cells around scattered points, the mortar where two cells meet.
  float2 size=kind==19.?float2(.46,.27):float2(.2,.17),q=vWall/size,at=floor(q),f=q-at,first=float2(9.),second=float2(9.),own=at;float d1=9.,d2=9.;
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
else if(kind==21.){
  // Reed: stalks down the slope, layer above layer, weathered grey and with moss.
  float near_=1.-smoothstep(.03,.14,wide),stalk=soft(float2(vWall.x*34.,vWall.y*2.3)),tuft=cloud(float2(vWall.x*5.,vWall.y*1.1)),layer=fract(vWall.y/.46+(tuft-.5)*1.3);
  ink*=.62+.5*tuft+.3*big;ink*=1.+(stalk-.5)*.55*near_;ink*=1.-(1.-smoothstep(0.,.3,layer))*.07*(1.-smoothstep(.1,.4,wide));
  ink=mix(ink,ink*float3(.82,.98,.6),smoothstep(.5,.72,mid)*.4);bend+=along*(stalk-.5)*.5*near_;bend.y-=(1.-smoothstep(0.,.3,layer))*.06*near_;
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
else if(kind==16.){
  // Slow swell, short waves and the sky at a low angle; far off the waves lie flat, so that nothing flickers.
  float2 p=vAt.xz;float3 eye=light.eye-vAt;float d=length(eye),calm=1.-smoothstep(90.,700.,d),swell=soft(p*float2(.05,.09)+cloud(p*.013)*2.),chop=soft(p*float2(.34,.6)+swell*2.),w=cloud(p*1.3);
  ink*=.8+.2*cloud(p*.008)+.24*(swell-.5)+(.4*(chop-.5)+.3*(w-.5))*calm;
  ink=glaze(ink,float3(.44,.55,.61),min(.7,.03+.95*pow(1.-max(eye.y/d,0.),4.4))*(.8+.4*(chop*calm+swell*(1.-calm))));
  bend+=float3(w+chop-1.,0.,soft(p.yx*1.7)-.5)*.3*calm;
}
        colour=ink;
    }
    void ground() {
        float3 face=normalize(vFace);
        air=open(vAt,face);
float big=cloud(vAt.xz*.012),mid=cloud(vAt.xz*.11+big*5.),fine=cloud(vAt.xz*1.1),steep=1.-face.y;
float3 ink=mix(light.grass,light.dry,smoothstep(.3,.68,mid*.55+big*.5));ink=mix(ink,light.soil,smoothstep(.5,.72,fine*.35+mid*.65)*.65);
float rocks=smoothstep(.16,.42,steep+(fine-.5)*.25);ink=mix(ink,light.rock*(.75+.5*cloud(vAt.xy*float2(.7,2.4)+vAt.z*.7)),rocks);
float2 rim_=abs(vAt.xz-light.frame.xy)/light.frame.zw*2.;float in_=1.-smoothstep(.95,1.,max(rim_.x,rim_.y)*light.rim),d=length(vAt.xz)*(1.-in_);
// Fields and groves on the gentle ground further away.
float2 plot=vAt.xz/float2(92.,61.)+cloud(vAt.xz*.003)*4.;float tone=hash(floor(plot));float2 e=min(fract(plot),1.-fract(plot));
float field=smoothstep(330.,620.,d)*(1.-smoothstep(.05,.2,steep))*light.fields;ink=mix(ink,mix(ink,mix(light.grass*.72,light.dry*1.12,tone),.72),field);ink*=1.-field*.3*(1.-smoothstep(.0,.045,min(e.x,e.y)))*(1.-smoothstep(2000.,5000.,d));
float grove=smoothstep(.56,.7,cloud(vAt.xz*.006+9.)*.7+soft(vAt.xz*.05)*.3)*smoothstep(280.,520.,d);ink=mix(ink,light.tree*(.6+.8*soft(vAt.xz*.17)),grove*.8);
float2 near_=vAt.xz-light.middle;float4 lies=light.around>0.&&max(abs(near_.x),abs(near_.y))<light.around*.5?plan.sample(smooth,near_/light.around*float2(1.,1.)+.5):in_>0.?wide.sample(smooth,(vAt.xz-light.frame.xy)/light.frame.zw*float2(1.,1.)+.5):float4(0.);
ink=mix(ink,light.tree*(.55+.5*mid),lies.b*.85*(1.-rocks));
ink=mix(ink,light.path*(.8+.3*fine)*(.88+.24*mid),smoothstep(.35,.65,lies.r+(fine-.5)*.2)*.92);
float wet=smoothstep(.4,.6,lies.g)*(1.-smoothstep(.1,.25,steep));
air=mix(1.,air,.6);ink*=.78+.44*fine;
if(wet>0.){float glance=pow(1.-max(normalize(light.eye-vAt).y,0.),4.);ink=mix(ink,light.water*(.8+.4*mid),wet);ink=glaze(ink,float3(.55,.66,.74),glance*.8*wet);}
bend+=(1.-wet*.8)*float3(soft(vAt.xz*2.3)-.5,0.,soft(vAt.zx*2.1+4.)-.5)*.5*(1.-smoothstep(40.,260.,length(vAt-light.eye)));
        colour=ink;
    }
    void sea(float3 deep) {
        air=open(vAt,float3(0,1,0));
        float w=cloud(vAt.xz*.35f),l=cloud(vAt.xz*.02f),glance=pow(1-max(normalize(light.eye-vAt).y,0.f),4.f);
        bend=float3(soft(vAt.xz*.9f)-.5f,0,soft(vAt.zx*1.1f+3)-.5f)*.16f*(1-smoothstep(60.f,700.f,length(vAt-light.eye)));
        colour=mix(deep*(.8f+.4f*l),float3(.55f,.66f,.74f),glance*.8f+w*.05f);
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
    Painter p{light,heights,heights,heights,in.at,in.side,in.ink,in.wall,float3(0),float3(0),1};
    p.stone(room);
    float3 side=normalize(in.side);
    if(!front) side=-side;
    return finished(p.colour,p.air,normalize(side+p.bend),side,in.at,light,shade);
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
    Painter p{light,heights,plan,wide,in.at,in.side,float4(0),float2(0),float3(0),float3(0),1};
    p.ground();
    float3 side=normalize(in.side);
    return finished(p.colour,p.air,normalize(side+p.bend),side,in.at,light,shade);
}
fragment float4 castleGroundInk(Ground in [[stage_in]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]],texture2d<float> plan [[texture(2)]],texture2d<float> wide [[texture(3)]]) {return ground(in,light,shade,heights,plan,wide);}
fragment float4 castleGroundCut(Ground in [[stage_in]],constant Light &light [[buffer(0)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]],texture2d<float> plan [[texture(2)]],texture2d<float> wide [[texture(3)]]) {
    if(gone(in.at,light)) discard_fragment();
    return ground(in,light,shade,heights,plan,wide);
}
/// The sea around a castle.
fragment float4 castleSea(Bare in [[stage_in]],constant Light &light [[buffer(0)]],constant float3 &ink [[buffer(1)]],depth2d<float> shade [[texture(0)]],texture2d<float> heights [[texture(1)]]) {
    if(gone(in.at,light)) discard_fragment();
    Painter p{light,heights,heights,heights,in.at,float3(0,1,0),float4(0),float2(0),float3(0),float3(0),1};
    p.sea(ink);
    return finished(p.colour,p.air,normalize(float3(0,1,0)+p.bend),float3(0,1,0),in.at,light,shade);
}

/// The sky lies behind everything on one large triangle.
struct Air {float4 place [[position]];float3 way;};
vertex Air castleSky(uint id [[vertex_id]],constant float4x4 &back [[buffer(0)]],constant Light &light [[buffer(1)]]) {
    float2 at=float2((id<<1)&2,id&2)*2-1;
    float4 far=back*float4(at,.5f,1);
    return {float4(at,1,1),far.xyz/far.w-light.eye};
}
fragment float4 castleSkyInk(Air in [[stage_in]],constant Light &light [[buffer(0)]]) {
    float3 d=normalize(in.way);
    float h=max(d.y,0.f);
    float3 k=mix(light.low,light.high,1-exp(-h*4.2f));
    float2 q=d.xz/(h+.16f);
    k=mix(k,float3(1),smoothstep(.56f,.82f,cloud(q*.85f+3))*smoothstep(0.f,.12f,h)*.55f);
    k+=float3(1,.8f,.5f)*pow(max(dot(d,light.sun),0.f),9.f)*.12f;
    return float4(display(k),1);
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
