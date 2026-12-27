import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {chance,ruins} from './ruin.js'
import {ASHLAR,at,BRICK,CLOTH,EARTH,frame,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. u runs along the wings to the east-south-east,
// v from the outer yard to the south-south-west. 0 is 130 m above the sea, the level of the yards; the dry moat lies at -4 to -6.
const D=turned(0,0,118),{P,F,box,ring,bear}=D
const STONE='#b5afa1',TRIM='#d9d2c0',LIME='#d3cab8',PALE='#e0d8c4',TILE='#7f6156',SLATES='#5b6068',LEAD='#a9a89f',BRICKS='#94705f',GREY='#9c968a',GRASS='#76884f',HEDGE='#48602f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[8,-60],[52,-38],[50,-20],[42,-14],[44,-8],[31,6],[19,34],[10,34],[-22,19],[-27,14],[-14,-10],[-18,-22],[-12,-34],[-4,-36]]]
const PIT=ring([[-22.6,-20.4],[-15.6,-20.4],[-14.6,-25],[-11.4,-20],[-13,-9.2],[-22.6,-9.4]])
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k,ground,props){k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#6b7078'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,ground,props,r:ruins(k,ground)};Object.assign(kit,tools(kit))
  keep(kit);lodge(kit);eastWing(kit);southWing(kit);gate(kit);yardWings(kit);moat(kit);yard(kit)
})}

function tools({k,m,o}){
  const {loose,block}=m,p=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]}
  /** One side of a roof between an edge below [u, v, y] pair and one above. */
  let skin={ink:TILE,kind:TILES}
  const slate=draw=>{const a=skin;skin={ink:SLATES,kind:SLATE};draw();skin=a}
  const slope=(a,b,c,d)=>k.using(skin,()=>o.up(...(c.every((v,i)=>Math.abs(v-d[i])<.01)?[a,b,c]:[a,b,d,c]).map(q=>p(...q))))
  const crest=(a,b,ink=skin.kind===SLATE?LEAD:'#b09a80')=>loose(ink,PLAIN,()=>k.beam(p(...a),p(...b),.3,.2))
  /** A roof over a box, its ridge along u or v at `mid`; low and low2: eaves on both sides; ends: metres of hip, 0 for a gable wall. */
  const over=([u0,v0,u1,v1],y,top,{along='u',ends=[0,0],mid,out=.35,low=y}={})=>{
    const U=along==='u',a=U?u0:v0,b=U?u1:v1,c=U?v0:u0,d=U?v1:u1,h=mid??(c+d)/2,q=(s,t,e)=>U?[s,t,e]:[t,s,e],A=ends[0]?a-out:a-.12,B=ends[1]?b+out:b+.12,r0=q(ends[0]?a+ends[0]:A,h,top),r1=q(ends[1]?b-ends[1]:B,h,top),C=c-out,E=d+out,e1=y-(top-y)/(h-c)*out,e2=low-(top-low)/(d-h)*out
    slope(q(A,C,e1),q(B,C,e1),r0,r1);slope(q(A,E,e2),q(B,E,e2),r0,r1);if(ends[0])slope(q(A,C,e1),q(A,E,e2),r0,r0);if(ends[1])slope(q(B,C,e1),q(B,E,e2),r1,r1);crest(r0,r1);if(ends[0])for(const e of [q(A,C,e1),q(A,E,e2)])crest(e,r0);if(ends[1])for(const e of [q(B,C,e1),q(B,E,e2)])crest(e,r1)
  }
  /** The wall under a gable, its point at `mid` along the face. */
  const gable=(f,y,top,{mid=f.long/2,y2=y,thick=.6,cope=true}={})=>{const L=f.long/2;k.plate(f.frame(L,-thick/2),[[-L,Math.min(y,y2)-.4],[L,Math.min(y,y2)-.4],[L,y2],[mid-L,top],[-L,y]],[],thick);if(cope)loose(TRIM,PLAIN,()=>{const g=(u,v)=>o.spot(f,u,-thick/2,v);k.beam(g(-.1,y+.12),g(mid,top+.2),thick+.15,.22);k.beam(g(mid,top+.2),g(f.long+.1,y2+.12),thick+.15,.22)})}
  const hole=(f,c,y,w=.4,h=.7,back='dark')=>[f.at(f.c?f.c(c):c),y,'rect',w,h,.35,back]
  /** A window with dressed stones; panes: bars of its casement. */
  const win=(f,c,y,w,h,{back='pane',panes=true,rim=.2,sill=true}={})=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>{const n=Math.max(2,Math.round(h/.45)),e=h/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=u+s*w/2,b=a+s*(i%2?rim*1.8:rim);block(f,Math.min(a,b),Math.max(a,b),y+i*e+.01,y+(i+1)*e-.01,.035)}block(f,u-w/2-rim,u+w/2+rim,y+h,y+h+.26,.04);if(sill)block(f,u-w/2-rim,u+w/2+rim,y-.16,y,.09)});if(panes&&back==='pane')loose('#d8d6cd',PLAIN,()=>{block(f,u-.03,u+.03,y,y+h,-.24,-.32);for(const t of [.36,.7])block(f,u-w/2,u+w/2,y+h*t-.025,y+h*t+.025,-.24,-.32)});return [f.at(u),y,'rect',w,h,.35,back]}
  const shutters=(f,c,y,w,h)=>{const u=f.c?f.c(c):c;loose('#e3e1da',PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*w/4-w/4+.02,u+s*w/4+w/4-.02,y,y+h,.05);for(let i=1;i<6;i++)block(f,u+s*w/4-w/4+.08,u+s*w/4+w/4-.08,y+h*i/6-.02,y+h*i/6+.02,.07)}});return win(f,c,y,w,h,{panes:false})}
  const stack=(u,v,l,w,y0,y1,ink=BRICKS)=>{const g=frame(...P(u,v),D.turn);k.using({ink,kind:BRICK},()=>k.box(g,l,w,y0,y1-.2));loose(ink,PLAIN,()=>{k.box(g,l+.18,w+.18,y1-.55,y1-.4);k.box(g,l+.24,w+.24,y1-.2,y1)});loose('#33302c',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.03))}
  /** A round tower or turret with a pointed roof: windows [bearing in the plan, foot, w, h]. */
  const tower=(u,v,q,y0,eaves,tip,{list=[],n=26,stem,ink=STONE,kind=RUBBLE}={})=>{
    const [x,z]=P(u,v),flat=new Map();for(const [b,,w] of list)flat.set(b,Math.max(flat.get(b)||0,w+.45))
    k.using({ink,kind},()=>k.solid(drum(x,z,q,[...flat].map(([b,w])=>[bear(b),w]),n),y0,eaves,{openings:list.map(([b,y,w,h])=>{const f=side(x,z,q,bear(b),flat.get(b));return win(f,f.long/2,y,w,h,{rim:.13,panes:false,back:'dark'})})}))
    if(stem)loose(TRIM,ASHLAR,()=>{for(let i=0;i<4;i++)k.cone(x,z,q*(.45+i*.15),q*(.6+i*.15),y0-stem+i*stem/4,y0-stem+(i+1)*stem/4,20)})
    if(tip){loose(TRIM,PLAIN,()=>k.cone(x,z,q+.03,q+.2,eaves-.3,eaves,n));o.bell(x,z,[[q+.3,eaves-.05],[q*.86,eaves+(tip-eaves)*.16],[.05,tip]],{n});loose('#c9ccc9',PLAIN,()=>k.cone(x,z,.16,.03,tip-.45,tip+.45,7))}
    return [x,z]
  }
  const holes=(f,ys,step=2.3,from=1)=>loose('#4b463d',PLAIN,()=>ys.forEach((y,i)=>{for(let u=from+(i%2)*step*.45;u<f.long-.4;u+=step*(1+.3*chance(u,y)))block(f,u,u+.16,y,y+.18,.012)}))
  return {p,slope,slate,crest,over,gable,hole,win,shutters,stack,tower,holes}
}

