import {fineSteel} from './steelShip.js'
import {steelFittings} from './steelFittings.js'

// Builds the finest model of a steel ship beside the picture, for steelYard() in src/steelShip.js.
onmessage=({data:name})=>{
  const {mesh,lines}=fineSteel(name,steelFittings)
  const flat=g=>g&&{index:g.index?.array,parts:Object.entries(g.attributes).map(([key,a])=>[key,a.array,a.itemSize,a.normalized])},all=[flat(mesh),flat(lines)]
  postMessage([name,...all],all.filter(Boolean).flatMap(g=>[...g.index?[g.index.buffer]:[],...g.parts.map(p=>p[1].buffer)]))
}
