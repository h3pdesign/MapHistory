import * as T from 'three'
import {shapes,materials,lean} from './battleGrowth.js'

// What was built on a beach against a landing: rows of obstacles before the high-water line, and bunkers behind it.
// They are drawn larger than they were, like the troops. One unit of the plan at Omaha is 7.3 m.
const iron='#5a4f46',wood='#6e5c45',concrete='#a29d90'
const beam=(s,from,to,thick,colour)=>{
  const a=new T.Vector3(...from),b=new T.Vector3(...to),way=b.clone().sub(a)
  return s.add(new T.BoxGeometry(thick,way.length(),thick).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),way.clone().normalize())).translate(...a.add(b).multiplyScalar(.5).toArray()),colour)
}
const forms={
  // Three rails crossed
  hedgehog:s=>{beam(s,[-.5,0,-.3],[.5,.95,.3],.09,iron);beam(s,[.5,0,-.3],[-.5,.95,.3],.09,iron);beam(s,[0,0,.58],[0,.95,-.5],.09,iron)},
  // A log on a trestle, sloping up towards the land, with a mine at its end
  ramp:s=>{beam(s,[-1,0,0],[.9,1,0],.11,wood);beam(s,[.55,0,-.4],[.6,.9,0],.09,wood);beam(s,[.55,0,.4],[.6,.9,0],.09,wood);s.add(new T.CylinderGeometry(.13,.13,.08,8).translate(.86,1.06,0),iron)},
  // Element C, a steel gate with its props
  gate:s=>{for(const z of [-.7,0,.7]){beam(s,[-.4,0,z],[-.4,1.2,z],.09,iron);beam(s,[-.4,1.1,z],[1,0,z],.08,iron)}for(const y of [.15,.65,1.15])beam(s,[-.4,y,-.85],[-.4,y,.85],.09,iron)},
  // A casemate: thick front with a slit, wings, flat roof under grass
  bunker:s=>{s.add(new T.BoxGeometry(1.5,.72,1.9).translate(0,.36,0),concrete).add(new T.BoxGeometry(1.7,.2,2.15).translate(.03,.8,0),concrete).add(new T.BoxGeometry(.08,.2,.8).translate(.76,.45,0),'#1d1b18')
    .add(new T.BoxGeometry(.6,.6,.22).translate(.9,.3,1.05),concrete).add(new T.BoxGeometry(.6,.6,.22).translate(.9,.3,-1.05),concrete).add(new T.BoxGeometry(1.35,.1,1.8).translate(-.05,.94,0),'#6d7f48')
    .add(new T.CylinderGeometry(.04,.05,.6,6).rotateZ(Math.PI/2).translate(.98,.46,0),iron)}
}
/**
 * @param line the high-water line from west to east in units of the plan, the sea north of it
 * @param bunkers places of the strongpoints
 */
export function works(scene,uniforms,{at,line,bunkers}){
  const lots={hedgehog:[],ramp:[],gate:[],bunker:[]},steps=[],meshes=[],[solid,shadow]=materials(uniforms,false),trash=[solid,shadow]
  // One place for each unit of the line, with the way out to sea
  for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[dx,dy]=[line[i][0]-x,line[i][1]-y],long=Math.hypot(dx,dy)
    for(let d=0;d<long;d++)steps.push([x+dx*d/long,y+dy*d/long,dy/long,-dx/long])
  }
  const out=([x,y,ox,oy],far,turn)=>[x+ox*far,y+oy*far,Math.atan2(oy,ox)+turn]
  // Hedgehogs in two and a half rows about 130 yards out, logs with mines behind the gates, which stood 250 yards out
  steps.forEach((p,i)=>{
    const loose=Math.sin(i*12.9)*.9
    if(i%6===0)lots.hedgehog.push(out(p,15+loose,i))
    if(i%6===3)lots.hedgehog.push(out(p,18+loose,i*1.7))
    if(i%12===5)lots.hedgehog.push(out(p,21+loose,i*2.3))
    if(i%8===2)lots.ramp.push(out(p,26+loose,Math.PI))
    // Gates in groups with wide gaps between them
    if(i%7===0&&i%90<50)lots.gate.push(out(p,31+loose*.4,0))
  })
  for(const [x,y] of bunkers){
    const near=steps.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-y)<Math.hypot(a[0]-x,a[1]-y)?b:a)
    lots.bunker.push([x,y,Math.atan2(near[3],near[2])])
  }
  const size={hedgehog:1.7,ramp:1.8,gate:1.9,bunker:4}
  for(const name in lots){
    const s=shapes();forms[name](s)
    const solidForm=s.made(),list=lots[name],iAt=new T.InstancedBufferAttribute(new Float32Array(list.flatMap(([x,y,turn])=>[...at([x,y]),size[name],turn])),4),iTint=new T.InstancedBufferAttribute(new Float32Array(list.length*3).fill(1),3)
    for(const [g,material,order] of [[solidForm,solid,0],[lean(solidForm,true),shadow,1]]){
      g.setAttribute('iAt',iAt);g.setAttribute('iTint',iTint);g.instanceCount=list.length
      const mesh=new T.Mesh(g,material)
      mesh.frustumCulled=false;mesh.renderOrder=order
      scene.add(mesh);trash.push(g);meshes.push(mesh)
    }
  }
  return {show(on){for(const m of meshes)m.visible=on},dispose(){for(const x of trash)x.dispose()}}
}
