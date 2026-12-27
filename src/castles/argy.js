import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {clearOf,round,turned} from './valois.js'
import {logis} from './logis.js'
import {arc,ASHLAR,BRICK,IRON,LEAVES,PLAIN,PLASTER,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the keep along the arcades to the round
// tower, v from the arcades across the court to the long house. The zero lies 120 m above the sea; the court is 1 m higher.
const D=turned(-2,-3,60),{P,F,box,ring,bear}=D,at=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}
// The long house stands a little askew and has a plan of its own.
const HD=turned(...P(-4,13.4),52.9)
const WALL='#dcd2bd',STONE='#e4dcc9',SHADE='#c9bfa9',PANE='#c9c9c4',SLATES='#666a6c',LEAD='#80868b',PINK='#d9c9b8',BLIND='#8d8f98',DARK='#33312f',IVY='#55703d',OAK='#5c4b3b'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-34,-2],[8,-34],[24,-8],[20,8],[-8,30],[-20,22]]]
const story=(name,text)=>({item:{name,text}}),inks={wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES,lead:LEAD,brick:'#c9c0b4'}

function more(k,ground,p,data){
  pave(data,ring([[-28,-4],[-10,-4],[-10,-8],[7,-8],[7,6],[-20,10],[-24,24],[8,28],[14,19],[22,19],[24,32],[-26,32],[-34,10]]))
  k.using({ink:WALL,kind:ASHLAR},()=>{const t=logis(k,D,inks),h=logis(k,HD,inks);keep(k,t);arcades(k,t);north(k,t);long(k,h);corners(k,t)})
}
const low={hood:'none',rim:.14}
/** A crown on brackets before a flat wall. */
function crown(k,t,f,y,out,{every=.95,deep=1.3}={}){
  const n=Math.round(f.long/every);t.loose(STONE,ASHLAR,()=>{for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;for(let j=0;j<3;j++)t.block(f,u-.17,u+.17,y+deep*j/3,y+deep*(j+1)/3,out*(j+1)/3)}})
  t.loose(SHADE,PLAIN,()=>{for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;t.slab(f,[[u-.16,y+deep+.25],[u+.16,y+deep+.25],[u+.16,y+deep+.65],[u,y+deep+.85],[u-.16,y+deep+.65]],out+.05,out-.05)}})
}
/** A round turret that hangs at a corner on rings of stone. */
function hang(k,t,u,v,r,y,top,tip){
  const [x,z]=P(u,v);k.solid(round(x,z,r,24),y,top);k.using({ink:STONE,kind:PLAIN},()=>{for(const [i,q] of [.35,.6,.8,.95,1.08].entries())k.cone(x,z,r*(q-.2),r*q,y-1.5+i*.31,y-1.19+i*.31,24);k.cone(x,z,r+.03,r+.16,top-.28,top,24)});t.o.bell(x,z,[[r+.22,top-.03],[r*.62,top+(tip-top)*.35],[0,tip]],{n:24});t.point(x,z,tip-.1,.9)
}

