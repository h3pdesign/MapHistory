import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,grow,PLAIN,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 lies 0.8 m under the court; the street before the gate lies
// 6.3 m under 0. Gate, east wing and south wing are not square to each other, so each has a plan of its own: u along the wing, v to
// the court.
const GATE=turned(-3,-27.5,171),EAST=turned(-3.4,-13,156.7),SOUTH=turned(6,12.5,226.5),GARDEN=turned(-49,34,134)
const STONE='#ece4d1',TRIM='#e1d6be',SLATES='#5c636e',LEAD='#7d8791',BRICKS='#b3988c',WALL='#cbbfa6',RUBBLE='#c3b89f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-13,-34],[-3,-41],[5,-36],[3,-28],[13,-28],[14,-19],[9,-17],[7,-8],[19,8],[19,18],[12,20],[-5,33],[-16,24],[-4,10],[-8,-10],[-9,-25]],[[-96,50],[-86,46],[-70,62],[-74,68],[-86,62],[-94,60]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces of a plan by the side they look to; c gives the place along the face for u or v. */
const sides=({F})=>({out:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),yard:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),end:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),start:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),t=tools(k,m,o)
  town(k,m,o,t);eastWing(k,m,o,t);southWing(k,m,o,t);keep(k,m,o,t);grounds(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Stones that carry the walk on the wall, each with a carved panel above. */
  const teeth=(f,y,{h=1.05,out=.5,every=.95,from=0,to=f.long,panel=.7}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every));for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;block(f,u-.21,u+.21,y-h*.45,y+.02,out,-.1,out*.6);block(f,u-.18,u+.18,y-h,y-h*.45,out*.62,-.1,.06);if(panel)block(f,u-.24,u+.24,y+.1,y+.1+panel,out+.1,out-.1)}})
  /** One straight stretch of the walk: stones, wall and small openings. */
  const walk=(ring,f,yc,ye,us,{wide=.8,out=.5,deep=.42}={})=>{k.solid(ring,yc,ye,{openings:us.map(u=>[f.at(f.c(u),out),yc+1.5,'rect',wide,.85,deep,'dark'])});teeth(f,yc,{out})}
  const wins=(x,z,r,list)=>{const flats=new Map();for(const [b,,w] of list)flats.set(b,Math.max(flats.get(b)||0,w+.5));return [[...flats],list.flatMap(([b,y,w,h,n=1,own])=>{const f=side(x,z,r,b,flats.get(b));return o.cross(f,f.long/2,y,w,h,{n,cross:n>1&&h>1.4?[.6]:[],panes:h>1?3:0,rim:.16,...own})})]}
  /**
   * A round tower: shaft r wide, walk on stones from yc to ye, then a narrower drum rd wide up to yd and a pointed roof to top.
   * win: [bearing, y, w, h, n] of the shaft, high: the same of the drum, holes: bearings of the openings in the walk.
   */
  function tower(x,z,r,{y0=-7,yc,ye,out=.55,win=[],holes=[],high=[],rd,yd,top,tip=3,over=.35,bend=1}){
    const [flat,open]=wins(x,z,r,win);k.solid(drum(x,z,r,flat,40),y0,yc+.1,{openings:open})
    const R=r+out;k.solid(drum(x,z,R,holes.map(b=>[b,1.2]),40),yc,ye,{openings:holes.map(b=>[side(x,z,R,b,1.2).at(.6),yc+1.5,'rect',.75,.85,.5,'dark'])})
    for(const f of facesOf(round(x,z,r,Math.round(r*6.2832/.95))))teeth(f,yc,{every:9,out:out+.02})
    loose(TRIM,PLAIN,()=>k.cone(x,z,R+.02,R+.16,ye-.22,ye,40))
    const cone=(q,y)=>{const h=top-y;o.bell(x,z,[[q+over+.15,y-.15],[q*.86,y+h*.13*bend],[q*.62,y+h*.36],[q*.3,y+h*.7],[.1,top]]);m.finial(x,top-.1,z,tip)}
    if(!rd){cone(R,ye);return}
    o.bell(x,z,[[R+.25,ye-.1],[rd-.02,ye+(R-rd)*.75]])
    const [flat2,open2]=wins(x,z,rd,high);k.solid(drum(x,z,rd,flat2,36),ye-.6,yd,{openings:open2});loose(TRIM,PLAIN,()=>k.cone(x,z,rd,rd+.16,yd-.24,yd,36));cone(rd,yd)
  }
  /** A roof over any ring that leans inwards to a line from r to s. */
  const tent=(ring,r,s,y,top,out=.3)=>{const c=grow(ring,out),d=([a,b],q)=>(a-q[0])**2+(b-q[1])**2,v=([a,b],h)=>[a,h,b],near=a=>d(a,r)<d(a,s)?r:s;k.using({ink:SLATES,kind:SLATE},()=>{c.forEach((p,i)=>{const q=c[(i+1)%c.length],a=near(p),b=near(q);a===b?o.up(v(p,y),v(q,y),v(a,top)):o.up(v(p,y),v(q,y),v(b,top),v(a,top))});k.lid(c,y,[],true)});if(d(r,s)>.01)loose(LEAD,PLAIN,()=>k.beam(v(r,top+.05),v(s,top+.05),.26,.2))}
  const brick=([x,z],turn,y0,y1,l=1.5,w=1)=>o.stack(x,z,turn,y0,y1,{l,w,style:'plain',ink:BRICKS,hat:false})
  /** An eight-sided stair tower with small windows on the sides that look near a bearing. */
  const stair=(p,r,turn,y0,y1,top,ys,look,{door}={})=>{const ring=round(...p,r,8,turn),near=(f,s)=>Math.abs(((f.turn+90-look)%360+540)%360-180)<s;k.solid(ring,y0,y1,{openings:facesOf(ring).flatMap(f=>near(f,50)?[...ys.flatMap((y,i)=>o.cross(f,f.long/2,y+(near(f,24)?0:1.2),.55,1,{n:1,cross:[],panes:2,rim:.14})),...door&&near(f,24)?[[f.at(f.long/2),.8,'rect',.95,2.1,.4,'door']]:[]]:[])});for(const f of facesOf(ring))o.lines(f,[[y1-.4,.35,.28],[3.6,.2,.14]])
    k.using({ink:SLATES,kind:SLATE},()=>{const q=[[r*1.24,y1-.15],[r*.9,y1+(top-y1)*.16],[.06,top]];for(let i=0;i<2;i++){const a=round(...p,q[i][0],8,turn),b=round(...p,q[i+1][0],8,turn);a.forEach((c,j)=>{const e=(j+1)%8;o.up(at(c,q[i][1]),at(a[e],q[i][1]),at(b[e],q[i+1][1]),at(b[j],q[i+1][1]))})}k.lid(round(...p,r*1.24,8,turn),y1-.15,[],true)});m.finial(p[0],top-.1,p[1],1.7)}
  /** A dormer of stone with a steep solid gable, crockets along its edges and a small spire on each side. */
  const dormer=(x,z,bearing,y,{w,h,crest,...rest})=>{const f=side(x,z,0,bearing,w),c=w/2,top=y+h+.25,e=crest*.9;o.lucarne(x,z,bearing,y,{w,h,crest,...rest,fancy:false})
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<6;i++)k.solid((a=>[f.at(a-.11,.12),f.at(a+.11,.12),f.at(a+.11,-.12),f.at(a-.11,-.12)])(c+s*(c+.08)*(1-i/6)),top+e*i/6,top+e*i/6+.34)})
    for(const u of [.14,w-.14])o.pinnacle(...o.spot(f,u,.05,y+h*.55),h*.45+crest*.42,.17);o.pinnacle(...o.spot(f,c,-.1,top+e-.15),crest*.26,.16)}
  return {teeth,walk,tower,tent,brick,stair,dormer}
}

