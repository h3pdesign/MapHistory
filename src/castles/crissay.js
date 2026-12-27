import {surveyed} from './survey.js'
import {face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {chance,ruins} from './ruin.js'
import {ASHLAR,BRICK,CLOTH,EARTH,frame,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. u runs along the main building to the east,
// v to the south. 0 is 82 m above the sea, the level of the yard in the north; the slope in the south falls to -4 and lower.
const D=turned(0,0,79),{P,F,box,ring}=D
const STONE='#cdc2aa',PALE='#d9cfb8',GREY='#aea592',TRIM='#dcd3bf',OLD='#a49b88',DARK='#7c7465',SLATES='#8b8984',BLUE='#626973',LICHEN='#a9a8a2',CREST='#a98a6c',IVY='#54703a',GRASS='#8a9355',BRICKS='#9a5f45'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-17.6,-17],[19.7,-24.2],[26.2,9.2],[-10.7,18.4]],[[-5.9,-40.6],[13.8,-44.4],[18.2,-21.9],[-1.5,-18.1]],[[-42,-27],[-19,-27],[-12,-4],[-12,8],[-40,6]]],OPEN=[...BARE,[[-38,2],[16,8],[34,60],[-38,40]],[[16,-14],[60,-8],[70,40],[16,40]]]
const FOOT=[[20.9,-4],[24.5,-4],[24.5,14],[9,14.5],[9,10.6],[20.9,10]],DITCH=[[-38,-1.4],[-12.6,-2],[-12,13.9],[0,14.2],[0,18],[-16,18],[-16,2],[-38,2.6]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground,props){k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#6b7078'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:CREST}),kit={k,m,o,ground,props,r:ruins(k,ground)};Object.assign(kit,tools(kit))
  main(kit);wing(kit);fires(kit);eastBlock(kit);vaults(kit);stairs(kit);chapel(kit);terraces(kit);tower(kit);yard(kit)
})}

function tools({k,m,o,r}){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  const slope=(ink,...q)=>k.using({ink,kind:SLATE},()=>o.up(...q.map(c=>p(...c))))
  const crest=(a,b)=>loose(CREST,PLAIN,()=>{const A=p(...a),B=p(...b),l=Math.hypot(...A.map((c,i)=>c-B[i])),n=Math.max(1,Math.round(l/.8));for(let i=0;i<n;i++){const g=t=>A.map((c,j)=>c+(B[j]-c)*t+(j===1?.03+.05*chance(i,l):0));k.beam(g(i/n),g((i+.96)/n),.26,.16)}})
  /** Heights and places in u and v for walls of ruins. */
  const wall=(list,tops,more={})=>r.wall(ring(list),typeof tops==='number'?tops:tops.map(([u,v,y])=>[...P(u,v),y]),{...more,windows:(more.windows||[]).map(([u,v,...w])=>[...P(u,v),...w])})
  /** Torn edge of a wall: rough stones that stand out in turn. */
  const torn=(f,u,y0,y1,{w=.5,out=.12,seed=1,ink=GREY,deep=.3}={})=>loose(ink,RUBBLE,()=>{for(let y=y0,i=0;y<y1;i++){const h=.28+.14*chance(i,seed),a=w*(.55+.45*Math.abs(chance(seed,i))),d=out*(1+.8*chance(i,seed,3));block(f,u-a,u+a,y,Math.min(y+h,y1),d,-deep);y+=h}})
  /** Holes left by scaffolds and beams. */
  const holes=(f,list,s=.24)=>loose('#3c362d',PLAIN,()=>{for(const [u,y,w=s] of list)block(f,u-w/2,u+w/2,y,y+s,.015)})
  /** A window with a dressed frame. */
  const win=(f,c,y,w,h,{back='dark',rim=.2,sill=true,lintel=.3,cross=false}={})=>{const u=f.c?f.c(c):c;if(rim)loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w+rim)/2-rim/2,u+s*(w+rim)/2+rim/2,y,y+h,.04);block(f,u-w/2-rim*1.4,u+w/2+rim*1.4,y+h,y+h+lintel,.05);if(sill)block(f,u-w/2-rim,u+w/2+rim,y-.18,y,.1)});if(cross)loose(TRIM,PLAIN,()=>{block(f,u-.09,u+.09,y,y+h,.0,-.25);block(f,u-w/2,u+w/2,y+h*.58,y+h*.58+.17,.0,-.25)});return [f.at(u),y,'rect',w,h,.4,back]}
  const tuft=(u,v,y,q,h=q,ink=IVY)=>{const [x,z]=P(u,v);loose(ink,LEAVES,()=>{k.cone(x,z,q*.45,q,y-h*1.1,y-h*.45,7);k.cone(x,z,q,q*.3,y-h*.45,y+h*.35,7)})}
  /** Grass and small bushes on a broken top. */
  const grass=(list,seed=0,q=.5)=>list.forEach(([u,v,y],i)=>tuft(u+.3*chance(i,seed),v+.2*chance(seed,i),y,q*(1+.4*chance(i,seed,2)),q*.7,i%3?'#8f8c55':'#6f7f45'))
  return {p,slope,crest,wall,torn,holes,win,tuft,grass}
}

