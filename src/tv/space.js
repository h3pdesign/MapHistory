// The experiments of the science section that stand in space, src/labs/space.js, for the Apple TV app: planets, gears, the double helix, atoms and
// molecules. Their code asks the bench for a stage. This one has no WebGL: src/tv/writer.js writes down what is to be drawn, and TV/MoonStage.swift draws it.
import * as T from 'three'
import {ink} from '../labs/bench.js'
import {flush} from './canvas.js'
import {fresh,known,leave,nextPicture,writer} from './writer.js'

const native=globalThis.native,rad=Math.PI/180,pixels=()=>globalThis.devicePixelRatio||1
// What the writer has to know of these scenes: bodies with their gloss and light of their own, points in space, and lines one point after the other.
const MATTER=13,DUST=14,THREAD=15
let open=null
/** What a scene has given to the app, so that it can be taken back. */
function store(){
  const kept=new Set(),pictures=new Map()
  const give=(owner,version,list)=>{kept.add(owner);return fresh(owner,version,id=>native.solid(id,list(),null,null,null,null))}
  return {
    kind:o=>o.isSprite?null:o.isPoints?DUST:o.isLine?THREAD:o.material.isMeshStandardMaterial?MATTER:undefined,
    solid(o){
      if(!o.isLine&&!o.isPoints)return known(o.geometry)
      const at=o.geometry.attributes.position
      return at?give(o.geometry,at.id+':'+at.version,()=>at.array):0
    },
    picture(map){
      if(!pictures.has(map)){const id=nextPicture();pictures.set(map,id);flush();native.print(id,map.image.canvas.id)}
      return pictures.get(map)
    },
    more(d,n,o,m,kind){
      if(kind===DUST)d[n+24]=m.size
      else if(kind===THREAD){
        const {drawRange,attributes:{position}}=o.geometry
        // The soft rim of a piece must not hide the next one.
        d[n+3]&=~2
        d[n+24]=1.6;d[n+27]=position?Math.max(0,Math.min(drawRange.count,position.count)-1):0
      }else if(kind===MATTER){
        d[n+24]=m.roughness;d[n+25]=m.metalness;d[n+26]=1
        if(o.isInstancedMesh){d[n+26]=o.count;d[n+27]=give(o,o.instanceMatrix.version,()=>o.instanceMatrix.array)}
        d[n+28]=m.emissive.r*m.emissiveIntensity;d[n+29]=m.emissive.g*m.emissiveIntensity;d[n+30]=m.emissive.b*m.emissiveIntensity;d[n+31]=Number(!!m.map)
      }
    },
    end(){for(const owner of kept)leave(owner);for(const id of pictures.values())native.unprint(id);kept.clear();pictures.clear()}
  }
}
/** Takes the place of the stage in src/labs/space.js, with the same view. The remote turns it, see turnSpace. */
function stageOf(b,{angle=30,height=20,size=10,turn=false}={}){
  const scene=new T.Scene(),w=b.screen.clientWidth,h=b.screen.clientHeight,camera=new T.PerspectiveCamera(32,w/h,size*.01,size*60),lamp=new T.DirectionalLight('#fff4de',1.8)
  lamp.position.set(4,7,6);scene.add(lamp)
  const kept=store(),renderer=writer(null,kept),names=document.createElement('canvas'),c=names.getContext('2d'),spot=new T.Vector3(),glow=new T.Vector3()
  names.width=Math.round(w*pixels());names.height=Math.round(h*pixels());renderer.setSize(w,h)
  let auto=turn&&!b.calm,step=null,frame=0,before=0,last=''
  // Where the view stands and where it goes: angle, height and distance.
  const now=[angle,height,1],want=[angle,height,1],far=()=>size/2/Math.tan(16*rad)/Math.min(1,camera.aspect)*1.12
  const place=(a=angle,up=height,wide=size)=>{angle=a;height=up;size=wide;want.splice(0,3,a,up,far());now.splice(0,3,...want)}
  place()
  function look(past){
    if(auto){now[0]-=4.8*past;want[0]=now[0]}
    const k=1-Math.exp(-past*9)
    want.forEach((v,i)=>{now[i]+=(v-now[i])*k})
    const [a,up,long]=now
    camera.position.set(Math.sin(a*rad)*Math.cos(up*rad),Math.sin(up*rad),Math.cos(a*rad)*Math.cos(up*rad)).multiplyScalar(long);camera.lookAt(0,0,0);camera.updateMatrixWorld()
  }
  /** The names always face the reader and stand before everything else, so they are drawn on a sheet over the picture. */
  function write(){
    const signs=[]
    const visit=o=>{
      if(!o.visible)return
      if(o.isSprite){
        spot.setFromMatrixPosition(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
        if(spot.z<0){const tall=o.scale.y*camera.projectionMatrix.elements[5]/-spot.z*names.height/2,wide=tall*o.scale.x/o.scale.y;spot.applyMatrix4(camera.projectionMatrix);signs.push([o.material.map.image,...[(spot.x+1)/2*names.width-wide/2,(1-spot.y)/2*names.height-tall/2,wide,tall].map(v=>Math.round(v*4)/4)])}
      }
      for(const child of o.children)visit(child)
    }
    visit(scene)
    const key=b.screen.querySelector('.labKeyLine'),told=signs.map(([,...at])=>at.join()).join(';')+!!key
    if(told===last)return
    last=told
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,names.width,names.height)
    for(const sign of signs)c.drawImage(...sign)
    if(!key)return
    // The line that says which colour stands for what.
    c.setTransform(pixels(),0,0,pixels(),0,0);c.font='13px Inter Variable,Inter,sans-serif';c.textBaseline='middle'
    let x=16
    for(const part of key.childNodes){
      if(typeof part==='string'){c.fillStyle=ink.text;c.fillText(part,x,h-18);x+=c.measureText(part).width+18}
      else{c.fillStyle=part.style.background;c.beginPath();c.arc(x+5,h-18,5,0,7);c.fill();x+=16}
    }
  }
  const loop=time=>{
    frame=requestAnimationFrame(loop)
    const past=Math.min(.05,(time-before)/1000);before=time
    if(!b.visible())return
    step?.(past);look(past)
    let light=null
    scene.traverse(o=>{if(o.isPointLight&&o.visible)light=o})
    renderer.glow=light?[...light.getWorldPosition(glow).applyMatrix4(camera.matrixWorldInverse).toArray(),light.intensity]:null
    renderer.render(scene,camera);write()
  }
  frame=requestAnimationFrame(loop)
  const own=open={
    names,get drawn(){return renderer.drawn},
    turn(dx,dy){auto=false;want[0]-=dx;want[1]=Math.max(-85,Math.min(85,want[1]+dy))},
    /** Closer by a step, and from the closest back to the whole. Or farther away. */
    near(){auto=false;want[2]=want[2]<far()*.3?far():want[2]/1.5},
    away(){auto=false;want[2]=Math.min(far()*3,want[2]*1.5)}
  }
  b.onEnd(()=>{
    cancelAnimationFrame(frame)
    scene.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose?.()})
    kept.end();if(open===own)open=null
  })
  return {scene,camera,place,own:thing=>thing,each(run){step=run}}
}
/** Gives a bench what these experiments ask for: a stage, or a model of an instrument on its stand. stand(model,title,sub) puts one up. */
export function equip(bench,stand){
  bench.stage=(label,seen)=>stageOf(bench,seen)
  bench.model=(model,title,sub)=>{
    stand(model,title,sub)
    return {view(){},settle(){},dispose(){}}
  }
}
/** The sheet with the names if a scene is open, and how often it has been drawn. */
export const spaceShot=()=>open&&open.drawn?{names:open.names.canvas.id,drawn:open.drawn}:null
export const spaceOpen=()=>!!open
export const turnSpace=(act,x,y)=>open?.[act]?.(x,y)
