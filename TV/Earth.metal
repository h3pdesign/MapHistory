#include <metal_stdlib>
using namespace metal;

constexpr sampler globeSampler(filter::linear,mip_filter::linear,s_address::repeat,t_address::clamp_to_edge,max_anisotropy(8));
constexpr sampler sheetSampler(filter::linear,mip_filter::linear,address::clamp_to_edge,max_anisotropy(8));
constexpr sampler heightSampler(filter::linear,s_address::repeat,t_address::clamp_to_edge);
constexpr sampler gridSampler(filter::linear,address::clamp_to_edge);
constexpr sampler gridMips(filter::linear,mip_filter::nearest,address::clamp_to_edge);

// Each row of the grid is a strip, joined by two repeated vertices at either end.
static float2 gridPoint(uint id,float2 cells) {
    uint count=uint(cells.x)*2+4;
    uint j=clamp(id%count,1u,count-2)-1;
    return float2(j/2,id/count+j%2)/cells;
}

// World atlas ---------------------------------------------------------------

struct World {
    float4 grid;    // columns, rows, clip scale x and y
    float4 focus;   // longitude, latitude, flat map, elevation scale
    float4 sheet;   // cosine of the tilt, opacity, first meridian, 0 none / 1 world / 2 regional
    float4 bounds;  // centre and size of a regional sheet in texture coordinates
    float4 detail;  // pixels for each degree, pixels for each point of the web map, 1 for a close view, exaggeration
    float4 patch;   // width and height of a close view in radians, two derivatives of the flat map
    float4 tones[4]; // map colours: land in shade and light, deep and shallow sea; w holds 1 if used and the darkening
};
struct WorldPoint {
    float4 position [[position]];
    float2 uv;
    float2 off;     // degrees from the middle of a close view
    float3 normal;
};

// Natural Earth projection, matching the web map and WorldCamera.project.
static float2 naturalEarth(float lambda,float phi) {
    float a=phi*phi,b=a*a;
    return float2(lambda*(.8707f-.131979f*a+b*(-.013791f+b*(.003971f*a-.001529f*b))),
                  phi*(1.007226f+a*(.015085f+b*(-.044475f+.028874f*a-.005916f*b))));
}

vertex WorldPoint worldVertex(uint id [[vertex_id]],constant World &w [[buffer(0)]],texture2d<float> dem [[texture(0)]]) {
    float2 uv=gridPoint(id,w.grid.xy);
    if(w.detail.z>.5f) {
        // Small distances from the middle stay exact where whole coordinates would run out of digits.
        float2 d=(uv-.5f)*float2(1,-1)*w.patch.xy,off=d*180/M_PI_F;
        float here=w.focus.y+d.y;
        float2 at=float2(.5f+(w.focus.x+d.x)/(2*M_PI_F),.5f-here/M_PI_F);
        if(w.focus.z>.5f) {
            float2 p=float2(naturalEarth(d.x,here).x,d.y*(w.patch.z+d.y*w.patch.w*.5f));
            return {float4(p.x*w.grid.z,p.y*w.sheet.x*w.grid.w,.5f,1),at,off,float3(0,0,1)};
        }
        float half_=sin(d.x*.5f),c=cos(here);
        float3 n=float3(c*sin(d.x),sin(d.y)+2*c*sin(w.focus.y)*half_*half_,cos(d.y)-2*c*cos(w.focus.y)*half_*half_);
        float2 q=n.xy*(1+dem.sample(heightSampler,at,level(0)).r*w.focus.w);
        return {float4(q*w.grid.zw,.5f-n.z*.2f,1),at,off,n};
    }
    float lat=(.5f-uv.y)*M_PI_F,lon=(uv.x-.5f)*2*M_PI_F;
    if(w.focus.z>.5f) {
        float2 p=naturalEarth(lon,lat)-float2(0,naturalEarth(0,w.focus.y).y);
        return {float4(p.x*w.grid.z,p.y*w.sheet.x*w.grid.w,.5f,1),float2(uv.x+w.focus.x/(2*M_PI_F),uv.y),float2(0),float3(0,0,1)};
    }
    lon-=w.focus.x;
    float cy=cos(w.focus.y),sy=sin(w.focus.y);
    float3 n=float3(cos(lat)*sin(lon),sin(lat)*cy-cos(lat)*cos(lon)*sy,sin(lat)*sy+cos(lat)*cos(lon)*cy);
    float3 p=n*(1+dem.sample(heightSampler,uv,level(0)).r*w.focus.w);
    return {float4(p.xy*w.grid.zw,.5f-p.z*.2f,1),uv,float2(0),n};
}

