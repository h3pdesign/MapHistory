import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the entrance to the garden, v to the south.
// The moat stands a little askew to the castle, so it has axes of its own (Q). 0 is 57 m above the sea.
const D=turned(0,0,115.2),Q=turned(0,0,117.8),{P,F,box,ring,bear}=D
const STONE='#e6dcc0',TRIM='#eee6cf',SCHIST='#9a9184',SLATES='#6a6b6c',LEAD='#6f777f',SAND='#d6c7a6',FOOT='#8d8475'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-60,-60],[60,-60],[60,62],[-60,62]]]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
/** A face to the north or south whose ends lie at different v. */
const lean=(u0,v0,u1,v1)=>{const f=F(u0,v0,u1,v1);return Object.assign(f,{c:u=>(u-u0)/(u1-u0)*f.long})}
// Two storeys of windows: foot and height; bands between them; the great cornice; eaves of the attic.
const LOW=[2.25,3.25],HIGH=[7,3.45],E=12.5,A=15.4,WATER=-5.2,DEEP=-8
/** The basin of the moat in its own axes. */
const BASIN=[[-63.4,-41.6],[48.4,-41.6],[49.2,55],[-65,55.4]],basin=(d=0)=>BASIN.map(([u,v])=>Q.P(u+(u<0?-d:d),v+(v<0?-d:d)))

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o),all=[k,m,o,t]
  house(...all);attic(...all);towers(...all);for(const south_ of [0,1])pavilion(...all,south_);court(...all);moat(...all)
})}

function tools(k,m,o){
  const {loose,block}=m,{lines,spot}=o
  const win=(f,u,[y,h],{w=1.8,...own}={})=>o.cross(f,u,y,w,h,{cross:[.7],panes:0,rim:.1,sill:false,...own})
  const arched=(f,u,y,w,h,{back='pane',rim=.22}={})=>{loose(TRIM,PLAIN,()=>{m.arch(f,u,y,y+h-w/2,w/2+.04,rim,.12,10);block(f,u-.16,u+.16,y+h,y+h+.38,.2)});return m.lights(f,u,y,{n:1,w,h,over:false,kind:'round',deep:.34,sill:false,back,bars:back==='pane'?[w>1?4:2,Math.round(h/.6),'#d9d5ca']:undefined})}
  /** Pale stone around an opening that reaches from y0 to y1, toothed into the slate wall. */
  const chain=(f,u,y0,y1,w,{l=.55,h=.5,out=.05}={})=>loose(STONE,PLAIN,()=>{for(const s of [-1,1]){const n=Math.max(1,Math.round((y1-y0)/h)),e=(y1-y0)/n;for(let i=0;i<n;i++){const d=i%2?l:l*1.6,a=u+s*w/2,b=a+s*d;block(f,Math.max(0,Math.min(a,b)),Math.min(f.long,Math.max(a,b)),y0+i*e,y0+(i+1)*e,out)}}})
  /** A pilaster on its bed of teeth. */
  const strip=(f,u,y0,y1,teeth=true)=>{if(teeth)loose(STONE,PLAIN,()=>{const n=Math.round((y1-y0)/.5),e=(y1-y0)/n;for(let i=0;i<n;i+=2)block(f,Math.max(0,u-.68),Math.min(f.long,u+.68),y0+i*e,y0+(i+1)*e,.045)});o.strips(f,[u],y0,y1,{w:.42,out:.12})}
  const bands=(f,a=0,b=f.long,schist=true)=>{loose(STONE,PLAIN,()=>{if(schist){block(f,a,b,1.55,2.1,.05);block(f,a,b,5.95,6.85,.05);block(f,a,b,11.15,E-.3,.05)}});lines(f,[[1.95,.2,.16],[6.02,.16,.1],[6.8,.2,.18],[11.2,.14,.1]],{from:a,to:b})}
  /** The great cornice on its row of brackets. */
  const cornice=(f,y=E,a=0,b=f.long,{out=.5,every=.62}={})=>{lines(f,[[y-.72,.14,.12],[y-.22,.24,out]],{from:a,to:b});loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((b-a)/every)),e=(b-a)/n;for(let i=0;i<n;i++)block(f,a+(i+.27)*e,a+(i+.73)*e,y-.56,y-.2,out*.72,-.1,out*.3)})}
  const urn=(x,y,z,h=1.15)=>loose(TRIM,PLAIN,()=>{k.cone(x,z,.16,.08,y,y+h*.2,6);k.cone(x,z,.08,.24,y+h*.2,y+h*.45,6);k.cone(x,z,.24,.14,y+h*.45,y+h*.68,6);k.cone(x,z,.18,.02,y+h*.68,y+h,6)})
  /** The balustrade over the cornice with its vases. */
  const rail=(f,a,b,us=[],y=E)=>{m.balustrade(f,a,b,y,{h:.95,step:.34,every:2.9,out:.22});for(const u of us)urn(...spot(f,u,.22,y+.98))}
  /** A gable of mouldings, 'tri' or 'round', on a face. */
  const ped=(f,u,y,w,h,kind='tri',{out=.2,t=.2,fill}={})=>{const p=(a,b,q=out/2)=>spot(f,u+a,q,y+b);loose(TRIM,PLAIN,()=>{block(f,u-w/2,u+w/2,y,y+t*.8,out);if(kind==='round'){const n=8,q=i=>[Math.cos(i/n*Math.PI)*w/2*.97,t*.6+Math.sin(i/n*Math.PI)*(h-t)];if(fill)k.polygon(Array.from({length:n+1},(_,i)=>p(...q(i),.03)));for(let i=0;i<n;i++)k.beam(p(...q(i)),p(...q(i+1)),out+.1,t)}else for(const s of [-1,1])k.beam(p(s*w*.49,t*.6),p(0,h),out+.1,t)});loose('#d9cda9',PLAIN,()=>{const r=Math.min(.26,h*.24);k.polygon(Array.from({length:9},(_,i)=>p(Math.cos(i*.698)*r*1.7,h*.42+Math.sin(i*.698)*r,.07)))})}
  /** A dormer of stone in the plane of the attic: cross of stone, pilasters and a round gable. */
  const dorm=(f,u,y0=E+.3,top=16.5)=>{
    const w=2.5,d=f.part(u-w/2,u+w/2,.1),q=d.at;k.solid([q(0),q(w),q(w,-3.6),q(0,-3.6)],y0,top,{openings:win(d,w/2,[y0+.75,top-y0-1.15],{w:1.35,cross:[.68],deep:.09})})
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(d,w/2+s*.98-.14,w/2+s*.98+.14,y0+.5,top,.1)});lines(d,[[top-.12,.2,.2]]);ped(d,w/2,top+.05,w+.45,1.05,'round',{out:.28,t:.24,fill:true})
    k.using({ink:LEAD,kind:PLAIN},()=>{for(let i=0;i<6;i++){const p=(j,b)=>spot(d,w/2+Math.cos(j/6*Math.PI)*w*.54,b,top+.08+Math.sin(j/6*Math.PI)*.86);o.up(p(i,-.1),p(i+1,-.1),p(i+1,-3.4),p(i,-3.4))}})
  }
  const wood=(u,v,b,y)=>m.dormer(...P(u,v),bear(b),y,{w:1,h:1.05,deep:2,ink:'#59616a'})
  const stack=(u,v,l,w,y0,y1)=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.box(g,l,w,y0,y1-.4);loose(TRIM,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-1.3,y1-1.15);k.box(g,l+.24,w+.24,y1-.45,y1-.3);k.box(g,l+.45,w+.45,y1-.3,y1)});loose('#35332f',PLAIN,()=>k.box(g,l-.4,w-.4,y1-.02,y1+.03))}
  return {win,arched,chain,strip,bands,cornice,urn,rail,ped,dorm,wood,stack}
}

