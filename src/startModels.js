// The models that turn in the header of the start page: one of them at a time, without stand or backdrop, over the map behind.
// src/welcome.js shows its picture first and loads this file once the page is at rest. scripts/start-model-pictures.mjs draws the pictures.
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

const rad=Math.PI/180
/** The model of an entry of src/startModelList.js, each in files of its own. */
async function modelOf(id){
  if(id.startsWith('rail-'))return (await import('./trains/build.js')).buildTrain(id,1,{bare:true})
  if(id.startsWith('car-'))return (await (await import('./cars/build.js')).carOf(id)).build()
  if(id.startsWith('air-'))return (await import('./airModel.js')).buildAir(id)
  if(id.startsWith('ship-'))return shipOf(id.slice(5))
  return (await import('./inventions/index.js')).buildInvention(id)
}
/** A ship of src/voyageModels.js with her whole hull. Her colours are worked out for a light that stays where it is, so the camera goes round her. */
async function shipOf(name){
  const [{modelOfSpec},{seaLight}]=await Promise.all([import('./shipStage.js'),import('./seaLight.js')])
  const group=new T.Group(),light=seaLight({wind:252,swell:250,sky:[[0,36,142,.18,.28,0]]}),u=light.uniforms
  light.at(0);u.uHaze.value=0
  const ship=modelOfSpec({model:'voyage',name},{scene:group,light,title:'',year:1600}),box=ship.box
  let shadow
  return {group,box,props:[],footed:false,ship:true,sun:u.uSun.value,
    // Her own shadows on sails, deck and hull. She stands still, so they are drawn once.
    shade(renderer){
      const size=matchMedia('(pointer:coarse)').matches?1024:2048,middle=box.getCenter(new T.Vector3()),r=box.getSize(new T.Vector3()).length()/2,eye=new T.OrthographicCamera(-r,r,r,-r,1,r*4),both=new T.Matrix4(),shades=new T.Scene(),plain=new T.MeshBasicMaterial({side:T.DoubleSide})
      shadow=new T.WebGLRenderTarget(size,size);shadow.depthTexture=new T.DepthTexture(size,size)
      eye.position.copy(middle).addScaledVector(u.uSun.value,r*2);eye.lookAt(middle);eye.updateMatrixWorld()
      both.multiplyMatrices(eye.projectionMatrix,eye.matrixWorldInverse);u.uShadowFrom.value.multiplyMatrices(new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),both)
      for(const m of ship.casters())shades.add(new T.Mesh(m.geometry,plain))
      renderer.setRenderTarget(shadow);renderer.clear();renderer.render(shades,eye);renderer.setRenderTarget(null);plain.dispose()
      u.uShadow.value=shadow.depthTexture;u.uShadowOn.value=1
    },
    see(camera){u.uEye.value.copy(camera.position)},dispose(){ship.dispose();light.dispose();shadow?.depthTexture.dispose();shadow?.dispose()}}
}
const CAST=1,fill='varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}'
/**
 * The shadow a model throws on level ground, in its own shape: dark and sharp where it touches the ground, softer below parts that are
 * higher up. Drawn on the graphics card alone, because Safari knows no blur for a canvas. add() takes a new model, towards leads to the
 * sun, draw() follows its movement.
 */
