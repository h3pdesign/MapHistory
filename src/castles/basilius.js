import town from './towns/basilius.js'
import {carve} from './fromCity.js'
import {PLAIN} from './kit.js'
import {axis,inTown} from './inTown.js'
import * as W from './churchFronts.js'

// St Basil's in Moscow, drawn after photographs; places and heights of its towers from OpenStreetMap. The middle tower is the zero point, b runs to
// the west, a to the south.
const {f,D,back}=axis(152),BR=[.64,.31,.25],WH=[.90,.87,.80],TILED=[.18,.42,.31],GREEN=[.16,.40,.28],DEEP=[.10,.27,.20],RED=[.68,.20,.20],ROSE=[.80,.42,.42],BLUE=[.20,.43,.68],YELLOW=[.85,.68,.28],CREAM=[.93,.89,.78],DARK=[.13,.12,.12]
const both=draw=>{draw(-1);draw(1)},T8=Math.tan(Math.PI/8),turned=(F,t)=>({...F,ux:F.ux*Math.cos(t)-F.uz*Math.sin(t),uz:F.uz*Math.cos(t)+F.ux*Math.sin(t)})
const SHAPE=[[.60,0],[.72,.05],[.90,.16],[.99,.30],[1,.42],[.95,.56],[.82,.72],[.63,.87],[.42,1.02],[.25,1.18],[.13,1.36],[.06,1.56],[.03,1.72]]
/** An onion dome of r metres on the height y. kind: how its skin is folded; inks: its colours. lobes: folds around it, twist: how far they wind. */
function onion(m,F,y,r,kind,inks,{lobes=16,twist=0,rise=1}={}){
  const fold=kind==='swirl'||kind==='stripes',n=fold?lobes*4:lobes*2,rows=[];for(let j=1;j<SHAPE.length;j++)for(const t of [0,.5])rows.push([SHAPE[j-1][0]+(SHAPE[j][0]-SHAPE[j-1][0])*t,SHAPE[j-1][1]+(SHAPE[j][1]-SHAPE[j-1][1])*t]);rows.push(SHAPE.at(-1))
  const P=(i,j,o=0)=>{const [q,h]=rows[j],t=i/n*W.tau+twist*h,k=fold?1+.075*Math.cos(i/4*W.tau)*Math.min(1,q*2):1;return W.put(F,(q*k+o)*r*Math.cos(t),(q*k+o)*r*Math.sin(t),y+h*r*rise)}
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
    const a=P(i,j),b=P(i,j+1),c=P(i+1,j+1),d=P(i+1,j)
    if(fold){m.quad(a,b,c,d,inks[Math.floor(((i+2)%n)/4)%inks.length]);continue}
    if(kind==='waves'){const up=(Math.abs(i%4-2))*.9,w=j*1.0-up;m.quad(a,b,c,d,inks[(Math.floor((w+20)/1.9))%inks.length]);continue}
    // Facets: a small pyramid on each field, its four sides in two colours; the fields shift from row to row.
    const q=rows[j][0];if(j>rows.length-6){m.quad(a,b,c,d,inks[0]);continue}
    const t=(i+.5)/n*W.tau+twist*(rows[j][1]+rows[j+1][1])/2,R=(q+rows[j+1][0])/2+(kind==='studs'?.11:.06),e=W.put(F,R*r*Math.cos(t),R*r*Math.sin(t),y+(rows[j][1]+rows[j+1][1])/2*r*rise),u=inks[(i+j)%inks.length],v=inks[(i+j+(kind==='studs'?0:1))%inks.length];m.tri(a,b,e,u);m.tri(b,c,e,v);m.tri(c,d,e,v);m.tri(d,a,e,u)
  }
  const top=y+SHAPE.at(-1)[1]*r*rise;W.cross(m,F,top-.2,Math.max(2.2,r*1.15))
}
/** A round or keel-shaped gable of several frames, as they climb up every tower: kokoshnik. */
function koko(m,g,a,y,r,ink,trim,{deep=.5,keel=0,field=ink}={}){
  const n=10,p=(i,k)=>{const t=i/n*Math.PI,s=Math.sin(t);return [a+r*k*Math.cos(t),y+r*k*(s+(keel&&s>.86?(s-.86)*keel:0))]},P=(q,o)=>W.put(g,q[0],o,q[1])
  for(let i=0;i<n;i++){const o=[1,.8,.62].map(k=>[p(i,k),p(i+1,k)]);m.quad(P(o[0][0],deep),P(o[1][0],deep),P(o[1][1],deep),P(o[0][1],deep),trim);m.quad(P(o[1][0],deep),P(o[1][0],deep*.6),P(o[1][1],deep*.6),P(o[1][1],deep),trim);m.quad(P(o[1][0],deep*.6),P(o[2][0],deep*.6),P(o[2][1],deep*.6),P(o[1][1],deep*.6),ink);m.quad(P(o[2][0],deep*.6),P(o[2][0],deep*.2),P(o[2][1],deep*.2),P(o[2][1],deep*.6),trim);m.tri(P([a,y],deep*.2),P(o[2][0],deep*.2),P(o[2][1],deep*.2),field);m.quad(P(o[0][0],0),P(o[0][0],deep),P(o[0][1],deep),P(o[0][1],0),TILED)}
}
const ring8=r=>W.range(9,i=>{const t=Math.PI/8-i/8*W.tau,R=r/Math.cos(Math.PI/8);return [R*Math.cos(t),R*Math.sin(t)]})
const band=(m,F,r,y,h,ink=WH,out=.22)=>W.spun(m,F.x,F.z,y,[[r/Math.cos(Math.PI/8),0],[(r+out)/Math.cos(Math.PI/8),.02],[(r+out)/Math.cos(Math.PI/8),h],[r/Math.cos(Math.PI/8),h+.02]],ink,8)
/** Eight walls of brick with white corners; win: one window or sunk panel in each. */
function eight(m,F,r,y0,y1,win,{corner=.3}={}){const S=2*r*T8,G=turned(F,0);W.compass(G,8,u=>{const g=W.look(u,r);W.storey(m,g,S+.02,y0,y1,BR,win||{});for(const s of [-1,1])W.box(m,g,s*(S/2-corner/2)-corner/2,s*(S/2-corner/2)+corner/2,0,.12,y0,y1,WH)})}
/** One of the four tall chapels. */
function tall(m,a,b,dome,kind,inks,o){
  const F=W.move(f,a,b),R=3.95;eight(m,F,R,11.5,18.6,{w:.5,foot:13.4,head:16.4,arch:true,frame:.28,deep:.5});band(m,F,R,12,.35);const S=2*R*T8
  W.compass(F,8,u=>{const g=W.look(u,R);for(const s of [-1,1])W.box(m,g,s*.95-.1,s*.95+.1,0,.16,13,17,WH);m.tri(W.put(g,-1.25,.14,16.9),W.put(g,1.25,.14,16.9),W.put(g,0,.14,18.1),WH)});band(m,F,R,18.4,.3);band(m,F,R+.25,18.75,.45);band(m,F,R+.1,19.25,.3,BR,.3)
  W.compass(F,8,u=>koko(m,W.look(u,R-.2),0,19.5,S*.5,BR,WH,{deep:.6,keel:1.4}));W.compass(F,8,u=>koko(m,W.look(u,R-1),0,20.6,S*.4,BR,WH,{deep:.5,keel:1.4}),Math.PI/8);W.spun(m,F.x,F.z,19.5,[[3.85,0],[2.9,1.7]],TILED,8)
  const q=2.85;eight(m,F,q,20.4,26.6,{w:.3,foot:22.4,head:25.2,arch:true,frame:.16,deep:.4},{corner:.2});band(m,F,q,21.9,.25);band(m,F,q,25.8,.25);band(m,F,q,26.5,.3);W.spun(m,F.x,F.z,26.8,[[q*1.08,0],[q*1.3,.5],[q*1.3,.9],[q*1.12,1],[q*1.12,1.3]],WH,24);W.compass(F,24,u=>W.box(m.posts||m,W.look(u,q*1.3),-.11,.11,-.3,.06,26.5,27.1,BR));onion(m,F,28,dome,kind,inks,o)
}
/** One of the four small chapels on a hill of round gables. */
function small(m,a,b,kind,inks,o){
  const F=W.move(f,a,b);W.box(m,F,-3.3,3.3,-3.3,3.3,11.5,13,BR);for(const [r,y,n,t,k] of [[3.2,12.9,8,0,.52],[2.75,14.1,8,Math.PI/8,.5],[2.25,15.3,8,0,.5]]){const S=2*r*T8;W.spun(m,F.x,F.z,y-.4,[[r*.92,0],[r*.92,S*.3],[r*.68,S*.8]],TILED,8);W.compass(F,n,u=>koko(m,W.look(u,r-.35),0,y,S*k,BR,WH,{deep:.55,keel:1.2,field:[.38,.56,.52]}),t)}
  const q=1.55;eight(m,F,q,15.6,20.4,{w:.17,foot:17.4,head:19.4,arch:true,frame:.1,deep:.3},{corner:.13});band(m,F,q,16.9,.18);band(m,F,q,19.8,.2);W.spun(m,F.x,F.z,20.1,[[q*1.05,0],[q*1.28,.35],[q*1.28,.65],[q*1.1,.7]],WH,16);onion(m,F,20.7,2.45,kind,inks,o)
}
function middle(m){
  const F=W.move(f,0,0),{x,z}=F,R=6.7;eight(m,F,R,11.5,21.8,{w:.7,foot:15,head:19,arch:true,frame:.35,deep:.6},{corner:.45});W.compass(F,8,u=>{const g=W.look(u,R);for(const s of [-1,1]){W.box(m,g,s*1.5-.14,s*1.5+.14,0,.2,13,20.2,WH);W.box(m,g,s*2.25-.1,s*2.25+.1,0,.2,13,20.2,WH)}m.tri(W.put(g,-2.5,.18,20.1),W.put(g,2.5,.18,20.1),W.put(g,0,.18,22.2),WH)});band(m,F,R,21.8,.5);W.spun(m,x,z,22.3,[[R*1.1,0],[R*.98,.8]],TILED,8)
  const Q=6;eight(m,F,Q,22,28.6,{w:.55,foot:23.6,head:26.8,arch:true,frame:.3,deep:.5},{corner:.4});W.compass(F,8,u=>{const g=W.look(u,Q);for(const s of [-1,1]){koko(m,g,s*1.65,26,.62,BR,WH,{deep:.2});W.box(m,g,s*1.65-.1,s*1.65+.1,0,.14,23,26,WH)}});band(m,F,Q,28.4,.4);band(m,F,Q+.3,28.9,.5)
  // Three rows of round gables lead over to the tent.
  for(const [r,y,t,n,k] of [[5.9,29.4,0,8,.31],[5.2,31.3,Math.PI/8,8,.42],[4.7,33,0,8,.44]]){const S=2*r*T8;W.spun(m,x,z,y-.6,[[r*.98,0],[r*.97,.8],[r*.84,2]],TILED,8);W.compass(F,n,u=>{const g=W.look(u,r-.15);if(k<.35)both(s=>koko(m,g,s*S*.25,y,S*.25,BR,WH,{deep:.6,keel:1.2}));else koko(m,g,0,y,S*k,BR,WH,{deep:.6,keel:1.2})},t)}
  eight(m,F,3.9,33,39.2,{w:.42,foot:35.4,head:38.2,arch:true,frame:.22,deep:.4},{corner:.3});band(m,F,3.9,34.8,.3);band(m,F,3.9,38.7,.3);band(m,F,4.1,39.1,.5,WH,.4)
  W.compass(F,8,u=>koko(m,W.look(u,3.75),0,39.7,1.5,BR,WH,{deep:.5,keel:1.3}))
  // The tent of brick: pale ribs, rows of glazed tiles, small windows with gables.
  const R0=4.25,R1=1.25,Y0=40,Y1=53.4,at=y=>R0+(R1-R0)*(y-Y0)/(Y1-Y0),C=1/Math.cos(Math.PI/8);W.spun(m,x,z,0,[[R0*C,Y0],[R1*C,Y1]],BR,8);W.compass(F,8,u=>W.rib(m,u,0,[[R0*C,Y0],[R1*C,Y1]],.16,WH,.16),Math.PI/8)
  W.compass(F,8,(u,i)=>{for(let j=0;j<14;j++){const y=41.2+j*.85,r=at(y),g=W.look(u,r),w=r*T8;for(const s of j%2?[-.5,.5]:[-.72,0,.72]){const c=[YELLOW,GREEN,BLUE,WH][(j+i)%4],e=.19,a=s*w,up=(R0-R1)/(Y1-Y0)*e*2;m.tri(W.put(g,a-e,.05,y),W.put(g,a+e,.05,y),W.put(g,a,.1,y+e*.9),c);m.tri(W.put(g,a+e,.05,y),W.put(g,a-e,.05,y),W.put(g,a,.16-up*0,y-e*.9),c)}}for(const y of [44.3,48.2]){if(i%2===(y>46?1:0)){const r=at(y),g=W.look(u,r);W.box(m,g,-.38,.38,-.6,.28,y-.6,y+.7,WH);W.box(m,g,-.18,.18,0,.31,y-.4,y+.5,DARK);koko(m,W.move(g,0,-.2),0,y+.7,.48,BR,WH,{deep:.5,keel:1.2})}}})
  W.compass(F,8,u=>{for(let j=0;j<9;j++){const y=41.5+j*1.35,r=at(y)*C+.14;W.spun(m.posts||m,...W.at2(u,r,0),y-.15,[[.02,0],[.17,.15],[.02,.3]],j%2?GREEN:YELLOW,6)}},Math.PI/8)
  // Neck with two rows of gables and the golden dome.
  band(m,F,1.3,53.2,.35);W.compass(F,8,u=>koko(m,W.look(u,1.3),0,53.6,.52,BR,WH,{deep:.3,keel:1.2}));eight(m,F,1.12,53.2,57.4,null,{corner:.12});W.compass(F,8,u=>W.box(m,W.look(u,1.12),-.13,.13,0,.03,55.2,56.6,DARK));band(m,F,1.12,54.7,.2);band(m,F,1.15,56.8,.25);W.compass(F,8,u=>koko(m,W.look(u,1.3),0,57.1,.5,BR,WH,{deep:.25,keel:1.2}),Math.PI/8);W.spun(m,x,z,57.2,[[1.2,0],[1.45,.3],[1.3,.6],[1.15,.9]],WH,16)
  const gold=SHAPE.slice(0,-1).map(([q,h])=>[q*2.05,h*2.05*.95]);W.vault(m,x,z,57.9,gold,'gilt',32);W.cross(m,F,60.9,6.1)
}
const FOOT=[[-5,12.3],[-5,16.6],[-2,19.6],[2,19.6],[5,16.6],[5,12.3],[11,12.3],[11,4.6],[16,4.6],[19,2],[19,-2],[16,-4.6],[12,-4.6],[12,-12.6],[5,-12.6],[5,-16.5],[2,-18.7],[-1,-18.7],[-4,-16.5],[-4,-12.6],[-11,-12.6],[-11,-4.6],[-15,-4.6],[-18,-2],[-18,2],[-15,4.6],[-11,4.6],[-11,12.3],[-5,12.3]]
function basil(m){
  // The common foot with its arcade and the gallery above it, which joins all chapels.
  W.around(f,FOOT,(g,l)=>{
    const n=Math.max(1,Math.round(l/3.4)),c=l/n;W.storey(m,g,l+.02,0,5.6,BR,{n,w:Math.min(1.15,c*.34),foot:.1,head:4.3,arch:true,frame:.26,deep:1,pane:[.30,.17,.14],sill:false});for(let i=0;i<n;i++){const a=-l/2+c*(i+.5);W.box(m,W.move(g,0,-.95),a-.3,a+.3,-.05,.04,1.5,3,DARK)}
    W.storey(m,g,l+.02,5.6,11.6,BR,{n,w:Math.min(.75,c*.24),foot:7.6,head:10,arch:true,frame:.24,deep:.6});for(let i=0;i<=n;i++){const a=Math.max(-l/2+.22,Math.min(l/2-.22,-l/2+c*i));W.box(m,g,a-.22,a+.22,0,.2,6.4,10.8,WH);W.box(m,g,a-.3,a+.3,0,.24,0,4.9,WH)}for(let i=0;i<n*3;i++){const a=-l/2+l*(i+.5)/(n*3);W.box(m.posts||m,g,a-.3,a+.3,0,.12,6.5,7.1,i%2?WH:[.36,.52,.48])}
  });W.mould(m,f,FOOT,5.3,[[0,0],[.25,.05],[.25,.3],[.45,.4],[.45,.7],[0,.75]],WH);W.mould(m,f,FOOT,10.8,[[0,0],[.3,.1],[.3,.35],[.6,.5],[.6,.85],[0,.9]],WH);W.around(f,FOOT,(g,l)=>{for(let i=0;i<Math.round(l/.7);i++){const a=-l/2+l*(i+.5)/Math.round(l/.7);W.box(m.posts||m,g,a-.14,a+.14,0,.5,10.9,11.4,BR)}});W.cover(m,f,FOOT,11.68,TILED)
  tall(m,0,14.8,3.75,'facets',[RED,GREEN],{lobes:14,twist:.5});tall(m,-13.7,-.3,4.15,'stripes',[BLUE,CREAM],{lobes:16,twist:.55});tall(m,14.3,-.1,4.35,'waves',[ROSE,CREAM],{lobes:16});tall(m,.5,-14.2,4.1,'swirl',[GREEN,DEEP,GREEN,[.60,.62,.30]],{lobes:16,twist:1})
  small(m,-7.5,8.7,'facets',[GREEN,YELLOW],{lobes:10,twist:.5});small(m,7.6,8.5,'studs',[YELLOW,YELLOW,GREEN],{lobes:10});small(m,-7.4,-8.5,'facets',[[.25,.30,.30],[.40,.45,.43]],{lobes:10});small(m,7.8,-8.4,'stripes',[GREEN,CREAM],{lobes:12,twist:.35});middle(m)
  // The chapel over the grave of Basil, added in 1588, under a dome of its own.
  const P=W.move(f,-8,-16.4);for(const [a0,a1,b0,b1,y] of [[-5,5,-3.4,3.4,7.4]]){const pts=W.block(a0,a1,b0,b1);W.around(P,pts,(g,l)=>{W.storey(m,g,l,0,y,BR,{n:Math.round(l/3),w:.6,foot:2,head:5,arch:true,frame:.3,deep:.5});for(let i=0;i<=Math.round(l/3);i++){const a=Math.max(-l/2+.2,Math.min(l/2-.2,-l/2+i*l/Math.round(l/3)));W.box(m,g,a-.2,a+.2,0,.18,0,y-.4,WH)}});W.mould(m,P,pts,y-.6,[[0,0],[.3,.1],[.45,.5],[0,.6]],WH);const q=(a,b,h)=>W.put(P,a,b,h);for(const s of [-1,1]){W.slope(m,[q(a0-.5,s*(b1+.5),y),q(a1+.5,s*(b1+.5),y),q(1.6,s*1,y+2.4),q(-1.6,s*1,y+2.4)],TILED,0);W.slope(m,[q(s*(a1+.5),b0-.5,y),q(s*(a1+.5),b1+.5,y),q(s*1.6,1,y+2.4),q(s*1.6,-1,y+2.4)],TILED,0)}}
  W.compass(P,8,u=>koko(m,W.look(u,1.5),0,9,.75,BR,WH,{deep:.4,keel:1.2}));eight(m,P,1.2,8.6,13.2,{w:.15,foot:10.6,head:12.3,arch:true,frame:.1,deep:.3},{corner:.1});band(m,P,1.2,12.6,.25);onion(m,P,13.3,2.05,'facets',[DEEP,RED],{lobes:10})
  both(s=>porch(m,s));bells(m);kremlin(m)
}
function porch(m,s){
  // Covered stairs at the west end with two tents of green tiles each.
  const Q=W.move(f,0,14.5),at=(a0,a1,b0,b1)=>W.block(Math.min(s*a0,s*a1),Math.max(s*a0,s*a1),b0,b1)
  const tent=(a,w,y0,y1)=>{const T=W.move(Q,s*a,0),P=[[-1,1],[1,1],[1,-1],[-1,-1]],p=(k,r,y)=>W.put(T,P[k%4][0]*r,P[k%4][1]*r,y);for(let k=0;k<4;k++)m.quad(p(k,w,y0),p(k+1,w,y0),p(k+1,.16,y1),p(k,.16,y1),TILED);for(let k=0;k<4;k++)W.limb(m,p(k,w,y0),p(k,.12,y1),.14,.08,[.62,.60,.34],5);W.spun(m.posts||m,T.x,T.z,y1-.2,[[.1,0],[.3,.3],[.1,.6],[.03,1.5]],'gilt',8)}
  const outer=at(19.5,26,-3.2,3.2);W.around(Q,outer,(g,l)=>{W.storey(m,g,l,0,7,BR,{w:1.55,foot:.1,head:4.8,arch:true,frame:.4,deep:.9,pane:[.16,.12,.11],sill:false});both(e=>{W.box(m,g,e*(l/2-.6)-.6,e*(l/2-.6)+.6,-.1,.35,0,6,WH);W.box(m,g,e*(l/2-.6)-.4,e*(l/2-.6)+.4,.3,.42,1,2.4,BR);W.box(m,g,e*(l/2-.6)-.4,e*(l/2-.6)+.4,.3,.42,3.2,4.8,BR)});W.box(m,g,-1,-.7,0,.3,5.3,6.2,WH);W.box(m,g,.7,1,0,.3,5.3,6.2,WH)});W.mould(m,Q,outer,6.1,[[0,0],[.3,.1],[.3,.4],[.55,.6],[.55,.95],[0,1]],WH);tent(22.8,3.7,7,13.4)
  const mid=at(11,19.5,-2.6,2.6);W.around(Q,mid,(g,l)=>W.storey(m,g,l,0,8.4,BR,l>7?{n:3,w:.9,foot:4.2,head:6.8,arch:true,frame:.3,deep:.6}:{}));W.mould(m,Q,mid,7.6,[[0,0],[.3,.1],[.45,.5],[0,.8]],WH);const q=(a,b,y)=>W.put(Q,s*a,b,y);for(const e of [-1,1])W.slope(m,[q(10.8,e*3.1,8.3),q(19.8,e*3.1,8.3),q(19.8,0,9.7),q(10.8,0,9.7)],TILED,0);tent(13.8,3,9,14.6)
  W.stairs(m,W.move(Q,s*22.8,3),4.4,0,.01,.1,1,WH);for(let i=0;i<5;i++){const a=26+i*.34;W.box(m,Q,Math.min(s*a,s*(a+.4)),Math.max(s*a,s*(a+.4)),-2.4,2.4,0,.9-i*.18,WH)}
}
function bells(m){
  // The bell tower of the 17th century: a square foot, an open storey of eight arches and a tent.
  const B=W.move(f,15.7,-22.4),F=turned(B,-.21),pts=W.block(-4.2,4.2,-4.2,4.2);W.around(F,pts,(g,l)=>{W.storey(m,g,l,0,9,BR,{w:1.3,foot:.1,head:4.4,arch:true,frame:.4,deep:.9,pane:DARK,sill:false});both(e=>W.box(m,g,e*(l/2-.5)-.5,e*(l/2-.5)+.5,0,.25,0,8.4,WH));for(const a of [-1.8,0,1.8]){W.box(m,g,a-.45,a+.45,0,.16,5.8,7.6,WH);W.box(m,g,a-.28,a+.28,.1,.19,6,7.4,BR)}});W.mould(m,F,pts,8.4,[[0,0],[.3,.1],[.5,.5],[0,.7]],WH)
  const r=3.35,S=2*r*T8;W.spun(m,F.x,F.z,9,[[4.4,0],[3.8,.5]],TILED,8);W.compass(F,8,u=>{const g=W.look(u,r);W.storey(m,g,S+.02,9.3,14.4,WH,{w:.82,foot:10.6,head:13.4,arch:true,frame:.12,deep:.5,pane:null,sill:false});W.box(m,g,-S/2,S/2,0,.1,9.4,10.5,BR);koko(m,W.move(g,0,-.1),0,14.2,S*.48,BR,WH,{deep:.5,keel:1})});W.spun(m,F.x,F.z,10.4,[[3.1,0],[.1,.02]],[.4,.36,.32],8);for(const [a,b,h] of [[0,0,1.5],[1.3,.6,1],[-1.2,.9,1],[.2,-1.4,1]])W.spun(m,...W.at2(F,a,b),13-h,[[h*.55,0],[h*.42,h*.3],[h*.3,h*.8],[.05,h]],'bronze',12);band(m,F,r,14.1,.25)
  const C=1/Math.cos(Math.PI/8),R0=3.5,R1=.5,Y0=14.8,Y1=31,at=y=>R0+(R1-R0)*(y-Y0)/(Y1-Y0);W.spun(m,F.x,F.z,0,[[R0*C,Y0],[R1*C,Y1]],[.24,.36,.31],8);W.compass(F,8,u=>W.rib(m,u,0,[[R0*C,Y0],[R1*C,Y1]],.15,BR,.18),Math.PI/8);W.compass(F,8,(u,i)=>{for(const [y,k] of [[17,0],[20.5,1],[24,0]])if(i%2===k){const g=W.look(u,at(y));W.box(m,g,-.45,.45,-.7,.35,y-.7,y+.7,WH);W.box(m,g,-.24,.24,0,.38,y-.5,y+.55,DARK);koko(m,W.move(g,0,-.15),0,y+.7,.5,BR,WH,{deep:.5,keel:1.2})}for(let j=0;j<16;j++){const y=15.6+j*.92,q=at(y),g=W.look(u,q);both(s=>W.box(m.posts||m,g,s*q*.3-.1,s*q*.3+.1,0,.05,y,y+.22,j%2?YELLOW:WH))}});onion(m,F,30.7,.95,'swirl',[GREEN,DEEP],{lobes:8,twist:.5})
}
// The east wall of the Kremlin with its towers, along Red Square: way, heights and places from OpenStreetMap.
const WALL=[[-198.6,138],[-60,98.5],[-43,92.5],[-20,95.5],[30,101.5],[61,107.5],[108,112.5],[216,132],[268,137]],BRICK=[.55,.25,.20]
function kremlin(m){
  W.around(f,[...WALL].reverse(),(g,l)=>{g=turned(g,Math.PI);W.box(m,g,-l/2,l/2,-3.4,0,0,12,BRICK);W.box(m,g,-l/2,l/2,0,.25,10.9,11.3,BRICK);const n=Math.round(l/2.6);for(let i=0;i<n;i++){const a=-l/2+l*(i+.5)/n;W.box(m,g,a-.85,a+.85,-.7,0,12,13.9,BRICK);for(const s of [-1,1])m.tri(W.put(g,a+s*.85,0,13.9),W.put(g,a,0,13.9),W.put(g,a+s*.85,0,14.7),BRICK),m.tri(W.put(g,a,0,13.9),W.put(g,a+s*.85,0,13.9),W.put(g,a+s*.85,0,14.7),BRICK)}})
  const tent=(F,w,y,h,top,ink=TILED)=>{W.spire(m,F,[[w,y],[top,y+h]],ink,{n:4,kind:3,from:Math.PI/4})},tower=(a,b,t,w,y1,w2,y2,y3)=>{const F=turned(W.move(f,a,b),t);W.box(m,F,-w,w,-w,w,0,y1,BRICK);W.compass(F,4,u=>{const g=W.look(u,w),n=Math.round(w*2/2.2);for(let i=0;i<n;i++){const c=-w+2*w*(i+.5)/n;W.box(m,g,c-.7,c+.7,-.6,.2,y1,y1+2,BRICK)}W.box(m,g,-w,w,0,.3,y1-1.2,y1-.6,WH)});W.box(m,F,-w2,w2,-w2,w2,y1,y1+1,BRICK);tent(F,w2*1.41,y1+.8,(y2-y1)*.5,w2*.75);const q=y1+.8+(y2-y1)*.5,v=w2*.52;W.compass(F,4,u=>W.storey(m,W.look(u,v),v*2,q,q+4,BRICK,{n:2,w:.35,foot:q+1,head:q+3.2,arch:true,frame:.12,deep:.4,pane:DARK}));tent(F,v*1.55,q+4,y3-q-4,.1)}
  tower(30.2,102.4,.17,5.2,14.5,3.6,27,38);tower(108,109.6,.07,8,18,5.4,30,37.5);tower(-203.5,140.5,-.33,5,16,4,27,34);tower(216.5,133,.13,3,13,2.4,18,20)
  const Z=W.move(f,-20.2,96.8);both(s=>{W.box(m,Z,s*2-.5,s*2+.5,1.3,2.3,12,15.2,WH);W.box(m,Z,s*2-.5,s*2+.5,-2.3,-1.3,12,15.2,WH)});tent(Z,4,15.2,5.5,.1)
  const L=turned(W.move(f,-214,109.5),-.33);for(const [w,y0,y1,c] of [[12,0,2.8,[.42,.16,.14]],[11.4,2.8,4,DARK],[10.5,4,5.4,[.42,.16,.14]],[8.6,5.4,6.9,[.42,.16,.14]],[6.9,6.9,8.3,[.42,.16,.14]],[5.2,8.3,9.5,[.42,.16,.14]],[3.8,9.5,11.2,DARK],[4.6,11.2,12,[.42,.16,.14]]])W.box(m,L,-w,w,-w*.9,w*.9,y0,y1,c);W.box(m,L,-1.4,1.4,-11,-10.75,0,2.6,DARK)
  // Saviour's Tower: gate, white ornament of 1625, clock, open storey with bells, tent and star.
  const F=turned(W.move(f,-52.2,91.5),-.33),w=6.4;W.box(m,F,-w,w,-w,w,0,26,BRICK);const G=W.look(turned(F,-Math.PI/2),0);W.box(m,G,-5.6,5.6,w,w+5,0,13,BRICK);for(let i=0;i<5;i++)W.box(m,G,-5+i*2.5-.7,-5+i*2.5+.7,w+5.4,w+6.1,13,14.8,BRICK);W.storey(m,W.move(G,0,w+6),11.2,0,13,BRICK,{w:1.6,foot:0,head:6.5,arch:true,frame:.45,deep:.8,pane:DARK,sill:false});both(s=>W.box(m,G,s*5.1-.5,s*5.1+.5,w+4.9,w+5.98,0,13,BRICK));both(s=>W.box(m,G,s*3.4-1,s*3.4+1,w+5.9,w+6.5,0,3.6,WH));W.box(m,G,-.8,.8,w+5.9,w+6.2,8.6,10.9,WH)
  W.compass(F,4,u=>{const g=W.look(u,w);W.box(m,g,-w-.2,w+.2,0,.35,24.6,25.2,WH);for(let i=0;i<7;i++){const a=-w+.9+i*(2*w-1.8)/6;W.box(m,g,a-.14,a+.14,0,.3,25.2,28.4,WH);if(i<6)koko(m,W.move(g,0,-.1),a+(2*w-1.8)/12,27.6,.95,WH,WH,{deep:.35,keel:1.4,field:DARK})}W.box(m,g,-w,w,-.4,.35,28.6,29.1,WH)});W.compass(F,4,u=>W.spire(m,W.move(u,w-.4,0),[[.7,26],[.7,30],[.08,34]],WH,{n:4}),Math.PI/4)
  W.box(m,F,-4.9,4.9,-4.9,4.9,26,39,BRICK);W.compass(F,4,u=>{const g=W.look(u,4.9);for(const s of [-1,1])W.box(m,g,s*4.5-.4,s*4.5+.4,0,.25,29,39,WH);W.box(m,g,-4.9,4.9,0,.3,38.6,39.2,WH);const C=W.move(g,0,.3),ring=(r0,r1,o,ink,n=28)=>{for(let i=0;i<n;i++){const p=(r,k)=>W.put(C,r*Math.cos(k/n*W.tau),o,34+r*Math.sin(k/n*W.tau));m.quad(p(r1,i),p(r1,i+1),p(r0,i+1),p(r0,i),ink)}};ring(0,3.05,0,DARK);ring(2.75,3.05,.06,'gilt');for(let i=0;i<12;i++){const t=i/12*W.tau;W.limb(m,W.put(C,2.1*Math.cos(t),.08,34+2.1*Math.sin(t)),W.put(C,2.6*Math.cos(t),.08,34+2.6*Math.sin(t)),.09,.09,'gilt',4)}W.limb(m,W.put(C,0,.1,34),W.put(C,-1.2,.1,35),.12,.08,'gilt',4);W.limb(m,W.put(C,0,.1,34),W.put(C,1.7,.1,35.4),.1,.06,'gilt',4)})
  W.box(m,F,-3.8,3.8,-3.8,3.8,39,43,BRICK);W.compass(F,4,u=>W.box(m,W.look(u,3.8),-3.9,3.9,0,.3,42.4,43,WH));W.compass(F,8,u=>{const g=W.look(u,3.3);W.storey(m,g,2*3.3*T8+.02,43,49,BRICK,{w:.75,foot:44,head:47.6,arch:true,frame:.15,deep:.5,pane:null,sill:false});koko(m,g,0,48.4,1.2,WH,WH,{deep:.3,keel:1.5,field:BRICK})});W.spun(m,F.x,F.z,44,[[3,0],[.1,.02]],[.4,.36,.32],8);W.spun(m,...W.at2(F,0,0),45,[[1.1,0],[.8,.6],[.6,1.6],[.05,2]],'bronze',12);W.spire(m,F,[[3.3,49],[.25,66]],TILED,{n:8,kind:3});W.spun(m,F.x,F.z,66,[[.3,0],[.5,.5],[.1,1.2]],'gilt',8)
  const S=W.look(F,0),star=(i,o)=>{const t=Math.PI/2+i/10*W.tau,r=i%2?.72:1.85;return W.put(S,r*Math.cos(t),o,69+r*Math.sin(t))};for(let i=0;i<10;i++)for(const o of [-.35,.35]){const c=W.put(S,0,o,69),a=star(i,0),b=star(i+1,0);if(o>0)m.tri(c,a,b,[.72,.08,.10]);else m.tri(c,b,a,[.72,.08,.10])}
}
function minin(m){
  // Kuzma Minin calls Prince Pozharsky to free Moscow: the monument of 1818.
  const M=W.move(f,-36,24),g=W.look(turned(M,Math.PI),0);W.box(m,g,-4.2,4.2,-3,3,0,.5,[.60,.42,.38]);W.box(m,g,-3.1,3.1,-2,2,.5,3.9,[.62,.43,.39]);W.box(m,g,-3.4,3.4,-2.3,2.3,3.9,4.4,[.62,.43,.39]);W.box(m,g,-2.2,2.2,2,2.1,1.3,3.2,'bronze');W.figure(m,g,-.8,.2,4.4,4.6,'bronze');W.figure(m,g,1.1,.4,4.4,3.4,'bronze');W.box(m,g,.2,2,-.8,.4,4.4,5.6,'bronze');W.spun(m,...W.at2(g,2,1),4.4,[[.1,0],[.9,.05],[.9,1.7],[.1,1.75]],'bronze',12)
}
const near=(a0,b0,r)=>(a,b)=>Math.hypot(a-a0,b-b0)<r
export function church(k){
  const text=['One of eight chapels around the middle. Each has its own floor, its own door and its own dome.','Eine von acht Kapellen um die mittlere. Jede hat ihren eigenen Boden, ihre eigene Tür und ihre eigene Kuppel.']
  carve(k,m=>{basil(m);minin(m)},{frame:back,wall:PLAIN,parts:[
    [(a,b,y)=>near(0,0,7.6)(a,b)&&y>11.8,['Church of the Intercession','Kirche Mariä Schutz und Fürbitte'],['The tower in the middle with its tent of brick gave the whole cathedral its official name. It is the tallest and the only one with a tent.','Der mittlere Turm mit seinem Zelt aus Ziegeln gab der ganzen Kathedrale ihren amtlichen Namen. Er ist der höchste und der einzige mit einem Zelt.']],
    [near(-36,24,7),['Minin and Pozharsky','Minin und Poscharski'],['The butcher Kuzma Minin and Prince Dmitry Pozharsky freed Moscow in 1612. The monument was unveiled in 1818.','Der Fleischer Kusma Minin und Fürst Dmitri Poscharski befreiten 1612 Moskau. Das Denkmal wurde 1818 enthüllt.']],
    [(a,b)=>b>70,['The Kremlin','Der Kreml'],['The east wall with its towers. The highest is the Spasskaya or Saviour’s Tower, built in 1491 by Pietro Antonio Solari; the upper part with the clock followed in 1624 and 1625.','Die Ostmauer mit ihren Türmen. Der höchste ist der Spasski- oder Erlöserturm, 1491 von Pietro Antonio Solari gebaut; der obere Teil mit der Uhr folgte 1624 und 1625.']],
    [near(15.7,-22.4,7.4),['Bell tower','Glockenturm'],['Added in the 1680s.','In den 1680er Jahren angefügt.']],
    [(a,b,y)=>b<-12.7&&a<-4&&a>-14,['Chapel of Saint Basil','Kapelle des heiligen Basilius'],['Built in 1588 over the grave of Basil the Blessed, a holy fool who lived in Moscow in the time of Ivan the Terrible. From it comes the name that everybody uses.','1588 über dem Grab Basilius des Seligen gebaut, eines Narren in Christo, der zur Zeit Iwans des Schrecklichen in Moskau lebte. Von ihr kommt der Name, den alle gebrauchen.']],
    [(a,b,y)=>y>11.8&&[[0,14.8],[-13.7,-.3],[14.3,-.1],[.5,-14.2]].some(([u,v])=>near(u,v,5.6)(a,b)),['Tall chapel','Hohe Kapelle'],text],
    [(a,b,y)=>y>11.8,['Small chapel','Kleine Kapelle'],text],
    [(a,b)=>Math.abs(a)>11&&b>9,['Porches','Vortreppen'],['Covered stairs lead up to the gallery.','Überdachte Treppen führen zur Galerie hinauf.']],
    [()=>true,['Gallery','Galerie'],['A passage runs around the church in the middle and joins all chapels.','Ein Gang läuft um die mittlere Kirche und verbindet alle Kapellen.']]]})
}
const ground=pts=>pts.map(([a,b])=>D(a,b).map(v=>Math.round(v*10)/10)),KEEP=[[[-29,10],[-29,19],[-6,24],[6,24],[29,19],[29,10],[22,4],[22,-16],[23,-29],[9,-29],[6,-22],[-15,-22],[-22,-4],[-22,4]]].map(ground),PLACE=ground([[-50,8],[-48,36],[-20,42],[22,34],[36,20],[32,-34],[4,-36],[-24,-28],[-32,-8]]),[FX,FZ]=D(-22,30)
export const castle=inTown({
  id:'basilius',name:['St Basil’s Cathedral, Moscow','Basilius-Kathedrale in Moskau'],place:['Moscow, Russia','Moskau, Russland'],spot:[37.623064,55.752486],zero:0,town,church,keep:KEEP,paved:[[PLACE,'#8f857b']],folk:[[FX,FZ,13,26]],reach:90,sun:[262,34],
  stages:[[2026,['Today','Heute'],['The cathedral with the bright domes of later centuries, on the south end of Red Square.','Die Kathedrale mit den bunten Kuppeln späterer Jahrhunderte, am Südende des Roten Platzes.']]],
  home:[[0,22,0],306,10,118],mini:{view:[[0,31,0],306,9,138]},
  sights:[
    [['From Red Square','Vom Roten Platz'],[0,24,0],332,4,98],
    [['The domes','Die Kuppeln'],[0,31,0],262,12,58],
    [['From the river','Vom Fluss'],[0,21,0],170,9,110],
    [['Chapel of Saint Basil','Kapelle des heiligen Basilius'],[0,16,0],58,14,92],
    [['In the city','In der Stadt'],[0,12,0],215,34,230]],
  story:[
    ['Ivan IV, called the Terrible, had the cathedral built from 1555 to 1561. It celebrates his victory over the Khanate of Kazan. Its official name is Cathedral of the Intercession of the Most Holy Theotokos on the Moat.','Iwan IV., genannt der Schreckliche, ließ die Kathedrale von 1555 bis 1561 bauen. Sie feiert seinen Sieg über das Khanat Kasan. Amtlich heißt sie Kathedrale des Schutzes und der Fürbitte der allerheiligsten Gottesgebärerin am Graben.'],
    ['It is not one church but ten, joined by galleries. In 1588 a chapel was added over the grave of Basil the Blessed, whom people in Moscow honoured as a saint.','Sie ist nicht eine Kirche, sondern zehn, durch Galerien verbunden. 1588 kam eine Kapelle über dem Grab Basilius des Seligen hinzu, den die Moskauer als Heiligen verehrten.'],
    ['Today the cathedral is part of the State Historical Museum and of the world heritage. No dome is like the next one: folds, waves, scales and points, each in its own colours.','Heute gehört die Kathedrale zum Staatlichen Historischen Museum und zum Welterbe. Keine Kuppel gleicht der nächsten: Falten, Wellen, Schuppen und Spitzen, jede in eigenen Farben.']],
  themes:[],
  sources:[['The Moscow Times: St. Basil’s Cathedral','https://www.themoscowtimes.com/2022/01/17/architectural-treasures-of-moscow-st-basils-cathedral-a76060'],['Moscow Kremlin Museums: Spasskaya Tower','https://kreml.ru/en-Us/exhibitions/view/spasskaya-bashnya-moskovskogo-kremlya'],['Advantour: Monument to Minin and Pozharsky','https://www.advantour.com/russia/moscow/interesting-places/minin-and-pozharsky.htm'],['State Historical Museum, Moscow: Saint Basil’s Cathedral','https://en.shm.ru/museum/hvb/'],['Overture Maps and OpenStreetMap: outlines, ODbL','https://docs.overturemaps.org/attribution/'],['Copernicus DEM: landscape','https://registry.opendata.aws/copernicus-dem/']],
  about:['The cathedral is drawn by hand after photographs. Places and heights of the towers follow OpenStreetMap; gables, painted ornament and the folds of the domes are simplified. Streets and houses around it are those of today, with estimated roofs and windows; the ground is drawn level, though in truth it falls towards the river.','Die Kathedrale ist von Hand nach Fotografien gezeichnet. Orte und Höhen der Türme folgen OpenStreetMap; Giebel, gemalter Schmuck und die Falten der Kuppeln sind vereinfacht. Straßen und Häuser ringsum sind die von heute, mit geschätzten Dächern und Fenstern; der Boden ist eben gezeichnet, obwohl er zum Fluss hin abfällt.']
})
