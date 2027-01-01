import {castleKit} from './kit.js'
import {CLOSE,NEAR,OUTER,SPREAD,survey} from './survey.js'

// Heights and walls of a castle as plain numbers. Nothing here draws, so a worker can do it too, see regionWorker.js.
export const FINE=97,STEP=30,FAR=65,WIDE=400
/** Heights around a castle from its .dem: gives height(x, z) above level 0. */
export function natural(buffer,zero){
  const all=new Int16Array(buffer),read=(from,n,step,list=all)=>(x,z)=>{
    const u=Math.max(0,Math.min(n-1.001,x/step+(n-1)/2)),v=Math.max(0,Math.min(n-1.001,z/step+(n-1)/2)),i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,g=(p,q)=>list[from+q*n+p]
    return ((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)/10-zero
  }
  const fine=read(0,FINE,STEP),far=read(FINE*FINE,FAR,WIDE),edge=(FINE-1)/2*STEP,HEAD=FINE*FINE+FAR*FAR
  // Castles from a survey have a third, closer grid, stored as differences, see scripts/castle_survey.py.
  let close,town,rim=(CLOSE-1)/2*NEAR
  const summed=(from,n)=>{const grid=new Int16Array(n*n);let sum=0;for(let i=0;i<grid.length;i++)grid[i]=sum+=all[from+i];return grid}
  if(all.length>HEAD)close=read(0,CLOSE,NEAR,summed(HEAD,CLOSE))
  // A whole town has the ground of the survey further out as well, at the end of the file.
  if(all[HEAD+CLOSE*CLOSE]<0)town=read(0,OUTER,SPREAD,summed(all.length-OUTER*OUTER,OUTER))
  const limit=(OUTER-1)/2*SPREAD,fine_=town?(x,z)=>{const c=Math.max(0,Math.min(1,(limit-Math.max(Math.abs(x),Math.abs(z)))/90));return c?town(x,z)*c+fine(x,z)*(1-c):fine(x,z)}:fine
  return (x,z)=>{
    const d=Math.max(Math.abs(x),Math.abs(z)),k=Math.max(0,Math.min(1,(d-edge*.7)/(edge*.28)))
    if(close&&d<rim){const c=Math.max(0,(d-rim*.8)/(rim*.2));return c?close(x,z)*(1-c)+fine_(x,z)*c:close(x,z)}
    return k<=0?fine_(x,z):k>=1?far(x,z):fine(x,z)*(1-k)+far(x,z)*k
  }
}
/** The lines of the grid of the land: close under the castle, wide far off; wide: the widest step within 1.4 km, for a valley with a town, or up to `till`; step: the closest one. */
export function gridLines(reach,wide=1e4,{step=2.3,till=1400}={}){
  const near=reach*1.02,out=[]
  let x=0
  while(x<12700){out.push(x);if(x>near)step*=1.17;if(x<till)step=Math.min(step,wide);x+=step}
  out.push(12760)
  return [...out.slice(1).reverse().map(v=>-v),...out]
}
/** Builds a castle: sheets of triangles by years and the height of the ground. widen: turns its heights into those of a wider land, see beyond.js. */
export function raise(castle,buffer,{widen,...options}={}){
  const own=buffer?natural(buffer,castle.zero):()=>0,heights=widen?widen(own):own,ground=(x,z,year=castle.usual)=>castle.land(x,z,heights(x,z),year),kit=castleKit(castle.seed,options)
  const data=buffer&&survey(buffer,castle.unit)
  castle.build(kit,ground,data)
  return {ground,around:data?.around,sheets:[...kit.sheets.values()].filter(s=>s.n),trees:kit.trees||[],count:kit.count()}
}
