// People of modern times in the walks: the figures of the museum of everyday life, in other clothes and with fewer corners. They are types, no portraits.
import {home} from '../everyday/models/parts.js'
import {made} from './homes.js'

const {round,hypot}=Math
/** Points that lie in one cell of a grid become one; triangles that vanish are left out. */
export function lighter({look,position:p,normal:n},cell){
  const cells=new Map(),sum=[],of=[]
  for(let i=0;i<p.length;i+=3){
    // Sides that turn away from each other stay apart, so that thin cloth keeps its front and back.
    const key=[0,1,2].map(c=>round(p[i+c]/cell)+','+(n[i+c]>.3?1:n[i+c]<-.3?-1:0)).join();let j=cells.get(key)
    if(j===undefined){cells.set(key,j=sum.length);sum.push([0,0,0,0,0,0,0])}
    const s=sum[j];for(let c=0;c<3;c++){s[c]+=p[i+c];s[c+3]+=n[i+c]}s[6]++;of.push(j)
  }
  for(const s of sum){const l=hypot(s[3],s[4],s[5])||1;for(let c=0;c<3;c++){s[c]/=s[6];s[c+3]/=l}}
  const position=[],normal=[],same=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<1e-5
  for(let i=0;i<of.length;i+=3){const t=[0,1,2].map(q=>sum[of[i+q]]);if(same(t[0],t[1])||same(t[1],t[2])||same(t[2],t[0]))continue;for(const s of t){position.push(s[0],s[1],s[2]);normal.push(s[3],s[4],s[5])}}
  return {look,position,normal}
}
/**
 * Draws people where k stands. list: [[x,y,z],turn,dress,seed]; turn in degrees, 0 looks to +x, 90 to -z. What they wear: src/land/unitForms.js and
 * `person` in src/everyday/models/parts.js. Faces and hands keep more corners than clothes.
 */
export function people(k,list){
  const model=home([0,0,0],h=>{for(const [at,turn,dress,seed] of list)h.person(at,turn*Math.PI/180,{barefoot:false,boots:['#16130f','leather'],...dress},seed)},true)
  for(const part of model){const [colour,finish]=part.look,{position,normal}=lighter(part,finish==='skin'?.005:.008),way=made(colour,finish);k.shape(position,normal,()=>way,9)}
}
// The dress of 1912
const black='#17171b',linen='#e9e6dc'
export const evening={modern:true,coat:['#17171b','cloth'],lapels:'#0d0d10',waistcoat:linen,tie:linen,skirt:.82,legs:black,collar:linen,wide:true,hair:'#2a1c14'}
export const gown=(c,more)=>({coat:[c,'cloth'],skirt:.05,flare:.05,bun:'high',legs:c,...more})
export const steward={coat:['#eeebe2','cloth'],collar:linen,skirt:.84,legs:black,modern:true,wide:true,buttons:'brass',hair:'#4a3020'}
export const navy={modern:true,coat:'#1a2130',collar:'#1a2130',legs:'#1a2130',skirt:.8,flare:.02,wide:true,head:'peaked',hat:'#171b26',buttons:'brass'}
/** German sailors at sea in 1941: grey leather or blue cloth, side caps, officers with peaked caps. */
export const submariner={modern:true,coat:['#50534f','leather'],collar:'#50534f',skirt:.82,legs:'#3c4043',wide:true,head:'fieldcap',hat:'#1d2530',buttons:'#2a2c2c',hair:'#3a2a1c'}
export const stoker={coat:['#6d675c','cloth'],skirt:.84,legs:'#33322f',modern:true,wide:true,scarf:'#8a8375',skin:'#9c6a4f',hair:'#1c1512',moustache:true}
