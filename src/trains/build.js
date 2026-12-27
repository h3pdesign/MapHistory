import {railKit} from './parts.js'
import {steamers} from './steam.js'
import {motors} from './motors.js'

export const trainForms={...steamers,...motors}
// Gauge in metres where it is not that of Stephenson, wheel that sets the pace and its turns a second under steam. Others roll at nine metres a second.
const gauges={siemens:.48,darjeeling:.61,d51:1.067,garratt:1,russianE:1.524},steam={locomotion:[.61,.7],adler:[.686,1.2],crampton:[1.05,1.3],jupiter:[.787,1.4],stirling:[1.232,1.25],t3:[.55,1.6],darjeeling:[.33,1.8],garratt:[.686,1.5],bigboy:[.864,1.4]},wheel={p8:.875,s36:.935,russianE:.66,a3:1.016,br01:1,d51:.7,br52:.7,r141:.8255,qj:.75,br05:1.15,mallard:1.016,j611:.889}
const pace=id=>{const [r,turns]=steam[id]||(wheel[id]?[wheel[id],1.7]:[]);return r?r*2*Math.PI*turns:id==='siemens'?1.9:9}

/** The model of a train by its id, such as rail-mallard, for src/planeStage.js. run(seconds) lets wheels and rods move on. */
export function buildTrain(entry,fine=1){
  const id=entry.slice(5),k=railKit(gauges[id],fine)
  trainForms[id](k)
  const {cycle,...model}=k.made(),speed=pace(id),movers=model.group.children.filter(m=>model.parts[m.userData.part]?.kind==='motion').map(m=>[m,model.parts[m.userData.part]])
  let gone=0
  return {...model,earth:['#7a7266','#5f6b3c'],run(seconds){
    gone+=seconds*speed
    // The same place comes back after any whole turn, the shared number only grows.
    for(const [mesh,part] of movers)mesh.matrix.multiplyMatrices(part.base,part.pose(gone))
  }}
}
