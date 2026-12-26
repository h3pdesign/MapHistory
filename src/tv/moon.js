// The globes, landing sites and flights of src/moon/scene.js for the Apple TV app. There is no WebGL there: this takes
// the place of the renderer and gives the app a list of what to draw. TV/MoonStage.swift draws it, so keep the two in step.
import {Vector3,Color} from 'three'
import {createScene} from '../moon/scene.js'
import {flush} from './canvas.js'

const native=globalThis.native,RECORD=32,FIRST=24
/** What a record is: a model in the light, a plain or glowing shape, the globes, the ground of a landing site, a line, the stars. */
const SOLID=0,PLAIN=1,MOON=2,SEA=3,AIR=4,SITE=5,LINE=6,STARS=7
const ids=new WeakMap()
let count=0,numbers=new Float32Array(FIRST+RECORD*64)
function known(geometry){
  let id=ids.get(geometry)
  if(id)return id
  ids.set(geometry,id=++count)
  const a=geometry.attributes,of=name=>a[name]?.array??null
  if(a.instanceStart)native.solid(id,a.instanceStart.data.array,null,null,a.instanceDistanceStart?.data.array??null,null)
  else native.solid(id,of('position'),of('normal'),of('color'),of('uv'),geometry.index?Uint32Array.from(geometry.index.array):null)
  geometry.addEventListener('dispose',()=>{ids.delete(geometry);native.forget(id)})
  return id
}
const at=new Vector3(),tone=new Color()
function kindOf(o){
  const m=o.material
  if(m.isLineMaterial)return LINE
  if(o.isPoints)return STARS
  if(m.isMeshStandardMaterial)return SOLID
  if(m.isShaderMaterial)return AIR
  const own=m.userData.uniforms
  return !own?PLAIN:own.cut?MOON:own.hole?SITE:SEA
}
/** Takes the place of the WebGL renderer: writes the picture down in the order in which three.js draws. */
function writer(){
  const surface=Object.assign(document.createElement('canvas'),{addEventListener(){},tabIndex:0})
  let wide=1,high=1,drawn=0
  return {
    domElement:surface,capabilities:{getMaxAnisotropy:()=>8},
    setPixelRatio(){},setSize(w,h){wide=w;high=h},dispose(){},forceContextLoss(){},
    get drawn(){return drawn},
    render(scene,camera){
      scene.updateMatrixWorld()
      const list=[],view=camera.matrixWorldInverse
      const visit=o=>{
        if(!o.visible)return
        const m=o.material
        if(m&&(m.opacity>0||!m.transparent)){
          o.modelViewMatrix.multiplyMatrices(view,o.matrixWorld)
          list.push({o,m,z:at.setFromMatrixPosition(o.modelViewMatrix).z})
        }
        for(const child of o.children)visit(child)
      }
      visit(scene)
      list.sort((a,b)=>Number(a.m.transparent)-Number(b.m.transparent)||a.o.renderOrder-b.o.renderOrder||(a.m.transparent?a.z-b.z:b.z-a.z)||a.o.id-b.o.id)
      const size=FIRST+RECORD*list.length
      if(numbers.length<size)numbers=new Float32Array(size*2)
      const d=numbers,p=camera.projectionMatrix.elements
      d.set([list.length,wide,high,p[0],p[5],camera.near])
      // The lamps: straight up and toward the sun, as the camera sees them.
      const lamp=scene.children.find(o=>o.isDirectionalLight)
      at.set(0,1,0).transformDirection(view).toArray(d,8)
      at.copy(lamp.position).sub(lamp.target.position).transformDirection(view).toArray(d,12)
      list.forEach(({o,m},i)=>{
        const n=FIRST+RECORD*i,kind=kindOf(o),own=m.userData.uniforms
        d[n]=kind;d[n+1]=known(o.geometry);d[n+2]=m.map?.id??0
        d[n+3]=Number(m.blending===2)+2*Number(m.depthWrite)+4*Number(m.depthTest)+8*m.side
        d.set(o.modelViewMatrix.elements,n+4)
        tone.copy(m.color??tone.set(1,1,1)).toArray(d,n+20)
        d[n+23]=m.opacity
        d.fill(0,n+24,n+RECORD)
        if(kind===MOON)own.cut.value.toArray(d,n+24)
        else if(kind===SITE){own.hole.value.toArray(d,n+24);d[n+27]=own.wide.value;d[n+28]=own.soft.value;d[n+29]=-m.polygonOffsetUnits}
        else if(kind===LINE){d[n+24]=m.linewidth;d[n+25]=m.dashed?m.dashSize:0;d[n+26]=m.gapSize;d[n+27]=Math.min(o.geometry.instanceCount,o.geometry.attributes.instanceStart.count)}
        else if(kind===STARS)d[n+24]=m.size
      })
      drawn++
      native.scene(d,size)
    }
  }
}