// Port of the web shader in src/atlasSurface.js. Keep the two in step.
// Cubic B-spline from four linear samples. Smooth where a cell covers several pixels.
static float4 taps(float2 f,thread float2 &a,thread float2 &b) {
    float2 g=1-f,w0=g*g*g/6,w1=2.f/3-.5f*f*f*(2-f),w2=2.f/3-.5f*g*g*(2-g),w3=f*f*f/6;
    a=-.5f+w1/(w0+w1);
    b=1.5f+w3/(w2+w3);
    return float4(w0+w1,w2+w3);
}
static float smoothWorld(texture2d<float> map,float2 p) {
    float2 size=float2(map.get_width(),map.get_height()),q=p*size-.5f,base=floor(q),a,b;
    float4 g=taps(q-base,a,b);
    a=(base+a)/size;b=(base+b)/size;
    #define TAP(x,y) map.sample(heightSampler,float2(x,y),level(0)).r
    return g.y*(g.x*TAP(a.x,a.y)+g.z*TAP(b.x,a.y))+g.w*(g.x*TAP(a.x,b.y)+g.z*TAP(b.x,b.y));
    #undef TAP
}
constant int reliefSlots=20;
constant float tileSide=1080,tileFull=1084;
static float smoothTile(texture2d_array<float> atlas,float2 at,uint slot,float below) {
    float2 q=at-.5f,base=floor(q),a,b,size=float2(tileFull,tileFull*2);
    float4 g=taps(q-base,a,b);
    base.y+=below;
    a=(base+a)/size;b=(base+b)/size;
    #define TAP(x,y) atlas.sample(gridSampler,float2(x,y),slot,level(0)).r
    return g.y*(g.x*TAP(a.x,a.y)+g.z*TAP(b.x,a.y))+g.w*(g.x*TAP(a.x,b.y)+g.z*TAP(b.x,b.y));
    #undef TAP
}

// Shaded relief, distance to the shore in cells and cells per pixel from one tile.
static float3 tileGround(texture2d_array<float> atlas,float2 place,float4 tile,uint slot,float pixels) {
    float rate=tileSide/tile.z/pixels;
    float2 at=float2(place.x-tile.x,tile.y-place.y)*tileSide/tile.z+2;
    float light=atlas.sample(gridSampler,at/float2(tileFull,tileFull*2),slot,level(0)).r;
    if(rate<.8f)light=mix(smoothTile(atlas,at,slot,0),light,smoothstep(.4f,.8f,rate));
    return float3(light,smoothTile(atlas,at,slot,tileFull),rate);
}

