import {caps} from './caps.js'
import {face,facesOf,mason,side} from './facade.js'
import {arc,ASHLAR,GLASS,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'
import {surveyed} from './survey.js'
import {wards} from './wards.js'

// Hochosterwitz in metres around 14.4523 E, 46.7557 N; level 0 is 600 m above the sea, the inner court lies at 110.8.
// Outlines from the map, heights from the Austrian surface model of one metre. Roofs, walls and windows were measured in six photographs
// from all sides, whose cameras were solved from the tips of the towers.
const WHITE='#e6dcc6',STONE='#c6bfb1',TRIM='#8a7a66',RED='#7d5346',DARK='#5a6064',TILE='#57534d',OAK='#5a4433',IRON='#4a4a48'
const COURT=[[7.5,-47.4],[-7.4,-12],[-5.8,-11.4],[4.4,-7.6],[12.6,-20.5],[20.5,-16.2],[25.5,-24.5],[29.5,-31],[30.8,-41.3]]
// Terraces: ring and level. The survey of 2.5 m would let them slope at their edges.
const LEVELS=[
  [[[-1,-58],[-24,-8],[-25.5,9],[-15,12],[-6,14.5],[8,6.5],[21,-14],[31,-30],[32,-52],[27,-58]],107],[COURT,110.8],
  [[[-9.5,-64],[-28.5,-26],[-34,-14],[-39,1],[-26,5],[-21,-8],[-1,-55],[25,-55],[31,-50],[31,-30],[20,-13],[8,7],[17,-1.5],[23,-10],[31,-24],[34.5,-30],[40,-36],[34,-48],[33.5,-62]],104.2],
  [[[30,-73.5],[2,-74],[-19,-74],[-21,-65],[-30,-52],[-41,-34],[-49,-27],[-60,-18],[-58,-4],[-48,1],[-44,-8],[-29,-28],[-10,-65],[30,-65]],95],
  [[[-13,-90],[14,-94],[27,-103],[50,-79],[52,-72],[33,-72],[2,-75.5],[-14,-75.5]],88.4],
  [[[-49.5,-57],[-52,-44],[-60,-32],[-50,-29],[-43,-35],[-32,-52],[-33,-60],[-40,-63]],87.6],
  [[[-66,-19],[-82,-17],[-95,-14],[-94,-2.5],[-81,.5],[-66,-3]],85],
  [[[-94,-54],[-105,-50],[-118,-37],[-117,-14],[-117,0],[-107,0],[-105,-14],[-94,-27],[-88,-40]],59.8],
  [[[-51,-120],[-57,-126],[-47.5,-150],[-24,-150],[-24,-138],[-34,-120],[-44,-112]],43]]
const gap=(x,z,[a,b],[c,d])=>{const l=(c-a)**2+(d-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/l));return Math.hypot(x-a-t*(c-a),z-b-t*(d-b))},edge=(ring,x,z)=>Math.min(...ring.map((q,i)=>gap(x,z,q,ring[(i+1)%ring.length])))
// Walls and towers, filled while they are drawn: no tree of the survey may stand in them.
const built=[]
const clear=(x,z)=>LEVELS.some(([r])=>within(r,x,z))||built.some(([a,b,d])=>gap(x,z,a,b)<d)
const story=(name,text)=>({item:{name,text}})

function land(x,z,natural){let y=natural;for(const [ring,h] of LEVELS)if(within(ring,x,z))y=edge(ring,x,z)>2.6?h:Math.min(y,h-.6);return Math.hypot(x-53.4,z+75.7)<8?Math.max(y,81):y}

