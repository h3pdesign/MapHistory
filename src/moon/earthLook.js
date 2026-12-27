import * as T from 'three'
import {fetch,locate} from '../files.js'

/* The Earth as the history globe draws it, from the same pictures (src/atlasSurface.js): land cover, shaded relief,
   distance to the shore and depth of the sea. Here every square of the relief is a piece of the globe of its own. */
const TILE=1080,EDGE=2,FULL=TILE+2*EDGE
/** The air, worked out in one step (Schüler's short form of the Chapman function): how much of it lies along a line that
    leaves a point at height h, in radii of the Earth, with the given cosine to the upright. Straight up from the sea it is 1. */
export const airColour=`
  uniform vec3 eyeAt;uniform float eyeHigh,airy;
  uniform vec3 sunAt;uniform float truth;
  const float THIN=520.;
  float column(float h,float mu){
    float d=h*THIN,c=sqrt(1.5708*(THIN+d));
    if(mu>=0.)return c/(c*mu+1.)*exp(-d);
    float x=sqrt(max(0.,1.-mu*mu))*(THIN+d);
    return 2.*sqrt(1.5708*x)*exp(min(30.,THIN-x))-c/(1.-c*mu)*exp(-d);
  }
  vec3 scattered(float air){return (1.-exp(-air*vec3(.17,.36,.80)))*vec3(.80,.90,.98);}
  /** The air above a place by the height of the Sun there: blue by day, red at dusk, almost black at night. */
  vec3 dusk(float s){return mix(vec3(1.),mix(vec3(.022,.032,.062),mix(vec3(1.02,.66,.50),vec3(1.),smoothstep(.02,.30,s)),smoothstep(-.20,.07,s)),truth);}
  /** A colour on the ground seen through the air between it and the eye. */
  vec3 through(vec3 colour,vec3 n){
    vec3 way=normalize(eyeAt-n);float air=max(0.,column(0.,dot(n,way))-column(eyeHigh,dot(normalize(eyeAt),way)))*airy;
    return colour*exp(-air*vec3(.05,.09,.16))+scattered(air)*dusk(dot(n,sunAt));
  }`
/** Day and night on the ground. While truth is 0, it is day everywhere. From space the night is a little lighter, so that land can still be told from sea. */
export const lightOfDay=`
  float daylight(vec3 n){return mix(1.,smoothstep(-.12,.12,dot(n,sunAt)),truth);}
  vec3 sunny(vec3 n){float s=dot(n,sunAt);return mix(vec3(1.),mix(mix(vec3(.075,.095,.155),vec3(.17,.205,.29),smoothstep(.04,.4,eyeHigh)),mix(vec3(.90,.69,.56),vec3(1.),smoothstep(.0,.27,s)),smoothstep(-.12,.12,s)),truth);}`
export const noises=`
  float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float cube(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);}`
/** Colour of the open sea by its depth, and what the sky and the Sun add to water whose surface leans along bent. */
export const water=`
  vec3 openWater(float depth){return mix(vec3(.022,.075,.145),vec3(.10,.33,.40),smoothstep(.55,1.,depth));}
  vec3 shine(vec3 colour,vec3 n,vec3 bent,float wet){
    vec3 way=normalize(eyeAt-n),glint=normalize(way+sunAt);float up=max(dot(way,bent),0.),d=max(dot(bent,glint),0.);
    colour=mix(colour,vec3(.42,.58,.74),wet*.62*pow(1.-up,5.));
    return colour+vec3(1.,.93,.8)*(pow(d,220.)*.32+pow(d,14.)*.05)*wet*step(0.,dot(n,sunAt)+.05);
  }`
/** The clouds of one summer hour. From near their edges get finer than the picture. Around the launch site the sky is clear.
    rate: points of the picture of the whole Earth, 5400 wide, for one point on the screen. */
