// The docking game as plain numbers, without a picture: a ship in front of its port, in metres and seconds. benches.js draws it.
export const START={x:3.2,y:-2.1,z:60,vx:0,vy:0,vz:.5}
const PUSH={left:['vx',-.06],right:['vx',.06],up:['vy',.06],down:['vy',-.06],ahead:['vz',.15],back:['vz',-.15]}
export const WIDE=.25,FAST=.35
export const begin=()=>({...START,fuel:40,pushes:0,end:''})
/** One short burst of a thruster. The ship keeps the speed afterwards, as nothing brakes it out there. */
export function push(s,way){
  if(s.end||!s.fuel)return s
  const [axis,by]=PUSH[way]
  return {...s,[axis]:s[axis]+by,fuel:s.fuel-1,pushes:s.pushes+1}
}
/** The ship after t seconds. end becomes docked, off (beside the port), fast or lost. */
export function drift(s,t){
  if(s.end)return s
  const n={...s,x:s.x+s.vx*t,y:s.y+s.vy*t,z:s.z-s.vz*t}
  if(n.z<=0){n.z=0;n.end=Math.hypot(n.x,n.y)>WIDE?'off':s.vz>FAST||Math.hypot(s.vx,s.vy)>.13?'fast':'docked'}
  else if(n.z>120||Math.hypot(n.x,n.y)>25)n.end='lost'
  return n
}
