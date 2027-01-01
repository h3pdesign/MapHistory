import town from './towns/westminster.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'
import {body,plain,pointed,portal,radial,roseWall} from './gothicBody.js'

// Westminster Abbey, drawn after photographs; outline, piers, towers and main heights come from OpenStreetMap. b runs to the west front, a to the south.
const {f,D,back}=axis(185.2),INK=[.78,.75,.67],PALE=[.84,.81,.73],LEAD=[.56,.59,.60],HONEY=[.79,.69,.53],CREAM=[.85,.77,.63],PANE=[.17,.19,.22],both=draw=>{draw(-1);draw(1)},{put}=W
const O={ink:INK,pale:PALE,roof:LEAD,aisle:LEAD,h:6.65,A:13.1,low:[4.6,14.4,21.6,17.6,1.25],high:[23.6,24.8,32.6,34],ridge:43,arches:[[31.4,26.6,.9],[25.6,22.6,.8]],pier:{out:2.7,w:1.5,inner:-.9,steps:[[6,1.1],[14,1],[21,.8]],top:28,shoulder:30.5,tip:36.5,figure:21.4},
  runs:[{b0:2.2,b1:59.7,n:10,skip:[0,10]},{b0:-34.2,b1:-24.7,n:2,skip:[0]}],roofs:[[-34.2,62]],
  apse:{b:-34.2,R:13.1,n:5,piers:[-36,-72,-108,-144],chapels:[-14,-54,-126,-166].map(d=>[d,15.4,5,19.5,2.6,5,[5,13.6]])}}
