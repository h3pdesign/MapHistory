import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {loire} from './loire.js'
import {ASHLAR,BRICK,CLOTH,EARTH,GLASS,LEAVES,PLAIN,RUBBLE,SLATE,TILES} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the great house to the south-east, v from the
// garden through the house and the court to the gate in the south-west. The zero lies 10.5 m above the sea, on the gravel of the court.
const D=turned(0,0,136.7),{P,box,ring,bear}=D
const WALL='#ddd4bf',STONE='#e4dbc7',SHADE='#c9bea6',PANE='#8f4038',DOOR='#8f3b36',SLATES='#5f6469',BRICKS='#a4604c',ROUGH='#a3978a',MOSS='#9b9282',HEDGE='#49652f',DARK='#33312f',SAND='#b9a78f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-0.3,-36.8],[14.1,-21.5],[4.6,-11.2],[36.1,22.3],[44.9,14.1],[52.4,22.1],[21.1,51.6],[-4.2,69.9],[-17.2,56.1],[-21.8,67.3],[-70.7,22.7],[-61.2,13.7],[-49.1,9.2]]]
const story=(name,text)=>({item:{name,text}}),at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
const lit=(o={})=>({cross:true,rows:4,cols:4,hood:'none',rim:.14,...o}),thin=(o={})=>({hood:'none',rim:.13,cols:2,...o})
/** A face whose places are metres along it. */
const free=f=>({...f,c:undefined})
const EAVE=9.9,TOP=18.5,RIDGE=-3.7
const POND=ring([[-15,66.6],[1.6,66.8],[1.8,76.5],[-14,76.5]])

function more(k,ground,p,data){
  pave(data,ring([[-12,1],[37,2],[36,20],[29,54],[2,55],[-26,55],[-26,42],[-12,42]]));pave(data,ring([[2.2,55],[6.4,55],[6,90],[2.4,90]]));pave(data,ring([[-6,88],[14,88],[16,96],[4,102],[-8,96]]))
  k.using({ink:WALL,kind:ASHLAR},()=>{
    const t=loire(k,D,{wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,brick:BRICKS}),x=extras(k,t)
    great(k,t,x);towers(k,t,x);bay(k,t,x);east(k,t,x);stables(k,t,x);keep(k,t,x);gate(k,t,x);sheds(k,t,x);garden(k,t)
  })
}

function extras(k,t){
  const {loose,o,block,slab}=t
  const cross=(x,y,z,s=1)=>loose(STONE,PLAIN,()=>{k.cone(x,z,.13*s,.06*s,y-.3,y+1.05*s,6);k.beam([x-.26*s,y+.7*s,z-.26*s],[x+.26*s,y+.7*s,z+.26*s],.16*s,.14*s);k.beam([x+.26*s,y+.7*s,z-.26*s],[x-.26*s,y+.7*s,z+.26*s],.16*s,.14*s)})
  /** A roof that leans one way: its low edge from a to b, its high edge from c to d, all [x, y, z]. */
  const lean=(a,b,c,d,ink=SLATES,kind=SLATE)=>k.using({ink,kind},()=>{const q=[a,b,c,d],l=q.map(([x,y,z])=>[x,y-.16,z]);o.up(...q);k.polygon(l);k.polygon([...l].reverse());for(let i=0;i<4;i++){const j=(i+1)%4;k.quad(q[i],q[j],l[j],l[i]);k.quad(q[j],q[i],l[i],l[j])}})
  /** A tall late Gothic gable over a dormer: knobs along its edges, points beside it, a relief in the middle. */
  const crown=(f,c,y,w,h,rich)=>{const u=f.c?f.c(c):c;loose(STONE,PLAIN,()=>{for(const q of [-1,1]){for(let i=1;i<5;i++){const s=i/5,[a,b]=f.at(u+q*w/2*(1-s),.02);k.cone(a,b,.17,.05,y+h*s,y+h*s+.34,5)}if(rich){const [a,b]=f.at(u+q*(w/2+.05),.02);k.cone(a,b,.2,.17,y-1,y+.9,6);k.cone(a,b,.27,.02,y+.9,y+2.1,6)}}});if(rich)loose(SHADE,PLAIN,()=>{slab(f,[[u-w*.3,y+.25],[u+w*.3,y+.25],[u,y+h*.66]],.13,.02);block(f,u-.28,u+.28,y+.5,y+1.2,.2,.05)});const [a,b]=f.at(u,-.05);cross(a,y+h+.15,b,rich?1:.75)}
  /** A carved band between two windows. */
  const relief=(f,c,y,w,h)=>{const u=f.c?f.c(c):c;loose(STONE,PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h,.07));loose(SHADE,PLAIN,()=>{const n=Math.round(w/.42);for(let i=0;i<n;i++){const a=u-w/2+(i+.5)*w/n;slab(f,[[a-.17,y+h*.5],[a,y+.12],[a+.17,y+h*.5],[a,y+h-.12]],.13,.05)}})}
  /** The half round top over a window that breaks through the eaves, under a curved roof of lead. */
  const moon=(f,c,y,w,r,deep=3.2)=>{const u=f.c?f.c(c):c,p=t.arcs(u,y,w,r,12);loose(STONE,PLAIN,()=>slab(f,p,.12,-.35));loose('#8b939a',PLAIN,()=>{for(let i=0;i<12;i++){const [a,b]=[p[i],p[i+1]].map(([s,v])=>[u+(s-u)*1.07,y+(v-y)*1.08]),q=[t.spot(f,a[0],.24,a[1]),t.spot(f,b[0],.24,b[1]),t.spot(f,b[0],-deep,b[1]),t.spot(f,a[0],-deep,a[1])];k.quad(...q);k.quad(...[...q].reverse())}});loose(SHADE,PLAIN,()=>{slab(f,t.arcs(u,y+.1,w*.66,r*.62,8),.17,.1);block(f,u-.24,u+.24,y-.3,y+r*.7,.24)})}
  const wall=(pts,y0,y1,w,{ink=MOSS,cap=STONE}={})=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],r=e=>ring([[a,1,-1],[b,1,1],[b,-1,1],[a,-1,-1]].map(([q,s,g])=>[q[0]-d[1]*s*(w/2+e)+d[0]*g*w*.3,q[1]+d[0]*s*(w/2+e)+d[1]*g*w*.3]));k.using({ink,kind:RUBBLE},()=>k.solid(r(0),y0,y1));if(cap)loose(cap,PLAIN,()=>k.solid(r(.07),y1-.02,y1+.12))}}
  return {cross,lean,crown,relief,moon,wall}
}

