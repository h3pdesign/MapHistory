import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {chance} from './ruin.js'
import {ASHLAR,CLOTH,EARTH,frame,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,within} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. u runs along the terrace to the south-east,
// v from the hillside to the valley in the south-west. 0 is 80 m above the sea, the level of the terrace; the road lies at -8.
const D=turned(0,0,148),{P,F,box,ring,bear}=D
const STONE='#d3c8b0',TRIM='#dfd6c1',OLD='#b9ae99',SLATES='#5c6169',LEAD='#a7a9a6',WHITE='#e9e8e3',IVY='#55703a',HEDGE='#48602f',SAND='#d8c7a4',DARK='#6f675a'
/** Edge of the terrace above the road, from the house to the south-east. */
const EDGE=[[8,4.2],[13,3.5],[31,0],[33.6,-.7],[35.8,-1.7],[38.4,-2.9]],FAR=[[42.4,-5.9],[60.8,-6.2],[61.4,-5.3],[84,-7.9],[106,-11.3]]
const TOP=[[-16.6,-14.3],[0,-14.6],[106,-14.8],...FAR.map(([u,v])=>[u,v-1.1]).reverse(),...[...EDGE].reverse(),[3.8,4.2]]
const LOW=ring([[-16.4,-11.6],[8,-11.6],[36,-9.4],[80,-11.4],[105,-13.2],[106,-11.3],[84,-7.9],[61.4,-5.3],[42.4,-5.9],[38.4,-2.9],[31,0],[13,3.5],[8,4.2],[4,6],[-16.4,6]])
const ROAD=ring([[-13,4],[4,4],[8,4.2],[13,3.5],[31,0],[38.4,-2.9],[42.4,-5.9],[61.4,-5.3],[84,-7.9],[106,-11.3],[106,-5],[84,-2.6],[61,0],[42,1.5],[30,4.4],[13,8.6],[-13,9.6]])
const CLIFF=ring([[-60,-32],[46,-34],[46,-28],[-14,-28],[-60,-25.6]]),GARDEN=ring([[-60,-12.4],[-16.6,-12.8],[-16.6,7],[-60,4]])
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[3,-24],[20,2],[14,5],[69,82],[59,89],[30,59],[-30,92],[-64,49],[-34,14],[-18,-11]],[[64,13],[85,54],[76,60],[52,21]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground,props){k.using({ink:STONE,kind:PLASTER},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#6b7078'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,ground,props};Object.assign(kit,tools(kit))
  house(kit);back(kit);turret(kit);terrace(kit);arcade(kit);bastion(kit);panels(kit);k.using({loose:true},()=>{hill(kit);stables(kit);garden(kit)})
})}

function tools({k,m,o}){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  const slope=(...q)=>k.using({ink:SLATES,kind:SLATE},()=>o.up(...q.map(c=>p(...c))))
  const crest=(a,b,w=.24)=>loose(LEAD,PLAIN,()=>k.beam(p(...a),p(...b),w,.16))
  /** Bars of a casement with small panes, on the glass. */
  const panes=(f,u,y,w,h,n,deep=.24)=>loose(WHITE,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2-.05)-.05,u+s*(w/2-.05)+.05,y,y+h,-deep,-deep-.07);block(f,u-.06,u+.06,y,y+h,-deep,-deep-.07);block(f,u-w/2,u+w/2,y+h*.66,y+h*.66+.09,-deep+.01,-deep-.07);for(const s of [-1,1])block(f,u+s*w/4-.02,u+s*w/4+.02,y,y+h,-deep-.01,-deep-.07);for(let i=1;i<n;i++)block(f,u-w/2,u+w/2,y+h*i/n-.02,y+h*i/n+.02,-deep-.01,-deep-.07)})
  /** Closed white shutters with their slats. */
  const slats=(f,u,y,w,h,out=.05)=>loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*w/4;block(f,a-w/4+.02,a+w/4-.02,y,y+h,out,-.1);for(let i=0;i<3;i++)for(let j=0;j<3;j++){const b=y+h*(i+.16+j*.27)/3;block(f,a-w/4+.12,a+w/4-.12,b,b+h*.022,out+.03,-.1,out)}}})
  /** A tall window of the pavilion: flat frame, lintel on two small brackets, sill. mode: 'shut', 'open' or 'panes'. */
  const win=(f,c,y,w,h,{mode='shut',lintel=true}={})=>{const u=f.c?f.c(c):c
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.11)-.11,u+s*(w/2+.11)+.11,y,y+h+.2,.06);block(f,u-w/2-.22,u+w/2+.22,y+h,y+h+.22,.06);block(f,u-w/2-.3,u+w/2+.3,y-.18,y,.12);if(lintel){block(f,u-w/2-.42,u+w/2+.42,y+h+.42,y+h+.56,.24,-.1,.14);for(const s of [-1,1])block(f,u+s*(w/2+.24)-.1,u+s*(w/2+.24)+.1,y+h+.02,y+h+.42,.18,-.1,.08)}})
    if(mode==='shut')slats(f,u,y,w,h);else{panes(f,u,y,w,h,5);if(mode==='open')loose(WHITE,PLAIN,()=>{for(const s of [-1,1]){const a=u+s*w*.77;block(f,a-w/4,a+w/4,y,y+h,.12,-.02,.07);for(let i=1;i<16;i++)block(f,a-w/4+.06,a+w/4-.06,y+h*i/16,y+h*i/16+.05,.15,-.02,.12)}})}
    return [f.at(u),y,'rect',w,h,.35,'pane']}
  /** A window that breaks through the eaves: its stone front, pediment with a ball, and small roof. */
  const gable=(f,c,y,w,h,{mode='shut',deep=2.6,rise=.95}={})=>{const u=f.c(c),a=u-w/2-.38,b=u+w/2+.38,t=y+h+.35
    k.solid([f.at(a,.13),f.at(b,.13),f.at(b,-1.3),f.at(a,-1.3)],y-.35,t,{openings:[[f.at(u,.13),y,'rect',w,h,.1,'pane']]});if(mode==='shut')slats(f,u,y,w,h,.2);else panes(f,u,y,w,h,5,-.07)
    loose(TRIM,PLAIN,()=>{block(f,a-.1,b+.1,y-.35,y-.15,.26);block(f,a-.12,b+.12,t,t+.16,.3,-1.3);block(f,a-.28,b+.28,t+.16,t+.32,.48,-1.3);const L=(b-a)/2+.34,g=f.frame(u,-.35);k.plate(g,[[-L+.1,t+.32],[L-.1,t+.32],[0,t+.32+rise]],[],1);for(const s of [-1,1])k.beam(o.spot(f,u+s*L,-.0,t+.36),o.spot(f,u,-.0,t+.42+rise),1.15,.18);block(f,u-.14,u+.14,t-.12,t+.32,.36)
      const [x,z]=f.at(u,.05);k.cone(x,z,.22,.12,t+rise+.4,t+rise+.56,8);k.cone(x,z,.12,.24,t+rise+.56,t+rise+.74,8);k.cone(x,z,.24,.06,t+rise+.74,t+rise+.98,8)})
    k.using({ink:SLATES,kind:SLATE},()=>{for(const s of [-1,1])o.up(o.spot(f,u+s*((b-a)/2+.2),-.8,t+.3),o.spot(f,u,-.8,t+.3+rise),o.spot(f,u,-deep-1.1,t+.3+rise),o.spot(f,u+s*((b-a)/2+.2),-deep,t+.3))})}
  /** Dentils and cornice under the eaves. */
  const eaves=(f,y,{gaps=[]}={})=>{let a=0;for(const [c,w] of [...gaps.map(([c,w])=>[f.c(c),w]).sort((s,t)=>s[0]-t[0]),[f.long+9,18]]){const b=c-w/2;if(b-a>.1){o.lines(f,[[y-.62,.12,.08],[y-.2,.2,.34]],{from:a,to:b});loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/.5));for(let i=0;i<n;i++)block(f,a+(i+.25)*(b-a)/n,a+(i+.75)*(b-a)/n,y-.42,y-.2,.2)})}a=c+w/2}}
  const stack=(u,v,l,w,y0,y1,pots=0)=>{const g=frame(...P(u,v),D.turn-90);k.box(g,l,w,y0,y1-.2);loose(TRIM,PLAIN,()=>{k.box(g,l+.14,w+.14,y1-1.25,y1-1.1);k.box(g,l+.2,w+.2,y1-.35,y1-.2);k.box(g,l+.34,w+.34,y1-.2,y1)});for(let i=0;i<pots;i++){const [x,z]=P(u-l/2+l*(i+.5)/pots,v),[x2,z2]=P(u,v-w/2+w*(i+.5)/pots);loose('#b06a4c',PLAIN,()=>k.cone(...(l>w?[x,z]:[x2,z2]),.15,.13,y1,y1+.75+.1*(i%2),8))}}
  /** Leaves that climb a wall. */
  const climb=(f,a,b,y0,y1,seed,n=14)=>loose(IVY,LEAVES,()=>{for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n,h=y0+(y1-y0)*(.6+.4*chance(i,seed));for(let y=y0+.4;y<h;y+=1.3){const [x,z]=f.at(u+.4*chance(i,y,seed),-.12+.12*chance(y,i));tuft(x,y,z,.85+.2*chance(i,y),.95)}}})
  const rail=(f,y,x={})=>m.balustrade(f,0,f.long,y,{h:.98,every:3,step:.47,out:-.18,ink:OLD,pier:.42,...x})
  /** A cushion of leaves. */
  const tuft=(x,y,z,r,h=r)=>{k.cone(x,z,r*.45,r,y-h*.7,y,7);k.cone(x,z,r,r*.35,y,y+h*.6,7)}
  return {tuft,p,slope,crest,panes,slats,win,gable,eaves,stack,climb,rail}
}