/** A window of upright bars: cols lights in rows, its head pointed (arch: height of the head) or straight. */
function grid(m,g,a,r,y0,y1,cols,rows,ink,arch=0){
  const L=arch?pointed(r,y0,y1,5):[[-r,y0],[-r,y1],[r,y1],[r,y0]],p=m.posts||m,q=(x,y,o=.02)=>put(g,a+x,o,y),top=x=>{for(let i=1;i<L.length;i++)if(L[i][0]>L[i-1][0]&&x>=L[i-1][0]&&x<=L[i][0])return L[i-1][1]+(L[i][1]-L[i-1][1])*(x-L[i-1][0])/(L[i][0]-L[i-1][0]);return y1}
  for(let i=1;i<L.length-2;i++)m.tri(q(...L[0]),q(...L.at(-1)),q(...L[i]),PANE),m.tri(q(...L.at(-1)),q(...L[i+1]),q(...L[i]),PANE)
  for(let i=1;i<L.length;i++)W.limb(p,q(...L[i-1],.1),q(...L[i],.1),.17,.17,ink,4)
  for(let i=1;i<cols;i++){const x=-r+2*r*i/cols;W.box(p,g,a+x-.07,a+x+.07,0,.14,y0,top(x),ink)}
  for(let i=1;i<=rows;i++){const y=y0+(y1-y0)*i/(rows+1);if(y<(arch?y1-r*1.7:y1))W.box(p,g,a-r,a+r,0,.12,y-.07,y+.07,ink)}
}
/** Battlements with a point on each, along a wall. */
const teeth=(m,g,l,y,ink,gap=1.6)=>{W.box(m,g,-l/2,l/2,-.4,.1,y,y+.7,ink);const n=Math.max(1,Math.round(l/gap));for(let i=0;i<n;i++)W.box(m.posts||m,g,-l/2+l*(i+.22)/n,-l/2+l*(i+.78)/n,-.4,.1,y+.7,y+1.4,ink)}
const panels=(m,g,a0,a1,y0,y1,n,ink)=>{const p=m.posts||m;W.box(p,g,a0,a1,0,.14,y0,y0+.18,ink);W.box(p,g,a0,a1,0,.14,y1-.18,y1,ink);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;W.box(p,g,a-.07,a+.07,0,.12,y0,y1,ink)}}
function west(m){
  both(s=>{const T=W.move(f,s*10.05,65.2),r=5;for(const u of W.four(T)){const g=W.look(u,r);W.root(m,g,2*r,0,INK);plain(m,g,-r,r,0,62,INK)
      // Stages of the tower: windows, the clock in a ring, the belfry, and Hawksmoor's heavy cornices.
      grid(m,g,0,1.35,7.4,14.2,3,1,PALE,1);W.wimperg(m,g,0,1.9,12.6,18,PALE,{rose:false});panels(m,g,-3.4,3.4,18.6,22.4,8,PALE);grid(m,g,0,1.7,25.4,33.4,4,1,PALE,1)
      for(const [y,k] of [[17.6,.6],[23.6,.6],[35.6,.9],[44.4,.9],[60.4,1]])W.mould(m,g,[[-r,0],[r,0]],y,W.scaled(W.CORNICE,k),PALE);panels(m,g,-3.4,3.4,36.8,38.4,8,PALE)
      if(s<0)W.clock(m,W.move(g,0,.2),0,41.4,1.9,[.20,.24,.34]);else W.oculus(m,g,0,41.4,1.7,1.7,PALE);both(e=>W.buds(m,put(g,e*2.6,.2,39.2),put(g,0,.2,44.4),4,.16,PALE))
      W.lancets(m,W.move(g,0,.04),-1.9,1.9,46.4,57.6,1,INK,true);W.wimperg(m,g,0,2.1,55.4,60.2,PALE,{rose:false});teeth(m,g,2*r,61.8,PALE,1.5)
      both(e=>W.support(m,g,e*(r-.75),1.5,[[10,1.7],[23,1.4],[36,1.1],[44,.8],[61,.55]],-5,INK))}
    W.cover(m,T,W.block(-r,r,-r,r).concat([[-r,-r]]),61.6,LEAD);both(i=>both(j=>{const c=W.move(T,i*4.9,j*4.9);W.spun(m,c.x,c.z,60.6,[[1.05,0],[1.05,2.6],[1.25,2.9],[.8,3.2]],PALE,8);W.pinnacle(m,c,0,0,.62,63.6,65,68.8,PALE)}));W.four(T).forEach(u=>W.pinnacle(m,W.look(u,r),0,-.2,.3,62.4,63.6,65.8,PALE))})
  const g=W.move(f,0,68.4);plain(m,g,-5.1,5.1,0,38,INK);W.root(m,g,10.2,0,INK);grid(m,g,0,3.9,13.4,32,7,3,PALE,1);panels(m,g,-4.9,4.9,9.6,12.8,11,PALE);for(let i=0;i<10;i++)W.figure(m,g,-4.5+i,.3,9.9,2.2,PALE);for(const y of [12.9,33.6,37])W.mould(m,g,[[-5.1,0],[5.1,0]],y,W.scaled(W.CORNICE,.6),PALE);panels(m,g,-4.9,4.9,34.6,37,9,PALE);teeth(m,g,10.2,38,PALE)
  W.gableWall(m,W.move(g,0,-2),[[-5,36],[5,36],[0,43.6]],INK,1,.3,PALE);both(s=>W.buds(m,put(g,s*5,-1.9,36),put(g,0,-1.9,43.6),6,.2,PALE));W.cross(m,W.move(g,0,-2.4),43.4,1.9,PALE)
  // The low porch with its battlements, and the door of the west front inside it.
  const P=W.move(g,0,0);portal(m,P,0,{w:1.5,door:4.2,arch:6.2,depth:2.6,n:3,side:5.1,top:()=>8.4,ink:INK,trim:PALE,roof:LEAD,figures:0});teeth(m,W.move(P,0,2.6),10.2,8.2,PALE,1.3);both(s=>{for(const [y,a] of [[2.4,3.7],[5.2,3.7]])W.figure(m,W.move(P,0,2.6),s*a,.35,y,2,PALE)})
  for(let i=0;i<3;i++)W.box(m,g,-5.6-i*.3,5.6+i*.3,0,3.6+i*.4,-.45+(2-i)*.15,(2-i)*.15,PALE)
}
function transept(m,s){
  const T=radial(f,0,-10.75,s>0?0:180),out=29.9
  // Seen along its own axis: q grows outwards, its aisles lie on both sides.
  const Q={...T,ux:T.uz,uz:-T.ux};body(m,Q,{...O,A:13.9,apse:null,runs:[{b0:13.1,b1:out,n:3,skip:[0,3],sides:s>0?[1]:[-1,1]},...(s>0?[{b0:13.1,b1:out,n:3,skip:[0,1,2,3],sides:[-1],low:[9,14.4,21.6,17.6,1.25]}]:[])],roofs:[[0,out-.6]]})
  const g=W.move(Q,0,out);W.root(m,g,28,0,INK);both(e=>{const [x0,x1]=e>0?[6.65,13.9]:[-13.9,-6.65];plain(m,g,x0,x1,0,11.6,INK);W.lancets(m,g,x0+.6,x1-.6,11.6,19.4,2,INK);plain(m,g,x0,x0+.6,11.6,19.4,INK);plain(m,g,x1-.6,x1,11.6,19.4,INK);plain(m,g,x0,x1,19.4,23,INK);W.railing(m,g,7,23,PALE,{gap:2.4,high:1.2,a:e*10.3})
    for(const [a,y,tip] of [[7.3,35,45.6],[14.1,26.4,37]]){W.support(m,g,e*a,1.9,[[9,2.5],[18,2],[y-4,1.4]],-5,INK);W.box(m,g,e*a-.95,e*a+.95,-1.4,1.3,a<9?20:0,y,INK);W.spun(m,...W.at2(g,e*a,0),0,[[1.15,y],[1.15,y+3],[1.4,y+3.3],[1,y+3.5],[.06,tip]],PALE,8);W.figure(m,g,e*a,1.9,18.2,2.2,PALE)}
    W.flyer(m,g,[e*7.3,0,32.4],[e*13.6,0,26],1,INK,1)})
  plain(m,g,-6.65,6.65,0,13,INK);W.lancets(m,g,-5.6,5.6,13,19.4,3,INK);both(e=>plain(m,g,e<0?-6.65:5.6,e<0?-5.6:6.65,13,19.4,INK));panels(m,g,-6.4,6.4,20,22.8,12,PALE);plain(m,g,-6.65,6.65,19.4,23,INK);roseWall(m,g,-6.65,6.65,23,34.4,0,28.7,5,INK,PALE);for(const y of [19.3,22.8,33.6])W.mould(m,g,[[-6.65,0],[6.65,0]],y,W.scaled(W.STRING,.7),PALE)
  W.gableWall(m,W.move(g,0,-.5),[[-6.6,34.4],[6.6,34.4],[0,44]],INK,1,.3,PALE);both(e=>W.buds(m,put(g,e*6.6,-.4,34.4),put(g,0,-.4,44),8,.2,PALE));W.cross(m,W.move(g,0,-.9),43.8,1.8,PALE);W.oculus(m,W.move(g,0,-.5),0,37.8,1.5,1.5,PALE);both(e=>W.oculus(m,W.move(g,0,-.5),e*3,36,.7,.7,PALE))
  if(s<0){portal(m,g,0,{w:2.1,door:5,arch:9.6,depth:4.2,n:6,step:.55,side:6.3,top:x=>17.4-1.2*Math.abs(x),ink:INK,trim:PALE,roof:LEAD,gable:true,figures:2.3});both(e=>portal(m,g,e*10.6,{w:1.1,door:3.8,arch:5.9,depth:3.6,n:4,step:.4,side:3.2,top:x=>10.6-.85*Math.abs(x),ink:INK,trim:PALE,roof:LEAD,gable:true,figures:0}))}
  else portal(m,g,-10.3,{w:.9,door:3.2,arch:4.6,depth:1,n:3,step:.25,side:2.4,top:x=>7.4-.9*Math.abs(x),ink:INK,trim:PALE,roof:LEAD,gable:true,figures:0})
}
/** Henry VII's chapel: eight-sided turrets with onion caps, windows like lanterns between them, pierced half arches. */
function lady(m){
  const L=W.arc(0,-75.8,11.6,0,-180,5),N=[[11.6,-53.5],[11.6,-61],[11.6,-68.4],...L,[-11.6,-68.4],[-11.6,-61],[-11.6,-53.5]],I=[[6.2,-53.5],[6.2,-61],[6.2,-68.4],...W.arc(0,-75.8,6.2,0,-180,5),[-6.2,-68.4],[-6.2,-61],[-6.2,-53.5]],P=(a,b,y)=>put(f,a,b,y)
  W.around(f,N,(g,l)=>{W.root(m,g,l,0,HONEY);plain(m,g,-l/2,l/2,0,13,HONEY);panels(m,g,-l/2+1,l/2-1,.8,3.2,Math.round(l/.8),CREAM);const w=l/2-1.25;W.box(m,g,-w,w,0,.75,0,11.8,HONEY);grid(m,W.move(g,0,.76),0,w-.25,3.7,11,6,3,CREAM);W.mould(m,W.move(g,0,.75),[[-w,0],[w,0]],11.4,W.scaled(W.STRING,.6),CREAM);teeth(m,g,l,13,CREAM,1.2)})
  W.around(f,I,(g,l)=>{plain(m,g,-l/2,l/2,12,26.4,HONEY);grid(m,g,0,l/2-.75,15,23.2,4,1,CREAM,1);panels(m,g,-l/2+.3,l/2-.3,23.8,25.8,Math.round(l/.7),CREAM);W.mould(m,g,[[-l/2,0],[l/2,0]],25.9,W.scaled(W.CORNICE,.5),CREAM);W.railing(m,g,l,26.4,CREAM,{gap:3,high:1.7})})
  N.forEach(([a,b],i)=>{if(i)W.slope(m,[P(...N[i-1],13.1),P(a,b,13.1),P(...I[i],14),P(...I[i-1],14)],LEAD,0);const [c,d]=I[i],l=Math.hypot(a-c,b-d),t=Math.atan2(b-d,a-c)*180/Math.PI,r=radial(f,c,d,t)
    W.spun(m,...W.at2(f,a,b),0,[[1.5,-5],[1.5,2],[1.25,2.3],[1.25,12.6],[1.45,13],[1.15,13.4],[1.15,18.6],[1.4,19]],HONEY,8);W.spun(m,...W.at2(f,a,b),19,[[1.3,0],[1.38,.9],[1.05,2],[.5,3],[.22,4.2],[.08,5]],CREAM,8);W.spun(m,...W.at2(f,a,b),23.8,[[.05,0],[.22,.3],[.05,.7]],'gilt',6);for(let k=0;k<8;k++){const e=(k+.5)*Math.PI/4;W.figure(m,W.move(f,a,b),1.24*Math.cos(e),1.24*Math.sin(e),14.4,1.9,CREAM)}
    W.flyer(m,r,[0,0,22.4],[l-.6,0,17.6],.7,CREAM,1.5);W.pinnacle(m,W.move(f,c,d),0,0,.45,25,28.6,32.4,CREAM)})
  for(let i=1;i<I.length;i++)m.tri(P(...I[i-1],26.5),P(...I[i],26.5),P(0,Math.max(-75.8,Math.min(-61,(I[i][1]+I[i-1][1])/2)),28.6),LEAD);for(const [b0,b1] of [[-53.5,-57.25],[-57.25,-64.7],[-64.7,-75.8]])both(s=>{const b=b0===-57.25?-61:b1===-75.8?-68.4:-53.5,t=[P(0,b0<-57?b0:-57.25,28.6),P(0,b1,28.6),P(s*6.2,b,26.5)];m.tri(...(s>0?t:[t[1],t[0],t[2]]),LEAD)})
  W.cover(m,f,[[-6.3,-53.5],[6.3,-53.5],[6.3,-46],[-6.3,-46],[-6.3,-53.5]].reverse(),15.5,LEAD);both(s=>W.around(f,s>0?[[6.3,-45],[6.3,-53.5]]:[[-6.3,-53.5],[-6.3,-45]],(g,l)=>{plain(m,g,-l/2,l/2,-4,15.5,INK);grid(m,g,0,1.5,5,12,3,1,PALE,1)}))
}
function chapterHouse(m){
  const C=W.move(f,40.4,-32);W.compass(C,8,u=>{const g=W.look(u,8.9),l=2*8.9*Math.tan(Math.PI/8);W.root(m,g,l,0,INK);plain(m,g,-l/2,l/2,0,20,INK);grid(m,g,0,l/2-.85,7,18.2,4,1,PALE,1);panels(m,g,-l/2+.7,l/2-.7,1.5,5.6,6,PALE);W.mould(m,g,[[-l/2,0],[l/2,0]],19.2,W.scaled(W.CORNICE,.6),PALE);W.railing(m,g,l,20,PALE,{gap:2.5,high:1.3})},0)
  W.compass(C,8,u=>{const g=W.look(u,9.7);W.support(m,g,0,1.5,[[7,1.8],[15,1.3],[19,.8]],-5,INK);W.pinnacle(m,g,0,.1,.55,19,22.4,26.6,PALE)},Math.PI/8);W.spun(m,C.x,C.z,0,[[9.3,20.2],[.15,36.6]],LEAD,8);W.cross(m,C,36.4,1.7);both(s=>{const r=radial(f,40.4,-32,s>0?-22.5:-67.5);W.flyer(m,r,[9.7,0,17],[15.5,0,9],1,INK,1.2);W.box(m,r,15,17,-.8,.8,-4,10,INK)})
}
function cloister(m){
  const wing=(a0,a1,b0,b1,y)=>{W.around(f,[[a0,b0],[a0,b1],[a1,b1],[a1,b0],[a0,b0]].reverse(),(g,l)=>{W.root(m,g,l,0,INK);plain(m,g,-l/2,l/2,0,y,INK);if(l>9){const n=Math.round(l/5);for(let i=0;i<n;i++)grid(m,g,-l/2+l*(i+.5)/n,1.7,1.5,y-1.2,4,0,PALE,1);for(let i=1;i<n;i++)W.support(m,g,-l/2+l*i/n,.7,[[y*.5,.9],[y-1,.6]],-4,INK)}W.railing(m,g,l,y,PALE,{gap:5,high:1})});W.cover(m,f,[[a0,b0],[a1,b0],[a1,b1],[a0,b1],[a0,b0]],y+.1,LEAD)}
  wing(13.2,17.6,4,47,7);wing(44,48.4,4,47,7);wing(17.6,44,4,8.4,7);wing(17.6,44,42.6,47,7)
}
/** St Margaret's: the small church of the House of Commons beside the abbey. */
function margaret(m){
  const M=radial(f,-57.3,-47,-6),b=20.6,h=4.1,A=10.4,Y=(a,c,y)=>put(M,a,c,y);both(s=>{W.around(M,s<0?[[-A,-b],[-A,b]]:[[A,b],[A,-b]],(g,l)=>{W.root(m,g,l,0,PALE);plain(m,g,-l/2,l/2,0,9.4,PALE);for(let i=0;i<8;i++){const a=-l/2+l*(i+.5)/8;grid(m,g,a,1.5,2.8,7.6,3,0,PALE,1);if(i)W.support(m,g,-l/2+l*i/8,.8,[[4,1],[8.4,.7]],-4,PALE)}teeth(m,g,l,9.4,PALE)});W.slope(m,[Y(s*A,-b,9.5),Y(s*A,b,9.5),Y(s*h,b,10.4),Y(s*h,-b,10.4)],LEAD,0);W.around(M,s<0?[[-h,-b],[-h,b]]:[[h,b],[h,-b]],(g,l)=>{plain(m,g,-l/2,l/2,10,15,PALE);for(let i=0;i<8;i++)grid(m,g,-l/2+l*(i+.5)/8,1.4,11.4,14.2,3,0,PALE,1);teeth(m,g,l,15,PALE)})});W.ridged(m,M,h,-b,b,15.1,16.2,LEAD,{kind:0,wall:PALE,over:.1})
  both(e=>{W.around(M,e>0?[[-A,b],[A,b]]:[[A,-b],[-A,-b]],(g,l)=>{W.root(m,g,l,0,PALE);plain(m,g,-l/2,l/2,0,9.4,PALE);plain(m,g,-h,h,9.4,15,PALE);grid(m,g,0,2.9,4,13.4,5,1,PALE,1);both(s=>grid(m,g,s*7.2,1.6,3,8,3,0,PALE,1));teeth(m,g,l,9.4,PALE)})})
  const T=W.move(M,-15,23.2-3.6),r=4.1;for(const u of W.four(T)){const g=W.look(u,r);W.root(m,g,2*r,0,PALE);plain(m,g,-r,r,0,26.6,PALE);grid(m,g,0,1.4,20,25,2,0,PALE,1);W.clock(m,W.move(g,0,.1),0,16.6,1.3,[.25,.30,.42]);for(const y of [9,14,18.6,25.6])W.mould(m,g,[[-r,0],[r,0]],y,W.scaled(W.STRING,.8),PALE);both(e=>W.support(m,g,e*(r-.6),1.2,[[9,1.2],[18.6,.9],[25,.6]],-4,PALE));teeth(m,g,2*r,26.6,PALE)}W.cover(m,T,W.block(-r,r,-r,r).concat([[-r,-r]]),26.7,LEAD);both(i=>both(j=>W.pinnacle(m,T,i*3.9,j*3.9,.5,26,28.6,32,PALE)))
}
/** The towers of the Houses of Parliament behind the abbey, drawn plainly: they are neighbours, not the subject. */
function parliament(m){
  const V=W.move(f,106.9,-156.6),E=W.move(f,-161.2,-187),C=W.move(f,-14.6,-190)
  for(const u of W.four(V)){const g=W.look(u,10.2);plain(m,g,-10.2,10.2,-5,84,HONEY);both(s=>grid(m,g,s*3.4,2.1,22,40,3,2,CREAM,1));both(s=>grid(m,g,s*3.4,2.1,46,74,3,4,CREAM,1));for(const y of [18,43,77,82])W.mould(m,g,[[-10.2,0],[10.2,0]],y,W.scaled(W.CORNICE,1),CREAM);grid(m,g,0,3.6,-1,14,2,0,CREAM,1);teeth(m,g,20.4,84,CREAM,2.5)}
  W.cover(m,V,W.block(-10,10,-10,10).concat([[-10,-10]]),84,LEAD);both(i=>both(j=>{const c=W.at2(V,i*9.9,j*9.9);W.spun(m,...c,-5,[[2.3,0],[2.3,92],[2.7,92.6],[2.7,93.4],[2,94],[2,97],[1.3,99.6],[.1,103]],CREAM,8)}));W.spun(m,V.x,V.z,84,[[.3,0],[.12,32]],LEAD,6)
  for(const u of W.four(E)){const g=W.look(u,6.1);plain(m,g,-6.1,6.1,-5,51,HONEY);panels(m,g,-4.9,4.9,2,49,7,CREAM);for(const y of [12,24,36,48])W.mould(m,g,[[-6.1,0],[6.1,0]],y,W.scaled(W.STRING,1.2),CREAM);both(s=>W.support(m,g,s*5.5,1.2,[[50,.4]],-5,HONEY));const c=W.look(u,6.8);plain(m,c,-6.8,6.8,50.6,60.6,CREAM);W.clock(m,W.move(c,0,.1),0,55.4,3.5,[.94,.93,.88],[.16,.20,.34]);for(const y of [50.6,60])W.mould(m,c,[[-6.8,0],[6.8,0]],y,W.scaled(W.CORNICE,1),'gilt');plain(m,g,-6.1,6.1,60.6,66,CREAM);W.lancets(m,W.move(g,0,.04),-5.2,5.2,61.2,65.4,5,CREAM,true)
    const q=(w,y)=>[put(u,w,-w,y),put(u,w,w,y)],[a,b]=q(6.5,66),[d,e]=q(3.7,76),[h,i]=q(3.3,81),[j,k]=q(.25,94);W.slope(m,[a,b,e,d],[.36,.38,.40],0);m.quad(d,e,i,h,'gilt');W.slope(m,[h,i,k,j],[.36,.38,.40],0)}W.spun(m,E.x,E.z,93,[[.3,0],[.5,.8],[.1,1.6],[.05,3.3]],'gilt',6);both(i=>both(j=>W.pinnacle(m,E,i*6.5,j*6.5,.5,60.6,63,68,CREAM)));W.cover(m,E,W.block(-6.8,6.8,-6.8,6.8).concat([[-6.8,-6.8]]),50.7,HONEY)
  W.compass(C,8,u=>{const g=W.look(u,8.6),l=7.1;plain(m,g,-l/2,l/2,0,49,HONEY);grid(m,g,0,2.2,30,46,3,1,CREAM,1)},0);W.compass(C,8,u=>W.pinnacle(m,u,9,0,.7,46,51,58,CREAM),Math.PI/8);W.spun(m,C.x,C.z,0,[[9.2,49],[5,55],[4.4,62],[3,66],[.15,91]],CREAM,8)
}
function abbey(m){
  both(s=>{for(const [b0,b1] of [[-4.1,2.2],[-24.7,-17.4]])W.around(f,s<0?[[-O.h,b0],[-O.h,b1]]:[[O.h,b1],[O.h,b0]],(g,l)=>{plain(m,g,-l/2,l/2,20,24.8,INK);W.lancets(m,g,-l/2,l/2,24.8,32.6,1,INK);plain(m,g,-l/2,l/2,32.6,34,INK);W.railing(m,g,l,34,PALE,{gap:6,high:1.3})})})
  body(m,f,O);west(m);both(s=>transept(m,s));lady(m);chapterHouse(m);cloister(m);margaret(m)
  const C=W.move(f,0,-10.75);for(const u of W.four(C)){const g=W.look(u,6.9);plain(m,g,-6.9,6.9,33,47,INK);W.lancets(m,W.move(g,0,.04),-5.4,5.4,43,46.2,4,INK);W.mould(m,g,[[-6.9,0],[6.9,0]],46.2,W.scaled(W.CORNICE,.6),PALE);W.railing(m,g,13.8,47,PALE,{gap:3.4,high:1.2})}const p=(i,j)=>put(C,i*6.9,j*6.9,47.1),K=[[-1,-1],[1,-1],[1,1],[-1,1]];K.forEach((u,i)=>W.slope(m,[p(...u),p(...K[(i+1)%4]),put(C,0,0,51.5)],LEAD,0));both(i=>both(j=>W.pinnacle(m,C,i*6.7,j*6.7,.5,46,49,52.6,PALE)))
}
export function church(k){
  // Loose, so that the small picture of the abbey leaves the neighbours out.
  k.using({loose:true},()=>carve(k,parliament,{frame:back,wall:PLAIN}))
  carve(k,abbey,{frame:back,wall:PLAIN,parts:[
    [(a,b)=>a<-44,['St Margaret’s Church','St.-Margaret-Kirche'],['The parish church beside the abbey, used by the House of Commons since 1614.','Die Pfarrkirche neben der Abtei, seit 1614 Kirche des Unterhauses.']],
    [(a,b)=>a>30.9&&b<-18,['Chapter house','Kapitelhaus'],['Eight walls of glass around one slender pillar. The monks met here each day, and in the 14th century a few times the House of Commons.','Acht Wände aus Glas um einen schlanken Pfeiler. Hier trafen sich täglich die Mönche und im 14. Jahrhundert einige Male das Unterhaus.']],
    [(a,b)=>a>15.6&&b>3.5&&b<50,['Cloister','Kreuzgang'],['Four covered walks where the monks read, wrote and walked.','Vier gedeckte Gänge, in denen die Mönche lasen, schrieben und gingen.']],
    [(a,b)=>b<-51,['Henry VII’s Lady Chapel','Marienkapelle Heinrichs VII.'],['Begun in 1503. Its stone ceiling hangs like lace. Elizabeth I and Mary I share one tomb here.','1503 begonnen. Ihre Steindecke hängt wie Spitze herab. Elisabeth I. und Maria I. teilen sich hier ein Grab.']],
    [(a,b,y)=>b>59.8&&Math.abs(a)>4.9,['West towers','Westtürme'],['The youngest part of the church, finished in 1745 to a design by Nicholas Hawksmoor.','Der jüngste Teil der Kirche, 1745 nach einem Entwurf von Nicholas Hawksmoor vollendet.']],
    [(a,b)=>b>59.8,['West front','Westfront'],['Kings and queens enter here on the day of their coronation.','Hier treten Könige und Königinnen am Tag ihrer Krönung ein.']],
    [(a,b,y)=>Math.abs(a)<7.4&&b>-18&&b<-3.4&&y>42.9,['Crossing','Vierung'],['A great tower was planned here but never built.','Hier war ein großer Turm geplant, der nie gebaut wurde.']],
    [(a,b)=>a<-13&&b<4,['North front','Nordfront'],['Its upper part with the rose window was renewed in the late 19th century.','Ihr oberer Teil mit der Fensterrose wurde im späten 19. Jahrhundert erneuert.']],
    [(a,b)=>a>13&&b<4,['South transept','Südquerhaus'],['Inside is Poets’ Corner, with the grave of Geoffrey Chaucer.','Innen liegt die Ecke der Dichter mit dem Grab von Geoffrey Chaucer.']],
    [(a,b)=>b<-24.6,['East end','Chor'],['A ring of chapels after French models. In the middle stands the shrine of Edward the Confessor.','Ein Kapellenkranz nach französischem Vorbild. In der Mitte steht der Schrein Eduards des Bekenners.']],
    [()=>true,['Nave','Langhaus'],['The highest Gothic vault in England, 31 metres. The work took more than a century and kept to the old pattern.','Das höchste gotische Gewölbe Englands, 31 Meter. Der Bau dauerte über hundert Jahre und blieb beim alten Muster.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-18,74],[18,74],[18,49],[50,49],[50,-44],[32,-44],[18,-44],[15,-88],[-15,-88],[-22,-46],[-36,-28],[-36,6],[-18,10]],[[-46,-24],[-78,-22],[-80,-34],[-74,-70],[-52,-72]]].map(ground),PLACE=ground([[-18,62],[-20,92],[-6,104],[16,92],[18,62]]),[FX,FZ]=D(-4,88)
export const castle=inTown({
  id:'westminster',name:['Westminster Abbey','Westminster Abbey'],place:['London, England','London, England'],spot:[-0.127476,51.49941],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#b3aea2']],folk:[[FX,FZ,18,18]],reach:130,sun:[215,38],
  stages:[[2026,['Today','Heute'],['The coronation church of England, with the western towers of 1745.','Die Krönungskirche Englands mit den Westtürmen von 1745.']]],
  home:[[0,28,0],300,16,255],mini:{view:[[0,28,0],300,16,230]},
  sights:[
    [['West front','Westfront'],[D(0,66)[0],31,D(0,66)[1]],275,7,112],
    [['North front','Nordfront'],[D(-28,-10.7)[0],22,D(-28,-10.7)[1]],5,8,82],
    [['Henry VII’s Lady Chapel','Marienkapelle Heinrichs VII.'],[D(0,-70)[0],15,D(0,-70)[1]],65,12,82],
    [['Chapter house and cloister','Kapitelhaus und Kreuzgang'],[D(36,-4)[0],12,D(36,-4)[1]],165,32,130],
    [['In the city','In der Stadt'],[0,20,0],300,34,330]],
  story:[
    ['King Edward the Confessor had a great abbey church built here, consecrated at the end of 1065. He died a few days later. On Christmas Day 1066 William the Conqueror was crowned in it, and almost every ruler of England after him.','König Eduard der Bekenner ließ hier eine große Abteikirche bauen, geweiht Ende 1065. Wenige Tage später starb er. Am Weihnachtstag 1066 wurde darin Wilhelm der Eroberer gekrönt und nach ihm fast alle Herrscher Englands.'],
    ['In 1245 Henry III began the present church in the new French manner. The nave was finished only after 1500, the western towers in 1745.','1245 begann Heinrich III. die heutige Kirche nach neuer französischer Art. Das Langhaus wurde erst nach 1500 fertig, die Westtürme 1745.'],
    ['More than three thousand people are buried here, among them thirty kings and queens, Isaac Newton, Charles Darwin and an unknown soldier of the First World War.','Mehr als dreitausend Menschen sind hier begraben, darunter dreißig Könige und Königinnen, Isaac Newton, Charles Darwin und ein unbekannter Soldat des Ersten Weltkriegs.']],
  themes:[['ï',['Gothic cathedrals','Gotische Kathedralen']]],
  sources:[['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Westminster Abbey: architecture','https://www.westminster-abbey.org/history/explore-our-history/architecture'],['Westminster Abbey: history','https://www.westminster-abbey.org/history/history-of-westminster-abbey'],['Westminster Abbey: royal tombs','https://www.westminster-abbey.org/history/explore-our-history/royal-tombs'],['English Heritage: Chapter House','https://www.english-heritage.org.uk/visit/places/chapter-house-and-pyx-chamber/history/'],['UNESCO: Westminster and St Margaret’s','https://whc.unesco.org/en/list/426'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The abbey is drawn by hand after photographs. Outline, piers, towers and main heights follow OpenStreetMap; heights in between come by scale from photographs. The cloister, St Margaret’s and the towers of Parliament are simplified. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level.','Die Abtei ist von Hand nach Fotografien gezeichnet. Umriss, Pfeiler, Türme und Haupthöhen folgen OpenStreetMap; Höhen dazwischen sind nach Fotografien im Maßstab bestimmt. Kreuzgang, St. Margaret und die Türme des Parlaments sind vereinfacht. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet.']
})
