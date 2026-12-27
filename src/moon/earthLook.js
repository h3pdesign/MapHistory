import * as T from 'three'
import {fetch,locate} from '../files.js'

/* The Earth as the history globe draws it, from the same pictures (src/atlasSurface.js): land cover, shaded relief,
   distance to the shore and depth of the sea. Here every square of the relief is a piece of the globe of its own. */
const TILE=1080,EDGE=2,FULL=TILE+2*EDGE
/** The air, worked out in one step (Schüler's short form of the Chapman function): how much of it lies along a line that
    leaves a point at height h, in radii of the Earth, with the given cosine to the upright. Straight up from the sea it is 1. */
export const airColour=`
  uniform vec3 eyeAt;uniform float eyeHigh,airy;
  const float THIN=520.;
  float column(float h,float mu){
    float d=h*THIN,c=sqrt(1.5708*(THIN+d));
    if(mu>=0.)return c/(c*mu+1.)*exp(-d);
    float x=sqrt(max(0.,1.-mu*mu))*(THIN+d);
    return 2.*sqrt(1.5708*x)*exp(min(30.,THIN-x))-c/(1.-c*mu)*exp(-d);
  }
  vec3 scattered(float air){return (1.-exp(-air*vec3(.17,.36,.80)))*vec3(.80,.90,.98);}
  /** A colour on the ground seen through the air between it and the eye. */
  vec3 through(vec3 colour,vec3 n){
    vec3 way=normalize(eyeAt-n);float air=max(0.,column(0.,dot(n,way))-column(eyeHigh,dot(normalize(eyeAt),way)))*airy;
    return colour*exp(-air*vec3(.05,.09,.16))+scattered(air);
  }`
const shader=airColour+`
  uniform sampler2D cloudMap;uniform float natural,cloudy;uniform vec3 sunAt;
  float hash3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float cube(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+1.),f.x),f.y),f.z);}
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
      // In flights the land has the quieter colours of a photograph.
      if(natural>0.){vec3 plain=pow(seen,vec3(1.9));plain=mix(vec3(dot(plain,vec3(.3,.6,.1))),plain,.62)*vec3(.94,.88,.80);land=mix(land,plain,natural);}
      land=mix(land,vec3(.83,.865,.885),smoothstep(-60.,-61.,uv.y*180.-90.));
    }
    if(ocean>0.){
      float depth=smoothlyAt(seaMap,uv*vec2(3600.,1800.),vec2(3600.,1800.),max(0.,lod-.58)),under=1.+smoothlyAt(shadeMap,uv*vec2(5400.,2700.),vec2(5400.,2700.),lod)*1.1-.6;
      water=mix(vec3(.045,.20,.25),vec3(.22,.55,.57),mix(.3,.78,depth))*mix(1.,under,.4);
      water*=1.+.10*(1.-smoothstep(0.,min(7.,7.5/clamp(rate,.02,1.6)),-shoreline));
      water=mix(water,mix(vec3(.022,.075,.145),vec3(.10,.33,.40),smoothstep(.55,1.,depth))*mix(1.,under,.15),natural);
    }
    vec3 base=mix(land,water,ocean);
    base*=1.-.2*(1.-.7*natural)*(1.-smoothstep(0.,1.6,abs(shoreline)));
    base*=mix(relief,1.,ocean);
    if(natural>0.){
      vec3 way=normalize(eyeAt-n),glint=normalize(way+sunAt);
      base+=vec3(1.,.93,.8)*(pow(max(dot(n,glint),0.),220.)*.32+pow(max(dot(n,glint),0.),24.)*.07)*ocean*natural;
      base*=mix(1.,.72+.36*max(dot(n,sunAt),0.),natural);
    }
    if(cloudy>0.){
      // Clouds of one summer hour. From near their edges get finer than the picture.
      float level=max(0.,log2(rate*.38)),c=textureLod(cloudMap,uv,level).r;
      vec3 e=normalize(cross(vec3(0.,1.,0.),n)),t=sunAt-n*dot(sunAt,n);
      float shade=textureLod(cloudMap,uv+vec2(dot(t,e),dot(t,cross(n,e)))*vec2(.0016,.0032),level).r;
      if(c>.02&&level<.5){float g=cube(n*330.)*.6+cube(n*900.)*.4;c=clamp(c+(g-.5)*.75*smoothstep(0.,.3,c)*(1.-smoothstep(.75,1.,c)),0.,1.);}
      base*=1.-.42*smoothstep(.1,.8,shade)*(1.-c)*cloudy;
      base=mix(base,vec3(.93,.95,.97)*(.80+.24*c)*(.80+.24*max(dot(n,sunAt),0.)),smoothstep(.04,.85,c)*.94*cloudy);
    }
    return base;
  }`
/** Where the eye is and how the Earth looks: natural colours, clouds and how thick the air is. Shared by all that is drawn of it. */
export const makeSight=()=>({eyeAt:{value:new T.Vector3(0,0,3)},eyeHigh:{value:2},airy:{value:.3},natural:{value:0},cloudy:{value:0},sunAt:{value:new T.Vector3(0,0,1)}})
/** The sky seen from inside, and the thin blue rim seen from space. */
export const airShell=sight=>new T.ShaderMaterial({uniforms:sight,transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,
  vertexShader:`#include <common>
    #include <logdepthbuf_pars_vertex>
    varying vec3 at;void main(){at=normalize(position);vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
    #include <logdepthbuf_vertex>
    }`,
  fragmentShader:`#include <common>
    #include <logdepthbuf_pars_fragment>
    varying vec3 at;${airColour}
    void main(){
      #include <logdepthbuf_fragment>
      vec3 way=normalize(normalize(at)*1.035-eyeAt);float mu=dot(normalize(eyeAt),way);
      gl_FragColor=vec4(scattered(max(0.,column(eyeHigh,mu))*mix(1.,.55,smoothstep(.02,.4,eyeHigh))),1.);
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
  const [cover,shade,shore,sea,clouds,index]=await Promise.all([...['cover','shade','shore','sea'].map(load),loader.loadAsync('./moon/clouds.webp').then(t=>Object.assign(t,{wrapS:T.RepeatWrapping})),fetch('./earth/index.json').then(r=>{if(!r.ok)throw Error('earth');return r.json()})])
  return {
    world:{cover:{value:cover},shadeMap:{value:shade},shoreMap:{value:shore},seaMap:{value:sea},cloudMap:{value:clouds},...sight},
    levels:index.map(({size,west,north,tiles},k)=>({size,west,north,tiles,pixels:TILE,file:id=>`./earth/${k}-${id}.webp`}))
  }
}
