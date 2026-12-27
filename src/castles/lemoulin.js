import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,grow,IRON,LEAVES,PLAIN,rect,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. u runs along the gatehouse to the east-south-east,
// v from the gatehouse over the court to the south. 0 is just under the court, 88.4 m above the sea; the water lies 2.7 m lower.
const D=turned(-10,19,111),{P,F,box,ring}=D
const BRICKS='#bb988b',DARK='#7f7276',TRIM='#eee4cc',STONE='#d6ccb6',WALL='#b9ae98',SLATES='#5e646c',LEAD='#7b848d',CHIMNEY='#b3887a',SAND='#ddd0b6',HEDGE='#4c6635',RED='#8d3a35',WATER=-2.3,FOOT=-3.8
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-34,-14],[-8,-14],[2,-20],[14,-14],[26,4],[14,40],[10,60],[-6,56],[-44,42],[-40,24]]]
const ISLE=[[-20.9,-20.4],[24.5,-20.4],[24.5,25],[-21.6,25]]
const MOAT=[[-37,-33],[-27,-32],[-12,-26],[-1,-20],[3.4,-14.6],[8.6,-13.4],[20,-13.6],[28,-10],[36,-2],[37,10],[35,24],[28,38],[22,54],[15,66],[-6,62],[-30,55],[-60,45],[-62,38],[-55,20],[-48,4],[-42,-15]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of the plan by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground,p){k.using({ink:BRICKS,kind:BRICK},()=>{const m=mason(k,{stone:BRICKS,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:TRIM,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,...tools(k,m,o)}
  dwelling(kit);chapel(kit);gatehouse(kit);corner(kit);walls(kit,p);yard(kit)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Light stones around an opening, long and short in turn. */
  const chain=(f,u,y0,y1,w,s1=.55)=>loose(TRIM,PLAIN,()=>{const n=Math.max(2,Math.round((y1-y0)/.45)),e=(y1-y0)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=u+s*w/2,b=u+s*(w/2+(i%2?s1:.26));block(f,Math.min(a,b),Math.max(a,b),y0+i*e+.015,y0+(i+1)*e-.015,.05)}block(f,u-w/2-.34,u+w/2+.34,y1,y1+.28,.07);block(f,u-w/2-.3,u+w/2+.3,y0-.24,y0-.02,.14)})
  const win=(f,c,y,w=1.3,h=1.7,{n=w>.9?2:1,bars=[.58],panes=3,plain=false}={})=>{const u=f.c?f.c(c):c;if(!plain)chain(f,u,y,y+h,w,w>.9?.55:.45);return o.cross(f,u,y,w,h,{n,cross:bars,rim:plain?.16:0,panes,post:.13,sill:false,ink:TRIM,deep:.3})}
  const hole=(f,c,y,w=.34,h=.3,back='dark')=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>{block(f,u-w/2-.17,u-w/2,y-.12,y+h+.14,.04);block(f,u+w/2,u+w/2+.17,y-.12,y+h+.14,.04);block(f,u-w/2,u+w/2,y-.12,y,.04);block(f,u-w/2,u+w/2,y+h,y+h+.14,.04)});return [[f.at(u),y,'rect',w,h,.4,back]]}
  /** Lozenges of dark bricks on a front, where no window stands. */
  const lozenge=(f,u0,u1,y0,y1,open=[],{c=1.15,h=1.25,ink=DARK,w=.1}={})=>loose(ink,BRICK,()=>{const n=Math.max(1,Math.round((u1-u0)/c)),r=Math.max(1,Math.round((y1-y0)/h)),a=(u1-u0)/n,b=(y1-y0)/r,free=(u,y)=>!open.some(([p,v,,q,e])=>{const s=(p[0]-f.at(0)[0])*f.d[0]+(p[1]-f.at(0)[1])*f.d[1],t=Math.abs((p[0]-f.at(0)[0])*f.n[0]+(p[1]-f.at(0)[1])*f.n[1]);return t<.5&&Math.abs(s-u)<q/2+a*.5+.3&&y+b*.5>v-.25&&y-b*.5<v+e+.3})
    const bar=(p,q,s,e)=>{const l=Math.hypot(s-p,e-q),x=-(e-q)/l*w/2,y=(s-p)/l*w/2,g=(i,j)=>{const [c,d]=f.at(i,.025);return [c,j,d]};k.quad(g(p-x,q-y),g(s-x,e-y),g(s+x,e+y),g(p+x,q+y))}
    for(let i=0;i<n;i++)for(let j=0;j<r;j++){const u=u0+(i+.5)*a,y=y0+(j+.5)*b;if(!free(u,y))continue;bar(u-a/2,y,u,y+b/2);bar(u,y+b/2,u+a/2,y);bar(u-a/2,y,u,y-b/2);bar(u,y-b/2,u+a/2,y)}})
  /** The same around a tower. */
  const net=(x,z,r,y0,y1,n,h,skip=()=>false)=>loose(DARK,BRICK,()=>{const p=(i,y)=>{const a=i/n*6.28319;return [x+Math.sin(a)*(r+.03),y,z-Math.cos(a)*(r+.03)]},up=v=>[v[0],v[1]+.12,v[2]];for(let i=0;i<n;i++)for(let j=0;j<Math.round((y1-y0)/h);j++){if(skip((i+.5)/n*360,y0+(j+.5)*h))continue;const y=y0+j*h;for(const [a,b] of [[y,y+h],[y+h,y]]){const A=p(i,a),B=p(i+.5,(a+b)/2),E=p(i+1,b);k.quad(B,A,up(A),up(B));k.quad(E,B,up(B),up(E))}}})
  /** A chimney of brick with a few belts. */
  const stack=(u,v,l,w,y0,y1,{foot=0}={})=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink:CHIMNEY,kind:BRICK},()=>{k.box(g,l,w,y0,y1-.2);if(foot)k.box(g,l+.35,w+.3,y0,foot)});loose(CHIMNEY,BRICK,()=>{k.box(g,l+.14,w+.14,y1-.7,y1-.55);k.box(g,l+.2,w+.2,y1-.25,y1);if(foot){k.box(g,l+.45,w+.4,foot-.1,foot+.12)}});loose('#2f2c2a',PLAIN,()=>k.box(g,l-.35,w-.35,y1-.05,y1+.03))}
  /** A cross of leaves on the point of a gable. */
  const flower=([x,z],y,h=1.2)=>loose(TRIM,PLAIN,()=>{k.cone(x,z,.16,.07,y-.1,y+h*.35,6);k.cone(x,z,.07,.07,y+h*.3,y+h,6);for(const t of [0,90]){const g=frame(x,z,D.turn+t);k.box(g,h*.5,.13,y+h*.52,y+h*.68)}k.cone(x,z,.1,.03,y+h*.9,y+h*1.12,6)})
  /** Small leaves along the slopes of a gable, from its foot to its top. */
  const leaves=(f,y,top,mid=f.long/2,n=4)=>loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++)for(const s of [0,f.long]){const t=(i+.4)/n,u=s+(mid-s)*t,b=y+(top-y)*t,q=o.spot(f,u,-.12,b);k.beam(q,o.spot(f,u+(s?1:-1)*.4,-.12,b+.32),.2,.2)}})
  const spike=(x,y,z,h=1.6)=>loose('#4a525b',IRON,()=>{k.cone(x,z,.12,.05,y-.2,y+h*.4,6);k.cone(x,z,.07,.2,y+h*.35,y+h*.45,7);k.cone(x,z,.2,.05,y+h*.45,y+h*.6,7);k.cone(x,z,.05,.14,y+h*.68,y+h*.76,6);k.cone(x,z,.14,.02,y+h*.76,y+h,6)})
  /** A roof whose slopes run from a ring up to a ridge from a to b, both [u, v]. */
  const loft=(r,y,a,b,top,{over=.3,ink=SLATES}={})=>k.using({ink,kind:SLATE},()=>{const q=grow(r,over),A=P(...a),B=P(...b),ex=B[0]-A[0],ez=B[1]-A[1],l=ex*ex+ez*ez||1,on=([x,z])=>{const t=Math.max(0,Math.min(1,((x-A[0])*ex+(z-A[1])*ez)/l));return [A[0]+ex*t,top,A[1]+ez*t]};q.forEach((c,i)=>{const d=q[(i+1)%q.length],s=on(c),e=on(d),v=y-over*.9;Math.hypot(s[0]-e[0],s[2]-e[2])<.02?o.up(at(c,v),at(d,v),s):o.up(at(c,v),at(d,v),e,s)});k.lid(q,y-over*.9,[],true)})
  /** A dormer of stone and brick that stands on the wall, with a pointed gable. */
  function tall(f,u,w,y0,y1,top,open,{deep=2.6,back=2,ink=TRIM}={}){
    const g=f.part(u-w/2,u+w/2,.04),q=[g.at(0),g.at(w),g.at(w,-deep),g.at(0,-deep)];k.using({ink,kind:ASHLAR},()=>{k.solid(q,y0,y1,{openings:open(g,w/2)});m.gable(g,y1-.05,top,{thick:.35,cope:TRIM,copeWide:.2})});loose(BRICKS,BRICK,()=>{const h=top-y1;k.polygon([[.42,.25],[w-.42,.25],[w/2,h*.72]].map(([a,b])=>o.spot(g,a,.03,y1+b)));block(g,.4,w-.4,y0+.15,y0+.75,.02)})
    leaves(g,y1,top,w/2,3);flower(g.at(w/2,-.15),top,.95);const s=g.at;o.hip([s(0,-.2),s(0,-deep-back),s(w,-deep-back),s(w,-.2)],s(w/2,-.2),s(w/2,-deep-back),y1+.1,top-.35,{over:.08,gables:[1,1],ridge:SLATES})
  }
  return {chain,win,hole,lozenge,net,stack,flower,leaves,spike,loft,tall}
}

