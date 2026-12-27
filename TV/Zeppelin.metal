#include "Globes.h"
// The landscape, clouds and sky below and around an airship, and the ship herself. Port of src/zeppelins/ground.js, keep the two in step.
// Lengths are kilometres. The point of the globe in the middle of the view lies at 0,0,0, x points east, y up and z south.
namespace luna {
struct Earth {
    float4 basis[3];   // turns a direction of the view into one of the globe
    float4 eye;        // w: reach of the haze
    float4 sun;        // w: 1 by day, 0 by night
    float4 ship;       // place on the ground and heading of her shadow
    float4 size;       // half length and half width of the shadow, clouds on, how fine they are
    float4 sky;        // w: height of the clouds
    float4 near;       // w: how much of the globe the round piece covers
    float4 rim;        // how thin the air is, dip of the horizon, 1 with the pack ice of spring
    float4 lamp,above,below;
    float4 empty[3];
};
constant float R=6371,RISE=2.6;
constant int tileSlots=20;
constant float side=1080,full=1084;
constexpr sampler round_(filter::linear,s_address::repeat,t_address::clamp_to_edge);
constexpr sampler fine(filter::linear,mip_filter::linear,s_address::repeat,t_address::clamp_to_edge,max_anisotropy(8));
constexpr sampler tight(filter::linear,address::clamp_to_edge);

static float hash(float3 p) {p=fract(p*float3(.1031f,.1030f,.0973f));p+=dot(p,p.yxz+33.33f);return fract((p.x+p.y)*p.z);}
static float grain(float3 p) {
    float3 i=floor(p),f=fract(p);
    f=f*f*(3-2*f);
    return mix(mix(mix(hash(i),hash(i+float3(1,0,0)),f.x),mix(hash(i+float3(0,1,0)),hash(i+float3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+float3(0,0,1)),hash(i+float3(1,0,1)),f.x),mix(hash(i+float3(0,1,1)),hash(i+1),f.x),f.y),f.z);
}
static float puffs(float3 p) {float a=0,w=.52f;for(int i=0;i<4;i++) {a+=w*grain(p);p=p*2.17f+7.3f;w*=.5f;}return a;}

static float4 taps(float2 f,thread float2 &a,thread float2 &b) {
    float2 g=1-f,w0=g*g*g/6,w1=2.f/3-.5f*f*f*(2-f),w2=2.f/3-.5f*g*g*(2-g),w3=f*f*f/6;
    a=-.5f+w1/(w0+w1);b=1.5f+w3/(w2+w3);
    return float4(w0+w1,w2+w3);
}
static float4 smoothMap(texture2d<float> map,float2 p) {
    float2 size=float2(map.get_width(),map.get_height()),q=p*size-.5f,base=floor(q),a,b;
    float4 g=taps(q-base,a,b);
    a=(base+a)/size;b=(base+b)/size;
    #define TAP(x,y) map.sample(round_,float2(x,y),level(0))
    return g.y*(g.x*TAP(a.x,a.y)+g.z*TAP(b.x,a.y))+g.w*(g.x*TAP(a.x,b.y)+g.z*TAP(b.x,b.y));
    #undef TAP
}
static float smoothTile(texture2d_array<float> atlas,float2 at,uint slot,float below) {
    float2 q=at-.5f,base=floor(q),a,b,size=float2(full,full*2);
    float4 g=taps(q-base,a,b);
    base.y+=below;
    a=(base+a)/size;b=(base+b)/size;
    #define TAP(x,y) atlas.sample(tight,float2(x,y),slot,level(0)).r
    return g.y*(g.x*TAP(a.x,a.y)+g.z*TAP(b.x,a.y))+g.w*(g.x*TAP(a.x,b.y)+g.z*TAP(b.x,b.y));
    #undef TAP
}
/// The pictures lie with north above, so v runs from north to south.
static float2 onMap(float3 d) {return float2(atan2(-d.z,d.x)/(2*M_PI_F)+.5f,.5f-asin(clamp(d.y,-1.f,1.f))/M_PI_F);}
static float3 turned(float3 n,constant Earth &w) {return w.basis[0].xyz*n.x+w.basis[1].xyz*n.y+w.basis[2].xyz*n.z;}

struct Land {
    float4 position [[position]];
    float3 local,dir;
};
/// The angle from the middle and the direction of a point of the round piece.
static float reach(float2 spot,constant Earth &w) {return spot.x*spot.x*(.35f+.65f*spot.x)*w.near.w;}
static float3 far_(float2 spot,constant Earth &w) {float c=reach(spot,w);return float3(sin(c)*cos(spot.y),cos(c),sin(c)*sin(spot.y));}

vertex Land land(uint id [[vertex_id]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],const device float2 *spots [[buffer(2)]],constant Earth &w [[buffer(7)]],texture2d<float> heights [[texture(0)]]) {
    float2 spot=spots[id];
    float3 n=far_(spot,w);
    Land o;
    o.dir=turned(n,w);
    float h=smoothMap(heights,onMap(o.dir)).r*8.16f*RISE,half_=sin(reach(spot,w)*.5f);
    // Written this way the height near the middle keeps its digits.
    o.local=float3(n.x*(R+h),-2*half_*half_*R+h*n.y,n.z*(R+h));
    o.position=lens((m.place*float4(o.local,1)).xyz,s);
    return o;
}
vertex Land roof(uint id [[vertex_id]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],const device float2 *spots [[buffer(2)]],constant Earth &w [[buffer(7)]]) {
    float2 spot=spots[id];
    float3 n=far_(spot,w);
    Land o;
    o.dir=turned(n,w);
    float h=w.sky.w,half_=sin(reach(spot,w)*.5f);
    o.local=float3(n.x*(R+h),-2*half_*half_*R+h*n.y,n.z*(R+h));
    o.position=lens((m.place*float4(o.local,1)).xyz,s);
    return o;
}
/// The air between the eye and the ground.
static float3 hazed(float3 c,float3 at,constant Earth &w) {
    float k=distance(w.eye.xyz,at)/w.eye.w;
    return mix(c,mix(w.near.rgb,w.sky.rgb,smoothstep(.4f,1.6f,k)),1-exp(-k*k*1.1f));
}
static float3 lit(float3 c,float day) {
    float g=dot(c,float3(.3f,.6f,.1f));
    return mix(mix(float3(g),c,.45f)*float3(.36f,.46f,.66f)+float3(.012f,.02f,.045f),c,day);
}

// From 1 in the gap between two floes to 0 on them
static float floes(float2 at,float soft) {
    float2 i=floor(at);
    float a=9,b=9;
    for(int x=-1;x<2;x++)for(int y=-1;y<2;y++) {
        float2 c=i+float2(x,y);
        float d=length(c+float2(hash(float3(c,1)),hash(float3(c,7)))-at);
        if(d<a) {b=a;a=d;} else b=min(b,d);
    }
    return 1-smoothstep(.02f,.05f+soft,b-a);
}
fragment float4 soil(Land in [[stage_in]],constant Earth &w [[buffer(7)]],constant float4 *spots [[buffer(8)]],texture2d<float> cover [[texture(1)]],texture2d<float> shadeMap [[texture(2)]],
                     texture2d<float> shoreMap [[texture(3)]],texture2d<float> seaMap [[texture(4)]],texture2d_array<float> atlas [[texture(5)]]) {
    float3 n=normalize(in.dir),sun=w.sun.xyz,eye=w.eye.xyz;
    float day=w.sun.w,ice=w.rim.z;
    float2 uv=onMap(n),p=float2(uv.x*360-180,90-uv.y*180);
    // Degrees per pixel on the screen
    float step_=sqrt(length(dfdx(in.local))*length(dfdy(in.local)))/111.2f;
    // The sharpest tile here and the next one below it, which shows until the first has faded in.
    float4 best=float4(0,0,1e3f,1),under=best;
    int slot=-1,lower=-1;
    for(int i=0;i<tileSlots;i++) {
        float4 s=spots[i];
        if(s.z<=0 || s.z/side<=step_*.45f || p.x<s.x || p.x>=s.x+s.z || p.y>s.y || p.y<=s.y-s.z)continue;
        if(s.z<best.z) {under=best;lower=slot;best=s;slot=i;}
        else if(s.z<under.z) {under=s;lower=i;}
    }
    // The four coarse pictures jump at the date line, so their steps are given.
    float2 dx=dfdx(uv),dy=dfdy(uv);
    dx.x-=floor(dx.x+.5f);dy.x-=floor(dy.x+.5f);
    float cell=360.f/5400,shade,coast;
    float overview=shadeMap.sample(fine,uv,gradient2d(dx,dy)).r;
    if(step_<cell*.6f) {shade=smoothMap(shadeMap,uv).r;coast=smoothMap(shoreMap,uv).r;}
    else {shade=overview;coast=shoreMap.sample(fine,uv,gradient2d(dx,dy)).r;}
    // Kilometres to the shore, the same for all pictures.
    float away=(coast-.5f)*16*cell;
    if(lower>=0 && best.w<1) {
        float c=under.z/side;
        float2 at=float2(p.x-under.x,under.y-p.y)/c+2;
        shade=mix(shade,smoothTile(atlas,at,uint(lower),0),under.w);
        away=mix(away,(smoothTile(atlas,at,uint(lower),full)-.5f)*16*c,under.w);
        cell=c;
    }
    if(slot>=0) {
        float c=best.z/side;
        float2 at=float2(p.x-best.x,best.y-p.y)/c+2;
        shade=mix(shade,smoothTile(atlas,at,uint(slot),0),best.w);
        away=mix(away,(smoothTile(atlas,at,uint(slot),full)-.5f)*16*c,best.w);
        cell=c;
    }
    float shoreline=away/step_,ocean=clamp(.5f-shoreline,0.f,1.f),off=-away*111.2f;
    // Only the kind of ground that shows is worked out.
    float3 land=0,water=0;
    float km=step_*111.2f;
    float3 q=n*R;
    if(ocean<1) {
        land=pow(max(smoothMap(cover,uv).rgb,0.f),float3(1.6f));
        // Quieter than on the map, like a photograph from the air
        float grey=dot(land,float3(.3f,.6f,.1f)),green=smoothstep(0.f,.05f,land.g-land.r);
        land=mix(float3(grey),land,.62f)*float3(.89f,.90f,.79f);
        // Invented fields and woods, finer than the pictures show
        if(km<4) {
            float a=grain(q/9),b=grain(q/2.3f),open=1-smoothstep(.62f,.8f,grey);
            float woods=((a-.5f)*.5f*(1-smoothstep(1.5f,4.f,km))+(b-.5f)*.55f*(1-smoothstep(.35f,1.1f,km)))*open;
            if(km<.35f)woods+=(grain(q/.55f)-.5f)*.35f*(1-smoothstep(.1f,.35f,km))*open;
            land*=1+woods*.34f;
        }
        // Fields where the land is green and mild, and woods with clear edges. Like the ship they are drawn too large.
        float mild=smoothstep(.10f,.2f,grey)*(1-smoothstep(.72f,.85f,grey))*green*(1-smoothstep(56.f,62.f,abs(p.y)))*smoothstep(22.f,32.f,abs(p.y));
        if(km<1.6f && mild>.01f) {
            float2 at=float2(p.x*cos(floor(p.y)*.0174533f),p.y)*111.2f;
            at+=.5f*sin(at.yx*.42f);
            float2 big=floor(at/7.6f);
            float turn=hash(float3(big,3))*3.14f;
            float2 f=float2x2(float2(cos(turn),sin(turn)),float2(-sin(turn),cos(turn)))*at/float2(2.5f,1.35f),id=floor(f),in1=abs(fract(f)-.5f);
            float h=hash(float3(id,big.x)),see=mild*(1-smoothstep(.4f,1.6f,km));
            float3 crop=h<.3f ? float3(1.2f,1.1f,.88f):h<.55f ? float3(.86f,1.02f,.80f):h<.8f ? float3(1.1f,1.1f,.92f):float3(1.12f,.96f,.88f);
            land*=mix(float3(1),crop,see*.65f);
            land*=1-.22f*see*smoothstep(.5f-min(.4f,.03f+km*.5f),.5f,max(in1.x,in1.y))*(1-smoothstep(.2f,.7f,km));
        }
        if(km<3 && green>.01f) {
            float b=grain(q/7.3f+11)*.5f+grain(q/2.6f)*.32f+grain(q/.8f)*.18f,edge=max(.01f,km*.035f);
            land=mix(land,land*float3(.50f,.60f,.52f),smoothstep(.55f-edge,.55f+edge,b)*.8f*(1-smoothstep(1.2f,3.f,km))*(1-smoothstep(.72f,.85f,grey))*green);
        }
        if(ice>0)land=mix(land,float3(.66f,.71f,.75f),.72f*smoothstep(60.f,63.f,p.y));
        land*=clamp(1+(shade*1.1f-.6f)*1.45f,.3f,1.75f);
    }
    if(ocean>0) {
        float deep=smoothMap(seaMap,uv).r,floorLight=1+(overview*1.1f-.6f)*.6f;
        water=mix(float3(.035f,.145f,.21f),float3(.17f,.45f,.50f),smoothstep(.25f,.95f,deep)*.8f);
        water=mix(water,float3(.27f,.58f,.58f),.55f*exp(-max(0.f,off)/max(3.f,cell*150)))*mix(1.f,floorLight,.35f);
    }
    float3 toEye=normalize(eye-in.local),up=normalize(in.local+float3(0,R,0));
    float ripple=km<1.2f ? (grain(q/1.1f+float3(0,day,0))-.5f)*(1-smoothstep(.3f,1.2f,km)):0;
    water*=1+ripple*.18f;
    float3 wave=normalize(up+float3(ripple,0,ripple)*.08f);
    water+=float3(1,.9f,.68f)*pow(max(dot(reflect(-sun,wave),toEye),0.f),60.f)*.4f*day*(1-smoothstep(200.f,1500.f,eye.y));
    water+=mix(float3(.1f,.16f,.28f),float3(.35f,.45f,.5f),day)*pow(1-max(dot(up,toEye),0.f),4.f)*.5f;
    // Pack ice of spring in floes. Its edge is a rough curve: far north beside Svalbard, far south towards the Bering Strait.
    if(ice>0 && ocean>0 && p.y>60) {
        float edge=72-8.5f*cos((p.x+170)*.0174533f),pack=smoothstep(-.5f,.5f,p.y-edge+(grain(q/55)-.5f)*3);
        float2 at=q.xz+float2(grain(q/4),grain(q/4+9))*2;
        float open=smoothstep(.42f,.72f,grain(q/47+3)),crack=max(floes(at/26,km/26)*(.25f+.75f*open),floes(at/8,km/8)*(.15f+.6f*open)*(1-smoothstep(.8f,2.4f,km)));
        water=mix(water,float3(.62f,.70f,.76f)*(.86f+.28f*grain(q/5)*(1-smoothstep(1.5f,5.f,km))+.1f*grain(q/40)),pack*(1-.8f*crack));
    }
    float3 c=mix(land,water,ocean);
    float rim=1-smoothstep(0.f,1.5f,abs(shoreline));
    c=mix(c,float3(.93f,.9f,.78f),rim*.28f*(1-smoothstep(1.f,4.f,km)));
    // Shadows of the clouds and of the ship
    if(w.size.z>0)c*=1-.34f*smoothstep(.54f,.7f,puffs(n*w.size.w+sun*.16f))*w.size.z*day;
    if(w.size.x>0) {
        float2 rel=in.local.xz-w.ship.xy,turn=float2(dot(rel,w.ship.zw),dot(rel,float2(-w.ship.w,w.ship.z)))/w.size.xy;
        c*=1-.5f*(1-smoothstep(.55f,1.15f,length(turn)))*mix(.35f,1.f,day);
    }
    c*=mix(float3(1),mix(mix(float3(1.18f,.86f,.62f),float3(1.06f,.95f,.93f),ice),float3(1.05f,1.02f,.97f),smoothstep(0.f,.45f,sun.y)),day);
    return float4(hazed(lit(c,day),in.local,w),1);
}
fragment float4 veil(Land in [[stage_in]],constant Earth &w [[buffer(7)]]) {
    float3 n=normalize(in.dir),sun=w.sun.xyz;
    float a=puffs(n*w.size.w),far=distance(w.eye.xyz,in.local),day=w.sun.w;
    // Close to the ship the clouds get finer edges.
    if(a>.5f && far<160)a+=((grain(n*w.size.w*23)-.5f)*.075f+(grain(n*w.size.w*51)-.5f)*.045f*(1-smoothstep(25.f,70.f,far)))*(1-smoothstep(70.f,160.f,far));
    float thick=smoothstep(.55f,.72f,a)*w.size.z;
    if(thick<.01f) discard_fragment();
    float b=puffs(n*w.size.w+sun*.09f),light=clamp(.93f+(a-b)*2.6f,.68f,1.12f);
    // No cloud right in front of the eye
    thick*=smoothstep(w.sky.w,w.sky.w*3,far);
    float3 c=float3(.96f,.97f,.99f)*light*mix(float3(1),mix(float3(1.1f,.8f,.62f),float3(1),smoothstep(0.f,.4f,sun.y)),day);
    return float4(hazed(lit(c,day),in.local,w),thick*.82f);
}

/// The whole Earth of the Moon section, seen from far away. Port of src/moon/earthLook.js.
fragment float4 world(Out in [[stage_in]],constant Item &m [[buffer(1)]],constant float4 *spots [[buffer(8)]],texture2d<float> cover [[texture(1)]],texture2d<float> shadeMap [[texture(2)]],
                      texture2d<float> shoreMap [[texture(3)]],texture2d<float> seaMap [[texture(4)]],texture2d_array<float> atlas [[texture(5)]]) {
    float3 n=normalize(in.at);
    float2 uv=onMap(n),p=float2(uv.x*360-180,90-uv.y*180);
    // Degrees per pixel on the screen
    float step_=max(1e-7f,max(length(dfdx(n)),length(dfdy(n)))*57.29578f);
    float4 best=float4(0,0,1e3f,1),under=best;
    int slot=-1,lower=-1;
    for(int i=0;i<tileSlots;i++) {
        float4 s=spots[i];
        if(s.z<=0 || s.z/side<=step_*.45f || p.x<s.x || p.x>=s.x+s.z || p.y>s.y || p.y<=s.y-s.z)continue;
        if(s.z<best.z) {under=best;lower=slot;best=s;slot=i;}
        else if(s.z<under.z) {under=s;lower=i;}
    }
    float2 dx=dfdx(uv),dy=dfdy(uv);
    dx.x-=floor(dx.x+.5f);dy.x-=floor(dy.x+.5f);
    float cell=360.f/5400,light,coast,overview=smoothMap(shadeMap,uv).r;
    if(step_<cell*.6f) {light=overview;coast=smoothMap(shoreMap,uv).r;}
    else {light=shadeMap.sample(fine,uv,gradient2d(dx,dy)).r;coast=shoreMap.sample(fine,uv,gradient2d(dx,dy)).r;}
    // Degrees to the shore, the same for all pictures.
    float away=(coast-.5f)*16*cell;
    for(int k=0;k<2;k++) {
        int i=k==0 ? lower:slot;
        float4 s=k==0 ? under:best;
        if(i<0 || (k==0 && best.w>=1))continue;
        float c=s.z/side;
        float2 at=float2(p.x-s.x,s.y-p.y)/c+2;
        light=mix(light,smoothTile(atlas,at,uint(i),0),s.w);
        away=mix(away,(smoothTile(atlas,at,uint(i),full)-.5f)*16*c,s.w);
        cell=c;
    }
    float shoreline=away/cell/clamp(step_/cell,.02f,1.6f),ocean=clamp(.5f-shoreline,0.f,1.f),relief=1+(light*1.1f-.6f)*.88f;
    float3 land=pow(max(cover.sample(fine,uv,gradient2d(dx,dy)).rgb,0.f),float3(1.65f))*float3(.91f,.90f,.87f);
    land=mix(land,float3(.83f,.865f,.885f),smoothstep(60.f,61.f,-p.y));
    float deep=smoothMap(seaMap,uv).r,floorLight=1+overview*1.1f-.6f;
    float3 water=mix(float3(.045f,.20f,.25f),float3(.22f,.55f,.57f),mix(.3f,.78f,deep))*mix(1.f,floorLight,.4f);
    water*=1+.10f*(1-smoothstep(0.f,min(7.f,7.5f/clamp(step_/cell,.02f,1.6f)),-shoreline));
    float3 c=mix(land,water,ocean);
    c*=1-.2f*(1-smoothstep(0.f,1.6f,abs(shoreline)));
    c*=mix(relief,1.f,ocean);
    float3 facing=normalize((m.place*float4(n,0)).xyz);
    return float4(saturate(c+float3(.23f,.41f,.42f)*pow(1-saturate(facing.z),3.f)*.8f),1);
}

struct Air {float4 position [[position]];float2 at;};
vertex Air dome(uint id [[vertex_id]]) {
    float2 p=float2(id==1 ? 3:-1,id==2 ? 3:-1);
    return {float4(p,0,1),p};
}
fragment float4 heaven(Air in [[stage_in]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],constant Earth &w [[buffer(7)]]) {
    float3 v=float3(in.at.x/s.first.w,in.at.y/s.second.x,-1);
    float3x3 view=float3x3(m.place[0].xyz,m.place[1].xyz,m.place[2].xyz);
    float3 d=normalize(v*view),sun=w.sun.xyz;
    float day=w.sun.w,thin=w.rim.x,e=asin(clamp(d.y,-1.f,1.f))+w.rim.y;
    float3 high=mix(mix(float3(.02f,.03f,.08f),float3(.20f,.42f,.72f),day),float3(.012f,.02f,.04f),thin);
    float3 c=mix(w.sky.rgb,high,1-exp(-max(e,0.f)*mix(5.5f,48.f,thin)));
    float k=max(dot(d,sun),0.f);
    c+=float3(1,.8f,.5f)*(pow(k,900.f)*1.2f+pow(k,18.f)*.16f)*day;
    float3 cell=floor(d*190),f=fract(d*190)-.5f;
    float star=step(.9965f,hash(cell+7));
    c+=star*smoothstep(.32f,0.f,length(f))*max(1-day,thin)*smoothstep(.02f,.2f,e)*(.35f+.65f*hash(cell));
    return float4(c,1);
}

/// The ship: rough paint in the light of the scene, with her covering where she has one.
fragment float4 coat(Out in [[stage_in]],constant Scene &s [[buffer(0)]],constant Item &m [[buffer(1)]],constant Earth &w [[buffer(7)]],texture2d<float> skin [[texture(0)]]) {
    float3 albedo=in.colour.rgb;
    if(m.head.z>0)albedo*=skin.sample(fine,float2(in.uv.x,1-in.uv.y)).rgb;
    float3 n=normalize(in.normal),v=normalize(-in.eye),l=normalize(s.sun.xyz),h=normalize(l+v);
    if(dot(n,v)<0)n=normalize(n-2*dot(n,v)*v);
    float rough=max(.3f,m.a.x),nl=saturate(dot(n,l)),nv=saturate(dot(n,v)),nh=saturate(dot(n,h)),vh=saturate(dot(v,h)),a=rough*rough,a2=a*a;
    float d=nh*nh*(a2-1)+1,D=a2/(M_PI_F*d*d),V=.5f/max(nl*sqrt(a2+(1-a2)*nv*nv)+nv*sqrt(a2+(1-a2)*nl*nl),1e-6f);
    float F=.04f+.96f*pow(1-vh,5.f);
    float3 diffuse=albedo/M_PI_F,sky=mix(w.below.rgb,w.above.rgb,.5f*dot(n,normalize(s.up.xyz))+.5f);
    return shown(sky*diffuse+nl*w.lamp.rgb*(diffuse+F*V*D),1);
}
}