/** The front to the town: two great towers with the drawbridge between them. */
function town(k,m,o,{teeth,walk,tower,brick,stair,tent,...t}){
  const {loose,block}=m,{P,F,box,turn}=GATE,S=sides(GATE),V=-4.3
  k.using(story(['North tower','Nordturm'],['The strongest tower faces the town. A covered walk on carved stones runs around it and on along the whole front.','Der stärkste Turm blickt zur Stadt. Ein gedeckter Wehrgang auf gemeißelten Steinen läuft um ihn herum und weiter über die ganze Front.']),()=>{
    tower(-2.9,-32.7,5.6,{y0:-9.5,yc:11.9,ye:14.9,out:.55,holes:[-60,-30,0,30,60,90,120],win:[[104,9.4,1,1.5],[104,6.5,1,2],[104,.9,1.1,2.9],[40,8.4,1,1.8],[-10,4,1,1.8]],high:[[95,15.9,.75,.9],[20,15.9,.75,.9]],rd:4.6,yd:17.2,top:28.8,tip:2.8})
    brick([-4.1,-28.7],25,14,28.6,1.7,1.1);brick([.6,-29.4],25,14,25.6)
    // Lower part at the wall towards the valley, with a stair tower to the court.
    const q=[[-12,-31.6],[-7.4,-33.4],[-6,-26.8],[-10.4,-26]],f=face(q[1],q[0]);k.solid(q,-9,11.6);k.solid(grow(q,.45),11.5,14.6,{openings:[[f.at(1.4,.45),13,'rect',.7,.8,.4,'dark'],[f.at(3.6,.45),13,'rect',.7,.8,.4,'dark']]});teeth(f,11.6,{out:.45});teeth(face(q[0],q[3]),11.6,{out:.45});tent(grow(q,.45),[-9.2,-30.4],[-7,-29.6],14.6,16.8)
    stair([-8.9,-27.4],2.1,8.5,-2,17,22.6,[3.4,7.4,11,14.2],225,{door:1})
  })
  k.using(story(['Gate','Tor'],['The drawbridge still hangs from its long beams. Behind the gate the court lies more than seven metres above the street.','Die Zugbrücke hängt noch an ihren langen Balken. Hinter dem Tor liegt der Hof mehr als sieben Meter über der Straße.']),()=>{
    const f=S.out(V,-2,11),c=S.yard(3.3,-2,11),g=5.7,O=[[f.at(f.c(g)),.6,'pointed',2.7,4.2,7,'dark'],[f.at(f.c(3.4)),.6,'rect',.8,2,.5,'door'],...o.cross(f,f.c(5.2),9.2,1.1,1.8,{n:1,cross:[.5],panes:4}),...o.cross(f,f.c(5.2),6.2,1.1,2.1,{n:1,cross:[.5],panes:4}),...o.cross(f,f.c(.9),9.2,1.6,1.8,{n:2,cross:[.5],panes:4}),...o.cross(f,f.c(.9),6.2,1.7,2.1,{n:2,cross:[.5],panes:4}),...[6.75,4.3,3.35].map(u=>[f.at(f.c(u)),4.7,'rect',.34,5,.45,'stone'])]
    const U=[],Q=[[c.at(c.c(8.2)),.8,'pointed',2.3,2.9,3,'dark']];for(const u of [4.6,6.2])U.push(...o.cross(c,c.c(u),12.55,.85,1.6,{n:1,cross:[.5]}));for(const [u,y,h] of [[4.6,8.3,1.7],[4.6,4.8,1.7],[3,8.2,1.1],[3,4.8,1.1]])Q.push(...o.cross(c,c.c(u),y,h>1.5?.85:.65,h,{n:1,cross:h>1.5?[.5]:[]}))
    k.solid(box(-2,V,11,3.3),-9.5,12.4,{openings:[...O,...Q]});walk(box(-2,V-.5,11,V+2),f,11.9,14.9,[1.2,3.5,5.8]);o.lines(c,[[14.3,.3,.24]]);loose(TRIM,PLAIN,()=>{m.arch(c,c.c(8.2),.8,2.6,1.45,.3,.16,10);block(f,f.c(7.1),f.c(4.2),4.95,5.15,.16)})
    o.hip([P(-1.6,V-.75),P(10.6,V-.75),P(10.6,3.6),P(-1.6,3.6)],P(2.8,-.3),P(6.4,-.3),14.5,22.5,{over:.1});k.solid(box(-2,V+2,11,3.3),12.4,14.5,{openings:U});for(const u of [2.8,6.4])m.finial(...at(P(u,-.3),22.5),1.6)
    for(const u of [4.6,6.2])t.dormer(...P(u,3.34),turn+90,14.3,{w:1.45,h:3.5,rows:[[1.3,1.8]],wide:.8,n:1,crest:3.4,deep:3.4,cross:[.5]})
    // Beams of the drawbridge with chains, and the bridge.
    loose('#4a4038',WOOD,()=>{const p=(u,v,y)=>at(P(u,v),y);for(const u of [6.75,4.3,3.35]){k.beam(p(u,V+.2,5),p(u,V-3.6,7.2),.26,.34);k.beam(p(u,V-3.5,7),p(u,V-3.5,1),.06)}k.solid(box(4.3,V-3.7,7.1,V+.4),.5,.78);k.solid(box(3,V-3.7,3.8,V+.4),.5,.78)})
    // Pier with two round corners, steps and the wide flight down to the street.
    const e=V-3.6;k.using({ink:WALL,kind:ASHLAR},()=>{k.solid(box(2.4,e-2.2,7.6,e),-9,.75);for(const u of [2.2,7.8]){const [x,z]=P(u,e-.9);k.cone(x,z,.9,1.25,-1.4,-.4,16);k.cone(x,z,1.25,1.25,-.4,1.9,16);k.cone(x,z,1,1.1,-9,-1.3,16)}
      for(let i=0;i<9;i++)k.solid(box(3,e-2.2-(i+1)*.42,7,e-2.2-i*.42),-9,.75-(i+1)*.42);for(const u of [2.6,7])for(let i=0;i<4;i++)k.solid(box(u,e-2.2-(i+1)*.95,u+.4,e-2.2-i*.95),-9,1.6-i*.95)
      k.solid(box(-.4,e-8.6,7.4,e-5.9),-9,-3.1);for(let i=0;i<11;i++)k.solid(box(7.4+i*.5,e-8.4,7.4+(i+1)*.5,e-6.2),-9,-3.1-(i+1)*.32);k.solid(box(-.8,e-9,7.4,e-8.6),-9,-2);k.solid(box(-.8,e-8.6,-.4,e-5.9),-9,-2)
      for(const [a,b] of [[e-9,e-8.4],[e-6.2,e-5.7]])for(let i=0;i<6;i++)k.solid(box(7.4+i*.95,a,7.4+(i+1)*.95,b),-9,-2.1-i*.6)})
  })
  k.using(story(['Middle tower','Mittlerer Turm'],['It guards the left side of the gate and ends in a round chamber under a pointed roof.','Er bewacht die linke Seite des Tors und endet in einer runden Kammer unter einem spitzen Dach.']),()=>{
    tower(1.7,-15.7,4.45,{y0:-9.5,yc:11.7,ye:14.6,out:.5,holes:[10,40,70,100,130],win:[[62,9.2,1,1.7],[62,6.2,1.1,2.1],[62,2.7,1.2,2.6]],high:[[62,15.6,.8,1]],rd:3.7,yd:17.2,top:25.6,tip:3});brick([.2,-12.6],65,14,25.4);brick([-1.6,-15],65,14,24.4)
  })
}