/** The keep with its steep roof, its stair tower and its turrets. */
function keep({k,m,o,p,slope,slate,crest,hole,win,stack,tower,holes}){
  const {loose,block}=m,W=7.4,M=16.6,E=20.4,N=-20.3,S=-13
  k.using(story(['Keep','Wohnturm'],['The keep served both for defence and as a dwelling. In the late 15th century Imbert de Batarnay raised it to about 30 metres and gave it a roof with watch turrets.','Der Turm diente der Verteidigung und zum Wohnen. Im späten 15. Jahrhundert ließ Imbert de Batarnay ihn auf etwa 30 Meter erhöhen und mit einem Dach samt Wachtürmchen versehen.']),()=>{
    const w=west(W,N,S),s=south(S,W,M),n=north(N,W,E),e=east(E,N,S+.4),s2=south(S+.4,M,E)
    k.solid(box(W,N,M,S),-3,18,{openings:[win(w,-14.7,14.2,.55,1.1),win(w,-14.7,9.6,.5,.9),[w.at(w.c(-15.2)),17.05,'rect',.95,.8,.5,'dark'],win(s,11.3,13.6,.6,1.05),win(s,11.3,8.9,.6,.95),[s.at(s.c(9.9)),.1,'round',1.25,2.7,.6,'door'],win(n,12,14,.6,1.2),win(n,12.4,8.8,.7,1.4)]})
    k.solid(box(M-.1,N+.4,E,S+.4),-5,17.7,{openings:[win(e,-16.8,14,.7,1.3),hole(s2,18.9,14.8,.3,.8),win(north(N+.4,M,E),18.6,11,.6,1.1)]})
    for(const [f,l] of [[w,[0,w.long]],[s,[0]],[e,[0,e.long]],[n,[0]]])for(const u of l)m.quoins(f,u,.2,17.8,{w:.62,h:.46});for(const f of [w,s,n])o.lines(f,[[17.75,.25,.16]]);holes(w,[3.4,6.6,9,12.2,16],1.7);holes(s,[7,11,16],1.7);holes(e,[4,8,12,16],1.6)
    // What is left of a corner turret and the patches of plaster.
    loose(STONE,RUBBLE,()=>{const [x,z]=P(W,S);k.cone(x,z,.25,.75,10.4,11.3,9);k.cone(x,z,.75,.35,11.3,12,9)});loose(LIME,PLASTER,()=>{block(s,3.4,5.6,15.6,17.4,.03);block(s,1.2,5.8,1.2,4.8,.03)})
    // Steep roof with four sides, and the lower one of the eastern part against it.
    slate(()=>{const a=W-.35,b=M+.3,c=N-.35,d=S+.35,y=17.85,r=[11.3,-16.7,24.7],q=[14.3,-16.7,24.7];slope([a,c,y],[b,c,y],r,q);slope([a,d,y],[b,d,y],r,q);slope([a,c,y],[a,d,y],r,r);slope([b,c,y],[b,d,y],q,q);crest(r,q);for(const e_ of [r,q]){const [x,z]=P(e_[0],e_[1]);loose('#c9ccc9',PLAIN,()=>k.cone(x,z,.2,.03,24.5,26,7))}for(const [u,v,t] of [[a,c,r],[a,d,r],[b,c,q],[b,d,q]])crest([u,v,y],t)
      slope([E+.35,N+.1,17.5],[E+.35,S+.8,17.5],[M-.2,N+.1,20.9],[M-.2,S+.8,20.9])});for(const v of [N+.65,S+.15])k.solid(box(M,v-.25,E,v+.25),17.6,18.4);{const f=south(S+.4,M,E);k.plate(f.frame(f.long/2,-.25),[[-f.long/2,17.6],[f.long/2,17.6],[-f.long/2,20.6]],[],.5);const g=north(N+.4,M,E);k.plate(g.frame(g.long/2,-.25),[[-g.long/2,17.6],[g.long/2,17.6],[g.long/2,20.6]],[],.5)}
    stack(20,-12.4,.75,1,9,19.2)
  })
  k.using(story(['Stair tower','Treppenturm'],['The round tower holds the winding stair of the keep. Small windows follow its turns.','Der Rundturm birgt die Wendeltreppe des Wohnturms. Kleine Fenster folgen ihren Windungen.']),()=>{
    const [x,z]=tower(14.9,-12.7,1.68,-1,21.2,25,{list:[[200,3.6,.4,.9],[205,9.4,.4,.95],[205,14,.45,1],[250,17.6,.35,.7]]});k.solid(round(x,z,1.9,24),-1,1.4)
  })
  k.using(story(['Watch turrets','Wachtürmchen'],['Slim round turrets hang on brackets at the corners of the keep.','Schlanke runde Türmchen hängen auf Kragsteinen an den Ecken des Wohnturms.']),()=>{
    tower(8.25,-20.1,1.32,14.6,20.9,24.3,{stem:1.5,kind:ASHLAR,list:[[280,20.1,.3,.45],[235,20.1,.3,.45],[275,16.8,.16,.8]]});tower(19.4,-19.3,1.2,13.8,18.3,21.3,{stem:1.4,kind:ASHLAR,list:[[40,17.4,.3,.45],[85,17.4,.3,.45]]})
  })
}

