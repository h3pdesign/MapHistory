import {fetch} from '../files.js'
import {kindOf} from '../trees.js'
import {castles3d} from './index.js'
import {CLOSE,NEAR as FINEST} from './survey.js'

// What lies beyond the land of a castle: the real mountains out to the horizon, and other castles that can be seen from it. Both load with the
// castle that needs them and with no other. scripts/castle_alps.py measures the mountains, docs/castles-3d.md tells how to add one.

/** Castles with the real Alps around them, public/castles/alps/<id>.dem and .webp. from: where the mountains take over from the castle's own land, in
    metres; own: the castle draws its woods and its valley itself;
    cliffs: steep slopes are bare rock, though the pictures show green from above. */
export const alpine={
  neuschwanstein:{},hohenschwangau:{},fuessen:{},linderhof:{},herrenchiemsee:{},
  vaduz:{own:true},werdenberg:{own:true},gutenberg:{own:true},
  chillon:{},hochosterwitz:{},hohensalzburg:{},predjama:{},bellinzona:{},tyrol:{},fenis:{},sirmione:{},
  himmelbjerget:{},machupicchu:{from:480,cliffs:true}
}
/** Castles in sight of each other, less than 1.1 km apart from north to south and from east to west, each with the first year in which it stood as it is drawn. */
export const inSight=[[['neuschwanstein',1869],['hohenschwangau',1837]]]

// The grids of the .dem, see scripts/castle_alps.py.
export const NEAR=141,STEP=20,HALF=(NEAR-1)/2*STEP,RINGS=200,TURNS=768,FAR=70000,INNER=200
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
/** Distance of the edge of the near square in a direction, from the sine and cosine of its bearing. */
const rim=(s,c)=>HALF/Math.max(Math.abs(s),Math.abs(c))

/** Reads a .dem of the mountains: height(x, z) above level zero from the middle to the horizon, wood(x, z) from 0 to 1. */
export function mountains(buffer,zero){
  const all=new Int16Array(buffer),v=new Float32Array(all.length);let sum=0
  for(let i=0;i<all.length;i++)v[i]=sum+=all[i]
  const near=from=>(x,z)=>{
    const u=Math.max(0,Math.min(NEAR-1.001,x/STEP+(NEAR-1)/2)),w=Math.max(0,Math.min(NEAR-1.001,z/STEP+(NEAR-1)/2)),i=Math.floor(u),j=Math.floor(w),a=u-i,b=w-j,k=from+j*NEAR+i
    return (v[k]*(1-a)+v[k+1]*a)*(1-b)+(v[k+NEAR]*(1-a)+v[k+NEAR+1]*a)*b
  }
  const close=near(0),woods=near(NEAR*NEAR),first=2*NEAR*NEAR
  function height(x,z){
    if(Math.max(Math.abs(x),Math.abs(z))<=HALF)return close(x,z)/5-zero
    const d=Math.hypot(x,z),r=rim(x/d,z/d),t=Math.min(RINGS-1.001,Math.log(d/r)/Math.log(FAR/r)*(RINGS-1)),a=(Math.atan2(x,-z)/(2*Math.PI)+1)%1*TURNS,j=Math.floor(t),i=Math.floor(a)%TURNS,f=t-j,g=a-Math.floor(a),n=(i+1)%TURNS,at=(q,p)=>v[first+q*TURNS+p]
    return ((at(j,i)*(1-g)+at(j,n)*g)*(1-f)+(at(j+1,i)*(1-g)+at(j+1,n)*g)*f)/5-zero
  }
  return {height,wood:(x,z)=>woods(x,z)/100}
}

