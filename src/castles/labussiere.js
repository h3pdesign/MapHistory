import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {logis} from './logis.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the lake through the castle to the
// forecourt in the east, v from the court to the south front. The zero lies 158 m above the sea, in the court; the lake is 3.8 m lower.
const D=turned(0,0,112),{P,F,box,ring,bear}=D,at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
// The three ranges of the forecourt stand askew and have plans of their own.
const ND=turned(...P(36.8,-40.6),105),ED=turned(...P(78.7,-43),107),SD=turned(...P(37.3,.6),116.5)
const WALL='#d0c4ab',STONE='#e0d8c5',SHADE='#bfb39b',PANE='#d2d2ca',SLATES='#565b62',LEAD='#7b848c',RED='#b88f82',ROSE='#c8a68e',ROUGH='#a99f8b',DARK='#33312f',GREEN='#6d7d4a',GRAVEL='#d8c8a6',TILE='#96786a',HEDGE='#48633a',WATER=-3.8
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-22,-24],[26,-14],[14,24],[-22,14]],[[48,-34],[106,-22],[100,56],[86,60],[28,26],[36,8]]]
const story=(name,text)=>({item:{name,text}}),inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:RED}
const LAKE=[...ring([[37,-47.5],[37,-5.4],[32.4,-1],[32.4,24],[30.5,31]]),[14,44],[0,39],[-31,23],[-69,90],[-145,245],[-226,245],[-245,235],[-245,104],[-157,-111],[-80,-89],[-30,-75],[-12,-69],[-8,-62],[12,-55],[13,-49],[17,-44],[26,-39.5],[31,-39],[37,-42],[49,-38]]
const ISLE=ring([[-17.3,-12.3],[-10.3,-12.3],[-10.3,-20.9],[-6.5,-22],[16,-21.3],[19.6,-20],[21,-16.5],[20.7,.4],[19.6,1],[19.6,13.5],[19,15.6],[17.4,16.6],[-10,16],[-12,14.8],[-12.6,12],[-17.3,12]])
const COURT=[[-9,-17.3],[13.7,-17.3],[14.2,-18.5],[15.8,-19.2],[17.6,-18.7],[18.4,-17],[17.9,-15.1],[16.4,-14],[16.4,-10.4],[19.6,-10.4],[19.6,0],[-9,0]],BRIDGE=[-5.7,-.9]

function more(k,ground,p,data){
  pave(data,ring([[37.6,-39],[78,-43],[82,2.6],[37.6,0]]));pave(data,ring([[91,-42],[100,-42],[102,0],[92,0]]))
  k.using({ink:WALL,kind:PLASTER},()=>{
    const t=logis(k,D,inks);isle(k,t);main(k,t);gate(k,t);west(k,t);bridge(k,t)
    north(k,logis(k,ND,inks));east(k,logis(k,ED,inks));south(k,logis(k,SD,inks))
    // The lake after the aerial picture, also where the ground is painted.
    for(const a of data.around?.areas||[])if(a[0]===1&&a[1][0].some(([x])=>x<-200))a[1]=[LAKE]
    k.water(LAKE,WATER);garden(k,t,ground)
  })
}
const low=(o={})=>({hood:'none',rim:.16,...o}),lit=(o={})=>low({cross:1,cols:4,rows:4,...o})
/** A low wall along points of the plan. */
function line(k,pts,y0,y1,w,{ink=ROUGH,kind=RUBBLE,cope=STONE,Q=D}={}){
  for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),r=e=>{const n=[-(b[1]-a[1])/l*e,(b[0]-a[0])/l*e],d=[(b[0]-a[0])/l*e*.9,(b[1]-a[1])/l*e*.9];return Q.ring([[a[0]-d[0]-n[0],a[1]-d[1]-n[1]],[b[0]+d[0]-n[0],b[1]+d[1]-n[1]],[b[0]+d[0]+n[0],b[1]+d[1]+n[1]],[a[0]-d[0]+n[0],a[1]-d[1]+n[1]]])};k.using({ink,kind},()=>k.solid(r(w/2),y0,y1));if(cope)k.using({ink:cope,kind:PLAIN,loose:true},()=>k.solid(r(w/2+.07),y1,y1+.12))}
}
/** A roof cut off flat: from the eaves of a box to a smaller box on top. */
function cut(k,t,[u0,v0,u1,v1],y,[a0,b0,a1,b1],top,{over=.3}={}){
  const e=[[u0-over,v0-over],[u1+over,v0-over],[u1+over,v1+over],[u0-over,v1+over]].map(([u,v])=>at(u,y-.25,v)),q=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([u,v])=>at(u,top,v))
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(e[i],e[j],q[j],q[i])}k.polygon(e);k.polygon([...e].reverse())})
  t.loose(LEAD,PLAIN,()=>{k.solid(D.box(a0-.1,b0-.1,a1+.1,b1+.1),top-.12,top+.12);for(let i=0;i<4;i++)k.beam([e[i][0],e[i][1]+.06,e[i][2]],[q[i][0],q[i][1]+.04,q[i][2]],.16,.12)})
}
/** Brick chimneys with a crown of stone. */
const crowned=(k,t,u,v,l,w,y0,y1)=>{t.flue(u,v,l,w,y0,y1-.9,{ink:RED});t.loose(STONE,PLAIN,()=>{for(const [e,a,b] of [[.05,y1-1,y1-.45],[.18,y1-.45,y1-.2],[.3,y1-.2,y1]])k.solid(D.box(u-l/2-e,v-w/2-e,u+l/2+e,v+w/2+e),a,b)})}

