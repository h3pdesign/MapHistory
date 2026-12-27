import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {rocketForms} from './rocketForms.js'
import {company as crew,craftForms,flower,leftForms,roverForms,suit} from './craftForms.js'
import {build,solid as whole} from './shapes.js'

/* Models of the rockets, spacecraft and landers. Their shapes stand in rocketForms.js and craftForms.js; the simple solids here build the pads and the ground.
   A rocket is as tall as its real height in metres, a spacecraft about one unit; the scene gives every model its size
   on the screen. The nose points along +y. */

export const WHITE='#eef0ee',GREY='#9aa1a8',STEEL='#c3c9ce',GOLD='#d9a441',ORANGE='#c96f32',GREEN='#6f7f6a',RED='#c0392b',DARK='#4a4f57'
export const tint=(geometry,colour)=>{
  const g=geometry.index?geometry.toNonIndexed():geometry,c=new T.Color(colour),n=g.attributes.position.count,colours=new Float32Array(n*3)
  for(let i=0;i<n;i++)colours.set([c.r,c.g,c.b],i*3)
  g.setAttribute('color',new T.BufferAttribute(colours,3))
  g.deleteAttribute('uv')
  return g
}
export const put=(g,[x=0,y=0,z=0]=[],[a=0,b=0,c=0]=[])=>g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(a,b,c)).setPosition(x,y,z))
/** A tube or cone from height a to height b. */
export const tube=(a,b,r,top,colour,at=[0,0],sides=20)=>put(tint(new T.CylinderGeometry(top,r,b-a,sides),colour),[at[0],(a+b)/2,at[1]])
export const box=(size,at,colour,turn)=>put(tint(new T.BoxGeometry(...size),colour),at,turn)
/** A rod between two points. */
export function rod(a,b,r,colour,end=r){
  const from=new T.Vector3(...a),to=new T.Vector3(...b),line=to.clone().sub(from),g=tint(new T.CylinderGeometry(end,r,line.length(),7),colour)
  return g.applyMatrix4(new T.Matrix4().compose(from.add(to).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),line.normalize()),new T.Vector3(1,1,1)))
}
export const ring=(n,make,start=0)=>Array.from({length:n},(_,i)=>make(start+i*2*Math.PI/n,i)).flat()
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12,side:T.DoubleSide})
export function solid(name,...parts){
  const mesh=new T.Mesh(mergeGeometries(parts.flat(Infinity)),metal)
  mesh.name=name
  return mesh
}

