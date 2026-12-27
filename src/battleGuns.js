import * as T from 'three'
import {cannons,buildCannon} from './land/cannons.js'
import {buildGun} from './land/guns.js'

const up=new T.Vector3(0,1,0)
/** From afar a gun is a tube between two wheels: one drawing, in the colours of the fine one. */
function outline({group,box,length}){
  const [wood,metal]=['wood','metal'].map((_,k)=>{
    const all=group.children.map(m=>m.material).filter(m=>(m.metalness>.3)===(k===1))
    return all.length?all[0].map?new T.Color('#6b6a4c'):all[0].color:new T.Color(k?'#5d5a50':'#6b5a3c')
  })
  const pos=[],colour=[],high=(box.max.y-box.min.y)/length,wide=(box.max.z-box.min.z)/length,r=Math.min(.24,high*.42)
  const add=(g,c)=>{const p=(g.index?g.toNonIndexed():g).attributes.position;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));colour.push(c.r,c.g,c.b)}g.dispose()}
  for(const side of [-1,1]){
    const z=side*wide*.42
    add(new T.TorusGeometry(r*.9,r*.11,3,10).translate(.12,r,z),wood)
    for(let k=0;k<3;k++)add(new T.BoxGeometry(r*1.7,r*.1,r*.08).rotateZ(k*Math.PI/3).translate(.12,r,z),wood)
  }
  add(new T.BoxGeometry(.03,.03,wide*.8).translate(.12,r,0),wood)
  add(new T.BoxGeometry(.62,.055,wide*.16).rotateZ(Math.atan2(r,.55)).translate(-.18,r*.6,0),wood)
  add(new T.CylinderGeometry(.032,.055,.6,7).rotateZ(-Math.PI/2+.05).translate(.18,r*1.35,0),metal)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colour,3))
  g.computeVertexNormals()
  return g
}
/** The guns of a battle as small models. list holds the id of the model of each battery. */
export function battleGuns(scene,list){
  const models=new Map(),sky=new T.HemisphereLight('#ffffff','#8a8068',1),sun=new T.DirectionalLight('#ffffff',1)
  scene.add(sky,sun)
  // A soft dark patch keeps the wheels on the ground.
  const patch=new T.CircleGeometry(.52,20).rotateX(-Math.PI/2),dark=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
    vertexShader:'varying vec2 v;void main(){v=position.xz/.52;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.03,.03,.04,.5*smoothstep(1.,.35,length(v)));}'})
  let finest=null,asked=false
  /** Loads the fine models once somebody goes that near. */
  const fetchFinest=async()=>{
    asked=true
    const [a,b]=await Promise.all([import('./land/fineCannons.js'),import('./land/fineGuns.js')]).catch(()=>[])
    if(a)finest={...a,...b}
  }
  const model=(id,fine)=>{
    const key=id+!!fine
    if(!models.has(key))models.set(key,(Object.hasOwn(cannons,id)?fine?fine.fineCannon:buildCannon:fine?fine.fineGun:buildGun)(id,fine?.4:.34))
    return models.get(key)
  }
  const place=(id,fine)=>{
    const {group,box,length}=model(id,fine),gun=group.clone()
    // There is nothing around to mirror, so that bare metal would be black.
    if(fine)group.traverse(m=>{if(m.isMesh&&!m.userData.dull){m.userData.dull=true;for(const x of [m.material].flat())if(!x.userData.dull){x.userData.dull=true;x.metalness*=.45}}})
    gun.scale.setScalar(1/length)
    gun.position.set(-(box.max.x+box.min.x)/2/length,-box.min.y/length,0)
    return gun
  }
  const plain=new T.MeshLambertMaterial({vertexColors:true}),outlines=new Map(list.map(id=>[id,null]))
  for(const id of outlines.keys()){
    // A gun behind armour has no wheels to show, and is plain enough as it is.
    const m=model(id),corners=m.group.children.reduce((n,{geometry:g})=>n+(g.index||g.attributes.position).count,0)
    if(corners>4500)outlines.set(id,outline(m))
  }
  const batteries=list.map(id=>{
    const battery=new T.Group(),under=new T.Mesh(patch,dark),forms=[null,place(id),outlines.get(id)?new T.Mesh(outlines.get(id),plain):place(id)]
    under.position.y=.03
    battery.add(under,forms[1],forms[2])
    scene.add(battery)
    return {id,battery,forms}
  })
  return {
    light({uSun,uSunColour,uZenith,uHorizon,uLight}){
      sun.position.copy(uSun.value);sun.color.setRGB(...uSunColour.value.toArray());sun.intensity=1.25
      sky.color.setRGB(...uZenith.value.clone().add(uHorizon.value).addScalar(uLight.value).toArray());sky.groundColor.copy(sky.color).multiplyScalar(.45);sky.intensity=1.7
    },
    /** at is the place on the terrain or null, yaw the way it fires, length that of the drawn gun, kick how far it recoils, from 0 to 1. level: 0 every detail, 1 medium, 2 from afar. */
    put(i,at,yaw,length,kick=0,level=1){
      const {id,battery,forms}=batteries[i]
      battery.visible=!!at
      if(!at)return
      battery.position.copy(at)
      battery.quaternion.setFromAxisAngle(up,-yaw)
      battery.scale.setScalar(length)
      // The finest form is only made when somebody goes that near.
      if(!level&&!forms[0]){
        if(finest)battery.add(forms[0]=place(id,finest))
        else{level=1;if(!asked)fetchFinest()}
      }
      forms.forEach((gun,k)=>{
        if(!gun)return
        gun.visible=k===level
        gun.userData.rest??=gun.position.x
        gun.position.x=gun.userData.rest-kick*.16
      })
    },
    dispose(){for(const thing of [...models.values(),...[...outlines.values()].filter(Boolean),plain,patch,dark])thing.dispose()}
  }
}