/** The main building with its great roof. */
function main({k,m,o,p,slope,crest,torn,holes,win}){
  const {loose,block}=m,W=-7.2,E=10.4,N=-8.9,S=.5,Y=13.5
  k.using(story(['Main building','Hauptbau'],['The dwelling of the Turpin family. The wood of its ceiling and roof was felled in 1495 and 1496; the building seems never to have been finished.','Der Wohnbau der Familie Turpin. Das Holz von Decke und Dach wurde 1495 und 1496 geschlagen; der Bau scheint nie vollendet worden zu sein.']),()=>{
    const n=north(N,W,E),s=south(S,-.8,7.1),e=east(E,N,S),w=Object.assign(F(-7.2,N,-8.9,-3),{}),L=w.long
    k.solid(ring([[W,N],[E,N],[E,S],[-.8,S],[-.8,-2.4],[-8.9,-2.4],[-8.9,-3]]),-3,Y,{openings:[
      // The front to the yard is not seen in the photographs.
      ...[-4.6,-.6,3.8,7.8].flatMap((u,i)=>[i===1?[n.at(n.c(u)),-.25,'round',1.5,2.8,.5,'door']:win(n,u,1,1.3,2,{cross:true,back:'pane'}),win(n,u,5,1.4,2.5,{cross:true,back:'pane'}),win(n,u,9.4,1.4,2.3,{cross:true,back:'pane'})]),
      win(s,.35,3.4,.8,1.6,{back:'pane'}),win(s,.35,6.6,.8,2.2,{back:'pane'}),win(s,2.4,1.35,1,2,{back:'door'})]})
    // West end under the roof.
    k.plate(w.frame(L/2,-.35),[[-L/2,Y-.3],[L/2,Y-.3],[L/2,21.7],[-L/2,Y+.2]],[],.7);torn(w,L-.1,14,21.4,{seed:5});loose(GREY,PLAIN,()=>k.beam(o.spot(w,-.1,-.3,Y+.2),o.spot(w,L,-.3,21.85),.8,.2))
    // The great roof: grey with lichen towards the south, one part mended.
    const y=Y-.35,a=[-7.35,N-.45,y],b=[E+.45,N-.45,y],c=[E+.45,S+.4,y],q=[7.5,-3,21.5],g=[-8.7,-3,21.5],v=[-.35,S+.4,y],j=[-4.3,-3,21.5]
    slope(SLATES,a,b,q,g);slope(SLATES,b,c,q);slope(LICHEN,c,v,j,q);crest(g,q);crest(b,q);crest(c,q);loose('#bfc3c4',PLAIN,()=>k.beam(p(...v),p(...j),.3,.12))
    const on=(u,t)=>{const y_=21.5+(y-21.5)*t;return p(u,-3+(S+3.4)*t-.06*0,y_+.05)},patch=(u0,u1,t0,t1,ink,kind=SLATE)=>loose(ink,kind,()=>o.up(on(u0,t0),on(u1,t0),on(u1+.25,t1),on(u0+.25,t1)))
    for(let i=0;i<24;i++){const u=-1+8.4*Math.abs(chance(i,2)),t=.1+.7*Math.abs(chance(2,i));if(u>-3.6+4*t)patch(u,u+.5+.5*Math.abs(chance(i,5)),t,t+.08+.06*chance(i,8),i%2?'#8f8f8b':'#b9b8b1')}
    for(const [u,t0,t1] of [[1.7,.02,.3],[2.1,.02,.42],[5.6,.05,.34],[6,.05,.5],[6.4,.08,.46],[6.85,.1,.36]]){patch(u,u+.34,t0,t1,'#4a4d50');loose('#8a7f6c',WOOD,()=>{for(let i=0;i<5;i++){const t=t0+(t1-t0)*(i+.5)/5;k.beam(on(u,t),on(u+.36,t),.06,.05)}})}
    // Wooden eaves, slots for the beams of a lost gallery.
    loose('#6b5a47',WOOD,()=>{for(const [f,l] of [[n,n.long],[e,e.long]])for(let u=.3;u<l;u+=.75)block(f,u,u+.12,Y-.3,Y-.12,.42,-.1)});loose('#4b4336',PLAIN,()=>{for(const [y_,a_,b_] of [[9.6,2.7,3.7],[5.9,1.3,4.1],[3.1,2.2,4.1]])block(s,a_,b_,y_,y_+.22,.02)});holes(s,[[1.7,11.2],[3.8,11.2],[1.6,7.9],[2.9,8]])
    // The dressed pier that carries the dormer.
    const f=south(S+.3,3.5,5.9);k.using({ink:GREY},()=>{k.solid(box(3.5,-1.4,5.9,S+.3),-1,17.4,{openings:[win(f,4.7,14.5,1.35,2.2,{cross:true,back:'pane'})]});k.plate(f.frame(1.2,-.2),[[-1.2,17.3],[1.2,17.3],[0,20]],[],.4)});slope(SLATES,[3.3,S+.2,17.1],[4.7,S+.2,20],[4.7,-2.4,20],[3.3,-1.6,17.1]);slope(SLATES,[6.1,S+.2,17.1],[4.7,S+.2,20],[4.7,-2.4,20],[6.1,-1.6,17.1]);loose(TRIM,PLAIN,()=>{for(const s_ of [-1,1])k.beam(o.spot(f,1.2+s_*1.3,-.15,17.2),o.spot(f,1.2,-.15,20.1),.45,.16);k.cone(...f.at(1.2,-.15),.16,.05,20.1,20.8,6);block(f,0,2.4,14.1,14.3,.14)})
  })
}