function great(k,t,x){
  const {loose,block}=t,a=-12.6,b=32.8,N=-8.7,S=1.5
  k.using(story(['Great house','Großes Haus'],['Christophe II de Goulaine built the house between about 1500 and 1510, on the border between late Gothic and Renaissance. The front to the court is of the same white tuffeau stone as the royal castles on the Loire.','Christophe II. de Goulaine baute das Haus zwischen etwa 1500 und 1510, an der Grenze von Spätgotik und Renaissance. Die Hofseite besteht aus demselben weißen Tuffstein wie die Königsschlösser an der Loire.']),()=>{
    const s=t.south(S,a,b),op=[]
    for(const u of [-4.7,1.6,9.2,16]){op.push(...t.win(s,u,1.4,1.75,3,lit()),...t.win(s,u,6,1.75,3.2,lit({rows:6})));x.relief(s,u,4.85,2.3,.85);x.relief(s,u,9.45,2.4,.8)
      t.dorm(s,u,EAVE,{w:1.7,h:2.3,side:.5,foot:1.1,crest:4.1,top:'gable',cross:true,head:.35,deep:2.6});x.crown(s,u,EAVE+3.95,2.9,4.1,true);loose(STONE,PLAIN,()=>{for(const q of [-1.2,1.2])block(s,s.c(u)+q-.1,s.c(u)+q+.1,.6,9.6,.12)})}
    k.solid(box(a,N+.45,b,S),-1,EAVE,{openings:op});t.belt(s,[[5.3,.22,.14],[1,.18,.1],[EAVE-.28,.28,.18]])
    t.along(a,N,b,S,EAVE,TOP,{mid:RIDGE,over:.35});for(const f of [t.west(a,N,S),t.east(b,N,S)])t.end(f,EAVE,TOP-.1,.45,f.c(RIDGE))
    for(const [u,v,l,w,y] of [[31.6,-4,1.2,2,20.8],[22.8,-3.5,.9,1.1,20.7],[5.9,-4.4,2.1,1.3,20.9],[-10.6,-4,1.3,1.6,20]])t.flue(u,v,l,w,16.5,y)
  })
  k.using(story(['Garden front','Gartenseite'],['Towards the garden the walls are of dark rubble. Only the frames of the windows and the tall dormers are of white stone.','Zum Garten hin sind die Mauern aus dunklem Bruchstein. Nur Fensterrahmen und hohe Gauben sind aus weißem Stein.']),()=>{
    const f=t.north(N,a,b),op=[],q=(u,y,w,h)=>{op.push(...t.win(f,u,y,w,h,lit({rows:h>2.5?6:4})));for(const s of [-1,1])t.teeth(f,f.c(u)+s*(w/2+.12),s,y-.3,y+h+.4,{w:.55,h:.45})}
    for(const u of [28.6,17.2,9.1,.85,-7]){q(u,5.8,1.7,3.1);t.dorm(f,u,EAVE,{w:1.6,h:2.1,side:.62,foot:1.2,crest:4.3,top:'gable',cross:true,head:.6,deep:2.6});x.crown(f,u,EAVE+4.05,2.9,4.3,false)}q(25.4,5.8,1.7,3.1);for(const u of [17.2,9.1,.85])q(u,1.3,1.7,2.9)
    for(const u of [28.8,26])op.push(...t.win(f,u,2.4,.85,1.2,thin()));op.push([f.at(f.c(20)),.6,'rect',1.2,2,.3,'door'],[f.at(f.c(-7)),.6,'rect',.9,1.8,.3,'door']);t.win(f,24.2,.8,1,1.6,thin({blind:true,round:true}))
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a,N,b,N+.5),-1,EAVE,{openings:op}));t.belt(f,[[EAVE-.2,.2,.14]]);t.teeth(f,f.c(b),1,.6,EAVE-.3,{w:.7})
  })
}