/** The far mountains as places, directions and triangles, these in SECTORS pieces, so that only those in view are drawn: rings from the edge of the near square out to FAR. ground: the height of the land; every: takes each second point on phones. */
const SECTORS=16
export function range(ground,every=1){
  const rows=[...Array(Math.floor((RINGS-1)/every)+1).keys()].map(j=>j*every),turns=TURNS/every,n=(rows.length+1)*turns,at=new Float32Array(n*3),normal=new Float32Array(n*3),pieces=Array.from({length:SECTORS},()=>[])
  const put=(j,i,x,y,z)=>at.set([x,y,z],(j*turns+i)*3)
  for(let i=0;i<turns;i++){
    const a=i/turns*2*Math.PI,s=Math.sin(a),c=-Math.cos(a),r=rim(s,c)
    rows.forEach((row,j)=>{const d=r*(FAR/r)**(row/(RINGS-1));put(j+1,i,s*d,ground(s*d,c*d),c*d)})
    // A first ring lies a little inside and below the edge of the near land, so that no gap opens between the two.
    put(0,i,s*r*.98,at[(turns+i)*3+1]-25,c*r*.98)
  }
  for(let j=0;j<=rows.length;j++)for(let i=0;i<turns;i++){
    const p=(row,o)=>{const k=(Math.max(1,Math.min(rows.length,row))*turns+(o+turns)%turns)*3;return [at[k],at[k+1],at[k+2]]},q=Math.max(1,j),a=p(q-1,i),b=p(q+1,i),c=p(q,i-1),d=p(q,i+1)
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[d[0]-c[0],d[1]-c[1],d[2]-c[2]],m=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],l=Math.hypot(...m)*Math.sign(m[1])||1
    normal.set(m.map(w=>w/l),(j*turns+i)*3)
    if(j<rows.length){const k=j*turns+i,e=j*turns+(i+1)%turns;pieces[Math.floor(i/turns*SECTORS)].push(k,e,k+turns,e,e+turns,k+turns)}
  }
  return {at,normal,pieces}
}

/** The colour of the land from the picture of the mountains, by bearing and distance, laid over the painted land. uBeyond: the distances between which it begins. */
export const alpinePaint=`
float out_=max(abs(vAt.x),abs(vAt.z)),real_=smoothstep(uBeyond.x,uBeyond.y,out_);
if(real_>0.){
  float r_=max(length(vAt.xz),1.),span_=${Math.log(FAR/INNER).toFixed(5)};vec2 gx=dFdx(vAt.xz),gz=dFdy(vAt.xz),side_=vec2(-vAt.z,vAt.x)/(r_*r_*6.28319),deep_=vAt.xz/(r_*r_*-span_);
  vec3 seen_=textureGrad(uLandscape,vec2(atan(vAt.x,-vAt.z)/6.28319,1.-log(r_/${INNER}.)/span_),vec2(dot(side_,gx),dot(deep_,gx)),vec2(dot(side_,gz),dot(deep_,gz))).rgb;
  float eye_=length(vAt-cameraPosition),wet_=smoothstep(.12,.4,seen_.b-max(seen_.r,seen_.g))*(1.-smoothstep(.02,.08,steep)),pale_=smoothstep(.16,.27,seen_.r)*(1.-wet_);
  seen_.b=min(seen_.b,max(seen_.r,seen_.g));
  // Rock breaks into bands and gullies, woods into tree tops, as far as they can be told apart.
  vec2 fall_=vec2((vAt.x*face.z-vAt.z*face.x)*.03/max(length(face.xz),.2),vAt.y*.011);
  float band_=cloud(vec2(vAt.x*.009+vAt.z*.011,vAt.y*.05)),gully_=cloud(fall_+band_*.6),tops_=soft(vAt.xz*.11)*.55+soft(vAt.xz*.21)*.45,crag_=pale_*(1.-smoothstep(5000.,16000.,eye_))*smoothstep(.02,.2,steep);
  seen_*=mix(mix(.5+tops_,1.,smoothstep(2500.,9000.,eye_)),1.,pale_);
  seen_*=1.+crag_*(1.1*(band_-.5)+1.3*(gully_-.5));bend+=crag_*vec3(gully_-.5,band_-.5,.5-gully_)*1.1;
  seen_*=mix(.8+.4*fine,1.,smoothstep(150.,900.,eye_));
  ink=mix(ink,seen_,real_);
  if(wet_>0.){float low_=pow(1.-max(normalize(cameraPosition-vAt).y,0.),4.);ink=mix(ink,vec3(.022,.07,.085),wet_*real_);ink=glaze(ink,vec3(0.),min(.8,.06+.9*low_)*wet_*real_);}
}
`

