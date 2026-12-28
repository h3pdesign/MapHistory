import * as T from 'three'
import {LineSegments2} from 'three/addons/lines/LineSegments2.js'
import {LineSegmentsGeometry} from 'three/addons/lines/LineSegmentsGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {fetch,locate} from './files.js'

// A painting as a stage. The painter's eye is at 0,0,0 and looks along -z; one unit is the width of the picture, which hangs at z=-far.
// Layers and their nearness come from scripts/depth. From the eye every state of the stage looks like the painting.
const rad=Math.PI/180,clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const picture=src=>new Promise((done,fail)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>done(i);i.onerror=()=>fail(Error(src));i.src=locate(src)})
function pixels(image,w=image.naturalWidth,h=image.naturalHeight){
  const c=Object.assign(document.createElement('canvas'),{width:w,height:h}),ctx=c.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(image,0,0,w,h);return ctx.getImageData(0,0,w,h).data
}
const common=`
uniform float uClay,uMap,uHaze,uEven,uNear,uFar,uSee,uBeyond;uniform vec3 uFog;varying vec3 vPlace;
vec3 linear3(vec3 c){return pow(c,vec3(2.2));}
vec3 seen(vec3 c){
  float z=max(uNear,-vPlace.z),d=clamp((z-uNear)/(uFar-uNear),0.,1.),t=clamp((1.-uNear/z)/(1.-uNear/uFar),0.,1.);
  if(uHaze>0.)c=mix(c,uFog,1.-exp(-uHaze*(d*.9+t*.7)));
  // Clear air: part of what the painter mixed in as haze is taken out again. The sky stays.
  if(uHaze<0.&&d<.97){float a=.34*-uHaze*smoothstep(.45,1.,t);c=max(c*.25,(c-uFog*a)/(1.-a));}
  vec3 warm=t<.5?mix(vec3(.9,.36,.12),vec3(.88,.78,.45),t*2.):mix(vec3(.88,.78,.45),vec3(.06,.2,.45),t*2.-1.);
  c=mix(c,warm,uMap);
  // Past the edge of the canvas nothing is painted. The nearest colours fade out there, once the stage is seen from the side.
  vec2 over=max(vec2(0.),abs(vMapUv-.5)-.5);
  return mix(c,vec3(.0123,.0091,.007),over.x+over.y>0.?1.-(1.-smoothstep(0.,.24,length(over)))*uBeyond:0.);
}`
/**
 * lesson is one of src/depths. Its parameters are set with set({...}):
 * open 0 flat to 1 deep, stretch depth for another distance of the eye, sun [angle,height] or candle [x,y,z] in widths, glow brightness, clay, map (colours for distance), haze -1 to 2,
 * even (a wall without light and shade, scene.wall), walk 0 to 1 (scene.walk: a layer goes to another place in the picture and gets smaller; giant keeps its size), lines, cone (the eye and its rays).
 */