/** The pavilion with its steep roof: what is left of the main range of 1634. */
function house({k,m,o,p,slope,crest,win,gable,eaves,stack,climb}){
  const {loose,block}=m,W=-16.7,E=4.4,N=-5.5,S=4.2,Y=14.2
  k.using(story(['Pavilion of Racan','Pavillon Racans'],['One of the two pavilions that Racan had built from 1634, with a piece of the range between them. The other pavilion and two thirds of the middle building are gone.','Einer der beiden Pavillons, die Racan ab 1634 errichten ließ, mit einem Stück des Mittelbaus. Der andere Pavillon und zwei Drittel des Mittelbaus sind verschwunden.']),()=>{
    const w=west(W,N,S),s=south(S,W,E),e=east(E,N,S),n=north(N,W,E),wv=[-2.7,1.25],sv=[-10,-6,-2,2],ev=[-3.1,1.65]
    k.solid(box(W,N,E,S),-8.6,Y,{openings:[
      win(w,-2.7,.95,1.8,3.75),win(w,1.25,.95,1.8,3.75,{mode:'open'}),...wv.map(v=>win(w,v,6.2,1.75,3.6)),[w.at(w.c(-4.35)),6.5,'rect',.55,1,.3,'dark'],[w.at(w.c(-4.4)),1.3,'round',.4,.35,.3,'dark'],[w.at(w.c(-.7)),-6.4,'round',1.2,3.6,.4,'door'],
      ...sv.flatMap(u=>[win(s,u,.95,1.7,3.75,{mode:u===-2?'panes':'shut'}),win(s,u,6.2,1.7,3.6)]),...[-10,-2,2].map(u=>win(s,u,11.1,1.6,2.2,{lintel:false})),...[-9,-3].map(u=>[s.at(s.c(u)),-7.9,'round',1.5,3,.5,'door']),...ev.map(v=>win(e,v,5.6,1.7,4)),...[1.8].map(u=>win(n,u,6.2,1.5,3.4,{mode:'panes'}))]})
    for(const v of wv)gable(w,v,11.3,1.7,3.3);for(const v of ev)gable(e,v,11.3,1.65,3.1);gable(n,2.2,11.3,1.5,3.1,{mode:'panes'})
    // The carved window with the coat of arms between two figures.
    {const c=s.c(-6);gable(s,-6,11.3,1.9,3.1,{mode:'panes',rise:1.3});loose(TRIM,PLAIN,()=>{for(const q of [-1,1]){const u=c+q*1.75;block(s,u-.22,u+.22,11,12.2,.3);block(s,u-.28,u+.28,12.2,12.35,.4);block(s,u-.16,u+.16,12.35,13.5,.34);const [x,z]=s.at(u,.22);k.cone(x,z,.24,.16,13.5,13.9,8);k.cone(x,z,.13,.15,13.9,14.25,8);block(s,u-.26,u+.26,14.25,14.75,.42);k.cone(x,z,.18,.02,14.75,15.6,7);m.arch(s,u+q*.3,13.9,13.9,.35,.12,.12,8,0,300)}block(s,c-.42,c+.42,15.25,16.1,.5);k.cone(...s.at(c,.5),.3,.05,16.1,16.5,8)})}
    eaves(w,Y,{gaps:wv.map(v=>[v,2.5])});eaves(e,Y,{gaps:ev.map(v=>[v,2.45])});eaves(s,Y,{gaps:[[-6,4]]});eaves(n,Y,{gaps:[[2.2,2.4],[-7.4,12.2]]})
    for(const f of [w,s,e,n])o.lines(f,[[5.1,.2,.12],[10.15,.18,.1],[13.1,.1,.06],...(f===n||f===e?[]:[[.1,.24,.16],[-.75,.3,.1]])])
    // The roof with four slopes, its iron vanes.
    const a=W-.42,b=E+.42,c=N-.42,d=S+.42,y=Y-.05,r=[-13.4,-.65,20.4],q=[1.1,-.65,20.4];slope([a,c,y],[b,c,y],q,r);slope([a,d,y],[b,d,y],q,r);slope([a,c,y],[a,d,y],r);slope([b,c,y],[b,d,y],q);crest(r,q,.3);for(const [u,v,t] of [[a,c,r],[a,d,r],[b,c,q],[b,d,q]])crest([u,v,y],t)
    for(const e_ of [r,q]){const [x,z]=P(e_[0],e_[1]);loose('#5b6066',IRON,()=>{k.cone(x,z,.26,.05,20.3,21.2,8);k.cone(x,z,.05,.03,21.1,23.6,6);for(const h of [22.2,23])for(const t of [0,90]){const g=frame(x,z,t+20);k.box(g,h>22.5?.5:1,.05,h,h+.05)}for(let i=0;i<4;i++){const t=(i*90+20)/57.3;k.cone(x+Math.cos(t)*.5,z+Math.sin(t)*.5,.09,.02,21.95,22.25,6)}})}
    stack(3.1,-.8,1,1.55,15.4,23.6);stack(-9.2,-3.3,.95,1.75,15,22.3,5);stack(.2,-4.6,1.5,.85,14.4,21.6)
    loose('#dfe3e4',PLAIN,()=>{const f=west(-15.45,-.35,.3);k.box(f.frame(.35,0),.75,.1,16.1,17)})
    climb(w,.6,9.4,-7,.4,3,9);for(const u of [w.long-.2])o.lines(w,[[-.75,.3,.16]],{from:u})
    loose('#8d9092',PLAIN,()=>{for(const [f,u] of [[w,9.1],[e,.35],[e,5.1]]){const [x,z]=f.at(u,.12);k.cone(x,z,.06,.06,f===w?.2:5.2,13.9,6)}})
  })
  // The narrow ledge above the road.
  k.using({...story(['Base above the road','Unterbau an der Straße'],['The house stands on a high base with two storeys of cellars, because the slope falls away here.','Das Haus steht auf einem hohen Unterbau mit zwei Kellergeschossen, weil der Hang hier abfällt.']),ink:OLD},()=>{
    const f=south(5.9,-13,3.6);k.solid(box(-13,4,3.6,5.9),-8.6,.3,{openings:[-9.4,-5.4,-1.4].map(u=>[f.at(f.c(u)),-7.95,'round',1.7,3.2,.5,'door']).concat([-11.4,-7.4,-3.4,.6].map(u=>[f.at(f.c(u)),-3.4,'rect',.8,1.2,.4,'dark'])),top:[SAND,CLOTH]});o.lines(f,[[-.1,.35,.2],[-4,.2,.1]]);m.balustrade(f,0,f.long,.3,{h:.95,every:3,step:.38,out:-.2,ink:OLD,pier:.42})
  })
}