function towers(k,t,x){
  const {loose,block}=t
  // d: 1 for the west tower, whose round turret stands at its left, -1 for the east tower, which mirrors it.
  const one=(u0,u1,d,mid,cyl,tip,list)=>{
    const V=5.3,cut=1.5,in_=d>0?u1:u0,ex=d>0?u0:u1,low=d>0?[[u0,.5],[u1,.5],[u1,V-cut],[u1-cut,V],[u0,V]]:[[u0,.5],[u1,.5],[u1,V],[u0+cut,V],[u0,V-cut]],s=t.south(V,u0,u1),i=d>0?t.east(u1,.5,V):t.west(u0,.5,V),c=(u0+u1)/2+(d>0?-.5:.4),op=[],up=[]
    for(const y of list){op.push(...t.win(s,c,y,.7,1.05,thin({hood:'flat',rim:.16})));if(y<9)op.push(...t.win(i,2.1,y+.8,.6,1,thin({hood:'flat',rim:.14})))}op.push([i.at(i.c(2.1)),.4,'rect',.95,2.3,.35,'door'])
    k.solid(ring(low),-1,11.4,{openings:op});k.solid(box(u0,.5,u1,V),11.4,17.9,{openings:[...t.win(s,c,14.4,1.4,1.6,lit({rows:3})),...t.win(i,2.3,14.4,1.3,1.5,lit({rows:3}))]})
    // Steps under the corner that turns from a slope into a right angle.
    loose(STONE,PLAIN,()=>{for(let j=0;j<6;j++){const e=cut*(1-j/6);k.solid(ring(d>0?[[u1,V-cut],[u1,V-e],[u1-e,V],[u1-cut,V]]:[[u0,V-cut],[u0+cut,V],[u0+e,V],[u0,V-e]]),9.6+j*.3,9.9+j*.3+.02)}})
    for(const f of [s,i,t.north(.5,u0,u1),d>0?t.west(u0,.5,V):t.east(u1,.5,V)])t.belt(f,[[13.3,.25,.18],[17.6,.32,.22]]);t.belt(s,[[5.2,.16,.1]],d>0?0:cut,d>0?s.long-cut:s.long)
    t.along(u0,.5,u1,V,17.9,mid,{e0:(u1-u0)*.36,e1:(u1-u0)*.36,over:.15});x.relief(s,c,16.3,2,1.3);x.relief(i,2.3,16.3,1.9,1.3)
    for(const [f,q] of [[s,c],[i,2.3]]){if(d<0&&f===s)continue;t.dorm(f,q,17.7,{w:1,h:1.7,side:.45,foot:.5,crest:2.1,top:'gable',cross:true,head:.25,deep:1.5});x.crown(f,q,20.3,1.9,2.1,true)}
    const [X,Z]=P(ex+d*.15,V-.4),r=1.3;loose(STONE,PLAIN,()=>{for(let j=0;j<5;j++)k.cone(X,Z,.25+j*.21,.46+j*.21,8.2+j*.36,8.56+j*.36,20);for(const y of [13.3,16.7])k.cone(X,Z,r+.04,r+.14,y,y+.2,24);k.cone(X,Z,r,r+.18,cyl-.3,cyl,24)});t.tower(ex+d*.15,V-.4,r,10,cyl,[[d>0?200:160,12,.3,.45,{slit:1}],[d>0?200:160,cyl-1.3,.3,.45,{slit:1}]],{n:24});t.o.bell(X,Z,[[r+.25,cyl],[.85,cyl+1.8],[.07,tip]],{n:24});t.point(X,Z,tip,1)
  }
  k.using(story(['Tower of the three A','Turm der drei A'],['One of the two stair towers of the court. Three letters A are carved beside its windows, and a round turret grows out of its corner on brackets.','Einer der beiden Treppentürme des Hofs. Neben seinen Fenstern sind drei Buchstaben A eingemeißelt, und auf Konsolen wächst ein rundes Türmchen aus seiner Ecke.']),()=>one(-12.3,-6.6,1,23.6,18.7,23.4,[3.3,5.6,7.8,10.2]))
  k.using(story(['East stair tower','Östlicher Treppenturm'],['The second stair tower mirrors the first one across the front.','Der zweite Treppenturm spiegelt den ersten auf der anderen Seite der Front.']),()=>one(18.4,24.2,-1,24,19.4,24.6,[2.2,5,7.6,10.2]))
}