function keep(k,t){
  const {loose,block}=t,a=-24,b=-10.6,N=-16,S=-4.6,Y=19.7,E=21.5,X=.45,W=t.west(a,N,S),s=t.south(S,a,b),n=t.north(N,a,b),e=t.east(b,N,S)
  k.using(story(['Keep','Wohnturm'],['The west tower is the keep of the castle, with brackets for a walk around its top. The old drawbridge here was the main way into the great court; it was walled up later.','Der Westturm ist der Wohnturm der Burg, mit Konsolen für einen Wehrgang rund um seine Krone. Die alte Zugbrücke hier war der Hauptweg in den großen Hof; später wurde sie zugemauert.']),()=>{
    const op=[],o={...low,round:true,cols:4,rows:5}
    for(const [y,h] of [[8.6,2.1],[12.7,1.9],[16.1,1.8]])op.push(...t.win(W,-11.7,y,1.35,h,o));for(const [v,y,q,h] of [[-12.7,.75,2.4,3.1]])op.push([W.at(W.c(v)),y,'segment',q,h,.6,'door']);op.push([W.at(W.c(-9.6)),.75,'rect',.85,2.1,.5,'dark'])
    op.push(...t.win(s,-18.6,16.4,1.1,1.8,{...low,cross:1}),...t.win(s,-20.2,12.8,.6,1.2,low))
    for(const [u,y] of [[-19.6,12.6],[-19.6,16.3],[-14.8,8.6],[-14.8,14]])op.push(...t.win(n,u,y,1.1,1.7,low));for(const y of [12.8,16.3])op.push(...t.win(e,-10.6,y,1.1,1.7,low))
    k.solid(box(a,N,b,S),-1,Y,{openings:op});k.solid(box(a-.05,N-.05,b+.05,S+.05),-1,.7,{out:.35})
    const q=box(a-X,N-X,b+X,S+X),up=[[t.west(a-X,N,S),[-14.2,-11.6,-9,-6.4]],[t.south(S+X,a,b),[-21.6,-18.6,-15.6]],[t.north(N-X,a,b),[-20,-17,-14]],[t.east(b+X,N,S),[-13,-10,-7.4]]],holes=[]
    for(const [f,l] of up)l.forEach((c,i)=>holes.push([f.at(f.c(c)),20.4,'rect',i%2?.3:.6,.75,.35,'dark']));k.solid(q,Y,E,{openings:holes});for(const [f] of up){t.belt(f,[[Y,.16,.08],[E-.3,.3,.18]])}
    for(const f of [W,s,n,e])crown(k,t,f,18.3,X)
    // Slots for the beams of the drawbridge.
    loose(DARK,PLAIN,()=>{for(const [v,y0,y1] of [[-13.7,5.5,9.3],[-10.4,5.5,9.5],[-9,5.7,9.4]])block(W,W.c(v)-.13,W.c(v)+.13,y0,y1,.03);for(const [v,y] of [[-7.6,14],[-7.6,10.4]])block(W,W.c(v)-.06,W.c(v)+.06,y,y+1,.03)});loose(STONE,PLAIN,()=>block(W,W.c(-13.9),W.c(-10.2),4.4,4.6,.14))
    // Steps before the door, a thicker piece of wall towards the court.
    k.using({ink:SHADE},()=>{for(let i=0;i<4;i++)k.solid(box(a-2.7+i*.45,-14.6+i*.2,a+.2,-8.2-i*.25),-.6,.2+i*.18)});const g=t.south(S+.7,a+1.2,-19);k.solid(box(a+1.2,S-.2,-19,S+.7),-1,14.2,{openings:[...t.win(g,-20.4,11.6,.5,1.1,low)]});k.using({ink:SHADE},()=>{k.solid(box(a+1.1,S-.2,-18.9,S+.85),10.7,10.95);k.solid(box(a+1.1,S-.2,-18.9,S+.8),14.2,14.4)})
    loose('#cbb795',PLASTER,()=>{block(s,5.4,11,2.4,6,.02);block(s,5.2,10.8,7,12,.02)})
    for(const [u,v] of [[a+.3,N+.3],[a+.3,S-.3]])hang(k,t,u,v,1.45,11.6,E+.15,E+4.2);hang(k,t,b-.3,N+.3,1.2,14,E+.15,E+4)
    // Stair turret with eight sides at the corner of the court.
    const [x,z]=P(-10,-4.7),sl=[];for(const [i,y] of [4,8.5,13,17].entries()){const f=side(x,z,1.9,bear(i%2?135:180),1.2);sl.push([f.at(.6),y,'rect',.35,1,.35,'dark'])}k.solid(arc(x,z,2.1,bear(22.5),bear(22.5)+360,8),-1,20.2,{openings:sl});k.using({ink:STONE,kind:PLAIN},()=>k.cone(x,z,2.12,2.3,19.95,20.25,16));t.o.bell(x,z,[[2.35,20.2],[0,25.8]],{n:8});t.point(x,z,25.6,1)
    t.along(a+.4,N+.4,b-.4,S-.4,E-.1,32.6,{e0:5,e1:5,over:.2});for(const u of [a+5.4,b-5.4]){const [c,d]=P(u,(N+S)/2);t.point(c,d,32.6,1.2)}
  })
}

