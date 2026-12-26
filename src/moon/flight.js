import {Vector3 as V,MathUtils,CubicBezierCurve3} from 'three'
import {read,soften} from '../steady.js'

/* The paths of the flights. The Moon has the radius 1 and stands in the middle, its near side toward the Earth at -x.
   Both globes keep their true sizes; the way between them is about seven times shorter than in reality, and heights
   above the ground are larger. */
export const MOON=1737.4,EARTH_R=6371/MOON,GAP=32
export const EARTH=new V(-GAP,0,0)
const {smoothstep,lerp,clamp}=MathUtils,rad=Math.PI/180,Y=new V(0,1,0),X=new V(1,0,0)
export const onMoon=(lon,lat,r=1)=>{const a=lat*rad,b=lon*rad;return new V(-Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)).multiplyScalar(r)}
/** A direction from the middle of the Earth, which is turned by `turn` degrees. */
export const onEarth=(lon,lat,turn=0)=>{const a=lat*rad,b=(lon+turn)*rad;return new V(Math.cos(a)*Math.cos(b),Math.sin(a),-Math.cos(a)*Math.sin(b))}
export const moonPlace=p=>{const u=p.clone().normalize();return [Math.atan2(u.z,-u.x)/rad,Math.asin(clamp(u.y,-1,1))/rad]}
const cross=(a,b)=>new V().crossVectors(a,b).normalize()
const turnAbout=(p,axis,angle)=>p.clone().applyAxisAngle(axis,angle)
const angleTo=(a,b,axis)=>{const x=a.dot(b),y=new V().crossVectors(a,b).dot(axis);return (Math.atan2(y,x)+2*Math.PI)%(2*Math.PI)}
const ease=u=>smoothstep(u,0,1)
const LOW=.24 // height of the parking orbit above the Earth
const names={
  launch:['Launch','Start'],park:['Once around the Earth','Einmal um die Erde'],out:['On the way to the Moon','Unterwegs zum Mond'],orbit:['In orbit around the Moon','In der Mondumlaufbahn'],loop:['Around the far side','Um die Rückseite'],
  descent:['Descent','Abstieg'],surface:['On the Moon','Auf dem Mond'],walk:['On foot','Zu Fuß'],drive:['With the rover','Mit dem Mondauto'],ascent:['Lift-off from the Moon','Start vom Mond'],leave:['Farewell to the Moon','Abschied vom Mond'],
  back:['Back to the Earth','Zurück zur Erde'],entry:['Return through the air','Rückkehr durch die Luft'],down:['Landed','Gelandet'],turns:['In orbit around the Earth','In der Erdumlaufbahn'],arc:['Up into space and down again','Hinauf ins All und wieder herunter'],crash:['Impact','Aufschlag'],end:['The mission goes on','Die Mission geht weiter']
}
/** How a mission flies: loop around the Moon, orbit, landing, crash, straight hit, or around the Earth only. */
export function kindOf(m){
  if(!m.at&&m.orbit)return m.orbit[3]?'earth':'arc'
  if(['zond5','apollo13','artemis2','luna3'].includes(m.id))return 'loop'
  if(['luna2','ranger7'].includes(m.id))return 'hit'
  if(m.g==='crash')return 'crash'
  return m.at?'land':'orbit'
}
/** Highest point of the path beside the Moon, in radii of the Moon from its middle. */
const beside=m=>({artemis2:4.77,luna3:4.6,zond5:2.12,artemis1:3.4}[m.id]||1.24)

/** The lunar leg: the plane of the orbit over the landing site, flown against the Moon's turning, as Apollo did. */
function lunar(m){
  const s=m.at?onMoon(...m.at):null,near=s&&Math.abs(m.at[1])>55?new V(0,-.25,1):new V(0,-1,0)
  const n=s?near.sub(s.clone().multiplyScalar(near.dot(s))).normalize():new V(0,-1,m.id==='artemis1'?.25:0).normalize()
  const enter=cross(X,n),r=beside(m),site=s?angleTo(enter,s,n):0
  return {s,n,enter,r,site,point:(angle,height=r)=>turnAbout(enter,n,angle).multiplyScalar(height)}
}
const bezier=(a,va,la,b,vb,lb)=>new CubicBezierCurve3(a,a.clone().addScaledVector(va,la),b.clone().addScaledVector(vb,-lb),b)

