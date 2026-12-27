import {pave,surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,IRON,LEAVES,PLAIN,RUBBLE,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the front on the Loire to the east-south-east,
// v from there across the court to the hill. 0 is the court, 42 m above the sea; the road lies 8 m lower, the river almost 14 m.
const D=turned(0,-41,115),{P,F,box,ring,bear}=D
const STONE='#e9e2cb',TRIM='#ded5bb',OLD='#cfc6ad',STAIN='#aea288',WALL='#d6cbb0',SLATES='#60646b',LEAD='#7c858d',PANE='#7d776a'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-8.2,-47],[46.2,-21.7],[39,10.3],[30.5,28.4],[-0.9,8.2],[-23.3,-9.9],[-17.5,-27.1]]]
const ROAD=-8.3,LOIRE=-13.65
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces by the side they look to; c gives the place along the face for u or v. north is the front on the Loire. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
/** The road between castle and river: middle line on the map. */
const STREET=[[-116,-82],[-80,-73],[-55,-66],[-28,-56],[-2,-44.5],[24,-32.5],[46,-22.5],[64,-16.5],[90,-7],[122,5]]

function more(k,ground,p,data){
  for(const [w,q] of [[7.5,STREET],[4,[[-46,-33],[-30,-31],[-14,-25],[-2,-20]]],[2.6,[[-41,-22],[-38,-6],[-28,14],[-14,30],[4,39],[24,39.5],[38,31],[52,12],[66,-2]]]])for(let i=0;i<q.length-1;i++){const f=face(q[i],q[i+1]);pave(data,[f.at(-w*.2,-w/2),f.at(f.long+w*.2,-w/2),f.at(f.long+w*.2,w/2),f.at(-w*.2,w/2)])}
  k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#4b525a'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
    towers(k,m,o,t);wing(k,m,o,t);stairs(k,m,o,t);annexes(k,m,o,t);lodging(k,m,o,t);k.using({loose:true},()=>{yard(k,m,o,t);river(k,m)})})
}

function tools(k,m,o){
  const {loose,block}=m,{spot,lines,cross}=o
  /** A window with a cross of stone and leaded panes, a moulding over it. */
  const win=(f,u,y,w=1.35,h=2.45,{n=2,bars=[.6],hood=true}={})=>{loose(TRIM,PLAIN,()=>{if(hood){block(f,u-w/2-.42,u+w/2+.42,y+h+.2,y+h+.36,.18);for(const s of [-1,1])block(f,u+s*(w/2+.32)-.1,u+s*(w/2+.32)+.1,y+h-.2,y+h+.2,.14)}block(f,u-w/2-.3,u+w/2+.3,y-.3,y-.12,.17)});return cross(f,u,y,w,h,{n,cross:bars,rim:.17,panes:4,ink:TRIM,sill:false})}
  /** A small opening. */
  const slit=(f,u,y,w=.5,h=.8)=>[[f.at(u),y,'rect',w,h,.4,'dark']]
  /** Stones in four steps under a walk, with a pointed panel over each gap. */
  const teeth=(f,y0,y1,out,{every=1,from=0,to=f.long,panel=true,skip=[]}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every)),e=(to-from)/n,h=(y1-y0)/4;for(let i=0;i<=n;i++){const u=Math.min(to-.2,Math.max(from+.2,from+i*e));for(let j=0;j<4;j++)block(f,u-.2,u+.2,y0+j*h,y0+(j+1)*h-.02,out*(j+1)/4,-.12,out*(j+.4)/4)}
    if(panel)for(let i=0;i<n;i++){const c=from+(i+.5)*e,w=e*.27;if(skip.some(q=>Math.abs(q-c)<1.3))continue;const p=(a,b)=>spot(f,c+a,out+.035,y1+b);k.using({ink:'#bfb498',kind:PLAIN},()=>k.polygon([p(-w,.12),p(w,.12),p(w*.75,.42),p(0,.78),p(-w*.75,.42)]))}})
  /** Leaves along the slopes of a gable: from both feet to its point. */
  const leaves=(f,c,w,y,h,n=5)=>loose(OLD,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<=n;i++){const q=i/(n+.6),p=spot(f,c+s*w/2*(1-q),-.12,y+h*q);k.cone(p[0]+f.n[0]*.05,p[2]+f.n[1]*.05,.1,.17,p[1],p[1]+.16,5);k.cone(p[0]+f.n[0]*.05,p[2]+f.n[1]*.05,.17,.03,p[1]+.16,p[1]+.34,5)}})
  /** A slim point with buds. */
  const point=(x,y,z,h,r=.17)=>loose(OLD,PLAIN,()=>{const g=frame(x,z,D.turn);k.box(g,r*1.9,r*1.9,y,y+h*.45);k.cone(x,z,r*1.6,r*1.2,y+h*.45,y+h*.5,6);k.cone(x,z,r*1.1,.05,y+h*.48,y+h*.93,6);for(let i=1;i<4;i++)k.cone(x,z,r*(1.55-i*.32),r*(1-i*.25),y+h*(.46+i*.12),y+h*(.5+i*.12),6);k.box(g,r*1.1,r*1.1,y+h*.93,y+h)})
  /** The flower of stone on top of a gable. */
  const flower=(x,y,z,s=1)=>loose(OLD,PLAIN,()=>{k.cone(x,z,.12*s,.1*s,y-.2,y+.5*s,6);k.cone(x,z,.12*s,.36*s,y+.5*s,y+.68*s,6);k.cone(x,z,.36*s,.1*s,y+.68*s,y+.82*s,6);k.box(frame(x,z,D.turn),.17*s,.17*s,y+.8*s,y+1.25*s);k.box(frame(x,z,D.turn),.3*s,.3*s,y+1.05*s,y+1.16*s)})
  /** A tall dormer in two storeys: window in the walk, a slope, a second window under a steep gable with leaves and points. */
  const dormer=(f,u,y=11.95)=>{const w=2.3,d=f.part(u-w/2,u+w/2,.24),q=d.at,c=w/2;k.solid([q(0),q(w),q(w,-1.6),q(0,-1.6)],y+.05,15.1,{openings:cross(d,c,12.35,1.25,2.2,{cross:[.58],rim:.15,panes:4,ink:TRIM,sill:false})});lines(d,[[12.05,.14,.12],[14.85,.2,.14]])
    k.using({ink:'#8c8674',kind:ASHLAR},()=>{const a=(e,b,h)=>at(q(e,b),h);k.polygon([a(-.08,.16,15.05),a(w+.08,.16,15.05),a(w-.05,-.56,16.15),a(.05,-.56,16.15)]);k.polygon([a(w,.14,15.05),a(w,-.6,15.05),a(w-.05,-.56,16.15)]);k.polygon([a(0,-.6,15.05),a(0,.14,15.05),a(.05,-.56,16.15)])})
    const g=f.part(u-w/2+.05,u+w/2-.05,-.3),r=g.at,W=w-.1,T=18.55,H=21.7;k.solid([r(0),r(W),r(W,-3),r(0,-3)],14.8,T,{openings:cross(g,W/2,16.35,1.15,1.85,{cross:[.55],rim:.15,panes:3,ink:TRIM,sill:false})});lines(g,[[16.12,.16,.16],[T-.2,.2,.22]]);m.gable(g,T,H,{thick:.38,copeWide:.16,cope:OLD});leaves(g,W/2,W,T,H-T,5)
    o.hip([r(0,-.35),r(0,-5),r(W,-5),r(W,-.35)],r(W/2,-.35),r(W/2,-5),T+.05,H-.35,{over:.06,gables:[1,1],ridge:LEAD});for(const e of [.05,W-.05]){const [x,z]=r(e,-.05);point(x,T-.5,z,3.3)}const [x,z]=r(W/2,-.18);flower(x,H-.05,z,1.05)}
  /** Broken masonry: blocks of uneven height side by side. */
  const ruin=(u,v,l,w,y0,tops)=>k.using({ink:OLD,kind:ASHLAR},()=>{const n=tops.length,long=l>w;tops.forEach((h,i)=>{const a=(i+.5)/n-.5,[x,z]=P(u+(long?a*l:0),v+(long?0:a*w));k.box(frame(x,z,D.turn),long?l/n:l,long?w:w/n,y0,h)})})
  const shaft=(u,v,l,w,y0,y1,{ink=STONE,cap=true}={})=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink,kind:ASHLAR},()=>k.box(g,l,w,y0,y1-(cap?.35:0)));if(cap){loose(OLD,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-.6,y1-.45);k.box(g,l+.34,w+.34,y1-.35,y1-.12);k.box(g,l+.1,w+.1,y1-.12,y1)});loose('#2f2d29',PLAIN,()=>k.box(g,l-.35,w-.35,y1-.05,y1+.02))}}
  /** The foot of the front that leans against the wall, brown from the river. */
  const foot=(f,y0,y1,out)=>k.using({ink:STAIN,kind:ASHLAR},()=>{const p=(u,o_,y)=>spot(f,u,o_,y);k.polygon([p(0,out,y0),p(f.long,out,y0),p(f.long,.02,y1),p(0,.02,y1)]);k.polygon([p(f.long,out,y0),p(f.long,-.3,y0),p(f.long,.02,y1)]);k.polygon([p(0,-.3,y0),p(0,out,y0),p(0,.02,y1)])})
  return {win,slit,teeth,leaves,point,flower,dormer,ruin,shaft,foot}
}

