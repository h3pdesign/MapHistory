#include <metal_stdlib>
using namespace metal;

// Inverse orthographic projection. Screen y grows downward, texture north is at the top.
[[ stitchable ]] half4 atlasEarth(float2 position, half4 color, float2 size, float2 center,
                                   float scale, float flat, float historic, texture2d<half> chart) {
    float2 q = (position - size * 0.5f) / (min(size.x,size.y)*0.46f*scale);
    float phi,lambda,light=1;
    if(flat>0.5f){
        lambda = center.x + q.x*M_PI_F;
        phi = center.y - q.y*M_PI_F;
        if(abs(phi)>M_PI_F/2) return half4(0);
    }else{
        float d=dot(q,q);
        if(d>1) return half4(0);
        float z=sqrt(max(0.0f,1-d));
        phi=asin(clamp(z*sin(center.y)-q.y*cos(center.y),-1.f,1.f));
        lambda=center.x+atan2(q.x,z*cos(center.y)+q.y*sin(center.y));
        light=0.63f+0.37f*z-0.09f*(q.x+q.y);
    }
    float2 uv=float2(fract(0.5f+lambda/(2*M_PI_F)-(historic>1.5f ? 150.f/360.f:0.f)),0.5f-phi/(M_PI_F*(historic>0.5f?0.8f:1.0f)));
    constexpr sampler sampling(filter::linear, address::clamp_to_edge);
    half3 rgb=(uv.y<0||uv.y>1)?half3(.52,.63,.63):chart.sample(sampling,uv).rgb;
    return half4(rgb*half(light),1);
}

struct Camera {
    float4 grid; // columns, rows, clip scale x and y
    float4 focus; // center, aspect, elevation scale
    float4 rotation; // tilt, yaw, elevation reference, projection / chart
};
struct SurfacePoint {
    float4 position [[position]];
    float2 uv;
    float light;
    float mode [[flat]];
};

vertex SurfacePoint terrainVertex(uint id [[vertex_id]],constant Camera &cam [[buffer(0)]],
                                  texture2d<float> dem [[texture(0)]]) {
    uint count=uint(cam.grid.x)*2+4;
    uint j=clamp(id%count,1u,count-2)-1;
    float2 uv=float2(j/2,id/count+j%2)/cam.grid.xy;
    float2 dims=float2(dem.get_width(),dem.get_height());
    float2 q=(uv*(dims-1)+0.5f)/dims;
    constexpr sampler s(filter::linear,address::clamp_to_edge);
    float h=dem.sample(s,q,level(0)).r;
    float2 step=1.f/dims;
    float east=dem.sample(s,q+float2(step.x,0),level(0)).r-dem.sample(s,q-float2(step.x,0),level(0)).r;
    float south=dem.sample(s,q+float2(0,step.y),level(0)).r-dem.sample(s,q-float2(0,step.y),level(0)).r;
    float3 pos;
    float light;
    float mode=cam.rotation.w;
    if(mode>0) {
        float lon=(uv.x-.5f)*2*M_PI_F-cam.focus.x;
        float lat=(.5f-uv.y)*M_PI_F;
        float cy=cos(cam.focus.y),sy=sin(cam.focus.y);
        float3 n=float3(cos(lat)*sin(lon),sin(lat)*cy-cos(lat)*cos(lon)*sy,
                        sin(lat)*sy+cos(lat)*cos(lon)*cy);
        pos=n*(1+h*cam.focus.w);
        light=.70f+.30f*n.z-.115f*n.x+.095f*n.y+clamp(.65f*(east+south),-.16f,.14f);
        if(mode>1)uv.y=(uv.y-.1f)/.8f;
        if(mode>2)uv.x-=150.f/360.f;
    } else {
        float2 delta=(uv-cam.focus.xy)*float2(cam.focus.z,1);
        float tilt=cam.rotation.x,yaw=cam.rotation.y;
        float along=dot(delta,float2(sin(yaw),cos(yaw)));
        float rise=(h-cam.rotation.z)*cam.focus.w;
        pos=float3(dot(delta,float2(cos(yaw),-sin(yaw))),
                   rise*sin(tilt)-along*cos(tilt),along*sin(tilt)+rise*cos(tilt));
        float2 gradient=float2(east,south)*dims*.5f*cam.focus.w/float2(cam.focus.z,1);
        float3 normal=normalize(float3(-gradient,1));
        light=clamp(.72f+.47f*dot(normal,normalize(float3(-.5f,-.6f,.68f))),.64f,1.15f);
    }
    return {float4(pos.xy*cam.grid.zw,.5f-pos.z*.2f,1),uv,light,mode};
}

fragment half4 terrainInk(SurfacePoint p [[stage_in]],texture2d<half> ink [[texture(0)]],
                            texture2d<half> relief [[texture(1)]]) {
    constexpr sampler globe(filter::linear,mip_filter::linear,s_address::repeat,t_address::clamp_to_edge);
    constexpr sampler map(filter::linear,mip_filter::linear,address::clamp_to_edge);
    half4 color=p.mode>0 ? ink.sample(globe,p.uv):ink.sample(map,p.uv);
    // The historic sheets end at 72 degrees. Reveal modern relief at
    // the poles without stretching the engravings beyond their coverage.
    if(p.mode>1){
        float2 uv=float2(p.uv.x+(p.mode>2 ? 150.f/360.f:0.f),.1f+.8f*p.uv.y);
        half3 terrain=relief.sample(globe,uv).rgb;
        half luminance=dot(terrain,half3(.24,.65,.11));
        half3 paper=p.mode>2 ? half3(.91,.83,.70):half3(.96,.91,.80);
        half3 cap=paper*(.55h+.51h*luminance);
        half edge=half(smoothstep(0.f,.045f,min(p.uv.y,1-p.uv.y)));
        color=mix(half4(cap,1),color,edge);
    }
    color.rgb+=half3(.68,.70,.56)*(1-color.a);
    return half4(color.rgb*half(p.light),1);
}