function bay(k,t,x){
  const {loose}=t,a=21.7,b=30.4,V=10.6,E=9
  k.using(story(['Chapel wing','Kapellenflügel'],['The chapel was rebuilt in the 17th century. This wing ends towards the court in five sides with round windows.','Die Kapelle wurde im 17. Jahrhundert neu gebaut. Dieser Flügel endet zum Hof hin fünfseitig mit runden Fenstern.']),()=>{
    const q=[[a,1],[b,1],[b,V+.6],[b-2.4,V+3.6],[a+2.4,V+3.6],[a,V+.6]],f=t.south(V+3.6,a+2.4,b-2.4),g=D.F(a,V+.6,a+2.4,V+3.6),h=D.F(b-2.4,V+3.6,b,V+.6),w=t.west(a,4.8,V+.6),e=t.east(b,1.5,V+.6),op=[],c=f.long/2
    for(const y of [3.1,6.5]){op.push([f.at(c),y,'ring',1.15,1.15,.35,'pane']);loose(STONE,PLAIN,()=>t.m.arch(f,c,y+.575,y+.575,.6,.28,.1,16,0,360));loose(PANE,PLAIN,()=>{k.beam(t.spot(f,c-.55,-.28,y+.57),t.spot(f,c+.55,-.28,y+.57),.07);k.beam(t.spot(f,c,-.28,y+.05),t.spot(f,c,-.28,y+1.1),.07)})}
    op.push(...t.win(w,8,5.6,1.1,2.6,thin({rows:5})),[w.at(w.c(8)),0,'rect',1.1,2.6,.35,'door'],...t.win(e,8,5.6,1.1,2,thin()));k.solid(ring(q),-1,E,{openings:op});for(const z of [f,g,h,w,e])t.belt(z,[[E-.3,.3,.22],[.7,.16,.1],[4.9,.18,.1]]);for(const z of [f,g,h])for(const [u,d] of [[0,1],[z.long,-1]])t.teeth(z,u,d,.9,E-.4,{w:.5,h:.42})
    x.moon(f,(a+b)/2,E,2,.95,1.4)
    const o=t.o.up,A=at((a+b)/2,15.9,-1),B=at((a+b)/2,15.9,V-.4),r=[[a-.3,1],[a-.3,V+.7],[a+2.3,V+3.95],[b-2.3,V+3.95],[b+.3,V+.7],[b+.3,1]].map(([u,v])=>at(u,E-.1,v));k.using({ink:SLATES,kind:SLATE},()=>{o(r[0],r[1],B,A);o(r[1],r[2],B);o(r[2],r[3],B);o(r[3],r[4],B);o(r[4],r[5],A,B);k.polygon(r);k.polygon([...r].reverse())});loose('#7a8289',PLAIN,()=>{k.beam(A,B,.26,.2);for(const i of [1,2,3,4])k.beam(r[i],B,.14,.1)});t.point(B[0],B[2],15.8,1.3)
  })
}

function east(k,t,x){
  const {loose}=t,a=32.8,b=50,N=-8.6,S=2.3
  k.using(story(['East wing','Ostflügel'],['A lower wing of rubble carries on the great house; it ends in a cross wing towards the garden.','Ein niedrigerer Flügel aus Bruchstein setzt das große Haus fort; er endet in einem Querbau zum Garten.']),()=>{
    const n=t.north(N,a,41.6),s=t.south(S,a,b),e=t.east(b,-12.4,S),w=t.west(41.6,-12.4,N),g=t.north(-12.4,41.6,b),no=[],so=[],eo=[];for(const u of [36.6]){no.push(...t.win(n,u,5.8,1.6,3,lit({rows:6})));t.dorm(n,u,9.8,{w:1.3,h:1.9,side:.5,foot:1.1,crest:3,top:'gable',cross:true,head:.5,deep:2.4,out:.05});x.crown(n,u,13.5,2.3,3,false)}for(const u of [34.6,38,40.6])no.push(...t.win(n,u,2.2,.6,1,thin()));no.push(...t.win(n,40.2,5.8,1.5,2.9,lit({rows:6})))
    for(const u of [35.6,39.4,43.6])so.push(...t.win(s,u,5.3,1.1,1.5,lit({rows:3})),...t.win(s,u,1.6,1,1.5,thin()));for(const v of [-9.6,-5,-.6])eo.push(...t.win(e,v,5.4,1.2,1.9,lit()),...t.win(e,v,1.6,1.1,1.8,lit()));for(const u of [44,47.6])eo.push(...t.win(g,u,5.8,1.2,2,lit()));eo.push(...t.win(w,-10.5,5.8,1,1.8,lit()))
    k.using({ink:ROUGH,kind:RUBBLE},()=>{k.solid(box(a,N+.6,41.7,S),-1,8.3,{openings:so});k.solid(box(a,N,41.7,N+.6),-1,9.8,{openings:no});k.solid(box(41.6,-12.4,b,S),-1,8.3,{openings:[...so,...eo]});k.solid(box(41.6,-12.4,b,-3),8.2,9.8)})
    t.belt(n,[[9.55,.25,.14]]);t.belt(s,[[8.05,.25,.14]]);for(const [f,u,d] of [[g,0,1],[g,g.long,-1],[e,0,1],[e,e.long,-1],[s,s.long,-1]])t.teeth(f,u,d,.6,8,{w:.6})
    // The two slopes begin at different heights.
    const R=16,V=-4.3;x.lean(at(a-.2,8.15,S+.35),at(b+.1,8.15,S+.35),at(b-3.6,R,V),at(a-.2,R,V));x.lean(at(42.4,9.55,N-.4),at(a-.2,9.55,N-.4),at(a-.2,R,V),at(45.4,R,V));t.across(41.6,-12.4,b,-2.5,9.8,15.9,{mid:45.8,e0:3.8,over:.3});k.using({ink:SLATES,kind:SLATE},()=>t.o.up(at(b+.3,8.15,S+.35),at(b+.3,9.6,-3),at(45.8,15.8,-4.3)));k.using({ink:ROUGH,kind:RUBBLE},()=>{const f=t.east(b,-3.2,S);t.slab(f,[[0,8.2],[f.long,8.2],[f.long,9.8]],0,-.4)});loose('#7a8289',PLAIN,()=>k.beam(at(a,R+.04,V),at(45.8,R,V),.26,.2))
    t.flue(40,-4,1,.8,14.5,17.8,{ink:MOSS,kind:RUBBLE});t.flue(49.2,-8.6,1,.8,9,17.4,{ink:MOSS,kind:RUBBLE})
  })
}