function groundShadow(renderer,scene,floor){
  const SIZE=512,make=()=>new T.WebGLRenderTarget(SIZE,SIZE,{depthBuffer:false}),shape=new T.WebGLRenderTarget(SIZE,SIZE),spare=make(),near=make(),wide=make(),eye=new T.Camera(),slant=new T.Matrix4()
  eye.layers.set(CAST)
  // Seen from below, so that the lowest part counts where several lie above each other: red is the shadow, green the height.
  const outline=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{low:{value:0},tall:{value:1}},
    vertexShader:`uniform float low,tall;varying float high;void main(){vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      p=modelMatrix*p;high=(p.y-low)/tall;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:'varying float high;void main(){gl_FragColor=vec4(1.,clamp(high,0.,1.),0.,1.);}'})
  const blur=new FullScreenQuad(new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{map:{value:null},step:{value:new T.Vector2()}},vertexShader:fill,
    fragmentShader:'uniform sampler2D map;uniform vec2 step;varying vec2 at;void main(){vec4 c=vec4(0.);float all=0.;for(int i=-8;i<=8;i++){float f=float(i),k=exp(-f*f/24.);c+=texture2D(map,at+step*f)*k;all+=k;}gl_FragColor=c/all;}'}))
  const plane=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{near:{value:near.texture},wide:{value:wide.texture},dark:{value:.6}},vertexShader:'varying vec2 at;void main(){at=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    // The edge of the sheet is never seen.
    fragmentShader:`uniform sampler2D near,wide;uniform float dark;varying vec2 at;void main(){vec4 a=texture2D(near,at),b=texture2D(wide,at);
      float high=b.g/max(b.r,.02),soft=smoothstep(.04,.5,high),edge=1.-smoothstep(.4,.5,max(abs(at.x-.5),abs(at.y-.5)));
      gl_FragColor=vec4(0.,0.,0.,dark*edge*mix(a.r,b.r,soft)*(1.-.35*soft));}`}))
  floor.add(plane)
  function smear(from,to,width){
    const {map,step}=blur.material.uniforms
    map.value=from.texture;step.value.set(width/SIZE,0);renderer.setRenderTarget(spare);blur.render(renderer)
    map.value=spare.texture;step.value.set(0,width/SIZE);renderer.setRenderTarget(to);blur.render(renderer)
  }
  return {
    /** centre and size of the box of the model, ground the height of the ground, reach how far the model goes from its middle while it turns. */
    add({centre,size,ground,reach,towards,dark}){
      const top=centre.y+size.y/2-ground,sx=-towards.x/towards.y,sz=-towards.z/towards.y,long=Math.hypot(sx,sz),most=Math.min(1,.8/long),x=sx*most,z=sz*most,half=(reach+top*Math.hypot(x,z)/2)*1.25
      const mx=centre.x+x*top/2,mz=centre.z+z*top/2
      // Every point slides along the light down to the ground; its height only decides what is seen first.
      slant.set(1/half,x/half,0,-(mx+x*ground)/half,0,z/half,1/half,-(mz+z*ground)/half,0,1/top,0,-ground/top-.5,0,0,0,1)
      eye.projectionMatrix.copy(slant);eye.projectionMatrixInverse.copy(slant).invert()
      outline.uniforms.low.value=ground;outline.uniforms.tall.value=top
      plane.position.set(mx,ground,mz);plane.scale.set(half*2,1,half*2);plane.material.uniforms.dark.value=dark
    },
    draw(){
      scene.overrideMaterial=outline;renderer.shadowMap.autoUpdate=false
      renderer.setRenderTarget(shape);renderer.clear();renderer.render(scene,eye)
      scene.overrideMaterial=null;renderer.shadowMap.autoUpdate=true
      smear(shape,near,.45);smear(shape,wide,2.4);renderer.setRenderTarget(null)
    },
    dispose(){for(const t of [shape,spare,near,wide,outline,plane.geometry,plane.material,blur.material,blur])t.dispose()}
  }
}
/**
 * A stage in host for one model after the other. show(id) loads a model and gives back true once it is drawn, spin turns it
 * by an angle. slow() is called where the device cannot keep up. still draws single pictures, for the script.
 */
export function startStage(host,{still=false,slow}={}){
  const renderer=new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.setClearColor(0,0);renderer.autoClear=false
  const scene=new T.Scene(),floor=new T.Scene(),turning=new T.Group(),camera=new T.PerspectiveCamera(24,1.5,1,100)
  scene.add(turning)
  const shadow=groundShadow(renderer,scene,floor)
  // Little light from all around, so that the sun and the shadows in corners and joints give the model its form, and a cool one from behind for its outline.
  const room=new RoomEnvironment(),maker=new T.PMREMGenerator(renderer),around=maker.fromScene(room,.03)
  scene.environment=around.texture;scene.environmentIntensity=.5;maker.dispose()
  const sun=new T.DirectionalLight('#fff0d8',3.4),rim=new T.DirectionalLight('#cfe2ff',1.9)
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.radius=4
  scene.add(sun,rim,new T.HemisphereLight('#dbe9f4','#6b5d49',.35))
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:4}),composer=new EffectComposer(renderer,target),corners=new GTAOPass(scene,camera,1,1)
  composer.renderToScreen=false;composer.addPass(new RenderPass(scene,camera));composer.addPass(corners)
  const last=new FullScreenQuad(new T.ShaderMaterial({uniforms:{map:{value:null}},transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
    vertexShader:'varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // Colours at the edges are laid out by their share of the pixel, so that no light line is seen against the dark map.
    fragmentShader:`uniform sampler2D map;varying vec2 at;void main(){vec4 c=texture2D(map,at);gl_FragColor=vec4(c.rgb/max(c.a,.001),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*c.a,c.a);}`}))
  let away=null,middle=null,model=null,angle=0,w=0,h=0,frame=0,before=0,seen=true,wish=0,gone=false,late=0,frames=0
  function frameModel(){
    if(!model||!w)return
    const {min,max}=model.box,centre=new T.Vector3((min.x+max.x)/2,(min.y+max.y)/2,(min.z+max.z)/2),v=Math.tan(camera.fov/2*rad)*.96,k=v*w/h*.92,e=12*rad
    const dir=new T.Vector3(0,Math.sin(e),Math.cos(e)),up=new T.Vector3(0,Math.cos(e),-Math.sin(e)),p=new T.Vector3()
    let far=0
    // It stays whole on every side while it turns, and an aircraft with the ground below it.
    for(let a=0;a<360;a+=10)for(const x of [min.x,max.x])for(const y of [min.y-(model.footed||model.ship?0:(max.y-min.y)*.3),max.y])for(const z of [min.z,max.z]){
      p.set(x,y,z).sub(centre).applyAxisAngle(T.Object3D.DEFAULT_UP,a*rad);const d=p.dot(dir)
      far=Math.max(far,Math.abs(p.x)/k+d,Math.abs(p.dot(up))/v+d)
    }
    camera.aspect=w/h;camera.near=far*.3;camera.far=far*2.2;away=dir.multiplyScalar(far);middle=centre;camera.updateProjectionMatrix()
  }
  function draw(){
    if(!model||!w)return
    if(model.ship){
      // The model keeps its place, and so does her shadow.
      camera.position.copy(away).applyAxisAngle(T.Object3D.DEFAULT_UP,-angle).add(middle);camera.lookAt(middle);turning.rotation.y=0
      model.see(camera)
    }else{camera.position.copy(away);camera.lookAt(0,0,0);turning.rotation.y=angle}
    camera.updateMatrixWorld()
    shadow.draw();composer.render(0)
    renderer.setRenderTarget(null);renderer.clear();renderer.render(floor,camera)
    last.material.uniforms.map.value=composer.readBuffer.texture;last.render(renderer)
  }
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    // Two dots for one of the page on every screen, as spokes and wires flicker otherwise. The picture is small.
    const ratio=still?1:2
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);composer.setPixelRatio(ratio);composer.setSize(w,h)
    frameModel();if(still)draw()
  }
  function loop(now){
    frame=requestAnimationFrame(loop)
    const gap=now-before,past=Math.min(.05,gap/1000);before=now
    if(!seen||!model||document.hidden)return
    // Too slow for a calm turn: first without the shadows in the corners, then not at all. The first pictures of a model do not count.
    if(++frames>10&&gap<1000)late+=gap
    if(frames===50){const mean=late/40;late=0;frames=10;if(mean>42){if(!corners.enabled)return slow?.();corners.enabled=false}}
    angle+=past*.22
    for(const blade of model.props)blade.rotation.x+=past*2.4
    model.run?.(past*.45)
    draw()
  }
  function clear(){
    if(!model)return
    turning.clear();model.dispose();sun.shadow.map?.dispose();sun.shadow.map=null;model=null
  }
  const watch=new ResizeObserver(resize),sight=new IntersectionObserver(([e])=>{seen=e.isIntersecting})
  watch.observe(host);sight.observe(host)
  if(!still)frame=requestAnimationFrame(loop)
  return {
    canvas,draw,
    /** Loads a model. before() is called just before it takes the place of the one that is shown. */
    async show(id,before){
      const mine=++wish,next=await modelOf(id)
      if(gone||mine!==wish){next.dispose();return false}
      await before?.()
      if(gone||mine!==wish){next.dispose();return false}
      clear();model=next;angle=-35*rad;late=frames=0
      const {min,max}=model.box,size=max.clone().sub(min),r=size.length()/2
      const holder=new T.Group();holder.add(model.group);if(!model.ship)holder.position.set(-(min.x+max.x)/2,-(min.y+max.y)/2,-(min.z+max.z)/2);turning.add(holder)
      model.group.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
      renderer.toneMappingExposure=model.ship?.74:1.1;model.shade?.(renderer)
      sun.position.set(-r*1.45,r*1.9,r*.6);rim.position.set(r*1.4,r*.8,-r*1.6)
      Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:r*.5,far:r*4.5});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=r*.002
      corners.updateGtaoMaterial({radius:r*.09,distanceExponent:1.4,thickness:r*.12,scale:1.25,samples:16,distanceFallOff:1})
      // What is glass lets the light through. Aircraft fly a little above the ground.
      model.group.traverse(o=>{if(o.name==='post')o.visible=false;else if(o.isMesh&&![o.material].flat().every(m=>m.transparent))o.layers.enable(CAST)})
      const low=size.y/2+(model.footed||model.ship?0:size.y*.3),at=model.ship?min.clone().add(max).multiplyScalar(.5):new T.Vector3()
      shadow.add({centre:at,size,ground:at.y-low,reach:Math.hypot(size.x,size.z)/2,towards:model.sun||sun.position,dark:model.footed?.72:.58})
      if(!canvas.isConnected)host.append(canvas)
      resize();draw()
      return true
    },
    spin(by){angle+=by},
    dispose(){gone=true;cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();clear();shadow.dispose();last.material.dispose();last.dispose();corners.dispose();composer.dispose();target.dispose();around.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