/** The dwelling of the lord: a block with a high roof, a stair to the court and a round tower to the moat. */
function dwelling({k,m,o,win,hole,lozenge,net,stack,flower,leaves,spike,loft,tall}){
  const {loose,block}=m,W=-16.3,E=-5.7,N=-6.2,S=7.9,Y=11.3
  k.using(story(['Dwelling','Wohnbau'],['The lord lived here, apart from the gate, in a tall house of brick. Dark bricks draw lozenges between corners and windows of light stone.','Hier wohnte der Schlossherr, getrennt vom Tor, in einem hohen Haus aus Backstein. Dunkle Ziegel zeichnen Rauten zwischen Ecken und Fenstern aus hellem Stein.']),()=>{
    const e=east(E,N,S),s=south(S,W,E),n=north(N,W,E),w=west(W,N,S)
    const O=[...win(e,4.85,2.8,1.3,1.8),...win(e,4.85,6.2,1.3,1.65),...win(e,4.85,9.4,1.3,1.6),...win(e,-2.45,2.7,1.3,1.85),...win(e,-2.1,6.2,.65,1.6),...win(e,-2.7,9.3,.65,1.6)]
    const Q=[...[1.9,4.9,7.8].flatMap(y=>win(n,-12.9,y,1.25,1.7)),...win(n,-12.9,1.9+7.4,1.25,1.5)].filter(q=>q[1]!==9.3),R=[...win(w,5.4,2.6,.9,2,{n:1}),...win(w,5.4,7,.8,1.5,{n:1})],T=[...hole(s,-9.6,.75,.6,.6),...hole(s,-7.6,.75,.6,.6),[s.at(s.c(-6.5)),1.9,'rect',.55,1.7,.12,'stone']]
    k.solid(box(W,N,E,S),-1,Y,{openings:[...O,...Q,...R,...T]});for(const f of [e,s,n,w]){loose(STONE,ASHLAR,()=>f===s?0:block(f,0,f.long,-.4,1.55,.09));for(const u of [0,f.long])m.quoins(f,u,1.6,Y-.3,{w:.75,h:.47});o.lines(f,[[Y-.3,.3,.2]])}
    loose(STONE,ASHLAR,()=>{for(const [a,b] of [[W,-10.1],[-9.1,-8.1],[-7.1,E]])block(s,s.c(a),s.c(b),-.4,1.55,.09)})
    lozenge(s,1,s.long-1,2.2,10.6,T);lozenge(e,.9,3.6,2.3,10.7,O);lozenge(e,e.c(-.8),e.c(-1.4),2,3,[]);lozenge(e,.9,e.c(-1.5),4.9,6,O);lozenge(e,e.c(6.9),e.c(6),2,10.8,O);lozenge(n,.9,n.c(-10.4),5.4,10.8,Q);lozenge(w,w.c(4.2),w.c(7.2),2.2,10.8,R)
    o.hip([P(E,N),P(E,S),P(W,S),P(W,N)],P(-11,-3),P(-11,3.3),Y,21.4,{over:.45});for(const v of [-3,3.3]){const [x,z]=P(-11,v);spike(x,21.4,z,2.3)}
    tall(e,e.c(5.0),1.7,Y-.05,14.5,16.9,(f,c)=>win(f,c,12.5,1.05,1.5,{plain:true}));tall(e,e.c(-3.2),1.75,Y-.05,14.5,16.9,(f,c)=>win(f,c,12.5,1.05,1.5,{plain:true}));tall(n,n.c(-12.9),1.75,Y-.05,14.6,17,(f,c)=>win(f,c,12.4,1.1,1.6,{plain:true}))
    stack(-10.4,7.1,2.7,1.1,10.8,21.2,{foot:15.4});stack(-9,-5.4,2.2,1.05,10.8,20.7,{foot:15.4});stack(-13.7,1.2,.95,.95,18,23)
    loose('#4a525b',IRON,()=>k.beam(at(P(-10.4,6.8),18.3),at(P(-9,-5.2),18.3),.05))
  })
  k.using(story(['Stair to the court','Treppenbau am Hof'],['The stair climbs behind this gable. The door has a curved arch with a leaf on its point; above it the windows follow the floors.','Hinter diesem Giebel steigt die Treppe empor. Die Tür hat einen geschweiften Bogen mit einer Blattspitze; darüber folgen die Fenster den Geschossen.']),()=>{
    const A=-1.9,V0=-.9,V1=3.7,e=east(A,V0,V1),s=south(V1,-7,A),n=north(V0,-7,A),O=[...win(e,1.72,4.3,.62,1.5),...win(e,1.72,7.6,.65,2.5,{bars:[.66]}),[e.at(e.c(2.05)),.44,'segment',1.1,1.85,.4,'door']];k.solid(box(-7,V0,A,V1),-1,11.1,{openings:O})
    const E2=east(A+.12,V0-.12,V1+.12),U=[...win(E2,1.55,12.7,.65,1.55)];k.solid(box(-7,V0-.12,A+.12,V1+.12),11.1,15.2,{openings:U});m.gable(E2,15.1,20.7,{thick:.5,cope:TRIM,copeWide:.3,openings:[]});loose('#363e45',PLAIN,()=>block(E2,E2.c(1.42)-.26,E2.c(1.42)+.26,15.9,17.1,.04));loose(TRIM,PLAIN,()=>{for(const q of [-.45,.45])block(E2,E2.c(1.42)+q-.2,E2.c(1.42)+q+.2,15.8,17.2,.05);block(E2,E2.c(1.42)-.6,E2.c(1.42)+.6,17.1,17.35,.06);block(E2,E2.c(1.42)-.65,E2.c(1.42)+.65,15.6,15.85,.12)})
    for(const f of [e,s,n]){loose(STONE,ASHLAR,()=>{if(f!==e)block(f,0,f.long,-.4,1.4,.09)});o.lines(f,[[10.85,.3,.22]])}for(const u of [0,e.long])m.quoins(e,u,.45,10.8,{w:.75,h:.47});m.quoins(s,s.long,.45,10.8,{w:.6,h:.47});for(const u of [0,E2.long])m.quoins(E2,u,11.2,15.1,{w:.75,h:.47})
    lozenge(e,.8,e.long-.8,2.9,10.7,O,{c:1.05,h:1.15});lozenge(E2,.9,E2.long-.9,11.4,15,U,{c:1.1,h:1.2});lozenge(s,.4,s.long-.8,1.8,10.6);lozenge(E2,1.6,E2.long-1.6,15.3,16,[],{c:.8,h:.8});leaves(E2,15.2,20.7,E2.long/2,6);flower(E2.at(E2.long/2,-.25),20.6,1.5)
    loose(TRIM,PLAIN,()=>{const c=e.c(2.05);for(const q of [-1,1]){block(e,c+q*.75-.2,c+q*.75+.2,.4,2.1,.12);k.beam(o.spot(e,c+q*.85,.1,2.1),o.spot(e,c+q*.4,.1,2.65),.2,.16);k.beam(o.spot(e,c+q*.4,.1,2.65),o.spot(e,c,.1,3.2),.2,.16)}k.beam(o.spot(e,c,.1,3.1),o.spot(e,c,.1,4),.16,.14);block(e,c-.28,c+.28,3.25,3.45,.14)})
    const c=1.4;o.hip([P(-11,V0-.2),P(A,V0-.2),P(A,V1+.2),P(-11,V1+.2)],P(-11,c),P(A-.1,c),15.2,20.5,{over:.25,gables:[1,1]});stack(-4.5,3.45,1.6,.85,11.2,20.8)
    // The turret in the corner, on a foot of stone.
    const [x,z]=P(-5.1,-1.5),r=.98,q=round(x,z,r,8,D.bear(22.5));k.using({ink:TRIM,kind:ASHLAR},()=>k.cone(x,z,.2,r+.04,7.3,9.6,12));k.solid(q,9.6,15.8,{openings:facesOf(q).flatMap((f,i)=>f.n[0]*(P(1,-1)[0]-P(0,0)[0])+f.n[1]*(P(1,-1)[1]-P(0,0)[1])>1.3?hole(f,f.long/2,13.4,.3,.6):[])});loose(TRIM,PLAIN,()=>{for(const y of [9.5,11.6,15.6])k.cone(x,z,r+.06,r+.14,y,y+.2,8)});o.bell(x,z,[[r+.25,15.8],[.5,17.2],[.04,18.7]],{n:8});spike(x,18.6,z,1)
  })
  k.using(story(['Round tower','Rundturm'],['On the side of the moat the house ends in a round tower with small windows and a tall dormer.','Zum Wassergraben endet das Haus in einem runden Turm mit kleinen Fenstern und einer hohen Gaube.']),()=>{
    const [x,z]=P(-17.4,1),r=2.95,Y2=14,L=[[318,[[2.6,.6,1.3],[5.3,.75,1.3],[7.8,.75,1.4],[10.6,1.25,1.5]]],[285,[[1.8,.4,.35],[5,.4,.35],[8.9,.4,.4]]],[215,[[2,.75,1.4],[5.2,.75,1.4],[8.3,.7,1.2],[11.3,.6,1]]],[250,[[4.4,.4,.35],[7.8,.4,.4]]]],flats=L.map(([b,l])=>[D.bear(b),Math.max(...l.map(q=>q[1]))+.35])
    const O=L.flatMap(([b,l],i)=>{const f=side(x,z,r,D.bear(b),flats[i][1]);return l.flatMap(([y,w,h])=>w<.5?hole(f,f.long/2,y,w,h):o.cross(f,f.long/2,y,w,h,{n:w>1?2:1,cross:h>1.2?[.55]:[],rim:.17,panes:2,sill:false}))});k.solid(drum(x,z,r,flats,40),-1,Y2,{openings:O});loose(STONE,ASHLAR,()=>k.cone(x,z,r+.1,r+.08,-1,1.5,40));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.2,Y2-.3,Y2,40))
    net(x,z,r,2.2,13.4,16,1.4,(b,y)=>{const a=((b-D.bear(0)+720)%360);return a>50&&a<130||L.some(([c,l])=>Math.abs(((a-c)%360+540)%360-180)<24&&l.some(q=>Math.abs(q[0]+q[2]/2-y)<q[2]/2+.8))})
    loft(round(x,z,r,40),Y2,[-10.8,1.2],[-18.6,1.2],20.2);const w=west(-20.38,.05,2.05),g=(f,c)=>[...win(f,c,11.2,.9,1.6,{n:1,plain:true}),...win(f,c,15.4,.95,1.7,{plain:true})];tall(w,1,2,10.4,17.8,20.2,g,{deep:3,back:.3});{const [a,b]=P(-18.4,1.2);spike(a,20.1,b,2.2)}
  })
}

