import {more as drawing} from './castles/grossergarten.js'
import {castleKit,LEAVES} from './castles/kit.js'

// The palace in the Great Garden and what stands around it, for Dresden in 3D. It is the drawing of the castle museum
// (src/castles/grossergarten.js), made once and taken over triangle by triangle.

/** First year in which a part of the garden stands in the city, where it is younger than the palace. Never: built after 1944. */
const since={'Flower beds before the palace':1890,'Mosaic fountain':1926,'Open-air theatre':Infinity,'Park railway':Infinity}
/** Triangles smaller than this, in square metres, are left out: nobody comes as close in the city as in the museum. */
const LEAST=.004
let made
/** Lists of triangles by part of the garden: {first year, item, at, normal, colour}. */
function parts(ground){
  const k=castleKit(5,{forest:true}),out=[],nobody=()=>{},{using}=k
  // The parts are drawn one after another, so what is new in the sheets belongs to the last one.
  const taken=new Map(),take=(item,first)=>{
    const at=[],normal=[],colour=[]
    for(const sheet of k.sheets.values()){
      const from=taken.get(sheet)||0;taken.set(sheet,sheet.n)
      if(sheet.part!=='solid')continue
      for(let i=from;i<sheet.n;i+=3){
        const p=sheet.at,a=i*3,ux=p[a+3]-p[a],uy=p[a+4]-p[a+1],uz=p[a+5]-p[a+2],vx=p[a+6]-p[a],vy=p[a+7]-p[a+1],vz=p[a+8]-p[a+2]
        if(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2<LEAST)continue
        for(let j=i;j<i+3;j++){
          at.push(p[j*3],p[j*3+1],p[j*3+2]);normal.push(sheet.normal[j*4],sheet.normal[j*4+1],sheet.normal[j*4+2])
          // The museum keeps the root of the light, the city the light itself.
          const dim=sheet.colour[j*4+3]===LEAVES?.8:1
          for(let c=0;c<3;c++)colour.push(sheet.colour[j*4+c]**2/255*dim)
        }
      }
    }
    if(at.length)out.push({first,item,at,normal,colour})
  }
  let deep=0
  k.using=(next,draw)=>{
    if(!next.item||deep)return using(next,draw)
    const first=since[next.item.name[0]]||0
    if(first===Infinity)return
    take(null,0);deep++;using(next,draw);deep--;take(next.item,first)
  }
  drawing(k,ground,{person:nobody,tree:nobody},{city:true,around:{trees:[],areas:[],lines:[],paved:null}})
  take(null,0)
  return out
}
export function greatGarden(m,_,h,y,{ground,centre:[x,z],year}){
  made??=parts((a,b)=>Math.hypot(a,b)<34?0:ground(a+x,b+z)-y)
  for(const {first,item,at,normal,colour} of made)if(first<=year){
    const draw=()=>{
      const n=at.length/3,from=m.count
      if(from+n>m.room)m.grow(Math.ceil((from+n)*1.3))
      for(let i=0;i<n;i++){
        const o=from+i;m.at[o*3]=at[i*3]+x;m.at[o*3+1]=at[i*3+1]+y;m.at[o*3+2]=at[i*3+2]+z
        for(let c=0;c<3;c++){m.normal[o*4+c]=normal[i*3+c];m.colour[o*4+c]=colour[i*3+c]}
      }
      m.count+=n
    }
    // A tap on a statue or fountain tells of that one, a tap on the palace of the palace.
    const far=item&&Math.hypot(at[0],at[2])>36
    if(far)m.part({name:item.name,about:{dates:['',''],text:item.text},model:{height:0}},draw);else draw()
  }
}
