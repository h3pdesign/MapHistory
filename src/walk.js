import './walk.css'

// Walking through a place at eye level, freely or from stop to stop. Nothing here knows what the place is. Where one can stand comes from src/walkGround.js.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI,ease=k=>k*k*(3-2*k)
const keys={ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'fast',ShiftRight:'fast'}

/**
 * canvas: takes the pointer and the keys. camera: is moved in the coordinates of its parent, so a place may itself move, as a ship does.
 * place: {ground: walkable() of src/walkGround.js, start:{at:[x,y,z],to:[x,y,z]}, eye: height of the eyes, pace: metres in a second,
 *   stops:[{at:[x,y,z],look:[x,y,z],seconds}]}. at is a place on the floor.
 * tell: {changed(state), step(running) at each footfall, fade(k) from 0 to 1 while one passes a door, tap(from,way) true if the tap was for something else,
 *   lean(way) turns a way of looking if the head leans}
 * Drag turns the head, a tap on the floor goes there, arrows and W A S D walk, Shift runs; on a touch screen there is a stick.
 */
export function walkControl(canvas,camera,{ground,start,eye=1.66,pace=1.9,stops=[]},tell={}){
  const held=new Set(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  let feet=[...start.at],yaw=0,tip=0,height=0,drag=null,route=null,ride=null,goal=null,playing=false,stop=-1,arrived=false,rest=0,walked=0,foot=0,pushed=[0,0],fade=null,free=0,quick=1,swing=0,on=true
  const facing=(from,to)=>[Math.atan2(from[0]-to[0],from[2]-to[2]),Math.atan2(to[1]-from[1],Math.hypot(to[0]-from[0],to[2]-from[2]))]
  const state=()=>({stop,arrived,playing,walking:!!route}),changed=()=>tell.changed?.(state())
  function put(at,to){const p=ground.nearest(...at,4,2)||at;feet=[...p];height=feet[1];route=ride=null;if(to)[yaw,tip]=facing([feet[0],feet[1]+eye,feet[2]],to)}
  put(start.at,start.to)
  const through=(change)=>{fade={t:0,change}}
  function rideOn(gate,back=false){
    const {path,inside}=ground.links[gate.link],way=gate.up||gate.first?path:[...path].reverse()
    const line=[feet.slice(),...way.slice(1,-1),gate.end.slice()]
    if(inside)return through(()=>{feet=gate.end.slice();height=feet[1];const on=way.at(-1),was=way.at(-2);void on;void was;if(!route&&gate.look)yaw=gate.look})
    const marks=[0];for(let i=1;i<line.length;i++)marks.push(marks[i-1]+Math.hypot(...line[i].map((v,k)=>v-line[i-1][k])))
    ride={line,marks,at:0,long:marks.at(-1),steep:Math.abs(gate.end[1]-feet[1])>1,sign:1};void back
  }
  // Which way a gate leads along its path
  for(const g of ground.gates){const p=ground.links[g.link].path;g.first=Math.hypot(...g.at.map((v,k)=>v-p[0][k]))<Math.hypot(...g.at.map((v,k)=>v-p.at(-1)[k]));g.up=g.first}
  /** One step on the floor; along a wall one slides. */
  function go(dx,dz){
    for(const [a,b] of [[dx,dz],[dx,0],[0,dz]]){
      if(!a&&!b)continue
      const y=ground.height(feet[0]+a,feet[2]+b,feet[1]);if(y!==null){feet=[feet[0]+a,y,feet[2]+b];return Math.hypot(a,b)}
    }
    return 0
  }
  function count(moved,fast){walked+=moved;const n=Math.floor(walked/(fast?1.05:.74));if(n!==foot){foot=n;tell.step?.(fast,feet)}}
  /** Turns the head towards a direction, unless the visitor has just looked around himself. */
  function lookTo(y,t,dt,speed=2.6){if(free>0)return;const k=1-Math.exp(-dt*speed);yaw+=turn(y-yaw)*k;tip+=(t-tip)*k}
  function move(dt){
    const [px,py]=pushed,f=clamp((held.has('forward')-held.has('back'))-py,-1,1),s=clamp((held.has('right')-held.has('left'))+px,-1,1),spin=held.has('turnLeft')-held.has('turnRight')
    if(spin){yaw+=spin*dt*1.6;free=2}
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
    if(wants){
      const speed=pace*(fast?2.1:1)*Math.min(1,Math.hypot(f,s)),left=dt*speed,n=Math.max(1,Math.ceil(left/.1));let moved=0
      // The foot of a ladder, if one walks towards it
      for(const g of ground.gates){
        if(Math.abs(g.at[1]-feet[1])>.6||Math.hypot(g.at[0]-feet[0],g.at[2]-feet[2])>.55)continue
        const p=ground.links[g.link].path,q=g.first?p:[...p].reverse(),d=[q[1][0]-q[0][0],q[1][2]-q[0][2]],e=ground.links[g.link].inside?g.door||d:d,l=Math.hypot(...e)||1
        if((wx*e[0]+wz*e[1])/l>.62){rideOn(g);return true}
      }
      for(let i=0;i<n;i++)moved+=go(wx*left/n,wz*left/n)
      count(moved,fast);return true
    }
    if(route){
      const next=route[0]
      if(next.link!==undefined){const g=ground.gates.find(g=>g.link===next.link&&Math.hypot(...g.end.map((v,k)=>v-next.to[k]))<.7);route.shift();if(g)rideOn(g);else feet=next.to.slice();if(!route.length)arrive();return true}
      let left=dt*pace*quick
      while(left>0&&route?.length&&route[0].link===undefined){
        const to=route[0].to,far=Math.hypot(to[0]-feet[0],to[2]-feet[2])
        if(far<=left){feet=to.slice();left-=far;count(far,quick>1.5);route.shift();if(!route.length)arrive();continue}
        const d=[(to[0]-feet[0])/far,(to[2]-feet[2])/far];if(stop<0||far>1.2||route.length>1)lookTo(Math.atan2(-d[0],-d[1]),-.07,dt)
        const x=feet[0]+d[0]*left,z=feet[2]+d[1]*left,y=ground.height(x,z,feet[1]);feet=[x,y??feet[1]+(to[1]-feet[1])*Math.min(1,left/far),z];count(left,quick>1.5);left=0
      }
      return true
    }
    if(goal&&arrived&&stops[stop]){const [y,t]=facing([feet[0],feet[1]+eye,feet[2]],stops[stop].look);lookTo(y,t,dt,1.9);const near=Math.abs(turn(y-yaw))+Math.abs(t-tip)<.004;if(near&&free<=0&&!playing)goal=null;return !near||playing}
    return !!spin
  }
  function arrive(){route=null;if(goal==='stop'){arrived=true;rest=stops[stop].seconds||12;free=0;changed()}else goal=null}
  function walkTo(to){
    const way=ground.way(feet,to);if(!way||way.length<2&&!goal)return false
    route=way.slice(1).map(w=>({...w}));if(!route.length)return arrive(),true
    let long=0;way.forEach((w,i)=>{if(i)long+=Math.hypot(...w.to.map((v,k)=>v-way[i-1].to[k]))})
    quick=clamp(long/(pace*(goal==='stop'?17:9)),1,goal==='stop'?4.2:3);free=0;ride=null;return true
  }
  const control={
    /** Moves on by dt seconds; true while the picture changes. */
    update(dt){
      dt=Math.min(.07,dt);free=Math.max(0,free-dt)
      if(fade){const was=fade.t;fade.t+=dt/.32;if(was<1&&fade.t>=1)fade.change();tell.fade?.(fade.t<1?ease(fade.t):Math.max(0,1-ease(Math.min(1,(fade.t-1.25)/1))));if(fade.t>=2.25){tell.fade?.(0);fade=null}}
      let busy=!!fade;if(!fade||fade.t>=1)busy=(on&&move(dt))||busy
      if(playing&&arrived&&(rest-=dt)<=0&&free<=0){if(stop<stops.length-1)control.go(stop+1,true);else{playing=false;changed()}busy=true}
      const rise=feet[1]-height;height+=Math.abs(rise)<.003||calm?rise:rise*(1-Math.exp(-dt*(ride?30:10)))
      // The head sways a little with each pair of steps.
      const sway=calm?0:Math.sin(walked/.74*Math.PI);swing+=((busy&&walked!==swing.walked?1:0)-swing)*Math.min(1,dt*5)
      camera.position.set(feet[0],height+eye+(calm?0:.014*Math.abs(sway)*(route||held.size||pushed[0]||pushed[1]?1:0)),feet[2])
      camera.rotation.set(tip,yaw,0,'YXZ');camera.updateMatrix()
      return busy||Math.abs(rise)>.003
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
    pause(){playing=false;route=null;changed()},
    /** Ends the tour, and the visitor walks where he likes. */
    leave(){playing=false;stop=-1;arrived=false;goal=route=null;changed()},
    walkTo(to){goal=null;stop=-1;arrived=false;playing=false;const ok=walkTo(to);changed();return ok},
    put,reset(){control.leave();put(start.at,start.to)},
    /** Seconds the tour still stays at this stop, for a voice that reads longer. */
    stay(seconds){rest=Math.max(rest,seconds)},
    get state(){return state()},get feet(){return feet},get yaw(){return yaw},get tip(){return tip},get moving(){return !!route||!!ride||held.size>0||pushed.some(Boolean)},
    set enabled(v){on=v;held.clear();pushed=[0,0]},
    dispose(){for(const [target,name,f] of list)target.removeEventListener(name,f);stick.remove()}
  }
  // ---- Pointer, keys and the stick
  const wake=()=>tell.wake?.()
  const down=e=>{if(!on||drag||e.button>0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,when:e.timeStamp,far:0};canvas.setPointerCapture?.(e.pointerId);canvas.focus({preventScroll:true})}
  const slide=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const k=camera.fov*Math.PI/180/canvas.clientHeight*(e.pointerType==='touch'?1.5:1.15);yaw+=(e.clientX-drag.x)*k;tip=clamp(tip+(e.clientY-drag.y)*k,-1.4,1.4)
    drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0));drag.x=e.clientX;drag.y=e.clientY;if(drag.far>5)free=3.5;wake()
  }
  const up=e=>{
    if(!drag||e.pointerId!==drag.id)return
    const was=drag;drag=null;if(e.type!=='pointerup'||was.far>6||e.timeStamp-was.when>600)return
    // The way the eye looks through the point that was tapped
    const box=canvas.getBoundingClientRect(),h=Math.tan(camera.fov*Math.PI/360),x=((e.clientX-box.left)/box.width*2-1)*h*camera.aspect,y=-((e.clientY-box.top)/box.height*2-1)*h,ct=Math.cos(tip),st=Math.sin(tip),cy=Math.cos(yaw),sy=Math.sin(yaw)
    const v=[x,y*ct+st,y*st-ct],l=Math.hypot(...v),level=[(v[0]*cy+v[2]*sy)/l,v[1]/l,(-v[0]*sy+v[2]*cy)/l],way=tell.lean?.(level)||level,from=[feet[0],height+eye,feet[2]]
    if(tell.tap?.(from,way))return
    const to=ground.meet(from,way);if(to)control.walkTo(to);wake()
  }
  const press=e=>{const k=keys[e.code];if(!on||!k||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select'))return;e.preventDefault();e.stopPropagation();held.add(k);wake()}
  const release=e=>{held.delete(keys[e.code])},blur=()=>held.clear()
  const stick=Object.assign(document.createElement('div'),{className:'walkStick'}),knob=document.createElement('i');stick.append(knob);canvas.parentElement?.append(stick)
  let thumb=null
  const push=e=>{if(e.pointerId!==thumb)return;const b=stick.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r/.72,y=(e.clientY-b.top-r)/r/.72;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}pushed=[x,y];knob.style.transform=`translate(${x*36}%,${y*36}%)`;wake()}
  const grab=e=>{e.preventDefault();thumb=e.pointerId;stick.setPointerCapture(thumb);push(e)},drop=()=>{thumb=null;pushed=[0,0];knob.style.transform=''}
  const view=canvas.closest('dialog')||canvas
  const list=[[canvas,'pointerdown',down],[canvas,'pointermove',slide],[canvas,'pointerup',up],[canvas,'pointercancel',up],[view,'keydown',press],[view,'keyup',release],[window,'blur',blur],[stick,'pointerdown',grab],[stick,'pointermove',push],[stick,'pointerup',drop],[stick,'pointercancel',drop]]
  for(const [target,name,f] of list)target.addEventListener(name,f)
  return control
}