/** Low building beside the keep, and the small one behind it. */
function lodge({k,m,o,over,slope,win,hole,crest}){
  const {loose,block}=m
  k.using(story(['Building beside the keep','Bau neben dem Wohnturm'],['A low building with a tiled hipped roof leans against the keep.','Ein niedriger Bau mit ziegelgedecktem Walmdach lehnt am Wohnturm.']),()=>{
    const s=south(-9.3,-5.8,7.3),w=west(-5.8,-18.4,-9.3),n=north(-18.4,-5.8,7.3);k.using({ink:PALE,kind:PLASTER},()=>k.solid(box(-5.8,-18.4,7.3,-9.3),-1,4.6,{openings:[[s.at(s.c(3)),.2,'rect',2.4,2.1,.3,'door'],win(s,-1.8,1,.8,.8,{panes:false}),win(n,-1,1.6,.9,1.3),win(n,4,1.6,.9,1.3),hole(w,-13,1.8,.6,.8)]}))
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid([w.at(0,.04),w.at(w.long,.04),w.at(w.long,-.1),w.at(0,-.1)],-1,4.55));loose('#8a8378',WOOD,()=>block(s,s.c(3)-1.5,s.c(3)+1.5,2.3,2.6,.06));m.quoins(s,0,0,4.4,{w:.6});over([-5.8,-18.4,7.6,-9.3],4.6,9.3,{ends:[4.4,0],mid:-13.8});o.lines(s,[[4.35,.25,.12]])
    // Ruined wall and shed towards the outer yard.
    k.using({ink:GREY},()=>{k.solid(box(-10.6,-19,-9.7,-9.6),-3,2.6);k.solid(box(-9.8,-13.5,-5.7,-12.8),-2,3)})
  })
  k.using(story(['Bath building','Badehaus'],['East of the keep lies a low annex. The castle still has remains of steam baths.','Östlich des Wohnturms liegt ein niedriger Anbau. In der Burg sind Reste eines Dampfbads erhalten.']),()=>{
    const e=east(27,-18,-12.6),n=north(-18,20.4,27);k.solid(box(20.4,-18,27,-12.6),-6,6.6,{openings:[win(e,-15.4,3.2,.9,1.6),win(e,-15.4,-1.6,.7,1),win(n,24,3,.8,1.4)]});slope([20.4,-18.35,6.4],[27.35,-18.35,6.4],[20.4,-12.4,11],[27.35,-12.4,11]);{const f=east(27,-18,-12.4);k.plate(f.frame(f.long/2,-.25),[[-f.long/2,6],[f.long/2,6],[f.long/2,6.6],[-f.long/2,10.8]],[],.5)}
  })
}

/** The long wing in the east. */
function eastWing({k,m,o,slope,crest,win,shutters,hole,stack,holes}){
  const {loose,block}=m,W=17.4,E=27.2,N=-11.6,S=17,R=25
  k.using(story(['East wing','Ostflügel'],['The dwelling between keep and south wing. Its back is the old castle wall above the dry moat.','Der Wohnbau zwischen Wohnturm und Südflügel. Seine Rückwand ist die alte Burgmauer über dem trockenen Graben.']),()=>{
    const w=west(W,N,S),e=east(E,N,S);k.using({ink:LIME,kind:PLASTER},()=>k.solid(box(W,N,E,S),-5.5,7,{openings:[shutters(w,-8.8,3.3,1.1,1.9),win(w,-6.4,2.7,1,2.4,{back:'door'}),...[-1.9,5.6,11].map(v=>win(w,v,3.3,1.25,2)),...[-3.4,-.6,4.2,7.2,12.6].map(v=>{const u=w.c(v);loose('#dfddd6',PLAIN,()=>block(w,u-.5,u+.5,.1,1.55,.04));return [w.at(u),.1,'segment',1,1.6,.25,'door']}),...[-7,1.6,8.4].map(v=>win(e,v,3.4,1,1.6)),...[-9.4,4.6,11.6].map(v=>hole(e,v,-2,.5,.7))]}))
    k.using({ink:STONE,kind:RUBBLE},()=>{k.solid(box(E-1.8,N,E+.05,S),6.9,12.2,{openings:[...[-5,3.6,10.4].map(v=>hole(e,v,8.6,.5,.9))]});k.solid(box(26.4,11,28.2,S),-5.5,12.9);k.solid(box(26.9,-4.6,29.6,-.4),-5.5,5.6);for(const f of [south(S,W,E),north(N,W,E)]){const a=f.c(W),b=f.c(E),c=f.c(R),L=f.long/2,q=[[a-L,7.1],[c-L,13.5],[b-L,12.2],[b-L,6],[a-L,6]];k.plate(f.frame(L,-.25),q[0][0]>q[2][0]?q:q.reverse(),[],.5)}})
    slope([W-.4,N-.2,6.75],[W-.4,S+.2,6.75],[R,N-.2,13.7],[R,S+.2,13.7]);slope([E+.35,N-.2,12],[E+.35,S+.2,12],[R,N-.2,13.7],[R,S+.2,13.7]);crest([R,N-.2,13.7],[R,S+.2,13.7]);o.lines(w,[[6.65,.28,.18],[2.3,.12,.07]]);loose('#c7c9c8',PLAIN,()=>block(w,0,w.long,6.62,6.78,.42,.3));holes(e,[0,4,7.4,10.4],2.5)
    stack(22.4,4,1.1,1.9,10.4,16.4,'#cbb49c');stack(23.6,-5,.7,.9,11.5,15,'#c0a08c')
    k.solid(round(...P(28.6,-2.5),1.5,18),-5.5,6,{});k.using({ink:'#8f8a80',kind:PLAIN,loose:true},()=>k.cone(...P(28.6,-2.5),1.65,.1,6,7.6,18))
  })
}