fragment float4 worldInk(WorldPoint p [[stage_in]],constant World &w [[buffer(0)]],constant float4 *spots [[buffer(1)]],
                         texture2d<float> chart [[texture(0)]],texture2d<float> cover [[texture(4)]],
                         texture2d<float> shadeMap [[texture(5)]],texture2d<float> shoreMap [[texture(6)]],
                         texture2d<float> seaMap [[texture(7)]],texture2d_array<float> atlas [[texture(8)]]) {
    float2 uv=p.uv;
    float pixels=w.detail.x,density=w.detail.y,strength=min(1.5f,w.detail.w/3);
    bool regional=w.sheet.w>1.5f;
    float blend=w.sheet.w>.5f ? w.sheet.y:0;

    // Shaded relief, distance to the shore in cells and cells per pixel, from the sharpest tile here.
    float overview=shadeMap.sample(globeSampler,uv).r,softShade=smoothWorld(shadeMap,uv),rate=15/pixels;
    float3 ground=float3(rate<.8f ? mix(softShade,overview,smoothstep(.4f,.8f,rate)):overview,shoreMap.sample(globeSampler,uv).r,rate);
    float2 place=w.detail.z>.5f ? p.off:float2(fract(uv.x)*360-180,90-uv.y*180);
    // The sharpest tile here and the next one below it, which shows until the first has faded in.
    float4 best=float4(0,0,1e3f,1),under=best;
    int slot=-1,lower=-1;
    for(int i=0;i<reliefSlots;i++) {
        float4 s=spots[i];
        if(s.z<=0 || place.x<s.x || place.x>=s.x+s.z || place.y>s.y || place.y<=s.y-s.z)continue;
        if(s.z<best.z) {under=best;lower=slot;best=s;slot=i;}
        else if(s.z<under.z) {under=s;lower=i;}
    }
    if(lower>=0 && best.w<1)ground=mix(ground,tileGround(atlas,place,under,uint(lower),pixels),under.w);
    if(slot>=0)ground=mix(ground,tileGround(atlas,place,best,uint(slot),pixels),best.w);
    float relief=1+(ground.x*1.1f-.6f)*.88f*strength;
    float shoreline=(ground.y-.5f)*16/clamp(ground.z,.02f,1.6f);
    float ocean=clamp(.5f-shoreline,0.f,1.f);
    float depth=smoothWorld(seaMap,uv);
    // Regional sheets leave most of the relief uncovered.
    float covered=regional ? 0:blend;
    float3 land=cover.sample(globeSampler,uv).rgb;
    // Land cover is close to white. Deepen it where no chart covers it.
    land=mix(pow(land,float3(1.65f))*float3(.91f,.90f,.87f),land,covered);
    float3 deep=float3(.045f,.20f,.25f);
    float3 shallow=mix(float3(.22f,.55f,.57f),float3(.26f,.64f,.65f),covered);
    if(w.tones[0].w>.5f) {
        float light=smoothstep(.12f,.86f,dot(land,float3(.2126f,.7152f,.0722f)));
        land=mix(land,mix(w.tones[0].rgb,w.tones[1].rgb,light),.8f*(1-covered));
        deep=mix(w.tones[2].rgb,deep,covered);
        shallow=mix(w.tones[3].rgb,shallow,covered);
    }
    // The sea floor is coarser than the land everywhere, so one grid serves all levels.
    float floorLight=1+(softShade*1.1f-.6f)*strength;
    float3 water=mix(deep,shallow,mix(.3f,.78f,depth))*mix(1.f,floorLight,.4f);
    // A lighter band and a fine line keep the coast crisp.
    float rim=1-smoothstep(0.f,1.6f,abs(shoreline)/density);
    // The stored distance ends after eight cells, so the band must fade out before that.
    float band=min(7.f,7.5f/clamp(ground.z,.02f,1.6f)/density);
    water*=1+.10f*(1-smoothstep(0.f,band,-shoreline/density));
    float3 base=mix(land,water,ocean)*mix(w.tones[1].w,1.f,covered);
    base*=1-.34f*rim*smoothstep(12.f,40.f,pixels/density);

    float3 color=base;
    float amount=0;
    if(blend>0) {
        float4 ink;
        if(regional) {
            float2 sheet=float2(fract(uv.x-w.bounds.x+.5f)-.5f,uv.y-w.bounds.y)/w.bounds.zw+.5f;
            ink=chart.sample(sheetSampler,sheet);
            float2 inside=step(abs(sheet-.5f),.5f);
            amount=blend*ink.a*inside.x*inside.y;
            ink.rgb/=max(ink.a,.001f);
        }else{
            // World sheets cover 72° S to 72° N. Modern relief shows at the poles.
            float2 sheet=float2(uv.x-w.sheet.z,(uv.y-.1f)/.8f);
            ink=chart.sample(globeSampler,sheet);
            float margin=min(sheet.y,1-sheet.y);
            amount=blend*smoothstep(0.f,.045f,margin);
            float3 polar=float3(.92f,.855f,.72f)*(.32f+.8f*base.g);
            base=mix(base,polar,blend*(1-smoothstep(0.f,.065f,margin)));
        }
        color=mix(base,ink.rgb,amount);
        color*=1-amount*(1-amount)*2.5f*max(0.f,.83f-ink.g);
    }
    // Terrain light lies over a chart too. Leave the engraved sea untouched.
    color*=mix(1.f,mix(relief,clamp(relief,.72f,1.2f),amount),1-ocean);
    if(w.focus.z<.5f) {
        float3 n=normalize(p.normal);
        float light=dot(n,normalize(float3(-.48f,.55f,.88f)));
        color*=.58f+.52f*smoothstep(-.45f,1.f,light);
        color+=float3(.23f,.41f,.42f)*pow(1-clamp(n.z,0.f,1.f),3.f);
        color+=float3(.055f,.042f,.026f)*pow(max(light,0.f),10.f);
    }
    return float4(color,1);
}

