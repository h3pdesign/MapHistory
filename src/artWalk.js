import * as T from 'three'

const EYE=1.65,PACE=2.7
/**
 * Walking through a model at eye level. walk is {start:{at:[x,z],to:[x,y,z]},height(x,z)}: height gives the ground, or null where nobody can stand.
 * Drag turns the head, a tap on the ground goes there, arrows and W A S D walk. step(now) moves on and tells whether to draw again.
 */
export function walker(canvas,camera,walk,request){
  const held=new Set(),way=new T.Vector3(),euler=new T.Euler(0,0,0,'YXZ'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
  let on=false,yaw=0,tip=0,feet=0,last=0,drag=null,goal=null
  const p=camera.position,ground=(x,z)=>walk.height(x,z)
  // A step may be as high as two of the stairs; everything steeper is a wall or an edge.
  const free=(x,z,h=feet)=>{const y=ground(x,z);return y!==null&&Math.abs(y-h)<.55?y:null}
  function look(){camera.quaternion.setFromEuler(euler.set(tip,yaw,0))}
  function reset(){
    const {at:[x,z],to}=walk.start
    feet=ground(x,z)??0;p.set(x,feet+EYE,z);yaw=Math.atan2(x-to[0],z-to[2]);tip=Math.atan2(to[1]-p.y,Math.hypot(to[0]-x,to[2]-z));goal=null;held.clear();look();request()
  }
  function go(dx,dz){
    // Along a wall one slides.
    for(const [a,b] of [[dx,dz],[dx,0],[0,dz]]){
      if(!a&&!b)continue
      const y=free(p.x+a,p.z+b);if(y!==null){p.x+=a;p.z+=b;feet=y;return Math.hypot(a,b)}
    }
    return 0
  }
  function step(now){
    const dt=Math.min(.06,(now-last)/1000||.016);last=now
    const f=(held.has('forward')-held.has('back')),s=(held.has('right')-held.has('left')),t=(held.has('turnLeft')-held.has('turnRight'))
    let left=dt*PACE*(held.has('fast')?2.2:1),busy=false
    yaw+=t*dt*1.5
    if(f||s){goal=null;way.set(s,0,-f).normalize().applyAxisAngle(T.Object3D.DEFAULT_UP,yaw);busy=true}
    else if(goal){
      way.set(goal.x-p.x,0,goal.z-p.z);const far=way.length();left=Math.min(far,Math.max(left,dt*goal.pace));way.normalize();busy=true
      if(far<.05)goal=null
    }
    // Short pieces, so that no step jumps over a column.
    if(busy&&(f||s||goal)){let moved=0;const n=Math.ceil(left/.12);for(let i=0;i<n;i++)moved+=go(way.x*left/n,way.z*left/n);if(goal&&moved<left*.2)goal=null}
    const y=feet+EYE,rise=y-p.y;p.y=calm||Math.abs(rise)<.004?y:p.y+rise*Math.min(1,dt*9)
    look();return busy||!!t||p.y!==y
  }
  /** Where the ray meets the ground: {point,far}. */
  function meet(ray){
    const q=new T.Vector3();let before=null
    for(let far=.4;far<90;far+=.12){ray.at(far,q);const y=ground(q.x,q.z);if(y!==null&&q.y<=y&&before!==null&&before>-1.2)return {x:q.x,z:q.z,far};before=y===null?null:q.y-y>0?1:-9}
    return null
  }
  const keys={ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',KeyA:'left',KeyD:'right',ArrowLeft:'turnLeft',ArrowRight:'turnRight',ShiftLeft:'fast',ShiftRight:'fast'}
  const down=e=>{if(!on||!e.isPrimary)return;drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture?.(e.pointerId)}
  const move=e=>{
    if(!on||!drag||!e.isPrimary)return
    const k=camera.fov*Math.PI/180/canvas.clientHeight;yaw+=(e.clientX-drag.x)*k;tip=Math.max(-1.35,Math.min(1.35,tip+(e.clientY-drag.y)*k));drag={x:e.clientX,y:e.clientY};look();request()
  }
  const up=()=>{drag=null}
  const press=e=>{const k=keys[e.code];if(!on||!k||e.ctrlKey||e.metaKey||e.altKey)return;e.preventDefault();e.stopImmediatePropagation();if(!held.size)last=performance.now();held.add(k);request()}
  const release=e=>{held.delete(keys[e.code])},blur=()=>held.clear()
  const list=[['pointerdown',down],['pointermove',move],['pointerup',up],['pointercancel',up],['keydown',press],['keyup',release],['blur',blur]]
  for(const [name,f] of list)canvas.addEventListener(name,f)
  return {step,meet,reset,get on(){return on},
    set(next){on=next;held.clear();goal=drag=null;if(on)reset()},
    walkTo(g){last=performance.now();goal={x:g.x,z:g.z,pace:Math.max(PACE,Math.hypot(g.x-p.x,g.z-p.z)/3)};request()},
    dispose(){for(const [name,f] of list)canvas.removeEventListener(name,f)}}
}