function stables(k,t,x){
  const {loose,block}=t,a=-23.8,b=-11.6,N=-12.4,S=41.5,E=9,M=(a+b)/2
  k.using(story(['Stable wing','Marstall'],['The long wing was built in the 17th century as stables, with hay and grain under the roof. Round pediments break through its eaves; the middle one carries a coat of arms.','Der lange Flügel entstand im 17. Jahrhundert als Marstall, mit Heu und Korn unter dem Dach. Runde Giebel durchbrechen die Traufe; der mittlere trägt ein Wappen.']),()=>{
    const e=t.east(b,N,S),s=t.south(S,a,b),w=t.west(a,N,S),n=t.north(N,a,b),op=[],red={ink:PANE,rim:.1,hood:'none',rows:5,cols:4}
    const door=(f,c,y)=>{const u=f.c(c);op.push([f.at(u),y,'rect',1.5,2.9,.3,'door'],[f.at(u),y+3,'rect',1.5,1.15,.3,'pane']);loose(DOOR,PLAIN,()=>{t.slab(f,[[u-.74,y],[u-.03,y],[u-.03,y+2.88],[u-.74,y+2.88]],-.2,-.29);t.slab(f,[[u+.03,y],[u+.74,y],[u+.74,y+2.88],[u+.03,y+2.88]],-.2,-.29);block(f,u-.75,u+.75,y+2.88,y+3.02,-.1,-.3);block(f,u-.04,u+.04,y+3,y+4.15,-.18,-.28)})}
    const bayAt=(f,c,isDoor,arms)=>{const u=f.c(c);if(isDoor)door(f,c,.25);else op.push(...t.win(f,c,1.1,1.5,3.2,red));op.push(...t.win(f,c,5.9,1.5,2.6,red));for(const q of [-1,1]){t.teeth(f,u+q*.9,q,.9,5.2,{w:.75,h:.5,out:.07});t.teeth(f,u+q*.9,q,5.6,8.7,{w:.75,h:.5,out:.07})}loose(STONE,PLAIN,()=>{for(const y of [4.35,8.55])t.slab(f,[[u-.22,y],[u+.22,y],[u+.34,y+.75],[u-.34,y+.75]],.2,0);block(f,u-1.2,u+1.2,5.55,5.78,.16)});x.moon(f,c,E-.1,2.9,arms?1.9:1.5);if(arms)loose(SHADE,PLAIN,()=>{for(const [d,y,r] of [[-.5,9.6,.3],[.5,9.6,.3],[0,10,.42],[-1.3,9,.35],[1.3,9,.35]])t.slab(f,Array.from({length:9},(_,i)=>[u+d+Math.cos(i/4.5*Math.PI)*r,y+Math.sin(i/4.5*Math.PI)*r]),.3,.1)})}
    for(const [v,d,arms] of [[36,0],[29.2,1],[22.2,0,1],[15.2,1],[8.4,0]])bayAt(e,v,d,arms);bayAt(s,M,1)
    for(const v of [-8,-1,6,13,20,27,34])op.push(...t.win(w,v,5.9,1.1,1.8,{...red,ink:STONE}),...t.win(w,v,1.5,1.1,1.8,{...red,ink:STONE}));for(const u of [-20.4,-15])op.push(...t.win(n,u,5.9,1.2,1.9,{...red,ink:STONE}))
    k.solid(box(a,N,b,S),-1,E,{openings:op});for(const f of [e,s,w,n])t.belt(f,[[E-.35,.35,.26],[5.2,.2,.12],[.8,.18,.1]],0,f===e?S-5.2:f.long);for(const [f,u,d] of [[e,0,1],[s,s.long,-1],[s,0,1],[w,w.long,-1]])t.teeth(f,u,d,.9,8.6,{w:.85,h:.5,out:.08});k.using({ink:MOSS,kind:RUBBLE},()=>k.solid(box(a-.12,S-14,b+.12,S+.12),-1.2,.15))
    t.across(a,N,b,S,E,15.8,{e0:4.6,e1:5,over:.4});loose(STONE,PLAIN,()=>{for(let i=0;i<4;i++){const r=1.3+i*.35;k.solid(box(M-r,S,M+r,S+.4+i*.35),-1,.2-i*.2)}})
  })
}