function chapel({k,m,o,loft,spike}){
  const {loose,block}=m,q=ring([[-10.7,-6.1],[-5.8,-6.1],[-5.8,-9.2],[-7,-10.7],[-9.5,-10.7],[-10.7,-9.2]]).reverse()
  k.using({...story(['Chapel','Kapelle'],['A small chapel of light stone with pointed windows leans against the dwelling.','Eine kleine Kapelle aus hellem Stein mit Spitzbogenfenstern lehnt sich an den Wohnbau.']),ink:TRIM,kind:ASHLAR},()=>{
    const faces=facesOf(q),near=f=>Math.abs((f.at(f.long/2)[0]-P(-8.2,-6.1)[0]))+Math.abs(f.at(f.long/2)[1]-P(-8.2,-6.1)[1])<.4,O=[];for(const f of faces)if(!near(f)){const c=f.long/2;O.push([f.at(c),1.9,'pointed',1.1,2.5,.35,'pane']);loose(TRIM,PLAIN,()=>{block(f,c-.05,c+.05,1.9,3.7,-.12,-.3);for(const s of [-1,1])k.beam(o.spot(f,c,-.18,3.5),o.spot(f,c+s*.42,-.18,3.9),.09,.09);m.arch(f,c,1.9,3.5,.58,.12,.08,8);block(f,c-.75,c+.75,1.6,1.82,.16);for(const u of [.05,f.long-.05])block(f,u-.2,u+.2,0,4.3,.42,-.1,.55)})}
    k.solid(q,-1,5,{openings:O});for(const f of faces)if(!near(f))o.lines(f,[[1.1,.18,.12],[4.7,.32,.24]]);loft(q,5,[-8.25,-5.9],[-8.25,-8.4],8.8,{over:.35});const [x,z]=P(-8.25,-8.4);spike(x,8.8,z,1.9)
  })
}