/** One range of arcades: n bays on the face f from u0 on, w wide each. The wall stands on columns; above it open arches or a closed floor. */
function bays(k,t,f,n,w,{open}){
  const {loose,block}=t,y0=1.35,sp=3.15,r=w/2-.16,edge=[[0,sp]],holes=[],L=n*w,T=8.15,c=i=>(i+.5)*w
  for(let i=0;i<n;i++)for(let j=0;j<=12;j++){const a=Math.PI*(1-j/12);edge.push([c(i)+Math.cos(a)*r,sp+Math.sin(a)*r])}
  edge.push([L,sp],[L,T],[0,T])
  if(open)for(let i=0;i<n;i++){const q=w/2-.17,h=[[c(i)-q,6],[c(i)+q,6]];for(let j=0;j<=8;j++){const a=Math.PI*(j/8);h.push([c(i)+Math.cos(a)*q,7.05+Math.sin(a)*.85])}holes.push(h)}
  k.using({ink:WALL,kind:ASHLAR},()=>k.plate(f.frame(0,-.24),edge,holes,.48))
  for(let i=0;i<=n;i++){const [x,z]=f.at(i*w,-.24);k.using({ink:STONE,kind:PLAIN},()=>{k.cone(x,z,.36,.3,y0-.4,y0+.25,8);k.cone(x,z,.3,.18,y0+.25,y0+.42,12);k.cone(x,z,.18,.18,y0+.4,sp-.2,10);k.cone(x,z,.18,.3,sp-.2,sp+.02,8)});if(i%2===0)loose(STONE,PLAIN,()=>{for(let s=0;s<3;s++){let l;for(let j=0;j<=5;j++){const a=s*2.094+j*.55,p=[x+Math.sin(a)*.19,y0+.45+j*(sp-y0-.7)/5,z-Math.cos(a)*.19];if(l)k.beam(l,p,.08);l=p}}})}
  // Pointed hoods over the arches, thin shafts between them, monograms in rows.
  const at=(u,y)=>t.spot(f,u,.05,y)
  loose(STONE,PLAIN,()=>{
    for(let i=0;i<n;i++){t.m.arch(f,c(i),sp,sp,r,.13,.1,10);for(const q of [-1,1]){const l=[[r*.72,sp+r*.72],[r*.4,sp+r*1.08],[r*.14,sp+r*1.3],[0,sp+r*1.62]].map(([a,b])=>at(c(i)+q*a,b));for(let j=0;j<3;j++)k.beam(l[j],l[j+1],.13);block(f,c(i)+q*.24-.12,c(i)+q*.24+.12,sp+r*1.62,sp+r*1.62+.12,.14)}block(f,c(i)-.07,c(i)+.07,sp+r*1.55,sp+r*1.62+.32,.16)}
    for(let i=0;i<=n;i++){const u=Math.min(L-.05,Math.max(.05,i*w));block(f,u-.05,u+.05,sp+.1,5.5,.12);block(f,u-.1,u+.1,5.05,5.15,.17)}
    block(f,0,L,5.62,5.8,.13);block(f,0,L,T-.2,T,.14)
    const mark=(u,y)=>{block(f,u-.1,u-.05,y,y+.2,.035);block(f,u+.05,u+.1,y,y+.2,.035);block(f,u-.1,u+.1,y+.08,y+.12,.035)}
    for(let i=0;i<n;i++)for(const q of [-.72,.72])for(const y of [4.75,5.15])mark(c(i)+q,y+(open?0:.03));if(!open)for(let u=.35;u<L;u+=.62)for(const y of [6.15,6.65,7.15,7.6])if(Math.abs(u-L/2)>1.05)mark(u+(y*10%2>1?.2:0),y)
  })
}

