import {t} from './i18n.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {makeTerrain} from './terrain.js'
import {readDEM} from './geo.js'
import {tone,onTone} from './battles/tones.js'
import {dragMoves,trackpad} from './trackpad.js'
import {fetch} from './files.js'
import {battleGuns} from './battleGuns.js'

// Least-squares fit from the 1200 × 702 plan to WGS 84 using the five
// landmarks listed in docs/battles.md. Use the same fit for the ink and troops.
const a=.000103592739,b=.000000601309162,c=4.35482766
const d=-.000000912686819,e=-.0000642089824,f=50.6941549
const det=a*e-b*d

// The other battles store heights on the grid of the printed plan itself, as
// little-endian 16-bit decimetres, so plan and terrain share one rectangle.
function planGrid(buffer,{nx,ny,width,depth}){
  const view=new DataView(buffer),values=new Float32Array(nx*ny)
  let min=Infinity,max=-Infinity
  for(let i=0;i<values.length;i++){
    const z=values[i]=view.getInt16(2*i,true)/10
    min=Math.min(min,z);max=Math.max(max,z)
  }
  return {nx,ny,width,depth,values,min,max}
}

/** guns are the models of the batteries, state(i) tells where one stands, at what it fires and how long it is drawn, in pixels. */
export async function battleTerrain(host,image,refresh,{grid,gain,plan,title},guns=[],state){
  const res=await fetch(grid?.file||'./waterloo.tif')
  if(!res.ok)throw Error('Missing battlefield elevation')
  const buffer=await res.arrayBuffer()
  const [data]=await Promise.all([grid?planGrid(buffer,grid):readDEM(buffer),image.decode()])
  const {width,depth,nx,ny,min,max,bounds:[west,south,east,north]=[]}=data
  const terrain=makeTerrain(data)
  const {mesh,rim,shadow}=terrain
  const {uv,position}=mesh.geometry.attributes
  // The material samples the original full-resolution plan without a second raster warp.
  if(!grid)for(let i=0;i<uv.count;i++){
    const lon=west+uv.getX(i)*(east-west)-c
    const lat=south+uv.getY(i)*(north-south)-f
    uv.setXY(i,(e*lon-b*lat)/det/1200,1-(a*lat-d*lon)/det/702)
  }
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
  const canvas=renderer.domElement
  canvas.setAttribute('aria-label',title)
  host.prepend(canvas)
  const scene=new T.Scene()
  scene.add(mesh,rim,shadow)
  mesh.material.uniforms.enhanceInk.value=!grid
  terrain.setImage(image,Math.min(16,renderer.capabilities.getMaxAnisotropy()))
  function tint({paper,ink,colour,dim=1}){
    const {tonePaper,toneInk,toneColour}=mesh.material.uniforms
    toneColour.value=paper?colour:-1
    mesh.material.uniforms.dim.value=dim
    if(paper){
      // The pink 1852 paper is darker than the Waterloo sheet.
      tonePaper.value.fromArray(paper).multiplyScalar(grid?1.12:1)
      toneInk.value.fromArray(ink)
    }
  }
  tint(tone)
  const stopTone=onTone(()=>{tint(tone);redraw()})
  const camera=new T.OrthographicCamera(-1,1,1,-1,1,width*10)
  const controls=new OrbitControls(camera,canvas)
  controls.minPolarAngle=.001
  controls.maxPolarAngle=1.27
  controls.minZoom=.55
  controls.maxZoom=14
  controls.maxTargetRadius=width
  const settings={gain,shade:true,opacity:1,contours:false}
  const armament=guns.length?battleGuns(guns):null,here=new T.Vector3(),there=new T.Vector3()
  let w,h,pending
  function redraw(){
    if(pending)return
    pending=requestAnimationFrame(()=>{
      pending=null
      if(!host.clientWidth||!w||!h)return
      renderer.autoClear=true
      renderer.render(scene,camera)
      if(armament)drawGuns()
      refresh()
    })
  }
  // The guns lie over the terrain like the signs, so that no slope cuts through them.
  function drawGuns(){
    const metres=(camera.right-camera.left)/camera.zoom/w
    guns.forEach((_,i)=>{
      const at=state(i)
      if(!at)return armament.put(i,null)
      armament.put(i,ground(at.place,here),ground(at.target,there).sub(here),at.size*metres)
    })
    renderer.autoClear=false
    renderer.clearDepth()
    renderer.render(armament.scene,camera)
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(2,devicePixelRatio))
    renderer.setSize(w,h,false)
    const unit=Math.max((width+.23*depth)/(w*.96),(.79*depth+.18*width+600)/(h*.94))
    Object.assign(camera,{left:-w*unit/2,right:w*unit/2,top:h*unit/2,bottom:-h*unit/2})
    camera.updateProjectionMatrix()
    redraw()
  }
  const observer=new ResizeObserver(resize)
  observer.observe(host)
  controls.addEventListener('change',redraw)
  function reset(){
    controls.target.set(0,(max-min)*settings.gain*.44,0)
    camera.position.setFromSphericalCoords(width*4,.78,.26).add(controls.target)
    camera.zoom=1
    controls.update()
    resize()
  }
  function zoom(k){
    camera.zoom=T.MathUtils.clamp(camera.zoom*k,controls.minZoom,controls.maxZoom)
    camera.updateProjectionMatrix()
    redraw()
  }
  trackpad(canvas,{zoom,rotate:deg=>controls.rotateLeft(-deg*Math.PI/180),
    swipe:(dx,dy)=>{controls.rotateLeft(dx*Math.PI/h);controls.rotateUp(dy*Math.PI/h)}})
  canvas.ondblclick=()=>zoom(camera.zoom>1?1/camera.zoom:2.5)
  function set(gain,contours){
    settings.gain=gain
    settings.contours=contours
    terrain.update(settings)
    redraw()
  }
  set(gain,false)
  reset()

  const point=new T.Vector3()
  function ground([x,y],to){
    const u=grid?x/1200:(a*x+b*y+c-west)/(east-west)
    const v=grid?y/plan.height:(north-d*x-e*y-f)/(north-south)
    // Interpolate on the same pair of triangles as the rendered terrain.
    const col=T.MathUtils.clamp(u*(nx-1),0,nx-1)
    const row=T.MathUtils.clamp(v*(ny-1),0,ny-1)
    const i=Math.min(nx-2,Math.floor(col)),j=Math.min(ny-2,Math.floor(row))
    const dx=col-i,dy=row-j,k=j*nx+i
    const height=dx+dy<=1
      ?position.getY(k)*(1-dx-dy)+position.getY(k+1)*dx+position.getY(k+nx)*dy
      :position.getY(k+nx+1)*(dx+dy-1)+position.getY(k+1)*(1-dy)+position.getY(k+nx)*(1-dx)
    return to.set((u-.5)*width,(height-min)*settings.gain,(v-.5)*depth)
  }
  function project(place){
    ground(place,point).project(camera)
    return [(point.x+1)*w/2,(1-point.y)*h/2]
  }
  function panMode(active){
    dragMoves(controls,active)
    canvas.setAttribute('aria-label',t(title)+' · '+t(active?'3D terrain. Drag to move, right-drag to rotate, scroll to zoom.':'3D terrain. Drag to orbit, right-drag to pan, scroll to zoom.'))
  }
  function dispose(){
    observer.disconnect()
    stopTone()
    cancelAnimationFrame(pending)
    controls.dispose()
    armament?.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return {project,resize,reset,zoom,zoomed:()=>camera.zoom,redraw,set,panMode,dispose}
}