function gatehouse({k,m,o,win,hole,lozenge,stack,flower,leaves,spike,tall}){
  const {loose,block}=m,Y=4.2,N=-20.3,S=-12.9,R=-16.3
  const saddle=(u0,u1,top,list=[[S+.35,Y-.1],[R,top],[N-.35,3.9]])=>{k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,z]=list[i+1];o.up(at(P(u0,a),y),at(P(u1,a),y),at(P(u1,b),z),at(P(u0,b),z))}});loose(LEAD,PLAIN,()=>k.beam(at(P(u0,R),top+.05),at(P(u1,R),top+.05),.26,.18))}
  /** A small dormer of timber, as they stand to the court. */
  const wooden=(u,v,sign,y,w=1.15,h=1.15)=>{const [x,z]=P(u,v),f=side(x,z,0,D.bear(sign>0?180:0),w),q=f.at,c=w/2;loose(SLATES,SLATE,()=>k.solid([q(0),q(w),q(w,-2),q(0,-2)],y-.7,y+h));o.hip([q(0,.3),q(0,-2.4),q(w,-2.4),q(w,.3)],q(c,.3),q(c,-2.4),y+h,y+h+.95,{over:.14,gables:[1,1],ridge:SLATES});loose('#2f3236',PLAIN,()=>k.polygon([[.1,.05],[w-.1,.05],[w-.1,h],[c,h+.7],[.1,h]].map(([a,b])=>o.spot(f,a,.03,y+b))));loose('#6f4c38',WOOD,()=>{const s=(a,b)=>o.spot(f,a,.1,y+b);for(const a of [.06,c,w-.06])k.beam(s(a,0),s(a,a===c?h+.6:h),.12,.12);k.beam(s(0,.05),s(w,.05),.12,.12);k.beam(s(0,h),s(w,h),.1,.1);for(const a of [0,w])k.beam(s(a,h-.05),s(c,h+.9),.14,.12)})}
  k.using(story(['Gatehouse range','Trakt am Tor'],['One long low house joins the gate and the corner tower. It holds the vaulted kitchen, whose vault rests on one pillar.','Ein langes niedriges Haus verbindet Tor und Eckturm. Darin liegt die gewölbte Küche, deren Gewölbe auf einem einzigen Pfeiler ruht.']),()=>{
    const s=south(S,5.5,24.4),n=north(N,5.5,24.4),O=[...win(s,6.9,1.6,1.3,1.5),...win(s,10.2,2.1,.9,1,{n:2,bars:[]}),...win(s,13.2,1.5,.75,1.5),...win(s,16.2,1.9,.8,1),[s.at(s.c(8.7)),.44,'rect',.95,2.2,.35,'door'],[s.at(s.c(11.4)),.44,'rect',.95,2.2,.35,'dark']]
    const Q=[...win(n,13,1.5,1.25,1.5),...hole(n,19.4,1.6,.7,.7),...hole(n,9.4,1.4,.5,.55),...[17.4,15.4,10.9].flatMap(u=>hole(n,u,.9,.55,.16))];k.solid(box(5.5,N,24.4,S),FOOT,Y,{openings:[...O,...Q]});loose(RED,WOOD,()=>{const c=s.c(8.7);block(s,c-.45,c+.45,.45,2.6,-.2,-.33)})
    loose(STONE,ASHLAR,()=>block(n,0,n.long,FOOT,-.7,.1));loose(TRIM,PLAIN,()=>{for(const [a,b] of [[.2,n.c(13.8)],[n.c(12.2),n.long]]){block(n,a,b,2.35,2.5,.12);for(let u=a+.3;u<b-.3;u+=.6)block(n,u-.12,u+.12,2.1,2.36,.1)}for(const f of [s,n])block(f,0,f.long,Y-.25,Y,.18);block(s,0,s.long,-.4,.8,.05)})
    lozenge(s,.4,13,1,3.8,O,{c:1.1,h:1.2});saddle(5.4,24.4,9.7);for(const u of [7,12.3,17.7])wooden(u,-13.7,1,5.6);wooden(18.6,-19.2,-1,5.8,.9,.9);wooden(10,-19.2,-1,5.8,.9,.9);tall(n,n.c(13),1.6,3.1,7.3,9,(f,c)=>win(f,c,5.2,1.1,1.6,{plain:true}),{deep:2.2,back:1})
    stack(17.2,-16.1,.75,.75,8.8,11.9);stack(22,-14.4,.8,.8,6,11);stack(23.6,-14.2,1,1.9,5,11.4,{foot:8.4})
    // The roof reaches further down before the corner tower; the wall at its end slopes with it.
    k.solid(box(19,S-.1,24.4,-8.7),-1,2.3);k.using({ink:SLATES,kind:SLATE},()=>{o.up(at(P(18.9,S+.1),4.35),at(P(24.4,S+.1),4.35),at(P(24.4,-8.4),2.3),at(P(18.9,-8.4),2.3));o.up(at(P(18.9,S+.1),4.35),at(P(18.9,-8.7),2.3),at(P(18.9,S+.1),2.2))});const g=south(-8.6,18.9,24.4);void g
    const e=east(24.6,-17.5,-8.3);k.plate(e.frame(e.long/2,-.3),[[-e.long/2,FOOT],[e.long/2,FOOT],[e.long/2,9.6],[e.c(-15.6)-e.long/2,8.4],[-e.long/2,2.1]],[[[e.c(-11.9)-.45-e.long/2,2.3],[e.c(-11.9)+.45-e.long/2,2.3],[e.c(-11.9)+.45-e.long/2,3.5],[e.c(-11.9)-e.long/2,4.2],[e.c(-11.9)-.45-e.long/2,3.5]]],.6)
    loose('#363e45',PLAIN,()=>block(e,e.c(-11.9)-.5,e.c(-11.9)+.5,2.2,4.2,-.4,-.5));loose(TRIM,PLAIN,()=>{const c=e.c(-11.9);k.beam(o.spot(e,-.1,-.3,2.15),o.spot(e,e.c(-15.6),-.3,8.5),.75,.2);m.arch(e,c,2.3,3.55,.47,.22,.07,8);block(e,c-.04,c+.04,2.3,4,-.1,-.2);block(e,c-.75,c+.75,2.05,2.28,.14)});loose(STONE,ASHLAR,()=>block(e,0,e.long,FOOT,-1.4,.08))
    // West part with its gable of brick.
    const w=west(-6,N,S),t=south(S,-6,-.7),nw=north(N,-6,-.7),V=[...win(t,-3.9,1.6,1.25,1.5),[t.at(t.c(-1.6)),.44,'rect',.95,2.2,.35,'door']];k.solid(box(-6,N,-.7,S),FOOT,Y,{openings:[...V,...hole(nw,-4.6,1.8,.5,.5)]});saddle(-5.8,-.6,9.4);m.gable(w,Y-.4,9.9,{thick:.55,cope:SLATES,copeWide:.2,mid:w.c(R)});loose(TRIM,PLAIN,()=>block(w,w.c(-15.9)-.95,w.c(-15.9)+.95,4.7,6.3,.05));loose('#363e45',PLAIN,()=>{for(const q of [-.36,.36])block(w,w.c(-15.9)+q-.28,w.c(-15.9)+q+.28,4.95,6,.08)});loose(TRIM,PLAIN,()=>{for(const f of [t,nw])block(f,0,f.long,Y-.25,Y,.18)});lozenge(w,1.6,6,.9,3.9,[],{c:1.1,h:1.2});stack(-5.6,R,.9,1.5,8.6,11.6)
  })
  k.using(story(['Gate','Tor'],['Two round towers guard the gate, which once had a drawbridge. The two rooms above it are one over the other; the small bell tower on the roof is modern.','Zwei runde Türme bewachen das Tor, das einst eine Zugbrücke hatte. Darüber liegen zwei Räume; das Glockentürmchen auf dem Dach ist neuzeitlich.']),()=>{
    const A=-.7,B=5.5,V0=-20.9,V1=-12.6,H=10,s=south(V1,A,B),n=north(V0,A,B),c=s.c(2.4),d=n.c(2.4),O=[[s.at(c),.44,'round',3.5,3.8,3,'dark'],...win(s,2.4,7.6,1,1.5,{n:2}),[n.at(d),.44,'segment',2.3,3.3,.8,'door'],...win(n,2.4,7.4,1.1,1.7)]
    k.solid(box(A,V0,B,V1),FOOT,H,{openings:O});loose(TRIM,PLAIN,()=>{m.arch(s,c,.44,2.5,1.78,.45,.06,14);m.arch(n,d,.44,3,1.2,.35,.08,10);block(n,d-2,d+2,9.2,9.5,.5);for(let i=0;i<5;i++)block(n,d-1.8+i*.9-.16,d-1.8+i*.9+.16,8.6,9.2,.45,-.1,.1);block(n,d-1.6,d-1.42,4.4,7,.03);block(n,d+1.42,d+1.6,4.4,7,.03)});for(const f of [s])for(const u of [0,f.long])m.quoins(f,u,.45,H-.3,{w:.75,h:.47});for(const f of [s,n,east(B,V0,V1),west(A,V0,V1)])o.lines(f,[[H-.3,.3,.2]]);lozenge(s,.9,s.long-.9,5,9.6,O,{c:1.1,h:1.15});k.using({ink:TRIM},()=>k.solid([n.at(d-2,.5),n.at(d+2,.5),n.at(d+2,-.2),n.at(d-2,-.2)],9.4,10.6))
    o.hip([P(B,V0),P(B,V1),P(A,V1),P(A,V0)],P(2.4,-18.4),P(2.4,-15),H,15.4,{over:.4});tall(s,c,2.5,H-.05,13.4,16.2,(f,q)=>win(f,q,11.3,.85,1.4,{n:2,plain:true}),{deep:2.4,back:.6});tall(n,d,1.9,H-.05,13,15,(f,q)=>win(f,q,11.2,.8,1.3,{n:1,plain:true}),{deep:2.4,back:.6});stack(-.5,-14.6,1.1,1.7,8,18.4)
    const [x,z]=P(2.4,-16.8);k.using({ink:LEAD,kind:PLAIN},()=>{k.solid(round(x,z,.85,8),14.4,17.3);k.solid(round(x,z,1,8),17.2,17.4)});loose('#5c6670',PLAIN,()=>{for(const [a,b] of round(x,z,.78,8))k.box(frame(a,b),.15,.15,17.4,19.2);k.cone(x,z,.3,.3,17.4,18.6,8)});o.bell(x,z,[[1.1,19.1],[.62,20],[.05,22.8]],{n:8});spike(x,22.7,z,1.8)
    for(const [u,b] of [[-2,0],[6.4,0]]){const [a,e]=P(u,-22.2),r=2.1,W=u<0?315:20,list=[[W,[.4,3.9,7,9.6]],[u<0?270:60,[2.3,5.6]]],flats=list.map(([q])=>[D.bear(q),.8]);k.solid(drum(a,e,r,flats,32),FOOT,11.3,{openings:list.flatMap(([q,ys])=>ys.flatMap(y=>hole(side(a,e,r,D.bear(q),.8),.4,y,.42,.26)))});loose(STONE,ASHLAR,()=>k.cone(a,e,r+.14,r+.06,FOOT,-1.1,32));loose(TRIM,PLAIN,()=>k.cone(a,e,r+.04,r+.18,11.05,11.35,32));o.bell(a,e,[[r+.4,11.25],[r*.8,12.5],[.06,16.2]],{n:32});spike(a,16.1,e,1.3);void b}
  })
}

