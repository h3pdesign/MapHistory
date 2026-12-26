// The globes, landing sites and flights of src/moon/scene.js for the Apple TV app. There is no WebGL there: this takes
// the place of the page around it, and src/tv/writer.js that of the renderer. TV/MoonStage.swift draws the list.
import {Vector3} from 'three'
import {createScene} from '../moon/scene.js'
import {EARTH,EARTH_R,MOON} from '../moon/flight.js'
import {tilesFor} from '../zeppelins/ground.js'
import {flush} from './canvas.js'
import {browserOf,nextPicture,writer} from './writer.js'

const native=globalThis.native
// The pictures of the ground. The app reads them while the code goes on, and forgets the finer pieces of the Moon that are out of sight.
const pictures=new Map(),arriving=new Map()
function picture(path){
  const file=path.replace('./moon/','')
  if(!pictures.has(file))pictures.set(file,new Promise(done=>{
    const id=nextPicture()
    arriving.set(id,()=>done({id,dispose(){pictures.delete(file);native.unprint(id)}}))
    native.picture(id,'moon/'+file)
  }))
  return pictures.get(file)
}
export function arrived(id){
  arriving.get(id)?.()
  arriving.delete(id)
}

// The app draws the Earth with the relief of the history globe, TV/GlobeRelief.swift, and is told which tiles the view needs.
let levels=null,last=''
const eye=new Vector3(),toward=new Vector3(),UP=new Vector3(0,1,0)
function relief(camera){
  const p=scene?.playing,far=eye.copy(camera.position).sub(EARTH).length()
  if(!levels||far>12||!p&&scene?.state.mode!=='earth')return
  const back=-(p?.now.turn||0)*Math.PI/180,points=[]
  for(const y of [0,-.45,.45,-.9,.9])for(const x of [0,-.4,.4,-.85,.85]){
    eye.copy(camera.position).sub(EARTH);toward.set(x,y,.5).unproject(camera).sub(camera.position).normalize()
    const b=eye.dot(toward),q=b*b-far*far+EARTH_R*EARTH_R
    if(q<0||b>0)continue
    const long=-b-Math.sqrt(q),d=eye.addScaledVector(toward,long).normalize().applyAxisAngle(UP,back)
    points.push([d.toArray(),long*2*Math.tan(camera.fov*Math.PI/360)/(host.clientHeight*devicePixelRatio)*MOON])
  }
  const names=tilesFor(levels,points,18),key=names.map(t=>t.name).join()
  if(!key||key===last)return
  last=key
  native.tiles(JSON.stringify(names))
}
let scene=null,opening,still=false,data,german=false
const browser=browserOf(()=>still)
const host=Object.assign(document.createElement('div'),{rooted:true,offsetParent:{}})
/** Opens the scene, or takes a new size. The app asks for each picture itself, see frame(). */
export async function moon(text){
  const next=JSON.parse(text)
  still=next.still;german=next.german
  browser.take()
  if(host.clientWidth!==next.w||host.clientHeight!==next.h||devicePixelRatio!==next.ratio){
    Object.assign(host,{clientWidth:next.w,clientHeight:next.h})
    globalThis.devicePixelRatio=next.ratio
    browser.resize?.()
  }
  if(!opening){
    opening=(async()=>{
      data=await (await fetch('./moon/missions.json')).json()
      levels=(await (await fetch('./earth/index.json')).json()).map(l=>({...l,tiles:new Set(l.tiles)}))
      const made=await createScene(host,{language:()=>german?'de':'en',renderer:writer(relief),picture,fine:false})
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
  home:()=>scene.home(),
  /** Close to the craft at its landing place or the rocket on its pad. */
  async near([mode,id]){
    const mine=++asked
    if(scene.playing||scene.state.mode!==mode||scene.state.mission?.id!==id)await scene.view(mode,missionOf(id))
    if(mine===asked)scene.near()
  },
  /** The relief of the Earth is there now, so its tiles are asked for once more. */
  again:()=>{last='';scene.redraw()}
}
export function act(text){
  const [name,value]=JSON.parse(text)
  opening?.then(()=>acts[name](value)).catch(error=>console.error(error))
}
/** Moves the view and draws, if anything has changed. Says how far a flight has come. */
export function frame(dx,dy,zoom){
  if(!scene)return null
  browser.take()
  if(dx||dy)scene.turn(dx,dy)
  if(zoom)scene.zoom(Math.exp(zoom))
  const run=browser.wanted
  browser.wanted=null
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
  browser.wanted=null
}