/** The lower wing behind the pavilion and the room with the round arches. */
function back({k,m,o,p,slope,crest,win,gable,eaves,panes,rail}){
  const {loose,block}=m,W=-13.4,E=-1.5,N=-14.2,Y=12.55
  k.using(story(['Rear wing','Hinterer Flügel'],['A lower wing with its own hipped roof reaches back to the hillside.','Ein niedrigerer Flügel mit eigenem Walmdach reicht zum Hang zurück.']),()=>{
    const w=west(W,N,-5.4),e=east(E,N,-5.4),n=north(N,W,E);k.solid(box(W,N,E,-5.4),-1,Y,{openings:[[w.at(w.c(-8.9)),7.8,'rect',1.8,1.45,.3,'pane'],[w.at(w.c(-12.3)),10.9,'rect',.45,.6,.3,'dark'],win(e,-9.6,6,1.6,3.1,{mode:'panes'}),win(n,-4.4,6,1.5,3),win(n,-10.4,6,1.5,3),win(n,-4.4,1,1.5,3),[n.at(n.c(-7.4)),.45,'rect',1.5,3,.4,'door'],win(n,-10.4,1,1.5,3)]})
    gable(w,-8.9,10.5,1.8,2.9);gable(e,-9.6,10.3,1.6,3,{mode:'panes'});eaves(w,Y,{gaps:[[-8.9,2.6]]});eaves(e,Y,{gaps:[[-9.6,2.4]]});eaves(n,Y);for(const f of [w,e,n])o.lines(f,[[9.9,.18,.1],[5.1,.16,.1]]);panes(w,w.c(-8.9),7.8,1.8,1.45,3)
    const a=W-.42,b=E+.42,c=N-.42,y=Y-.05,r=[-7.45,-10.4,18.9],q=[-7.45,-1.2,18.9];slope([a,c,y],[a,-4.6,y],q,r);slope([b,c,y],[b,-4.6,y],q,r);slope([a,c,y],[b,c,y],r);crest(r,q,.28);crest([a,c,y],r);crest([b,c,y],r);{const [x,z]=P(r[0],r[1]);loose(LEAD,PLAIN,()=>{k.cone(x,z,.2,.06,18.8,19.4,8);k.cone(x,z,.06,.2,19.4,19.6,8);k.cone(x,z,.2,.03,19.6,20,8)})}
  })
  k.using(story(['Small terrace','Kleine Terrasse'],['A low room with a balustrade on its roof. Below it an arch opens into the garden.','Ein niedriger Raum mit einer Balustrade auf dem Dach. Darunter öffnet sich ein Bogen zum Garten.']),()=>{
    const w=west(-16.7,-14.4,-5.4),n=north(-14.4,-16.7,-13.3);k.solid(box(-16.7,-14.4,-13.3,-5.4),-7.4,5.15,{openings:[win(w,-7.5,.9,1.25,3.6,{mode:'panes',lintel:false}),win(w,-12.4,.9,1.3,3.6,{mode:'panes',lintel:false}),[w.at(w.c(-9.7)),-5.2,'round',1.8,4.8,2.4,'dark'],[w.at(w.c(-7)),-3.4,'round',.8,2.6,.5,'dark']],top:['#b7b2a6',CLOTH]});o.lines(w,[[4.95,.25,.22],[.1,.22,.12],[-.4,.1,.06]]);o.lines(n,[[4.95,.25,.22]]);rail(w,5.2);rail(n,5.2,{every:2.6});loose(TRIM,PLAIN,()=>{m.arch(w,w.c(-9.7),-5.2,-1.3,.95,.2,.05,12);for(let u=.5;u<w.long;u+=1.6)block(w,u,u+.2,4.5,4.95,.3)})
  })
  k.using(story(['Garden room','Gartensaal'],['Round-arched doors lead from a long room to the terrace. A balustrade with urns runs along its flat roof.','Rundbogige Türen führen aus einem langen Saal auf die Terrasse. Auf dem flachen Dach läuft eine Balustrade mit Vasen.']),()=>{
    const e=F(10.2,.4,10.2,-14.3),c=F(7.4,4,10.2,.4),n=north(-14.3,-1.4,10.2),s=south(4,4.4,7.4),at=[1.9,4.5,7.1,9.7],glass=(f,u,w,y,h)=>{panes(f,u,y,w,h-w/2,4);loose(WHITE,PLAIN,()=>{for(let i=1;i<6;i++){const t=i*Math.PI/6,r=w/2-.03,[x0,z0]=f.at(u,-.26),b=[x0,y+h-w/2,z0],[x1,z1]=f.at(u+Math.cos(t)*r,-.26);k.beam(b,[x1,y+h-w/2+Math.sin(t)*r,z1],.045,.05)}m.arch(f,u,y+h-w/2,y+h-w/2,w*.26,.05,-.24,8)});loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h-w/2,w/2+.28,.1,.07,12);block(f,u-.18,u+.18,y+h+.3,y+h+.95,.16);block(f,u-.26,u+.26,y+h+.95,y+h+1.08,.22)});return [f.at(u),y,'round',w,h,.35,'pane']}
    k.solid(ring([[-1.6,-14.3],[10.2,-14.3],[10.2,.4],[7.4,4],[4.3,4],[4.3,-5.3],[-1.6,-5.3]]),-.4,5.1,{openings:[...at.map(u=>glass(e,u,1.75,.42,3.3)),glass(c,c.long/2+.2,1,.5,3.1),win(e,12.7,.5,1.3,3,{lintel:false}),win(n,1.2,.6,1.4,3,{lintel:false}),win(n,7,.6,1.4,3,{lintel:false})],top:['#d5cfbf',CLOTH]})
    for(const f of [e,c,n,s]){o.lines(f,[[4.85,.3,.24],[4.55,.1,.08]]);rail(f,5.15,{every:f===s?9:3.3})}loose(TRIM,PLAIN,()=>block(e,0,e.long,.3,.44,.1));for(const [u,v] of [[7.4,3.8],[10,.4],[10,-7.2],[10,-14]]){const [x,z]=P(u,v);m.vase(x,6.15,z,.8,{ink:OLD})}
    loose('#3c4146',IRON,()=>{for(const u of [5.8,8.4]){const [x,z]=e.at(u,.3);k.cone(x,z,.1,.17,2.6,3.1,6);k.cone(x,z,.19,.02,3.1,3.35,6)}});loose('#6f8a4c',LEAVES,()=>{for(let i=0;i<22;i++){const u=.6+i*.5;if(at.some(a=>Math.abs(a-u)<.7))continue;const [x,z]=e.at(u,.7);k.cone(x,z,.4,.12,.3,1.1+.4*chance(i,2),6)}})
  })
}

