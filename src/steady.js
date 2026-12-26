// What keeps things in flight from jerking: the airships of the flyovers, the aircraft on the maps and over the sea.
// Worked out before the flight, a height or a bearing can be softened ahead as well as behind, so nothing lags and a
// jump in time lands on the same picture. The lists hold values at even steps of time.
const {min,max,floor,abs,PI}=Math

/** Eases in and out between 0 and 1. */
export const ease=u=>{u=max(0,min(1,u));return u*u*(3-2*u)}
/** Averages three times over `reach` steps to both sides, which comes close to a bell curve. */
export function soften(values,reach){
  let from=Float64Array.from(values)
  const last=from.length-1,at=i=>from[max(0,min(last,i))]
  for(let k=0;k<3;k++){
    const to=new Float64Array(last+1)
    let sum=0
    for(let i=-reach;i<=reach;i++)sum+=at(i)
    for(let i=0;i<=last;i++){to[i]=sum/(2*reach+1);sum+=at(i+reach+1)-at(i-reach)}
    from=to
  }
  return from
}
/** The same for a height that must stay above the given one: it begins to climb early enough. */
export function above(values,reach){
  return soften(Array.from(values,(_,i)=>{let top=-Infinity;for(let k=max(0,i-3*reach);k<=min(values.length-1,i+3*reach);k++)top=max(top,values[k]);return top}),reach)
}
/** The value at a step with a fraction, on a curve without corners. */
export function read(values,x){
  const last=values.length-1,i=max(0,min(last-1,floor(x))),u=max(0,min(1,x-i)),b=values[i],c=values[i+1],a=values[i-1]??b,d=values[i+2]??c
  return b+u*((c-a)/2+u*(a-2.5*b+2*c-d/2+u*(1.5*(b-c)+(d-a)/2)))
}
/** Angles in radians that go on past a half turn instead of leaping back. */
export function unwound(angles){
  let last=angles[0]??0
  return Array.from(angles,a=>{let step=(a-last)%(2*PI);if(abs(step)>PI)step-=2*PI*Math.sign(step);return last+=step})
}
/** Places on a way at given times: a monotone cubic through [time, place, halt]. It rests at both ends and where a
 * halt is wanted, passes the other places without one and never turns back. */
export function pass(knots){
  const n=knots.length,slope=knots.slice(1).map((k,i)=>(k[1]-knots[i][1])/(k[0]-knots[i][0]))
  const m=knots.map((_,i)=>!i||i===n-1||knots[i][2]||slope[i-1]*slope[i]<=0?0:2/(1/slope[i-1]+1/slope[i]))
  return time=>{
    if(time<=knots[0][0])return knots[0][1]
    const i=knots.findIndex((k,j)=>j&&time<=k[0])
    if(i<0)return knots[n-1][1]
    const [t0,s0]=knots[i-1],[t1,s1]=knots[i],h=t1-t0,u=(time-t0)/h,u2=u*u,u3=u2*u
    return s0*(2*u3-3*u2+1)+h*m[i-1]*(u3-2*u2+u)+s1*(3*u2-2*u3)+h*m[i]*(u3-u2)
  }
}