/** The south wing above the moat, in two parts. */
function southWing({k,m,o,over,win,hole,p,slope,holes}){
  const {loose,block}=m
  k.using(story(['South wing','Südflügel'],['Two houses under tiled roofs stand on the southern wall. A hipped roof with two small dormers looks to the entrance.','Zwei Häuser unter Ziegeldächern stehen auf der Südmauer. Ein Walmdach mit zwei kleinen Gauben blickt zum Eingang.']),()=>{
    const n=north(15.4,-1,11),s=south(24.6,-1,20),w=west(-1,15.4,24.6),n2=north(15.4,11,17.4);k.using({ink:'#c5bdae',kind:PLASTER},()=>{k.solid(box(-1,15.4,11.1,24.6),-6.5,4.8,{openings:[win(w,17.6,-.2,1.2,1.5,{back:'door'}),hole(w,21,2.8,.35,.5),hole(w,23,2.8,.35,.5),win(n,3,1.2,1,1.9),win(n,7.6,.2,1.1,2.4,{back:'door'}),...[3.4,8].map(u=>hole(s,u,1.8,.5,.7))]});k.solid(box(11,15.4,21,24.6),-6.5,5.6,{openings:[win(n2,14.4,1.6,1.1,1.9),win(s,14.8,2,.8,1.2),hole(s,18.4,-1,.5,.7)]})})
    over([-1,15.4,11.2,24.6],4.8,8.6,{ends:[4.4,0],mid:20});over([11,15.4,21.4,24.6],5.6,9.9,{ends:[0,2.6],mid:19.8});k.plate(west(11,15.4,24.6).frame(4.6,-.2),[[-4.6,4.6],[4.6,4.6],[4.6,5.6],[-.2,9.7],[-4.6,5.6]],[],.4)
    for(const v of [17.9,22]){const f=west(.5,v-.6,v+.6);loose('#cfc7b6',PLAIN,()=>{k.solid([f.at(0),f.at(1.2),f.at(1.2,-1.6),f.at(0,-1.6)],5,6.7)});loose('#363e45',PLAIN,()=>block(f,.3,.9,5.75,6.5,.03));loose(SLATES,SLATE,()=>k.solid([f.at(-.1,.12),f.at(1.3,.12),f.at(1.3,-1.4),f.at(-.1,-1.4)],6.7,6.8));k.using({ink:SLATES,kind:SLATE,loose:true},()=>k.plate(f.frame(.6,0),[[-.7,6.8],[.7,6.8],[0,7.4]],[],.5))}
    holes(s,[-4,-1.6,.6],2.8);
    // The corner towards the east wing, with a small lean-to.
    k.solid(box(20.6,16.4,24.6,20.4),-6,7.6);slope([24.9,16.4,7],[24.9,20.7,7],[20.4,16.4,8.6],[20.4,20.7,8.6]);slope([20.6,16.4,7.5],[20.6,20.7,7.5],[20.4,16.4,8.6],[20.4,20.7,8.6])
  })
}

