import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {abbey} from './abbey.js'
import {arc,ASHLAR,GLASS,LEAVES,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Hall, north-east wing, New Building and outer houses stand on walls of the survey. West wing, south wing, chapel, roof tower, chancery,
// bridge and terrace walls are drawn by hand: the survey simplifies them. Fronts were read from photographs straightened after the survey.
const STONE='#cbae97',FIELD='#c6a78e',TRIM='#b3917b',RED='#a5705e',GREY='#a89c8f',DARKER='#94816f',ROOF='#83868a',CLAD='#6f757b',BRIDGE='#ab8371',WHITE='#ddd9cf',BAR='#6f6a63'
const item=(name,text,span)=>({item:{name,text},...span?{span}:{}})
const tools=(k,ground)=>{
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:ROOF,dark:CLAD,bar:BAR}),a=abbey(k,ground,{stone:STONE,trim:TRIM,tile:ROOF,slate:ROOF,bar:BAR,tiled:SLATE}),{block,loose}=m
  /** A window of n lights in a stone frame, with a stone cross where across is given. */
  const win=(f,u,y,n,w,h,{ink=TRIM,across,...o}={})=>{if(across)loose(ink,PLAIN,()=>block(f,u-(n*w+(n-1)*.16)/2,u+(n*w+(n-1)*.16)/2,y+h*across-.07,y+h*across+.07,.03,-.3));return m.pane(f,u,y,w,h,{n,ink,gap:.16,bars:[2,Math.max(3,Math.round(h/.4))],frame:.15,...o})}
  const pair=(f,u,y,o)=>win(f,u,y,2,.72,1.95,o)
  const gothic=(f,u,y,w,h,o)=>a.light(f,u,y,w,h,{n:2,rows:6,deep:.6,...o})
  const lancet=(f,u,y,w,h,o)=>a.light(f,u,y,w,h,{tracery:false,rows:4,deep:.55,...o})
  /** A round or eight-sided turret with a slate cap: levels [foot of its stem, floor, eaves, tip]. */
  const spire=(x,z,r,y0,y1,{n=8,turn=22.5,foot=.3,curve=.45}={})=>{a.needle(x,z,[[r+foot,y0],[r*.92,y0+(y1-y0)*.12],[r*curve,y0+(y1-y0)*.5],[.01,y1]],{n,turn});loose('#5d6268',PLAIN,()=>{k.cone(x,z,.16,.05,y1-.25,y1+.3,6);k.cone(x,z,.05,.17,y1+.3,y1+.45,7);k.cone(x,z,.17,.03,y1+.45,y1+.65,7);k.cone(x,z,.03,.02,y1+.6,y1+1.5,5)})}
  const onion=(x,z,r,y0,y1)=>{const h=y1-y0;a.needle(x,z,[[r+.32,y0],[r+.12,y0+h*.12],[r*.98,y0+h*.3],[r*.72,y0+h*.52],[r*.34,y0+h*.7],[.14,y0+h*.82],[.01,y1]],{n:8,turn:22.5});loose('#5d6268',PLAIN,()=>k.cone(x,z,.14,.04,y1-.5,y1+.5,6))}
  const octagon=(x,z,r,y0,y1,{ink=STONE,kind=ASHLAR,ops=()=>[]}={})=>{const ring=arc(x,z,r,22.5,-337.5,8);k.using({ink,kind},()=>k.solid(ring,y0,y1,{openings:ring.flatMap((p,i)=>ops(F(p,ring[(i+1)%8]),i))}));return ring}
  /** Small shed dormers on a roof above a face, in rows. */
  const dormers=(f,low,high,back,rows,look)=>m.sheds(f,low,high,back,rows.flatMap(([y,...us])=>us.map(u=>[u,y])),{w:.95,h:.6,...look})
  const strings=(f,ys,u0=0,u1=f.long,ink=TRIM)=>loose(ink,PLAIN,()=>{for(const y of ys)block(f,u0-.05,u1+.05,y-.12,y+.12,.16,-.05,.08)})
  return {m,a,block,loose,win,pair,gothic,lancet,spire,onion,octagon,dormers,strings}
}