// Axes of the windows. Main house to the garden and to the court, and the wings, whose middle axis has round arches.
const GARDEN=[28.8,22.1,14.9,-.6,-5.2,-9.9],YARD=[-10.3,-1.5,14.7,22.2],WING=[-5.4,0,8.3,13.4],ARCH=4.2,MID=7
function house(k,m,o,t){
  const {loose,block}=m,{lines}=o
  const G=east(27.6,-15,32),C=west(15.2,-13.2,26.4),NS=south(-13.2,-9.9,15.2),NN=lean(20.6,-20.9,-9.9,-23.6),NW=west(-9.9,-23.6,-13.2),SN=north(26.4,-10.6,15.2),SS=lean(-10.6,36.9,20.6,36.3),SW=west(-10.6,26.4,36.9)
  const rough=[],fine=[]
  k.using(story(['Garden front','Gartenfront'],['Brown slate stone and white tufa. The right half with its tower belongs to the building begun by Péan de Brie and the architect Jean Delespine in 1539. Guillaume de Bautru completed the left half a century later after the same plan.','Brauner Schiefer und weißer Tuff. Die rechte Hälfte mit ihrem Turm gehört zum Bau, den Péan de Brie und der Architekt Jean Delespine 1539 begannen. Guillaume de Bautru vollendete die linke Hälfte ein Jahrhundert später nach demselben Plan.']),()=>{
    for(const v of GARDEN){const u=G.c(v);for(const r of [LOW,HIGH]){if(v===-5.2&&r===LOW){loose(STONE,PLAIN,()=>{block(G,u-1,u+1,3.6,4.7,.05);const p=(a,b)=>o.spot(G,u+a,.1,4.15+b);for(const [a,b,c,d] of [[-.55,0,0,.45],[0,.45,.55,0],[.55,0,0,-.45],[0,-.45,-.55,0]])k.beam(p(a,b),p(c,d),.1,.1)});continue}rough.push(...t.win(G,u,r));t.chain(G,u,r[0]-.1,r===LOW?5.95:11.15,2)}if(v!==-5.2){rough.push(...t.win(G,u,[-.95,1.55],{cross:[]}));loose(STONE,PLAIN,()=>{block(G,u-1.45,u+1.45,.7,1.5,.05);for(const s of [-1,1])block(G,u+s*1.2-.22,u+s*1.2+.22,-.95,.7,.05)})}}
    for(const v of [25.5,18.5,-2.9,-7.5]){t.strip(G,G.c(v),2.2,5.95);t.strip(G,G.c(v),6.95,11.2);loose(TRIM,PLAIN,()=>block(G,G.c(v)-.35,G.c(v)+.35,1.05,1.55,.3,-.1,.1))}
    for(const v of [11.6,2.4])for(const y of [2.4,7.1]){const u=G.c(v);loose(STONE,PLAIN,()=>block(G,u-.55,u+.55,y-.1,y+1.1,.05));loose('#4a4f52',GLASS,()=>block(G,u-.16,u+.16,y+.15,y+.8,.07))}
    t.bands(G,0,G.c(10.6));t.bands(G,G.c(3.4),G.long);t.cornice(G,E,0,G.c(10.6));t.cornice(G,E,G.c(3.4),G.long)
    // The stair shows in the middle: storeys that stand between those of the rooms.
    const f=east(28.2,3.35,10.65),c=f.c(MID),open=[];for(const s of [-1.5,1.5]){open.push([f.at(c+s),-1,'rect',.95,2.1,.12,'stone'],[f.at(c+s),2.35,'round',.72,.72,.35,'pane'],...t.arched(f,c+s,4.75,1.45,2.75),...t.arched(f,c+s,9.45,1.45,2.7));loose(TRIM,PLAIN,()=>{m.arch(f,c+s,2.71,2.71,.4,.22,.1,14,0,360);block(f,c+s-.65,c+s+.65,1.15,1.35,.12)})}
    k.solid(box(26.6,3.35,28.2,10.65),DEEP,15,{openings:open});for(const u of [.45,f.long/2,f.long-.45])for(const [a,b] of [[1.6,4],[4.7,8.3],[9.4,13.2]])o.strips(f,[u],a,b,{w:.5});for(const g of [f,north(3.35,26.6,28.2),south(10.65,26.6,28.2)])lines(g,[[1.4,.22,.16],[4,.16,.12],[4.45,.22,.26],[8.35,.16,.12],[9.15,.22,.26],[13.25,.16,.14],[13.8,.24,.36],[14.75,.25,.34]])
    loose(TRIM,PLAIN,()=>{for(const u of [.45,f.long/2,f.long-.45])block(f,u-.32,u+.32,.7,1.4,.28,-.1,.12)})
  })
  k.using(story(['Court front','Hoffront'],['To the court the house is all of white tufa. Two doors lead to the great stair, one of the first parts to be built.','Zum Hof ist das Haus ganz aus weißem Tuff. Zwei Türen führen zur großen Treppe, einem der ersten Teile des Baus.']),()=>{
    for(const v of YARD){const u=C.c(v);for(const r of [LOW,HIGH]){fine.push(...t.win(C,u,r));for(const s of [-1.55,1.55])o.strips(C,[u+s],r[0]-.1,r===LOW?5.9:11.2,{w:.42})}t.ped(C,u,5.75,2.7,.95,'tri',{out:.14,t:.14})}
    for(const s of [-1.55,1.55]){const u=C.c(MID)+s;fine.push(...t.arched(C,u,1.1,1.75,3.55,{back:'door'}),...t.arched(C,u,7,1.75,3.6));loose('#33373a',IRON,()=>{block(C,u-1,u+1,7.9,7.98,.42,.34);for(let i=0;i<=8;i++)block(C,u-1+i*.25-.02,u-1+i*.25+.02,7.05,7.9,.4,.36)})}
    for(const s of [-3.3,-2.95,0,2.95,3.3])for(const [a,b] of [[2.2,5.9],[6.95,11.2]])o.strips(C,[C.c(MID)+s],a,b,{w:.34});loose('#d9cda9',PLAIN,()=>{const u=C.c(MID);block(C,u-.4,u+.4,11.05,11.85,.24);block(C,u-.65,u+.65,11.2,11.7,.16)})
  })
  k.using(story(['Wings','Flügel'],['Bautru’s son added the two wings towards the entrance in the late 17th century. The chapel stands beside the south wing. Vases line the balustrade over the cornice.','Bautrus Sohn fügte im späten 17. Jahrhundert die beiden Flügel zum Eingang hin an. An den Südflügel schließt die Kapelle an. Über dem Gesims reihen sich Vasen auf der Balustrade.']),()=>{
    for(const f of [NS,SN]){for(const x of WING){const u=f.c(x);for(const r of [LOW,HIGH]){fine.push(...t.win(f,u,r));for(const s of [-1.5,1.5])o.strips(f,[u+s],r[0]-.1,r===LOW?5.9:11.2,{w:.4})}t.ped(f,u,5.75,2.6,.9,'tri',{out:.14,t:.14})}const u=f.c(ARCH);fine.push(...t.arched(f,u,1.05,1.3,3,{back:'door'}),...t.arched(f,u,7.4,1.2,2.7));t.ped(f,u,5.55,2.4,1.05,'tri',{out:.14,t:.14});m.quoins(f,f===NS?.02:f.long-.02,.2,1.5,{w:.7})}
    for(const f of [NN,SS]){for(const x of [...WING,...f===NN?[19]:[18.4]]){const u=f.c(x);for(const r of [LOW,HIGH]){rough.push(...t.win(f,u,r,x>18?{w:1.35}:{}));t.chain(f,u,r[0]-.1,r===LOW?5.95:11.15,x>18?1.55:2,x>18?{l:.4}:{})}if(x<18){loose(STONE,PLAIN,()=>{block(f,u-1.4,u+1.4,.5,1.5,.05);for(const q of [-1,1])block(f,u+q*.42-.17,u+q*.42+.17,-2.6,-1,.05);block(f,u-.59,u+.59,-1,-.75,.05)});rough.push([f.at(u),-2.4,'round',.5,1.4,.35,'dark'])}}
      const u=f.c(ARCH);for(const y of [2.4,7.4]){rough.push(...t.arched(f,u,y,1.2,2.75));t.chain(f,u,y-.2,y+2.4,1.65)}for(const x of [-2.7,2.3,6.1,10.8,15.8]){t.strip(f,f.c(x),2.2,5.95);t.strip(f,f.c(x),6.95,11.2)}
      for(const e of [f.c(-9.2)])for(const [a,b] of [[2.2,5.95],[6.95,11.2]])t.strip(f,e,a,b);loose('#5a5c58',PLAIN,()=>block(f,f.c(16.6)-.07,f.c(16.6)+.07,-4,11.6,.2,.05))}
    for(const f of [NW,SW]){const c=f.long/2;fine.push([f.at(c),.05,'round',2,3.7,.4,'door'],...t.win(f,c,HIGH,{w:2}));loose(TRIM,PLAIN,()=>m.arch(f,c,.1,2.75,1.02,.32,.14,12));t.ped(f,c,5.55,3.6,1.15,'tri',{out:.18});for(const s of [-1.9,1.9])for(const [a,b] of [[2.2,5.9],[6.95,11.2]])o.strips(f,[c+s],a,b,{w:.45});loose('#d6caa8',PLAIN,()=>block(f,c-.6,c+.6,4.2,5.2,.12))
      for(const u of [.35,f.long-.35])for(const [a,b] of [[2.2,5.9],[6.95,11.2]])o.strips(f,[u],a,b,{w:.45})}
  })
  // Slate stone to the outside, tufa to the court: two bodies, one within the other's back.
  const roughRing=ring([[-9.4,-23.55],[20.6,-20.9],[27.6,-20],[27.6,36],[20.6,36.3],[-10.1,36.88],[-10.1,30],[19,30],[19,-17],[-9.4,-17]])
  k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid(roughRing,DEEP,E-.05,{openings:rough}))
  k.solid(ring([[-9.9,-23.6],[-8.9,-23.5],[-8.9,-13.9],[15.9,-13.9],[15.9,27.1],[-9.6,27.1],[-9.6,36.87],[-10.6,36.9],[-10.6,26.4],[15.2,26.4],[15.2,-13.2],[-9.9,-13.2]]),-.5,E,{openings:fine})
  k.using({ink:FOOT,kind:RUBBLE},()=>{k.solid(box(-10.55,34.4,-9.5,36.85),DEEP,-.45);k.solid(ring([[-9.85,-23.5],[-8.8,-23.45],[-8.8,-22],[-9.85,-22]]),DEEP,-.45)})
  for(const f of [C,NS,SN,NW,SW])t.bands(f,0,f.long,false);for(const f of [NN,SS])t.bands(f)
  for(const f of [C,NS,SN,NW,SW,NN,SS]){t.cornice(f);k.using({ink:'#c9c0a8',kind:PLAIN,loose:true},()=>block(f,-.4,f.long+.4,E-.02,E+.04,.5,-1.2))}
  t.rail(C,.6,C.long-.6,[-12,-8.4,-3.6,.6,3.4,10.6,13,16.6,20.2,24.4].map(v=>C.c(v)))
  for(const f of [NS,SN])t.rail(f,f===NS?0:.6,f===NS?f.long-.6:f.long,[-9.7,-7.4,-3.2,-1.9,2,6.3,10.8,12].map(u=>f.c(u)));for(const f of [NW,SW])t.rail(f,0,f.long,[.2,f.long/2-2.6,f.long/2+2.6,f.long-.2])
  t.rail(NN,1.6,NN.long,[-9.7,-7.4,-2.7,2,6.3,10.8,15.6].map(u=>NN.c(u)));t.rail(SS,0,SS.long-1.2,[-10.2,-7.4,-2.7,2,6.3,10.8,15.6].map(u=>SS.c(u)))
}