/** The two corner towers: square blocks a storey higher than the wing, with a walk on carved stones and no roof. */
function towers(k,m,o,t){
  const {loose,block}=m,{lines}=o,TOP=19.2
  const tower=(a,b,c,d,holes,name,extra)=>k.using(name,()=>{
    const fs={n:north(b,a,c),s:south(d,a,c),e:east(c,b,d),w:west(a,b,d)},open=holes.flatMap(([s,q,...own])=>typeof own[0]==='string'?t.slit(fs[s],fs[s].c(q),...own.slice(1)):t.win(fs[s],fs[s].c(q),...own));k.solid(box(a,b,c,d),ROAD-2,17.3,{openings:open})
    const w=.72,out=box(a-w,b-w,c+w,d+w),inn=box(a+.1,b+.1,c-.1,d-.1);k.solid(out,17.2,TOP,{holes:[inn]});k.using({ink:OLD,kind:ASHLAR},()=>k.solid(box(a+.1,b+.1,c-.1,d-.1),17,18.3,{holes:[box(a+1.1,b+1.1,c-1.1,d-1.1)]}));loose('#a39c88',CLOTH,()=>k.lid(box(a+1,b+1,c-1,d-1),17.32))
    for(const f of Object.values(fs)){t.teeth(f,15.5,17.2,w,{every:1.02});const g=f.part(-w,f.long+w,w);lines(g,[[18.15,.16,.1],[TOP-.18,.2,.12]])}
    loose(TRIM,PLAIN,()=>{for(const f of Object.values(fs))for(const [y,q] of [[4.6,.12]])block(f,0,f.long,y,y+.2,q)});extra?.(fs)
  })
  tower(.2,.6,8.7,12.8,[['n',4.7,12.1],['n',4.7,6.4],['n',4.7,.9],['w',9.4,12.4,1.4,2.3],['n',1.4,'s',9.8,.35,.6],['n',7.6,'s',-3.8,.7,1.2],['n',3.2,'s',-4.2,.7,1.2],['n',7.8,'s',3,.35,.6],['s',2.6,'s',14.6,.6,.8],['e',2,'s',15.2,.4,.6]],story(['West tower','Westturm'],['One of the two square towers at the ends of the wing, a storey higher than the rest. Their pointed roofs are lost, only walk and breastwork stand.','Einer der beiden viereckigen Türme an den Enden des Flügels, ein Geschoss höher als der Rest. Ihre Spitzdächer sind verloren, nur Wehrgang und Brüstung stehen noch.']),fs=>t.foot(north(.6,.2,8.7),ROAD-.6,-3.6,1.15))
  tower(34,.9,42.9,12.6,[['n',37.4,11.8],['n',37.4,6.3],['n',38.9,.8],['n',41.6,'s',10,.4,.7],['n',41.6,'s',4,.4,.7],['n',35.2,'s',2.2,.5,.9],['n',36,'s',-3.8,.7,1.1],['n',40.5,'s',-3.8,.7,1.1],['e',8.6,11.9,1.45,2.4],['e',8.4,6.3,1.45,2.45],['e',3.1,11.9,.6,.9,{n:1,bars:[]}],['e',3.1,2.1,.65,.95,{n:1,bars:[]}],['e',2.7,'s',6.7,.4,.55],['e',5.4,'s',6.8,.3,.5]],story(['East tower','Ostturm'],['The larger of the two towers. Remains of chimneys and walls from its lost top storey stand in the open.','Der größere der beiden Türme. Reste von Kaminen und Mauern des verlorenen Obergeschosses stehen im Freien.']),fs=>{
    t.foot(north(.9,34,42.9),ROAD-.6,-3.8,1.1);k.solid(box(42.7,11.1,43.7,13.3),-6,17.3);k.solid(box(42.6,10.6,44.4,14),17.2,19.4);t.teeth(east(43.7,11.1,13.3),15.5,17.2,.7,{every:.9})
    // The narrow pier between tower and wing.
    const g=north(1.7,31.9,34);k.solid(box(31.9,1.7,34.2,6),3.4,14.9,{openings:[...t.slit(g,.8,12.9,.45,.8),...t.slit(g,1.2,5,.4,.7)]});o.hip(box(31.6,1.4,34.1,6),P(31.6,5.5),P(34.1,5.5),14.9,17,{gables:[1,1],over:.1});k.using({ink:STAIN,kind:ASHLAR},()=>k.solid(box(32.1,1.2,34.1,5),ROAD-1,3.4));lines(g,[[3.3,.2,.2]])})
  // What is left of chimneys and walls on both platforms.
  t.ruin(7.9,6.8,1.7,4,17,[22.6,24.9,24.6,22]);t.ruin(6.6,10.4,3,1,17,[18.4,19.6,20.6]);t.ruin(34.7,3.4,1.5,3.6,17,[19.8,21.4,20.6]);t.ruin(34.7,7.4,1.4,2.2,17,[22.6,21.2]);t.ruin(34.8,11.6,1.6,3,17,[20.4,22.2,21.6]);t.ruin(38,12.6,4,1.2,17,[23.2,21.8,22.6,20.6]);t.ruin(42.6,8,1,4,17,[19.6,20.2,20.8]);t.shaft(36.7,12.9,1.5,1.2,17,25)
  loose('#b5b0a2',IRON,()=>{const [x,z]=P(1.2,2);k.cone(x,z,.05,.03,17,24.5,5)})
}