function more(k,ground,p,data){
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[r]])=>kind<10||Math.hypot(r[0][0]+20,r[0][1]+50)>140&&Math.hypot(r[0][0]-67,r[0][1]+149)>22)
  const m=mason(k,{stone:WHITE,trim:TRIM,roof:DARK,metal:IRON}),{rows,block,loose}=m,{cap}=caps(k,m),{point,climb:climbed,flue,tower:raised}=wards(k,ground,m,{wall:STONE,tile:TILE,roof:DARK,metal:IRON,body:WHITE}),{roll}=k
  const ccw=r=>r.reduce((s,q,i)=>{const n=r[(i+1)%r.length];return s+q[0]*n[1]-n[0]*q[1]},0)>0?[...r].reverse():r
  built.length=0
  const climb=(path,o)=>{path.forEach((q,i)=>i&&built.push([path[i-1],q,3.6]));climbed(path,o)},tower=(ring,...o)=>{ring.forEach((q,i)=>built.push([q,ring[(i+2)%ring.length],5.5]));raised(ring,...o)}
  k.using({ink:'#8b9a5c',kind:PLAIN,loose:true},()=>{for(const [ring,y] of LEVELS.slice(2))k.lid(ccw(ring),y+.03)})
  const paint=(ink,kind,draw)=>k.using({ink,kind},draw),wall=(ring,y0,y1,openings=[],o)=>k.solid(ring,y0,y1,{openings,...o}),on=(q,y)=>[q[0],q[1],y],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
  const outward=f=>{const a=f.at(0,0),b=f.at(0,1);return [b[0]-a[0],b[1]-a[1]]},toward=(ring,dx,dz)=>facesOf(ring).sort((a,b)=>{const p=outward(a),q=outward(b);return q[0]*dx+q[1]*dz-p[0]*dx-p[1]*dz})[0]
  const square=(x,z,w,d=w,turn=0)=>ccw(rect({x,z,turn,ux:Math.sin(turn/57.3),uz:-Math.cos(turn/57.3)},w,d))
  const frame=[TRIM,.14],hole=(w,h,o)=>({n:1,w,h,kind:'rect',over:false,back:'dark',deep:.5,sill:false,frame,...o}),glass=(w,h,o)=>hole(w,h,{back:'pane',deep:.32,bars:[2,3,'#6d6254'],frame:[RED,.2],...o}),gate=(w,h)=>hole(w,h,{kind:'round',deep:1.2,frame:[ASH,.3]})
  const ASH='#a3967f',slit=hole(.3,.6,{frame:undefined}),eye=hole(.45,.5)
  /** Shutters with slanting stripes in the colours of the family. */
  const shutters=(f,u,y,w,h)=>{for(const s of [-1,1])for(let i=0;i<6;i++)loose(i%2?'#2f2b28':'#d8a638',PLAIN,()=>block(f,u+s*(w/2+.28)-.25,u+s*(w/2+.28)+.25,y+i*h/6,y+(i+1)*h/6,.09))}
  const deep=(ring,y)=>Math.min(y,Math.max(y-4,Math.min(...ring.map(q=>ground(...q)))-1.5))
  /** A gate tower: ring, foot, eaves, tip; arches: [dx, dz, sill, width, height]; embrasures: a row under the roof. */
  function gatehouse(ring,y0,y1,tip,{arches=[],embrasures=true,up=1.9,wins=2,ledge}={}){
    ring=ccw(ring);y0=deep(ring,y0);const ops=[];for(const f of facesOf(ring)){if(f.long<2.4)continue;const l=f.long
      if(embrasures){const n=Math.round(l/1.7);ops.push(...rows(f,[[y1-1.15,Array.from({length:n},(_,i)=>(i+.5)*l/n),hole(.62,.7,{frame:undefined})]]))}
      if(wins)ops.push(...rows(f,[[y1-up-(embrasures?1.1:0),Array.from({length:wins},(_,i)=>l*(i+.8)/(wins+.6)),eye]]))}
    for(const [dx,dz,s,w,h] of arches){const f=toward(ring,dx,dz);ops.push(...rows(f,[[s,[f.long/2],gate(w,h)]]))}
    tower(ring,y0,y1,tip,ops,{over:.55,flare:0});if(ledge)for(const f of facesOf(ring))loose(ASH,PLAIN,()=>block(f,-.1,f.long+.1,ledge,ledge+.25,.2))
  }
  /** A small tower on a wall: place, width, foot, eaves, tip. */
  const turret=(x,z,w,y0,y1,tip,turn=0)=>{const r=square(x,z,w,w,turn);if(y1!==109.7)y0=deep(r,y0);tower(r,y0,y1,tip,facesOf(r).flatMap(f=>rows(f,[[y1-1.35,w>3?[f.long*.3,f.long*.7]:[f.long/2],eye]])),{over:.35,flare:0})}
  /** A round tower with a pointed roof. */
  function round(x,z,r,y0,y1,tip,openings=[]){
    paint(WHITE,PLASTER,()=>k.solid(arc(x,z,r,0,360,28),y0,y1))
    k.using({ink:DARK,kind:SLATE},()=>{k.cone(x,z,r+.55,r*.76,y1-.15,y1+(tip-y1)*.27,28);k.cone(x,z,r*.76,0,y1+(tip-y1)*.27,tip,28)});point(x,tip-.1,z,1.6)
    for(const [b,y,w,h] of openings)loose('#2b2f33',GLASS,()=>{const f=side(x,z,r,b,w);block(f,0,w,y,y+h,.03)})
    for(const [b,y,w,h] of openings)if(w>.65)loose(RED,PLAIN,()=>{const f=side(x,z,r,b,w+.4);block(f,0,w+.4,y-.2,y,.1);block(f,0,w+.4,y+h,y+h+.2,.1);block(f,0,.2,y,y+h,.1);block(f,w+.2,w+.4,y,y+h,.1)})
  }

  /* ---- The inner castle ---- */
  k.using(story(['Inner castle','Hochburg'],['The inner castle surrounds a long court on the top of the rock. Georg Khevenhüller gave it its present size. A marble tablet of 1576 in the court tells of his building.','Die Hochburg umgibt einen langen Hof auf dem Gipfel des Felsens. Georg Khevenhüller gab ihr die heutige Größe. Eine Marmortafel von 1576 im Hof berichtet von seinem Bau.']),()=>{
    const W0=[-.5,-57.5],W1=[-22.6,-8.6],w=face(W0,W1),ci=[7.5,-47.4],di=[-7.4,-12],N1=[6.2,-58.5],N2=[24.4,-53.6],E1=[31.4,-51.9],E2=[30.8,-41.3],win=glass(.85,1.2),low=hole(.6,.75)
    // West wing.
    const inner=face(di,ci);paint(WHITE,PLASTER,()=>wall([W0,W1,di,ci],96,115.2,[...rows(w,[[112.2,[5,9,12,16.5,21,25,29,33,37,40.8,46.5,50],win],[107.4,[7,14,24,38.8,42.5,47.4],low]]),...rows(inner,[[112.4,[4,9,14,19,24,29,34],win],[110.9,[6.5,21.5],hole(1.1,2.1,{back:'door'})]])]))
    const a=on([4.6,-54.6],120.4),b=on([-14.8,-13.9],120.2);cap([[on(W0,115.2),on(W1,115.2),b,a],[on(W1,115.2),on(di,115.2),b],[on(di,115.2),on(ci,115.2),a,b],[on(ci,115.2),on(W0,115.2),a]],115.1,{ink:DARK,over:.5})
    loose('#33383c',GLASS,()=>{for(const u of [8,13,18,34]){const [x,z]=w.at(u,-1.5);void x;k.beam([w.at(u-.5,-1.55)[0],117.35,w.at(u-.5,-1.55)[1]],[w.at(u+.5,-1.55)[0],117.35,z],.5,.5)}})
    // North wing.
    const n=face(N2,N1),e=face(E2,E1),s=face(ci,E2);paint(WHITE,PLASTER,()=>wall([N1,ci,E2,E1,N2],96,116.6,[
      ...rows(n,[[114.4,[5,9.9,14.5],win],[110.8,[3,6.5],low],[111.3,[12.9,15.5],win]]),...rows(e,[[114.2,[5.5],win],[110.6,[6.7],win]]),...rows(s,[[113.9,[4,8.5,13,17.5,21.7],win],[110.9,[6,15],hole(1.1,2.1,{back:'door'})],[111.8,[10.5,20],win]])]))
    const c=on([6.6,-53.5],122.4),d=on([25.6,-49.3],122.5),q=r=>on(r,116.6);cap([[q(N1),q(ci),c],[q(ci),q(E2),d,c],[q(E2),q(E1),d],[q(E1),q(N2),d],[q(N2),q(N1),c,d]],116.5,{ink:DARK,over:.55});for(const r of [c,d])point(r[0],r[2],r[1],1)
    k.using({ink:WHITE,kind:PLASTER,loose:true},()=>{block(e,7.9,9.6,112.6,115.6,.7);block(e,8.1,9.4,112.2,112.6,.45)});loose('#3a4046',GLASS,()=>block(e,8.4,9.1,113.6,114.9,.74));flue(15,-51.2,119,124.2,.8,15);flue(1.5,-47,117,121.5,.8,25)
    // South-east wing with its long roof.
    const p0=[-.8,4.6],p1=[6.1,4.7],p2=[17.7,-13],p3=[20.4,-16.3],p4=[12.6,-20.5],p5=[4.4,-7.6],p6=[-4,-10.6],se=face(p1,p2),so=face(p0,p1);paint('#ddd1b8',PLASTER,()=>wall([p0,p1,p2,p3,p4,p5,p6],96,114.2,[
      ...rows(se,[[111.2,[1.8,11.7,18],win]]),...rows(face(p2,p3),[[111.2,[2.2],win]]),...rows(so,[[111.6,[3.1],win]]),...rows(face(p4,p5),[[112.2,[3,7,11],win],[110.9,[9],hole(1.1,2.1,{back:'door'})]])]))
    const r0=on([4.6,-1.6],119.7),r1=on([13.2,-16.2],119.2),v=r=>on(r,114.2);const q0=[1,4.6],q6=[.6,-9];cap([[v(q0),v(p1),r0],[v(p1),v(p2),r1,r0],[v(p2),v(p3),r1],[v(p3),v(p4),r1],[v(p4),v(p5),r0,r1],[v(p5),v(q6),r0],[v(q6),v(q0),r0]],114.1,{ink:DARK,over:.55})
    for(const u of [3.2,5.6,11.1,17,19.6]){const [x,z]=se.at(u,-1.1),[x2,z2]=se.at(u,-2.4);loose(DARK,SLATE,()=>k.beam([x,116.75,z],[x2,116.85,z2],1.3,.14));loose('#33383c',GLASS,()=>block(se,u-.5,u+.5,116.05,116.65,-1.05,-1.2));loose(WHITE,PLASTER,()=>block(se,u-.6,u+.6,115.9,116.05,-.95,-1.4))}
    flue(9,-11.5,118.5,121.8,.8,33)
    // The wing with the arcade towards the south, and the residence that stands out from it.
    const L=[-14.6,1.4],R=[-3,4.2],f=face(L,R);paint(WHITE,PLASTER,()=>wall([L,R,p6,di,W1,[-21.6,-3]],96,113.7,rows(f,[[109.6,[1.9,5,8.1],hole(2.5,3.3,{kind:'round',deep:2.6,frame:undefined,back:'dark'})]])))
    loose('#a9c0c4',PLASTER,()=>block(f,0,9.6,113.2,113.6,.08));const g0=on([-17.5,-5.5],120.2),g1=on([2,-2.5],120.1);const R_=[-4.6,3.8];cap([[on(L,113.7),on(R_,113.7),g1,g0],[on(R_,113.7),on(p6,113.7),g1],[on(p6,113.7),on(di,113.7),g0,g1],[on(di,113.7),on(W1,113.7),g0],[on(W1,113.7),on([-21.6,-3],113.7),g0],[on([-21.6,-3],113.7),on(L,113.7),g0]],113.6,{ink:DARK,over:.6})
    {const o=f.part(5.2,8,-1.2);k.using({ink:WHITE,kind:PLASTER},()=>block(f,5.4,7.9,114.6,116.3,-1,-2.9));loose('#33383c',GLASS,()=>{for(let i=0;i<3;i++)block(f,5.6+i*.75,6.2+i*.75,115,116,-.95,-1.1)});const t=[...f.at(6.65,-1.6),117.3];cap([[[...f.at(5.2,-.8),116.3],[...f.at(8.1,-.8),116.3],t],[[...f.at(8.1,-.8),116.3],[...f.at(8.1,-3.4),116.5],t],[[...f.at(8.1,-3.4),116.5],[...f.at(5.2,-3.4),116.5],t],[[...f.at(5.2,-3.4),116.5],[...f.at(5.2,-.8),116.3],t]],116.2,{ink:DARK,over:.2});void o}
    k.using({ink:DARK,kind:SLATE},()=>k.lid(ccw([[-14,1],[-4,3],p5,p6,di,W1]),113.75))
    const P=[[-21.6,-3],[-25.4,8.5],[-14.9,11.8],[-11.4,1.9]],[pw,ps,pe]=facesOf(P);paint(WHITE,PLASTER,()=>wall(P,96,114,[
      ...rows(pw,[[110.4,[4.6,7.4],glass(.9,1.25)],[106.7,[4.5,7.3],low]]),...rows(ps,[[111.1,[4.4],glass(1.15,1.45)],[107.5,[4.3],glass(1.1,.8,{frame:[RED,.16]})],[110.2,[7.6],hole(.8,1.9,{back:'door'})],[110.2,[9.4],hole(1.9,3,{kind:'round',back:'dark',deep:1.8,frame:undefined})]]),...rows(pe,[[110,[2.6,5.6],hole(1.9,3,{kind:'round',back:'dark',deep:1.6,frame:undefined})]])]))
    shutters(ps,4.4,111.1,1.15,1.45);shutters(pw,7.4,110.4,.9,1.25);shutters(pw,4.6,110.4,.9,1.25)
    const h=on([-18.6,4.9],120.4),z0=on([-16.3,-4],120.3);cap([[on(P[0],114),on(P[1],114),h,z0],[on(P[1],114),on(P[2],114),h],[on(P[2],114),on(P[3],114),z0,h],[on(P[3],114),on(P[0],114),z0]],113.9,{ink:DARK,over:.7})
    // Oriel tower at the corner and the balcony.
    const o=ccw([[-25.5,5.2],[-26.6,8.9],[-23.4,9.8],[-22.4,6.2]]),[ow]=[toward(o,-1,.2)],os=toward(o,.2,1);paint(WHITE,PLASTER,()=>wall(o,109.7,116.1,[...rows(ow,[[114.2,[ow.long/2],hole(.7,.9,{frame:[RED,.16]})],[110.9,[ow.long/2],glass(.85,1.3)]]),...rows(os,[[114.2,[os.long*.55],hole(.6,.8)],[110.9,[os.long*.6],glass(.6,1.3)]])],{under:true}))
    loose(ASH,PLAIN,()=>{for(const [fa,us] of [[ow,[1.2,2.4]],[os,[1.2,2.4]]])for(const u of us){block(fa,u-.15,u+.15,109.2,109.7,-.05,-1);block(fa,u-.15,u+.15,108.8,109.2,-.45,-1)}});const ot=[-24.5,7.5,118],oc=o.map(r=>on(r,116.1));cap(oc.map((r,i)=>[r,oc[(i+1)%4],ot]),116,{ink:DARK,over:.35});point(ot[0],118,ot[1],1);flue(-22.6,3.8,116,119.2,.7,-15)
    loose(OAK,WOOD,()=>{block(ps,7,10.4,109.9,110.1,1.1);for(let i=0;i<=8;i++)block(ps,7+i*.42,7.07+i*.42,110.1,111.1,1.08,1.0);block(ps,7,10.4,111.05,111.15,1.12,.98);for(const u of [7.15,8.7,10.2])k.beam([ps.at(u,1)[0],110,ps.at(u,1)[1]],[ps.at(u,0)[0],109.1,ps.at(u,0)[1]],.16);for(const u of [7,10.4])block(ps,u-.03,u+.03,110.1,111.1,1.1,0)})
    // Keep.
    const T=[[-3.9,-1.1],[-5,3.8],[.1,4.9],[1.2,-.1]],[tw,ts]=facesOf(T);paint('#dfd3ba',PLASTER,()=>wall(T,96,119,[...rows(ts,[[118,[2.5],hole(.5,.6)],[115.2,[2.5],hole(.55,.7)]]),...rows(tw,[[118.1,[1.8],hole(.5,.6)],[115.3,[1.8],hole(.55,.7)]])]))
    const tt=[-1.9,1.9,124.4],tc=T.map(r=>on(r,119)),tm=T.map(r=>on(mix(r,[-1.9,1.9],.28),120.6));cap([...tc.map((r,i)=>[r,tc[(i+1)%4],tm[(i+1)%4],tm[i]]),...tm.map((r,i)=>[r,tm[(i+1)%4],tt])],118.9,{ink:DARK,over:.5});point(tt[0],124.4,tt[1],1.4)
    loose('#cf8f77',PLAIN,()=>{const [x,z]=ts.at(1.2,.05),q=(u,y)=>[ts.at(u,.06)[0],y,ts.at(u,.06)[1]];void x;void z;k.beam(q(.5,115.8),q(1.9,115.8),.06,.05);k.beam(q(.5,118),q(1.9,118),.06,.05);k.beam(q(.5,115.8),q(.5,118),.06,.05);k.beam(q(1.9,115.8),q(1.9,118),.06,.05);k.beam(q(.6,117.4),q(1.7,116),.07,.05);k.beam(q(1.7,117.6),q(.7,116.2),.05,.05)})
    // Round towers.
    round(-22.3,-6.2,2.95,96,116,122.9,[[200,115.1,.4,.6],[262,111,.7,1.3,'dark'],[205,111,.7,1.3,'dark'],[262,107.7,.5,.9]]);round(3,-58.3,2.65,95,117.3,123.8,[[5,115,.6,.8],[5,111.3,.7,1.2,'dark'],[290,111.6,.7,1.1,'dark'],[330,107.6,.4,.7]]);round(27.4,-53.8,2.9,95,117.4,124,[[355,114.5,.5,1],[355,110.8,.4,.7],[95,114.2,.7,1.3,'dark'],[120,110.7,.5,.8]])
    // Curtain wall in the east with the round tower.
    const c0=[20.4,-16.3],c1=[26,-24.6],c2=[29.6,-30.5],c3=[30.8,-41.5],back=(q,t=1.3)=>[q[0]-t,q[1]-.3],cw=face(c0,c1),cn=face(c2,c3);paint('#cdbfa4',PLASTER,()=>{wall([c0,c1,back(c1),back(c0)],99,113.3,rows(cw,[[108.1,[3.2,5.3],hole(.7,.8)],[110.3,[7.2],hole(.7,.6)]]));wall([c2,c3,back(c3),back(c2)],99,113.1,rows(cn,[[110.3,[2.2,6.3,9.1],hole(.7,.9)]]))})
    loose(TILE,SLATE,()=>{for(const [f_,y] of [[cw,113.3],[cn,113.1]])block(f_,-.1,f_.long+.1,y,y+.16,.25,-1.6)})
    paint(WHITE,PLASTER,()=>k.solid(arc(29.2,-27.4,2.85,0,360,28),96,114.1,{openings:[[side(29.2,-27.4,2.85,98,1).at(.5),111.6,'round',.8,1.5,.45,'dark'],[side(29.2,-27.4,2.85,150,1).at(.5),111.4,'rect',.8,.6,.45,'dark'],[side(29.2,-27.4,2.85,190,1).at(.5),111.6,'round',.8,1.5,.45,'dark']]}));k.using({ink:'#5d5850',kind:SLATE},()=>{k.cone(29.2,-27.4,3.5,2.5,113.95,115,28);k.cone(29.2,-27.4,2.5,0,115,117.5,28)});point(29.2,117.4,-27.4,.8)
    // The house at the east side of the court.
    const H=ccw([[25.4,-24.6],[22.8,-26.4],[17.6,-18.4],[20.4,-16.6]]);paint(WHITE,PLASTER,()=>wall(H,107,112.4,rows(toward(H,-1,-.4),[[110.9,[2,6],hole(.9,1.6,{back:'door'})]])));const hc=H.map(r=>on(r,112.4)),h0=on([19.6,-18.6],114),h1=on([23.5,-24.4],114),byEnd=r=>Math.hypot(r[0]-h0[0],r[1]-h0[1])<Math.hypot(r[0]-h1[0],r[1]-h1[1])?h0:h1
    cap(hc.map((r,i)=>{const s_=hc[(i+1)%4],A=byEnd(r),B_=byEnd(s_);return A===B_?[r,s_,A]:[r,s_,B_,A]}),112.3,{ink:TILE,over:.35})
    k.using({ink:'#b8ac96',kind:PAVING},()=>k.lid(ccw(COURT),110.9));paint(ASH,ASHLAR,()=>k.cone(-1,-27,1.1,1.05,110.8,111.7,12));loose(OAK,WOOD,()=>{for(const s of [-1,1])k.beam([-1+s,111.6,-27],[-1+s,113.4,-27],.14);k.beam([-2,113.4,-27],[0,113.4,-27],.14)})
  })

  /* ---- Bastions around the inner castle ---- */
  k.using(story(['Bastions','Basteien'],['Terraces with merlons surround the inner castle. Small towers on their corners overlook the cliffs.','Terrassen mit Zinnen umgeben die Hochburg. Kleine Türme an den Ecken überblicken die Felswände.']),()=>{
    const A=[-26.4,8.3],B=[-14.9,12],C=[-6.5,14.6],D=[1,12.2],E=[9.6,7.4],F=[-26.8,3];paint(STONE,RUBBLE,()=>{wall([F,A,B,C,D,E,[4,2],[-15,-2]],92,107)});for(const [a,b] of [[F,A],[A,B],[B,C],[C,D],[D,E]]){const f=face(a,b);loose(ASH,PLAIN,()=>block(f,0,f.long,106.6,107,.22))}
    climb([[...B,109.3],[...C,109.3],[...D,109.1],[...E,108.8]].map(([x,z,y])=>[x,z-.5,y]),{thick:.7,foot:106.8});turret(-6.3,14,3,106.4,109.7,112.5,22);k.using({ink:STONE,kind:RUBBLE},()=>{k.cone(-6.3,14.2,1,2.1,104.4,106.5,8)})
    loose('#2a2622',PLAIN,()=>{const f=face(C,D);block(f,2,4,94,98.6,.05)})
    climb([[9.6,7.4,108],[16.6,-1.3,105.5],[20.2,-6.2,105.3],[24,-12.5,105],[31,-24,105],[34.5,-29.6,105.2],[41,-35.4,105.4]],{thick:1.1,deep:5});turret(20.3,-5.9,3,100,106.6,109.2,-35);turret(39.9,-35.3,2.9,101,106.4,108.5,20)
    climb([[41,-35.4,105.4],[37,-43,105.4],[34.2,-52,105.4],[33.4,-61.5,105.4]],{thick:1.1,deep:6});climb([[24.6,-65,105.6],[12,-65,105.6],[1.4,-65,105.6]],{thick:1.2,deep:3});climb([[-9.3,-64.6,105.4],[-19,-45.6,105.2],[-28.4,-26.6,105.2],[-31.4,-18,105.2]],{thick:1.2,deep:3});climb([[-36.2,2.6,104],[-26.6,4.6,105]],{thick:1,deep:3})
    // Two thick towers of the north front.
    for(const [x,z,w,y1,tip,t] of [[29.2,-66.1,7.9,107,110.2,14],[-3.6,-67.2,7.4,107.3,110.8,-12]]){const q=square(x,z,w,w*.92,t),b=square(x,z,w+1,w*.92+1,t);paint(STONE,RUBBLE,()=>wall(b,88,96.5));paint(STONE,RUBBLE,()=>wall(q,96,104.6));for(const f of facesOf(q))loose(ASH,PLAIN,()=>block(f,-.05,f.long+.05,104.4,104.65,.18));gatehouse(q,104.6,y1,tip,{embrasures:false,wins:3,up:1.5})}
    // Between the walls stood flagpoles; the wind wheel of today is left out.
    loose('#d9d6cd',PLAIN,()=>{for(const [x,z,h] of [[-27,-22,9],[-32.5,-5,7],[-31,0,7],[-29,3,7],[14,-60,11],[-12,-59,10]])k.cone(x,z,.09,.05,104.2,104.2+h,6)})
  })
  k.using(story(['Kulmer Gate','Kulmertor'],['The last gate lies in a small tower beside a large one with two storeys. Behind it a ramp leads to the inner castle.','Das letzte Tor liegt in einem kleinen Turm neben einem großen mit zwei Stockwerken. Dahinter führt eine Rampe zur Hochburg.']),()=>{
    const K=ccw([[-48.4,-1.7],[-39.9,1.2],[-37.3,-6.4],[-45.8,-9.3]]),s=toward(K,-.3,1),w=toward(K,-1,-.3),L=facesOf(K);paint(STONE,RUBBLE,()=>wall(K,88,103.6));tower(K,103.6,106.7,112.2,[...rows(s,[[104.5,[2.5,6],glass(.85,1.1)]]),...rows(w,[[104.5,[2.3,5.6],glass(.85,1.1)]])],{over:.6,flare:0});for(const f of L)loose(ASH,PLAIN,()=>block(f,-.05,f.long+.05,103.2,103.45,.16));loose('#2f2a27',PLAIN,()=>{for(const f of [s,w])for(const u of [2.5,6])block(f,u-.35,u+.35,102.4,102.8,.04)})
    const Q=ccw([[-40.1,1.1],[-37.3,3.7],[-36.4,.6],[-39.2,-.3]].map(([x,z])=>[x+(x+38.3)*.35,z+(z-1.4)*.25])),q=toward(Q,-.35,1);tower(Q,94,106.5,108.4,[...rows(q,[[105,[1,2.6],hole(.5,.8,{frame:[RED,.14]})],[102.6,[1,2.6],hole(.5,.8)],[97.2,[q.long/2],gate(1.7,2.6)]])],{over:.4,flare:0})
    const N=ccw([[-45.4,-9.2],[-37.3,-6.4],[-29.7,-15.6],[-36.3,-19]]),n=toward(N,-1,-.6);paint(WHITE,PLASTER,()=>wall(N,92,105.4,rows(n,[[103.6,[2,4.6,7.2,9.8],glass(.75,.95)]])));const c=N.map(r=>on(r,105.4)),m0=on([-40,-9.6],108.3),m1=on([-34,-16],108.3),end=r=>Math.hypot(r[0]-m0[0],r[1]-m0[1])<Math.hypot(r[0]-m1[0],r[1]-m1[1])?m0:m1;cap(c.map((r,i)=>{const s_=c[(i+1)%4],a=end(r),b=end(s_);return a===b?[r,s_,a]:[r,s_,b,a]}),105.3,{ink:DARK,over:.5})
  })

  /* ---- The way up with its gates ---- */
  const gates=story(['Fourteen gates','Vierzehn Tore'],['The way up passes through fourteen gates. Each could be defended on its own. Dates between 1570 and 1583 are known for many of them.','Der Weg hinauf führt durch vierzehn Tore. Jedes konnte für sich verteidigt werden. Für viele von ihnen sind Jahre zwischen 1570 und 1583 überliefert.'])
  k.using(gates,()=>{
    // Khevenhüller, Landschaft, Reiser, Waffen, Mauer, Brücken and Kirchen Gate, then the lower ones.
    gatehouse([[-41.6,-114.7],[-49.6,-120.2],[-53.8,-113.2],[-46,-108.2]],38,57.7,61.9,{arches:[[.5,-.8,43.3,2.7,4],[-.5,.8,46.6,2.7,3.4]],ledge:53.4,up:2.6});{const f=toward(ccw([[-41.6,-114.7],[-49.6,-120.2],[-53.8,-113.2],[-46,-108.2]]),.5,-.8);loose(ASH,ASHLAR,()=>{block(f,f.long/2-1.1,f.long/2+1.1,50,52.6,.2);for(let i=0;i<5;i++)block(f,.6+i*(f.long-1.6)/4,1+i*(f.long-1.6)/4,53.7,54.6,.35)})}
    gatehouse([[-94.1,-53.6],[-99.8,-45.2],[-92.9,-40.8],[-87.3,-49.2]],46,68.1,73.9,{arches:[[.5,-.85,57.2,2.8,3.8],[-.5,.85,59.8,2.6,3.4]]});gatehouse([[-85.6,-29.2],[-88.4,-27.3],[-85.4,-22.7],[-82.6,-24.6]],60,74.3,76.6,{arches:[[-.8,-.55,66,2,3],[.8,.55,67,2,3]],embrasures:false})
    gatehouse([[-41.2,-63.9],[-45.4,-67.3],[-50,-61.8],[-42.9,-56],[-38.4,-61.5]].filter((_,i)=>i!==4&&i!==0).concat([[-38.4,-61.5]]),72,86.3,89.4,{arches:[[-.75,.6,75.6,2.6,3.4]]});gatehouse([[-15.7,-92],[-20.9,-89.7],[-17.4,-82.6],[-12.2,-84.9]],72,86.6,89.2,{arches:[[-.9,-.4,77.6,2.4,3.4]],embrasures:false})
    gatehouse([[16.9,-97.9],[14.1,-96.7],[16.7,-90.7],[19.5,-91.9]],78,90.6,92.4,{arches:[[-.9,.4,84.4,1.9,2.8]],embrasures:false,wins:1});const kt=[[-17.8,-69.7],[-20.6,-64.7],[-8.6,-59.2],[-6.3,-63.7]];gatehouse(kt,88,100.6,103.1,{arches:[[-.45,-.9,94.6,2.4,3.3],[.45,.9,95,2.4,3.2]],embrasures:false,wins:3})
    turret(27,-102.7,3.4,74,87.5,89.8,25);gatehouse(square(53.4,-75.7,6.8,6.4,-37),74,89,92.8,{embrasures:false,wins:2});turret(-21.8,-144.3,4.6,34,47,49.3,-14)
    gatehouse([[37.8,-144.5],[31.8,-148.3],[29.2,-144],[35.1,-140.3]],24,38.6,41.8,{arches:[[.8,.5,32,2.4,3.2],[-.8,-.5,32.6,2.4,3.2]],embrasures:false,up:1.5});gatehouse([[61.2,-130],[57.2,-137.7],[52.1,-135.1],[56.2,-126.8]],18,33.1,36.6,{arches:[[-.9,-.4,27.6,2.6,3.2],[.9,.4,26,2.6,3.6]],wins:0});gatehouse(square(67,-149,9.4,8.6,8),14,31.5,35.4,{embrasures:false,up:1.6});{const b=square(67,-149,9.8,9,8);paint(STONE,RUBBLE,()=>wall(b,10,26.8))}
    // The bridge between the fourth and the fifth gate.
    loose(OAK,WOOD,()=>{const a=[52.6,27.4,-134.4],b=[37.6,31.8,-143.2],q=(t,o,y)=>[a[0]+(b[0]-a[0])*t+o*.5,a[1]+(b[1]-a[1])*t+y,a[2]+(b[2]-a[2])*t-o*.86];for(let i=0;i<34;i++)k.beam(q(i/34,-1.3,0),q(i/34,1.3,0),.44,.12);for(const o of [-1.3,1.3]){k.beam(q(0,o,1.1),q(1,o,1.1),.12);k.beam(q(0,o,.6),q(1,o,.6),.08);k.beam(q(0,o,-.2),q(1,o,-.2),.25,.3);for(let i=0;i<=8;i++)k.beam(q(i/8,o,0),q(i/8,o,1.1),.12)}})
    paint(STONE,RUBBLE,()=>wall(square(45,-138.9,1.6,2.8,30),16,29.1))
    for(const [x,z,y0,y1,tip,w,d,t,arch] of [[75.6,-79.1,6,19.6,23.4,8.4,7,12,[0,1]],[75.3,-103.2,8,20,23.4,5.4,4,12,[0,1]],[66.7,-41.5,4,14.6,18.4,11,4.6,88,[0,1]]])gatehouse(square(x,z,d,w,t),y0,y1,tip,{arches:[[...arch,Math.max(y0+2,ground(x,z)),2.4,3.2],[0,-1,Math.max(y0+2,ground(x,z)),2.4,3.2]],embrasures:false})
  })

  k.using(story(['Walls along the way','Mauern am Weg'],['Every stretch between two gates has its own wall. Attackers on the way were always below the defenders of the next stretch.','Jeder Abschnitt zwischen zwei Toren hat seine eigene Mauer. Angreifer auf dem Weg standen immer unter den Verteidigern des nächsten Abschnitts.']),()=>{
    // Third ward, second ward and the walls below.
    climb([[30,-73.8,96],[14,-74.6,96],[1,-74.6,96],[-15,-73.6,96.2],[-20.4,-70.4,97]],{thick:1,deep:4});climb([[-20.8,-65,97],[-30.4,-52,97],[-41.4,-34.6,98],[-48.6,-27.6,98.6],[-60.8,-18,98.8]],{thick:1.1,deep:5});climb([[-60.6,-15,98.6],[-58,-4,98.3],[-48.6,-1.4,98]],{thick:1,deep:5});turret(-60.4,-16.4,3.1,86,100,102.6,-15)
    climb([[32.4,-62,100],[37,-66,93],[45,-60,90.6],[52,-71.6,89.2]],{thick:1,deep:3});climb([[50.6,-79.4,88.6],[34,-97.4,87],[28.6,-103,87]],{thick:1.1,deep:4});climb([[25.6,-103,87.2],[20,-98.6,87.4],[19,-95,87.6]],{thick:1,deep:4});climb([[14.2,-94.4,91],[2,-90.6,91],[-12.4,-86.4,91.2]],{thick:1,deep:4});climb([[24.4,-103.6,86.8],[12,-97,86.2],[2,-93.4,85],[-14.8,-91.8,83.6]],{thick:.9,deep:3})
    climb([[-44.6,-1.4,96],[-44.2,7.4,94.6],[-38,13.7,92.8],[-32.9,17.5,91.7],[-27.6,20.2,90.2]],{thick:1,deep:3});climb([[-19,25,89.6],[-7,27.4,89.4],[3,28.4,89.3],[13.4,24.5,89.5],[24.6,17.3,89.8],[28.8,10.4,89.9],[30.6,1.4,90.4]],{thick:1,deep:3});turret(28.9,-.8,4.4,84,93.2,95.7,20)
    climb([[-58,-1,87.4],[-53.4,3.4,86.8],[-48.6,9.6,86.4],[-41,27.6,85.2]],{thick:.9,deep:3});turret(-37.7,27.5,4.6,78,86,88.5,30);turret(-55.6,-1.9,4,82,90.4,92.8,42)
    climb([[-48.4,-59.4,80],[-52.6,-44,87],[-61,-32,88.4]],{thick:1,deep:3});climb([[-66,-20.4,87.4],[-82.4,-17.8,87.3],[-95.4,-14.4,87.2]],{thick:1.1,deep:9});climb([[-95.4,-14.4,87.2],[-94.8,-2,87],[-81,1.4,87],[-66,-1.6,88.6]],{thick:1.1,deep:9});turret(-93.6,-2.9,2.7,82,86.4,88.6);turret(-81.2,.3,2.9,82,86.9,88.8);turret(-94,-13.4,2.4,82,86.4,88.2)
    climb([[-88,-23.6,74.9],[-98,-15.4,74.9],[-101,-6,75.4],[-101,3.4,75.6]],{thick:1,deep:5})
    // Bastion in the west and the long walls down to the ward of the Khevenhüller Gate.
    climb([[-94.4,-54.4,61.6],[-105,-50.6,61.6],[-109.4,-46.4,61.6]],{thick:1.2,deep:9});climb([[-114,-43,61.4],[-118.6,-37.4,61.4]],{thick:1.2,deep:9});climb([[-119.4,-32.6,61.4],[-117.8,-15,61.4],[-117.4,-6.6,61.8]],{thick:1.2,deep:9});turret(-110.4,-44.2,4.4,48,61.2,63.8,35);gatehouse(square(-116.9,-36.1,7.2,6.8,45),48,63.9,68.6,{embrasures:false,wins:2,up:1.5});gatehouse(square(-114,-3.7,6.2,6.2,0),50,66,70.2,{embrasures:false,wins:2,up:1.5})
    climb([[-53.6,-113,48.6],[-60,-100,50.6],[-67.6,-90,52.4],[-80.4,-75.6,55],[-93,-56.8,58.6]],{thick:1.1,deep:4});climb([[-50.6,-120.6,45],[-57.6,-126,44.4],[-53,-139,44],[-47.8,-150.8,43.8],[-24,-150.8,43.8]],{thick:1.2,deep:7})
    climb([[-19,-146.4,40],[0,-148,38],[20,-155,33],[30,-149.6,33.6]],{thick:1,deep:3});climb([[38.4,-143,33],[48,-137,31.4]],{thick:.8,deep:3})
  })

  /* ---- Church ---- */
  k.using(story(['Church of Saint John of Nepomuk','Kirche St. Johann Nepomuk'],['The church stands on its own bastion west of the inner castle. Its pointed tower can be seen from far away.','Die Kirche steht auf einer eigenen Bastei westlich der Hochburg. Ihr spitzer Turm ist weithin zu sehen.']),()=>{
    const T=square(-71.7,-14.6,5.7,5.7,-14),y1=104.6;const f=facesOf(T);paint(WHITE,PLASTER,()=>wall(T,82,y1,f.flatMap(q=>rows(q,[[101.2,[q.long/2],hole(1.2,2.2,{kind:'pointed',frame:[ASH,.2]})],[96,[q.long/2],slit]]))));for(const q of f){loose(ASH,PLAIN,()=>block(q,-.1,q.long+.1,99.6,99.85,.14));for(const u of [0,q.long])m.quoins(q,u,86,104.4,{ink:ASH,w:.6,h:.5,out:.04})}
    // Four gables below the spire.
    const c=T.reduce((s,q)=>[s[0]+q[0]/4,s[1]+q[1]/4],[0,0]),tip=on(c,116.8),g=f.map(q=>on(q.at(q.long/2),108.6)),e=T.map(q=>on(q,y1)),h=T.map(q=>on(mix(q,c,.35),108.9))
    k.using({ink:WHITE,kind:PLASTER},()=>f.forEach((q,i)=>{const V=([x,z,y])=>[x,y,z];k.tri(V(e[i]),V(e[(i+1)%4]),V(g[i]),[[0,0],[5.7,0],[2.85,4]])}));k.using({ink:'#6f6250',kind:SLATE},()=>{const V=([x,z,y])=>[x,y,z];for(let i=0;i<4;i++){const a=e[i],l=g[(i+3)%4],r=g[i],q=h[i];k.tri(V(a),V(r),V(q),[[0,0],[2,3],[0,4]]);k.tri(V(a),V(q),V(l),[[0,0],[0,4],[2,3]]);k.tri(V(q),V(r),V(tip),[[0,4],[2,3],[1,12]]);k.tri(V(l),V(q),V(tip),[[0,3],[2,4],[1,12]])}});point(c[0],116.7,c[1],2.2);loose('#e9e2d2',PLASTER,()=>f.forEach((q,i)=>{const G=q.at(q.long/2,.06),A=q.at(-.05,.06),B=q.at(q.long+.05,.06);k.beam([A[0],y1,A[1]],[G[0],108.7,G[1]],.22,.18);k.beam([B[0],y1,B[1]],[G[0],108.7,G[1]],.22,.18)}))
    // Nave to the west, choir with its buttresses.
    const N=ccw([[-74.2,-17],[-81.2,-15.4],[-78.8,-8],[-71.8,-10.2]]),ns=facesOf(N),pt=hole(.9,2.6,{kind:'pointed',back:'pane',frame:[ASH,.18]});paint(WHITE,PLASTER,()=>wall(N,82,93.6,ns.flatMap(q=>q.long>6?rows(q,[[88.4,[2,q.long-2],pt]]):[])));const w=toward(N,-1,-.3),cc=N.map(r=>on(r,93.6)),a=toward(N,-.3,-1).at(3.6,-3.8),x0=on(mix(N[0],N[3],.5),98.6);void a;void x0
    const long=[toward(N,-.3,-1),toward(N,.3,1)],mid=q=>q.at(q.long/2),west=mid(toward(N,-1,.3)),east=mid(toward(N,1,-.3));cap(long.map(q=>[on(q.at(0),93.6),on(q.at(q.long),93.6),...(Math.hypot(q.at(q.long)[0]-west[0],q.at(q.long)[1]-west[1])<5?[on(west,98.6),on(east,98.6)]:[on(east,98.6),on(west,98.6)])]),93.5,{ink:'#6f6250',over:.4,skirt:{ink:WHITE,kind:PLASTER}});void w;void cc
    const C=ccw([[-68.8,-17.2],[-66,-17.6],[-65.6,-13.6],[-69.2,-11.6]]);paint(WHITE,PLASTER,()=>wall(C,82,92.4,rows(toward(C,.6,-.8),[[88,[1.4],hole(.8,2.6,{kind:'pointed',back:'pane',frame:[ASH,.18]})]])));const ct=on([-68.4,-14.8],95.6),co=C.map(r=>on(r,92.4));cap(co.map((r,i)=>[r,co[(i+1)%4],ct]),92.3,{ink:'#6f6250',over:.4})
  })

  // Trees, bushes and rock of the terraces.
  for(const [x,z,h,ink] of [[5.4,-36.5,12,'#4d6a36'],[4,-27,13,'#53703a'],[23.4,-34.5,10,'#4d6a36'],[-17.5,-43,15,'#486232'],[-90,-9,9,'#53703a'],[-85,-5,8,'#4d6a36'],[-68,-24,9,'#53703a'],[-33,-62,8,'#5d7a3e'],[-30,-68,8,'#4d6a36'],[-94,-36,8,'#53703a'],[-37,-130,8,'#4d6a36'],[-28,-137,9,'#53703a'],[-60,-90,9,'#4d6a36'],[-66,-76,10,'#53703a'],[-42,-101,13,'#486232'],[-83,-42,12,'#4d6a36']])p.tree(x,z,{kind:'round',h,ink})
  for(const [x,z] of [[-34,9],[-30,14],[-20,17],[-10,20],[0,20],[8,16],[14,10],[20,4],[24,-4],[27,-12],[-42,3],[-36,-2],[-25,-64],[-36,-48],[-45,-38],[10,-70],[22,-70],[4,-85],[30,-84],[40,-76],[-48,-140],[-100,-30],[-108,-20],[36,-26],[42,-50],[38,-58]])p.tree(x,z,{kind:'bush',h:1.6+roll()*1.4,ink:['#55703a','#66773f','#4c6434'][Math.floor(roll()*3)]})
  // The wooded slopes; the way itself stays free.
  const way=(x,z)=>{const g=data.around?.paved,i=Math.floor((x+250)*2),j=Math.floor((z+250)*2);if(!g)return false;for(const a of [-5,0,5])for(const b of [-5,0,5])if(g[(j+b)*1000+i+a])return true;return false}
  for(let i=0;i<2600;i++){
    const a=roll()*6.2832,d=30+Math.sqrt(roll())*135,x=-20+Math.cos(a)*d,z=-55+Math.sin(a)*d,slope=Math.hypot(ground(x+2,z)-ground(x-2,z),ground(x,z+2)-ground(x,z-2))/4
    if(clear(x,z)||way(x,z)||slope<.22&&d>60||slope>2.8)continue
    const south=(z>-20||x>20)&&slope>.8,h=south?1.8+roll()*2.6:3.5+roll()*6.5;p.tree(x,z,{kind:south?'bush':'crown',h,ink:['#4c6632','#5a733c','#66793f','#435a2c','#75803f'][Math.floor(roll()*5)]})
  }
  for(const [x,z] of [[0,-20],[-4,-15],[8,-34],[3,-42],[-30,-8],[-46,-36],[-52,-24],[10,-83],[30,-88],[-40,-126],[-46,-134],[-110,-28],[-100,-40],[-84,-62],[-70,-80],[-88,-12],[-42,-46]])p.person(x,z,ground(x,z)+.03,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50'][Math.floor(roll()*4)],turn:roll()*360})
}

