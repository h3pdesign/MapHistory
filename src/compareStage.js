import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {seaLight} from './seaLight.js'
import {craftScale} from './compareData.js'
import {onScheme,shade} from './scheme.js'
import {start as startPart} from './partMarks.js'
import {marksIn,partPicker} from './partPick.js'
import {onTap} from './partTap.js'
import {sharpness} from './sharpness.js'
import {bodyOf} from './partWords.js'

// Up to four models side by side in metres, for src/compare.js. Each keeps the scene and the light it was made for. The camera has no perspective, so that sizes in the
// picture can be compared wherever a model stands. Nothing moves by itself: a picture is drawn only when something has changed.
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PERSON=1.75
const half=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)

/** Loads a model of src/compareData.js. Gives back {scene,box,length,beam,scale,sea,...}: the box in the units of the model, scale the metres of one unit along x, y and z. */
async function build(entry,{fine,renderer}){
  const {ship,land,air,car,train,rocket,craft}=entry.model,scene=new T.Scene()
  if(ship){
    const {modelOfSpec}=await import('./shipStage.js'),light=seaLight({wind:252,swell:250,sky:[[0,36,142,.18,.28,0]]}),u=light.uniforms
    light.at(0);u.uHaze.value=0
    const m=modelOfSpec(ship,{scene,light,title:entry.n[0],year:entry.y}),scale=new T.Vector3(1,1,1),[l,w]=[entry.size.l/m.length,entry.size.w/m.beam]
    // Some ships borrow the model of a sister or of their type. Where the size of the very ship was published, the model is drawn out to it.
    if(l&&!entry.rough&&!entry.between){
      const x=Math.abs(l-1)>.01?l:1,z=w&&entry.kind!=='submarine'&&Math.abs(w-1)>.03?w:1
      scale.set(x,Math.sqrt(x*z),z)
    }
    const casters=new T.Scene(),plain=new T.MeshBasicMaterial({side:T.DoubleSide})
    for(const c of m.casters())casters.add(m.shadow?c:new T.Mesh(c.geometry,plain))
    return {scene,box:m.box,length:m.length,beam:m.beam,scale,sea:!m.ashore,exposure:.92,
      cast(camera,both,map){m.shadow?.(both);u.uShadowFrom.value.multiplyMatrices(half,both);renderer.setRenderTarget(map);renderer.clear();renderer.render(casters,camera);renderer.setRenderTarget(null);u.uShadow.value=map.depthTexture;u.uShadowOn.value=1},
      before(both,eye){u.uEye.value.copy(eye);m.update(both)},
      dispose(){m.dispose();light.dispose();plain.dispose()}}
  }
  let group,made,scale=new T.Vector3(1,1,1),dispose=()=>{},box
  if(land||air||car||train){
    made=entry.group==='ordnance'?(await import('./land/ordnanceForms.js')).buildOrdnance(land,{bare:true}):land?(await import('./land/build.js')).buildLand(land):car?(await (await import('./cars/build.js')).carOf(car)).build():train?(await import('./trains/build.js')).buildTrain(train,1,{bare:true}):(await import('./airModel.js')).buildAir(air,fine)
    // Small things stand enlarged on their stands in the register.
    group=made.group;scale.setScalar(1/group.scale.x);dispose=()=>made.dispose();box=made.box.clone()
  }else{
    const moon=await import('./moon/craft.js')
    if(rocket){
      const r=moon.rocket(rocket)
      group=r.group;r.flame.visible=false;scale.setScalar(r.height)
    }else{
      const [m]=craftScale[craft]
      made=craft.startsWith('rover-')?{group:moon.rover(craft.slice(6))}:moon.spacecraft(craft)
      group=made.group;scale.fromArray([m].flat().length===3?m:[m,m,m])
    }
    // The two ships of an Apollo flight are not drawn at one scale. The other one is an entry of its own.
    if(craft==='apollo')for(const [name,part] of Object.entries(made.parts))part.visible=['descent','ascent'].includes(name)
    group.updateMatrixWorld(true);box=new T.Box3()
    group.traverse(o=>{if(o.isMesh&&o.visible)box.expandByObject(o)})
    group.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
    // The nozzles of a rocket reach a little below its foot.
    if(rocket)box.min.y=-.5
  }
  scene.add(group)
  const size=box.getSize(new T.Vector3()).length(),sun=new T.DirectionalLight('#fff2dc',2.6),room=surroundings(renderer)
  scene.environment=room;scene.environmentIntensity=.62
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=size*.0006;sun.shadow.radius=3;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
  Object.assign(sun.shadow.camera,{left:-size*.52,right:size*.52,top:size*.52,bottom:-size*.52,near:size*.1,far:size*2});box.getCenter(sun.target.position)
  scene.add(sun,sun.target,new T.HemisphereLight('#dbe9f4','#6b5d49',.55))
  const flat=new T.MeshBasicMaterial({side:T.DoubleSide})
  return {scene,box,length:box.max.x-box.min.x,beam:box.max.z-box.min.z,scale,sea:false,exposure:1.12,
    cast(camera,both,map,way){
      sun.position.copy(sun.target.position).addScaledVector(way,size)
      const clear=[]
      group.traverse(o=>{if(o.visible&&(o.isSprite||o.isLine||o.material?.transparent)){o.visible=false;clear.push(o)}})
      const {environment}=scene
      scene.environment=null;scene.overrideMaterial=flat;renderer.setRenderTarget(map);renderer.clear();renderer.render(scene,camera);renderer.setRenderTarget(null);scene.overrideMaterial=null;scene.environment=environment
      for(const o of clear)o.visible=true
    },
    before(){},dispose(){flat.dispose();sun.dispose();dispose()}}
}
const rooms=new WeakMap()
function surroundings(renderer){
  if(!rooms.has(renderer)){
    const room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer)
    rooms.set(renderer,maker.fromScene(room,.03));maker.dispose();room.dispose()
  }
  return rooms.get(renderer).texture
}
/** A plain figure as tall as most men, 1.75 m, with its feet at height 0. */
function person(){
  const group=new T.Group(),skin=new T.MeshStandardMaterial({color:'#e0662f',roughness:.7}),part=(g,x,y,z=0,tilt=0)=>{const m=new T.Mesh(g,skin);m.position.set(x,y,z);m.rotation.x=tilt;group.add(m)}
  part(new T.SphereGeometry(.115,20,14).scale(.9,1.12,.85),0,1.62)
  part(new T.CapsuleGeometry(.16,.36,6,16).scale(.72,1,1.15),0,1.17)
  for(const s of [-1,1]){part(new T.CapsuleGeometry(.075,.72,5,12),0,.44,s*.095);part(new T.CapsuleGeometry(.05,.52,5,12),0,1.09,s*.245,-s*.09)}
  return {group,dispose(){group.traverse(o=>o.geometry?.dispose());skin.dispose()}}
}
// The ground is a slab with a grid of metres, blue where a ship floats. It takes the shadows of both models.
const groundVertex='varying vec3 vWorld,vNormal2;void main(){vNormal2=normal;vWorld=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);}'
const groundFragment=`varying vec3 vWorld,vNormal2;uniform vec3 uTop,uWall,uWater,uLine;uniform float uStep;uniform vec4 uSea[4];uniform mat4 uFrom[4];uniform sampler2D uMapA,uMapB,uMapC,uMapD;uniform vec4 uOn;
float dark(sampler2D map,mat4 from){
  vec3 p=(from*vec4(vWorld.x,0.,vWorld.z,1.)).xyz;
  if(any(lessThan(p,vec3(.003)))||any(greaterThan(p,vec3(.997))))return 0.;
  float s=0.;
  for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)s+=step(texture2D(map,p.xy+vec2(i,j)*.0007).r,p.z-.0006);
  return s/25.;
}
float grid(float size){vec2 q=vWorld.xz/size,w=fwidth(q),d=abs(fract(q-.5)-.5)/max(w,vec2(1e-6));return (1.-clamp(min(d.x,d.y)-.2,0.,1.))*(1.-smoothstep(.12,.4,max(w.x,w.y)));}
void main(){
  bool top=vNormal2.y>.5;float sea=0.;
  for(int i=0;i<4;i++){vec4 r=uSea[i];if(r.z>0.){vec2 d=abs(vWorld.xz-r.xy)-r.zw;sea=max(sea,1.-step(0.,max(d.x,d.y)));}}
  vec3 c=mix(uTop,uWater,sea);
  if(top){
    c=mix(c,uLine,max(grid(uStep)*.45,grid(uStep*10.)*.9));
    float s=0.;if(uOn.x>.5)s=max(s,dark(uMapA,uFrom[0]));if(uOn.y>.5)s=max(s,dark(uMapB,uFrom[1]));
    if(uOn.z>.5)s=max(s,dark(uMapC,uFrom[2]));if(uOn.w>.5)s=max(s,dark(uMapD,uFrom[3]));
    c*=1.-.42*s;
  }else c=mix(uWall,uWater*.72,sea);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
}`
/** The views, tall being the overview on a phone held upright: angle around the models, height above the ground, and how the models stand, in a row beside each other or in a line. */
const views={over:[28,20,'row'],tall:[54,30,'row'],side:[0,0,'line'],above:[0,90,'row'],front:[90,0,'row'],split:[0,0,'split']}
/**
 * The stage in host. changed() is called after each picture, tapped({slot,mark}) after a tap on a part, or with null beside the models. Gives back
 * {canvas,set(slot,entry),view(name),near(slot),zoom(k),marks(),parts(slot),light(strength),scale(),dispose()}.
 */
