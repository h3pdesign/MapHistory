import {buildAboard} from './build.js'
import {buildMen} from './men.js'
import {columns,floors,openSky} from '../walkGround.js'

// Builds the ship, finds out where one can stand on her, and how much light each place gets, beside the picture.
onmessage=({data:{unit}})=>{
  const {mesh,ropes,men,lamps,links}=buildAboard(),a=mesh.attributes
  // Hull below the water is never seen.
  const index=new Uint32Array(mesh.index.array),cut=columns({parts:[{position:a.position.array,index,mount:a.aMount.array}],lines:ropes.ends,box:[-128,132,-19,19],low:3,high:38})
  const ground=floors(cut),sky=openSky(cut,unit)
  const parts=Object.entries(a).map(([key,q])=>[key,q.array,q.itemSize,q.normalized])
  postMessage({index,parts,ropes,men,lamps,links,ground,sky},[index.buffer,...parts.map(p=>p[1].buffer),ropes.ends.buffer,ropes.colour.buffer,ground.start.buffer,ground.level.buffer,ground.head.buffer,ground.ok.buffer,sky.data.buffer])
  // The men follow, so that nobody waits for them.
  const crew=buildMen();postMessage({crew},crew.flatMap(m=>m.grades.flatMap(g=>Object.values(g).map(a=>a.buffer))))
}