/** The gate of the outer yard with its round tower. */
function gate({k,m,o,over,slate,gable,win,hole,holes,p}){
  const {loose,block}=m,W=-18.2,E=-10.8
  k.using(story(['Gatehouse','Torhaus'],['The gate of the outer yard, with slots for the beams of two drawbridges and a carved coat of arms, now worn away. The smaller slot belonged to the door for people on foot.','Das Tor des äußeren Hofs mit Schlitzen für die Balken zweier Zugbrücken und einem heute verwitterten Wappen. Der kleinere Schlitz gehörte zur Pforte für Fußgänger.']),()=>{
    const w=west(W,-32,-25),e=east(E,-32,-25),s=south(-25,W,E),n=north(-32,W,E),c=w.c(-27.4)
    k.solid(box(W,-32,E,-25),-4,10.7,{openings:[[w.at(c),.15,'round',2.7,4.3,.55,'door'],[w.at(c-2),4.6,'rect',.32,4.6,.5,'dark'],[w.at(c+1.75),4.6,'rect',.32,4.6,.5,'dark'],[e.at(e.c(-28.4)),.3,'segment',2.9,3.6,.7,'dark'],win(e,-28.4,6.6,1,1.8),hole(s,-15.6,3.2,.4,.6)]})
    k.using({ink:PALE,kind:ASHLAR},()=>k.solid([w.at(c-2.6,.06),w.at(c+2.35,.06),w.at(c+2.35,-.1),w.at(c-2.6,-.1)],4.5,10.6,{openings:[[w.at(c-2,.06),4.6,'rect',.32,4.6,.5,'dark'],[w.at(c+1.75,.06),4.6,'rect',.32,4.6,.5,'dark']]}))
    loose(TRIM,PLAIN,()=>{m.arch(w,c,.15,3.1,1.37,.32,.1,12);block(w,c-1.7,c+1.45,4.5,4.72,.22);block(w,c-.75,c+.75,5,5.12,.26);for(const s_ of [-1,1])block(w,c+s_*.7-.08,c+s_*.7+.08,5.1,7.5,.2);block(w,c-.85,c+.85,7.5,7.7,.3);block(w,c-.6,c+.6,7.7,8,.16)});loose('#c3baa6',PLAIN,()=>{block(w,c-.42,c+.42,5.5,6.7,.18);m.arch(w,c,6.7,6.8,.3,.12,.18,8);for(const s_ of [-1,1])block(w,c+s_*.52-.1,c+s_*.52+.1,5.2,6.8,.16)})
    m.quoins(w,0,4.6,10.5,{w:.6});m.quoins(s,s.long,.2,10.4,{w:.6});slate(()=>over([W,-32.2,E,-25],10.7,14.5,{along:'v',mid:-14.4}));gable(s,10.7,14.4,{mid:s.c(-14.4),thick:.7});gable(n,10.7,14.3,{mid:n.c(-14.4)});o.lines(w,[[10.5,.22,.16]])
  })
  k.using(story(['Gate tower','Torturm'],['A round tower guards the gate. Under its breastwork runs a ring of long stone brackets with small pointed arches; stones could be dropped through the gaps.','Ein Rundturm bewacht das Tor. Unter seiner Brustwehr verläuft ein Kranz langer Kragsteine mit kleinen Spitzbögen; durch die Lücken konnte man Steine werfen.']),()=>{
    const [x,z]=P(-19.7,-23.7),q=3.25,list=[[262,3.9,.75,.5],[262,.9,.8,.4],[200,4.4,.5,.6],[300,2.4,.35,.6]];k.solid(drum(x,z,q,list.slice(0,1).concat(list.slice(2)).map(([b,,w])=>[bear(b),w+.3]),40),-4,7.4,{out:.25,openings:list.map(([b,y,w,h])=>{const f=side(x,z,q,bear(b),b===262?1.05:w+.3);return [f.at(f.long/2),y,'rect',w,h,.7,'dark']})})
    const n=34;loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++){const f=side(x,z,q-.02,i*360/n,.62);for(let j=0;j<4;j++)block(f,.17,.45,6.1+j*.33,6.43+j*.33,.17*(j+1)+.02,-.1,.17*j+.08);m.arch(f,f.long/2,7.42,7.44,.12,.1,.74,3);k.beam(o.spot(f,.31,.74,7.55),o.spot(f,.31,.74,7.95),.12,.1)}});k.using({ink:TRIM,kind:ASHLAR},()=>{k.solid(round(x,z,q+.72,n),7.42,9.3,{holes:[round(x,z,q+.3,n)]});k.solid(round(x,z,q+.35,n),7.3,8.5,{top:['#9b9486',CLOTH]})})
    loose(TRIM,PLAIN,()=>{for(const b of [35,95,150,215,270,320]){const f=side(x,z,q+.7,bear(b),.5);k.beam(o.spot(f,.25,-.3,9.1),o.spot(f,.25,.75,9.3),.3,.3)}})
  })
}