// Regional terrain ----------------------------------------------------------

struct Terrain {
    float4 grid;      // columns, rows, clip scale x and y
    float4 focus;     // centre, aspect, elevation scale
    float4 rotation;  // tilt, yaw, elevation reference, slope for shading
    float4 layers;    // sheet opacity, modern map opacity (research: tint range in metres), hillshading, 0 terrain / 1 battle plan / 2 research / 3 plate
    float4 heights;   // lowest and highest metre, contour interval, coastal
    float4 paper;     // battle map colour of the paper, share of the printed colour or -1
    float4 ink;       // battle map colour of the ink, row of the elevation tints
    float4 relief;    // research relief: width and depth in metres, metres per texture unit, line width
    float4 light;     // research relief: strength, exaggeration, highest metre, mipmap levels
};
struct TerrainPoint {
    float4 position [[position]];
    float2 uv;
};

vertex TerrainPoint terrainVertex(uint id [[vertex_id]],constant Terrain &t [[buffer(0)]],texture2d<float> dem [[texture(0)]]) {
    float2 uv=gridPoint(id,t.grid.xy);
    float2 dims=float2(dem.get_width(),dem.get_height());
    float h=dem.sample(gridSampler,(uv*(dims-1)+.5f)/dims,level(0)).r;
    float2 delta=(uv-t.focus.xy)*float2(t.focus.z,1);
    float tilt=t.rotation.x,yaw=t.rotation.y;
    float along=dot(delta,float2(sin(yaw),cos(yaw)));
    float rise=(h-t.rotation.z)*t.focus.w;
    float3 pos=float3(dot(delta,float2(cos(yaw),-sin(yaw))),rise*sin(tilt)-along*cos(tilt),along*sin(tilt)+rise*cos(tilt));
    return {float4(pos.xy*t.grid.zw,.5f-pos.z*.2f,1),uv};
}

// Elevation tints of the research relief from low to high ground, for each map colour: green, plain, blue, grey, original.
constant float3 landTints[5][5]={
    {float3(224,235,216),float3(203,221,192),float3(175,201,166),float3(145,178,142),float3(115,151,118)},
    {float3(235,239,228),float3(241,237,218),float3(229,216,188),float3(207,187,157),float3(178,157,134)},
    {float3(196,213,224),float3(178,199,213),float3(157,181,198),float3(133,161,181),float3(108,138,160)},
    {float3(238,238,236),float3(222,223,221),float3(201,203,201),float3(177,180,178),float3(151,155,153)},
    {float3(207,210,201),float3(212,209,192),float3(202,190,165),float3(182,165,138),float3(157,138,118)}
};

