import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {firing,runBack} from './firing.js'
import {gunSound} from './gunSound.js'
import {smallArms,volley} from './smallArms.js'
import {seaLight} from './seaLight.js'
import {siege} from './siege.js'
import {beside} from './beside.js'
import {archery,poseAt} from './land/archery.js'
import {sharpness} from './sharpness.js'
import {partTap} from './partTap.js'
import {moveZoomed} from './trackpad.js'

const rad=Math.PI/180,corners=({min,max})=>[min.x,max.x].flatMap(x=>[min.z,max.z].map(z=>[x,min.y,z]))
/** The plate on the stand, in brass. */
function plate(title,sub){
  const canvas=Object.assign(document.createElement('canvas'),{width:1024,height:200}),c=canvas.getContext('2d'),g=c.createLinearGradient(0,0,1024,200)
  g.addColorStop(0,'#b98f3a');g.addColorStop(.5,'#ecd187');g.addColorStop(1,'#ad8433')
  c.fillStyle=g;c.fillRect(0,0,1024,200);c.strokeStyle='#6d4f16';c.lineWidth=5;c.strokeRect(14,14,996,172);c.fillStyle='#000';c.textAlign='center';c.textBaseline='middle'
  let size=66;do c.font=`300 ${size}px "Helvetica Neue","Inter Variable",sans-serif`;while(c.measureText(title).width>920&&(size-=4)>30)
  c.fillText(title,512,84);c.font='300 30px "Helvetica Neue","Inter Variable",sans-serif';c.fillText(sub,512,150)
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
 * Lets the guns of a model fire: muzzles and parts come from landKit of src/land/kit.js or from src/planeModel.js. The barrel runs back, or a gun
 * without cylinders rolls back on its wheels, and rockets fly off. Gives back {fire(),step(seconds since the last picture),busy(),dispose()}.
 */
function battery(scene,{group,muzzles,parts=[],footed},size,year,{speed,mg,burst,tank,model}={}){
  const light=seaLight({wind:250,swell:250,sky:[[0,36,142,.1,.2,0]]}),u=light.uniforms,smoke=firing(scene,light,{limit:size*.42}),flash=new T.PointLight('#ffb25e',0,0,1.6),black=year<1888
  light.at(0);u.uHaze.value=0;u.uWind.value.set(-size*.012,size*.004);scene.add(flash)
  const grow=group.scale.x,tilt=group.rotation.z,rolling=parts.some(p=>p.kind==='wheel')&&!parts.some(p=>p.kind==='slide'),roll=size*.05/grow
  const meshes=parts.map((_,i)=>group.children.filter(m=>m.userData.part===i)),turn=new T.Vector3(),axle=new T.Vector3(0,0,1)
  // Heavy guns first, machine guns last
  const bare=muzzles.filter(m=>!m.cal),order=muzzles.filter(m=>m.cal).sort((a,b)=>(a.kind==='mg')-(b.kind==='mg')||(muzzles.some(m=>m.kind==='rocket')?0:b.cal-a.cal)),rockets=order.filter(m=>m.kind==='rocket').length,guns=order.filter(m=>m.kind==='gun').length
  const flies=s=>s<=0?0:size*2.6*s*s
  // Arrows, stones, spears and bombs: speed, how fast they rise and fall, and how long they are seen (or until the bomb bursts)
  const darts={arrow:[36,1.2,.8],stone:[20,1,.6],spear:[12,1.4,.9],bomb:[1.3,3,1.64]},pull=5,soar=(p,s)=>{const [fast,up]=darts[p.of];return p.way.map((v,i)=>v*fast*s+(i===1?up*s-pull*s*s/2:0))}
  let now=0,shots=[],over=0
  // The poses of the archers are drawn when they shoot for the first time. The graphics card moves the figure from one to the next.
  const cast=[]
  function rehearse(p,i){
    const all=Array.from({length:p.poses-2},(_,n)=>p.redraw(n+1))
    for(const mesh of meshes[i]){
      const g=mesh.geometry,shapes=all.map(m=>m.get(mesh.userData.key)),first={}
      for(const name of ['position','normal'])g.morphAttributes[name]=[first[name]=g.attributes[name],...shapes.map(s=>s.attributes[name])]
      // Its own material, as others with the same one stand still
      cast.push(mesh.material=mesh.material.clone());mesh.updateMorphTargets();mesh.frustumCulled=false
    }
    p.ready=true
  }
  function pose(p,i,at){
    const last=p.poses-1,a=Math.min(last-1,Math.floor(at)),f=at-a
    for(const mesh of meshes[i]){const w=mesh.morphTargetInfluences;w.fill(0);w[a%last]+=1-f;w[(a+1)%last]+=f}
  }
  function fire(){
    let t=now+.05,heard=0
    const lines=order.filter(m=>volley(m.arm)).length
    // Time for the lock, which is heard before the bang
    if(lines)t+=.1
    const list=[]
    group.updateMatrixWorld(true)
    for(const m of order){
      const at=new T.Vector3(...m.at).applyMatrix4(group.matrixWorld).toArray(),way=new T.Vector3(...m.way).transformDirection(group.matrixWorld).toArray(),cal=m.cal*grow,arm=smallArms[m.arm],{rounds:own=1}=arm||{}
      const rounds=arm?own:m.kind==='mg'?9:m.kind==='burst'?m.cal<.02?16:8:1,pause=arm?.rate?60/arm.rate:m.kind==='mg'?mg?60/mg:.085:m.kind==='burst'&&burst?60/burst:m.cal<.02?.07:m.cal<.03?.09:.17
      // Barrels of one kind fire together when they fire fast. Others take turns.
      const from=m.kind==='burst'||m.kind==='mg'?t+(list.length%4)*.03:t
      for(let i=0;i<rounds;i++){
        const when=from+i*pause+(i?Math.random()*.012:0);list.push({part:m.part,when,cal:m.cal,rocket:m.kind==='rocket'})
        if(m.kind==='rocket')smoke.rocket({at,way,cal},when,flies)
        else smoke.shot({at,way,cal,black:black&&m.kind!=='burst',small:arm?m.kind==='burst':rounds>1},when)
        if(heard++<48)gunSound.play(arm?{arm:m.arm,delay:when-now,loud:m.kind==='burst'?.55:.9}:{cal:m.cal,model,tank:tank&&m.kind==='gun'&&rounds===1&&m.cal>.03,tune:tank,black,delay:when-now,rocket:m.kind==='rocket',speed:m.kind==='gun'?speed:0,loud:rounds>1?m.kind==='mg'?.28:.5:rockets?.6:1})
      }
      if(m.kind==='rocket')t+=Math.max(.14,Math.min(.7,5/rockets))
      else if(m.kind==='gun')t+=arm&&volley(m.arm)&&lines>1?.05+Math.random()*.17:arm?.45+Math.random()*.3:guns>4?.13:.75
    }
    // Swords, spears and bows, one man a little after the other
    let turn=now-.12,release=0
    // Beside archers, who take their time, the others strike more often.
    const [blows,pause]=bare.some(m=>m.kind==='act')?[4,1.95]:[2,1.15]
    for(const m of bare){
      if(m.kind==='act'){
        const p=parts[m.part],{shots:many,every,long,sounds}=archery[p.act];turn+=.12+Math.random()*.22
        if(!p.ready)rehearse(p,m.part)
        for(let i=0;i<many;i++){
          list.push({part:m.part,when:turn+i*every,cal:0,long});list.push({part:m.part+1,when:turn+i*every,cal:0})
          for(const [s,cold] of sounds)gunSound.play({cold,cal:.01,delay:Math.max(0,turn+i*every+s-now),loud:cold==='hit'?.5:.8})
        }
        continue
      }
      const thrown=darts[m.kind],strikes=m.kind==='swing'||m.kind==='thrust'?blows:1
      if(!thrown||m.kind==='arrow')turn+=.17+Math.random()*.06
      if(m.kind==='cast')release=turn+.12
      const when=thrown&&m.kind!=='arrow'?release:turn
      for(let i=0;i<strikes;i++)list.push({part:m.part,when:when+i*pause,cal:0}),gunSound.play({cold:m.kind,cal:.01,delay:when+i*pause-now})
      if(m.kind==='bomb'){
        const at=new T.Vector3(...m.at).add(new T.Vector3(...soar(parts[m.part],thrown[2]))).applyMatrix4(group.matrixWorld).toArray(),bang=when+thrown[2]
        smoke.shot({at,way:[0,1,0],cal:.022*grow},bang);gunSound.play({cal:.09,delay:bang-now,loud:.8})
      }
    }
    shots=list;over=Math.max(...list.map(s=>s.when+(s.long||0)))+(rolling?3.4:rockets?3:list.some(s=>s.long)?.3:bare.length?2.2:1.8)
    return over-now
  }
  function step(past){
    now+=past;u.uTime.value=now
    // How far the whole gun and each part of it are moved
    let back=0,rock=0
    for(const s of shots){const q=now-s.when;if(q>0&&!s.rocket){back=Math.max(back,runBack(q,.28,.9,1.9));rock+=Math.min(1,s.cal*8)*Math.exp(-q*4.2)*Math.sin(q*13)}}
    if(!rolling)back=0
    group.position.x=-roll*grow*back;if(footed)group.rotation.z=tilt+rock*.011
    parts.forEach((p,i)=>{
      if(p.kind==='act'){
        if(!p.ready)return
        const {run,ring,taken}=archery[p.act],shot=shots.findLast(s=>s.part===i&&s.when<=now),s=now>=over||!shot?0:now-shot.when,at=poseAt({run,ring},s)
        pose(p,i,at)
        // His arrow flies, then he has the next one in his hand.
        const away=s>0&&s<taken,[from,way]=p.arrow[0],a=Math.min(p.poses-2,Math.floor(at)),[one,two]=[p.arrow[a],p.arrow[a+1]]
        for(const mesh of meshes[i+1]){
          mesh.visible=!away||s<darts.arrow[2]
          if(away||s<=0){mesh.quaternion.identity();mesh.position.set(...soar(parts[i+1],s));continue}
          if(!one||!two)continue
          const f=at-a;axle.set(...one[1]).lerp(turn.set(...two[1]),f).normalize();mesh.quaternion.setFromUnitVectors(turn.set(...way),axle)
          mesh.position.set(...from).applyQuaternion(mesh.quaternion).negate().add(turn.set(...one[0]).lerp(axle.set(...two[0]),f))
        }
        return
      }
      if(parts[i-1]?.kind==='act')return
      const mine=shots.filter(s=>s.part===i)
      for(const mesh of meshes[i]){
        if(p.kind==='stay')mesh.position.x=roll*back
        if(p.kind==='wheel'){const a=roll*back/p.r;axle.set(0,0,1);mesh.rotation.z=a;turn.set(...p.at).applyAxisAngle(axle,a);mesh.position.set(...p.at).sub(turn)}
        if(p.kind==='slide'){const k=mine.reduce((m,s)=>Math.max(m,s.cal<.06?runBack(now-s.when,.03,0,.1):runBack(now-s.when,.09,.05,.95)),0);mesh.position.set(...p.way).multiplyScalar(-p.run*k)}
        if(p.kind==='swing'||p.kind==='thrust'){
          const k=mine.reduce((m,s)=>Math.max(m,runBack(now-s.when,.15,.07,.75)),0)
          if(p.kind==='thrust')mesh.position.set(...p.way).multiplyScalar(p.run*k)
          else{const a=p.turn*k;axle.set(...p.axis);mesh.quaternion.setFromAxisAngle(axle,a);mesh.position.set(...p.at).sub(turn.set(...p.at).applyAxisAngle(axle,a))}
        }
        if(p.kind==='dart'&&mine.length){const s=Math.max(0,now-mine[0].when),here=now>=over;mesh.visible=here||s<darts[p.of][2];mesh.position.set(...soar(p,here?0:s))}
        if(p.kind==='rocket'&&mine.length){
          // A new one lies in its place once all are gone.
          const s=now-mine[0].when,gone=s>1.1&&now<over;mesh.visible=!gone;mesh.position.set(...p.way).multiplyScalar(gone||now>=over?0:flies(s)/grow)
        }
      }
    })
    const {level,at}=smoke.glow(now)
    flash.intensity=level*size*size*.5;if(at)flash.position.set(at[0],at[1]+size*.02,at[2])
    smoke.flush()
  }
  return {fire,step,busy:()=>now<over||smoke.busy(now),dispose(){smoke.dispose();light.dispose();flash.dispose();for(const m of cast)m.dispose()}}
}
/**
 * Shows a model on a stand that can be turned. plane comes from buildPlane of src/planeModel.js, or is another {group,props,length,span,belly,box,dispose}
 * with its nose towards +x. A model with footed stands on the base with a floor of earth, or of felt in the colour plane.felt, others are held by a rod. still draws single pictures, for scripts/plane-pictures.mjs.
 * weapons are ids of src/land/ordnance.js that lie in front of the stand. year tells which powder its guns burn, arms how fast they fire (motorOf of src/motors.js). Gives back {canvas,view(angle,height,zoom),above(),armed,fire(),dispose}.
 */
export function planeStage(host,plane,{title='',sub='',label='',still=false,year=1940,arms,weapons=[]}={}){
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
  const {footed}=plane,soil=footed?size*.018:0,floor=footed?plane.box.min.y-soil:plane.belly-size*.13-(plane.lift||0),wood=own(new T.MeshStandardMaterial({color:'#4a2a18',roughness:.42})),brass=own(new T.MeshStandardMaterial({color:'#c9a24a',metalness:.9,roughness:.28}))
  const reach=footed?plane.foot.getSize(new T.Vector3()):null,long=footed?reach.x+size*.12:size*.34,deep=footed?reach.z+size*.12:size*.19,high=size*(plane.run?.034:footed?.055:.036),mid=footed?plane.foot.getCenter(new T.Vector3()):new T.Vector3(),part=(g,m,x,y,z)=>{const mesh=new T.Mesh(own(g),m);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;stand.add(mesh);return mesh}
  stand.position.set(mid.x,0,mid.z)
  part(new RoundedBoxGeometry(long,high,deep,5,high*.25),wood,0,floor-high/2,0);part(new RoundedBoxGeometry(long*1.07,high*.42,deep*1.13,4,high*.15),wood,0,floor-high*1.1,0)
  if(footed){const earth=plane.felt?null:own(ground(plane.earth));part(new RoundedBoxGeometry(long*.965,soil*2,deep*.965-size*.012,3,soil*.4),own(new T.MeshStandardMaterial({...earth?{map:earth,bumpMap:earth,bumpScale:2}:{color:plane.felt},roughness:1})),0,floor,0)}
  else part(new T.CylinderGeometry(size*.0065,size*.0085,plane.belly-floor+.25,20),brass,0,(plane.belly+floor)/2+.1,0),part(new T.CylinderGeometry(size*.024,size*.028,size*.008,32),brass,0,floor+size*.004,0)
  if(title){const w=Math.min(long*.62,high*4.2),map=own(plate(title,sub)),sheet=new T.Mesh(own(new T.PlaneGeometry(w,w*200/1024)),own(new T.MeshStandardMaterial({map,metalness:.35,roughness:.4})));sheet.scale.setScalar(Math.min(1,high*.8/(w*200/1024)));sheet.position.set(0,floor-high*.5,deep/2+.01);stand.add(sheet)}
  // To the left of the name plate, away from the buttons, for an aircraft below its nose
  const load=weapons.length?beside(weapons,size,footed?[-long*.16,floor-high*1.31,deep*.565+size*.04]:[long*.6,floor-high*1.31,-deep*.3],{left:footed,unit:plane.scale}):null
  if(load)stand.add(load.group),load.box.translate(stand.position)
  const shade=new T.Mesh(own(new T.PlaneGeometry(size*3,size*3).rotateX(-Math.PI/2)),own(new T.ShadowMaterial({opacity:.16})));shade.position.y=floor-high*1.31;shade.receiveShadow=true;stand.add(shade)
  const sun=new T.DirectionalLight('#fff2dc',2.6);sun.position.set(size*.5,size*1.1,size*.65);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=5
  Object.assign(sun.shadow.camera,{left:-size*.72,right:size*.72,top:size*.72,bottom:-size*.72,near:1,far:size*3});scene.add(sun,new T.HemisphereLight('#dbe9f4','#6b5d49',.55))
  const camera=new T.PerspectiveCamera(26,1.5,size*.02,size*20),controls=new OrbitControls(camera,canvas),centre=footed?new T.Vector3(mid.x,(floor-high+plane.box.max.y)/2,mid.z):new T.Vector3(0,(floor-high+plane.box.max.y)*.36,0)
  Object.assign(controls,{enableDamping:!calm,maxPolarAngle:2,minPolarAngle:.05,autoRotate:!calm,autoRotateSpeed:-.55,minDistance:size*.35,maxDistance:size*4});controls.target.copy(centre)
  const guns=still?null:plane.cycle?siege(plane):plane.muzzles?.length?battery(scene,plane,size,year,arms):null
  let w=0,h=0,frame=0,last=0,shown=true,placed=null,seen=[38,16,.94],whole=size*3,spin=0,driven=false
  // A steam locomotive: the engine that is heard, which turns the wheels, and its smoke, made with the first start.
  let heard=false,gone=false,engine=null,plume=null,sky=null,blown=0
  const moved=moveZoomed(controls,{centre,low:plane.box.min.clone().setY(floor-high*1.3),high:plane.box.max,far:()=>whole})
  function view(angle,height,zoom=1,stay=false){
    seen=[angle,height,zoom]
    const a=angle*rad,e=height*rad,dir=new T.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)),right=new T.Vector3(Math.cos(a),0,-Math.sin(a)),up=new T.Vector3().crossVectors(dir,right),v=Math.tan(camera.fov/2*rad)*.95,k=v*camera.aspect
    let far=size*.3
    const {min,max}=plane.box,low=floor-high*1.3
    for(const p of footed?[-1,1].flatMap(x=>[-1,1].flatMap(z=>[[mid.x+x*long*.53,low,mid.z+z*deep*.56],[x<0?min.x:max.x,max.y*.8,z<0?min.z:max.z],[mid.x,max.y,mid.z+z*reach.z/2]])):[[min.x,0,0],[min.x,0,-plane.tail||0],[min.x,0,plane.tail||0],[max.x,0,0],[plane.tip||0,.5,min.z],[plane.tip||0,.5,max.z],[min.x,max.y,0],...[-1,1].flatMap(x=>[-1,1].map(z=>[x*long*.53,low,z*deep*.56]))].concat(load?corners(load.box):[])){const q=new T.Vector3(...p).sub(centre),d=q.dot(dir);far=Math.max(far,Math.abs(q.dot(right))/k+d,Math.abs(q.dot(up))/v+d)}
    whole=far
    // Whoever has taken the model keeps the view when the size of the picture changes.
    if(stay)return
    placed=seen;controls.target.copy(centre);camera.position.copy(centre).addScaledVector(dir,far/zoom);controls.update();if(still)draw()
  }
  const parts=partTap({renderer,camera,canvas,model:[plane.group],stand:[stand]}),draw=()=>{renderer.render(scene,camera);parts.draw()}
  function resize(){
    w=host.clientWidth;h=host.clientHeight
    if(!w||!h)return
    renderer.setPixelRatio(still?1:sharpness(w,h));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
    view(...seen,!placed)
  }
  function loop(now){
    frame=requestAnimationFrame(loop)
    const past=Math.min(.05,(now-last)/1000);last=now
    if(!shown||document.hidden)return
    spin+=((driven?1:0)-spin)*Math.min(1,past*.9)
    if(!calm)for(const wheel of plane.props)wheel.rotation.x+=past*((plane.parked?0:1.4)+(plane.parked?9:22)*spin)
    // The wheels and rods of a train turn only while its engine runs.
    if(engine){
      const turns=engine.ended?null:engine.turns()
      if(!calm&&turns!==null)plane.turn(turns)
      if(plume){sky.uniforms.uTime.value=blown+=past;plume.step(blown,turns,past)}
      if(turns===null&&!plume?.busy(blown))engine=null
    }else if(!calm&&spin>.003&&!(plane.turn&&heard))plane.run?.(past*spin)
    plane.glow?.(spin)
    // A machine that is being used, see src/inventions/use.js
    plane.live?.(past)
    if(guns&&(!calm||guns.busy()))guns.step(past)
    if(guns?.high)widen(guns.high(),past)
    controls.update();draw()
  }
  // The arm of a trebuchet rises far above the frame, so the picture grows with it. The base keeps its place.
  let wide=1
  function widen(top,past){
    const low=floor-high*1.3,goal=top>plane.box.max.y?(plane.box.max.y-low)/(top-low):1
    if(goal===wide)return
    wide+=(goal-wide)*(1-Math.exp(-past*2.6));if(Math.abs(goal-wide)<.001)wide=goal
    camera.zoom=wide;if(wide<1)camera.setViewOffset(w,h,0,-.4*h*(1-wide),w,h);else camera.clearViewOffset()
    camera.updateProjectionMatrix()
  }
  controls.addEventListener('start',()=>{controls.autoRotate=false;placed=null})
  canvas.addEventListener('keydown',e=>{
    if(moved(e)){placed=null;return}
    const turn={ArrowLeft:-.12,ArrowRight:.12}[e.key],near={'+':.88,'=':.88,'-':1.14}[e.key]
    if(!turn&&!near)return
    e.preventDefault();e.stopPropagation();controls.autoRotate=false;placed=null
    const arm=camera.position.clone().sub(controls.target);if(turn)arm.applyAxisAngle(new T.Vector3(0,1,0),turn);else arm.multiplyScalar(near);camera.position.copy(controls.target).add(arm)
  })
  const watch=new ResizeObserver(resize),sight=new IntersectionObserver(([e])=>{shown=e.isIntersecting});watch.observe(host);sight.observe(host)
  resize();view(38,16,.94);if(!still)frame=requestAnimationFrame(loop)
  return {
    inspection:{host,scene,camera,renderer,model:[plane.group],stand:[stand],box:plane.box,controls,sun,request:draw,scale:1/plane.group.scale.x},
    canvas,camera,view,parts,inside:plane.inside&&{async show(on){await plane.inside.show(on);parts.renew()}},times:load?.times,armed:!!guns,engine:!!plane.cycle,cold:!!guns&&plane.muzzles.every(m=>!m.cal),
    /** Ends the slow turn of the model by itself. */
    settle(){controls.autoRotate=false},
    /** Lets the propellers run fast while the engine is heard. */
    drive(on,motor,line){
      driven=on;heard=!!motor
      if(!plane.turn||!motor?.turns)return
      engine=motor
      if(!plume&&!calm)import('./plume.js').then(({trainPlume})=>{
        if(plume||gone)return
        sky=seaLight({wind:250,swell:250,sky:[[0,36,142,.1,.2,0]]});sky.at(0);sky.uniforms.uHaze.value=0
        plume=trainPlume(scene,sky,plane,line)
      })
    },
    /** How far the driving wheels of a steam locomotive have turned, where its sound goes on. */
    turned:()=>plane.turns?.()||0,
    /** Fires all guns once. Gives back the seconds until they can fire again. */
    fire(){gunSound.ready(true);return guns.fire()},
    // From above without the stand, the nose upwards, for the aircraft on the map. The picture is as wide as the wings are.
    above(){
      stand.visible=false;plane.group.rotation.z=0;scene.updateMatrixWorld()
      const flat=new T.OrthographicCamera(-size*.52,size*.52,size*.52,-size*.52,1,size*6);flat.position.set(0,size*3,0);flat.up.set(1,0,0);flat.lookAt(0,0,0);renderer.render(scene,flat);stand.visible=true
    },
    dispose(){gone=true;plume?.dispose();sky?.dispose();cancelAnimationFrame(frame);watch.disconnect();sight.disconnect();controls.dispose();parts.dispose();guns?.dispose();gunSound.hush();load?.dispose();plane.dispose();for(const t of owned)t.dispose();sun.shadow.map?.dispose();light.dispose();room.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()}
  }
}
