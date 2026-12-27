import * as T from 'three'

// How the engines from before the cannon move. A cycle is {time, state(seconds), sounds}: at 0 the engine is wound and loaded, then it shoots, is wound
// again and loaded. sounds is a list of [seconds, sound for src/siegeSound.js].
const g=9.81
export const soft=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
export const mix=(a,b,f)=>a.map((q,i)=>q+(b[i]-q)*f)
export const move=(x,y,z)=>new T.Matrix4().makeTranslation(x,y,z)
/** Turned by an angle around an axis through a place. */
export const pivot=(at,angle,axis='y')=>new T.Matrix4()[`makeRotation${axis.toUpperCase()}`](angle).setPosition(...at)
/** What was drawn along x, long metres, goes from a to b. */
export function span(a,b,long){
  const x=new T.Vector3(...b).sub(new T.Vector3(...a)),l=x.length()||1e-6,z=x.divideScalar(l).clone().cross(new T.Vector3(0,1,0))
  if(z.lengthSq()<1e-9)z.set(0,0,1)
  z.normalize();return new T.Matrix4().makeBasis(x.clone().multiplyScalar(l/long),z.clone().cross(x),z).setPosition(...a)
}
/** The value between from and to at which f, which rises, reaches y. */
export function solve(f,y,from,to){for(let i=0;i<26;i++){const m=(from+to)/2;if(f(m)<y)from=m;else to=m}return (from+to)/2}
/** Work done in strokes with a short rest after each. */
const strokes=(t,a,b,n)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)))*n,i=Math.min(n-1,Math.floor(u));return (i+soft(u-i,0,.86))/n}
/** Clicks of the catches while something is wound from a to b. */
const clicks=(a,b,n,many,size)=>Array.from({length:many},(_,i)=>[solve(t=>strokes(t,a,b,n),(i+.5)/many,a,b),{wood:'click',big:size,loud:.35}])
/**
 * An engine with a string on a slider. travel: how far the string moves. The state holds pull (1 drawn, 0 let go), shake (trembling of the arms),
 * slide (1 the slider is back), hook (1 the claw holds the string), fly (metres that the shot has gone, null while there is none), fall, and load (1 it lies in its place).
 */
export function thrower({travel,snap=.1,ahead=[.9,2],wind=[2.4,6],stroke=6,load=[6.2,7.3],time=7.6,shots=1,many=16,size=.3,winds=true}){
  const go=.12,speed=2*travel/snap,rests=ahead[1]+.12
  function state(t){
    t=t>=time*shots?0:t%time
    const u=(t-go)/snap,back=t<go?1:t<wind[0]?0:strokes(t,...wind,stroke),after=t-go-snap,put=t<load[0]?0:soft(t,...load)
    return {pull:u<0?1:u<1?1-u*u:back,shake:after>0&&after<1.2?Math.exp(-after*5)*Math.sin(after*55)**2:0,slide:t<ahead[0]?1:t<wind[0]?1-soft(t,...ahead):back,
      hook:t<.06?1:t<rests?1-soft(t,.06,go):soft(t,rests,rests+.1),fly:t<go?0:u<1?travel*u*u:after<.8?travel+speed*after:t<load[0]?null:0,fall:after>0&&after<.8?g/2*after*after:0,load:t<load[0]?1:put}
  }
  const once=[[.05,{wood:'click',big:size,loud:.8}],[go+snap*.7,{wood:'snap',big:size}],[go+snap*.8,{wood:'swish',big:size,loud:.7}],[go+1.15,{wood:'thud',big:size,loud:.35}],[ahead[0],{wood:'creak',big:size*.5,loud:.2,lasting:ahead[1]-ahead[0]}],
    [rests+.08,{wood:'click',big:size,loud:.9}],...clicks(...wind,stroke,many,size),...winds?Array.from({length:stroke},(_,i)=>[wind[0]+i*(wind[1]-wind[0])/stroke,{wood:'creak',big:size,loud:.2+.25*i/stroke,lasting:(wind[1]-wind[0])/stroke*.8}]):[],[load[1]-.05,{wood:'knock',big:size*.6,loud:.4}]]
  return {time:time*shots,state,sounds:Array.from({length:shots},(_,i)=>once.map(([t,s])=>[t+i*time,s])).flat()}
}
/**
 * An arm with a sling, worked out step by step from the forces, once it is first needed. The arm turns around [0, high]: at the angle a its long end is at
 * (-long·cos a, high-long·sin a). rest: its angle when loaded; sling: length; stone: weight in kg; floor: height at which the stone slides; heavy: weight and
 * middle of the arm. What drives it: weight {arm,mass,hang (length of the hinge, 0 for one that is fixed)}, men {arm,force,until} or cord {force,slack,stop}.
 * Then `back` seconds wind it back and the next stone is loaded. The state holds a, weight (angle of the hanging weight), pouch [x,y], lean (angle of the sling),
 * stone (place, null while there is none), load, wound (1 is ready) and held (1 the rope of the winch is hooked on).
 */