function arcades(k,t){
  const {loose,block}=t,V=-8.8,U=7.4,N=-13.7
  k.using(story(['Arcades','Arkaden'],['The gallery building between the keep and the north tower dates from the time of King Louis XII and is richly carved. Vaults cover the lower walks. Monograms, initials, lilies and ermine tails decorate the walls of the court.','Der Galeriebau zwischen Wohnturm und Nordturm stammt aus der Zeit König Ludwigs XII. und ist reich verziert. Gewölbe decken die unteren Gänge. Monogramme, Initialen, Lilien und Hermelinschwänze schmücken die Wände des Hofs.']),()=>{
    const s=t.south(V,-10.6,U),w=t.west(U,V,3.4),W=(U+10.6)/7,Q=(3.4-V)/5
    bays(k,t,s,7,W,{open:true});bays(k,t,w,5,Q,{open:false})
    // Floors, back walls and the ceiling between the two storeys.
    k.using({ink:SHADE},()=>{k.solid(ring([[-10.6,N],[11,N],[11,V+.5],[-10.6,V+.5]]),-.6,1.35);k.solid(ring([[U-.5,V],[13,V],[13,3.5],[U-.5,3.5]]),-.6,1.35);k.solid(ring([[U-.9,V+.9],[U-.4,V+.9],[U-.4,3.5],[U-.9,3.5]]),-.6,1.15);k.solid(ring([[-10,V+.4],[U-.4,V+.4],[U-.4,V+.9],[-10,V+.9]]),-.6,1.15)})
    k.using({ink:'#d6c3a2',kind:PLASTER},()=>{const n=t.north(N,-10.6,11),op=[];for(const u of [-7,-1.5,4])op.push(...t.win(n,u,3,.8,1.5,low));k.solid(box(-10.6,N,11,N+.6),-1,7.6,{openings:op});k.solid(box(-10.6,N+.4,U+.1,V-.4),5.5,5.9);k.solid(box(U+.4,V-.4,12.6,3.4),5.5,5.9)})
    loose(STONE,PLAIN,()=>{for(let i=0;i<=7;i++){const u=-10.6+i*W,y=c=>3.9+Math.sin(c*Math.PI)*1.45;for(let j=0;j<6;j++)k.beam(at(u,y(j/6),V-.3-(4*j/6)),at(u,y((j+1)/6),V-.3-(4*(j+1)/6)),.16);for(const [a,b] of i<7?[[0,1],[1,0]]:[])for(let j=0;j<6;j++)k.beam(at(u+W*(a+(b-a)*j/6),y(j/6),V-.3-(4*j/6)),at(u+W*(a+(b-a)*(j+1)/6),y((j+1)/6),V-.3-(4*(j+1)/6)),.12)}})
    const back=t.south(N+.62,-10.6,U);loose(OAK,WOOD,()=>{block(back,1.5,2.5,1.35,3.4,.04);block(back,13,14,1.35,3.4,.04)})
    // The east range: rooms above the walk, closed towards the outside.
    const e=t.east(13,-8.4,8.2),op=[],c=t.west(U,3.4,8);for(const v of [-5,-.6,4.6])op.push(...t.win(e,v,6.1,.95,1.4,low),...t.win(e,v,2.4,1,1.5,low));op.push([e.at(e.c(-2.9)),.1,'round',1.6,2.6,.5,'door'])
    k.solid(box(10.6,-8.4,13,3.4),-1,7.6,{openings:op});k.solid(box(U,3.4,13,8.4),-1,8.15,{openings:t.win(c,5.7,6,1,1.5,{...low,round:true})});k.using({ink:WALL},()=>k.solid(box(U+.3,V,10.8,3.4),5.9,8.1));t.belt(c,[[5.62,.18,.13],[7.95,.2,.14]])
    // Dormer with gable, monogram, two beasts and a cross.
    const v=(V+3.4)/2,g=w.part(w.c(v)-.95,w.c(v)+.95,.16);k.solid([g.at(0),g.at(1.9),g.at(1.9,-2.4),g.at(0,-2.4)],5.8,8.35,{openings:t.win(g,.95,5.95,1.25,2.1,{...low,cross:1,rows:4,deep:.12})});loose(STONE,PLAIN,()=>{t.slab(g,[[.05,8.35],[1.85,8.35],[1.75,9.1],[.95,11],[.15,9.1]],.02,-.3);block(g,-.1,2,8.25,8.45,.16);for(const q of [-1,1]){k.beam(t.spot(g,.95+q*.85,-.1,9),t.spot(g,.95,-.1,11.1),.34,.16);const [x,z]=g.at(.95+q*1,-.1);k.cone(x,z,.16,.13,8.45,9.2,6);k.cone(x,z,.14,.05,9.2,9.65,6);for(let i=1;i<4;i++)block(g,.95+q*(.85-i*.2)-.1+q*.12,.95+q*(.85-i*.2)+.1+q*.12,9+i*.5,9.18+i*.5,.1)}block(g,.87,1.03,11,12.1,.05,-.2);block(g,.62,1.28,11.5,11.68,.05,-.2)});loose(SHADE,PLAIN,()=>{for(const q of [-.3,.12])block(g,.95+q,.95+q+.1,8.8,9.5,.07);block(g,.65,1.17,9.1,9.2,.07);t.slab(g,[[.85,9.7],[1.05,9.7],[1.1,10.2],[.95,10.5],[.8,10.2]],.07,0)})
    t.hip([g.at(0,-.2),g.at(0,-2.8),g.at(1.9,-2.8),g.at(1.9,-.2)],g.at(.95,-.2),g.at(.95,-2.8),8.4,10.3,{over:.05,gables:[1,1]})
    // Roofs: the two ridges meet before the stair turret.
    t.along(-10.8,N,11.5,V,8.1,11.2,{over:.3,mid:-11.25,gables:[0,1]});t.across(U,-11,13,8.8,8.1,10.7,{over:.3});t.flue(12,-3,.8,1.7,8.6,12)
  })
}