function corner({k,m,o,hole,net,tall,win,spike}){
  const {loose,block}=m,[x,z]=P(24.3,-18),r=3.2,q=3.55
  k.using(story(['Corner tower','Eckturm'],['Of the four towers at the corners of the wall only this one still stands whole, with a crown on stepped stones and a tall window bay.','Von den vier Türmen an den Ecken der Mauer steht nur dieser noch ganz, mit einem Kranz auf gestuften Steinen und einem hohen Fenstererker.']),()=>{
    const A=[[0,[[.5,.65,.3],[4.6,.6,.55]]],[90,[[.9,.5,.9]]],[325,[[.5,.65,.3]]]],flats=A.map(([b,l])=>[D.bear(b),Math.max(...l.map(c=>c[1]))+.4]);k.solid(drum(x,z,r,flats,44),FOOT,6.4,{openings:A.flatMap(([b,l],i)=>{const f=side(x,z,r,D.bear(b),flats[i][1]);return l.flatMap(([y,w,h])=>hole(f,f.long/2,y,w,h))})});loose(STONE,ASHLAR,()=>k.cone(x,z,r+.16,r+.08,FOOT,-.7,44));net(x,z,r,.4,5.6,18,1.3,(b,y)=>{const a=(b-D.bear(0)+720)%360;return a>150&&a<285||a>25&&a<65||(a>335||a<25)||a>80&&a<100&&y<3})
    loose(TRIM,PLAIN,()=>{const n=30;for(let i=0;i<n;i++){const f=side(x,z,r-.02,i/n*360,.34);for(let j=0;j<3;j++)block(f,0,.34,7.3-.36*(j+1),7.3-.36*j,.36*(3-j)/3+.06,-.1,.36*(3-j)/3-.04)}k.cone(x,z,r+.03,r+.03,6.1,7.3,44,{under:false,over:false});k.cone(x,z,q+.02,q+.12,7.25,7.6,44);k.cone(x,z,q+.04,q+.16,9.75,10,44)})
    k.cone(x,z,r,q,7,7.4,44,{under:true});const n=12,B=Array.from({length:n},(_,i)=>i*30+5),two=B.map(b=>[b,.85]);k.solid(drum(x,z,q,two,24),7.35,10,{openings:B.flatMap((b,i)=>{const f=side(x,z,q,b,.85);return i%2?hole(f,.42,9.1,.42,.42):[...hole(f,.42,9.1,.42,.42),...hole(f,.42,7.9,.16,.4)]})})
    o.bell(x,z,[[q+.45,9.9],[q*.84,11.4],[.07,18]],{n:44});spike(x,17.9,z,2.4)
    const f=side(x,z,q,D.bear(50),1.9);k.using({ink:TRIM,kind:ASHLAR},()=>k.solid([f.at(0,.12),f.at(1.9,.12),f.at(1.9,-1),f.at(0,-1)],4,10,{openings:[...win(f.part(0,1.9,.12),.95,4.6,1.1,1.6,{plain:true}),...win(f.part(0,1.9,.12),.95,7.6,1.1,1.6,{plain:true})]}));tall(f.part(0,1.9,.1),.95,1.8,9.9,12.9,13.6,(g,c)=>win(g,c,10.8,1,1.6,{plain:true}),{deep:2,back:.8});loose(TRIM,PLAIN,()=>{for(const y of [4.1,6.6,9.7])block(f,-.1,2,y,y+.22,.3);m.arch(f,.95,12.7,12.8,.6,.25,.16,10)})
  })
}