/** The wing between the towers, on the river and on the court, with walk, tall dormers and steep roof. */
function wing(k,m,o,t){
  const {loose,block}=m,{lines}=o,A=8.7,B=34,N=2.7,S=13,E=14.9,W=.68
  const f=north(N,A,B),g=south(S,A,B),river_=[10.9,16.1,23.3,29.4],court=[12.9,22.8,30.4]
  k.using(story(['Front on the Loire','Loirefront'],['The white tufa wall once stood straight in the water. The road along its foot was built between 1829 and 1833. A walk on carved stones and dormers with leaves and points crown it.','Die weiße Tuffwand stand einst direkt im Wasser. Die Straße an ihrem Fuß entstand zwischen 1829 und 1833. Oben sitzen ein Wehrgang auf gemeißelten Steinen und Gauben mit Blattwerk und Spitzen.']),()=>{
    const open=[];for(const u of river_)open.push(...t.win(f,f.c(u),6.3),...t.win(f,f.c(u),.8));for(const u of [12.6,17.2,20.8,24.4,30.5])open.push(...t.slit(f,f.c(u),-4.2,.7,1.1));k.solid(box(A,N,B,8),ROAD-2,E,{openings:open});t.foot(north(N,A,32.1),ROAD-.6,-3.6,1.3)
    walk(north(N-W,A,31.9),river_,f)
    for(const u of river_)t.dormer(north(N-W,A,31.9),31.9-u)
  })
  /** The walk before the wall: closed breast with small dark openings under the eaves. */
  function walk(w,axes,wall){
    const mids=axes.map(u=>wall===f?w.long-(u-A):w.c(u)).sort((a,b)=>a-b);let from=0
    for(const c of [...mids,w.long+1.1]){const to=Math.min(w.long,c-1.1),l=to-from;if(l>.2){const g=w.part(from,to),n=l>5?3:l>2.6?2:l>1.3?1:0,d=-W-.1;k.solid([g.at(0),g.at(l),g.at(l,d),g.at(0,d)],11.9,E,{openings:Array.from({length:n},(_,i)=>t.slit(g,(i+.5)*l/n,13.5,.6,.95)[0])})}from=c+1.1}
    t.teeth(w.part(0,w.long,-W),10.4,11.9,W,{every:.98,skip:mids})}
  k.using(story(['Court front','Hoffront'],['Towards the court the wing shows the same walk and three tall dormers, richly carved.','Zum Hof zeigt der Flügel denselben Wehrgang und drei hohe, reich verzierte Gauben.']),()=>{
    const open=[];for(const u of court)open.push(...t.win(g,g.c(u),1.35,1.45,2.6),...t.win(g,g.c(u),6.4,1.4,2.5));for(const u of [15,20,26.5])open.push(...t.slit(g,g.c(u),.15,.45,.5));k.solid(box(A,7.9,B,S),-3,E,{openings:open});lines(g,[[1,.18,.14]])
    const w=south(S+W,10.4,32);walk(w,court,g);for(const u of court)t.dormer(w,w.c(u))
  })
  // Steep roof and chimneys.
  o.hip(box(A-.2,N-W-.1,B,S+W+.1),P(A-.2,8),P(B,8),E+.05,23.3,{gables:[1,1],over:.12});t.shaft(19.7,3.9,2,1.3,15,24.6);t.shaft(26.4,7.6,1.4,3.1,20,26.4)
}