/** A roof between a round foot and a short ridge along v. */
function cape(k,t,x,z,list,half){
  const n=56,c=(i,r,y,l)=>{const a=i/n*Math.PI*2,p=[Math.sin(a)*r,-Math.cos(a)*r],d=D.turn/57.2958+Math.PI/2,q=[Math.sin(d),-Math.cos(d)],s=Math.max(-1,Math.min(1,(p[0]*q[0]+p[1]*q[1])/r*1.6))*half*l;return [x+p[0]+q[0]*s,y,z+p[1]+q[1]*s]}
  k.using({ink:SLATES,kind:SLATE},()=>{for(let j=0;j<list.length-1;j++)for(let i=0;i<n;i++){const [a,b]=[list[j],list[j+1]],[p,q,r,s]=[c(i,...a),c(i+1,...a),c(i+1,...b),c(i,...b)];t.o.up(p,q,r);t.o.up(p,r,s)}})
}
function north(k,t){
  const {loose}=t,u=16.7,v=-14.2,r=5.75,R=6.3,[x,z]=P(u,v)
  k.using(story(['North tower','Nordturm'],['The biggest of the round towers. Its roof ends in a short ridge, and a stair turret with a pointed roof of its own leans on it towards the court.','Der größte der Rundtürme. Sein Dach endet in einem kurzen First, und zum Hof lehnt sich ein Treppenturm mit eigenem spitzem Dach an.']),()=>{
    t.tower(u,v,r,-1,14.9,[[20,9.4,1.2,1.9,{...low,shut:BLIND}],[20,3.6,1.2,1.9,low],[75,9.4,1.2,1.9,low],[75,3.6,1.2,1.9,low],[330,8,1.1,1.8,low],[130,10,1.1,1.7,low]],{n:48})
    t.tower(u,v,R,14.6,17,[...[10,40,70,100,130,160,190,215,310,340].map(b=>[b,15.4,.55,.8,{slit:1}])],{n:56});k.using({ink:STONE},()=>{k.corbels(round(x,z,r,48),13.3,{out:R-r,high:1.3,wide:.34,every:.95});k.using({kind:PLAIN},()=>{k.cone(x,z,R,R+.1,14.5,14.7,48);k.cone(x,z,R+.03,R+.2,16.75,17.02,48);for(const y of [6.4,12.2])k.cone(x,z,r+.1,r+.02,y,y+.2,48);k.cone(x,z,r+.5,r+.05,-1,1.2,48)})})
    cape(k,t,x,z,[[R+.35,16.95,0],[5.3,18.6,.1],[3.9,21.5,.35],[2,25,.75],[.12,28.2,1]],1.6);loose(LEAD,PLAIN,()=>k.beam(at(u,28.25,v-1.6),at(u,28.25,v+1.6),.26,.2));for(const e of [-1.6,1.6]){const [c,d]=P(u,v+e);t.point(c,d,28.2,1.2)}
    const [a,b]=P(10.9,-9.4);k.solid(arc(a,b,2.25,bear(22.5),bear(22.5)+360,8),-1,17.3);k.using({ink:STONE,kind:PLAIN},()=>k.cone(a,b,2.3,2.45,17,17.32,8));k.using({ink:SLATES,kind:SLATE},()=>{const q=arc(a,b,2.6,bear(22.5),bear(22.5)+360,8).map(([c,d])=>[c,17.25,d]),tip=at(12.6,24.6,-10.9);for(let i=0;i<8;i++)t.o.up(q[i],q[(i+1)%8],tip)});const w=P(12.6,-10.9);t.point(w[0],w[1],24.4,.8)
    t.flue(17.6,-18.4,1.6,1,16.5,25.2,{ink:STONE,kind:ASHLAR})
  })
}