/** The eight-sided turret at the corner to the road. */
function turret({k,m,o,tuft}){
  const {loose,block}=m,[x,z]=P(-15.3,5.4),q=2.72,oct=(r,t=0)=>Array.from({length:8},(_,i)=>{const a=(bear(270)+22.5-i*45+t)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]})
  k.using(story(['Turret','Ecktürmchen'],['An eight-sided turret on a spur of masonry stands at the corner towards the valley.','Ein achteckiges Türmchen auf einem gemauerten Sporn steht an der Ecke zum Tal.']),()=>{
    const r=oct(q),fs=r.map((a,i)=>face(a,r[(i+1)%8])),pick=b=>{const t=bear(b)/57.2958;return fs.reduce((s,f)=>{const g=f.at(f.long/2),d=(g[0]-x)*Math.sin(t)-(g[1]-z)*Math.cos(t);return d>s[1]?[f,d]:s},[0,-9])[0]},W=pick(270),S=pick(180),SW=pick(225),op=[],put=(f,y)=>{const u=f.long/2,w=.72,h=1.35;op.push([f.at(u),y,'rect',w,h,.3,'pane']);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.46-.1,u+s*.46+.1,y,y+h,.06);block(f,u-.62,u+.62,y+h,y+h+.2,.1);block(f,u-.7,u+.7,y+h+.2,y+h+.3,.18);block(f,u-.6,u+.6,y-.2,y,.1);k.plate(f.frame(u,.05),[[-.7,y+h+.3],[.7,y+h+.3],[0,y+h+.72]],[],.24)});loose(WHITE,PLAIN,()=>{block(f,u-.03,u+.03,y,y+h,-.18,-.26);block(f,u-w/2,u+w/2,y+h*.6,y+h*.6+.05,-.18,-.26)})}
    for(const f of [W,S,SW])for(const y of [1.3,5.9])if(f!==SW||y>5)put(f,y)
    k.solid(r,.1,9,{openings:op,top:['#b7b2a6',CLOTH]});for(const f of fs){o.lines(f,[[5.1,.2,.12],[.1,.26,.18],[8.7,.14,.12],[8.84,.2,.26]]);m.balustrade(f,0,f.long,9.02,{h:.95,every:3,step:.34,out:-.12,ink:OLD,pier:.3})}
    k.using({ink:OLD,kind:ASHLAR},()=>{k.cone(x,z,2.3,q*1.0,-1.9,.1,8);k.cone(x,z,2.55,2.3,-8.6,-1.9,14)});loose(IVY,LEAVES,()=>{for(let i=0;i<33;i++){const t=(bear(215+130*(i%11)/10))/57.2958,y=-7.4+Math.floor(i/11)*1.9+1.4*chance(i,5);tuft(x+Math.sin(t)*2.4,y,z-Math.cos(t)*2.4,.8,1.1)}})
  })
}