/** With the height of the rocket the launch is seen from near, in true sizes. */
const climb=u=>Math.exp(-12.4*(1-u)**2)-Math.exp(-12.4)*(1-u)
/** The timeline of one mission. at(t) tells where everything is after t seconds of the show, and where to look from. */
export function flight(m,pads,ground=()=>1,tall=0){
  const kind=kindOf(m),pad=pads[m.pad].at,phases=[]
  let total=0
  const phase=(id,seconds,step,extra={})=>{phases.push({id,from:total,to:total+=seconds,name:names[id],step,...extra});return phases.at(-1)}
  // The launch site lies on the side of the Earth from which the path to the Moon opens.
  const first=98-pad[0],a=onEarth(...pad,first)
  const tilt=m.orbit?.[2]||0
  // East at the pad, turned north or south to reach the tilt of the orbit.
  const east=cross(Y,a),north=cross(a,east),az=clamp(tilt?Math.cos(tilt*rad)/Math.cos(pad[1]*rad):1,-1,1)
  const heading=east.clone().multiplyScalar(az).addScaledVector(north,Math.sqrt(1-az*az))
  const plane=cross(a,heading),low=EARTH_R+LOW
  const above=(p,r)=>p.clone().multiplyScalar(r).add(EARTH)
  let last=first
  const turning=[[0,first]]
  const turnAt=t=>{
    for(let i=1;i<turning.length;i++)if(t<turning[i][0]){const [t0,a0]=turning[i-1],[t1,a1]=turning[i];return lerp(a0,a1,(t-t0)/(t1-t0))}
    return turning.at(-1)[1]
  }

  const RISE=.62
  const rise=(u,top=low)=>{if(tall)return above(turnAbout(a,plane,RISE*climb(u)*u*u),EARTH_R+(top-EARTH_R)*climb(u));const w=u**2.6;return above(turnAbout(a,plane,RISE*w),EARTH_R+(top-EARTH_R)*(1-(1-u)**2.2)*smoothstep(u,0,.12)**.4)}
  const ascentCamera=(p,u,far=1.75)=>{
    const up=p.clone().sub(EARTH).normalize(),side=cross(up,plane.clone().negate()),d=tall?tall*3.4*(1-u)+far*climb(u)**.93:lerp(.62,far,ease(u))
    if(tall)return {F:p.clone().addScaledVector(up,tall*.55*(1-smoothstep(u,.1,.6))),up,dir:up.clone().multiplyScalar(lerp(.12,.75,ease(u))).addScaledVector(plane,-1).addScaledVector(side,-.35).normalize(),d}
    return {F:p.clone().addScaledVector(up,d*.12*(1-smoothstep(u,.1,.6))),up,dir:up.clone().multiplyScalar(lerp(.16,.75,ease(u))).addScaledVector(plane,-1).addScaledVector(side,-.35).normalize(),d}
  }
  // Upright at first, then along the path
  const lean=(p,next,u)=>p.clone().add(p.clone().sub(EARTH).normalize().lerp(next.clone().sub(p).normalize(),smoothstep(u,.05,.45)))
  const orbitR=v=>{ // true ellipse of the satellite, lowest where the rocket lets go
    const p=EARTH_R+.05+m.orbit[0]/MOON,q=EARTH_R+.05+m.orbit[1]/MOON,e=(q-p)/(q+p)
    return p*(1+e)/(1+e*Math.cos(v))
  }
  phase('launch',tall?11:7,u=>{
    const p=rise(u,kind==='earth'?orbitR(0):low)
    return {rocket:{p,ahead:lean(p,u<.99?rise(u+.01,kind==='earth'?orbitR(0):low):p.clone().multiplyScalar(2).sub(rise(u-.01,kind==='earth'?orbitR(0):low)),u),u},camera:ascentCamera(p,u)}
  })

  // The way down to the sea or the steppe, seen from the side.
  const comeDown=(seconds,start,tangent)=>{
    const end=onEarth(...m.down,last),from=start.clone().sub(EARTH),r0=from.length(),b=from.clone().normalize()
    const path=u=>{
      const k=1-u,p=b.clone().multiplyScalar(k*k*k).addScaledVector(b,3*k*k*u).addScaledVector(tangent,3*k*k*u*.3).addScaledVector(end,3*k*u*u+u*u*u).normalize()
      return above(p,lerp(r0,EARTH_R,smoothstep(u,0,1)**.8))
    }
    phase('entry',seconds,u=>{
      const v=ease(u)*.55+u*.45,p=path(v),up=p.clone().sub(EARTH).normalize(),next=path(Math.min(1,v+.004)),way=next.clone().sub(path(Math.max(0,v-.004))).normalize()
      return {craft:{p,ahead:way.multiplyScalar(-1).lerp(up,smoothstep(u,.45,.75)).normalize(),only:'capsule',heat:smoothstep(u,.08,.25)*(1-smoothstep(u,.5,.62)),chutes:smoothstep(u,.62,.72)},camera:{F:p,up,dir:up.clone().multiplyScalar(.5).add(cross(end,tangent)).normalize(),d:lerp(1.6,.85,ease(u))}}
    })
    phase('down',2.5,()=>({...phases.at(-2).step(1),floats:true}))
  }

  if(kind==='arc'){
    phases.length=0;total=0
    const end=onEarth(...m.down,first),n=cross(a,end),far=a.angleTo(end),top=m.orbit[1]/MOON*2.4
    const path=u=>above(turnAbout(a,n,far*(u*u*(1.5-.5*u)*.5+u*.5)),EARTH_R+top*Math.max(0,4*u*(1-u))**.9)
    // The first piece in true size, slow and straight up
    const begun=tall?.1:0
    if(tall)phase('launch',7,u=>{
      const v=begun*climb(u),p=path(v),up=p.clone().sub(EARTH).normalize(),k=climb(u)**.93
      return {rocket:{p,ahead:p.clone().add(up.clone().lerp(path(v+.01).sub(path(v)).normalize(),smoothstep(u,.2,1))),u:u*.2},camera:{F:p.clone().addScaledVector(up,lerp(tall*.55,-.05,k)),up,dir:up.clone().multiplyScalar(lerp(.12,.42,k)).add(n.clone().negate()).normalize(),d:tall*3.4*(1-u)+lerp(.62,.72,k)*k}}
    })
    phase('arc',13,u=>{
      const v=tall?begun+(1-begun)*(u*u*.35+u*.65):u<.1?u*u*5+u*.05:u-.045*(1-u)/.9,p=path(v),up=p.clone().sub(EARTH).normalize()
      const camera={F:p.clone().addScaledVector(up,tall?-.05:lerp(.08,-.05,smoothstep(u,.05,.3))),up,dir:up.clone().multiplyScalar(.42).add(n.clone().negate()).normalize(),d:lerp(tall?.72:.62,1.15,smoothstep(u,0,.4))}
      const way=path(Math.min(1,v+.01)).sub(path(Math.max(0,v-.01))).normalize()
      return u<.34?{rocket:{p,ahead:p.clone().add(way),u:tall?.2+u/.34*.75:u/.34*.95},camera}:{craft:{p,ahead:way.clone().lerp(up,smoothstep(u,.34,.5)).normalize(),only:u>.62?'capsule':null,heat:smoothstep(u,.7,.76)*(1-smoothstep(u,.83,.88)),chutes:smoothstep(u,.87,.92)},camera}
    })
    phase('down',2.5,()=>({...phases.find(p=>p.id==='arc').step(1),floats:true}))
  }else if(kind==='earth'){
    const start=turnAbout(a,plane,RISE),turns=Math.min(3,m.orbit[3]),angle=turns*2*Math.PI-(m.down?1.2:0)
    const path=v=>above(turnAbout(start,plane,v),orbitR(v))
    const seconds=turns===1?9:turns*6
    turning.push([total,first],[total+seconds,last=first+turns*23])
    phase('turns',seconds,u=>{
      const v=angle*u,p=path(v),up=p.clone().sub(EARTH).normalize(),w=smoothstep(u,.02,.2)*(m.down?1-smoothstep(u,.86,1):1)
      const wide=plane.clone().multiplyScalar(.55).addScaledVector(turnAbout(start,plane,v*.5+.4),1).normalize()
      return {craft:{p,ahead:path(v+.01).sub(p).normalize()},orbiting:true,camera:{F:p.clone().lerp(EARTH,w),up:up.lerp(plane,w).normalize(),dir:up.clone().multiplyScalar(.75).addScaledVector(plane,-1).lerp(wide,w).normalize(),d:lerp(1.75,12.5,w)}}
    })
    if(m.down){
      const p=path(angle),tangent=path(angle+.01).sub(p).normalize()
      // The Earth has turned on until the landing place lies ahead of the craft.
      const ahead=turnAbout(start,plane,angle+.95),lon=Math.atan2(-ahead.z,ahead.x)/rad
      const target=lon-m.down[0],now=last
      last=target+360*Math.round((now-target)/360)
      turning.at(-1)[1]=last
      comeDown(7,p,tangent)
    }else phase('end',3,()=>phases[1].step(1),{name:names.end})
  }else{
    const L=lunar(m),leaveAt=cross(X,plane),start=turnAbout(a,plane,RISE),round=angleTo(start,leaveAt,plane)
    phase('park',5,u=>{
      const v=round*(u*.85+u*u*.15),p=above(turnAbout(start,plane,v),low),ahead=above(turnAbout(start,plane,v+.01),low),up=p.clone().sub(EARTH).normalize()
      return {rocket:{p,ahead,u:1,coast:u<.85},camera:{F:p.clone().lerp(EARTH,.55*Math.sin(Math.PI*u)),up:up.lerp(Y,.6*Math.sin(Math.PI*u)).normalize(),dir:up.clone().multiplyScalar(.75).addScaledVector(plane,-1).addScaledVector(up,Math.sin(Math.PI*u)).normalize(),d:lerp(1.75,8,Math.sin(Math.PI*u))}}
    })
    const depart=above(leaveAt,low),vd=cross(plane,leaveAt)
    const travel=(id,seconds,curve,look0,look1,extra)=>phase(id,seconds,u=>{
      const v=u*.8+ease(u)*.2,p=curve.getPoint(v),way=curve.getTangent(v),w=smoothstep(u,.03,.3)*(1-smoothstep(u,.62,.92))
      const near=u<.5?look0:look1
      return {craft:{p,ahead:id==='back'?turned(way,p,smoothstep(u,.82,1)):way,...extra?.(u)},burn:id==='out'&&u<.1,camera:{F:p.clone().lerp(new V(-GAP/2,0,0),w*.3),up:near.up.clone().lerp(Y,w).normalize(),dir:near.dir.clone().lerp(new V(.12,.86,.5),w).normalize(),d:lerp(near.d,33,w)}}
    },{curve})
    // The heat shield has to come first in the end.
    const turned=(way,p,k)=>way.clone().multiplyScalar(1-2*k).addScaledVector(p.clone().sub(EARTH).normalize(),Math.sin(Math.PI*k)).normalize()
    const besideEarth=(p,axis)=>{const up=p.clone().sub(EARTH).normalize();return {up,dir:up.clone().multiplyScalar(.75).addScaledVector(axis,-1).normalize(),d:1.75}}
    const follow=(angle,d=2.7)=>{
      const up=L.point(angle,1),v=cross(L.n,up)
      // From farther out, the Moon and the craft stand side by side.
      if(L.r>2)return {F:up.clone().multiplyScalar(L.r*.55),up,dir:up.clone().multiplyScalar(.3).addScaledVector(L.n,-1).addScaledVector(v,-.25).normalize(),d:L.r*2.1}
      return {F:up.clone(),up,dir:up.clone().multiplyScalar(.95).addScaledVector(L.n,-.62).addScaledVector(v,-.3).normalize(),d}
    }
    const track=angle=>({p:L.point(angle),ahead:cross(L.n,L.point(angle))})
    // From one side of the Moon back to the Earth, where the landing place has turned to meet the ship.
    const home=angle=>{
      const p=L.point(angle),v=cross(L.n,p)
      if(!m.down){ // Luna 3 sends its pictures on the way back.
        const q=EARTH.clone().add(new V(2,2.5,-7));travel('back',9,bezier(p,v,9,q,new V(-1,0,0),10),follow(angle),{up:Y.clone(),dir:new V(.3,.4,-1).normalize(),d:9});return
      }
      const spot=onEarth(0,m.down[1],-128),axis=cross(spot,cross(Y,spot)),q=turnAbout(spot,axis,-.75),vq=cross(axis,q)
      last=-128-m.down[0];last+=360*Math.round((first+720-last)/360)
      const begun=total
      travel('back',9,bezier(p,v,9,above(q,low),vq,11),follow(angle),besideEarth(above(q,low),axis),()=>({only:m.g==='sample'?'capsule':m.id==='apollo13'?null:'ship'}))
      turning.push([Math.max(begun-20,14),first],[total,last])
      comeDown(7,above(q,low),vq)
    }
    if(kind==='hit'){
      const s=L.s,v=s.clone().multiplyScalar(-1).addScaledVector(X,.7).normalize()
      travel('out',10,bezier(depart,vd,13,s.clone(),v,7),besideEarth(depart,plane),{up:cross(cross(s,Y),s),dir:s.clone().add(new V(0,.5,0)).normalize(),d:2.2})
      phase('crash',3,()=>({boom:{p:s},camera:{F:s,up:cross(cross(s,Y),s),dir:s.clone().add(new V(0,.5,0)).normalize(),d:2.2}}))
    }else{
      travel('out',9,bezier(depart,vd,14,L.point(0),cross(L.n,L.enter),9),besideEarth(depart,plane),follow(0))
      if(kind==='loop'){
        phase('loop',5,u=>({craft:track(Math.PI*u),camera:follow(Math.PI*u)}))
        home(Math.PI)
      }else if(kind==='orbit'){
        const angle=m.down?3*Math.PI:4*Math.PI
        phase('orbit',m.down?9:12,u=>({craft:track(angle*u),camera:follow(angle*u)}))
        if(m.down)home(angle);else phases.at(-1).name=names.orbit
      }else{
        const DROP=1.45,crash=kind==='crash',begin=(L.site-DROP<.9?2*Math.PI:0)+L.site-DROP,close=m.g==='walk'?.0006:.003
        phase('orbit',Math.max(3,begin*1.15),u=>({craft:track(begin*(u*.7+ease(u)*.3)),camera:follow(begin*(u*.7+ease(u)*.3))}))
        const floor=ground(m.at),lands=begin+DROP
        // Falls quickly at first and hovers over the ground at the end: the way that is left shrinks by the same share each second.
        const fade=(u,k)=>(Math.exp(-k*u)-Math.exp(-k))/(1-Math.exp(-k))
        const falling=u=>L.point(lands-DROP*fade(u,9),floor+(L.r-1)*fade(u,7.6))
        const local=(u,d)=>{const g=follow(lands,d),n=follow(begin);return {F:L.point(lands-DROP*fade(u,9),lerp(1,floor,u)),up:falling(u).normalize(),dir:n.dir.clone().applyAxisAngle(L.n,DROP*(1-fade(u,9))).lerp(g.dir,u).normalize(),d}}
        const zoom=u=>Math.exp(lerp(Math.log(2.7),Math.log(crash?.05:close),smoothstep(u,.05,.95)))
        const T0=total,CREW=m.g==='walk'
        // The mother ship keeps circling, and is back above the site when the crew comes up.
        const stay=4+(m.w||[]).reduce((n,w)=>n+wayTime(w),0),UP=1.5,meet=lands+UP,rounds=Math.max(1,Math.round((8+stay)/9)),speed=(meet-begin+rounds*2*Math.PI)/(8+stay+6)
        const ship=t=>['walk','sample'].includes(m.g)&&m.craft!=='luna16'?track(begin+speed*(t-T0)):null
        phase('descent',8,u=>{
          const p=falling(u),v=cross(L.n,p),up=p.clone().normalize()
          return {craft:{p,ahead:v.clone().negate().lerp(up,smoothstep(u,.35,.8)).normalize(),only:'lander',burn:!crash&&u<.99,stands:u>.6},ship:ship(T0+8*u),dust:crash?0:smoothstep(u,.88,.97)*(1-smoothstep(u,.985,1)),camera:local(u,zoom(u))}
        })
        const S=L.point(lands,floor),stand={p:S,ahead:L.s.clone(),only:'lander',stands:true}
        if(crash){phase('crash',4,()=>({boom:{p:S},camera:local(1,.05)}));return finish()}
        const T1=total
        phase('surface',4,u=>({craft:stand,ship:ship(T1+4*u),parked:!m.w,camera:local(1,close)}))
        for(const w of m.w||[]){
          const T=total,seconds=wayTime(w),path=along(w[2])
          phase(w[0].startsWith('Drive')?'drive':'walk',seconds,u=>{
            const here=path(ease(u)),q=onMoon(...here.at,ground(here.at)),next=onMoon(...here.next,ground(here.next)),k=smoothstep(u,0,.12)*(1-smoothstep(u,.88,1)),c=local(1,close)
            return {craft:stand,ship:ship(T+seconds*u),rover:{p:q,ahead:next,up:q.clone().normalize()},camera:{...c,F:S.clone().lerp(q,k),d:lerp(close,clamp(path.long/MOON*1.1+.0008,close,.0024),k)}}
          },{way:w})
        }
        if(CREW||m.g==='sample'&&m.down){
          const T=total
          phase('ascent',6,u=>{
            const v=u*u*(3-2*u)*.4+u*u*.6,p=L.point(lands+UP*v*v,lerp(floor,L.r,1-(1-v)**1.6)),up=p.clone().normalize(),w=smoothstep(u,.15,.95)
            const c=local(1,close),f=follow(lands+UP*v*v)
            return {craft:{p,ahead:up.clone().lerp(cross(L.n,p),smoothstep(u,.2,.7)).normalize(),only:'ascent',burn:u<.9},base:stand,ship:ship(T+6*u),camera:{F:c.F.clone().lerp(p,smoothstep(u,0,.15)).lerp(f.F,smoothstep(u,.65,1)),up:c.up.lerp(f.up,w).normalize(),dir:c.dir.lerp(f.dir,w).normalize(),d:Math.exp(lerp(Math.log(close),Math.log(2.7),smoothstep(u,0,.8)))}}
          })
          const from=meet,exit=Math.PI*(2*Math.ceil((from+.4-Math.PI)/(2*Math.PI))+1)
          phase('leave',Math.max(2,(exit-from)*1.15),u=>({craft:{...track(from+(exit-from)*u),only:m.craft==='luna16'?'capsule':'ship'},camera:follow(from+(exit-from)*u)}))
          home(exit)
        }
      }
    }
  }
  return finish()

  function finish(){
    const plain=t=>{
      t=clamp(t,0,total-1e-6)
      const p=phases.find(p=>t<p.to)
      return {phase:p,turn:turnAt(t),...p.step((t-p.from)/(p.to-p.from))}
    }
    const smooth=steady(plain,total),at=t=>smooth(clamp(t,0,total-1e-6))
    /** The line of the flight, as points for each phase, for drawing. */
    const line=()=>phases.filter(p=>!['down','end','crash','surface','walk','drive'].includes(p.id)).map(p=>{
      const n=p.id==='turns'?260:p.id==='descent'||p.id==='ascent'?120:90
      return {from:p.from,to:p.to,points:Array.from({length:n+1},(_,i)=>{const s=at(p.from+(p.to-p.from)*Math.min(.99999,i/n));return (s.craft||s.rocket).p})}
    })
    return {m,kind,phases,total,at,line,turnAt}
  }
}
/** Takes the corners between the phases out of a flight: the camera turns, moves and comes closer without a jerk, and far
 * from the ground the craft changes its speed and turns its nose gently. Worked out ahead, so a jump in time shows the same picture. */
