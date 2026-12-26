// The globes, landing sites and flights of src/moon/scene.js for the Apple TV app. There is no WebGL there: this takes
// the place of the page around it, and src/tv/writer.js that of the renderer. TV/MoonStage.swift draws the list.
import {createScene} from '../moon/scene.js'
import {flush} from './canvas.js'
import {browserOf,nextPicture,writer} from './writer.js'

const native=globalThis.native
// The pictures of the ground. The app reads them while the code goes on.
const pictures=new Map(),arriving=new Map()
function picture(file){
  if(!pictures.has(file))pictures.set(file,new Promise(done=>{
    const id=nextPicture()
    arriving.set(id,()=>done({id}))
    native.picture(id,'moon/'+file)
  }))
  return pictures.get(file)
}
export function arrived(id){
  arriving.get(id)?.()
  arriving.delete(id)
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
