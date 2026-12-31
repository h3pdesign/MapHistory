// The old map on the card of the museum of old maps: the Grand Canyon sheet of 1886 over the measured land, a model on a table that turns.
// src/startMap.js shows its picture first and loads this file once the card is in view. scripts/start-map-model.mjs writes heights and picture.
import * as T from 'three'
import {makeTerrain} from './terrain.js'
import {fetch,locate} from './files.js'
import {grid} from './startMapGrid.js'

const GAIN=1.7,START=1.55,SUN=new T.Vector3(-.72,.8,-.52).normalize()
/** Heights as whole decimetres, row by row from the north-west. */
async function land(){
  const response=await fetch('./start/map-model.dem')
  if(!response.ok)throw Error('The heights of the map model are missing.')
  const view=new DataView(await response.arrayBuffer()),values=new Float32Array(grid.nx*grid.ny)
  let min=Infinity,max=-Infinity
  for(let i=0;i<values.length;i++){const z=values[i]=view.getInt16(i*2,true)/10;min=Math.min(min,z);max=Math.max(max,z)}
  return {...grid,values,min,max,smoothing:0}
}
async function sheet(){
  const image=new Image()
  image.crossOrigin='anonymous';image.src=locate('./regional/canyon/1886.avif')
  await image.decode()
  return image
}
/** How dark each spot lies: in the shadow that the land throws, and deep between slopes. Drawn once into the map, as land and lamp turn together. */
function shades({nx,ny,width,values}){
  const canvas=Object.assign(document.createElement('canvas'),{width:nx,height:ny}),c=canvas.getContext('2d'),picture=c.createImageData(nx,ny),cell=width/(nx-1)
  const flat=Math.hypot(SUN.x,SUN.z),rise=SUN.y/flat*cell/GAIN,ways=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)])
  const at=(x,y)=>values[Math.max(0,Math.min(ny-1,Math.round(y)))*nx+Math.max(0,Math.min(nx-1,Math.round(x)))]
  for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
    const z=values[y*nx+x]
    let hidden=0,open=0
    for(let s=1;s<26;s++)hidden=Math.max(hidden,(at(x+SUN.x/flat*s,y+SUN.z/flat*s)-z-rise*s)/90)
    for(const [dx,dy] of ways){let up=0;for(const s of [2,5,10])up=Math.max(up,(at(x+dx*s,y+dy*s)-z)*GAIN/(s*cell));open+=1/(1+up*up)}
    const light=(1-.26*Math.min(1,hidden))*(.6+.4*open/8)
    // Shadows are brown, like those of a lamp.
    picture.data.set([226*light**.8,226*light,226*light**1.25,255],4*(y*nx+x))
  }
  c.putImageData(picture,0,0)
  return canvas
}
/** Walnut, for the table and the tray under the model. */
function wood(){
  const canvas=Object.assign(document.createElement('canvas'),{width:1024,height:512}),c=canvas.getContext('2d')
  c.fillStyle='#4a2f1e';c.fillRect(0,0,1024,512)
  // Always the same grain, so that the picture and the model agree.
  let seed=7
  const random=()=>(seed=seed*16807%2147483647)/2147483647
  for(let i=0;i<420;i++){
    const y=random()*512,sway=random()*9,start=random()*6
    c.strokeStyle=random()<.6?`rgba(24,12,6,${.05+random()*.16})`:`rgba(150,100,62,${.03+random()*.09})`;c.lineWidth=.6+random()*2.2
    c.beginPath()
    for(let x=0;x<=1024;x+=32)c.lineTo(x,y+Math.sin(x/1024*Math.PI*2+start)*sway)
    c.stroke()
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
  return map
}
/** The model in host. slow() is called where the device cannot keep up. still draws a single picture, for the script. */
export async function mapStage(host,{still=false,slow}={}){
  const [d,image]=await Promise.all([land(),sheet()])
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.setClearColor('#17110d')
  const scene=new T.Scene(),turning=new T.Group(),camera=new T.PerspectiveCamera(24,1.6,.1,30),span=Math.max(d.width,d.depth),used=[]
  scene.fog=new T.Fog('#17110d',4.1,6.4)
  const map=Object.assign(document.createElement('canvas'),{width:image.naturalWidth,height:image.naturalHeight}),c=map.getContext('2d')
  c.drawImage(image,0,0);c.globalCompositeOperation='multiply';c.imageSmoothingQuality='high';c.drawImage(shades(d),0,0,map.width,map.height)
  const model=makeTerrain(d),block=new T.Group()
  model.setImage(map,renderer.capabilities.getMaxAnisotropy())
  model.update({gain:GAIN,shade:true,opacity:1})
  // Plain cut sides, as the fine layers of the large view flicker at this size.
  model.rim.material.dispose();model.rim.material=new T.MeshStandardMaterial({color:'#b59a6d',roughness:.9,flatShading:true,side:T.DoubleSide})
  block.add(model.mesh,model.rim);block.scale.setScalar(1/span);block.position.y=.036+.05;turning.add(block)
  const grain=wood(),table=new T.Mesh(new T.PlaneGeometry(12,12).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:grain,color:'#c4c0b4',roughness:.62}))
  grain.repeat.set(4,8)
  const edge=wood();edge.repeat.set(1,.12)
  const tray=new T.Mesh(new T.BoxGeometry(d.width/span+.08,.05,d.depth/span+.08),new T.MeshStandardMaterial({map:edge,color:'#ffe0c0',roughness:.45}))
  tray.position.y=.025;tray.castShadow=tray.receiveShadow=table.receiveShadow=true;turning.add(tray)
  // The land throws its shadow on the table as a plain block.
  const body=new T.Mesh(new T.BoxGeometry(d.width/span,.12,d.depth/span),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
  body.position.y=.11;body.castShadow=true;turning.add(body)
  const lamp=new T.SpotLight('#ffe2b8',34,0,.62,.9,2)
  lamp.position.set(-1.5,3,-.5);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.radius=6;lamp.shadow.camera.near=1;lamp.shadow.camera.far=6
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  scene.add(turning,table,lamp,lamp.target,new T.HemisphereLight('#ffeeda','#5a4636',1.5))
  used.push(table,tray,body,model.mesh,model.rim,model.shadow)
  camera.position.set(0,2.02,2.17);camera.lookAt(0,.06,.03)
  let angle=START,w=0,h=0,frame=0,before=0,seen=true,late=0,frames=0
  const draw=()=>{turning.rotation.y=angle;renderer.render(scene,camera)}
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(still?1:Math.min(devicePixelRatio,2));renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix();draw()
  }
  function loop(now){
    frame=requestAnimationFrame(loop)
    const gap=now-before;before=now
    if(!seen||document.hidden)return
    // The first pictures do not count.
    if(++frames>10&&gap<1000)late+=gap
    if(frames===50){const mean=late/40;late=0;frames=10;if(mean>42)return slow?.()}
    angle+=Math.min(.05,gap/1000)*.14
    draw()
  }
  const watch=new ResizeObserver(resize),sight=new IntersectionObserver(([e])=>{seen=e.isIntersecting})
  watch.observe(host);sight.observe(host);host.append(canvas);resize()
  if(!still)frame=requestAnimationFrame(loop)
  return {
    canvas,
    spin(by){angle+=by},
    dispose(){
      cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();model.setImage(null)
      for(const {geometry,material} of used){geometry.dispose();material.dispose()}
      grain.dispose();edge.dispose();lamp.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()
    }
  }
}