/** The low storey over the cornice with its dormers, the roofs and chimneys. */
function attic(k,m,o,t){
  const {loose,block}=m,{lines,up}=o,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  const aN=lean(20.6,-20.2,-9.1,-22.8),aS=lean(-9.8,36.2,20.6,35.6),W1=west(-9.1,-22.8,-13.9),W2=west(-9.8,27.1,36.2),c1=south(-13.9,-9.1,16),c2=north(27.1,-9.8,16),C=west(16,-13.9,27.1),G=east(26.3,-15,32)
  const body=ring([[-9.1,-22.8],[20.6,-20.2],[26.3,-20],[26.3,36],[20.6,35.6],[-9.8,36.2],[-9.8,27.1],[16,27.1],[16,-13.9],[-9.1,-13.9]]),open=[]
  for(const s of [-1.55,1.55])open.push(...t.arched(C,C.c(MID)+s,E+.95,.9,1.1,{rim:.16}))
  for(const [f,x] of [[aN,ARCH],[aS,ARCH],[c1,ARCH],[c2,ARCH],[aN,17.4],[aS,17.4]])open.push(...t.arched(f,f.c(x),E+.7,.95,1.35,{rim:.16}))
  k.solid(body,E-.1,A-.2,{openings:open});for(const f of [aN,aS,W1,W2,c1,c2,C,G])lines(f,[[A-.4,.18,.14],[A-.24,.26,.28]])
  // Flat strip of slate over the garden cornice.
  k.using({ink:SLATES,kind:SLATE},()=>{for(const [a,b] of [[-14,3.4],[10.6,31.5]])up(p(26.2,a,E+.55),p(26.2,b,E+.55),p(28.15,b,E),p(28.15,a,E))})
  loose(STONE,PLAIN,()=>{for(const v of [25.4,-5.2]){block(G,G.c(v)-.45,G.c(v)+.45,E+1.25,E+2.1,.05)}});loose('#4a4f52',GLASS,()=>{for(const v of [25.4,-5.2])block(G,G.c(v)-.28,G.c(v)+.28,E+1.4,E+1.95,.07)})
  const top=24.3,a=A-.05,x=.3
  k.using({ink:SLATES,kind:SLATE},()=>{
    // Main roof, hipped behind the towers; then the wings.
    const [R,S]=[p(21.1,-14.6,top),p(21.1,33,top)];up(p(16-x,-20,a),p(16-x,38,a),S,R);up(p(26.3+x,-20,a),p(26.3+x,38,a),S,R);up(p(16-x,-20,a),p(26.3+x,-20,a),R);up(p(16-x,38,a),p(26.3+x,38,a),S)
    for(const [n0,n1,s0,s1,w,r,q,y] of [[-22.8-x,-20.2-x,-13.9+x,-13.9+x,-9.1-x,-17.5,-5.4,22],[27.1-x,27.1-x,36.2+x,35.6+x,-9.8-x,31.8,-6.2,22.5]]){const T=p(q,r,y),U=p(20.6,r,y);up(p(w,n0,a),p(20.6,n1,a),U,T);up(p(w,s0,a),p(20.6,s1,a),U,T);up(p(w,n0,a),p(w,s0,a),T);loose(LEAD,PLAIN,()=>{for(const c of [p(w,n0,a+.05),p(w,s0,a+.05)])k.beam(c,T,.16,.14);k.beam(T,p(19.6,r,y),.26,.2)});const [e,,g]=T;loose('#6c7075',PLAIN,()=>{k.cone(e,g,.3,.14,y-.1,y+.5,8);k.cone(e,g,.12,.3,y+.5,y+.75,8);k.cone(e,g,.3,.1,y+.75,y+1.05,8);k.cone(e,g,.08,.2,y+1.05,y+1.4,8);k.cone(e,g,.2,.02,y+1.4,y+2,8)})}
    loose(LEAD,PLAIN,()=>k.beam(R,S,.28,.2))
  })
  for(const v of GARDEN)if(v!==-5.2)t.dorm(G,G.c(v),E+.5,16.4);for(const v of YARD)t.dorm(C,C.c(v));for(const f of [aN,aS])for(const u of WING)t.dorm(f,f.c(u));for(const f of [c1,c2])for(const u of WING)t.dorm(f,f.c(u));for(const f of [W1,W2])t.dorm(f,f.long/2)
  // Gables in the middle of the house: three windows between figures that carry the cornice.
  for(const [f,deep] of [[east(27.35,MID-4.05,MID+4.05),6],[west(15.75,MID-4.05,MID+4.05),5]]){
    const L=f.long,c=L/2,y=14.9,h=18.7,q=f.at,wins=[-1.83,0,1.83].flatMap(s=>t.arched(f,c+s,y+.75,.8,1.9,{rim:.14}));k.solid([q(0),q(L),q(L,-deep),q(0,-deep)],y,h,{openings:wins})
    for(const s of [-2.95,-.92,.92,2.95]){const [x_,y_,z_]=o.spot(f,c+s,.14,y+.95);m.figure(x_,y_,z_,2.1,{ink:TRIM,turn:f.turn+90,n:6})}lines(f,[[y,.28,.3],[h-.55,.14,.12],[h-.22,.28,.42]]);for(const s of [0,1]){const g=s?face(q(L),q(L,-deep)):face(q(0,-deep),q(0));lines(g,[[y,.28,.2],[h-.22,.28,.3]])}
    m.gable(f,h,21.1,{thick:.4,copeWide:.3,over:.35});loose(TRIM,PLAIN,()=>m.arch(f,c,19.75,19.75,.3,.2,.1,12,0,360));loose('#4a4f52',GLASS,()=>k.polygon(Array.from({length:10},(_,i)=>o.spot(f,c+Math.cos(i*.628)*.3,.03,19.75+Math.sin(i*.628)*.3))))
    o.hip([q(-.4,.1),q(-.4,-deep-.5),q(L+.4,-deep-.5),q(L+.4,.1)],q(c,.1),q(c,-deep-.5),h,21.15,{over:.04,gables:[1,1],ridge:LEAD})
  }
  // Lozenge of small wooden dormers higher up.
  for(const v of [28.5,21.9,18.3,14.8,-.6,-5.2,-9.6])t.wood(24.9,v,90,18.45);for(const v of [-10.4,-1.5,14.7,22.2])t.wood(17.3,v,270,18.2)
  for(const u of [-2.7,5.4,10.9,16.4]){t.wood(u,-21.1,0,17.6);t.wood(u,34.7,180,17.6)}for(const u of [-2.7,10.9])for(const [v,b] of [[-15.1,180],[28.5,0]])t.wood(u,v,b,17.6);for(const v of [-17.8,31.8])t.wood(v<0?-8:-8.7,v,270,17.6)
  for(const q of [[-3.9,-17.6,1.2,1.5,20,24.9],[9.8,-17.5,1.7,1.7,20,25],[9.1,31.9,1.7,1.7,20,25.2],[20.8,-15,2.3,1.2,20,26.6],[21,3.5,2.3,1.1,22,26.6],[20.4,10,2.3,1.1,21,26.6],[20.9,26.5,2,1.3,22,26.5],[20.8,33.4,1.8,1.1,20,26.2]])t.stack(...q)
}