/** The terrace of 1880 and 1895 above the remains of the old castle. */
function terrace({k,m,o,rail,ground}){
  const {loose}=m
  k.using(story(['Upper terrace','Obere Terrasse'],['The terrace was laid out in 1880 on the foundations of the lost part of the castle and built anew in 1895.','Die Terrasse entstand 1880 auf den Grundmauern des verlorenen Teils des Schlosses und wurde 1895 neu gebaut.']),()=>{
    k.solid(ring(TOP),-9,.3,{top:[SAND,CLOTH]});const L=[...EDGE,...FAR];for(let i=0;i<L.length-1;i++){if(i<2||i>4)continue;const f=F(...L[i],...L[i+1]);rail(f,.42);loose(TRIM,PLAIN,()=>k.beam([f.at(0,.05)[0],.3,f.at(0,.05)[1]],[f.at(f.long,.05)[0],.3,f.at(f.long,.05)[1]],.5,.24))}
    for(const [u,v] of [[13,3.4],[31,-.1],[60.8,-6.4],[84,-8]]){const [x,z]=P(u,v);m.vase(x,1.4,z,.7,{ink:OLD})}
    // Lawn, round bed with its pool, borders.
    k.using({ink:'#7f9550',kind:EARTH,loose:true},()=>{k.solid(box(43,-24,85,-15.4),0,.42);k.solid(ring([[21.5,-12],[24,-15],[33,-15.6],[38,-13],[38.6,-9.4],[35,-6.4],[24,-5.8],[21.4,-8.6]]),0,.42)})
    const [x,z]=P(29.6,-10.2);loose(OLD,PLAIN,()=>k.solid(round(x,z,3.5,24),0,.75,{holes:[round(x,z,3.1,24)]}));loose('#56707a',PLAIN,()=>k.lid(round(x,z,3.15,24),()=>.55))
    loose('#c25a72',LEAVES,()=>{for(let i=0;i<20;i++){const [a,b]=P(44+i*2,-15+.25*chance(i,1));k.cone(a,b,.24,.08,.3,.8+.2*chance(i,4),5)}})
  })
}

/** The great arches under the terrace. */
function arcade({k,m,o}){
  const {loose,block}=m,f=F(13,3.5,31,0),n=4,step=f.long/n
  k.using({...story(['Arches under the terrace','Bögen unter der Terrasse'],['Wide round arches carry the edge of the terrace above the road. White railings close them.','Weite Rundbögen tragen den Rand der Terrasse über der Straße. Weiße Gitter schließen sie.']),ink:STONE,kind:ASHLAR},()=>{
    const g=F(8,4.2,13,3.5),us=Array.from({length:n},(_,i)=>step*(i+.5)),out=2.1
    for(const [h,list,w] of [[f,us,3.35],[g,[g.long/2],3.1]]){k.solid([h.at(-.02,out-.02),h.at(h.long+.02,out-.02),h.at(h.long,-.1),h.at(0,-.1)],-9,.28,{openings:list.map(u=>[h.at(u,out-.02),-8.45,'round',w,6.7,1.95,'stone']),top:[SAND,CLOTH]})
      const q=h.part(0,h.long,out);loose(TRIM,PLAIN,()=>{for(const u of list){m.arch(q,u,-3.4,-3.42,w/2+.3,.12,.05,14);block(q,u-.2,u+.2,-1.65,-.7,.18);block(q,u-.3,u+.3,-.7,-.55,.26);for(const s of [-1,1])block(q,u+s*(w/2+.42)-.44,u+s*(w/2+.42)+.44,-3.7,-3.42,.14);block(h,u-.55,u+.55,-8.4,-5.6,.28,.0,.06)}});loose('#3a352e',PLAIN,()=>{for(const u of list)block(h,u-.55,u+.55,-8.4,-5.4,.22,0,.12)})
      loose(WHITE,IRON,()=>{for(const u of list){for(let i=0;i<=17;i++){const a=u-w/2+w*i/17;block(q,a-.02,a+.02,-8.4,-6.1,-.3,-.34)}for(const y of [-8.1,-6.4])block(q,u-w/2,u+w/2,y,y+.05,-.29,-.36)}})
      m.balustrade(q,0,h.long,.42,{h:.98,every:3,step:.47,out:-.18,ink:OLD,pier:.42});loose(TRIM,PLAIN,()=>block(q,0,q.long,.2,.44,.22))}
  })
}

