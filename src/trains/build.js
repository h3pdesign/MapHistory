import {railKit} from './parts.js'
import {steamers} from './steam.js'
import {motors} from './motors.js'
import {motorOf} from '../motors.js'

export const trainForms={...steamers,...motors}
// Gauge in metres where it is not that of Stephenson.
const gauges={siemens:.48,darjeeling:.61,d51:1.067,garratt:1,russianE:1.524,puffingbilly:1.519,fairlie:.597,harz:1,rhbkroko:1,p36:1.524,rapit:1.067}

/** The model of a train by its id, such as rail-mallard, for src/planeStage.js. run(seconds) lets wheels and rods move on, at the pace that is heard, but no faster than the eye can follow. */
export function buildTrain(entry,fine=1,{bare}={}){
  const id=entry.slice(5),k=railKit(gauges[id],fine)
  // Without the rails the measures are those of the train alone.
  if(bare)k.track=()=>{}
  trainForms[id](k)
  const {cycle,...model}=k.made(),drive=motorOf(entry),speed=Math.min(9,drive.pace),movers=model.group.children.filter(m=>model.parts[m.userData.part]?.kind==='motion').map(m=>[m,model.parts[m.userData.part]])
  let gone=0
  // The same place comes back after any whole turn, the shared number only grows.
  const roll=()=>{for(const [mesh,part] of movers)mesh.matrix.multiplyMatrices(part.base,part.pose(gone))},round=2*Math.PI*k.steam.driver
  return {...model,earth:['#7a7266','#5f6b3c'],run(seconds){gone+=seconds*speed;roll()},
    // Steam locomotives go by the beats that are heard: turns of the driving wheels, see turns() of src/motorSound.js.
    ...drive.power==='steam'&&{steam:k.steam,turns:()=>gone/round,turn(turns){gone=turns*round;roll()}}}
}