function eastWing(k,m,o,{walk,brick,stair,...t}){
  const {loose}=m,{P,box,turn}=EAST,S=sides(EAST),V=-3.6,C=4.9
  k.using(story(['East wing','Ostflügel'],['Fortress to the street, house to the court: here stand large windows with crosses of stone and dormers with steep gables. In this castle Charles VIII married Anne of Brittany at dawn on 6 December 1491.','Zur Straße Festung, zum Hof Wohnhaus: Hier sitzen große Fenster mit steinernen Kreuzen und Gauben mit steilen Giebeln. In diesem Schloss heiratete Karl VIII. am Morgen des 6. Dezember 1491 Anne de Bretagne.']),()=>{
    const f=S.out(V,-2,29),c=S.yard(C,-1,28),O=[],Q=[],cols=[[4.2,1.9,2],[9,1.05,1],[18.3,1.05,1]]
    for(const u of [8,13.5,19])for(const [y,h] of [[8.8,1.9],[5.4,2.1],[1,1.9]])O.push(...o.cross(f,f.c(u),y,u===13.5?1.7:1.1,h,{n:u===13.5?2:1,cross:[.5],panes:4}))
    for(const [u,w,n] of cols)for(const y of [1.3,5.1,8.7,12.2])Q.push(...o.cross(c,c.c(u),y,w,2.2,{n,cross:[.52],panes:4,rim:.24}))
    k.solid(box(-2,V,29,C),-9.5,14.6,{openings:[...O,...Q]});walk(box(-2,V-.5,29,V+2),f,11.8,14.7,[4,7.4,10.8,14.2,17.6,21]);o.lines(c,[[14.3,.35,.3]]);for(const [u] of cols)o.lines(c,[4.7,8.3,11.8].map(y=>[y,.2,.12]),{from:c.c(u)-1.4,to:c.c(u)+1.4})
    o.hip([P(-2,V-.8),P(26,V-.8),P(26,C+.1),P(-2,C+.1)],P(-1,1.1),P(25.4,1.1),14.6,21.5,{gables:[1,1],over:.25})
    for(const [u,w,n] of cols)t.dormer(...P(u,C+.03),turn+90,14.4,{w:n>1?2.7:1.9,h:4.1,rows:[[1.5,2.2]],wide:w,n,crest:4.6,deep:4.2,cross:[.52]})
    for(const [u,v,y,l] of [[4,-.6,24.6,1.6],[8,2.2,25.2,1.6],[14.4,.9,24.4,2.8],[21.4,-1,24,1.6]])brick(P(u,v),turn,17,y,l)
    m.gable(S.start(0,V,C),14.6,21.7,{thick:.3,cope:null,mid:4.7})
    stair(P(.2,5.6),2.15,turn+22.5,-2,17.3,23.6,[3.6,6.6,10,14],turn+90,{door:1});stair(P(21.2,6.1),2.15,turn+22.5,-2,17.8,25.2,[3.4,6.8,10.6,14],turn+90)
  })
}

