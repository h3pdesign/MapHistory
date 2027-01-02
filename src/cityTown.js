import {fetch} from './files.js'
import {inside,random} from './cityModel.js'

// Cities whose houses stand along known streets, seen from high above with the country around them: Paris, Dresden, Lisbon, Kassel, Flensburg and Frankfurt.
// scripts/cityhouses.py describes the files.

// A water area can enclose several islands. Match the even-odd rule used to
// paint it, including rings that were exported as separate parts.
// Long shores are asked about thousands of times, so their edges lie sorted in strips 20 metres deep.
const strips=new WeakMap()
function stripsOf(parts){
  const edges=parts.flatMap(({ring,holes})=>[ring,...holes]).flatMap(r=>r.map((a,i)=>[a,r[i?i-1:r.length-1]])),rows=new Map()
  for(const e of edges)for(let k=Math.floor(Math.min(e[0][1],e[1][1])/20),n=Math.floor(Math.max(e[0][1],e[1][1])/20);k<=n;k++)rows.has(k)?rows.get(k).push(e):rows.set(k,[e])
  strips.set(parts,rows);return rows
}
export function inWater(parts,x,z){
  let wet=false
  for(const [[ax,az],[bx,bz]] of (strips.get(parts)||stripsOf(parts)).get(Math.floor(z/20))||[])if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)wet=!wet
  return wet
}

export function cityRivers(city,items,place){
  const water=items.filter(i=>i.kind==='h'&&i.parts.length)
  const rivers=water.filter(i=>i.name[0]===(city.water??'Tiber')&&
    (city.riverRank!=null?i.rank===city.riverRank:city.water!==''||i.rank===0))
  // Lisbon and Flensburg have dated waterfronts in the town file. The base
  // plan also carries present-day water. Remove only the part containing the
  // named channel, retaining all other lakes, ponds and dated features.
  if(rivers.length>1&&city.water&&city.waterAt){
    const point=place(...city.waterAt)
    if(rivers.every(i=>inWater(i.parts,...point))){
      for(const i of water)if(!i.name[0]&&i.rank===0&&i.row[2]==null&&i.row[3]==null){
        i.parts=i.parts.filter(p=>!inside(p.ring,...point))
      }
    }
  }
  return rivers
}

/** The houses, trees, extra buildings and roofs of a city, and its river beyond the fine ground. */
export async function readTown(id,city){
  const open=async(file,how)=>{const r=await fetch('./'+file);if(!r.ok)throw Error(file);return r[how]()}
  const [{items,roofs,blocks=[]},buffer,river]=await Promise.all([open(`plans/${id}-town.json`,'json'),open(`plans/${id}-town.dem`,'arrayBuffer'),city.beyond&&open(city.beyond+'.json','json')])
  return {...unpackTown(buffer,city.pack),roofs,river,
    // Blocks of closed fronts and the year they stood, in metres.
    blocks:blocks.map(([first,...rings])=>({first,rings:rings.map(r=>r.flatMap((v,i)=>i%2?[]:[[v/2,r[i+1]/2]]))})),
    // A square or building that the plan only names gets its outline here.
    join(plan){const drawn=new Set(items.filter(i=>i[5]&&i[10].length).map(i=>i[5]));return [...plan.filter(i=>!drawn.has(i[5])||i[10].length),...items]}}
}
/** pack: from which year on, the years of a step, and steps of height and of length in a metre, where they are not those below. */
export function unpackTown(buffer,[since,years,steps,fine]=[1400,2,8,8]){
  const data=new DataView(buffer),next=random(23),houses=[],trees=[]
  const from=n=>n?since+n*years:-Infinity,until=n=>n===255?Infinity:since+n*years
  // With the highest bit set, two more numbers follow: how high the roof rises, in eighths of a metre (255: unknown), and in the
  // lowest three bits how well the house is known, an index of `known` in the city's file. The other bits say its kind, on which
  // side its street lies and whether it stands at a corner, see src/parisHouses.js.
  const count=data.getUint32(0,true),more=count>=2**31,size=more?12:10
  let at=4
  for(const end=at+size*(count%2**31);at<end;at+=size){
    const a=data.getUint8(at+4)/256*Math.PI,h={x:data.getInt16(at,true)/4,z:data.getInt16(at+2,true)/4,ux:Math.cos(a),uz:Math.sin(a),l:data.getUint8(at+5)/fine,w:data.getUint8(at+6)/fine,h:data.getUint8(at+7)/steps,first:from(data.getUint8(at+8)),last:until(data.getUint8(at+9)),tint:next(),shape:next()}
    if(more){const rise=data.getUint8(at+10),v=data.getUint8(at+11);if(rise<255)h.rise=rise/8;h.sure=v&7;h.kind=v>>3&7;h.street=v&64?-1:1;h.corner=v>127}
    houses.push(h)
  }
  const end=at+4+8*data.getUint32(at,true)
  for(at+=4;at<end;at+=8)trees.push({x:data.getInt16(at,true)/4,z:data.getInt16(at+2,true)/4,h:data.getUint8(at+4)/8,first:from(data.getUint8(at+5)),last:until(data.getUint8(at+6))})
  return {houses,trees}
}

