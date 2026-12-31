// The animals of the museum of biology for the Apple TV app. The plans and movements are those of src/biology. The app melts the chains of a plan
// into a skin by itself, see TV/Creature.swift. Here the bones are bent for each picture, and what is hard goes along: horns, eyes and feathers.
import * as T from 'three'
import {person} from '../biology/animalStage.js'
import {both,smooth} from '../biology/creature.js'
import {planOf,viewOf} from '../biology/models.js'
import {say} from '../labs/bench.js'
import {modelKit,tint,WOOD} from '../modelKit.js'
import {flush} from './canvas.js'
import {give,plate,show} from './stand.js'

const native=globalThis.native
/** The numbers of a bone for each picture, as in invention.js: its place, its colour and the size of the coat, light of its own and how clear it is. */
export const EACH=20
const coats=['fur','wool','shaggy','hide','scale','feather','wet'],COAT=30
let live=null
const spot=new T.Matrix4

// The app melts balls, not slices. So that balls keep within the outline of a sliced chain, each is no greater than its neighbours and the free ends allow.
const rounded=chain=>{
  const {points}=chain,way=points[0][5]
  if(!way)return chain
  const c=way==='x'?0:1,ends=[points[0],points.at(-1)]
  return {...chain,points:points.map(([x,y,z,r,w])=>{
    const s=c?y:x,fit=Math.min(r,...points.map(q=>Math.hypot(q[3],q[c]-s)),...ends.map(q=>Math.abs(q[c]-s)+q[3]*.6));return [x,y,z,Math.max(r*.6,fit),w]
  })}
}
/** Bones, chains and hard parts of a plan, ready to be put together with those of another. */
function rig(plan){
  const full=both(plan),names=Object.keys(full.bones),group=new T.Group,bones=names.map(()=>new T.Object3D)
  names.forEach((n,i)=>{const [up,x,y,z]=full.bones[n],p=full.bones[up];bones[i].position.set(x-(p?.[1]||0),y-(p?.[2]||0),z-(p?.[3]||0));(p?bones[names.indexOf(up)]:group).add(bones[i])})
  group.updateMatrixWorld(true)
  const root=bones[0],rest=bones.map(b=>b.position.clone()),back=bones.map(b=>b.matrixWorld.clone().invert())
  const pose=(name,{x=0,y=0,z=0})=>{for(const [n,m] of [[name,1],[name+'L',1],[name+'R',-1]]){const i=names.indexOf(n);if(i>=0)bones[i].rotation.set(x*m,y*m,z)}}
  pose.lift=(y,x=0)=>{root.position.set(rest[0].x+x,rest[0].y+y,rest[0].z)}
  pose.slide=(name,x)=>{const i=names.indexOf(name);bones[i].position.x=rest[i].x+x}
  pose.tip=(z,x=0,y=0)=>root.rotation.set(x,y,z)
  return {plan,full,names,bones,back,group,turn(time,way,go=0){plan.move?.(pose,time,way,go);group.updateMatrixWorld(true)}}
}
/** Has the app make the skin. Gives its box. */
function skinned({plan,full,names,...own},from,name){
  const parts=full.chains.map(chain=>smooth(rounded(chain),names)),rows=[]
  parts.forEach((line,n)=>{for(const {a,b,k,bone,colour:c,cut} of line)rows.push(...a,...b,k,bone,c.r,c.g,c.b,n,cut?1:0,names[bone]==='head'||names[bone]==='jaw'?1:0)})
  const {kind='fur',size=.012,paint}=plan.coat||{},fine=Math.round((plan.fine||120)*1.2),made=new Float32Array(native.skin(new Float32Array(rows),fine,plan.sea?7:1)),c=new T.Color
  // The app gives place, slope and colour of each corner, so that a coat can be painted with the code of the website.
  if(paint)for(let i=0;i<made.length;i+=7){c.setRGB(made[i+4],made[i+5],made[i+6]);paint(made[i],made[i+1],made[i+2],c,made[i+3]);made[i+4]=c.r;made[i+5]=c.g;made[i+6]=c.b}
  const hard=[]
  // Eyelids stay away: nobody blinks here, and at rest they would lie over the eyes.
  for(const [bone,g,{colour='#ddd',rough=.5,coat,shiny=0,lid}] of full.extras){
    if(lid)continue
    const p=g.attributes.position.array,n=g.attributes.normal.array,index=g.index?.array,at=names.indexOf(bone)+from,look=coat?COAT+coats.indexOf(coat.kind):0,gloss=Math.min(1,shiny*.6+Math.max(0,.75-rough))
    c.set(colour);if(coat)c.multiplyScalar(.72)
    for(let k=0,count=index?.length??p.length/3;k<count;k++){const i=(index?index[k]:k)*3;hard.push(p[i],p[i+1],p[i+2],n[i],n[i+1],n[i+2],c.r,c.g,c.b,at,look,gloss)}
  }
  native.dress(name,made,new Float32Array(hard),from,COAT+coats.indexOf(kind))
  const box=new T.Box3,spot=new T.Vector3
  for(let i=0;i<made.length;i+=7*5)box.expandByPoint(spot.set(made[i],made[i+1],made[i+2]))
  for(let i=0;i<hard.length;i+=12*3)box.expandByPoint(spot.set(hard[i],hard[i+1],hard[i+2]))
  return {box,size}
}