function isle(k,t){
  k.using(story(['Island and court','Insel und Hof'],['The castle stands on an island in its lake. A wall holds the court above a narrow strip of grass along the water.','Das Schloss steht auf einer Insel in seinem See. Eine Mauer trägt den Hof über einem schmalen Grasstreifen am Wasser.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(ISLE,-6,-2.6,{top:[GREEN,LEAVES]});k.solid(ring(COURT),-3,.02,{top:[GRAVEL,CLOTH]})})
    line(k,COURT.slice(0,10),-.4,.85,.5);line(k,[[19.4,1.2],[19.4,13.4],[18.8,15.4],[17.2,16.4],[-9.8,15.8],[-11.8,14.6],[-12.4,12]],-5.6,-2.2,.5)
    // Terrace and steps to the lake.
    t.loose(STONE,ASHLAR,()=>{k.solid(box(-17.4,-12.4,-13.6,-9.2),-6,-2.45);k.solid(box(-17.4,.2,-13.4,12),-6,-2.45);for(let i=0;i<6;i++)k.solid(box(-17+i*.45,-9.2,-13.6,.2),-5.8,-3.9+i*.25)})
    for(const [a,b] of [[-12.2,-9.4],[.4,8.6]])t.m.balustrade(t.west(-17.2,a,b),0,b-a,-2.45,{h:.85,ink:STONE})
  })
}

function main(k,t){
  const {loose,block}=t,a=-8.9,b=15.7,S=11,E=11.8,n=t.north(0,-4,12.6),s=t.south(S,-4.8,12.8),e=t.east(b,1.8,8.6)
  k.using(story(['Main building','Hauptbau'],['The main building goes back to the Middle Ages and was rebuilt from about 1600. Towards the court it shows red brick with frames of pale stone, towards the south plain plaster.','Der Hauptbau geht auf das Mittelalter zurück und wurde ab etwa 1600 neu errichtet. Zum Hof zeigt er roten Backstein mit Rahmen aus hellem Stein, nach Süden schlichten Putz.']),()=>{
    const op=[],os=[]
    for(const u of [9.5,6,1.3,-2.2]){op.push(...t.framed(n,u,2.7,1.9,3.7,lit({rows:5})),...t.framed(n,u,7.7,1.9,3.1,lit({rows:4})));loose(STONE,PLAIN,()=>block(n,n.c(u)-1.1,n.c(u)+1.1,1,2.3,.03))}
    for(const u of [-2.4,1.2,5.8,9.4]){os.push(...t.win(s,u,2.7,1.25,2.9,lit()),...t.win(s,u,7.6,1.25,2.6,lit()),...t.win(s,u,-1.3,.9,.9,low({cols:2,rows:2})))}
    for(const [y,h] of [[2.5,3.3],[7.4,3.2]])os.push(...t.framed(e,6.6,y,1.7,h,lit({rows:5})));os.push(...t.win(e,3.1,9,.8,.9,low({cols:2})),[e.at(e.c(6.9)),-2.4,'segment',1.1,2.2,.4,'door'],...t.win(e,4.2,-1.8,.6,1,low({cols:2})))
    k.using({ink:RED,kind:BRICK},()=>k.solid(box(a,0,b,1),-3,E,{openings:op}));k.solid(box(a,1,b,S),-3.4,E,{openings:os})
    t.belt(n,[[.9,.25,.1],[6.85,.3,.1],[E-.32,.3,.25]]);t.belt(s,[[.6,.2,.08],[6.7,.2,.08],[E-.32,.3,.22]]);t.belt(e,[[E-.9,.22,.08],[E-.32,.3,.22]])
    t.along(a,0,b,S,E-.02,22.2,{e0:5.8,e1:4.1,mid:5.4,over:.35})
    // Dormers: three round a low gable towards the court, two on the south side, one of brick to the bridge.
    k.using({ink:RED,kind:BRICK},()=>{k.solid(box(.2,-.02,7.2,2.6),E-.2,14.1,{openings:[5.9,1.5].flatMap(u=>t.win(t.north(-.02,.2,7.2),u,12.1,1.35,1.55,low({rows:3,round:false})))});t.m.gable(t.north(-.02,.2,7.2),14.1,15.9,{thick:.4,cope:STONE,mid:3.5})})
    t.belt(t.north(-.02,.2,7.2),[[13.95,.22,.14]]);t.hip([P(7.3,.1),P(7.3,5),P(.1,5),P(.1,.1)],P(3.7,.1),P(3.7,5),14,15.8,{over:.05,gables:[1,1]});for(const u of [9.6,-2.3])t.dorm(n,u,E,{w:1.3,h:1.5,side:.35,foot:.25,top:'arc',crest:.5,ink:STONE})
    for(const u of [1.2,5.8])t.dorm(s,u,E,{w:1.2,h:1.7,side:.4,foot:.3,top:'gable',crest:.8});t.dorm(e,6.5,E,{w:1.2,h:1.9,side:.6,foot:.2,top:'gable',crest:.7,ink:ROSE,kind:BRICK})
    t.flue(11.3,8,1.2,2.2,14,24,{ink:RED});t.flue(3,6.2,1.7,1.2,20,24.6,{ink:RED});t.flue(-5.6,8.4,1.6,1,13,18,{ink:RED})
    // The west end stands as a brick front with a gable over the loggia.
    const w=t.west(-9.3,.4,6.5),ow=[1.9,5].flatMap(v=>[...t.framed(w,v,7.2,1.4,2.6,lit({cols:2})),...t.win(w,v,10.9,1.3,1.8,low({rows:3}))]);for(const v of [1.9,5])ow.push(...t.win(w,v,2.1,1.7,3.7,low({round:true,cols:2,rows:6})))
    k.using({ink:RED,kind:BRICK},()=>{k.solid(box(-9.3,.4,-5.5,6.5),-3,13.6,{openings:ow});t.m.gable(w,13.6,15,{thick:.4,cope:STONE,mid:3.05})});t.belt(w,[[10.1,.3,.12],[13.45,.25,.2]]);t.along(-9.3,.4,-3,6.5,13.5,15.1,{mid:3.45,over:.2})
  })
  k.using(story(['South towers','Südtürme'],['Two round towers with pointed roofs of slate end the south front.','Zwei runde Türme mit spitzen Schieferdächern schließen die Südfront ab.']),()=>{
    const slot=low({cols:2,rows:2,rim:.2,ink:ROSE})
    for(const [u,v,r,list,tip] of [[15.3,11,2.95,[[78,3.3,.8,1.4,slot],[78,8.2,.8,1.3,slot],[78,-1.8,.7,1.2,slot],[180,8.2,.8,1.3,slot]],18.2],[-7,10.3,2.65,[[200,3.3,.8,1.4,slot],[200,8.2,.8,1.3,slot]],17.6]]){
      const [x,z]=t.tower(u,v,r,-3.4,12,list,{kind:PLASTER});k.using({ink:ROSE,kind:BRICK},()=>k.cone(x,z,r+.02,r+.05,10.6,11.9,36));k.using({ink:STONE,kind:PLAIN},()=>k.cone(x,z,r+.05,r+.28,11.75,12.05,36));t.o.bell(x,z,[[r+.4,11.95],[r*.82,13],[0,tip]],{n:36});t.point(x,z,tip-.1,1.2)
    }
    t.flue(13.9,9.4,.9,1.4,12.5,17.8,{ink:RED})
  })
}

function gate(k,t){
  const {loose,block}=t,a=12.8,b=19.4,N=-7.2,S=-.4,E=15.8,T=22.2,A=[-5.2,-2.4],e=t.east(b,N,S),w=t.west(a,N,S),n=t.north(N,a,b),s=t.south(S,a,b)
  k.using(story(['Gate tower','Torturm'],['The entrance tower guards the bridge. Its three lower storeys of pale stone remain from the castle of the middle of the 16th century; the brick storey above is later.','Der Eingangsturm bewacht die Brücke. Seine drei unteren Geschosse aus hellem Stein stammen noch vom Schloss aus der Mitte des 16. Jahrhunderts, das Geschoss aus Backstein darüber ist jünger.']),()=>{
    const op=[];for(const f of [e,w])op.push(...t.win(f,-3.8,5.5,1.3,2.3,lit({rim:.1})),...t.win(f,-3.8,9.6,1.3,2.1,lit({rim:.1})));op.push(...t.win(n,15.4,9.5,.9,2,low({cols:2,rim:.1})))
    const top=[...t.win(e,-3.8,13.2,1.1,2.1,low({rows:4})),...t.win(w,-3.8,13.2,1.1,2.1,low({rows:4}))]
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(a,N,b,A[0]),-3.4,4.2);k.solid(box(a,A[1],b,S),-3.4,4.2);k.solid(box(a,N,b,S),4.2,12.1,{openings:op})
      const m=2.8,r=1.4,arc=[];for(let i=0;i<=12;i++){const q=Math.PI*(1-i/12);arc.push([r+Math.cos(q)*r,2.4+Math.sin(q)*r])}for(const f of [t.east(b,...A),t.west(a,...A)]){k.plate(f.frame(0,-.4),[...arc,[m,4.25],[0,4.25]],[],.8);loose(STONE,PLAIN,()=>t.m.arch(f,r,.1,2.4,r,.3,.06,12))}
      k.solid(box(a+1,N-.28,b+.02,A[0]),-3.4,5,{out:.15});k.solid(ring([[b-3,N-1.7],[b-1.4,N-1.7],[b-1.4,N],[b-3,N]]),-2.7,1.2,{out:.3})})
    k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(a,N,b,S),12.1,E,{openings:top}));for(const f of [e,w,n,s]){t.belt(f,[[12.05,.22,.1],[E-.3,.3,.22]],0,f.long,ROSE);for(const u of [0,f.long])t.m.quoins(f,u,12.4,15.5,{w:.6,h:.45,ink:STONE})}
    const u0=(a+b)/2,v0=(N+S)/2;t.hip([P(b,N),P(b,S),P(a,S),P(a,N)],P(u0,v0-1.3),P(u0,v0+1.3),E,T,{over:.4})
    loose('#3f4448',IRON,()=>{const y=T+.1;k.beam(at(u0,y+.7,v0-1.3),at(u0,y+.7,v0+1.3),.06);for(let i=0;i<=12;i++)k.beam(at(u0,y,v0-1.3+i*.217),at(u0,y+(i%2?.7:1),v0-1.3+i*.217),.05);for(const q of [-1.3,1.3])t.point(...P(u0,v0+q),y,2)})
    t.flue(17.7,-6,1.5,1,17,23.9,{ink:ROSE});loose('#77706a',IRON,()=>k.beam(at(16.8,5,N-.08),at(16.8,E-.4,N-.08),.12))
    // Grille in the arch.
    loose('#3f4448',IRON,()=>{for(let i=0;i<9;i++){const v=A[0]+.2+i*.3;k.beam(at(a+.5,2.4,v),at(a+.5,3.6,v),.04)}k.beam(at(a+.5,2.4,A[0]),at(a+.5,2.4,A[1]),.06)})
  })
  k.using(story(['Stair turret','Treppenturm'],['A narrow turret with a pointed roof joins the gate tower to the main building. A small oriel hangs beside the bridge.','Ein schmaler Turm mit spitzem Dach verbindet den Torturm mit dem Hauptbau. Neben der Brücke hängt ein kleiner Erker.']),()=>{
    k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(12.4,-1.4,15.4,1.9),-3,15,{openings:t.win(t.west(12.4,-1.4,0),-.7,9.5,.6,1.3,low({cols:2}))}));t.hip([P(15.4,1.9),P(12.4,1.9),P(12.4,-1.4),P(15.4,-1.4)],P(13.92,.25),P(13.88,.25),14.9,19.4,{over:.3})
    const [x,z]=P(16,1.5);k.using({ink:RED,kind:BRICK},()=>k.cone(x,z,.85,.85,3.2,6.2,20));loose(STONE,PLAIN,()=>{k.cone(x,z,.35,.9,2.4,3.2,20);k.cone(x,z,.86,.95,5.95,6.2,20)});t.o.bell(x,z,[[1.05,6.15],[0,7.6]],{n:20})
  })
}

