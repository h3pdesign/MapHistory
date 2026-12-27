// The sound of a vehicle for the TV app: works out the same loops as the website, see src/motorSound.js. TV/MotorSound.swift plays them.
import {motorLoops,hornOf} from '../motorSound.js'

let made=[]
/** order holds {drive, name}. Gives how the loops are played; samples() then gives each of them. */
export function motor(order){
  const {drive:m,name}=JSON.parse(order)
  made=motorLoops(m,name)
  return JSON.stringify({
    lag:m.engines?.[0].big||m.drive==='steam'?1.8:m.drive==='jet'?2.4:1,tank:!!m.tracks,horn:m.horn?{tones:hornOf(m.length,name),long:m.length>150?2.1:1.3}:undefined,
    loops:made.map(({copies,idle,run,slow,fast})=>({copies,idle,run,slow,fast}))
  })
}
export const samples=i=>made[i].data