export const skyAbove=`
  uniform sampler2D cloudMap;uniform float cloudy;uniform vec4 clear;
  vec3 clouded(vec3 base,vec3 n,vec2 uv,float rate){
    float strength=cloudy*mix(1.,smoothstep(clear.w*.35,clear.w,distance(n,clear.xyz)),step(1e-6,clear.w));
    if(strength<=0.)return base;
    float level=max(0.,log2(rate*.76)),c=textureLod(cloudMap,uv,level).r;
    vec3 e=normalize(cross(vec3(0.,1.,0.),n)),t=sunAt-n*dot(sunAt,n);
    float shade=textureLod(cloudMap,uv+vec2(dot(t,e),dot(t,cross(n,e)))*vec2(.0016,.0032),level).r,puff=0.;
    if(c>.02&&level<1.5){
      float g=cube(n*330.)*.5+cube(n*900.)*.3+cube(n*2400.)*.2,fine=0.;
      if(rate<.12)fine+=(cube(n*6500.)-.5)*.5;
      if(rate<.04)fine+=(cube(n*17000.)-.5)*.35;
      puff=g-.5+fine*.6;c=clamp(c+puff*.85*smoothstep(0.,.3,c)*(1.-smoothstep(.75,1.,c)),0.,1.);
    }
    base*=1.-.42*smoothstep(.1,.8,shade)*(1.-c)*strength;
    return mix(base,vec3(.93,.95,.97)*(.80+.24*c+puff*.22)*(.80+.24*max(dot(n,sunAt),0.))*sunny(n),smoothstep(.04,.85,c)*.94*strength);
  }`
const shader=airColour+lightOfDay+noises+water+skyAbove+`
  uniform sampler2D lightMap;uniform float natural;
  uniform sampler2D cover,shadeMap,shoreMap,seaMap,tileMap;
  vec4 taps(vec2 f,out vec2 a,out vec2 b){
    vec2 g=1.-f,w0=g*g*g/6.,w1=2./3.-.5*f*f*(2.-f),w2=2./3.-.5*g*g*(2.-g),w3=f*f*f/6.;
    a=-.5+w1/(w0+w1);b=1.5+w3/(w2+w3);
    return vec4(w0+w1,w2+w3);
  }
  float smoothly(sampler2D map,vec2 q,vec2 size){
    q-=.5;vec2 base=floor(q),a,b;vec4 g=taps(q-base,a,b);
    a=(base+a)/size;b=(base+b)/size;
    return g.y*(g.x*texture2D(map,a).r+g.z*texture2D(map,vec2(b.x,a.y)).r)+g.w*(g.x*texture2D(map,vec2(a.x,b.y)).r+g.z*texture2D(map,b).r);
  }
  float smoothlyAt(sampler2D map,vec2 q,vec2 size,float lod){
    q-=.5;vec2 base=floor(q),a,b;vec4 g=taps(q-base,a,b);
    a=(base+a)/size;b=(base+b)/size;
    return g.y*(g.x*textureLod(map,a,lod).r+g.z*textureLod(map,vec2(b.x,a.y),lod).r)+g.w*(g.x*textureLod(map,vec2(a.x,b.y),lod).r+g.z*textureLod(map,b,lod).r);
  }
  vec3 earthColour(vec2 uv,vec3 n,float light,float shore,float rate){
    float relief=1.+(light*1.1-.6)*.88,shoreline=(shore-.5)*16./clamp(rate,.02,1.6),ocean=clamp(.5-shoreline,0.,1.);
    // Only the kind of ground that shows is worked out.
    vec3 seen=texture2D(cover,uv).rgb,land=vec3(0.),water=vec3(0.);
    vec2 step=vec2(length(dFdx(uv)*vec2(5400.,2700.)),length(dFdy(uv)*vec2(5400.,2700.)));float lod=clamp(log2(max(step.x,step.y)),0.,6.);
    if(ocean<1.){
      if(natural<1.)land=pow(seen,vec3(1.65))*vec3(.91,.90,.87);
      // In flights the land has the colours of a photograph.
if(natural>0.){
        // Fitted to the Sentinel-2 pictures around the launch sites (scripts/launchground.py), so that these end without an edge
        vec3 plain=mat3(.922,.765,.70,-.383,-.308,-.253,.061,.125,.11)*(seen*seen)+mat3(.212,.024,.053,-.252,-.239,-.192,-.02,-.133,-.072)*seen+vec3(.181,.378,.186);
        land=mix(land,mix(plain,vec3(.86,.89,.92),smoothstep(.93,.985,min(seen.r,min(seen.g,seen.b)))),natural);
      }
      land=mix(land,vec3(.83,.865,.885),smoothstep(-60.,-61.,uv.y*180.-90.));
    }
    if(ocean>0.){
      float depth=smoothlyAt(seaMap,uv*vec2(3600.,1800.),vec2(3600.,1800.),max(0.,lod-.58)),under=1.+smoothlyAt(shadeMap,uv*vec2(5400.,2700.),vec2(5400.,2700.),lod)*1.1-.6;
      water=mix(vec3(.045,.20,.25),vec3(.22,.55,.57),mix(.3,.78,depth))*mix(1.,under,.4);
      water*=1.+.10*(1.-smoothstep(0.,min(7.,7.5/clamp(rate,.02,1.6)),-shoreline));
      water=mix(water,openWater(depth)*mix(1.,under,.15),natural);
    }
    vec3 base=mix(land,water,ocean);
    base*=1.-.2*(1.-.7*natural)*(1.-smoothstep(0.,1.6,abs(shoreline)));
    base*=mix(mix(relief,1.,natural*.35),1.,ocean);
    if(natural>0.){
      base=mix(base,shine(base,n,n,ocean),natural);
      base*=mix(1.,mix(.72+.36*max(dot(n,sunAt),0.),1.,truth),natural);
      float day=daylight(n);
      base*=sunny(n);
      if(day<1.){float l=texture2D(lightMap,uv).r;base+=vec3(1.,.70,.36)*l*(.45+.9*l)*(1.-day)*(1.-ocean);}
    }
    base=clouded(base,n,uv,max(1e-4,max(length(dFdx(n)),length(dFdy(n)))*859.4));
    return base;
  }`