function southWing(k,m,o,{teeth,walk,tower,brick,...t}){
  const {loose,block}=m,{P,box,turn}=SOUTH,S=sides(SOUTH),V=-4,C=6,L=22.8
  k.using(story(['South-east tower','Südostturm'],['Round corner of the two wings. From here the walk goes on around the south wing.','Runde Ecke der beiden Flügel. Von hier läuft der Wehrgang um den Südflügel weiter.']),()=>{
    tower(12.5,13.1,4.5,{y0:-10,yc:11.7,ye:14.6,out:.5,holes:[0,35,70,105,140,175],win:[[100,8.8,1,1.8],[100,5.4,1,1.9],[100,-5.6,.9,1.6,1,{back:'dark'}],[40,6,1,1.9],[160,7,1,1.8]],high:[[165,15.6,.75,.9],[80,15.6,.75,.9]],rd:3.9,yd:17,top:26.4,tip:2.8});brick([8.2,13],turn,14,23.8);brick([14.2,9.8],turn,16,23.2)
  })
  k.using(story(['South wing','Südflügel'],['Its end towards the garden shows how far the building came: more was planned, but only two wings were built. The five pointed arches are walled up.','Sein Ende zum Garten zeigt, wie weit der Bau kam: Geplant war mehr, gebaut wurden nur zwei Flügel. Die fünf Spitzbögen sind zugemauert.']),()=>{
    const f=S.out(V,-4,L),c=S.yard(C,2,L),e=S.end(L,V,C),O=[],Q=[],E=[.148,.296,.447,.597,.748].map((q,i)=>[e.at(q*10),7,'pointed',.95,3.5,.7,i>3?'door':'stone'])
    for(const [u,y] of [[19,8],[19,3.2],[11.4,8],[11.4,3.2]])O.push(...o.cross(f,f.c(u),y,1.7,2.2,{n:2,cross:[.5],panes:4}));O.push([f.at(f.c(6.4)),-1.4,'rect',1.1,2.3,.5,'door'],...o.cross(f,f.c(15.4),8.6,.6,1,{n:1,cross:[]}),...o.cross(f,f.c(6.4),6,.8,1.6,{n:1,cross:[]}))
    for(const u of [10.6,16])for(const y of [2.4,5.9,9.3])Q.push(...o.cross(c,c.c(u),y,u<12?1.2:1.7,2.2,{n:u<12?1:2,cross:[.52],panes:4}));
    k.solid(box(-4,V,L,C),-9.5,12.6,{openings:[...O,...Q,...E]});const ring=box(-4,V-.5,L+.5,C+.02);k.solid(ring,11.7,15.3,{openings:[...[1.5,7.6,9.3].map(u=>[e.at(u,.5),13.6,'rect',.8,1,.5,'dark']),...[3,8,13.4,18.6].map(u=>[f.at(f.c(u),.5),13.6,'rect',.75,.9,.5,'dark']),...[3,6.2].map(u=>[e.at(u,.5),13.4,'slit',.16,1,.3,'dark'])]});teeth(f,11.8);teeth(e,11.8);o.lines(e,[[6.7,.3,.2]]);loose(TRIM,PLAIN,()=>block(e,1,8.2,10.55,10.75,.08))
    o.hip([P(-3,V-.7),P(L+.6,V-.7),P(L+.6,C+.2),P(-3,C+.2)],P(-2,1.2),P(18.6,1.2),15.2,21.6,{gables:[1,0],over:.35})
    // The bell in its dormer, the chimney and the dormers of the court side.
    k.solid(box(L-3,.55,L+.52,2.45),14.6,17.7);{const [a,b,c,d]=[[L-3,.2],[L+1,.2],[L+1,2.8],[L-3,2.8]].map(q=>P(...q));o.hip([b,c,d,a],P(L-.6,.9),P(L-.6,2.1),17.7,19.5,{over:.1})};k.using({ink:'#30353a',kind:PLAIN},()=>block(e,4.1,4.9,13,14.9,.56));loose('#6f5a35',PLAIN,()=>k.cone(...e.at(4.5,.7),.3,.16,13.5,14.2,10));loose(TRIM,PLAIN,()=>{block(e,3.7,5.3,15.6,17.2,.62);m.arch(e,4.5,16.4,16.4,.4,.12,.68,8,0,360)})
    brick(P(18.4,1.2),turn+90,18,25.4,2.1,1.3);brick(P(4.6,2.2),turn,17,24)
    t.dormer(...P(10.6,C+.05),turn+90,15,{w:1.9,h:3.6,rows:[[.9,2.1]],wide:1.05,n:1,crest:4.2,deep:4});t.dormer(...P(16,C+.05),turn+90,15,{w:2.7,h:3.8,rows:[[.9,2.2]],wide:1.8,crest:4.8,deep:4.4});m.dormer(...P(9.5,-2.4),turn-90,17,{w:.9,h:.9,deep:2,ink:'#6b7078'})
    // Raised path along the outside with its steps, on a wall to the street.
    k.using({ink:WALL,kind:ASHLAR},()=>{const w=S.out(-7.2,-1,22);k.solid(box(-1,-7.2,22,-3.9),-10,-1.5,{openings:[[w.at(w.c(6)),-7.2,'round',2,3.2,.8,'dark'],[w.at(w.c(12)),-7.2,'round',2.2,3.4,.8,'dark']]});k.solid(box(-1,-7.2,22,-6.8),-1.6,-.6);for(let i=0;i<8;i++)k.solid(box(7.4+i*.36,-5.4,7.76+i*.36,-4),-1.6,1.1-i*.33)})
  })
}

