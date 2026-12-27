import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {arc,DARK,frame,grow,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand on the measured outline after photographs from both banks, from the air and from the court.
const WHITE='#e9e6de',RED='#c4603a',DEEP='#7d2f28',ROSE='#cf9c90',ROOF='#4f555c',BOARD='#666a6c',STONE='#a39a8a'
const story=(name,text)=>({item:{name,text}})
// Corners of the ring wall from the north against the clock, the bow of the bastion, and the court.
const N=[-13.3,-18.6],W=[-17.7,-6.4],S=[-2.7,15.2],BOW=[15.1,22.1],E=[14.1,5],G=[-.6,-16.5]
const COURT=[[-.3,10.6],[-2,9.7],[-13.2,-6.6],[-12.4,-10.2],[-11.3,-12.1],[-10.9,-12.9],[-8.7,-13.8],[-5.2,-13.3],[-3.7,-12.7],[-2.1,-12.1],[9,3.8]]
const KEEP=[[-6.8,-.2],[-3.2,5.3],[2.6,5.4],[4.6,0],[.8,-5.5]]
const mix=([a,b],[c,d],t)=>[a+(c-a)*t,b+(d-b)*t]
function draw(k,ground){
  const m=mason(k,{stone:WHITE,trim:RED,roof:ROOF,metal:'#3e4247'}),{rows,block,arch,loose}=m
  const west=face(W,S),north=face(N,W),gate=face(G,N),east=face(E,G),left=face(S,BOW),right=face(BOW,E),FOOT=-2.5
  const wall=(r,y0,y1,openings=[],o)=>k.solid(r,y0,y1,{openings,...o})
  /** A level or leaning face, seen from above whatever way its corners run. */
  const up=(points,mid)=>{let y=0;points.forEach((a,i)=>{const b=points[(i+1)%points.length];y+=(a[2]-b[2])*(a[0]+b[0])});if(mid){const [a,b,c]=points,u=b.map((v,i)=>v-a[i]),w=c.map((v,i)=>v-a[i]);y=(u[1]*w[2]-u[2]*w[1])*(a[0]-mid[0])+(u[2]*w[0]-u[0]*w[2])*2+(u[0]*w[1]-u[1]*w[0])*(a[2]-mid[1])}k.polygon(y>0?points:[...points].reverse())}
  /** A roof that rises over a ring to a point: levels [share of the way to the point, height]. */
  const peak=(ring,tip,levels)=>k.using({ink:ROOF,kind:SLATE},()=>{
    const at=(p,[t,y])=>[p[0]+(tip[0]-p[0])*t,y,p[1]+(tip[1]-p[1])*t]
    for(let i=0;i<levels.length-1;i++)ring.forEach((p,j)=>{const q=ring[(j+1)%ring.length],a=levels[i],b=levels[i+1];up(b[0]>=1?[at(p,a),at(q,a),at(q,b)]:[at(p,a),at(q,a),at(q,b),at(p,b)])})
    loose(ROOF,PLAIN,()=>{for(const p of ring)for(let i=0;i<levels.length-1;i++)k.beam(at(p,levels[i]),at(p,levels[i+1]),.16,.12)})
    k.lid(ring,levels[0][1]-.02,[],true)
  })
  const cornice=(ring,y,h=.22,out=.2)=>loose(DEEP,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,out,y-h,y))
  /** Many-sided pointed roof with a softly spread foot. */
  const cap=(x,z,r,y0,y1,{n=8,turn=22.5,lip=.4}={})=>{const ring=arc(x,z,r+lip,turn,turn+360,n);cornice(arc(x,z,r,turn,turn+360,n),y0+.02,.25,lip*.6);peak(ring,[x,z],[[0,y0-.06],[.2,y0+(y1-y0)*.12],[.985,y1]]);tip(x,y1-.1,z,1.1)}
  const tip=(x,y,z,h=1)=>loose('#3e4247',PLAIN,()=>{k.cone(x,z,.13,.05,y-.35,y+h*.3,7);k.cone(x,z,.05,.17,y+h*.28,y+h*.38,8);k.cone(x,z,.17,.04,y+h*.38,y+h*.52,8);k.cone(x,z,.04,.01,y+h*.5,y+h,5)})
  const small={n:1,w:.72,h:.85,kind:'rect',over:false,sill:false,deep:.45,frame:[RED,.22],bars:[2,2,DEEP]}
  const shutter={n:1,w:.95,h:1.05,kind:'rect',over:false,sill:false,deep:.2,back:'door'}
  const slit=(f,u,y,h=1.1,w=.11)=>[f.at(u),y,'slit',w,h,.5]
  /** Red arches in a row under the wall walk. */
  const arches=(f,u0,u1,y,every=1.04)=>loose(RED,PLAIN,()=>{const n=Math.round((u1-u0)/every),e=(u1-u0)/n;for(let i=0;i<n;i++)arch(f,u0+(i+.5)*e,y-.42,y,e/2-.12,.24,.17,7)})

  /* ---- The ring wall ---- */
  k.using(story(['Ring wall','Ringmauer'],['A wall of six sides with a covered wall walk, built around the tower between 1338 and 1342. The windows below it have wooden shutters, the slits above served the archers.','Eine sechseckige Mauer mit überdachtem Wehrgang, zwischen 1338 und 1342 um den Turm gebaut. Die Fenster darunter haben hölzerne Läden, die Schlitze darüber dienten den Schützen.']),()=>{
    const o=[
      ...rows(west,[[6.75,[4.15,12,16,20.4],shutter]]),...rows(north,[[6.75,[9.1],shutter]]),...rows(east,[[6.75,[6.6,10.9,14.6,18.5,22.2],shutter]]),
      ...[3.1,7.1,17,21].map(u=>slit(west,u,12,.55,.16)),...[5,11,15.6,19.1,23].map(u=>slit(west,u,11.2,1.3)),
      ...[5.7,10.1,14.4,18.5,22.5].map(u=>slit(east,u,12,.6,.2)),...[8.1,16,19.9,23.6].map(u=>slit(east,u,11.2,1.35)),slit(east,2.7,6.6,1.7),slit(east,2.6,3.6,.6),
      ...[5.4,8].map(u=>slit(north,u,12,.6,.18)),...rows(gate,[[6.8,[6.2,9.4],shutter],[11.4,[7.4],{...small,bars:null}]])]
    // The passage of the gate with its frame of red stone.
    o.push([gate.at(2.6),5.1,'round',1.7,3.1,1.6,'dark'])
    wall([W,S,...COURT,E,G,N],FOOT,13.05,o,{under:false})
    for(const [f,a,b] of [[west,.9,8.2],[west,10.3,25.2],[north,3.2,12.4],[east,1.2,24.8],[gate,4.4,11]])arches(f,a,b,10)
    for(const [f,a,b] of [[west,.1,1.6],[west,24.4,26.1],[north,11.4,12.9],[east,.2,1.9],[east,24.3,25.9]])arches(f,a,b,8.95,.8)
    loose(RED,PLAIN,()=>{arch(gate,2.6,5.1,7.35,.88,.34,.12,12);block(gate,1.3,3.9,4.75,5.08,.3)})
    loose(DEEP,WOOD,()=>{for(let i=-3;i<4;i++)block(gate,2.6+i*.24-.04,2.6+i*.24+.04,6.6,8.1-Math.abs(i)*.09,-.35,-.45);for(const y of [6.9,7.4])block(gate,1.8,3.4,y,y+.09,-.33,-.45)})
    // The privy of the west side.
    k.using({ink:WHITE,kind:PLASTER},()=>{block(west,8.55,9.95,9.9,13.05,.55);block(west,8.5,8.8,9.3,9.95,.45,-.1,.12);block(west,9.7,10,9.3,9.95,.45,-.1,.12)})
  })
  // Roofs of the wall walk.
  const wing=(a0,a1,b0,b1,ra,rb,top)=>{m.saddle(a0,a1,b0,b1,ra,rb,13.02,top,{kind:SLATE,over:.38});loose(DEEP,PLAIN,()=>{for(const f of [face(a0,b0),face(b1,a1)])block(f,0,f.long,12.86,13.04,.2)})}
  k.using(story(['Wall walk','Wehrgang'],['A roof of slate covers the way around the wall. The oriels of timber and slate at four corners were added in 1658.','Ein Schieferdach deckt den Gang rund um die Mauer. Die Erker aus Holz und Schiefer an vier Ecken kamen 1658 dazu.']),()=>{
    wing(W,[-13.2,-6.6],S,[-.3,10.6],[-15.5,-6.5],[-1.4,13],16.1);wing(N,[-10.9,-12.9],W,[-13.2,-6.6],[-12.2,-15.6],[-15.5,-6.5],16.1);wing(E,[9,3.8],G,[-2.1,-12.1],[11.4,4.4],[-1.3,-14.2],16)
    for(const [f,u] of [[west,7.6],[west,19.6],[east,6.4],[east,18.8]])m.dormer(...f.at(u,-.75),f.turn+90,14.05,{w:.75,h:.62,deep:1.3,ink:BOARD,kind:PLAIN})
    m.chimney(-15.1,-11.2,20,13.6,17.4,{l:.8,w:.6,flues:0,hat:false,ink:WHITE,box:1})
    // A hoist in a small house of slate over the middle of each long side.
    for(const [f,u] of [[west,13.9],[east,12.5]]){
      const g=f.frame(u,-1),r=rect(g,2.75,2.7);k.using({ink:BOARD,kind:SLATE},()=>k.solid(r,12.75,15.3))
      peak(grow(r,.28),[g.x,g.z],[[0,15.2],[.16,15.75],[.98,18.2]]);cornice(r,15.24,.14,.18);tip(g.x,18.1,g.z,.9);loose('#2b2f33',DARK,()=>block(f,u-.35,u+.35,14.3,15,.37,.33));loose(DEEP,PLAIN,()=>{block(f,u-.45,u+.45,14.98,15.08,.4);block(f,u-.45,u+.45,14.22,14.32,.4)})
    }
  })
  /** An oriel of slate at a corner: it looks to a bearing in degrees. */
  const oriel=([x,z],to)=>{
    const a=to*Math.PI/180,n=[Math.sin(a),-Math.cos(a)],t=[-n[1],n[0]],o=1.65,h=1.42,back=-1.9,p=(u,d)=>[x+t[0]*u+n[0]*d,z+t[1]*u+n[1]*d],f=face(p(h,o),p(-h,o)),L=face(p(h,back),p(h,o)),R=face(p(-h,o),p(-h,back)),P=(u,d,y)=>{const q=p(u,d);return [q[0],y,q[1]]}
    k.using({ink:BOARD,kind:SLATE},()=>k.solid([p(h,back),p(h,o),p(-h,o),p(-h,back)],10.9,13.45))
    loose(DEEP,PLAIN,()=>{
      for(const g of [f,L,R]){block(g,0,g.long,13.3,13.5,.16);block(g,0,g.long,10.82,11,.1);const c=g===f?[.4,g.long-.4]:g===L?[g.long-1.5,g.long-.25]:[.25,1.5];block(g,...c,12.72,12.82,.1);block(g,...c,12.02,12.14,.12)}
      for(const u of [-h+.15,-.1,h-.15]){k.beam(P(u,-.05,8.7),P(u,o-.15,10.85),.2);k.beam(P(u,-.1,10.8),P(u,o,10.8),.2)}
    })
    loose('#24272a',DARK,()=>{block(f,.45,f.long-.45,12.16,12.7,.03,-.1);block(L,L.long-1.45,L.long-.3,12.16,12.7,.03,-.1);block(R,.3,1.45,12.16,12.7,.03,-.1)})
    // The curved gable.
    const edge=[[-h,13.45],[h,13.45],[h-.02,13.75],[h-.28,14.15],[h-.6,14.5],[h-.72,15],[h-.72,15.35],[h-.95,15.8],[.25,16.1],[-.25,16.1],[-h+.95,15.8],[-h+.72,15.35],[-h+.72,15],[-h+.6,14.5],[-h+.28,14.15],[-h+.02,13.75]],g=f.frame(f.long/2,-.12)
    k.using({ink:BOARD,kind:SLATE},()=>k.plate(g,edge,[[[-.26,14.45],[.26,14.45],[.26,15.3],[-.26,15.3]]],.22))
    loose(DEEP,PLAIN,()=>{const q=([u,y])=>P(-u,o-.05,y);for(let i=1;i<edge.length;i++)k.beam(q(edge[i]),q(edge[(i+1)%edge.length]),.34,.12);block(f,h-.24,h+.24,14.47,15.28,-.18,-.3)})
    k.using({ink:ROOF,kind:SLATE},()=>{const in_=back-.6;for(let i=1;i<edge.length-1;i++){const [u,y]=edge[i],[v,w]=edge[i+1];if(y>13.4&&w>13.4)up([P(-u,o-.2,y),P(-v,o-.2,w),P(-v,in_,w),P(-u,in_,y)])}})
    tip(...P(0,o-.1,16.1),.6)
  }
  /** A round tower on the wall with a pointed roof: windows at bearings [bearing, sill]. */
  const tower=(x,z,r,y0,eaves,tip,list,own={})=>{const open=list.flatMap(([b,y])=>rows(side(x,z,Math.sqrt(r*r-.36),b),[[y,[1],small]]));k.solid(drum(x,z,r,list.map(([b])=>[b,1.2]),28),y0,eaves,{openings:open});cap(x,z,r+.12,eaves,tip,own)}
  k.using(story(['Corner turrets','Ecktürmchen'],['Pointed roofs of slate make the outline of the castle, which many travellers compared with a stone ship.','Spitze Schieferdächer prägen den Umriss der Burg, die viele Reisende mit einem steinernen Schiff verglichen.']),()=>{
    k.cone(-12.3,-16.2,1.6,2.5,7,7.9,28);tower(-12.3,-16.2,2.5,7.9,16.4,22.6,[[285,14.7],[258,11.9],[330,14.7]]);loose(RED,PLAIN,()=>{for(const b of [250,268])arch(side(-12.3,-16.2,2.5,b,1.6),.8,7.6,7.9,.3,.22,.14,7)})
    tower(-15.3,-6.6,1.85,12.5,16.3,20.8,[[225,14.6],[300,14.6]]);tower(-1.9,12.6,1.9,12.5,16.3,20.8,[[250,14.5],[185,14.5]]);tower(11.6,4.3,1.95,12.5,16.6,21.6,[[95,14.7],[40,14.7]]);tower(-1.5,-13.9,1.95,12.5,16.6,21.4,[[60,14.8],[0,14.8]])
    m.chimney(-10.3,-14.6,25,15.6,19.4,{l:.9,w:.7,flues:0,hat:false,ink:WHITE,box:1})
  })
  for(const [p,b] of [[W,262],[S,218],[E,71],[G,33]])oriel(p,b)
  // The high house over the gate, clad with slate towards the court.
  k.using(story(['House at the gate','Haus am Tor'],['The commander lived beside the gate. A stair of wood leads up to it; the gate lies high above the river, out of reach of floods and ice.','Neben dem Tor wohnte der Kommandant. Eine Holztreppe führt hinauf; das Tor liegt hoch über dem Fluss, außer Reichweite von Hochwasser und Eis.']),()=>{
    const r=[[-9.6,-18],[-9.4,-13.6],[-8.7,-13.8],[-5.2,-13.3],[-2.6,-12.4],[-1.2,-16.6]];wall(r,13,16.4,rows(face([-1.2,-16.6],[-9.6,-18]),[[14.3,[3,5.8],small]]))
    const f=face([-8.7,-13.8],[-2.6,-12.4]);k.using({ink:BOARD,kind:SLATE},()=>block(f,0,f.long,12.6,16.4,.34));loose(DEEP,WOOD,()=>{block(f,-.05,f.long+.05,12.45,12.62,.4);block(f,-.05,f.long+.05,16.2,16.42,.5)});loose('#2b2f33',DARK,()=>block(f,2.6,3.05,14.4,15.2,.36));loose(DEEP,PLAIN,()=>{block(f,2.5,2.62,14.3,15.3,.4);block(f,3.03,3.15,14.3,15.3,.4)})
    m.saddle([-1.2,-16.6],[-2.6,-12.4],[-9.6,-18],[-9.4,-13.4],[-2.9,-14.7],[-8.6,-15.8],16.36,19.6,{kind:SLATE,over:.5});peak([[-1.2,-16.7],[-2.5,-12.2],[-3,-14.7]],[-3,-14.7],[[0,16.3],[1,19.6]]);peak([[-9.4,-13],[-11.6,-14.2],[-11.8,-17.6],[-9.5,-18.4],[-8.6,-15.8]],[-8.6,-15.8],[[0,16.3],[1,19.6]]);tip(-2.9,19.5,-14.7,.8);tip(-8.6,19.5,-15.8,.8)
  })
  // The stair before the gate and a landing.
  loose('#7d7466',WOOD,()=>{
    const p=(u,o,y)=>{const [x,z]=gate.at(u,o);return [x,y,z]},low=1.3
    k.solid([gate.at(1.5,.02),gate.at(3.7,.02),gate.at(3.7,1.8),gate.at(1.5,1.8)],4.85,5.02);k.stairs([...gate.at(2.6,7.6),low],[...gate.at(2.6,1.8),4.95],1.7,{tread:.36})
    for(const u of [1.7,3.5]){k.beam(p(u,1.8,5.95),p(u,7.6,2.25),.1);k.beam(p(u,1.8,5.5),p(u,7.6,1.8),.08);k.beam(p(u,.05,5.95),p(u,1.8,5.95),.1);for(const [o,y] of [[.3,5],[1.8,5],[3.7,3.8],[5.6,2.6],[7.5,1.4]])k.beam(p(u,o,y-1.3),p(u,o,y+1),.13)}
    for(const u of [1.6,3.6])for(const o of [.4,1.7])k.beam(p(u,o,0),p(u,o,4.9),.2)
  })

  /* ---- The bastion ---- */
  k.using(story(['Bastion','Bastion'],['Probably in 1606 and 1607 the point against the current was made a bastion for guns. Its bow of red stone splits drifting ice; the gilded lion on it holds the arms of the counts palatine.','Wahrscheinlich 1606 und 1607 wurde die Spitze gegen den Strom zur Geschützbastion. Ihr Bug aus rotem Stein teilt das Treibeis; der vergoldete Löwe darauf hält das Wappen der Pfalzgrafen.']),()=>{
    const inside=[[9,3.8],[-.3,10.6]],R=[S,BOW,E,...inside],l=left.long
    k.using({ink:ROSE,kind:PLASTER},()=>{
      k.solid(R,FOOT,7.1,{out:0,under:false});for(const [f,a,b] of [[left,-.02,l],[right,0,right.long+.02]])block(f,a,b,FOOT,7.1,.14,-.1,.7)
      block(west,west.long-1.1,west.long,FOOT,7.7,.1,-.05,.3);block(east,0,1,FOOT,7.7,.1,-.05,.3)
      k.solid([left.at(l-2.3,.1),left.at(l+.12,.1),right.at(2.3,.1),right.at(2.3,-1),left.at(l-2.3,-1)],7.05,9.75)
    })
    loose('#b98378',PLAIN,()=>k.solid([left.at(l-1.4,.2),left.at(l+.2,.2),right.at(1.4,.2),left.at(l-1.4,-.8)],9.75,9.95))
    const mid={...small,w:.72,h:1.35,bars:[3,5,'#4a4a4c']}
    wall(R,7.1,11.02,[...rows(left,[[8.35,[7.6],mid]]),...rows(right,[[8.35,[10.1],mid]])],{under:false})
    for(const f of [left,right])loose(RED,PLAIN,()=>{const [a,b]=f===left?[.6,l-6.5]:[6.5,f.long-.6];block(f,a,b,10.85,11.05,.12);block(f,a,b,11.05,11.2,.2)})
    // The gun room above, which stands out on both sides of the bow on courses of red stone.
    const bay=(o,s=0)=>[left.at(l-6.75-s*.2,0),left.at(l-6.35-s*.2,o),left.at(l-2.1+s*.25,o),right.at(2.1-s*.25,o),right.at(6.35+s*.2,o),right.at(6.75+s*.2,0)]
    for(let i=0;i<7;i++){const y=7.15+i*.55;loose(i%2?'#b9552f':RED,PLAIN,()=>{const r=[...bay(.2+i*.115,i/9),right.at(6.9,-3),left.at(l-6.9,-3)];k.solid(r,y,y+.42);k.solid(grow(r,.07),y+.38,y+.56)})}
    const top=[S,...bay(.95),E,...inside],[,c2,c3,b3,b2]=bay(.95),A=face(c2,c3),F=face(c3,b3),B=face(b3,b2)
    const court=face([9,3.8],[-.3,10.6]),double={n:2,w:.62,h:1.35,gap:.18,kind:'rect',over:false,sill:false,frame:[RED,.2],bars:[2,3,DEEP]}
    wall(top,11,13.95,[...rows(left,[[11.75,[3.9,7.3,10.4],small]]),...rows(right,[[11.75,[8.6,11.3,14.2],small]])],{under:true})
    m.dress(court,[[11.6,[2.4,9.6],double],[8.3,[2.3,9.4],double],[8.6,[5.9],{...small,h:1.1}],[4.6,[9.6],double]])
    // Loopholes like an eye, corners of dressed stone.
    for(const [f,list] of [[A,[2.1]],[F,[.95,2.9]],[B,[2.1]]])for(const u of list){loose(RED,PLAIN,()=>{const w=f===F?.42:.78;block(f,u-w,u+w,11.75,12.75,.07)});loose('#1f2224',DARK,()=>{const n=12,w=f===F?.2:.4,p=i=>{const a=i/n*6.2832,[x,z]=f.at(u+Math.cos(a)*w,.085);return [x,12.25+Math.sin(a)*.24*Math.abs(Math.sin(a))**.3,z]};k.polygon(Array.from({length:n},(_,i)=>p(i)))})}
    for(const [f,ends] of [[A,[0,1]],[F,[0,1]],[B,[0,1]]])for(const e of ends)m.quoins(f,e?f.long-.001:0,11.05,13.75,{w:.85,h:.55,out:.07})
    cornice(top,14,.24,.26)
    // The roofs: the large one over the hall, a small one over the bow, each with its lantern.
    const T=[7.4,12.3],Q=[12.35,18.6],main=grow([S,left.at(12.3),right.at(6.8),E,...inside],.42),front=grow([...bay(.95),[8,12.5]],.42),high=[[0,13.95],[.12,14.5],[.88,20.4]],low=[[0,13.95],[.14,14.4],[.86,17.5]]
    peak(front,Q,low);peak(main,T,high);m.saddle(left.at(l-7),right.at(7),[4,14],[11.5,9],Q,T,13.98,16.9,{kind:SLATE,over:.05})
    const at=(ring,i,u,tip,t)=>mix(mix(ring[i],ring[i+1],u),tip,t),yOf=(L,t)=>{const j=L.findIndex(q=>q[0]>=t),a=L[j-1],b=L[j];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0])}
    /** A small dormer with a spire of its own. */
    const spirelet=([x,z],y,to,s=1)=>{const r=rect(frame(x,z,to),.72*s,.72*s);k.using({ink:BOARD,kind:SLATE,loose:true},()=>k.solid(r,y-.9,y+.85*s,{under:false}));loose('#2b2f33',DARK,()=>{const g=side(x,z,.37*s,to,.72*s);block(g,.17*s,.55*s,y+.12,y+.66*s,.02)});k.using({loose:true},()=>peak(rect(frame(x,z,to),1.02*s,1.02*s),[x,z],[[0,y+.8*s],[.55,y+1.2*s],[1,y+2.35*s]]));loose('#3e4247',PLAIN,()=>{k.cone(x,z,.03,.02,y+2.2*s,y+2.9*s,5);k.cone(x,z,.09,.09,y+2.4*s,y+2.52*s,6)})}
    for(const [u,t] of [[.3,.2],[.55,.2],[.8,.2],[.42,.46],[.68,.46]])spirelet(at(main,0,u,T,t),yOf(high,t),left.turn+90)
    for(const [u,t] of [[.2,.2],[.47,.2],[.74,.2],[.34,.46],[.6,.46]])spirelet(at(main,2,u,T,t),yOf(high,t),right.turn+90)
    for(const [i,to] of [[1,A.turn+90],[2,F.turn+90],[3,B.turn+90]])spirelet(at(front,i,.5,Q,.3),yOf(low,.3),to,.9)
    {const [x,z]=T,g=frame(x,z,55),r=rect(g,2.1,2.1);k.using({ink:BOARD,kind:SLATE},()=>{k.solid(r,19.2,20.6);for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])k.solid(rect(frame(x+g.ux*a*.88-g.uz*b*.88,z+g.uz*a*.88+g.ux*b*.88,55),.34,.34),20.5,21.75);k.solid(r,21.7,22)})
      for(const f of facesOf([...r].reverse()))loose(BOARD,PLAIN,()=>arch(f,1.05,20.6,21.2,.62,.3,.04,8));cornice(r,22.02,.16,.24);peak(grow(r,.45),T,[[0,21.95],[.42,22.7],[.72,23.9],[.96,25.4]]);tip(x,25.2,z,1.5)}
    {const [x,z]=Q,r=rect(frame(x,z,20),1.45,1.45);k.using({ink:BOARD,kind:SLATE},()=>k.solid(r,16.6,18.7));for(const f of facesOf([...r].reverse()))loose(DEEP,PLAIN,()=>arch(f,.725,18,18.05,.3,.09,.05,7));cornice(r,18.74,.14,.16);k.using({ink:ROOF,kind:SLATE},()=>{for(const [a,b,c,d] of [[1.12,.92,18.7,19.05],[.92,.95,19.05,19.5],[.95,.62,19.5,20],[.62,.16,20,20.4],[.16,.05,20.4,21.3]])k.cone(x,z,a,b,c,d,10)});tip(x,21.1,z,1.3)}
    // Large and small dormer towards the court.
    for(const [u,w,h,t] of [[.42,1.5,1.7,.22],[.72,.8,.8,.2]]){const [x,z]=at(main,4,u,T,t);m.dormer(x,z,court.turn+90,yOf(high,t),{w,h,deep:2.6,ink:BOARD,kind:SLATE})}
    // The gilded lion with the shield.
    {const [x,z]=left.at(l-.75,-.25),s=150,g=frame(x,z,s),p=(a,b)=>[x+g.ux*a-g.uz*b,z+g.uz*a+g.ux*b];loose('#c79a3c',PLAIN,()=>{k.cone(...p(-.15,0),.34,.3,9.95,10.5,9);k.cone(...p(.02,0),.3,.22,10.4,11,9);k.cone(...p(.1,0),.3,.2,10.95,11.35,9);k.beam([p(.25,.18)[0],9.95,p(.25,.18)[1]],[p(.12,.18)[0],10.6,p(.12,.18)[1]],.13)});loose('#e8e6e0',PLAIN,()=>k.solid(rect(frame(...p(.5,-.05),s),.1,.55),9.95,10.75));loose('#3f6aa6',PLAIN,()=>k.solid(rect(frame(...p(.56,-.05),s),.03,.3),10.1,10.6))}
  })

  /* ---- The tower ---- */
  k.using(story(['Tower','Turm'],['Ludwig the Bavarian had the five-sided tower built in 1326 and 1327 to take a toll from every ship. One edge points up the river. It got its baroque dome with the lantern at the beginning of the 18th century.','Ludwig der Bayer ließ den fünfeckigen Turm 1326 und 1327 bauen, um von jedem Schiff Zoll zu nehmen. Eine Kante weist gegen den Strom. Die barocke Haube mit der Laterne bekam er zu Beginn des 18. Jahrhunderts.']),()=>{
    const f=facesOf(KEEP),red={...small,w:.6,h:.5,frame:[DEEP,.1],bars:null,back:'door'},tall={...small,w:.5,h:1.35,bars:[2,4,DEEP]}
    wall(KEEP,0,26.2,[
      ...rows(f[0],[[24.6,[1.75,3.65],red],[24.4,[5.5],{...red,w:.3,h:.8}],[19.8,[2.8],{...red,w:.45,h:1.15}],[16.4,[2.3],tall],[13.3,[2.3],tall],[15.2,[1.2],{...small,w:.25,h:.8}]]),
      ...rows(f[4],[[24.3,[2.1,6.6],red],[20.2,[2.2],tall],[18.6,[5.8],tall],[17.2,[2.2],tall],[15.8,[5.8],tall],[14,[2.2],{...tall,h:1}]]),
      ...rows(f[2],[[24.4,[3.9],{...red,w:.5,h:1.45}],[19.2,[2.4],{n:1,w:.55,h:1.35,kind:'rect',over:false,sill:false,back:'stone'}]]),slit(f[2],1.4,23.2,1.2),slit(f[2],1.4,20.4,1.2),slit(f[2],1.4,17.4,1.1),
      ...rows(f[3],[[24.6,[1.8,4.7],red],[13.6,[3.2],tall]]),...rows(f[1],[[24.6,[1.8,4],red],[18.8,[2.9],tall],[14.6,[2.9],tall]])])
    // The dome: five sides below, eight above. Levels: [height, share of the eight sides, their radius].
    const c=[-.45,.95],eaves=grow(KEEP,.55),cut=(ring,a)=>{const d=[Math.sin(a),-Math.cos(a)];let r=9;ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],e=[q[0]-p[0],q[1]-p[1]],w=[p[0]-c[0],p[1]-c[1]],det=d[0]*e[1]-d[1]*e[0];if(Math.abs(det)<1e-9)return;const s=(w[0]*e[1]-w[1]*e[0])/det,t=(w[0]*d[1]-w[1]*d[0])/det;if(s>0&&t>=-1e-6&&t<=1+1e-6)r=Math.min(r,s)});return r}
    const off=17,corner=eaves.map(p=>Math.atan2(p[0]-c[0],-(p[1]-c[1]))),eight=Array.from({length:8},(_,i)=>(off+i*45)*Math.PI/180),turns=[...corner,...eight].map(a=>(a%6.28319+6.28319)%6.28319).sort((p,q)=>p-q)
    const oct=(a,R)=>{const b=((a*57.2958-off)%45+45)%45-22.5;return R*Math.cos(Math.PI/8)/Math.cos(b/57.2958)},P=(a,[y,s,R])=>{const r=cut(eaves,a)*(1-s)+(R?oct(a,R):0)*s;return [c[0]+Math.sin(a)*r,y,c[1]-Math.cos(a)*r]}
    const levels=[[26.15,0,0],[27.35,.5,5.6],[27.9,1,5.3],[28.8,1,5.15],[29.7,1,4.75],[30.5,1,4.1],[31.1,1,3.25],[31.6,1,2.45],[32.15,1,2]]
    cornice(KEEP,26.22,.3,.4);k.using({ink:ROOF,kind:SLATE},()=>{for(let i=0;i<levels.length-1;i++)turns.forEach((a,j)=>{const b=turns[(j+1)%turns.length];up([P(a,levels[i]),P(b,levels[i]),P(b,levels[i+1])],c);up([P(a,levels[i]),P(b,levels[i+1]),P(a,levels[i+1])],c)});k.lid(eaves,26.14,[],true)})
    loose(ROOF,PLAIN,()=>{for(const a of eight)for(let i=2;i<levels.length-1;i++)k.beam(P(a,levels[i]),P(a,levels[i+1]),.16,.12)})
    // Dormers with red round tops, two of them with the beam of a hoist.
    f.forEach((g,i)=>{const [x,z]=g.at(g.long/2),b=Math.atan2(x-c[0],-(z-c[1]))*57.2958,h=side(c[0],c[1],4.95,b,1.5),q=(u,y,o)=>{const [x,z]=h.at(u,o);return [x,y,z]}
      loose(DEEP,PLAIN,()=>{block(h,.15,.38,27.5,29.2,.2,-1.6);block(h,1.12,1.35,27.5,29.2,.2,-1.6);block(h,.05,1.45,27.35,27.55,.3,-1.2);block(h,0,1.5,29.1,29.28,.3,-1.8);const e=[[-.75,29.25],[.75,29.25]];for(let j=0;j<=6;j++){const a=j/6*Math.PI;e.push([Math.cos(a)*.75,29.25+Math.sin(a)*.42])}k.plate(h.frame(.75,-.05),e,[],.5);block(h,.72,.78,27.55,29.1,.05,-.1);block(h,.38,1.12,28.4,28.48,.05,-.1)});loose('#2b2f33',DARK,()=>block(h,.38,1.12,27.55,29.1,0,-.3))
      k.using({ink:ROOF,kind:SLATE,loose:true},()=>{for(let j=0;j<6;j++){const a=j/6*Math.PI,w=(j+1)/6*Math.PI,s=t=>[.75+Math.cos(t)*.78,29.27+Math.sin(t)*.45];up([q(...s(a),.2),q(...s(w),.2),q(...s(w),-2),q(...s(a),-2)])}})
      if(i===0||i===3)loose('#b9b6ae',WOOD,()=>k.beam(q(.75,27.7,-.6),q(.75+(i?-1:1),30.3,4.4),.14))})
    // The lantern.
    {const [x,z]=c,ring=r=>arc(x,z,r,off,off+360,8);k.using({ink:DEEP,kind:PLAIN},()=>{k.solid(ring(1.95),32,32.55);k.solid(ring(1.75),34.05,34.75);k.solid(ring(2),34.7,34.95);k.solid(ring(2.2),34.92,35.1);k.solid(ring(1.7),32.5,32.62)})
      for(const a of eight){const [p,q]=[x+Math.sin(a)*1.52,z-Math.cos(a)*1.52];k.using({ink:DEEP,kind:PLAIN},()=>k.solid(rect(frame(p,q,a*57.2958),.34,.34),32.55,34.1))}
      for(const g of facesOf(ring(1.66).reverse()))loose(DEEP,PLAIN,()=>arch(g,g.long/2,33.35,33.5,.42,.2,.02,8));loose('#7e6a3a',PLAIN,()=>{k.cone(x,z,.42,.2,33,33.45,10);k.cone(x,z,.2,.06,33.45,33.65,10)})
      k.using({ink:ROOF,kind:SLATE},()=>{const L=[[35.08,2.35],[35.45,1.85],[35.8,1.45],[36.05,1.4],[36.6,1.32],[37.1,1.02],[37.45,.6],[37.75,.2],[38.3,.09]],q=(a,[y,r])=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r];for(let i=0;i<L.length-1;i++)eight.forEach((a,j)=>{const b=eight[(j+1)%8];up([q(a,L[i]),q(b,L[i]),q(b,L[i+1]),q(a,L[i+1])],c)})})
      loose('#7f8a94',PLAIN,()=>{k.cone(x,z,.08,.32,38.2,38.45,10);k.cone(x,z,.32,.06,38.45,38.75,10);k.cone(x,z,.04,.02,38.7,40.3,6)})}
  })

  /* ---- The court ---- */
  k.using({ink:'#9c9588',kind:PAVING},()=>k.solid(grow(COURT,-.02),FOOT,2))
  k.using(story(['Court with galleries','Hof mit Galerien'],['Arches below and open passages of red timber above lead around the small court.','Unten Bogen, darüber offene Gänge aus rotem Holz führen um den kleinen Hof.']),()=>{
    const path=[[-9.9,-1.8],[-13.2,-6.6],[-12.3,-10.4],[-10.9,-12.9],[-8.7,-13.8],[-5.2,-13.3],[-2.1,-12.1],[.6,-8.25]],fs=path.slice(1).map((p,i)=>face(path[i],p)),D=1.55
    const inner=path.map((p,i)=>{const a=fs[Math.max(0,i-1)].n,b=fs[Math.min(fs.length-1,i)].n,q=1+a[0]*b[0]+a[1]*b[1];return [p[0]+(a[0]+b[0])/q*D,p[1]+(a[1]+b[1])/q*D]}),paint='#c43a26'
    fs.forEach((f,i)=>{
      const a=inner[i],b=inner[i+1],g=face(a,b),L=g.long,n=Math.max(1,Math.round(L/2.9)),e=L/n,holes=Array.from({length:n},(_,j)=>{const w=Math.min(2.3,e-.5),c=-L/2+(j+.5)*e,h=[[c-w/2,2.02],[c+w/2,2.02]];for(let s=0;s<=10;s++){const t=s/10*Math.PI;h.push([c+Math.cos(t)*w/2,3.55+Math.sin(t)*Math.min(1.15,w/2)])}return h})
      k.plate(g.frame(L/2,-.2),[[-L/2,2],[L/2,2],[L/2,5.4],[-L/2,5.4]],holes,.4)
      k.using({ink:STONE,kind:PAVING},()=>k.solid([a,b,path[i+1],path[i]],5.1,5.38));const p=(u,y,o=-.12)=>{const [x,z]=g.at(u,o);return [x,y,z]}
      loose(paint,PLAIN,()=>{
        for(const y of [5.5,6.3])k.beam(p(0,y),p(L,y),.14);k.beam(p(0,8),p(L,8),.2)
        for(let j=0;j<=n;j++){const u=Math.min(L-.1,Math.max(.1,j*e));k.beam(p(u,5.35),p(u,8),.2);if(j<n)k.beam(p(u,7.45),p(u+.45,7.95),.12);if(j)k.beam(p(u,7.45),p(u-.45,7.95),.12)}
        for(let j=0;j<n;j++){const u=j*e;k.beam(p(u+e*.28,5.5),p(u+e*.72,6.3),.1);k.beam(p(u+e*.72,5.5),p(u+e*.28,6.3),.1);for(const q of [.26,.74])k.beam(p(u+e*q,5.5),p(u+e*q,6.3),.1)}
      })
      k.using({ink:ROOF,kind:SLATE},()=>{const o=g.at(0,.35),q=g.at(L,.35),r=[[o[0],7.95,o[1]],[q[0],7.95,q[1]],[path[i+1][0],9.1,path[i+1][1]],[path[i][0],9.1,path[i][1]]];up(r);const w=r.map(([x,y,z])=>[x,y-.1,z]);let s=0;w.forEach((a,j)=>{const b=w[(j+1)%4];s+=(a[2]-b[2])*(a[0]+b[0])});k.polygon(s>0?[...w].reverse():w)})
      if(f.long>3)arches(f,.1,f.long-.1,9.85,1)
    })
  })
  // The upper balcony before the round tower, on grey corbels.
  k.using(story(['Upper balcony','Oberer Balkon'],['A balcony of red timber on corbels of stone joins the wall walk with the rooms at the gate.','Ein Balkon aus rotem Holz auf steinernen Konsolen verbindet den Wehrgang mit den Räumen am Tor.']),()=>{
    const X=-12.3,Z=-14.2,q=(b,r,y)=>[X+Math.sin(b/57.2958)*r,y,Z-Math.cos(b/57.2958)*r],flat=(b,r)=>{const [x,,z]=q(b,r);return [x,z]},B=[88,108,128,148,168],R=4.35,In=1.6
    k.using({ink:'#7e7f80',kind:RUBBLE},()=>{k.solid([...B.map(b=>flat(b,In)),...[...B].reverse().map(b=>flat(b,R))].reverse(),9.75,9.95);for(const b of [98,118,138,158]){k.beam(q(b,2,9.55),q(b,R-.25,9.55),.4);k.beam(q(b,2,9.15),q(b,R-.75,9.15),.36)}})
    loose('#c43a26',PLAIN,()=>B.forEach((b,i)=>{const r=R-.12;k.beam(q(b,r,9.95),q(b,r,12.35),.17);if(!i)return;const a=B[i-1];for(const y of [10.05,10.95])k.beam(q(a,r,y),q(b,r,y),.13);k.beam(q(a,r,12.35),q(b,r,12.35),.18);for(const t of [.3,.5,.7])k.beam(q(a+(b-a)*t,r,10.05),q(a+(b-a)*t,r,10.95),.08);k.beam(q(a+1,r,10.1),q(a+6,r,10.9),.1);k.beam(q(b-1,r,10.1),q(b-6,r,10.9),.1)}))
    k.using({ink:ROOF,kind:SLATE},()=>B.forEach((b,i)=>{if(i){const a=B[i-1],p=[q(a,R+.35,12.3),q(b,R+.35,12.3),q(b,1.7,13.5),q(a,1.7,13.5)];up(p);k.polygon((()=>{const w=p.map(([x,y,z])=>[x,y-.1,z]);let s=0;w.forEach((e,j)=>{const f=w[(j+1)%4];s+=(e[2]-f[2])*(e[0]+f[0])});return s>0?w.reverse():w})())}}))
  })
  /* ---- Rocks and stones at the foot ---- */
  loose('#a89c8b',RUBBLE,()=>{
    for(const [f,a,b] of [[left,-1,left.long],[right,0,right.long],[west,4,west.long],[east,2,12]])for(let i=0;i<Math.round((b-a)*7);i++){
      const u=a+k.roll()*(b-a),o=.7+k.roll()**1.5*4,[x,z]=f.at(u,o),y=ground(x,z),s=.25+k.roll()*.42,t=k.roll()*180
      k.solid(rect(frame(x,z,t),s*(1+k.roll()*.7),s),y-.4,y+s*(.35+k.roll()*.45),{under:false})
    }
  })
}
const SKIP=[[-.5,1],[13,19],[-9,0],[-1.8,-14],[-14,-10],[5,11],[4,-5],[-6,-15],[-12,-15]].map(([x,z])=>[x,z,{skip:true}])
export const castle=surveyed({
  id:'pfalz',name:['Pfalzgrafenstein Castle','Burg Pfalzgrafenstein'],place:['Germany','Deutschland'],spot:[7.76553,50.08312],zero:70,survey:60,office:'rp',park:30,level:[[grow(COURT,.2),1.9]],clear:(x,z)=>x>-24&&x<20&&z>-24&&z<27,themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  look:{wall:[WHITE,PLASTER],trim:RED,parts:SKIP},woods:[700,.08],mini:{view:[[-1,13,2],235,16,92],foot:.6},
  soil:{uGrass:'#6d7a4a',uDry:'#a39a80',uSoil:'#958a74',uRock:'#a09684',uTree:'#4a6034',uPath:'#c2b8a2',uWater:'#4f6558'},
  more:(k,ground)=>k.using({ink:WHITE,kind:PLASTER},()=>draw(k,ground)),
  about:['Outline, heights and ground come from the official 3D survey of today. Walls, windows, oriels, dormers, domes and colours are drawn by hand after photographs from both banks, from the air and from the court, to about half a metre. The side of the gate and the walls of the court are partly estimated, the galleries are simplified, and the rooms are not shown.','Umriss, Höhen und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Mauern, Fenster, Erker, Gauben, Hauben und Farben sind von Hand nach Fotografien von beiden Ufern, aus der Luft und aus dem Hof gezeichnet, auf etwa einen halben Meter genau. Die Torseite und die Hofwände sind zum Teil geschätzt, die Galerien vereinfacht, die Räume fehlen.'],
  stages:[[2025,['Today','Heute'],['White and red again as in the 17th and 18th centuries, on its rock in the middle of the Rhine near Kaub.','Wieder weiß und rot wie im 17. und 18. Jahrhundert, auf ihrem Felsen mitten im Rhein bei Kaub.']]],
  home:[[0,13,2],238,11,105],
  sights:[[['From the left bank','Vom linken Ufer'],[-2,13,2],246,5,100],[['From Kaub','Von Kaub'],[1,13,3],80,5,100],[['The bow','Der Bug'],[7,11,12],160,3,62],[['Court','Hof'],[-6,6,-8],318,58,42],[['From above','Von oben'],[0,8,1],255,42,85]],
  story:[['King Ludwig the Bavarian had the tower built in 1326 and 1327 on a rock in the Rhine. Together with the castle Gutenfels and the town of Kaub it forced every ship to stop and pay toll. The Pope complained, without success. The ring wall followed from 1338 to 1342.','König Ludwig der Bayer ließ den Turm 1326 und 1327 auf einem Felsen im Rhein bauen. Mit der Burg Gutenfels und der Stadt Kaub zwang er jedes Schiff zu halten und Zoll zu zahlen. Der Papst beschwerte sich vergeblich. Die Ringmauer folgte von 1338 bis 1342.'],
    ['The castle was never destroyed. In the night of New Year 1814 the Prussian and Russian army under Blücher began to cross the Rhine here on a bridge of boats, in pursuit of Napoleon. The toll ended with the Prussian rule after 1866; the state restored the castle from 1970 to 1974.','Die Burg wurde nie zerstört. In der Neujahrsnacht 1814 begann das preußische und russische Heer unter Blücher hier den Übergang über den Rhein auf einer Schiffsbrücke, um Napoleon zu verfolgen. Mit der preußischen Herrschaft nach 1866 endete der Zoll; von 1970 bis 1974 setzte der Staat die Burg instand.']],
  sources:[['Burgenwelt: Pfalzgrafenstein Castle','https://www.burgenwelt.org/deutschland/pfalz/object.php'],['Tor zum Welterbe: Pfalzgrafenstein Castle','https://tor-zum-welterbe.de/en/pfalzgrafenstein']]
})