/** The wings around the outer yard. */
function yardWings({k,m,o,r,over,slope,slate,crest,gable,win,hole,holes,stack,tower,p}){
  const {loose,block}=m
  k.using(story(['West wing of the outer yard','Westflügel des äußeren Hofs'],['The long wall towards the village carries a row of stone brackets under its great tiled roof.','Die lange Mauer zum Dorf hin trägt unter dem großen Ziegeldach eine Reihe von Kragsteinen.']),()=>{
    const w=west(-18.4,-46.4,-32),e=east(-10.6,-45,-32);k.solid(box(-18.4,-46.4,-10.6,-31.9),-1.5,7.8,{openings:[win(w,-41.2,5.6,.6,1.3,{back:'dark',panes:false}),hole(w,-42.6,1.9,.25,.4),hole(w,-35,2,.3,.3),[e.at(e.c(-42)),.4,'round',2.2,3,.4,'door'],win(e,-38.4,1.4,.9,1.4),[e.at(e.c(-34.6)),.4,'round',1.3,2.4,.4,'door'],win(e,-42,5,.8,1.2),win(e,-35.4,5,.8,1.2)]})
    loose(TRIM,PLAIN,()=>{const n=24;for(let i=0;i<n;i++){const u=.35+i*(w.long-.7)/(n-1);for(let j=0;j<3;j++)block(w,u-.13,u+.13,6.8+j*.32,7.12+j*.32,.17*(j+1),-.1,.17*j)}});over([-18.4,-48,-10.6,-32],7.85,13.9,{along:'v',mid:-14.3,out:.45});holes(w,[1.6,3.4,5,6.4],2.1)
    // Broken corner in front of the gable.
    r.wall([[...P(-20.8,-51.6)],[...P(-18.2,-52)],[...P(-18.2,-47.8)],[...P(-19.6,-47.6)]],[[...P(-18.4,-50),4.8],[...P(-20.6,-50),1.6],[...P(-19.4,-47.8),2.6]],{rag:.5,step:.7,foot:-1,seed:3})
  })
  k.using(story(['North wing','Nordflügel'],['The great barn-like wing of the outer yard, with round turrets at its outer corners.','Der große, scheunenartige Flügel des äußeren Hofs mit Rundtürmchen an seinen Außenecken.']),()=>{
    const s=south(-45,-17,25.4),n=north(-54,-17,25.4),w=west(-17,-54,-46.4),e=east(25.4,-54,-45);k.solid(box(-17,-54,25.4,-45),-1.5,7.8,{openings:[...[-6,2.4,11].map(u=>[s.at(s.c(u)),.6,'round',2.3,3.2,.4,'door']),...[-9,-2,6.4,15].map(u=>win(s,u,1.6,.9,1.4)),...[-6,2.4,11].map(u=>win(s,u,5.2,.8,1.1)),...[-12,-3,6,15].map(u=>hole(n,u,4,.3,.8))]});over([-17,-54,25.4,-45],7.85,14.4,{mid:-49.5});for(const f of [west(-17,-54,-45),e])gable(f,7.8,14.5,{mid:f.c(-49.5),thick:.7});holes(w,[2,4,6,8.6,10.6],1.6)
    k.using({ink:BRICKS,kind:BRICK},()=>k.solid(box(-16.9,-50.2,-15.9,-48.8),13,15.6));tower(-17.7,-53.6,1.3,-1.5,11.7,0,{list:[[262,6.2,.25,.4]]});tower(26,-53.6,1.35,-1.5,12,0,{list:[[80,6.2,.25,.4]]})
    for(const u of [7.4,12.9]){k.using({ink:'#8b7462',kind:WOOD,loose:true},()=>k.plate(north(-53.4,u-1.3,u+1.3).frame(1.3,-.1),[[-1.3,8.4],[1.3,8.4],[0,11.4]],[],.2));slope([u-1.5,-53.7,8.2],[u-1.5,-52.6,9.6],[u,-53.7,11.6],[u,-51.2,11.6]);slope([u+1.5,-53.7,8.2],[u+1.5,-52.6,9.6],[u,-53.7,11.6],[u,-51.2,11.6])}
  })
  k.using(story(['East wing of the outer yard','Ostflügel des äußeren Hofs'],['A house with a gable towards the moat, a round turret and a small chamber under slates.','Ein Haus mit Giebel zum Graben, einem Rundtürmchen und einer kleinen Kammer unter Schiefer.']),()=>{
    const w=west(18.3,-45,-31.4),s=south(-31.4,18.3,25.6),e=east(31.6,-44.6,-34);k.solid(box(18.3,-46,25.6,-31.4),-4.5,7,{openings:[win(w,-41,1.6,1,1.6),[w.at(w.c(-37.6)),.7,'round',1.3,2.4,.4,'door'],win(w,-34,1.6,1,1.6),win(w,-36,5,.9,1.3),win(s,21.6,3.4,.9,1.6)]});slope([17.9,-47,6.6],[17.9,-31.3,6.6],[22.2,-47,13.4],[22.2,-31.3,13.4]);slope([25.9,-47,8.4],[25.9,-31.3,8.4],[22.2,-47,13.4],[22.2,-31.3,13.4]);crest([22.2,-47,13.4],[22.2,-31.3,13.4]);gable(s,7,13.3,{mid:s.c(22.2),y2:8.4,thick:.7})
    k.solid(box(25.5,-44.6,31.6,-34),-1,3.8,{openings:[win(e,-41,1.4,.8,1.2),win(e,-37,1.4,.8,1.2),[south(-34,25.5,31.6).at(2.6),.8,'rect',1.1,2.2,.35,'dark'],win(south(-34,25.5,31.6),1.1,3,.5,.6)]});slope([31.95,-44.8,3.6],[31.95,-33.8,3.6],[25.4,-44.8,8.7],[25.4,-33.8,8.7]);for(const f of [south(-34,25.5,31.6),north(-44.6,25.5,31.6)]){const l=f.long/2,g=f.c(25.5)<l;k.plate(f.frame(l,-.2),g?[[-l,3.6],[l,3.6],[-l,8.4]]:[[-l,3.6],[l,3.6],[l,8.4]],[],.4)}
    stack(20.4,-36,.7,1.1,8,15.4,'#b9ab98');tower(25.4,-31,1.45,-4.5,10.8,0,{list:[[120,4.6,.25,.5]]})
    k.solid(box(26,-49.6,30.2,-44.8),-1,7,{openings:[win(east(30.2,-49.6,-44.8),-47.2,4.6,.8,1.4)]});slate(()=>over([26,-49.6,30.2,-44.8],7,10.4,{along:'v',ends:[1.9,1.9]}));k.solid(box(25.4,-45.6,26.6,-44.2),3,9.8)
  })
}