/** The two great towers, dome and lantern. */
function towers(k,m,o,t){
  const {loose,block}=m,{spot}=o
  const tower=(u,v,axis,small,name)=>k.using(name,()=>{
    const [x,z]=P(u,v),r=6.85,q=6.35,walk=7.35,open=[],up=[],flats=[[bear(axis),3.8]]
    const f=side(x,z,r-.1,bear(axis),3.8),c=1.9;for(const [y,h] of [LOW,[7.5,3.45]])open.push(...t.win(f,c,[y,h],{w:2}));open.push(...t.win(f,c,[-.95,1.45],{w:1.6,cross:[]}))
    const L=(g,y0,y1)=>loose(STONE,PLAIN,()=>{const n=Math.round((y1-y0)/.5),e=(y1-y0)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const w=i%2?1.5:1.9;block(g,s<0?1.9-w:1.9+1.05,s<0?1.9-1.05:1.9+w,y0+i*e,y0+(i+1)*e,.06)}});L(f,2.1,6.4);L(f,7.2,11.4);loose(STONE,PLAIN,()=>{for(const [a,b] of [[1,2.1],[5.6,6.4],[11,11.5]])block(f,.2,3.6,a,b,.06)});for(const [a,b] of [[2.2,6.3],[7.4,11.4]])o.strips(f,[.3,3.5],a,b,{w:.4,out:.14})
    const g=side(x,z,q-.1,bear(axis),3.8);up.push(...t.win(g,c,[14.8,2.9],{w:2}));L(g,14,19);loose(STONE,PLAIN,()=>block(g,.4,3.4,17.8,19,.06))
    // Small windows of the inner stairs.
    for(const [b,ys,w=.7] of small){flats.push([bear(b),1.5]);const s=side(x,z,r,bear(b),1.5);for(const y of ys){const e=y>13?side(x,z,q,bear(b),1.5):s;(y>13?up:open).push(...t.win(e,.75,[y,1.25],{w,n:1,cross:[]}));t.chain(e,.75,y-.2,y+1.45,w+.05,{l:.2,h:.42});if(y>2&&y<13)t.ped(e,.75,y+1.4,1.5,.5,'tri',{out:.16,t:.12})}}
    const mine=flats.filter(([b],i)=>flats.findIndex(([d])=>d===b)===i)
    k.using({ink:SCHIST,kind:RUBBLE},()=>{k.solid(drum(x,z,r,mine,48),DEEP+2,12.1,{openings:open});k.cone(x,z,r+.5,r,DEEP,-3.6,48);k.solid(drum(x,z,q,mine,48),13.3,19.2,{openings:up})})
    loose(TRIM,PLAIN,()=>{const ringed=(y,h,a,b)=>k.cone(x,z,a,b,y,y+h,48);ringed(1.75,.3,r+.08,r+.16);ringed(6.4,.3,r+.06,r+.12);ringed(6.95,.25,r+.1,r+.2);ringed(11.4,.75,r+.05,r+.08);ringed(12.1,.3,r+.1,r+.3);ringed(12.75,.35,walk,walk+.2);ringed(13.1,.18,walk+.1,walk+.1);ringed(18.9,.35,q+.05,q+.15);ringed(19.6,.35,q+.75,q+.95)
      const N=44;for(let i=0;i<N;i++){const e=side(x,z,r,i*360/N,.34);block(e,0,.34,12.3,12.78,.55,-.1,.25);const h=side(x,z,q,i*360/N,.34);block(h,0,.34,19.15,19.62,.72,-.1,.3)}
      k.cone(x,z,r+.1,r+.2,12.3,12.8,48);k.cone(x,z,q+.1,q+.2,19.2,19.65,48)})
    for(let i=0;i<14;i++){const e=side(x,z,(walk-.12)*Math.cos(Math.PI/14),i*360/14,2*(walk-.12)*Math.sin(Math.PI/14));if(P(20.5,v<0?-14:32)&&Math.hypot(...e.at(e.long/2).map((w,j)=>w-P(21.5,v<0?-15.5:33)[j]))<3)continue;m.balustrade(e,0,e.long,13.2,{h:.95,step:.36,every:9});const w=e.at(0);if(i%2)t.urn(w[0],14.2,w[1],1)}
    o.bell(x,z,[[q+.98,19.95],[6.45,20.35],[6.1,21.1],[5.7,22.1],[5.1,23.4],[4.3,24.7],[3.3,25.7],[2.2,26.3],[1.7,26.5]],{ink:SLATES,n:48})
    // The lantern of lead: a round gallery, eight arches and a small dome.
    k.using({ink:LEAD,kind:PLAIN},()=>{k.cone(x,z,1.75,1.75,26.3,27,20);k.cone(x,z,1.8,2.15,26.9,27.2,20)});loose('#3f464c',IRON,()=>{for(let i=0;i<20;i++){const a=i/20*6.2832,b=(i+1)/20*6.2832,p=(w,y)=>[x+Math.sin(w)*2.05,y,z-Math.cos(w)*2.05];k.beam(p(a,28.15),p(b,28.15),.05);k.beam(p(a,27.2),p(a,28.15),.04)}})
    loose(LEAD,PLAIN,()=>{for(let i=0;i<8;i++){const a=(i+.5)*45,e=side(x,z,1.42,a-22.5,1.18);k.cone(x+Math.sin(a/57.3)*1.45,z-Math.cos(a/57.3)*1.45,.17,.15,27.2,30.4,6);m.arch(e,.59,29.6,29.6,.42,.2,.05,6)}k.cone(x,z,1.55,1.6,30.2,30.7,20);k.cone(x,z,1.7,1.9,30.7,30.95,20)})
    o.bell(x,z,[[1.75,30.95],[1.62,31.6],[1.25,32.3],[.7,32.75],[.15,32.95]],{ink:LEAD,kind:PLAIN,n:20});m.finial(x,33,z,2.6)
  })
  tower(27,-18.8,77,[[340,[3.4,7.9,-2.6]],[312,[3.4,7.9]],[150,[3,8.2,15.2]]],story(['North tower','Nordturm'],['With the great stair it was the first part of the new castle, begun in 1539. A tall chimney rises beside its lantern.','Mit der großen Treppe war er der erste Teil des neuen Schlosses, begonnen 1539. Neben der Laterne ragt ein hoher Kamin auf.']))
  tower(26.8,36.4,104,[[205,[3.2,7.9,15.4]],[184,[3.2,7.9,15.4]],[30,[3,8.2,15.2]]],story(['South tower','Südturm'],['Built after 1636 for Guillaume de Bautru as the twin of the north tower, a century younger.','Nach 1636 für Guillaume de Bautru als Zwilling des Nordturms gebaut, ein Jahrhundert jünger.']))
  t.stack(27.9,-22.9,1.3,2,22,28.6)
}

