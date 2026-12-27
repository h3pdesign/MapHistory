import {area,box,column,cornice,dome,drum,disc,extrude,frame,gable,hip,limb,pediment,put,rider,side,skirt,ringLid,ARCADE,ASHLAR,CASEMENT,FIGURES,FRENCH,GOTHIC,LATTICE,MERLONS,PORTAL,ROSE,SHINGLES,SLABS,STATUES,WINDOWS} from './cityModel.js'

// Buildings of European cities from the Middle Ages to the 18th century, for src/cityView.js. The options come from the
// city file, see src/paris3d.js. o.slopes is the roof from scripts/cityhouses.py: corners as x, z and distance from the eaves.
const tau=Math.PI*2,STONE='limestone'
// A direction clockwise from north as a frame around an outline: its first axis runs to the choir.
export function axisOf(ring,degrees){
  const a=degrees*Math.PI/180,ux=Math.sin(a),uz=-Math.cos(a)
  let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity
  for(const [x,z] of ring){const p=x*ux+z*uz,q=-x*uz+z*ux;a0=Math.min(a0,p);a1=Math.max(a1,p);b0=Math.min(b0,q);b1=Math.max(b1,q)}
  const p=(a0+a1)/2,q=(b0+b1)/2
  return {x:p*ux-q*uz,z:p*uz+q*ux,ux,uz,l:a1-a0,w:b1-b0}
}
// Roofs that rise from every edge: at most `most` high. Tiles and slates lie in rows along the slope.
function slopes(m,[corners,faces],y,pitch,most,ink){
  const at=i=>[corners[i*3]/10,y+Math.min(most,corners[i*3+2]/10*pitch),corners[i*3+1]/10]
  for(let i=0;i<faces.length;i+=3){
    let a=at(faces[i]),b=at(faces[i+1]),c=at(faces[i+2])
    if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0)[b,c]=[c,b]
    const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nx=u[1]*v[2]-u[2]*v[1],ny=u[2]*v[0]-u[0]*v[2],nz=u[0]*v[1]-u[1]*v[0],l=Math.hypot(nx,nz)
    if(l<ny*.05){m.tri(a,b,c,ink,SHINGLES+.1,[a[0],a[2]],[b[0],b[2]],[c[0],c[2]]);continue}
    const steep=Math.hypot(l,ny)/l,uv=q=>[(q[0]*nz-q[2]*nx)/l,(q[1]-y)*steep]
    m.tri(a,b,c,ink,SHINGLES+.1,uv(a),uv(b),uv(c))
  }
}
const spaced=(list,gap)=>list.reduce((out,p)=>out.some(q=>Math.hypot(p[0]-q[0],p[2]-q[2])<gap)?out:[...out,p],[])
// Windows in the roof along the eaves, a moulding below them, and chimneys on the ridge.
function attic(m,parts,top,o,most,pitch,tint,ink){
  const rings=parts.flatMap(p=>[[p.ring,1],...p.holes.map(h=>[h,-1])]),step=Math.max(8.4,rings.reduce((sum,[ring])=>sum+ring.reduce((n,[x,z],i)=>{const [u,v]=ring[(i+1)%ring.length];return n+Math.hypot(u-x,v-z)},0),0)/220)
  for(const [ring,out] of rings){
    const line=area(ring)<0===out>0?ring:[...ring].reverse()
    line.forEach(([ax,az],i)=>{
      const [bx,bz]=line[(i+1)%line.length],l=Math.hypot(bx-ax,bz-az)
      if(l<5)return
      const f={x:(ax+bx)/2,z:(az+bz)/2,ux:(bx-ax)/l,uz:(bz-az)/l},n=Math.floor((l-7)/step),slate=ink==='slate'
      box(m,f,-l/2-.3,l/2+.3,-.1,.5,top-.8,top+.05,tint===STONE?'marble':STONE)
      for(let k=0;k<n;k++){
        const c=(k-(n-1)/2)*step,q=top+.5,back_=-2.3/Math.max(1,pitch)-.7,p=(a,b,y)=>put(f,c+a,b,y)
        m.quad(p(-.85,-.45,q),p(.85,-.45,q),p(.85,-.45,q+2.1),p(-.85,-.45,q+2.1),STONE,CASEMENT,1,2,1,7)
        for(const e of [-1,1]){const w=[p(e*.85,-.45,q),p(e*.85,back_,q),p(e*.85,back_,q+2.1),p(e*.85,-.45,q+2.1)];m.quad(...(e>0?w:[w[1],w[0],w[3],w[2]]),slate?ink:STONE)}
        m.quad(p(1.05,-.25,q+2.05),p(1.05,back_,q+2.05),p(0,back_,q+3),p(0,-.25,q+3),ink);m.quad(p(-1.05,back_,q+2.05),p(-1.05,-.25,q+2.05),p(0,-.25,q+3),p(0,back_,q+3),ink);m.tri(p(-1.05,-.3,q+2.05),p(1.05,-.3,q+2.05),p(0,-.3,q+3),STONE)
      }
    })
  }
  if(!o.slopes)return
  const [corners]=o.slopes,ridge=[]
  for(let i=0;i<corners.length;i+=3)if(corners[i+2]/10*pitch>most*.75&&corners[i+2]>25)ridge.push([corners[i]/10,top+Math.min(most,corners[i+2]/10*pitch),corners[i+1]/10])
  for(const [x,y,z] of spaced(ridge,17).slice(0,60)){const f={x,z,ux:1,uz:0};box(m,f,-1.3,1.3,-.5,.5,y-1.6,y+2.4,tint===STONE?'brickwork':tint,STONE);box(m,f,-1.45,1.45,-.65,.65,y+2,y+2.4,STONE)}
}
// The body of an outline with its roof, h to the ridge.
function body(m,parts,h,y,o,{eave=.66,pitch=1.15,bay=4.2,storey=5.2,kind=FRENCH}={}){
  const tint=o.tint||STONE,ink=o.roof||'slate',top=y+h*eave,floors=Math.max(1,Math.round((top-y)/storey))
  for(const part of parts){
    extrude(m,part,y-skirt,top,tint,o.slopes?null:ink,kind,bay,(top-y)/floors,y)
    if(!o.slopes&&part.ring.length===4&&!part.holes.length){const f=frame(part.ring);hip(m,f,-f.l/2-.4,f.l/2+.4,-f.w/2-.4,f.w/2+.4,top,h*(1-eave),ink)}
  }
  if(o.slopes)slopes(m,o.slopes,top,pitch,h*(1-eave),ink)
  if(kind===FRENCH&&h>13)attic(m,parts,top,o,h*(1-eave),pitch,tint,ink)
}
function spire(m,x,z,r,y0,y1,ink='slate',n=8){drum(m,x,z,r,0,y0,y1,ink,n)}
// A drum with windows between columns, a lower storey above it, the dome and its lantern. y is the ground, h the height of the cross.
export function domeOn(m,x,z,r,y,h,from,ink='slate',gilded=false){
  const drumTop=y+from+(h-from)*.36,rise=(h-from)*.36,foot=y+from*(gilded?1:.6),mid_=gilded?y+from+(h-from)*.235:drumTop-r*.32,big=r>9
  drum(m,x,z,r,r,foot,mid_,STONE,24,LATTICE,12,1);drum(m,x,z,r*1.1,r*1.12,mid_-r*.1,mid_,STONE,24);ringLid(m,x,z,r*1.12,r*.9,mid_,STONE,24)
  drum(m,x,z,r*.97,r*.97,mid_,drumTop,STONE,24,WINDOWS,12,1);drum(m,x,z,r*1.03,r*1.05,drumTop-r*.07,drumTop,STONE,24);ringLid(m,x,z,r*1.05,r*.9,drumTop,STONE,24)
  for(let i=0;i<12;i++){
    const t=(i+.5)/12*tau,f={x:x+r*Math.cos(t),z:z+r*Math.sin(t),ux:Math.cos(t),uz:Math.sin(t)},low=Math.max(foot,y+from*.98)
    box(m,f,-.2,r*.06,-r*.09,r*.09,low,mid_-r*.1,STONE)
    if(big)for(const s of [-1,1]){const [px,pz]=spot(f,r*.09,s*r*.055);column(m,px,pz,r*.04,low,mid_-r*.1,STONE,8)}
    // Scrolls hold the upper storey.
    const p=(a,b,q)=>put(f,a,b,q),e=r*.045;for(const s of [-1,1]){const w=[p(-r*.05,s*e,mid_),p(r*.1,s*e,mid_),p(-r*.03,s*e,drumTop-r*.08)];m.tri(...(s>0?w:[w[1],w[0],w[2]]),STONE)}
    m.quad(p(r*.1,e,mid_),p(r*.1,-e,mid_),p(-r*.03,-e,drumTop-r*.08),p(-r*.03,e,drumTop-r*.08),STONE)
  }
  dome(m,x,z,r*.98,drumTop,rise,ink,24)
  // Ribs catch the light.
  for(let i=0;i<12;i++){
    const t=i/12*tau,p=k=>{const a=k/6*Math.PI*.46;return [x+r*1.01*Math.cos(a)*Math.cos(t),drumTop+rise*1.01*Math.sin(a),z+r*1.01*Math.cos(a)*Math.sin(t)]},s=[-Math.sin(t)*r*.03,Math.cos(t)*r*.03]
    for(let k=0;k<6;k++){const a=p(k),b=p(k+1);m.quad([a[0]+s[0],a[1],a[2]+s[1]],[a[0]-s[0],a[1],a[2]-s[1]],[b[0]-s[0],b[1],b[2]-s[1]],[b[0]+s[0],b[1],b[2]+s[1]],'gilt')}
  }
  // Gilded trophies between the ribs.
  if(gilded)for(let i=0;i<12;i++){
    const at=(k,e)=>{const a=k*Math.PI*.46,t=(i+.5+e)/12*tau;return [x+r*1.0*Math.cos(a)*Math.cos(t),drumTop+rise*1.012*Math.sin(a),z+r*1.0*Math.cos(a)*Math.sin(t)]}
    for(const [k0,k1,e0,e1] of [[.1,.2,.06,.17],[.2,.3,.17,.1],[.3,.46,.05,.14],[.46,.58,.14,.04],[.62,.76,.09,.03]])m.quad(at(k0,e0),at(k0,-e0),at(k1,-e1),at(k1,e1),'gilt')
  }
  const l=drumTop+rise*.97,q=r*.2,rest=y+h-l
  drum(m,x,z,q,q,l,l+rest*.5,STONE,10,ARCADE,5,1);dome(m,x,z,q*1.05,l+rest*.5,rest*.18,ink,10);spire(m,x,z,q*.3,l+rest*.66,y+h,'gilt',6)
}
const crenels=(m,f,a,b,y,ink)=>{for(const s of [1,-1])m.quad(put(f,-a,s*b,y),put(f,a,s*b,y),put(f,a,s*b,y+1.5),put(f,-a,s*b,y+1.5),ink,MERLONS,Math.max(1,Math.round(a)),1)}
export const european={
  palace:(m,parts,h,y,o)=>{
    const ridge=o.ridge||h
    body(m,parts,ridge,y,o)
    if(o.block)royalChurch(m,parts,h,y,o)
    else if(o.centre&&o.domeRadius)domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,ridge*.95)
    if(o.rider<=o.year&&o.centre)rider(m,{x:o.centre[0],z:o.centre[1],...ahead(o.ride)},y,o.tall||8)
  },
  // The Place Royale: nine houses on each side with a roof of their own, of brick and stone above arcades. Those in the
  // middle of the north and south sides, for the king and the queen, are higher.
  royale:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring),inner=parts[0].holes[0]?frame(parts[0].holes[0]):{l:f.l-26,w:f.w-26},d=(f.l-inner.l)/2,eave=h*.62
    let g=f
    for(let i=0;i<4;i++,g=side(g)){
      const n=9,step=(g.l-d)/n
      for(let k=0;k<n;k++){
        const a=-g.l/2+step*(k+.5),c={...g,...mid(g,a,-g.w/2+d/2)},high=k===4&&Math.abs(g.uz)<Math.abs(g.ux),top=y+eave+(high?h*.13:0),rise=h*(high?.45:.38),s=step/2,t=d/2-.3
        box(m,c,-s,s,-t,t,y-skirt,y+4.4,STONE,null,ARCADE,step/4,4.4,y);box(m,c,-s,s,-t,t,y+4.4,top,'brickwork',null,FRENCH,step/4,(top-y-4.4)/2)
        cornice(m,c,-s+.3,s-.3,-t,t,y+4.2,.25,.4,STONE);cornice(m,c,-s+.3,s-.3,-t,t,top-.5,.35,.6,STONE);roofOf(m,c,s-.2,t+.3,top+.1,rise)
        for(const e of [-1,1])for(const q of [-.3,.3])dormer(m,c,q*step,e*(t-.4),e,top+.5)
        for(const e of [-1,1])box(m,c,e*(s-1)-.45,e*(s-1)+.45,-1.3,1.3,top+rise*.35,top+rise+1,'brickwork',STONE)
      }
    }
    if(o.rider<=o.year)rider(m,{x:f.x,z:f.z,...ahead(o.ride)},y,o.tall||8)
  },
  domed:(m,parts,h,y,o)=>{
    body(m,parts,h*.46,y,o,{eave:.78,kind:LATTICE,bay:6,storey:9})
    if(o.centre)domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,h*.42)
  },
  church:(m,parts,h,y,o)=>{
    const whole=parts.reduce((a,b)=>Math.abs(frame(b.ring)?.l||0)>Math.abs(frame(a.ring)?.l||0)?b:a),f=axisOf(whole.ring,o.axis??90),{l,w}=f,ridge=o.ridge||h,ink=o.roof||'slate'
    const half=o.plain?w*.34:Math.max(4,w*.17),eave=y+ridge*.7,low=ridge*(o.plain?.7:.36)
    // Aisles and chapels follow the outline, the nave rises above them.
    // Churches of the 17th century have round-headed windows.
    const glass=o.dome||o.round?LATTICE:GOTHIC
    for(const part of parts)extrude(m,part,y-skirt,y+low,STONE,o.slopes?null:ink,glass,5.5,low,y)
    if(o.slopes)slopes(m,o.slopes,y+low,o.plain?1.3:.55,o.plain?ridge*.3:ridge*.12,ink)
    if(!o.plain){
      const west=-l/2+(o.towers?.some(t=>t[0]<-.35&&Math.abs(t[1])>.2&&!(t[5]>o.year))?l*.1:l*.015),east=l/2-half-w*.16,p=(a,b,q)=>put(f,a,b,q)
      box(m,f,west,east,-half,half,y+low-1,eave,STONE,null,glass,5.5,eave-y-low);gable(m,f,west,east,-half-.4,half+.4,eave,ridge*.3,ink,STONE)
      // The round end of the choir.
      for(let i=0;i<8;i++){
        const at=k=>-Math.PI/2+k/8*Math.PI,q=(k,r,t)=>p(east+r*Math.cos(at(k)),r*Math.sin(at(k)),t)
        m.quad(q(i+1,half,y+low-1),q(i,half,y+low-1),q(i,half,eave),q(i+1,half,eave),STONE,glass,1,1);m.tri(q(i+1,half+.4,eave),q(i,half+.4,eave),p(east,0,eave+ridge*.3),ink)
      }
      const cross=l*.06,g=side({...f,...mid(f,cross,0)}),arm=w*.47
      box(m,g,-arm,arm,-half*.92,half*.92,y+low-1,eave,STONE,null,glass,5.5,eave-y-low);gable(m,g,-arm,arm,-half*.95,half*.95,eave,ridge*.29,ink,STONE)
      if(o.buttress){
        // Roses in the arms of the cross, and piers with arches around the choir.
        for(const e of [-1,1]){const c=(b,q)=>put(g,e*(arm+.12),e*b,q),t=half*.72,q=eave-t-1.2,v=y+low*.5;m.quad(c(half*.9,v),c(-half*.9,v),c(-half*.9,eave),c(half*.9,eave),STONE);const d=(b,q)=>put(g,e*(arm+.3),e*b,q);m.quad(d(t,q-t),d(-t,q-t),d(-t,q+t),d(t,q+t),STONE,ROSE);m.quad(d(t,v+1),d(-t,v+1),d(-t,q-t-.6),d(t,q-t-.6),STONE,glass,3,1);for(const b of [-1,1]){const [x,z]=spot(g,e*arm,b*half);box(m,{...g,x,z},-1,1.2,-1,1,y,eave+1,STONE);drum(m,x,z,1.3,0,eave+1,eave+6,STONE,4)}}
        for(let i=1;i<8;i++){
          const t=-Math.PI/2+i/8*Math.PI,c={...f,...mid(f,east,0),ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)},r1=Math.min(w*.45,l/2-east-1.5),u=.5,hi=y+ridge*.6,lo=y+ridge*.5,p=(a,b,q)=>put(c,a,b,q)
          box(m,c,r1-2.2,r1,-.8,.8,y+low-2,y+ridge*.54,STONE);drum(m,...spot(c,r1-1.1,0),1.1,0,y+ridge*.54,y+ridge*.64,STONE,4)
          for(const e of [1,-1]){const q=[p(half,e*u,hi-3),p(r1,e*u,lo-2),p(r1,e*u,lo),p(half,e*u,hi)];m.quad(...(e>0?q:q.reverse()),STONE)}
          m.quad(p(half,u,hi),p(r1,u,lo),p(r1,-u,lo),p(half,-u,hi),STONE)
        }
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
    for(const [a,b,size,part,top,since] of o.towers||[]){
      if(since>o.year)continue
      const s=w*size/2,t={...f,...mid(f,a*l,b*w)},tall=h*part,body_=top==='flat'?tall:tall*(top==='dome'?.86:.6)
      if(top==='flat'){
        // Below a wall with one window on each side, above it the tall double openings of the bells.
        const rest=y+body_*.6,end=y+body_-1.6,b_=s*.1+.35
        box(m,t,-s,s,-s,s,y-skirt,rest,STONE,null,glass,s,body_*.3,y);box(m,t,-s*.96,s*.96,-s*.96,s*.96,rest,end,STONE,null,glass,s,end-rest)
        for(const i of [-1,1])for(const j of [-1,1]){box(m,t,i*s-b_,i*s+b_,j*s-b_,j*s+b_,y-skirt,end,STONE,null,ASHLAR,1.4,.9,y)}
        cornice(m,t,-s,s,-s,s,rest-.4,b_+.2,.8,STONE);cornice(m,t,-s,s,-s,s,end,b_+.2,.7,STONE);box(m,t,-s-b_,s+b_,-s-b_,s+b_,end+.7,y+body_,STONE,null,ARCADE,.9,y+body_-end-.7)
        continue
      }
      box(m,t,-s,s,-s,s,y-skirt,y+body_,STONE,STONE,glass,Math.max(3,s),body_/3,y);cornice(m,t,-s,s,-s,s,y+body_*.66,.4,.6,STONE);cornice(m,t,-s,s,-s,s,y+body_-.8,.5,.8,STONE)
      if(top==='dome'){dome(m,t.x,t.z,s*.95,y+body_,tall*.08,'slate',10);spire(m,t.x,t.z,s*.35,y+tall*.93,y+tall,'slate',6)}
      else drum(m,t.x,t.z,s*1.36,0,y+body_,y+tall,ink,4)
    }
    if(o.facade)westFront(m,f,h,y,o)
    if(o.spire){const [x,z]=spot(f,o.spire[0]*l,0);drum(m,x,z,2.4,2.2,y+ridge*.9,y+ridge+3,'slate',8);spire(m,x,z,2.4,y+ridge+3,y+o.spire[1])}
    if(o.centre&&o.domeRadius)domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,ridge*.9)
  },
  // The palace of the Tuileries: a long wing with a domed pavilion in the middle and high roofs at its ends.
  tuileries:(m,parts,h,y,o)=>{
    const f=frame(parts[0].ring),{l,w}=f,block=(a,rl,rw,eave,top)=>{box(m,f,a-rl,a+rl,-rw,rw,y-skirt,y+eave,STONE,null,FRENCH,4.4,eave/Math.round(eave/6),y);cornice(m,f,a-rl,a+rl,-rw,rw,y+eave-.6,.5,.6,STONE);hip(m,f,a-rl-.4,a+rl+.4,-rw-.4,rw+.4,y+eave,top-eave,'slate')}
    block(0,l/2,w*.36,h*.42,h*.62)
    for(const s of [-1,1]){block(s*l*.44,l*.06,w*.55,h*.6,h*.98);block(s*l*.2,l*.05,w*.42,h*.48,h*.74)}
    box(m,f,-11,11,-w*.55,w*.55,y-skirt,y+h*.62,STONE,STONE,FRENCH,4.4,h*.62/4,y);dome(m,f.x,f.z,11.5,y+h*.62,h*.3,'slate',16);drum(m,f.x,f.z,1.8,0,y+h*.9,y+h,'slate',8)
  },
  // The wall of a quay with its parapet along the shore, and the paved way behind it. The river lies on the side where the land falls.
  quay:(m,way,river,ground)=>{
    const long=way.slice(1).map((p,i)=>Math.hypot(p[0]-way[i][0],p[1]-way[i][1])),all=long.reduce((a,b)=>a+b,0),n=Math.max(2,Math.round(all/14)),deep=11
    const at=d=>{let i=0;while(i<long.length-1&&d>long[i])d-=long[i++];const t=Math.min(1,d/(long[i]||1)),[a,b]=[way[i],way[i+1]];return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]}
    const p=Array.from({length:n+1},(_,i)=>at(all*i/n)),dir=p.map((_,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]})
    let sum=0;p.forEach(([x,z],i)=>{const [u,v]=dir[i];sum+=ground(x-v*14,z+u*14)-ground(x+v*14,z-u*14)})
    const s=sum>0?1:-1,q=(i,b,y)=>[p[i][0]-dir[i][1]*b*s,y,p[i][1]+dir[i][0]*b*s]
    let tops=p.map((_,i)=>Math.max(river+4.5,...[6,deep,deep+4].map(b=>{const [x,,z]=q(i,b,0);return ground(x,z)}))+.15)
    for(let k=0;k<3;k++)tops=tops.map((y,i)=>Math.max(y*.5,(tops[Math.max(0,i-1)]+y+tops[Math.min(n,i+1)])/3))
    const face=(a,b,c,d,...rest)=>m.quad(...(s>0?[a,b,c,d]:[b,a,d,c]),...rest),out=-.4
    for(let i=0;i<n;i++){
      const j=i+1,l=all/n/1.6,h=tops[i]+1-river+2
      m.quad(...(s>0?[q(j,out,river-2),q(i,out,river-2),q(i,out,tops[i]+1),q(j,out,tops[j]+1)]:[q(i,out,river-2),q(j,out,river-2),q(j,out,tops[j]+1),q(i,out,tops[i]+1)]),STONE,ASHLAR,l,h/.6)
      face(q(j,out,tops[j]+1),q(i,out,tops[i]+1),q(i,.15,tops[i]+1),q(j,.15,tops[j]+1),STONE);face(q(i,.15,tops[i]),q(j,.15,tops[j]),q(j,.15,tops[j]+1),q(i,.15,tops[i]+1),STONE)
      face(q(j,.15,tops[j]),q(i,.15,tops[i]),q(i,deep,tops[i]),q(j,deep,tops[j]),'paving',SLABS,all/n/1.4,8)
      face(q(j,deep,tops[j]),q(i,deep,tops[i]),q(i,deep+3,tops[i]-1.6),q(j,deep+3,tops[j]-1.6),'paving')
    }
  },
  // Eight round towers, joined by walls as high as themselves.
  bastille:(m,parts,h,y)=>{
    const f=frame(parts[0].ring),{l,w}=f,a=l/2-5,b=w/2-4,ink=STONE
    extrude(m,{ring:corner(f,a,b),holes:[corner(f,a-4,b-4)]},y-skirt,y+h-1.5,ink,'paving',ASHLAR,3,2.4,y)
    box(m,f,-2,2,-b+3,b-3,y-skirt,y+h-4,ink,'slate')
    for(const s of [-1,1])for(const e of [-1,-.33,.33,1]){const [x,z]=spot(f,e*a,s*b);drum(m,x,z,5.6,5.3,y-skirt,y+h-4,ink,18,ASHLAR,12,12);drum(m,x,z,5.3,5.6,y+h-4,y+h-2.6,ink,18,ARCADE,18,1);drum(m,x,z,5.6,5.5,y+h-2.6,y+h-1.5,ink,18);disc(m,x,z,5.3,y+h-1.6,'paving',18);drum(m,x,z,5.5,5.5,y+h-1.5,y+h,ink,18,MERLONS,14,1)}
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
    box(m,f,-s,s,-s,s,y-skirt,y+h-3,STONE,STONE,GOTHIC,s*2,(h-3)/4,y)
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
// A direction in degrees from north, as the frame of a horse and its rider.
export const ahead=(deg=180)=>{const a=deg*Math.PI/180;return {ux:-Math.cos(a),uz:-Math.sin(a)}}
function dormer(m,f,a,b,s,y){
  const p=(u,v,q)=>put(f,a+u*s,b-s*v,q);m.quad(p(-.75,0,y),p(.75,0,y),p(.75,0,y+1.9),p(-.75,0,y+1.9),STONE,CASEMENT,1,2,1,7)
  for(const e of [-1,1]){const w=[p(e*.75,0,y),p(e*.75,2,y),p(e*.75,2,y+1.9),p(e*.75,0,y+1.9)];m.quad(...(e>0?w:[w[1],w[0],w[3],w[2]]),'slate')}
  m.quad(p(.9,-.2,y+1.9),p(.9,2.4,y+1.9),p(0,2.4,y+2.7),p(0,-.2,y+2.7),'slate');m.quad(p(-.9,2.4,y+1.9),p(-.9,-.2,y+1.9),p(0,-.2,y+2.7),p(0,2.4,y+2.7),'slate');m.tri(p(-.9,-.15,y+1.9),p(.9,-.15,y+1.9),p(0,-.15,y+2.7),STONE)
}
// A steep roof with a short flat ridge, whichever side is longer.
function roofOf(m,f,a,b,y,rise){a>=b?hip(m,f,-a,a,-b,b,y,rise,'slate'):hip(m,side(f),-b,b,-a,a,y,rise,'slate')}
// The front of Notre-Dame: three portals, the row of kings, the rose between two windows, and an open gallery before the towers.
function westFront(m,f,h,y,o){
  const {l,w}=f,[a,b,size]=o.towers[0],s=w*size/2,half=Math.abs(b)*w+s,x=a*l-s,p=(e,v,q)=>put(f,x-e,v,y+q*h)
  const face=(e,b0,b1,q0,q1,kind,wide,high=1)=>m.quad(p(e,b0,q0),p(e,b1,q0),p(e,b1,q1),p(e,b0,q1),STONE,kind,wide,high)
  box(m,f,x-.9,x+s*2,-half,half,y-skirt,y+h*.6,STONE,STONE,ASHLAR,2.4,1,y)
  const gap=half-2*s
  for(const [c,t] of [[-half+s,s*.8],[half-s,s*.8],[0,gap*.92]]){face(1,c-t,c+t,0,.205,PORTAL,1);face(1,c-t*.86,c+t*.86,.285,.465,c?GOTHIC:ASHLAR,c?2:4,c?1:6)}
  face(1,-half,half,.212,.272,STATUES,Math.round(half));face(1.25,-gap*.86,gap*.86,.375-gap*.86/h,.375+gap*.86/h,ROSE,1)
  for(const q of [.206,.274,.47,.598])box(m,f,x-1.7,x,-half-.5,half+.5,y+q*h,y+q*h+.7,STONE)
  // The gallery stands free between the towers.
  face(1.05,-half,half,.482,.595,GOTHIC,Math.round(half*.9));box(m,f,x-1.4,x-1,-half-.2,half+.2,y+h*.608,y+h*.608+1.3,STONE,null,ARCADE,.9,1.3)
  for(const v of [-half,-half+2*s,half-2*s,half])box(m,f,x-2.6,x,v-1,v+1,y-skirt,y+h*.47,STONE,STONE,ASHLAR,2,1,y)
}
// The church under the dome of the Invalides: a square of two storeys, and a front with two rows of columns to the south.
function royalChurch(m,parts,h,y,o){
  let f=frame(parts[0].ring);if(Math.abs(f.uz)<Math.abs(f.ux))f=side(f)
  if(f.uz<0)f={...f,ux:-f.ux,uz:-f.uz}
  f={...f,x:o.centre[0],z:o.centre[1]}
  const [half,high]=o.block,low=high*.52,top=y+high
  box(m,f,-half,half,-half,half,y-skirt,y+low,STONE,null,FRENCH,half/5,low/2,y);box(m,f,-half,half,-half,half,y+low,top-1.4,STONE,'lead',FRENCH,half/5,(high-low-1.4)/2)
  cornice(m,f,-half,half,-half,half,y+low-.8,.7,.9,STONE);cornice(m,f,-half,half,-half,half,top-2,.8,.9,STONE);box(m,f,-half,half,-half,half,top-1.1,top+.5,STONE,null,ARCADE,1.1,1.6)
  // The front steps forward and ends in a gable.
  const e=half+3.2,t=half*.42,p=(a,b,q)=>put(f,a,b,q)
  box(m,f,half,e,-t,t,y-skirt,top-1,STONE,null,ASHLAR,2.4,1,y);for(const b of [-1,1])box(m,f,half,half+1.4,b*half*.72-half*.2,b*half*.72+half*.2,y-skirt,top-1,STONE,null,FRENCH,half*.2,low/2,y)
  m.quad(p(e+.1,2.4,y+1.4),p(e+.1,-2.4,y+1.4),p(e+.1,-2.4,y+low*.68),p(e+.1,2.4,y+low*.68),'shade');m.quad(p(e+.1,2.2,y+low+1.5),p(e+.1,-2.2,y+low+1.5),p(e+.1,-2.2,top-4),p(e+.1,2.2,top-4),STONE,FRENCH,1,1)
  for(let i=1;i<6;i++)box(m,f,e,e+3.6-i*.5,-t-1,t+1,y-3,y+i*.28,STONE)
  for(const [q0,q1] of [[y+1.4,y+low-1.4],[y+low+.4,top-3]]){for(const b of [-.92,-.66,-.36,.36,.66,.92]){const [x,z]=spot(f,e+.9,b*t);column(m,x,z,.62,q0,q1,STONE,10)}box(m,f,half,e+1.7,-t-.6,t+.6,q1,q1+1.4,STONE)}
  pediment(m,f,half-2,e+1.9,-t-.9,t+.9,top-1.6,t*.42,'lead',STONE,'relief',.6)
  domeOn(m,o.centre[0],o.centre[1],o.domeRadius,y,h,high+1.5,'slate',true)
}
