import town from './towns/florencecathedral.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// Santa Maria del Fiore in Florence with Giotto's bell tower and the baptistery, drawn after photographs; outlines and main heights from
// OpenStreetMap. The middle of the dome is the zero point, b runs to the west front, a to the right of a person who stands before it.
const {f,D,back}=axis(182.3),INK=[.87,.85,.78],PALE=[.92,.90,.84],GREEN=[.25,.34,.30],PINK=[.74,.53,.47],TILE=[.70,.38,.26],ROUGH=[.62,.52,.42],DARK=[.13,.13,.13],GOLD=[.72,.58,.32]
const both=draw=>{draw(-1);draw(1)},FRONT=108.5,TOWER=[35,100],BAPT=[3,153]
// Inlaid marble: thin frames of green and rose on the white wall, n side by side between two heights.
function inlay(m,g,a0,a1,y0,y1,n,ink=GREEN,t=.16){
  const c=(a1-a0)/n,q=(p0,p1,v0,v1,col)=>m.quad(W.put(g,p0,.035,v0),W.put(g,p1,.035,v0),W.put(g,p1,.035,v1),W.put(g,p0,.035,v1),col)
  for(let i=0;i<n;i++){const u=a0+c*i+c*.13,v=a0+c*(i+1)-c*.13;q(u,v,y0,y0+t,ink);q(u,v,y1-t,y1,ink);q(u,u+t,y0+t,y1-t,ink);q(v-t,v,y0+t,y1-t,ink);if(c>1.5&&y1-y0>1.6)q(u+t*2.6,v-t*2.6,y0+t*2.6,y1-t*2.6,PINK===ink?GREEN:[.82,.72,.64])}
}
const stripe=(m,g,l,y,h,ink=GREEN)=>m.quad(W.put(g,-l/2,.04,y),W.put(g,l/2,.04,y),W.put(g,l/2,.04,y+h),W.put(g,-l/2,.04,y+h),ink)
/** A gallery on small brackets with a pierced railing, as on all parts of the church. */
function gallery(m,F,pts,y,k=1){W.around(F,pts,(g,l)=>{const n=Math.max(1,Math.round(l/(1.1*k)));for(let i=0;i<n;i++){const a=-l/2+l*(i+.5)/n;W.box(m.posts||m,g,a-.16*k,a+.16*k,0,.85*k,y-.9*k,y,PALE)}});W.mould(m,F,pts,y,[[0,0],[1*k,.05],[1.1*k,.35*k],[1.1*k,.6*k],[0,.62*k]],PALE);W.around(F,pts,(g,l)=>{if(l>1.5)W.railing(m,W.move(g,0,1*k),l+1.2*k,y+.55*k,PALE,{gap:Math.max(3,l/3),high:1.3*k})})}
/** A pointed window of two lights under a gable of stone with a figure. */
function window(m,g,a,w,foot,head,gable=true){
  W.lancets(m,W.move(g,0,.05),a-w*1.45,a+w*1.45,foot-(head-foot)*.125,head+(head-foot)*.125,1,PALE);both(e=>{W.box(m,g,a+e*w*1.35-.16,a+e*w*1.35+.16,0,.4,foot-.4,head-w*.6,PALE)})
  if(gable){W.wimperg(m,g,a,w*1.5,head-w*.5,head+w*3.1,PALE,{o:.4,bud:.14});both(e=>W.pinnacle(m,g,a+e*w*1.9,.25,.26,foot,head,head+w*2.2,PALE,false))}
}
const octagon=(r,n=8,t=Math.PI/8)=>W.range(n+1,i=>{const e=t-i/n*W.tau,R=r/Math.cos(Math.PI/n);return [R*Math.cos(e),R*Math.sin(e)]})
function dome(m){
  const O=W.move(f,0,0),{x,z}=O,A=26.8,S=2*A*Math.tan(Math.PI/8)
  // Eight-sided drum: a storey with arches, one with round windows, then bare stone with a finished gallery on one side only.
  W.compass(O,8,(u,i)=>{const g=W.look(u,A);W.storey(m,g,S+.02,0,56.5,INK);stripe(m,g,S,39.6,.5);inlay(m,g,-S/2+1.6,S/2-1.6,31,38.8,6);inlay(m,g,-S/2+1.6,-4,41.2,51.4,2);inlay(m,g,4,S/2-1.6,41.2,51.4,2);inlay(m,g,-3.6,3.6,41.2,42.4,3);W.oculus(m,W.move(g,0,.02),0,47,2.7,2.7,PALE,DARK,.75);inlay(m,g,-3.3,3.3,50.9,52,3)
    m.quad(W.put(g,-S/2,.06,53),W.put(g,S/2,.06,53),W.put(g,S/2,.06,57.2),W.put(g,-S/2,.06,57.2),ROUGH);if(i===3){W.box(m,g,-S/2,S/2,0,.9,53.2,53.7,PALE);W.storey(m,W.move(g,0,.75),S,53.7,57,PALE,{n:13,w:.42,foot:54.1,head:56.3,arch:true,frame:.14,deep:.5,pane:DARK});W.box(m,g,-S/2-.3,S/2+.3,0,1.3,57,57.6,PALE)}else for(let k=0;k<12;k++)W.box(m.posts||m,g,-S/2+S*(k+.5)/12-.2,-S/2+S*(k+.5)/12+.2,0,.5,55.2,55.8,ROUGH)})
  W.compass(O,8,u=>{const g=W.look(u,A/Math.cos(Math.PI/8)-.5);W.box(m,g,-.95,.95,-.6,.62,0,56.4,PALE)},Math.PI/8);const ring=octagon(A);W.mould(m,O,ring,39.8,W.scaled(W.CORNICE,.6),PALE);W.mould(m,O,ring,52.2,W.scaled(W.CORNICE,.5),PALE);W.mould(m,O,ring,56.6,W.scaled(W.CORNICE,.6),PALE)
  // Brunelleschi's shell: eight sails of brick between ribs of white marble, a pointed arch in section.
  const rows=W.range(13,i=>{const t=i/12,a=t*1.02;return [(26.6-23.3*(1-Math.cos(a))/(1-Math.cos(1.02)))/Math.cos(Math.PI/8),57.5+33.6*Math.sin(a)/Math.sin(1.02)]});W.spire(m,O,rows,TILE,{kind:3});W.compass(O,8,u=>{const r=rows.map(([q,y])=>[q,y]);W.rib(m,u,0,r,.85,PALE,.5);W.rib(m,u,0,r,.4,PALE,.95)},Math.PI/8)
  W.compass(O,8,u=>{for(const [i,n] of [[2,3],[5,3],[8,2]]){const r=rows[i][0]*Math.cos(Math.PI/8);for(let k=0;k<n;k++){const g=W.look(u,r+.15,(k-(n-1)/2)*(i<8?4.6:3.4));W.box(m,g,-.45,.45,-1,.12,rows[i][1]-.1,rows[i][1]+1,DARK)}}})
  // The lantern with its eight supports, cone, ball and cross.
  W.spun(m,x,z,90.6,[[3.6,0],[5.4,.5],[5.4,1.1],[3,1.15]],PALE,8);W.compass(O,8,u=>{const g=W.look(u,2.55);W.storey(m,g,2*2.55*Math.tan(Math.PI/8)+.03,91.6,101,PALE,{w:.5,foot:92.6,head:99.4,arch:true,frame:.16,deep:.5,pane:DARK,sill:false})});W.compass(O,8,u=>{const g=W.look(u,2.6);W.box(m,g,-.24,.24,0,2.2,91.6,95.4,PALE);W.scroll(m,{...u,...{x:W.at2(u,2.7,0)[0],z:W.at2(u,2.7,0)[1]}},0,1,2.1,95.2,3.4,PALE,.42);W.pilaster(m,g,0,.28,92,100.6,PALE,.5);W.urnOn(m,g,0,2,95.4,1.6,PALE)},Math.PI/8)
  W.spun(m,x,z,100.8,[[2.9,0],[3.5,.5],[3.5,1],[2.5,1.05]],PALE,16);W.compass(O,8,u=>W.urnOn(m,W.look(u,3.1),0,0,101.8,1.3,PALE),Math.PI/8);W.spun(m,x,z,101.8,[[2.5,0],[1.7,2.2],[1,5],[.5,7.6],[.8,7.8],[.4,8.1]],PALE,8);W.spun(m,x,z,109.8,[[.1,0],[.9,.4],[1.2,1.2],[.9,2],[.1,2.4]],'gilt',16);W.box(m,O,-.11,.11,-.11,.11,112,114.9,'gilt');W.box(m,O,-.75,.75,-.11,.11,113.7,113.95,'gilt')
}
function arms(m){
  // Three arms, each of five sides: an outer ring of chapels, supports like stairs, an inner body with half a dome.
  for(const t of [0,Math.PI,-Math.PI/2]){
    const T={...f,...{ux:f.ux*Math.cos(t)-f.uz*Math.sin(t),uz:f.uz*Math.cos(t)+f.ux*Math.sin(t)}},c=28.5,at=(r,i)=>{const e=(67.5-45*i)*Math.PI/180,R=r/Math.cos(Math.PI/8);return [c+R*Math.cos(e),R*Math.sin(e)]}
    const out=[[24,at(19,0)[1]],...W.range(4,i=>at(19,i)),[24,at(19,3)[1]]],inn=[[22,at(11.5,0)[1]],...W.range(4,i=>at(11.5,i)),[22,at(11.5,3)[1]]]
    // The wall runs with the clock seen from above: from growing b to falling b.
    W.around(T,out,(g,l)=>{W.storey(m,g,l+.02,0,21.6,INK);for(const y of [1,2.2])stripe(m,g,l,y,.5);if(l>8){const n=3,k=l/n;for(let i=0;i<n;i++){const a=-l/2+k*(i+.5);inlay(m,g,a-k*.42,a+k*.42,4,12.6,2);inlay(m,g,a-k*.42,a+k*.42,13,15,1,PINK);const p=W.range(11,j=>{const e=j/10*Math.PI;return [a+k*.4*Math.cos(e),15.6+k*.42*Math.sin(e)]});for(let j=0;j<10;j++){const [u,v]=[p[j],p[j+1]],w=(q,d)=>[a+(q[0]-a)*d,15.6+(q[1]-15.6)*d],P=(q,o)=>W.put(g,q[0],o,q[1]);m.quad(P(u,.3),P(w(u,1.16),.3),P(w(v,1.16),.3),P(v,.3),PALE);m.quad(P(w(u,1.16),.3),P(w(u,1.16),0),P(w(v,1.16),0),P(w(v,1.16),.3),PALE);m.quad(P(u,0),P(u,.3),P(v,.3),P(v,0),PALE);m.tri(P([a,15.6],.03),P(u,.03),P(v,.03),[.72,.66,.52])}if(i<n-1)W.pilaster(m,g,-l/2+k*(i+1),.32,3.4,15.6,PALE,.3)}window(m,g,0,.9,5.4,12)}})
    for(let i=0;i<4;i++){const [a,b]=at(19,i),[u,v]=at(11.5,i),e=(67.5-45*i)*Math.PI/180,F={...T,x:W.at2(T,a,b)[0],z:W.at2(T,a,b)[1],ux:T.ux*Math.cos(e)-T.uz*Math.sin(e),uz:T.uz*Math.cos(e)+T.ux*Math.sin(e)},L=Math.hypot(a-u,b-v);W.box(m,F,-1,.4,-.8,.8,0,22,PALE);W.box(m,F,-1,.55,-.95,.95,22,24.6,PALE)
      // Slanting support.
      const q=(x,s,y)=>W.put(F,x,s*.75,y);for(const s of [-1,1]){const k=[q(0,s,22),q(-L,s,22),q(-L,s,30),q(0,s,23.6)];m.quad(...(s>0?k:k.reverse()),INK)}m.quad(q(0,-1,23.6),q(0,1,23.6),q(-L,1,30),q(-L,-1,30),PALE)}
    gallery(m,T,out,21.8,.8);W.cover(m,T,[...out,out[0]],21.7,[.55,.42,.34])
    W.around(T,inn,(g,l)=>{W.storey(m,g,l+.02,21,32.6,INK);if(l>6){inlay(m,g,-l/2+.6,l/2-.6,22.6,25,4);window(m,g,0,.75,25.4,30.4,false);both(e=>inlay(m,g,e*2.8-1,e*2.8+1,25.8,31,1))}});for(let i=0;i<4;i++){const [a,b]=at(11.5,i);W.spun(m,...W.at2(T,a,b),21,[[.7,0],[.7,11.6]],PALE,8)}gallery(m,T,inn,32.8,.8)
    const shell=W.bulge(1,1,6),cap=shell.map(([r,h])=>[11.6*r/Math.cos(Math.PI/8),33.4+9.2*h]),P=([r,y],i)=>{const e=(67.5-45*i)*Math.PI/180;return W.put(T,c-2+(r>.5?r*Math.cos(e):0),r*Math.sin(e),y)};for(let j=1;j<cap.length;j++)for(let i=-1;i<4;i++)W.slope(m,cap[j][0]<.3?[P(cap[j-1],i),P(cap[j-1],i+1),P(cap[j],i)]:[P(cap[j-1],i),P(cap[j-1],i+1),P(cap[j],i+1),P(cap[j],i)],TILE)
  }
  // Four small round buildings with shells in the corners of the drum.
  W.compass(W.move(f,0,0),4,u=>{const P=W.move(u,26.3,0),{x,z}=P;W.box(m,u,20,30.5,-9.4,9.4,0,21.4,INK);for(const s of [-1,1]){const g=W.look({...u,ux:u.ux,uz:u.uz},30.5);inlay(m,g,s*6.6-2.2,s*6.6+2.2,4,20,2)}window(m,W.look(u,30.5),0,.9,6,13);const pts=[[20,9.4],[30.5,9.4],[30.5,-9.4],[20,-9.4]];gallery(m,u,pts,21.6,.8);W.spun(m,x,z,21.4,[[6.4,0],[6.4,1],[5.9,1.1],[5.9,9],[6.3,9.2],[6.7,9.8],[6.7,10.4],[6,10.5]],PALE,24);for(let i=-3;i<4;i++){const e=i*.42,g={...u,x,z,ux:u.ux*Math.cos(e)-u.uz*Math.sin(e),uz:u.uz*Math.cos(e)+u.ux*Math.sin(e)},q=W.look(g,5.9);W.box(m,q,-.62,.62,-.1,.06,23.4,28.4,[.55,.48,.38]);W.oculus(m,W.move(q,0,.02),0,28.3,.58,.58,PALE,[.55,.48,.38],.12);const h=W.look({...g,ux:g.ux*Math.cos(.21)-g.uz*Math.sin(.21),uz:g.uz*Math.cos(.21)+g.ux*Math.sin(.21)},5.95);both(k=>W.column(m.posts||m,...W.at2(h,k*.34,.25),.24,22.8,30,PALE,8))}W.vault(m,x,z,31.8,[[6.5,0],[5.6,1.4],[3.9,2.9],[2,4],[.2,4.7]],TILE,20)},Math.PI/4)
}
function nave(m){
  const roof=(pts,ink=TILE)=>W.slope(m,pts.map(([a,b,y])=>W.put(f,a,b,y)),ink)
  both(s=>{
    const A=21.3,side=s>0?[[A,FRONT-5],[A,24]]:[[-A,24],[-A,FRONT-5]],mid=s>0?[[11,FRONT-4],[11,24]]:[[-11,24],[-11,FRONT-4]]
    W.around(f,side,(g,l)=>{W.storey(m,g,l,0,27.4,INK);for(const y of [1,2.2,3.4])stripe(m,g,l,y,.5);const n=4,c=l/n;for(let i=0;i<n;i++){const a=-l/2+c*(i+.5);both(e=>{inlay(m,g,a+(e>0?2.6:-c/2+1.6),a+(e>0?c/2-1.6:-2.6),4.8,10.6,3);inlay(m,g,a+(e>0?2.6:-c/2+1.6),a+(e>0?c/2-1.6:-2.6),11,17,3,PINK);inlay(m,g,a+(e>0?2.6:-c/2+1.6),a+(e>0?c/2-1.6:-2.6),17.4,20.2,3)});window(m,g,a,1.15,6.6,16);inlay(m,g,a-c/2+1.6,a+c/2-1.6,21.6,26,10);W.box(m,g,a+c/2-1.1,a+c/2+1.1,0,1,0,27.4,INK);both(e=>{for(const [y,v] of [[4.8,11],[11.6,18],[18.6,25]])inlay(m,W.move(g,0,1),a+c/2+e*.5-.42,a+c/2+e*.5+.42,y,v,1)})}
      W.box(m,g,-l/2,l/2,0,.3,20.5,21,PALE)});gallery(m,f,side,27.6,1)
    W.around(f,mid,(g,l)=>{W.storey(m,g,l,27,41,INK);const n=4,c=l/n;for(let i=0;i<n;i++){const a=-l/2+c*(i+.5);W.oculus(m,W.move(g,0,.02),a,35.4,1.7,1.7,PALE,DARK,.55);both(e=>{inlay(m,g,a+(e>0?2.8:-c/2+.9),a+(e>0?c/2-.9:-2.8),31.6,39.2,3)});W.box(m,g,a+c/2-.55,a+c/2+.55,0,.5,28,40.8,PALE)}stripe(m,g,l,30.6,.4);stripe(m,g,l,39.9,.4)});gallery(m,f,mid,40.9,.7)
    roof([[s*A,24,28],[s*A,FRONT-4,28],[s*11,FRONT-4,31],[s*11,24,31]]);roof([[s*11.4,20,41.4],[s*11.4,FRONT-3,41.4],[0,FRONT-3,45.6],[0,20,45.6]])
  })
}
function front(m){
  // Emilio De Fabris' front of 1887: four broad piers, three doors under gables, twelve apostles in a gallery, a rose and a low gable.
  const g=W.move(f,0,FRONT-2),W2=21.6,piers=[-20,-9,9,20]
  W.box(m,g,-W2,W2,-3,-1.52,0,30,INK);W.storey(m,g,W2*2,13.6,30.4,INK);W.mixed(m,g,W2*2,0,13.6,INK,[[-14.5,2.1,7.2],[0,2.9,9.4],[14.5,2.1,7.2]].map(([a,r,y])=>({a,w:r,foot:.9,head:y+r,arch:true,frame:.35,deep:1.5,pane:[.78,.70,.56],sill:false})));W.box(m,g,-10.6,10.6,-3,0,30,46.6,INK);for(const a of piers){const h=Math.abs(a)>10?32:47;W.box(m,g,a-1.9,a+1.9,-.2,1.9,0,h,INK);const q=W.move(g,0,1.9);for(const y of [1,2.1,3.2])m.quad(W.put(q,a-1.95,.04,y),W.put(q,a+1.95,.04,y),W.put(q,a+1.95,.04,y+.45),W.put(q,a-1.95,.04,y+.45),GREEN);for(const [y,v] of [[4.4,9],[14.6,19],[19.6,24.6],[33.4,38.4],[38.9,44]])if(v<h)both(e=>{W.lancets(m,W.move(q,0,.06),a+e*.82-.62,a+e*.82+.62,y-.4,v+.4,1,PALE)});W.pinnacle(m,q,a,.4,.55,10,13,15.6,PALE,false);W.figure(m,q,a,.35,10.2,2.6,PALE);W.box(m,q,a-.9,a+.9,0,.9,9.5,10.1,PALE);inlay(m,q,a-1.7,a+1.7,25.2,27,3,PINK)}
  const portal=(a,r,y,top,tip)=>{W.box(m,g,a-r*.72,a+r*.72,-1.3,-1.1,.9,y*.92,[.30,.25,.18]);for(let i=1;i<5;i++)both(e=>W.box(m.posts||m,g,a+e*r*.36-r*.3,a+e*r*.36+r*.3,-1.15,-1.04,.9+(y*.92-.9)*(i-.9)/4,.9+(y*.92-.9)*(i-.15)/4,GOLD));W.box(m,g,a-r,a+r,-1.3,-.95,y*.92,y,PALE);W.figure(m,g,a,-.9,y+.1,r*.72,PALE);both(e=>W.figure(m,g,a+e*r*.5,-.9,y+.1,r*.5,PALE))
    for(const o of [0,.5])both(e=>W.column(m.posts||m,...W.at2(g,a+e*(r+.3+o*.9),.3+o*.5),.2,.9,y,PALE,10));W.wimperg(m,g,a,r*1.35,y+r*.55,tip,PALE,{o:.9,t:.42,bud:.24});W.figure(m,g,a,.8,top,1.8,PALE);both(e=>W.pinnacle(m,g,a+e*(r*1.75),.6,.42,0,y+r,y+r*2.3,PALE))}
  portal(0,2.9,9.4,18,22.2);both(s=>portal(s*14.5,2.1,7.2,11.2,16.2))
  both(s=>{const q=W.move(g,s*14.5,.08);W.oculus(m,q,0,20,2.3,2.3,PALE,[.3,.33,.38],.6);rose(q,20,2.2);inlay(m,g,s*14.5-3.4,s*14.5+3.4,23.2,24.6,4);both(e=>inlay(m,g,s*14.5+e*3-.6,s*14.5+e*3+.6,4,16,1))})
  function rose(q,y,r){const p=m.posts||m;for(let i=0;i<12;i++){const t=i/12*W.tau,c=(k,w)=>W.put(q,r*k*Math.cos(t)-w*Math.sin(t),.16,y+r*k*Math.sin(t)+w*Math.cos(t));p.quad(c(.2,-.07),c(1,-.07),c(1,.07),c(.2,.07),PALE)}W.oculus(m,W.move(q,0,.12),0,y,r*.2,r*.2,PALE,GOLD,r*.07)}
  // Gallery with the Virgin and the apostles, then the rose storey.
  for(const [a0,a1,n,b] of [[-18,-11,4,.3],[-7,7,7,.5],[11,18,4,.3]]){const c=(a1-a0)/n;W.box(m,g,a0,a1,0,1.3+b,24.8,25.6,PALE);W.box(m,g,a0,a1,0,1.3+b,30,30.8,PALE);for(let i=0;i<=n;i++)W.column(m.posts||m,...W.at2(g,a0+c*i,1+b),.14,25.6,29,PALE,8);for(let i=0;i<n;i++){const a=a0+c*(i+.5);m.quad(W.put(g,a-c*.4,.05,25.7),W.put(g,a+c*.4,.05,25.7),W.put(g,a+c*.4,.05,29.8),W.put(g,a-c*.4,.05,29.8),GOLD);W.figure(m,g,a,.5+b,25.6,n===7&&i===3?3.3:2.7,PALE);W.wimperg(m,W.move(g,0,.7+b),a,c*.42,28.7,30.8,PALE,{o:.2,t:.16,rose:false,bud:0})}}
  both(s=>{const pts=s>0?[[10.9,-3],[10.9,2],[22,2],[22,-3]]:[[-22,-3],[-22,2],[-10.9,2],[-10.9,-3]];gallery(m,g,pts,32,.9);W.cover(m,g,[...pts,pts[0]],32.4,PALE)})
  const q=W.move(g,0,.08);W.oculus(m,q,0,38.4,3.6,3.6,PALE,[.3,.33,.38],.8);rose(q,38.4,3.5);both(e=>{inlay(m,g,e*5.7-1.1,e*5.7+1.1,32,45,1);inlay(m,g,e*3.6-1.2,e*3.6+1.2,31.6,33.4,1,PINK)});for(let i=0;i<9;i++){const a=(i-4)*1.5;W.oculus(m,W.move(g,0,.05),a,44.6,.5,.5,PALE,GOLD,.16)}
  const top=[[-11,-3],[-11,2],[11,2],[11,-3]];gallery(m,g,[[-11,-3],[-11,2],[-7,2]],47,.9);gallery(m,g,[[7,2],[11,2],[11,-3]],47,.9);W.cover(m,g,[...top,top[0]],47.3,PALE);W.gableWall(m,W.move(g,0,1.4),[[-7.4,46.4],[7.4,46.4],[7.4,47.6],[0,51.6],[-7.4,47.6]],INK,4,.7,PALE);W.oculus(m,W.move(g,0,1.45),0,48.6,1,1,PALE,GOLD,.3);W.box(m,g,-.09,.09,1,1.18,51.6,55,GOLD);W.box(m,g,-.8,.8,1,1.18,53.7,53.95,GOLD)
  for(let i=0;i<5;i++)W.box(m,g,-24+i*.3,24-i*.3,0,5.5-i*.55,i*.18,(i+1)*.18,[.72,.70,.65])
}
function campanile(m){
  // Giotto's bell tower: eight-sided corners, five storeys that grow higher towards the top.
  const T=W.move(f,...TOWER),A=6.2,ys=[0,12.5,24,38,52.5,78],P=[[-1,1],[1,1],[1,-1],[-1,-1]]
  for(const [e,d] of P){const C=W.move(T,e*A,d*A);W.spun(m,C.x,C.z,0,[[1.75,0],[1.75,1],[1.5,1.3],[1.5,79]],INK,8);for(let y=3;y<78;y+=2.2)W.compass(C,8,u=>{const g=W.look(u,1.39);m.quad(W.put(g,-.38,.03,y),W.put(g,.38,.03,y),W.put(g,.38,.03,y+1.6),W.put(g,-.38,.03,y+1.6),y%4.4<2.2?GREEN:PINK);m.quad(W.put(g,-.24,.05,y+.16),W.put(g,.24,.05,y+.16),W.put(g,.24,.05,y+1.44),W.put(g,-.24,.05,y+1.44),PALE)},Math.PI/8)}
  for(const u of W.four(T)){const g=W.move(u,0,A+.55),l=2*A-2;for(let i=0;i<5;i++)W.storey(m,g,l+.6,ys[i],ys[i+1],INK);for(const y of ys.slice(1,5)){W.box(m,g,-l/2,l/2,0,.5,y-.5,y+.3,PALE);stripe(m,W.move(g,0,0),l,y-1.1,.35)}
    // Reliefs in hexagons and lozenges, then statues in niches.
    for(let i=0;i<7;i++){const a=(i-3)*1.42;for(const [y,n,t] of [[5,6,Math.PI/6],[9,4,0]]){const r=.58,p=j=>{const e=t+j/n*W.tau;return W.put(g,a+r*Math.cos(e),.06,y+r*Math.sin(e))};for(let j=0;j<n;j++)m.tri(W.put(g,a,.06,y),p(j),p(j+1),n===6?PINK:[.34,.44,.50])}}inlay(m,g,-5,5,2,3.6,7);inlay(m,g,-5,5,6.2,7.8,7)
    for(let i=0;i<4;i++){const a=(i-1.5)*2.55;W.box(m,g,a-.85,a+.85,0,.05,13.6,18,[.45,.33,.29]);W.figure(m,g,a,.25,13.9,2.8,PALE);W.wimperg(m,g,a,.8,17.4,19.6,PALE,{o:.3,t:.18,rose:false,bud:0});W.box(m,g,a-.85,a+.85,0,.05,20,23,[.55,.50,.44]);both(e=>W.pilaster(m,g,a+e*1.06,.13,13.4,23.2,PALE,.24))}
    // Two pairs of windows in each of two storeys, a large one of three lights above.
    for(const y of [24,38])both(e=>{const a=e*2.75,h=y===24?0:.6;W.box(m,g,a-1.35,a+1.35,-.02,.04,y+3,y+9,DARK);W.lancets(m,W.move(g,0,.08),a-1.55,a+.02,y+2,y+10,1,PALE);W.lancets(m,W.move(g,0,.08),a-.02,a+1.55,y+2,y+10,1,PALE);W.column(m.posts||m,...W.at2(g,a,.25),.14,y+3,y+7.6,PALE,8);W.wimperg(m,g,a,1.6,y+9,y+12.8+h,PALE,{o:.35,t:.24,bud:.12});both(k=>W.pilaster(m,g,a+k*1.85,.16,y+1,y+9.4,PALE,.35));inlay(m,g,a-1.5,a+1.5,y+.8,y+2.2,3,PINK)})
    W.box(m,g,-2.6,2.6,-.02,.04,57,70,DARK);for(const a of [-1.72,0,1.72])W.lancets(m,W.move(g,0,.08),a-1.02,a+1.02,55.2,70.8,1,PALE);for(const a of [-.86,.86])W.column(m.posts||m,...W.at2(g,a,.3),.15,57,66,PALE,8);W.wimperg(m,g,0,3,69.6,76.6,PALE,{o:.45,t:.34,bud:.2});both(k=>{W.pilaster(m,g,k*3.15,.22,54,70,PALE,.45);inlay(m,g,k*4.3-.8,k*4.3+.8,54,76,1)})
  }
  const C=[[-A-1.3,A+.55],[-A-.55,A+1.3],[A+.55,A+1.3],[A+1.3,A+.55],[A+1.3,-A-.55],[A+.55,-A-1.3],[-A-.55,-A-1.3],[-A-1.3,-A-.55],[-A-1.3,A+.55]];for(const y of ys.slice(1,5))for(const [e,d] of P){const c=W.move(T,e*A,d*A);W.spun(m,c.x,c.z,y-.5,[[1.5,0],[1.95,.25],[1.95,.7],[1.5,.8]],PALE,8)}gallery(m,T,C,79.6,1.5);W.cover(m,T,C,80.4,PALE);{const p=(a,b,y)=>W.put(T,a,b,y);for(let i=0;i<4;i++){const [u,v]=[P[i],P[(i+1)%4]];W.slope(m,[p(u[0]*6,u[1]*6,81),p(v[0]*6,v[1]*6,81),p(0,0,83.4)],TILE)}}W.box(m,T,-.1,.1,-.1,.1,83,94,DARK)
}
function baptistery(m){
  const B=W.move(f,...BAPT),{x,z}=B,r=15.6,S=2*r*Math.tan(Math.PI/8);W.compass(B,8,(u,i)=>{const g=W.look(u,r),c=S/3,door=i===0||i===4||i===6;W.storey(m,g,S+.02,0,23,INK);for(const y of [.8,1.8])stripe(m,g,S,y,.4);W.box(m,g,-S/2,S/2,0,.55,9.6,10.6,PALE);W.box(m,g,-S/2,S/2,0,.55,18.6,19.4,PALE);W.box(m,g,-S/2-.3,S/2+.3,0,1,22.6,23.4,PALE)
    for(let k=0;k<3;k++){const a=(k-1)*c;if(!(door&&k===1))inlay(m,g,a-c*.42,a+c*.42,2.6,9.2,2);const arch=W.range(9,j=>[a+c*.42*Math.cos(j/8*Math.PI),15+c*.42*Math.sin(j/8*Math.PI)]);for(let j=0;j<8;j++){const o=(q,d)=>W.put(g,a+(q[0]-a)*d,.28,15+(q[1]-15)*d);m.quad(o(arch[j],1),o(arch[j],1.14),o(arch[j+1],1.14),o(arch[j+1],1),j%2?GREEN:PALE)}inlay(m,g,a-c*.38,a+c*.38,11.2,14.8,2);W.storey(m,W.move(g,a,.06),2.4,12,16.4,PALE,{w:.55,foot:12.6,head:15.4,arch:true,frame:.16,deep:.04,pane:DARK,sill:false});inlay(m,g,a-c*.42,a+c*.42,20,22.2,3)}for(const a of [-1.5,-.5,.5,1.5])W.pilaster(m,g,Math.max(-S/2+.5,Math.min(S/2-.5,a*c)),.4,2.4,9.8,GREEN,.4);for(const a of [-.5,.5])W.pilaster(m,g,a*c,.3,10.6,18.8,GREEN,.35)
    if(door){W.box(m,g,-1.9,1.9,0,.5,.3,7.6,PALE);W.box(m,g,-1.4,1.4,0,.56,.3,6.4,i===6?[.78,.62,.30]:[.42,.36,.24]);for(let y=0;y<5;y++)both(e=>W.box(m.posts||m,g,e*.7-.52,e*.7+.52,.5,.64,.6+y*1.15,1.55+y*1.15,i===6?[.86,.70,.36]:[.50,.43,.28]));for(const a of [-1.3,0,1.3])W.figure(m,g,a,.6,7.8,2.2,PALE)}})
  W.compass(B,8,u=>{const g=W.look(u,r/Math.cos(Math.PI/8)-.35);W.box(m,g,-.9,.9,-.6,.5,0,22.8,PALE);for(let y=1;y<22;y+=1.6)W.box(m,g,-.92,.92,-.6,.53,y,y+.6,GREEN)},Math.PI/8);W.spire(m,B,[[17.4,23.2],[1.9,32]],[.80,.78,.72],{kind:0});W.compass(B,8,u=>W.rib(m,u,0,[[17.4,23.2],[1.9,32]],.2,PALE,.2),Math.PI/8);W.lantern(m,B,31.6,1.2,6,PALE,PALE,{scrolls:false});W.spun(m,x,z,37.4,[[.1,0],[.45,.4],[.1,.9]],'gilt',10)
}
export function church(k){
  carve(k,m=>{dome(m);arms(m);nave(m);front(m);campanile(m);baptistery(m)},{frame:back,wall:PLAIN,parts:[
    [(a,b)=>b>FRONT+22,['Baptistery','Baptisterium'],['Older than the cathedral. The golden east door is the one that Michelangelo called the Gate of Paradise, a work of Lorenzo Ghiberti.','Älter als der Dom. Die goldene Osttür nannte Michelangelo die Pforte des Paradieses; sie ist ein Werk von Lorenzo Ghiberti.']],
    [(a,b)=>a>26.5&&b>90,['Giotto’s bell tower','Campanile Giottos'],['Designed by Giotto, who died in 1337 when only the lowest storey stood. It is 84.7 metres high.','Entworfen von Giotto, der 1337 starb, als nur das unterste Geschoss stand. Der Turm ist 84,7 Meter hoch.']],
    [(a,b)=>b>FRONT-5.2,['West front','Westfassade'],['The medieval front was never finished. This one is from the 19th century and uses the same white, green and rose marble.','Die mittelalterliche Fassade wurde nie fertig. Diese hier stammt aus dem 19. Jahrhundert und verwendet denselben weißen, grünen und rosa Marmor.']],
    [(a,b,y)=>Math.hypot(a,b)<29.6&&y>38.8&&b<FRONT,['Brunelleschi’s dome','Kuppel Brunelleschis'],['Two shells of brick, built without a scaffold from the ground. The bricks lie in a herringbone pattern, so that each ring held itself while the mortar was still wet.','Zwei Schalen aus Ziegeln, gebaut ohne Gerüst vom Boden aus. Die Ziegel liegen im Fischgrätmuster, sodass jeder Ring sich selbst hielt, während der Mörtel noch feucht war.']],
    [(a,b)=>b>24,['Nave','Langhaus'],['Four very wide bays. The main body was finished in 1367.','Vier sehr weite Joche. Das Langhaus war 1367 fertig.']],
    [()=>true,['Choir and side arms','Chor und Seitenarme'],['Three arms with half domes lean against the great dome. Together with the nave they form the shape of a flower; the name of the church means Saint Mary of the Flower.','Drei Arme mit Halbkuppeln lehnen sich an die große Kuppel. Der Name der Kirche bedeutet Heilige Maria von der Blume.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-24,114],[24,114],[24,109],[44,109],[44,91],[24,91],[24,26],[40,22],[51,10],[51,-10],[40,-21],[24,-27],[21,-40],[9,-50],[-9,-50],[-21,-40],[-24,-27],[-40,-21],[-51,-10],[-51,10],[-40,22],[-24,26]],W.range(8,i=>[BAPT[0]+19*Math.cos(i/8*W.tau+.39),BAPT[1]+19*Math.sin(i/8*W.tau+.39)])].map(ground)
const PLACE=ground([[-34,178],[30,178],[44,140],[52,112],[52,40],[60,12],[58,-24],[30,-52],[0,-62],[-30,-52],[-58,-24],[-58,20],[-34,40],[-34,112]]),[FX,FZ]=D(4,128)
export const castle=inTown({
  id:'florencecathedral',name:['Florence Cathedral','Dom von Florenz'],place:['Florence, Italy','Florenz, Italien'],spot:[11.256955,43.773121],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#9b958a']],folk:[[FX,FZ,18,30]],houses:{walls:['#d9c79f','#cfb98c','#e0d3b4','#c9a878','#d6bd92'],flat:[['#a4583f',3],['#94523d',3]]},reach:150,sun:[238,40],
  stages:[[2026,['Today','Heute'],['The cathedral with Giotto’s bell tower and the baptistery, among the houses of today.','Der Dom mit Giottos Glockenturm und dem Baptisterium, zwischen den Häusern von heute.']]],
  home:[[0,34,0],225,22,310],mini:{view:[[0,32,0],228,20,305]},
  sights:[
    [['West front','Westfassade'],[D(4,104)[0],27,D(4,104)[1]],300,13,100],
    [['Dome','Kuppel'],[0,66,0],140,8,130],
    [['Choir from the east','Chor von Osten'],[0,34,0],60,16,175],
    [['Bell tower','Glockenturm'],[D(35,100)[0],44,D(35,100)[1]],250,8,105],
    [['In the city','In der Stadt'],[0,24,0],330,34,360]],
  story:[
    ['Arnolfo di Cambio designed a cathedral larger than those of Pisa and Siena. It took the place of the old church of Santa Reparata. In 1367 its main body stood, but nobody knew how to close the opening above the choir.','Arnolfo di Cambio entwarf einen Dom, der größer sein sollte als die von Pisa und Siena. Er ersetzte die alte Kirche Santa Reparata. 1367 stand das Langhaus, doch niemand wusste, wie man die Öffnung über dem Chor schließen sollte.'],
    ['Filippo Brunelleschi, a goldsmith, found the answer. Work on his dome began in 1420 and ended in 1436. It is said to be the largest dome of brick ever built.','Der Goldschmied Filippo Brunelleschi fand die Lösung. Der Bau seiner Kuppel begann 1420 und endete 1436. Sie gilt als die größte Kuppel, die je aus Ziegeln gebaut wurde.'],
    ['The front stayed bare for centuries and was only finished in the 19th century. The church is 153 metres long and about 114 metres high.','Die Front blieb jahrhundertelang kahl und wurde erst im 19. Jahrhundert vollendet. Die Kirche ist 153 Meter lang und etwa 114 Meter hoch.']],
  themes:[['5',['Renaissance','Renaissance']],['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[['EBSCO Research Starters: Florence Cathedral','https://ebsco.com/research-starters/history/florence-cathedral'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['Cathedral, bell tower and baptistery are drawn by hand after photographs. Outlines and main heights follow OpenStreetMap; heights in between come by scale from photographs. The inlaid marble, ornament and figures are simplified and drawn freely. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Dom, Glockenturm und Baptisterium sind von Hand nach Fotografien gezeichnet. Umrisse und Haupthöhen folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien geschätzt. Die Marmoreinlagen, der Schmuck und die Figuren sind vereinfacht und frei gezeichnet. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
