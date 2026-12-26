#include <metal_stdlib>
using namespace metal;
// The globes of the Moon and the Earth, the landing sites and the flights, see TV/MoonStage.swift. The shaders of src/moon/scene.js.
// Near things have a large depth, so that a lander and a globe far behind it fit into one picture.
namespace luna {
struct Scene {
    float4 first;      // number of records, width and height in points, the two scales of the lens ...
    float4 second;     // ... the second scale, the nearest distance
    float4 up,sun;
    float4 pixels;     // pixels for each point
};
struct Item {
    float4 head;       // kind, model, picture, how it blends
    float4x4 place;
    float4 colour;
    float4 a,b;
};
struct Out {
    float4 position [[position]];
    float3 normal,eye,at;
    float4 colour;
    float2 uv;
};
struct Dot {float4 position [[position]];float size [[point_size]];float4 colour;};
struct Stroke {float4 position [[position]];float2 uv [[center_no_perspective]];float along;float long_ [[flat]];};

static float4 lens(float3 p,constant Scene &s) {return float4(p.x*s.first.w,p.y*s.second.x,s.second.y,-p.z);}
static float4 shown(float3 linear,float alpha) {
    float3 c=select(1.055*pow(max(linear,0.0),1/2.4)-0.055,linear*12.92,linear<=0.0031308);
    return float4(saturate(c),alpha);
}

vertex Out body(uint id [[vertex_id]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],const device packed_float3 *position [[buffer(2)]],
                const device packed_float3 *normal [[buffer(3)]],const device float *colour [[buffer(4)]],const device packed_float2 *uv [[buffer(5)]],constant int4 &has [[buffer(6)]]) {
    Out o;
    float3 p=position[id];
    float3x3 turn=float3x3(m.place[0].xyz,m.place[1].xyz,m.place[2].xyz);
    o.at=p;
    o.eye=(m.place*float4(p,1)).xyz;
    // Parts that fall away are stretched, so the normals need the inverse.
    float3 n=has.x>0 ? float3(normal[id]):float3(0,1,0);
    o.normal=float3x3(cross(turn[1],turn[2]),cross(turn[2],turn[0]),cross(turn[0],turn[1]))*n;
    o.colour=has.y==4 ? float4(colour[4*id],colour[4*id+1],colour[4*id+2],colour[4*id+3]):has.y==3 ? float4(colour[3*id],colour[3*id+1],colour[3*id+2],1):float4(1);
    o.uv=has.z>0 ? float2(uv[id]):float2(0);
    o.position=lens(o.eye,s);
    return o;
}

// The material of three.js for the models: a rough, slightly metallic paint under a sky and one sun.
fragment float4 paint(Out in [[stage_in]],bool front [[front_facing]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]]) {
    const float metal=0.12,rough=0.62;
    float3 albedo=in.colour.rgb*m.colour.rgb,n=normalize(in.normal)*(front ? 1:-1),v=normalize(-in.eye),l=normalize(s.sun.xyz),h=normalize(l+v);
    float3 sky=float3(1),low=float3(0.0998987,0.1221388,0.1589609),sun=float3(1,0.9215861,0.7912979);
    float3 diffuse=albedo*(1-metal)/M_PI_F,f0=mix(float3(0.04),albedo,metal);
    float nl=saturate(dot(n,l)),nv=saturate(dot(n,v)),nh=saturate(dot(n,h)),vh=saturate(dot(v,h)),a=rough*rough,a2=a*a;
    float d=nh*nh*(a2-1)+1,D=a2/(M_PI_F*d*d),V=0.5/max(nl*sqrt(a2+(1-a2)*nv*nv)+nv*sqrt(a2+(1-a2)*nl*nl),1e-6);
    float3 F=f0+(1-f0)*pow(1-vh,5.0);
    float3 light=mix(low,sky,0.5*dot(n,normalize(s.up.xyz))+0.5)*1.5*diffuse+nl*2.7*sun*(diffuse+F*V*D);
    return shown(light,m.colour.a);
}
fragment float4 plain(Out in [[stage_in]],constant Item &m [[buffer(1)]]) {return shown(in.colour.rgb*m.colour.rgb,in.colour.a*m.colour.a);}