/** The round bastion, a remnant of the old castle, with a grotto beside it. */
function bastion({k,m,o,tuft}){
  const {loose,block}=m,[x,z]=P(40.4,-3.4),q=2.45
  k.using({...story(['Bastion','Bastion'],['This round piece belongs to the older masonry. Its lower part has lost stones and carries a pattern of worn, carved blocks.','Dieses runde Mauerstück gehört zum älteren Mauerwerk. Im unteren Teil fehlen Steine, und verwitterte, verzierte Quader bilden ein Muster.']),ink:OLD},()=>{
    k.solid(round(x,z,q,40),-2.7,.3,{top:[SAND,CLOTH]});k.using({kind:RUBBLE},()=>{k.cone(x,z,1.95,q-.05,-5.2,-2.7,26);k.cone(x,z,1.75,1.95,-8.8,-5.2,26);const f=side(x,z,1.75,bear(172),2.1);k.solid([f.at(0,.5),f.at(2.1,.5),f.at(2.1,-1),f.at(0,-1)],-8.8,-3.6)})
    loose(TRIM,PLAIN,()=>{k.cone(x,z,q+.02,q+.18,-2.85,-2.6,40);k.cone(x,z,q+.18,q+.05,-2.6,-2.4,40);k.cone(x,z,q,q+.24,.1,.44,40)});{const n=11;for(let i=0;i<n;i++){const a=t=>{const s=(bear(70+t*220/n))/57.2958;return [x+Math.sin(s)*(q+.02),z-Math.cos(s)*(q+.02)]};const f=face(a(i+1),a(i));m.balustrade(f,0,f.long,.42,{h:.98,every:i%3?9:2,step:.47,out:-.16,ink:OLD,pier:i%3?.12:.4})}}
    // Carved blocks of the pillar, the lion's head, plants in the joints.
    const f=side(x,z,1.75,bear(172),2.1);loose('#a89c84',PLAIN,()=>{for(let j=0;j<11;j++)for(let i=0;i<4;i++){const a=.05+(i+(j%2)*.4)*.5;if(a<1.7)block(f,a,a+.4,-8.4+j*.44,-8.4+j*.44+.34,.5+.05+.05*chance(i,j),.4)}});{const [a,b]=[x+Math.sin(bear(182)/57.3)*(q+.25),z-Math.cos(bear(182)/57.3)*(q+.25)];loose(DARK,PLAIN,()=>{k.cone(a,b,.16,.26,-.55,-.2,8);k.cone(a,b,.26,.12,-.2,.12,8)})}
    loose(IVY,LEAVES,()=>{for(let i=0;i<15;i++){const t=bear(95+170*Math.abs(chance(i,3)))/57.3,y=-4.8+4.6*Math.abs(chance(3,i)),r=y<-2.8?2.15:q+.02;tuft(x+Math.sin(t)*r,y,z-Math.cos(t)*r,.26,.26)}})
    // The wall beside it with its dark arch.
    const g=F(34.6,-1.05,38.4,-2.9);k.solid([g.at(0,.5),g.at(g.long,.5),g.at(g.long,-.4),g.at(0,-.4)],-9,.2,{openings:[[g.at(2.5,.5),-7.4,'round',1.9,6,.46,'dark']]});k.solid([g.at(.2,1.1),g.at(1.2,1.1),g.at(1.2,.4),g.at(.2,.4)],-9,-1.1)
    loose(HEDGE,LEAVES,()=>{for(let i=0;i<9;i++){const [a,b]=P(33.6+i*.45,1.2+.7*chance(i,8));k.cone(a,b,1,.25,-8.6,-4.6+1.2*chance(i,6),8)}})
  })
}

/** The long wall with flat arches; behind it lie rooms. */
function panels({k,m,o}){
  const {loose,block}=m
  k.using(story(['Rooms under the terrace','Räume unter der Terrasse'],['Flat arches between pilasters line this long wall. Doors, shuttered windows and small openings show that there are rooms behind it.','Flache Bögen zwischen Pilastern gliedern diese lange Mauer. Türen, Fenster mit Läden und kleine Öffnungen zeigen, dass dahinter Räume liegen.']),()=>{
    for(const [a,b,c,d,n,s] of [[42.4,-5.9,60.8,-6.2,4,1],[61.4,-5.3,84,-7.9,5,2],[84,-7.9,106,-11.3,5,3]]){
      const f=F(a,b,c,d),step=f.long/n,w=step-1,back=-.02,out=.3,q=f.part(0,f.long,out),low=s===3?-6.6:-7.9,base=low+.9,op=[]
      for(let i=0;i<n;i++){const u=step*(i+.5),L=step/2,top=[];for(let j=0;j<=10;j++){const t=-1+j/5;top.push([t*w/2,-1.95+.75*(1-t*t)])}
        k.using({ink:'#c9bda3'},()=>k.plate(f.frame(u,out/2),[[-L,.28],[-L,-9],[-w/2,-9],...top,[w/2,-9],[L,-9],[L,.28]],[],out))
        loose(TRIM,PLAIN,()=>{block(q,u-.2,u+.2,-1.3,-.55,.14);block(q,u-.28,u+.28,-.55,-.42,.2);for(const t of [-1,1])block(q,u+t*(w/2+.25)-.3,u+t*(w/2+.25)+.3,-2.2,-1.95,.1);block(f,u-w/2,u+w/2,-3.3,-3.1,.1)})
        op.push([f.at(u),-2.7,'rect',.5,.85,.4,'dark']);loose(TRIM,PLAIN,()=>block(f,u-.4,u+.4,-2.86,-2.7,.1))
        const two=i%2===(s%2),x=[...(two?[[u-.9,.95,2.7,1]]:[]),[two?u+.95:u-.5,1.05,2.1,0]];for(const [e,W,h,door] of x){const y=door?base-.7:base+.3;op.push([f.at(e),y,'rect',W,door?h+.4:h,.3,'pane']);loose(WHITE,PLAIN,()=>{const H=door?h-.3:h;block(f,e-W/2+.02,e-.01,y,y+H,-.05,-.12);block(f,e+.01,e+W/2-.02,y,y+H,-.05,-.12);if(door)block(f,e-W/2,e+W/2,y+H,y+H+.07,-.04,-.12)});if(!door)loose(TRIM,PLAIN,()=>block(f,e-W/2-.1,e+W/2+.1,y-.14,y,.08))}
      }
      k.using({ink:'#dccfb2'},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-1.2),f.at(0,-1.2)],-9,.25,{openings:op}));m.balustrade(q,0,q.long,.42,{h:.98,every:3,step:.85,out:-.18,ink:OLD,pier:.42});loose(TRIM,PLAIN,()=>block(q,0,q.long,.2,.44,.2,-.35))
      if(s<3){loose(WHITE,IRON,()=>{const g=f.part(0,f.long,2.6);for(let i=0;i<=f.long/.4;i++)block(g,i*.4,i*.4+.045,low,low+1.9,.03,0);for(const y of [low+.25,low+1.6])block(g,0,g.long,y,y+.05,.05,-.02)});k.using({ink:OLD,kind:RUBBLE},()=>k.solid([f.at(0,2.75),f.at(f.long,2.75),f.at(f.long,2.45),f.at(0,2.45)],low-1.6,low))}
    }
    // Bracket at the corner where the wall steps forward.
    loose(TRIM,PLAIN,()=>{const [x,z]=P(61.3,-5.4);k.cone(x,z,.15,.85,-3.4,-2.2,14);k.cone(x,z,.85,.85,-2.2,.4,14)})
  })
}