// ---------------------------------------------------------------------- Windows and doors in the measured walls
function openings(k,ground,data){
  // The survey draws the low porch on the east side of the New Building up to the eaves: pushed back, it is drawn by hand.
  for(const b of data)for(const p of b.points)if(p[0]>68.9&&p[2]>12&&p[2]<19){p[0]=p[2]>15?68.12:67.86;p[1]=p[1]>0?15.2:p[1]}
  const {m,a,block,loose,win,pair,gothic,lancet,strings}=tools(k,ground),list=[],put=(...o)=>o.forEach(q=>list.push(...q)),{slit}=m
  // Hall of the princes: west gable between its towers, north side with buttresses and a bay, and the side to the court.
  {
    const w=F([-13,-13.2],[-15.2,-3.1]),v=F([-15.2,-3.1],[-16.3,1.5]),all=F([-13,-13.2],[-17.1,5.4]),n=F([22.3,-5.4],[-13,-13.2]),n1=F([16.8,-6.6],[10.6,-8.1]),n2=F([2,-10.1],[-13,-13.2]),bay=F([10.8,-8.9],[2.2,-10.8]),n0=F([21.3,-5.6],[16.8,-6.6]),c=F([-.8,8.7],[19.1,12.6])
    put(gothic(w,5.6,16.5,2.1,5.6),gothic(v,2.4,16.5,2.1,5.6),m.round(w,6.5,24.5,.7,1.5),m.round(v,2,24.5,.7,1.5),slit(w,7.9,31.5,1),slit(v,.7,31.5,1),lancet(w,4.5,9,1.3,3.8),lancet(v,2.6,9,1.2,3.6))
    strings(all,[14.4,24.1],2.2,17.4);a.pier(all,9.3,2.3,[[14,1.3],[23.6,.8]],{ink:STONE});a.pier(all,3.4,1.1,[[14,1.1],[21.5,.6]],{ink:STONE});a.pier(all,15.4,1.1,[[14,1],[21.5,.6]],{ink:STONE})
    put(gothic(n1,2,15.6,2.1,4.6),gothic(n2,5.2,15.6,2.1,4.6),gothic(n2,11.2,15.6,2.1,4.6),gothic(bay,4.4,13.6,2.2,5.4),lancet(bay,4.4,8,1.4,4),lancet(n1,2,8,1.2,4),lancet(n2,5.2,8,1.2,4),lancet(n2,11.2,8,1.2,4),slit(n0,2.4,15,1.4),slit(n0,2.4,8,1.2));strings(n,[14.4,7],1,34)
    for(const u of [2.4,8.8,23.6,29.4,33.6])a.pier(n,u,1.2,[[7,1.6],[14,1.2],[19,.7]],{ink:STONE});for(const u of [.5,8.3])a.pier(bay,u,1,[[7,1.5],[14,1.1],[18,.6]],{ink:STONE})
    for(const u of [4.2,8.9,13.6,18.1])put(gothic(c,u,13.2,1.9,5.6));for(const u of [4.2,8.9,13.6])put(win(c,u,8.4,2,.6,1.5));for(const u of [6.5,11.2,15.9])a.pier(c,u,.9,[[12.4,.9],[19,.5]],{ink:STONE})
    // The gable to the east stands above the roof of the wing.
    put(m.round(F([19.1,12.6],[20.6,4.4]),7,30.4,.7,1.4,{bars:null}))
  }
  // Wing towards the New Building.
  {
    const a1=F([37.2,15],[38,11.9]),a2=F([38.8,9.1],[40,4.5]),a3=F([38,11.8],[38.8,9.1]),n=F([40,4.5],[32.1,0]),n1=F([32.1,0],[28.8,-1.9]),n2=F([28.8,-1.9],[25.4,-2.9]),c1=F([19.1,12.7],[22.7,14.2]),c3=F([25.5,15.4],[29.1,16.8]),big={across:.5}
    put(win(a1,1.8,16.5,2,.75,2,big),win(a2,1.2,16.5,2,.75,2,big),win(a1,1.8,20.8,3,.55,1.5),win(a2,1.2,20.8,2,.65,1.5),win(a3,1.5,24.1,2,.55,1.3),win(a1,1.8,10.9,2,.72,1.9),win(a2,1.4,9.6,2,.75,2.3,big),win(a2,2.9,6.2,2,.7,1.4),win(a2,1.2,13.2,2,.7,1.8))
    for(const y of [6.6,11.4,16.4])for(const u of [2.1,6.4])put(win(n,u,y,2,.72,1.9));for(const [f,u] of [[n1,1.9],[n2,1.7]])for(const y of [5.8,11.4,16.4])put(win(f,u,y,1,.8,1.8));for(const [f,u] of [[c1,1.9],[c3,1.9]])for(const y of [8.6,12.4,16.2])put(win(f,u,y,2,.62,1.8))
    strings(F([36.1,19],[40,4.5]),[9,15.5],4.4,15)
  }
  // Stair tower at the north-east corner of the hall.
  {const f=F([26.1,-5.7],[21.6,-6.7]),e=F([25.4,-2.9],[25.8,-4.6]);for(const y of [6,11,16,21,26])put(win(f,2.2+(y%2?.5:-.5),y,1,.55,1.2,{bars:null}));put(win(f,1.4,28.2,1,.7,1,{bars:null}),win(f,3.2,28.2,1,.7,1,{bars:null}),win(e,.85,31,1,.7,1.2,{bars:null}))}
  // Stair tower before the south wing.
  {const f=F([15.4,34.2],[19,34.1]);for(const y of [20.3,15.8,11.5,7.8])put(win(f,1.8,y,1,.75,1.1));strings(f,[19.2])}
  // Round stair tower in the court and the tower of the chapel.
  {const list2=[[F([-1.7,21.6],[-1.5,19.6]),1,[9,15,21,27]],[F([-1.5,19.6],[-3.3,17.8]),1.25,[7.3,12,18,24]],[F([-3.3,17.8],[-5,17.7]),.9,[27]]];for(const [f,u,ys] of list2)for(const y of ys)put(win(f,u,y,1,.7,1.5,{ink:RED}));
    const t=F([22.5,22.2],[20.5,21.1]),s=F([19.6,20.2],[18.4,20.8]);put(gothic(t,1.2,13.6,1.2,4.6),win(t,1.2,9.6,2,.4,1.3),win(t,1.2,19.6,1,.7,1.3),win(s,.65,8,1,.6,1.4),win(s,.65,20.4,1,.6,1.1),win(t,1.2,24.8,1,.7,1.2,{ink:CLAD}))}
  // Gate between the courts with the painted tablet above it.
  {
    const w=F([28.6,19.1],[28.1,22.4]),e=F([32.9,23.1],[33.8,19.1]),o=ground(33.6,21.4)
    put([[w.at(1.65),6.6,'pointed',2.5,5.2,1.4,'dark']],[[e.at(2.1),o,'pointed',2.7,5,1.4,'dark']]);loose(TRIM,PLAIN,()=>{for(const [f,u,y,h,r] of [[w,1.65,6.6,5.2,1.25],[e,2.1,o,5,1.35]])for(const s of [-1,1]){block(f,u+s*(r+.12)-.14,u+s*(r+.12)+.14,y,y+h-r*1.7,.1);k.beam(spot(f,u+s*(r+.12),.05,y+h-r*1.7),spot(f,u+s*r*.72,.05,y+h-r*.62),.28,.12);k.beam(spot(f,u+s*r*.72,.05,y+h-r*.62),spot(f,u,.05,y+h+.18),.28,.12)}})
    loose(RED,PLAIN,()=>{block(w,.25,3.05,13.1,13.4,.45);block(w,.25,3.05,16.6,17,.5);block(w,.9,2.4,17,18.1,.25);block(w,.7,2.6,18.1,18.3,.35)});loose('#e8dfca',PLAIN,()=>{for(const u of [.4,2.6])block(w,u,u+.3,13.4,16.6,.35)});loose('#2c2f38',PLAIN,()=>{for(const u of [.85,1.72])for(const y of [13.55,15.05])block(w,u,u+.78,y,y+1.4,.16)});loose('#c9a24a',PLAIN,()=>{for(const u of [.85,1.72])for(const y of [13.55,15.05])for(let i=0;i<5;i++)block(w,u+.1,u+.68,y+.2+i*.22,y+.25+i*.22,.18,.15)})
    put(win(e,2.1,13.4,2,.6,1.6));strings(e,[11.8,18.4])
  }
  // The New Building: stone crosses in rows, strings between the storeys.
  {
    const s=F([51,32],[68.7,31.5]),s1=F([51,32],[58.3,31.9]),s2=F([58.3,31.9],[59.9,31.8]),s3=F([59.9,31.8],[68.7,31.5]),w1=F([49.5,-.3],[50.1,13.5]),w2=F([50.4,18.9],[51,32]),e1=F([68.7,31.5],[68.1,18.3]),e2=F([67.8,12.7],[67.4,-1]),X=(f,u,y,n=2,h=2.5)=>win(f,u,y,n,n===3?.6:.78,h,{across:.62,ink:GREY})
    put(X(s1,5.75,13.4),X(s3,3.4,13.4),X(s1,5.75,8.7,3,2.7),X(s3,3.4,8.7,3,2.7),X(s1,5.75,4),X(s3,3.4,4),X(s1,5.4,18.4,2,1.6),win(s3,2.9,18.4,1,.8,1.5,{ink:GREY}),win(s1,6.25,21.5,2,.55,1.25,{ink:GREY}),win(s3,1.5,21.5,2,.55,1.25,{ink:GREY}),win(s1,6.8,24.4,1,.45,.75,{ink:GREY,bars:null}),win(s3,1,24.6,1,.5,.85,{ink:GREY,bars:null}))
    strings(s,[16.8,12.4,7.9],0,s.long,GREY);strings(F([50.4,18.9],[51,32]),[12.6,7.8],0,13.2,GREY);strings(w1,[12.6,7.8],0,13.8,GREY);strings(F([68.7,31.5],[67.4,-1]),[12.6,7.6],0,32.5,GREY)
    loose(GREY,PLAIN,()=>{for(const [u,y,w,h] of [[9,13.8,.6,1.7],[9,9.5,.6,1.1]]){block(s,u-w-.12,u+w+.12,y-.12,y,.14);block(s,u-w-.12,u+w+.12,y+h,y+h+.12,.14);for(const q of [-1,1])block(s,u+q*(w+.06)-.06,u+q*(w+.06)+.06,y,y+h,.1)}});loose('#b98270',PLAIN,()=>block(s,8.5,9.5,9.6,10.5,.06))
    for(const [y,h] of [[13.05,2.1],[8.9,2.5],[4.4,2.4]]){for(const u of [2.8,8.3])put(X(w2,u,y,2,h));for(const u of [2.6,7.2,11.3])put(X(w1,u,y===4.4?3.6:y,2,h));for(const u of [3.2,8.3])put(X(e2,u,y,2,h));for(const u of [4.5,10])put(X(e1,u,y-.2,2,h))}
    put(win(w2,11.6,10.2,1,.6,1.1,{ink:GREY}),win(e1,4.5,-1.2,1,.6,.9,{ink:GREY,bars:null}),win(e1,10,-1.2,1,.6,.9,{ink:GREY,bars:null}),win(e2,3.2,-1.2,1,.6,.9,{ink:GREY,bars:null}),win(e2,8.3,-1.2,1,.6,.9,{ink:GREY,bars:null}))
    loose(GREY,PLAIN,()=>{for(const [f,u] of [[s,.02],[s,17.68],[e2,13.68]])for(let y=-4,i=0;y<15;y+=.6,i++){const l=i%2?.9:.5;u<1?block(f,u,u+l,y,y+.56,.05):block(f,u-l,u,y,y+.56,.05)}})
    const n1=F([58,-8.9],[54,-8.7]),n2=F([61.9,-9.2],[58,-8.9]),n3=F([54,-8.7],[54.1,-.5]),n4=F([62.4,-.9],[61.9,-9.2]);for(const y of [4,8.6,12.4])put(X(n1,2,y,2,1.9),X(n2,2,y,2,1.9),X(n3,4,y,2,1.9),X(n4,4.2,y,2,1.9));put(win(n1,1,16.6,2,.55,1.3,{ink:GREY}),win(n2,2.9,16.6,2,.55,1.3,{ink:GREY}));strings(F([61.9,-9.2],[54,-8.7]),[12,7.8],0,7.9,GREY)
  }
  return list
}