// Globes and ground -----------------------------------------------------------------
static float hash(float2 p) {p=fract(p*float2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
static float noise(float2 p) {float2 i=floor(p),f=fract(p);f=f*f*(3-2*f);return mix(mix(hash(i),hash(i+float2(1,0)),f.x),mix(hash(i+float2(0,1)),hash(i+float2(1,1)),f.x),f.y);}
static float hash3(float3 p) {return fract(sin(dot(p,float3(127.1,311.7,74.7)))*43758.5453);}
static float cube(float3 p) {
    float3 i=floor(p),f=fract(p);
    f=f*f*(3-2*f);
    return mix(mix(mix(hash3(i),hash3(i+float3(1,0,0)),f.x),mix(hash3(i+float3(0,1,0)),hash3(i+float3(1,1,0)),f.x),f.y),mix(mix(hash3(i+float3(0,0,1)),hash3(i+float3(1,0,1)),f.x),mix(hash3(i+float3(0,1,1)),hash3(i+1),f.x),f.y),f.z);
}
static float cloud(float3 p) {float a=0,w=0.5;for(int i=0;i<5;i++) {a+=w*cube(p);p=p*2.13+3.1;w*=0.52;}return a;}
constexpr sampler ground(filter::linear,mip_filter::linear,s_address::repeat,t_address::clamp_to_edge,max_anisotropy(8));
constexpr sampler sheet(filter::linear,mip_filter::linear,address::clamp_to_edge,max_anisotropy(8));

fragment float4 moon(Out in [[stage_in]],constant Item &m [[buffer(1)]],texture2d<float> picture [[texture(0)]]) {
    float3 c=picture.sample(ground,float2(in.uv.x,1-in.uv.y)).rgb;
    if(dot(normalize(in.at),m.a.xyz)>m.a.w) discard_fragment();
    return shown(c,1);
}
fragment float4 sea(Out in [[stage_in]],texture2d<float> picture [[texture(0)]]) {
    float3 tone=picture.sample(ground,float2(in.uv.x,1-in.uv.y)).rgb;
    float3 q=normalize(in.at)+4;
    float c=smoothstep(0.5,0.78,cloud(q*3.4+cube(q*6)*0.5)),fine=cloud(q*46)-0.5;
    tone*=1+fine*0.16;
    return shown(mix(tone,float3(0.93,0.95,0.97)*(1+fine*0.3),c*0.6),1);
}
fragment float4 air(Out in [[stage_in]]) {
    float k=dot(normalize(in.normal),normalize(in.eye));
    return float4(0.32,0.6,1,pow(saturate(k*2.6),2.0)*0.85);
}
fragment float4 site(Out in [[stage_in]],constant Item &m [[buffer(1)]],texture2d<float> picture [[texture(0)]]) {
    float3 hole=m.a.xyz;
    float wide=m.a.w,soft=m.b.x;
    float3 tone=picture.sample(sheet,float2(in.uv.x,1-in.uv.y)).rgb;
    float2 q=in.uv*2-1,away=abs(q-hole.xy),p=in.uv*wide;
    float stride=max(length(dfdx(p)),length(dfdy(p))),grain=0,size=wide/700;
    if(max(away.x,away.y)<hole.z) discard_fragment();
    // Grain finer than the picture, only where the camera is near. It is made up.
    for(int k=0;k<4;k++) {grain+=(noise(p/size)-0.5)*(1-smoothstep(size*0.25,size*0.6,stride));size*=0.41;}
    return shown(tone*(1+grain*0.2),1-smoothstep(soft,0.99,max(abs(q.x),abs(q.y))));
}

// Lines and stars -----------------------------------------------------------------
vertex Stroke stroke(uint id [[vertex_id]],uint piece [[instance_id]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],const device float *ends [[buffer(2)]],const device float2 *lengths [[buffer(5)]],constant int4 &has [[buffer(6)]]) {
    const float2 corners[6]={{-1,0},{1,0},{-1,1},{-1,1},{1,0},{1,1}};
    float2 c=corners[id];
    const device float *e=ends+6*piece;
    float3 a=(m.place*float4(e[0],e[1],e[2],1)).xyz,b=(m.place*float4(e[3],e[4],e[5],1)).xyz;
    float near=-s.second.y*1.001;
    if(a.z>near && b.z<near) a=mix(a,b,(near-a.z)/(b.z-a.z));
    else if(b.z>near && a.z<near) b=mix(b,a,(near-b.z)/(a.z-b.z));
    float4 p=lens(a,s),q=lens(b,s);
    float2 size=s.first.yz,from=p.xy/p.w*size/2,to=q.xy/q.w*size/2,way=to-from;
    float run=length(way),half_=m.a.x/2+0.75;
    way=run>1e-5 ? way/run:float2(1,0);
    // The ends are round, so the pieces of a line join without gaps.
    float2 shift=float2(-way.y,way.x)*c.x*half_+way*(c.y>0 ? half_:-half_);
    Stroke o;
    o.position=c.y>0 ? q:p;
    o.position.xy+=shift*2/size*o.position.w;
    if(a.z>near && b.z>near) o.position=float4(0,0,-1,1);
    o.uv=float2(c.x*half_,c.y>0 ? run+half_:-half_);
    o.long_=run;
    o.along=has.z>0 ? mix(lengths[piece].x,lengths[piece].y,c.y):0;
    return o;
}
fragment float4 ink(Stroke in [[stage_in]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]]) {
    if(m.a.y>0 && fmod(in.along,m.a.y+m.a.z)>m.a.y) discard_fragment();
    float off=length(float2(in.uv.x,in.uv.y<0 ? in.uv.y:in.uv.y>in.long_ ? in.uv.y-in.long_:0));
    return shown(m.colour.rgb,m.colour.a*saturate((m.a.x/2-off)*s.pixels.x+0.5));
}
vertex Dot star(uint id [[vertex_id]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],const device packed_float3 *position [[buffer(2)]],const device packed_float3 *colour [[buffer(4)]]) {
    Dot o;
    o.position=lens((m.place*float4(float3(position[id]),1)).xyz,s);
    o.size=m.a.x*s.pixels.x;
    o.colour=shown(float3(colour[id]),1);
    return o;
}
fragment float4 shine(Dot in [[stage_in]]) {return in.colour;}

// The names, drawn on a sheet of their own.
struct Flat {float4 position [[position]];float2 uv;};
vertex Flat cover(uint id [[vertex_id]]) {
    float2 p=float2(id==1 ? 3:-1,id==2 ? 3:-1);
    return {float4(p,1,1),float2(p.x+1,1-p.y)/2};
}
fragment float4 names(Flat in [[stage_in]],texture2d<float> picture [[texture(0)]]) {
    constexpr sampler smooth(filter::linear);
    return picture.sample(smooth,in.uv);
}
}