/** Walls against the hillside and in the lower garden. */
function hill({k,m,climb,props}){
  const {loose,block}=m,wall=(a,b,y0,y1,w=.6)=>{const f=F(...a,...b);k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],y0,y1);loose(OLD,PLAIN,()=>block(f,-.02,f.long+.02,y1,y1+.16,.1,-w-.1));return f}
  k.using({...story(['Wall against the hill','Mauer am Hang'],['A high wall holds the wooded hillside behind the drive. Much of it is covered with climbing plants.','Eine hohe Mauer stützt den bewaldeten Hang hinter der Auffahrt. Kletterpflanzen bedecken weite Teile.']),ink:OLD,kind:RUBBLE},()=>{
    const f=wall([-14,-29.4],[46,-30.4],-.6,6.7);wall([-60,-27.4],[-35,-27.6],0,4.9);wall([-35,-27.6],[-14,-29.4],-.2,5.8);wall([46,-30.4],[46,-40],-1,7);climb(f,24,59,.2,6.4,7,13);climb(f,2,16,.2,5,8,6)
  })
  k.using({...story(['Garden walls','Gartenmauern'],['Two walls enclose the lower garden between the drive and the road.','Zwei Mauern fassen den unteren Garten zwischen Auffahrt und Straße ein.']),ink:'#cfc3a8',kind:PLASTER},()=>{
    k.solid(ring([[-60,-15],[-16.7,-15],[-16.7,-10.6],[-60,-9.8]]),-8,.75,{top:['#8b9560',EARTH]});wall([-60,-9.7],[-16.7,-10.5],-8,1.4,.4);wall([-60,4.6],[-30,6.4],-8.4,-5.6,.45);wall([-30,6.4],[-18.8,7.7],-8.6,-5.7,.45)
    const [x,z]=P(-18.4,7.9),g=frame(x,z,D.turn);k.using({ink:STONE,kind:ASHLAR},()=>k.box(g,.8,.8,-8.6,-4.9));loose(TRIM,PLAIN,()=>{k.box(g,1.1,1.1,-4.9,-4.7);k.cone(x,z,.2,.36,-4.7,-4.4,9);k.cone(x,z,.36,.05,-4.4,-3.95,9)})
  })
  // Low walls by the stream.
  k.using({ink:OLD,kind:RUBBLE},()=>{wall([24,9.4],[33,8.2],-11,-8,.5);const f=wall([36.4,7.4],[45,5.8],-11,-8.7,.5);m.balustrade(f,0,3.6,-8.6,{h:.9,every:3.6,step:.4,out:-.2,ink:OLD,pier:.4})})
}

/** The dwelling with stables at the back of the terrace. */
function stables({k,m,o,slope,crest,win,stack,p}){
  const {loose,block}=m,W=55,M=74.5,E=90,N=-41.6,S=-34.6,R=-38.1
  k.using(story(['Dwelling and stables','Wohnhaus und Stallungen'],['A long house of pale stone at the foot of the hill, joined to lower stables.','Ein langes Haus aus hellem Stein am Fuß des Hangs, an das niedrigere Stallungen anschließen.']),()=>{
    const s=south(S,W,M),n=north(N,W,M),w=west(W,N,S),t=south(S,M,E),e=east(E,N,S),us=[57.5,60,63.9,67.8,70.4,73.1]
    k.solid(box(W,N,M,S),-.6,7.6,{openings:[...us.map(u=>win(s,u,4.3,1.15,2.4,{lintel:false})),...us.map((u,i)=>i===2||i===4?[s.at(s.c(u)),.35,'rect',1.2,2.7,.3,'door']:win(s,u,1.1,1.15,2,{lintel:false,mode:'panes'})),...[59,65,71].map(u=>win(n,u,4.3,1,1.8,{lintel:false}))]});o.lines(s,[[7.35,.25,.3],[6.95,.1,.1],[3.6,.16,.1],[.3,.3,.08]]);loose(TRIM,PLAIN,()=>{for(const u of us)block(s,s.c(u)-.25,s.c(u)+.25,6.72,7.1,.12)});m.quoins(s,0,.4,7.2,{w:.5})
    const roof=(a,b,y,top)=>{slope([a,S+.4,y-.35],[b,S+.4,y-.35],[b,R,top],[a,R,top]);slope([a,N-.4,y-.35],[b,N-.4,y-.35],[b,R,top],[a,R,top]);loose('#dfe1de',PLAIN,()=>k.beam(p(a,R,top+.05),p(b,R,top+.05),.35,.2))},end=(f,y,top)=>{k.plate(f.frame(f.long/2,-.3),[[-f.long/2,y-.5],[f.long/2,y-.5],[f.long/2,y],[0,top],[-f.long/2,y]],[],.6);loose(TRIM,PLAIN,()=>{for(const a of [0,f.long])k.beam(o.spot(f,a,-.3,y+.15),o.spot(f,f.long/2,-.3,top+.25),.7,.25)})}
    roof(W+.5,M,7.6,12);end(w,7.6,12);end(east(M,N,S),7.6,12);k.solid(box(M-.1,N,E,S),-.6,5.4,{openings:[...[76.5,82,87.5].map(u=>[t.at(t.c(u)),.4,'round',2.2,3.1,.4,'door']),...[79.3,84.8].map(u=>win(t,u,1.3,1.1,1.7,{lintel:false,mode:'panes'})),win(e,R,1.4,1.1,1.8,{lintel:false})]});o.lines(t,[[5.15,.22,.24]]);roof(M,E-.4,5.4,9.5);end(e,5.4,9.5)
    stack(61.6,-38.6,.7,.9,10.6,14.4);stack(66.4,-37.9,.75,1,10.6,14.8);stack(W+.35,-37,.8,1.6,8,13);loose('#3f474e',PLAIN,()=>{for(const u of [58.6,63.9,69.2,72.8])k.box(frame(...P(u,-35.9),D.turn-90),.65,.5,8.8,9.7)});loose('#c9cccb',PLAIN,()=>{for(const u of [58.6,63.9,69.2,72.8])k.box(frame(...P(u,-35.95),D.turn-90),.8,.62,8.75,9.62)})
    for(const u of [77.4,82.4,87]){const f=south(-34.9,u-.8,u+.8);k.solid([f.at(0),f.at(1.6),f.at(1.6,-2),f.at(0,-2)],5.3,7.4,{openings:[[f.at(.8),5.8,'rect',.9,1.3,.2,'pane']]});slope([u-1,-34.6,7.3],[u,-34.6,8.2],[u,-37.2,8.2],[u-1,-36.6,7.3]);slope([u+1,-34.6,7.3],[u,-34.6,8.2],[u,-37.2,8.2],[u+1,-36.6,7.3]);k.plate(f.frame(.8,-.15),[[-.85,7.35],[.85,7.35],[0,8.1]],[],.25)}
  })
}

