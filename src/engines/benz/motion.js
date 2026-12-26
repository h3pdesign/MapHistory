import {TAU,createFourStroke,lift,slide} from '../fourStroke.js'

// The engine of Benz's car of 1886. Lengths of the drawing are units of 2 millimetres. The head of the cylinder is at x 0.
const deg=TAU/360
export const size={bore:45,stroke:75,rod:140,head:0,clear:75/1.7,pinBack:28,pistonLong:52,wheel:150}
/** Middle of the crankshaft, and the lines of the view from the side and from above. */
export const axle=size.clear+size.pinBack+size.rod+size.stroke/2,side=40,above=320,shaft=[axle,-78]
export const times={outlet:[495*deg,725*deg],fire:[352*deg,410*deg]}
const long=size.rod/(size.stroke/2)
/** Face of the piston, its pin and the crank pin; the shaft above turns at half the speed and moves slide and exhaust valve. */
export function joints(turn){
  const x=slide(turn,long),face=size.clear+x*size.stroke,half=turn/2
  return {at:x,face,wrist:face+size.pinBack,pin:[axle-size.stroke/2*Math.cos(turn),size.stroke/2*Math.sin(turn)],half}
}
/** The eccentric on the upper shaft draws the slide of the inlet to and fro. off is its way from the place where its slot lies over the port. */
const eccentric=22,strap=150,slideLine=-3.5,port=12
const place=angle=>{const x=shaft[0]+eccentric*Math.cos(angle),y=shaft[1]+eccentric*Math.sin(angle);return [x,y,x-Math.sqrt(strap**2-(y-slideLine)**2)]}
const nearest=Math.min(...Array.from({length:720},(_,i)=>place(i*deg/2)[2]))
export function slider(turn){const [x,y,lug]=place(turn/2-75*deg+Math.PI);return {centre:[x,y],lug,off:lug-nearest}}
/** Where the slot of the slide lets the mixture in, the exhaust valve, and the bell crank below it with its push rod. */
export const portAt=22,bell=[2,112],lineOf=slideLine
export const inlet=turn=>Math.max(0,1-slider(turn).off/port),outlet=turn=>lift(turn,...times.outlet)
export const sparking=turn=>{const d=turn/deg;return d>348&&d<366}
/** gas is the opening of the slide for the mixture in percent. The car resists more the faster it goes. */
export function createEngine(){
  return createFourStroke({bore:.09,stroke:.15,long,ratio:2.7,rpm:400,inertia:1.6,inlet,outlet,fire:times.fire,breath:1500,burn:f=>f*f*(3-2*f),heat:11,wall:.05,wallHeat:400,
    state:{gas:90},
    load:s=>5+.0086*s.speed**2,
    charge:s=>.25+.75*s.gas/100})
}
