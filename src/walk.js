import {app} from './app.js'
import './walk.css'

// Walking through a place at eye level, freely or from stop to stop. Nothing here knows what the place is. Where one can stand comes from src/walkGround.js.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,ease=k=>k*k*(3-2*k)
const keys={ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'fast',ShiftRight:'fast'},still={Space:'hop',KeyC:'low'}

/** Whether a click can give the mouse to the picture. The apps show the page in a view that does not. */
export const mouseLook=()=>!app&&!matchMedia('(pointer:coarse)').matches&&'requestPointerLock' in Element.prototype

/**
 * canvas: takes the pointer and the keys. camera: is moved in the coordinates of its parent, so a place may itself move, as a ship does.
 * place: {ground: walkable() of src/walkGround.js, start:{at:[x,y,z],to:[x,y,z]}, eye: height of the eyes, pace: metres in a second,
 *   stops:[{at:[x,y,z],look:[x,y,z],seconds}]}. at is a place on the floor.
 * tell: {changed(state), step(running) at each footfall, fade(k) from 0 to 1 while one passes a door, tap(from,way) true if the tap was for something else,
 *   lean(way) turns a way of looking if the head leans}
 * With a mouse, a click on the picture takes the mouse, which then turns the head as in a game until Escape; a click then goes to the floor ahead. Where the browser
 * does not give the mouse away, and on a touch screen, dragging turns the head and a tap goes to the floor. Arrows and W A S D walk, Shift runs, Space hops, C crouches;
 * on a touch screen there is a stick.
 */
