import {ASHLAR,DARK,frame,PAVING,PLAIN} from './kit.js'
import {face,facesOf,mason} from './facade.js'

// What bastioned forts of the 16th to 18th century need: sloping walls with a rounded ledge below a thick breastwork, sentry
// boxes on the corners and guns. A path runs with the outside on the side to which `face` of two following points looks.

/** The path moved outwards by `d`, a number or a function of the index; the corners stay sharp. */
export function moved(path,d,closed=false){
  const n=path.length,at=typeof d==='function'?d:()=>d
  return path.map((p,i)=>{
    const a=closed||i?face(path[(i+n-1)%n],p).n:null,b=closed||i<n-1?face(p,path[(i+1)%n]).n:null,u=a||b,v=b||a,k=Math.max(.35,1+u[0]*v[0]+u[1]*v[1]),q=at(i)
    return [p[0]+(u[0]+v[0])/k*q,p[1]+(u[1]+v[1])/k*q]
  })
}
/** Distance of a place from a path. */
export function apart(path,x,z,closed=true){
  let best=1e9
  for(let i=closed?0:1;i<path.length;i++){const [a,b]=path[(i||path.length)-1],[c,d]=path[i],e=c-a,f=d-b,t=Math.max(0,Math.min(1,((x-a)*e+(z-b)*f)/(e*e+f*f||1)));best=Math.min(best,Math.hypot(a+e*t-x,b+f*t-z))}
  return best
}