/** The tall stair turret with its pointed roof and the Renaissance stair in the other corner. */
function stairs(k,m,o,t){
  const {loose,block}=m,{lines,spot}=o
  k.using(story(['Old stair turret','Alter Treppenturm'],['A stair climbs in this turret with eight sides under a pointed roof of slate.','In diesem achteckigen Turm unter einem spitzen Schieferdach steigt eine Treppe auf.']),()=>{
    const [x,z]=P(7.9,14.2),R=round(x,z,2.85,8,bear(22.5)),open=[],fs=facesOf(R).filter(f=>f.long>1);const pick=b=>fs.reduce((q,f)=>{const a=n=>Math.cos((bear(b)-n)*Math.PI/180),n=f_=>Math.atan2(f_.n[0],-f_.n[1])*57.2958;return a(n(f))>a(n(q))?f:q})
    {const f=pick(135);for(const y of [4.2,7.2,10.2,13.2,16.2,19])open.push(...o.cross(f,f.long/2,y,.62,1,{n:1,cross:[],rim:.12,panes:0,sill:false}));open.push([f.at(f.long/2),.4,'rect',1.05,2.1,.5,'door']);loose(TRIM,PLAIN,()=>{block(f,f.long/2-.85,f.long/2+.85,2.65,2.9,.16)})}
    k.solid(R,-2,21.1,{openings:open});loose(TRIM,PLAIN,()=>{for(const f of facesOf(R)){block(f,0,f.long,20.85,21.1,.2);if(f!==pick(135))block(f,0,f.long,1,1.2,.1)}});o.bell(x,z,[[3.25,21.05],[2.65,22],[.1,28.4]],{n:8});m.finial(x,28.2,z,2.4)
  })
  k.using(story(['Renaissance stair','Renaissancetreppe'],['Built around 1520 for Jean III de Chambes and Marie de Châteaubriant. Pilasters and carved panels frame the windows, round discs of slate sit in the parapet.','Um 1520 für Jean III. de Chambes und Marie de Châteaubriant gebaut. Pilaster und Reliefs rahmen die Fenster, in der Brüstung sitzen runde Schieferscheiben.']),()=>{
    const [x,z]=P(33.9,15.9),R=round(x,z,3.05,8,bear(22.5)),fs=facesOf(R),n=f=>Math.atan2(f.n[0],-f.n[1])*57.2958,best=fs.reduce((q,f)=>Math.cos((n(f)-bear(215))/57.2958)>Math.cos((n(q)-bear(215))/57.2958)?f:q),c=best.long/2,Y=[4,6.8,9.6,12.4],open=[[best.at(c),.5,'rect',1.05,2.2,.5,'dark']]
    const f=best;for(const y of Y)open.push(...o.cross(f,c,y,1.2,1.35,{n:2,cross:[],rim:.1,panes:3,sill:false,ink:TRIM}));k.solid(R,-2,15.1,{openings:open})
    for(const [a,b] of [[.45,2.85],...Y.map(y=>[y-.1,y+1.5])])o.strips(f,[c-.86,c+.86],a,b,{w:.26,out:.13});for(const y of [3,...Y.flatMap(y=>[y-.28,y+1.5]),15])lines(f,[[y,.17,.2]],{from:c-1.12,to:c+1.12})
    // Carved panels between the windows: medallions, putti, a stag at the top.
    loose('#cfc5a8',PLAIN,()=>{for(const [a,b] of [[3.2,3.7],[5.7,6.5],[8.5,9.3],[11.3,12.1],[14.1,14.95]]){const h=b-a;for(let i=0;i<5;i++){const u=c-.68+i*.34,r=h*.3,q=spot(f,u,.02,(a+b)/2);k.polygon(Array.from({length:6},(_,j)=>spot(f,u+Math.cos(j/6*6.2832+i)*r*(i%2?.5:.62),.07,(a+b)/2+Math.sin(j/6*6.2832+i)*r)));if(i%2)k.beam(spot(f,u-.12,.07,a+h*.2),spot(f,u+.14,.07,b-h*.2),.08,.09)}}})
    for(const g of fs){loose(TRIM,PLAIN,()=>{block(g,0,g.long,14.95,15.2,.22);block(g,0,g.long,16.05,16.3,.2);if(g!==best)block(g,0,g.long,1,1.18,.1)});k.solid([g.at(0),g.at(g.long),g.at(g.long,-.25),g.at(0,-.25)],15.1,16.1);loose('#6d7a80',PLAIN,()=>{for(let i=0;i<7;i++)for(const j of [0,1]){const u=(i+(j?1:.5))*g.long/7;if(u<g.long-.1)k.polygon(Array.from({length:9},(_,q)=>spot(g,u+Math.cos(q/9*6.2832)*.15,.05,15.42+j*.36+Math.sin(q/9*6.2832)*.15)))}})}loose('#a39c88',CLOTH,()=>k.lid(round(x,z,2.8,8,bear(22.5)),15.25))
  })
}