export async function depthStage(host,{folder,scene},{label='',still=false,turned}={}){
  const {light,lines=[],limits={},pivot=1.25,fog='#c9cfda'}=scene,flat=scene.flat
  const about=flat?{size:flat.size,eye:flat.eye,far:flat.far,near:[1,1],layers:[{name:'work',whole:1}]}:await fetch(`./${folder}about.json`).then(r=>r.json())
  const {size:[W,H],eye:[ex,ey],far,near:[low,high],layers}=about,tall=H/W
  const loaded=await Promise.all(layers.map(async l=>{
    const at=n=>`./${folder}${l.name}${n}`
    const [paint,q,n,c]=await Promise.all([picture(flat?flat.src:at('.webp')),flat?null:picture(at('-q.png')),l.light?picture(at('-n.webp')):null,l.light?picture(at('-c.webp')):null])
    return {...l,paint,q,n,c}
  }))
  const calm=still||matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),canvas=renderer.domElement
  canvas.tabIndex=0;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label);canvas.style.touchAction='none';host.append(canvas)
  const world=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.02,400)
  const now={open:0,stretch:1,sun:light?.sun||[0,0],candle:light?.candle||[0,0,0],glow:1,clay:0,map:0,haze:0,even:0,walk:0,giant:0,lines:0,cone:0},uniforms={uClay:{value:0},uMap:{value:0},uHaze:{value:0},uNear:{value:far},uBeyond:{value:0},uFar:{value:far/low},uFog:{value:new T.Color(fog)}}
  const disposables=[]
  const keep=x=>{disposables.push(x);return x}
  const texture=(image,colour)=>keep(Object.assign(new T.Texture(image),{colorSpace:colour?T.SRGBColorSpace:T.NoColorSpace,anisotropy:Math.min(8,renderer.capabilities.getMaxAnisotropy()),wrapS:T.MirroredRepeatWrapping,wrapT:T.MirroredRepeatWrapping,needsUpdate:true}))
  // --- light
  let lamp,first=new T.Vector3(),flame
  const fromSun=([a,h],to=new T.Vector3())=>to.set(Math.sin(a*rad)*Math.cos(h*rad),Math.sin(h*rad),Math.cos(a*rad)*Math.cos(h*rad))
  if(light){
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
    const phone=Math.min(screen.width,screen.height)<700
    if(light.sun){
      lamp=new T.DirectionalLight('#fff',1);fromSun(light.sun,first);lamp.target.position.set(0,0,-far*1.5);const s=light.reach||1.3
      Object.assign(lamp.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:.1,far:9});lamp.shadow.mapSize.setScalar(phone?1024:2048);lamp.shadow.radius=4;world.add(lamp.target)
    }else{
      lamp=new T.PointLight('#fff',1,0,0);first.fromArray(light.candle);lamp.shadow.mapSize.setScalar(phone?512:1024);Object.assign(lamp.shadow.camera,{near:.03,far:8});lamp.shadow.radius=3
      const c=Object.assign(document.createElement('canvas'),{width:64,height:64}),x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32)
      g.addColorStop(0,'#fff6d8');g.addColorStop(.12,'#ffe39acc');g.addColorStop(.4,'#ffb84d44');g.addColorStop(1,'#ff9a2000');x.fillStyle=g;x.fillRect(0,0,64,64)
      flame=new T.Sprite(keep(new T.SpriteMaterial({map:keep(new T.CanvasTexture(c)),blending:T.AdditiveBlending,depthTest:false,depthWrite:false,transparent:true})));flame.scale.setScalar(.34);world.add(flame)
    }
    lamp.castShadow=true;lamp.shadow.bias=-.002;lamp.shadow.normalBias=.012;world.add(lamp)
  }
  const lit={uFirst:{value:first},uLamp:{value:light?.strength||1},uFill:{value:light?.fill||.25},uShare:{value:0},uMoved:{value:0},uGlow:{value:1},uTint:{value:new T.Color(light?.tint||'#ffffff')}}
  // --- layers
  const meshes={}
  for(const l of loaded){
    // Backgrounds go on a little beyond the canvas.
    const over=l.whole&&scene.beyond?.3:0,wide=flat?2:Math.round(300*(1+2*over)),deep=flat?2:Math.round(300*(tall+2*over*tall))
    const uv=new Float32Array(wide*deep*2),q=new Float32Array(wide*deep).fill(1),solid=new Uint8Array(wide*deep).fill(1)
    let qs,qw,qh,mask
    if(l.q){qw=l.q.naturalWidth;qh=l.q.naturalHeight;qs=pixels(l.q);if(!l.whole)mask=pixels(l.paint,wide,deep)}
    const read=(x,y)=>{const i=(y*qw+x)*4;return (qs[i]*256+qs[i+1])/65535}
    for(let j=0;j<deep;j++)for(let i=0;i<wide;i++){
      const k=j*wide+i,u=i/(wide-1)*(1+2*over)-over,v=j/(deep-1)*(1+2*over)-over;uv[k*2]=u;uv[k*2+1]=1-v
      if(!qs)continue
      const x=clamp(u,0,1)*qw-.5,y=clamp(v,0,1)*qh-.5,x0=clamp(Math.floor(x),0,qw-2),y0=clamp(Math.floor(y),0,qh-2),a=x-x0,b=y-y0
      q[k]=low+(high-low)*((read(x0,y0)*(1-a)+read(x0+1,y0)*a)*(1-b)+(read(x0,y0+1)*(1-a)+read(x0+1,y0+1)*a)*b)
      if(mask)solid[k]=mask[k*4+3]>3?1:0
    }
    const index=[]
    for(let j=0;j<deep-1;j++)for(let i=0;i<wide-1;i++){
      const a=j*wide+i,b=a+1,c=a+wide,d=c+1
      const most=Math.max(q[a],q[b],q[c],q[d]),least=Math.min(q[a],q[b],q[c],q[d]),torn=!l.whole&&!l.light&&!flat&&most-least>(scene.tear||.03)*most
      if(!torn&&(solid[a]||solid[b]||solid[c]||solid[d]))index.push(a,c,b,b,c,d)
    }
    const geometry=keep(new T.BufferGeometry());geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(wide*deep*3),3).setUsage(T.DynamicDrawUsage));geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
    geometry.setAttribute('normal',new T.BufferAttribute(new Float32Array(wide*deep*3).fill(0).map((_,i)=>i%3===2?1:0),3));geometry.setIndex(index)
    const map=texture(l.paint,true),own={uSee:{value:1},uEven:{value:0}},solidity=l.whole?{}:l.soft?{transparent:true,alphaTest:.02,depthWrite:false}:{alphaTest:.5,alphaToCoverage:true}
    const material=keep(new T.MeshLambertMaterial({map,side:l.whole&&!flat?T.FrontSide:T.DoubleSide,...solidity}))
    const maps=l.light?{uUnlit:{value:texture(l.c,false)},uWay:{value:texture(l.n,false)}}:{}
    material.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms,own,lit,maps)
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPlace;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPlace=(modelMatrix*vec4(position,1.)).xyz;')
      let f=s.fragmentShader.replace('#include <uv_pars_fragment>','#include <uv_pars_fragment>\n'+common+(l.light?'uniform sampler2D uUnlit,uWay;uniform vec3 uFirst,uTint;uniform float uLamp,uFill,uShare,uMoved;':''))
        .replace('#include <map_fragment>','#include <map_fragment>\nvec3 paint=diffuseColor.rgb;diffuseColor.rgb=vec3(1.);')
      if(l.light)f=f.replace('#include <normal_fragment_begin>',`vec3 way=normalize(texture2D(uWay,vMapUv).rgb*2.-1.);vec3 normal=normalize(mat3(viewMatrix)*way);vec3 nonPerturbedNormal=normal;`)
        .replace('#include <opaque_fragment>',`
        ${light?.sun?'float was=max(0.,dot(way,uFirst));':'vec3 to=uFirst-vPlace;float dd=dot(to,to);float was=max(0.,dot(way,to)/sqrt(dd))/(1.+dd*'+(light?.fall||6).toFixed(1)+');'}
        vec3 before=uFill+uTint*uLamp*was,after=reflectedLight.directDiffuse;
        ${light?.sun?'':'vec3 there=pointLights[0].position+vViewPosition;after/=1.+dot(there,there)*'+(light?.fall||6).toFixed(1)+';'}
        after+=uFill*uGlow;
        vec3 bare=mix(linear3(texture2D(uUnlit,vMapUv).rgb),vec3(.62,.58,.53),uClay);
        vec3 lifted=paint*min(after/before,vec3(3.));
        vec3 outcome=mix(paint,mix(lifted,bare*after,max(uShare,uClay)),max(uMoved,uClay));
        outcome=mix(outcome,bare*.62,uEven);
        gl_FragColor=vec4(seen(outcome),diffuseColor.a);`).replace('uniform sampler2D uUnlit','uniform float uGlow;uniform sampler2D uUnlit')
      else f=f.replace('#include <opaque_fragment>',`
        vec3 across=normalize(cross(dFdx(vPlace),dFdy(vPlace)));float bright=.3+.75*max(0.,abs(dot(across,normalize(vec3(-.55,.6,.6)))));
        gl_FragColor=vec4(seen(mix(paint,vec3(.62,.58,.53)*bright,uClay))*uSee,diffuseColor.a);`)
      s.fragmentShader=f
    }
    const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false
    if(l.light){
      mesh.receiveShadow=true;mesh.castShadow=!l.whole
      if(!l.whole){const o={map,alphaTest:.5,side:T.DoubleSide};if(light.sun)mesh.customDepthMaterial=keep(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,...o}));else mesh.customDistanceMaterial=keep(new T.MeshDistanceMaterial(o))}
    }
    world.add(mesh);meshes[l.name]={mesh,q,uv,own}
  }
  // --- frame, lines and the eye
  const border=.022,frame=new T.Group(),[gold,dim]=['#8a6a35','#5b4321'].map(color=>keep(new T.MeshBasicMaterial({color,transparent:true})))
  const left=-ex/W,right=1-ex/W,top=ey/W,bottom=ey/W-tall
  for(const [x,y,w,h,m] of [[(left+right)/2,top+border/2,1+2*border,border,gold],[(left+right)/2,bottom-border/2,1+2*border,border,dim],[left-border/2,(top+bottom)/2,border,tall,gold],[right+border/2,(top+bottom)/2,border,tall,dim]]){
    const bar=new T.Mesh(keep(new T.BoxGeometry(w,h,border)),m);bar.position.set(x,y,0);bar.renderOrder=4;frame.add(bar)
  }
  frame.position.z=-far;world.add(frame)
  const place=(x,y,d)=>[(x-ex)/W*d,-(y-ey)/W*d,-far*d*now.stretch]
  function strokes(colour,width){
    const m=keep(new LineMaterial({color:colour,linewidth:width,transparent:true,depthTest:false,depthWrite:false})),s=new LineSegments2(keep(new LineSegmentsGeometry()),m);s.frustumCulled=false;s.renderOrder=5;s.visible=false;world.add(s);return s
  }
  const drawn=strokes('#ffcf5c',2.4),level=strokes('#7fd4ff',2),rays=strokes('#ffe2a0',1.3),ball=new T.Mesh(keep(new T.SphereGeometry(.028,20,14)),keep(new T.MeshBasicMaterial({color:'#ffcf5c'})));world.add(ball)
  function lay(){
    // Lines of the picture lie on the canvas and grow towards the point where they meet.
    const reach=now.lines,d=.996,points=[]
    for(const [a,b] of lines){const e=[a[0]+(b[0]-a[0])*reach,a[1]+(b[1]-a[1])*reach];points.push(...place(...a,d),...place(...e,d))}
    drawn.visible=reach>.01&&points.length>0;if(drawn.visible)drawn.geometry.setPositions(points)
    level.visible=reach>.98&&!!scene.horizon;if(level.visible)level.geometry.setPositions([...place(0,ey,d),...place(W,ey,d),...place(ex,ey-H*.035,d),...place(ex,ey+H*.035,d)])
    const cone=now.cone>.01;rays.visible=ball.visible=cone
    if(cone)rays.geometry.setPositions([[0,0],[W,0],[W,H],[0,H]].flatMap(([x,y])=>[0,0,0,...place(x,y,1)]))
    drawn.material.opacity=1;rays.material.opacity=.75*now.cone;frame.position.z=-far*now.stretch
  }
  let moved=''
  function shape(){
    const state=[now.open,now.stretch,now.walk,now.giant].join();if(state===moved)return
    moved=state
    for(const [name,{mesh,q,uv}] of Object.entries(meshes)){
      const p=mesh.geometry.attributes.position,a=p.array,go=scene.walk?.layer===name&&now.walk?scene.walk:null
      // Someone who walks away: the feet go to another place of the picture, the size falls with the distance, on the way as in space.
      let s=1,fx,fy,tx,ty,q1
      if(go){s=1/(1+now.walk*(1/go.size-1));const r=(1-s)/(1-go.size);fx=go.from[0]/W;fy=go.from[1]/W;tx=fx+(go.to[0]/W-fx)*r;ty=fy+(go.to[1]/W-fy)*r;q1=go.near[0]+(go.near[1]-go.near[0])*r;s+=(1-s)*now.giant}
      for(let i=0,n=q.length;i<n;i++){
        const d=1/(1+(q[i]-1)*now.open)
        a[i*3]=(uv[i*2]-ex/W)*d;a[i*3+1]=(ey/W-(1-uv[i*2+1])*tall)*d;a[i*3+2]=-far*d*now.stretch
        if(go){const e=1/(1+(q1-1)*now.open),x=tx+(uv[i*2]-fx)*s,y=ty+((1-uv[i*2+1])*tall-fy)*s;a[i*3]=(x-ex/W)*e;a[i*3+1]=(ey/W-y)*e;a[i*3+2]=-far*e*now.stretch}
      }
      p.needsUpdate=true
    }
    renderer.shadowMap.needsUpdate=true
  }
  const spot=new T.Vector3()
  function apply(){
    shape();lay()
    uniforms.uClay.value=now.clay;uniforms.uMap.value=now.map;uniforms.uHaze.value=now.haze;uniforms.uFar.value=far/low*now.stretch;uniforms.uNear.value=far*now.stretch
    for(const [name,{own}] of Object.entries(meshes)){own.uEven.value=name===scene.wall?now.even:0;own.uSee.value=name==='candle'?.08+.92*Math.min(1,now.glow):1}
    if(light){
      if(light.sun){
        fromSun(now.sun,spot);lamp.position.copy(spot).multiplyScalar(4).add(lamp.target.position);const turned=Math.acos(clamp(spot.dot(first),-1,1))/rad
        lit.uShare.value=T.MathUtils.smoothstep(turned,4,40);lit.uMoved.value=Math.max(T.MathUtils.smoothstep(turned,0,14),Math.min(1,Math.abs(1-now.glow)*5));lamp.intensity=lit.uLamp.value*Math.PI*now.glow
      }else{
        lamp.position.fromArray(now.candle);flame.position.copy(lamp.position);const c=meshes.candle.mesh;c.position.copy(lamp.position).sub(first).multiplyScalar(now.open);flame.visible=now.glow>.02;flame.scale.setScalar(.34*Math.sqrt(now.glow));{const far_=lamp.position.distanceTo(first);lit.uShare.value=T.MathUtils.smoothstep(far_,.02,.35);lit.uMoved.value=Math.max(T.MathUtils.smoothstep(far_,0,.1),Math.min(1,Math.abs(1-now.glow)*5))}lamp.intensity=lit.uLamp.value*Math.PI*now.glow
      }
      lamp.color.copy(lit.uTint.value);lit.uGlow.value=light.sun?1:Math.min(1,.1+now.glow*.9);renderer.shadowMap.needsUpdate=true
    }
  }
  // --- a word of one's own, distorted like the skull: each point lies where the look from the spot meets the canvas
  let word
  function write(text,{yaw,pitch,x,y}={},wide=.09,high=.042){
    if(word){world.remove(word);word.geometry.dispose();word.material.map.dispose();word.material.dispose();word=null}
    if(!text)return
    const c=Object.assign(document.createElement('canvas'),{width:1024,height:480}),g=c.getContext('2d');let px=330
    g.font=`700 ${px}px Georgia,serif`;px=Math.min(px,px*960/g.measureText(text).width);g.font=`700 ${px}px Georgia,serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#efe4c8';g.strokeStyle='#1c150c';g.lineWidth=16;g.lineJoin='round';g.strokeText(text,512,250);g.fillText(text,512,250)
    const a=yaw*rad,b=pitch*rad,at=new T.Vector3(x,y,-far),way=new T.Vector3(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)),eye=new T.Vector3(scene.aside.x,scene.aside.y,-far).addScaledVector(way,far),side=new T.Vector3(0,1,0).cross(way).normalize(),up=way.clone().cross(side)
    const geometry=new T.PlaneGeometry(1,1,90,30),p=geometry.attributes.position
    for(let i=0;i<p.count;i++){const to=at.clone().addScaledVector(side,p.getX(i)*wide).addScaledVector(up,p.getY(i)*high).sub(eye),k=(-far+.002-eye.z)/to.z;p.setXYZ(i,eye.x+to.x*k,eye.y+to.y*k,-far+.002)}
    word=new T.Mesh(geometry,new T.MeshBasicMaterial({map:Object.assign(new T.CanvasTexture(c),{colorSpace:T.SRGBColorSpace,anisotropy:renderer.capabilities.getMaxAnisotropy()}),transparent:true}));word.frustumCulled=false;word.renderOrder=3;world.add(word)
  }
  // --- the viewer
  const view={yaw:0,pitch:0,zoom:1,x:0,y:0,lens:1},goal={...view},hub=new T.Vector3()
  let w=0,h=0,raf=0,gone=false,from=null,params=null,last=0
  const middle=-far*pivot
  function look(){
    hub.set(view.x,view.y,middle*now.stretch);const d=-middle*now.stretch*view.zoom,a=view.yaw*rad,b=view.pitch*rad
    camera.position.set(hub.x+Math.sin(a)*Math.cos(b)*d,hub.y+Math.sin(b)*d,hub.z+Math.cos(a)*Math.cos(b)*d);camera.lookAt(hub)
    // The lens is shifted, as on an old camera, so that the picture stands upright in the middle.
    const room=1.13,frameW=1*room,frameH=tall*room,aspect=w/h,tallest=Math.max(frameH,frameW/aspect);camera.fov=2*Math.atan(tallest/2/far/now.stretch*view.lens)/rad;camera.aspect=aspect
    const s=h/tallest,cx=(left+right)/2,cy=(top+bottom)/2,keep_=Math.max(0,1-Math.hypot(view.x,view.y)*4)
    camera.setViewOffset(w,h,cx*s*keep_,-cy*s*keep_,w,h);camera.updateProjectionMatrix()
  }
  function paint(){
    look()
    // From the side the frame would hide what it holds.
    gold.opacity=dim.opacity=1-.75*clamp(Math.hypot(view.yaw,view.pitch)/14-.2,0,1)*(flat?0:now.open);uniforms.uBeyond.value=clamp(Math.hypot(view.yaw,view.pitch)/9-.1,0,1)*now.open
    renderer.render(world,camera)
  }
  const mixed=(a,b,k)=>typeof a==='number'?a+(b-a)*k:Array.isArray(a)?a.map((v,i)=>mixed(v,b[i],k)):Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].map(n=>[n,mixed(a[n]||0,b[n]||0,k)]))
  function loop(time){
    raf=0;if(gone||!w)return
    const step=Math.min(64,time-last||16);last=time;let busy=false
    if(params){
      const k=calm?1:clamp((time-params.at)/params.long,0,1),e=k*k*(3-2*k)
      for(const [n,[a,b]] of Object.entries(params.keys))now[n]=mixed(a,b,e)
      if(k<1)busy=true;else params=null
      apply()
    }
    if(from){
      const k=calm?1:clamp((time-from.at)/from.long,0,1),e=k*k*(3-2*k)
      for(const n in view)view[n]=from.view[n]+(goal[n]-from.view[n])*e
      if(k<1)busy=true;else from=null
    }else{
      const e=calm?1:1-Math.exp(-step/70);let off=0
      for(const n in view){view[n]+=(goal[n]-view[n])*e;off=Math.max(off,Math.abs(goal[n]-view[n]))}
      if(off>.002)busy=true;else Object.assign(view,goal)
    }
    paint();turned?.(view);if(busy)wake()
  }
  function wake(){if(!raf&&!gone)raf=requestAnimationFrame(loop)}
  const bound=()=>{const {yaw=[-40,40],pitch=[-10,30],zoom=[.6,1.6]}=limits;goal.yaw=clamp(goal.yaw,...yaw);goal.pitch=clamp(goal.pitch,...pitch);goal.zoom=clamp(goal.zoom,...zoom)}
  function resize(){
    const {clientWidth:x,clientHeight:y}=host;if(!x||!y)return
    w=x;h=y;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);if(params||from)wake();else paint()
  }
  // Beside a flat picture the viewer steps up to its edge, and what is to be seen there comes closer.
  const besides=k=>Object.fromEntries(Object.entries(scene.aside).map(([n,v])=>[n,n==='lens'?1+(v-1)*k:v*k]))
  function turn(yaw,pitch){
    goal.yaw+=yaw;goal.pitch+=pitch;bound()
    if(scene.aside){const {x,y,lens}=besides(clamp(goal.yaw/scene.aside.yaw,0,1));goal.pitch+=yaw*scene.aside.pitch/scene.aside.yaw;Object.assign(goal,{x,y,lens});bound()}
  }
  const fingers=new Map();let grab=null,span=0
  const pointer=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2]}
  let handle=null
  canvas.addEventListener('pointerdown',e=>{
    fingers.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);from=null
    grab=fingers.size===1&&handle?.start(pointer(e))?'thing':'view';span=0
  })
  canvas.addEventListener('pointermove',e=>{
    const was=fingers.get(e.pointerId);if(!was)return
    fingers.set(e.pointerId,[e.clientX,e.clientY])
    if(grab==='thing')return handle.move(pointer(e))
    const all=[...fingers.values()]
    if(all.length===2){const d=Math.hypot(all[0][0]-all[1][0],all[0][1]-all[1][1]);if(span)goal.zoom*=span/d;span=d}
    else turn((was[0]-e.clientX)/Math.max(300,w)*110,(e.clientY-was[1])/Math.max(300,h)*80)
    bound();wake()
  })
  for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,e=>{fingers.delete(e.pointerId);span=0;if(grab==='thing')handle.end?.()})
  canvas.addEventListener('wheel',e=>{e.preventDefault();from=null;goal.zoom*=Math.exp(clamp(e.deltaY,-120,120)*.0012);bound();wake()},{passive:false})
  canvas.addEventListener('keydown',e=>{
    const [x,y]={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,4],ArrowDown:[0,-4]}[e.key]||[0,0],z={'+':.9,'=':.9,'-':1.1}[e.key]
    if(!x&&!y&&!z)return
    e.preventDefault();e.stopPropagation();from=null;goal.zoom*=z||1;turn(x,y);wake()
  })
  const watch=new ResizeObserver(resize);watch.observe(host)
  apply();resize()
  const caster=new T.Raycaster()
  return {canvas,camera,now,view,
    /** Changes parameters, at once or in long milliseconds. */
    set(next,long=0){
      if(!long){if(params)for(const n of Object.keys(next))delete params.keys[n];Object.assign(now,next);apply();return wake()}
      const keys=Object.fromEntries(Object.entries(next).map(([n,v])=>[n,[now[n],v]]));params={keys,at:performance.now(),long};wake()
    },
    look(next,long=1600){Object.assign(goal,next);from={view:{...view},at:performance.now(),long};wake()},
    /** Something in the picture that is dragged: start([x,y]) tells whether it was touched. */
    handle(h){handle=h},
    /** Where the pointer meets the plane at depth z. */
    meet([x,y],z){caster.setFromCamera(new T.Vector2(x,y),camera);const o=caster.ray.origin,d=caster.ray.direction,t=(z-o.z)/d.z;return [o.x+d.x*t,o.y+d.y*t,z]},
    onScreen(p){return spot.fromArray(p).project(camera).toArray()},
    /** 0 before the picture, 1 at the spot scene.aside beside it. */
    aside(k,long=0){const to=besides(k);if(long)this.look({...to,zoom:1},long);else{from=null;Object.assign(goal,to);wake()}},
    /** A word that is to be read only from the spot scene.aside, at the place at of the picture. */
    write(text,at){write(text,{...scene.aside,...at});wake()},
    settle(){if(params){for(const [n,[,b]] of Object.entries(params.keys))now[n]=b;params=null;apply()}from=null;Object.assign(view,goal);cancelAnimationFrame(raf);raf=0;paint()},
    dispose(){if(gone)return;gone=true;cancelAnimationFrame(raf);watch.disconnect();for(const d of disposables)d.dispose();write();lamp?.shadow.map?.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
