import * as T from 'three'
import {seaLight} from '../seaLight.js'
import {flagLocker,flagOf,streaming} from '../seaView.js'
import {seaSmoke,puff} from '../seaSmoke.js'
import {firing,delayOf} from '../firing.js'
import {steelGuns,steelPoints} from '../steelShip.js'
import {waterHalf} from '../shipyard/bismarck/plan.js'
import {walkable} from '../walkGround.js'
import {walkControl} from '../walk.js'
import {castMaterial,fineTile,ropesOf,shipLight,shipMaterial} from './looks.js'
import {openSea} from './sea.js'
import {seas} from '../seaState.js'

// The picture of the ship at sea: light, shadows, motion, smoke and guns. What one reads and presses is in src/aboardView.js.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
/** Times to choose from: sun or moon above the horizon in degrees, bearing, clouds, swell, haze; speed of the ship in m/s, how wet the deck is, brightness of the picture. */
export const hours={
  morning:{sky:[10,62,.36,.95,.7],speed:12.4,wet:.35,bright:1.02},
  day:{sky:[41,128,.3,1.05,.25],speed:13.4,wet:.12,bright:.8},
  evening:{sky:[4.5,287,.42,.85,.6],speed:12.4,wet:.1,bright:1.12},
  night:{sky:[-14,300,.24,.8,.3],moon:[33,118],speed:12.4,wet:.3,bright:1.35},
  storm:{sky:[24,70,1,2.9,3],speed:9.3,wet:1,bright:1.1}
}

