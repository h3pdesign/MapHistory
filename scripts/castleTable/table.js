import * as T from 'three'
import {frame} from '../../src/battleMuseum/table.js'

// Sets a castle in 3D on a table for the museum of castles: a square piece of its land with the castle on it, sawn off on four
// sides, in the wooden frame of the tables of battles. Only scripts/castle-pictures.mjs uses this.
const rad=Math.PI/180
/** The piece of land: [x, z, half its width, bearing it is seen from]. A castle may name its own as `table`, otherwise it follows from its views. */
export const piece=({table,home,mini})=>table||[(home[0][0]+(mini?mini.view[0][0]:home[0][0]))/2,(home[0][2]+(mini?mini.view[0][2]:home[0][2]))/2,Math.max(home[3]*.38,mini?mini.view[3]*.3:0),mini?mini.view[1]:home[1]]

/** Draws the table on the canvas of stage, the stage of src/castles/view.js, on a clear ground, wide by high pixels large. */
export function setTable(stage,wide,high){
  const {scene,camera,renderer,ground,solid,dome,water}=stage.parts(),[x,z,half,from]=piece(stage.castle)
  // A first small picture sets up light and shade.
  renderer.setPixelRatio(1);renderer.setSize(64,64,false);stage.paint()
  dome.visible=false;scene.fog=null;renderer.setClearColor(0,0)
  const table=new T.Group();table.position.set(x,0,z);table.rotation.y=(180-from)*rad;scene.add(table);table.updateMatrixWorld()
  const across=new T.Vector3(1,0,0).applyQuaternion(table.quaternion),deep=new T.Vector3(0,0,1).applyQuaternion(table.quaternion),middle=table.position
  const planes=[across,deep].flatMap(v=>[1,-1].map(k=>new T.Plane().setFromNormalAndCoplanarPoint(v.clone().multiplyScalar(-k),middle.clone().addScaledVector(v,k*half))))
  // The land along the four sides, seen from outside from left to right.
  const steps=240,sides=[0,1,2,3].map(k=>[...Array(steps+1).keys()].map(i=>{
    const a=(i/steps*2-1)*half,turn=k*Math.PI/2,p=[a*Math.cos(turn)+half*Math.sin(turn),-a*Math.sin(turn)+half*Math.cos(turn)],at=table.localToWorld(new T.Vector3(p[0],0,p[1])),land=ground(at.x,at.z)
    return [...p,Math.max(land,water),land<water]
  })),low=Math.min(...sides.flat().map(p=>p[2]))-half*.09
  planes.push(new T.Plane(new T.Vector3(0,1,0),1-low))
  for(const m of solid){m.clippingPlanes=planes;m.clipShadows=true;m.side=T.DoubleSide;m.needsUpdate=true}
  // Earth in layers, and water where the sea was sawn through.
  const at=[],tone=[],index=[],dark=new T.Color('#4d3826'),light=new T.Color('#93714c'),wet=new T.Color('#3f7382')
  for(const side of sides)side.forEach(([px,pz,top,sea],i)=>{
    const n=at.length/3,last=i===steps
    at.push(px,top,pz,px,low-1,pz)
    for(const c of [sea?wet:light,sea?wet.clone().multiplyScalar(.6):dark])tone.push(c.r,c.g,c.b)
    if(!last)index.push(n,n+1,n+2,n+2,n+1,n+3)
  })
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('color',new T.Float32BufferAttribute(tone,3));g.setIndex(index);g.computeVertexNormals()
  const cut=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));cut.receiveShadow=true;table.add(cut)
  const stand=new T.Group();stand.position.y=0;table.add(stand)
  frame(stand,half*2,half*2,-low)
  // Light from the front left, whatever the bearing.
  stage.setSun([from-52,44]);renderer.shadowMap.needsUpdate=true
  const up=31*rad,far=half*7.2,look=new T.Vector3(x,low+half*.42,z),eye=look.clone().addScaledVector(deep,Math.cos(up)*far).add(new T.Vector3(0,Math.sin(up)*far,0))
  camera.fov=25;camera.aspect=wide/high;camera.near=far*.3;camera.far=far*3;camera.position.copy(eye);camera.lookAt(look);camera.updateProjectionMatrix()
  renderer.setSize(wide,high,false);renderer.render(scene,camera)
}