/** Walls of the dry moat, its bridge and the low works for guns in it. */
function moat({k,m,o,r,p,ground,hole}){
  const {loose,block}=m,thin=(a,b,w=.6)=>{const f=face(P(...a),P(...b));return [f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)]},wall=(a,b,y0,y1,w=.6,openings)=>{const g=thin(a,b,w);k.solid(g,y0,y1,{openings});loose(GREY,PLAIN,()=>{const f=face(P(...a),P(...b));block(f,-.03,f.long+.03,y1,y1+.16,.09,-w-.09)})}
  k.using(story(['Dry moat','Trockengraben'],['The moat was always dry. Its bottom lies about five metres below the yard.','Der Graben war immer trocken. Seine Sohle liegt etwa fünf Meter unter dem Hof.']),()=>{
    const A=[-12.6,-3.4],B=[-15.4,22.4],C=[-.9,24.6],w=F(...A,...B);wall(A,B,-7.4,.75,.6,[[w.at(23.4),-1.4,'rect',.3,.5,.4,'dark'],[w.at(20.4),-1.2,'rect',.3,.5,.4,'dark'],[w.at(4.6),-2.8,'rect',.45,.25,.4,'dark'],[w.at(12.4),-3,'rect',.45,.25,.4,'dark']]);wall(B,C,-7.4,.75);wall([-10.7,-19.2],[-12.6,-8.6],-5.4,.7);wall([-14.8,-24.8],[-10.7,-19.2],-5,.5);wall([-23.6,-9.4],[-23.4,-20.6],-5,.9,.5);wall([13.6,-20.4],[13.6,-30.2],-6,1.3,.6);wall([13.6,-30.2],[44,-30.4],-6,1.9,.5)
    k.using({ink:'#a39b8c'},()=>{wall([28.4,-13.6],[31.7,-12.8],-6.4,-.7);wall([31.7,19],[31.7,-13],-6.6,-.6,.8);wall([24.4,22.4],[31.7,19],-6.4,-.8)})
    // Outer edge of the moat.
    k.using({ink:GREY},()=>{r.line(P(-24.6,9),P(-26.8,30.6),.6,.75,{rag:.1,foot:-2,step:3});r.line(P(-26.8,30.6),P(-23.6,35),.6,.6,{rag:.1,foot:-2,step:3});r.line(P(-30.2,-1),P(-32.4,38),.6,.3,{rag:.12,foot:-2.4,step:3});r.line(P(-30.2,-1),P(-29.4,-3.6),.6,.4,{rag:.1,foot:-2,step:3})})
  })
  k.using(story(['Bridge','Brücke'],['A stone bridge leads over the moat to the inner yard. Its gate of white iron hangs between two old pillars.','Eine Steinbrücke führt über den Graben zum inneren Hof. Ihr weißes Eisentor hängt zwischen zwei alten Pfeilern.']),()=>{
    k.using({ink:'#b5ad9b'},()=>k.solid(ring([[-25,-9.4],[-12.4,-8.6],[-12.4,-3.2],[-25,-4.4]]),-6,.06,{top:['#cdbf9f',CLOTH]}));wall([-24.8,-9.4],[-12.8,-8.7],0,.95,.5);wall([-12.8,-3.4],[-24.8,-4.4],0,.95,.5)
    const f=F(-12.8,-9.4,-12.8,2.6),pier=(u,h,w=.85)=>{k.using({ink:PALE,kind:ASHLAR},()=>k.box(f.frame(u,-.3),w,w,-.4,h));loose(TRIM,PLAIN,()=>{k.box(f.frame(u,-.3),w+.3,w+.3,h-.9,h-.72);k.box(f.frame(u,-.3),w+.16,w+.16,h,h+.18);k.box(f.frame(u,-.3),w+.42,w+.42,h+.18,h+.36)});loose('#8d8a63',LEAVES,()=>k.cone(...f.at(u,-.3),w*.75,.15,h+.34,h+.75,8))}
    pier(1,4);pier(5.1,4);pier(-1.4,2.7,.55);pier(8.6,2.6,.55)
    loose('#ecebe6',IRON,()=>{for(const [a,b,t] of [[1.45,3.03,1],[3.07,4.65,-1]]){block(f,a,b,.15,1,-.28,-.32);block(f,a,b,1.05,1.12,-.26,-.34);const n=11;for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,s=t>0?i/n:1-i/n;block(f,u-.02,u+.02,1,2.75+.75*s*s,-.28,-.32)}for(let i=0;i<n;i++){const y=q=>{const s=t>0?q/n:1-q/n;return 2.65+.72*s*s};k.beam(o.spot(f,a+(b-a)*i/n,-.3,y(i)),o.spot(f,a+(b-a)*(i+1)/n,-.3,y(i+1)),.06)}m.arch(f,(a+b)/2,.55,.55,.2,.05,-.25,8,0,360)}k.cone(...f.at(3.05,-.3),.09,.02,3.4,4,6);block(f,-1.1,.55,.15,1.9,-.28,-.32)})
  })
  k.using({...story(['Caponier','Kaponniere'],['A low chamber for gunners in the moat, joined to the castle by a covered passage. From its slits the bottom of the moat could be swept with fire. Four such works were added; this one still has its stone roof.','Eine niedrige Kammer für Schützen im Graben, durch einen gedeckten Gang mit der Burg verbunden. Aus ihren Scharten ließ sich die Grabensohle bestreichen. Vier solche Werke wurden angelegt; dieses hat noch sein Steindach.']),ink:'#b0a896'},()=>{
    const base=[[26.4,-12],[27.8,-14.4],[32,-22.6],[36.6,-22.9],[37,-18.6],[30.6,-12.6]],O=ring(base),low=-2.6,f=[];const fs=O.map((q,i)=>face(O[(i+1)%6],q)),R=[...O].reverse();void f
    k.solid(R,-6.2,low,{openings:R.map((q,i)=>face(q,R[(i+1)%6])).filter(e=>e.long>3.5).flatMap(e=>[[e.at(e.long*.72),low-1.3,'rect',.9,.35,.5,'dark'],[e.at(e.long*.3),low-1.6,'rect',.7,.3,.5,'dark']])});void fs
    k.using({ink:'#8f8b82',kind:SLATE},()=>{const a=[27.2,-13,1],b=[34.4,-20.8,-1.5],e=base.map(([u,v],i)=>[u,v,low]),t=(...q)=>o.up(...q.map(c=>p(...c)));t(e[0],e[1],a);t(e[0],e[5],a);t(e[1],e[2],b,a);t(e[5],e[4],b,a);t(e[2],e[3],b);t(e[3],e[4],b)});loose(GREY,PLAIN,()=>k.beam(p(27.2,-13,1.05),p(34.4,-20.8,-1.45),.3,.15));loose('#2f2b26',PLAIN,()=>{for(const [u,v,y] of [[34.6,-18.9,-1.9]])k.box(frame(...P(u,v),D.turn),.5,.4,y,y+.4)})
  })
  k.using({...story(['Fallen caponier','Verfallene Kaponniere'],['The work at the western corner has lost its roof; its broken vaults are covered with grass.','Das Werk an der Westecke hat sein Dach verloren; seine gebrochenen Gewölbe sind von Gras bedeckt.']),ink:GREY},()=>{
    const [x,z]=P(-17.6,23.8),q=round(x,z,3.6,14);k.using({ink:GRASS,kind:EARTH},()=>{k.cone(x,z,4.6,3.2,-6.4,-3.4,14);k.cone(x,z,3.2,1.2,-3.4,-1.6,14)});void q;for(const [b,w,h] of [[212,1.5,1.8],[238,1,1.4],[262,1.6,1.7]]){const f=side(x,z,3.7,bear(b),w+.8);k.solid([f.at(0,.2),f.at(f.long,.2),f.at(f.long,-1.4),f.at(0,-1.4)],-6.4,-2.9,{openings:[[f.at(f.long/2,.2),-5.4,'round',w,h,1,'dark']]})}loose(HEDGE,LEAVES,()=>{for(let i=0;i<16;i++){const a=i*2.4,d=1+i*.22,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d,y=-1.8-Math.max(0,d-1.2)*.75;k.cone(X,Z,.6+.2*chance(i,1),.15,y-.3,y+.6,7)}})
    const c=ring([[27.6,16],[30.4,14.6],[36.4,21.4],[35.4,24.4],[32,24.6]]);k.using({ink:'#8d8a68',kind:EARTH},()=>k.solid([...c].reverse(),-6.4,-1.2,{out:.5,top:[GRASS,CLOTH]}))
  })
}

