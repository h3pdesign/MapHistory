#include <metal_stdlib>
using namespace metal;
// A painting as a stage to step into, see TV/DepthView.swift. The shaders of src/depthStage.js.
namespace depth {
struct World {
    float4x4 camera,lamp;
    float4 eye;      // the point opposite the eye as a share of the width, height by width, distance of the picture
    float4 shape;    // open, stretch, nearest, farthest
    float4 look;     // clay, map, haze, beyond
    float4 fog;
    float4 first;    // the light of the painting; w is 1 for the sun
    float4 at;       // the light now; w is its strength
    float4 tint;     // w is the light in the shade
    float4 light;    // share, moved, glow, fall
    float4 screen;   // width and height in pixels, strength of the painted light, the wall in even light
};
struct Layer {
    float4 from;     // foot and place to go to
    float4 go;       // size, nearness, 1 if it walks, how well it is seen
    float4 shift;    // w is 1 for the wall in even light
};
struct Corner {packed_float2 uv;float q;};
struct Out {float4 position [[position]];float2 uv;float3 place;};

static float3 placed(Corner c,constant World &w,constant Layer &l) {
    float open=w.shape.x,stretch=w.shape.y,far=w.eye.w;
    float2 at=float2(c.uv.x,c.uv.y*w.eye.z);
    float q=c.q;
    // Someone who walks away: the feet go to another place of the picture, the size falls with the distance.
    if(l.go.z>0) {at=l.from.zw+(at-l.from.xy)*l.go.x;q=l.go.y;}
    float d=1/(1+(q-1)*open);
    return float3((at.x-w.eye.x)*d,(w.eye.y-at.y)*d,-far*d*stretch)+l.shift.xyz;
}
vertex Out corner(uint id [[vertex_id]],const device Corner *corners [[buffer(0)]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]]) {
    Out out;
    out.uv=float2(corners[id].uv);
    out.place=placed(corners[id],w,l);
    out.position=w.camera*float4(out.place,1);
    return out;
}
vertex Out shade(uint id [[vertex_id]],const device Corner *corners [[buffer(0)]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]],constant float4x4 &lamp [[buffer(3)]]) {
    Out out;
    out.uv=float2(corners[id].uv);
    out.place=placed(corners[id],w,l);
    out.position=lamp*float4(out.place,1);
    return out;
}
constexpr sampler smooth(filter::linear,mip_filter::linear,address::mirrored_repeat,max_anisotropy(8));
fragment void cast(Out in [[stage_in]],texture2d<float> picture [[texture(0)]]) {
    if(picture.sample(smooth,in.uv).a<0.5)discard_fragment();
}
static float3 encoded(float3 c) {c=saturate(c);return select(1.055*pow(c,1/2.4)-0.055,12.92*c,c<=0.0031308);}
static float3 seen(float3 c,Out in,constant World &w) {
    float nearest=w.shape.z,farthest=w.shape.w,z=max(nearest,-in.place.z),d=clamp((z-nearest)/(farthest-nearest),0.0,1.0),t=clamp((1-nearest/z)/(1-nearest/farthest),0.0,1.0),haze=w.look.z;
    if(haze>0)c=mix(c,w.fog.rgb,1-exp(-haze*(d*0.9+t*0.7)));
    // Clear air: part of what the painter mixed in as haze is taken out again. The sky stays.
    if(haze<0&&d<0.97) {float a=0.34*-haze*smoothstep(0.45,1.0,t);c=max(c*0.25,(c-w.fog.rgb*a)/(1-a));}
    float3 warm=t<0.5 ? mix(float3(0.9,0.36,0.12),float3(0.88,0.78,0.45),t*2):mix(float3(0.88,0.78,0.45),float3(0.06,0.2,0.45),t*2-1);
    c=mix(c,warm,w.look.y);
    // Past the edge of the canvas nothing is painted. The nearest colours fade out there, once the stage is seen from the side.
    float2 over=max(float2(0),abs(in.uv-0.5)-0.5);
    return mix(c,float3(0.0123,0.0091,0.007),over.x+over.y>0 ? 1-(1-smoothstep(0.0,0.24,length(over)))*w.look.w:0.0);
}
/// Cuts a layer along its edge. The edge itself is smoothed by the samples of a pixel.
static float cut(float a) {
    a=smoothstep(0.5,0.5+max(fwidth(a),0.001),a);
    if(a==0)discard_fragment();
    return a;
}
static float3 plainly(float3 paint,Out in,constant World &w,constant Layer &l) {
    float3 across=normalize(cross(dfdx(in.place),dfdy(in.place)));
    float bright=0.3+0.75*abs(dot(across,normalize(float3(-0.55,0.6,0.6))));
    return seen(mix(paint,float3(0.62,0.58,0.53)*bright,w.look.x),in,w)*l.go.w;
}
fragment float4 whole(Out in [[stage_in]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]],texture2d<float> picture [[texture(0)]]) {
    return float4(encoded(plainly(picture.sample(smooth,in.uv).rgb,in,w,l)),1);
}
fragment float4 cutout(Out in [[stage_in]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]],texture2d<float> picture [[texture(0)]]) {
    float4 c=picture.sample(smooth,in.uv);
    float3 made=plainly(c.rgb,in,w,l);
    return float4(encoded(made),cut(c.a));
}
fragment float4 soft(Out in [[stage_in]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]],texture2d<float> picture [[texture(0)]]) {
    float4 c=picture.sample(smooth,in.uv);
    float3 made=encoded(plainly(c.rgb,in,w,l));
    if(c.a<0.02)discard_fragment();
    return float4(made*c.a,c.a);
}
// Light and shadow -----------------------------------------------------------------
constant float2 around[12]={{0.204,0},{-0.261,0.239},{0.04,-0.455},{0.329,0.427},{-0.605,-0.107},{0.571,-0.363},{-0.187,0.712},{-0.391,-0.687},{0.829,0.241},{-0.849,0.406},{0.378,-0.897},{0.373,0.925}};
static float sunlit(float3 p,constant World &w,depth2d<float> map) {
    constexpr sampler s(filter::linear,address::clamp_to_edge,compare_func::less_equal);
    float4 q=w.lamp*float4(p,1);
    float2 uv=q.xy*float2(0.5,-0.5)+0.5;
    if(any(uv<0)||any(uv>1)||q.z>1)return 1;
    float sum=0;
    for(int i=0;i<12;i++)sum+=map.sample_compare(s,uv+around[i]*4/float(map.get_width()),q.z-0.002);
    return sum/12;
}
static float flamelit(float3 p,constant World &w,depthcube<float> map) {
    constexpr sampler s(filter::linear,compare_func::less_equal);
    float3 v=p-w.at.xyz,a=abs(v);
    float major=max(a.x,max(a.y,a.z))-0.016,nearest=0.03,farthest=8,ref=farthest/(farthest-nearest)-farthest*nearest/(farthest-nearest)/max(major,nearest);
    float3 n=normalize(v),side=normalize(cross(n,a.y>0.9*length(v) ? float3(1,0,0):float3(0,1,0))),up=cross(n,side);
    float sum=0;
    for(int i=0;i<12;i++)sum+=map.sample_compare(s,n+(side*around[i].x+up*around[i].y)*0.007,ref);
    return sum/12;
}
static float3 lighted(Out in,constant World &w,constant Layer &l,float3 paint,texture2d<float> unlit,texture2d<float> ways,depth2d<float> sun,depthcube<float> flame) {
    float3 way=normalize(ways.sample(smooth,in.uv).rgb*2-1),p=in.place+way*0.012,tint=w.tint.rgb;
    float fill=w.tint.w,was,now;
    if(w.first.w>0) {
        was=max(0.0,dot(way,w.first.xyz));
        now=max(0.0,dot(way,w.at.xyz));
        if(now>0)now*=sunlit(p,w,sun);
    }else {
        float3 to=w.first.xyz-in.place,there=w.at.xyz-in.place;
        float a=dot(to,to),b=max(dot(there,there),1e-5);
        was=max(0.0,dot(way,to)/sqrt(a))/(1+a*w.light.w);
        now=max(0.0,dot(way,there)/sqrt(b))/(1+b*w.light.w);
        if(now>0)now*=flamelit(p,w,flame);
    }
    float3 before=fill+tint*w.screen.z*was,after=tint*w.at.w*now+fill*w.light.z;
    float3 bare=mix(pow(unlit.sample(smooth,in.uv).rgb,2.2),float3(0.62,0.58,0.53),w.look.x),lifted=paint*min(after/before,float3(3));
    float3 made=mix(paint,mix(lifted,bare*after,max(w.light.x,w.look.x)),max(w.light.y,w.look.x));
    return seen(mix(made,bare*0.62,l.shift.w),in,w);
}
fragment float4 litWhole(Out in [[stage_in]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]],texture2d<float> picture [[texture(0)]],texture2d<float> unlit [[texture(1)]],texture2d<float> ways [[texture(2)]],depth2d<float> sun [[texture(3)]],depthcube<float> flame [[texture(4)]]) {
    return float4(encoded(lighted(in,w,l,picture.sample(smooth,in.uv).rgb,unlit,ways,sun,flame)),1);
}
fragment float4 litCutout(Out in [[stage_in]],constant World &w [[buffer(1)]],constant Layer &l [[buffer(2)]],texture2d<float> picture [[texture(0)]],texture2d<float> unlit [[texture(1)]],texture2d<float> ways [[texture(2)]],depth2d<float> sun [[texture(3)]],depthcube<float> flame [[texture(4)]]) {
    float4 c=picture.sample(smooth,in.uv);
    float3 made=encoded(lighted(in,w,l,c.rgb,unlit,ways,sun,flame));
    return float4(made,cut(c.a));
}
// Frame, lines, the eye and the flame ----------------------------------------------
struct Mark {float4x4 camera;float4 tone;float4 size;};
struct Drawn {float4 position [[position]];float2 uv;};
vertex Drawn bar(uint id [[vertex_id]],const device packed_float3 *points [[buffer(0)]],constant Mark &m [[buffer(1)]]) {
    return {m.camera*float4(float3(points[id]),1),float2(0)};
}
fragment float4 tone(Drawn in [[stage_in]],constant Mark &m [[buffer(1)]]) {return float4(m.tone.rgb*m.tone.a,m.tone.a);}
/// A stroke of the same width at any distance.
vertex Drawn stroke(uint id [[vertex_id]],uint n [[instance_id]],const device packed_float3 *points [[buffer(0)]],constant Mark &m [[buffer(1)]]) {
    float4 a=m.camera*float4(float3(points[n*2]),1),b=m.camera*float4(float3(points[n*2+1]),1);
    const float least=0.03;
    if(a.w<least&&b.w<least)return {float4(0,0,-1,1),float2(0)};
    if(a.w<least)a=mix(a,b,(least-a.w)/(b.w-a.w));
    if(b.w<least)b=mix(b,a,(least-b.w)/(a.w-b.w));
    float2 half_=m.size.xy*0.5,p=a.xy/a.w*half_,q=b.xy/b.w*half_,way=q-p;
    way=length(way)>1e-4 ? normalize(way):float2(1,0);
    const float2 corners[6]={{0,-1},{1,-1},{0,1},{0,1},{1,-1},{1,1}};
    float2 c=corners[id],at=mix(p,q,c.x)+(float2(-way.y,way.x)*c.y+way*(c.x*2-1)*0.5)*m.size.z*0.5;
    return {float4(at/half_,0,1),c};
}
/// A round mark that always faces the viewer.
vertex Drawn round(uint id [[vertex_id]],constant float4 *at [[buffer(0)]],constant Mark &m [[buffer(1)]]) {
    const float2 corners[6]={{-1,-1},{1,-1},{-1,1},{-1,1},{1,-1},{1,1}};
    float2 c=corners[id];
    return {m.camera*float4(at[0].xyz+(at[1].xyz*c.x+at[2].xyz*c.y)*at[0].w,1),c};
}
fragment float4 ball(Drawn in [[stage_in]],constant Mark &m [[buffer(1)]]) {
    if(length(in.uv)>1)discard_fragment();
    return float4(m.tone.rgb,1);
}
fragment float4 glow(Drawn in [[stage_in]]) {
    float r=length(in.uv);
    if(r>1)discard_fragment();
    const float4 a=float4(1,0.965,0.847,1),b=float4(1,0.89,0.604,0.8),c=float4(1,0.722,0.302,0.267),d=float4(1,0.604,0.125,0);
    float4 made=r<0.12 ? mix(a,b,r/0.12):r<0.4 ? mix(b,c,(r-0.12)/0.28):mix(c,d,(r-0.4)/0.6);
    return float4(made.rgb*made.a,0);
}
vertex Drawn word(uint id [[vertex_id]],const device float4 *points [[buffer(0)]],constant Mark &m [[buffer(1)]],const device float2 *uv [[buffer(2)]]) {
    return {m.camera*float4(points[id].xyz,1),uv[id]};
}
fragment float4 written(Drawn in [[stage_in]],texture2d<float> picture [[texture(0)]]) {return picture.sample(smooth,in.uv);}
}