/** Where the eye is and how the Earth looks: natural colours, clouds and how thick the air is.
    truth is 1 where the Sun stands as it did at that time, and 0 where it is day everywhere. clear: a place without clouds and how far around it. Shared by all that is drawn of it. */
export const makeSight=()=>({eyeAt:{value:new T.Vector3(0,0,3)},eyeHigh:{value:2},airy:{value:.3},natural:{value:0},cloudy:{value:0},clear:{value:new T.Vector4()},sunAt:{value:new T.Vector3(0,0,1)},truth:{value:0}})
/** The sky seen from inside, and the thin blue rim seen from space. */
export const airShell=(sight,time={value:0})=>new T.ShaderMaterial({uniforms:{...sight,time},transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
  vertexShader:`#include <common>
    #include <logdepthbuf_pars_vertex>
    varying vec3 at;void main(){at=normalize(position);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
    #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`#include <common>
    #include <logdepthbuf_pars_fragment>
    varying vec3 at;uniform float time;${airColour}${lightOfDay}${noises}
    /** A layer of clouds above the eye, high in radii of the Earth, with puffs of the given size. */
    float layer(vec3 way,float mu,float high,float size,float few,vec3 stretch,float fine){
      float h=max(1e-7,high-eyeHigh),far=(sqrt(mu*mu+2.*h)-mu),seen=exp(-far*few*62.)*smoothstep(0.,.3*high,h);
      if(seen<.02)return 0.;
      vec3 p=(eyeAt+way*far)*stretch/size+time*.012;
      float f=cube(p)*.5+cube(p*2.3+4.1)*.27+cube(p*5.1+1.7)*.15+.04;
      if(fine>0.&&f>few-.05)f+=(cube(p*11.+8.3)-.5)*.08;
      return smoothstep(few,few+.24,f)*seen;
    }
    void main(){
      #include <logdepthbuf_fragment>
      vec3 way=normalize(normalize(at)*1.035-eyeAt),up=normalize(eyeAt);float mu=dot(up,way),toward=max(dot(way,sunAt),0.);
      // Where the line of sight comes nearest to the ground, that air shows most.
      vec3 low=normalize(eyeAt+way*max(0.,-dot(eyeAt,way)));float s=dot(low,sunAt),flatly=exp(-max(mu,0.)*5.);
      vec3 sky=scattered(max(0.,column(eyeHigh,mu))*mix(1.,.55,smoothstep(.02,.4,eyeHigh)))*dusk(s);
      if(truth>0.){
        float thick=exp(-eyeHigh*90.),even=exp(-pow((s+.01)/.13,2.));
        sky+=truth*(vec3(1.,.42,.13)*even*flatly*(.10+.55*pow(toward,4.))*thick);
        // The Sun and its glow
        sky+=truth*vec3(1.,.86,.62)*(smoothstep(.99992,.99997,toward)*1.4+pow(toward,900.)*.5+pow(toward,60.)*.12*thick)*smoothstep(-.03,.01,dot(up,sunAt)+eyeHigh);
      }
      if(eyeHigh<.0016&&mu>.004){
        float puffs=layer(way,mu,.00032,.00030,.55,vec3(1.),1.),veil=layer(way,mu,.0014,.0011,.50,vec3(1.,3.2,1.6),0.)*.42;
        vec3 lit=vec3(.96,.97,.985)*mix(sunny(up),vec3(1.05,.62,.42),truth*.6*exp(-pow((s-.04)/.12,2.)));
        sky=mix(sky,lit,veil);sky=mix(sky,lit*(.86+.14*toward),puffs*.88);
      }
      gl_FragColor=vec4(sky,1.);
    }`})
/** The picture of the whole globe, or of one square with a map of its own. */
export function earthLook(world,map=null){
  const material=new T.ShaderMaterial({
    uniforms:{...world,tileMap:{value:map},middle:{value:new T.Vector3()}},
    vertexShader:`#include <common>
      #include <logdepthbuf_pars_vertex>
      uniform vec3 middle;varying vec3 at;varying vec2 spot;
      void main(){at=normalize(position+middle);spot=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`#include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 at;varying vec2 spot;${shader}
      void main(){
        #include <logdepthbuf_fragment>
        vec3 n=normalize(at);
        vec2 uv=vec2(atan(-n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5);
        ${map?`vec2 p=spot*${TILE}.+${EDGE}.,size=vec2(${FULL}.,${FULL*2}.);
        float rate=max(1e-4,max(length(dFdx(p)),length(dFdy(p)))),light=mix(smoothly(tileMap,p,size),texture2D(tileMap,p/size).r,smoothstep(.4,.8,rate)),shore=smoothly(tileMap,p+vec2(0.,${FULL}.),size);`
        :`vec2 q=spot*vec2(5400.,2700.);
        float rate=max(1e-4,max(length(dFdx(q)),length(dFdy(q)))),light=smoothly(shadeMap,q,vec2(5400.,2700.)),shore=smoothly(shoreMap,q,vec2(5400.,2700.));
        uv=spot;`}
        vec3 colour=earthColour(uv,n,light,shore,rate);
        gl_FragColor=vec4(through(colour,n),1.);
      }`
  })
  // A square is counted from the middle of its own mesh.
  material.userData={map,middle:material.uniforms.middle}
  return material
}
/** Loads the pictures of the whole Earth and the list of its squares. */
export async function earthTiles(renderer,sight){
  const loader=new T.TextureLoader()
  const load=async file=>Object.assign(await loader.loadAsync(locate('./earth/'+file+'.webp')),{wrapS:T.RepeatWrapping,anisotropy:Math.min(4,renderer.capabilities.getMaxAnisotropy())})
  const [cover,shade,shore,sea,clouds,lights,index]=await Promise.all([...['cover','shade','shore','sea'].map(load),...['clouds','lights'].map(name=>loader.loadAsync(`./moon/${name}.webp`).then(t=>Object.assign(t,{wrapS:T.RepeatWrapping,format:T.RedFormat}))),fetch('./earth/index.json').then(r=>{if(!r.ok)throw Error('earth');return r.json()})])
  return {
    world:{cover:{value:cover},shadeMap:{value:shade},shoreMap:{value:shore},seaMap:{value:sea},cloudMap:{value:clouds},lightMap:{value:lights},...sight},
    levels:index.map(({size,west,north,tiles},k)=>({size,west,north,tiles,pixels:TILE,file:id=>`./earth/${k}-${id}.webp`}))
  }
}
