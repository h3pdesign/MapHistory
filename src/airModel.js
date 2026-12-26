import * as T from 'three'
import {buildPlane} from './planeModel.js'
import {buildEarlyPlane} from './earlyPlaneModel.js'
import {planeForms} from './planeForms.js'
import {joined} from './navalPlaneParts.js'
import {navalPlaneForms} from './navalPlaneForms.js'
import {buildPlane as buildNaval,isPlane} from './aircraft.js'
import {airships,buildAirship} from './airships.js'

/** An aircraft of the sea battles for the stand: a fine one from src/navalPlaneForms.js, otherwise the one from src/aircraft.js in the middle of its box. */
export function navalPlane(id,fine=true){
  if(Object.hasOwn(navalPlaneForms,id)){
    const trash=[],made=joined(buildPlane({...navalPlaneForms[id]},fine?{}:{sharp:.7}),trash)
    return {...made,dispose(){made.dispose();for(const t of trash)t.dispose()}}
  }
  const {mesh:shape}=buildNaval(id,2),paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}),body=new T.Mesh(shape,paint),group=new T.Group()
  shape.setAttribute('color',shape.getAttribute('aColour'))
  body.castShadow=body.receiveShadow=true
  group.add(body)
  const box=new T.Box3().setFromObject(group),middle=box.getCenter(new T.Vector3())
  shape.translate(-middle.x,-middle.y,-middle.z)
  box.setFromObject(group)
  const size=box.getSize(new T.Vector3())
  return {group,props:[],length:size.x,span:size.z,belly:box.min.y*.55,box,dispose(){shape.dispose();paint.dispose()}}
}
/** The model of an entry of src/airRegister.js by its id, such as air-spirit, for src/planeStage.js. */
export function buildAir(entry,fine=true){
  const id=entry.slice(4)
  return Object.hasOwn(airships,id)?buildAirship(id,fine):isPlane(id)?navalPlane(id,fine):Object.hasOwn(planeForms,id)?buildPlane(id,fine?{}:{sharp:.75}):buildEarlyPlane(id)
}