export function compareStage(host,{label='',changed=()=>{},tapped=()=>{},still=false}={}){
  const phone=matchMedia('(pointer:coarse)').matches||innerWidth<700,calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance',preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.autoClear=false;renderer.setClearColor(0,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);host.append(canvas)
  const sun=new T.Vector3()
  {const light=seaLight({wind:252,swell:250,sky:[[0,36,142,.18,.28,0]]});light.at(0);sun.copy(light.uniforms.uSun.value).normalize();light.dispose()}
  const none=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);none.needsUpdate=true
  const four=fn=>Array.from({length:4},fn),maps=['uMapA','uMapB','uMapC','uMapD']
  const g={uTop:{value:new T.Color},uWall:{value:new T.Color},uWater:{value:new T.Color},uLine:{value:new T.Color},uStep:{value:1},uSea:{value:four(()=>new T.Vector4())},uFrom:{value:four(()=>new T.Matrix4())},uMapA:{value:none},uMapB:{value:none},uMapC:{value:none},uMapD:{value:none},uOn:{value:new T.Vector4()}}
  const base=new T.Scene(),slab=new T.Mesh(new T.BoxGeometry(1,1,1),new T.ShaderMaterial({uniforms:g,vertexShader:groundVertex,fragmentShader:groundFragment})),figure=person(),people=four(()=>figure.group.clone())
  // Below the slab an unseen block hides what lies deeper of a hull.
  const block=new T.Mesh(slab.geometry,new T.MeshBasicMaterial({colorWrite:false}))
  slab.frustumCulled=block.frustumCulled=false;slab.material.toneMapped=false
  const lamp=new T.DirectionalLight('#fff',2.4);lamp.position.copy(sun);base.add(slab,block,...people,lamp,new T.HemisphereLight('#fff','#99a',1.3))
  const paint=()=>{g.uTop.value.set(shade('#e4e9e3','#3a4643'));g.uWall.value.set(shade('#bcc7bf','#26302d'));g.uWater.value.set(shade('#b4d0d8','#23434f'));g.uLine.value.set(shade('#8fa39b','#6b7f78'));request()}
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),own=new T.OrthographicCamera(),controls=new OrbitControls(camera,canvas)
  own.matrixAutoUpdate=own.matrixWorldAutoUpdate=false
  Object.assign(controls,{enableDamping:false,zoomToCursor:true,minPolarAngle:0,maxPolarAngle:Math.PI/2,rotateSpeed:.7})
  const slots=four(()=>null),turns=four(()=>0),world=new T.Box3(),centre=new T.Vector3(),both=new T.Matrix4(),eye=new T.Vector3(),way=new T.Vector3()
  let split=.5,layout='row',at='over',free=false,w=0,h=0,frame=0,moving=null,gone=false,radius=1
  // Where a model stands: from its own units to metres, and to its place.
  function arrange(kind=layout){
    layout=kind
    const list=slots.filter(Boolean)
    if(!list.length)return
    const size=s=>[(s.box.max.x-s.box.min.x)*s.scale.x,(s.box.max.y-Math.max(s.low,s.box.min.y))*s.scale.y,(s.box.max.z-s.box.min.z)*s.scale.z]
    const sizes=list.map(size),most=Math.max(...sizes.flat()),order=[...list].sort((a,b)=>Math.max(...size(b))-Math.max(...size(a)))
    // The smaller one stands in front.
    let next=0
    world.makeEmpty()
    for(const s of kind==='row'?order:list){
      const [x,y,z]=size(s),gap=Math.max(1.6,Math.min(most*.06,kind==='row'?Math.max(...sizes.map(v=>v[2]))*.5:1e9))
      s.at=new T.Vector3(-s.box.min.x*s.scale.x,-s.low*s.scale.y,-(s.box.min.z+s.box.max.z)/2*s.scale.z)
      if(kind==='split')s.at.x-=x/2
      else if(kind==='row'){s.at.z=next-s.box.min.z*s.scale.z;next+=z+gap}
      else{s.at.x+=next;next+=x+gap+1.2}
      s.place.compose(s.at,new T.Quaternion(),s.scale);s.back.copy(s.place).invert()
      s.real=s.box.clone().applyMatrix4(s.place);s.real.min.y=0
      const i=slots.indexOf(s)
      people[i].position.set(s.real.min.x-Math.max(.6,Math.min(1.2,x*.2)),0,s.real.max.z+.5)
      world.union(s.real);world.expandByPoint(people[i].position);world.expandByPoint(people[i].position.clone().setY(PERSON))
      const pad=Math.max(1,x*.03,z*.2)
      g.uSea.value[i].set((s.real.min.x+s.real.max.x)/2,(s.real.min.z+s.real.max.z)/2,s.sea?x/2+pad*.6:0,z/2+pad*.6)
      g.uFrom.value[i].multiplyMatrices(half,s.sunView).multiply(s.back)
      g[maps[i]].value=s.map.depthTexture
    }
    people.forEach((p,i)=>{p.visible=kind!=='split'&&!!slots[i]});g.uOn.value.set(...slots.map(s=>s&&kind!=='split'?1:0))
    slots.forEach((s,i)=>{if(!s){g.uSea.value[i].set(0,0,0,0);g[maps[i]].value=none}})
    const margin=Math.max(1,most*.035),deep=Math.max(most*.012,...list.map(s=>(s.low-s.box.min.y)*s.scale.y*1.05)),long=world.max.x-world.min.x+margin*2,wide=world.max.z-world.min.z+margin*2
    slab.scale.set(long,deep,wide);slab.position.set((world.min.x+world.max.x)/2,-deep/2,(world.min.z+world.max.z)/2)
    block.scale.set(long,most*.3,wide);block.position.copy(slab.position).setY(-deep-most*.15)
    world.getCenter(centre);radius=world.getSize(new T.Vector3()).length()/2+margin*2+deep
  }
  const direction=(a,e)=>new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e))
  /** The camera that shows box as large as possible from an angle: {a,e,target,zoom}. */
  function framing(box,a,e){
    const dir=direction(a,e),right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),up=new T.Vector3().crossVectors(dir,right),mid=box.getCenter(new T.Vector3()),p=new T.Vector3(),reach=[0,0]
    for(let i=0;i<8;i++){p.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(mid);reach[0]=Math.max(reach[0],Math.abs(p.dot(right)));reach[1]=Math.max(reach[1],Math.abs(p.dot(up)))}
    return {a,e,target:mid,zoom:Math.min((w-44)/2/reach[0],(h-96)/2/reach[1])}
  }
  function look({a,e,target,zoom}){
    controls.target.copy(target);camera.zoom=zoom
    // Looking straight down needs a little slant, or the picture could turn by any angle.
    camera.position.copy(target).addScaledVector(direction(a,Math.min(e,Math.PI/2-1e-4)),radius*2);camera.updateProjectionMatrix();controls.update()
  }
  const present=()=>({a:controls.getAzimuthalAngle(),e:Math.PI/2-controls.getPolarAngle(),target:controls.target.clone(),zoom:camera.zoom})
  function fly(to,jump){
    if(!w||!slots.some(Boolean))return
    if(calm||jump){moving=null;look(to)}
    else{
      const from=present()
      to.a=from.a+Math.atan2(Math.sin(to.a-from.a),Math.cos(to.a-from.a));moving={from,to,start:performance.now()}
    }
    request()
  }
  function view(name,jump=false){
    const [a,e,kind]=views[name==='over'&&w<h?'tall':name],turned=kind!==layout
    at=name;free=false
    if(turned)arrange(kind)
    fly(framing(world,a*rad,e*rad),jump||turned)
  }
  // Sets the camera to each model in turn.
  function each(run){
    for(const s of slots)if(s){
      own.matrixWorldInverse.multiplyMatrices(camera.matrixWorldInverse,s.place);own.matrixWorld.copy(own.matrixWorldInverse).invert()
      run(s,slots.indexOf(s))
    }
  }
  // The parts are only read when somebody asks for them.
  const picker=partPicker(renderer),partsIn=s=>s.parts??=picker.partsOf(s.scene,slots.indexOf(s),bodyOf(s.entry))
  function pick(x,y,reach){
    if(!w||moving||!slots.some(Boolean))return null
    slots.forEach(s=>s&&partsIn(s))
    return picker.pick({x,y,w,h,reach,sets:slots.map(s=>s?.parts),ground:[slab],camera,each:render=>each((s,i)=>{if(layout!=='split'||i===Number(x>=w*split))render(i,own)})})
  }
  function draw(){
    camera.updateMatrixWorld();camera.getWorldDirection(way)
    // Both ends of the depth lie just outside the slab, wherever the camera has been moved.
    const d=eye.copy(slab.position).sub(camera.position).dot(way)
    camera.near=d-radius*1.2;camera.far=d+radius*1.2;camera.updateProjectionMatrix()
    const cell=10**Math.ceil(Math.log10(14/camera.zoom))
    g.uStep.value=cell
    renderer.clear();renderer.toneMappingExposure=1;renderer.render(base,camera)
    own.projectionMatrix.copy(camera.projectionMatrix);own.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    const slice=i=>{
      if(layout!=='split')return
      const x=Math.round(w*split)
      renderer.setScissorTest(true);renderer.setScissor(i?x:0,0,i?w-x:x,h)
    }
    each((s,i)=>{
      slice(i)
      eye.copy(controls.target).addScaledVector(way,-radius*40).applyMatrix4(s.back)
      s.before(both.multiplyMatrices(own.projectionMatrix,own.matrixWorldInverse),eye)
      renderer.toneMappingExposure=s.exposure;renderer.render(s.scene,own)
    })
    each(({parts},i)=>{slice(i);if(parts?.on)for(const kind of ['hidden','near']){parts.use(kind);renderer.render(parts.scene,own)}})
    if(layout==='split')renderer.setScissorTest(false)
    changed()
  }
  function tick(now){
    frame=0
    if(gone||!w)return
    if(moving){
      const k=clamp((now-moving.start)/520,0,1),q=k*k*(3-2*k),{from,to}=moving,mix=(a,b)=>a+(b-a)*q
      look({a:mix(from.a,to.a),e:mix(from.e,to.e),target:from.target.clone().lerp(to.target,q),zoom:Math.exp(mix(Math.log(from.zoom),Math.log(to.zoom)))})
      if(k===1)moving=null
    }
    draw()
    if(moving)request()
  }
  const request=()=>{if(!frame&&!gone)frame=requestAnimationFrame(tick)}
  function resize(){
    const {clientWidth,clientHeight}=host
    if(!clientWidth||!clientHeight||clientWidth===w&&clientHeight===h)return
    // A view the person has chosen grows and shrinks with the window too.
    const filled=slots.some(Boolean),kept=free&&w&&filled?moving?.to||present():null,fit=kept&&framing(world,kept.a,kept.e).zoom
    w=clientWidth;h=clientHeight
    renderer.setPixelRatio(sharpness(w,h));renderer.setSize(w,h,false);Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
    if(!free)view(at,true)
    else if(kept){moving=null;look({...kept,zoom:kept.zoom*framing(world,kept.a,kept.e).zoom/fit})}
    // Resizing empties the canvas. Drawing at once keeps it from flickering.
    if(filled){cancelAnimationFrame(frame);tick(performance.now())}
    else request()
  }
  const drop=s=>{if(s){s.parts?.dispose();s.map.depthTexture.dispose();s.map.dispose();s.dispose()}}
  controls.addEventListener('start',()=>{free=true;moving=null});controls.addEventListener('change',request)
  canvas.addEventListener('keydown',event=>{
    const turn={ArrowLeft:[-8,0],ArrowRight:[8,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[event.key],near={'+':1.2,'=':1.2,'-':1/1.2}[event.key]
    if(!turn&&!near)return
    event.preventDefault();event.stopPropagation()
    if(near)return api.zoom(near)
    const p=present();free=true;moving=null;look({...p,a:p.a+turn[0]*rad,e:clamp(p.e+turn[1]*rad,0,Math.PI/2)});request()
  })
  onTap(canvas,(x,y,reach)=>tapped(pick(x,y,reach)))
  const watch=new ResizeObserver(resize);watch.observe(host)
  const onColours=()=>{if(!gone)paint()}
  onScheme(onColours);paint();resize()
  const api={
    canvas,
    divider(fraction){split=clamp(fraction,.02,.98);request()},
    trim(count){
      for(let i=count;i<slots.length;i++){turns[i]++;drop(slots[i]);slots[i]=null}
      arrange();view(at,true)
    },
    /** Puts a model into a slot from 0 to 3. Gives back its outer measures in metres, or null when another was asked for meanwhile. */
    async set(slot,entry){
      const turn=++turns[slot]
      startPart()
      const s=await build(entry,{fine:!phone,renderer})
      if(turn!==turns[slot]||gone){s.dispose();return null}
      drop(slots[slot])
      const size=phone?1024:slot>=2?1536:2048,map=new T.WebGLRenderTarget(size,size),eyeOfSun=new T.OrthographicCamera(),mid=s.box.getCenter(new T.Vector3()),r=s.box.getSize(new T.Vector3()).length()/2*1.02
      map.depthTexture=new T.DepthTexture(size,size)
      // The sun stands at the same height for both, whatever the units of the model are.
      const toSun=sun.clone().divide(s.scale).normalize()
      Object.assign(eyeOfSun,{left:-r,right:r,top:r,bottom:-r,near:r*.5,far:r*4});eyeOfSun.position.copy(mid).addScaledVector(toSun,r*2);eyeOfSun.lookAt(mid);eyeOfSun.updateProjectionMatrix();eyeOfSun.updateMatrixWorld()
      const sunView=new T.Matrix4().multiplyMatrices(eyeOfSun.projectionMatrix,eyeOfSun.matrixWorldInverse)
      s.cast(eyeOfSun,sunView,map,toSun)
      slots[slot]=Object.assign(s,{map,sunView,entry,place:new T.Matrix4(),back:new T.Matrix4(),low:s.sea?0:entry.model.ship?0:s.box.min.y})
      arrange()
      view(free?'over':at,true)
      const {scale}=s
      return {l:s.length*scale.x,w:s.beam*scale.z,h:entry.model.rocket?scale.y:(s.box.max.y-s.low)*scale.y}
    },
    view,
    get at(){return layout==='split'?'split':free?'':at},
    /** Comes close to one of the two and keeps the direction. */
    near(slot){
      const s=slots[slot]
      if(!s)return
      const {a,e}=present(),box=s.real.clone().expandByPoint(people[slot].position)
      free=true;fly(framing(box,a,e))
    },
    zoom(k){const p=moving?.to||present();free=true;fly({...p,zoom:clamp(p.zoom*k,.2,4000)})},
    /** Lines for the measures of each model and of the people, in pixels: {slot,kind,from,to} and the points for the names. */
    marks(){
      const at=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(camera);return [(p.x+1)/2*w,(1-p.y)/2*h]},side=controls.object.position.z>=controls.target.z?1:-1,east=controls.object.position.x>=controls.target.x
      return slots.flatMap((s,slot)=>{
        if(!s)return []
        const {min,max}=s.real,z=side>0?max.z:min.z,off=(max.z-min.z)*.04+6/camera.zoom,edge=z+side*off,mid=(min.x+max.x)/2,half=s.length*s.scale.x/2,hull=s.entry.model.ship?s.at.x:mid,x=east?max.x:min.x,p=people[slot].position,beam=s.beam*s.scale.z/2,deck=s.at.z+(s.entry.model.ship?0:(s.box.min.z+s.box.max.z)/2*s.scale.z)
        return [{slot,kind:'l',from:at(hull-half,0,edge),to:at(hull+half,0,edge)},{slot,kind:'w',from:at(x+(east?1:-1)*off,0,deck-beam),to:at(x+(east?1:-1)*off,0,deck+beam)},{slot,kind:'h',from:at(min.x,0,edge),to:at(min.x,max.y,edge)},
          {slot,kind:'name',at:at(mid,max.y,(min.z+max.z)/2)},{slot,kind:'person',from:at(p.x,0,p.z),to:at(p.x,PERSON,p.z)}]
      })
    },
    /** The marks of all parts of the model in a slot, see src/partMarks.js. */
    parts:slot=>slots[slot]?marksIn(slots[slot].scene,bodyOf(slots[slot].entry)):[],
    /** Lights up parts: strength(mark,slot) from 0 to 1. Without it all go dark. */
    light(strength){slots.forEach((s,i)=>{if(s&&(strength||s.parts))partsIn(s).light(mark=>strength?.(mark,i)||0)});request()},
    pick,
    /** Pixels of one metre, and the metres of one square of the grid. */
    get scale(){return {metre:camera.zoom,cell:g.uStep.value}},
    draw,renderer,
    dispose(){gone=true;cancelAnimationFrame(frame);picker.dispose();watch.disconnect();controls.dispose();slots.forEach(drop);figure.dispose();slab.geometry.dispose();slab.material.dispose();block.material.dispose();none.dispose();rooms.get(renderer)?.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
  return api
}
