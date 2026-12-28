import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {walker} from './artWalk.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

const rad=Math.PI/180
/**
 * Shows one of the models of src/artModels.js, which can be turned and looked at from close by. model is {group,box,look:[angle,height,zoom],stops,ready,dispose}
 * in metres on the ground y=0, or on floor if it has one. Only what moves is drawn. free lets the wheel zoom at once, still draws single pictures for scripts/art-model-pictures.mjs.
 * tap(ray) is called with the ray through the point that was clicked or tapped without a drag; for somebody who walks also with the way to the ground, and then tells whether it met something.
 * A stop may have its own fov. With wide it moves back on narrow screens until so many metres fit in. Where model.room changes with the state of the model, it holds what is different there:
 * {box,home (a stop),near,far,max,ground,fov (inside a hall, which the camera does not leave),sun:[angle,height,reach],bright:[sun,sky,surroundings]}. model.walk lets one walk through it, see artWalk.js; its where names the states with ground to walk on.
 * Gives back {canvas,go(stop),free(on),walk(on),paint(),dispose}. go() without a stop returns to the first view.
 */
export function artStage(host,model,{label='',still=false,free=still,tap}={}){
  const calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches,{group,look}=model;let {box}=model
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  canvas.tabIndex=0;canvas.setAttribute('role','img');if(label)canvas.setAttribute('aria-label',label)
  host.append(canvas)
  const scene=new T.Scene(),room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer),sky=maker.fromScene(room,.04)
  scene.environment=sky.texture;scene.environmentIntensity=.3;maker.dispose();scene.add(group)
  const ball=box.getBoundingSphere(new T.Sphere()),size=ball.radius,middle=box.getCenter(new T.Vector3())
  // The sun stands to the left above the viewer, so that reliefs throw shadows, and goes along with the first view.
  const sun=new T.DirectionalLight('#fff0d8',3.3),turned=(look[0]-42)*rad
  sun.position.copy(ball.center).add(new T.Vector3(Math.sin(turned)*.95,1,Math.cos(turned)*.95).normalize().multiplyScalar(size*2.4));sun.target.position.copy(ball.center)
  sun.castShadow=true;sun.shadow.mapSize.setScalar(Math.min(4096,renderer.capabilities.maxTextureSize));sun.shadow.bias=-.0003;sun.shadow.normalBias=size*.0012;sun.shadow.radius=3
  Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:size,far:size*3.8})
  const dome=new T.HemisphereLight('#e4edf5','#6d5d47',.42);scene.add(sun,sun.target,dome)
  // Its shadow lies on the ground. The pictures for the halls leave that out.
  const ground=new T.Mesh(new T.CircleGeometry(size*1.7,48).rotateX(-Math.PI/2),new T.ShadowMaterial({color:'#0a1016',opacity:.34}));ground.position.y=(model.floor||0)-size*.0005;ground.receiveShadow=true;if(!still)scene.add(ground)
  // A softer lamp to the left above the viewer goes along, so that the far sides are not flat in the shade.
  const lamp=new T.DirectionalLight('#f3efe6',1.25);scene.add(lamp,lamp.target)
  // The sun stands still, so its shadows are drawn once.
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
  const camera=new T.PerspectiveCamera(24,1,size*.004,size*14),controls=new OrbitControls(camera,canvas)
  Object.assign(controls,{enableDamping:!calm,dampingFactor:.09,minPolarAngle:.05,maxPolarAngle:Math.PI/2+.12,minDistance:Math.min(size*.5,Math.max(.9,size*.03)),maxDistance:size*9,zoomToCursor:true,zoomSpeed:.8})
  const p1=new T.Vector3(),p2=new T.Vector3()
  let w=0,h=0,frame=0,shown=true,flight=null,placed=true,gone=false,room_,jump=false,walk=null
  // How far away the whole model fits into the picture.
  function home(){
    if(room_?.home)return seen(room_.home)
    const [angle,height,zoom]=look,a=angle*rad,e=height*rad,way=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))
    const side=new T.Vector3(Math.cos(a),0,-Math.sin(a)),up=new T.Vector3().crossVectors(way,side),half=Math.tan(12*rad),p=new T.Vector3();let far=0
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
      p.set(x,y,z).sub(middle);far=Math.max(far,p.dot(way)+Math.max(Math.abs(p.dot(side))/half/camera.aspect,Math.abs(p.dot(up))/half))
    }
    return {eye:middle.clone().addScaledVector(way,far*1.04/zoom),at:middle.clone(),fov:24}
  }
  function seen({eye,at,wide=0,fov=room_?.fov||24}){
    const a=new T.Vector3(...at||[]),e=new T.Vector3(...eye||[]),hall=room_?.fov,near=eye===room_?.home?.eye?1:Math.tan(12*rad)/Math.tan(fov*rad/2),d=e.distanceTo(a),far=Math.max(d*near,wide/2/Math.tan(fov*rad/2)/camera.aspect)
    if(d&&far!==d)e.sub(a).multiplyScalar(far/d).add(a)
    return {fov,eye:hall?e.clamp(box.min,box.max):e,at:a}
  }
  /** Takes over another model.room. */
  function settle(){
    if(model.room===room_)return
    room_=model.room;const r=room_||{},[angle,high,reach]=r.sun||[0,0,size],[bright,sky_,around]=r.bright||[3.3,.42,.3]
    box=r.box||model.box;camera.near=r.near||size*.004;camera.far=r.far||size*14;controls.maxDistance=r.max||size*9;ground.visible=r.ground!==false;camera.updateProjectionMatrix()
    if(r.sun)sun.position.setFromSphericalCoords(reach*2.4,(90-high)*rad,angle*rad).add(ball.center)
    else sun.position.copy(ball.center).add(new T.Vector3(Math.sin(turned)*.95,1,Math.cos(turned)*.95).normalize().multiplyScalar(size*2.4))
    Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:reach*.2,far:reach*4.6});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=reach*.0012
    sun.intensity=bright;dome.intensity=sky_;scene.environmentIntensity=around
    flight=null;controls.enabled=!walk?.on;jump=true
    if(walk?.on)walk.reset();else go()
  }
  function paint(){
    if(walk?.on)controls.target.copy(camera.getWorldDirection(p2)).multiplyScalar(5).add(camera.position)
    const s=new T.Spherical().setFromVector3(p1.copy(camera.position).sub(controls.target));s.set(size,Math.max(.5,s.phi-.75),s.theta-1.05)
    lamp.position.setFromSpherical(s).add(controls.target);lamp.target.position.copy(controls.target);renderer.render(scene,camera)
  }
  function loop(now){
    frame=0
    if(gone||!shown)return
    if(walk?.on){if(walk.step(now))request();return paint()}
    if(flight){
      const t=Math.min(1,(now-flight.from)/flight.long),k=flight.path?t:t*t*(3-2*t),{eye,at}=flight.path?flight.path(k):{eye:p1.lerpVectors(flight.a.eye,flight.b.eye,k),at:p2.lerpVectors(flight.a.at,flight.b.at,k)}
      // Between two views the camera goes around the model, not through it.
      if(!flight.path){const from=flight.a.eye.distanceTo(flight.a.at),to=flight.b.eye.distanceTo(flight.b.at),d=eye.distanceTo(at),want=from+(to-from)*k;if(d>.001&&d<want)eye.sub(at).multiplyScalar(want/d).add(at)}
      camera.position.fromArray(eye.toArray?.()||eye);controls.target.fromArray(at.toArray?.()||at)
      if(flight.b?.fov)lens(flight.fov+(flight.b.fov-flight.fov)*k)
      if(t===1){flight=null;controls.enabled=true}
    }
    // Damping calls request() as long as something moves.
    controls.update();if(flight)request();paint()
  }
  function request(){if(!frame&&!gone)frame=requestAnimationFrame(loop)}
  function lens(fov){if(fov!==camera.fov){camera.fov=fov;camera.updateProjectionMatrix()}}
  function move(b,{path,long=1500}={}){
    flight=null
    if(b?.fov)lens(calm||jump?b.fov:camera.fov)
    if(calm||jump){jump=false;controls.enabled=true;const end=path?path(1):b;camera.position.fromArray(end.eye.toArray?.()||end.eye);controls.target.fromArray(end.at.toArray?.()||end.at);controls.update();return request()}
    flight={from:performance.now(),long,path,a:{eye:camera.position.clone(),at:controls.target.clone()},b,fov:camera.fov}
    controls.enabled=false;request()
  }
  function go(stop){
    if(walk?.on)stroll(false)
    placed=!stop
    if(!stop)return move(home())
    move(seen(stop),stop)
  }
  function stroll(on){
    if(!walk&&!on)return
    walk||=walker(canvas,camera,model.walk,request);flight=null;controls.enabled=!on;if(on)lens(w<h?72:58)
    jump=true;walk.set(on)
  }
  function resize(){
    const {clientWidth:x,clientHeight:y}=host
    if(!x||!y||x===w&&y===h)return
    w=x;h=y
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix()
    if(placed&&!flight&&!walk?.on){const {eye,at}=home();camera.position.copy(eye);controls.target.copy(at);controls.update()}
    paint()
  }
  controls.addEventListener('change',()=>{
    if(walk?.on)return
    // The view stays near the model.
    controls.target.clamp(box.min,box.max);request()
  })
  controls.addEventListener('start',()=>{placed=false})
  // Inside a page the wheel and a finger up or down move the page, not the model.
  function setFree(on){free=on;canvas.style.touchAction=on?'none':'pan-y'}
  canvas.addEventListener('wheel',e=>{if(!free&&!e.ctrlKey)e.stopImmediatePropagation()},{capture:true,passive:true})
  const keys=e=>{
    const [turn,tip]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]||[0,0],near={'+':.85,'=':.85,'-':1.18}[e.key]
    if(!turn&&!tip&&!near)return
    e.preventDefault();e.stopPropagation();placed=false
    const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
    s.theta+=turn*.14;s.phi=Math.max(controls.minPolarAngle,Math.min(controls.maxPolarAngle,s.phi+tip*.1));s.radius=Math.max(controls.minDistance,Math.min(controls.maxDistance,s.radius*(near||1)))
    camera.position.setFromSpherical(s).add(controls.target);controls.update();request()
  }
  canvas.addEventListener('keydown',keys)
  if(tap){
    let down=null
    canvas.addEventListener('pointerdown',e=>{down=e.isPrimary&&!e.button?{x:e.clientX,y:e.clientY,at:e.timeStamp}:null})
    canvas.addEventListener('pointerup',e=>{
      const d=down;down=null
      if(!d||!e.isPrimary||e.timeStamp-d.at>500||Math.hypot(e.clientX-d.x,e.clientY-d.y)>6)return
      const r=canvas.getBoundingClientRect(),ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
      if(!walk?.on)return tap(ray.ray)
      const to=walk.meet(ray.ray);if(!tap(ray.ray,to?.far??30)&&to)walk.walkTo(to)
    })
  }
  // Only a stage that stays asks for its context back. Safari keeps the memory of a closed one otherwise.
  const lost=e=>{gone||e.preventDefault()},again=()=>{settle();renderer.shadowMap.needsUpdate=true;request()}
  canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',again)
  const watch=new ResizeObserver(resize),sight=new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(shown)request()});watch.observe(host);sight.observe(host)
  setFree(free);resize();model.ready?.(again)
  return {canvas,go,free:setFree,paint,walk(on){stroll(on);if(!on)go()},
    dispose(){
      if(gone)return
      gone=true;cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();walk?.dispose();controls.dispose();model.dispose();sun.shadow.map?.dispose();ground.geometry.dispose();ground.material.dispose();sky.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()
    }}
}