/** The broken south-west part, often called the keep. */
function wing({k,m,o,p,slope,crest,wall,torn,holes,win,grass}){
  const {loose,block}=m,W=-8.9,E=-.8,S=4.7
  k.using(story(['South-west building','Südwestbau'],['Building began here between about 1408 and 1411. The high outer wall is often called the keep, wrongly, for it belonged to the house.','Hier begann man zwischen etwa 1408 und 1411 zu bauen. Die hohe Außenmauer wird oft Bergfried genannt, zu Unrecht, denn sie gehörte zum Wohnhaus.']),()=>{
    const s=south(S,W,E),e=east(E,.5,S),w=west(W,-3,S)
    k.solid(box(W,-2.5,E,S),-4.6,13.8,{openings:[win(s,-6.5,5.4,.5,2.4,{rim:0}),[s.at(s.c(-6.7)),5.4,'rect',.9,.9,.4,'dark'],[s.at(s.c(-8.15)),2,'segment',1,2,.6,'dark'],win(s,-5.3,2.5,.95,1,{rim:.12}),win(e,1.7,3.6,.9,2.1,{back:'stone',rim:.16}),win(w,-1.4,8.4,.5,1.1,{rim:0}),win(w,2.6,3.6,.45,1.2,{rim:0})]})
    wall([[W,3.5],[E,3.5],[E,S],[W,S]],[[-8.7,4,19.6],[-8.1,4,20.8],[-6.2,4,21],[-4.2,4,21.7],[-3.2,4,21.9],[-2.2,4,20.6],[-1.4,4,19],[-.9,4,17.6]],{rag:.28,step:.55,foot:13.7,seed:3,windows:[[-5.9,S,14.5,1.75,2.1,'rect','stone',.7]]})
    wall([[W,-3],[-8,-3],[-8,3.6],[W,3.6]],[[-8.5,-2.8,20.8],[-8.5,-1.6,19.8],[-8.5,0,19.4],[-8.5,2,19.8],[-8.5,3.4,19.8]],{rag:.35,step:.6,foot:13.7,seed:4});wall([[-1.7,1],[E,1],[E,3.6],[-1.7,3.6]],[[-1.2,1,14.4],[-1.2,3.4,16.8]],{rag:.3,step:.6,foot:13.7,seed:6})
    slope(BLUE,[-4.3,-3,21.4],[-4.3,3.55,21.2],[-1.5,3.55,15.8],[-.35,3.55,13.4],[-.35,.9,13.15]);slope(SLATES,[-4.3,-3,21.4],[-4.3,3.5,21.2],[-8.05,3.5,16.6],[-8.05,-1,16.6]);slope(SLATES,[-8.4,-3,21.4],[-4.3,-3,21.4],[-8.05,-1,16.6]);crest([-4.3,-3,21.4],[-4.3,3.5,21.3])
    // Lintel on small brackets over the upper window, holes, rust.
    const u=s.c(-5.9);loose(TRIM,PLAIN,()=>{block(s,u-1.35,u+1.35,17.1,17.6,.22);block(s,u-1.5,u+1.5,17.6,17.85,.32);for(const q of [-1,1])for(let j=0;j<2;j++)block(s,u+q*1.1-.2,u+q*1.1+.2,16.6+j*.25,16.85+j*.25,.1+.1*j);block(s,u-1.2,u+1.2,14.2,14.5,.1)});loose('#a97a4a',PLAIN,()=>block(s,u+.35,u+.62,11.4,13.4,.012));holes(s,[[1.3,19.4],[4.1,19.6],[1.2,13.6],[3.4,13.7],[1.5,8.4],[4,8.8]],.32);torn(s,s.long-.15,1.6,19,{w:.7,out:.16,seed:7,ink:'#b9ae99'});torn(e,.3,1.6,17,{w:.45,out:.2,seed:8,ink:'#b9ae99'});torn(s,.05,2,19.4,{w:.35,out:.1,seed:9})
    grass([[-8.2,4,20.8],[-6.6,4,21],[-5.2,4,21.4],[-3.4,4,21.9],[-2,4,20.6],[-8.5,1.4,19.8]],10,.42)
  })
}

