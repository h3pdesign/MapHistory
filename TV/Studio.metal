#include <metal_stdlib>
using namespace metal;
// The studio of a painter in perspective, see TV/AtelierTV.swift. The shaders of src/studio.js.
namespace studio {
struct Piece {
    float3x3 place;
    float3 tone;
    float2 fall,size,shoulder,elbow,tip,move;
    float width,alpha,masked,pad;
};
struct Out {float4 position [[position]];float2 uv;};
static float2 near(float2 p,float2 a,float2 b) {
    float2 d=b-a;
    float t=clamp(dot(p-a,d)/dot(d,d),0.0,1.0);
    return float2(t,distance(p,a+d*t));
}
vertex Out corner(uint id [[vertex_id]],constant Piece &s [[buffer(0)]]) {
    // A grid of 56 cells on each side, two triangles for each.
    const float2 corners[6]={{0,0},{1,0},{0,1},{0,1},{1,0},{1,1}};
    uint cell=id/6;
    Out out;
    out.uv=(float2(cell%56,cell/56)+corners[id%6])/56.0;
    float2 p=out.uv*s.size;
    if(s.width>0) {
        float2 u=near(p,s.shoulder,s.elbow),v=near(p,s.elbow,s.tip);
        float a=distance(s.shoulder,s.elbow),b=distance(s.elbow,s.tip),along=u.y<v.y ? u.x*a/(a+b):(a+v.x*b)/(a+b),off=min(u.y,v.y)/s.width;
        p+=s.move*smoothstep(0.0,1.0,along)*exp(-off*off);
    }
    float3 q=s.place*float3(p,1);
    out.position=float4(q.xy,0,q.z);
    return out;
}
fragment float4 paint(Out in [[stage_in]],constant Piece &s [[buffer(0)]],texture2d<float> picture [[texture(0)]],texture2d<float> front [[texture(1)]]) {
    constexpr sampler smooth(filter::linear,mip_filter::linear,address::clamp_to_edge);
    float3 c=picture.sample(smooth,in.uv).rgb*s.tone*mix(s.fall.x,s.fall.y,in.uv.x);
    float a=s.alpha*(s.masked>0 ? front.sample(smooth,in.uv).r:1.0);
    return float4(c*a,a);
}
}