/** Trees where the pictures show woods, from the edge of the measured ones to the edge of the near land. */
export function woods(land,ground,clear,step=11,leafy=false){
  const out=[],chance=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},firs=['#2f4a2c','#385434','#2b4328'],leaves=['#4d6635','#435b2f','#506a38'],n=Math.floor((HALF-10)/step)
  for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
    const x=(i+chance(i,j)*.9-.45)*step,z=(j+chance(j,i+7)*.9-.45)*step,share=land.wood(x,z)
    if(clear(x,z)||chance(i+5,j+3)>share*1.15-.12)continue
    // Needles win with the height above the sea.
    const y=ground(x,z),fir=!leafy&&chance(i+11,j)<.66+Math.max(0,Math.min(.3,y/900)),pick=Math.floor(chance(i,j+13)*3)
    const h=13+chance(i+2,j+9)*11;out.push({x,y:y-.4,z,h,kind:kindOf(fir?'spruce':'crown',x,z,h),ink:(fir?firs:leaves)[pick],span:[-1e4,1e4]})
  }
  return out
}

/**
 * The land of a castle with what lies beyond: natural, the heights of its own .dem, near the castle, the mountains from `from` metres on, and the
 * measured ground of the castles in sight around these.
 */
export function wider(natural,{land,others,from,sea}){
  const reach=(CLOSE-1)/2*FINEST
  return (x,z)=>{
    const out=Math.max(Math.abs(x),Math.abs(z)),k=smooth(from,from+160,out)
    let y=k<=0?natural(x,z):k>=1?land.height(x,z):natural(x,z)*(1-k)+land.height(x,z)*k
    for(const o of others){const [a,b]=[x-o.x,z-o.z],w=1-smooth(reach*.76,reach*.98,Math.max(Math.abs(a),Math.abs(b)));if(w>0)y+=(o.ground(a,b)+o.y-y)*w}
    // Under the water that a castle draws itself, the ground lies deeper.
    return sea!==undefined&&k&&out<12700&&y<sea+.8?sea-6:y
  }
}
const read=async(url,kind)=>{const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);return r[kind]()}
/** Loads what lies beyond a castle: {land, picture, others: [{castle, buffer, from, x, y, z}]}, or null. x, y and z: where the other stands. */
export async function beyond(castle){
  const {id,spot,zero}=castle,pair=inSight.filter(p=>p.some(o=>o[0]===id)).map(p=>p.find(o=>o[0]!==id))
  if(!alpine[id])return null
  const others=Promise.all(pair.map(async([other,from])=>{
    const entry=castles3d.find(c=>c.id===other),[c,buffer]=await Promise.all([entry.load(),read(`./castles/${other}.dem`,'arrayBuffer')])
    return {castle:c,entry,buffer,from,x:(c.spot[0]-spot[0])*111320*Math.cos(spot[1]*Math.PI/180),y:c.zero-zero,z:(spot[1]-c.spot[1])*111200}
  }))
  const [buffer,blob]=await Promise.all([read(`./castles/alps/${id}.dem`,'arrayBuffer'),read(`./castles/alps/${id}.webp`,'blob')])
  return {from:260,...alpine[id],sea:castle.sea?.y,land:mountains(buffer,zero),picture:await createImageBitmap(blob,{imageOrientation:'flipY',colorSpaceConversion:'none'}),others:await others}
}
