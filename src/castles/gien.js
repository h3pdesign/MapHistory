import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the front on the Loire to the south-east, v from
// the court to the river. 0 is the court, 149 m above the sea; the terrace lies 4 m lower, the town 20 m. The church has axes of its own.
const D=turned(0,0,122.5),{P,F,box,ring}=D,C=turned(0,0,126.8)
const BRICKS='#ad8e84',DARK='#85756f',TRIM='#eee3c9',PLASTER='#e6dcc2',GREY='#cfc6b2',CHURCH='#b98f7c',SLATES='#59606a',LEAD='#7b848d',WALL='#c4b89e',RED='#8b4038',HEDGE='#4c6635'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-32.8,-30.4],[-26.9,-26.6],[-29.1,-23.3],[-4.6,-7.7],[-3.0,-10.2],[3.8,-5.9],[1.1,-1.7],[13.7,6.4],[15.3,3.8],[18.3,5.7],[29.0,-11.1],[43.0,-2.3],[28.4,20.5],[28.8,25.5],[22.5,26.2],[-27.3,-5.5],[-29.7,-1.7],[-38.2,-7.1],[-35.7,-10.9],[-42.5,-15.2]],[[-60.1,-84.9],[-45.7,-79.1],[-29.7,-67.2],[-25.7,-69.2],[-11.3,-58.4],[-16.1,-52.0],[-12.1,-49.0],[-22.2,-35.4],[-30.4,-32.8],[-46.7,-41.1],[-71.5,-59.7],[-64.9,-68.5],[-69.7,-72.1]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({north:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})
const {north,south,east,west}=sides(D)
/** Bearing on the map of a bearing in the plan: 0 to the court, 180 to the river. */
const bear=a=>(a+32.5+360)%360

function more(k){k.using({ink:BRICKS,kind:BRICK},()=>{const m=mason(k,{stone:BRICKS,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:TRIM,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  long(k,m,o,t);eastWing(k,m,o,t);stairs(k,m,o,t);annex(k,m,o,t);church(k,m,o,t);terrace(k,m,o,t);k.using({loose:true},()=>yard(k,m,o,t))
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Light stones around an opening, long and short in turn. */
  const chain=(f,u,y0,y1,w)=>loose(TRIM,PLAIN,()=>{const n=Math.max(2,Math.round((y1-y0)/.45)),e=(y1-y0)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=u+s*w/2,b=u+s*(w/2+(i%2?.55:.28));block(f,Math.min(a,b),Math.max(a,b),y0+i*e+.015,y0+(i+1)*e-.015,.05)}block(f,u-w/2-.4,u+w/2+.4,y1,y1+.34,.07);block(f,u-w/2-.32,u+w/2+.32,y0-.26,y0-.02,.14)})
  const win=(f,c,y,w=1.6,h=2.8,{n=2,bars=[.58],panes=5}={})=>{const u=f.c?f.c(c):c;chain(f,u,y,y+h,w);return o.cross(f,u,y,w,h,{n,cross:bars,rim:0,panes,post:.15,sill:false,ink:TRIM,deep:.32})}
  /** Lozenges of dark bricks on a front, where no window stands: each c wide and h high. */
  const lozenge=(f,u0,u1,y0,y1,open=[],{c=1.5,h=1.7,ink=DARK,w=.11}={})=>loose(ink,BRICK,()=>{const n=Math.max(1,Math.round((u1-u0)/c)),r=Math.max(1,Math.round((y1-y0)/h)),a=(u1-u0)/n,b=(y1-y0)/r,free=(u,y)=>!open.some(([p,v,,q,e])=>{const s=(p[0]-f.at(0)[0])*f.d[0]+(p[1]-f.at(0)[1])*f.d[1];return Math.abs(s-u)<q/2+a*.5+.25&&y+b*.5>v-.3&&y-b*.5<v+e+.4})
    const bar=(p,q,s,e)=>{const l=Math.hypot(s-p,e-q),x=-(e-q)/l*w/2,y=(s-p)/l*w/2,g=(i,j)=>{const [c,d]=f.at(i,.03);return [c,j,d]};s>p?k.quad(g(p-x,q-y),g(s-x,e-y),g(s+x,e+y),g(p+x,q+y)):k.quad(g(s-x,e-y),g(p-x,q-y),g(p+x,q+y),g(s+x,e+y))}
    for(let i=0;i<n;i++)for(let j=0;j<r;j++){const u=u0+(i+.5)*a,y=y0+(j+.5)*b;if(!free(u,y))continue;bar(u-a/2,y,u,y+b/2);bar(u,y+b/2,u+a/2,y);bar(u-a/2,y,u,y-b/2);bar(u,y-b/2,u+a/2,y)}})
  const stack=(u,v,l,w,y0,y1,{G=D,foot=0}={})=>{const [x,z]=G.P(u,v),g=frame(x,z,G.turn);k.box(g,l,w,y0,y1-.25);loose(BRICKS,BRICK,()=>{k.box(g,l+.22,w+.22,y1-1,y1-.8);k.box(g,l+.28,w+.28,y1-.35,y1);if(foot){k.box(g,l+.7,w+.5,y0,y0+foot)}});if(foot)loose(TRIM,PLAIN,()=>k.box(g,l+.85,w+.65,y0+foot,y0+foot+.2));loose('#2f2c2a',PLAIN,()=>k.box(g,l-.4,w-.4,y1-.05,y1+.03))}
  /** An iron rod with flowers and crowns. */
  const rod=(x,y,z,h)=>loose('#4a525b',IRON,()=>{k.cone(x,z,.11,.03,y,y+h,5);for(const q of [.3,.48,.62,.76]){k.cone(x,z,.05,.26*(1.15-q),y+h*q,y+h*q+.12,6);k.cone(x,z,.26*(1.15-q),.03,y+h*q+.12,y+h*q+.24,6)}})
  /** A round turret with small windows on a foot of stone, and its pointed roof. */
  const turret=(u,v,r,[y0,y1,y2,y3],b,ys,bands=[])=>{const [x,z]=P(u,v),f=side(x,z,r,bear(b),.9);k.solid(drum(x,z,r,[[bear(b),.9]],20),y1,y2,{openings:ys.flatMap(y=>o.cross(f,.45,y,.45,.6,{n:1,cross:[],rim:.17,panes:0,sill:false}))});loose(TRIM,PLAIN,()=>{k.cone(x,z,r*.35,r*.8,y0,y0+(y1-y0)*.5,14);k.cone(x,z,r*.85,r+.15,y0+(y1-y0)*.45,y1,18);for(const y of [y1,...bands,y2-.2])k.cone(x,z,r+.03,r+.14,y,y+.2,20)});o.bell(x,z,[[r+.32,y2-.05],[r*.72,y2+(y3-y2)*.22],[.05,y3]],{n:18});loose(LEAD,PLAIN,()=>k.cone(x,z,.09,.02,y3-.1,y3+1.3,5))}
  return {chain,win,lozenge,stack,rod,turret}
}

/** The long wing: arcade and west part to the court, one long front to the Loire. */
function long(k,m,o,t){
  const {loose,block}=m,{win}=t,W=-42,X=-.5,N=-2.9,A=-.6,S=8.7,Y=9.4
  k.using(story(['Long wing','Langer Flügel'],['Brick fired to different degrees gives red and nearly black stones, set in lozenges and other figures. Around windows and at corners stands light stone.','Verschieden stark gebrannter Backstein gibt rote und fast schwarze Steine, gesetzt zu Rauten und anderen Figuren. Um Fenster und an Ecken steht heller Stein.']),()=>{
    const n=north(N,W,X),s=south(S,W,X),a=north(A,X,30.5),b=south(S,X,30.5)
    const O=[[-7.8,5.2],[-11.6,5.2],[-16.7,5.2],[-26.7,5.2],[-36,5.2],[-7.8,.45],[-11.6,.45],[-16.7,.45],[-26.7,.45],[-36,.45]].flatMap(([u,y])=>win(n,u,y))
    const Q=[...[-37.2,-25,-20.3,-12.8].flatMap(u=>[...win(s,u,5.4,1.6,2.9),...win(s,u,.4,1.6,3)]),...[6.6,1.6].flatMap(y=>win(s,-8.4,y,.45,.6,{n:1,bars:[],panes:0})),...win(s,-6.1,5.2,.85,3.1,{n:1}),...win(s,-6.1,.2,.9,3.2,{n:1}),...[-20.3,-12.8].map(u=>[s.at(s.c(u)),-2.3,'rect',.8,.7,.4,'dark'])]
    k.solid(box(W,N,X,S),-8,Y,{openings:[...O,...Q]});t.lozenge(n,n.c(-37.5)+.2,n.c(-18),6.1,8.6,O,{c:1.7,h:2.4});t.lozenge(n,n.c(-24.5),n.c(-18.4),1.2,3.6,O,{c:1.9,h:2.4});t.lozenge(n,n.c(-10.6),n.c(-8.8),5.4,7.6,[],{c:1.8,h:2.2})
    const arches=[1.2,4,6.95,9.9,12.85],U=[...win(a,12.4,6,1.5,1.9,{panes:3}),...win(a,3.9,6,1.5,1.9,{panes:3})];k.solid(box(X,A,30.5,S),-8,Y,{openings:[...U,...arches.map((u,i)=>[a.at(a.c(u)),i?1.15:-.25,'segment',i?2.3:2.1,i?2.5:3.8,.7,i?'pane':'door']),...win(b,-.1+.6,6.6,1.5,2.2,{panes:3}),...[11.4,24.8].flatMap(u=>[...win(b,u,6.4,1.6,2.4),...win(b,u,.9,1.6,2.9)]),...win(b,28.3,6.2,1.1,2,{n:1})]})
    t.lozenge(a,a.c(15),a.c(.6),4.8,8.8,U,{c:1.45,h:1.35});for(const [u,y] of [[4,2],[17.5,6.8]])t.lozenge(b,b.c(u),b.c(u)+3.6,y,y+3-(y>4?1:0),[],{c:1.8,h:1.5})
    // Ground floor of the arcade in light stone, with mouldings around the arches.
    loose(TRIM,PLAIN,()=>{const c=arches.map((u,i)=>[a.c(u),i?1.25:1.15]).sort((p,q)=>p[0]-q[0]);let u=a.c(15.6);for(const [p,w] of [...c,[a.c(-.4),0]]){block(a,u,p-w,-.4,4.1,.06);u=p+w}for(const [p,w] of c)block(a,p-w,p+w,3.66,4.1,.06);for(const [p,w] of c){if(w>1.2)block(a,p-w,p+w,-.4,1.1,.06);for(const s of [-1,1])block(a,p+s*(w+.12)-.1,p+s*(w+.12)+.1,.9,3.2,.17);const p1=(q,y)=>o.spot(a,p+q,.1,y);k.beam(p1(-w-.1,3.2),p1(-w*.55,3.72),.2,.16);k.beam(p1(-w*.55,3.72),p1(w*.55,3.72),.2,.16);k.beam(p1(w*.55,3.72),p1(w+.1,3.2),.2,.16)}})
    loose(RED,WOOD,()=>{for(const u of arches.slice(1)){const c=a.c(u);for(const e of [-.58,0,.58])block(a,c+e-.05,c+e+.05,1.15,3.6,-.5,-.62);block(a,c-1.1,c+1.1,2.6,2.7,-.5,-.62)}})
    o.lines(a,[[4.1,.24,.18],[Y-.35,.35,.28]]);o.lines(n,[[-.1,.4,.1],[4.1,.24,.18],[Y-.35,.35,.28]]);for(const f of [s,b]){o.lines(f,[[4.35,.26,.18],[Y-.35,.35,.28]]);loose('#ddd3ba',PLAIN,()=>block(f,0,f.long,-5,-.3,.07))}
    for(const [f,u] of [[n,n.long],[s,0]])m.quoins(f,u,-.3,8.9,{w:.75});loose('#4c5157',PLAIN,()=>{for(const [f,u] of [[n,n.c(-14.2)],[s,s.c(-10.7)],[b,b.c(9.6)],[b,b.c(28.9-1.5)]])block(f,u-.06,u+.06,-4,9.1,.14,.02)})
    // Roofs, with the step between them.
    o.hip([P(W-.1,N),P(X+.1,N),P(X+.1,S),P(W-.1,S)],P(W-.1,3.2),P(X+.1,3.2),Y,17.4,{gables:[1,1],over:.3});o.hip([P(X,A),P(31,A),P(31,S),P(X,S)],P(X,4.2),P(29,4.2),Y,15.4,{gables:[1,0],over:.3})
    for(const [u,f,h] of [[W+.25,west(W+.25,N,S),17.7],[X,east(X,N,S),18]]){const q=(3.2-(N+S)/2)*(u<X?1:-1);k.plate(f.frame(f.long/2,-.25),[[-5.8,Y-.2],[5.8,Y-.2],[5.8,Y+.4],[q,h],[-5.8,Y+.4]],[],.5);if(u>W+1){loose(TRIM,PLAIN,()=>{const p=(v,y)=>at(P(u-.2,v),y);k.beam(p(N-.2,Y+.45),p(3.2,h+.1),.7,.2);k.beam(p(S+.2,Y+.45),p(3.2,h+.1),.7,.2)});const [x,z]=P(u-.2,3.2);o.pinnacle(x,h,z,2,.22)}}
    loose(GREY,PLAIN,()=>{const p=(v,y)=>at(P(-14.2,v),y);k.beam(p(N-.3,Y+.15),p(3.2,17.6),.5,.35);k.beam(p(S+.3,Y+.15),p(3.2,17.6),.5,.35)})
    for(const [u,v,y] of [[-14.7,4.9,20.4],[-8.8,5.2,21],[-3.9,5.8,21]])t.stack(u,v,1.3,1,12.5,y);t.stack(-42+.6,2.6,.9,1.6,15.5,19.6);t.stack(-14.9,2,.9,.9,16,19.3);t.stack(-3.6,1.2,1.3,1.3,16,21.4)
    for(const u of [5.6,18.4])t.stack(u,6.9,2,1.2,9.8,16.9,{foot:1.6});t.stack(27.6,6.4,.8,.8,11,17.4)
    for(const u of [-.4+.4,12,24.8]){const [x,z]=P(u,8.55);dormer(k,m,o,x,z,bear(180),9.9)}
  })
}
/** A dormer of red timber under a steep roof of slate. */
function dormer(k,m,o,x,z,b,y,{w=2,h=2.3,deep=4,rise=1.9}={}){
  const f=side(x,z,0,b,w),q=f.at;k.using({ink:SLATES,kind:SLATE},()=>k.solid([q(0),q(w),q(w,-deep),q(0,-deep)],y-.4,y+h));o.hip([q(0,.35),q(0,-deep-1),q(w,-deep-1),q(w,.35)],q(w/2,.3),q(w/2,-deep-1),y+h,y+h+rise,{over:.14,gables:[1,1],ridge:SLATES})
  m.loose('#363e45',PLAIN,()=>m.block(f,.15,w-.15,y+.2,y+h-.1,.03));m.loose(RED,WOOD,()=>{for(const u of [.1,w/2,w-.1])m.block(f,u-.1,u+.1,y,y+h,.12);for(const e of [0,h*.55,h-.18])m.block(f,0,w,y+e,y+e+.18,.12);const p=(u,e)=>o.spot(f,u,.2,y+h+e);k.polygon([p(.05,0),p(w-.05,0),p(w/2,rise-.15)])})
}

/** The high east wing and the round tower towards the Loire. */
function eastWing(k,m,o,t){
  const {loose}=m,{win}=t,W=19.3,E=33.5,N=-23.5,S=3,Y=10.7
  k.using(story(['East wing','Ostflügel'],['The highest roof of the castle rises over three storeys of brick with lozenges. Bombs of 1940 and 1944 hit this wing; it was rebuilt between 1948 and 1955.','Über drei Geschossen aus Backstein mit Rauten erhebt sich das höchste Dach des Schlosses. Bomben trafen den Flügel 1940 und 1944, zwischen 1948 und 1955 wurde er wieder aufgebaut.']),()=>{
    const w=west(W,N,S),e=east(E,N,S),n=north(N,W,E),O=[...[-7.4,-15.4].flatMap(v=>[7.7,4.5,1.2].flatMap(y=>win(w,v,y,1.6,y>7?1.8:2,{panes:3}))),...win(w,-21.8,8.2,.6,.8,{n:1,bars:[],panes:0}),[w.at(w.c(-11.4)),-.25,'segment',1.8,1.9,.5,'dark'],[w.at(w.c(-18.6)),.2,'rect',.7,.8,.4,'dark']],Q=[-.4,-10.2,-19.6].flatMap(v=>[8,4.4,.7].flatMap(y=>win(e,v,y,1.6,2.2,{panes:4}))),R=[...[21.6,24.6,27.6,30.6].flatMap(u=>win(n,u,4.6,.8,1.2,{n:1,bars:[],panes:2})),...win(n,29,7.7,1.5,1.8,{panes:3}),...win(n,23.6,1,1.5,2,{panes:3})]
    k.solid(box(W,N,E,S),-8,Y,{openings:[...O,...Q,...R]});t.lozenge(w,.9,19.4,.6,10,O,{c:1.55,h:1.5});t.lozenge(e,1.6,25.6,3.6,10,Q,{c:1.6,h:1.6});t.lozenge(n,1,13.2,2.8,10,R,{c:1.55,h:1.5})
    for(const f of [w,e,n]){o.lines(f,[[-.3,.5,.12],[3.55,.2,.14],[7.05,.2,.14],[Y-.35,.35,.28]]);loose('#ddd3ba',PLAIN,()=>m.block(f,0,f.long,-4,-.3,.08))}m.quoins(w,0,0,10.2,{w:.8});m.quoins(e,e.long,0,10.2,{w:.8});m.quoins(n,0,0,10.2,{w:.8});m.quoins(n,n.long,0,10.2,{w:.8})
    o.hip([P(E,N),P(E,S-.6),P(W,S-.6),P(W,N)],P(26.3,-17.4),P(26.3,-3.8),Y,25,{over:.35});for(const v of [-17.4,-3.8]){const [x,z]=P(26.3,v);t.rod(x,24.9,z,3.6)}
    for(const v of [-7.4,-15.4])dormer(k,m,o,...P(W+.15,v),bear(270),Y+.4,{w:2.3,h:2.9,rise:2.6,deep:3});t.stack(28.6,-1.2,1.3,2,16,26);t.stack(28.6,-9.6,1.3,1.8,16,26);t.stack(30.6,-21.3,1.6,1.2,10.5,21.6);t.stack(24.6,-13,1,1.4,20,25.8)
  })
  k.using(story(['Round tower','Rundturm'],['It marks the corner above the town, with lozenges of dark brick and an open lantern on its roof.','Er markiert die Ecke über der Stadt, mit Rauten aus dunklem Backstein und einer offenen Laterne auf dem Dach.']),()=>{
    const [x,z]=P(33.2,5.6),r=3.2,bs=[165,80],L=[[bear(165),1.7],[bear(80),1.7]],holes=bs.flatMap(b=>{const f=side(x,z,r,bear(b),1.7);return [[12.1,1.5],[9.1,1.7],[5.3,1.9]].flatMap(([y,h])=>win(f,.85,y,1,h,{panes:3}))});k.solid(drum(x,z,r,L,32),4.4,14.4,{openings:holes});k.solid(drum(x,z,r+.35,[[bear(165),1],[bear(205),1],[bear(80),1]],32),-9,4.5,{openings:[165,205,80].flatMap(b=>{const f=side(x,z,r+.35,bear(b),1);return o.cross(f,.5,2.2,.5,.6,{n:1,cross:[],rim:.18,panes:0,sill:false})})})
    // Lozenges around the shaft, between the windows.
    loose(DARK,BRICK,()=>{const n=16,p=(i,y)=>{const a=(i/n*360)/57.2958;return [x+Math.sin(a)*(r+.04),y,z-Math.cos(a)*(r+.04)]},H=1.45,near=i=>bs.some(b=>Math.abs((i/n*360-bear(b)+540)%360-180)<27);for(let i=0;i<n;i++)for(let j=0;j<6;j++){if(near(i+.5))continue;const y=4.9+j*H;for(const [a,b] of [[y,y+H],[y+H,y]]){const A=p(i,a),B=p(i+.5,(a+b)/2),E=p(i+1,b),up=v=>[v[0],v[1]+.13,v[2]];k.quad(B,A,up(A),up(B));k.quad(E,B,up(B),up(E))}}})
    loose(TRIM,PLAIN,()=>{for(const [y,q] of [[4.4,.45],[8.1,.12],[11.3,.12],[14.1,.3]])k.cone(x,z,r+.03,r+q,y,y+.3,32);k.cone(x,z,r+.42,r+.38,-.6,-.2,32)})
    o.bell(x,z,[[r+.5,14.35],[r*.86,15.4],[r*.52,18.6],[.95,22.4]]);o.lantern(x,z,.95,22.3,27.4,{tip:1.5});t.rod(x,27.2,z,5.4)
  })
}

/** Three stair towers to the court: eight sides below, a square chamber of brick on top. */
function stairs(k,m,o,t){
  const {loose,block}=m
  function tower(u,v,r,y1,y2,y3,{size=r*2+.5,holes={},door,ridge=.5,top=[],rods=1,high=3.6}){
    const c=P(u,v),o8=round(...c,r,8,bear(22.5)),look=f=>Math.round((Math.atan2(f.n[0],-f.n[1])*57.2958-32.5+720)%360/45)*45%360
    k.solid(o8,-4,y1-.9,{openings:facesOf(o8).flatMap(f=>{const b=look(f),l=f.long/2;return [...(holes[b]||[]).flatMap(([y,w,h,n=1])=>o.cross(f,l,y,Math.min(w,f.long-.5),h,{n,cross:[],rim:.18,panes:3,post:.12,sill:false,ink:TRIM})),...door===b?[[f.at(l),-.25,'round',.95,2.2,.4,'door']]:[]]})})
    for(const f of facesOf(o8)){m.quoins(f,0,-.3,y1-1,{w:.42,h:.55});m.quoins(f,f.long,-.3,y1-1,{w:.42,h:.55});o.lines(f,[[-.3,.6,.12],[4.1,.22,.16],[8.2,.2,.12]]);if(look(f)===door)loose(TRIM,PLAIN,()=>{const l=f.long/2;m.arch(f,l,-.25,1.5,.5,.2,.14,8);block(f,l-.75,l+.75,2.35,3.9,.06);k.beam(o.spot(f,l-.7,.12,2),o.spot(f,l,.12,3.5),.14,.12);k.beam(o.spot(f,l+.7,.12,2),o.spot(f,l,.12,3.5),.14,.12)})}
    const g=frame(...c,D.turn);loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)k.solid(i<2?round(...c,r+.1+i*.14,8,bear(22.5)):[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>P(u+a*(size/2-.36+i*.12),v+b*(size/2-.36+i*.12))),y1-1.1+i*.3,y1-.8+i*.3)});void g
    const h=size/2,B=[u-h,v-h,u+h,v+h],fs={0:north(B[1],B[0],B[2]),90:east(B[2],B[1],B[3]),180:south(B[3],B[0],B[2]),270:west(B[0],B[1],B[3])};k.solid(box(...B),y1,y2,{openings:top.flatMap(b=>o.cross(fs[b],fs[b].long/2-(b||rods>1?0:.95),y1+(y2-y1)*.35,.6,.9,{n:1,cross:[],rim:.2,panes:0,sill:false}))})
    o.lines(fs[0],[[y2-.2,.2,.15]]);o.hip(box(...B),P(u-ridge,v),P(u+ridge,v),y2,y3,{over:.3});(rods>1?[u-ridge,u+ridge]:[u]).forEach(q=>{const [x,z]=P(q,v);t.rod(x,y3-.1,z,high)})
  }
  k.using(story(['Stair tower','Treppenturm'],['Eight sides carry a square chamber of brick, and a small round turret leads up to it. The sign of a clock is laid in dark brick.','Acht Seiten tragen eine quadratische Kammer aus Backstein, und ein kleiner runder Turm führt zu ihr hinauf. Das Zeichen einer Uhr ist in dunklem Backstein gelegt.']),()=>{
    tower(-4.2,-3,2.15,12.4,15.3,20.2,{size:4.4,ridge:.25,high:5,top:[0,270,90],door:315,holes:{45:[[1.5,.6,1],[4.7,.6,.9],[6.8,.6,.9],[9.6,.6,1]],315:[[2.7,1.1,1.1,2],[4.9,1.1,1,2],[7,1.1,1,2],[9.4,.6,1]],0:[[9.8,.6,1]],90:[[5.2,.6,.8],[8.8,.5,.8]]}});t.turret(-1.5,-2,1,[9.2,10,16.5,21],50,[11,13.1,15.1],[12.6,14.6]);k.solid(box(-2.4,-2.7,-.5,-.4),-1,9.8);m.quoins(east(-.5,-2.7,-.4),2.3,-.3,9.4,{w:.5})
    // The clock, a ring with a sloping hand.
    const f=north(-5.22,-6.4,-2);loose('#d9cbb4',PLAIN,()=>{const p=a=>o.spot(f,f.long/2+.95+Math.sin(a)*.95,.03,13.8+Math.cos(a)*.95);for(let i=0;i<18;i++)k.beam(p(i/18*6.2832),p((i+1)/18*6.2832),.1,.05);k.beam(o.spot(f,f.long/2+1.2,.03,14.4),o.spot(f,f.long/2+.95,.03,13.1),.08,.05)})
  })
  k.using(story(['North-west stair tower','Nordwestlicher Treppenturm'],['Its door in the shape of late Gothic stands at the end of the long wing, close to the church.','Seine spätgotische Tür steht am Ende des langen Flügels, nahe der Kirche.']),()=>{tower(-41,-4.7,2.15,12.3,15.7,20.4,{size:4.4,ridge:.3,rods:2,top:[0,270],door:45,holes:{45:[[4.6,1.1,1.1,2],[7,1.1,1.1,2]],315:[[2.1,.65,1.1],[4.5,.65,1.1],[7,.65,1.1],[9.4,.65,1]],90:[[8.8,.55,1]]}});t.turret(-43.2,-2.9,.95,[9,10,16.2,20],270,[11,13.4],[12.4])})
  k.using(story(['Eastern stair tower','Östlicher Treppenturm'],['In the corner of the two wings, with wide windows beside each other on every landing.','Im Winkel der beiden Flügel, mit breiten Fenstern auf jedem Absatz.']),()=>{
    const a=16.1,b=20,n=north(-4.2,a,b),c=n.c(17.8);k.solid(box(a,-4.2,b,.2),-3,13.6,{openings:[...[4,6.9,9.8].flatMap(y=>o.cross(n,c,y,1.7,1.4,{n:2,cross:[],rim:.2,panes:3,post:.14,sill:false})),[n.at(c),-.25,'segment',1.3,2.2,.4,'door']]});m.quoins(n,n.long,-.3,12.8,{w:.6});m.quoins(n,0,-.3,12.8,{w:.6});o.lines(n,[[3.4,.22,.16],[6.4,.18,.12],[9.2,.18,.12]]);loose(TRIM,PLAIN,()=>{block(n,0,n.long,-.4,3.4,.03);for(let i=0;i<3;i++)k.solid(box(a-.12-i*.12,-4.3-i*.12,b,.2),12.7+i*.3,13+i*.3)})
    const q=[a-.45,-4.65,b+.2,.4],f=north(q[1],q[0],q[2]);k.solid(box(...q),13.6,17.3,{openings:o.cross(f,f.c(18.8),15.2,.6,.9,{n:1,cross:[],rim:.2,panes:0,sill:false})});o.hip(box(...q),P(17.4,-2.1),P(18.9,-2.1),17.3,22,{over:.28});for(const u of [17.4,18.9]){const [x,z]=P(u,-2.1);t.rod(x,21.9,z,3)}t.turret(15.6,-3.3,1.1,[8.6,9.8,18,23],0,[12.4,15.9],[13.6]);t.stack(20.6,-.8,1.2,1.2,15,23.2)
  })
}

/** The older tower on the front to the Loire, plastered in a light colour. */
function annex(k,m,o,t){
  const {win}=t,W=-34.7,E=-26.6,S=13.5,Y=12.9
  k.using({...story(['South tower','Südturm'],['A plain square tower in light plaster breaks the long front of brick.','Ein schlichter viereckiger Turm mit hellem Putz unterbricht die lange Backsteinfront.']),ink:PLASTER,kind:6},()=>{
    const s=south(S,W,E);k.solid(box(W,8,E,S),-9,Y,{openings:[...win(s,-31.6,9.5,1.6,1.9,{panes:3}),...win(s,-31.6,6,1.6,1.9,{panes:3}),...win(s,-31.7,2.9,.75,1.8,{n:1,panes:3}),[s.at(s.c(-29.2)),2.9,'rect',.35,1.9,.3,'pane'],[s.at(s.c(-29.2)),.8,'slit',.12,1.6,.3,'dark'],[s.at(s.c(-31.7)),.9,'slit',.14,.7,.3,'dark'],[west(W,8,S).at(2.6),7,'rect',.6,.9,.3,'pane']]});m.quoins(s,0,-4,12.6,{w:.5,out:.03});m.quoins(s,s.long,-4,12.6,{w:.5,out:.03})
    o.hip([P(W,3),P(W,S),P(E,S),P(E,3)].slice().reverse(),P(-30.6,3),P(-30.6,10.6),Y,17.6,{gables:[1,0],over:.35});k.solid(box(-28.3,8.6,-26.2,10.9),-6,17.4,{openings:[[east(-26.2,8.6,10.9).at(1.1),15.9,'rect',.4,.7,.3,'dark'],...[3,6.5,10].map(y=>[east(-26.2,8.6,10.9).at(1.1),y,'rect',.3,.7,.3,'dark'])]});o.hip(box(-28.3,8.6,-26.2,10.9),P(-27.25,9.75),P(-27.25,9.75),17.4,20.1,{over:.25})
  });t.stack(-33.9,12.2,1.5,1.1,12.5,18.9)
}

/** Church of Joan of Arc: tower of the 15th century, the rest rebuilt in brick after the war. */
function church(k,m,o,t){
  const {loose,block}=m,{P,box}=C,S=sides(C),lancet=(f,u,y,w,h)=>[[f.at(u),y,'pointed',w,h,.4,'pane']]
  k.using({...story(['Church of Joan of Arc','Kirche der Jeanne d’Arc'],['The bell tower is of the 15th century. The church beside it was a ruin after the Second World War, rose again in brick and was dedicated to Joan of Arc in 1954.','Der Glockenturm stammt aus dem 15. Jahrhundert. Die Kirche daneben war nach dem Zweiten Weltkrieg eine Ruine, wurde in Backstein wieder aufgebaut und 1954 Jeanne d’Arc geweiht.']),ink:CHURCH,kind:BRICK},()=>{
    // Nave with seven gabled bays on each side.
    k.solid(box(-85.5,-33.1,-61.5,-13.9),-3,10);o.hip([P(-85.5,-34.2),P(-61,-34.2),P(-61,-12.8),P(-85.5,-12.8)],P(-85.5,-23.6),P(-55,-23.6),12.4,21.8,{gables:[1,1],over:.1})
    for(const f of [S.south(-13,-85.5,-61.5),S.north(-34,-85.5,-61.5)]){const e=f.long/7;for(let i=0;i<7;i++){const g=f.part(i*e,(i+1)*e);k.plate(g.frame(e/2,-.3),[[-e/2,-2],[e/2,-2],[e/2,11],[0,13.4],[-e/2,11]],[[[-.55,3.8],[.55,3.8],[.55,10],[0,11],[-.55,10]]],.7);loose('#3a4146',PLAIN,()=>block(g,e/2-.6,e/2+.6,3.7,10.9,-.5,-.6));loose(CHURCH,BRICK,()=>{block(g,-.35,.35,-2,11.2,.55);const p=(u,y)=>o.spot(g,u,.1,y);k.beam(p(0,11.1),p(e/2,13.55),.5,.3);k.beam(p(e,11.1),p(e/2,13.55),.5,.3)});const q=(u,v,y)=>{const [x,z]=g.at(u,v);return [x,y,z]};k.using({ink:SLATES,kind:SLATE},()=>{o.up(q(0,0,11),q(e/2,0,13.4),q(e/2,-3.6,14.6));o.up(q(e/2,0,13.4),q(e,0,11),q(e/2,-3.6,14.6));o.up(q(0,0,11),q(e/2,-3.6,14.6),q(0,-3.6,14.2));o.up(q(e,0,11),q(e/2,-3.6,14.6),q(e,-3.6,14.2))})}}
    // Transept and choir.
    const s=S.south(-9.5,-62,-44.5),n=S.north(-38.5,-62,-44.5),e=S.east(-40,-31,-17);for(const [f,l] of [[s,17.5],[n,17.5]])void l;k.solid(box(-62,-38.5,-44.5,-9.5),-3,14.2,{openings:[...[4.5,8.8,13].flatMap(u=>[...lancet(s,u,2.5,1.2,9.5),...lancet(n,u,2.5,1.2,9.5)])]});o.hip([P(-62.2,-38.7),P(-62.2,-9.3),P(-44.3,-9.3),P(-44.3,-38.7)].slice().reverse(),P(-55,-32.5),P(-55,-15.5),14.2,21.8,{over:.3});for(const f of [s,n])for(const u of [2.3,6.6,10.9,15.2])block(f,u-.4,u+.4,-2,12.6,.5,-.1,.9)
    k.solid(box(-44.6,-31,-40,-17),-3,14.4,{openings:[3.5,7,10.5].flatMap(u=>lancet(e,u,4,1.3,8.2))});o.hip([P(-55,-31.2),P(-39.8,-31.2),P(-39.8,-16.8),P(-55,-16.8)],P(-55,-24),P(-45,-24),14.4,21.4,{over:.3})
    // Low aisle to the south and the chapel with eight sides.
    k.solid(box(-85,-13,-62,-6.2),-3,3.4,{openings:[3,7,11,15,19].map(u=>[S.south(-6.2,-85,-62).at(u),.6,'rect',.9,1.9,.3,'pane'])});loose('#8a8d8c',CLOTH,()=>k.lid(box(-85.3,-13,-61.7,-5.9),3.45));loose('#5d4b40',PLAIN,()=>k.solid(box(-85.4,-13,-61.6,-5.8),3.1,3.44))
    const c=P(-88,-11.8),r=3.7,q=round(...c,r,8,149.3);k.solid(q,-3,6.6,{openings:facesOf(q).flatMap(f=>[-.8,0,.8].map(a=>[f.at(f.long/2+a),4,'rect',.42,1.9,.3,'pane']))});loose(CHURCH,BRICK,()=>{for(const f of facesOf(q)){block(f,0,f.long,6.2,6.7,.2);block(f,0,f.long,3.4,3.65,.12)}});k.using({ink:'#ad8069',kind:TILES},()=>{const a=round(...c,r+.4,8,149.3);a.forEach((p,i)=>o.up(at(p,6.7),at(a[(i+1)%8],6.7),[c[0],10.4,c[1]]))})
  })
  k.using({ink:GREY,kind:ASHLAR},()=>{
    const [a,b,c,d]=[-95.5,-28.8,-85.6,-17.6],Y=29.4,fs=[S.south(d,a,c),S.north(b,a,c),S.west(a,b,d),S.east(c,b,d)];k.solid(box(a,b,c,d),-3,Y,{openings:fs.flatMap((f,i)=>[...[-1.9,0,1.9].flatMap(u=>[[f.at(f.long/2+u),23.6,'pointed',1.15,4.4,.5,'dark']]),...i===2?[[f.at(f.long/2),-.2,'pointed',2.2,4.2,.7,'door'],[f.at(f.long/2),8,'pointed',2.2,5,.5,'pane']]:i?[]:[[f.at(f.long/2),18.6,'rect',1.1,1.8,.4,'dark']]])})
    for(const f of fs){for(const u of [.75,f.long-.75]){block(f,u-.75,u+.75,-3,15.5,1.3,-.1,1.7);block(f,u-.7,u+.7,15.5,27.2,.9,-.1,1.1)}loose('#ddd5c2',PLAIN,()=>{for(const y of [15.4,22.6])block(f,-.6,f.long+.6,y,y+.3,.3);block(f,-.1,f.long+.1,Y-.35,Y,.4);for(const u of [-1.9,0,1.9])m.arch(f,f.long/2+u,23.6,27,.62,.14,.08,8)});loose('#4a4d50',PLAIN,()=>{for(const u of [-1.9,0,1.9])for(let i=0;i<5;i++)block(f,f.long/2+u-.55,f.long/2+u+.55,23.9+i*.72,24.2+i*.72,-.15,-.4,-.05)})}
    {const f=fs[0],p=q=>o.spot(f,f.long/2+Math.sin(q)*1.05,.08,21.2+Math.cos(q)*1.05);loose('#b99a52',PLAIN,()=>{for(let i=0;i<16;i++)k.beam(p(i/16*6.2832),p((i+1)/16*6.2832),.14,.08);k.beam(o.spot(f,f.long/2,.09,21.2),o.spot(f,f.long/2+.6,.09,21.7),.1,.05);k.beam(o.spot(f,f.long/2,.09,21.2),o.spot(f,f.long/2,.09,20.4),.1,.05)})}
    // Roof in a curve, lantern and cross.
    const M=[(a+c)/2,(b+d)/2],w=(c-a)/2,h=(d-b)/2,L=[[1.09,Y-.1],[.84,31.6],[.52,35.6],[.2,41.6]].map(([q,y])=>[box(M[0]-w*q,M[1]-h*q,M[0]+w*q,M[1]+h*q),y]);k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<3;i++)for(let j=0;j<4;j++){const e=(j+1)%4;o.up(at(L[i][0][j],L[i][1]),at(L[i][0][e],L[i][1]),at(L[i+1][0][e],L[i+1][1]),at(L[i+1][0][j],L[i+1][1]))}k.lid(L[0][0],L[0][1],[],true)})
    const [x,z]=P(...M);o.lantern(x,z,1,41.5,47.2,{tip:.5});o.bell(x,z,[[1.15,46],[.5,47.6],[.05,50]],{n:8});loose('#4a525b',IRON,()=>{k.beam([x,49.8,z],[x,53.4,z],.08);k.beam([x-.5,52.2,z],[x+.5,52.2,z],.07);k.cone(x,z,.1,.18,53.3,53.7,6)})
    const g=P(-85.2,-29.4);k.using({ink:SLATES,kind:SLATE},()=>k.solid(round(...g,1.3,8),28.8,32.4));k.solid(round(...g,1.25,8),-3,29);o.bell(...g,[[1.55,32.3],[.9,33.6],[.05,36.2]],{n:8});for(const f of fs){const s=f.at(f.long/2,-2.1);m.dormer(...s,Math.atan2(f.n[0],-f.n[1])*57.2958,33.2,{w:.9,h:.9,deep:1.6,ink:SLATES,kind:SLATE})}
  })
}