/** One of the two pavilions at the entrance, standing in the water. */
function pavilion(k,m,o,t,s){
  const {loose,block}=m,{lines}=o,[u0,v0,u1,v1]=s?[-46.9,26.4,-36.8,37.4]:[-43.5,-27,-33.1,-16.6],T=7.6,open=[],yard=[],W=west(u0,v0,v1),O=east(u1,v0,v1),N=north(v0,u0,u1),S=south(v1,u0,u1)
  k.using(story(['Entrance pavilion','Eingangspavillon'],['Two small houses with steep roofs stand in the corners of the moat beside the gate. They belong to the work of the late 17th century.','Zwei kleine Häuser mit steilen Dächern stehen in den Ecken des Grabens neben dem Tor. Sie gehören zum Bau des späten 17. Jahrhunderts.']),()=>{
    const inner=s?N:S;for(const f of [W,O,N,S]){const list=f===inner||f===O?yard:open,L=f.long,ax=[L*.26,L*.74]
      for(const u of ax)for(const [y,h] of [[1.1,2],[4.35,2.35]]){list.push(...t.win(f,u,[y,h],{w:1.15,n:1,cross:[],panes:4,rim:.12}));if(list===open)t.chain(f,u,y-.3,y+h+.35,1.4,{l:.32,h:.42})}
      if(list===open){for(const u of ax){loose(STONE,PLAIN,()=>{block(f,u-.95,u+.95,-.55,.45,.05);if(!(s&&f===W)){for(const q of [-1,1])block(f,u+q*.42-.18,u+q*.42+.18,-3.8,-2.3,.06);block(f,u-.6,u+.6,-2.35,-2.05,.06)}});if(s&&f===W)open.push(...t.win(f,u,[-3.7,2.1],{w:1.3,cross:[.6]}));else open.push([f.at(u),-3.6,'round',.48,1.25,.3,'dark'])}for(const [a,b] of [[-4.6,.4],[.9,3.6],[4.2,7]])for(const u of [.01,L-.01])m.quoins(f,u,a,b,{ink:STONE,w:.75,h:.45})}
      for(const u of [.3,L/2,L-.3])for(const [a,b] of [[.75,3.6],[4.2,7]])o.strips(f,[u],a,b,{w:.4});lines(f,[[.35,.26,.16],[3.65,.16,.12],[3.95,.22,.18],[7,.14,.1],[T-.32,.34,.34]]);loose(STONE,PLAIN,()=>block(f,0,L,3.7,4.05,.05))}
    k.using({ink:SCHIST,kind:RUBBLE},()=>k.solid(s?box(u0,v0+.5,u1-.5,v1):box(u0,v0,u1-.5,v1-.5),DEEP,T-.05,{openings:open}))
    k.solid(s?ring([[u0+.03,v0],[u1,v0],[u1,v1-.03],[u1-1,v1-.03],[u1-1,v0+1],[u0+.03,v0+1]]):ring([[u0+.03,v1],[u1,v1],[u1,v0+.03],[u1-1,v0+.03],[u1-1,v1-1],[u0+.03,v1-1]]),-.6,T,{openings:yard})
    const vm=s?32:-21.8,e=.45,b=(d,y)=>[[u0-e+d,v0-e+d],[u1+e-d,v0-e+d],[u1+e-d,v1+e-d],[u0-e+d,v1+e-d]].map(([u,v])=>{const [x,z]=P(u,v);return [x,y,z]}),a=b(0,T-.05),c=b(1.1,T+1.05),[r,q]=(s?[-43.6,-40.4]:[-40,-36.8]).map(u=>{const [x,z]=P(u,vm);return [x,s?14.2:13.8,z]})
    k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++)o.up(a[i],a[(i+1)%4],c[(i+1)%4],c[i]);o.up(c[0],c[1],q,r);o.up(c[1],c[2],q);o.up(c[2],c[3],r,q);o.up(c[3],c[0],r)});loose(LEAD,PLAIN,()=>{k.beam(r,q,.25,.2);for(const [i,j] of [[c[0],r],[c[3],r],[c[1],q],[c[2],q]])k.beam(i,j,.12,.1);for(const w of [r,q])k.cone(w[0],w[2],.12,.02,w[1],w[1]+.7,6)})
    const um=(u0+u1)/2,vv=(v0+v1)/2;t.wood(u0+1,vv,270,T+1.2);t.wood(u1-1,vv,90,T+1.2);for(const d of [-2.6,2.6]){t.wood(um+d,v0+1,0,T+1.2);t.wood(um+d,v1-1,180,T+1.2)}
    s?t.stack(-40.6,36.7,1.6,1.1,7,14.7):t.stack(-38.6,-23.2,2.3,1.2,10,15)
  })
}