/** Three fireplaces above each other on the outer wall of the east side. */
function fires({k,m,o,torn,holes}){
  const {loose,block}=m,e=east(10.4,-8.9,.5),c=e.c(-4.2)
  k.using(story(['Hanging fireplaces','Hängende Kamine'],['Three fireplaces hang one above the other on the outside. They were meant for rooms of a further wing that was given up or never finished.','Drei Kamine hängen außen übereinander. Sie waren für Räume eines weiteren Flügels gedacht, der aufgegeben oder nie vollendet wurde.']),()=>{
    k.using({ink:STONE},()=>{const f=e.part(c-1.35,c+1.35,.28);k.solid([f.at(0),f.at(2.7),f.at(2.7,-.6),f.at(0,-.6)],2.4,13.4,{openings:[[f.at(1.35),3.3,'rect',1.95,2,.4,'stone'],[f.at(1.35),7.7,'segment',1.95,2.8,.4,'stone'],[f.at(1.35),11.7,'rect',1.75,1.4,.4,'stone']]})
      loose(TRIM,PLAIN,()=>{for(const [y,h] of [[3.3,2],[7.7,2.6],[11.7,1.4]])for(const s of [-1,1]){block(f,1.35+s*1.12-.13,1.35+s*1.12+.13,y,y+h,.14);block(f,1.35+s*1.15-.2,1.35+s*1.15+.2,y+h-.05,y+h+.28,.24)}block(f,-.05,2.75,5.55,5.8,.16);block(f,0,2.7,5.8,7.1,.1);block(f,-.1,2.8,7.1,7.45,.3);block(f,-.05,2.75,10.75,11,.2);block(f,0,2.7,11,11.35,.32);block(f,-.05,2.75,13.35,13.8,.3)})})
    loose('#a59a84',PLAIN,()=>{for(const [y,h] of [[3.3,2],[7.7,2.55],[11.7,1.4]])block(e.part(c-1.35,c+1.35,.28),.45,2.25,y+.02,y+h-.02,-.24,-.38)})
    // The shaft on top, with a small chimney of brick.
    const g=e.frame(c,-.35);k.using({ink:GREY},()=>k.box(g,2.3,1.5,13.4,17.7));torn(e.part(0,e.long,.4),c,17.4,18.1,{w:1.2,out:0,seed:11,deep:1.4});loose(TRIM,PLAIN,()=>{const f=e.part(c-1.15,c+1.15,.42);block(f,.5,1.8,14.2,15.4,.0);block(f,.35,1.95,15.4,15.6,.08)});k.using({ink:BRICKS,kind:BRICK,loose:true},()=>{const h=e.frame(c+.75,-.9);k.box(h,.65,.8,16.6,19.7);k.box(h,.8,.95,19.3,19.45)})
    holes(e,[[.6,7.3],[1.3,7.3],[2,7.3],[2.75,7.3],[.9,12.7],[2,12.7],[3.1,12.7],[7.5,12.7],[2.9,4.6],[7.4,4.7]],.3);torn(e,e.long-.35,3.8,13,{w:.45,out:.16,seed:12});loose('#7f8486',PLAIN,()=>k.cone(...e.at(8.35,.1),.06,.06,1,13.2,6));loose(TRIM,PLAIN,()=>block(e,2.9,3.1,3,13,.1))
  })
}

/** The lower building in the south-east under a lean-to roof. */
function eastBlock({k,m,o,p,slope,torn,holes,win}){
  const {loose,block}=m,W=7.1,E=15.2,N=.5,S=5.9
  k.using(story(['South-east building','Südostbau'],['This part under a low sloping roof joins the main building to a square tower whose vaults have fallen.','Dieser Teil unter einem flachen Pultdach verbindet den Hauptbau mit einem quadratischen Turm, dessen Gewölbe eingestürzt sind.']),()=>{
    const e=east(E,N,S),s=south(S,W,E),w=west(W,N,S),n=north(N,10.4,E);k.solid(box(W,N,E,S),-3,14,{openings:[win(e,3.55,12.5,.95,1.4,{rim:.1,lintel:.2}),win(e,3.6,9.7,.8,1,{rim:.12}),win(e,3.6,5.6,.8,1.05,{rim:.12}),win(e,3.6,2.75,.8,.8,{rim:.1}),win(s,13.9,11.8,.6,1.7,{rim:.1}),[s.at(s.c(11.6)),6.6,'rect',.9,.6,.4,'dark'],win(w,3.2,8,1.1,1.8,{back:'stone'}),win(w,3.2,3,1,1.8,{back:'stone'}),win(n,13,6,.7,1.2)]})
    k.using({ink:GREY,kind:RUBBLE},()=>{for(const f of [s,n]){const a=f.c?f.c(W<10.4&&f===n?10.4:W):0,l=f.long/2,h=u=>17.4-(u-W)/(E-W)*3.1;const pts=f===s?[[-l,13.9],[l,13.9],[l,14.2],[-l,h(W)]]:[[-l,13.9],[l,13.9],[l,h(10.4)],[-l,14.2]];void a;k.plate(f.frame(l,-.3),pts,[],.6)}k.solid(box(W,N,W+1,S),13.9,17.3)});slope(BLUE,[W+.1,N-.1,17.65],[W+.1,S+.2,17.65],[E+.4,S+.2,14.3],[E+.4,N-.1,14.3]);loose('#c9c2b1',PLAIN,()=>{k.beam(p(W,S,17.8),p(E+.3,S,14.45),.6,.18);k.beam(p(W,N+.1,17.8),p(E+.3,N+.1,14.45),.5,.18)});torn(s,.3,8,17.4,{w:.5,out:.14,seed:21});torn(w,w.long-.3,2,17,{w:.4,out:.14,seed:22})
    // Broken edge with brackets of a vault, holes of beams.
    torn(e,.25,2,13.6,{w:.75,out:.32,seed:23,ink:'#c4b9a3'});loose(TRIM,PLAIN,()=>{for(let i=0;i<6;i++)block(e,.35+i*.06,.95+i*.06,6.4+i*.36,6.74+i*.36,.2+i*.09)});holes(e,[[4.4,6.7],[4.5,9],[1.7,6.2],[2.3,9.4]]);torn(e,e.long-.3,2.6,6.6,{w:.4,out:.35,seed:24,ink:DARK});loose('#5d4d3c',WOOD,()=>{block(e,1,4.6,13.95,14.15,.12);block(e,1.85,2.85,13.1,13.18,-.1,-.3);block(e,1.85,2.85,12.8,12.88,-.1,-.3)})
    torn(s,4,6,13.4,{w:2.6,out:.18,seed:25,ink:'#bdb29c'})
  })
}