export const castle=surveyed({
  id:'hochosterwitz',office:'at',survey:20,name:['Hochosterwitz Castle','Burg Hochosterwitz'],place:['Carinthia, Austria','Kärnten, Österreich'],spot:[14.4523,46.7557],zero:600,seed:31,reach:170,farthest:1300,
  field:[-20,-50,300,300],shade:[-20,-55,150],soil:{uGrass:'#5f7f3c',uDry:'#7c8c4c',uSoil:'#8a7d66',uRock:'#9a9886',uTree:'#3b5730'},sun:[215,42],air:['#6f9fd2','#dce6ec'],
  stages:[[1583,['Finished fortress, 1583','Fertige Festung, 1583'],['Georg Khevenhüller made the castle a fortress with fourteen gates. The model shows it as it stands today, without the lift and other modern additions.','Georg Khevenhüller machte die Burg zu einer Festung mit vierzehn Toren. Das Modell zeigt sie, wie sie heute steht, ohne den Aufzug und andere neue Zutaten.']]],
  home:[[-26,86,-38],214,11,200],mini:{view:[[-26,80,-50],210,20,330],foot:20},
  sights:[
    [['From the south','Von Süden'],[-4,98,0],182,4,130],[['Inner castle from the south-west','Hochburg von Südwesten'],[-14,107,0],222,4,75],[['From the north','Von Norden'],[-15,78,-70],12,14,230],[['The way up from the west','Der Aufgang von Westen'],[-72,72,-50],290,14,170],
    [['Khevenhüller Gate','Khevenhüllertor'],[-44,50,-122],20,14,60],[['Church and Landschaft Gate','Kirche und Landschaftstor'],[-88,76,-32],305,18,95],[['Inner court','Innerer Hof'],[4,112,-28],200,48,62],[['From above','Von oben'],[-26,80,-50],180,62,280]],
  story:[
    ['A place named Astarwiza is mentioned in 860. In 1541 King Ferdinand I pledged the castle to Christoph Khevenhüller, governor of Carinthia. Georg Khevenhüller bought it in 1571.','Im Jahr 860 wird ein Ort namens Astarwiza genannt. 1541 verpfändete König Ferdinand I. die Burg an Christoph Khevenhüller, Landeshauptmann von Kärnten. Georg Khevenhüller kaufte sie 1571.'],
    ['Georg Khevenhüller rebuilt the castle at his own cost between about 1570 and 1586, because of the danger from the Ottoman Empire. The way up received its fourteen gates. The castle still belongs to the Khevenhüller family.','Georg Khevenhüller baute die Burg zwischen etwa 1570 und 1586 auf eigene Kosten aus, wegen der Gefahr durch das Osmanische Reich. Der Weg hinauf bekam seine vierzehn Tore. Die Burg gehört bis heute der Familie Khevenhüller.']
  ],
  themes:[['A',['Austria','Österreich']]],
  about:['Outlines come from the map, the ground and heights from the official Austrian laser survey of one metre. Roofs, towers and windows were measured in six photographs from all sides, to within about half a metre. The three lowest gates, the court side of the wings and the inner sides of the walls are simplified, and many bushes on the slopes are placed freely. The model does not show the rooms.','Die Grundrisse stammen aus der Karte, Gelände und Höhen aus der amtlichen österreichischen Laservermessung von einem Meter. Dächer, Türme und Fenster wurden in sechs Fotos von allen Seiten gemessen, auf etwa einen halben Meter genau. Die drei untersten Tore, die Hofseite der Flügel und die Innenseiten der Mauern sind vereinfacht, viele Büsche an den Hängen frei gesetzt. Die Räume zeigt das Modell nicht.'],
  sources:[['Hochosterwitz Castle: history','https://www.burg-hochosterwitz.com/en/history/'],['Burgenwelt: Burg Hochosterwitz (in German)','https://www.burgenwelt.org/oesterreich/hochoster/object.php']],
  look:{wall:['#d9cdb4',PLASTER],roof:['#7a5a4a']},woods:[1500,.12],clear,land,more
})
