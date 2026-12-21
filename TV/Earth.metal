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
    float2 uv=float2(fract(0.5f+lambda/(2*M_PI_F)),0.5f-phi/(M_PI_F*(historic>0.5f?0.8f:1.0f)));
    constexpr sampler sampling(filter::linear, address::clamp_to_edge);
    half3 rgb=(uv.y<0||uv.y>1)?half3(.52,.63,.63):chart.sample(sampling,uv).rgb;
    return half4(rgb*half(light),1);
}

#include <SwiftUI/SwiftUI_Metal.h>
// Apply the same DEM displacement to the printed sheet and site markers.
[[ stitchable ]] half4 regionalRelief(float2 p, SwiftUI::Layer layer, float2 size, texture2d<half> dem) {
    constexpr sampler s(filter::linear, address::clamp_to_edge);
    float2 uv=p/size;
    float2 delta=float2(1.f/dem.get_width(),1.f/dem.get_height());
    float rise=float(dem.sample(s,uv).r);
    float east=float(dem.sample(s,uv+float2(delta.x,0)).r-dem.sample(s,uv-float2(delta.x,0)).r);
    float south=float(dem.sample(s,uv+float2(0,delta.y)).r-dem.sample(s,uv-float2(0,delta.y)).r);
    half4 color=layer.sample(p+float2(0,(rise-.5f)*size.y*.035f));
    color.rgb*=half(clamp(1.f+3.f*(east+south),.68f,1.22f));
    return color;
}