/** The houses at the west end by the gate. */
function annexes(k,m,o,t){
  const {loose,block}=m,{lines,spot}=o
  k.using(story(['West annexes','Westliche Anbauten'],['Lower buildings lean on the west tower. Teeth of stone at a corner show where a wall was to go on or was broken off.','Niedrigere Bauten lehnen am Westturm. Verzahnte Steine an einer Ecke zeigen, wo eine Mauer weitergehen sollte oder abgebrochen ist.']),()=>{
    // House with a lean-to roof towards the court.
    const s=south(20.6,0,8.8),w=west(0,12.8,20.6);k.solid(box(0,12.6,8.8,20.6),-4,8.6,{openings:[...t.win(w,4.6,5.6,.8,1.9,{n:1,bars:[.55],hood:false}),...t.slit(s,2,2.4,.55,.7),...t.slit(s,6,2.4,.55,.7),[w.at(6.9),.1,'rect',1,2,.4,'door']]});lines(s,[[7.4,.16,.1]])
    const p=(u,v,y)=>at(P(u,v),y);k.using({ink:STONE,kind:ASHLAR},()=>{k.polygon([p(0,20.6,8.55),p(0,12.6,8.55),p(0,12.6,13.4)].reverse());k.polygon([p(0,12.6,8.55),p(0,20.6,8.55),p(0,12.6,13.4)].reverse());k.polygon([p(8.8,20.6,8.55),p(8.8,12.6,8.55),p(8.8,12.6,13.4)]);k.polygon([p(8.8,12.6,8.55),p(8.8,20.6,8.55),p(8.8,12.6,13.4)])});k.using({ink:SLATES,kind:SLATE},()=>{o.up(p(-.25,21,8.45),p(9.1,21,8.45),p(9.1,12.8,13.55),p(-.25,12.8,13.55));k.polygon([p(-.25,21,8.4),p(9.1,21,8.4),p(9.1,12.8,13.5),p(-.25,12.8,13.5)])})
    // Tall block on the ditch.
    const n=north(3.4,-7.6,.3),q=west(-7.6,3.4,13),a=south(13,-7.6,.3);k.solid(box(-7.6,3.4,.3,13),ROAD-1.5,8.3,{openings:[...t.slit(q,3,6.2,.9,1),...t.slit(q,3.2,-.4,.9,1.1),...t.win(n,n.c(-5.4),3.4),...t.slit(n,n.c(-5.4),-1.6,.9,1.4),[n.at(n.c(-5.2)),ROAD+.15,'round',1.9,3,.45,'door']]});k.solid(box(-6.3,3.6,.3,12.8),8,11.4,{openings:[...t.win(north(3.6,-6.3,.3),2.2,8.9,1.2,1.7,{hood:false})]});lines(west(-6.3,3.6,12.8),[[11.2,.2,.16]]);lines(q,[[8.1,.2,.14]])
    k.using({ink:SLATES,kind:SLATE},()=>{o.up(p(-8,3.2,8.1),p(-8,13.2,8.1),p(-6.2,13.2,9.6),p(-6.2,3.2,9.6));o.up(p(-6.5,3.4,11.45),p(-6.5,13,11.45),p(.2,13,12.6),p(.2,3.4,12.6))});k.solid(box(-6.3,12.4,.3,13),11,12.5)
    const tall=north(1.8,-3.2,.3);k.solid(box(-3.2,1.8,.3,5),ROAD-1.5,12.5,{openings:[...t.slit(tall,1.6,8.8,.45,.9),...t.slit(tall,1.6,4.6,.2,1),...t.slit(tall,3.2,-1,.5,1)]});k.using({ink:SLATES,kind:SLATE},()=>o.up(p(-3.4,1.5,12.4),p(.2,1.5,12.4),p(.2,5.2,13.6),p(-3.4,5.2,13.6)));m.gable(west(-3.2,1.8,5),12.5,13.6,{thick:.4,copeWide:.15})
    // Toothed stones at both corners, and a fragment of an old wall on the tower.
    k.using({ink:OLD,kind:ASHLAR},()=>{for(let i=0;i<17;i++){const y=ROAD+1+i*.95;const d=i%2?.55:.25;k.solid(box(-7.6-d,3.5,-7.5,4.3),y,y+.55);k.solid(box(-7.6-d,12.3,-7.5,12.95),y,y+.55)}for(let i=0;i<5;i++)k.solid(box(-.55,3.6,.25,4.2+i%2*.4),12.9+i*.75,13.4+i*.75)});t.ruin(-3,3.6,5.4,.5,11.6,[12,12.8,13.6,13])
    // Porch by the gate, and the pyramid of moss at the foot of the tower.
    k.solid(box(-3.4,14.6,.1,19.6),-7,2.7,{openings:[...t.slit(west(-3.4,14.6,19.6),2.2,.6,.5,.8)]});k.using({ink:SLATES,kind:SLATE},()=>{o.up(p(-3.8,14.4,2.6),p(-3.8,19.9,2.6),p(.05,19.9,4.9),p(.05,14.4,4.9));k.polygon([p(-3.4,19.6,2.6),p(0,19.6,2.6),p(0,19.6,4.8)])});k.using({ink:'#6c6a45',kind:RUBBLE},()=>{const [x,z]=P(-1.2,1.5);k.cone(x,z,2.6,.1,ROAD-1,-4.6,4)})
  })
}