function west(k,t){
  const {loose,block}=t,u0=-14.4,u1=-4,N=-8.9,S=.4,E=12.2,c=-4.25,W=t.west(u0,N,S),e=t.east(u1,-13.6,S),s=t.south(S,u0,-9.3)
  k.using(story(['Pavilion on the lake','Pavillon am See'],['The tall pavilion with its steep cut-off roof and rich stonework faces the lake. Much of the castle was altered and added to in the 19th century.','Der hohe Pavillon mit steilem, oben flachem Dach und reichem Steinschmuck blickt auf den See. Im 19. Jahrhundert wurde vieles am Schloss verändert und angebaut.']),()=>{
    const op=[];op.push(...t.win(W,c,-1.6,2.1,2.4,lit({rim:.12,rows:3})),...t.framed(W,c,2.4,2.2,3.2,lit({rows:4,rim:.3})),...t.framed(W,c,7,2.2,2.6,lit({rim:.3})))
    const oe=[];for(const v of [-2.1,-5.7])oe.push(...t.framed(e,v,2.5,1.55,3.3,lit()),...t.framed(e,v,7.4,1.55,2.5,lit()));oe.push(...t.win(e,-8.9,2,1.5,3.5,low({round:true,cols:2,shut:'#c9cdca'})),...t.win(e,-12.1,2.3,1.45,3.1,low({round:true,cols:2})));for(const v of [-8.9,-12.1])oe.push(...t.win(e,v,7.2,1.45,2.9,low({shut:'#c9cdca'})));oe.push(...t.win(e,-2.1,.4,.8,.9,low({cols:2,rows:2})))
    k.using({ink:RED,kind:BRICK},()=>{k.solid(box(u0,N,-9,S),1.7,E,{openings:op.filter(q=>q[1]>1.7)});k.solid(box(-9,-13.6,u1,S),-3,E-.4,{openings:oe})});k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(u0-.12,N-.12,-9,S+.12),-6,1.7,{openings:op.filter(q=>q[1]<1.7)}))
    for(const f of [W,t.north(N,u0,-12),s]){{t.belt(f,[[1.6,.3,.22],[6,.25,.12]]);for(const [p,q] of f===W?[[0,W.c(c)-1.6],[W.c(c)+1.6,f.long]]:[[0,f.long]])t.belt(f,[[10.9,.18,.1],[11.95,.4,.45]],p,q)};for(const u of [0,f.long]){t.m.quoins(f,u,1.95,10.9,{w:.75,h:.42,ink:STONE})}loose(STONE,PLAIN,()=>{const n=Math.floor(f.long/.62);for(let i=0;i<n;i++)if(f!==W||Math.abs((i+.5)*f.long/n-W.c(c))>1.7)block(f,(i+.5)*f.long/n-.14,(i+.5)*f.long/n+.14,11.25,11.95,.35)})}
    // The middle of the lake front: panels of stone from window to window.
    loose(STONE,PLAIN,()=>{const u=W.c(c);block(W,u-1.6,u+1.6,5.95,6.9,.06);block(W,u-1.6,u+1.6,9.9,10.8,.06)});t.m.balustrade(W,W.c(c)-1.3,W.c(c)+1.3,6.15,{h:.75,every:9,ink:STONE,out:.05});t.m.balustrade(W,W.c(c)-1.3,W.c(c)+1.3,10,{h:.8,every:9,ink:STONE,out:.05})
    t.dorm(W,c,E-1.7,{w:2,h:2.7,side:.5,foot:.45,top:'arc',crest:.9,cross:true,deep:3,out:.5})
    t.belt(e,[[1.6,.25,.1],[6.35,.25,.1],[E-.65,.35,.3]]);for(const v of [-2.1,-8.9])t.dorm(e,v,E-.4,{w:1.2,h:1.5,side:.4,foot:.25,top:'gable',crest:.7,out:.4})
    cut(k,t,[u0,N,u1,S],E,[-11.9,-6.3,-6.5,-2.1],19.3);for(const u of [-11.9,-6.5])for(const v of [-6.3,-2.1])t.point(...P(u,v),19.4,2.4)
    t.across(-9,-13.7,u1,N+2,E-.45,14.7,{over:.12});k.using({ink:RED,kind:BRICK},()=>t.end(t.north(-13.6,-9,u1),E-.5,14.4))
    crowned(k,t,-11.4,-8.1,2.3,1.2,13,21.4);t.flue(-5.2,-8.3,1.1,1.1,13,18.5,{ink:RED})
  })
  // A narrow bay beside it with a roof of its own.
  k.using({ink:RED,kind:BRICK},()=>{
    const a=-13.7,n=-12.7,w=t.west(a,n,N),f=t.north(n,a,-9),op=[...t.win(w,-10.8,1.95,1.3,2.5,low({hood:'ped',rows:4})),...t.win(w,-10.8,6.5,1.3,2.7,low({leaf:'#c9cdca'}))],on=t.win(f,-11.6,6.6,1.3,2.9,low({hood:'flat',leaf:'#c9cdca'}))
    k.solid(box(a,n,-9,N),1.6,11.2,{openings:[...op,...on]});k.using({ink:STONE,kind:ASHLAR},()=>k.solid(box(a-.12,n-.12,-9,N),-6,1.6,{openings:[...t.win(w,-10.8,-.4,1,.6,low({cols:3,rows:2})),...t.win(f,-11.4,-.4,.8,.7,low({cols:3,rows:2}))]}))
    for(const q of [w,f]){t.belt(q,[[1.5,.3,.2],[6,.22,.1]]);for(const [g,h] of q===w?[[0,w.c(-10.8)-.95],[w.c(-10.8)+.95,q.long]]:[[0,q.long]])t.belt(q,[[10,.16,.08],[10.95,.35,.35]],g,h);t.m.quoins(q,q===w?0:q.long,1.9,10,{w:.6,h:.42,ink:STONE})}
    t.along(a,n,-6,N+2.4,11.2,15.9,{e0:2.6,e1:.1,over:.4});t.dorm(w,-10.8,10,{w:.95,h:1.7,side:.35,foot:.3,top:'gable',crest:.7,out:.5});crowned(k,t,-9.1,-12.9,1.3,1.1,10,16.8)
  })
  k.using(story(['Tower at the court','Turm am Hof'],['The round brick tower at the corner of the court carries a pattern of darker bricks and a carved dormer of stone.','Der runde Backsteinturm an der Ecke des Hofs trägt ein Muster aus dunkleren Ziegeln und eine gemeißelte Gaube aus Stein.']),()=>{
    const u=-6.9,v=-16.1,r=2.95,q=low({rim:.22,rows:4}),[x,z]=t.tower(u,v,r,1,12.3,[[0,1.8,1.6,3.2,lit({rim:.3})],[0,7.8,1.55,2.6,lit({rim:.25})],[92,2,1.35,3.1,{...q,round:true}],[92,7.8,1.35,2.6,q],[285,2.2,1.35,3.2,{...q,round:true}],[285,8,1.35,2.6,q]],{ink:RED,kind:BRICK});k.using({ink:WALL,kind:PLASTER},()=>k.cone(x,z,r+.12,r+.05,-3.4,1.05,36))
    k.using({ink:STONE,kind:PLAIN},()=>{k.cone(x,z,r+.02,r+.12,11.1,11.35,36);k.cone(x,z,r+.05,r+.25,12.1,12.35,36)});t.o.bell(x,z,[[r+.35,12.3],[r*.86,13.4],[0,20.4]],{n:36})
    // Lozenges of darker brick on the drum.
    loose('#a0786c',PLAIN,()=>{const R=r+.025,p=(b,y)=>{const a=b*Math.PI/180;return [x+Math.sin(a)*R,y,z-Math.cos(a)*R]};for(let i=0;i<30;i++)for(const d of [-1,1])for(let j=0;j<14;j++){const b=bear(i*12+d*j*6),y=1.7+j*.66,m=((i*12+d*(j+.5)*6)%360+360)%360;if(y+.66>11||[[0,30],[92,27],[285,27]].some(([w,h])=>Math.abs((m-w+540)%360-180)<h))continue;k.beam(p(b,y),p(b+d*6,y+.66),.045,.02)}})
    const f=t.north(v-r+.15,u-1.3,u+1.3);t.dorm(f,u,12.1,{w:1.4,h:2.3,side:.5,foot:.5,top:'gable',crest:1.8,cross:true,deep:2.2,vase:true});t.m.balustrade(f,.45,2.15,6.95,{h:.75,every:9,out:.05,ink:STONE});t.flue(u+2.1,v+1.2,.9,1.4,12,19.6,{ink:RED})
  })
  k.using(story(['Loggia','Loggia'],['A loggia with round arches opens to the lake beneath a terrace.','Eine Loggia mit Rundbögen öffnet sich unter einer Terrasse zum See.']),()=>{
    const a=-13.5,V=8.4,f=t.west(a,S,V),q=t.south(V,a,-9),op=[],od=[];for(const v of [2.3,5.4])op.push([f.at(f.c(v)),-2.5,'round',1.9,2.9,1.2,'dark']);op.push([f.at(f.c(7.6)),-2.3,'round',.7,2.4,.6,'dark']);od.push([q.at(q.c(-11.3)),-2.5,'round',1.9,2.9,1.2,'dark'])
    k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(box(a,S,-9,V),-6,1.5,{openings:[...op,...od]});k.solid(box(a-.25,S,-9,V+.25),1.5,1.9)
      const up=(g,cs,l)=>{const holes=cs.map(c=>{const h=[[c-1.15,2.3],[c+1.15,2.3]];for(let i=0;i<=10;i++){const z=Math.PI*i/10;h.push([c+Math.cos(z)*1.15,4.6+Math.sin(z)*1.15])}return h});k.plate(g.frame(0,-.25),[[0,1.9],[l,1.9],[l,6.2],[0,6.2]],holes,.5);for(const c of cs){loose(STONE,PLAIN,()=>t.m.arch(g,c,2.3,4.6,1.15,.2,.08,10));const [p,m]=[g.at(c-1.15,-.3),g.at(c+1.15,-.3)];k.using({ink:PANE,kind:PLAIN,loose:true},()=>{for(const y of [3.2,4.6])k.beam([p[0],y,p[1]],[m[0],y,m[1]],.06);for(const u of [-.55,0,.55]){const [X,Z]=g.at(c+u,-.3);k.beam([X,2.3,Z],[X,5.5,Z],.06)}})}}
      up(f,[f.c(2.2),f.c(5.6)],f.long);up(q,[q.c(-11.3)],q.long);k.solid(box(a-.2,S,-9,V+.2),6.2,6.6,{top:['#8f9498',CLOTH]})})
    for(const g of [f,q]){t.belt(g,[[1.45,.25,.3]]);t.m.balustrade(g,0,g.long,6.6,{h:.85,every:3.2,ink:STONE,out:.1});t.m.balustrade(g,.3,g.long-.3,1.9,{h:.4,every:3.2,ink:STONE,out:.05})}for(const [u,v] of [[a,S+.3],[a,V]]){const p=at(u,7.5,v);t.m.vase(...p,.9,{ink:STONE})}
    const [x,z]=P(-8.6,7.7);k.using({ink:RED,kind:BRICK},()=>k.cone(x,z,1.35,1.35,6.5,10,20));k.using({ink:STONE,kind:PLAIN},()=>k.cone(x,z,1.36,1.5,9.75,10.05,20));t.o.bell(x,z,[[1.6,10],[0,13.4]],{n:20})
  })
}