function keep(k,t,x){
  const {loose,block}=t,a=13.9,b=22.6,N=52.3,S=61,Y=8.6,X=.6,E=12.1
  k.using(story(['Tower of the archives','Archivturm'],['The square tower beside the gate, also called tower of Henry IV, has a walk on brackets and holes for guns. Most of the defences date from the Wars of Religion in the late 16th century.','Der viereckige Turm neben dem Tor, auch Turm Heinrichs IV. genannt, hat einen Wehrgang auf Konsolen und Löcher für Geschütze. Die meisten Wehrbauten stammen aus den Religionskriegen im späten 16. Jahrhundert.']),()=>{
    const F=[t.south(S,a,b),t.east(b,N,S),t.north(N,a,b),t.west(a,N,S)],G=[t.south(S+X,a-X,b+X),t.east(b+X,N-X,S+X),t.north(N-X,a-X,b+X),t.west(a-X,N-X,S+X)],op=[],up=[]
    op.push(...t.win(F[0],17.2,4.9,.85,2.1,lit({cols:2})),...t.win(F[1],56.6,4.9,.85,2.1,lit({cols:2})),...t.win(F[2],19,4.9,.85,2.1,lit({cols:2})),[F[2].at(F[2].c(19)),.1,'rect',1.1,2.2,.35,'door']);for(const [f,c] of [[F[0],18.7],[F[1],58.4],[F[3],59]]){op.push([f.at(f.c(c)),2.2,'ring',.5,.9,.4,'dark']);loose(STONE,PLAIN,()=>t.m.arch(f,f.c(c),2.65,2.65,.36,.2,.06,10,0,360))}
    for(const f of G)for(const s of [.27,.75]){const u=f.long*s;up.push(...t.win(free(f),u,10.5,.7,1.1,thin({rim:.1})));loose(STONE,PLAIN,()=>{t.m.arch(f,u,9.75,9.75,.26,.14,.06,10,0,360)});loose(DARK,PLAIN,()=>t.slab(f,Array.from({length:10},(_,i)=>[u+Math.cos(i/5*Math.PI)*.24,9.75+Math.sin(i/5*Math.PI)*.2]),.02,0))}
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a,N,b,S),-2,Y,{openings:op}));k.solid(box(a-X,N-X,b+X,S+X),Y,E,{openings:up});k.using({ink:STONE},()=>k.corbels(box(a,N,b,S),Y-.95,{out:X,high:.95,wide:.3,every:.68}));for(const f of F)for(const [u,d] of [[0,1],[f.long,-1]])t.teeth(f,u,d,-.5,Y-1,{w:.85,h:.5});for(const f of G)t.belt(f,[[E-.3,.3,.2],[Y,.18,.08],[10.25,.14,.06]])
    const u=(a+b)/2,v=(N+S)/2;t.along(a-X,N-X,b+X,S+X,E,20.6,{e0:3.7,e1:3.7,over:.35});for(const e of [-1.25,1.25]){const [X_,Z_]=P(u+e,v);t.point(X_,Z_,20.5,1.3)}t.flue(18.8,59,1.5,.9,13,19.9,{ink:'#a08a78',kind:BRICK})
    // The stair turret at its corner to the court.
    const c=11,d=14.6,n0=51,s0=55,f=[t.south(s0,c,d),t.west(c,n0,s0),t.north(n0,c,d),t.east(d,n0,s0)];k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(c,n0,d,s0),-1,13.6,{openings:[...f.flatMap(q=>t.win(free(q),q.long/2,12.3,.45,.7,thin({rim:.1}))),[f[2].at(1.8),.1,'rect',.9,2,.3,'door'],[f[1].at(2),6.5,'rect',.3,1,.4,'dark']]}));for(const q of f){t.belt(q,[[13.35,.25,.16]]);for(const [w,e] of [[0,1],[q.long,-1]])t.teeth(q,w,e,0,13.2,{w:.5,h:.45})}t.along(c,n0,d,s0,13.6,18.2,{e0:1.35,e1:1.35,over:.35})
  })
}

function gate(k,t,x){
  const {loose,block}=t,{wall}=x,g=t.south(56.4,1.2,11.2),y0=-.55
  k.using(story(['Gate and bridge','Tor und Brücke'],['A wide arch for coaches and a small door under a pediment lead into the court. The bridge over the moat dates from the 19th century.','Ein breiter Bogen für Kutschen und eine kleine Tür unter einem Dreiecksgiebel führen in den Hof. Die Brücke über den Graben stammt aus dem 19. Jahrhundert.']),()=>{
    const op=[[g.at(g.c(3.6)),y0+.02,'round',2.5,3.5,.5,'door'],[g.at(g.c(6.5)),y0+.02,'round',1.2,2.4,.5,'door']];k.solid(box(1.2,55.4,11.2,56.4),-3,4.3,{openings:op});const h=t.north(55.4,1.2,11.2)
    loose(DOOR,PLAIN,()=>{for(const [c,w,q] of [[3.6,2.5,3.5],[6.5,1.2,2.4]])for(const [f,o] of [[g,-.38]])t.slab(f,[[f.c(c)-w/2,y0],[f.c(c)+w/2,y0],...t.arcs(f.c(c),y0+q-w/2,w,w/2,10)],o,o-.1);for(const [c,w,q] of [[3.6,2.5,3.4],[6.5,1.2,2.4]])t.slab(h,[[h.c(c)-w/2,-.4],[h.c(c)+w/2,-.4],...t.arcs(h.c(c),y0+q-w/2,w,w/2,10)],.03,-.02)})
    loose(STONE,PLAIN,()=>{const c=g.c(3.6),e=g.c(6.5);t.m.arch(g,c,y0,y0+2.25,1.27,.34,.1,14);for(const q of [-1.85,1.85])block(g,c+q-.2,c+q+.2,y0,3.6,.2);block(g,c-2.2,c+2.2,3.5,3.8,.28);for(const q of [-.95,.95])block(g,e+q-.16,e+q+.16,y0,2.6,.18);block(g,e-1.3,e+1.3,2.6,2.9,.26);t.slab(g,[[e-1.35,2.9],[e+1.35,2.9],[e,3.75]],.26,0);t.m.arch(g,e,y0,y0+1.8,.62,.2,.1,10);for(let i=0;i<14;i++)block(g,.2+i*.7,.55+i*.7,4.3,4.65,.02,-.95)})
    wall([[-31,55.6],[1.2,55.6]],-2,3.9,1.1);k.using({ink:MOSS,kind:RUBBLE},()=>k.solid(box(-31,56,1.4,66),-4,2.7,{top:['#7d7263',EARTH]}));wall([[1,57],[1,66],[-31,66]],-4,3.3,.9)
    wall([[7.4,58],[7.4,66.6],[11,66.6],[11,58],[7.4,58]],-3.5,3.9,.75);wall([[22.8,57.2],[28.2,57.6]],-1.5,2.2,.8);wall([[28.2,55.4],[28.2,60],[33,60.8],[33,56],[28.2,55.4]],-2,3,.7)
    k.using({ink:MOSS,kind:RUBBLE},()=>{k.solid(box(2,65,6.6,80),-4,y0-.02)});loose(SAND,CLOTH,()=>k.lid(box(1.6,56.4,7.2,80),y0+.03));wall([[2.1,66],[2.1,80]],-1,.25,.4);wall([[6.5,66],[6.5,80]],-1,.25,.4);wall([[11,66.6],[20,67.6],[33,72]],-3,-.2,.8)
  })
  k.using(story(['Court wall','Hofmauer'],['A rubble wall closes the court on the south-east.','Eine Bruchsteinmauer schließt den Hof im Südosten.']),()=>{wall([[39,3],[37.8,16],[35.4,28],[32,42],[28.6,55.4]],-1,3.2,.75);loose(HEDGE,LEAVES,()=>k.solid(box(30.5,12,37.6,13.4),-.5,3))})
}

