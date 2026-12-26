import * as T from 'three'
import {fetch,locate} from '../files.js'

/* The Earth as the history globe draws it, from the same pictures (src/atlasSurface.js): land cover, shaded relief,
   distance to the shore and depth of the sea. Here every square of the relief is a piece of the globe of its own. */
const TILE=1080,EDGE=2,FULL=TILE+2*EDGE
const shader=`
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
  vec3 earthColour(vec2 uv,float light,float shore,float rate){
    float relief=1.+(light*1.1-.6)*.88,shoreline=(shore-.5)*16./clamp(rate,.02,1.6),ocean=clamp(.5-shoreline,0.,1.);
    vec3 land=pow(texture2D(cover,uv).rgb,vec3(1.65))*vec3(.91,.90,.87);
    land=mix(land,vec3(.83,.865,.885),smoothstep(-60.,-61.,uv.y*180.-90.));
    float depth=smoothly(seaMap,uv*vec2(3600.,1800.),vec2(3600.,1800.)),under=1.+smoothly(shadeMap,uv*vec2(5400.,2700.),vec2(5400.,2700.))*1.1-.6;
    vec3 water=mix(vec3(.045,.20,.25),vec3(.22,.55,.57),mix(.3,.78,depth))*mix(1.,under,.4);
    water*=1.+.10*(1.-smoothstep(0.,min(7.,7.5/clamp(rate,.02,1.6)),-shoreline));
    vec3 base=mix(land,water,ocean);
    base*=1.-.2*(1.-smoothstep(0.,1.6,abs(shoreline)));
    return base*mix(relief,1.,ocean);
  }`
/** The picture of the whole globe, or of one square with a map of its own. */
export function earthLook(world,map=null){
  const material=new T.ShaderMaterial({
    uniforms:{...world,tileMap:{value:map},middle:{value:new T.Vector3()}},
    vertexShader:`#include <common>
      #include <logdepthbuf_pars_vertex>
      uniform vec3 middle;varying vec3 at,facing;varying vec2 spot;
      void main(){at=normalize(position+middle);spot=uv;facing=normalMatrix*at;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
      #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`#include <common>
      #include <logdepthbuf_pars_fragment>
      varying vec3 at,facing;varying vec2 spot;${shader}
      void main(){
        #include <logdepthbuf_fragment>
        vec3 n=normalize(at);
        vec2 uv=vec2(atan(-n.z,n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5);
        ${map?`vec2 p=spot*${TILE}.+${EDGE}.,size=vec2(${FULL}.,${FULL*2}.);
        float rate=max(1e-4,max(length(dFdx(p)),length(dFdy(p)))),light=mix(smoothly(tileMap,p,size),texture2D(tileMap,p/size).r,smoothstep(.4,.8,rate)),shore=smoothly(tileMap,p+vec2(0.,${FULL}.),size);`
        :`vec2 q=spot*vec2(5400.,2700.);
        float rate=max(1e-4,max(length(dFdx(q)),length(dFdy(q)))),light=smoothly(shadeMap,q,vec2(5400.,2700.)),shore=smoothly(shoreMap,q,vec2(5400.,2700.));
        uv=spot;`}
        vec3 colour=earthColour(uv,light,shore,rate);
        float edge=pow(1.-clamp(normalize(facing).z,0.,1.),3.);
        colour+=vec3(.23,.41,.42)*edge*.8;
        gl_FragColor=vec4(colour,1.);
      }`
  })
  // A square is counted from the middle of its own mesh.
  material.userData={map,middle:material.uniforms.middle}
  return material
}
/** Loads the pictures of the whole Earth and the list of its squares. */
export async function earthTiles(renderer){
  const loader=new T.TextureLoader()
  const load=async file=>Object.assign(await loader.loadAsync(locate('./earth/'+file+'.webp')),{wrapS:T.RepeatWrapping,anisotropy:Math.min(4,renderer.capabilities.getMaxAnisotropy())})
  const [cover,shade,shore,sea,index]=await Promise.all([...['cover','shade','shore','sea'].map(load),fetch('./earth/index.json').then(r=>{if(!r.ok)throw Error('earth');return r.json()})])
  return {
    world:{cover:{value:cover},shadeMap:{value:shade},shoreMap:{value:shore},seaMap:{value:sea}},
    levels:index.map(({size,west,north,tiles},k)=>({size,west,north,tiles,pixels:TILE,file:id=>`./earth/${k}-${id}.webp`}))
  }
}
