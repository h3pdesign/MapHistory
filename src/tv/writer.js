// Takes the place of the WebGL renderer in the 3D scenes of the website: the app gets a list of what to draw. src/tv/moon.js and
// src/tv/zeppelins.js use it, and src/tv/space.js for experiments. TV/MoonStage.swift draws the list, so keep the two in step.
import {Vector3,Color} from 'three'

const native=globalThis.native,RECORD=32,FIRST=24
/** What a record is: a model in the light, a plain or glowing shape, the globes, the ground of a landing site, a line, the stars. For the flyovers of
 * the airships: a model with a covering, the relief of the Earth, clouds and the sky. Last a finer piece of the Moon. */
const SOLID=0,PLAIN=1,MOON=2,SEA=3,AIR=4,SITE=5,LINE=6,STARS=7,COAT=8,EARTH=9,VEIL=10,SKY=11,SQUARE=12
const ids=new WeakMap()
let count=0,numbers=new Float32Array(FIRST+RECORD*64)
export function known(geometry){
  // The app has the round piece of the Earth itself.
  if(!geometry.attributes.position&&!geometry.attributes.instanceStart)return 0
  let id=ids.get(geometry)
  if(id)return id
  ids.set(geometry,id=++count)
  const a=geometry.attributes,of=name=>a[name]?.array??null
  if(a.instanceStart)native.solid(id,a.instanceStart.data.array,null,null,a.instanceDistanceStart?.data.array??null,null)
  else native.solid(id,of('position'),of('normal'),of('color'),of('uv'),geometry.index?Uint32Array.from(geometry.index.array):null)
  geometry.addEventListener('dispose',()=>{ids.delete(geometry);native.forget(id)})
  return id
}
const alive=new WeakMap()
/** A number in the app for something that changes. give(id) hands it over again whenever its version is another one. */
export function fresh(owner,version,give){
  let own=alive.get(owner)
  if(!own)alive.set(owner,own={id:++count})
  if(own.version!==version){own.version=version;give(own.id)}
  return own.id
}
export function leave(owner){
  const own=alive.get(owner)
  if(own){alive.delete(owner);native.forget(own.id)}
}
const at=new Vector3(),tone=new Color()
function kindOf(o){
  const m=o.material
  if(o.userData.kind)return o.userData.kind
  if(m.isLineMaterial)return LINE
  if(o.isPoints)return STARS
  if(m.isMeshStandardMaterial)return SOLID
  if(m.isShaderMaterial)return AIR
  const own=m.userData.uniforms
  return !own?PLAIN:own.middle?SQUARE:own.cut?MOON:own.hole?SITE:SEA
}
/** Takes the place of the WebGL renderer: writes the picture down in the order in which three.js draws.
 * more(camera) gives numbers that follow the records. own names kinds of a scene with materials of its own: kind(o), or null for what is not drawn,
 * solid(o) and picture(map) for their numbers, and more(d,n,o,m,kind) for the last ones of a record. */
export function writer(more,own){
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
        if(m&&(m.opacity>0||!m.transparent)&&own?.kind(o)!==null){
          o.modelViewMatrix.multiplyMatrices(view,o.matrixWorld)
          list.push({o,m,z:at.setFromMatrixPosition(o.modelViewMatrix).z})
        }
        for(const child of o.children)visit(child)
      }
      visit(scene)
      list.sort((a,b)=>Number(a.m.transparent)-Number(b.m.transparent)||a.o.renderOrder-b.o.renderOrder||(a.m.transparent?a.z-b.z:b.z-a.z)||a.o.id-b.o.id)
      const tail=more?.(camera),last=FIRST+RECORD*list.length,size=last+(tail?.length??0)
      if(numbers.length<size)numbers=new Float32Array(size*2)
      const d=numbers,p=camera.projectionMatrix.elements
      d.set([list.length,wide,high,p[0],p[5],camera.near])
      // The lamps: straight up and toward the sun, as the camera sees them.
      const lamp=scene.children.find(o=>o.isDirectionalLight)
      at.set(0,1,0).transformDirection(view).toArray(d,8)
      at.copy(lamp.position).sub(lamp.target.position).transformDirection(view).toArray(d,12)
      // A second lamp in the scene: its place before the camera and its strength.
      if(this.glow){d[15]=this.glow[3];d.set(this.glow.slice(0,3),17)}else d[15]=0
      list.forEach(({o,m},i)=>{
        const n=FIRST+RECORD*i,kind=own?.kind(o)??kindOf(o),held=m.userData.uniforms
        d[n]=kind;d[n+1]=own?own.solid(o):known(o.geometry);d[n+2]=!m.map?0:own?own.picture(m.map):m.map.id??0
        d[n+3]=Number(m.blending===2)+2*Number(m.depthWrite)+4*Number(m.depthTest)+8*m.side
        d.set(o.modelViewMatrix.elements,n+4)
        tone.copy(m.color??tone.set(1,1,1)).toArray(d,n+20)
        d[n+23]=m.opacity
        d.fill(0,n+24,n+RECORD)
        if(own)own.more(d,n,o,m,kind)
        else if(kind===MOON||kind===SQUARE){held.cut.value.toArray(d,n+24);held.middle?.value.toArray(d,n+28)}
        else if(kind===SITE){held.hole.value.toArray(d,n+24);d[n+27]=held.wide.value;d[n+28]=held.soft.value;d[n+29]=-m.polygonOffsetUnits;d[n+30]=Number(!!o.userData.flat)}
        else if(kind===LINE){d[n+24]=m.linewidth;d[n+25]=m.dashed?m.dashSize:0;d[n+26]=m.gapSize;d[n+27]=Math.min(o.geometry.instanceCount,o.geometry.attributes.instanceStart.count)}
        else if(kind===STARS)d[n+24]=m.size
        else if(kind===COAT)d[n+24]=m.roughness
      })
      if(tail)d.set(tail,last)
      drawn++
      native.scene(d,size)
    }
  }
}

let pictures=0
/** A number for a picture that the app keeps for the scenes. */
export const nextPicture=()=>++pictures
export const kinds={COAT,EARTH,VEIL,SKY}
/** What a browser has for scenes that move. Each scene takes it over while it is in use. */
export function browserOf(still){
  const own={wanted:null,resize:null}
  const parts={
    requestAnimationFrame:run=>{own.wanted=run;return 1},cancelAnimationFrame:()=>{own.wanted=null},
    matchMedia:query=>({matches:/reduce/.test(query)&&still(),addEventListener(){}}),
    ResizeObserver:class{constructor(run){own.resize=run}observe(){}disconnect(){}}
  }
  own.take=()=>Object.assign(globalThis,parts)
  return own
}