/** Terrace of brick paving before the front, on walls above the town. */
function terrace(k,m,o,t){
  const {loose,block}=m
  k.using({...story(['Terrace','Terrasse'],['Walls of rough stone carry the terrace above the roofs of the town and the Loire.','Mauern aus rauem Stein tragen die Terrasse über den Dächern der Stadt und der Loire.']),ink:WALL,kind:RUBBLE},()=>{
    const wall=(list,y0,y1)=>{for(let i=0;i<list.length-1;i++){const f=face(P(...list[i]),P(...list[i+1]));k.solid([f.at(-.05),f.at(f.long+.05),f.at(f.long+.05,-.7),f.at(-.05,-.7)],y0,y1);loose('#a89d86',PLAIN,()=>block(f,-.1,f.long+.1,y1,y1+.16,.1,-.8))}}
    wall([[-22.8,17],[-22.8,26],[-18,26.4],[3.6,23.4],[4.4,20.4],[18.6,16.2],[20.6,24.6],[23,25.4],[32.6,18.6],[38.6,7.6],[39.6,-24]],-20,-3.3);wall([[-44.5,15.5],[-44,22.8],[-24.5,24.6],[-22.8,23]],-14,-5);wall([[-47,27],[-26,28.4],[-14,32]],-20,-11.2)
    for(let u=-19;u<2;u+=4.2){const v=26.5-(u+18)*.139;k.solid(box(u,v,u+1.1,v+1.2),-18,-5.6)}
  })
  loose('#bb8a76',CLOTH,()=>{k.lid(ring([[-22,10],[33,10],[37.6,8],[32,17.8],[22.6,24.4],[19.4,15],[3.6,19.4],[2.8,22.4],[-18,25.4],[-22,25]].reverse()),-4.18);k.lid(box(36,-22,38.6,6),-2.55)});loose('#e2d8c4',CLOTH,()=>{for(const u of [-20.5,-10,.5,9,19,27])k.lid(box(u,10.2,u+.45,14.8),-4.13)})
  loose(HEDGE,LEAVES,()=>{for(const [a,b,c,d] of [[-20,9.4,1,10.4],[4,9.4,30,10.2],[-21.5,24.4,-17,25.4],[-41,21.4,-25,22.4]])k.solid(box(a,b,c,d),a<-40?-6.4:-4.3,a<-40?-5:-3.3)})
}