export function walkControl(canvas,camera,{ground,start,eye=1.66,pace=1.9,stops=[]},tell={}){
  const held=new Set(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  let feet=[...start.at],yaw=0,tip=0,height=0,drag=null,route=null,ride=null,goal=null,playing=false,stop=-1,arrived=false,rest=0,walked=0,foot=0,pushed=[0,0],fade=null,free=0,quick=1,on=true
  // How one moves at this moment: speed over the floor and of turning, and how the head follows. hop and dip: [height, speed].
  let vx=0,vz=0,cruise=0,spun=0,bob=0,wide=0,side=0,low=0,hop=[0,0],dip=[0,0]
  const halt=()=>{vx=vz=cruise=spun=0;hop=[0,0]}
  const facing=(from,to)=>[Math.atan2(from[0]-to[0],from[2]-to[2]),Math.atan2(to[1]-from[1],Math.hypot(to[0]-from[0],to[2]-from[2]))]
  const state=()=>({stop,arrived,playing,walking:!!route}),changed=()=>tell.changed?.(state())
  function put(at,to){const p=ground.nearest(...at,4,2)||at;feet=[...p];height=feet[1];route=ride=null;halt();if(to)[yaw,tip]=facing([feet[0],feet[1]+eye,feet[2]],to)}
  put(start.at,start.to)
  const through=(change)=>{fade={t:0,change}}
  function rideOn(gate,back=false){
    const {path,inside}=ground.links[gate.link],way=gate.up||gate.first?path:[...path].reverse()
    const line=[feet.slice(),...way.slice(1,-1),gate.end.slice()]
    if(inside)return through(()=>{feet=gate.end.slice();height=feet[1];halt();if(!route&&gate.look)yaw=gate.look})
    const marks=[0];for(let i=1;i<line.length;i++)marks.push(marks[i-1]+Math.hypot(...line[i].map((v,k)=>v-line[i-1][k])))
    halt();ride={line,marks,at:0,long:marks.at(-1),steep:Math.abs(gate.end[1]-feet[1])>1,sign:1};void back
  }
  // Which way a gate leads along its path
  for(const g of ground.gates){const p=ground.links[g.link].path;g.first=Math.hypot(...g.at.map((v,k)=>v-p[0][k]))<Math.hypot(...g.at.map((v,k)=>v-p.at(-1)[k]));g.up=g.first}
  /** One step on the floor; along a wall one slides. */
  function go(dx,dz){
    const tries=[[dx,dz]];for(const a of [.3,.65])for(const s of [a,-a]){const c=Math.cos(s),q=Math.sin(s);tries.push([(dx*c-dz*q)*c,(dx*q+dz*c)*c])}
    for(const [a,b] of [...tries,[dx,0],[0,dz]]){
      if(!a&&!b)continue
      const y=ground.height(feet[0]+a,feet[2]+b,feet[1]);if(y!==null){feet=[feet[0]+a,y,feet[2]+b];return Math.hypot(a,b)}
    }
    return 0
  }
  // walked counts steps, which grow longer as one runs. A foot falls at each whole number.
  function count(moved,fast){if(hop[0]>0)return;walked+=moved/(fast?1.12:.74);const n=Math.floor(walked);if(n!==foot){foot=n;tell.step?.(fast,feet)}}
  /** Turns the head towards a direction, unless the visitor has just looked around himself. */
  function lookTo(y,t,dt,speed=2.6){if(free>0)return;const k=1-Math.exp(-dt*speed);yaw+=turn(y-yaw)*k;tip+=(t-tip)*k}
  function move(dt){
    const [px,py]=pushed,f=clamp((held.has('forward')-held.has('back'))-py,-1,1),s=clamp((held.has('right')-held.has('left'))+px,-1,1),spin=held.has('turnLeft')-held.has('turnRight')
    spun+=(spin*1.9-spun)*(1-Math.exp(-dt*(calm?60:11)));if(Math.abs(spun)<.01)spun=0;if(spun){yaw+=spun*dt;free=2}
    const wants=Math.hypot(f,s)>.06,fast=held.has('fast')||Math.hypot(px,py)>.97
    if(wants&&route){route=null;goal=null;if(playing){playing=false}changed()}
    let wx=0,wz=0
    if(wants){const c=Math.cos(yaw),q=Math.sin(yaw);wx=s*c-f*q;wz=-s*q-f*c;const l=Math.max(1,Math.hypot(wx,wz));wx/=l;wz/=l}
    if(ride){
      // On a ladder or in a narrow passage: on along its line, or back again
      const i=Math.max(1,ride.marks.findIndex(m=>m>ride.at+1e-6)),a=ride.line[i-1],b=ride.line[i]||a,l=Math.hypot(b[0]-a[0],b[2]-a[2])||1,dir=[(b[0]-a[0])/l,(b[2]-a[2])/l]
      let sign=ride.sign;if(wants){const d=wx*dir[0]+wz*dir[1];if(Math.abs(d)>.25)ride.sign=sign=Math.sign(d)}
      const speed=(ride.steep?1.35:pace*.8)*(route?Math.min(quick,1.7):fast?1.5:1),step=dt*speed
      ride.at+=sign*step;count(step*.8,false)
      if(route)lookTo(facing(a,b)[0],ride.steep&&b[1]>a[1]?.25:-.12,dt)
      const t=clamp(ride.at,0,ride.long),j=Math.max(1,ride.marks.findIndex(m=>m>=t-1e-6)),k=(t-ride.marks[j-1])/Math.max(1e-6,ride.marks[j]-ride.marks[j-1])
      feet=ride.line[j-1].map((v,n)=>v+(ride.line[j][n]-v)*k)
      if(ride.at>=ride.long||ride.at<=0){ride=null;const p=ground.nearest(...feet,1.5,.9);if(p&&ground.height(...[feet[0],feet[2],feet[1]])===null)feet=p}
      return true
    }
    // One gathers speed within a few steps and comes to rest softly; in the air little can be changed.
    const speed=wants?pace*(held.has('low')?.5:fast?2.1:f<-.3?.8:1)*Math.min(1,Math.hypot(f,s)):0
    if(!route){const k=1-Math.exp(-dt*(hop[0]>0?1.5:calm?60:wants?9:12));vx+=(wx*speed-vx)*k;vz+=(wz*speed-vz)*k;if(!wants&&Math.hypot(vx,vz)<.04)vx=vz=0}
    if(wants||!route&&(vx||vz)){
      // The foot of a ladder, if one walks towards it
      if(wants)for(const g of ground.gates){
        if(Math.abs(g.at[1]-feet[1])>.6||Math.hypot(g.at[0]-feet[0],g.at[2]-feet[2])>.55)continue
        const p=ground.links[g.link].path,q=g.first?p:[...p].reverse(),d=[q[1][0]-q[0][0],q[1][2]-q[0][2]],e=ground.links[g.link].inside?g.door||d:d,l=Math.hypot(...e)||1
        if((wx*e[0]+wz*e[1])/l>.62){rideOn(g);return true}
      }
      const left=dt*Math.hypot(vx,vz),n=Math.max(1,Math.ceil(left/.05)),was=feet;let moved=0
      for(let i=0;i<n;i++)moved+=go(vx*dt/n,vz*dt/n)
      // What a wall takes away is lost, so that one does not stick to it.
      if(moved<left*.98){vx=(feet[0]-was[0])/dt;vz=(feet[2]-was[2])/dt}
      count(moved,Math.hypot(vx,vz)>pace*1.4);return true
    }
    if(route){
      const next=route[0]
      if(next.link!==undefined){const g=ground.gates.find(g=>g.link===next.link&&Math.hypot(...g.end.map((v,k)=>v-next.to[k]))<.7);route.shift();if(g)rideOn(g);else feet=next.to.slice();if(!route.length)arrive();return true}
      // The last metre is walked more slowly.
      const last=route.length===1?clamp(Math.hypot(next.to[0]-feet[0],next.to[2]-feet[2])/.8,.3,1):1
      cruise=calm?pace*quick:Math.max(.3,cruise)+(pace*quick*last-cruise)*(1-Math.exp(-dt*6))
      let left=dt*cruise
      while(left>0&&route?.length&&route[0].link===undefined){
        const to=route[0].to,far=Math.hypot(to[0]-feet[0],to[2]-feet[2])
        if(far<=left){feet=to.slice();left-=far;count(far,quick>1.5);route.shift();if(!route.length)arrive();continue}
        const d=[(to[0]-feet[0])/far,(to[2]-feet[2])/far];if(stop<0||far>1.2||route.length>1)lookTo(Math.atan2(-d[0],-d[1]),-.07,dt)
        const x=feet[0]+d[0]*left,z=feet[2]+d[1]*left,y=ground.height(x,z,feet[1]);feet=[x,y??feet[1]+(to[1]-feet[1])*Math.min(1,left/far),z];count(left,quick>1.5);left=0
      }
      return true
    }
    if(goal&&arrived&&stops[stop]){const [y,t]=facing([feet[0],feet[1]+eye,feet[2]],stops[stop].look);lookTo(y,t,dt,1.9);const near=Math.abs(turn(y-yaw))+Math.abs(t-tip)<.004;if(near&&free<=0&&!playing)goal=null;return !near||playing}
    return !!spun
  }
  function arrive(){route=null;halt();if(goal==='stop'){arrived=true;rest=stops[stop].seconds||12;free=0;changed()}else goal=null}
  function walkTo(to){
    const way=ground.way(feet,to);if(!way||way.length<2&&!goal)return false
    route=way.slice(1).map(w=>({...w}));if(!route.length)return arrive(),true
    let long=0;way.forEach((w,i)=>{if(i)long+=Math.hypot(...w.to.map((v,k)=>v-way[i-1].to[k]))})
    quick=clamp(long/(pace*(goal==='stop'?17:9)),1,goal==='stop'?4.2:3);free=0;ride=null;cruise=Math.hypot(vx,vz);vx=vz=0;return true
  }
  const control={
    /** Moves on by dt seconds; true while the picture changes. */
    update(dt){
      dt=Math.min(.07,dt);free=Math.max(0,free-dt)
      if(fade){const was=fade.t;fade.t+=dt/.32;if(was<1&&fade.t>=1)fade.change();tell.fade?.(fade.t<1?ease(fade.t):Math.max(0,1-ease(Math.min(1,(fade.t-1.25)/1))));if(fade.t>=2.25){tell.fade?.(0);fade=null}}
      let busy=!!fade;if(!fade||fade.t>=1)busy=(on&&move(dt))||busy
      if(playing&&arrived&&(rest-=dt)<=0&&free<=0){if(stop<stops.length-1)control.go(stop+1,true);else{playing=false;changed()}busy=true}
      const rise=feet[1]-height;height+=Math.abs(rise)<.003||calm?rise:rise*(1-Math.exp(-dt*(ride?30:10)))
      const near=(from,to,speed)=>{const v=from+(to-from)*(1-Math.exp(-dt*speed));return Math.abs(to-v)<.0005?to:v}
      // A hop, no higher than the ceiling allows, and the knees that give way as one lands.
      if(hop[0]>0||hop[1]>0){
        hop[1]-=9.8*dt;hop[0]+=hop[1]*dt;const most=Math.max(0,ground.room(feet[0],feet[2],feet[1])-eye-.16);if(hop[0]>most){hop[0]=most;hop[1]=Math.min(0,hop[1])}
        if(hop[0]<=0){if(!calm)dip[1]=hop[1]*.3;hop=[0,0];tell.step?.(true,feet)}
      }
      dip[1]+=(-170*dip[0]-22*dip[1])*dt;dip[0]+=dip[1]*dt;if(Math.abs(dip[0])+Math.abs(dip[1])<.002)dip=[0,0]
      low=near(low,on&&held.has('low')?Math.min(.55,eye-.9):0,calm?60:10)
      // The head rises and falls with each step and sways with each pair of them, more as one runs. Who runs sees a little wider.
      const going=ride?pace*.6:route?cruise:Math.hypot(vx,vz),c=Math.cos(yaw),s=Math.sin(yaw),amid=!calm&&!hop[0]
      bob=near(bob,amid?Math.min(1.9,going/pace):0,7);wide=near(wide,!calm&&!route&&going>pace*1.5?1:0,6);side=near(side,calm?0:clamp((vx*c-vz*s)/pace,-1,1),7)
      const sway=Math.sin(walked*Math.PI)*.011*bob,up=(.5-.5*Math.cos(walked*TAU))*.021*bob
      camera.position.set(feet[0]+sway*c,height+eye+up-low+hop[0]+dip[0],feet[2]-sway*s)
      const roll=-.009*side-sway*.16;control.roll=roll
      camera.rotation.set(tip,yaw,roll,'YXZ');camera.updateMatrix()
      const zoom=1-.07*wide;if(Math.abs(camera.zoom-zoom)>.0004||zoom===1&&camera.zoom!==1){camera.zoom=zoom;camera.updateProjectionMatrix()}
      return busy||Math.abs(rise)>.003||!!(hop[0]||hop[1]||dip[0]||dip[1]||bob||wide||side)||low!==0&&low!==Math.min(.55,eye-.9)
    },
    /** Walks to a stop; at once if there is no way on foot. play: goes on from stop to stop. */
    go(i,play=playing){
      if(!stops[i])return
      stop=i;arrived=false;goal='stop';playing=play;route=null
      if(!walkTo(stops[i].at))through(()=>{put(stops[i].at,stops[i].look);goal='stop';arrive()})
      changed()
    },
    /** Goes to a stop without the way there. */
    jump(i){if(!stops[i])return;stop=i;goal='stop';put(stops[i].at,stops[i].look);arrive()},
    play(){playing=true;if(stop<0||stop===stops.length-1&&arrived)control.go(0,true);else if(arrived){goal='stop';rest=stops[stop].seconds||12;changed()}else control.go(stop,true)},
    pause(){playing=false;route=null;halt();changed()},
    /** Ends the tour, and the visitor walks where he likes. */
    leave(){playing=false;stop=-1;arrived=false;goal=route=null;halt();changed()},
    walkTo(to){goal=null;stop=-1;arrived=false;playing=false;const ok=walkTo(to);changed();return ok},
    put,
    /** Stands at a place on the floor and looks in a direction, as yaw and tip tell it. */
    face(at,way,up){control.leave();put(at);yaw=way;tip=clamp(up,-1.45,1.45);free=3.5;wake()},
    reset(){control.leave();put(start.at,start.to)},
    /** Seconds the tour still stays at this stop, for a voice that reads longer. */
    stay(seconds){rest=Math.max(rest,seconds)},
    get state(){return state()},get feet(){return feet},get yaw(){return yaw},get tip(){return tip},get moving(){return !!route||!!ride||held.size>0||pushed.some(Boolean)||!!(vx||vz)},
    /** How far the head leans to the side. */
    roll:0,
    set enabled(v){on=v;held.clear();pushed=[0,0];halt();if(!v)letGo()},
    dispose(){letGo();for(const a of list)a[0].removeEventListener(...a.slice(1));gone.abort();stick.remove();aim.remove();view.classList.remove('mouseWalk')}
  }
  // ---- Pointer, keys and the stick
  const wake=()=>tell.wake?.()
  const view=canvas.closest('dialog')||canvas,aim=Object.assign(document.createElement('div'),{className:'walkAim'});canvas.parentElement?.append(aim)
  // The mouse belongs to the picture until Escape. ours: it does now; refused: this browser never gives it, as in the apps.
  let ours=false,refused=app||!canvas.requestPointerLock,had=false,freed=-1e9
  const letGo=()=>{if(document.pointerLockElement===canvas)document.exitPointerLock()}
  const taken=()=>{
    const now=document.pointerLockElement===canvas;if(now===ours)return
    ours=now;view.classList.toggle('mouseWalk',ours);drag=null;if(ours)had=true;else{freed=performance.now();held.clear()}
    tell.mouse?.(ours);wake()
  }
  /** Asks for the mouse. Where it is never given, the click goes to the floor instead. */
  function take(otherwise){
    const no=()=>{if(!had&&!refused){refused=true;otherwise()}}
    try{const asked=canvas.requestPointerLock();if(asked?.catch)asked.catch(no);else document.addEventListener('pointerlockerror',no,{once:true,signal:gone.signal})}catch{no()}
  }
  const gone=new AbortController()
  // Some browsers hand on the Escape that frees the mouse; it must not close the page too.
  const keep=e=>{if((e.type==='cancel'||e.key==='Escape')&&(ours||performance.now()-freed<400)){e.preventDefault();e.stopImmediatePropagation();letGo()}}
  const look=e=>{
    if(!ours||!on)return
    // Some browsers report a wild leap now and then.
    if(Math.abs(e.movementX)>400||Math.abs(e.movementY)>400)return
    yaw-=e.movementX*.0021;tip=clamp(tip-e.movementY*.0021,-1.45,1.45);free=3.5;wake()
  }
  const down=e=>{if(!on||drag||e.button>0)return;if(ours)return ahead();drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,when:e.timeStamp,far:0};canvas.setPointerCapture?.(e.pointerId);canvas.focus({preventScroll:true})}
  const slide=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const k=camera.fov*Math.PI/180/canvas.clientHeight*(e.pointerType==='touch'?1.5:1.15);yaw+=(e.clientX-drag.x)*k;tip=clamp(tip+(e.clientY-drag.y)*k,-1.4,1.4)
    drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));drag.x=e.clientX;drag.y=e.clientY;if(drag.far>5)free=3.5;wake()
  }
  const up=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const was=drag;drag=null;if(e.type!=='pointerup'||was.far>6||e.timeStamp-was.when>600)return
    const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*2-1,y=1-(e.clientY-box.top)/box.height*2
    if(e.pointerType==='mouse'&&!refused)take(()=>tapped(x,y));else tapped(x,y)
  }
  const ahead=()=>tapped(0,0)
  /** Goes to the floor that the eye sees through a point of the picture, each from -1 to 1. */
  function tapped(across,above){
    const h=Math.tan(camera.fov*Math.PI/360)/camera.zoom,x=across*h*camera.aspect,y=above*h,ct=Math.cos(tip),st=Math.sin(tip),cy=Math.cos(yaw),sy=Math.sin(yaw)
    const v=[x,y*ct+st,y*st-ct],l=Math.hypot(...v),level=[(v[0]*cy+v[2]*sy)/l,v[1]/l,(-v[0]*sy+v[2]*cy)/l],way=tell.lean?.(level)||level,from=[feet[0],height+eye,feet[2]]
    if(tell.tap?.(from,way))return
    const to=ground.meet(from,way);if(to)control.walkTo(to);wake()
  }
  const press=e=>{
    // Space and C belong to the walk only while the picture has the keys, not a button.
    const own=e.target===canvas&&still[e.code],k=keys[e.code]||own;if(own==='hop'&&on&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!ride&&!route&&!fade&&hop[0]===0)hop=[0,2.7]
    if(!on||!k||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select'))return;e.preventDefault();e.stopPropagation();held.add(k);wake()}
  const release=e=>{held.delete(keys[e.code]||still[e.code])},blur=()=>held.clear()
  const stick=Object.assign(document.createElement('div'),{className:'walkStick'}),knob=document.createElement('i');stick.append(knob);canvas.parentElement?.append(stick)
  let thumb=null
  const push=e=>{if(e.pointerId!==thumb)return;const b=stick.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r/.72,y=(e.clientY-b.top-r)/r/.72;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}pushed=[x,y];knob.style.transform=`translate(${x*36}%,${y*36}%)`;wake()}
  const grab=e=>{e.preventDefault();thumb=e.pointerId;stick.setPointerCapture(thumb);push(e)},drop=()=>{thumb=null;pushed=[0,0];knob.style.transform=''}
  const list=[[document,'pointerlockchange',taken],[document,'mousemove',look],[view,'cancel',keep,true],[view,'keydown',keep,true],[canvas,'pointerdown',down],[canvas,'pointermove',slide],[canvas,'pointerup',up],[canvas,'pointercancel',up],[view,'keydown',press],[view,'keyup',release],[window,'blur',blur],[stick,'pointerdown',grab],[stick,'pointermove',push],[stick,'pointerup',drop],[stick,'pointercancel',drop]]
  for(const a of list)a[0].addEventListener(...a.slice(1))
  return control
}