/** The ruin of the keep on the hill: one long wall and a piece of the short one. */
function keep(k,m,o){
  const {loose,block}=m
  k.using(story(['Keep of Fulk Nerra','Wohnturm des Fulko Nerra'],['Count Fulk Nerra of Anjou founded a fortress here about the year 1000. What stands of its keep is among the oldest stone towers of this kind in France.','Graf Fulko Nerra von Anjou gründete hier um das Jahr 1000 eine Festung. Was von ihrem Wohnturm steht, gehört zu den ältesten steinernen Türmen dieser Art in Frankreich.']),()=>{
    k.using({ink:RUBBLE,kind:ASHLAR},()=>{
      const a=[-87.6,49.4],b=[-73.2,64.4],c=[-93.8,56.4],n=face(b,a),w=face(a,c),T=1.7,L=n.long
      // The wall in upright strips, so that its top can be ragged; openings lie within a strip.
      const tops=[21.2,21.9,22.2,22.5,22.6,22.4,22.6,22.8,22.6,22.9],e=L/tops.length
      tops.forEach((y,i)=>{const p=i*e,q=p+e,h=[];if([1,4,8].includes(i))h.push([n.at(p+e/2),18.3,'round',i>7?1.05:.8,i>7?2.1:1.8,T+.1,i>7?'open':'dark']);if([3,6].includes(i))h.push([n.at(p+e/2),19.4,'rect',.5,.8,T+.1,'open']);k.solid([n.at(p),n.at(q),n.at(q,-T),n.at(p,-T)].reverse(),9,y,{openings:h.map(z=>z[6]==='open'&&z[3]>1?z:[...z.slice(0,5),.7,'dark'])})})
      ;[23,22,21.6,20.2,18.8,16.4].forEach((y,i)=>{const s=w.long/6;k.solid([w.at(i*s),w.at((i+1)*s),w.at((i+1)*s,-T),w.at(i*s,-T)].reverse(),9,y)})
      for(const u of [.4,L*.33,L*.66,L-.5])block(n,u-.6,u+.6,9,19.6,.5);for(const u of [.6,w.long-.6])block(w,u-.6,u+.6,9,u<1?20:15.6,.5)
    })
  })
}