function yard(k,m,o,t){
  const {loose,block}=m
  loose('#d9cfbb',CLOTH,()=>{k.lid(ring([[-37,-11.5],[-5,-11.5],[-5,-24],[19,-24],[19,-1],[0,-1],[0,-6],[-37,-6]].reverse()),-.24)})
  loose(HEDGE,LEAVES,()=>{k.solid(box(-37.5,-6,-8.5,-4.2),-.5,.75);k.solid(box(-5,-24,-4,-12.5),-.5,.6);k.solid(box(-37,-12.6,-13,-11.8),-.5,.2)});loose('#a784a8',LEAVES,()=>{for(let i=0;i<22;i++){const [x,z]=P(-37+k.roll()*28,-5.9+k.roll()*1.4);k.cone(x,z,.28,.1,.7,1,5)}})
  {const [x,z]=P(-29.5,-16.6);loose('#6d5c46',WOOD,()=>k.cone(x,z,.3,.2,-.5,4,7));loose('#587539',LEAVES,()=>{for(const [a,b,y,r] of [[0,0,3.2,3],[1.6,.8,4.6,2.3],[-1.5,-.9,5,2.3],[0,.3,6.8,2]]){k.cone(x+a,z+b,r*.55,r,y,y+r*.55,9);k.cone(x+a,z+b,r,r*.75,y+r*.55,y+r*1.15,9);k.cone(x+a,z+b,r*.75,.2,y+r*1.15,y+r*1.7,9)}})}
  // A stag of bronze on its base.
  const stag=(u,v,y,s=1)=>loose('#4d6f66',PLAIN,()=>{const p=(a,h,b=0)=>at(P(u+a*s,v+b*s),y+h*s);k.beam(p(-.9,1.5),p(.7,1.6),.5*s,.62*s);for(const [a,b] of [[-.8,.18],[-.65,-.18],[.55,.18],[.7,-.18]]){k.beam(p(a,1.35,b),p(a+.12,.7,b),.17*s);k.beam(p(a+.12,.7,b),p(a,0,b),.1*s)}k.beam(p(.65,1.7),p(1.15,2.45),.3*s,.36*s);k.beam(p(1.05,2.5),p(1.6,2.35),.22*s,.24*s);for(const b of [-1,1]){k.beam(p(1.1,2.6,b*.08),p(.85,3.15,b*.35),.07*s);k.beam(p(.85,3.15,b*.35),p(1.05,3.7,b*.45),.06*s);k.beam(p(.95,2.95,b*.24),p(1.35,3.2,b*.35),.05*s);k.beam(p(.88,3.25,b*.36),p(.6,3.55,b*.5),.05*s)}})
  loose('#c9bfa9',PLAIN,()=>{k.solid(box(8.6,-13,11.4,-11.4),-.5,.55);k.solid(box(8.4,-13.2,11.6,-11.2),.45,.65)});stag(9.8,-12.2,.65,.95);stag(-19,-17,-.3,.95);loose('#6d8a45',LEAVES,()=>k.lid(box(6,-15,14,-9),-.18));loose(HEDGE,LEAVES,()=>{for(const [a,b,c,d] of [[5.6,-15.4,14.4,-15],[5.6,-9,14.4,-8.6],[5.6,-15.4,6,-8.6]])k.solid(box(a,b,c,d),-.4,.2)})
  void block
}