function sheds(k,t,x){
  k.using(story(['Outbuildings','Nebenbauten'],['Low modern and older outbuildings stand around the castle. Since 1984 one of them has been a greenhouse for living butterflies.','Niedrige neuere und ältere Nebenbauten stehen um das Schloss. Eines davon ist seit 1984 ein Gewächshaus für lebende Schmetterlinge.']),()=>{
    const RED='#a9654c',o={ink:'#cbbda3',kind:RUBBLE};k.using(o,()=>{k.solid(box(-25.6,-22,-17.8,-12.6),-1,2.7);k.solid(box(-17.8,-21.6,-6.6,-12.6),-1,2.6);k.solid(box(42.4,-21.6,49.6,-12.4),-1,2.8);k.solid(box(40.6,26.2,46.4,49.6),-1,2.3)})
    t.along(-25.6,-22,-17.8,-12.6,2.7,4.4,{ink:RED,kind:TILES,e0:3,e1:0});t.along(-17.8,-21.6,-6.6,-12.6,2.6,3.6,{e1:2});t.across(42.4,-21.6,49.6,-12.4,2.8,4,{e0:2});t.loose('#8f9ea3',GLASS,()=>{const R=[at(43.5,3.7,26),at(43.5,3.7,49.8)];for(const s of [40.4,46.6]){const q=[at(s,2.25,26),at(s,2.25,49.8),R[1],R[0]];t.o.up(...q)}});for(const f of [t.north(26.2,40.6,46.4),t.south(49.6,40.6,46.4)])k.using(o,()=>t.end(f,2.3,3.65,.2))
    k.using(o,()=>k.solid(box(36.4,31,38,45),-1,1.9));x.lean(at(38.3,1.9,45.2),at(38.3,1.9,30.8),at(35,3.1,30.8),at(32,3.1,45.2),RED,TILES)
    k.using({ink:HEDGE,kind:LEAVES},()=>{k.solid(box(-31,38.6,-24.4,41),-1,1.9);k.solid(box(48.6,12,50.4,46),-1,1.6)})
  })
}

function garden(k,t){
  const {loose}=t,Y=.75,low=(q)=>loose(HEDGE,LEAVES,()=>k.solid(q,Y-.7,Y+.55))
  k.using(story(['Garden parterres','Gartenparterres'],['Two lawns behind the house carry lilies of clipped box in great rings. The gardens were restored in 1969.','Zwei Rasenflächen hinter dem Haus tragen Lilien aus geschnittenem Buchs in großen Ringen. Die Gärten wurden 1969 wiederhergestellt.']),()=>{
    for(const [a,b,v] of [[-76,-34.6,-53.6],[-118,-79.6,-97.6]]){
      low(box(4,a,36,a+.8));low(box(4,b-.8,36,b));low(box(4,a+.8,4.8,b-.8));low(box(35.2,a+.8,36,b-.8));const [x,z]=P(20,v),o=round(x,z,8.4,40),i=round(x,z,7.5,40);loose(HEDGE,LEAVES,()=>{k.solid(o,Y-.7,Y+.5,{holes:[i]})});loose('#a78b7c',CLOTH,()=>k.lid(i,Y+.06))
      // The lily: a middle leaf, two that curl outwards, and a clasp.
      const line=(pts,w=.5)=>loose(HEDGE,LEAVES,()=>{for(let j=0;j<pts.length-1;j++){const A=at(20+pts[j][0],Y+.2,v+pts[j][1]),B=at(20+pts[j+1][0],Y+.2,v+pts[j+1][1]);k.beam(A,B,w,.5)}});line([[0,-6.6],[1.4,-4],[1.3,-1.8],[.5,1],[0,.9],[-.5,1],[-1.3,-1.8],[-1.4,-4],[0,-6.6]]);for(const s of [-1,1]){line([[s*.8,1],[s*2,-1.6],[s*3.6,-3.4],[s*5.2,-3],[s*5.8,-1.2],[s*4.8,.2],[s*3.8,-.4]]);line([[s*.7,2],[s*1.6,3.8],[s*3,4.8],[s*3.8,3.8]])}line([[-2.4,1.5],[2.4,1.5]],.8);line([[0,2],[0,6]])
    }
    loose(HEDGE,LEAVES,()=>{for(const u of [-9.4,-4,3.6,12.8,22.6,31.2,38.6]){const [x,z]=P(u,-9.9);if(u>30){k.cone(x,z,.6,.8,.6,1.6,9);k.cone(x,z,.8,.2,1.6,2.7,9)}}for(const [u,v] of [[-1.6,3],[5.4,3],[12.6,3],[-9.6,18.6],[-9.6,11.8],[-9.6,25.6]]){const [x,z]=P(u,v);k.cone(x,z,.5,.75,.9,1.6,8);k.cone(x,z,.75,.1,1.6,3,8)}});loose('#6b4c38',BRICK,()=>{for(const [u,v] of [[-1.6,3],[5.4,3],[12.6,3],[-9.6,18.6],[-9.6,11.8],[-9.6,25.6]]){const [x,z]=P(u,v);k.cone(x,z,.5,.55,-.1,.95,8)}})
  })
}