function bridge(k,t){
  const [a,b]=BRIDGE,m=(a+b)/2
  k.using(story(['Bridge','Brücke'],['A stone bridge leads from the forecourt to the island.','Eine steinerne Brücke führt vom Vorhof auf die Insel.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(box(19.3,a,25,b),-6,-.25);k.solid(box(33,a,37.4,b),-6,-.25);const arc=[];for(let i=0;i<=12;i++){const q=Math.PI*(1-i/12);arc.push([4+Math.cos(q)*4,-4.2+Math.sin(q)*3.3])}for(const f of [t.south(b,25,33),t.north(a,25,33)])k.plate(f.frame(0,-.3),[...arc,[8,-.2],[0,-.2]],[],.6);for(let i=0;i<12;i++){const [p,q]=[arc[i],arc[i+1]];k.quad(at(25+p[0],p[1],b-.3),at(25+q[0],q[1],b-.3),at(25+q[0],q[1],a+.3),at(25+p[0],p[1],a+.3));k.quad(at(25+p[0],p[1],a+.3),at(25+q[0],q[1],a+.3),at(25+q[0],q[1],b-.3),at(25+p[0],p[1],b-.3))}k.solid(box(19.3,a,37.8,b),-.25,.04,{top:[GRAVEL,CLOTH]})})
    line(k,[[20,b-.2],[33,b-.2],[34.2,.4]],0,.95,.45);line(k,[[20,a+.2],[37.2,a+.2]],0,.95,.45)
    t.loose(STONE,PLAIN,()=>{for(const [u,v] of [[24,a-.3],[24,b+.3]]){const [x,z]=P(u,v);k.cone(x,z,.55,.12,-.1,1.9,4);k.cone(x,z,.22,.02,1.85,2.3,8)}})
    // Walls of the forecourt and of the road, down to the lake.
    line(k,[[37.2,-41],[37.2,-5.7]],-6,.8,.55);line(k,[[32.6,.6],[32.6,24],[30.6,31]],-6,.5,.5)
  })
}

function north(k,t){
  const {loose,block}=t,{box,P}=ND,s=t.south(0,0,31),w=t.west(0,-6.9,0),n=t.north(-6.9,0,31),E=4.9
  k.using(story(['North range and clock pavilion','Nordflügel und Uhrenpavillon'],['The outbuildings around the forecourt were built from about 1600. A gateway under a clock and a small bell turret leads from here to the gardens.','Die Wirtschaftsgebäude um den Vorhof entstanden ab etwa 1600. Ein Durchgang unter einer Uhr und einem kleinen Glockenturm führt von hier in die Gärten.']),()=>{
    const op=[];for(const u of [2.7,6.5,20.1,23,26.4])op.push(...t.win(s,u,.95,1.3,3,low({ink:ROSE})));for(const [u,l] of [[9.6,1.2],[14.9,1.3]])op.push(...t.win(s,u,.1,l,3.8,low({ink:ROSE,door:true,rows:5})));for(const u of [12.5,17.4])op.push(...t.win(s,u,.4,2.7,3.5,low({ink:ROSE,cols:8,rows:3})))
    const ow=[...t.win(w,-2.3,1.1,1,2,low({ink:ROSE})),...t.win(w,-2.4,-3,.9,1.8,low({ink:ROSE,cols:3}))]
    k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(.2,-1,31,0),-1,E,{openings:op}));k.using({ink:WALL,kind:RUBBLE},()=>k.solid(box(0,-6.9,31,-1),-6,E));k.using({ink:WALL,kind:RUBBLE},()=>k.solid(box(-.25,-6.9,.2,0),-6,E,{openings:ow}))
    t.belt(s,[[.6,.14,.06],[4.1,.12,.06],[E-.3,.3,.2]],0,31,ROSE);t.belt(w,[[-.1,.2,.1],[E-.3,.3,.2]],0,w.long,ROSE);t.belt(n,[[E-.3,.3,.2]],0,31,ROSE);t.m.quoins(s,0,.1,4.6,{w:.8,h:.5,ink:STONE})
    t.along(-.2,-6.9,31.4,0,E-.05,9.4,{e0:3.4,over:.35});for(const u of [5.6,14,22.8])t.dorm(t.south(-.7,0,31),u,E+.45,{w:.9,h:1.5,side:.22,foot:.1,top:'none',crest:.45,deep:1.2,ink:STONE});t.flue(.75,-3.6,1.1,2.5,5,12.4,{ink:ROSE});t.flue(16.5,-3.4,1.2,.9,8.5,10.2,{ink:ROSE})
    // The clock pavilion, with a small bridge over the dry ditch.
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(34.9,-17.5,38.7,-8.7),-4,.03,{top:[GRAVEL,CLOTH]}));line(k,[[35,-8.8],[35,-17.4]],-3,.9,.4,{Q:ND});line(k,[[38.6,-8.8],[38.6,-17.4]],-3,.9,.4,{Q:ND})
    const a=31,b=42.6,V=-8.8,H=9.2,f=t.south(.3,a,b),g=t.north(V,a,b),c=36.8,y1=t.west(a,V,.3),oq=[],ob=[];oq.push([f.at(f.c(c)),.05,'round',2.7,3.3,1,'dark'],...t.win(f,c,5.3,1,2.4,low({cols:2})),...t.win(f,33.2,5.3,.9,2.3,low({cols:2})),...t.win(f,40.4,5.6,.7,1.3,low({cols:2})));ob.push([g.at(g.c(c)),.05,'round',2.7,3.3,1,'dark'],...t.win(g,c,5.6,.9,2.5,low({cols:2})),...t.win(g,39.7,5.6,.9,1.3,low({cols:2})),[g.at(g.c(34)),5.9,'ring',.8,1.1,.3,'pane'])
    k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(a,V,b,.3),-3,H,{openings:[...oq,...ob]}));for(const q of [f,g]){loose(STONE,PLAIN,()=>{t.m.arch(q,q.c(c),.05,1.95,1.35,.35,.1,12);if(q===g){for(const [i,j] of [[0,q.c(c)-1.7],[q.c(c)+1.7,q.long]])block(q,i,j,-3,3.7,.03);for(const x of [-1.8,1.8])block(q,q.c(c)+x-.2,q.c(c)+x+.2,3.6,8.4,.1);block(q,q.c(c)-.35,q.c(c)+.35,4.2,5.2,.08)}});for(const u of [0,q.long])t.m.quoins(q,u,.1,8.8,{w:.7,h:.5,ink:STONE})}
    for(const q of [f,g,y1])t.belt(q,[[3.75,.2,.08],[H-.3,.3,.25]]);t.along(a,V,b,.3,H-.05,14.8,{e0:3.4,e1:3.4,over:.35})
    for(const q of [f,g]){t.dorm(q,c,H,{w:1,h:1.2,side:.35,foot:.2,top:'arc',crest:.5,ink:ROSE,deep:1.5});for(const u of [33.4,40.2])t.dorm(q,u,H,{w:.7,h:.8,side:.25,foot:.15,top:'arc',crest:.35,ink:ROSE,deep:1})}
    const [x,z]=P(c,-4.25);k.using({ink:SLATES,kind:SLATE},()=>k.solid(box(c-.85,-5.1,c+.85,-3.4),12.5,15.7));for(const q of [t.south(-3.4,c-.85,c+.85),t.north(-5.1,c-.85,c+.85)])loose('#ece8dc',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>t.spot(q,.85+Math.cos(i/20*6.2832)*.36,.04,14.6+Math.sin(i/20*6.2832)*.36))));loose(LEAD,PLAIN,()=>{for(let i=0;i<8;i++){const w=i*Math.PI/4;k.beam([x+Math.cos(w)*.72,15.6,z+Math.sin(w)*.72],[x+Math.cos(w)*.72,16.7,z+Math.sin(w)*.72],.14)}k.cone(x,z,.9,.9,16.65,16.85,8)});t.o.bell(x,z,[[1.05,16.8],[.55,18],[.08,19.4]],{n:8});t.point(x,z,19.2,2)
    t.flue(31.9,-3.2,.9,1.7,9.5,15.6,{ink:WALL,kind:PLASTER})
  })
}