/** The court on its island, the gates and the curtain walls. */
function court(k,m,o,t){
  const {loose,block}=m,{lines}=o
  k.using({ink:FOOT,kind:RUBBLE},()=>{k.solid(ring([[-41.9,-23.2],[-9,-23.2],[14,-20.5],[26,-19],[26,36],[-9.6,36],[-9.6,34.4],[-42.9,34.4],[-42.9,26],[-41.9,-17]]),DEEP,-.02)
    k.solid(box(-33.2,-23.4,-9.9,-22.7),DEEP,3.2);k.solid(box(-19.4,34,-10.5,34.6),DEEP,2.9);k.solid(box(-33,34,-26.4,34.6),DEEP,2.4);k.solid(box(-33.2,-27,-29.4,-23.4),DEEP,2.6);k.solid(box(-36.9,34,-32.6,37.2),DEEP,2.4)})
  loose(SAND,CLOTH,()=>k.lid(ring([[-41.5,-22.7],[-9.9,-22.7],[-9.9,-13],[15.2,-13],[15.2,26.4],[-10.6,26.4],[-10.6,34],[-42.5,34]]),.02));loose('#dcd3bd',PAVING,()=>{for(const v of [-9.3,22.3])k.lid(box(-40.5,v-.25,-.5,v+.25),.06)})
  loose(TRIM,PLAIN,()=>{for(const [a,b,c,d,y] of [[-33.2,-23.45,-9.9,-22.6,3.2],[-19.4,33.9,-10.5,34.7,2.9],[-33,33.9,-26.4,34.7,2.4]])k.solid(box(a,b,c,d),y,y+.16)});k.using({ink:SLATES,kind:SLATE},()=>{k.solid(box(-33.2,-27.2,-29.2,-23),2.6,2.8);k.solid(box(-37,33.6,-32.4,37.4),2.4,2.6)})
  for(const f of [F(-42.1,-16.6,-42.35,-.2),F(-42.5,9.2,-42.8,26.4)])m.balustrade(f,0,f.long,0,{h:1,step:.4,every:3.3,out:-.25})
  // Terrace along the fronts with steps to the doors and an iron rail.
  k.using({ink:STONE,kind:ASHLAR},()=>{k.solid(ring([[-9.7,-13.2],[-9.7,-10.8],[13.1,-10.8],[13.1,24.1],[-10.4,24.1],[-10.4,26.4],[15.2,26.4],[15.2,-13.2]]),-.3,.95,{top:['#d8ceb6',PAVING]})
    k.stairs([...P(10.6,7),0],[...P(13.1,7),.95],7.4,{solidTo:-.2,tread:.42});k.stairs([...P(-11.9,-12),0],[...P(-9.7,-12),.95],2.3,{solidTo:-.2,tread:.36});k.stairs([...P(-12.6,25.25),0],[...P(-10.4,25.25),.95],2.3,{solidTo:-.2,tread:.36})})
  loose('#34383b',IRON,()=>{for(const [a,b] of [[[-9.6,-10.9],[13.2,-10.9]],[[13.2,-10.9],[13.2,3.2]],[[13.2,10.8],[13.2,24.2]],[[13.2,24.2],[-10.3,24.2]]]){const f=face(P(...a),P(...b)),n=Math.round(f.long/.9);for(const y of [1.12,1.85])k.beam(o.spot(f,0,0,y),o.spot(f,f.long,0,y),.05);for(let i=0;i<=n;i++)k.beam(o.spot(f,i*f.long/n,0,.95),o.spot(f,i*f.long/n,0,1.85),.045)}})
  loose('#3a3a38',PLAIN,()=>{for(const [f,list] of [[south(-10.8,-9.7,13.1),[1,6,11]],[north(24.1,-10.4,13.1),[1,6,11]],[west(13.1,-10.8,24.1),[-7,-3,1.5,12.6,17,21]]])for(const u of list)k.polygon(Array.from({length:8},(_,i)=>o.spot(f,f.c(u)+Math.cos(i/7*Math.PI)*.5,.02,.08+Math.sin(i/7*Math.PI)*.5)))})
  k.using(story(['Monumental gate','Prunktor'],['The gate lies on the axis of the house. It carries the arms of the Walsh family and their emblem, a wounded swan pierced by an arrow.','Das Tor liegt in der Achse des Hauses. Es trägt das Wappen der Familie Walsh und ihr Zeichen, einen verwundeten Schwan, von einem Pfeil durchbohrt.']),()=>{
    const f=west(-43.2,.4,8.6),L=f.long,c=L/2,a=1.8,hole=[[c+a,-.1],[c+a,6.5]];for(let i=1;i<10;i++){const s=(1-i/5)*a;hole.push([c+s,6.5+1*Math.sqrt(1-(s/a)**2*.9)])}hole.push([c-a,6.5],[c-a,-.1])
    k.plate(f.frame(c,-.95),[[-c,-.3],[-a,-.3],...hole.slice(1,-1).reverse().map(([u,y])=>[u-c,y]),[a,-.3],[c,-.3],[c,8.5],[-c,8.5]],[],1.9)
    for(const g of [f,Object.assign(east(-41.3,.4,8.6))]){loose(TRIM,PLAIN,()=>{for(const u of [1.05,L-1.05]){for(let i=0;i<12;i++)block(g,u-.62,u+.62,1.1+i*.47,1.1+i*.47+.42,.26);block(g,u-.9,u+.9,0,1,.34);block(g,u-.7,u+.7,6.75,7.4,.36);block(g,u-.85,u+.85,7.35,7.55,.46);block(g,u-.6,u+.6,7.9,8.4,.16);for(const s of [-1,1])m.arch(g,u+s*.55,7.05,7.05,.12,.12,.4,7,0,360)}for(let i=0;i<9;i++){const p=j=>{const s=(1-j/4.5)*(a+.3);return o.spot(g,c+s,.1,6.6+1.05*Math.sqrt(Math.max(0,1-(s/(a+.3))**2*.9)))};k.beam(p(i),p(i+1),.3,.32)}})
      loose('#d6caa8',PLAIN,()=>{block(g,c-.45,c+.45,7.45,8.45,.42);block(g,c-.28,c+.28,7.25,7.5,.36);for(const s of [-1,1])k.beam(o.spot(g,c+s*.5,.2,7.9),o.spot(g,c+s*1.3,.2,8.5),.25,.4)});lines(g,[[7.6,.14,.12],[8.5,.2,.3],[8.7,.25,.65],[8.95,.3,.95]],{from:-.2,to:L+.2})}
    loose(TRIM,PLAIN,()=>k.solid(box(-44,-.4,-40.5,9.4),8.95,9.25));k.using({ink:'#a9b0b5',kind:PLAIN},()=>m.hood([...box(-44,-.4,-40.5,9.4)].reverse(),[[0,9.25],[1.3,9.7]],{ink:'#a9b0b5',seams:0}))
    // Scrolls that lean against its sides.
    loose(STONE,PLAIN,()=>{for(const [v,s] of [[.4,-1],[8.6,1]]){const p=(d,y)=>{const [x,z]=P(-42.3,v+s*d);return [x,y,z]};for(const [a,b,c_,d] of [[.95,1.3,.5,2],[.5,2,.25,3.2],[.25,3.2,.12,4.6]])k.beam(p(a,b),p(c_,d),.8,.5);k.beam(p(-.1,.55),p(1.4,.55),1.3,1.1);const [x,z]=P(-42.3,v+s*.85);k.cone(x,z,.55,.55,1,1.75,9)}})
    loose('#26292c',IRON,()=>{const g=west(-42.3,.4,8.6);for(let i=0;i<=16;i++){const u=c-a+i*a/8;block(g,u-.025,u+.025,.05,3.9,.03,-.03)}for(const y of [.25,1.1,3.7,4.1])block(g,c-a,c+a,y,y+.07,.04,-.04);for(let i=1;i<12;i++){const w=i/12*Math.PI,s=Math.cos(w),R=Math.min(a/Math.max(.01,Math.abs(s)),(3.2-.3*s*s)/Math.sin(w));k.beam(o.spot(g,c+s*.7,0,4.15+Math.sin(w)*.7),o.spot(g,c+s*R*.98,0,4.15+Math.sin(w)*R*.95),.045)}m.arch(g,c,4.15,4.15,.66,.06,.03,10)})
  })
  // Side gate to the south bridge.
  for(const u of [-25.9,-20]){const [x,z]=P(u,34.3),g=frame(x,z,D.turn);k.box(g,1.5,1.7,DEEP,5);loose(TRIM,PLAIN,()=>{k.box(g,1.8,2,.1,.5);k.box(g,1.75,1.95,3.7,3.9);k.box(g,2.1,2.3,4.6,5.1)});k.using({ink:'#a9b0b5',kind:PLAIN},()=>k.cone(x,z,1.5,.05,5.1,5.8,4))}
}