/** Two walls of the square tower, with the trace of its vault. */
function vaults({k,m,o,wall,torn,tuft,grass}){
  const {loose,block}=m
  k.using({...story(['Square tower','Quadratischer Turm'],['Only two walls still stand at right angles. On the inner side they carry the springing of the vault that fell.','Nur zwei Mauern stehen noch im rechten Winkel. Innen tragen sie die Bogenansätze des eingestürzten Gewölbes.']),ink:PALE},()=>{
    wall([[7.1,5.8],[8.4,5.8],[8.4,9.3],[10.8,9.3],[10.8,10.6],[7.1,10.6]],[[7.6,6,12.4],[7.6,8,12],[7.4,10,10.6],[9,10,10],[10.6,10,8.4]],{rag:.45,step:.7,foot:-4.6,seed:31})
    const e=east(8.4,5.9,9.3),n=south(10.6,7.1,10.8);loose(TRIM,PLAIN,()=>{const c=-.2,q=3.2;for(let i=0;i<9;i++){const g=t=>{const a=t*Math.PI/18;return o.spot(e,3.3+c-Math.sin(Math.PI/2-a)*q*.95,.05,7.2+Math.sin(a)*4.2)};k.beam(g(i),g(i+1),.2,.22)}block(e,3,3.35,6.6,7.3,.3);block(e,0,e.long,3.6,3.75,.06)});torn(n,n.long-.2,-2,8.4,{w:.55,out:.12,seed:32,ink:'#c6bca5'})
    k.using({kind:RUBBLE,ink:'#b8ad98'},()=>wall([[8.4,8.7],[11.6,8.5],[11.7,9.5],[8.4,9.6]],[[9,9,7],[10.5,9,5.4],[11.5,9,3.4]],{rag:.5,step:.6,foot:-3,seed:33}))
    for(const [u,v,y,q] of [[7.8,6.6,12.9,.8],[8.1,7.6,12.8,.95],[7.6,8.6,12.3,.75],[7.9,9.6,11.2,.6],[9.4,9.9,10.2,.5]])tuft(u,v,y,q,q*1.1,'#5f7a3c')
  })
}

/** Remains at the west side: a hollow corner and the base of a gallery. */
function stairs({k,m,wall,torn,grass,tuft}){
  k.using({...story(['Western remains','Reste im Westen'],['A tall, hollow piece of wall leans against the south-west building. Below it stands the base of a gallery with ribbed vaults, built around 1507.','Ein hohes, hohles Mauerstück lehnt am Südwestbau. Darunter steht der Unterbau einer Galerie mit Rippengewölben, die um 1507 entstand.']),ink:GREY},()=>{
    wall([[-11.4,-.3],[-8.8,-.4],[-8.8,.8],[-11.4,.9]],[[-9,.2,20.6],[-10.2,.3,20.3],[-11.2,.4,19.4]],{rag:.4,step:.65,foot:-4.6,seed:41});wall([[-11.4,.8],[-10.3,.8],[-10.2,2.7],[-11.4,2.6]],[[-10.8,1,15.8],[-10.8,1.8,14.2],[-10.8,2.6,12.6]],{rag:.4,step:.6,foot:-4.6,seed:45});wall([[-10,3.8],[-8.8,3.8],[-8.8,4.8],[-10,4.8]],[[-9.4,4.2,9.4],[-9,4.4,12]],{rag:.5,step:.5,foot:-4.6,seed:42})
    wall([[-12.9,-6.2],[-7.4,-6.6],[-8.7,-3],[-8.7,-.2],[-12.6,-.1]],[[-12.4,-5.6,6.8],[-10.8,-3.6,8.2],[-9,-5,8.6],[-12,-1,8]],{rag:.35,step:.8,foot:-4.6,seed:43,windows:[[-12.7,-2.6,1.4,.4,1.3,'rect','dark',.6]]});grass([[-12,-5,7.6],[-11,-3.6,8.3],[-10,-2,8.2],[-9.4,-4.4,8.5],[-11.8,-1.2,8.1],[-10.4,-5.4,7.9]],44,.7);tuft(-10.6,2,11.8,.7)
  })
}

