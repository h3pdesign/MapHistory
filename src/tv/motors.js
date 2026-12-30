// The sound of a vehicle for the TV app: works out the same loops as the website, see src/motorSound.js. TV/MotorSound.swift plays them.
import {artilleryShot} from '../artillerySound.js'
import {tankShot} from '../tankSound.js'
import {rattleOf,smallArms,shotOf} from '../smallArms.js'
import {cannonShot} from '../shipCannon.js'
import {motorLoops,hornOf,hornSound} from '../motorSound.js'
import {gunNeeds,has,known,loopOf,needs,put,rocketShot} from '../recorded.js'
export {modelFoley} from '../modelFoley.js'

let made=[],horn
/** The recordings that a sound needs and that take() has not been given yet. kind: 'motor' with the drive as text, 'guns', 'foley' or 'sea'. */
export const wants=(kind,drive)=>(kind==='motor'?needs(JSON.parse(drive)):kind==='guns'?gunNeeds:kind==='foley'?['step','splash','sword']:['sea']).filter(n=>known(n)&&!has(n))
/** A recording as TV/MotorSound.swift decoded it: mono, 32 kHz. Without it the calculated sound is heard. */
export const take=(name,data)=>put(name,data)
/** order holds {drive, name, passing}, the last for what comes by in a battle. Gives how the loops are played; samples() then gives each of them. */
export function motor(order){
  const {drive:m,name,passing}=JSON.parse(order)
  made=motorLoops(m,name,passing)
  horn=m.horn&&!passing?hornSound(m,name):undefined
  return JSON.stringify({
    lag:m.engines?.[0].big||m.drive==='steam'?1.8:m.drive==='jet'?2.4:1,tank:!!m.tracks,horn:m.horn&&!passing?{tones:hornOf(m.length,name),long:m.length>150?2.1:1.3,real:!!horn}:undefined,
    loops:made.map(({copies,idle,run,slow,fast})=>({copies,idle,run,slow,fast}))
  })
}
export const samples=i=>made[i].data
/** The recorded horn of the ship that motor() was asked for last. */
export const hornSamples=()=>horn
export const sea=()=>loopOf('sea','sea')
/** A rocket leaves its rail. */
export const rocket=seed=>rocketShot(seed)
/** Two and a half seconds of small arms in a battle of that year. */
export const rattle=(year,seed)=>rattleOf(year,32000,seed)

/** The stand and the battle send the same physical bore and gun profile. Mono, 32 kHz. */
export function discharge(profile,seed){
  const shot=JSON.parse(profile),kind=smallArms[shot.arm]?.kind
  if(kind)return shotOf(kind,32000,seed).data
  if(shot.gun)return cannonShot(shot.gun,seed)
  if(shot.tankSpeed&&shot.cal>.03)return tankShot({mm:shot.cal*1000,speed:shot.tankSpeed},seed)
  return artilleryShot(shot,seed)
}