function walls({k,m,o,hole},p){
  const {loose,block}=m
  k.using(story(['Walls in the moat','Mauern im Graben'],['High walls once closed the whole court. They were lowered; three of the towers at their corners are only stumps.','Hohe Mauern schlossen einst den ganzen Hof. Sie wurden niedriger gemacht; drei der Türme an den Ecken sind nur noch Stümpfe.']),()=>{
    const isle=ring(ISLE);k.using({ink:WALL,kind:RUBBLE},()=>k.solid(grow(isle,.12),FOOT,-.9));k.solid(isle,-1,.46,{top:[SAND,CLOTH]})
    const low=(a,b,y,t=.6)=>{const f=face(P(...a),P(...b));k.solid([f.at(0),f.at(f.long),f.at(f.long,-t),f.at(0,-t)],.3,y);loose(STONE,PLAIN,()=>block(f,-.05,f.long+.05,y,y+.14,.07,-t-.07))}
    low([-21,-17.6],[-21.5,20.4],.95);low([-3.8,-20.4],[-17.6,-20.4],.95);low([-17.6,25],[21.4,25],.62);low([24.5,4.7],[24.5,-8.4],1.15);low([24.5,21],[24.5,9.8],1.15)
    for(const [u,v,r] of [[-20.6,-20,3.2],[-20.6,23.4,3]]){const [x,z]=P(u,v);k.using({ink:WALL,kind:RUBBLE},()=>k.cone(x,z,r+.35,r+.12,FOOT,-.8,32));k.solid(round(x,z,r,32),-1,.85,{top:[SAND,CLOTH]});loose(STONE,PLAIN,()=>{k.cone(x,z,r+.02,r+.1,.7,.88,32)})}
    {const [x,z]=P(25,24.4),r=3.5;k.using({ink:WALL,kind:RUBBLE},()=>k.cone(x,z,r+.35,r+.05,FOOT,.8,32));loose(HEDGE,LEAVES,()=>k.solid(round(x,z,r-.2,20),.7,1.9));p.tree(x,z,{kind:'round',h:11,ink:'#5c7a3c'})}
    k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(24.2,-6.8,25.5,-4.1),FOOT,1.3))
    loose('#38322b',PLAIN,()=>{const s=south(25.13,-21,24.5);for(const u of [4,14,31])block(s,u-.08,u+.08,-1.9,-1.3,.02)})
  })
  k.using(story(['Ruined tower','Turmruine'],['A tower open to the court, under a sloping roof of slate.','Ein zum Hof offener Turm unter einem schrägen Schieferdach.']),()=>{
    const [cu,cv,r]=[25,7.3,2.45],list=[[23.8,cv+r],...Array.from({length:17},(_,i)=>{const a=Math.PI/2-i/16*Math.PI;return [cu+Math.cos(a)*r,cv+Math.sin(a)*r]}),[23.8,cv-r]],q=ring(list),f=side(...P(cu,cv),r,D.bear(120),1.1);void f
    k.solid(q,FOOT,6.9,{openings:[[P(cu+r,cv+.1),3.4,'rect',.45,2.2,.4,'dark']]});loose('#2f2c2a',PLAIN,()=>{const g=side(...P(cu,cv),r-.05,D.bear(97),1);block(g,0,1,3.4,5.7,.08)});loose(TRIM,PLAIN,()=>{const g=side(...P(cu,cv),r-.05,D.bear(97),1);for(const a of [-.3,1])block(g,a,a+.3,3.2,5.9,.1);block(g,-.3,1.3,5.7,6.1,.1);block(g,-.3,1.3,3.1,3.4,.14)})
    const up=(x,z)=>8.6-.42*((x-P(23.8,0)[0])*(P(1,0)[0]-P(0,0)[0])+(z-P(23.8,0)[1])*(P(1,0)[1]-P(0,0)[1])),w=k.using({},()=>q.forEach((a,i)=>{const b=q[(i+1)%q.length],[c,d]=[up(...a)-.1,up(...b)-.1];const u=[at(a,6.85),at(b,6.85),at(b,d),at(a,c)];k.quad(...u);k.quad(...u.reverse())}));void w
    k.using({ink:'#7d7f80',kind:SLATE},()=>{const g=grow(q,.25);k.lid(g,up);k.lid(g,(x,z)=>up(x,z)-.15,[],true)});loose(STONE,ASHLAR,()=>{const g=west(23.8,cv-r,cv+r);block(g,0,g.long,-.2,8.4,.06)});loose('#2f2c2a',PLAIN,()=>{const g=west(23.8,cv-r,cv+r);block(g,1.7,3.1,.5,2.9,.09);block(g,1.9,2.9,4.6,6,.09)})
    loose(STONE,ASHLAR,()=>k.cone(...P(cu,cv),r+.15,r+.05,FOOT,-1.3,28))
  })
  k.using({...story(['Bridge','Brücke'],['Two arches carry the bridge over the moat to the gate.','Zwei Bögen tragen die Brücke über den Graben zum Tor.']),ink:'#bfae9c',kind:RUBBLE},()=>{
    const A=.5,B=4.8,V0=-37.4,V1=-21,e=east(B,V0,V1),w=west(A,V0,V1),arch=[-26.6,-31.6];k.solid(box(A,V0,B,V1),FOOT,.5,{top:[SAND,CLOTH],openings:[e,w].flatMap(f=>arch.map(v=>[f.at(f.c(v)),-3.4,'round',3.7,3.2,2.1,'dark']))})
    for(const f of [e,w]){k.solid([f.at(0),f.at(f.long),f.at(f.long,-.45),f.at(0,-.45)],.45,1.35);loose(STONE,PLAIN,()=>{block(f,0,f.long,1.33,1.48,.06,-.52);for(const v of arch)m.arch(f,f.c(v),-2.4,-2.05,1.87,.32,.05,12)})}for(const u of [A-.3,B+.3])k.solid(round(...P(u,V0-.5),1.1,16),FOOT,1.5)
  })
  k.water(MOAT,WATER)
}