// Open fields in long strips, as they were ploughed: every part of the land has its own direction, every strip its crop.
// The graphics card draws them, so they are sharp at every distance and need no picture.
export const fields=`
  float luck(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  vec3 screen(vec3 c){return pow(c,vec3(2.2));}
  vec3 fields(vec2 p,float garden){
    vec2 g=p/290.;g+=.16*sin(g.yx*2.3+1.);
    vec2 i=floor(g),f=fract(g),id=vec2(0.);float first=9.,second=9.;
    for(int a=-1;a<2;a++)for(int b=-1;b<2;b++){
      vec2 o=vec2(float(a),float(b)),q=i+o+400.,r=o+vec2(luck(q),luck(q+61.7))-f;float d=dot(r,r);
      if(d<first){second=first;first=d;id=q;}else if(d<second)second=d;
    }
    float turn=luck(id+9.1)*3.1416,broad=mix(10.,27.,luck(id+3.7)),deep=mix(80.,240.,luck(id+5.3)),wide=max(fwidth(p.x),fwidth(p.y));
    vec2 q=vec2(cos(turn)*p.x+sin(turn)*p.y,cos(turn)*p.y-sin(turn)*p.x);
    float strip=floor(q.x/broad),piece=floor(q.y/deep+luck(vec2(strip,id.x))*.6),tone=luck(vec2(strip+500.,piece*7.+id.x*3.+id.y+500.));
    vec3 crop=tone<.27?vec3(.84,.79,.56):tone<.47?vec3(.69,.74,.48):tone<.70?vec3(.58,.67,.40):tone<.88?vec3(.77,.76,.52):vec3(.72,.63,.48);
    vec3 bed=tone<.3?vec3(.52,.60,.34):tone<.6?vec3(.60,.66,.39):tone<.85?vec3(.45,.54,.30):vec3(.66,.63,.42);
    vec3 plain=mix(vec3(.70,.72,.48),luck(id+1.9)<.55?vec3(.61,.69,.42):vec3(.80,.76,.53),.6);
    plain=mix(plain,vec3(.55,.65,.37),garden);crop=mix(crop,bed,garden);
    crop=mix(plain,crop,.78*clamp(1.5-1.7*wide/broad,0.,1.));
    // Yards between dense houses.
    crop=mix(crop,vec3(.64,.64,.44),smoothstep(.62,.97,garden));
    // Furrows show from close up.
    crop*=1.-.09*step(.5,fract(q.x/2.4))*clamp(1.6-1.4*wide,0.,1.)*(1.-smoothstep(.4,.8,garden));
    // Grass and a path between two parts of the land.
    crop=mix(crop,vec3(.62,.63,.40),.3*(1.-garden)*(1.-smoothstep(.01,.035,sqrt(second)-sqrt(first)))*clamp(1.4-wide*.06,0.,1.));
    return screen(crop*(.95+.1*luck(id+2.2)));
  }
`
/** Places along the hedges between the parts of the fields above, [x, z, luck] for every few metres. The same sums as in the shader. */
export function hedgerows(x1,z1,free){
  const {fround,floor,sin,sqrt}=Math,out=[],part=v=>v-floor(v)
  const luck=(x,y)=>{let a=fround(part(fround(x*.1031))),b=fround(part(fround(y*.1031))),c=a;const d=fround(a*(b+33.33)+b*(c+33.33)+c*(a+33.33));a+=d;b+=d;c+=d;return part(fround(fround(a+b)*c))}
  const next=random(77),points=new Map(),point=(x,y)=>{const key=x*4096+y;let p=points.get(key);if(!p)points.set(key,p=[luck(x,y),luck(x+61.7,y+61.7)]);return p}
  // How far a place is from the line between two parts of the land.
  const away=(x,z)=>{
    const g=x/290+.16*sin(z/290*2.3+1),h=z/290+.16*sin(x/290*2.3+1),i=floor(g),j=floor(h);let first=9,second=9
    for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const p=point(i+a+400,j+b+400),u=i+a+p[0]-g,v=j+b+p[1]-h,d=u*u+v*v;if(d<first){second=first;first=d}else if(d<second)second=d}
    return sqrt(second)-sqrt(first)
  }
  // First squares of 20 metres, then only those that a hedge can cross.
  for(let z=-z1;z<z1;z+=20)for(let x=-x1;x<x1;x+=20){
    if(away(x+10,z+10)>.15)continue
    for(let i=0;i<16;i++){const px=x+(i%4+next())*5,pz=z+((i>>2)+next())*5;if(away(px,pz)<.011&&free(px,pz))out.push([px,pz,next()])}
  }
  return out
}
/** Puts the fields on a sheet of ground. With `gardens` ({map,x1,z1}) also its painted parts, the sharp ones near the view. */
export function fieldsOf(shader,gardens){
  shader.vertexShader='varying vec2 vGround;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGround=position.xz;')
  if(gardens){shader.uniforms.gardens={value:gardens.map};shader.uniforms.reach_={value:[gardens.x1,gardens.z1]}}
  shader.fragmentShader='varying vec2 vGround;'+(gardens?'uniform sampler2D closeMap,gardens;uniform vec4 patch_;uniform vec2 reach_;':'')+fields+shader.fragmentShader.replace('#include <map_fragment>',gardens?`
    {
      vec2 at_=(vGround-patch_.xy)/patch_.z,all_=vGround/reach_;
      float garden=texture2D(gardens,vec2(all_.x,-all_.y)*.5+.5).r;
      vec4 ink=mix(texture2D(map,vMapUv),texture2D(closeMap,vec2(at_.x,-at_.y)*.5+.5),patch_.w*(1.-smoothstep(.82,.98,max(abs(at_.x),abs(at_.y)))));
      diffuseColor.rgb=mix(fields(vGround,garden),screen(ink.rgb/max(ink.a,.004)),ink.a);
    }`:'diffuseColor.rgb=fields(vGround,0.);')
}
