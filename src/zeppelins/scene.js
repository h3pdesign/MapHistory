import * as T from 'three'
import {Line2} from 'three/addons/lines/Line2.js'
import {LineGeometry} from 'three/addons/lines/LineGeometry.js'
import {LineMaterial} from 'three/addons/lines/LineMaterial.js'
import {airships,buildAirship} from '../airships.js'
import {createGround} from './ground.js'
import {buildBerth,rests} from './berths.js'
import {createFire,pose} from './fire.js'
import {CALM,R,apart,place,plan,sunAt,unit} from './flight.js'
import {above,read,soften,unwound} from '../steady.js'

// The flyovers: an airship, drawn many times too large, follows its way over the relief of the Earth. Space moves with
// the point in the middle of the view, see src/zeppelins/ground.js. Paths and ship hang in a group that carries the whole globe.
const V=T.Vector3,{clamp,lerp,smoothstep}=T.MathUtils,rad=Math.PI/180,LONG=.36
export const colours={early:'#ffd24a',airline:'#7fd6a4',war:'#ff7f6b',ocean:'#8cc8ff',others:'#f2b8d8',today:'#d9b8ff'}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))

// The Apple TV app has a renderer, a ground and ships of its own, see src/tv/zeppelins.js.
export async function createScene(host,{pick=()=>{},changed=()=>{},language=()=>'en',still=false,renderer:given,makeGround=createGround,build=buildAirship,dress=m=>m}={}){
  const fine=!matchMedia('(max-width:900px),(pointer:coarse)').matches,renderer=given||new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:still}),canvas=renderer.domElement
  const paper=Object.assign(document.createElement('canvas'),{className:'zepLabels'}),pen=paper.getContext('2d')
  paper.setAttribute('aria-hidden','true');canvas.tabIndex=0;host.append(canvas,paper)
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,1,1e5),globe=new T.Group()
  globe.matrixAutoUpdate=false
  let dirty=true,disposed=false,W=1,H=1,sharp=1
  const redraw=()=>{dirty=true},ground=await makeGround(renderer,redraw,{fine}),U=ground.uniforms
  const lamp=new T.DirectionalLight('#fff3de',2.6),fill=new T.HemisphereLight('#dcecff','#64705f',1.5)
  scene.add(ground.sky,ground.mesh,ground.veil,globe,lamp,lamp.target,fill)

  let flights=[],plans=new Map(),mode='all',chosen=null,playing=null,ship=null,shipId='',view='follow',show={clouds:true,names:true,line:true},hits=[],over=null
  const hand={yaw:0,pitch:0,zoom:1,x:0,y:0},state={lon:-22,lat:42}
  const planOf=f=>plans.get(f.id)||plans.set(f.id,plan(f)).get(f.id)
  const strip=(points,colour,width,opacity=1)=>{
    const l=new Line2(new LineGeometry().setPositions(points),new LineMaterial({color:colour,linewidth:width,transparent:true,opacity,depthWrite:false}))
    l.frustumCulled=false;l.renderOrder=3;l.material.resolution.set(W,H);return l
  }
  const drop=o=>{o?.removeFromParent();o?.traverse?.(x=>{x.geometry?.dispose();x.material?.dispose?.()})}

  /* All ways on the globe */
  const all=new T.Group();globe.add(all)
  function setFlights(list,groupOf){
    flights=list
    for(const f of list){
      const p=planOf(f),step=Math.max(1,Math.floor(p.line.length/260)),points=[]
      p.line.forEach((d,i)=>{if(i%step===0||i===p.line.length-1)points.push(...d.map(v=>v*(R+18)))})
      f.colour=colours[f.war?'war':groupOf(f)]
      const l=strip(points,f.colour,2.4,.9);l.userData.f=f;all.add(l)
    }
    redraw()
  }
  /* One way in the air, drawn in steps of time so that the flown part is a share of it */
  let way=null
  const PARTS=900
  /** Heights and bearings of a whole flight in steps of about a tenth of a second, softened before it begins. */
  const eased=new Map()
  function course(p){
    if(eased.has(p))return eased.get(p)
    const n=Math.ceil(p.total/100),step=p.total/n,low=[],right=[],ref=[]
    let was=null,last=0
    for(let i=0;i<=n;i++){
      const t=i*step,s=p.along(t),reach=p.reach(t),c=new V(...p.at(s))
      let sum=0
      for(const k of [-1,-.5,0,.5,1])sum+=ground.height(p.at(clamp(s+k*reach*.35,0,p.long)))
      low.push(Math.max(sum/5,ground.height(c.toArray())))
      // The bearing counts from a direction carried along, because north turns around at the Pole.
      const d=p.ahead(s,reach*.28)
      const carried=was?.clone()||new V(...(d||p.ahead(s,p.long/2)||frame(c.toArray())[0].toArray()))
      was=carried.addScaledVector(c,-c.dot(carried)).normalize()
      ref.push(was)
      if(d){const v=new V(...d);last=Math.atan2(v.dot(new V().crossVectors(was,c)),v.dot(was))}
      right.push(last)
    }
    const turns=unwound(right),table={step,low:above(low,4),ship:soften(turns,5),eye:soften(turns,12),ref}
    eased.set(p,table);return table
  }
  /** Bearing of the ship ('ship') or, slower to turn, of the view ('eye') at a time. */
  function bearing(p,t,of){
    const q=course(p),x=t/q.step,c=p.at(p.along(t)),[e,u,z]=frame(c),i=Math.min(q.ref.length-2,Math.floor(x)),r=q.ref[i].clone().lerp(q.ref[i+1],x-i);r.addScaledVector(u,-r.dot(u)).normalize()
    const a=read(q[of],x),d=new V().crossVectors(r,u).multiplyScalar(Math.sin(a)).addScaledVector(r,Math.cos(a))
    return Math.atan2(d.dot(e),-d.dot(z))
  }
  const soft=(v,most)=>most*Math.tanh(v/most)
  /** Height of the ship in kilometres: over the smoothed ground, low at the start and the end. */
  function height(p,t){
    const q=course(p),[long,thick]=airships[p.f.ship].hull,first=p.berths[0],last=p.berths.at(-1)
    let lift=1,rest=.045
    if(first?.from!==0)lift=smoothstep(t,900,5200)
    if(last?.to!==Infinity)lift=Math.min(lift,1-smoothstep(t,p.total-4200,p.total-300))
    // Down to where she is held, and up again
    for(const b of p.berths){const k=t<b.from?1-smoothstep(t,b.from-4800,b.from-200):b.to<Infinity?smoothstep(t,b.to-1200,b.to+3800):0;if(k<lift){lift=k;rest=LONG*rests(b,thick)/long}}
    return read(q.low,t/q.step)+p.reach(t)*lerp(rest,.175,lift)
  }
  function lay(f){
    if(way?.f===f)return
    if(way){drop(way.whole);drop(way.flown);drop(way.tip)}
    way=null
    if(!f)return
    const p=planOf(f),points=[],heights=[]
    let h=0,was=0
    // Where the ship only rises or sinks the line would stand upright.
    for(let i=0;i<=PARTS;i++){const t=i/PARTS*p.total,s=p.along(t);if(s-was>Math.min(p.reach(t)*.0025,p.long*.0006))h=height(p,t);was=s;heights.push(h);points.push(p.at(s))}
    const first=heights.find(Boolean),line=points.flatMap((at,i)=>at.map(v=>v*(R+(heights[i]||=first))))
    // The last piece reaches to the ship: a line of length 1 that its matrix stretches.
    way={f,points,heights,whole:strip(line,'#ffffff',1.6,.55),flown:strip(line,f.colour,3.4),tip:strip([0,0,0,1,0,0],f.colour,3.4)}
    way.tip.matrixAutoUpdate=false
    globe.add(way.whole,way.flown,way.tip)
  }
  /* What holds the ship at her stops, and the fire at the end of the Hindenburg */
  let berths=[],fire=null
  function moor(f){
    for(const b of berths)drop(b.mesh)
    fire?.dispose();fire=null;berths=[]
    if(!f)return
    const p=planOf(f),[long,thick]=airships[f.ship].hull
    berths=p.berths.filter(b=>b.k!=='water').map(b=>{
      const t=b.from||0,at=p.at(b.s),[E,U1,Z]=frame(at),a=bearing(p,t,'ship'),nose=E.multiplyScalar(Math.sin(a)).addScaledVector(Z,-Math.cos(a)),k=p.reach(t)*LONG/long,mesh=dress(buildBerth(b,long,thick,b.from>0))
      mesh.matrixAutoUpdate=false
      mesh.matrix.makeBasis(nose,U1,new V().crossVectors(nose,U1)).scale(new V().setScalar(k)).setPosition(U1.clone().multiplyScalar(R+read(course(p).low,t/course(p).step)).addScaledVector(nose,k*long/2))
      globe.add(mesh);return {...b,mesh}
    })
    if(p.fire!==null){fire=createFire(ship,fine);dress(fire.bones);scene.add(fire.air)}
  }
  /** From 0 in the air to 1 where the ship is held. */
  const held=(p,t,mast)=>p.berths.reduce((most,b)=>mast&&b.k!=='low'&&b.k!=='guyed'?most:Math.max(most,Math.min(b.from?smoothstep(t,b.from-5000,b.from-200):1,b.to<Infinity?1-smoothstep(t,b.to-1500,b.to+4500):1)),0)
  function board(id){
    if(shipId===id)return
    moor(null)
    if(ship){ship.dispose();ship.group.removeFromParent()}
    ship=id?build(id,fine):null;shipId=id
    if(ship){ship.group.matrixAutoUpdate=false;ship.group.traverse(o=>{o.castShadow=o.receiveShadow=false});globe.add(ship.group)}
  }

  /* The camera: a point of the globe in the middle, a height, a bearing, an angle downwards and a distance. */
  let base=null,from=null,since=0,looked=0,floor=null
  /** East, up and south at a place. */
  function frame(c){const u=new V(...c),e=new V(c[2],0,-c[0]);if(e.lengthSq()<1e-9)e.set(1,0,0);e.normalize();return [e,u,new V().crossVectors(e,u)]}
  function fit(f){
    const p=planOf(f),sum=new V();for(const d of p.line)sum.add(new V(...d))
    // A way around the whole Earth has no middle
    const c=sum.length()/p.line.length<.35?unit(f.way[0][0],48):sum.normalize().toArray(),tall=Math.min(1,W/H)
    let far=0;for(const d of p.line)far=Math.max(far,apart(c,d))
    const a=Math.min(far/R,1.25),d=(Math.sin(a)*R*1.18/Math.tan(camera.fov/2*rad)/Math.min(1,tall*1.05)-(R*Math.cos(a)-R)*1)
    return {c,h:0,yaw:0,pitch:Math.PI/2-.12*(a<.5),d:clamp(d,60,24000)}
  }
  const looks={follow:[-24,21,1],side:[-90,9,.92],front:[205,11,.86],high:[-8,52,1.7]}
  function wanted(){
    if(mode==='flight'&&playing){
      const {p,t}=playing,s=p.along(t),reach=p.reach(t),c=p.at(s),h=height(p,t),b=bearing(p,t,'eye')
      // Nobody looks at the fire from inside
      const near=held(p,t),mast=held(p,t,true),last=p.fire===null?0:smoothstep(t,p.fire-9000,p.fire-1000)
      if(view==='cabin'&&!last)return {c,h:h-reach*LONG*.05,yaw:b,pitch:.2,d:reach*.012,cabin:true,reach}
      if(view==='map')return {...fit(playing.f),reach}
      const [yaw,pitch,far]=(look=>view==='follow'||view==='cabin'?look.map((v,i)=>lerp(lerp(lerp(v,[-58,13,1.02][i],near),[-72,10,.52][i],mast),[-104,7,1.02][i],last)):look)(looks[view]||looks.follow),narrow=Math.max(1,1.25/(W/H))
      return {c,h:h*.86,yaw:b+yaw*rad,pitch:pitch*rad,d:reach*far*Math.sqrt(narrow),reach}
    }
    if(mode==='route'&&chosen)return fit(chosen)
    return {c:unit(state.lon,state.lat),h:0,yaw:0,pitch:Math.PI/2,d:R*2.05*Math.max(1,1.05/(W/H))}
  }
  const globeLike=()=>mode==='all'
  function look(now){
    let w=wanted(),k=from?clamp((now-since)/from.time,0,1):1
    if(k<1){
      const e=k*k*(3-2*k),a=from,c=new V(...a.c).lerp(new V(...w.c),e).normalize().toArray(),gap=apart(a.c,w.c)
      w={...w,cabin:w.cabin&&k>.9,c,h:lerp(a.h,w.h,e),yaw:a.yaw+wrap(w.yaw-a.yaw)*e,pitch:lerp(a.pitch,w.pitch,e),d:Math.exp(lerp(Math.log(a.d),Math.log(w.d),e))+Math.sin(Math.PI*k)*Math.min(gap*.7,5000)}
    }else from=null
    base=w
    const yaw=w.yaw+hand.yaw,pitch=w.cabin?clamp(w.pitch-hand.pitch*.6,-.5,1.3):clamp(w.pitch+hand.pitch,.03,Math.PI/2),d=w.cabin?w.d:w.d*hand.zoom,c=w.c
    const [e,u,z]=frame(c),flat=new V(Math.sin(yaw),0,-Math.cos(yaw)),F=new V(0,w.h,0)
    camera.position.copy(F).addScaledVector(flat,-Math.cos(pitch)*d);camera.position.y+=Math.sin(pitch)*d
    camera.up.copy(flat).multiplyScalar(Math.sin(pitch)).add(new V(0,Math.cos(pitch),0))
    // Never below the ground
    const eye=camera.position,out=eye.clone();out.y+=R
    const E=out.clone().normalize(),spot=[0,1,2].map(i=>e.getComponent(i)*E.x+u.getComponent(i)*E.y+z.getComponent(i)*E.z),margin=Math.max(.2,(w.reach||d)*.02),low=ground.height(spot)+margin,past=now-looked
    looked=now
    // In flight the eye rises and sinks softly with the hills below it
    floor=floor===null||!playing?.speed||past>300?low:Math.max(low-margin*.7,floor+(low-floor)*(1-Math.exp(-past/350)))
    const above=out.length()-R,high=(above+floor+Math.hypot(above-floor,margin*.5))/2
    eye.addScaledVector(E,high-above)
    if(w.cabin)camera.lookAt(eye.clone().addScaledVector(flat,Math.cos(pitch)).add(new V(0,-Math.sin(pitch),0)))
    else camera.lookAt(F)
    const horizon=Math.acos(R/(R+high)),scale=w.reach||d
    camera.near=w.cabin?scale*.01:Math.max(.02,d*.03);camera.far=Math.max(d*3,Math.sqrt(2*R*high+high*high)*2+1200);camera.updateProjectionMatrix();camera.updateMatrixWorld()
    U.basis.value.set(e.x,u.x,z.x,e.y,u.y,z.y,e.z,u.z,z.z)
    U.wide.value=Math.min(1.5,Math.acos(clamp(E.y,-1,1))+horizon+.035)
    U.eye.value.copy(eye)
    globe.matrix.set(e.x,e.y,e.z,0,u.x,u.y,u.z,-R,z.x,z.y,z.z,0,0,0,0,1);globe.matrixWorldNeedsUpdate=true
    // Light
    const space=smoothstep(high,250,1600),p=playing&&mode==='flight'?playing.p:null
    let up=.72,round=3.5,day=1
    if(p&&space<1){const clock=p.clock(playing.t);if(clock!==null){const [lon,lat]=place(c),[a,b]=sunAt(clock+(p.f.gmt?lon*4:0),lat);day=smoothstep(a,-.2,.03);up=Math.max(a,.09);round=b;if(day<.5){up=.6;round=b+Math.PI}}}
    day=lerp(day,1,space);up=lerp(up,.95,space)
    // The evening of 6 May 1937, a quarter past seven
    if(p&&p.fire!==null){const late=smoothstep(playing.t,p.fire-30000,p.fire-8000)*(1-space);up=lerp(up,.13,late);round=lerp(round,4.6,late);day=lerp(day,1,late)}
    const sun=U.sun.value.set(Math.cos(up)*Math.sin(round),Math.sin(up),-Math.cos(up)*Math.cos(round))
    U.day.value=day
    const dusk=day*(1-smoothstep(up,.1,.5))
    U.sky.value.setRGB(...[[.75,.84,.92],[.96,.72,.5],[.075,.10,.18]].reduce((s,q,i)=>s.map((v,j)=>v+q[j]*[day-dusk,dusk,1-day][i]),[0,0,0]),T.LinearSRGBColorSpace)
    U.near.value.setRGB(...[[.62,.74,.85],[.74,.60,.52],[.05,.075,.14]].reduce((s,q,i)=>s.map((v,j)=>v+q[j]*[day-dusk,dusk,1-day][i]),[0,0,0]),T.LinearSRGBColorSpace)
    U.haze.value=lerp(Math.max(scale*5.5,high*9),1e5,space)
    const S=ground.sky.material.uniforms;S.back.value.copy(camera.matrixWorld).setPosition(0,0,0).multiply(camera.projectionMatrixInverse);S.dip.value=horizon;S.thin.value=smoothstep(high,60,900)
    lamp.position.copy(sun).multiplyScalar(1000).add(F);lamp.target.position.copy(F);lamp.target.updateMatrixWorld()
    lamp.intensity=lerp(2.2,4.2,day);lamp.color.set(day<.5?'#a9c0ff':dusk>.5?'#ffc58e':'#fff3de');fill.intensity=lerp(3,3,day);fill.color.set(day<.5?'#8ea6d8':'#dcecff')
    // Clouds, sized for the distance of this flight
    const flying=p&&view!=='map'
    ground.veil.visible=show.clouds&&!!flying&&space<.5
    U.cloudy.value=ground.veil.visible?1-space:0
    U.ice.value=(p?.f||chosen)?.ice?1:0
    if(p)U.clouds.value=R/(p.least*.62),U.cloudHigh.value=Math.max(2.2,Math.min(base.h*.45,scale*.07))
    // Ship
    U.shipSize.value.set(0,1)
    if(ship&&p){
      const {t}=playing,s=p.along(t),reach=p.reach(t),at=p.at(s),h=height(p,t),[E1,U1,Z1]=frame(at),b=bearing(p,t,'ship')
      const fwd=E1.clone().multiplyScalar(Math.sin(b)).addScaledVector(Z1,-Math.cos(b)),climb=soft((height(p,Math.min(p.total,t+250))-height(p,Math.max(0,t-250)))/reach*1.6,.2)
      const nose=fwd.clone().multiplyScalar(Math.cos(climb)).addScaledVector(U1,Math.sin(climb)),top=new V().crossVectors(new V().crossVectors(nose,U1),nose).normalize(),side=new V().crossVectors(nose,top)
      let size=reach*LONG
      if(view==='map')size=Math.max(size,d*.045)
      const {ship:turns,step}=course(p),bank=soft((read(turns,(t+300)/step)-read(turns,(t-300)/step))*.52,.16);top.applyAxisAngle(nose,bank);side.applyAxisAngle(nose,bank)
      ship.group.matrix.makeBasis(nose,top,side).scale(new V().setScalar(size/ship.length)).setPosition(U1.clone().multiplyScalar(R+h))
      let sunk=null
      if(fire){
        const s=(t-p.fire)/1000/CALM,k=size/ship.length,low=read(course(p).low,t/course(p).step),flat=new T.Matrix4().makeBasis(fwd,U1,new V().crossVectors(fwd,U1)).scale(new V().setScalar(k)).setPosition(U1.clone().multiplyScalar(R+low))
        if(s>0){const q=pose(s);sunk=q.high*k;ship.group.matrix.copy(flat).multiply(new T.Matrix4().makeTranslation(0,q.high*lerp(1,.55,smoothstep(s,31,40)),0)).multiply(new T.Matrix4().makeRotationZ(q.pitch)).multiply(new T.Matrix4().makeRotationX(q.roll))}
        fire.settle(s);fire.show(s,flat.premultiply(globe.matrix),k,camera.quaternion)
      }
      ship.group.matrixWorldNeedsUpdate=true
      ship.group.visible=!w.cabin
      const alt=sunk??h-ground.height(at),x=new V(...at).multiplyScalar(R).applyMatrix4(globe.matrix),off=Math.min(1.1,1/Math.tan(up))*alt
      const lh=wrap(b);U.ship.value.set(x.x-Math.sin(round)*off,x.z+Math.cos(round)*off,Math.sin(lh),-Math.cos(lh))
      U.shipSize.value.set(size/2,size/2*(ship.box.max.y*2/ship.length))
    }else if(ship)ship.group.visible=false
    if(fire&&!p)fire.air.visible=false
    for(const b of berths)b.mesh.visible=!!p&&view!=='map'&&Math.abs(p.along(playing.t)-b.s)<1200&&playing.t>=b.from-20000&&playing.t<=b.to+20000
    // Lines
    all.visible=mode==='all'
    for(const l of all.children)l.material.linewidth=over===l.userData.f?4.5:2.4,l.material.opacity=over&&over!==l.userData.f?.4:.9
    if(way){
      way.whole.visible=mode!=='all'&&(show.line||mode==='route')&&!w.cabin&&!(p&&p.fire!==null&&mode!=='route'&&view!=='map'&&playing.t>p.fire-6000);way.flown.visible=way.whole.visible
      const i=mode==='route'||!p?PARTS:Math.max(0,Math.floor(playing.t/p.total*PARTS))
      way.flown.geometry.instanceCount=i;way.tip.visible=way.whole.visible&&i<PARTS
      if(way.tip.visible){
        const {t}=playing,s=p.along(t),low=way.heights[i],a=new V(...way.points[i]).multiplyScalar(R+low),b=new V(...p.at(s)).multiplyScalar(R+lerp(low,height(p,t),clamp((s-p.along(i/PARTS*p.total))/(p.reach(t)*.0025),0,1))).sub(a)
        way.tip.matrix.set(b.x,0,0,a.x,b.y,0,0,a.y,b.z,0,0,a.z,0,0,0,1);way.tip.matrixWorldNeedsUpdate=true
      }
    }
    // The relief: at the ship, below the eye and along the view
    const px=2*Math.tan(camera.fov/2*rad)/Math.max(1,H*sharp),points=[]
    const add=(g,least=0)=>{const n=g.clone().add(new V(0,R,0)).normalize(),q=[0,1,2].map(i=>e.getComponent(i)*n.x+u.getComponent(i)*n.y+z.getComponent(i)*n.z),l=n.clone().multiplyScalar(R);l.y-=R;points.push([q,Math.max(least,eye.distanceTo(l)*px)])}
    if(space<1){
      add(new V())
      const dirNear=flat.clone(),right=new V(-dirNear.z,0,dirNear.x)
      for(const [a,b] of [[.35,0],[.3,.4],[.3,-.4],[-.45,0],[-.35,.35],[-.35,-.35],[1,0],[1,.7],[1,-.7],[2.2,0],[2.2,1.3],[2.2,-1.3],[4.5,0]])add(dirNear.clone().multiplyScalar(a*scale).addScaledVector(right,b*scale))
      if(p&&playing.going)points.splice(3,0,[p.at(p.along(Math.min(p.total,playing.t+4000))),scale*px])
    }
    if(now-asking>160||!playing?.going){asking=now;ground.tiles(points)}
  }
  let asking=0

  /* Names */
  const spotOf=(d,h=0)=>{const v=new V(...d).multiplyScalar(R+h).applyMatrix4(globe.matrix),away=camera.position.distanceTo(v),n=new V(...d).multiplyScalar(1).transformDirection(globe.matrix);if(camera.position.clone().sub(v).dot(n)<0)return null;v.project(camera);return v.z<1?[(v.x+1)/2*W,(1-v.y)/2*H,away]:null}
  function names(){
    const de=language()==='de'?1:0,taken=[]
    pen.setTransform(paper.width/W,0,0,paper.height/H,0,0);pen.clearRect(0,0,W,H);hits=[]
    const room=(x,y,w,h)=>{const b=[x,y,x+w,y+h];if(x<4||y<4||b[2]>W-4||b[3]>H-4||taken.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1]))return false;taken.push(b);return true}
    const write=(text,x,y,colour,size,bold=600)=>{pen.font=`${bold} ${size}px Inter,system-ui,sans-serif`;pen.lineWidth=3.5;pen.lineJoin='round';pen.strokeStyle='#0a1018cc';pen.strokeText(text,x,y);pen.fillStyle=colour;pen.fillText(text,x,y)}
    const dot=(x,y,r,colour)=>{pen.beginPath();pen.arc(x,y,r,0,7);pen.fillStyle=colour;pen.fill();pen.lineWidth=1.5;pen.strokeStyle='#0a1018aa';pen.stroke()}
    pen.textBaseline='middle'
    if(mode==='all'){
      for(const f of [...over?[over]:[],...flights.filter(f=>f!==over)]){
        const p=planOf(f);let done=false
        for(const k of [0,.1,.3,.45,.6,.75,1]){const at=spotOf(p.at(p.long*k),18);if(at)hits.push([at[0],at[1],f])}
        for(let k=0;k<=1;k+=.06){const at=spotOf(p.at(p.long*k),18);if(at)hits.push([at[0],at[1],f])}
        for(const k of [.5,.62,.4,.3,.75,.85,.15,.95]){
          if(done||!show.names&&f!==over)break
          const at=spotOf(p.at(p.long*k),18);if(!at)continue
          pen.font='600 13px Inter,system-ui,sans-serif'
          const w=pen.measureText(f.n[de]).width
          if(room(at[0]+9,at[1]-9,w,18)){dot(at[0],at[1],3.6,f.colour);write(f.n[de],at[0]+9,at[1],f===over?'#fff':'#e9eef4',13);hits.push([at[0]+w/2,at[1],f,w/2+8]);done=true}
        }
      }
      return
    }
    const f=playing&&mode==='flight'?playing.f:chosen
    if(!f||!show.names)return
    const p=planOf(f),t=mode==='flight'?playing.t:0,now=p.captions.findLast(c=>t>=c.start),seen=new Set()
    for(const c of [...now?[now]:[],...p.captions]){
      const name=c.name[de];if(seen.has(name))continue
      const d=p.at(c.at),at=spotOf(d,ground.height(d));if(!at||mode==='flight'&&view!=='map'&&at[2]>U.haze.value*1.1)continue
      seen.add(name)
      const near=mode==='flight'&&c===now,size=near?15:13;pen.font=`600 ${size}px Inter,system-ui,sans-serif`
      const w=pen.measureText(name).width
      if(!room(at[0]+9,at[1]-10,w,20))continue
      dot(at[0],at[1],near?5:4,near?'#fff':f.colour);write(name,at[0]+10,at[1],near?'#fff':'#e9eef4',size)
      if(mode==='route')hits.push([at[0],at[1],f,30,c])
    }
  }

  function size(){
    W=host.clientWidth||1;H=host.clientHeight||1
    const d=still?1:Math.min(devicePixelRatio||1,fine?1.6:1.5)*sharp
    renderer.setPixelRatio(d);renderer.setSize(W,H,false);camera.aspect=W/H
    const q=Math.min(2,devicePixelRatio||1);paper.width=Math.round(W*q);paper.height=Math.round(H*q)
    for(const l of [...all.children,...way?[way.whole,way.flown,way.tip]:[]])l.material.resolution.set(W,H)
    dirty=true
  }
  function draw(now=performance.now()){look(now);renderer.render(scene,camera);names()}
  let ticking=0,last=0,slow=0,quick=0
  function loop(now){
    ticking=requestAnimationFrame(loop)
    if(document.hidden||!W)return
    const past=Math.min(100,now-last);last=now
    let moving=!!from
    if(playing&&mode==='flight'){
      // The flight starts, halts and changes its pace softly.
      const goal=playing.going?playing.pace:0
      playing.speed+=(goal-playing.speed)*(1-Math.exp(-past/170))
      if(!goal&&playing.speed<.01)playing.speed=0
      if(playing.speed){
        playing.t=Math.min(playing.p.total,playing.t+past*playing.speed*CALM);moving=true
        if(playing.t>=playing.p.total){playing.going=false;playing.speed=0}
        for(const w of ship?.props||[])w.rotation.x+=past*.02*Math.min(1,playing.speed)
        changed(playing)
      }
    }else if(mode==='all'&&spin&&!calm){state.lon-=past*.0022;moving=true}
    if(!moving&&!dirty)return
    // Fewer dots where the device is too slow. This empties the picture, so it comes before the drawing.
    if(moving&&past<99){past>42?slow++:quick++;if(slow+quick>50){if(slow>32&&sharp>.5){sharp*=.78;size()}slow=quick=0}}
    dirty=false;draw(now)
  }
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  let spin=true
  const move=time=>{if(base&&time&&!calm)from={...base,d:base.cabin?base.d*8:base.d*hand.zoom,yaw:base.yaw+hand.yaw,pitch:clamp(base.pitch+hand.pitch,.03,Math.PI/2),time},since=performance.now();else from=null;Object.assign(hand,{yaw:0,pitch:0,zoom:1});dirty=true}

  /* Hands */
  const fingers=new Map();let dragged=0,pinch=0
  canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);dragged=0;pinch=0;spin=false})
  const nearest=(x,y,reach)=>{const b=host.getBoundingClientRect();x-=b.left;y-=b.top;let best=null,far=reach;for(const h of hits){const d=Math.hypot(Math.max(0,Math.abs(x-h[0])-(h[3]||0)),y-h[1]);if(d<far){far=d;best=h}}return best}
  canvas.addEventListener('pointermove',e=>{
    const was=fingers.get(e.pointerId)
    if(!was){if(mode==='all'){const h=nearest(e.clientX,e.clientY,16)?.[2]||null;canvas.style.cursor=h?'pointer':'';if(h!==over){over=h;dirty=true}}return}
    const dx=e.clientX-was[0],dy=e.clientY-was[1];fingers.set(e.pointerId,[e.clientX,e.clientY]);dragged+=Math.abs(dx)+Math.abs(dy)
    if(fingers.size===2){const [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)zoom(d/pinch);pinch=d;return}
    if(globeLike()){const k=.36*Math.min(1,hand.zoom*1.1)*500/Math.max(300,H);state.lon-=dx*k/Math.max(.3,Math.cos(state.lat*rad));state.lat=clamp(state.lat+dy*k,-80,85)}
    else{hand.yaw+=dx*.006;hand.pitch+=dy*.005;if(!base?.cabin)hand.pitch=clamp(hand.pitch,.03-base.pitch,Math.PI/2-base.pitch)}
    dirty=true
  })
  for(const kind of ['pointerup','pointercancel'])canvas.addEventListener(kind,e=>{const one=fingers.size===1;fingers.delete(e.pointerId);if(kind==='pointerup'&&one&&dragged<6){const h=nearest(e.clientX,e.clientY,22);if(h)pick(h[2])}})
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))},{passive:false})
  canvas.addEventListener('keydown',e=>{
    const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key]
    if(k){spin=false;if(globeLike()){state.lon+=k[0]*6;state.lat=clamp(state.lat+k[1]*6,-80,85)}else{hand.yaw+=k[0]*.12;hand.pitch+=k[1]*.08}}
    else if('+='.includes(e.key))zoom(1.2)
    else if(e.key==='-')zoom(1/1.2)
    else return
    e.preventDefault();e.stopPropagation();dirty=true
  })
  function zoom(by){spin=false;hand.zoom=clamp(hand.zoom/by,globeLike()?.12:.3,globeLike()?1.6:8);dirty=true}

  const watch=new ResizeObserver(()=>{size();if(still)draw()});watch.observe(host);size()
  if(!still)ticking=requestAnimationFrame(loop)
  const api={
    canvas,renderer,state,hand,setFlights,colours,
    setShow(s){show={...s};redraw()},
    /** Shows all ways or the whole way of one flight. */
    view(next,f=null){
      const was=mode;if(playing)playing.going=false
      mode=next;chosen=f;over=null
      if(next==='route'){lay(f);board('')}
      if(next==='all'){lay(null);board('');spin=was!=='all'?false:spin;if(f)[state.lon,state.lat]=place(planOf(f).at(0))}
      move(was===next&&next==='all'?0:1500)
    },
    play(f,at=0,going=true){
      const p=planOf(f),first=mode!=='flight'||playing?.f!==f
      playing={f,p,t:clamp(at,0,p.total),going,pace:playing?.pace||1,speed:0}
      mode='flight';chosen=f;board(f.ship);lay(f);if(first||!berths.length)moor(f);move(first?1700:0);changed(playing)
    },
    pause(off=!!playing?.going){if(!playing)return;if(!off&&playing.t>=playing.p.total)playing.t=0;playing.going=!off;changed(playing);redraw()},
    seek(t){if(!playing)return;playing.t=clamp(t,0,playing.p.total);if(!playing.going)playing.speed=0;floor=null;changed(playing);redraw()},
    pace(v){if(playing)playing.pace=v},
    camera(name){view=name;move(900)},
    zoom,home:()=>move(600),redraw,
    get mode(){return mode},get playing(){return mode==='flight'?playing:null},get cameraName(){return view},
    place:()=>({state:{...state},t:playing?.t||0,camera:view,hand:{...hand}}),
    /** Looks as the numbers of place() say, without a flight of the camera. */
    face(lon,lat,turned){Object.assign(state,{lon,lat});Object.assign(hand,turned);from=null;spin=false;dirty=true},
    /** Draws one picture at once, for scripts and photos. */
    still(){from=null;draw();return ground.busy},
    dispose(){disposed=true;cancelAnimationFrame(ticking);watch.disconnect();board('');for(const l of all.children.slice())drop(l);lay(null);ground.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();paper.remove()}
  }
  return api
}
