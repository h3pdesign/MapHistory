// Bundle just the room-sized exhibits with sourced measurements, in metres.
// Same meshes and calibration as the side-by-side browser comparison.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import * as T from 'three'
import {craftScale} from '../src/compareData.js'
import {craft} from '../src/modelsData.js'
import {spacecraft,rover} from '../src/moon/craft.js'

const out=process.argv[2]
mkdirSync(out,{recursive:true})
const exhibits=['sputnik1','vanguard1','explorer1','rover-vikram','rover-apollorover'].map(id=>{
  const [scale,measure,source]=craftScale[id],name=craft.find(([key])=>key===id)[1]
  const group=id.startsWith('rover-')?rover(id.slice(6)):spacecraft(id).group
  group.scale.multiplyScalar(scale)
  group.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(group),centre=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3())
  const points=[],normals=[],triangles=[],faces=[],palette=[],paint=new T.Color()
  group.traverse(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld),offset=points.length/3
    g.translate(-centre.x,-box.min.y,-centre.z)
    const {position,normal,color}=g.attributes
    for(const value of position.array)points.push(+value.toFixed(5))
    for(const value of normal.array)normals.push(+value.toFixed(4))
    const indices=g.index?.array??Array.from({length:position.count},(_,i)=>i)
    for(let i=0;i<indices.length;i+=3){
      const hex=paint.fromBufferAttribute(color,indices[i]).getHex()
      if(!palette.includes(hex))palette.push(hex)
      faces.push(palette.indexOf(hex))
      triangles.push(offset+indices[i],offset+indices[i+1],offset+indices[i+2])
    }
    g.dispose()
  })
  if(!points.length||!measure||!source||points.length!==normals.length||!points.every(Number.isFinite)||!normals.every(Number.isFinite)||
     triangles.some(i=>i<0||i>=points.length/3)||faces.length*3!==triangles.length)throw Error(id)
  writeFileSync(join(out,id+'.json'),JSON.stringify({points,normals,triangles,faces,palette}))
  return {id,name,measure,source,width:size.x,height:size.y,depth:size.z}
})
writeFileSync(join(out,'catalogue.json'),JSON.stringify(exhibits))