/** The chapel that became a barn. */
function chapel({k,m,o,p,slope,crest,torn,holes,wall,tuft}){
  const {loose,block}=m,W=4,E=17.4,N=-38.6,M=-27.4,S=-19.6,R=-33,T=17.2
  k.using({...story(['Chapel','Kapelle'],['Built in the first third of the 16th century and turned into a barn before the Revolution. The long lower roof on its south side sheltered the harvest.','Im ersten Drittel des 16. Jahrhunderts erbaut und schon vor der Revolution zur Scheune gemacht. Unter dem langen unteren Dach an der Südseite lag die Ernte.']),ink:PALE},()=>{
    const e=east(E,N,M),w=west(W,N,M),s=south(M,W,E),n=north(N,W,E),y=11.8,l=(M-N)/2
    k.solid(box(W,N,E,M),-1,y-.2,{openings:[win0(n,5,3,1.2,4.6),win0(n,9.4,3,1.2,4.6)]});function win0(f,u,y_,w_,h){loose(TRIM,PLAIN,()=>m.arch(f,u,y_,y_+h-.75,w_/2,.18,.07,8));return [f.at(u),y_,'pointed',w_,h,.4,'dark']}
    for(const f of [e,w]){const c=f.c(R);k.plate(f.frame(l,-.35),f===e?[[-l,y-.4],[l,y-.4],[l,y-1],[c-l,T],[-l,y]]:[[-l,y-.4],[l,y-.4],[l,y],[c-l,T],[-l,y-1]],[],.7)}
    {const c=e.c(R);loose('#38322a',PLAIN,()=>block(e,c-.6,c-.15,13.6,14.4,.02));loose(GREY,PLAIN,()=>m.arch(e,c-.35,14,14,.85,.12,.02,12,0,360));holes(e,[[c-1.5,12.2],[c+1.4,12]])}
    slope(SLATES,[W+.1,M+.35,y-.15],[E-.1,M+.35,y-.15],[E-.1,R,T+.1],[W+.1,R,T+.1]);slope(SLATES,[W+.1,N-.3,y-1.3],[E-.1,N-.3,y-1.3],[E-.1,R,T+.1],[W+.1,R,T+.1]);crest([W,R,T+.15],[E,R,T+.15])
    // The aisle under its own roof.
    const t=south(S,W+.4,E-.6);k.using({ink:'#bfb49d',kind:RUBBLE},()=>{k.solid(box(W+.4,M,E-.6,S),-1,2.6,{openings:[[t.at(4),-.2,'rect',2.6,2.5,.4,'door'],[t.at(9.6),.6,'rect',.8,1,.4,'dark']]});for(const f of [east(E-.6,M,S),west(W+.4,M,S)]){const q=f.long/2,hi=f.c(M)>q;k.plate(f.frame(q,-.3),hi?[[-q,2.4],[q,2.4],[q,10.4],[-q,2.7]]:[[-q,2.4],[q,2.4],[q,2.7],[-q,10.4]],[],.6)}});slope(SLATES,[W+.2,S+.5,2.35],[E-.3,S+.5,2.35],[E-.3,M+.05,10.9],[W+.2,M+.05,10.9]);crest([W+.2,M+.05,10.95],[E-.3,M+.05,10.95]);loose('#c9ccca',PLAIN,()=>k.beam(p(W+.2,S+.55,2.3),p(E-.3,S+.55,2.3),.14,.12))
    k.solid(box(E-.9,M-.4,E+.5,M+1.2),-1,9.6);torn(east(E+.5,M-.4,M+1.2),.8,1,10.4,{w:.7,out:.14,seed:51});wall([[E-.5,-24],[E+.6,-24.2],[E+.7,-19.4],[E-.4,-19.2]],[[17,-24,2.4],[17,-20,1.4]],{rag:.3,step:.6,foot:-1.6,seed:52});for(const [u,v,y_] of [[17.8,-25.8,2.4],[17.9,-24.8,2]])tuft(u,v,y_,.7,.6,'#7a7a4c')
  })
}

/** Platforms around the building with their retaining walls. */
function terraces({k,m,r,tuft,grass}){
  const {loose}=m,lid=(list,y0,y1,ink=GRASS)=>k.using({ink,kind:EARTH},()=>k.solid(list,y0,y1,{top:[ink,CLOTH]}))
  k.using({...story(['Eastern platform','Östliche Plattform'],['A platform of dressed stone, now covered with grass, shows how far the house was meant to reach.','Eine Plattform aus behauenem Stein, heute von Gras bedeckt, zeigt, wie weit das Haus reichen sollte.']),ink:PALE},()=>{
    lid([[14.6,-3],[20,-3.6],[20.2,9.2],[11.2,10],[11,3]],-3,2.75);r.wall([[19.6,1.4],[20.8,1.2],[20.8,9.8],[19.6,9.6]],[[20,2,2.7],[20,6,2.8],[20,9.6,2.2]],{rag:.2,step:.8,foot:-3.5,seed:61});r.wall([[20.8,8.6],[20.9,10.1],[11,10.9],[10.9,9.4]],[[20,9.4,2],[17,9.8,2.6],[13,10,2.2],[11,10,2.6]],{rag:.5,step:.8,foot:-5,seed:62});r.wall([[13.2,-3.8],[20.6,-4.6],[20.8,1.4],[19.8,1.6],[19.4,-3.2],[13.4,-2.6]],[[14,-3,2.2],[20,-3,1.4],[20,1,2.2]],{rag:.25,step:.9,foot:-2,seed:63})
    for(let i=0;i<22;i++){const t=i/21,x=20.7-(t>.45?(t-.45)*13:0),z=4.6-Math.min(t,.45)*19;const a=chance(i,1);loose(i%3?IVY:'#46602f',LEAVES,()=>{const y=1.9-t*.9,q=.75+.25*a;k.cone(x+.3*a,z,q*.6,q,y-1.4,y-.3,7);k.cone(x+.3*a,z,q,q*.3,y-.3,y+.5,7)})}
    for(let i=0;i<14;i++){const [x,z]=[13+6.6*Math.abs(chance(i,3)),-.6+9*Math.abs(chance(3,i))];loose(i%2?'#8d9558':'#71843f',LEAVES,()=>k.cone(x,z,.6,.15,2.6,3.2+.2*chance(i,6),6))}
  })
  k.using({...story(['Southern slope','Südhang'],['The rock below the house is hollow: underground passages and old quarries start from the ditches.','Der Fels unter dem Haus ist hohl: Unterirdische Gänge und alte Steinbrüche beginnen an den Gräben.']),ink:OLD,kind:RUBBLE},()=>{
    lid([[-10.6,3.6],[-1,3],[-.3,12.3],[-10.3,13]],-5,2.1,'#93925c');lid([[-1.2,1],[9.4,-1],[9.2,10.2],[-.3,12.3]],-5,1.05,'#8a9355');r.wall([[-11.6,3.4],[-10.2,3.4],[-10,12.4],[-.2,12],[0,13.4],[-11.4,13.8]],[[-11,4,2.6],[-11,9,2.8],[-10,13,2],[-5,13,1.6],[-.4,13,.9]],{rag:.5,step:.9,foot:-5.4,seed:64,windows:[[-7.4,13.6,-3.9,1.4,1.9,'round','dark',.8]]});grass([[-9,8,2.8],[-7,10.4,2.4],[-10,10,2.6],[-4,10.8,1.9]],65,.9);r.wall([[0,12],[9,10],[9.4,11.2],[0,13.4]],[[1,12.6,.9],[8,11,.8]],{rag:.35,step:.9,foot:-5,seed:66})
    r.wall([[-37.4,-3],[-26,-3.2],[-12.6,-4.2],[-12.6,-3],[-26,-2],[-37.2,-1.8]],[[-37,-2,2.4],[-33,-2.4,4.4],[-27,-2.6,3.2],[-22,-2.8,4.6],[-17,-3.2,3.8],[-13,-3.6,4.4]],{rag:.55,step:1.1,foot:-5.4,seed:67,windows:[[-30,-2,-3.6,.9,1.7,'round','dark',.8],[-19,-2.4,-3.6,1.2,2,'round','dark',.8]]})
    for(let i=0;i<13;i++){const x=-36+i*1.85;loose(i%2?IVY:'#5f7a3c',LEAVES,()=>k.cone(x,-3+.4*chance(i,2),1.1+.3*chance(i,4),.35,3,5.2+.7*chance(i,3),7))}
    // Garden wall towards the road.
    r.wall([[-37.2,-1.8],[-36.5,-1.8],[-35.7,30.6],[-36.4,30.8]],[[-37,0,-1],[-36.4,14,-2],[-36,30,-1.9]],{rag:.2,step:2.4,foot:-6.6,seed:68});r.wall([[-36.4,30.8],[-36.2,30],[-8,31.8],[-8,32.6]],[[-36,30,-1.8],[-22,31,-2.7],[-8,32,-3.1]],{rag:.2,step:2.2,foot:-8,seed:69});const g=frame(-8,32.2,0);k.box(g,1,1,-8,-1.9)
  })
}