function long(k,t){
  const {loose,block}=t,a=-17.6,b=15,N=-4.65,S=4.65,E=12,s=t.south(S,a,b),n=t.north(N,a,b),w=t.west(a,N,S),e=t.east(b,N,S),US=[-9.6,-6.6,-3.7,-.7,2.3,5.2,8.1]
  k.using(story(['Long house','Langes Haus'],['The long house closes the court on the south. The south gallery of the castle was added in the 18th century.','Das lange Haus schließt den Hof im Süden. Die Südgalerie des Schlosses kam im 18. Jahrhundert hinzu.']),()=>{
    const op=[],o={...low,shut:BLIND,cols:4,rows:4},q={...low,cols:4,rows:4}
    for(const u of US){op.push(...t.win(s,u,7.75,1.15,2.1,{...o,rows:4}));if(u===-.7)op.push(...t.win(s,u,3.3,1.2,2.9,{...low,door:true,rows:5}));else op.push(...t.win(s,u,3.7,1.15,2.4,o));if(u!==-.7)op.push(...t.win(s,u,1.35,.95,1,low))}
    for(const u of [-15.4,-12.2,-9,-5.8,-2.6,.6,3.8,7]){op.push(...t.win(n,u,7.75,1.15,2.1,{...o,shut:u>-9?BLIND:undefined}));if(u===-2.6)op.push(...t.win(n,u,3.3,1.2,2.9,{...low,door:true,rows:5}));else op.push(...t.win(n,u,3.7,1.15,2.4,q));op.push(...(u===-2.6?[]:t.win(n,u,1.35,.95,.9,low)))}
    for(const [y,h] of [[7.75,2.1],[3.7,2.3],[1.2,1.1]])op.push(...t.win(w,-1.2,y,1.3,h,q))
    k.using({ink:PINK,kind:PLASTER},()=>k.solid(HD.box(a,N,b,S),2.9,E,{openings:op.filter(q=>q[1]>3)}));k.solid(HD.box(a,N,b,S),-1,2.9,{openings:op.filter(q=>q[1]<3)})
    for(const f of [s,n,w,e]){t.belt(f,[[2.8,.22,.1],[7.05,.2,.1],[10.35,.18,.1],[11.3,.2,.14],[11.62,.36,.36]]);t.belt(f,[[10.55,.72,.03]],0,f.long,WALL);for(const [u,d] of [[0,1],[f.long,-1]])t.teeth(f,u,d,0,10.2,{w:.6,h:.45})}
    loose(STONE,PLAIN,()=>{const c=s.c(-.7);for(const q of [-1,1])block(s,c+q*.98-.2,c+q*.98+.2,3.3,6.4,.16);block(s,c-1.35,c+1.35,6.4,6.65,.3);t.slab(s,[[c-1.35,6.65],[c+1.35,6.65],[c,7.25]],.25,0)})
    t.along(a,N,b,S,E,14.9,{e0:4.6,over:.45,gables:[1,0]})
    for(const u of [-8,7.6])loose(STONE,PLASTER,()=>{const f=t.east(u+.35,.2,3.2),g=t.west(u-.35,.2,3.2);k.solid(HD.box(u-.35,.1,u+.35,3.1),12.6,15.5);block(f,-.1,f.long+.1,15.4,15.6,.08);block(g,-.1,g.long+.1,15.4,15.6,.08)});loose('#a86a50',PLAIN,()=>{for(const u of [-8,7.6])k.lid(HD.box(u-.4,.05,u+.4,3.15),15.63)})
    // Ivy at the west end.
    loose(IVY,LEAVES,()=>{for(const g of [[[0,0],[2.5,0],[2.4,9.6],[1.3,10.8],[0,9.9]],[[2.5,6.6],[4.3,6.5],[4.4,7.3],[3.4,7.45],[2.5,7.2]],[[2.5,2.5],[4.4,2.5],[4.4,3.4],[2.5,3.4]],[[4.4,0],[6.3,0],[5.9,8.6],[5.2,9.7],[4.45,8.9]]])t.slab(w,g,.13,0)})
    // Two flights of steps on the south, one with a curved foot towards the court.
    k.using({ink:STONE},()=>{const c=-.7;k.solid(HD.box(c-1.5,S,c+1.5,S+2.2),-.6,3.25,{openings:[[t.south(S+2.2,c-1.5,c+1.5).at(1.5),.6,'round',1.2,1.9,.6,'dark']]});for(const q of [-1,1]){const [x,z]=HD.P(c+q*1.5,S+1.2),[X,Z]=HD.P(c+q*6,S+1.2);k.stairs([X,Z,.6],[x,z,3.25],1.7,{solidTo:-.6});const [g,h]=HD.P(c+q*6.7,S+1.4);k.cone(g,h,.75,.75,-.4,1.25,16);k.cone(g,h,.85,.85,1.25,1.4,16)}
      const d=-2.6;k.solid(HD.box(d-1.4,N-1.8,d+1.4,N),-.6,3.25);for(let i=0;i<9;i++){const [x,z]=HD.P(d,N-1.8-(8-i)*.32);k.solid(arc(x,z,1.35+(8-i)*.1,0,360,16),-.2,1+i*.26)}})
    loose('#3b3f42',IRON,()=>{const R=(a,b)=>{k.beam([...a],[...b],.06);for(let i=0;i<=8;i++){const p=a.map((v,j)=>v+(b[j]-v)*i/8);k.beam([p[0],p[1]-.95,p[2]],p,.04)}},Q=(u,y,v)=>{const [x,z]=HD.P(u,v);return [x,y,z]};for(const q of [-1,1]){R(Q(-.7+q*6,1.6,S+2),Q(-.7+q*1.5,4.2,S+2));R(Q(-2.6+q*1.35,4.2,N-.1),Q(-2.6+q*1.35,4.2,N-1.8));R(Q(-2.6+q*1.35,4.2,N-1.8),Q(-2.6+q*1.7,2.2,N-4.2))}R(Q(-2.2,4.2,S+2.1),Q(.8,4.2,S+2.1))})
  })
}

