import * as T from 'three'

// Light, sky, haze and waves of a sea scene. Ships, water, sky and smoke read the same uniforms.
const rad=Math.PI/180
const lerp=(a,b,k)=>a+(b-a)*k

// Sun height in degrees, then the colours of the zenith, the horizon and the sun. Deep below the horizon it is the moon that shines.
export const hours=[[-16,[.03,.05,.095],[.075,.1,.145],[.4,.47,.58]],[-9,[.10,.13,.16],[.27,.31,.33],[.36,.39,.46]],[0,[.13,.21,.36],[.62,.34,.22],[1.7,.72,.3]],[7,[.19,.34,.57],[.74,.6,.47],[2.4,1.55,.9]],
  [25,[.13,.31,.6],[.66,.77,.86],[2.7,2.3,1.85]],[45,[.10,.28,.6],[.6,.74,.86],[2.9,2.65,2.3]]]

/** Values between the keyframes [phase, ...numbers]. */
export function keyed(rows,t){
  let i=rows.findIndex(r=>r[0]>t)
  if(i<0)return rows.at(-1).slice(1)
  if(i===0)return rows[0].slice(1)
  const a=rows[i-1],b=rows[i],k=(t-a[0])/(b[0]-a[0])
  return a.slice(1).map((v,n)=>Array.isArray(v)?v.map((x,j)=>lerp(x,b[n+1][j],k)):lerp(v,b[n+1],k))
}

// Direction in degrees off the main swell, wavelength and height in metres.
const spectrum=[[0,138,.62],[14,86,.36],[-23,57,.2],[38,33,.105],[-47,21,.062],[8,13,.036]]
export function waves(swell){
  return spectrum.map(([off,length,height])=>{
    // The bearing says where the swell comes from.
    const a=(swell+180+off)*rad,k=2*Math.PI/length
    return [Math.sin(a),-Math.cos(a),k,height,Math.sqrt(9.81*k)]
  })
}
/** Height of the water that a ship feels. Short waves do not move it. */
export const swellAt=(set,size,x,z,time)=>set.slice(0,3).reduce((h,[dx,dz,k,a,w])=>h+a*size*Math.sin((dx*x+dz*z)*k-w*time),0)

// A tile of soft noise: two slopes, a height and a finer height. It repeats without a seam.
function noiseTile(){
  const n=256,field=(octaves,seed)=>{
    let state=seed
    const random=()=>(state=(state*16807)%2147483647)/2147483647
    const out=new Float32Array(n*n)
    let weight=1
    for(const cells of octaves){
      const grid=Float32Array.from({length:cells*cells},random)
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const u=x/n*cells,v=y/n*cells,i=Math.floor(u),j=Math.floor(v),fade=k=>k*k*(3-2*k),a=fade(u-i),b=fade(v-j)
        const g=(p,q)=>grid[(q%cells)*cells+p%cells]
        out[y*n+x]+=weight*lerp(lerp(g(i,j),g(i+1,j),a),lerp(g(i,j+1),g(i+1,j+1),a),b)
      }
      weight*=.55
    }
    let low=Infinity,high=-Infinity
    for(const v of out){low=Math.min(low,v);high=Math.max(high,v)}
    return out.map(v=>(v-low)/(high-low))
  }
  const a=field([8,16,32,64,128],77),b=field([16,32,64,128],4711),data=new Uint8Array(n*n*4)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const i=y*n+x,at=(p,q)=>a[((q+n)%n)*n+(p+n)%n]
    data.set([128+(at(x+1,y)-at(x-1,y))*900,128+(at(x,y+1)-at(x,y-1))*900,a[i]*255,b[i]*255].map(v=>Math.max(0,Math.min(255,v))),i*4)
  }
  const texture=new T.DataTexture(data,n,n)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