/** The tower at the western entrance. */
function tower({k,m,r,tuft}){
  const {loose}=m,[x,z]=[-31,-16.4],n=9,at=(q,a)=>[x+Math.sin(a/57.2958)*q,z-Math.cos(a/57.2958)*q],R=Array.from({length:n},(_,i)=>at(9.9,340-i*40)),I=Array.from({length:n},(_,i)=>at(7.6,340-i*40))
  k.using({...story(['Western tower','Westturm'],['A broad tower with flat sides guarded the entrance from the west. Its walls still stand high; trees grow inside.','Ein breiter Turm mit geraden Seiten bewachte den Zugang von Westen. Seine Mauern stehen noch hoch; innen wachsen Bäume.']),ink:'#b1a792',kind:RUBBLE},()=>{
    r.wall(R,[[...at(9,250),12.8],[...at(9,280),12.9],[...at(9,215),12.6],[...at(9,180),12],[...at(9,150),8.6],[...at(9,100),7.6],[...at(9,60),8.2],[...at(9,20),7],[...at(9,330),8.6],[...at(9,310),12.4]],{rag:.55,step:1.1,inner:[I],foot:-5,seed:71,windows:[[...at(9.4,200),1.2,.35,1.3,'rect','dark',.8],[...at(9.4,240),3,.35,1.3,'rect','dark',.8]]});k.using({ink:'#7a8456',kind:EARTH},()=>k.solid(I.slice().reverse(),0,5,{top:['#77834f',CLOTH]}))
    for(let i=0;i<14;i++){const [a,b]=at(8.7,180+i*10);loose('#8f8c55',LEAVES,()=>k.cone(a,b,.7,.2,12.1,13.3+.3*chance(i,2),6))}
    r.wall([[-33.2,-35],[-32,-35],[-31.6,-26],[-32.8,-26]],[[-32.5,-34,7.4],[-32.4,-30,6.6],[-32.2,-26.4,7.6]],{rag:.5,step:1,foot:-3,seed:72});r.wall([[-38.6,-9.4],[-37.4,-9.6],[-36.4,-2],[-37.6,-1.8]],[[-38,-9,5],[-37,-5,2.8],[-37,-2,2.4]],{rag:.5,step:1,foot:-5,seed:73});k.using({ink:'#7c8650',kind:EARTH},()=>k.solid([[-37,-9.4],[-20,-9.4],[-16,-5],[-13,-3.4],[-37,-2.6]],-3,2.2,{top:['#7c8650',CLOTH]}))
  })
}

