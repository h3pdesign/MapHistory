import * as T from 'three'
import {cannons,buildCannon} from './land/cannons.js'
import {buildGun} from './land/guns.js'

const up=new T.Vector3(0,1,0)
/** The guns of a battle as small models. list holds the id of the model and the colour of the army of each battery. */
export function battleGuns(list){
  const scene=new T.Scene(),models=new Map()
  scene.add(new T.HemisphereLight('#fffaf0','#b5ad97',4.6))
  const sun=new T.DirectionalLight('#fff3dc',6)
  sun.position.set(-.72,.8,-.52)
  scene.add(sun)
  // Each gun stands on a small plate of earth with an edge in the colour of its army, by which it shows against the map.
  const earth=new T.CylinderGeometry(.44,.44,.05,48),edge=new T.CylinderGeometry(.5,.52,.045,48),sand=new T.MeshBasicMaterial({color:'#efe6cf'})
  const batteries=list.map(([id,colour])=>{
    if(!models.has(id))models.set(id,(Object.hasOwn(cannons,id)?buildCannon:buildGun)(id,.34))
    const {group,box,length}=models.get(id),battery=new T.Group(),paint=new T.MeshBasicMaterial({color:colour}),gun=group.clone()
    const plate=new T.Mesh(earth,sand),ring=new T.Mesh(edge,paint)
    gun.scale.setScalar(1/length)
    gun.position.set(-(box.max.x+box.min.x)/2/length,-box.min.y/length,0)
    plate.position.y=-.025
    ring.position.y=-.035
    battery.add(ring,plate,gun)
    scene.add(battery)
    return {battery,paint}
  })
  return {
    scene,
    /** ground is the place on the terrain or null, aim the direction in which it fires, length that of the drawn gun in metres of the terrain. */
    put(i,ground,aim,length){
      const {battery}=batteries[i]
      battery.visible=!!ground
      if(!ground)return
      battery.position.copy(ground)
      battery.quaternion.setFromAxisAngle(up,Math.atan2(-aim.z,aim.x))
      battery.scale.setScalar(length)
    },
    dispose(){for(const thing of [...models.values(),...batteries.map(b=>b.paint),earth,edge,sand])thing.dispose()}
  }
}
