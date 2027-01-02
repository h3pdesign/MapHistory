// The way of a camera over the map from one place to another, after van Wijk and Nuij, "Smooth and efficient zooming and panning" (2003):
// it rises before a far place and sinks there, so that the land never rushes past. Places are [longitude, latitude, zoom].
const BEND=1.4,WIDTH=115,rad=Math.PI/180
/** Returns {length, at}: length in milliseconds, and at(part), the place after a part of the way from 0 to 1. */
export function flight([x0,y0,z0],[x1,y1,z1]){
  const dx=((x1-x0)%360+540)%360-180,dy=y1-y0,w0=WIDTH/z0,w1=WIDTH/z1
  const u=Math.hypot(dx*Math.cos((y0+y1)/2*rad),dy),b2=BEND*BEND
  let steps,point
  if(u<1e-6*Math.min(w0,w1)){
    steps=Math.abs(Math.log(w1/w0))/BEND
    point=s=>[s/(steps||1),w0*Math.exp(Math.sign(w1-w0)*BEND*s)]
  }else{
    // asinh instead of ln(sqrt(b²+1)-b), which loses all its digits for a far place seen from close by.
    const r0=-Math.asinh((w1*w1-w0*w0+b2*b2*u*u)/(2*w0*b2*u)),r1=-Math.asinh((w1*w1-w0*w0-b2*b2*u*u)/(2*w1*b2*u))
    steps=(r1-r0)/BEND
    point=s=>[w0/(b2*u)*(Math.cosh(r0)*Math.tanh(BEND*s+r0)-Math.sinh(r0)),w0*Math.cosh(r0)/Math.cosh(BEND*s+r0)]
  }
  return {length:Math.min(1500,320+steps*190),at(part){
    if(part>=1)return [x1,y1,z1]
    const [way,w]=point(part*steps)
    // No farther away than the whole globe, unless the way begins or ends there.
    return [((x0+dx*way+540)%360+360)%360-180,y0+dy*way,Math.max(Math.min(1,z0,z1),WIDTH/w)]
  }}
}