/** Court, garden and the wall above the street to the north. */
function grounds(k,m,o,{teeth}){
  const {loose}=m
  loose('#d9c6a6',CLOTH,()=>k.lid([[-24,-15.4],[-19,-21],[-11.4,-25.6],[-6.8,-22],[-5.6,-18],[-4,-10],[.6,1],[2.4,6],[-2,12],[-13.6,23.4],[-18.4,24.7],[-38.4,5.6],[-40,-1]].reverse(),.86))
  // Well in the court with its frame of iron.
  {const [x,z]=EAST.P(14.6,9.4);loose(TRIM,PLAIN,()=>k.solid(round(x,z,.95,8),.8,1.75));loose('#3f444a',PLAIN,()=>{for(const s of [-1,1])k.beam([x+s*.8,1.7,z],[x+s*.25,4.4,z],.07);k.beam([x-.3,4.4,z],[x+.3,4.4,z],.1);k.beam([x,3,z],[x,4.4,z],.05)})}
  k.using({ink:WALL,kind:ASHLAR},()=>{
    /** [x, z, top] from the tower to the west, as seen from the street on the right. */
    const L=[[-10.6,-31,5.4],[-15,-27,4],[-19.6,-23,2.9],[-24.6,-16.4,2.1],[-41,-1.6,2.2],[-43,-.4,5.2],[-70,12.6,5.8],[-98,24,6.4]];for(let i=0;i<L.length-1;i++){const [a,b,y]=L[i],[c,d,z]=L[i+1],f=face([a,b],[c,d]),n=Math.max(1,Math.round(f.long/5));for(let j=0;j<n;j++){const u=j*f.long/n,v=(j+1)*f.long/n,t=y+(z-y)*(j+.5)/n;k.solid([f.at(u),f.at(v),f.at(v,-.9),f.at(u,-.9)].reverse(),-10,t);loose(TRIM,PLAIN,()=>m.block(f,u,v,t,t+.18,.1,-1))}if(i<2){teeth(f,Math.min(y,z)-1.4,{panel:0,out:.4});k.parapet([f.at(0,.35),f.at(f.long,.35)],Math.min(y,z),{closed:false,thick:.45,breast:.2,high:.9,merlon:1.2,gap:.8,loops:false})}else o.lines(f,[[Math.min(y,z)-2.6,.3,.2]])}
    // Low wall between court and garden.
    const g=face([-17.4,26.3],[-40.6,3.6]);for(const [a,b,y] of [[0,2.4,4.6],[2.4,4.8,3.6],[4.8,7,2.8]])k.solid([g.at(a),g.at(b),g.at(b,-.5),g.at(a,-.5)].reverse(),0,y);k.solid(SOUTH.box(22.8,5.9,26.9,6.5),0,5.9);k.solid(SOUTH.box(22.8,-6.4,72,-5.7),-10,5.95);loose(TRIM,PLAIN,()=>k.solid(SOUTH.box(22.8,-6.5,72,-5.6),5.95,6.1));k.solid([g.at(0),g.at(g.long),g.at(g.long,-.5),g.at(0,-.5)].reverse(),0,2.1)
  })
  const {P,box}=GARDEN,y=5.02,hedge='#4a6033'
  loose('#d9ccb0',CLOTH,()=>{k.lid(box(-15,-14.5,15,14.5),y);k.lid([P(-3,14),P(3,14),P(3,32),P(-3,32)],y)})
  k.using({ink:hedge,kind:14,loose:true},()=>{for(let s=0;s<4;s++){const q=turned(-49,34,134+s*90).box;k.solid(q(-7.6,-11.6,7.6,-10.3),y-.2,y+.85);k.solid(turned(-49,34,134+45+s*90).box(-2.6,-13.5,2.6,-12.4),y-.2,y+.85)}})
  for(const a of [-1,1])for(const b of [-1,1]){
    for(const [u0,v0,u1,v1] of [[1.2,1.2,4.6,4.6],[5.6,1.2,9,4.6],[1.2,5.6,4.6,9],[5.6,5.6,8.4,8.4]]){const r=box(Math.min(a*u0,a*u1),Math.min(b*v0,b*v1),Math.max(a*u0,a*u1),Math.max(b*v0,b*v1));loose(TRIM,PLAIN,()=>k.solid(r,y-.1,y+.16));loose('#6d8a45',14,()=>k.solid(grow(r,-.3),y,y+.42))}
    const [x,z]=P(a*2.9,b*2.9);k.using({ink:hedge,kind:14,loose:true},()=>{k.cone(x,z,1.15,1.3,y+.1,y+1.5,10);k.cone(x,z,1.3,.9,y+1.5,y+2.3,10);k.cone(x,z,.9,.1,y+2.3,y+2.7,10);for(const [u,v] of [[7.3,2.9],[2.9,7.3]]){const [p,q]=P(a*u,b*v);k.cone(p,q,1,.08,y+.2,y+3.2,9)}})
  }
  const [x,z]=P(0,0);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.5,1.5,y,y+.4,8);k.cone(x,z,.2,.16,y+.4,y+1.3,8);k.cone(x,z,.25,.9,y+1.25,y+1.6,12)});loose('#5b7a7a',PLAIN,()=>k.cone(x,z,1.25,1.25,y+.3,y+.42,8))
}