export const castle=surveyed({
  id:'goulaine',name:['Château de Goulaine','Schloss Goulaine'],place:['Haute-Goulaine, France','Haute-Goulaine, Frankreich'],spot:[-1.4028,47.2044],zero:10.5,survey:200,office:'fr',park:150,reach:230,woods:[60,0.05],themes:[['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,POND,ring([[1,-120],[39,-120],[39,-31],[52,-22],[52,20],[40,58],[34,66],[-32,68],[-32,42],[-27,38],[-27,-24],[1,-30]]),ring([[-8,64],[20,64],[20,104],[-8,104]])])(x,z),
  level:[[ring([[-31,56],[1,56],[1,65.4],[-31,65.4]]),1.5]],
  look:{loose:true,wall:['#d5cab4',6],trim:'#e2d8c4',windows:{wide:0.95,high:1.3,every:5,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and most heights come from the laser survey of the French mapping agency. The court front with its two stair towers, the stable wing, the garden front, the tower at the gate and the gate are drawn by hand after photographs, to about half a metre. The laser did not catch the gate wall, so its height follows a photograph. Estimated are the outer side of the stable wing, the sides of the east wing and the outbuildings. The rich carvings of the dormers are only hinted at. The rooms are not shown.','Gelände, Umrisse und die meisten Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Hofseite mit ihren zwei Treppentürmen, der Marstall, die Gartenseite, der Turm am Tor und das Tor sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Tormauer hat der Laser nicht erfasst, ihre Höhe folgt einer Fotografie. Geschätzt sind die Außenseite des Marstalls, die Seiten des Ostflügels und die Nebenbauten. Der reiche Schmuck der Gauben ist nur angedeutet. Die Räume fehlen.'],
  stages:[[2026,['Today','Heute'],['The great house, stables and chapel wing around the court, with the tower at the gate and the gardens.','Großes Haus, Marstall und Kapellenflügel um den Hof, mit dem Turm am Tor und den Gärten.']]],
  table:[...P(10,30),53,bear(186)],mini:{view:[at(6,6,22),bear(172),26,140],foot:-4},home:[at(3,8,6),bear(190),15,64],cover:[at(0,9.5,4),bear(172),6,46],
  sights:[[['Court front','Hofseite'],at(5,9,1),bear(178),5,42],[['Tower of the three A','Turm der drei A'],at(-8,12,4),bear(138),8,26],[['Stable wing','Marstall'],at(-12,6,24),bear(112),6,38],[['Garden front','Gartenseite'],at(10,8,-8),bear(4),6,50],[['Tower at the gate','Turm am Tor'],at(15,8,58),bear(196),8,38],[['Lilies in the garden','Lilien im Garten'],at(20,2,-50),bear(20),34,62],[['From above','Von oben'],at(8,2,18),bear(190),42,120]],
  story:[['The Goulaine family has lived here since at least the 12th century. Christophe II built the present house from about 1500 to 1510.','Die Familie Goulaine lebt hier seit mindestens dem 12. Jahrhundert. Christophe II. baute das heutige Haus von etwa 1500 bis 1510.'],
    ['In the 17th century the stables were added, the chapel was rebuilt and the rooms were richly decorated. The estate became a marquisate in 1610.','Im 17. Jahrhundert kam der Marstall hinzu, die Kapelle wurde neu gebaut und die Räume wurden reich geschmückt. 1610 wurde der Besitz zur Markgrafschaft erhoben.'],
    ['It was sold to a merchant of Nantes in 1791 and came back to the family in 1857. Visitors have been let in since 1981.','1791 wurde es an einen Kaufmann aus Nantes verkauft und kam 1857 an die Familie zurück. Seit 1981 ist es für Besucher geöffnet.']],
  sources:[['Pays du Vignoble Nantais: Château de Goulaine','https://www.vignoble-nantais.eu/fileadmin/SCOT/06_PAH/06_LaDocumentation/LVC_Goulaine.pdf'],['Le Voyage à Nantes: Goulaine Castle','https://www.levoyageanantes.fr/en/places/goulaine-castle/']]
})