export const castle=surveyed({
  id:'gien',name:['Château de Gien','Schloss Gien'],place:['Gien, France','Gien, Frankreich'],spot:[2.63162,47.68478],zero:149,survey:170,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,box(-45,14,40,28),box(-36,-22,-22,-10)]),
  level:[[ring([[-21.8,10],[33,10],[36,8],[31,17],[23,23],[20,14],[3,18],[2,21],[-18,24],[-21.8,24]]),-4.3],[box(34.8,-22,38,5),-2.7],[box(-43,16.5,-24.5,21.8),-6.3]],
  look:{loose:true,wall:['#dccfba',6],trim:'#d9cfbd',eaves:(x,y,z)=>Math.hypot(x,z)<105?.3:0,windows:{wide:.9,high:1.5,every:16,story:4.4},parts:[]},
  more,
  about:['The ground, trees and the houses of the town come from the laser survey of the French mapping agency, and so do the outlines of castle, church and terraces and the heights of walls and roofs. Fronts, stair towers, dormers and chimneys are drawn by hand after photographs, to about half a metre. The patterns in the brick are simplified to lozenges. The points of the towers, which the laser misses, are measured in photographs. Estimated are the north and east fronts of the east wing and the north side of the church. The inside is not shown.','Gelände, Bäume und die Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse von Schloss, Kirche und Terrassen und die Höhen der Mauern und Dächer. Fronten, Treppentürme, Gauben und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Muster im Backstein sind zu Rauten vereinfacht. Die Spitzen der Türme, die der Laser nicht erfasst, sind in Fotografien gemessen. Geschätzt sind die Nord- und die Ostfront des Ostflügels und die Nordseite der Kirche. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle and its church above the town and the Loire.','Das Schloss und seine Kirche über der Stadt und der Loire.']]],
  mini:{view:[[4,2,2],205,24,190],foot:-6},home:[[-14,4,-8],200,10,180],cover:[[-10,5,-6],196,11,150],
  sights:[[['From the Loire','Von der Loire'],[-22,8,-12],212,7,165],[['Court','Hof'],[5,6,3],25,9,33],[['Stair tower','Treppenturm'],[-4,8,-5],55,8,30],[['Round tower','Rundturm'],[22,9,16],150,5,62],[['Church','Kirche'],[-50,14,-50],262,12,100],[['From above','Von oben'],[-16,0,-12],185,48,190]],
  story:[['Anne de Beaujeu, daughter of Louis XI, received the county of Gien in 1481 and ruled France for her young brother from 1483 to 1488. She built this castle on the site of an older fortress.','Anne de Beaujeu, Tochter Ludwigs XI., erhielt 1481 die Grafschaft Gien und regierte Frankreich von 1483 bis 1488 für ihren jungen Bruder. Sie baute dieses Schloss an der Stelle einer älteren Festung.'],
    ['Its walls are of brick; stones fired longer are darker and form the patterns. The department has owned it since 1823. From 1826 it housed an office of the prefecture and a court of law, and a prison stood in place of a ruined wing until 1926.','Die Mauern sind aus Backstein; länger gebrannte Steine sind dunkler und bilden die Muster. Seit 1823 gehört das Schloss dem Département. Ab 1826 zogen Unterpräfektur und Gericht ein, und an der Stelle eines verfallenen Flügels stand bis 1926 ein Gefängnis.'],
    ['Bombs damaged castle and church in June 1940 and July 1944. The architect Paul Gélis and his brother repaired the castle between 1948 and 1955. Since 1952 it has been a museum of hunting.','Im Juni 1940 und im Juli 1944 beschädigten Bomben Schloss und Kirche. Der Architekt Paul Gélis und sein Bruder stellten das Schloss zwischen 1948 und 1955 wieder her. Seit 1952 ist es ein Museum der Jagd.']],
  sources:[['Ministry of Culture: the château de Gien, study (French)','https://www.culture.gouv.fr/content/download/276747/3205772'],['Loire Valley: château-musée de Gien','https://loirevalley-france.co.uk/cultural-sites/chateau-musee-de-gien-chasse-histoire-et-nature-en-val-de-loire']]
})