// Colours and light follow src/terrain.js, the research relief src/research.js.
fragment float4 terrainInk(TerrainPoint p [[stage_in]],constant Terrain &t [[buffer(0)]],
                           texture2d<float> chart [[texture(0)]],texture2d<float> modern [[texture(1)]],
                           texture2d<float> dem [[texture(3)]]) {
    float2 dims=float2(dem.get_width(),dem.get_height()),q=(p.uv*(dims-1)+.5f)/dims,s=1/dims;
    float h=dem.sample(gridSampler,q).r;
    float east=dem.sample(gridSampler,q+float2(s.x,0)).r-dem.sample(gridSampler,q-float2(s.x,0)).r;
    float south=dem.sample(gridSampler,q+float2(0,s.y)).r-dem.sample(gridSampler,q-float2(0,s.y)).r;
    float2 slope=float2(east,south)*dims*.5f*t.rotation.w/float2(t.focus.z,1);
    float metres=mix(t.heights.x,t.heights.y,h);
    float water=t.heights.w>.5f ? 1-smoothstep(.05f,1.3f,metres):0;
    float line=0,index=0;
    if(t.heights.z>0) {
        float z=metres/t.heights.z,width=max(.001f,fwidth(z)*1.1f);
        line=(1-smoothstep(0.f,width,abs(fract(z+.5f)-.5f)))*(1-water);
        index=step(abs(z-5*round(z/5)),.5f);
    }
    if(t.layers.w>1.5f && t.layers.w<2.5f) {
        float light=(1+(slope.x+slope.y)*.7071f)/sqrt(1+dot(slope,slope));
        float g=clamp(.52f+.45f*(.5f+.51f*light),.62f,1.f);
        float3 paper=float3(g,g,g*.985f);
        // Pale elevation tints between the metres in the first two layer slots.
        if(t.layers.y>t.layers.x) {
            float x=clamp((metres-t.layers.x)/(t.layers.y-t.layers.x),0.f,1.f)*4;
            int i=min(3,int(x));
            constant float3 *ramp=landTints[int(t.ink.w)];
            paper=min(1.f,mix(ramp[i],ramp[i+1],x-i)/255*(.42f+.632f*g));
        }
        float3 color=mix(paper,float3(.855f,.89f,.914f),water);
        return float4(mix(color,float3(.50f,.41f,.30f),line*mix(.35f,.65f,index)),1);
    }
    float3 land=mix(float3(.39f,.55f,.37f),float3(.77f,.78f,.50f),smoothstep(.06f,.68f,h));
    land=mix(land,float3(.98f,.91f,.72f),smoothstep(.6f,1.f,h));
    float3 base=mix(land,float3(.24f,.56f,.67f),water);
    float4 ink=chart.sample(sheetSampler,p.uv);
    ink.rgb/=max(ink.a,.001f);
    if(t.layers.w>.5f && t.layers.w<1.5f)ink.rgb=pow(ink.rgb,float3(1.8f,1.8f,1.6f));
    // Recolour the battle scan. Low ground is a little darker than high ground.
    if(t.paper.w>=0) {
        float3 grain=mix(float3(dot(ink.rgb,float3(.2126f,.7152f,.0722f))),ink.rgb,t.paper.w);
        ink.rgb=t.ink.rgb+(t.paper.rgb*mix(.86f,1.12f,h)-t.ink.rgb)*grain;
    } else ink.rgb*=t.paper.rgb;
    float opacity=t.layers.x;
    float3 color=mix(base,ink.rgb,ink.a*opacity);
    // Keep dark lettering while the terrain shows through pale paper.
    color*=mix(float3(1),ink.rgb,opacity*(1-opacity)*ink.a*1.6f);
    if(t.layers.y>0)color=mix(color,modern.sample(sheetSampler,p.uv).rgb,t.layers.y);
    if(t.layers.z>.5f) {
        float3 n=normalize(float3(-slope.x,1,-slope.y));
        float shadow=clamp(.54f+.68f*dot(n,normalize(float3(-.72f,.8f,-.52f)))+.1f*n.y,.34f,1.22f);
        color*=mix(shadow,1.f,water);
    }
    color*=1-.52f*line;
    return float4(color,1);
}

// Sharp research relief. Port of src/relief.js. Keep the two in step.
struct Relief {
    texture2d<float> heights;
    float unit;
    float2 metres;

    float texel(int2 at,uint level) const {
        int2 size=int2(heights.get_width(level),heights.get_height(level));
        return heights.read(uint2(clamp(at,int2(0),size-1)),level).r*unit;
    }
    // Height and slope from a cubic B-spline, which has no visible cell edges.
    float3 spline(float2 p,uint level) const {
        float2 size=float2(heights.get_width(level),heights.get_height(level)),q=p*size-.5f,f=fract(q),g=1-f;
        int2 base=int2(floor(q));
        float4 wx=float4(g.x*g.x*g.x,4-6*f.x*f.x+3*f.x*f.x*f.x,4-6*g.x*g.x+3*g.x*g.x*g.x,f.x*f.x*f.x)/6;
        float4 wy=float4(g.y*g.y*g.y,4-6*f.y*f.y+3*f.y*f.y*f.y,4-6*g.y*g.y+3*g.y*g.y*g.y,f.y*f.y*f.y)/6;
        float4 dx=float4(-g.x*g.x,f.x*(3*f.x-4),g.x*(4-3*g.x),f.x*f.x)*.5f;
        float4 dy=float4(-g.y*g.y,f.y*(3*f.y-4),g.y*(4-3*g.y),f.y*f.y)*.5f;
        float3 sum=0;
        for(int j=0;j<4;j++)for(int i=0;i<4;i++)sum+=texel(base+int2(i-1,j-1),level)*float3(wx[i]*wy[j],dx[i]*wy[j],wx[i]*dy[j]);
        sum.yz*=size/metres;
        return sum;
    }
    float3 surface(float2 p,float level,float last) const {
        uint a=uint(level);
        float f=fract(level);
        float3 s=spline(p,a);
        return f>.01f && a+1<=uint(last) ? mix(s,spline(p,a+1),f):s;
    }
    float coarse(float2 p,float level) const {return heights.sample(gridMips,p,metal::level(level)).r*unit;}
};