function yard({k,m,o}){
  const {loose}=m
  loose('#78885a',CLOTH,()=>{for(const q of [[-19.8,11.2,-1.4,22.8],[2.2,11.2,21.4,22.8]])k.lid(box(...q),.5)});loose(HEDGE,LEAVES,()=>{for(const [a,b,c,d] of [[-19.8,11,-1.2,22.9],[2,11,21.6,22.9]])for(const q of [[a,b,c,b+.45],[a,d-.45,c,d],[a,b,a+.45,d],[c-.45,b,c,d]])k.solid(box(...q),.4,.85);k.solid(box(15.4,-10.6,18.9,-6),.4,2.1);k.solid(box(18.9,-8,24,-6),.4,2.1)})
  // The well with its frame of wrought iron.
  k.using(story(['Well','Brunnen'],['An old well under a frame of wrought iron.','Ein alter Brunnen unter einem Gestell aus Schmiedeeisen.']),()=>{const [x,z]=P(21.6,1.2);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(round(x,z,1.15,16),.4,1.15,{holes:[round(x,z,.75,12)]}));loose('#3a3a3c',IRON,()=>{const t=[x,4.6,z];for(let i=0;i<3;i++){const a=i*2.0944,q=[x+Math.cos(a)*.95,1.1,z+Math.sin(a)*.95],b=[x+Math.cos(a)*.95,3.2,z+Math.sin(a)*.95];k.beam(q,b,.07);k.beam(b,[x+Math.cos(a)*.35,3.9,z+Math.sin(a)*.35],.06);k.beam([x+Math.cos(a)*.35,3.9,z+Math.sin(a)*.35],t,.06)}k.cone(x,z,.05,.2,4.5,4.7,6);k.cone(x,z,.2,.02,4.7,5.2,6)})})
  void rect;void o
}