function east(k,t){
  const {loose,block}=t,{box,P}=ED,w=t.west(0,0,55.8),e=t.east(9,-8.2,55.8),n=t.north(-8.2,0,9),s=t.south(55.8,0,9),E=9.3
  k.using(story(['Great barn range','Großer Wirtschaftsflügel'],['The long range closes the forecourt to the east. Dark bricks draw lozenges on its wall, and tiles cover its high roof.','Der lange Flügel schließt den Vorhof nach Osten ab. Dunkle Ziegel zeichnen Rauten auf die Wand, und Dachziegel decken das hohe Dach.']),()=>{
    const op=[],cs=[4,10.6,17.2,23.8,30.4,37,43.4];for(const [i,v] of cs.entries()){for(const y of [4.4,7])op.push(...t.win(w,v,y,.7,.95,low({cols:2,rows:2})));if(i%2||i===4)op.push([w.at(w.c(v)),.05,'segment',1.3,2.5,.4,'door']);else op.push(...t.win(w,v,1,1,1.7,low()));if(i<6)op.push([w.at(w.c(v+3.3)),1.3,'ring',.7,1,.3,'pane']);loose(STONE,PLAIN,()=>block(w,w.c(v)-.8,w.c(v)+.8,2.65,2.95,.08))}
    k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(0,0,1,46),-1,E,{openings:op}));k.using({ink:WALL,kind:RUBBLE},()=>{k.solid(box(1,0,9,55.8),-3,E,{openings:[1.5,9,17,25,33,41].flatMap(v=>t.win(t.east(9,0,55.8),v+4,4.5,.8,1.2,low()))});k.solid(box(0,46,1,55.8),-3,E,{openings:[]});k.solid(box(0,-8.2,9,0),-3,9.8,{openings:[...t.win(n,3.6,6.8,.8,1.4,low({ink:ROSE,cols:2})),...t.win(n,3.6,4,.8,1.4,low({ink:ROSE,cols:2})),...t.win(n,2.4,.8,.5,1.1,low({ink:ROSE,cols:2})),...t.win(n,6.4,.8,.5,1.1,low({ink:ROSE,cols:2}))]})})
    k.using({ink:WALL,kind:PLASTER},()=>k.solid(box(0,55.7,9,55.9),-3,E,{openings:[...t.win(s,3,2,1.1,2,low()),...t.win(s,3,6.2,1,1.5,low())]}))
    for(const f of [w,e,s])t.belt(f,[[E-.3,.3,.2]],0,f.long,ROSE);t.belt(w,[[3.6,.14,.05],[6.2,.14,.05]],0,46,ROSE)
    loose('#a0786c',PLAIN,()=>{const H=2.35,W=1.65;for(const [y0,rows] of [[3.8,1],[6.4,1]])for(let u=10.5;u<55;u+=W){const q=(a,y)=>t.spot(w,a,.02,y);if(cs.some(v=>Math.abs(w.c(v)-u-W/2)<1.3))continue;for(const [a,b] of [[0,1],[1,0]])k.beam(q(u+a*W,y0),q(u+b*W,y0+H),.045,.02)}})
    t.across(0,-7.9,9,55.9,E,15.6,{e0:4.2,e1:4.2,over:.4,ink:TILE,kind:TILES,ridge:TILE});for(const v of cs)t.dorm(w,v,E,{w:.7,h:.95,side:.4,foot:.15,top:'arc',crest:.5,ink:STONE,deep:1.2,roof:TILE});t.flue(4.4,48.5,1,1.4,13,17,{ink:ROSE})
  })
}