/** The house on the south-east: gable to the court, round corner with a walk to the garden side. */
function lodging(k,m,o,t){
  const {loose,block}=m,{lines,spot}=o,W=35.6,X=48.2,N=12.8,S=21.9,E=14.2,r=4.2
  k.using(story(['South-east wing','Südostflügel'],['A steep gable with leaves of stone looks south. The outer corner is round like a tower and has its own walk.','Ein steiler Giebel mit steinernem Blattwerk blickt nach Süden. Die äußere Ecke ist rund wie ein Turm und hat einen eigenen Wehrgang.']),()=>{
    const arc_=(q,n=10)=>Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI/2;return [X-r+Math.sin(a)*(r+q),N+1+r-Math.cos(a)*(r+q)]}),out=ring([[W,N],[X-r,N],...arc_(0),[X,S],[W,S]]),w=west(W,N,S),s=south(S,W,X),e=east(X,N+1+r,S),open=[...t.win(w,7,1.3,1.35,2.5),...t.win(w,7,6.1,1.35,2.4),...t.win(w,7,10.6,1.35,2.2),...[[2.6,6.2,.75,1.8],[2.6,10.9,.65,1.2],[8.2,8.7,.65,1.1],[8,5,.6,1.2],[8.6,11.6,.6,1],[6.8,1.4,.45,1.1]].flatMap(([u,y,a,h])=>t.slit(s,u,y,a,h)),...t.slit(e,1.6,8.2,.75,1.1),...t.slit(e,1.7,10,.6,.8),...t.slit(e,3.4,3.2,.14,1.7)]
    k.solid(out,-8,E,{openings:open});lines(w,[[E-.25,.25,.3]])
    // Walk with its carved stones around the outer side.
    const path=[...arc_(0),[X,S]],o2=path.map(([a,b],i)=>i===path.length-1?[X+.65,S]:arc_(.65)[i]),belt=ring([[X-r-1.5,N+1.4],...o2,[X-.5,S],[X-.5,N+1+r]]);k.solid(ring([[X-r,N+.36],...arc_(.65).slice(1),[X+.65,S],[X-.4,S],[X-.4,N+3],[X-r,N+1.6]]),11.3,E+.05)
    for(let i=0;i<path.length-1;i++){const [a,b]=path[i],[c,d]=path[i+1],f=F(c,d,a,b);if(f.long>3)t.teeth(f,9.9,11.3,.65,{every:.95});else if(i%2===0)t.teeth(f,9.9,11.3,.65,{every:2,from:.1,to:.5,panel:false})}
    loose('#33322e',PLAIN,()=>{for(const [u,v,b] of [[X+.66,20.3,90],[X+.66,17.7,90]]){const f=side(...P(u,v),0,bear(b),.75);block(f,0,.75,12.7,13.7,.02)}for(const a of [68,35]){const q=a/57.2958,f=side(...P(X-r+Math.sin(q)*(r+.66),N+1+r-Math.cos(q)*(r+.66)),0,bear(a),.75);block(f,0,.75,12.7,13.7,.02)}})
    // Roof: ridge from the tower to the gable, curved eaves over the round corner.
    const p=(u,v,y)=>at(P(u,v),y),R0=p(40.4,N-.2,20.3),R1=p(40.4,S-.35,20.3),eave=arc_(1).map(([a,b])=>p(a,b,E-.05));k.using({ink:SLATES,kind:SLATE},()=>{o.up(p(W-.35,N,E),p(W-.35,S-.35,E),R1,R0);o.up(p(X+1,S-.35,E-.05),eave.at(-1),R0,R1);for(let i=0;i<eave.length-1;i++)o.up(eave[i],eave[i+1],R0);for(let i=0;i<eave.length-1;i++)k.polygon([eave[i],eave[i+1],p(X-r,N+1+r,E-.06)])});loose(LEAD,PLAIN,()=>k.beam([R0[0],R0[1]+.05,R0[2]],[R1[0],R1[1]+.05,R1[2]],.26,.2))
    m.gable(s,E,20.9,{thick:.55,mid:40.4-W,copeWide:.2,cope:OLD});loose(OLD,PLAIN,()=>{for(const [u0,n] of [[0,7],[s.long,11]])for(let i=1;i<n;i++){const q=i/n,z=spot(s,u0+(40.4-W-u0)*q,-.15,E+.2+6.7*q);k.cone(z[0],z[2],.12,.2,z[1],z[1]+.2,5);k.cone(z[0],z[2],.2,.04,z[1]+.2,z[1]+.42,5)}});{const [x,z]=s.at(40.4-W,-.2);t.flower(x,20.9,z,.9);const [a,b]=s.at(.2,-.2);t.point(a,E-.4,b,3.6,.2);const [c,d]=s.at(7.6,-.2);t.point(c,17,d,3.2,.18)}
    t.shaft(46.5,20,1.7,1.5,E,24.2);t.shaft(40.7,20.6,1.6,1.1,18,24.2)
    // Broken wall that steps down from the corner.
    k.using({ink:STONE,kind:ASHLAR},()=>{for(let i=0;i<9;i++)k.solid(box(X-1.3,S-.1+i*.62,X-.1,S+.54+i*.62),-6,10.6-i*.78)})
  })
  // The small house with the roof of stone slabs against the east tower.
  k.using(story(['Small house on the ditch','Kleines Haus am Graben'],['A low building with a pyramid of stone slabs hides half of a dormer window.','Ein niedriger Bau mit einer Pyramide aus Steinplatten verdeckt eine Fenstergaube zur Hälfte.']),()=>{
    const p=(u,v,y)=>at(P(u,v),y);k.solid(box(42.8,3.6,47.6,12.6),ROAD-1,-1.6);lines(east(47.6,3.6,12.6),[[-1.8,.2,.16]]);k.using({ink:'#77725f',kind:SLATE},()=>{const T=p(43,8,4.4);o.up(p(42.9,3.3,-1.5),p(47.9,3.3,-1.5),T);o.up(p(47.9,3.3,-1.5),p(47.9,12.9,-1.5),T);o.up(p(47.9,12.9,-1.5),p(42.9,12.9,-1.5),T)})
    const d=east(44.6,9.9,12.3);k.solid(box(42.8,9.9,44.6,12.3),-3,3.5,{openings:t.win(d,1.2,.95,1.3,2.2,{hood:false})});m.gable(d,3.5,6.3,{thick:.4,copeWide:.16,cope:OLD});t.leaves(d,1.2,2.4,3.5,2.8,4);const [x,z]=d.at(1.2,-.15);t.flower(x,6.3,z,.7);o.hip([d.at(0,-.3),d.at(0,-1.8),d.at(2.4,-1.8),d.at(2.4,-.3)],d.at(1.2,-.3),d.at(1.2,-1.8),3.5,6,{gables:[1,1],over:.03,ridge:SLATES})
    k.using({ink:'#a59c85',kind:ASHLAR},()=>k.solid(box(46.6,10.6,50.4,14.4),-8,-3.7,{openings:[[east(50.4,10.6,14.4).at(2.6),-6.3,'rect',1.1,2.1,.3,'door']]}));k.using({ink:'#77725f',kind:SLATE},()=>{const q=p(47.6,13.6,-2.1),a=[[46.4,10.3],[50.8,10.3],[50.8,14.7],[46.4,14.7]].map(([u,v])=>p(u,v,-3.7));a.forEach((c,i)=>o.up(c,a[(i+1)%4],q))})
  })
}

