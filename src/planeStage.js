import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const rad=Math.PI/180
/** The plate on the stand, in brass. */
function plate(title,sub){
  const canvas=Object.assign(document.createElement('canvas'),{width:1024,height:200}),c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1024,200)
  g.addColorStop(0,'#b98f3a');g.addColorStop(.5,'#ecd187');g.addColorStop(1,'#ad8433')
  c.fillStyle=g;c.fillRect(0,0,1024,200);c.strokeStyle='#6d4f16';c.lineWidth=5;c.strokeRect(14,14,996,172);c.fillStyle='#33240a';c.textAlign='center';c.textBaseline='middle'
  let size=78;do c.font=`600 ${size}px Georgia,"Times New Roman",serif`;while(c.measureText(title).width>920&&(size-=4)>30)
  c.fillText(title,512,84);c.font='500 34px Arial,sans-serif';c.fillText(sub,512,150)
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}
/** Trodden earth with a little grass, for models that stand. */
function ground([soil,grass]=['#6d5b40','#5d6a38']){
  const canvas=Object.assign(document.createElement('canvas'),{width:512,height:512}),c=canvas.getContext('2d')
  let s=11
  const roll=()=>(s=(s*16807)%2147483647)/2147483647
  c.fillStyle=soil;c.fillRect(0,0,512,512)
  for(let i=0;i<9000;i++){c.globalAlpha=.1+roll()*.35;c.fillStyle=i%3?i%2?'#2e2415':'#a8946d':grass;c.fillRect(roll()*512,roll()*512,1+roll()*3,1+roll()*(i%3?2:7))}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return map
}
/**
 * Shows a model on a stand that can be turned. plane comes from buildPlane of src/planeModel.js, or is another {group,props,length,span,belly,box,dispose}
 * with its nose towards +x. A model with footed stands on the base with a floor of earth, others are held by a rod. still draws single pictures, for scripts/plane-pictures.mjs.
 * Gives back {canvas,view(angle,height,zoom),above(),dispose}.
 */