function south(k,t){
  const {loose}=t,{box,P}=SD,n=t.north(0,0,45),s=t.south(8.9,0,45),w=t.west(0,0,8.9),E=4.4
  k.using(story(['South range','Südflügel'],['A long low range under a bent roof of slate ends the forecourt towards the park.','Ein langer niedriger Flügel unter einem geknickten Schieferdach begrenzt den Vorhof zum Park.']),()=>{
    const on=[],os=[];for(let i=0;i<11;i++){const u=2.6+i*3.95;on.push(...t.win(n,u,i%3===1?.1:1,1.15,i%3===1?2.7:1.9,low({ink:ROSE})));os.push(...t.win(s,u,1.2,1.1,1.9,low({ink:ROSE})))}
    k.using({ink:ROSE,kind:BRICK},()=>k.solid(box(0,0,45,1),-3,E,{openings:on}));k.solid(box(0,1,45,8.9),-6,E,{openings:[...os,...t.win(w,5,1.2,1,1.8,low({ink:ROSE}))]});for(const f of [n,s,w])t.belt(f,[[E-.3,.3,.2]],0,f.long,ROSE)
    // The bent roof: a steep lower part and a flatter one above.
    const L=[-.4,45.4],pts=[[-.4,4.3],[1.5,7.3],[4.45,10],[7.4,7.3],[9.3,4.3]];k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,i)=>{const [x,z]=P(u,pts[i][0]);return [x,pts[i][1],z]};for(let i=0;i<4;i++){const h=[p(L[0],i),p(L[1],i),p(L[1],i+1),p(L[0],i+1)];t.o.up(...h);k.polygon(h.map(([x,y,z])=>[x,y-.12,z]));k.polygon(h.map(([x,y,z])=>[x,y-.12,z]).reverse())}});for(const u of [-.05,44.8]){const f=u<1?w:t.east(45,0,8.9);t.slab(f,[[0,E-.05],[8.9,E-.05],[7.3,7.2],[4.45,9.85],[1.6,7.2]],.02,-.35)}
    loose(LEAD,PLAIN,()=>k.beam(at2(P,-.4,10.03,4.45),at2(P,45.4,10.03,4.45),.25,.2));for(const u of [7,15,24,33,41])t.dorm(n,u,E+.3,{w:1,h:1.5,side:.3,foot:.2,top:'arc',crest:.45,deep:1,ink:ROSE});for(const u of [2,24.3,39])t.flue(u,5,1.3,.9,8.6,11.6,{ink:ROSE})
  })
  // Farther range, tiled, and the dovecote.
  k.using({ink:WALL,kind:PLASTER},()=>{k.solid(box(53.9,-3.8,72.6,8.2),-3,6.3,{openings:[...[57,62,67].flatMap(u=>t.win(t.south(8.2,53.9,72.6),u,3.4,.9,1.3,low())),...[58,64,69].flatMap(u=>t.win(t.north(-3.8,53.9,72.6),u,1,1,1.8,low()))]});t.along(53.9,-3.8,72.6,8.2,6.25,10.6,{e1:4,over:.4,ink:TILE,kind:TILES,ridge:TILE})})
  k.using(story(['Dovecote','Taubenturm'],['The round dovecote stands in the yard behind the forecourt.','Der runde Taubenturm steht im Hof hinter dem Vorhof.']),()=>{const q=low({cols:2,rows:2}),T=logis(k,D,inks),[x,z]=T.tower(107.2,-19.4,5,-1,7.2,[[250,.1,1.1,2.1,{...q,door:'wood'}],[200,4.6,.7,.8,q],[290,4.6,.7,.8,q]],{kind:PLASTER});k.using({ink:ROSE,kind:PLAIN},()=>{k.cone(x,z,5.02,5.14,4,4.2,36);k.cone(x,z,5.05,5.3,6.95,7.25,36)});T.o.bell(x,z,[[5.5,7.1],[2.9,10.2],[0,13.4]],{n:36,ink:TILE,kind:TILES});T.point(x,z,13.3,1)})
}
const at2=(P,u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}