function yard({k,m,props,ground}){
  const {loose}=m,t=(u,v,h,kind='round',ink='#4d6936')=>props.tree(...P(u,v),{kind,h,ink})
  loose('#cdbf9f',PLAIN,()=>k.lid(ring([[-12.2,-8.4],[13,-9],[16.8,-9],[16.8,14.8],[7.6,14.8],[9,4.6],[-1,5],[-1,-2.6],[-12.2,-3]]),(x,z)=>ground(x,z)+.1))
  loose(HEDGE,LEAVES,()=>{for(const [a,b] of [[[-11.6,-1.6],[-1,-1.6]],[[-11.8,1],[-13.6,18]]]){const f=F(...a,...b);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.9),f.at(0,-.9)],-1,1)}})
  // The old yew and the bushes of the yard.
  for(const [u,v,h,w] of [[1.6,10.6,7.4,2.1],[3.4,11.6,6.8,1.9]]){const [x,z]=P(u,v);loose('#3d5531',LEAVES,()=>{k.cone(x,z,w*.7,w,-.6,1.6,10);k.cone(x,z,w,w*.72,1.6,h*.7,10);k.cone(x,z,w*.72,.1,h*.7,h+.9,10)})}
  t(-9.6,10.6,4.2);t(-11.8,16,7);t(7,-.6,1.6);t(14.6,-7.6,3);t(-7.8,-22.6,4.4);t(15.2,3,3,'round','#5f7f3c');t(15.4,8.6,3.2,'round','#5f7f3c');t(-9.8,-40,2.6);t(-9.8,-34.4,2.6)
  loose('#a9a18f',PLAIN,()=>{const [x,z]=P(-5.2,-38.6),y=ground(x,z);k.solid(round(x,z,2,24),y-.3,y+.4,{holes:[round(x,z,1.6,24)]})})
}

export const castle=surveyed({
  id:'bridore',name:['Château de Bridoré','Burg Bridoré'],place:['Bridoré, France','Bridoré, Frankreich'],spot:[1.0816,47.0245],zero:130,survey:200,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(BARE),// The moat between gate tower and bridge, too narrow for the grid of the ground.
  land:(x,z,y)=>within(PIT,x,z)?Math.min(y,-3.2):y,
  woods:[260,.05],look:{loose:true,wall:['#d8ccb6',6],trim:'#ddd2bd',eaves:0,windows:{wide:1,high:1.4,every:4.5,story:3},parts:[]},
  more,
  about:['Ground, trees and the village come from the laser survey of the French mapping agency, and so do the plan and the heights of walls and roofs. The gate, the keep and the fronts towards the entrance are drawn window by window after photographs from the west and south-west. Estimated are the fronts to the outer yard, the backs in the north and east, the eastern corner turret of the keep and its height, and the inside. One caponier follows an aerial picture and one photograph.','Gelände, Bäume und Dorf stammen aus der Laservermessung des französischen Kartenamts, ebenso Grundriss und Höhe von Mauern und Dächern. Tor, Wohnturm und die Fronten zum Eingang sind Fenster für Fenster nach Fotografien von Westen und Südwesten gezeichnet. Geschätzt sind die Fronten zum äußeren Hof, die Rückseiten im Norden und Osten, das östliche Ecktürmchen des Wohnturms samt seiner Höhe und das Innere. Eine Kaponniere folgt einem Luftbild und einer Fotografie.'],
  stages:[[2026,['Today','Heute'],['The castle with its two yards and its dry moat.','Die Burg mit ihren beiden Höfen und ihrem trockenen Graben.']]],
  mini:{view:[[11.9,6,-9.5],258,26,170],foot:-7},home:[[10.1,6,-10.5],262,15,80],table:[10.9,-7.8,50,258],
  sights:[[['Bridge and keep','Brücke und Wohnturm'],[7.8,8,-6.1],292,4,46],[['Gate and round tower','Tor und Rundturm'],[-0.5,6,-35.4],282,4,34],[['Keep from the south-west','Wohnturm von Südwesten'],[13.5,11,-4.1],246,8,44],[['Dry moat and fallen caponier','Trockengraben und verfallene Kaponniere'],[-17.2,1,6.7],245,6,38],[['Caponier in the east','Kaponniere im Osten'],[37.1,-1,0.5],176,10,30],[['Outer yard','Äußerer Hof'],[21.4,4,-31.7],244,44,62],[['From above','Von oben'],[13.6,0,-8.6],258,52,130]],
  story:[['Bridoré was a fortress and a dwelling of the late Middle Ages. Under King Charles V it was rebuilt for Jean I Le Meingre, called Boucicaut. The inner castle was a square of about 40 metres; a second yard with its own gate was laid out in front of it in the 15th century.','Bridoré war Festung und Wohnsitz des späten Mittelalters. Unter König Karl V. wurde es für Jean I. Le Meingre, genannt Boucicaut, neu errichtet. Die innere Burg war ein Viereck von etwa 40 Metern; im 15. Jahrhundert entstand davor ein zweiter Hof mit eigenem Tor.'],
    ['Later the castle belonged to Imbert de Batarnay, an adviser of several French kings, who raised the keep. Low chambers for gunners, called caponiers, were built in the dry moat; four are counted here. During the Revolution the estate was sold and part of the walls came down. Bridoré has been a protected monument since 1911; one of the caponiers was restored in 2021.','Später gehörte die Burg Imbert de Batarnay, einem Berater mehrerer französischer Könige, der den Wohnturm erhöhen ließ. Im trockenen Graben entstanden niedrige Kammern für Schützen, Kaponnieren genannt; vier zählt man hier. In der Revolution wurde der Besitz verkauft und ein Teil der Mauern abgerissen. Seit 1911 steht Bridoré unter Denkmalschutz; 2021 wurde eine der Kaponnieren restauriert.']],
  sources:[['Ancient History Sites: Château de Bridoré','https://www.ancient-history-sites.com/sites/chateau-de-bridore/'],['Touraine Val de Loire: Château de Bridoré','https://www.tourainevaldeloire.com/en/offers/chateau-de-bridore-bridore-en-5153604/']]
})