/** Court, walls of the terraces, gate and the shed on the hill side. */
function yard(k,m,o,t){
  const {loose,block}=m,wall=(a,b,y0,y1,{w=.8,ink=WALL,kind=RUBBLE,cope=true}={})=>{const f=face(P(...a),P(...b));k.using({ink,kind},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],y0,y1));if(cope)loose('#8b8470',PLAIN,()=>block(f,-.05,f.long+.05,y1-.02,y1+.14,.1,-w-.1));return f}
  loose('#ddd2b8',CLOTH,()=>k.lid(ring([[-4,20.6],[9,20.6],[10,13.4],[33,13.4],[35.8,22],[45.4,22],[45.4,31],[44.6,48.4],[6.4,39.6],[6,28.4],[-4,25.4]]),0))
  // The hill behind lies six metres above the court.
  wall([44.8,48.2],[6.2,39.4],-1,6.7,{w:-.9});wall([6.2,39.6],[5.6,36],-1,6.6);wall([45.4,31],[45.2,48.4],-4,6.2)
  k.solid(box(-3.6,28.3,5.9,36.2),-3,4.1,{openings:[[east(5.9,28.3,36.2).at(2),.1,'rect',2.4,2.8,.4,'door'],[east(5.9,28.3,36.2).at(5.6),1,'rect',1.4,1.4,.3,'pane']]});k.using({ink:SLATES,kind:SLATE},()=>{const p=(u,v,y)=>at(P(u,v),y);o.up(p(-3.9,28,4.05),p(6.3,28,4.05),p(6.3,36.5,5.9),p(-3.9,36.5,5.9));k.polygon([p(6.3,28,4),p(-3.9,28,4),p(-3.9,36.5,5.85),p(6.3,36.5,5.85)])});k.solid(box(-3.6,35.6,5.9,36.2),3,5.7)
  // Terrace block in the south-east and the wall of the court.
  k.using({ink:WALL,kind:ASHLAR},()=>{const b=[[45.4,31.2],[54.2,30.6],[55,39],[54,39.4],[54.6,47.6],[45.4,48.6]],R=ring(b);k.solid(R,-5.5,4.7,{openings:[...t.slit(east(54.6,31,47),4,.6,.3,1.4)].slice(0,0)});for(let i=0;i<5;i++)if(i!==5)wall(b[i+1],b[i],4.4,5.7,{w:.6,ink:WALL,kind:ASHLAR});wall([45.4,48],[45.4,31.2],4.4,5.7,{w:.5,kind:ASHLAR});loose('#c9bfa6',CLOTH,()=>k.lid(R,4.74))});wall([47.1,31.2],[47.1,23],-6,3.4,{w:1.1,kind:ASHLAR})
  for(const [u,v] of [[48,35],[51,38],[49,42.5]]){const [x,z]=P(u,v);k.cone(x,z,.35,.3,4.7,5.5,8);loose('#f0ece0',CLOTH,()=>{k.cone(x,z,.05,.05,4.7,7,5);k.cone(x,z,1.5,.06,6.7,7.4,8)})}
  // Way in over the ditch, with parapets, gate and railing.
  wall([-16,20],[-3.4,20],-7.5,1.1,{w:.6});wall([-32,21.2],[-16,20.2],-3,.9,{w:.6});wall([-6.4,26.4],[-22,26],-2,1,{w:-.6});for(const [u,v,h] of [[-5.2,20.4,1.9],[-5.2,26,3.6]]){const [x,z]=P(u,v);k.using({ink:WALL,kind:RUBBLE},()=>k.box(frame(x,z,D.turn),1.5,1.4,-1,h));loose('#8b8470',PLAIN,()=>k.box(frame(x,z,D.turn),1.7,1.6,h,h+.18))}
  loose('#5f7f95',IRON,()=>{const leaf=(a,b)=>{const A=P(...a),B=P(...b);for(const h of [.2,1.3,2])k.beam(at(A,h),at(B,h),.06);for(let i=0;i<=12;i++){const q=i/12,p=[A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q];k.beam(at(p,.1),at(p,2.3),.04)}};leaf([-5,21.2],[-2.8,21.4]);leaf([-5,25.2],[-2.8,25]);
    const A=P(9.2,20.4),B=P(8.2,27.6);for(const h of [.3,1])k.beam(at(A,h),at(B,h),.05);for(let i=0;i<=16;i++){const q=i/16,p=[A[0]+(B[0]-A[0])*q,A[1]+(B[1]-A[1])*q];k.beam(at(p,0),at(p,1.05),.04)}})
  {const [x,z]=P(35.6,41);loose('#4d6a37',LEAVES,()=>{k.cone(x,z,.15,.15,0,.6,6);k.cone(x,z,1.6,.1,.5,4.4,9)});for(const [u,v] of [[-20,27.2],[-17,27.4],[-14,27.3],[-11,27.4]]){const [a,b]=P(u,v);loose('#5b7440',LEAVES,()=>{k.cone(a,b,.9,1.3,-.6,.6,8);k.cone(a,b,1.3,.4,.6,1.6,8)});loose('#cf8494',LEAVES,()=>{for(let i=0;i<9;i++){const q=k.roll()*6.28,h=k.roll();k.cone(a+Math.sin(q)*(1.3-h*.6),b+Math.cos(q)*(1.3-h*.6),.13,.05,.6+h*.75,.85+h*.75,5)}})}}
}

