// Light and air by time of day for landscapes in 3D: colours and strengths of sun, sky and haze, and the shader text that paints them.
// It knows nothing of what stands in the landscape. src/castles/view.js uses it.
export const times={
  // sun: bearings it may have at that time over the year, and its height. high, low: the sky above and at the horizon; glow: the air
  // towards the sun. haze: how fast the distance fades, mist: how much lies in the hollows. lamps: 1 when every lamp burns.
  morning:{name:['Morning','Morgen'],sun:[62,125],up:15,warm:'#ffd3a1',strong:3.3,sky:'#b4c6e4',earth:'#8d7c6a',fill:2,high:'#6d9acb',low:'#dfd6cf',glow:'#ff9d57',clouds:'#fff0e2',shade:'#aeb4c6',haze:1.7,mist:1,lamps:0,stars:0},
  day:{name:['Day','Tag'],warm:'#ffecca',strong:3.6,sky:'#b3cbea',earth:'#a08c6c',fill:1.75,high:'#6f9fd2',low:'#dbe3e6',glow:'#ffd9a0',clouds:'#ffffff',shade:'#b9c6d4',haze:1.6,mist:0,lamps:0,stars:0},
  evening:{name:['Evening','Abend'],sun:[238,298],up:10,warm:'#ff9c50',strong:4.1,sky:'#97a6d2',earth:'#80604c',fill:1.85,high:'#46679f',low:'#d9a98c',glow:'#ff7a2c',clouds:'#ffc79a',shade:'#8480a0',haze:1.3,mist:.25,lamps:.55,stars:0},
  night:{name:['Night','Nacht'],up:36,warm:'#a9c2f0',strong:.62,sky:'#5a76ad',earth:'#2a3144',fill:.62,high:'#060c1c',low:'#1c2b47',glow:'#3a5078',clouds:'#33415e',shade:'#141d31',haze:1,mist:.3,lamps:1,stars:1}
}
const turn=(a,b)=>((a-b)%360+540)%360-180
/** Bearing and height of the sun at a time of day: of the bearings it may have, the one that falls most across a picture seen from the bearing `from`.
    hills(bearing): how high the land hides the sky there, in degrees. */
export function sunAt(id,from,usual=[232,38],hills=()=>0){
  const {sun,up}=times[id]
  if(!up)return usual
  if(!sun)return [usual[0],up]
  let best=sun[0],least=1e9
  for(let b=sun[0];b<=sun[1];b+=3){const off=Math.abs(Math.abs(turn(b,from))-62)+Math.max(0,hills(b)+4-up)*6;if(off<least){least=off;best=b}}
  return [best,Math.max(up,hills(best)+4)]
}

/**
 * Everything about the light at a time of day as plain numbers and colours: the way to the sun (or to the moon) as x to the east, y up and
 * z to the south, colours and strengths, and lit from 0 to 1 for lamps and windows. options: see sunAt.
 */
export function daylight(id,{from=180,usual,hills}={}){
  const now=times[id],[bearing,up]=sunAt(id,from,usual,hills),b=bearing*Math.PI/180,u=up*Math.PI/180
  return {bearing,up,way:[Math.sin(b)*Math.cos(u),Math.sin(u),-Math.cos(b)*Math.cos(u)],sun:now.warm,strong:now.strong,sky:now.sky,earth:now.earth,fill:now.fill,
    high:now.high,low:now.low,glow:now.glow,cloud:now.clouds,cloudShade:now.shade,haze:now.haze,mist:now.mist,lit:now.lamps,stars:now.stars}
}

// Shader text. Every function gets what it needs as arguments; all use linear colours. d: the way the eye looks, sun: the way to the sun.
/** heaven: the colour of the clear sky; horizon: that of the haze, which grows warm towards the sun. */
export const air=`
vec3 horizon(vec3 d,vec3 low,vec3 glow,vec3 sun){
  vec2 a=normalize(d.xz+1e-5),b=normalize(sun.xz+1e-5);float side=max(dot(a,b),0.),close_=max(dot(d,sun),0.);
  return low+glow*(side*side*.16+pow(close_,7.)*.26);
}
vec3 heaven(vec3 d,vec3 high,vec3 low,vec3 glow,vec3 sun){return mix(horizon(d,low,glow,sun),high+glow*pow(max(dot(d,sun),0.),10.)*.16,1.-exp(-max(d.y,0.)*4.2));}`

/** firmament: the whole sky, with clouds lit from the side of the sun, the sun or moon itself, and stars. Needs `air` and the noise functions
    `cloud` and `hash` of src/castles/view.js. */
export const dome=`
vec3 firmament(vec3 d,vec3 high,vec3 low,vec3 glow,vec3 sun,vec3 bright_,vec3 dark_,float stars){
  vec3 k=heaven(d,high,low,glow,sun);float h=max(d.y,0.),to=dot(d,sun);
  if(stars>0.){
    vec3 a=abs(d);vec2 s=(a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.zy/a.x+3.:d.xy/a.z+7.)*70.;vec2 cell=floor(s);float one=hash(cell);
    float r=length(fract(s)-.5-.3*(vec2(hash(cell+3.),hash(cell+9.))-.5)),rim=clamp(fwidth(s.x),.05,.2);
    k+=stars*step(.93,one)*(1.-smoothstep(rim*.6,rim*1.7,r))*(one-.92)*9.*smoothstep(.03,.25,h);
    k=mix(k,vec3(.86,.88,.82)*(.8+.25*cloud(d.xz*60.)),smoothstep(.99965,.99975,to))+vec3(.5,.6,.8)*pow(max(to,0.),350.)*.22;
  }else k=mix(k,vec3(1.),smoothstep(.99955,.9998,to))+glow*(pow(max(to,0.),900.)*.7+pow(max(to,0.),60.)*.2);
  // Two samples a little apart towards the sun tell the bright side of a cloud from its dark one.
  vec2 q=d.xz/(h+.2)*.9+3.,way=normalize(sun.xz+1e-5)*.07;float full=cloud(q),thick=smoothstep(.5,.82,full)*smoothstep(.02,.2,h);
  float lit=clamp(.55+(full-cloud(q+way))*3.4,0.,1.);
  return mix(k,mix(dark_,bright_,lit)+glow*pow(max(to,0.),14.)*.3,thick*.78);
}`

/** veil: how much haze lies between the eye and a place, 0 to 1. thick: its thickness for a metre, that of the mist, and the height the mist lies at. */
export const haze=`
float veil(vec3 eye,vec3 at,vec3 thick){
  vec3 way=at-eye;float far=length(way),deep=1.-exp(-far*thick.x);if(thick.y<=0.)return deep;
  // Mist thins out upwards; this is its sum along the way.
  float a=clamp((eye.y-thick.z)/28.,-2.,30.),b=clamp((at.y-thick.z)/28.,-2.,30.),dif=b-a,sum=abs(dif)<.01?exp(-a):(exp(-a)-exp(-b))/dif;
  return min(.94,1.-(1.-deep)*exp(-min(far,2600.)*thick.y*sum));
}`