function corners(k,t){
  const {loose}=t,o={...low,shut:BLIND,cols:4,rows:4},one=(u,v,r,R,c,y,top,tip,list,foot)=>{
    const [x,z]=P(u,v);t.tower(u,v,r,-1,c+1.05,list,{n:48,ink:PINK,kind:PLASTER});k.solid(round(x,z,R,48),c+.95,top)
    k.using({ink:STONE},()=>{k.corbels(round(x,z,r,48),c,{out:R-r,high:1,wide:.36,every:.95});k.using({kind:PLAIN},()=>{k.cone(x,z,R+.02,R+.16,top-.25,top+.02,48);k.cone(x,z,r+.45,r+.05,-1,.9,48)})});t.o.bell(x,z,[[R+.35,top-.05],[R*.86,top+(tip-top)*.13],[0,tip]],{n:48});t.point(x,z,tip-.15,1.1)
    loose('#454a4e',IRON,()=>{for(const [b,y0,w] of list.filter(q=>q[4].rail)){const f=side(x,z,r+.35,bear(b),w+.7);k.beam(t.spot(f,0,0,y0+.75),t.spot(f,f.long,0,y0+.75),.06);k.beam(t.spot(f,0,0,y0),t.spot(f,f.long,0,y0),.06);for(let i=0;i<9;i++)k.beam(t.spot(f,f.long*i/8,0,y0),t.spot(f,f.long*i/8,0,y0+.75),.035)}})
  }
  k.using(story(['South-west tower','Südwestturm'],['A plastered round tower under ivy, with brackets right below its roof.','Ein verputzter Rundturm unter Efeu, mit Konsolen gleich unter dem Dach.']),()=>{one(-18.6,19.8,3.35,3.75,12.1,0,13.3,21.6,[[118,7.8,1.05,1.9,{...o,rail:1}],[118,4,1.05,2.1,{...o,rail:1}]])
    loose(IVY,LEAVES,()=>{const [x,z]=P(-18.6,19.8);for(const [b,w,y,h] of [[215,2.2,0,9],[245,2,5,6],[190,1.6,3,8.4],[275,1.8,0,10]]){const f=side(x,z,3.33,bear(b),w);t.slab(f,[[0,y],[w,y+.6],[w*.9,y+h*.8],[w*.5,y+h],[w*.1,y+h*.7]],.16,-.5)}})})
  k.using(story(['South-east tower','Südostturm'],['The round tower beside the lane of trees, with a band of brackets below its upper wall.','Der Rundturm an der Baumreihe, mit einem Kranz von Konsolen unter der oberen Mauer.']),()=>{one(14.2,13,4.75,5.2,12.4,0,15.8,25,[[172,8.2,1.15,1.95,{...o,rail:1}],[172,4,1.15,2.2,o],[95,8.2,1.15,1.95,o],[95,4,1.15,2.2,o]]);t.flue(17.4,11,.9,1.8,15.6,22.6,{ink:STONE,kind:PLASTER})})
}