export function fort(k,ground){
  const u=k.using,m=mason(k,{}),{block,loose}=m
  /**
   * A wall along the path. foot and top: numbers or functions of a point; top is the level of the walk behind the breastwork.
   * lean: how far the foot stands out per metre of height. guns: distance of the gun openings, 0 for none; at: where they are left out.
   */
  function rampart(path,foot,top,{closed=false,lean=.14,ink='#cdbb98',trim='#d8c9a8',breast=1.5,thick=1.5,walk=4,guns=0,ledge=true,kind=ASHLAR,floor='#cbbd9f'}={}){
    const F=typeof foot==='function'?foot:()=>foot,T=typeof top==='function'?top:()=>top,n=path.length,m2=closed?n:n-1
    const y0=path.map(p=>F(...p)),y1=path.map(p=>T(...p)),low=moved(path,i=>(y1[i]-y0[i])*lean,closed),back=moved(path,-walk,closed),q=(p,y)=>[p[0],y,p[1]]
    for(let i=0;i<m2;i++){
      const j=(i+1)%n,f=face(path[i],path[j]);if(f.long<.05)continue
      u({ink,kind},()=>k.quad(q(low[i],y0[i]),q(low[j],y0[j]),q(path[j],y1[j]),q(path[i],y1[i])))
      if(walk)loose(floor,PAVING,()=>k.quad(q(path[i],y1[i]+.02),q(path[j],y1[j]+.02),q(back[j],y1[j]+.02),q(back[i],y1[i]+.02)))
      const h=v=>y1[i]+(y1[j]-y1[i])*v/f.long,flat=Math.abs(y1[i]-y1[j])<.05
      if(ledge)loose(trim,PLAIN,()=>{const r=.2,s=Array.from({length:5},(_,a)=>[Math.sin(a*Math.PI/4)*r+.02,-.1-Math.cos(a*Math.PI/4)*r]);for(let a=0;a<4;a++){const p=(v,[o,y])=>{const [x,z]=f.at(v,o);return [x,h(v)+y,z]};k.quad(p(0,s[a]),p(f.long,s[a]),p(f.long,s[a+1]),p(0,s[a+1]))}})
      if(!breast)continue
      const c=guns?Math.floor((f.long-3)/guns):0,gaps=Array.from({length:Math.max(0,c)},(_,a)=>f.long/2+(a-(c-1)/2)*guns),cuts=[0,...gaps.flatMap(v=>[v-.55,v+.55]),f.long]
      u({ink,kind},()=>{for(let a=0;a<cuts.length;a+=2){const [v,w]=[cuts[a],cuts[a+1]],ring=[f.at(v),f.at(w),f.at(w,-thick),f.at(v,-thick)],up=flat?y1[i]+breast:0
        if(flat)k.solid(ring,y1[i]-.05,up,{top:[trim,PLAIN]});else u({ink,kind},()=>{const y=[h(v),h(w),h(w),h(v)];for(let b=0;b<4;b++){const d=(b+1)%4;k.quad(q(ring[b],y[b]-.05),q(ring[d],y[d]-.05),q(ring[d],y[d]+breast),q(ring[b],y[b]+breast))}k.quad(...ring.map((p,b)=>q(p,y[b]+breast)))})}
        for(const v of gaps)k.solid([f.at(v-.56,-.1),f.at(v+.56,-.1),f.at(v+.56,-thick+.1),f.at(v-.56,-thick+.1)],h(v)-.05,h(v)+breast*.45)})
    }
  }
  /** A sentry box on a corner: corbel, room with slits, dome and knob. */
  function box(x,z,y,{r=1.05,high=2.7,ink='#d2c19f',dome=true}={}){
    u({ink,kind:PLAIN},()=>{for(let i=0;i<5;i++)k.cone(x,z,r*(.18+i*.17),r*(.35+i*.17),y-2.2+i*.44,y-1.76+i*.44,12);k.cone(x,z,r,r,y,y+high,12);k.cone(x,z,r+.16,r+.16,y+high-.05,y+high+.2,12)
      if(dome){const c=[[1,0],[.93,.35],[.72,.68],[.4,.92],[.1,1]];for(let i=0;i<4;i++)k.cone(x,z,r*c[i][0],r*c[i+1][0],y+high+.2+c[i][1]*r,y+high+.2+c[i+1][1]*r,12,{under:false});k.cone(x,z,.12,.2,y+high+r+.15,y+high+r+.45,8);k.cone(x,z,.2,.03,y+high+r+.45,y+high+r+.7,8)}})
    loose('#2b2620',DARK,()=>{for(let i=0;i<6;i++){const a=(i*60+15)/57.2958,q=(s,h)=>[x+Math.sin(a)*(r+.02)+Math.cos(a)*s,h,z-Math.cos(a)*(r+.02)+Math.sin(a)*s];k.quad(q(.14,y+1.1),q(-.14,y+1.1),q(-.14,y+2),q(.14,y+2))}})
  }
  /** An iron gun on two stone blocks, its muzzle towards the bearing. */
  function gun(x,z,y,bearing,{long=2.7}={}){
    const a=bearing/57.2958,p=(d,h)=>[x+Math.sin(a)*d,y+h,z-Math.cos(a)*d];loose('#33312e',10,()=>{k.beam(p(-long*.45,.95),p(long*.1,.97),.44,.44);k.beam(p(long*.1,.97),p(long*.55,1),.32,.32);k.beam(p(long*.5,1),p(long*.58,1),.42,.42)});loose('#d5cab2',PLAIN,()=>{for(const d of [-.8,.55]){const [s,,t]=p(d,0);k.box(frame(s,t,bearing),.45,.8,y,y+.76)}})
  }
  /** Dark or coloured openings in a plain wall. */
  const hole=(f,v,y,w,h,{ink='#2b2723',round=false,o=.03,frame:rim}={})=>{
    const q=(a,b)=>{const [x,z]=f.at(v+a,o);return [x,y+b,z]},s=round?h-w/2:h
    if(rim)loose(rim,PLAIN,()=>{block(f,v-w/2-.18,v-w/2,y,y+s,.09);block(f,v+w/2,v+w/2+.18,y,y+s,.09);round?m.arch(f,v,y+s,y+s,w/2,.18,.09,8):block(f,v-w/2-.18,v+w/2+.18,y+h,y+h+.18,.09)})
    loose(ink,ink==='#2b2723'?DARK:PLAIN,()=>k.polygon([[-w/2,0],[w/2,0],...round?Array.from({length:9},(_,i)=>[Math.cos(i/8*Math.PI)*w/2,s+Math.sin(i/8*Math.PI)*w/2]):[[w/2,h],[-w/2,h]]].map(p=>q(...p))))
  }
  /** A plain house of stone with a flat roof behind a low edge. list: per face a row of [place from the middle, sill, width, height, options]. */
  function house(ring,y0,y1,{ink='#d6c49f',list=[],edge=.6,trim='#dccdab',kind=ASHLAR,roof='#c9bda3'}={}){
    u({ink,kind},()=>k.solid(ring,y0,y1,{top:[roof,PAVING]}));const fs=facesOf(ring)
    loose(trim,PLAIN,()=>{for(const f of fs){block(f,0,f.long,y1-.35,y1-.1,.14);if(edge)k.solid([f.at(0,.02),f.at(f.long,.02),f.at(f.long,-.3),f.at(0,-.3)],y1-.02,y1+edge)}})
    list.forEach((row,i)=>row?.forEach(([v,y,w,h,o])=>hole(fs[i],fs[i].long/2+v,y,w,h,o)));return fs
  }
  /** Paving that follows the ground between four corners, a to b along one side. */
  function patch(a,b,c,d,ink='#cfc2a5',lift=.14){
    const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3),l=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/3),p=(i,j)=>{const s=i/n,t=j/l,[x,z]=[0,1].map(q=>(a[q]*(1-s)+b[q]*s)*(1-t)+(d[q]*(1-s)+c[q]*s)*t);return [x,ground(x,z)+lift,z]}
    loose(ink,PAVING,()=>{for(let i=0;i<n;i++)for(let j=0;j<l;j++){const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],up=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2])>0;k.quad(...up?q:q.reverse())}})
  }
  return {rampart,box,gun,hole,house,patch,mason:m}
}