// ---------------------------------------------------------------------- What the survey leaves out or simplifies
function more(k,ground,p,data){
  const t=tools(k,ground),{m,a,block,loose,win,pair,gothic,lancet,spire,onion,octagon,dormers,strings}=t,{slab,wall}=a,story=(name,text,draw,span)=>k.using(item(name,text,span),draw),P=([x,z],y)=>[x,y,z],slate={ink:ROOF,kind:SLATE},clad=(f,ring,ops=[],o=0)=>k.using({ink:CLAD,kind:SLATE},()=>front(k,f,ring,ops,o)),D=-11
  const {slit}=m
  /** A slated gable before a roof: a face, its foot, eaves and top, d metres deep. */
  const cross=(f,u0,u1,y0,y1,top,d,ops=[],{ink=CLAD,kind=SLATE,edge=WHITE,over=.18}={})=>{
    const c=(u0+u1)/2;k.using({ink,kind},()=>{front(k,f,[[u0,y0],[u1,y0],[u1,y1],[c,top],[u0,y1]],ops);for(const [u,s] of [[u0,0],[u1,1]]){const q=[spot(f,u,0,y0),spot(f,u,-d,y0),spot(f,u,-d,y1),spot(f,u,0,y1)];k.quad(...s?q:q.reverse())}})
    for(const s of [-1,1]){const u=s<0?u0-over:u1+over,y=y1-over*(top-y1)/(c-u0);slab([spot(f,u,over,y),spot(f,u,-d,y),spot(f,c,-d,top),spot(f,c,over,top)],slate)}
    if(edge)loose(edge,PLAIN,()=>{for(const u of [u0,u1])k.beam(spot(f,u,.05,y1),spot(f,c,.05,top),.16,.1)})
  }
  story(['West wing','Westflügel'],['The oldest part. Under its floor diggers found in 1989 and 1990 the walls of towers from the first castle, about a thousand years old. Dark sloping stones protect its foot.','Der älteste Teil. Unter seinem Boden fand man 1989 und 1990 die Mauern von Türmen der ersten Burg, rund tausend Jahre alt. Dunkle schräge Steine schützen seinen Fuß.'],()=>{
    const A=[-20.6,5.6],B=[-19.4,31],C=[-5.7,30.9],E=[-5.2,21.8],G=[-4.5,7.9],H=[-17.1,5.4],w=F(A,B),s=F(B,C),e=F(E,G),n=F(H,A),h=F(G,H)
    const two=[5.3,9.7,14.4,18.6,23.3].flatMap(u=>[pair(w,u,20.2),pair(w,u,15.1)]).flat();wall(w,D,24.1,[...two,...win(w,1.5,20.3,1,.6,1),...slit(w,1.5,16,.8)],{ink:STONE})
    wall(s,D,22.4,[...pair(s,3.9,19.7),...pair(s,8.8,19.7),...win(s,3.9,14.8,2,.72,2.2),...win(s,8.8,14.8,2,.72,2.2),...slit(s,11.7,19.5,.9),...slit(s,11.7,17.4,.9),...slit(s,11.7,14.5,.9),...win(s,11.7,12.6,1,.55,.6,{bars:null}),[s.at(9.3),7,'round',2.5,4,.22,'stone']],{ink:FIELD});loose(TRIM,PLAIN,()=>m.arch(s,9.3,7,9.75,1.25,.3,.06,12))
    // A low storey clad in slate runs above the south front, between two turrets.
    clad(s,[[-.1,22.3],[s.long,22.3],[s.long,25.5],[-.1,25.5]],[2.7,4.7,6.8,9.2,11.3].flatMap(u=>win(s.part(0,s.long,.22),u,23.4,2,.42,1.05,{ink:RED,frame:.08})),.22);loose(TRIM,PLAIN,()=>block(s,0,s.long,22.15,22.4,.3));loose(CLAD,PLAIN,()=>k.quad(spot(s,0,.22,25.5),spot(s,0,-1.4,25.5),spot(s,s.long,-1.4,25.5),spot(s,s.long,.22,25.5)))
    wall(e,D,24.1,[...[7.6,11.8].flatMap(u=>pair(e,u,18.2)),...[7.6,11.8].flatMap(u=>win(e,u,8.4,1,.8,1.6)),...m.door(e,6,7,1.2,2.3,'pointed')],{ink:FIELD});wall(n,D,24.1,slit(n,1.8,18,1),{ink:STONE})
    clad(h,[[0,20],[h.long,20],[h.long,24.1],[8.9,36.1],[0,24.1]])
    const R0=[-13.05,36.1,6.2],R1=[-12.7,36.1,26.3],W0=spot(w,-.2,.4,23.5),W1=spot(w,w.long+.35,.4,23.5),S0=spot(s,-.4,.45,25.3),S1=spot(s,s.long+.2,.45,25.3),E1=spot(e,-9,.4,23.5),E0=spot(e,e.long,.4,23.5)
    slab([W0,W1,R1,R0],slate);slab([S0,S1,R1],slate);slab([E1,E0,R0,R1],slate);for(const q of [W1,S1])a.ridge(q,R1,ROOF);a.ridge(R0,R1,ROOF)
    dormers(w,24.4,36.1,7.3,[[25.7,3,7.4,11.8,16.2,20.6],[29.9,6,11.4,16.8]]);dormers(s,26.4,36.1,4.6,[[28.2,4.6,8.6]]);dormers(e,24.4,36.1,7.5,[[26.5,8,11.5],[30,9.5]])
    for(const [u,tip] of [[.1,34.8],[13.6,33.6]]){const [x,z]=s.at(u,.1);k.using({ink:STONE,kind:PLAIN},()=>{for(const [r0,r1,y0,y1] of [[.15,.75,20.3,21.3],[.75,1.25,21.3,22.4]])k.cone(x,z,r0,r1,y0,y1,8)});octagon(x,z,1.32,22.4,25.9,{ink:CLAD,kind:SLATE,ops:f=>win(f,f.long/2,23.7,1,.5,1.1,{ink:RED,frame:.07,bars:null})});spire(x,z,1.36,25.9,tip,{curve:.4})}
    // The sloping foot of dark ashlar on the west side.
    k.using({ink:DARKER,kind:ASHLAR},()=>{const q=(u,o,y)=>spot(w,u,o,y),y1=14.3,y0=1.5;k.quad(q(-.3,3,y0),q(16.4,2.6,y0),q(16.4,.05,y1-1.2),q(-.3,.05,y1));k.quad(q(16.4,2.6,y0),q(16.4,0,y0),q(16.4,0,y1-1.2),q(16.4,.05,y1-1.2));k.quad(q(-.3,0,y0),q(-.3,3,y0),q(-.3,.05,y1),q(-.3,0,y1))})
    loose('#6c6f70',PLAIN,()=>{for(const [f,u] of [[w,16.9],[w,.5],[s,13]])block(f,u-.06,u+.06,3.5,23.6,.16,.04)})
  })
  story(['South wing','Südflügel'],['Rooms of the landgraves above the town. The windows are of every age between 1300 and 1600: pointed, stepped, with blind tracery or stone crosses. A small oriel hangs under the eaves.','Räume der Landgrafen über der Stadt. Die Fenster stammen aus allen Zeiten zwischen 1300 und 1600: spitz, gestaffelt, mit Blendmaßwerk oder Steinkreuz. Unter der Traufe hängt ein kleiner Erker.'],()=>{
    const s=F([-5.7,30.9],[22.5,32.4]),n=F([22.8,22.2],[-1.7,21.6]),red={ink:RED},blind=(u)=>{loose(TRIM,PLAIN,()=>{block(s,u-.95,u+.95,17.3,19,.1);block(s,u-1,u+1,19,19.16,.18)});loose(FIELD,PLAIN,()=>{for(const q of [-.46,.46]){block(s,u+q-.32,u+q+.32,17.5,18.4,.13);m.arch(s,u+q,18.2,18.3,.2,.12,.17,6)}});return win(s,u,15.3,2,.72,1.9)},stepped=u=>[-.72,0,.72].flatMap(q=>m.round(s,u+q,10.8,.5,q?2.1:2.7,{bars:[2,4]}))
    wall(s,D,24.1,[...pair(s,2,20.3,red),...pair(s,6.3,20.3,red),...blind(2),...blind(6.1),...stepped(1.9),...stepped(6),...m.door(s,6.2,6.6,1.15,2,'round'),...win(s,11.2,20.3,1,.85,1.9),...win(s,11.8,15.3,2,.7,1.9),...win(s,11.8,11.7,2,.62,1.7),...win(s,11.8,8.5,1,.8,1.5),...a.light(s,16.4,14.4,2.3,4.6,{n:3,rows:6,deep:.55,ink:TRIM}),...win(s,16.4,11.7,2,.62,1.7),...win(s,16.4,8.6,2,.62,1.6),...win(s,19.7,20.4,1,.85,1.7),...win(s,19.7,15.5,2,.62,2),...win(s,19.7,11.9,1,.85,1.7),...win(s,19.7,8.8,1,.8,1.6),...slit(s,14,13.2,.9),...slit(s,8.9,17.2,.9)],{ink:STONE})
    const court=[...[21.9-3.2,12.6,6].flatMap(u=>win(n,u,19,1,.95,2)),...[15.6,9.2,5.6].flatMap(u=>win(n,u,13,2,.72,2.3)),...[13,7.6].flatMap(u=>win(n,u,8.3,1,.9,2)),...m.door(n,10.3,7,1.25,2.5,'pointed'),...m.door(n,17.6,7,1.2,2.4,'pointed')];wall(n,D,24.1,court,{ink:FIELD})
    const R0=[-8.6,33.2,26.4],R1=[22.6,33.2,27.3],c=F([22.8,22.2],[-9,21.4]);slab([spot(s,-1.6,.42,23.6),spot(s,s.long,.42,23.6),R1,R0],slate);slab([spot(c,0,.42,23.6),spot(c,c.long,.42,23.6),R0,R1],slate);a.ridge(R0,R1,ROOF)
    loose(TRIM,PLAIN,()=>{block(s,0,s.long,23.7,24.05,.3,-.05,.12);block(n,0,n.long,23.7,24.05,.3,-.05,.12)})
    dormers(s,24.65,33.2,4.8,[[25.7,2.6,6.8,11,17.4],[28.6,4.8,9.2,13.4]]);dormers(n,24.65,33.2,4.8,[[26,7,11.5,16],[29,9,14]])
    // The oriel, eight-sided on a stem of mouldings.
    {const [x,z]=s.at(14.4,.35);loose(TRIM,PLAIN,()=>{for(const [r0,r1,y0,y1] of [[.12,.5,17.6,18.4],[.55,.8,18.4,19],[.8,1.1,19,19.6],[1.15,1.2,19.6,19.85]])k.cone(x,z,r0,r1,y0,y1,8)});octagon(x,z,1.1,19.8,26,{ink:STONE,ops:f=>f.n[1]>-.2?[...win(f,f.long/2,21,1,.5,1.5,{ink:RED,frame:.09,bars:[1,3]}),...win(f,f.long/2,24.1,1,.45,1,{ink:RED,frame:.09,bars:null})]:[]});loose(TRIM,PLAIN,()=>{for(const y of [20.5,23.2,25.8])k.cone(x,z,1.2,1.2,y,y+.16,8)});onion(x,z,1.15,26,29)}
    loose('#4a4742',PLAIN,()=>{for(const [u,y] of [[4.1,14.4],[9,14.4],[13.4,14.4],[18.2,14.4],[4.1,19.7],[9,19.7],[18.2,19.7]]){k.beam(spot(s,u-.28,.07,y-.4),spot(s,u+.28,.07,y+.4),.08);k.beam(spot(s,u+.28,.07,y-.4),spot(s,u-.28,.07,y+.4),.08)}});a.chimney(...s.at(18.8,-4),31,35,{w:.9,l:1.3,ink:GREY})
    // Roofs of the two stair towers get their caps, the southern one a finial, the one in the court a slated stage.
    loose('#6c6f70',PLAIN,()=>{for(const u of [.25,20.9])block(s,u-.06,u+.06,5.5,23.6,.16,.04)})
  })
  story(['Castle chapel','Schlosskapelle'],['Consecrated to Saint Catherine in 1288. Both of its ends are the same, with five sides each. The tower on its roof with clock and gallery came later.','1288 der heiligen Katharina geweiht. Ihre beiden Enden gleichen sich und haben je fünf Seiten. Der Dachreiter mit Uhr und Umgang kam später.'],()=>{
    const ring=[[22.5,32.4],[30.2,32.3],[32.1,32.1],[35,29.5],[35.1,25.6],[32.9,23.1],[30.9,23],[22.8,22.3]],f=ring.slice(0,-1).map((q,i)=>F(q,ring[i+1])),G=(q,u,w=1.6)=>gothic(q,u,16.2,w,6,{deep:.6}),L=(q,u)=>lancet(q,u,7.8,1,3.4)
    wall(f[0],D,24.1,[...G(f[0],1.4),...G(f[0],4.1),...G(f[0],6.8,1.4)],{ink:STONE});wall(f[1],D,24.1,[],{ink:STONE});for(const i of [2,3,4])wall(f[i],D,24.1,[...G(f[i],f[i].long/2),...L(f[i],f[i].long/2)],{ink:STONE});wall(f[5],D,24.1,G(f[5],1,1.1),{ink:STONE});wall(f[6],D,24.1,[...G(f[6],2),...win(f[6],2,13.4,1,.7,1.3,{ink:RED})],{ink:STONE})
    for(const q of f.slice(0,6)){strings(q,[12.7,15.9],0,q.long);strings(q,[23.8],0,q.long)}
    // Corner piers with sloping tops, slim shafts above.
    for(const [i,q] of [[2,ring[2]],[3,ring[3]],[4,ring[4]],[5,ring[5]]]){const o=[q[0]-29.6,q[1]-27.5],l=Math.hypot(...o),d=[o[0]/l,o[1]/l],g=F([q[0]+d[1],q[1]-d[0]],[q[0]-d[1],q[1]+d[0]]),h=g.n[0]*d[0]+g.n[1]*d[1]>0?g:F([q[0]-d[1],q[1]+d[0]],[q[0]+d[1],q[1]-d[0]]);a.pier(h,1,1.05,[[12.6,1.3],[19.6,.85],[22.6,.35]],{ink:STONE,cap:TRIM})}
    for(const u of [2.75,5.45])a.pier(f[0],u,.6,[[22.4,.45]],{ink:STONE,y0:14})
    const T=[30.6,33.2,27.5],R=[22.6,33.2,27.3],e=[spot(f[0],0,.42,23.6),[30.3,23.6,32.75],[32.3,23.6,32.5],[35.45,23.6,29.7],[35.5,23.6,25.4],[33.1,23.6,22.7],[30.9,23.6,22.6],spot(f[6],f[6].long,.42,23.6)]
    slab([e[0],e[1],T,R],slate);for(let i=1;i<6;i++){slab([e[i],e[i+1],T],slate);a.ridge(e[i+1],T,ROOF)}slab([e[6],e[7],R,T],slate);a.ridge(R,T,ROOF);dormers(f[0],24.65,33.2,4.7,[[25.7,.9,7]]);a.chimney(23.4,26.6,31.6,35.4,{w:.9,l:1.2,ink:'#cfc9bd'})
    // The clock in its own small gable.
    {const g=F([24.2,32.45],[28.4,32.45]),[u,y]=[2.1,26.4];cross(g,.1,4.1,23.9,27,28.9,4.4,[],{edge:null});const disc=(r,o,ink,n=28,kind=PLAIN)=>loose(ink,kind,()=>k.polygon(Array.from({length:n},(_,i)=>{const b=i/n*6.2832;return spot(g,u+Math.cos(b)*r,o,y+Math.sin(b)*r)})));disc(2,.1,'#25272b');disc(1.24,.13,'#b9cad2')
      loose('#d8b04a',PLAIN,()=>{for(let i=0;i<60;i++){const b=i/60*6.2832,r=i%5?1.82:1.36;k.beam(spot(g,u+Math.cos(b)*r,.15,y+Math.sin(b)*r),spot(g,u+Math.cos(b)*1.93,.15,y+Math.sin(b)*1.93),i%5?.03:.16,.04)}for(const [b,r] of [[1.25,1.1],[-.35,1.6]])k.beam(spot(g,u-Math.cos(b)*.35,.19,y-Math.sin(b)*.35),spot(g,u+Math.cos(b)*r,.19,y+Math.sin(b)*r),.12,.05)});loose('#d8b04a',PLAIN,()=>k.cone(...[g.at(u,.16)].flat(),.13,.13,y-.12,y+.12,8))}
    // The tower on the roof: slate, a red cornice, gallery, dome and lantern.
    {const [x,z]=[26.8,27.5],o={turn:22.5};a.needle(x,z,[[4.1,27.4],[3,30],[2.55,32],[2.45,34.9]],o);for(const b of [180,0])loose(RED,PLAIN,()=>block(side(x,z,2.3,b,1),.05,.95,32.6,34,.1));for(const b of [180,0])loose('#363e45',GLASS,()=>{const g=side(x,z,2.4,b,.7);k.quad(spot(g,0,.03,32.75),spot(g,.7,.03,32.75),spot(g,.7,.03,33.85),spot(g,0,.03,33.85))})
      loose(RED,PLAIN,()=>{k.cone(x,z,2.5,2.7,34.8,35.1,8);k.cone(x,z,2.7,3.05,35.1,35.4,8)});loose(CLAD,PLAIN,()=>k.cone(x,z,3.15,3.15,35.4,35.55,8))
      const rail=arc(x,z,3,22.5,382.5,8);loose('#33363a',PLAIN,()=>rail.forEach((q,i)=>{const v=rail[(i+1)%8];for(const y of [35.7,36.6])k.beam(P(q,y),P(v,y),.07);for(let j=0;j<9;j++){const c=[q[0]+(v[0]-q[0])*j/9,q[1]+(v[1]-q[1])*j/9];k.beam(P(c,35.5),P(c,36.6),j?.035:.09)}}))
      octagon(x,z,2.12,35.5,38.1,{ink:CLAD,kind:SLATE,ops:g=>win(g,g.long/2,36.1,2,.42,1.5,{ink:RED,frame:.1,bars:[1,3]})});loose(RED,PLAIN,()=>k.cone(x,z,2.2,2.5,37.9,38.15,8))
      a.needle(x,z,[[2.85,38.1],[2.5,38.7],[2.45,39.3],[2.05,40.2],[1.35,40.9],[1.05,41.3]],o);loose(CLAD,PLAIN,()=>k.cone(x,z,1.2,1.2,41.2,41.4,8));loose('#5b5f64',PLAIN,()=>{for(const q of arc(x,z,.86,22.5,382.5,8))k.cone(...q,.12,.12,41.3,43.5,6);k.cone(x,z,.2,.55,42.5,42.6,8);k.cone(x,z,.55,.25,42,42.55,10)});loose(CLAD,PLAIN,()=>k.cone(x,z,1.05,1.1,43.3,43.5,8))
      a.needle(x,z,[[1.4,43.5],[1.15,43.9],[1.05,44.3],[.55,44.9],[.2,45.3],[.08,45.6]],o);loose('#6f9a80',PLAIN,()=>{k.cone(x,z,.06,.32,45.5,45.8,9);k.cone(x,z,.32,.06,45.8,46.1,9)});loose('#3b3e42',PLAIN,()=>{k.beam([x,46,z],[x,48.4,z],.07);k.beam([x-.8,47.3,z],[x+.8,47.3,z],.06);k.beam([x-.3,47.8,z],[x+.9,47.8,z],.22,.05)})}
  })
  story(['Chancery','Rentkammer'],['The small Renaissance front was built for Landgrave Ludwig IV in 1572. His treasury officials worked behind it, two arches carry it at the foot of the chapel.','Der kleine Renaissancebau entstand 1572 für Landgraf Ludwig IV. Hier saß die Finanzverwaltung. Zwei Bögen tragen ihn am Fuß der Kapelle.'],()=>{
    const s=F([18.8,37],[29,37]),w=F([19.1,32.3],[18.8,37]),e=F([29,37],[29.1,32.5]),y0=1.6,scroll=[[10.2,9.9],[10.2,10.5],[9.6,11.4],[9.3,12.1],[8.9,12.4],[8.9,13],[8,13.6],[7.4,14.4],[7.3,14.9],[6.6,15.3],[6.1,16.1],[5.6,16.7],[5.1,17.3]],edge=[...scroll,...scroll.slice(0,-1).reverse().map(([u,y])=>[10.2-u,y])],small=[1.2,3.6,6.2,8.6]
    wall(s,D,9.9,[...[2.7,7.4].map(u=>[s.at(u),y0,'round',3.1,4.7,2.4,'dark']),...small.flatMap((u,i)=>win(s,u,7.6,i%3?2:1,.6,1.35,{ink:RED}))],{ink:STONE});wall(w,D,9.9,win(w,2.4,7.6,2,.6,1.35,{ink:RED}),{ink:STONE});wall(e,D,9.9,[...win(e,2.4,7.6,2,.6,1.35,{ink:RED}),[e.at(2.4),y0,'round',2.2,4,1.6,'dark']],{ink:STONE})
    for(const f of [w,s,e])strings(f,[6.6,9.7],0,f.long,RED);loose(TRIM,PLAIN,()=>{for(const u of [2.7,7.4])m.arch(s,u,y0,4.75,1.55,.26,.1,14)});for(const u of [.55,5.05,9.6])m.pillar(s,u,.12,.24,y0,6.4,{ink:TRIM})
    clad(s,edge,[...[1.6,3.4,5.1,6.8,8.6].flatMap(u=>win(s,u,10.7,1,.7,1.1,{ink:WHITE,frame:.1})),...[4.1,6.1].flatMap(u=>win(s,u,13.1,1,.7,1.1,{ink:WHITE,frame:.1}))],.05);m.oval(s,5.1,15.3,.34,.42,{ink:WHITE})
    loose(WHITE,PLAIN,()=>{for(let i=1;i<edge.length;i++)k.beam(spot(s,edge[i-1][0],.12,edge[i-1][1]),spot(s,edge[i][0],.12,edge[i][1]),.2,.18);for(const [y,h] of [[12.5,.6],[14.7,2.4]])block(s,h,10.2-h,y,y+.14,.16);for(const [u,y] of [[10,10.6],[8.8,13.1],[7.3,15],[5.1,17.3]])for(const q of [u,10.2-u]){const [x,z]=s.at(q,.05);k.cone(x,z,.16,.1,y,y+.3,7);k.cone(x,z,.1,.02,y+.3,y+.8,7)}})
    const A=[23.9,16.9,37],B=[23.9,16.9,32];slab([[18.4,9.6,32.2],[18.3,9.6,37.1],A,B],slate);slab([[29.5,9.6,37.1],[29.5,9.6,32.2],B,A],slate);a.ridge(A,B,ROOF);cross(w,1.2,3.6,9.8,11.6,13.4,2.6,win(w,2.4,10.4,1,.6,1,{ink:WHITE,frame:.09}));cross(e,1.1,3.5,9.8,11.6,13.4,2.6,win(e,2.3,10.4,1,.6,1,{ink:WHITE,frame:.09}))
  })
  story(['Bridge','Verbindungsbau'],['A covered passage of red sandstone joins the old castle and the New Building. Two wide arches open the terrace below it.','Ein überdachter Gang aus rotem Sandstein verbindet das alte Schloss mit dem Wilhelmsbau. Zwei weite Bögen öffnen die Terrasse darunter.'],()=>{
    const s=F([36.3,18.9],[47.3,18.9]),n=F([47.3,14.7],[37.2,14.9]),floor=5.05,through=(f,us,w)=>us.map(u=>[f.at(u),floor,'round',w,4.9,.6,'open'])
    wall(s,-3,14.6,[...through(s,[2.9,7.3],3.6),...[3,8].flatMap(u=>win(s,u,11.7,3,.42,1.1,{ink:RED})),...[[s.at(9.6),1.7,'round',2.2,2.6,2.2,'dark']]],{ink:BRIDGE});wall(n,-3,14.6,[...through(n,[4,8.2],3.4),...[3.4,8.4].flatMap(u=>win(n,u,11.7,3,.42,1.1,{ink:RED})),...[[n.at(1.6),1.3,'round',2.3,2.9,2.2,'dark']]],{ink:BRIDGE});strings(s,[10.9,4.9],0,s.long,RED);strings(n,[10.9,4.9],0,n.long,RED)
    // Inside of the arches: walls, floor and ceiling.
    k.using({ink:BRIDGE,kind:ASHLAR},()=>{for(const [q,z0,z1] of [[floor,18.4,15.4]]){k.quad([36.6,q,z0],[47.2,q,z0],[47.2,q,z1],[37.2,q,z1]);k.quad([36.6,10.6,z1],[47.2,10.6,z1],[47.2,10.6,z0],[36.6,10.6,z0])}})
    slab([[36.1,14.3,19.3],[47.4,14.3,19.3],[47.4,16.3,16.8],[36.5,16.3,16.8]],slate);slab([[47.4,14.3,14.3],[37.1,14.3,14.5],[36.5,16.3,16.8],[47.4,16.3,16.8]],slate);a.ridge([36.6,16.3,16.8],[47.4,16.3,16.8],ROOF)
  })
  story(['Hall of the princes','Fürstensaalbau'],['Finished about 1300 under Heinrich I, the first landgrave of Hesse. The hall upstairs is 33 metres long and 14 wide, the largest of any Gothic house in Germany that is not a church.','Um 1300 unter Heinrich I., dem ersten Landgrafen von Hessen, vollendet. Der Saal im Obergeschoss ist 33 Meter lang und 14 breit, der größte aller gotischen Bauten Deutschlands, die keine Kirche sind.'],()=>{
    // Two towers beside the west gable.
    for(const [x,z,r,y,tip] of [[-13.7,-12.9,1.95,34.4,38.2],[-17.4,4.9,1.85,31.4,35]]){
      octagon(x,z,r,D,y,{ops:(f,i)=>[...win(f,f.long/2,y-2.1,1,.5,1,{frame:.08,bars:null}),...i%2&&f.n[0]<.3?[10,17,24].flatMap(q=>slit(f,f.long/2,q+i*.6,1)):[]]});loose(TRIM,PLAIN,()=>{for(const q of [7,14.4,y-3,y-.35])k.cone(x,z,r+.12,r+.12,q,q+.24,8)});onion(x,z,r,y,tip)
    }
    // The bay to the north with a stepped gable.
    const f=F([10.8,-8.9],[2.2,-10.8]);k.using({ink:STONE,kind:ASHLAR},()=>m.steps(f,19.2,30.4,{n:7,out:.06,thick:.7,ink:TRIM}));const c=[f.at(f.long/2,0),f.at(f.long/2,-9)];for(const s of [0,1]){const [q,v]=[f.at(s?f.long:0,-.6),f.at(s?f.long:0,-9)];slab(s?[P(v,19.3),P(q,19.3),P(c[0],29),P(c[1],29)]:[P(q,19.3),P(v,19.3),P(c[1],29),P(c[0],29)],slate)}
    loose('#363e45',GLASS,()=>{for(const [u,y] of [[3.3,21.4],[5.3,21.4],[4.3,25]])k.quad(...[[-.3,0],[.3,0],[.3,1.3],[-.3,1.3]].map(([q,v])=>spot(f,u+q,.08,y+v)))});loose(TRIM,PLAIN,()=>{for(const [u,y] of [[3.3,21.4],[5.3,21.4],[4.3,25]]){block(f,u-.45,u-.3,y,y+1.3,.14,.05);block(f,u+.3,u+.45,y,y+1.3,.14,.05);block(f,u-.5,u+.5,y-.16,y,.2,.05);block(f,u-.45,u+.45,y+1.3,y+1.45,.14,.05)}})
    const n=F([22.3,-5.4],[-13,-13.2]),s=F([-17.1,5.4],[19.1,12.6]),w=F([-13,-13.2],[-17.1,5.4]),e=F([19.1,12.6],[22.3,-5.4]);dormers(n,20.9,37.6,9.6,[[23.2,5,23,28,32.4],[27.5,3,8.4,20.6,25.6,30.6],[31.8,6,23,28]]);dormers(s,20.9,37.6,9.6,[[23.2,17,21,25,29,33],[27.5,18.4,23,27.6,32],[31.8,20,26,31]])
    m.cope(w,.2,w.long/2,21.2,37.8);m.cope(w,w.long/2,w.long-.2,37.8,21.2);m.cope(e,.2,e.long/2,21.2,37.8);m.cope(e,e.long/2,e.long-.2,37.8,21.2);k.using({ink:STONE,kind:ASHLAR},()=>k.box(e.frame(e.long/2,-.9),1.1,2.4,35.6,39.2));loose(TRIM,PLAIN,()=>k.box(e.frame(e.long/2,-.9),1.35,2.7,39.1,39.4))
  })
  // The stair towers: north-east with a small dome, south with a hipped cap, the one in the court with a pointed roof.
  {const e=F([36.1,19],[40,4.5]),n=F([40,4.5],[25.4,-2.9]),s=F([22,14],[36.1,19]);dormers(n,20.9,29.6,7,[[22.7,2.6,6,9.6,13.4],[25.6,4.4,8,11.6]]);dormers(s,20.9,29.6,7.6,[[22.7,2,5,9.5,12.5],[25.6,4,11]]);m.cope(e,.1,7.4,21.1,29.4);m.cope(e,7.4,14.9,29.4,21.1)}
  // Dormer turrets and rows of small dormers on the New Building, its oriel over the bridge, the low porch in the east.
  k.using(item(...BAU),()=>{
    const w=F([49.8,-.3],[51,32]),e=F([68.7,31.5],[67.4,-1]),tur=(f,u,y,h=2.9,tip=5.2,o=-1.5)=>{const [x,z]=f.at(u,o);octagon(x,z,1.3,y,y+h,{ink:CLAD,kind:SLATE,ops:g=>g.n[0]*f.n[0]+g.n[1]*f.n[1]>.3?win(g,g.long/2,y+h-1.7,1,.6,1.1,{ink:GREY,frame:.08}):[]});spire(x,z,1.32,y+h,y+h+tip,{curve:.5})}
    tur(w,28.4,15.4);tur(w,5.2,15.4);tur(e,3.8,15.4);tur(e,16.4,15.4);tur(e,28.6,15.4);tur(F([54,-8.7],[54.1,-.5]),.2,14.2,3.2,6,.0);tur(F([62.4,-.9],[61.9,-9.2]),8.2,14.2,3.2,6,.0)
    dormers(w,15.2,29.1,8.9,[[17.6,9,13,22.5,25.5],[21.4,3,7,11,24,28],[25,5,9,25,29]]);dormers(e,15.2,29.1,8.9,[[17.6,7,10,13,20,23.5],[21.4,4,8.5,13,17.5,22,26.5],[25,6,10.5,15,19.5,24]])
    const o=F([47.3,18.9],[50.4,18.9]),v=F([47.2,14.6],[47.3,18.9]);loose('#363e45',GLASS,()=>{for(const [f,u] of [[v,1.3],[v,3],[o,1.4]])k.quad(...[[-.45,0],[.45,0],[.45,1.3],[-.45,1.3]].map(([q,y])=>spot(f,u+q,.06,16.9+y)))});loose(WHITE,PLAIN,()=>{for(const [f,u] of [[v,1.3],[v,3],[o,1.4]]){block(f,u-.05,u+.05,16.9,18.2,.1);for(const q of [-.52,.45])block(f,u+q,u+q+.07,16.85,18.25,.1);block(f,u-.52,u+.52,18.2,18.28,.1);block(f,u-.52,u+.52,16.82,16.9,.14)}})
    const q=F([70.2,18.4],[70,12.4]),y=4.4;wall(q,-14,y,[...win(q,1.6,1.4,1,.7,1.3),...win(q,4.4,1.4,1,.7,1.3)],{ink:STONE});wall(F([68.1,18.4],[70.2,18.4]),-14,y,[],{ink:STONE,ring:[[0,-14],[2.1,-14],[2.1,y],[0,7]]});wall(F([70,12.4],[67.8,12.4]),-14,y,[],{ink:STONE,ring:[[0,-14],[2.2,-14],[2.2,7],[0,y]]});slab([spot(q,-.2,.3,y-.25),spot(q,q.long+.2,.3,y-.25),[67.7,7.1,12.2],[68.1,7.1,18.6]],slate)
    a.chimney(60.4,24,27,31,{ink:'#ad8878'});a.chimney(57.6,8,26.5,30.8,{ink:'#ad8878'})
  })
  // -------------------------------------------------------------------- Stables and gatehouse in the west
  k.using(item(...STABLE),()=>{
    const G=(p,q,o=.1)=>{const f=F(p,q);return f.part(0,f.long,o)},s=G([-68.5,2],[-41.8,8.6],.12),low=-5.8,W=(f,u,y,n,o)=>win(f,u,y,n,.62,1.25,{ink:RED,...o}),cols=[[7,2],[10.8,3],[15.3,3],[19.8,2],[23.7,2]]
    wall(s,low,10.1,[...cols.flatMap(([u,n])=>[7.4,4.95,2.1].flatMap(y=>W(s,u,y,n))),...[[7,1],[10.8,3],[19.6,2],[23.7,2]].flatMap(([u,n])=>win(s,u,-.6,n,.55,.95,{ink:RED})),...[2.6].flatMap(u=>[7.4,4.95,2.1].flatMap(y=>W(s,u,y,2))),[s.at(15.05),-3.3,'round',1.6,3.4,.4,'door']],{ink:FIELD,kind:RUBBLE})
    loose(RED,PLAIN,()=>{block(s,12.6,14.1,-3.6,.6,.7);block(s,16,17.5,-3.6,.6,.7);block(s,12.6,17.5,.6,1.3,.75);block(s,12.3,17.8,-4,-3.3,1.1);m.arch(s,15.05,-3.3,-.6,.9,.3,.74,12)});loose('#c98b74',PLAIN,()=>{for(const u of [12.9,17.2]){const [x,z]=s.at(u,.85);k.column(x,z,.13,-2.6,.6,{n:8})}});loose('#8fb3a0',PLAIN,()=>{const q=(u,o,y)=>spot(s,u,o,y);k.quad(q(12.2,1.1,1.3),q(17.9,1.1,1.3),q(17.2,.1,2),q(12.9,.1,2))})
    // The gable of red stone in the roof.
    cross(s,12.8,17.4,9.7,11.9,14,5,[14.1,15.1,16.1].flatMap(u=>win(s,u,10.3,1,.62,1.1,{ink:TRIM})),{ink:RED,kind:ASHLAR,edge:TRIM})
    dormers(s,10.1,14.9,5.4,[[11.2,3.4,7,10.8,19.8,23.7]]);const n=G([-42.3,-1],[-56.5,-7.1]);dormers(n,10.1,14.9,5.3,[[11.2,2.4,6,9.6,13]]);wall(G([-48.5,-4.3],[-56.5,-7.1]),low,10.1,[1.8,5.4].flatMap(u=>[7.2,4.4,1.6].flatMap(y=>W(G([-48.5,-4.3],[-56.5,-7.1]),u,y,2))),{ink:FIELD,kind:RUBBLE})
    const w=G([-31.8,-21.8],[-37.2,-5.6]),g=G([-39.8,2.7],[-34.1,4.9]),h=G([-31.4,3.2],[-24.2,-18.8]);wall(w,low,7.7,[...[2.6,5.9,9.1,12.3,15.2].flatMap(u=>W(w,u,6,u>15?1:2)),...[2.6,5.9,9.1,12.3].flatMap(u=>W(w,u,3.6,u>12?1:2)),...[2.6,7.7,12.3].flatMap(u=>W(w,u,1.1,2))],{ink:FIELD,kind:RUBBLE});cross(w,8.7,13.9,7.7,10.6,12,4.4,win(w,11.2,8.9,3,.5,1.1,{ink:RED}),{edge:null});dormers(w,7.7,12.4,4,[[8.9,2.7,6.2,14.9]])
    wall(h,low,7.7,[3,7,11,15,19].flatMap(u=>[5.4,2.4].flatMap(y=>W(h,u,y,2))),{ink:FIELD,kind:RUBBLE});dormers(h,7.7,12.4,4,[[8.9,3,7,11,15,19]]);wall(g,low,5,[...[2.2,4.4].flatMap(u=>[2.6,.3].flatMap(y=>W(g,u,y,u<3?2:1)))],{ink:FIELD,kind:RUBBLE})
    const q=G([-56.8,-11.5],[-60.1,-12.2]),v=G([-60.9,-11.6],[-61.9,-7.8]);wall(q,low,10.1,[7.4,4.4].flatMap(y=>W(q,1.7,y,2)),{ink:CLAD,kind:SLATE});wall(v,low,10.1,[7.4,4.4,1.4].flatMap(y=>W(v,2,y,2)),{ink:CLAD,kind:SLATE});a.chimney(-50.4,.8,13.6,16.2,{ink:'#ad8878'});a.chimney(-62.5,-2,13.6,16.2,{ink:'#ad8878'})
  })
  // The commander's house: slate above stone.
  {const s=F([-87.1,58.2],[-77.1,60.8]),e=F([-77.1,60.8],[-75,33.3]),w=F([-82.6,32.3],[-85.1,45.8]);for(const [f,us] of [[s,[2,5,8]],[e,[2.5,6.2,10,13.8,17.6,21.4,25.2]],[w,[2.5,6.5,10.5]]]){for(const u of us)for(const y of [3.2,-.4,-4]){const v=y,ww=.95,hh=1.4;if(v<ground(...f.at(u,1))+.6)continue;loose('#363e45',GLASS,()=>k.quad(...[[-ww/2,0],[ww/2,0],[ww/2,hh],[-ww/2,hh]].map(([q,b])=>spot(f,u+q,.03,v+b))));loose(RED,PLAIN,()=>{for(const [c,d,b,t] of [[-ww/2-.1,-ww/2,-.1,hh+.1],[ww/2,ww/2+.1,-.1,hh+.1],[-ww/2,ww/2,-.1,0],[-ww/2,ww/2,hh,hh+.1],[-.03,.03,0,hh]])block(f,u+c,u+d,v+b,v+t,.07)})}}}
  // -------------------------------------------------------------------- Terraces: retaining walls in steps, piers, vines
  const bank=(line,top,foot,{wide=.7,ink='#c2a68f',cap=true}={})=>{for(let i=1;i<line.length;i++){const f=F(line[i-1],line[i]),y=(q,g)=>typeof g==='function'?g(...q):g,[t0,t1]=[y(line[i-1],top),y(line[i],top)],b=Math.min(foot,...[0,.5,1].map(t=>ground(...f.at(f.long*t,1.2))-1.2));k.using({ink,kind:RUBBLE},()=>{const q=(u,o,v)=>spot(f,u,o,v),L=f.long;k.quad(q(-.03,.25,b),q(L+.03,.25,b),q(L+.03,0,t1),q(-.03,0,t0));k.quad(q(L,-wide,b),q(0,-wide,b),q(0,-wide,t0),q(L,-wide,t1));k.quad(q(-.03,0,t0),q(L+.03,0,t1),q(L+.03,-wide,t1),q(-.03,-wide,t0))});if(cap)loose(TRIM,PLAIN,()=>k.beam(spot(f,-.05,-wide/2,t0+.06),spot(f,f.long+.05,-wide/2,t1+.06),wide+.2,.14))}}
  bank([[-29.5,28],[-27.6,32.2],[-22.4,37.7],[-17.2,41.6],[-11,43.9],[-7.4,45.2],[-5,44.4],[.4,42.8],[6.4,41.6],[11.6,39.8],[14.6,37.2],[16,34.6]],4.1,-3)
  const edge=[[-9,50.6],[4,50.6],[9.4,51.5],[13.2,54.2],[16,53.2],[19,53.4],[21.6,54.6],[23.6,52.6],[26,51.3],[29,50.8],[30.4,51.6],[32.2,49.2],[35,47.9],[37,48.2],[38.6,45.9],[41.4,43.9],[43.6,44.2],[45.2,41.6],[47.8,39.9],[51,39.7],[52.8,37.2],[54.8,34.9],[57,33.8],[58.4,33.6]]
  bank(edge,(x,z)=>x<13?-2.6+.27*Math.max(0,x+3):x<25?.9:x<40?.9+(x-25)*.09:x<52?2.4+(x-40)*.1:3.7,-4,{wide:.6})
  for(const [i,o,y] of [[3,2.6,-.4],[6,2.6,-.2],[10,3.4,0],[13,3.4,.8],[16,3,1.4],[19,3.2,2],[22,2.6,2.4]]){const q=edge[i],[u,v]=[edge[i-1],edge[i+1]],d=Math.hypot(v[0]-u[0],v[1]-u[1]),f=F([q[0]-(v[0]-u[0])/d*2,q[1]-(v[1]-u[1])/d*2],[q[0]+(v[0]-u[0])/d*2,q[1]+(v[1]-u[1])/d*2]);k.using({ink:'#c2a68f',kind:ASHLAR},()=>block(f,1.45,2.55,Math.min(-6,ground(...f.at(2,o))-1.2),y,.35,-.1,o))}
  bank([[-9.6,59.8],[-9,50.8]],-2.6,-7);bank([[-20.4,56.2],[-9.6,59.8],[8,65.6]],(x)=>x>-9?-9:-2.9,-9)
  // Vines on the slopes.
  const vines=(a0,b0,n)=>{const f=F(a0,b0);loose('#6b5236',WOOD,()=>{for(let i=0;i<=n;i++){const [x,z]=f.at(f.long*i/n);k.cone(x,z,.05,.05,ground(x,z)-.2,ground(x,z)+1.7,5)}});loose('#5f7c3c',LEAVES,()=>{for(let i=0;i<n*2;i++){const [x,z]=f.at(f.long*(i+.5)/n/2),y=ground(x,z);k.cone(x,z,.42,.3,y+.35,y+1.5,6)}})}
  for(const [q,v] of [[[-4,53.4],[10,54.6]],[[-4,55],[11,56.6]],[[-4,57.4],[12,59.6]],[[-6,60],[14,63]],[[14.5,56],[20.5,56]],[[17,59.4],[30,57.4]],[[19,61.8],[31,60]],[[24,55.4],[28,53]],[[32.6,53.4],[36.2,51]],[[-3.6,34.6],[10,34]],[[-3,36.4],[10,35.8]],[[-2,38.4],[7,37.4]]])vines(q,v,Math.round(Math.hypot(v[0]-q[0],v[1]-q[1])/1.4))
  pave(data,[[-31,7],[-41,9.5],[-52,7],[-68,4],[-72,14],[-70,28],[-62,40],[-58,30],[-38,50],[-14,49],[-20,40],[-30,30]]);pave(data,[[-16,45],[-9,50],[4,50],[9,51],[14,53],[22,53],[30,50],[37,47],[45,41],[52,37],[50,33],[50,20],[44,24],[36,29],[33,34],[24,42],[12,45.5],[-6,45.5]]);pave(data,[[-1,10],[19,14],[28,18],[28,22],[18,21],[-1,21]])
}
const BAU=[['New Building','Wilhelmsbau'],['Built from 1493 to 1497 for Landgrave Wilhelm III as a modern home with a hall. Today it houses the museum of cultural history of the university.','1493 bis 1497 für Landgraf Wilhelm III. als modernes Wohnhaus mit Saal gebaut. Heute zeigt hier die Universität ihr Museum für Kulturgeschichte.']]
const STABLE=[['Stables','Marstall'],['Stables and farm buildings of the landgraves in front of the main castle. Today students live here.','Stall- und Wirtschaftsgebäude der Landgrafen vor dem Hauptschloss. Heute wohnen hier Studierende.']]
const HALL=[['Hall of the princes','Fürstensaalbau'],['Finished about 1300 under Heinrich I, the first landgrave of Hesse. The hall upstairs is 33 metres long and 14 wide.','Um 1300 unter Heinrich I., dem ersten Landgrafen von Hessen, vollendet. Der Saal im Obergeschoss ist 33 Meter lang und 14 breit.']]
const plain={windows:null,dormers:false,chimneys:false,roof:[ROOF,SLATE],finial:0,trim:TRIM},named=([name,text])=>({...plain,name,text}),off={skip:true}