function moat(k,m,o){
  const {loose,block}=m
  k.water(basin(),WATER)
  // Banks: a wall towards the water, low breastworks towards the entrance and the south.
  const W=basin(),X=basin(3.6),n=4,tops=[-.15,-1.1,-.75,-.05]
  for(let i=0;i<n;i++){const j=(i+1)%n;k.using({ink:FOOT,kind:RUBBLE,loose:true},()=>k.solid([W[i],W[j],X[j],X[i]],DEEP,tops[i],{top:[i%2?SAND:'#7d8a55',CLOTH]}))}
  k.using({ink:'#a39c8d',kind:RUBBLE,loose:true},()=>{const Y=basin(.6),run=(a,b,c,d,y0,y1)=>k.solid([a,b,c,d],y0,y1),mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
    // West side, open where the bridge arrives.
    for(const [s,e] of [[0,.465],[.53,1]])run(mix(W[3],W[0],s),mix(W[3],W[0],e),mix(Y[3],Y[0],e),mix(Y[3],Y[0],s),-.2,.8);for(const [s,e] of [[0,.62],[.665,1]])run(mix(W[2],W[3],s),mix(W[2],W[3],e),mix(Y[2],Y[3],e),mix(Y[2],Y[3],s),-.9,-.25);run(W[0],W[1],Y[1],Y[0],-.3,.1)
  })
  /** A bridge of round arches from a to b. */
  const bridge=(a,b,w,y0,y1,holes,{rail=.8,span=.74}={})=>{
    const f=face(a,b),L=f.long,e=L/holes,edge=[[-L/2,DEEP]];for(let i=0;i<holes;i++){const c=-L/2+(i+.5)*e,r=e*span/2,s=y0-1-r*.92;edge.push([c-r,DEEP]);for(let j=0;j<=8;j++){const q=Math.PI*(1-j/8);edge.push([c+Math.cos(q)*r,s+Math.sin(q)*r*.92])}edge.push([c+r,DEEP])}edge.push([L/2,DEEP],[L/2,y1],[-L/2,y0])
    k.using({ink:'#b5ab96',kind:RUBBLE},()=>k.plate(f.frame(L/2),edge,[],w));const g=s=>f.part(0,L,s*(w/2-.2)),p=(q,u,y)=>{const [x,z]=q.at(u);return [x,y,z]}
    k.using({ink:'#b0a795',kind:RUBBLE,loose:true},()=>{for(const s of [-1,1])k.beam(p(g(s),0,y0+rail/2),p(g(s),L,y1+rail/2),.42,rail)});loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){k.beam(p(g(s),0,y0+rail+.06),p(g(s),L,y1+rail+.06),.55,.14);const h=s>0?f.part(0,L,w/2):face(f.at(L,-w/2),f.at(0,-w/2));for(let i=0;i<holes;i++)m.arch(h,(i+.5)*e,y0-1-e*span*.46,y0-1-e*span*.46,e*span/2,.3,.04,8)}})
    loose(SAND,CLOTH,()=>{const q=[f.at(0,-w/2+.4),f.at(L,-w/2+.4),f.at(L,w/2-.4),f.at(0,w/2-.4)];o.up(...[[q[0],y0],[q[1],y1],[q[2],y1],[q[3],y0]].map(([[x,z],y])=>[x,y+.04,z]))})
    k.using({ink:'#b0a795',kind:ASHLAR,loose:true},()=>{for(let i=1;i<holes;i++)for(const s of [-1,1]){const [x,z]=f.at(i*e,s*(w/2+.15));k.cone(x,z,.55,.5,DEEP,y0-2.6,4);k.cone(x,z,.5,.05,y0-2.6,y0-1.7,4)}})
  }
  k.using(story(['Bridges','Brücken'],['Three stone bridges cross the moat, which remains from the castle that the Brie family was allowed to fortify in 1481.','Drei Steinbrücken führen über den Graben. Er blieb von der Burg, die die Familie Brie 1481 befestigen durfte.']),()=>{
    bridge(P(-63.6,3.6),P(-43.6,4.5),5,.05,.05,5);bridge(P(-23.3,34.6),P(-24.8,55.3),4,.05,-.6,5);bridge(P(28.2,6.3),P(49.2,7),4.6,-1,-1,5)
  })
  // The fence of crossed laths on the garden side.
  loose('#4d4138',WOOD,()=>{for(const [a,b] of [[[51.5,-34],[51.5,1.4]],[[51.8,8.3],[51.8,50]]]){const f=face(Q.P(...a),Q.P(...b)),n=Math.round(f.long/1.1),e=f.long/n;k.beam(o.spot(f,0,0,-.2),o.spot(f,f.long,0,-.2),.08);for(let i=0;i<n;i++){k.beam(o.spot(f,i*e,0,-1.1),o.spot(f,(i+1)*e,0,0),.07);k.beam(o.spot(f,(i+1)*e,0,-1.1),o.spot(f,i*e,0,0),.07)}}})
}

