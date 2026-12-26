import {TAU,createFourStroke,lift,slide} from '../fourStroke.js'

// Diesel's third engine of 1897. Lengths of the drawing are units of 6 millimetres, with the crankshaft at 0,300.
const deg=TAU/360
export const size={bore:41.7,stroke:66.7,rod:165,axle:300,head:-39,pistonRod:95,pistonHigh:40,wheel:208}
export const times={inlet:[-8*deg,195*deg],outlet:[500*deg,728*deg],fire:[357*deg,400*deg]}
const long=size.rod/(size.stroke/2)
/** Crank pin, crosshead, top of the piston and the lever of the air pump at an angle. */
export function joints(turn){
  const x=slide(turn,long),cross=size.axle-size.rod-size.stroke/2+x*size.stroke
  const pin=[size.stroke/2*Math.sin(turn),size.axle-size.stroke/2*Math.cos(turn)],swing=(cross-135)*.6
  return {at:x,pin,cross:[0,cross],piston:cross-size.pistonRod-size.pistonHigh,lever:[-120,150-swing]}
}
export const inlet=turn=>lift(turn,...times.inlet),outlet=turn=>lift(turn,...times.outlet)
/** The fuel needle opens for as long as the fuel burns. */
export const needle=turn=>lift(turn,354*deg,402*deg)
/** load is a percentage. The governor meters the fuel for each power stroke. */
export function createEngine(){
  return createFourStroke({bore:.25,stroke:.4,long,ratio:13,rpm:172,inertia:900,inlet,outlet,fire:times.fire,breath:900,burn:f=>f,heat:23,wall:.006,wallHeat:420,
    state:{load:80,balls:.5},
    load:s=>250+8.2*s.load,
    charge(s,dt){
      s.balls+=(Math.max(0,Math.min(1,(s.speed*60/TAU-158)/30))-s.balls)*(1-Math.exp(-dt/.35))
      return Math.max(.04,Math.min(1.05,1.12-1.05*s.balls))
    }})
}
