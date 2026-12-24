// Rounds the corners of a route. The line still passes through every place, but arrives and leaves in
// the direction halfway between both legs, so that even a way back out of a town bends instead of folding.
// Points are pairs of longitude and latitude in one flat list, as in shape() of vectorMap.js.
// scripts/curves.py does the same on the sphere for the voyages of Discovering the World.
import {course} from './vectorMap.js'

const rad=Math.PI/180
// Close together near both ends, where the line turns.
const steps=[.02,.05,.09,.15,.23,.32,.41,.5,.59,.68,.77,.85,.91,.95,.98]
const TURN=8*rad,LONG=2
// Set bend smaller where a wide curve could leave the water.
export const SEA=.12
// The same for a shape of vectorMap.js.
export function rounded(item,bend){
  const flat=smooth(item.points,bend)
  return Object.assign(course(Array.from({length:flat.length/2},(_,i)=>[flat[i*2],flat[i*2+1]])),{kind:item.kind})
}
export function smooth(points,bend=.2){
  const places=[]
  for(let i=0;i<points.length;i+=2){
    const last=places.at(-1)
    if(!last||last[0]!==points[i]||last[1]!==points[i+1])places.push([points[i],points[i+1]])
  }
  if(places.length<3)return [...points]
  const legs=places.slice(1).map(([lon,lat],i)=>{
    const [x,y]=places[i],wide=Math.max(.05,Math.cos((y+lat)/2*rad)),dx=(lon-x)*wide,dy=lat-y,long=Math.hypot(dx,dy)
    return {wide,long,x:dx/long,y:dy/long}
  })
  // The direction at each place. A way straight back turns to the right.
  const ways=places.map((_,i)=>{
    const a=legs[Math.max(0,i-1)],b=legs[Math.min(legs.length-1,i)],x=a.x+b.x,y=a.y+b.y,long=Math.hypot(x,y)
    return long>.02?[x/long,y/long]:[a.y,-a.x]
  })
  // How far the line follows that direction: less at sharp turns and beside a much shorter leg.
  const reach=(leg,other,way)=>{
    const side=Math.abs(leg.x*way[1]-leg.y*way[0]),ahead=leg.x*way[0]+leg.y*way[1]
    return Math.min(leg.long/3,Math.sqrt(leg.long*(other||leg).long)/3,bend*leg.long/Math.max(.01,ahead>0?side:1))
  }
  const out=[...places[0]]
  legs.forEach((leg,i)=>{
    const a=places[i],b=places[i+1],from=reach(leg,legs[i-1],ways[i]),to=reach(leg,legs[i+1],ways[i+1])
    const p=[a[0]+ways[i][0]*from/leg.wide,a[1]+ways[i][1]*from],q=[b[0]-ways[i+1][0]*to/leg.wide,b[1]-ways[i+1][1]*to]
    let [x,y]=a,[ux,uy]=ways[i]
    for(const t of steps){
      const s=1-t,k=[s*s*s,3*s*s*t,3*s*t*t,t*t*t],g=[s*s,2*s*t,t*t]
      const at=[0,1].map(n=>k[0]*a[n]+k[1]*p[n]+k[2]*q[n]+k[3]*b[n])
      const way=[0,1].map(n=>g[0]*(p[n]-a[n])+g[1]*(q[n]-p[n])+g[2]*(b[n]-q[n]))
      const vx=way[0]*leg.wide,vy=way[1],turned=Math.abs(Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy))
      if(turned<TURN&&Math.hypot((at[0]-x)*leg.wide,at[1]-y)<LONG)continue
      out.push(...at)
      ;[x,y]=at;ux=vx;uy=vy
    }
    out.push(...b)
  })
  return out
}
