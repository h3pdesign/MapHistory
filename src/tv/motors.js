// The sound of a vehicle for the TV app: works out the same loops as the website, see src/motorSound.js. TV/MotorSound.swift plays them.
import {artilleryShot} from '../artillerySound.js'
import {tankShot} from '../tankSound.js'
import {smallArms,shotOf} from '../smallArms.js'
import {cannonShot} from '../shipCannon.js'
import {motorLoops,hornOf} from '../motorSound.js'
export {modelFoley} from '../modelFoley.js'

let made=[]
/** order holds {drive, name, passing}, the last for what comes by in a battle. Gives how the loops are played; samples() then gives each of them. */
export function motor(order){
  const {drive:m,name,passing}=JSON.parse(order)
  made=motorLoops(m,name,passing)
  return JSON.stringify({
    lag:m.engines?.[0].big||m.drive==='steam'?1.8:m.drive==='jet'?2.4:1,tank:!!m.tracks,horn:m.horn&&!passing?{tones:hornOf(m.length,name),long:m.length>150?2.1:1.3}:undefined,
    loops:made.map(({copies,idle,run,slow,fast})=>({copies,idle,run,slow,fast}))
  })
}
export const samples=i=>made[i].data

/** The stand and the battle send the same physical bore and gun profile. Mono, 32 kHz. */
export function discharge(profile,seed){
  const shot=JSON.parse(profile),kind=smallArms[shot.arm]?.kind
  if(kind)return shotOf(kind,32000,seed).data
  if(shot.gun)return cannonShot(shot.gun,seed)
  if(shot.tankSpeed&&shot.cal>.03)return tankShot({mm:shot.cal*1000,speed:shot.tankSpeed},seed)
  return artilleryShot(shot,seed)
}
