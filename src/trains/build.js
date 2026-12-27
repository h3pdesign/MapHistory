import {railKit} from './parts.js'
import {steamers} from './steam.js'
import {motors} from './motors.js'
import {motorOf} from '../motors.js'

export const trainForms={...steamers,...motors}
// Gauge in metres where it is not that of Stephenson.
const gauges={siemens:.48,darjeeling:.61,d51:1.067,garratt:1,russianE:1.524}

/** The model of a train by its id, such as rail-mallard, for src/planeStage.js. run(seconds) lets wheels and rods move on, at the pace that is heard, but no faster than the eye can follow. */
export function buildTrain(entry,fine=1,{bare}={}){
  const id=entry.slice(5),k=railKit(gauges[id],fine)
  // Without the rails the measures are those of the train alone.
  if(bare)k.track=()=>{}
  trainForms[id](k)
  const {cycle,...model}=k.made(),speed=Math.min(9,motorOf(entry).pace),movers=model.group.children.filter(m=>model.parts[m.userData.part]?.kind==='motion').map(m=>[m,model.parts[m.userData.part]])
  let gone=0
  return {...model,earth:['#7a7266','#5f6b3c'],run(seconds){
    gone+=seconds*speed
    // The same place comes back after any whole turn, the shared number only grows.
    for(const [mesh,part] of movers)mesh.matrix.multiplyMatrices(part.base,part.pose(gone))
  }}
}
