import * as T from 'three'
import {cannons,buildCannon} from './land/cannons.js'
import {buildGun} from './land/guns.js'

const up=new T.Vector3(0,1,0)
/** The guns of a battle as small models. list holds the id of the model of each battery. */
export function battleGuns(scene,list){
  const models=new Map(),sky=new T.HemisphereLight('#ffffff','#8a8068',1),sun=new T.DirectionalLight('#ffffff',1)
  scene.add(sky,sun)
  // A soft dark patch keeps the wheels on the ground.
  const patch=new T.CircleGeometry(.52,20).rotateX(-Math.PI/2),dark=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
    vertexShader:'varying vec2 v;void main(){v=position.xz/.52;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.03,.03,.04,.5*smoothstep(1.,.35,length(v)));}'})
  const batteries=list.map(id=>{
    if(!models.has(id))models.set(id,(Object.hasOwn(cannons,id)?buildCannon:buildGun)(id,.34))
    const {group,box,length}=models.get(id),battery=new T.Group(),gun=group.clone(),under=new T.Mesh(patch,dark)
    gun.scale.setScalar(1/length)
    gun.position.set(-(box.max.x+box.min.x)/2/length,-box.min.y/length,0)
    under.position.y=.03
    battery.add(under,gun)
    scene.add(battery)
    return {battery,gun,rest:gun.position.x}
  })
  return {
    light({uSun,uSunColour,uZenith,uHorizon,uLight}){
      sun.position.copy(uSun.value);sun.color.setRGB(...uSunColour.value.toArray());sun.intensity=1.25
      sky.color.setRGB(...uZenith.value.clone().add(uHorizon.value).addScalar(uLight.value).toArray());sky.groundColor.copy(sky.color).multiplyScalar(.45);sky.intensity=1.7
    },
    /** at is the place on the terrain or null, yaw the way it fires, length that of the drawn gun, kick how far it recoils, from 0 to 1. */
    put(i,at,yaw,length,kick=0){
      const {battery,gun,rest}=batteries[i]
      battery.visible=!!at
      if(!at)return
      battery.position.copy(at)
      battery.quaternion.setFromAxisAngle(up,-yaw)
      battery.scale.setScalar(length)
      gun.position.x=rest-kick*.16
    },
    dispose(){for(const thing of [...models.values(),patch,dark])thing.dispose()}
  }
}