export function seaLight({wind,swell,sky,moon}){
  const set=waves(swell),v3=()=>({value:new T.Vector3()})
  const u={
    uTime:{value:0},uSun:v3(),uSunColour:v3(),uZenith:v3(),uHorizon:v3(),uCloud:{value:0},uHaze:{value:0},uSwell:{value:1},uFlash:{value:0},uFlashAt:{value:new T.Vector3(0,0,1)},
    uWind:{value:new T.Vector2(-Math.sin(wind*rad),Math.cos(wind*rad))},uNoise:{value:noiseTile()},
    uWave:{value:set.map(w=>new T.Vector4(...w))},uEye:v3(),
    uShadow:{value:null},uShadowFrom:{value:new T.Matrix4()},uShadowOn:{value:0}
  }
  function at(t){
    const [height,bearing,cloud,size,haze]=keyed(sky,t),[zenith,horizon,sun]=keyed(hours,height)
    const grey=Math.max(0,(cloud-.45)/.55),light=.25+.75*Math.max(.35,Math.min(1,(height+12)/30))
    const dull=(colour,to)=>colour.map((c,i)=>lerp(c,to[i]*light,grey*.85))
    const night=moon&&height<-9&&keyed(moon,t),up=night?Math.max(night[0],4)*rad:Math.max(height,4)*rad,a=(night?night[1]:bearing)*rad
    u.uSun.value.set(Math.sin(a)*Math.cos(up),Math.sin(up),-Math.cos(a)*Math.cos(up))
    // moon:false is a night without a moon: neither disc nor glitter.
    const unlit=moon===false?Math.max(0,Math.min(1,(height+9)/5)):1
    u.uSunColour.value.fromArray(sun).multiplyScalar((1-.8*grey)*unlit)
    u.uZenith.value.fromArray(dull(zenith,[.25,.29,.33]))
    u.uHorizon.value.fromArray(dull(horizon,[.46,.51,.53]))
    u.uCloud.value=cloud
    u.uHaze.value=haze
    u.uSwell.value=size
    return {size,storm:grey,dark:Math.max(0,Math.min(1,(-height-5)/8))}
  }
  return {uniforms:u,set,at,dispose:()=>u.uNoise.value.dispose()}
}

export const common=`
uniform float uTime,uCloud,uHaze,uSwell,uFlash,uShadowOn;
uniform vec3 uSun,uSunColour,uZenith,uHorizon,uEye,uFlashAt;
uniform vec2 uWind;
uniform sampler2D uNoise;
uniform vec4 uWave[6];
vec3 skyColour(vec3 d){
  float h=max(d.y,0.),s=max(dot(normalize(d),uSun),0.);
  vec3 c=mix(uHorizon,uZenith,1.-exp(-h*4.2));
  float clear=1.-.85*smoothstep(.45,1.,uCloud);
  return c+uSunColour*(pow(s,6.)*.07+pow(s,48.)*.16)*clear;
}
// Light of a burning or exploding ship, weaker with the distance.
float flashAt(vec3 world){float d=length(world.xz-uFlashAt.xy)/uFlashAt.z;return uFlash/(1.+d*d);}
vec3 inHaze(vec3 c,vec3 world){
  vec3 d=world-uEye;float far=length(d);
  float k=1.-exp(-pow(far*(.000035+.00013*uHaze)/(1.+uEye.y/700.),1.25));
  return mix(c,skyColour(vec3(d.x,abs(d.y)*.2,d.z)/max(far,1.)),k);
}
`
// Clouds on a plane high above the sea, in units of its height. The sky draws them, and their shadows wander over water, ships and land.
export const clouds=`
float cover(vec2 p){
  vec4 a=texture2D(uNoise,p*.045+uWind*uTime*.00022),b=texture2D(uNoise,p*.17+uWind*uTime*.0004+.3);
  return a.z*.6+b.z*.27+b.w*.13;
}
// How much sun comes through: patches of shade under broken cloud, none under a clear or a closed sky.
float open(vec3 world){
  float broken=smoothstep(.2,.36,uCloud)*(1.-smoothstep(.6,.9,uCloud));
  if(broken<.01)return 1.;
  float want=mix(.74,.2,uCloud);
  return 1.-.62*broken*smoothstep(want,want+.2,cover(world.xz/1400.+uSun.xz/(uSun.y+.09)));
}
`
export const shade=`
${clouds}
uniform sampler2D uShadow;
uniform mat4 uShadowFrom;
float sunlit(vec3 world){
  float sky=open(world);
  if(uShadowOn<.5)return sky;
  vec4 p=uShadowFrom*vec4(world,1.);
  if(any(greaterThan(abs(p.xyz-.5),vec3(.495))))return sky;
  vec2 px=1./vec2(textureSize(uShadow,0));
  float s=0.;
  for(int i=0;i<4;i++){vec2 o=(vec2(float(i&1),float(i>>1))-.5)*1.5;s+=step(p.z-.0012,texture2D(uShadow,p.xy+o*px).r);}
  vec2 edge=smoothstep(.36,.49,abs(p.xy-.5));
  return sky*mix(s*.25,1.,max(edge.x,edge.y));
}
`
export const finish=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`