export const castle=surveyed({survey:170,office:'he',woods:[250,0],clear:(x,z)=>x>-1&&x<20&&z>7&&z<22||x>-30&&x<-20&&z>26&&z<48,id:'marburg',name:['Marburg Castle','Landgrafenschloss Marburg'],place:['Hesse','Hessen'],spot:[8.767,50.8102],zero:280,more,sun:[205,40],
  look:{wall:[STONE,ASHLAR],trim:TRIM,roof:undefined,town:['#ded3c0','#e6dfd2','#cfc3b2','#d8c6ae','#c9b7a4','#e2d6c3'],windows:{wide:1.05,high:1.5,every:3.6,story:3.2},dormers:{every:6},openings,parts:[
    ...[[-12,12],[-12,27],[-21.3,15],[-20,4.5],[13.7,32.6],[8,27],[23.3,25],[26.8,27.5],[29.8,28],[33,27.5],[26,23.5],[26,31],[21,33.2],[24,36],[25,33.2],[42,17]].map(q=>[...q,off]),
    [0,0,named(HALL)],[-3.5,19.5,plain],[21,21.6,plain],[17.4,33.4,plain],[23.6,-4.9,plain],[24,5,plain],[29.5,8,plain],[35,9,plain],[-2.5,10,plain],[40.5,11,off],[31,21,plain],
    [60,16,{...named(BAU)}],[58,-5,named(BAU)],[48.8,17,{...named(BAU),wall:[CLAD,SLATE]}],
    [-33,-9,named(STABLE)],[-54,-.5,named(STABLE)],[-46,2,named(STABLE)],[-63,-3,named(STABLE)],[-59.5,-9.5,{...named(STABLE),wall:[CLAD,SLATE]}],[-40.5,-2.5,plain],[-39,-5.5,plain],
    [-80,46,{...plain,wall:[FIELD,RUBBLE],bands:()=>[[1.9,FIELD,RUBBLE],[Infinity,CLAD,SLATE]],name:['Commander’s house','Kommandantenhaus'],text:['The commander of the fortress lived here. Marburg was a fortress until its works were blown up in 1807.','Hier wohnte der Kommandant der Festung. Marburg war Festung, bis die Werke 1807 gesprengt wurden.']}]
  ]},
  about:['Walls, roofs and the ground come from the official 3D survey of today. Fronts, windows, turrets, the tower on the chapel, clock and bridge are drawn by hand after about 40 photographs, some of them taken from the air, straightened after the survey. Estimated are the windows on the two courts, most of the north side and the small houses in the west. The houses of the town have windows by rule. The inside is not shown.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Fassaden, Fenster, Türmchen, Dachreiter, Uhr und Brücke sind von Hand nach etwa 40 Fotografien gezeichnet, darunter Luftbilder, die nach der Vermessung entzerrt wurden. Geschätzt sind die Fenster in den beiden Höfen, der größte Teil der Nordseite und die kleinen Häuser im Westen. Die Häuser der Stadt haben Fenster nach Regel. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The seat of the first landgraves of Hesse: hall and chapel of the late 13th century, wings around a narrow court, and the New Building across the bridge.','Der Sitz der ersten Landgrafen von Hessen: Saalbau und Kapelle aus dem späten 13. Jahrhundert, Flügel um einen engen Hof und jenseits der Brücke der Wilhelmsbau.']]],
  home:[[14,12,10],196,20,150],
  sights:[[['Chapel and chancery','Kapelle und Rentkammer'],[27,17,31],168,14,58],[['New Building','Wilhelmsbau'],[58,11,16],150,16,85],[['Bridge and north court','Brücke und Nordhof'],[43,8,14],352,14,45],[['Hall of the princes','Fürstensaalbau'],[0,17,-6],318,20,95],[['Stables','Marstall'],[-52,5,2],205,22,75],[['Over the old town','Über der Altstadt'],[10,-10,40],165,28,330]],
  story:[['Sophie of Brabant, daughter of Saint Elizabeth, fought for the inheritance of her small son after 1247. He became the first landgrave of Hesse, and Marburg his seat. The hall that he built on the rock was meant to show that this new land had a prince.','Sophie von Brabant, die Tochter der heiligen Elisabeth, kämpfte nach 1247 um das Erbe ihres kleinen Sohnes. Er wurde der erste Landgraf von Hessen, und Marburg sein Sitz. Der Saal, den er auf den Felsen baute, sollte zeigen, dass dieses neue Land einen Fürsten hatte.'],
    ['In October 1529 Landgrave Philipp invited Luther and Zwingli to the castle to settle their quarrel about the Lord’s Supper. They agreed on 14 points and not on the 15th. The Protestants stayed divided.','Im Oktober 1529 lud Landgraf Philipp Luther und Zwingli auf das Schloss, damit sie ihren Streit um das Abendmahl beilegten. In 14 Punkten waren sie sich einig, im 15. nicht. Die Evangelischen blieben gespalten.']],
  sources:[['alleburgen.de: Marburg','https://www.alleburgen.de/bd.php?id=14287'],['Burgenwelt: Schloss Marburg','https://www.burgenwelt.org/deutschland/marburg/object.php']]
})