export function slinger({high,long,rest,sling,stone,floor,heavy:[mass,middle],weight,men,cord,swing=6.5,back=6,stroke=8,aim=.78,size=1,many=22}){
  const dt=1/1200,every=10,tip=a=>[-long*Math.cos(a),high-long*Math.sin(a)],end=a=>[weight.arm*Math.cos(a),high+weight.arm*Math.sin(a)]
  // Where an empty or loaded sling lies or hangs while the arm stands still
  const lies=a=>{const [x,y]=tip(a),d=(y-floor)/sling,out=d<.8?Math.sqrt(1-d*d):.6*(1-soft(d,.8,1.25));return [x+out*sling,Math.max(floor,y-Math.sqrt(1-out*out)*sling)]}
  const go=.12,wound=go+swing,ready=wound+back,time=ready+1.9,inertia=mass*(long*long/6+middle*middle)+(weight&&!weight.hang?weight.mass*weight.arm**2*1.15:0)
  let path=null
  function work(){
    let a=rest,w=0,[x,y]=lies(rest),u=0,v=0,m=stone,free=null,s=null
    let [X,Y]=weight?.hang?[end(rest)[0],end(rest)[1]-weight.hang]:[0,0],U=0,V=0
    const rows=[]
    for(let i=0;i<=swing/dt;i++){
      const t=i*dt
      if(i%every===0)rows.push([a,weight?.hang?Math.atan2(X-end(a)[0],end(a)[1]-Y):0,x,y])
      let turn=mass*g*middle*Math.cos(a)
      if(weight&&!weight.hang)turn-=weight.mass*g*weight.arm*Math.cos(a)
      if(men&&a>men.until&&!free)turn-=men.force*men.arm*Math.cos(a)*Math.min(1,t/.25)
      // Afterwards the men hold the arm at their ropes.
      if(men&&free)turn-=men.force*men.arm*(a-men.until+.35)
      if(cord)turn-=cord.force*(a-cord.slack)
      w+=turn/inertia*dt;v-=g*dt;V-=g*dt
      if(free){const calm=Math.exp(-(.35+.45*(t-free.t))*dt*(men?5:1));w*=calm;u*=Math.exp(-1.2*dt);v*=Math.exp(-1.2*dt);if(weight?.hang){U*=calm;V*=calm}}
      const a0=a,x0=x,y0=y,X0=X,Y0=Y;a+=w*dt;x+=u*dt;y+=v*dt;X+=U*dt;Y+=V*dt
      for(let n=0;n<3;n++){
        const hold=(px,py,q,slope,length,mass,rope)=>{const dx=px-q[0],dy=py-q[1],l=Math.hypot(dx,dy)||1e-9,c=l-length;if(rope&&c<=0)return [px,py];const nx=dx/l,ny=dy/l,j=-(nx*slope[0]+ny*slope[1]),k=c/(1/mass+j*j/inertia);a-=k*j/inertia;return [px-nx*k/mass,py-ny*k/mass]}
        ;[x,y]=hold(x,y,tip(a),[long*Math.sin(a),-long*Math.cos(a)],sling,m,true)
        if(weight?.hang)[X,Y]=hold(X,Y,end(a),[-weight.arm*Math.sin(a),weight.arm*Math.cos(a)],weight.hang,weight.mass)
        if(y<floor)y=floor
      }
      w=(a-a0)/dt;u=(x-x0)/dt;v=(y-y0)/dt;U=(X-X0)/dt;V=(Y-Y0)/dt
      if(cord&&a<cord.stop){a=cord.stop;if(w<0){s??=t;w*=-.22}}
      // The loop slips off the hook as the stone flies up and forward.
      if(!free&&u>0&&v<u*Math.tan(aim)&&y>high){free={t,x,y,u,v};m=stone*.03}
    }
    return {rows,free,hit:s}
  }
  function state(t){
    if(t>=time)t=0
    path||=work()
    const {rows,free}=path,at=Math.max(0,Math.min(rows.length-1.001,(t-go)/dt/every)),i=Math.floor(at),r=mix(rows[i],rows[i+1],at-i),u=t<go?1:t<wound?0:stroke?strokes(t,wound,ready,stroke):soft(t,wound,ready),gone=t-go-(free?.t??0),load=t<ready?t<wound?1:0:soft(t,ready+.1,time-.3)
    const a=u===0?r[0]:r[0]+(rest-r[0])*u,settled=soft(u,0,.35),pouch=u===0?[r[2],r[3]]:mix([r[2],r[3]],lies(a),t<go?1:settled),q=tip(a)
    return {a,weight:t<go?0:r[1]*(1-soft(u,0,.5)),pouch,lean:Math.atan2(pouch[1]-q[1],pouch[0]-q[0]),wound:u,held:t<.06?1:t<wound-1.2?1-soft(t,.06,.5):soft(t,wound-1.2,wound),load,
      stone:t<go||t>=ready?pouch:gone<0||!free?pouch:gone<1.5?[free.x+free.u*gone,free.y+free.v*gone-g/2*gone*gone]:null}
  }
  /** Sounds need the time at which the stone leaves. */
  function sounds(){
    path||=work()
    const off=go+(path.free?.t??1),at=(f,q,l)=>[off*f,{wood:q,big:size,loud:l}]
    return [...men?[[.05,{wood:'creak',big:size,loud:.5,lasting:off}]]:[[.06,{wood:'knock',big:size,loud:.8}],[.14,{wood:'creak',big:size,loud:cord?.3:.9,lasting:off}]],at(.7,'swish',1),...path.hit!=null?[[go+path.hit,{wood:'thud',big:size*.7,loud:1}]]:[],[off+.1,{wood:'snap',big:size,loud:.4}],[off+2.2,{wood:'thud',big:size,loud:.4}],
      ...cord?[]:[1.1,2.1,3.2,4.4].map((s,i)=>[off+s,{wood:'creak',big:size,loud:.45/(i+1),lasting:.8}]),
      ...stroke?[...clicks(wound,ready,stroke,many,size*.5),...Array.from({length:stroke},(_,i)=>[wound+i*back/stroke,{wood:'creak',big:size,loud:.3,lasting:back/stroke*.8}])]:[[ready-.1,{wood:'knock',big:size,loud:.4}]],[time-.35,{wood:'knock',big:size*.6,loud:.5}]].sort((a,b)=>a[0]-b[0])
  }
  // high: how far up the arm reaches, in metres, and until when
  return {time,state,high:[high+long,ready-back*.35],get sounds(){return sounds()},tip,end,get path(){return path||=work()}}
}
