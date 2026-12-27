import {face,facesOf} from './facade.js'
import {arc,ASHLAR,GLASS,outline,PLAIN,SLATE} from './kit.js'

// The cathedral of Saint Vitus in Prague Castle: chapels, flying buttresses, the west front with two spires and the great south
// tower. Drawn along its own axis: u to the choir, v to the south, both in metres from the crossing. Heights as in praguecastle.js.
const STONE='#877b66',PALE='#b09f82',OLD='#575045',ROOF='#66706b',COPPER='#7fb39b',GOLD='#d9b145'
const X=-66.4,Z=-19.9,A=.9345,B=.356
const at=(u,v)=>[X+u*A+v*B,Z-u*B+v*A],to=(u0,v0,u1,v1)=>face(at(u0,v0),at(u1,v1)),ring=list=>list.map(([u,v])=>at(u,v)),box=(u0,u1,v0,v1)=>ring([[u0,v0],[u0,v1],[u1,v1],[u1,v0]])
const FLOOR=54,CHAPEL=72.4,EAVE=94.6,RIDGE=109

export function vitus(k,m,cap){
  const {block,loose}=m,paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  const P=(f,u,y,o=0)=>{const [x,z]=f.at(u,o);return [x,y,z]}
  /** A strip of stone before a window along points [u, y], w wide. */
  const strip=(f,list,w,o)=>{for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2];k.quad(P(f,a[0]-n[0],a[1]-n[1],o),P(f,b[0]-n[0],b[1]-n[1],o),P(f,b[0]+n[0],b[1]+n[1],o),P(f,a[0]+n[0],a[1]+n[1],o))}}
  const bow=(c,y,r,from,to,n=6)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)*Math.PI/180;return [c+r*Math.cos(t),y+r*Math.sin(t)]})
  /** A pointed window with n lights, pointed heads and roses in its arch. Gives the opening for the wall. */
  function light(f,u,y,w,h,n=3,{ink=PALE,deep=.55,rose=true}={}){
    const spring=y+h-w*.86,e=w/n,o=.12-deep
    loose(ink,PLAIN,()=>{
      for(let i=1;i<n;i++)strip(f,[[u-w/2+i*e,y],[u-w/2+i*e,spring]],.15,o)
      for(let i=0;i<n;i++){const c=u-w/2+(i+.5)*e;strip(f,[[c-e/2,spring-.15],[c-e*.3,spring+e*.42],[c,spring+e*.66],[c+e*.3,spring+e*.42],[c+e/2,spring-.15]],.13,o)}
      if(rose&&w>1.6){const r=w*.2;strip(f,bow(u,spring+w*.44,r,0,360,9),.14,o);if(n>3)for(const s of [-1,1])strip(f,bow(u+s*w*.25,spring+w*.2,r*.62,0,360,7),.12,o)}
      // The moulding around the arch stands before the wall.
      const edge=outline('pointed',w+.34,h+.2).slice(2).map(([a,b])=>[a+u,b+y]);strip(f,[[u+w/2+.17,y],...edge,[u-w/2-.17,y]],.26,.07);block(f,u-w/2-.25,u+w/2+.25,y-.22,y,.16)
    })
    return [f.at(u),y,'pointed',w,h,deep,'pane']
  }
  /** A thin tower of stone with a point; s half its width. */
  function pinnacle(x,z,s,y0,y1,tip,ink=OLD){
    loose(ink,PLAIN,()=>{
      if(y1>y0)k.solid([[x-s*A-s*B,z+s*B-s*A],[x-s*A+s*B,z+s*B+s*A],[x+s*A+s*B,z-s*B+s*A],[x+s*A-s*B,z-s*B-s*A]],y0,y1,{under:false})
      k.cone(x,z,s*1.5,s*.9,y1-.1,y1+.3,4);k.cone(x,z,s*1.05,.05,y1+.2,tip,4,{under:false});k.cone(x,z,.05,s*.5,tip-.55,tip-.3,4,{under:false,over:false});k.cone(x,z,s*.5,.03,tip-.3,tip+.05,4,{under:false,over:false})
      if(tip-y1>2.4)for(let j=1;j<4;j++){const y=y1+.2+(tip-y1)*j*.2,q=s*1.05*(1-(y-y1-.2)/(tip-y1-.2));for(const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]])k.cone(x+a*(q+.04),z+b*(q+.04),.13,.02,y,y+.28,3,{under:false,over:false})}
    })
  }
  const spike=(u,v,s,y0,y1,tip,ink)=>pinnacle(...at(u,v),s,y0,y1,tip,ink)
  /** A parapet of open tracery along a face. */
  function rail(f,y,h=1.2,{ink=OLD,every=1.05,o=.1}={}){
    const n=Math.max(1,Math.round(f.long/every)),e=f.long/n
    loose(ink,PLAIN,()=>{block(f,0,f.long,y-.35,y+.08,o+.22,-.1,o);block(f,0,f.long,y+h-.18,y+h,o+.06,o-.16);for(let i=0;i<=n;i++)block(f,Math.max(0,i*e-.07),Math.min(f.long,i*e+.07),y,y+h-.1,o,o-.12);for(let i=0;i<n;i++)strip(f,[[i*e+.05,y+.1],[i*e+e/2,y+h*.62],[(i+1)*e-.05,y+.1]],.11,o-.03)})
  }
  /** Blind arches of thin ribs on a wall. */
  const panel=(f,u0,u1,y0,y1,{every=.9,ink=PALE}={})=>loose(ink,PLAIN,()=>{const n=Math.max(1,Math.round((u1-u0)/every)),e=(u1-u0)/n;for(let i=0;i<=n;i++)strip(f,[[u0+i*e,y0],[u0+i*e,y1-e*.7]],.12,.06);for(let i=0;i<n;i++)strip(f,[[u0+i*e,y1-e*.7],[u0+i*e+e*.2,y1-e*.25],[u0+(i+.5)*e,y1],[u0+(i+.8)*e,y1-e*.25],[u0+(i+1)*e,y1-e*.7]],.12,.06)})
  const wall=(r,y0,y1,openings=[],{ink=STONE,kind=ASHLAR,...o}={})=>paint(ink,kind,()=>k.solid(r,y0,y1,{openings,...o}))
  const course=(r,y,ink=PALE,h=.35,o=.22)=>loose(ink,PLAIN,()=>{for(const f of facesOf(r))block(f,-o*.6,f.long+o*.6,y,y+h,o,-.1,o*.4)})
  /** A pyramid of copper or slate over a chapel. */
  const tent=(r,y,u,v,tip,ink)=>{const c=[...at(u,v),tip];cap(r.map((q,i)=>[[...q,y],[...r[(i+1)%r.length],y],c]),y-.1,{ink,over:0})}
  /** A pier with its spire from [u, v] to the clerestory at [a, b], with two flying arches. */
  function flyer(u,v,a,b,{near=.62,out=1}={}){
    const l=Math.hypot(u-a,v-b),d=[(u-a)/l,(v-b)/l],s=[-d[1],d[0]],q=(e,w)=>[a+d[0]*e+s[0]*w,b+d[1]*e+s[1]*w],body=(e0,e1,w)=>{const r=ring([q(e0,-w),q(e0,w),q(e1,w),q(e1,-w)]);return r.reduce((t,p,i)=>t+p[0]*r[(i+1)%4][1]-r[(i+1)%4][0]*p[1],0)>0?r.reverse():r}
    paint(OLD,ASHLAR,()=>{k.solid(body(l-3.6,l+out,.62),FLOOR,CHAPEL+1.4);k.solid(body(l-3.4,l,.56),CHAPEL+1.3,81);k.solid(body(l-3.2,l-1.2,.5),80.9,88.6)})
    pinnacle(...at(...q(l+out-.55,0)),.36,CHAPEL+1.3,78.2,81.6);pinnacle(...at(...q(l-.55,0)),.4,80.9,85.4,89.8);pinnacle(...at(...q(l-2.2,0)),.5,88.5,92.4,98.2)
    for(const w of [-.62,.62])pinnacle(...at(...q(l-1.3,w)),.16,80,83.6,86)
    // Arches: a sloping back and a hollow underside.
    const frame={...(()=>{const [x,z]=at(a,b),[x1,z1]=at(u,v),h=Math.hypot(x1-x,z1-z);return {x,z,ux:(x1-x)/h,uz:(z1-z)/h}})()},e=l-2.9
    paint(OLD,ASHLAR,()=>{for(const [y0,y1] of [[80.4,84.4],[86.6,91]]){const top=[[e,y0+.9],[-.1,y1+.5]],low=Array.from({length:6},(_,i)=>{const t=i/5;return [-.1+(e+.1)*t,y1-.6-(y1-.6-y0+1.7)*(1-Math.sqrt(1-t*t))]});k.plate(frame,[...low,...top],[],near)}})
  }

  /* ---- Outer ring of chapels ---- */
  const bay=(u0,u1,side,depth,{n=3,wide=2.9,ink=STONE,copper=COPPER}={})=>{
    const r=side>0?box(u0,u1,5.4,depth):box(u0,u1,-depth,-5.4),f=side>0?to(u0,depth,u1,depth):to(u1,-depth,u0,-depth),c=f.long/2
    wall(r,FLOOR,CHAPEL,[light(f,c,60.6,Math.min(wide,f.long-1.4),9.4,n)],{ink});rail(f,CHAPEL,1.2);tent(r,CHAPEL,(u0+u1)/2,side*(depth-6.6),80,copper)
  }
  const N=[-41.4,-34.2,-27.3,-19.7],W=[-41.4,-34.4],Q=[13.7,21.1,28.4,35.4,42.7]
  bay(-51,-42,-1,18.9);for(let i=0;i<3;i++)bay(N[i]+.6,N[i+1]-.6,-1,18.6);bay(-19.1,-6.9,-1,18.4,{n:4,wide:3.4})
  bay(-51,-42,1,19.9,{copper:ROOF});bay(-40.8,-35,1,19.9,{copper:ROOF});bay(-33.8,-28.2,1,19.9,{copper:ROOF})
  for(let i=0;i<4;i++){bay(Q[i]+.6,Q[i+1]-.6,1,20.4,{ink:OLD});bay(Q[i]+.6,Q[i+1]-.6,-1,19.6,{ink:STONE})}
  bay(5,13.1,-1,22,{ink:STONE});bay(5,13.1,1,26.6,{ink:OLD,n:2,wide:2})
  for(const [u,v] of [...N.map(u=>[u,-18.8]),...W.map(u=>[u,20]),...Q.map(u=>[u,20.4]),...Q.map(u=>[u,-19.4])])flyer(u,v,u,Math.sign(v)*5.9)
  // Chapels around the choir, each with five sides.
  const M=[43,0],polar=(r,a)=>[M[0]+r*Math.cos(a/57.2958),M[1]+r*Math.sin(a/57.2958)],apse=[-90,-54,-18,18,54,90].map(a=>polar(5.8,a)),ways=[-72,-36,0,36,72]
  for(const a of ways){
    const c=polar(12.6,a),o=[-126,-63,0,63,126].map(t=>{const w=(a+t/1.0)/57.2958,r=Math.abs(t)>100?6.6:5;return [c[0]+r*Math.cos(w),c[1]+r*Math.sin(w)]}),r=ring([...o].reverse())
    const fs=facesOf(r),open=[];fs.forEach((f,i)=>{if(i<4&&f.long>3)open.push(light(f,f.long/2,60.4,Math.min(2.1,f.long-1.5),9.6,2))})
    wall(r,FLOOR,CHAPEL,open);fs.forEach((f,i)=>{if(i<4){rail(f,CHAPEL,1.15);loose(PALE,PLAIN,()=>block(f,-.35,.35,56,CHAPEL-.4,.5))}});tent(r,CHAPEL,...polar(11.2,a),79.4,COPPER)
  }
  for(const a of [-90,-54,-18,18,54,90])if(Math.abs(a)<80)flyer(...polar(17.2,a),...polar(6,a),{out:.8})
  wall(ring([[42,-14],[42,14],...[75,45,15,-15,-45,-75].map(a=>polar(12.6,a))]),FLOOR,CHAPEL)
  wall(box(-50,42,-13,13),FLOOR,CHAPEL)

  /* ---- Nave, choir and transept above the chapels ---- */
  const body=(r,list)=>{wall(r,CHAPEL-1,EAVE,list)}
  const clear=(u0,u1,side,cs)=>{const f=side>0?to(u0,5.8,u1,5.8):to(u1,-5.8,u0,-5.8);rail(f,EAVE,1.7,{every:.95});const at=c=>side>0?c-u0:u1-c;for(const [c,w] of cs)panel(f,at(c)-w/2-.5,at(c)+w/2+.5,92.2,94.2,{every:.8,ink:STONE});return cs.map(([c,w])=>light(f,at(c),79.6,w,12.2,w>4?5:4))}
  body(box(-52,-6.4,-5.8,5.8),[...clear(-52,-6.4,-1,[[-46,5],[-37.8,4.8],[-30.7,4.6],[-23.5,4.8],[-16.2,4.6],[-10.2,3.4]]),...clear(-52,-6.4,1,[[-46,5],[-37.9,4.8],[-30.8,4.6]])])
  const choir=ring([[3.9,-5.8],[3.9,5.8],...[...apse].reverse()]),cf=facesOf(choir)
  wall(choir,CHAPEL-1,EAVE,[...clear(3.9,43,1,[[9.4,5],[17.4,5],[24.8,4.9],[31.9,4.8],[39,4.8]]),...clear(3.9,43,-1,[[9.4,5],[17.4,5],[24.8,4.9],[31.9,4.8],[39,4.8]]),...cf.slice(2,7).map(f=>light(f,f.long/2,79.6,2.7,12.2,3))]);cf.slice(2,7).forEach(f=>rail(f,EAVE,1.7,{every:.95}))
  for(const u of [...N,-13.2,...Q])spike(u,-5.9,.3,92,96.8,100.6);for(const u of [...W,-27.5,...Q])spike(u,5.9,.3,92,96.8,100.6);for(const a of [-54,-18,18,54])spike(...polar(6.1,a),.3,92,96.8,100.6)
  const south=to(-6.9,27.2,4.4,27.2),north=to(4.4,-22.4,-6.9,-22.4),east=to(4.4,27.2,4.4,5.8),ne=to(4.4,-5.8,4.4,-22.4),nw=to(-6.9,-22.4,-6.9,-5.8)
  wall(box(-6.9,4.4,-22.4,27.2),FLOOR,EAVE,[light(south,5.65,75.6,7.6,16,8),light(north,5.65,66,7.4,25,8),light(east,16.4,79.6,4.2,12,4),light(east,8,79.6,4.2,12,4),light(ne,4,79.6,4,12,4),light(ne,11.6,79.6,4,12,4),light(nw,5,79.6,4,12,4),light(nw,12.6,79.6,4,12,4)])
  for(const f of [south,north,east,ne,nw,to(-6.9,5.8,-6.9,27.2)])rail(f,EAVE,1.7,{every:.95});panel(south,.8,10.5,92.6,94.3,{every:.8});panel(north,.8,10.5,92,94.3,{every:.8})
  loose(PALE,PLAIN,()=>{for(const f of [south,north])strip(f,[[1.2,f===south?88.6:88],[3.4,91.8],[5.65,EAVE+1.4],[7.9,91.8],[10.1,f===south?88.6:88]],.3,.18)})
  // Turrets at the corners of the transept.
  for(const [u,v,hat] of [[-7.4,-22.8,1],[4.9,-22.8,1],[4.9,27.4,0]]){const [x,z]=at(u,v);paint(OLD,ASHLAR,()=>{k.cone(x,z,1.75,1.6,FLOOR,94,8);k.cone(x,z,1.5,1.5,hat?98.4:94,hat?98.8:96,8)});loose(OLD,PLAIN,()=>{for(let i=0;i<8;i++){const [a,b]=[Math.sin(i*.7854)*1.4,Math.cos(i*.7854)*1.4];k.beam([x+a,hat?94:95.8,z+b],[x+a,98.5,z+b],.24)}for(const y of [76,82,88,93.8])k.cone(x,z,1.95,1.75,y,y+.4,8)});if(hat){loose(OLD,PLAIN,()=>k.cone(x,z,.6,.6,94,98.6,6));loose(COPPER,PLAIN,()=>k.cone(x,z,2,.1,98.8,100.2,8))}else for(let i=0;i<8;i+=2)pinnacle(x+Math.sin(i*.7854)*1.4,z+Math.cos(i*.7854)*1.4,.2,98.4,99,101)}
  for(const v of [12,19])spike(4.6,v,.32,90,97,100.8);for(const v of [-11.5,-17])for(const u of [-7.1,4.6])spike(u,v,.32,90,97,100.8)

  /* ---- Roofs with their pattern of lozenges ---- */
  const E=EAVE+.55,w=5.3,on=(u,v,y)=>[...at(u,v),y],T=-1.25,t=5.2
  cap([[on(-60,-w,E),on(-60,0,RIDGE),on(T-t,0,RIDGE),on(T-t,-w,E)],[on(-60,w,E),on(T-t,w,E),on(T-t,0,RIDGE),on(-60,0,RIDGE)]],E-.2,{ink:ROOF,over:0})
  const rim=[...apse].map(([u,v])=>on(M[0]+(u-M[0])*.9,v*.9,E)),tip=on(40.4,0,RIDGE)
  cap([[on(T+t,-w,E),on(T+t,0,RIDGE),tip,rim[0]],[on(T+t,w,E),rim[5],tip,on(T+t,0,RIDGE)],...rim.slice(0,5).map((q,i)=>[q,rim[i+1],tip])],E-.2,{ink:ROOF,over:0})
  const s0=on(T,21.4,RIDGE),n0=on(T,-16.8,RIDGE);cap([[on(T-t,26.8,E),on(T+t,26.8,E),s0],[on(T+t,-22,E),on(T-t,-22,E),n0],[on(T-t,-22,E),on(T-t,26.8,E),s0,n0],[on(T+t,26.8,E),on(T+t,-22,E),n0,s0]],E-.2,{ink:ROOF,over:0})
  /** Light lines of slate over a sloping face with the corners a, b of the eaves and c, d of the ridge. */
  function lozenges(a,b,c,d,n){const p=(s,h)=>{const e=a.map((q,i)=>q+(b[i]-q)*s),r=d.map((q,i)=>q+(c[i]-q)*s),v=e.map((q,i)=>q+(r[i]-q)*h);return [v[0],v[2]+.06,v[1]]},l=(s0,h0,s1,h1)=>{const [q,r]=[p(s0,h0),p(s1,h1)],g=.075;k.quad(q,r,[r[0],r[1]+g*2,r[2]],[q[0],q[1]+g*2,q[2]]);k.quad(r,q,[q[0],q[1]+g*2,q[2]],[r[0],r[1]+g*2,r[2]])};loose('#a9b1a8',PLAIN,()=>{const rows=4;for(let i=0;i<n;i++)for(let j=0;j<rows;j++){l(i/n,j/rows,(i+.5)/n,(j+.5)/rows);l((i+1)/n,j/rows,(i+.5)/n,(j+.5)/rows);l((i+.5)/n,(j+.5)/rows,i/n,(j+1)/rows);l((i+.5)/n,(j+.5)/rows,(i+1)/n,(j+1)/rows)}})}
  lozenges(on(-52,w,E),on(T-t,w,E),on(T-t,0,RIDGE),on(-52,0,RIDGE),13);lozenges(on(T-t,-w,E),on(-52,-w,E),on(-52,0,RIDGE),on(T-t,0,RIDGE),13);lozenges(on(T+t,w,E),rim[5],tip,on(T+t,0,RIDGE),10);lozenges(rim[0],on(T+t,-w,E),on(T+t,0,RIDGE),tip,10);lozenges(on(T+t,26.8,E),on(T+t,w,E),on(T+t,w,RIDGE),s0,5);lozenges(on(T+t,-w,E),on(T+t,-22,E),n0,on(T+t,-w,RIDGE),4)
  loose(ROOF,PLAIN,()=>{const comb=(a,b)=>{const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/1.1);k.beam([a[0],RIDGE+.05,a[1]],[b[0],RIDGE+.05,b[1]],.22,.18);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;k.cone(x,z,.09,.02,RIDGE+.1,RIDGE+.85,4,{under:false,over:false});k.cone(x,z,.16,.02,RIDGE+.35,RIDGE+.6,4,{under:false,over:false})}};comb(at(-56,0),at(-3.6,0));comb(at(1.4,0),at(40.4,0));comb(at(T,-16.8),at(T,-2.4));comb(at(T,2.4),at(T,21.4))})
  loose('#4b5a54',PLAIN,()=>{for(const [u,v] of [[40.4,0],[T,21.4],[T,-16.8]]){const [x,z]=at(u,v);k.beam([x,RIDGE,z],[x,RIDGE+3,z],.12);k.beam([x-.5,RIDGE+2.2,z],[x+.5,RIDGE+2.2,z],.1)}})
  // Ridge turret of copper over the crossing.
  {const [x,z]=at(T,0),ribs=(r0,r1,y0,y1,s=.16)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;k.beam([x+Math.sin(a)*r0,y0,z+Math.cos(a)*r0],[x+Math.sin(a)*r1,y1,z+Math.cos(a)*r1],s)}}
    paint(COPPER,PLAIN,()=>{k.cone(x,z,2.6,1.75,105.5,111,8);k.cone(x,z,1.25,1.25,111,118.4,8);k.cone(x,z,1.5,.1,120.8,137,8);k.cone(x,z,1.9,1.9,110.9,111.3,8);k.cone(x,z,1.8,1.8,115.4,115.7,8);k.cone(x,z,1.75,1.55,118.2,121,8)})
    loose(COPPER,PLAIN,()=>{ribs(1.75,1.75,111,118.4);ribs(1.55,.08,121,136.6,.12);for(let i=0;i<8;i++){const a=i*Math.PI/4;pinnacle(x+Math.sin(a)*1.85,z+Math.cos(a)*1.85,.13,117,119,121.4,COPPER);for(let j=0;j<7;j++){const q=1.5*(1-j/8),y=122+j*2;k.cone(x+Math.sin(a)*(q+.05),z+Math.cos(a)*(q+.05),.2,.03,y,y+.35,3,{under:false,over:false})}}});loose('#2d3a37',GLASS,()=>{for(let i=0;i<8;i++){const f=face([x+Math.sin(i*Math.PI/4)*1.27-Math.cos(i*Math.PI/4)*-.32,z-Math.cos(i*Math.PI/4)*1.27+Math.sin(i*Math.PI/4)*.32],[x+Math.sin(i*Math.PI/4)*1.27+Math.cos(i*Math.PI/4)*-.32,z-Math.cos(i*Math.PI/4)*1.27-Math.sin(i*Math.PI/4)*.32]);block(f,.05,.59,111.8,115,.03);block(f,.05,.59,116,118,.03)}});loose(GOLD,PLAIN,()=>k.cone(x,z,.28,.28,137,137.5,8));loose('#4b5a54',PLAIN,()=>{k.beam([x,137.4,z],[x,140,z],.1);k.beam([x-.45,139,z],[x+.45,139,z],.09)})}

  /* ---- West front ---- */
  const front=to(-61.3,-6,-61.3,6)
  wall(box(-61.3,-51.5,-6,6),FLOOR,CHAPEL,[[front.at(6),57.2,'pointed',3.4,7.6,1.6,'door']],{ink:PALE});wall(box(-61.3,-51.5,-6,6),CHAPEL,96.4)
  {const c=6,y=81.8,R=4.95,pt=(q,a,o)=>P(front,c+Math.cos(a)*q,y+Math.sin(a)*q,o);loose('#39424a',GLASS,()=>k.polygon(Array.from({length:28},(_,i)=>pt(R,i/28*6.2832,.06))))
    loose(PALE,PLAIN,()=>{const circle=(cx,cy,q,n,w,o)=>strip(front,bow(cx,cy,q,0,360,n),w,o);circle(c,y,R+.1,28,.5,.16);circle(c,y,1.9,16,.24,.13);circle(c,y,.55,8,.16,.12);for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/2,b=a+Math.PI/8,x=c+Math.cos(a)*3.35,q=y+Math.sin(a)*3.35;circle(x,q,1.12,10,.18,.13);circle(x,q,.45,6,.11,.1);strip(front,[[c+Math.cos(b)*1.95,y+Math.sin(b)*1.95],[c+Math.cos(b)*4.8,y+Math.sin(b)*4.8]],.16,.12);strip(front,[[c+Math.cos(a)*.6,y+Math.sin(a)*.6],[c+Math.cos(a)*1.85,y+Math.sin(a)*1.85]],.13,.11)}strip(front,[[.6,81.6],...bow(c,81.6,5.6,180,90,8).slice(1),...bow(c,81.6,5.6,90,0,8).slice(1)],.35,.2)})}
  panel(front,.5,11.5,73.8,76.2,{every:.85});panel(front,.6,11.4,89.2,92.2,{every:.8});panel(front,.6,11.4,92.6,95.6,{every:.7});rail(front,96.4,1.3);loose(PALE,PLAIN,()=>strip(front,[[1,89],[3.8,91.4],[6,96.2],[8.2,91.4],[11,89]],.32,.24))
  // Gable of the nave.
  {const g=to(-60,-5.7,-60,5.7);paint(STONE,ASHLAR,()=>k.plate(g.frame(5.7,-.3),[[-5.7,96],[5.7,96],[0,110.4]],[],.6));for(const [y,h] of [[97.4,3],[101,2.8],[104.4,2.6]]){const r=5.7*(1-(y+h*.8-96)/14.4);panel(g,5.7-r,5.7+r,y,y+h,{every:.85})}loose(OLD,PLAIN,()=>{for(const s of [-1,1]){k.beam(P(g,5.7+s*5.8,96,-.3),P(g,5.7,110.6,-.3),.5,.4);for(let i=1;i<10;i++){const q=P(g,5.7+s*5.8*(1-i/10),96+14.6*i/10+.2,-.3);k.cone(q[0],q[2],.24,.04,q[1],q[1]+.6,4,{under:false,over:false})}}});pinnacle(...g.at(5.7,-.3),.3,109.6,110.6,112.6)}
  /** A portal with its steep gable. */
  function portal(f,c,wide,spring,tipY){
    loose(PALE,PLAIN,()=>{for(const [r,o] of [[.35,.3],[.8,.55],[1.3,.85]])strip(f,[[c+wide/2+r,57],...outline('pointed',wide+2*r,spring+wide*.86-57+r).slice(2).map(([a,b])=>[a+c,b+57]),[c-wide/2-r,57]],.42,o);for(const s of [-1,1]){k.beam(P(f,c+s*(wide/2+2.2),spring-1.4,.8),P(f,c,tipY,.8),.45,.34);for(let i=1;i<8;i++){const q=P(f,c+s*(wide/2+2.2)*(1-i/8),spring-1.4+(tipY-spring+1.4)*i/8+.15,.85);k.cone(q[0],q[2],.2,.03,q[1],q[1]+.5,4,{under:false,over:false})}}const h=tipY-spring;strip(f,bow(c,spring+h*.52,h*.16,0,360,12),.2,.5)})
    pinnacle(...f.at(c,.8),.26,tipY-.6,tipY,tipY+2);for(const s of [-1,1])pinnacle(...f.at(c+s*(wide/2+2.3),.7),.38,57,spring-.6,spring+3.4,PALE)
  }
  portal(front,6,3.4,61.9,74);rail(front,CHAPEL,1.2,{o:.9})
  // Towers.
  for(const s of [-1,1]){
    const V=s*10.75,b=box(-61.4,-51.6,V-4.85,V+4.85),fs=facesOf(b),lower=box(-61.6,-51.6,V-5.4+(s<0?0:.6),V+5.4-(s<0?.6:0)),wf=facesOf(lower)[0],wide=facesOf(lower),outer=s>0?1:3
    wall(lower,FLOOR,CHAPEL,[[wf.at(wf.long/2),57.2,'pointed',2.4,6,1.4,'door'],light(wide[outer],5,60.6,3,9.4,3)],{ink:PALE});portal(wf,wf.long/2,2.4,61,70.4);wide.forEach((f,i)=>i!==(s>0?3:1)&&rail(f,CHAPEL,1.2,{o:i?.2:.5}))
    wall(b,CHAPEL-.5,97.6,[light(fs[0],4.85,76.6,2.6,12.6,2),light(fs[outer],4.9,76.6,2.6,12.6,2)]);for(const i of [0,outer]){panel(fs[i],1.4,8.4,92.2,96.4,{every:1});loose(PALE,PLAIN,()=>strip(fs[i],[[2.6,88],[3.8,90],[4.85,92.2],[5.9,90],[7.1,88]],.24,.16))}
    course(b,97.4,PALE,.4,.3);for(const i of [0,1,2,3])rail(fs[i],97.8,1.1)
    // Buttresses at the corners step back to the top.
    for(const [u,v] of [[-61.4,V-4.85],[-61.4,V+4.85],[-51.6,V-4.85],[-51.6,V+4.85]]){const o=u<-56?-1:1,q=v<V?-1:1,inner=q!==s;for(const [du,dv,on] of [[o,0,1],[0,q,!inner]])if(on)for(const [out,y0,y1,h] of [[2.5,FLOOR,CHAPEL+1.6,.85],[1.9,CHAPEL,81,.7],[1.35,80.5,88.6,.6],[.8,88,96.4,.5]]){const cu=u+du*out/2-(du?0:o*.7),cv=v+dv*out/2-(dv?0:q*.7),hu=du?out/2:h,hv=dv?out/2:h;paint(y0<60?PALE:OLD,ASHLAR,()=>k.solid(box(cu-hu,cu+hu,cv-hv,cv+hv),y0,y1));spike(cu+du*(out/2-.35),cv+dv*(out/2-.35),.32,y1,y1+1.6,y1+4.6)}
      spike(u-o*.5,v-q*.5,.62,97.5,106,112.4);spike(u-o*1.6,v-q*.2,.28,97.5,102,105.4);spike(u-o*.2,v-q*1.6,.28,97.5,102,105.4)}
    // Two storeys with eight sides and the openwork spire.
    const [x,z]=at(-56.5,V),turn=20.9+22.5,oct=(r,y0,y1,a,b)=>{const r8=arc(x,z,r,-turn,360-turn,8).reverse(),f8=facesOf(r8);wall(r8,y0,y1,f8.map(f=>light(f,f.long/2,a,f.long-1.3,b-a,2)),{ink:OLD});course(r8,y1-.3,OLD,.4,.3);f8.forEach(f=>rail(f,y1+.1,1,{ink:OLD,every:.9}));return r8}
    for(const q of oct(4.35,97.6,115,99.4,112.6)){pinnacle(q[0],q[1],.34,97.6,115.4,119.4);const c=[x+(q[0]-x)*1.22,z+(q[1]-z)*1.22];pinnacle(...c,.24,97.6,105.5,109)}
    for(const q of oct(3.25,115,122.4,116,121.3))pinnacle(q[0],q[1],.24,115,123,126)
    paint(OLD,PLAIN,()=>k.cone(x,z,2,.12,122.4,139.4,8));loose(OLD,PLAIN,()=>{const p=(i,q,y)=>{const a=i*Math.PI/4+(turn/57.3);return [x+Math.sin(a)*q,y,z-Math.cos(a)*q]},reach=y=>2.95*(1-(y-122.4)/17.8);for(let i=0;i<8;i++){k.beam(p(i,2.95,122.4),p(i,.12,139.6),.26);for(let j=0;j<9;j++){const y=123.4+j*1.75;k.beam(p(i,reach(y),y),p(i+1,reach(y),y),.14);const [a,,b]=p(i,reach(y)+.14,y);k.cone(a,b,.26,.05,y+.4,y+.85,4,{under:false,over:false})}}k.cone(x,z,.2,.55,139.4,139.9,6);k.cone(x,z,.55,.1,139.9,140.5,6);k.beam([x,140,z],[x,141.6,z],.16);k.beam([x-.5,141,z],[x+.5,141,z],.16)})
  }

  /* ---- Golden Gate and great south tower ---- */
  {const f=to(-7.6,31.6,5,31.6),us=[2.5,6.3,10.1];wall(box(-7.6,5,26.8,31.6),FLOOR,CHAPEL,[...us.map((u,i)=>[f.at(u),57,'pointed',i===1?2.9:2.7,i===1?7.6:7.1,3.6,'dark']),...[3.4,9.2].map(u=>[f.at(u),67.6,'round',.8,1.9,.6,'pane'])],{ink:PALE});rail(f,CHAPEL,1.3);rail(to(5,31.6,5,27),CHAPEL,1.3);rail(to(-7.6,27,-7.6,31.6),CHAPEL,1.3)
    // The mosaic of the Last Judgement.
    const tile=(a,b,y0,y1,ink)=>loose(ink,PLAIN,()=>k.quad(P(f,a,y0,.05),P(f,b,y0,.05),P(f,b,y1,.05),P(f,a,y1,.05)));for(const [a,b] of [[.7,4.3],[4.6,8],[8.3,11.9]]){tile(a,b,65.1,67.4,'#8c8a72');tile(a,b,69.6,71.4,'#a98f4e');if(a>4&&a<5)tile(a,b,67.4,69.6,'#b49146');else{tile(a,a+2,67.4,69.6,'#9a7f4c');tile(a+3.3>b?b-.2:a+3.3,b,67.4,69.6,'#9a7f4c')}}tile(5.5,7.1,68,71,'#56729a');loose('#c58c4f',PLAIN,()=>{for(let i=0;i<22;i++){const u=1+i*.5;if(u<11.7)block(f,u,u+.2,65.4+(i%3)*.4,66.3+(i%3)*.4,.08)}});loose(GOLD,PLAIN,()=>strip(f,bow(6.3,69.5,1.05,0,360,12),.12,.09))
    for(const u of [.2,4.4,8.2,12.4])loose(PALE,PLAIN,()=>block(f,u-.3,u+.3,56,CHAPEL,.7));for(const u of [-7.6,5])spike(u,31.4,.4,CHAPEL,75.6,79.4)
    const o=[5.2,28.6];paint(OLD,ASHLAR,()=>{k.solid(box(4.4,6,28,31.9),FLOOR,74);k.solid(box(4.4,5.8,27.4,30),73.6,88)});spike(5.2,31.2,.5,74,78,82.4);spike(5.1,29.4,.55,88,93,98.6)}
  {const u0=-23.6,u1=-7.8,v0=12.4,v1=28,b=box(u0,u1,v0,v1),fs=facesOf(b),c=(u0+u1)/2,d=(v0+v1)/2
    const base=box(-25.6,-7.4,v0,29.2),bs=to(-25.6,29.2,-7.4,29.2),bw=to(-25.6,v0,-25.6,29.2);wall(base,FLOOR,73.4,[light(bs,11.2,61.4,2.7,7.6,3),[bs.at(9.6),57,'round',1.3,2.4,.8,'door']],{ink:PALE});for(const f of [bs,bw])rail(f,73.4,1.3);loose(PALE,PLAIN,()=>strip(bs,[[7.8,57],[7.8,66],[8.6,69],[10,70.6],[11.2,71.2],[12.4,70.6],[13.8,69],[14.6,66],[14.6,57]],.4,.14))
    wall(b,72,114.6,[0,1].flatMap(i=>{const f=fs[i],h=f.long/2;return [[f.at(h),76.6,'pointed',4,12,.7,'dark'],[f.at(h),97.6,'pointed',4.6,13.6,.9,'pane']]}).concat([2,3].map(i=>[fs[i].at(fs[i].long/2),98.4,'pointed',4.4,12.6,.9,'pane'])))
    for(const i of [0,1,2,3]){const f=fs[i],h=f.long/2
      if(i<2){loose(GOLD,PLAIN,()=>{if(i===1){for(let j=0;j<5;j++)strip(f,[[h-1.6+j*.8,76.7],[h-1.6+j*.8,j%4?87:85.6]],.16,-.5);for(let y=77.4;y<87.6;y+=.9)strip(f,[[h-1.85,y],[h+1.85,y]],.14,-.48);for(let y=77.8;y<87;y+=1.8)for(const s of [-1,0,1])strip(f,bow(h+s*1.1,y+.4,.42,0,360,6),.12,-.46)}})
        if(i===0)loose(PALE,PLAIN,()=>{for(const s of [-1,0,1])strip(f,[[h+s,76.6],[h+s,85.6]],.15,-.5);strip(f,bow(h,87,.8,0,360,9),.14,-.5)})
        loose(PALE,PLAIN,()=>{strip(f,[[h-3,76.4],[h-3,85.4],[h-2.4,88.6],[h-1.2,90.8],[h,91.9],[h+1.2,90.8],[h+2.4,88.6],[h+3,85.4],[h+3,76.4]],.42,.16)});panel(f,2.6,f.long-2.6,92.2,95.8,{every:1.1});rail(f,96.4,.9,{o:.3})
        if(i===1){loose(GOLD,PLAIN,()=>{strip(f,bow(h,94,1.25,0,360,14),.16,.24);strip(f,[[h,94],[h+.8,94.7]],.14,.26)})}}
      loose(PALE,PLAIN,()=>{strip(f,[[h-3.3,97.4],[h-3.3,106.6],[h-2.5,110],[h-1.2,112],[h,113],[h+1.2,112],[h+2.5,110],[h+3.3,106.6],[h+3.3,97.4]],.4,.14);strip(f,[[h,97.6],[h,102.6]],.4,-.6);for(const s of [-1,1])strip(f,[[h+s*1.15-1,101.4],[h+s*1.15-.6,102.5],[h+s*1.15,103],[h+s*1.15+.6,102.5],[h+s*1.15+1,101.4]],.3,-.55)})
      loose(GOLD,PLAIN,()=>{for(const s of [-1,1])for(let y=98;y<101.6;y+=.75)for(const q of [-.6,0,.6])strip(f,[[h+s*1.15+q-.16,y],[h+s*1.15+q+.16,y]],.3,-.7)})
      // Clock with a golden ring.
      loose('#2a2f33',PLAIN,()=>k.polygon(Array.from({length:20},(_,j)=>P(f,h+Math.cos(j/20*6.2832)*2.05,106+Math.sin(j/20*6.2832)*2.05,.02))));loose(GOLD,PLAIN,()=>{strip(f,bow(h,106,2,0,360,20),.14,.06);strip(f,bow(h,106,1.25,0,360,16),.08,.06);for(let j=0;j<12;j++){const a=j*Math.PI/6;strip(f,[[h+Math.cos(a)*1.4,106+Math.sin(a)*1.4],[h+Math.cos(a)*1.85,106+Math.sin(a)*1.85]],.2,.06)}strip(f,[[h-.2,105.8],[h+1,106.9]],.14,.08);strip(f,[[h+.1,106.2],[h-.9,104.6]],.14,.08)})}
    // Corner buttresses with thin spires in several storeys.
    for(const [u,v,o,q] of [[u0,v1,-1,1],[u1,v1,1,1],[u0,v0,-1,-1],[u1,v0,1,-1]])for(const [du,dv] of [[o,0],[0,q]]){if((o>0&&du)||(q<0&&dv))continue
      for(const [out,y0,y1,h] of [[q>0&&o<0?4:2.4,FLOOR,74.6,1.5],[2.3,74,84,1.25],[1.7,83.5,94.4,1.1],[1.1,94,104,.95],[.55,103.5,112.4,.8]]){const cu=u+du*out/2-(du?0:o*h),cv=v+dv*out/2-(dv?0:q*h),hu=du?out/2:h,hv=dv?out/2:h;paint(y0<60?PALE:OLD,ASHLAR,()=>k.solid(box(cu-hu,cu+hu,cv-hv,cv+hv),y0,y1));for(const s of [-1,1])spike(cu+du*(out/2-.3)+(du?0:s*(h-.3)),cv+dv*(out/2-.3)+(dv?0:s*(h-.3)),.27,y1,y1+1.8,y1+4.6)}}
    // Renaissance storey with loggias, then the helm of copper.
    const top=box(u0+.3,u1-.3,v0+.3,v1-.3),ts=facesOf(top);wall(top,114.4,119.8,ts.flatMap(f=>[-2.6,0,2.6].map(s=>[f.at(f.long/2+s),115.5,'rect',2,2.7,1.2,'dark'])),{ink:'#c3a878'});course(top,114.4,PALE,.4,.25);for(const f of ts){loose('#c3a878',PLAIN,()=>{for(const s of [-3.9,-1.3,1.3,3.9])block(f,f.long/2+s-.2,f.long/2+s+.2,115.2,118.6,.12)});loose(OLD,PLAIN,()=>{for(const s of [-2.6,0,2.6])block(f,f.long/2+s-1,f.long/2+s+1,115.5,116.4,-.2,-.28)})}
    const lay=(list,n,x,z)=>paint(COPPER,PLAIN,()=>{for(let i=0;i<list.length-1;i++)k.cone(x,z,list[i][0],list[i+1][0],list[i][1],list[i+1][1],n)}),[x,z]=at(c,d)
    paint(COPPER,PLAIN,()=>{const g=k.using;for(const [a,b,y0,y1] of [[8.5,8.3,119.7,120.2]])k.solid(box(c-a,c+a,d-a,d+a),y0,y1);const sq=(r,y)=>Array.from({length:8},(_,i)=>{const a=(i*45+22.5)/57.2958,q=r;const [p,s]=at(c+Math.sin(a)*q,d-Math.cos(a)*q);return [p,y,s]}),R=[[8.4,120.2],[6.8,121.4],[5.6,123.4],[5.1,125],[5.8,125.1],[5.7,125.7],[4.9,126.4],[4.5,127.6],[3.7,128.6],[3,129.2],[3.1,129.4]].map(([r,y])=>sq(r,y));for(let i=0;i<R.length-1;i++)for(let j=0;j<8;j++){const e=(j+1)%8;k.quad(R[i][e],R[i][j],R[i+1][j],R[i+1][e])}})
    lay([[1.9,129.3],[1.9,133.6]],8,x,z);lay([[3.2,133.6],[3.3,134.2],[2.9,134.8],[2.7,136.4],[1.7,138],[1.5,138.8]],8,x,z);lay([[.8,138.7],[.8,142.5]],8,x,z);lay([[1.75,142.4],[1.75,142.9],[1.15,143.8],[.7,146],[.16,150.2]],8,x,z)
    loose(COPPER,PLAIN,()=>{for(let i=0;i<8;i++){const a=(i*45+1.6)/57.2958,q=(r,y)=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];k.beam(q(2.6,129.3),q(2.6,133.7),.4);k.beam(q(1.25,138.8),q(1.25,142.5),.24)}k.cone(x,z,2.85,2.85,130.2,130.4,8);k.cone(x,z,1.4,1.4,139.6,139.8,8)})
    loose(GOLD,PLAIN,()=>{k.cone(x,z,.15,.6,150.1,150.7,10);k.cone(x,z,.6,.12,150.7,151.4,10);k.beam([x,151.2,z],[x,155.4,z],.12);const f=to(c-1,d,c+1,d);block(f,.7,1.5,152.4,153.8,.12,-.12);block(f,1.1,1.7,153.7,154.5,.12,-.12);k.beam(P(f,.8,152.5),P(f,.5,151.5),.2);k.beam(P(f,1.4,152.5),P(f,1.6,151.6),.2);k.beam(P(f,.7,153),P(f,.2,154),.14);k.beam(P(f,1.5,153.4),P(f,2.1,153.9),.16)})
    for(const [s,q] of [[-1,-1],[-1,1],[1,1],[1,-1]]){const [p,r]=at(c+s*6.9,d+q*6.7);paint('#c3a878',ASHLAR,()=>k.cone(p,r,1.75,1.75,113.4,119.8,8));loose('#2a2320',PLAIN,()=>{for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;k.beam([p+Math.sin(a)*1.63,116.2,r-Math.cos(a)*1.63],[p+Math.sin(a)*1.63,117.6,r-Math.cos(a)*1.63],.32)}});lay([[2.3,119.7],[2.3,120.2],[1.1,121.6],[.9,122.6],[1.45,123.2],[1.5,123.9],[1,124.7],[.35,125.4],[.2,127.8],[.08,128.8]],8,p,r);loose(GOLD,PLAIN,()=>{k.cone(p,r,.1,.36,128.7,129.1,8);k.cone(p,r,.36,.06,129.1,129.6,8);k.beam([p,129.5,r],[p,131.6,r],.07);const g=to(0,0,1,0);k.quad([p,130.7,r],[p+g.d[0]*1.1,130.9,r+g.d[1]*1.1],[p+g.d[0]*1.1,131.3,r+g.d[1]*1.1],[p,131.5,r]);k.quad([p+g.d[0]*1.1,130.9,r+g.d[1]*1.1],[p,130.7,r],[p,131.5,r],[p+g.d[0]*1.1,131.3,r+g.d[1]*1.1])})}
  }
}