fragment float4 researchInk(TerrainPoint p [[stage_in]],constant Terrain &t [[buffer(0)]],
                            texture2d<float> heights [[texture(1)]],texture2d<float> water [[texture(2)]]) {
    float2 place=p.uv,size=float2(heights.get_width(),heights.get_height()),metres=t.relief.xy;
    Relief r={heights,t.relief.z,metres};
    float pen=t.relief.w,gain=t.light.y,last=t.light.w-1;
    // Cells per screen pixel choose the level, a little on the sharp side.
    float2 across=dfdx(place)*size,down=dfdy(place)*size;
    float rate=sqrt(max(length(across)*length(down),1e-8f));
    float level=clamp(log2(rate)-.35f,0.f,last);
    float3 s=r.surface(place,level,last);
    float cell=metres.x/size.x*exp2(level);

    float3 colour=float3(.93f,.93f,.915f);
    if(t.layers.y>t.layers.x) {
        float x=clamp((s.x-t.layers.x)/(t.layers.y-t.layers.x),0.f,1.f)*4;
        int i=min(3,int(x));
        constant float3 *ramp=landTints[int(t.ink.w)];
        colour=mix(ramp[i],ramp[i+1],x-i)/255;
    }
    // Main light from the north-west, softer light from west and north.
    float factor=t.light.x*pow(cell/100,.3f);
    float3 n=normalize(float3(-s.yz*factor,1));
    float light=(.62f*max(0.f,dot(n,float3(-.5f,-.5f,.7071f)))+.19f*max(0.f,dot(n,float3(-.7071f,0,.7071f)))+.19f*max(0.f,dot(n,float3(0,-.7071f,.7071f))))/.7071f;
    float shade=light<1 ? mix(.5f,1.f,pow(light,.9f)):1+.42f*(light-1);
    // Ridges stand out against their surroundings and valleys recede.
    float rise=(s.x-r.coarse(place,min(last,floor(level)+4)))*factor/(cell*16);
    shade*=1+.16f*clamp(rise*1.6f,-1.f,1.f);
    if(t.focus.w>0) {
        // Cast shadow with the exaggeration of the model.
        float cover=0,reach=max(cell*4,(t.light.z-s.x)*gain*1.3f);
        for(int k=1;k<=16;k++) {
            float d=reach*pow(k/16.f,2.f)+cell*2;
            float over=r.coarse(place+float2(-.7071f)*d/metres,min(last,floor(level)+1+k/6));
            cover=max(cover,((over-s.x)*gain-d*.8f)/(d*.35f+cell*2));
        }
        shade*=1-.26f*clamp(cover,0.f,1.f);
    }
    colour*=shade*mix(float3(.95f,.985f,1.045f),float3(1),smoothstep(.55f,1.f,shade));

    float z=t.heights.z>0 ? r.surface(place,min(level+1.3f,last),last).x/t.heights.z:0,width=max(fwidth(z),.002f);
    if(t.heights.z>0) {
        // Slightly generalised, because the surface model includes trees and houses.
        float line=round(z);
        bool index=abs(line-5*round(line/5))<.5f;
        float near=abs(z-line)/width,half_=pen*(index ? .75f:.45f);
        colour=mix(colour,float3(.36f,.27f,.17f),(1-smoothstep(half_-.5f,half_+.5f,near))*(index ? .62f:.4f));
    }
    float wet=water.sample(sheetSampler,place).r,edge=fwidth(wet),soft=clamp(max(edge*.7f,rate*.25f),.02f,.5f);
    float sea=smoothstep(.5f-soft,.5f+soft,wet),shore=1-smoothstep(0.f,max(edge*pen*1.1f,.02f),abs(wet-.5f));
    colour=mix(colour,float3(.765f,.835f,.88f),sea);
    colour=mix(colour,float3(.36f,.49f,.57f),shore*.6f);
    return float4(min(colour,1.f),1);
}