function glow(r,h){
  const g=new T.ConeGeometry(r,h,14,1,true).rotateX(Math.PI).translate(0,-h/2,0),colours=[]
  for(let i=0;i<g.attributes.position.count;i++){const k=1+g.attributes.position.getY(i)/h;colours.push(1,.4+.5*k,.1+.6*k*k,k*k*.8)}
  g.setAttribute('color',new T.Float32BufferAttribute(colours,4))
  const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
  // After the ground of the launch and landing sites, which would cover it
  mesh.renderOrder=5
  return mesh
}
// The shapes are built once and shared by all models of the same kind. Every model gets meshes of its own, so that its parts can move.
const shelf=new Map()
function kept(key,form,full=true){
  key+=full
  if(!shelf.has(key))shelf.set(key,build(full,form))
  return shelf.get(key).map(m=>m.clone())
}
/** The rocket of a mission, one unit tall, with its stages by name. */
export function rocket(name){
  const height=rocketHeight(name),stages=kept('rocket '+name,rocketForms[name][1]),group=new T.Group(),inner=new T.Group(),wide=name==='sls'?2.6:name==='saturnv'?3.2:Math.min(1.3,height*.032)
  const flame=glow(wide,height*.3)
  flame.position.y=-2
  inner.add(...stages,flame)
  inner.scale.setScalar(1/height)
  inner.position.y=-.5
  group.add(inner)
  return {group,stages:Object.fromEntries(stages.map(s=>[s.name,s])),flame,height}
}
export const rocketHeight=name=>rocketForms[name][0]
/** The spacecraft and lander, with its parts by name: command, service, capsule, descent, ascent. Without `full` it is light, for many at once. */
export function spacecraft(name,full=true){
  const group=new T.Group(),parts=Object.fromEntries(kept('craft '+name,craftForms[name],full).map(p=>[p.name,p]))
  group.add(...Object.values(parts))
  return {group,parts}
}
/* What stands on the Moon. One unit of a model in metres, from the published width or height of the craft. */
const metres={apollo:7.6,apollorover:7.6,surveyor:3.6,luna9:2,luna13:2,luna16:4,lunokhod:4,change:4.2,changereturn:4.2,vikram:4,slim:4,novac:4.2,blueghost:2.9,smalllander:2.8,luna2:1.7,ranger:4}
const roverMetres={apollorover:3.3,lunokhod:2.7,change:2.2,vikram:1.6}
export const metresOf=name=>metres[name]||4
export const roverMetresOf=name=>roverMetres[name]||1.9
/** What the crew left at the instruments and mirrors. One unit is a metre. */
export const thing=name=>kept(name,()=>[whole(name,leftForms[name]())])[0]
/** The remains of a craft that struck the ground: a fresh crater with rays, and pieces of the craft. How they lie is made up. */
export function wreck(name){
  const group=new T.Group(),body=spacecraft(name),parts=body.parts,pieces=[],points=[],colours=[],dark=new T.Color('#474645'),light=new T.Color('#8f8e8b'),edge=new T.Color('#5f5d5b'),n=48
  // Bowl, rim and a blanket of bright dust that thins out
  const rows=[[0,-.16],[.3,-.14],[.55,-.02],[.68,.1],[.85,.05],[1.15,.012],[1.7,.004]]
  for(let r=0;r<rows.length-1;r++)for(let i=0;i<n;i++){
    const at=(k,j)=>{const a=j%n/n*2*Math.PI,[d,y]=rows[k],w=1+(k>3?.09:.05)*Math.sin(a*5+k)+(k>4?.07*Math.sin(a*11):0);return [Math.cos(a)*d*w,y*(1+.3*Math.sin(a*3+1)),Math.sin(a)*d*w]}
    for(const [k,j] of [[r,i],[r,i+1],[r+1,i],[r,i+1],[r+1,i+1],[r+1,i]]){points.push(...at(k,j));const c=dark.clone().lerp(light,k<2?0:k===2?.35:k===3?1:.7);if(k>4)c.lerp(edge,k===5?.45:1);colours.push(c.r,c.g,c.b)}
  }
  const ground=new T.BufferGeometry()
  ground.setAttribute('position',new T.Float32BufferAttribute(points,3));ground.setAttribute('color',new T.Float32BufferAttribute(colours,3));ground.computeVertexNormals()
  let seed=name.length*7+3
  const chance=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<22;i++){const a=chance()*6.283,d=.35+chance()*1.05,k=.03+.07*chance();pieces.push(box([k*1.6,k*.4,k],[Math.cos(a)*d,.03+(d<.8?.05:0),Math.sin(a)*d],[STEEL,GOLD,GREY,DARK][i%4],[chance()*2,chance()*6,chance()*2]))}
  for(const o of Object.values(parts))o.visible=!['cabin'].includes(o.name)
  body.group.rotation.set(.35,.6,1.95);body.group.position.set(.12,.3,.05);body.group.scale.setScalar(.8)
  const crater=new T.Mesh(ground,metal)
  crater.name='floor'
  const all=new T.Group()
  all.add(crater,solid('pieces',pieces),body.group)
  all.scale.setScalar(.42)
  // The bowl must not lie below the ground of the landing site, which would hide it.
  all.position.y=.08
  group.add(all)
  return group
}
/** The rover of a craft, or one of the crew for `walk`. */
export const rover=name=>name==='walk'?kept(name,()=>[whole('rover',suit())])[0]:roverForms[name]?kept('rover '+name,roverForms[name])[0]:null
export function flame(){const f=glow(.09,.5);f.visible=false;return f}
/** Three round parachutes for the way down to the sea. */
export function parachutes(n=3){
  const group=new T.Group()
  group.add(solid('chutes',ring(n,a=>{
    const x=n>1?Math.cos(a)*.42:0,z=n>1?Math.sin(a)*.42:0,parts=[],many=n>1?16:24
    for(let i=0;i<many;i++){
      const q=i*2*Math.PI/many;parts.push(put(tint(new T.SphereGeometry(.42,2,10,q,2*Math.PI/many,.08,1.3),i%4<2?WHITE:ORANGE),[x,1.25,z]))
      parts.push(rod([x-Math.cos(q)*.409,1.33,z+Math.sin(q)*.409],[x*.25,.72,z*.25],.0022,WHITE))
    }
    return [...parts,rod([x*.25,.72,z*.25],[0,.5,0],.006,WHITE)]
  })))
  return group
}
/** A mission's craft as it stood or lay on the Moon after its arrival, with its feet at height 0. One unit is metresOf(craft) metres. */
export function standing(m){
  if(m.g==='crash'||m.id==='luna2'||m.id==='ranger7')return wreck(m.craft)
  const group=new T.Group()
  if(m.craft==='luna9'){
    group.add(...kept('flower',flower))
    return group
  }
  const {parts}=spacecraft(m.craft),body=new T.Group()
  for(const name of ['descent','ascent','capsule'])if(parts[name]&&!(m.craft==='orion'))body.add(parts[name])
  // Odysseus leaned on a rock, Athena lay on its side, SLIM stood on its nose.
  const [tilt,up]={im1:[-.52,.21],im2:[-1.62,.5],slim:[1.5,.24]}[m.id]||[0,0]
  body.rotation.z=tilt;body.position.y=up
  group.add(body)
  if(m.craft.startsWith('apollo'))group.add(...kept('company',()=>[whole('company',crew())]))
  return group
}
export const models={rockets:Object.keys(rocketForms),craft:Object.keys(craftForms)}