const inner=grow(ring(ISLE),-2.4)
export const castle=surveyed({
  id:'lemoulin',name:['Château du Moulin','Schloss Le Moulin'],place:['Lassay-sur-Croisne, France','Lassay-sur-Croisne, Frankreich'],spot:[1.6096,47.3694],zero:88.4,survey:170,office:'fr',park:110,reach:140,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,grow(MOAT,9)]),
  // The laser gets nothing back from the water; its level follows photographs.
  land:(x,z,y)=>within(inner,x,z)?.35:within(MOAT,x,z)?-4:y,
  woods:[250,.03],look:{loose:true,wall:['#cdb8a4',6],trim:'#ddd2bd',windows:{wide:.9,high:1.4,every:6,story:4},parts:[]},
  more,
  about:['The ground, trees and farm houses around come from the laser survey of the French mapping agency. Because of the water around it the survey caught the castle only in part, so places and widths follow the aerial picture and many heights are read off photographs, to about half a metre. Fronts, windows, dormers, chimneys and roofs are drawn by hand after photographs from all sides. The patterns in the brick are simplified to lozenges. Estimated are the west side of the dwelling behind the round tower, the wall between the gate towers and the inner side of the ruined tower. The inside is not shown.','Gelände, Bäume und Hofgebäude ringsum stammen aus der Laservermessung des französischen Kartenamts. Wegen des Wassers hat die Vermessung das Schloss nur zum Teil erfasst; Lage und Breiten folgen deshalb dem Luftbild, viele Höhen sind aus Fotografien abgelesen, auf etwa einen halben Meter genau. Fronten, Fenster, Gauben, Kamine und Dächer sind von Hand nach Fotografien von allen Seiten gezeichnet. Die Muster im Backstein sind zu Rauten vereinfacht. Geschätzt sind die Westseite des Wohnbaus hinter dem Rundturm, die Wand zwischen den Tortürmen und die Innenseite der Turmruine. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['Gatehouse and dwelling on their island in the moat.','Torbau und Wohnbau auf ihrer Insel im Wassergraben.']]],
  mini:{view:[[-10,5,19],60,24,110],foot:-2.6},home:[[0,5,12],40,8,62],
  sights:[[['Gate and bridge','Tor und Brücke'],[-1,5,2],30,6,48],[['Dwelling from the court','Wohnbau vom Hof'],[-18,10,16],111,4,42],[['From the north-west','Von Nordwesten'],[-14,8,12],340,4,75],[['From the south-west','Von Südwesten'],[-10,8,18],240,6,76],[['Corner tower','Eckturm'],[16,6,10],85,5,48],[['From above','Von oben'],[-10,0,19],150,46,120]],
  story:[['Philippe du Moulin, chamberlain of King Charles VIII, had this castle built between 1480 and 1502. Its architect was Jacques de Persigny. It has the plan of a small fortress, with a moat, a drawbridge and towers at the corners, yet the tall windows of the dwelling belong to a comfortable house.','Philippe du Moulin, Kämmerer König Karls VIII., ließ dieses Schloss zwischen 1480 und 1502 bauen. Der Architekt war Jacques de Persigny. Es hat den Grundriss einer kleinen Festung, mit Wassergraben, Zugbrücke und Ecktürmen, doch die hohen Fenster des Wohnbaus gehören zu einem bequemen Haus.'],
    ['Du Moulin is said to have saved the king’s life in the battle of Fornovo in 1495. The walls are of red brick with lozenges of black brick and corners of stone. Of the four corner towers only one still stands. In 1901 Marcel Compaignon de Marchéville bought the castle; it is still in private hands.','Du Moulin soll dem König 1495 in der Schlacht bei Fornovo das Leben gerettet haben. Die Mauern sind aus rotem Backstein mit Rauten aus schwarzem Backstein und Ecken aus Haustein. Von den vier Ecktürmen steht nur noch einer. 1901 kaufte Marcel Compaignon de Marchéville das Schloss; es ist bis heute in Privatbesitz.']],
  sources:[['Ministry of Culture: Château du Moulin (French)','https://pop.culture.gouv.fr/notice/merimee/PA00098459'],['Google Arts & Culture: Château du Moulin','https://artsandculture.google.com/partner/château-du-moulin'],['French Châteaux: Château du Moulin','https://frenchchateau.net/chateaux-of-centre/chateau-du-moulin.html']]
})