// Battle map colours for the pictures of the overview. Colours of src/battles/tones.js.
[[ stitchable ]] half4 battleTone(float2 position,half4 color,float3 paper,float3 ink,float share,float lift) {
    if(share<0)return half4(color.rgb*half3(paper),color.a);
    float3 c=clamp(float3(color.rgb)*lift,0.f,1.f);
    float3 grain=mix(float3(dot(c,float3(.2126f,.7152f,.0722f))),c,share);
    return half4(half3(ink+(paper-ink)*grain)*color.a,color.a);
}

// The drawn maps of the atlas. Their picture belongs to an earlier or later view, and these find the place of each pixel in it.
// Sizes hold the width and height of the screen and of the picture.
static half4 drawnInk(float2 place,float2 size,texture2d<half> picture) {
    constexpr sampler ink(filter::linear,address::clamp_to_edge);
    float2 at=place/size+.5f;
    return any(at<0) || any(at>1) ? half4(0):picture.sample(ink,at);
}
// Radii are those of the screen and of the picture. The rows turn a point of the screen into the view of the picture.
[[ stitchable ]] half4 drawnGlobe(float2 position,half4 color,float4 size,float2 radii,float3 across,float3 up,float3 out,texture2d<half> picture) {
    float2 p=(position-size.xy/2)*float2(1,-1)/radii.x;
    float r=dot(p,p);
    if(r>1)return half4(0);
    float3 q=float3(p,sqrt(1-r));
    if(dot(out,q)<0)return half4(0);
    return drawnInk(float2(dot(across,q),-dot(up,q))*radii.y,size.zw,picture);
}
// Radii, then the shares that the tilt leaves of the height. Middle: height of the screen on the map, the way from there to the picture, and the turn.
[[ stitchable ]] half4 drawnFlat(float2 position,half4 color,float4 size,float4 radii,float3 middle,texture2d<half> picture) {
    float2 p=position-size.xy/2;
    float rise=-p.y/(radii.x*radii.z),y=middle.x+rise,phi=y;
    for(int i=0;i<4;i++){
        float a=phi*phi,b=a*a;
        phi-=(phi*(1.007226f+a*(.015085f+b*(-.044475f+.028874f*a-.005916f*b)))-y)/(1.007226f+a*(.045255f+b*(-.311325f+.259866f*a-.065076f*b)));
    }
    float a=phi*phi,b=a*a,wide=.8707f-.131979f*a+b*(-.013791f+b*(.003971f*a-.001529f*b));
    return drawnInk(float2((p.x/radii.x+middle.z*wide)*radii.y,-(rise+middle.y)*radii.y*radii.w),size.zw,picture);
}

// The guns of the land battles, see TV/BattleGuns.swift. The light follows src/battleGuns.js.
struct GunPlace {float4 x,y,z,eye,sun,army;};
struct GunCorner {packed_short3 at;short pad;packed_char3 normal;char metal;uchar4 colour;};
struct GunPoint {float4 position [[position]];float3 normal,colour;float metal;};

vertex GunPoint gunVertex(uint id [[vertex_id]],constant GunPlace &g [[buffer(0)]],const device GunCorner *corners [[buffer(1)]]) {
    GunCorner c=corners[id];
    float4 p=float4(float3(short3(c.at))/16383,1);
    float4 paint=float4(c.colour)/255;
    // A corner without a colour of its own takes that of the army.
    return {float4(dot(p,g.x),dot(p,g.y),dot(p,g.z),1),float3(char3(c.normal))/127,paint.a>.5f ? paint.rgb:g.army.rgb,float(c.metal)/127};
}
fragment float4 gunInk(GunPoint p [[stage_in]],constant GunPlace &g [[buffer(0)]]) {
    if(length_squared(p.normal)<.01f)return float4(p.colour,1);
    float3 n=normalize(p.normal);
    // Thin parts show both sides.
    if(dot(n,g.eye.xyz)<0)n=-n;
    float3 base=pow(p.colour,2.2f),sky=mix(float3(.46,.42,.31),float3(1,.96,.83),n.y*.5f+.5f);
    float light=saturate(dot(n,g.sun.xyz)),shine=pow(saturate(dot(n,normalize(g.eye.xyz+g.sun.xyz))),24);
    float3 lit=base*(1-.55f*p.metal)*(sky*1.46f+float3(1,.9,.72)*light*1.9f)+mix(float3(.04),base,p.metal)*shine*2.4f;
    return float4(pow(saturate(lit),1/2.2f),1);
}
