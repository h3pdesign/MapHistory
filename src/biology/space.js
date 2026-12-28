import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

const rad=Math.PI/180
/**
 * A lit room for one model in the museum of biology: the body or an animal, y up on the ground y=0, metres.
 * look(box,[angle,height,zoom]) flies to a view of a box, step(seconds) is called while something moves and gives back whether it goes on.
 * Pictures are drawn only when something changed. tap(hit) gets the first mesh under a click, or null. still is for scripts that take pictures.
 */
export function space(host,{label='',still=false,floor=true,rests=()=>false,tap}={}){
  const calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:still}),canvas=renderer.domElement,scene=new T.Scene()
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label)
  host.append(canvas)
  const room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer),light=maker.fromScene(room,.04);maker.dispose();room.dispose()
  scene.environment=light.texture;scene.environmentIntensity=.42
  const sun=new T.DirectionalLight('#fff1dc',2.7),rim=new T.DirectionalLight('#bcd6ff',1.1);sun.castShadow=floor
  sun.shadow.mapSize.setScalar(1024);sun.shadow.radius=4
  scene.add(sun,sun.target,rim)
  const ground=new T.Mesh(new T.CircleGeometry(1,64).rotateX(-Math.PI/2),new T.ShadowMaterial({color:'#05090c',opacity:.42}));ground.receiveShadow=true;ground.visible=floor;scene.add(ground)
  const camera=new T.PerspectiveCamera(26,1,.01,100),controls=new OrbitControls(camera,canvas)
  Object.assign(controls,{enableDamping:!calm,dampingFactor:.09,enablePan:false,zoomSpeed:.7,maxPolarAngle:Math.PI*.94})
  let frame=0,last=0,shown=true,gone=false,flight=null,placed=null,step=null,moving=false,free=false
  const spot=(box,[angle=25,height=8,zoom=1]=[])=>{
    const at=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3()),a=angle*rad,h=height*rad,way=new T.Vector3(Math.sin(a)*Math.cos(h),Math.sin(h),Math.cos(a)*Math.cos(h))
    const wide=Math.abs(size.x*Math.cos(a))+Math.abs(size.z*Math.sin(a)),deep=Math.abs(size.x*Math.sin(a))+Math.abs(size.z*Math.cos(a)),half=Math.tan(camera.fov*rad/2)
    const far=(Math.max((size.y*Math.cos(h)+deep*Math.sin(h))/2/half,wide/2/half/camera.aspect)*1.12+deep/2)/zoom
    return {eye:at.clone().addScaledVector(way,far),at}
  }
  const put=({eye,at})=>{camera.position.copy(eye);controls.target.copy(at);controls.update()}
  function loop(now){
    frame=0
    if(gone||!shown)return
    const past=Math.max(0,Math.min(.05,(now-last)/1000));last=now // A frame can bear a time before the one it was asked for.
    if(rests()){if(moving||flight)request();return}
    if(flight){
      const t=Math.min(1,(now-flight.from)/900),k=t*t*(3-2*t)
      camera.position.lerpVectors(flight.a.eye,flight.b.eye,k);controls.target.lerpVectors(flight.a.at,flight.b.at,k)
      if(t===1)flight=null
    }
    moving=!!step?.(past)
    controls.update()
    renderer.render(scene,camera)
    if(moving||flight)request()
  }
  function request(){if(!frame&&!gone){if(!moving&&!flight)last=performance.now();frame=requestAnimationFrame(loop)}}
  const resize=()=>{
    const w=host.clientWidth,h=host.clientHeight
    if(!w||!h||gone)return
    renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    if(placed)put(spot(...placed))
    renderer.render(scene,camera)
  }
  controls.addEventListener('change',request)
  controls.addEventListener('start',()=>{placed=null;flight=null})
  // A finger up or down and the wheel move the page until the model has been taken.
  const setFree=on=>{free=on;canvas.style.touchAction=on?'none':'pan-y'}
  canvas.addEventListener('wheel',e=>{if(!free&&!e.ctrlKey)e.stopImmediatePropagation()},{capture:true,passive:true})
  canvas.addEventListener('keydown',e=>{
    const turn={ArrowLeft:-.14,ArrowRight:.14}[e.key]||0,tip={ArrowUp:-.1,ArrowDown:.1}[e.key]||0,near={'+':.86,'=':.86,'-':1.16}[e.key]||1
    if(!turn&&!tip&&near===1)return
    e.preventDefault();e.stopPropagation();placed=null
    const s=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));s.theta+=turn;s.phi=Math.max(.06,Math.min(controls.maxPolarAngle,s.phi+tip));s.radius=Math.max(controls.minDistance,Math.min(controls.maxDistance,s.radius*near))
    camera.position.setFromSpherical(s).add(controls.target);controls.update();request()
  })
  if(tap){
    let down=null
    canvas.addEventListener('pointerdown',e=>{down=e.isPrimary&&!e.button?[e.clientX,e.clientY,e.timeStamp]:null})
    canvas.addEventListener('pointerup',e=>{
      const d=down;down=null
      if(!d||e.timeStamp-d[2]>500||Math.hypot(e.clientX-d[0],e.clientY-d[1])>6)return
      const r=canvas.getBoundingClientRect(),ray=new T.Raycaster;ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);tap(ray)
    })
  }
  // Only a stage that stays asks for its context back. Safari keeps the memory of a closed one otherwise.
  const lost=e=>{gone||e.preventDefault()};canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',request)
  const watch=new ResizeObserver(resize),sight=new IntersectionObserver(([e])=>{shown=e.isIntersecting;if(shown)request()});watch.observe(host);sight.observe(host)
  setFree(still)
  return {scene,camera,controls,renderer,canvas,calm,request,free:setFree,
    /** Lights and distances for a model of this box. */
    fit(box){
      const size=box.getSize(new T.Vector3()).length(),at=box.getCenter(new T.Vector3())
      sun.position.copy(at).add(new T.Vector3(-.5,1.35,.62).multiplyScalar(size));sun.target.position.copy(at);rim.position.copy(at).add(new T.Vector3(.8,.5,-.9).multiplyScalar(size))
      const c=sun.shadow.camera,r=size*.72;Object.assign(c,{left:-r,right:r,top:r,bottom:-r,near:size*.2,far:size*2.6});c.updateProjectionMatrix();sun.shadow.bias=-.0004;sun.shadow.normalBias=size*.0015
      ground.scale.setScalar(size*1.6);ground.position.set(at.x,-size*.0004,at.z)
      camera.near=size*.004;camera.far=size*14;camera.updateProjectionMatrix();controls.minDistance=size*.06;controls.maxDistance=size*4.5
    },
    look(box,view,fly=true){
      placed=[box.clone(),view];const b=spot(box,view)
      if(!fly||calm){flight=null;put(b);return request()}
      flight={from:performance.now(),a:{eye:camera.position.clone(),at:controls.target.clone()},b};request()
    },
    each(next){step=next;request()},
    paint(past=0){step?.(past);controls.update();renderer.render(scene,camera)},
    dispose(){
      if(gone)return
      gone=true;cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();controls.dispose()
      scene.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())if(m){m.map?.dispose();m.dispose()}});sun.shadow.map?.dispose()
      light.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()
    }}
}