function garden({k,m,props}){
  const {loose}=m,t=(u,v,h,kind='round',ink='#4d6936')=>props.tree(...P(u,v),{kind,h,ink})
  // Clipped limes along the drive.
  for(const [u,v,h] of [[16.8,-18.3,10],[24,-18.4,9],[30,-18.4,9.6],[36,-18.4,10],[42,-18.4,11.6],[-19,-17,9],[-24,-16.4,9],[-30,-15.6,9],[-36,-15.6,8.4],[-42,-15.6,8.4],[-48,-15.6,8.4]])t(u,v,h,'round','#557338')
  // Yews by the house, small shrubs in the lower garden, trees by the stream.
  t(-6.5,18,12,'fir','#36512f');t(11.6,13,10,'fir','#3b5733');t(50,11,6,'round','#8a9c4c');t(27,13.4,6,'round','#7f9a52');t(-22.5,-6.4,6,'round');t(-39.5,-7.2,5,'round');t(-48.6,-7.6,4.6,'round','#6a8140');t(-19.8,3,6,'round')
  t(-10,30,8);t(58,25,11);t(62,40,9)
  loose('#4f7037',LEAVES,()=>{for(let i=0;i<9;i++){const [x,z]=P(-22-i*3.6,5+.2*chance(i,1)-i*.16);k.cone(x,z,.6,.08,-7.2,-5.2+.3*chance(i,2),8)}});loose('#d5b84a',LEAVES,()=>{for(let i=0;i<30;i++){const [x,z]=P(-20.6-i*1.1,5.6-i*.05);k.cone(x,z,.28,.1,-7.2,-6.4,5)}})
}

export const castle=surveyed({
  id:'rocheracan',name:['Château de la Roche-Racan','Schloss La Roche-Racan'],place:['Saint-Paterne-Racan, France','Saint-Paterne-Racan, Frankreich'],spot:[.4999,47.5904],zero:80,survey:200,office:'fr',park:110,reach:150,themes:[['5',['Baroque','Barock']]],
  clear:clearOf(BARE),
  // The terrace, the road below it and the foot of the hill, sharper than the grid of the ground.
  land:(x,z,y)=>within(LOW,x,z)?-9.2:within(ROAD,x,z)?Math.min(y,-8.2):within(CLIFF,x,z)?Math.min(y,.6):within(GARDEN,x,z)?Math.min(y,-6.6):y,
  woods:[230,.1],look:{loose:true,wall:['#d8ccb6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:12,story:5},parts:[]},
  more,
  about:['Ground, trees and neighbouring houses come from the laser survey of the French mapping agency, and so do the plan and the heights of the house and the terrace. The fronts to the north-west and south-east, the arches, the bastion and the long wall are drawn after photographs. The front above the road is hidden by a tree in the photographs: its windows are estimated, and the carved window with the coat of arms follows a written description. A few trees in the park are left out so that the terrace can be seen. Estimated are also the back towards the hill, the ground floor of the house by the stables and the far end of the long wall.','Gelände, Bäume und Nachbarhäuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Grundriss und Höhen von Haus und Terrasse. Die Fronten nach Nordwesten und Südosten, die Bögen, die Bastion und die lange Mauer sind nach Fotografien gezeichnet. Die Front über der Straße verdeckt auf den Fotografien ein Baum: Ihre Fenster sind geschätzt, und das verzierte Fenster mit dem Wappen folgt einer Beschreibung. Einige Bäume im Park fehlen, damit die Terrasse zu sehen ist. Geschätzt sind auch die Rückseite zum Hang, das Erdgeschoss des Hauses bei den Stallungen und das hintere Ende der langen Mauer.'],
  stages:[[2026,['Today','Heute'],['The remaining pavilion, the terrace and the house at the foot of the hill.','Der erhaltene Pavillon, die Terrasse und das Haus am Fuß des Hangs.']]],
  mini:{view:[[3,3,2],205,16,72],foot:-9},home:[[9,1,8],212,10,76],table:[9,-8,70,215],
  sights:[[['Pavilion from the north-west','Pavillon von Nordwesten'],[-9.5,4,-13],318,2,42],[['Garden room and pavilion','Gartensaal und Pavillon'],[3,7,2],140,6,40],[['Bastion','Bastion'],[25,-4,32],225,3,26],[['Arches under the terrace','Bögen unter der Terrasse'],[9,-3,20],215,3,34],[['Long wall and dwelling','Lange Mauer und Wohnhaus'],[42,-1,42],232,8,60],[['From above','Von oben'],[14,0,14],215,50,130]],
  story:[['The poet Honorat de Bueil, lord of Racan, had this house built from 1634 in place of an older manor. The master mason was Jacques Gabriel. Two pavilions were joined by a middle building; the chapel lay in the one that has been lost.','Der Dichter Honorat de Bueil, Herr von Racan, ließ dieses Haus ab 1634 anstelle eines älteren Herrensitzes bauen. Maurermeister war Jacques Gabriel. Zwei Pavillons waren durch einen Mittelbau verbunden; die Kapelle lag in dem, der verloren ist.'],
    ['In 1745 the family sold the estate to Michel Rolland des Escotais. One pavilion, a third of the middle building and the turret still stand. In 1880 a terrace was laid out over the old foundations; it was built anew in 1895. The remains have been protected since 1947. The house is privately owned.','1745 verkaufte die Familie den Besitz an Michel Rolland des Escotais. Ein Pavillon, ein Drittel des Mittelbaus und das Türmchen stehen noch. 1880 wurde über den alten Grundmauern eine Terrasse angelegt, die man 1895 neu baute. Seit 1947 stehen die Reste unter Denkmalschutz. Das Haus ist in Privatbesitz.']],
  sources:[['Ministère de la Culture, base Mérimée: Château de la Roche Racan (PA00098095)','https://pop.culture.gouv.fr/notice/merimee/PA00098095'],['Inventaire général: Château de la Roche Racan (IA37000064)','https://pop.culture.gouv.fr/notice/merimee/IA37000064']]
})