export function aboardStage(canvas,{hour='day',sea:chosen='moderate',stops=[],start,tell={}}){
  const phone=matchMedia('(pointer:coarse)').matches||innerWidth<700,calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.toneMapping=T.ACESFilmicToneMapping;renderer.autoClear=false;renderer.info.autoReset=false
  const scene=new T.Scene(),ship=new T.Group(),camera=new T.PerspectiveCamera(64,1,.06,60000),places=Object.entries(hours)
  scene.add(ship);ship.add(camera)
  const light=seaLight({wind:38,swell:66,sky:places.map(([,h],i)=>[i,...h.sky]),moon:places.map(([,h],i)=>[i,...h.moon||[30,120]])}),u=light.uniforms,own=shipLight()
  u.uNoise.value.anisotropy=4
  const fine=fineTile(renderer,phone?512:1024);own.uFine.value=fine.texture
  // Shadows: one picture of the whole ship, and a sharp one around the visitor. Both are drawn in the coordinates of the ship, so they stay while she rolls.
  const shadow=size=>{const t=new T.WebGLRenderTarget(size,size),d=new T.DepthTexture(size,size,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.magFilter=d.minFilter=T.LinearFilter;t.depthTexture=d;renderer.setRenderTarget(t);renderer.clear();renderer.setRenderTarget(null);return {target:t,from:{value:new T.Matrix4()}}}
  const farShadow=shadow(phone?2048:4096),nearShadow=shadow(phone?1024:2048),toMap=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)
  own.uFarFrom=farShadow.from;own.uNearFrom=nearShadow.from;own.uFarMap.value=farShadow.target.depthTexture;own.uNearMap.value=nearShadow.target.depthTexture
  const sea=openSea({scene,light,own,fine:fine.texture,half:k=>{const f=(1-k)/2,frame=247.75-251.05*f;return frame<0||frame>241.5?0:waterHalf(frame)},length:251.05,phone})
  const flags=flagLocker(scene,light,2),smoke=seaSmoke(scene,light,phone?260:620),guns=firing(scene,light,{limit:46,water:30,most:phone?500:1100}),points=steelPoints('bismarck41'),batteries=steelGuns('bismarck41')
  const casters=[],men=[],sun=new T.Vector3(),eye=new T.Vector3(),nearAt=new T.Vector3(1e9,0,0),inverse=new T.Matrix4()
  let walk=null,lamps=[],now=hours[hour],frame=0,last=0,time=0,gone=false,shown=true,dirty=true,salvo=null,puffed=0,sprayed=0,scale=1,slow=0
  const roll={pitch:0,roll:0,heave:0}
  let swell=1
  /** The sea can be chosen for every time of day; moderate is the one that the time of day brings. */
  function setSea(id,atOnce){chosen=id;swell=seas[id].swell??Math.min(1.05,now.sky[3]);if(atOnce)u.uSwell.value=swell;sea.uniforms.uGale.value=id==='storm'||hour==='storm'?1:0;own.uWet.value=Math.max(now.wet,{rough:.6,storm:1}[id]||0);wake()}

  function setHour(name){
    hour=name;now=hours[name];light.at(Object.keys(hours).indexOf(name));own.uNight.value=name==='night'?1:0;setSea(chosen,true);renderer.toneMappingExposure=now.bright
    // A calm ship for who gets seasick, and a sun that stays with her: the shadows do not swim while she rolls.
    sun.copy(u.uSun.value);own.uSunB.value.copy(sun);dirty=true;nearAt.set(1e9,0,0)
    lamplight();puffed=sprayed=0;smoke.clear();smoke.flush()
    for(let i=0;i<40;i++)steam(time-i*.22)
  }
  const middle=new T.Vector3(),side=new T.Vector3(),up=new T.Vector3()
  /** The matrix that looks from the sun at a box around a place. */
  function aim(s,at,reach,deep,size){
    side.set(0,1,0).cross(sun);if(side.lengthSq()<1e-4)side.set(1,0,0);side.normalize();up.copy(sun).cross(side)
    const ship_=reach>60
    // The long side of the ship lies along one edge of the picture.
    if(ship_){side.set(1,0,0).addScaledVector(sun,-sun.x);if(side.lengthSq()<.02)side.set(0,0,1).addScaledVector(sun,-sun.z);side.normalize();up.copy(sun).cross(side)}
    const w=reach,h=ship_?reach*Math.max(.24,.16+.3*(1-sun.y)):reach,view=new T.Matrix4().makeBasis(side,up,sun),q=middle.copy(at)
    const a=q.dot(side),b=q.dot(up),c=q.dot(sun),tx=2*w/size,ty=2*h/size
    view.setPosition(0,0,0).invert();const box=new T.Matrix4().makeOrthographic(Math.round(a/tx)*tx-w,Math.round(a/tx)*tx+w,Math.round(b/ty)*ty+h,Math.round(b/ty)*ty-h,-c-deep,-c+deep)
    s.cast=box.multiply(view);s.from.value.multiplyMatrices(toMap,s.cast)
  }
  const castFrom={value:new T.Matrix4()},castScene=new T.Scene(),castCamera=new T.Camera()
  function cast(s,near){
    castFrom.value.copy(s.cast)
    for(const c of casters)c.visible=near||!c.userData.fine
    renderer.setRenderTarget(s.target);renderer.clear();renderer.render(castScene,castCamera);renderer.setRenderTarget(null)
  }
  const lampSpot=new T.Vector3()
  function lamplight(){
    const list=own.uLamp.value;if(hour!=='night'||!lamps.length){for(const l of list)l.w=0;return}
    const near=lamps.map(l=>[lampSpot.set(l[0],l[1],l[2]).distanceTo(camera.position),l]).sort((a,b)=>a[0]-b[0]).slice(0,list.length)
    list.forEach((l,i)=>{const q=near[i];if(q)l.set(q[1][0],q[1][1],q[1][2],q[1][3]*.5*clamp(1.6-q[0]/40));else l.w=0})
  }
  // Thin smoke of the oil fires, led aft by the wind of the voyage
  const funnel=new T.Vector3()
  function steam(when){
    const [x,y]=points.funnels[0];funnel.set(x+(Math.random()-.5)*6,y-.5,(Math.random()-.5)*2.4).applyMatrix4(ship.matrixWorld)
    smoke.puff(puff.steam+.13+Math.random()*.07,funnel.toArray(),[-now.speed*.8-u.uWind.value.x,1.5,u.uWind.value.y*2.4+(Math.random()-.5)*1.2],when,phone?7:10,1.7,9+Math.random()*6)
  }
  const muzzle=new T.Vector3()
  /** Trains the guns on a target abeam and fires all of them. */
  function fire(loud){
    if(salvo&&time<salvo.end)return
    const to=Math.sin(walk?.yaw||0)>0?-1:1,aimAt=to*Math.PI*.44
    salvo={from:time,at:time+(calm?1:6.5),end:time+30,aim:aimAt,loud,done:false};own.uAim.value.x=aimAt
  }
  function gunnery(){
    if(!salvo)return
    const s=time-salvo.at,swing=salvo.at-salvo.from,k=s<0?clamp((time-salvo.from)/(swing-.4)):clamp(1-(s-9)/8),was=own.uAim.value.y;own.uAim.value.y=k*k*(3-2*k)
    if(own.uAim.value.y!==was){dirty=true;nearAt.set(1e9,0,0)}
    if(s>=0&&!salvo.done){
      salvo.done=true;own.uShot.value.set(0,1.1,62,.0022)
      for(const g of batteries){
        if(g.cal<.1)continue
        const want=((salvo.aim-g.dir+Math.PI*3)%(Math.PI*2))-Math.PI;if(Math.abs(want)>g.reach+.3)continue
        const a=g.dir+clamp(want,-g.reach,g.reach),c=Math.cos(a),q=Math.sin(a),when=delayOf([g.x,0],{z:62,w:.0022})+(g.light?1.1:0),way=[c*.997,.07,q*.997]
        g.mouths.forEach(([x,y,z],i)=>{muzzle.set(g.x+c*x-q*z,y,g.z+q*x+c*z).applyMatrix4(ship.matrixWorld);guns.shot({at:muzzle.toArray(),way,cal:g.cal},time+when+i*.05,.55)})
        salvo.loud?.({cal:g.cal,delay:when,far:muzzle.distanceTo(eye),pan:clamp((muzzle.x-eye.x)/60,-1,1)})
      }
      guns.flush()
    }
    if(salvo.done)own.uShot.value.x=s
    if(time>=salvo.end){salvo=null;own.uShot.value.x=-1;own.uAim.value.y=0;dirty=true;nearAt.set(1e9,0,0)}
  }

  function built({index,parts,ropes,men:watch,lamps:lit,links,ground,sky}){
    const g=new T.BufferGeometry();for(const [name,array,size,norm] of parts)g.setAttribute(name,new T.BufferAttribute(array,size,norm));g.setIndex(new T.BufferAttribute(index,1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e4)
    const room=new T.Data3DTexture(sky.data,...sky.size);room.format=T.RGBAFormat;room.minFilter=room.magFilter=T.LinearFilter;room.unpackAlignment=1;room.needsUpdate=true
    own.uOpen.value=room;own.uOpenFrom.value.fromArray(sky.from);own.uOpenSize.value.fromArray(sky.size).multiplyScalar(sky.unit)
    const body=new T.Mesh(g,shipMaterial(light,own,{phone})),rope=ropesOf(ropes.ends,ropes.colour,light,own,{phone});body.frustumCulled=false;ship.add(body,rope.mesh)
    const add=(geometry,material,fine_)=>{const m=new T.Mesh(geometry,material);m.frustumCulled=false;m.userData.fine=fine_;castScene.add(m);casters.push(m)}
    add(g,castMaterial(own,castFrom));add(rope.mesh.geometry,rope.cast(castFrom),true)
    lamps=lit;men.watch=watch
    const floor=walkable(ground,links);for(const q of floor.gates){const l=links[q.link];if(l.inside)q.look=undefined}
    walk=walkControl(canvas,camera,{ground:floor,start,stops},{...tell,wake,step:tell.step&&((fast,feet)=>tell.step(fast,wooden(feet)))})
    walk.update(0);lamplight();tell.ready?.(walk);wake()
  }
  // The upper deck is of wood, the decks above it of steel.
  const wooden=f=>f[1]<8.3
  function crewed(crew){
    for(const {what,grades} of crew){
      const same=crew.filter(c=>c.what===what),turn=same.findIndex(c=>c.grades===grades),places_=men.watch.filter(m=>m[4]===what).filter((m,i)=>i%same.length===turn)
      men.push({places:places_,grades:grades.map(({at,turn,tint,index},i)=>{
        const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('normal',new T.BufferAttribute(turn,3));g.setAttribute('aColour',new T.BufferAttribute(tint,3));g.setIndex(new T.BufferAttribute(index,1))
        const where=new T.InstancedBufferAttribute(new Float32Array(places_.length*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('iMan',where);g.instanceCount=0
        const mesh=new T.Mesh(g,men.look||=shipMaterial(light,own,{phone,men:true}));mesh.frustumCulled=false;ship.add(mesh)
        if(i){const m=new T.Mesh(g,men.cast||=castMaterial(own,castFrom,true));m.frustumCulled=false;m.userData.fine=true;castScene.add(m);casters.push(m)}
        return {mesh,where}
      })})
    }
    // Men fill the shadow of the first grade with the second.
    nearAt.set(1e9,0,0);wake()
  }
  function muster(){
    for(const m of men){const n=[0,0,0];for(const p of m.places){const far=Math.hypot(p[0]-camera.position.x,p[1]-camera.position.y,p[2]-camera.position.z),i=far<(phone?2:6)?0:far<(phone?9:18)?1:2;if(far>150)continue;m.grades[i].where.setXYZW(n[i]++,p[0],p[1],p[2],-p[3])}
      m.grades.forEach((g,i)=>{g.mesh.geometry.instanceCount=n[i];g.mesh.visible=n[i]>0;g.where.needsUpdate=true})}
  }

  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
    const dpr=Math.min(devicePixelRatio||1,phone?1.6:2)*scale;renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.fov=w<h?74:62;camera.updateProjectionMatrix();own.uPixel.value=2*Math.tan(camera.fov*Math.PI/360)/(h*dpr)
  }
  function motion(dt){
    if(calm){roll.pitch=roll.roll=roll.heave=0}else{
      const h=(x,z)=>sea.height(x,z),pitch=(h(75,0)-h(-75,0))/150*.55,list=(h(0,15)-h(0,-15))/30*.5+.006*u.uSwell.value*Math.sin(time*.43),heave=(h(60,0)+h(0,0)+h(-60,0))/3*.35,k=1-Math.exp(-dt*.9)
      roll.pitch+=(pitch-roll.pitch)*k;roll.roll+=(list-roll.roll)*k;roll.heave+=(heave-roll.heave)*k
    }
    ship.rotation.set(roll.roll,0,roll.pitch);ship.position.set(0,roll.heave,0);ship.updateMatrixWorld()
    sea.uniforms.uToShip.value.copy(ship.matrixWorld).invert()
  }
  function effects(){
    while(puffed<time){steam(puffed);puffed+=phone?.34:.19}
    // Where the bow cuts a wave, water flies up.
    const lift=sea.height(122,0)-roll.pitch*122-roll.heave
    if(time>sprayed&&lift>(u.uSwell.value>1.5?.55:.72)*u.uSwell.value**.5){
      const strong=clamp(u.uSwell.value/2.9);sprayed=time+(u.uSwell.value>1.5?1.6:4)
      for(let i=0;i<(phone?10:26);i++){const s=i%2?1:-1,x=119-Math.random()*14;smoke.puff(puff.splash,[x,.6,s*(1.2+(124-x)*.16)],[-now.speed*.55+Math.random()*3,(3+Math.random()*6)*(.35+strong),s*(2+Math.random()*4)],time+Math.random()*.4,1.1+Math.random()*1.3,.5,1.6+strong*3.4*Math.random()+.6)}
    }
    smoke.flush()
  }
  const flagSpot=new T.Vector3()
  function draw(dt){
    const t=time;u.uTime.value=t;u.uSwell.value+=(swell-u.uSwell.value)*(1-Math.exp(-dt*.5));sea.move(dt,now.speed);motion(dt);gunnery()
    const busy=walk?.update(dt);camera.updateMatrixWorld();eye.setFromMatrixPosition(camera.matrixWorld);u.uEye.value.copy(eye);effects()
    const shine=guns.glow(t);u.uFlash.value=shine.level;if(shine.at)u.uFlashAt.value.set(shine.at[0],shine.at[2],30)
    flags.begin();flagSpot.fromArray(points.ensign).applyMatrix4(ship.matrixWorld);flags.add(flagSpot.toArray(),points.flag*.8,streaming(flagOf.german1938,-now.speed+u.uWind.value.x*6,u.uWind.value.y*6),1.3);flags.end()
    muster()
    if(walk){
      // The sharp shadow follows the visitor in steps.
      const ahead=middle.set(0,0,-1).applyQuaternion(camera.quaternion).setY(0).normalize().multiplyScalar(11).add(camera.position)
      if(ahead.distanceTo(nearAt)>(phone?5:3.5)){nearAt.copy(ahead);aim(nearShadow,nearAt,phone?20:25,90,nearShadow.target.width);cast(nearShadow,true);lamplight()}
      if(dirty){dirty=false;aim(farShadow,new T.Vector3(3,14,0),132,170,farShadow.target.width);cast(farShadow,false)}
    }
    inverse.copy(camera.matrixWorld).invert();renderer.info.reset();renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera)
    return busy
  }
  function tick(stamp){
    frame=0;if(gone||!shown)return
    const dt=Math.min(.1,(stamp-last)/1000||.016);last=stamp;time+=dt
    // A slow graphics card gets fewer points. The new size comes before the picture, or one picture would be empty.
    slow=slow*.95+dt*.05;if(time>4&&slow>.036&&scale>.55&&!salvo){scale=Math.max(.55,scale-.12);slow=.02;size()}
    draw(dt)
    wake()
  }
  const wake=()=>{if(!frame&&!gone&&shown)frame=requestAnimationFrame(tick)}
  let worker=new Worker(new URL('./worker.js',import.meta.url),{type:'module'})
  worker.onmessage=({data})=>{if(gone)return;if(data.crew){crewed(data.crew);worker.terminate();worker=null}else built(data)}
  worker.onerror=e=>{tell.failed?.(e)}
  worker.postMessage({unit:phone?.75:.5})
  const watch=new ResizeObserver(()=>{size();if(frame)draw(0);wake()});watch.observe(canvas)
  const seen=()=>{shown=!document.hidden;if(shown){last=performance.now();wake()}};document.addEventListener('visibilitychange',seen)
  const lost=e=>{if(!gone)e.preventDefault()},back=()=>{if(gone)return;tell.failed?.()};canvas.addEventListener('webglcontextlost',lost);canvas.addEventListener('webglcontextrestored',back)
  size();smoke.clear();setHour(hour);wake()
  return {
    get walk(){return walk},get hour(){return hour},setHour,setSea,fire,renderer,picture(){draw(0)},
    /** Seconds since the last salvo left the guns, for tests and sounds. */
    shotAge:()=>salvo?.done?time-salvo.at:-1,
    /** One picture at a place, for tests and previews: eyes and what they look at in the coordinates of the ship. */
    look(from,to,at=0){gone=true;scale=1;size();cancelAnimationFrame(frame);time+=at||.016;walk.update=(()=>()=>{camera.position.set(...from);camera.rotation.set(0,0,0);camera.up.set(0,1,0);const m=new T.Matrix4().lookAt(new T.Vector3(...from),new T.Vector3(...to),camera.up);camera.quaternion.setFromRotationMatrix(m);camera.updateMatrix()})();for(let i=0;i<2;i++)draw(.016)},
    info:()=>({...renderer.info.render,scale,men:men.length}),
    dispose(){
      gone=true;cancelAnimationFrame(frame);worker?.terminate();watch.disconnect();document.removeEventListener('visibilitychange',seen);walk?.dispose();sea.dispose();flags.dispose();smoke.dispose();guns.dispose();light.dispose();fine.dispose()
      for(const s of [farShadow,nearShadow]){s.target.depthTexture.dispose();s.target.dispose()}own.uOpen.value?.dispose()
      for(const s of [scene,castScene])s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
      renderer.dispose();renderer.forceContextLoss()
    }
  }
}