function steady(plain,total){
  const STEP=.05,REACH=8,n=Math.ceil(total/STEP)+1
  const main=s=>(s.craft||s.rocket||s.boom)?.p||s.camera.F,nose=s=>s.craft?s.craft.ahead:s.rocket?s.rocket.ahead.clone().sub(s.rocket.p):null
  let tracks=null
  function prepare(){
    const rows=[],booms=[]
    let ahead=new V(0,1,0)
    for(let i=0;i<n;i++){
      const s=plain(i*STEP),{F,up,dir,d}=s.camera,p=main(s)
      booms.push(!!s.boom)
      ahead=(nose(s)||ahead).clone().normalize()
      const body=p.distanceTo(EARTH)/EARTH_R<p.length()?EARTH:new V(),rel=p.clone().sub(body),R=body===EARTH?EARTH_R:1
      rows.push([...F.clone().sub(p).divideScalar(d).toArray(),...dir.clone().normalize().toArray(),...up.clone().normalize().toArray(),Math.log(d),...ahead.toArray(),...p.toArray(),rel.length(),rel.length()/R,body===EARTH?1:0])
    }
    // Where the picture would turn upside down at once, it rolls over in two seconds.
    const upAt=i=>new V(rows[i][6],rows[i][7],rows[i][8])
    for(let i=1;i<n;i++)if(upAt(i-1).angleTo(upAt(i))>1.5){
      const a=upAt(i-1),b=upAt(i),axis=new V(rows[i][3],rows[i][4],rows[i][5]),angle=Math.atan2(new V().crossVectors(a.clone().projectOnPlane(axis),b.clone().projectOnPlane(axis)).dot(axis),a.clone().projectOnPlane(axis).dot(b.clone().projectOnPlane(axis)))
      const from=Math.max(0,i-20),to=Math.min(n-1,i+19)
      for(let j=from;j<=to;j++)a.clone().applyAxisAngle(axis,angle*smoothstep(j,from,to)).toArray().forEach((v,k)=>{rows[j][6+k]=v})
      i=to
    }
    const column=k=>rows.map(r=>r[k]),soft=Array.from({length:17},(_,k)=>soften(column(k),REACH))
    // Near the ground a craft keeps its exact place.
    const free=soften(rows.map((_,i)=>{let least=9;for(let k=Math.max(0,i-3*REACH);k<=Math.min(n-1,i+3*REACH);k++)least=Math.min(least,booms[k]?-9:rows[k][9]);return smoothstep(least,-1.2,0)}),3)
    const shift=[[],[],[]]
    rows.forEach((r,i)=>{
      const p=new V(soft[13][i],soft[14][i],soft[15][i]),body=r[18]?EARTH:new V(),rel=p.clone().sub(body)
      // Averages cut across a bend, so in an orbit the height is kept apart.
      p.lerp(rel.setLength(soft[16][i]).add(body),1-smoothstep(r[17],2,4))
      p.toArray().forEach((v,k)=>shift[k].push((v-r[13+k])*free[i]))
    })
    return {soft,shift}
  }
  return t=>{
    tracks??=prepare()
    const s=plain(t),x=t/STEP,v=k=>read(tracks.soft[k],x),three=k=>new V(v(k),v(k+1),v(k+2)),old=main(s),move=new V(...tracks.shift.map(l=>read(l,x))),p=old.clone().add(move),d=Math.exp(v(9)),ahead=three(10).normalize()
    if(s.craft)s.craft={...s.craft,p,ahead}
    else if(s.rocket)s.rocket={...s.rocket,p,ahead:p.clone().add(ahead)}
    return {...s,camera:{F:p.clone().addScaledVector(three(0),d),dir:three(3).normalize(),up:three(6).normalize(),d}}
  }
}
const metres=([a,b],[c,d])=>Math.hypot((c-a)*Math.cos(b*rad),d-b)*rad*MOON*1000
const lengthOf=points=>points.slice(1).reduce((n,p,i)=>n+metres(points[i],p),0)
const wayTime=w=>clamp(3.5+lengthOf(w[2])/2600,4,9)
/** Goes along a way on the ground at an even pace. */
function along(points){
  const sums=[0]
  for(let i=1;i<points.length;i++)sums.push(sums[i-1]+metres(points[i-1],points[i]))
  const all=sums.at(-1),spot=x=>{
    x=clamp(x,0,all)
    const i=Math.max(1,sums.findIndex((s,i)=>i&&s>=x)),k=(x-sums[i-1])/(sums[i]-sums[i-1]||1)
    return points[i-1].map((v,j)=>lerp(v,points[i][j],k))
  }
  // The mean of some places before and after rounds the corners off.
  const round=x=>{const w=Math.min(all*.02,x,all-x),five=[-1,-.5,0,.5,1].map(k=>spot(x+k*w));return [0,1].map(j=>five.reduce((n,p)=>n+p[j]/5,0))}
  return Object.assign(u=>{const x=clamp(u,0,1)*all,on=Math.max(2,all*.004);return {at:round(x),next:x+on<all?round(x+on):spot(x).map((v,j)=>2*v-round(all-on)[j]+(spot(all)[j]-v))}},{long:all/1000/3})
}
/** One way to the Moon and back without the launch, for the picture of all flights together. */
export function route(m,index=0){
  if(m.orbit)return null
  const L=lunar(m),kind=kindOf(m),bend=11+index%7,lift=((index*7)%11-5)*.13
  const a=new V(0,lift,1).normalize(),start=a.clone().multiplyScalar(EARTH_R+LOW).add(EARTH),points=[]
  const add=(curve,n)=>points.push(...curve.getPoints(n))
  if(kind==='hit'||kind==='crash'){add(bezier(start,X,bend,L.s.clone(),L.s.clone().multiplyScalar(-1).addScaledVector(X,.7).normalize(),7),90);return points}
  add(bezier(start,X,bend,L.point(0),cross(L.n,L.enter),9),90)
  const turn=(from,to)=>{for(let i=1;i<=40;i++)points.push(L.point(lerp(from,to,i/40)))}
  const back=()=>add(bezier(L.point(Math.PI),cross(L.n,L.point(Math.PI)),bend-4,new V(0,lift,-1).normalize().multiplyScalar(EARTH_R+LOW).add(EARTH),new V(-1,0,0),bend),90)
  if(m.at){
    turn(0,L.site<.6?L.site+2*Math.PI:L.site)
    points.push(L.s.clone())
    if(m.down){turn(L.site,L.site<Math.PI-.4?Math.PI:3*Math.PI);back()}
  }else{turn(0,Math.PI);if(m.down)back();else turn(Math.PI,2*Math.PI)}
  return points
}
