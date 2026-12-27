import {fineSteel} from './steelShip.js'
import {steelFittings} from './steelFittings.js'
import './smallCraft.js'

// Builds the finer models of steel ships beside the picture, for steelYard() in src/steelShip.js.
onmessage=({data:[key,name,detail]})=>{
  const {mesh,lines}=fineSteel(name,detail,steelFittings)
  const flat=g=>g&&{index:g.index?.array,parts:Object.entries(g.attributes).map(([key,a])=>[key,a.array,a.itemSize,a.normalized])},all=[flat(mesh),flat(lines)]
  postMessage([key,...all],all.filter(Boolean).flatMap(g=>[...g.index?[g.index.buffer]:[],...g.parts.map(p=>p[1].buffer)]))
}