export const castle=surveyed({
  id:'langeais',name:['Château de Langeais','Schloss Langeais'],place:['France','Frankreich'],spot:[0.40618,47.32468],zero:49,survey:170,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,[[-24,-16],[-8,-28],[0,0],[-14,24],[-30,24],[-62,58],[-74,46],[-68,30],[-52,12],[-40,-2]],[[-86,44],[-70,40],[-64,58],[-72,62]]]),
  level:[[[[-23,-14],[-10,-24],[-5,-12],[1,2],[1,8],[-2,12],[-14,23.6],[-18.2,24.8],[-37.5,6.4],[-39,0]],.8],[SOUTH.box(22,-5.6,72,5.8),4.98],[[GARDEN.P(-15,-15),GARDEN.P(15,-15),GARDEN.P(15,15),GARDEN.P(-15,15)],4.98]],
  look:{loose:true,wall:['#e4dac6',6],trim:'#e6dcc8',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, the houses around, the outline of the castle and the heights of its walls and most roofs come from the laser survey of the French mapping agency. Fronts, dormers, chimneys and the points of the towers, which the laser misses, are drawn by hand after photographs, to about half a metre. The fronts of the east and south wings to the street are partly estimated, because few photographs show them; so are the windows of the south wing to the court and the inner side of the ruined keep. The inside is not shown.','Gelände, Häuser ringsum, der Umriss des Schlosses und die Höhen der Mauern und der meisten Dächer stammen aus der Laservermessung des französischen Kartenamts. Fronten, Gauben, Kamine und die Spitzen der Türme, die der Laser nicht erfasst, sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Straßenfronten des Ost- und des Südflügels sind zum Teil geschätzt, weil wenige Fotografien sie zeigen; ebenso die Hoffenster des Südflügels und die Innenseite der Turmruine. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle with court and garden, and the ruin of the old keep on the hill behind it.','Das Schloss mit Hof und Garten, dahinter auf dem Hügel die Ruine des alten Wohnturms.']]],
  mini:{view:[[-10,5,-5],62,28,170],foot:-4},home:[[-2,5,-10],62,16,95],
  sights:[[['Front to the town','Front zur Stadt'],[2,6,-23],62,14,34],[['Court','Hof'],[-2,7,-2],250,10,62],[['South wing','Südflügel'],[-6,7,20],236,12,48],[['Keep','Wohnturm'],[-82,16,56],50,14,42],[['From above','Von oben'],[-30,0,14],110,56,170]],
  story:[['About the year 1000 Count Fulk Nerra of Anjou founded a fortress on the hill; one wall of its keep still stands. The fortress around it was destroyed under Charles VII. In 1465 Louis XI ordered a new castle, and Jean Bourré and Jean Briçonnet led the work, which took only two years. In 1466 the king gave it to his cousin Dunois.','Um das Jahr 1000 gründete Graf Fulko Nerra von Anjou auf dem Hügel eine Festung; eine Mauer ihres Wohnturms steht noch. Die Festung ringsum wurde unter Karl VII. zerstört. 1465 befahl Ludwig XI. ein neues Schloss; Jean Bourré und Jean Briçonnet leiteten den Bau, der nur zwei Jahre dauerte. 1466 gab der König es seinem Vetter Dunois.'],
    ['On 6 December 1491 Charles VIII and Anne of Brittany married here, which bound Brittany to the crown of France. Jacques Siegfried bought the castle in 1886, restored it over almost twenty years and filled it with furniture of the time. In 1904 he gave it to the Institut de France, which still owns it.','Am 6. Dezember 1491 heirateten hier Karl VIII. und Anne de Bretagne; das band die Bretagne an die Krone Frankreichs. Jacques Siegfried kaufte das Schloss 1886, restaurierte es fast zwanzig Jahre lang und stattete es mit Möbeln der Zeit aus. 1904 schenkte er es dem Institut de France, dem es bis heute gehört.']],
  sources:[['Château de Langeais: presentation of the castle','https://chateau-de-langeais.com/en/presentation-of-the-castle/']]
})
