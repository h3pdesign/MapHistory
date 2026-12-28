// The ground of Saqqara in metres around the middle of the Step Pyramid: x to the east, z to the south. Level 0 is the pavement of its courts.
/** The stages of the pyramid, the tombs of the Old Kingdom, and when the precinct is shown in ruins. */
export const FIRST=-2650,WIDER=-2645,FOUR=-2640,BUILT=-2630,OLD=1800,NOW=2026
/** The precinct is turned 3.7 degrees to the east. p runs along its short side to the east, q along its long side to the south. */
const TURN=3.7*Math.PI/180
export const COS=Math.cos(TURN),SIN=Math.sin(TURN),at=(p,q)=>[p*COS-q*SIN,p*SIN+q*COS],back=(x,z)=>[x*COS+z*SIN,z*COS-x*SIN]
export const box=(p0,p1,q0,q1)=>[at(p0,q0),at(p0,q1),at(p1,q1),at(p1,q0)]
/** The enclosure wall: west, east, north, south. */
export const WALL=[-144,128.5,-289,247]
/** Middle of the king's shaft, south-east of the middle of the finished pyramid, which grew to the north and west. */
export const SHAFT={p:6.8,q:9}
/** Middle of Perneb's mastaba. */
export const PERNEB={p:62,q:-303}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
/** The survey from space sees the pyramid as a hill, so its place is made level and the measured land begins beyond the wall. */
export function land(x,z,natural){
  const [p,q]=back(x,z),d=Math.hypot(Math.max(WALL[0]-12-p,0,p-WALL[1]-12),Math.max(WALL[2]-45-q,0,q-WALL[3]-12))
  // The causeway and the pyramids of Userkaf and Unas stand on ground of their own.
  const u=Math.max(Math.hypot(Math.max(Math.abs(p-207)-55,0),Math.max(Math.abs(q+230)-90,0)),0),w=Math.hypot(Math.max(Math.abs(p+110)-90,0),Math.max(Math.abs(q-346)-42,0))
  return natural*soft(Math.min(d,u,w),0,110)
}