/**
 * The base below a model that fills the box all, and what the app has to know of it. What swims, flies or floats is held by a rod up to the height pole.
 * off tells how far the model moves to stand in the middle.
 */
export function pedestal(all,{free,pole=0,look,skin}){
  const x0=(all.min.x+all.max.x)/2,z0=(all.min.z+all.max.z)/2,wide=all.max.x-all.min.x,deep=all.max.z-all.min.z,length=Math.max(wide,deep),span=Math.max(length,all.max.y-all.min.y)
  const soil=span*.012,high=span*.05,up=free?span*.16-all.min.y:-all.min.y,long=free?length*.5:Math.max(length*1.08,span*.36),broad=free?Math.max(length*.3,span*.2):Math.max(deep+length*.1,span*.26)
  const kit=modelKit()
  kit.using({kind:0,colour:tint(free?'#55707c':'#6f7a55')},()=>kit.box(0,-soil,0,long*.965,soil,broad*.965-span*.01,{cut:soil*.4}))
  kit.using({kind:WOOD,colour:tint('#4a2a18')},()=>{kit.box(0,-soil-high,0,long,high,broad,{cut:high*.25});kit.box(0,-soil-high*1.31,0,long*1.07,high*.42,broad*1.13,{cut:high*.15})})
  if(free)kit.using({kind:6,colour:tint('#c9a24b')},()=>{const y=pole+up;kit.box(0,0,0,span*.008,y,span*.008,{cut:span*.002})})
  give('stand',kit.made().mesh)
  const sign=Math.min(long*.62,high*.8*1024/192)
  return {off:[-x0,up,-z0],facts:{length:span,beam:deep,box:[all.min.x-x0,0,all.min.z-z0,all.max.x-x0,all.max.y+up,all.max.z-z0],dry:true,land:true,from:-long/2,to:long/2,mid:0,long,wide:broad,sea:soil,high:high*1.31,lip:0,
    plate:[0,-soil-high*.5,broad/2+.004*span,sign,sign*192/1024],look:[look[0],look[1]+3,look[2]||1],skin}}
}

/** Puts an animal on its stand. bench is that of src/labs/bench.js. */
export function animal(id,title,sub){
  return bench=>{
    endCreature()
    const plan=planOf(id),beast=rig(plan),human=rig(person),count=beast.names.length,{box,size}=skinned(beast,0,'beast'),beside=skinned(human,count,'human')
    native.meet('skin','beast','human')
    const free=plan.sea||plan.air,tall=box.max.y-box.min.y
    const place=new T.Vector3(Math.max(box.max.x*.55,box.min.x),free?box.min.y+tall/2-.9:0,box.max.z+.55)
    human.group.position.copy(place);human.group.rotation.y=-1.1;human.group.updateMatrixWorld(true)
    live={beast,human,size,person:beside.size,time:0,way:0,goal:0,deed:0,with:false,numbers:new Float32Array((count+human.names.length)*EACH),before:null,facts:null,plan}
    const name=plate(title,sub)
    /** The base for the animal alone or with the person, and what the app needs to know of it. */
    const base=()=>{
      const all=box.clone()
      if(live.with)all.union(beside.box.clone().applyMatrix4(human.group.matrixWorld))
      Object.assign(live,pedestal(all,{free,pole:box.min.y+tall*.45,look:viewOf(id),skin:[{from:0,count:0,row:0}]}))
      live.before=null
    }
    base();flush();show('plate',name)
    const again=(text,change)=>{const b=bench.button(text,()=>{const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',String(on));change(on)});b.setAttribute('aria-pressed','false')}
    if(!['ham','koko'].includes(id))again(plan.sea?say('Swim','Schwimmen'):plan.air?say('Fly','Fliegen'):say('Walk','Gehen'),on=>{live.goal=on?1:0})
    if(plan.actName)bench.button(say(...plan.actName),()=>{live.deed=.001})
    again(say('Beside a person','Neben einem Menschen'),on=>{live.with=on;base()})
  }
}
const envelope=t=>Math.min(1,t/.5)*Math.min(1,Math.max(0,3.2-t)/.6)
/** Lets the time go on. The places of the bones go to the app as the mesh 'live'. Gives {facts} if there is a new base, true if only something moved, or false. */
export function moveCreature(past){
  if(!live)return false
  const {beast,human,numbers,off}=live
  live.time+=past;live.way+=(live.goal-live.way)*Math.min(1,past*3)
  if(live.deed){live.deed+=past;if(live.deed>3.2)live.deed=0}
  beast.turn(live.time,live.way,live.deed?envelope(live.deed):0)
  let o=0
  for(const own of [beast,human])own.bones.forEach((bone,i)=>{
    const {elements:e}=spot.multiplyMatrices(bone.matrixWorld,own.back[i]),seen=own===beast||live.with
    for(let r=0;r<3;r++)for(let k=0;k<4;k++)numbers[o+r*4+k]=seen?e[k*4+r]+(k===3?off[r]:0):0
    numbers.set(own===beast?[1,1,1,live.size,0,0,0,1]:[.62,.66,.65,live.person,0,0,0,1],o+12)
    o+=EACH
  })
  if(live.before&&numbers.every((v,i)=>v===live.before[i]))return false
  live.before=numbers.slice()
  native.mesh('live',numbers,null)
  const {facts}=live;live.facts=null
  return facts?{facts}:true
}
export function endCreature(){live=null}