export function planeStage(host,plane,{title='',sub='',label='',still=false}={}){
  const calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
  canvas.tabIndex=0;canvas.setAttribute('role','img');if(label)canvas.setAttribute('aria-label',label)
  host.append(canvas)
  const scene=new T.Scene(),room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer),light=maker.fromScene(room,.03)
  scene.environment=light.texture;scene.environmentIntensity=.62;maker.dispose()
  const size=Math.max(plane.span,plane.length,plane.footed?plane.box.max.y:0),stand=new T.Group(),owned=[],own=t=>{owned.push(t);return t}
  if(!plane.footed)plane.group.rotation.z=3*rad
  scene.add(plane.group,stand)
  const {footed}=plane,soil=footed?size*.018:0,floor=footed?plane.box.min.y-soil:plane.belly-size*.13,wood=own(new T.MeshStandardMaterial({color:'#4a2a18',roughness:.42})),brass=own(new T.MeshStandardMaterial({color:'#c9a24a',metalness:.9,roughness:.28}))
  const reach=footed?plane.foot.getSize(new T.Vector3()):null,long=footed?reach.x+size*.12:size*.34,deep=footed?reach.z+size*.12:size*.19,high=size*(footed?.055:.036),mid=footed?plane.foot.getCenter(new T.Vector3()):new T.Vector3(),part=(g,m,x,y,z)=>{const mesh=new T.Mesh(own(g),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;stand.add(mesh);return mesh}
  stand.position.set(mid.x,0,mid.z)
  part(new RoundedBoxGeometry(long,high,deep,5,high*.25),wood,0,floor-high/2,0);part(new RoundedBoxGeometry(long*1.07,high*.42,deep*1.13,4,high*.15),wood,0,floor-high*1.1,0)
  if(footed){const earth=own(ground(plane.earth));part(new RoundedBoxGeometry(long*.965,soil*2,deep*.965-size*.012,3,soil*.4),own(new T.MeshStandardMaterial({map:earth,bumpMap:earth,bumpScale:2,roughness:1})),0,floor,0)}
  else part(new T.CylinderGeometry(size*.0065,size*.0085,plane.belly-floor+.25,20),brass,0,(plane.belly+floor)/2+.1,0),part(new T.CylinderGeometry(size*.024,size*.028,size*.008,32),brass,0,floor+size*.004,0)
  if(title){const w=Math.min(long*.62,high*4.2),map=own(plate(title,sub)),sheet=new T.Mesh(own(new T.PlaneGeometry(w,w*200/1024)),own(new T.MeshStandardMaterial({map,metalness:.35,roughness:.4})));sheet.scale.setScalar(Math.min(1,high*.8/(w*200/1024)));sheet.position.set(0,floor-high*.5,deep/2+.01);stand.add(sheet)}
  const shade=new T.Mesh(own(new T.PlaneGeometry(size*3,size*3).rotateX(-Math.PI/2)),own(new T.ShadowMaterial({opacity:.16})));shade.position.y=floor-high*1.31;shade.receiveShadow=true;stand.add(shade)
  const sun=new T.DirectionalLight('#fff2dc',2.6);sun.position.set(size*.5,size*1.1,size*.65);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=5
  Object.assign(sun.shadow.camera,{left:-size*.72,right:size*.72,top:size*.72,bottom:-size*.72,near:1,far:size*3});scene.add(sun,new T.HemisphereLight('#dbe9f4','#6b5d49',.55))
  const camera=new T.PerspectiveCamera(26,1.5,size*.02,size*20),controls=new OrbitControls(camera,canvas),centre=footed?new T.Vector3(mid.x,(floor-high+plane.box.max.y)/2,mid.z):new T.Vector3(0,(floor-high+plane.box.max.y)*.36,0)
  Object.assign(controls,{enablePan:false,enableDamping:!calm,maxPolarAngle:2,minPolarAngle:.05,autoRotate:!calm,autoRotateSpeed:-.55,minDistance:size*.35,maxDistance:size*4});controls.target.copy(centre)
  let w=0,h=0,frame=0,last=0,shown=true,placed=null
  function view(angle,height,zoom=1){
    placed=[angle,height,zoom]
    const a=angle*rad,e=height*rad,dir=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),up=new T.Vector3().crossVectors(dir,right),v=Math.tan(camera.fov/2*rad)*.95,k=v*camera.aspect
    let far=size*.3
    const {min,max}=plane.box,low=floor-high*1.3
    for(const p of footed?[-1,1].flatMap(x=>[-1,1].flatMap(z=>[[mid.x+x*long*.53,low,mid.z+z*deep*.56],[x<0?min.x:max.x,max.y*.8,z<0?min.z:max.z],[mid.x,max.y,mid.z+z*reach.z/2]])):[[min.x,0,0],[max.x,0,0],[0,.5,min.z],[0,.5,max.z],[min.x,max.y,0],...[-1,1].flatMap(x=>[-1,1].map(z=>[x*long*.53,low,z*deep*.56]))]){const q=new T.Vector3(...p).sub(centre),d=q.dot(dir);far=Math.max(far,Math.abs(q.dot(right))/k+d,Math.abs(q.dot(up))/v+d)}
    camera.position.copy(centre).addScaledVector(dir,far/zoom);controls.update();if(still)draw()
  }
  const draw=()=>renderer.render(scene,camera)
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(still?1:Math.min(2,devicePixelRatio||1));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    if(placed)view(...placed)
  }
  function loop(now){
    frame=requestAnimationFrame(loop)
    const past=Math.min(.05,(now-last)/1000);last=now
    if(!shown||document.hidden)return
    if(!calm)for(const wheel of plane.props)wheel.rotation.x+=past*1.4
    controls.update();draw()
  }
  controls.addEventListener('start',()=>{controls.autoRotate=false;placed=null})
  canvas.addEventListener('keydown',e=>{
    const turn={ArrowLeft:-.12,ArrowRight:.12}[e.key],near={'+':.88,'=':.88,'-':1.14}[e.key]
    if(!turn&&!near)return
    e.preventDefault();e.stopPropagation();controls.autoRotate=false;placed=null
    const arm=camera.position.clone().sub(centre);if(turn)arm.applyAxisAngle(new T.Vector3(0,1,0),turn);else arm.multiplyScalar(near);camera.position.copy(centre).add(arm)
  })
  const watch=new ResizeObserver(resize),sight=new IntersectionObserver(([e])=>{shown=e.isIntersecting});watch.observe(host);sight.observe(host)
  resize();view(38,16,.94);if(!still)frame=requestAnimationFrame(loop)
  return {
    canvas,view,
    // From above without the stand, the nose upwards, for the aircraft on the map. The picture is as wide as the wings are.
    above(){
      stand.visible=false;plane.group.rotation.z=0;scene.updateMatrixWorld()
      const flat=new T.OrthographicCamera(-size*.52,size*.52,size*.52,-size*.52,1,size*6);flat.position.set(0,size*3,0);flat.up.set(1,0,0);flat.lookAt(0,0,0);renderer.render(scene,flat);stand.visible=true
    },
    dispose(){cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();controls.dispose();plane.dispose();for(const t of owned)t.dispose();sun.shadow.map?.dispose();light.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
