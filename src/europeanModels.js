import {box,cornice,dome,drum,disc,extrude,frame,gable,hip,put,side,skirt,ringLid,ARCADE,ASHLAR,LATTICE,MERLONS,WINDOWS} from './cityModel.js'

// Buildings of European cities from the Middle Ages to the 18th century, for src/cityView.js. The options come from the
// city file, see src/paris3d.js. o.slopes is the roof from scripts/cityhouses.py: corners as x, z and distance from the eaves.
const tau=Math.PI*2,STONE='limestone'
// A direction clockwise from north as a frame around an outline: its first axis runs to the choir.
function axisOf(ring,degrees){
  const a=degrees*Math.PI/180,ux=Math.sin(a),uz=-Math.cos(a)
  let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity
  for(const [x,z] of ring){const p=x*ux+z*uz,q=-x*uz+z*ux;a0=Math.min(a0,p);a1=Math.max(a1,p);b0=Math.min(b0,q);b1=Math.max(b1,q)}
  const p=(a0+a1)/2,q=(b0+b1)/2
  return {x:p*ux-q*uz,z:p*uz+q*ux,ux,uz,l:a1-a0,w:b1-b0}
}
// Roofs that rise from every edge: at most `most` high.
function slopes(m,[corners,faces],y,pitch,most,ink){
  const at=i=>[corners[i*3]/10,y+Math.min(most,corners[i*3+2]/10*pitch),corners[i*3+1]/10]
  for(let i=0;i<faces.length;i+=3){
    const a=at(faces[i]),b=at(faces[i+1]),c=at(faces[i+2]),up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0
    up?m.tri(a,b,c,ink):m.tri(a,c,b,ink)
  }
}
// The body of an outline with its roof, h to the ridge.
function body(m,parts,h,y,o,{eave=.66,pitch=1.15,bay=4.2,storey=4.6,kind=WINDOWS}={}){
  const tint=o.tint||STONE,ink=o.roof||'slate',top=y+h*eave
  for(const part of parts){
    extrude(m,part,y-skirt,top,tint,o.slopes?null:ink,kind,bay,storey,y)
    if(!o.slopes&&part.ring.length===4&&!part.holes.length){const f=frame(part.ring);hip(m,f,-f.l/2-.4,f.l/2+.4,-f.w/2-.4,f.w/2+.4,top,h*(1-eave),ink)}
  }
  if(o.slopes)slopes(m,o.slopes,top,pitch,h*(1-eave),ink)
}
function spire(m,x,z,r,y0,y1,ink='slate',n=8){drum(m,x,z,r,0,y0,y1,ink,n)}
// A drum with windows, the dome and its lantern. y is the ground, h the height of the cross.
export function domeOn(m,x,z,r,y,h,from,ink='slate'){
  const drumTop=y+from+(h-from)*.36,rise=(h-from)*.36
  drum(m,x,z,r,r,y+from*.6,drumTop,STONE,24,LATTICE,12,1);drum(m,x,z,r*1.08,r*1.08,drumTop-1,drumTop,STONE,24);ringLid(m,x,z,r*1.08,r*.9,drumTop,STONE,24)
  for(let i=0;i<12;i++){const t=(i+.5)/12*tau;box(m,{x:x+r*Math.cos(t),z:z+r*Math.sin(t),ux:Math.cos(t),uz:Math.sin(t)},-.2,r*.14,-r*.07,r*.07,y+from*.8,drumTop-1,STONE)}
  dome(m,x,z,r*.98,drumTop,rise,ink,24)
  // Ribs catch the light.
  for(let i=0;i<12;i++){
    const t=i/12*tau,p=k=>{const a=k/6*Math.PI*.46;return [x+r*1.01*Math.cos(a)*Math.cos(t),drumTop+rise*1.01*Math.sin(a),z+r*1.01*Math.cos(a)*Math.sin(t)]},s=[-Math.sin(t)*r*.03,Math.cos(t)*r*.03]
    for(let k=0;k<6;k++){const a=p(k),b=p(k+1);m.quad([a[0]+s[0],a[1],a[2]+s[1]],[a[0]-s[0],a[1],a[2]-s[1]],[b[0]-s[0],b[1],b[2]-s[1]],[b[0]+s[0],b[1],b[2]+s[1]],'gilt')}
  }
  const l=drumTop+rise*.97,q=r*.2,rest=y+h-l
  drum(m,x,z,q,q,l,l+rest*.5,STONE,10,ARCADE,5,1);dome(m,x,z,q*1.05,l+rest*.5,rest*.18,ink,10);spire(m,x,z,q*.3,l+rest*.66,y+h,'gilt',6)
}
const crenels=(m,f,a,b,y,ink)=>{for(const s of [1,-1])m.quad(put(f,-a,s*b,y),put(f,a,s*b,y),put(f,a,s*b,y+1.5),put(f,-a,s*b,y+1.5),ink,MERLONS,Math.max(1,Math.round(a)),1)}
export const european={
  palace:(m,parts,h,y,o)=>{
    const ridge=o.ridge||h
    body(m,parts,ridge,y,o)
    if(o.centre&&o.domeRadius)domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,ridge*.95)
  },
  domed:(m,parts,h,y,o)=>{
    body(m,parts,h*.46,y,o,{eave:.78,kind:LATTICE,bay:6,storey:9})
    if(o.centre)domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,h*.42)
  },
  church:(m,parts,h,y,o)=>{
    const whole=parts.reduce((a,b)=>Math.abs(frame(b.ring)?.l||0)>Math.abs(frame(a.ring)?.l||0)?b:a),f=axisOf(whole.ring,o.axis??90),{l,w}=f,ridge=o.ridge||h,ink=o.roof||'slate'
    const half=o.plain?w*.34:Math.max(4,w*.17),eave=y+ridge*.7,low=ridge*(o.plain?.7:.36)
    // Aisles and chapels follow the outline, the nave rises above them.
    for(const part of parts)extrude(m,part,y-skirt,y+low,STONE,o.slopes?null:ink,LATTICE,5.5,low,y)
    if(o.slopes)slopes(m,o.slopes,y+low,o.plain?1.3:.55,o.plain?ridge*.3:ridge*.12,ink)
    if(!o.plain){
      const west=-l/2+(o.towers?.some(t=>t[0]<-.35&&Math.abs(t[1])>.2)?l*.1:l*.015),east=l/2-half-w*.16,p=(a,b,q)=>put(f,a,b,q)
      box(m,f,west,east,-half,half,y+low-1,eave,STONE,null,LATTICE,5.5,eave-y-low);gable(m,f,west,east,-half-.4,half+.4,eave,ridge*.3,ink,STONE)
      // The round end of the choir.
      for(let i=0;i<8;i++){
        const at=k=>-Math.PI/2+k/8*Math.PI,q=(k,r,t)=>p(east+r*Math.cos(at(k)),r*Math.sin(at(k)),t)
        m.quad(q(i+1,half,y+low-1),q(i,half,y+low-1),q(i,half,eave),q(i+1,half,eave),STONE,LATTICE,1,1);m.tri(q(i+1,half+.4,eave),q(i,half+.4,eave),p(east,0,eave+ridge*.3),ink)
      }
      const cross=l*.06,g=side({...f,...mid(f,cross,0)}),arm=w*.47
      box(m,g,-arm,arm,-half*.92,half*.92,y+low-1,eave,STONE,null,LATTICE,5.5,eave-y-low);gable(m,g,-arm,arm,-half*.95,half*.95,eave,ridge*.29,ink,STONE)
      if(o.buttress){
        const n=Math.round((east-west)/7)
        for(let i=1;i<n;i++)for(const s of [1,-1]){
          const a=west+(east-west)*i/n
          if(Math.abs(a-cross)<half+2)continue
          const o0=s*w*.45,i0=s*half,t=.55,hi=y+ridge*.6,lo=y+ridge*.5
          box(m,f,a-.8,a+.8,Math.min(o0,o0-s*2.4),Math.max(o0,o0-s*2.4),y+low-2,y+ridge*.54,STONE);drum(m,...spot(f,a,o0-s*1.2),1.1,0,y+ridge*.54,y+ridge*.64,STONE,4)
          for(const e of [1,-1]){const q=[p(a+e*t,o0,lo-2),p(a+e*t,i0,hi-3),p(a+e*t,i0,hi),p(a+e*t,o0,lo)];e*s>0?m.quad(...q,STONE):m.quad(...q.reverse(),STONE)}
          const top=[p(a-t,o0,lo),p(a+t,o0,lo),p(a+t,i0,hi),p(a-t,i0,hi)];s>0?m.quad(...top,STONE):m.quad(...top.reverse(),STONE)
        }
      }
    }
    for(const [a,b,size,part,top] of o.towers||[]){
      const s=w*size/2,t={...f,...mid(f,a*l,b*w)},tall=h*part,body_=top==='flat'?tall:tall*(top==='dome'?.86:.6)
      box(m,t,-s,s,-s,s,y-skirt,y+body_,STONE,STONE,LATTICE,Math.max(3,s),body_/3.4,y);cornice(m,t,-s,s,-s,s,y+body_*.62,.4,.6,STONE);cornice(m,t,-s,s,-s,s,y+body_-.8,.5,.8,STONE)
      if(top==='flat'){crenels(m,t,s,s,y+body_,STONE);crenels(m,side(t),s,s,y+body_,STONE)}
      else if(top==='dome'){dome(m,t.x,t.z,s*.95,y+body_,tall*.08,'slate',10);spire(m,t.x,t.z,s*.35,y+tall*.93,y+tall,'slate',6)}
      else drum(m,t.x,t.z,s*1.36,0,y+body_,y+tall,ink,4)
    }
    if(o.spire){const [x,z]=spot(f,o.spire[0]*l,0);drum(m,x,z,2.4,2.2,y+ridge*.9,y+ridge+3,'slate',8);spire(m,x,z,2.4,y+ridge+3,y+o.spire[1])}
    if(o.centre&&o.domeRadius)domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,ridge*.9)
  },
  // The palace of the Tuileries: a long wing with a domed pavilion in the middle and high roofs at its ends.
  tuileries:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring),{l,w}=f,block=(a,rl,rw,eave,top)=>{box(m,f,a-rl,a+rl,-rw,rw,y-skirt,y+eave,STONE,null,WINDOWS,4.4,5.2,y);cornice(m,f,a-rl,a+rl,-rw,rw,y+eave-.6,.5,.6,STONE);hip(m,f,a-rl-.4,a+rl+.4,-rw-.4,rw+.4,y+eave,top-eave,'slate')}
    block(0,l/2,w*.36,h*.42,h*.62)
    for(const s of [-1,1]){block(s*l*.44,l*.06,w*.55,h*.6,h*.98);block(s*l*.2,l*.05,w*.42,h*.48,h*.74)}
    box(m,f,-11,11,-w*.55,w*.55,y-skirt,y+h*.62,STONE,STONE,WINDOWS,4.4,5.2,y);dome(m,f.x,f.z,11.5,y+h*.62,h*.3,'slate',16);drum(m,f.x,f.z,1.8,0,y+h*.9,y+h,'slate',8)
  },
  // Eight round towers, joined by walls as high as themselves.
  bastille:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),{l,w}=f,a=l/2-5,b=w/2-4,ink=STONE
    extrude(m,{ring:corner(f,a,b),holes:[corner(f,a-4,b-4)]},y-skirt,y+h-1.5,ink,'paving',ASHLAR,3,2.4,y)
    box(m,f,-2,2,-b+3,b-3,y-skirt,y+h-4,ink,'slate')
    for(const s of [-1,1])for(const e of [-1,-.33,.33,1]){const [x,z]=spot(f,e*a,s*b);drum(m,x,z,5.6,5.3,y-skirt,y+h-1.5,ink,18,ASHLAR,12,12);disc(m,x,z,5.3,y+h-1.6,'paving',18);drum(m,x,z,5.5,5.5,y+h-1.5,y+h,ink,18,MERLONS,14,1)}
  },
  // The tower of the Templars: square, with a round turret at each corner.
  keep:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),s=f.w/2-2
    box(m,f,-s,s,-s,s,y-skirt,y+h*.7,STONE,null,WINDOWS,5,7,y);drum(m,f.x,f.z,s*1.36,0,y+h*.7,y+h,'slate',4)
    for(const a of [-1,1])for(const b of [-1,1]){const [x,z]=spot(f,a*s,b*s);drum(m,x,z,3,3,y-skirt,y+h*.72,STONE,12,ASHLAR,8,12);spire(m,x,z,3.4,y+h*.72,y+h*.94,'slate',12)}
  },
  chatelet:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring)
    european.palace(m,parts,h*.75,y,{...o,ridge:h*.75})
    for(const s of [-1,1]){const [x,z]=spot(f,s*f.l*.3,-f.w*.46);drum(m,x,z,5,5,y-skirt,y+h*.7,STONE,14,ASHLAR,8,8);spire(m,x,z,5.5,y+h*.7,y+h,'slate',14)}
  },
  tower:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),s=Math.min(f.l,f.w)/2
    box(m,f,-s,s,-s,s,y-skirt,y+h-3,STONE,STONE,LATTICE,s,13,y)
    for(const q of [.3,.55,.8])cornice(m,f,-s,s,-s,s,y+h*q,.5,.7,STONE)
    for(const a of [-1,1])for(const b of [-1,1]){const [x,z]=spot(f,a*s,b*s);drum(m,x,z,1.6,1.3,y-skirt,y+h-3,STONE,6);spire(m,x,z,1.4,y+h-3,y+h,STONE,6)}
  },
  rotunda:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),r=Math.min(f.l,f.w)/2
    drum(m,f.x,f.z,r,r,y-skirt,y+h*.5,STONE,32,ARCADE,24,1);drum(m,f.x,f.z,r+.5,r+.5,y+h*.48,y+h*.5,STONE,32);drum(m,f.x,f.z,r,r*.62,y+h*.5,y+h*.64,'slate',32);drum(m,f.x,f.z,r*.62,r*.62,y+h*.56,y+h*.68,STONE,24);dome(m,f.x,f.z,r*.62,y+h*.68,h*.32,'slate',24)
  }
}
const spot=(f,a,b)=>{const [x,,z]=put(f,a,b,0);return [x,z]}
const mid=(f,a,b)=>{const [x,z]=spot(f,a,b);return {x,z}}
const corner=(f,a,b)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([p,q])=>spot(f,p,q))