function yard({k,m,props,ground,r}){
  const {loose}=m,t=(x,z,h,kind='round',ink='#4d6936')=>props.tree(x,z,{kind,h,ink})
  loose('#d6cbb2',PLAIN,()=>{const lie=(x,z)=>ground(x,z)+.1;k.lid(round(-9,-16,6.4,20),lie);const way=[[-4,-16.6],[1,-15.8],[6,-16.2],[11,-17.4],[16,-18.6],[21,-18.4],[26,-16.4],[31,-12.6],[36,-9.6],[42,-7.4],[48,-6.4]];for(let i=0;i<way.length-1;i++){const f=face(way[i],way[i+1]),w=i<2?3:i<4?2.2:1.5,q=i<1?3:i<3?2.6:i<5?1.8:1.5;k.lid([f.at(0,w),f.at(f.long,q),f.at(f.long,-q),f.at(0,-w)],lie)}})
  loose('#7f8f4b',PLAIN,()=>k.lid(round(-10,-15.6,2.8,18),(x,z)=>ground(x,z)+.18))
  k.using({ink:'#b8ad97',kind:RUBBLE},()=>r.wall([[21.4,-5.6],[22,-5.2],[14,-11.4],[6,-13.2],[6,-13.8],[14.2,-12]].reverse(),[[21,-6,1.3],[14,-11.6,1.2],[6,-13.4,.5]],{rag:.08,step:1.6,foot:-1.4,seed:81}))
  // Trees inside the western tower, cypresses and pines at the drive.
  t(-28,-13,8,'round','#58733a');t(-26.6,-18.6,7.6,'round','#4f6a34');t(-33,-20,6);t(-31.4,-14.6,5.4,'round','#6a7f42')
  for(const [x,z,h] of [[31,1,5.6],[34,5,6.6],[29,-6,4.6]])loose('#3f5a36',LEAVES,()=>{const y=ground(x,z);k.cone(x,z,.5,.85,y,y+h*.3,8);k.cone(x,z,.85,.05,y+h*.3,y+h,8)})
  t(33,-22,8,'fir','#4a6a3e');t(-16.6,8,4);t(24,16,4)
}

export const castle=surveyed({
  id:'crissay',name:['Château de Crissay','Burg Crissay'],place:['Crissay-sur-Manse, France','Crissay-sur-Manse, Frankreich'],spot:[.483245,47.149377],zero:82,survey:200,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(OPEN),
  // Foot of the walls, sharper than the grid of the ground.
  land:(x,z,y)=>within(FOOT,x,z)?Math.min(y,z>9.4?-2:-.1):within(DITCH,x,z)?Math.min(y,-4):y,
  woods:[240,.05],look:{loose:true,wall:['#d8ccb6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:4.5,story:3},parts:[]},
  more,
  about:['Ground, trees and the village come from the laser survey of the French mapping agency, and so do the plan and the heights of walls and roofs. The fronts to the east, south and south-west and the chapel are drawn after photographs. The front to the yard in the north is not seen in them: its windows and door are estimated. Estimated are also the north side of the chapel, the lower walls in the south and west and the edges of the broken walls stone by stone.','Gelände, Bäume und Dorf stammen aus der Laservermessung des französischen Kartenamts, ebenso Grundriss und Höhen von Mauern und Dächern. Die Fronten nach Osten, Süden und Südwesten und die Kapelle sind nach Fotografien gezeichnet. Die Front zum Hof im Norden ist darauf nicht zu sehen: Ihre Fenster und die Tür sind geschätzt. Geschätzt sind auch die Nordseite der Kapelle, die niedrigen Mauern im Süden und Westen und die Bruchkanten der Mauern Stein für Stein.'],
  stages:[[2026,['Today','Heute'],['The ruined house with the chapel and the western tower.','Das verfallene Haus mit der Kapelle und dem Westturm.']]],
  mini:{view:[[1,9,0],140,16,66],foot:-4},home:[[2,8,-4],128,10,72],table:[0,-4,70,150],
  sights:[[['East side with hanging fireplaces','Ostseite mit hängenden Kaminen'],[11,9,0],78,3,36],[['South side','Südseite'],[2,10,2],168,2,44],[['South-west side','Südwestseite'],[-8,9,0],232,2,42],[['Chapel','Kapelle'],[6,6,-28],118,5,38],[['Western tower','Westturm'],[-31,4,-14],196,10,46],[['Front to the yard','Hofseite'],[1,7,-10],338,3,27],[['From above','Von oben'],[-6,0,-8],165,50,110]],
  story:[['The Turpin family held Crissay from the 12th century until 1632. An older castle suffered in the Hundred Years’ War. A new house was begun around 1408 to 1411. In the 1490s Jacques Turpin, chamberlain of the king, had it largely rebuilt; the timber of roof and ceilings dates from 1495 and 1496.','Die Familie Turpin besaß Crissay vom 12. Jahrhundert bis 1632. Eine ältere Burg litt im Hundertjährigen Krieg. Um 1408 bis 1411 begann man ein neues Haus. In den 1490er Jahren ließ Jacques Turpin, Kammerherr des Königs, es weitgehend umbauen; das Holz von Dach und Decken stammt von 1495 und 1496.'],
    ['Around 1507 a vaulted gallery followed, then a chapel. The work stopped in the 16th century and the house was never finished. The chapel became a barn. The castle has been a protected monument since 1995; it is privately owned.','Um 1507 folgten eine gewölbte Galerie und danach eine Kapelle. Im 16. Jahrhundert brachen die Arbeiten ab, das Haus wurde nie vollendet. Die Kapelle wurde zur Scheune. Seit 1995 steht die Burg unter Denkmalschutz; sie ist in Privatbesitz.']],
  sources:[['Ministère de la Culture, base Mérimée: Château de Crissay (PA00097720)','https://www.pop.culture.gouv.fr/notice/merimee/PA00097720'],['Lieux-dits: Crissay-sur-Manse','https://www.lieuxdits.fr/wp-content/uploads/2012/07/crissayOk.pdf'],['Crissay-sur-Manse: history of the village','https://crissaysurmanse.fr/history-of-crissay-sur-manse']]
})