function garden(k,t,ground){
  const {loose}=t
  k.using(story(['Forecourt and garden','Vorhof und Garten'],['Clipped trees line the forecourt. The garden beside the lake is attributed to Le Nôtre.','Geschnittene Bäumchen säumen den Vorhof. Der Garten am See wird Le Nôtre zugeschrieben.']),()=>{
    const ball=(x,z,r,y)=>loose(HEDGE,LEAVES,()=>{k.cone(x,z,r*.85,r,y,y+r*.5,10);k.cone(x,z,r,r*.6,y+r*.5,y+r*1.05,10,{under:false});k.cone(x,z,r*.6,.05,y+r*1.05,y+r*1.3,10,{under:false})})
    for(const u of [6.5,9.2,12.4,17.2,19.8,22.4,25.2,28,30.4]){const [x,z]=ND.P(u,2.6);loose('#6b5a48',WOOD,()=>k.cone(x,z,.09,.07,0,1.1,6));ball(x,z,1.05,1)}
    for(let i=0;i<9;i++){const [x,z]=P(39.4,-37+i*3.7);ball(x,z,.8,.35)}loose(HEDGE,LEAVES,()=>{k.solid(box(38.2,-39,40.4,-6.5),-.1,.4);k.solid(SD.box(10,-2.6,40,-1.6),-.1,.6)})
    // Beds of the lake garden, as seen from above.
    const X=(pts,h=.45)=>{for(let i=0;i<pts.length;i++){const [a,b]=[pts[i],pts[(i+1)%pts.length]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l*.35,(b[0]-a[0])/l*.35];loose(HEDGE,LEAVES,()=>k.solid([[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]],[a[0]+n[0],a[1]+n[1]]],ground(...a)-.3,ground(...a)+h))}}
    X([[9,-66],[20,-63],[22,-61],[19,-59.5],[7,-62]]);X([[16,-57],[22,-60],[30,-58],[34,-50],[31,-44],[24,-43],[17,-49]]);X([[36,-55],[41,-59],[51,-56],[47,-43],[38,-47]]);X([[74,-67],[93,-63],[89,-58],[84,-57],[75,-60]]);X([[71,-49],[80,-47],[86,-40],[86,-38],[69,-42]])
  })
}
export const castle=surveyed({
  id:'labussiere',name:['Château de La Bussière','Schloss La Bussière'],place:['La Bussière, France','La Bussière, Frankreich'],spot:[2.7468,47.7474],zero:158,survey:200,office:'fr',park:150,reach:230,woods:[120,0.2],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>clearOf([...BARE,LAKE,ring([[30,-42],[112,-60],[114,18],[30,14]])])(x,z),
  level:[[ISLE,-3.2],[LAKE,(x,z,y)=>Math.min(y,-6)],[ring([[33.6,-6],[38.4,-6],[38.4,-39.6],[78,-43.6],[82,3],[40,0],[33.6,-.6]]),0]],
  look:{loose:true,wall:['#d6cbb6',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and the heights come from the laser survey of the French mapping agency. The court side, the gate tower, the lake front and the clock pavilion are drawn by hand after photographs, to about half a metre. The south front and the outbuildings on the park side are known only from an aerial picture, so their windows are estimated, as are the windows of the great barn range towards the yard. Dark slate returned little laser light; the heights of the pointed roofs come from photographs, and so does the level of the lake. The inside, with its collection on fishing, is not shown.','Gelände, Umrisse und Höhen stammen aus der Laservermessung des französischen Kartenamts. Hofseite, Torturm, Seefront und Uhrenpavillon sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Südfront und die Wirtschaftsgebäude zum Park sind nur aus einem Luftbild bekannt, ihre Fenster sind daher geschätzt, ebenso die Fenster des großen Wirtschaftsflügels zum hinteren Hof. Dunkler Schiefer warf wenig Laserlicht zurück; die Höhen der spitzen Dächer stammen aus Fotografien, ebenso der Wasserstand. Das Innere mit seiner Sammlung zum Angeln fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle on its island, with bridge, forecourt and garden.','Das Schloss auf seiner Insel, mit Brücke, Vorhof und Garten.']]],
  mini:{view:[at(30,4,-10),bear(318),28,175],foot:-5},home:[at(1,8,-3),bear(328),9,68],cover:[at(1,9,-3),bear(326),6,58],
  sights:[[['Court side','Hofseite'],at(4,8,-4),bear(357),4,50],[['Gate tower and bridge','Torturm und Brücke'],at(14,9,-3),bear(73),5,40],[['Lake front','Seefront'],at(-9,7,-3),bear(278),4,48],[['South front','Südfront'],at(4,7,8),bear(190),14,52],[['Forecourt','Vorhof'],at(62,4,-24),bear(250),24,74],[['Clock pavilion','Uhrenpavillon'],at(71,8,-46),bear(15),8,42],[['From above','Von oben'],at(36,0,-12),bear(215),42,150]],
  story:[['The main building goes back to the Middle Ages. Around the middle of the 16th century it was built anew; the three lower storeys of the gate tower remain from that castle.','Der Hauptbau geht auf das Mittelalter zurück. Um die Mitte des 16. Jahrhunderts wurde er neu gebaut; von diesem Schloss blieben die drei unteren Geschosse des Torturms.'],
    ['Protestants damaged the castle in the wars of religion. From about 1600 the house and the outbuildings around the forecourt were built.','In den Religionskriegen beschädigten Protestanten das Schloss. Ab etwa 1600 entstanden das Wohnhaus und die Wirtschaftsgebäude um den Vorhof.'],
    ['In the early 18th century one front was changed and two pavilions went up at the gate to the garden. The 19th century brought large alterations and additions.','Im frühen 18. Jahrhundert wurde eine Fassade verändert, und am Tor zum Garten entstanden zwei Pavillons. Das 19. Jahrhundert brachte große Umbauten und Anbauten.'],
    ['It is known as the castle of the anglers and shows a collection on freshwater fishing.','Es ist als Schloss der Angler bekannt und zeigt eine Sammlung zum Angeln im Süßwasser.']],
  sources:[['Ministry of Culture, POP: Château de la Bussière','https://pop.culture.gouv.fr/notice/merimee/PA00098726'],['Loire Valley tourism: Château de La Bussière','https://loirevalley-france.co.uk/cultural-sites/chateau-de-la-bussiere'],['Loire Valley tourism: park and gardens of La Bussière','https://www.loirevalley-france.co.uk/discover/visit-garden/park-gardens-chateau-bussiere/']]
})
