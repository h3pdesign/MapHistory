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
  return {group,box,props:[],footed:false,ship:true,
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
/** A soft dark patch in the shape of what stands above it. */
function patch(wide,deep){
  const canvas=Object.assign(document.createElement('canvas'),{width:256,height:256}),c=canvas.getContext('2d')
  c.filter='blur(16px)';c.fillStyle='#000';c.fillRect(52,52,152,152)
  const map=new T.CanvasTexture(canvas),mesh=new T.Mesh(new T.PlaneGeometry(wide*256/152,deep*256/152).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}))
  return {mesh,dispose(){map.dispose();mesh.geometry.dispose();mesh.material.dispose()}}
}
/**
 * A stage in host for one model after the other. show(id) loads a model and gives back true once it is drawn, spin turns it
 * by an angle. slow() is called where the device cannot keep up. still draws single pictures, for the script.
 */
export function startStage(host,{still=false,slow}={}){
  const renderer=new T.WebGLRenderer({antialias:false,alpha:true,preserveDrawingBuffer:still}),canvas=renderer.domElement
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.setClearColor(0,0);renderer.autoClear=false
  const scene=new T.Scene(),floor=new T.Scene(),turning=new T.Group(),under=new T.Group(),camera=new T.PerspectiveCamera(24,1.5,1,100)
  scene.add(turning);floor.add(under)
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
  let away=null,middle=null,model=null,ground=null,angle=0,w=0,h=0,frame=0,before=0,seen=true,wish=0,gone=false,late=0,frames=0
  function frameModel(){
    if(!model||!w)return
    const {min,max}=model.box,centre=new T.Vector3((min.x+max.x)/2,(min.y+max.y)/2,(min.z+max.z)/2),v=Math.tan(camera.fov/2*rad)*.96,k=v*w/h*.92,e=12*rad
    const dir=new T.Vector3(0,Math.sin(e),Math.cos(e)),up=new T.Vector3(0,Math.cos(e),-Math.sin(e)),p=new T.Vector3()
    let far=0
    // It stays whole on every side while it turns.
    for(let a=0;a<360;a+=10)for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
      p.set(x,y,z).sub(centre).applyAxisAngle(T.Object3D.DEFAULT_UP,a*rad);const d=p.dot(dir)
      far=Math.max(far,Math.abs(p.x)/k+d,Math.abs(p.dot(up))/v+d)
    }
    camera.aspect=w/h;camera.near=far*.3;camera.far=far*2.2;away=dir.multiplyScalar(far);middle=centre;camera.updateProjectionMatrix()
  }
  function draw(){
    if(!model||!w)return
    if(model.ship){
      // The model keeps its place, and the patch below goes with it.
      camera.position.copy(away).applyAxisAngle(T.Object3D.DEFAULT_UP,-angle).add(middle);camera.lookAt(middle);under.position.copy(middle);under.rotation.y=turning.rotation.y=0
      model.see(camera)
    }else{camera.position.copy(away);camera.lookAt(0,0,0);under.position.set(0,0,0);turning.rotation.y=under.rotation.y=angle}
    camera.updateMatrixWorld()
    composer.render(0)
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
    turning.clear();under.clear();model.dispose();ground.dispose();sun.shadow.map?.dispose();sun.shadow.map=null;model=null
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
      sun.position.set(-r*1.1,r*1.9,r*1.5);rim.position.set(r*1.4,r*.8,-r*1.6)
      Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:r*.5,far:r*4.5});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=r*.002
      corners.updateGtaoMaterial({radius:r*.09,distanceExponent:1.4,thickness:r*.12,scale:1.25,samples:16,distanceFallOff:1})
      ground=patch(size.x*(model.footed?.9:.7),size.z*(model.footed?.9:.7));ground.mesh.material.opacity=model.footed?.62:.3
      ground.mesh.position.y=-size.y/2-(model.footed?0:size.y*.1);under.add(ground.mesh)
      if(!canvas.isConnected)host.append(canvas)
      resize();draw()
      return true
    },
    spin(by){angle+=by},
    dispose(){gone=true;cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();clear();last.material.dispose();last.dispose();corners.dispose();composer.dispose();target.dispose();around.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