export const castle=surveyed({
  id:'argy',name:['Château d’Argy','Schloss Argy'],place:['Argy, France','Argy, Frankreich'],spot:[1.436,46.9388],zero:120,survey:200,office:'fr',park:150,reach:230,woods:[60,0.25],themes:[['5',['Gothic','Gotik']]],
  clear:(x,z)=>Math.hypot(x,z)>190||clearOf([...BARE,ring([[-34,-18],[23.5,-22],[21,14],[12,34],[-34,34]]),[[-72,36],[-34,-8],[24,38],[-52,58]]])(x,z),
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:.95,high:1.3,every:7,story:3.4},parts:[]},
  more,
  about:['The ground, the outlines and most heights come from the laser survey of the French mapping agency. The front of the keep, its side to the court, the arcades, the south front of the long house and the west end are drawn by hand after photographs, to about half a metre. The tips of the round roofs are taken from photographs. Estimated are the north and east sides, the court front of the long house and the small carvings, which are only hinted at. The inside is not shown.','Gelände, Umrisse und die meisten Höhen stammen aus der Laservermessung des französischen Kartenamts. Die Front des Wohnturms, seine Hofseite, die Arkaden, die Südfront des langen Hauses und das Westende sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Spitzen der runden Dächer sind aus Fotografien genommen. Geschätzt sind die Nord- und Ostseiten, die Hoffront des langen Hauses und die kleinen Verzierungen, die nur angedeutet sind. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The keep, the arcades and the long house around the court.','Der Wohnturm, die Arkaden und das lange Haus um den Hof.']]],
  mini:{view:[at(-3,9,0),bear(238),24,100],foot:-3},home:[at(-6,10,2),bear(262),13,70],cover:[at(-13,14,2),bear(264),3,49],
  sights:[[['Keep and long house','Wohnturm und langes Haus'],at(-16,11,3),bear(262),3,44],[['Arcades','Arkaden'],at(-1,6,-9),bear(222),7,21],[['Dormer with monogram','Gaube mit Monogramm'],at(7,7,-2.5),bear(262),4,12],[['North tower','Nordturm'],at(12,14,-11),bear(225),10,32],[['South front','Südfront'],at(-2,8,18),bear(188),5,25],[['From above','Von oben'],at(-3,4,0),bear(215),50,95]],
  story:[['The lords of Brillac built the castle in the 15th and 16th centuries on the site of an older manor.','Die Herren von Brillac bauten die Burg im 15. und 16. Jahrhundert an der Stelle eines älteren Herrenhauses.'],
    ['Four unequal towers stand at the corners of the court. The moats around it have been filled.','Vier ungleiche Türme stehen an den Ecken des Hofs. Die Gräben ringsum sind zugeschüttet.'],
    ['Three towers with brackets and the two buildings between them have been protected monuments since 1930.','Drei Türme mit Konsolen und die zwei Bauten zwischen ihnen stehen seit 1930 unter Denkmalschutz.']],
  sources:[['Ministry of Culture: Château d’Argy','https://www.pop.culture.gouv.fr/notice/merimee/PA00097267']]
})