/** The Loire, its bank and the low wall of the road. */
function river(k,m){
  k.using(story(['Loire','Loire'],['Until the road was built, the water reached the foot of the castle.','Bis zum Bau der Straße reichte das Wasser bis an den Fuß des Schlosses.']),()=>k.water(SHORE.concat([[250,-250],[-250,-250]]),LOIRE))
  for(let i=0;i<STREET.length-1;i++){const f=face(...[i+1,i].map(j=>{const g=face(STREET[Math.max(0,j-1)],STREET[Math.min(STREET.length-1,j+1)]),[x,z]=STREET[j];return [x+g.d[1]*4.9,z-g.d[0]*4.9]}));k.using({ink:'#b3a88e',kind:RUBBLE,loose:true},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.5),f.at(0,-.5)],-14,-7.35));m.loose('#8b8470',PLAIN,()=>m.block(f,0,f.long,-7.37,-7.22,.08,-.58))}
}
/** Edge of the water on the map, from east to west. */
const SHORE=[[-250,-128],[-116,-97],[-80,-88],[-55,-80],[-28,-70],[-2,-58],[24,-47],[46,-37],[64,-31],[90,-21],[122,-8],[250,30]]

export const castle=surveyed({
  id:'montsoreau',name:['Château de Montsoreau','Schloss Montsoreau'],place:['Montsoreau, France','Montsoreau, Frankreich'],spot:[.0622,47.2155],zero:42,survey:120,office:'fr',park:130,reach:170,themes:[['4',['Gothic','Gotik']],['5',['Renaissance','Renaissance']]],
  clear:(x,z)=>clearOf([...BARE,box(-34,14,8,27),box(-60,-8,80,1),box(44,-1,74,24)])(x,z)||z<shore(x)+4,
  level:[[box(-34,20.6,-4,25.6),-.15],[ring([[8,13],[45,13],[45,30],[44.4,47.6],[7,39],[6.5,21],[-4,21],[-4,25],[8,25]]),-.2],[box(45.5,31.5,54,47),0],[box(-7,-5,42.9,12.5),-8.35]],
  look:{loose:true,wall:['#ded5bd',1],trim:'#e6dfca',windows:{wide:.9,high:1.5,every:3.4,story:2.9},parts:[]},
  more,
  about:['The ground, trees and the houses of the village come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its walls, roofs and terraces. Windows, walks, dormers, stairs and chimneys are drawn by hand after photographs, to about half a metre. Estimated are the storeys of the west annexes, the remains on top of the towers and the pointed roof of the old stair, which the laser hardly caught. The carved panels of the Renaissance stair are simplified, and the inside is not shown.','Gelände, Bäume und die Häuser des Dorfes stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der Mauern, Dächer und Terrassen. Fenster, Wehrgänge, Gauben, Treppen und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Geschätzt sind die Geschosse der westlichen Anbauten, die Reste auf den Türmen und die Spitze des alten Treppenturms, die der Laser kaum erfasst hat. Die Reliefs der Renaissancetreppe sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle on the Loire with its court and the village behind.','Das Schloss an der Loire mit seinem Hof und dem Dorf dahinter.']]],
  mini:{view:[[8,2,-14],5,28,150],foot:-10},home:[[10,3,-14],352,15,118],cover:[[12,4,-16],352,10,104],
  sights:[[['Front on the Loire','Loirefront'],[18,4,-30],25,5,74],[['Renaissance stair','Renaissancetreppe'],[22,7,-13],243,5,34],[['Court','Hof'],[10,6,-16],205,16,62],[['Eastern corner','Ostecke'],[40,4,-16],98,6,62],[['Way in','Zugang'],[-6,7,-30],268,4,46],[['From above','Von oben'],[10,0,-10],160,46,140]],
  story:[['A fortress stood here from about 990. Powerful neighbours fought over it, and Henry II took it in 1152 and again in 1156.','Seit etwa 990 stand hier eine Festung. Sie war zwischen den Mächtigen umkämpft, Heinrich II. nahm sie 1152 und noch einmal 1156 ein.'],
    ['From about 1450 Jean II de Chambes built the present castle; by about 1462 the wings stood. It still looks like a fortress, but large windows open to the river. His descendant Jean III de Chambes added the Renaissance stair around 1520.','Ab etwa 1450 baute Jean II. de Chambes das heutige Schloss, um 1462 standen die Flügel. Es sieht noch aus wie eine Festung, hat aber große Fenster zum Fluss. Jean III. de Chambes fügte um 1520 die Renaissancetreppe an.'],
    ['Until the road was laid out in 1829 to 1833 the river washed the foot of the walls. In the 20th century the castle was restored, the last time from 1999 to 2001.','Bis zum Bau der Straße 1829 bis 1833 stand der Fuß der Mauern im Fluss. Im 20. Jahrhundert wurde das Schloss wiederhergestellt, zuletzt 1999 bis 2001.']],
  sources:[['Inventaire Pays de la Loire: château de Montsoreau (PDF)','https://gertrude.paysdelaloire.fr/dossier/pdf/159301b2-4d3b-4e5b-b2a8-c59d560eac0f/chateau-de-montsoreau.pdf']]
})
function shore(x){for(let i=0;i<SHORE.length-1;i++){const [a,b]=SHORE[i],[c,d]=SHORE[i+1];if(x>=a&&x<=c)return b+(d-b)*(x-a)/(c-a)}return -200}