const MOAT=basin(1.2),RIM=basin(6)
export const castle=surveyed({
  id:'serrant',name:['Château de Serrant','Schloss Serrant'],place:['Saint-Georges-sur-Loire, France','Saint-Georges-sur-Loire, Frankreich'],spot:[-.74383,47.41521],zero:57,survey:170,office:'fr',park:130,reach:170,themes:[['5',['Renaissance','Renaissance']],['6',['Baroque','Barock']]],
  clear:clearOf([...BARE,RIM]),
  level:[[MOAT,DEEP],[RIM,(x,z)=>x*.8846+z*.4664>44?-1.15:x*.8846+z*.4664<-60?-.1:z*.8846-x*.4664>0?-.8:-.2]],
  look:{loose:true,wall:['#d8ccb2',6],trim:'#e4d9c0',windows:{wide:.95,high:1.6,every:4,story:3.2},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its roofs, towers and domes. Fronts, dormers, chimneys, gate and bridges are drawn by hand after photographs, to about half a metre. The level of the water is read off photographs. Estimated are the south side of the south wing, drawn like the north side of its twin, the small windows on the backs of the towers and the sides of the pavilions towards the wings. Carvings and figures are simplified, and the inside, with the chapel, is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der Dächer, Türme und Kuppeln. Fronten, Gauben, Kamine, Tor und Brücken sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Der Wasserstand ist aus Fotografien abgelesen. Geschätzt sind die Südseite des Südflügels, gezeichnet wie die Nordseite seines Gegenstücks, die kleinen Fenster an den Rückseiten der Türme und die Seiten der Pavillons zu den Flügeln hin. Schmuck und Figuren sind vereinfacht, das Innere mit der Kapelle fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle in its moat between the avenue and the park.','Das Schloss in seinem Graben zwischen Allee und Park.']]],
  mini:{view:[[0,8,0],330,30,150],foot:-6},home:[[-2,8,0],322,15,128],cover:[[-2,9,0],325,15,112],
  sights:[[['Garden front','Gartenfront'],[24,11,14],118,3,84],[['Entrance','Eingang'],[-8,8,-2],298,8,104],[['Court','Hof'],[4,9,0],275,16,62],[['North wing and moat','Nordflügel und Graben'],[7,7,-15],22,4,40],[['South bridge and pavilion','Südbrücke und Pavillon'],[-28,5,8],252,8,76],[['From above','Von oben'],[0,2,0],300,52,150]],
  story:[['The Brie family received leave from the king in 1481 to fortify their house, and the moat is still there. In 1539 Péan de Brie, back from the wars in Italy, began a new castle with Jean Delespine, an architect of Angers. The money ran out when the great stair, the north tower and half of the main house stood.','Die Familie Brie erhielt 1481 vom König die Erlaubnis, ihren Sitz zu befestigen, der Graben besteht noch. 1539 begann Péan de Brie nach der Rückkehr aus den Kriegen in Italien ein neues Schloss mit dem Architekten Jean Delespine aus Angers. Als die große Treppe, der Nordturm und das halbe Haupthaus standen, ging das Geld aus.'],
    ['Guillaume de Bautru bought Serrant in 1636 and completed the house and the south tower after the old plan, a hundred years later. His son added the two wings, the two pavilions and the gate.','Guillaume de Bautru kaufte Serrant 1636 und vollendete Haus und Südturm nach dem alten Plan, hundert Jahre später. Sein Sohn fügte die beiden Flügel, die beiden Pavillons und das Tor hinzu.'],
    ['In 1749 the castle went to the Walsh family, shipowners of Nantes who came from Ireland, and in 1830 by marriage to the La Trémoille family, who had it restored by Lucien Magne from 1894. Their library holds 12,000 volumes. The castle is still lived in.','1749 ging das Schloss an die Familie Walsh, Reeder in Nantes irischer Herkunft, und 1830 durch Heirat an die Familie La Trémoille, die es ab 1894 von Lucien Magne erneuern ließ. Ihre Bibliothek zählt 12.000 Bände. Das Schloss ist bis heute bewohnt.']],
  sources:[['Château de Serrant: history','https://www.chateau-serrant.net/en/histoire-du-chateau'],['Les Châteaux de la Loire: Château de Serrant','https://leschateauxdelaloire.org/en/chateaux/chateau-de-serrant-2/']]
})
