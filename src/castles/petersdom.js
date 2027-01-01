import town from './towns/petersdom.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Peter's in Rome with the square, drawn after photographs; outlines of church, corridors and colonnades from OpenStreetMap. b runs from the front
// (0) over the square, a to the right of a person who stands before the church; the middle of the dome lies at b = -136.
const {f,D,back}=axis(-1),INK=[.80,.74,.63],PALE=[.86,.82,.74],TAN=[.75,.67,.55],LEAD=[.56,.62,.66],TILE=[.66,.46,.35],DARK=[.15,.14,.13],FLOOR=[.64,.62,.57]
const both=draw=>{draw(-1);draw(1)},DOME=-136,SQUARE=[3,186],R0=66.5,R1=85,C=32.5
// Half the outline of the church behind its front, from the front to the western apse.
const arm=(a,b,t0,t1)=>W.arc(a,b,21,t0,t1,9),HALF=[[37,-17.4],[37,-61],[48,-61],[48,-84],[53,-85],[51,-95],[50,-103],[55,-105],...arm(58,DOME,78,-78),[55,-166],[54,-170],[54,-176],[57,-177],[57,-194],[41,-194],[40,-190],[34,-190],[30,-191],...arm(0,-194,-12,-90)]
const LINE=[...HALF,...HALF.slice(0,-1).reverse().map(([a,b])=>[-a,b])]
function peter(m){
  const gird=(pts,y,k,ink=PALE)=>W.mould(m,f,pts,y,W.scaled(W.CORNICE,k),ink)
  // The body: giant pilasters on a foot, two rows of windows and niches between them, a deep cornice and an attic.
  const rows=[{y0:0,y1:17,w:1.3,foot:8.2,head:12.6,hoods:['gable','bow'],frame:.45,deep:.9},{y0:17,y1:36,w:1.5,foot:19.4,head:26.4,arch:true,hoods:'gable',frame:.5,deep:1},{y0:36,y1:46.6,w:1.5,foot:39.6,head:43,frame:.5}],orders=[[3,30.6],[37.4,45]]
  // On the round arms windows and pilasters take turns.
  W.around(f,LINE,(g,l,i)=>{const round=l>6&&l<6.6;for(const {y0,y1,foot,head,...o} of rows)W.storey(m,g,l+.01,y0,y1,PALE,l>8.5||round&&i%2?{...o,n:Math.max(1,Math.round(l/12)),foot,head}:{});const n=Math.max(1,Math.round(l/12)),at=round?i%2?[]:[-1.5,1.5]:l<3?[]:l<8.5?[0]:[-l/2+1.5,l/2-1.5,...W.range(n-1,j=>-l/2+l*(j+1)/n)];for(const a of at)for(const [q0,q1] of orders)W.pilaster(m,g,a,round?1.15:1.35,q0,q1,PALE,.7)})
  gird(LINE,2,.9);gird(LINE,30.6,2.5);gird(LINE,44.8,.9);W.cover(m,f,[...LINE,LINE[0]],46.5,FLOOR)
  W.ridged(m,f,15.5,-106,-24,46.6,50.6,TILE,{wall:PALE});for(const t of [0,Math.PI,Math.PI/2]){const T={...W.move(f,0,DOME),ux:f.ux*Math.cos(t)+f.uz*Math.sin(t),uz:f.uz*Math.cos(t)-f.ux*Math.sin(t)},T2={...T,ux:T.uz,uz:-T.ux};W.ridged(m,T2,12,31,58,46.6,52,TILE);const q=W.range(7,i=>{const a=i/6*Math.PI;return W.put(T2,12.6*Math.cos(a),58+15*Math.sin(a),46.6)});for(let i=0;i<6;i++)W.slope(m,[q[i],q[i+1],W.put(T2,0,58,52)],TILE)}
  // Square base and eight-sided step of the dome.
  const O=W.move(f,0,DOME),{x,z}=O,ring=(r,n,t=0)=>W.range(n+1,i=>{const e=t-i/n*W.tau;return [r*Math.cos(e),r*Math.sin(e)]}),oct=ring(33,8,Math.PI/8);W.walls(m,O,oct,46,PALE,[{y0:0,y1:7.4,w:1.1,foot:2,head:5,frame:.3}],{bay:9});W.mould(m,O,oct,52.4,W.scaled(W.CORNICE,.6),PALE);W.cover(m,O,oct,53.4,LEAD)
  W.spun(m,x,z,53.4,[[31,0],[31,2.6],[31.6,2.8],[31.6,3.5],[24,3.6]],PALE,48)
  // Drum: sixteen windows between sixteen spurs, each with two columns before it.
  W.compass(O,16,u=>{const g=W.look(u,24.6),l=2*24.6*Math.tan(Math.PI/16)+.05;W.storey(m,g,l,56.6,76,PALE,{w:1.6,foot:60.4,head:67.6,hoods:[u.ux*f.ux+u.uz*f.uz>.3?'bow':'gable'],frame:.55,deep:1});W.storey(m,W.look(u,25.4),2*25.4*Math.tan(Math.PI/16)+.05,76,83.4,PALE);const q=W.look(u,25.4);W.gableWall(m,W.move(q,0,.02),[[-2.9,77.6],[2.9,77.6],[2.9,81.4],[-2.9,81.4]],PALE,.1,.22)})
  W.compass(O,16,u=>{const g=W.look(u,24.4);W.box(m,g,-1.35,1.35,0,4.2,56.6,73,PALE);W.box(m,g,-2.1,2.1,0,6.2,56.4,58.2,PALE);both(s=>W.column(m.posts||m,...W.at2(g,s*1.15,5),.74,58.2,72.6,PALE,12));W.box(m,g,-2.1,2.1,0,6.1,72.6,74.4,PALE);W.box(m,g,-2.5,2.5,0,6.7,74.4,75.2,PALE);W.box(m,g,-2.3,2.3,0,6.3,75.2,75.9,PALE);W.box(m,g,-1.5,1.5,0,3,75.9,82.6,PALE)},Math.PI/16)
  W.spun(m,x,z,0,[[25.6,72.6],[25.9,73],[25.9,74.2],[27,74.9],[27,75.6],[25.5,76.2]],PALE,64);W.spun(m,x,z,0,[[25.9,82.4],[27,83],[27,83.9],[25.6,84.2]],PALE,64)
  // The outer shell of lead with sixteen ribs and three rows of small windows that grow smaller upwards.
  const shell=W.range(15,i=>{const t=i/14,a=t*1.315;return [5+20.6*(Math.cos(a)-Math.cos(1.315)*t)**.96,28*Math.sin(a)/Math.sin(1.315)]});W.vault(m,x,z,84,shell,LEAD,64)
  W.compass(O,16,u=>{W.rib(m,u,84,shell,1,PALE,.55);W.rib(m,u,84,shell,.45,PALE,.95)},Math.PI/16)
  W.compass(O,16,u=>{for(const [i,w,h] of [[2,1.5,3],[6,1.1,2.1],[10,.7,1.3]]){const [r,y]=shell[i],g=W.look(u,r+.35);W.lucarne(m,g,84+y-.3,w,h,PALE,PALE,-2)}})
  // Lantern: columns in pairs, candlesticks, a cone, the ball of bronze and the cross.
  W.spun(m,x,z,111,[[5.4,0],[6.6,.6],[6.6,1.4],[6,1.5]],PALE,32);W.compass(O,24,u=>W.box(m.posts||m,W.look(u,6.4),-.06,.06,-.08,.08,112.4,113.6,DARK));W.spun(m,x,z,113.5,[[6.5,0],[6.5,.15],[6.3,.15]],DARK,32);W.spun(m,x,z,112.4,[[3,0],[3,8.4]],[.2,.19,.17],16)
  W.compass(O,16,u=>{const g=W.look(u,3.2);W.box(m,g,-.28,.28,0,1.2,112.4,120,PALE);both(s=>W.column(m.posts||m,...W.at2(g,s*.34,1.5),.24,113,119.6,PALE,8));W.box(m,g,-.75,.75,0,2.1,119.6,120.8,PALE);W.spun(m.posts||m,...W.at2(g,0,1.5),120.8,[[.3,0],[.36,.5],[.14,.9],[.3,1.7],[.05,2.5]],PALE,6)})
  W.spun(m,x,z,120.4,[[4,0],[4.5,.3],[4.5,.8],[3.2,.9],[3.1,2.4],[3.5,2.6],[2.5,3.1],[1.7,5],[1,7.6],[.55,9.4],[.9,9.6],[.5,10]],PALE,24);W.compass(O,8,u=>W.rib(m,u,120.4,[[3.1,2.6],[2.5,3.2],[1.7,5],[1,7.6],[.55,9.4]],.16,PALE,.2));W.spun(m,x,z,130.4,[[.1,0],[.9,.35],[1.25,1.25],[.9,2.15],[.1,2.5]],'gilt',16);W.box(m,O,-.13,.13,-.13,.13,132.8,136.6,'gilt');W.box(m,O,-1,1,-.13,.13,135,135.3,'gilt')
  // Two smaller domes before the great one, after a design by Vignola.
  both(s=>{const S=W.move(f,s*38,DOME+38),[u,v]=[S.x,S.z];W.spun(m,u,v,46.4,[[11,0],[11,2.6],[10,2.7]],PALE,8);W.compass(S,8,q=>{const g=W.look(q,7.4),l=2*7.4*Math.tan(Math.PI/8)+.05;W.storey(m,g,l,49,58.6,PALE,{w:1.25,foot:50.4,head:56.6,arch:true,frame:.35,pane:DARK,deep:1})});W.compass(S,8,q=>{const g=W.look(q,7.9);both(e=>W.column(m.posts||m,...W.at2(g,e*.75,.5),.42,49.2,57.4,PALE,10));W.box(m,g,-1.3,1.3,-.5,1.1,57.4,59.2,PALE)},Math.PI/8);W.spun(m,u,v,58.2,[[8.3,0],[9,.6],[9,1.2],[7.8,1.3],[7.8,2.6]],PALE,32);const cup=W.bulge(7.7,7,8,1.3);W.vault(m,u,v,60.8,cup,LEAD,32);W.compass(S,8,q=>W.rib(m,q,60.8,cup,.35,PALE,.25),Math.PI/8);W.lantern(m,S,67.6,1.3,6,PALE,LEAD,{scrolls:false});W.cross(m,S,73.4,1.8)})
  front(m)
}
function front(m){
  const Y=2.6,g=f,ink=TAN
  // Maderno's front: eight columns and the pilasters beside them, doors, loggias, the attic with thirteen figures and two clocks.
  const wall=(a0,a1,b,rows)=>{const q=W.move(g,(a0+a1)/2,b);for(const [y0,y1,o,tint=ink] of rows)W.storey(m,q,a1-a0,y0,y1,tint,{...o,...o?.w&&{at:[0]}})}
  W.box(m,f,-57.3,57.3,-17.9,-2.6,0,46,ink,FLOOR)
  both(s=>{
    const bay=(a0,a1,b,rows)=>wall(Math.min(s*a0,s*a1),Math.max(s*a0,s*a1),b,rows)
    bay(4.9,13.3,0,[[0,13.2,{w:1.5,foot:Y,head:9.2,arch:true,frame:.5,deep:2,pane:[.24,.2,.16],sill:false}],[13.2,32,{w:1.6,foot:19,head:26.6,arch:true,hoods:'bow',frame:.5,deep:1}]])
    bay(13.3,28,0,[[0,15,{w:2.9,foot:Y,head:12,frame:.55,deep:2.6,pane:[.17,.15,.13],sill:false}],[15,32,{w:1.75,foot:18.6,head:26.8,arch:true,hoods:'gable',frame:.55,deep:1}]])
    bay(28,37.2,0,[[0,15,{w:1.9,foot:5,head:11.4,arch:true,hoods:'bow',frame:.5,deep:.5,pane:TAN}],[15,32,{w:1.5,foot:19,head:25.6,arch:true,hoods:'gable',frame:.5,deep:.9}]])
    bay(37.2,57.4,0,[[0,17.6,{w:3.7,foot:.1,head:15.4,arch:true,frame:.8,key:true,deep:2.6,pane:DARK,sill:false}],[17.6,32,{w:1.75,foot:20,head:27,arch:true,hoods:'gable',frame:.5,deep:.9}]])
    // Balconies before the upper windows.
    for(const [a,w] of [[23,3.1],[32.3,0],[48,2.7]])if(w){W.box(m,g,s*a-w,s*a+w,0,1.5,16.6,17.3,PALE);W.railing(m,W.move(g,s*a,1.45),w*2,17.3,PALE,{gap:w*2});both(e=>W.box(m,g,s*a+e*w*.7-.3,s*a+e*w*.7+.3,0,1.1,15.4,16.6,PALE))}
    for(const a of [5,13])giant(s*a,2.1);for(const a of [18.6,28])giant(s*a,1.5);for(const a of [36.6,41.4,54.6])W.pilaster(m,W.move(g,s*a,0),0,1.35,Y+1.6,31,PALE,.9);W.box(m,g,s*41.4-1.9,s*41.4+1.9,0,1.3,0,Y+1.6,PALE);for(const a of [36.6,54.6])W.box(m,g,s*a-1.9,s*a+1.9,0,1.3,0,Y+1.6,PALE)
  })
  wall(-4.9,4.9,0,[[0,15,{w:2.9,foot:Y,head:12,frame:.55,deep:2.6,pane:[.17,.15,.13],sill:false}],[15,32,{w:1.9,foot:18.6,head:27.4,arch:true,hoods:'gable',frame:.6,deep:1,pane:[.4,.3,.26]}]]);W.box(m,g,-4,4,0,1.7,16.6,17.3,PALE);W.railing(m,W.move(g,0,1.65),8,17.3,PALE,{gap:4})
  function giant(a,b){W.column(m,...W.at2(g,a,b),1.34,Y+1.3,31,PALE,20);W.box(m,g,a-1.9,a+1.9,-.1,b+1.8,0,Y+.5,PALE);W.box(m,g,a-1.7,a+1.7,-.1,b+1.65,Y+.5,Y+1.3,PALE)}
  both(s=>{const q=s>0?[[57.4,0],[57.4,-18]]:[[-57.4,-18],[-57.4,0]];W.walls(m,f,q,0,ink,[{y0:0,y1:17.6,w:2.8,foot:.1,head:14,arch:true,sill:false,deep:2,pane:DARK},{y0:17.6,y1:32,w:1.7,foot:20,head:27,arch:true,hoods:'gable'}],{bay:20,order:[[3,31]],w:1.35,trim:PALE})})
  // Beam with the inscription, the gable and the attic.
  const beam=W.mirrored([[14.9,4],[14.9,3.4],[29.9,3.4],[29.9,1.2],[57.4,1.2],[57.4,-18]]);W.around(f,beam,(q,l)=>{W.storey(m,q,l,31,35.4,PALE)});W.mould(m,f,beam,32,W.scaled(W.STRING,.5),PALE);W.mould(m,f,beam,34,W.scaled(W.CORNICE,1),PALE);W.cover(m,f,[...beam,beam[0]],36.1,FLOOR);W.cover(m,f,[...beam,beam[0]].reverse(),31,PALE)
  // Letters one cannot read from afar stand for: IN HONOREM PRINCIPIS APOST PAVLVS V BVRGHESIVS ROMANVS PONT MAX AN MDCXII PONT VII.
  for(let i=0;i<78;i++){const a=(i-38.5)*1.06,b=Math.abs(a)<14.9?4.03:Math.abs(a)<29.9?3.43:1.23;if([2,10,21,27,34,36,47,55,60,64,67,73].includes(i))continue;W.box(m.posts||m,g,a-.3,a+.3*(i%3?1:.1),b,b+.05,33.1,33.95,[.25,.2,.17]);if(i%2)W.box(m.posts||m,g,a-.3,a+.3,b,b+.05,i%4>1?33.1:33.8,i%4>1?33.25:33.95,[.25,.2,.17])}
  W.gabled(m,W.move(g,0,0),29.8,36,7.2,3.4,0,PALE,{roof:LEAD,relief:false});W.figure(m,g,0,3.1,37,3,PALE);both(s=>W.figure(m,g,s*2.4,3.1,36.6,2.2,PALE));W.oculus(m,W.move(g,0,3.1),0,39.2,1.1,1.5,PALE,[.5,.42,.32],.3)
  const attic=W.mirrored([[57,.4],[57,-18]]),rows=[...[-48,48].map(a=>({a,w:2.2,foot:38.6,head:44,pane:DARK,frame:.55,deep:1.6})),...[-32.3,-9.2,9.2,32.3].map(a=>({a,w:1.35,foot:39.4,head:42.6,frame:.4,deep:.8})),...[-23,0,23].map(a=>({a,w:1.9,foot:39,head:42.4,hoods:'bow',frame:.45,deep:.8}))]
  W.mixed(m,W.move(g,0,.4),114,36,46,PALE,rows);both(s=>{const q=s>0?[[57,.4],[57,-18]]:[[-57,-18],[-57,.4]];W.walls(m,f,q,36,PALE,[{y0:0,y1:10,w:1.5,foot:3,head:6.6}],{bay:9})});for(const a of [5,13.4,18.6,28,36.6,41.4,54.8])both(s=>W.pilaster(m,W.move(g,s*a,.4),0,1,36.4,45,PALE,.35));W.mould(m,f,attic,44.9,W.scaled(W.CORNICE,.6),PALE);W.cover(m,f,[...attic,attic[0]],46.1,FLOOR)
  W.railing(m,W.move(g,0,1),83,46.2,PALE,{gap:6.4})
  for(const a of [0,5.4,13.4,18.8,28,36.6,42])for(const s of a?[-1,1]:[1]){W.box(m,g,s*a-1,s*a+1,-.9,.9,46.2,47.8,PALE);W.figure(m,g,s*a,0,47.8,a?5.5:5.9,PALE)}W.box(m.posts||m,g,1.3,1.5,.1,.3,48,55.2,PALE);W.box(m.posts||m,g,.5,2.3,.1,.3,53.2,53.5,PALE)
  both(s=>{const q=W.move(g,s*48.6,.3);W.gableWall(m,q,[[-4.6,46.2],[4.6,46.2],[4.4,47.8],[3.2,48.6],[3.1,51.2],[1.9,53],[0,53.7],[-1.9,53],[-3.1,51.2],[-3.2,48.6],[-4.4,47.8]],PALE,1.4,.4);W.clock(m,W.move(q,0,.1),0,50.1,2.1,[.42,.45,.47],[.93,.9,.8]);both(e=>{W.figure(m,g,s*48.6+e*3.9,.9,47.6,3.2,PALE);W.scroll(m,W.move(q,0,.3),e*3.1,e,1.6,47.6,3,PALE,.7)});W.spun(m.posts||m,q.x,q.z,53.5,[[.2,0],[1,.5],[1.1,1.2],[.5,1.7],[.1,2.6]],PALE,8);W.figure(m,g,s*55.2,.1,46.2,5,PALE)})
  // Steps, and Saint Peter and Saint Paul beside them.
  W.stairs(m,W.move(g,0,0),76,0,Y,34,15,[.78,.75,.69]);W.box(m,g,-38,38,0,13,Y-.02,Y,[.72,.69,.63]);both(s=>{W.box(m,g,s*43-1.7,s*43+1.7,30,33.4,0,4.9,PALE);W.figure(m,g,s*43,31.7,4.9,5.5,PALE)})
}
function square(m){
  const [A,B]=SQUARE,TR=[.84,.80,.72]
  // Each corridor joins an arm of the colonnade with the front; a colonnade has four rows of columns on a part of a circle.
  both(s=>{
    const L=s<0?[[-48.5,101],[-60,-3]]:[[56.3,-3],[52.5,103]],O=s<0?[[-73,-3],[-59,103]]:[[62.5,104],[67,-3]]
    for(const [p,inner] of [[L,true],[O,false]]){W.walls(m,f,p,0,TR,[{y0:0,y1:15,w:1.05,foot:4.4,head:9,hoods:'gable',frame:.35}],{bay:9.6,order:[[1,13]],w:.75,between:true,trim:TR});W.mould(m,f,p,13,W.scaled(W.CORNICE,1),TR);if(inner)W.around(f,p,(g,l)=>{W.railing(m,g,l,15.2,TR,{gap:4.8});for(let i=0;i<22;i++)W.figure(m,g,-l/2+(i+.5)*l/22,-.1,16.5,3.1,TR)})}
    const ends=[...L,...O];W.cover(m,f,[...ends,ends[0]],15.1,TILE)
    const M=W.move(f,A+s*C,B),at=(r,t,y)=>W.put(M,s*r*Math.cos(t),r*Math.sin(t),y),T=72*Math.PI/180,n=36
    // Roof, beam and railing follow the circle.
    const line2=(r,out)=>{const p=W.range(n+1,i=>{const t=-T+2*T*i/n;return [s*r*Math.cos(t),r*Math.sin(t)]});return (s>0)===out?p.reverse():p}
    for(const [r,out] of [[R0,false],[R1,true]]){const p=line2(r,out);W.around(M,p,(g,l)=>{W.storey(m,g,l+.02,12.9,15.2,TR);if(!out)W.railing(m,g,l,15.2,TR,{gap:l})});W.mould(m,M,p,13.2,W.scaled(W.CORNICE,.9),TR);W.around(M,out?line2(r-2.1,false):line2(r+2.1,true),(g,l)=>W.storey(m,g,l+.02,12.9,13.6,TR))}
    for(let i=0;i<n;i++){const [t,u]=[i,i+1].map(j=>-T+2*T*j/n);for(const [y,up] of [[15.1,true],[13.5,false]])W.slope(m,up?[at(R0,t,y),at(R0,u,y),at(75.7,u,16.6),at(75.7,t,16.6)]:[at(R0,t,y),at(R0,u,y),at(R1,u,y),at(R1,t,y)],up?TILE:TR,0);W.slope(m,[at(R1,t,15.1),at(R1,u,15.1),at(75.7,u,16.6),at(75.7,t,16.6)],TILE,0)}
    for(let i=0;i<=n;i++){const t=-T+2*T*i/n,mid=Math.abs(i-n/2)<2||i<2||i>n-2;for(const r of [68,73,78.6,83.6]){const [u,,v]=at(r,t,0);if(mid&&(r===68||r===83.6)&&i%2===0){const g={...M,x:u,z:v,ux:(u-M.x)/r,uz:(v-M.z)/r};W.box(m,g,-.95,.95,-.95,.95,0,12.9,TR)}else{W.drum(m,u,v,.98,.98,0,.3,TR,10);W.drum(m,u,v,.78,.66,.3,12.1,TR,10);W.drum(m,u,v,.66,.95,12.1,12.5,TR,10);W.box(m,{...M,x:u,z:v},-.95,.95,-.95,.95,12.5,12.95,TR)}}
      const [u,,v]=at(R0+.35,t,0),look=Math.atan2(M.x-u,M.z-v);W.figure(m,{x:u,z:v,ux:Math.cos(look),uz:-Math.sin(look)},0,0,16.4,3.1,TR)}
    for(const t of [-T-.045,T+.045]){const [u,,v]=at((R0+R1)/2,t,0),P={...M,x:u,z:v,ux:s*Math.cos(t)*M.ux-Math.sin(t)*M.uz,uz:s*Math.cos(t)*M.uz+Math.sin(t)*M.ux},pts=W.block(-9.6,9.6,-3.4,3.4);W.around(P,pts,(g,l)=>{W.storey(m,g,l,0,15.2,TR,l>10?{at:[0],w:2.1,foot:.05,head:9.6,arch:true,sill:false,deep:1.2,pane:DARK,frame:.4}:{});for(const e of l>10?[-.44,-.2,.2,.44]:[-.3,.3])W.column(m,...W.at2(g,e*l,.5),.78,.1,12.9,TR,12);W.railing(m,g,l,15.2,TR,{gap:5,tall:l>10?3:0,every:2})});W.mould(m,P,pts,13,W.scaled(W.CORNICE,1),TR);W.cover(m,P,pts,15.3,TR)}
  })
  // The obelisk from Heliopolis on four lions of bronze, and two fountains.
  const Q=W.move(f,A,B),RED=[.70,.53,.45];W.box(m,Q,-5,5,-5,5,0,.5,TR);W.box(m,Q,-3.4,3.4,-3.4,3.4,.5,1.4,TR);W.box(m,Q,-2.4,2.4,-2.4,2.4,1.4,6.9,RED);W.mould(m,Q,W.block(-2.4,2.4,-2.4,2.4),6.2,W.scaled(W.CORNICE,.4),RED);W.box(m,Q,-1.9,1.9,-1.9,1.9,7,8,RED);for(const u of W.four(Q)){const g=W.move(u,1.35,1.35);W.drum(m,g.x,g.z,.42,.3,8,8.7,'bronze',8)}
  {const e=[[-1,1],[1,1],[1,-1],[-1,-1]],p=(k,r,y)=>W.put(Q,e[k%4][0]*r,e[k%4][1]*r,y);for(let k=0;k<4;k++){m.quad(p(k,1.4,8.7),p(k+1,1.4,8.7),p(k+1,.9,32.4),p(k,.9,32.4),RED);m.quad(p(k,.9,32.4),p(k+1,.9,32.4),p(k+1,.04,34),p(k,.04,34),RED)}}W.spun(m,Q.x,Q.z,33.8,[[.3,0],[.8,.6],[.9,1.5],[.3,2.4],[.1,3]],'bronze',8);W.box(m,Q,-.1,.1,-.1,.1,36.6,40.6,'bronze');W.box(m,Q,-.9,.9,-.1,.1,39,39.2,'bronze')
  both(s=>{const P=W.move(f,A+s*59.5,B),{x,z}=P,WET=[.62,.68,.68];W.spun(m,x,z,0,[[5.6,0],[5.6,1],[5.2,1.1],[5.1,.7]],TR,24);W.spun(m,x,z,.8,[[5.1,0],[.9,.02]],WET,24);W.spun(m,x,z,.6,[[1.5,0],[1.3,1],[.8,1.5],[.9,2.6],[1.6,3],[3.4,3.7],[3.5,4],[3.3,4.1]],TR,20);W.spun(m,x,z,4.5,[[3.3,0],[.7,.05]],WET,20);W.spun(m,x,z,4.5,[[.75,0],[.5,.8],[.7,1.6],[1.9,2.5],[1.5,2.9],[.6,3.1],[.1,3.5]],TR,16);W.spun(m,x,z,7.7,[[.25,0],[.35,1.2],[.5,2.4],[.15,4.6]],[.88,.91,.92],8)})
  // Lines of pale stone in the paving lead to the obelisk.
  const on=(t,r)=>[A+(C+r)*Math.cos(t)*(r>1?1:0),B+r*Math.sin(t)],lay=(p,q,w)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=-(q[1]-p[1])/l*w,y=(q[0]-p[0])/l*w;W.slope(m,[W.put(f,p[0]-x,p[1]-y,.06),W.put(f,q[0]-x,q[1]-y,.06),W.put(f,q[0]+x,q[1]+y,.06),W.put(f,p[0]+x,p[1]+y,.06)],[.80,.77,.70],0)}
  for(let i=0;i<8;i++){const t=i/8*W.tau;lay([A+7*Math.cos(t),B+7*Math.sin(t)],on(t,58),.55)}for(let i=0;i<48;i++)lay(on(i/48*W.tau,58),on((i+1)/48*W.tau,58),.45)
}
const near=(a0,a1,b0,b1,y0,y1)=>(a,b,y)=>Math.abs(a)>=a0&&Math.abs(a)<a1&&b>=b0&&b<b1&&y>=y0&&y<y1
export function church(k){
  carve(k,m=>{peter(m);square(m)},{frame:back,wall:PLAIN,parts:[
    [(a,b,y)=>Math.hypot(a,b-DOME)<33.5&&y>46.7,['Michelangelo’s dome','Kuppel Michelangelos'],['Two shells of brick with 16 ribs; stairs climb between them. Giacomo della Porta and Domenico Fontana finished it after Michelangelo’s death. The cross stands 136 metres above the floor.','Zwei Schalen aus Ziegeln mit 16 Rippen; zwischen ihnen führen Treppen hinauf. Giacomo della Porta und Domenico Fontana vollendeten sie nach Michelangelos Tod. Das Kreuz steht 136 Meter über dem Boden.']],
    [near(30,47,-112,-86,46.6,80),['Small domes','Kleine Kuppeln'],['Two smaller domes accompany the great one.','Zwei kleinere Kuppeln begleiten die große.']],
    [near(0,62,-18.5,40,-9,60),['Front','Fassade'],['Carlo Maderno’s front of 1614, 115 metres wide. From the balcony in the middle a new pope gives his first blessing. Christ and the apostles stand on the roof.','Carlo Madernos Fassade von 1614, 115 Meter breit. Vom Balkon in der Mitte gibt ein neuer Papst seinen ersten Segen. Auf dem Dach stehen Christus und die Apostel.']],
    [(a,b,y)=>Math.hypot(a-SQUARE[0],b-SQUARE[1])<8,['Obelisk','Obelisk'],['From Egypt. It stood in the circus of Caligula and Nero; Domenico Fontana moved it here in 1586.','Aus Ägypten. Er stand im Circus des Caligula und Nero; Domenico Fontana versetzte ihn 1586 hierher.']],
    [(a,b,y)=>b>104&&Math.abs(Math.abs(a-SQUARE[0])-59.5)<7&&Math.abs(b-186)<7,['Fountains','Brunnen'],['Two fountains on the long axis of the oval. Carlo Maderno made the older one, Bernini its partner.','Zwei Brunnen auf der langen Achse des Ovals. Den älteren schuf Carlo Maderno, das Gegenstück Bernini.']],
    [(a,b,y)=>b>100,['Bernini’s colonnade','Berninis Kolonnaden'],['Four rows of columns hold two curved roofs, like the arms of the church around the faithful. From one spot on each side all four columns of a row stand behind each other.','Vier Reihen von Säulen tragen zwei gebogene Dächer, wie die Arme der Kirche um die Gläubigen. Von je einem Punkt aus stehen alle vier Säulen einer Reihe hintereinander.']],
    [(a,b,y)=>b>-20,['Corridors','Korridore'],['Two long wings lead from the colonnades to the church.','Zwei lange Flügel führen von den Kolonnaden zur Kirche.']],
    [(a,b,y)=>b<-112,['Crossing and apses','Vierung und Apsiden'],['Michelangelo’s part: three round arms of the same size around the dome, held together by giant pilasters.','Der Teil Michelangelos: drei gleich große runde Arme um die Kuppel, zusammengehalten von riesigen Pilastern.']],
    [()=>true,['Nave','Langhaus'],['Carlo Maderno made the building of equal arms longer, so that it became a Latin cross.','Carlo Maderno verlängerte den Bau mit gleichen Armen, sodass ein lateinisches Kreuz entstand.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),grown=LINE.map(([a,b])=>{const l=Math.hypot(a,b+110)||1;return [a*(1+3/l),b+(b+110)*3/l]})
const turn=(s,r,t0,t1)=>W.range(13,i=>{const t=(t0+(t1-t0)*i/12)*Math.PI/180;return [SQUARE[0]+s*(C+r*Math.cos(t)),SQUARE[1]+r*Math.sin(t)]})
const KEEP=[ground([...grown,[-62,-22],[-62,4],[62,4],[62,-22]].map(([a,b])=>[a,b])),ground([[-75,-20],[-60,104],...turn(-1,87,-78,80),[-30,262],[36,262],...turn(1,87,80,-78),[68,104],[68,-15],[57,-15],[57,2],[-57,2],[-60,-20]])]
const PLACE=ground([[-60,-2],[-50,101],...turn(-1,86,-78,80),[-30,262],[36,262],...turn(1,86,80,-78),[53,101],[57,-2]]),[FX,FZ]=D(3,150)
export const castle=inTown({
  id:'petersdom',name:['St Peter’s Basilica, Rome','Petersdom in Rom'],place:['Vatican City','Vatikanstadt'],spot:[12.455023,41.902179],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#77716a']],folk:[[FX,FZ,62,46]],reach:200,sun:[150,40],
  stages:[[2026,['Today','Heute'],['The church as it was consecrated on 18 November 1626, with the square that Bernini added from 1656.','Die Kirche, wie sie am 18. November 1626 geweiht wurde, mit dem Platz, den Bernini ab 1656 hinzufügte.']]],
  home:[[D(0,20)[0],28,D(0,20)[1]],112,24,400],mini:{view:[[0,30,0],112,20,400]},
  sights:[
    [['Front','Front'],[D(0,0)[0],28,D(0,0)[1]],90,10,175],
    [['Dome','Kuppel'],[D(0,DOME)[0],88,D(0,DOME)[1]],118,9,135],
    [['Square and colonnades','Platz und Kolonnaden'],[D(3,165)[0],10,D(3,165)[1]],100,38,250],
    [['From the gardens','Von den Gärten'],[D(0,DOME)[0],44,D(0,DOME)[1]],245,16,230],
    [['On the square','Auf dem Platz'],[D(3,60)[0],26,D(3,60)[1]],97,2,175]],
  story:[
    ['Emperor Constantine had the first church built over the grave of the apostle Peter. By the 15th century it was falling to pieces. In 1506 Pope Julius II had Donato Bramante begin a new one; it took more than a hundred years.','Kaiser Konstantin ließ die erste Kirche über dem Grab des Apostels Petrus errichten. Im 15. Jahrhundert verfiel sie. 1506 ließ Papst Julius II. Donato Bramante einen Neubau beginnen; er dauerte über hundert Jahre.'],
    ['In 1547 Michelangelo took over, 72 years old. He made the plan simpler and stronger and designed the dome. He died before it was built; Giacomo della Porta and Domenico Fontana finished it.','1547 übernahm Michelangelo den Bau, mit 72 Jahren. Er machte den Plan einfacher und kräftiger und entwarf die Kuppel. Ihren Bau erlebte er nicht mehr; Giacomo della Porta und Domenico Fontana vollendeten sie.'],
    ['Carlo Maderno added the long nave and the front of 1614. On 18 November 1626 the church was consecrated. Gian Lorenzo Bernini then laid out the oval square with its colonnades.','Carlo Maderno fügte das lange Schiff und die Fassade von 1614 hinzu. Am 18. November 1626 wurde die Kirche geweiht. Danach legte Gian Lorenzo Bernini den ovalen Platz mit seinen Kolonnaden an.']],
  themes:[['5',['Renaissance','Renaissance']]],
  sources:[['Turismo Roma: The Vatican Obelisk','https://www.turismoroma.it/en/places/vatican-obelisk'],['Italia.it, the official tourism site of Italy: St Peter’s Basilica','https://www.italia.it/en/lazio/rome/st-peter-basilica'],['Opus Dei: 400 years of the Basilica of Saint Peter','https://opusdei.org/en/article/basilica-saint-peter-four-hundredth-anniversary'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['Church, obelisk, fountains and colonnades are drawn by hand after photographs. Outlines and the height of the cross follow OpenStreetMap; heights in between come by scale from photographs, ornament and figures are drawn freely. The square is drawn level, though in truth it rises towards the church, and the palaces beside it are plain blocks.','Kirche, Obelisk, Brunnen und Kolonnaden sind von Hand nach Fotografien gezeichnet. Umrisse und die Höhe des Kreuzes folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien geschätzt, Schmuck und Figuren frei gezeichnet. Der Platz ist eben gezeichnet, obwohl er zur Kirche hin ansteigt, und die Paläste daneben sind einfache Blöcke.']
})