// The pictures of the ground. The app reads them while the code goes on.
const pictures=new Map(),arriving=new Map()
let shown=0
function picture(file){
  if(!pictures.has(file))pictures.set(file,new Promise(done=>{
    const id=++shown
    arriving.set(id,()=>done({id}))
    native.picture(id,'moon/'+file)
  }))
  return pictures.get(file)
}
export function arrived(id){
  arriving.get(id)?.()
  arriving.delete(id)
}

let scene=null,opening,wanted=null,resize,still=false,data,german=false
const host=Object.assign(document.createElement('div'),{rooted:true,offsetParent:{}})
/** Opens the scene, or takes a new size. The app asks for each picture itself, see frame(). */
export async function moon(text){
  const next=JSON.parse(text)
  still=next.still;german=next.german
  if(host.clientWidth!==next.w||host.clientHeight!==next.h||devicePixelRatio!==next.ratio){
    Object.assign(host,{clientWidth:next.w,clientHeight:next.h})
    globalThis.devicePixelRatio=next.ratio
    resize?.()
  }
  if(!opening){
    globalThis.requestAnimationFrame=run=>{wanted=run;return 1}
    globalThis.cancelAnimationFrame=()=>{wanted=null}
    globalThis.matchMedia=()=>({matches:still,addEventListener(){}})
    globalThis.ResizeObserver=class{constructor(run){resize=run}observe(){}disconnect(){}}
    opening=(async()=>{
      data=await (await fetch('./moon/missions.json')).json()
      const made=await createScene(host,{language:()=>german?'de':'en',renderer:writer(),picture,fine:false})
      made.setData(data)
      scene=made
    })()
  }
  await opening
  scene.redraw()
}
const missionOf=id=>data.missions.find(m=>m.id===id)
let asked=0
const acts={
  shown:ids=>scene.setShown(ids.map(missionOf)),
  show:kept=>scene.setShow(kept),
  // A later wish wins over one whose ground is still on its way.
  async view([mode,id,look]){
    const mine=++asked
    await scene.view(mode,id?missionOf(id):null)
    if(mine!==asked||!look)return
    Object.assign(scene.state,look)
    scene.home()
  },
  async play([id,time,going]){
    ++asked
    await scene.play(missionOf(id),time,going)
  },
  pause:on=>scene.pause(on),
  seek:share=>scene.playing&&scene.seek(share*scene.playing.flight.total),
  skip:seconds=>scene.playing&&scene.seek(scene.playing.t+seconds),
  pace:x=>scene.pace(x),
  home:()=>scene.home()
}
export function act(text){
  const [name,value]=JSON.parse(text)
  opening?.then(()=>acts[name](value)).catch(error=>console.error(error))
}
/** Moves the view and draws, if anything has changed. Says how far a flight has come. */
export function frame(dx,dy,zoom){
  if(!scene)return null
  if(dx||dy)scene.turn(dx,dy)
  if(zoom)scene.zoom(Math.exp(zoom))
  const run=wanted
  wanted=null
  if(!run)return null
  run(performance.now())
  flush()
  const p=scene.playing,phase=p?.now.phase
  return {labels:host.children[1].canvas.id,mode:scene.state.mode,flying:!!p,going:!!p?.going,share:p?p.t/p.flight.total:0,phase:phase?.id??'',name:phase?(phase.way?.slice(0,2)??phase.name):[],site:scene.state.mission?.id??''}
}
/** Lets the app rest while its page is closed. */
export function moonRest(){
  scene?.pause(true)
  scene?.sleep()
  wanted=null
}
