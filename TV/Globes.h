#pragma once
#include <metal_stdlib>
using namespace metal;
// What the shaders of the 3D globes share: Moon.metal and Zeppelin.metal, see TV/MoonStage.swift.
namespace luna {
struct Scene {
    float4 first;      // number of records, width and height in points, the two scales of the lens ...
    float4 second;     // ... the second scale, the nearest distance
    float4 up,sun;
    float4 pixels;     // pixels for each point, and of src/tv/space.js the place of a lamp, whose strength is sun.w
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

static float4 lens(float3 p,constant Scene &s) {return float4(p.x*s.first.w,p.y*s.second.x,s.second.y,-p.z);}
static float4 shown(float3 linear,float alpha) {
    float3 c=select(1.055*pow(max(linear,0.0),1/2.4)-0.055,linear*12.92,linear<=0.0031308);
    return float4(saturate(c),alpha);
}
}
