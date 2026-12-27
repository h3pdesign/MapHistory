import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,grow,PAVING,PLAIN,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 lies 0.5 m under the court. The castle has one plan of its own:
// u runs along the terrace towards the chapel, v uphill to the wood.
const D=turned(0,0,76),{P,F,box,bear}=D,GARDEN=turned(...P(-7.1,-47.5),73.6),CHAPEL=turned(98.6,-7.6,53),BARN=turned(...P(41.5,27.6),68)
const STONE='#efe7d2',TRIM='#e6dbc2',SLATES='#59606b',LEAD='#7d8791',BRICKS='#b9745a',WALL='#b9ae98'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-50,-13],[-20,-22],[31,-34],[44,-32],[82,-1],[87,18],[46,28],[24,14],[-30,27],[-43,15]],[[92,-10],[112,-30],[126,-28],[126,-14],[110,2],[100,2]]]
/** Corners for a roof whose ridge runs along v. */
const long=(a,b,c,d)=>[P(c,b),P(c,d),P(a,d),P(a,b)]
const story=(name,text)=>({item:{name,text}})
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),t=tools(k,m,o)
  eastWing(k,m,o,t);southWing(k,m,o,t);westWing(k,m,o,t);keep(k,m,o,t);pavilion(k,m,o,t);chapel(k,m,o,t);terraces(k,m,o,t);barn(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Stones that carry the walk on the wall, each with a carved panel above. */
  const teeth=(f,y,{h=1.05,out=.5,every=.95,from=0,to=f.long,panel=.7}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every));for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;block(f,u-.21,u+.21,y-h*.45,y+.02,out,-.1,out*.6);block(f,u-.18,u+.18,y-h,y-h*.45,out*.62,-.1,.06);if(panel)block(f,u-.24,u+.24,y+.1,y+.1+panel,out+.1,out-.1)}})
  /** One straight stretch of the walk: stones, wall and small openings. */
  const walk=(ring,f,yc,ye,us,{wide=.8,out=.5,deep=.5}={})=>{k.solid(ring,yc,ye,{openings:us.map(u=>[f.at(f.c(u),out),yc+1.5,'rect',wide,.85,deep,'dark'])});teeth(f,yc,{out})}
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
  /** A tall chimney in stripes of brick and stone under a carved head. */
  const striped=(u,v,y0,y1,{l=1.3,w=1,turn=D.turn,plain=0}={})=>{const [x,z]=P(u,v);o.stack(x,z,turn,y0,y1,{l,w,style:'plain',ink:BRICKS});if(!plain)loose(TRIM,PLAIN,()=>{for(let y=y0+.2;y<y1-1.8;y+=.62)k.box(frame(x,z,turn),l+.05,w+.05,y,y+.3)})}
  /** The bent cross of iron on the ridge. */
  const crest=(a,b,y)=>loose('#59616b',PLAIN,()=>{const n=Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/.5);for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[1]+(b[1]-a[1])*i/n;k.box(frame(x,z,0),.06,.06,y,y+.6)}k.beam([a[0],y+.35,a[1]],[b[0],y+.35,b[1]],.06);k.beam([a[0],y+.58,a[1]],[b[0],y+.58,b[1]],.05)})
  return {teeth,walk,tower,tent,striped,crest}
}

function eastWing(k,m,o,{teeth,walk,tower,tent,striped,crest}){
  const {loose,block}=m,C=10,E=12.6
  k.using(story(['East wing','Ostflügel'],['Two round towers, a walk on carved stones all along the front and steep roofs of slate: this is the side of the castle in the pictures of Sleeping Beauty.','Zwei Rundtürme, ein Wehrgang auf gemeißelten Steinen über die ganze Front und steile Schieferdächer: die Seite des Schlosses, die an Dornröschen denken lässt.']),()=>{
    // North front towards the Indre with the square stair tower.
    const n=north(-20,18.9,28.5),cw=west(18.9,-20,-14.8),cn=[[n.at(n.c(26.6)),6.9,'rect',1.5,1.9,.35,'pane'],[n.at(n.c(26.6)),.9,'rect',1.3,2.4,.35,'pane'],...[[20.9,8.1],[20.9,5.2]].flatMap(([u,y])=>o.cross(n,n.c(u),y,.7,1.15,{n:1,cross:[],panes:2}))]
    k.solid(box(18.9,-20,30,-14.5),-6,C+.1,{openings:cn});walk(box(18.9,-20.5,28.5,-15),north(-20,18.9,28.5),C,E,[20.6,23.6,26.8])
    loose('#e9e6dc',WOOD,()=>{for(const s of [-1.15,1.15])block(n,n.c(26.6)+s-.33,n.c(26.6)+s+.33,.9,3.3,.12)})
    const tn=north(-19,19,23.4),tw=west(19,-19,-14.6);k.solid(box(19,-19,23.4,-14.6),0,18.9,{openings:[...o.cross(tn,tn.c(21),17.2,.6,.9,{n:1,cross:[],panes:2}),...o.cross(tn,tn.c(21.4),13.8,.65,1.5,{n:1,cross:[.55],panes:2}),[tw.at(1.6),12.8,'rect',.5,1,.4,'dark'],...o.cross(tw,3.3,1.6,.7,2,{n:1,cross:[]})]})
    o.hip(box(19,-19,23.4,-14.6),P(21.2,-16.8),P(21.2,-16.8),18.9,23.9,{over:.35});m.finial(...at(P(21.2,-16.8),24.6),2)
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(P(28.5,-20.8),E-.1),at(P(18.8,-20.8),E-.1),at(P(18.8,-18.9),E+.9),at(P(28.5,-18.9),E+.9)));k.solid(box(18.9,-20.4,19.1,-18.9),E-.1,E+.3)
    // Court side: string courses, portal, windows, a balcony on a carved foot.
    const c=west(20.9,-14.6,-2.4),A=[]
    for(const [v,y,w,h,q=1] of [[-12.4,9.6,1.1,2,1],[-12.4,5.6,1.1,2.3,1],[-7.7,9.5,1.4,2.2,2],[-7.7,5.3,1.5,2.5,2],[-9.4,5.3,.7,2.3,1],[-6,5.3,.7,2.3,1],[-9.6,1.4,.8,1.7,1],[-6,1.4,.8,1.7,1]])A.push(...o.cross(c,c.c(v),y,w,h,{n:q,hood:h>2.2?'flat':undefined}))
    A.push([c.at(c.c(-12.4)),.4,'round',1.4,2.9,.8,'door'],[c.at(c.c(-4)),1.2,'rect',.8,1.7,.35,'pane'])
    k.solid(box(20.9,-15,32,-2.4),-6,13.3,{openings:A});o.lines(c,[[4.4,.24,.18],[8.7,.24,.18],[12.9,.4,.3]])
    loose(TRIM,PLAIN,()=>{const u=c.c(-12.4);m.arch(c,u,.4,2.55,.95,.34,.3,10);for(const s of [-1.35,1.35]){block(c,u+s-.16,u+s+.16,.4,3,.3);}block(c,u-1.5,u+1.5,3.75,3.95,.34);k.beam(o.spot(c,u-1.2,.15,3.9),o.spot(c,u,.15,5.1),.24,.3);k.beam(o.spot(c,u+1.2,.15,3.9),o.spot(c,u,.15,5.1),.24,.3)})
    o.pinnacle(...o.spot(c,c.c(-12.4),.15,4.9),1.1,.16)
    const b=c.c(-5.2);loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)block(c,b-.35-i*.22,b+.35+i*.22,3+i*.42,3.45+i*.42,.25+i*.22);block(c,b-1.15,b+1.15,4.7,4.95,1.05)});const bf=c.part(b-1.1,b+1.1,.95);m.balustrade(bf,0,bf.long,4.95,{h:.8,step:.28,every:9,pier:.16})
    // The eight-sided lantern on its foot.
    const [lx,lz]=P(20.8,-8.6);for(const [r0,r1,y0,y1] of [[.2,.75,11.6,12.6],[.85,1.25,12.6,13.3]])k.cone(lx,lz,r0,r1,y0,y1,8);const oct=round(lx,lz,1.2,8,22);k.solid(oct,13.2,15.2);loose(TRIM,PLAIN,()=>{for(const f of facesOf(oct)){block(f,-.05,.16,15.2,17,.05);block(f,f.long-.16,f.long+.05,15.2,17,.05);m.arch(f,f.long/2,16.4,16.4,.34,.16,.05,6);block(f,0,f.long,16.95,17.35,.14);block(f,0,f.long,15.1,15.3,.1)}k.solid(oct,16.85,17.3);k.cone(lx,lz,1.35,.12,17.3,19.5,8)
      for(const [a,d] of oct)for(let i=1;i<5;i++){const t=i/5;k.box(frame(lx+(a-lx)*(1.1-t),lz+(d-lz)*(1.1-t),20),.2,.2,17.3+t*2.2-.05,17.3+t*2.2+.22)}k.box(frame(lx,lz,D.turn),.14,.14,19.4,20.6);k.box(frame(lx,lz,D.turn),.6,.14,19.95,20.15)})
    // Southern half of the court side with buttress and dormers.
    const s=west(21,-2.4,9),B=[];for(const v of [1.3,6])for(const [y,h] of [[1.1,1.9],[5,2.4],[9.2,1.9]])B.push(...o.cross(s,s.c(v),y,1.2,h,{n:2}));B.push([s.at(s.c(3.6)),.5,'round',1,2.3,.5,'door']);k.solid(box(21,-2.4,32,11),-6,13,{openings:B});o.lines(s,[[4.2,.24,.18],[8.6,.24,.18],[12.6,.4,.3]])
    m.buttress(s,.4,.9,0,8.4,{out:.8,low:1.2});o.pinnacle(...o.spot(s,.4,.35,12.9),3,.34);loose(TRIM,PLAIN,()=>block(s,0,.8,8.4,13,.55))
    for(const v of [1.3,6.2])o.lucarne(...P(20.95,v),bear(270),12.9,{w:1.9,h:2.3,rows:[[.45,1.5]],wide:1.05,crest:2.1,deep:2.8,cross:[]});o.lucarne(...P(20.95,-12.4),bear(270),13.2,{w:1.8,h:2,rows:[[.4,1.3]],wide:.95,crest:1.9,deep:2.6,cross:[]});o.lucarne(...P(20.95,-4.6),bear(270),13.2,{w:1.8,h:2,rows:[[.4,1.3]],wide:.95,crest:1.9,deep:2.6,cross:[]})
    // Outer front: between the towers, then the many-sided projection with its buttresses, then the wall to the south tower.
    const e1=east(31.2,-17.5,-11),mid=-14.6,G=[...o.cross(e1,e1.c(mid),6.7,1.5,2.1,{n:2,cross:[.5]}),...o.cross(e1,e1.c(mid),-.4,1.6,3.1,{n:2,cross:[.62],panes:4})]
    k.solid(box(24,-18,31.2,-9),-7,C+.1,{openings:G});walk(box(24,-18,31.7,-9),e1,C,E,[]);loose(TRIM,PLAIN,()=>{const u=e1.c(mid);block(e1,u-1,u+1,3.1,3.3,.2);block(e1,u-.85,u+.85,3.4,5.4,.08);m.arch(e1,u,5.2,5.2,.6,.16,.18,8);for(const q of [-1,1])block(e1,u+q-.1,u+q+.1,3.2,9,.16)})
    const low=(x,z,b,w=1.7)=>{const f=side(x,z,0,b,w);k.solid([f.at(0),f.at(w),f.at(w,-1.6),f.at(0,-1.6)],C+1.2,E+1.1,{openings:o.cross(f,w/2,C+1.35,1.3,1.75,{cross:[.55],back:'dark',panes:0,rim:.12})});m.gable(f,E+1.05,E+1.75,{thick:.3,copeWide:.2});o.hip([f.at(0,-.1),f.at(0,-2.8),f.at(w,-2.8),f.at(w,-.1)],f.at(w/2,-.1),f.at(w/2,-2.8),E+1.1,E+1.7,{over:.05,gables:[1,1],ridge:SLATES})}
    low(...P(31.75,mid),bear(90))
    const q=[[24,-7.4],[36.1,-7.4],[38,-5.3],[38,-.7],[36.1,1.4],[24,1.4]].map(([u,v])=>P(u,v)),pf=[face(q[2],q[1]),face(q[3],q[2]),face(q[4],q[3])],H=[[pf[1].at(2.3),-.8,'rect',2,4.9,.5,'pane'],[pf[1].at(2.3),-4.6,'round',3.2,2.6,.6,'stone']]
    H.push(...pf[0]&&o.cross(pf[0],pf[0].long/2,0,.9,3,{n:1,cross:[.65]}),...o.cross(pf[2],pf[2].long/2,0,.9,3,{n:1,cross:[.65]}))
    k.solid(q,-7,C+.1,{openings:H});k.solid(grow(q,.5),C,E+.2,{openings:[]});for(const f of pf)teeth(f,C,{from:.3,to:f.long-.3});m.oval(pf[1],2.3,7.6,.65,.65);loose(TRIM,PLAIN,()=>{const f=pf[1];block(f,.9,3.7,-1.2,-.85,.95);block(f,2.2,2.4,-.8,4.1,-.1,-.4);block(f,1.3,3.3,2.3,2.45,-.1,-.4);block(f,.95,3.65,5.1,5.3,.16)});loose('#4c5157',PLAIN,()=>{const f=pf[1];for(let u=1;u<=3.6;u+=.2)block(f,u-.02,u+.02,-.85,.1,.9,.86);block(f,.95,3.65,.08,.14,.92,.84)})
    for(const u of [.1,pf[1].long-.1])m.buttress(pf[1],u,1.2,-7,8.4,{out:1.15,low:1.9,cap:.8});for(const u of [.1,pf[1].long-.1])loose(STONE,ASHLAR,()=>block(pf[1],u-.5,u+.5,8.4,C+.9,.5))
    low(...P(38.52,-3),bear(90),1.8);tent(grow(q,.45),P(33.6,-3),P(27,-3),E+.2,19.4)
    m.finial(...at(P(33.6,-3),19.3),1.3)
    const e2=east(35.7,1.2,11.5),J=[4.2,7.3].flatMap(v=>o.cross(e2,e2.c(v),5.9,1,2.2,{n:1,cross:[],panes:4})).concat([[e2.at(e2.c(7)),2.2,'rect',.6,.9,.4,'dark']]);k.solid(box(24,1,35.7,12),-7,C+.1,{openings:J});walk(box(24,1,36.2,12),e2,C,E,[2.6,5,10]);m.oval(e2,e2.c(1.9),7.3,.6,.6)
    low(...P(36.25,7.8),bear(90));o.lucarne(...P(34.6,8.6),bear(90),E+.7,{w:2,h:2.6,rows:[[.5,1.7]],wide:1.2,crest:2.4,deep:2.6})
    // Roofs.
    o.hip(long(20.9,-19,31.6,-9.2),P(26,-15.4),P(26,-10.4),13,23.3,{over:.3});crest(P(26,-15.4),P(26,-10.4),23.35);for(const v of [-15.4,-10.4])m.finial(...at(P(26,v),23.3),2.2)
    o.hip(long(20.9,-10,35.6,-2),P(26.7,-10),P(26.7,-2),13,18,{gables:[1,1],over:.3});o.hip(long(21,-3.6,35.9,3.5),P(27,-3.6),P(27,3.5),12.9,19.8,{gables:[1,1],over:.3});m.gable(F(21,-3.55,36,-3.55),12.8,19.9,{thick:.4,cope:null,mid:6})
    o.hip(box(21,1.6,36,11.2),P(26,6.3),P(30.2,6.3),12.9,22.7,{over:.3});for(const u of [26,30.2])m.finial(...at(P(u,6.3),22.6),1.2)
    m.dormer(...P(33.4,6.6),bear(90),15.4,{w:.75,h:.8,deep:1.6,ink:TRIM})
    // Gothic dormers of the north front and of the front between the towers.
    const goth={w:2.3,h:3.6,rows:[[1.2,1.9]],wide:1.4,crest:4.6,deep:4};o.lucarne(...P(26.3,-18.7),bear(0),12.9,goth);o.lucarne(...P(30.4,mid),bear(90),12.9,goth)
    // Chimneys.
    striped(29.3,-18.6,13,24.6);striped(24.4,-13,17,26);striped(28.6,-11,17,25.6);striped(26.7,-1.2,17,23.8);striped(30.6,.6,16,22.6,{plain:1});o.stack(...P(27.4,10.4),76,14,23.4,{style:'plain',l:1.6,w:1});o.stack(...P(33,10.6),76,14,22,{style:'plain',l:1.4,w:1});striped(22.4,-10.2,14,21.6,{l:1.1})
    // The two towers.
    const y=[0,30,60,90,120,150,180,210,240,270,300,330];void y
    tower(...P(30.7,-20),3.55,{yc:C,ye:E+.3,holes:[-65,-25,15,50,85,120].map(bear),win:[[bear(100),6.6,.9,1.9],[bear(100),-.4,1,2.9,1],[bear(-75),6.9,.8,1.5]],high:[[bear(80),15.2,.7,1],[bear(80),13.6,.7,.5,1,{panes:0}]],rd:3.1,yd:16.9,top:23.2,tip:3.6})
    tower(...P(32.6,-8.8),3.5,{yc:C,ye:E+.3,holes:[40,75,110].map(bear),win:[[bear(75),6.6,1,1.9],[bear(75),-.4,1.3,3.3,2]],high:[[bear(80),15.2,.7,1],[bear(80),13.6,.7,.5,1,{panes:0}]],rd:3,yd:17.5,top:23.8,tip:3.6})
    for(const [u,v] of [[30.7,-20],[32.6,-8.8]]){const [x,z]=P(u+2.95,v-.35);o.lucarne(x,z,bear(82),16.7+(v>-10?.6:0),{w:1.5,h:1.7,rows:[[.45,1]],wide:.7,n:1,crest:2,deep:2.2,cross:[]})}
  })
  k.using(story(['South-east tower','Südostturm'],['The widest of the round towers of this wing, with a turret for its stair at the side.','Der breiteste der Rundtürme dieses Flügels, mit einem Türmchen für seine Treppe an der Seite.']),()=>{
    tower(...P(35.4,15.8),4.7,{yc:16.4,ye:19,out:.5,holes:[30,70,110,150,190,230].map(bear),win:[[bear(70),12.4,.8,1.3],[bear(110),12.4,.8,1.3],[bear(105),7,.7,2.3,1,{kind:'round'}],[bear(105),2.6,.9,2],[bear(200),12.4,.8,1.3]],top:27.6,tip:2.4})
    const [x,z]=P(36.4,11.3);k.solid(round(x,z,1.25,14),9.6,20.2);k.cone(x,z,.2,1.3,7,9.7,14);m.spire(x,z,1.3,20.2,22.8,{n:12,ink:SLATES,seams:false});o.stack(...P(33.8,12.4),76,18,26.2,{style:'plain',l:1.7,w:1.1});o.lucarne(...P(39.2,14.6),bear(95),19,{w:1.6,h:1.9,rows:[[.4,1.2]],wide:.8,crest:1.8,deep:2.6,cross:[]})
  })
}
const at=([x,z],y)=>[x,y,z]

function southWing(k,m,o,{striped}){
  const {loose,block}=m
  k.using(story(['South wing','Südflügel'],['It closes the court towards the wood. Buttresses with stone points divide its seven bays. A fourth wing on the side of the Indre was taken down in the 17th century to open the view.','Er schließt den Hof zum Wald hin. Strebepfeiler mit steinernen Spitzen teilen seine sieben Achsen. Ein vierter Flügel an der Seite der Indre wurde im 17. Jahrhundert abgetragen, um den Blick zu öffnen.']),()=>{
    const f=north(8.8,-4.6,21),n=7,e=f.long/n,O=[]
    for(let i=0;i<n;i++){const u=(i+.5)*e;O.push(...o.cross(f,u,i>5?2:.7,1.5,i>5?1.2:2.4,{n:2,cross:i>5?[]:[.72],panes:4,sill:i<1||i>5}),...o.cross(f,u,9.2,1.2,1.7,{n:2,cross:[]}));if(i){O.push(...o.cross(f,u,4.7,1.2,2.3,{n:2,cross:[.66],panes:4}));m.gable(f.part(u-.95,u+.95,.12),7.5,8.1,{thick:.2,copeWide:.12});loose(TRIM,PLAIN,()=>block(f,u-1,u+1,7.35,7.52,.22))}else{m.oval(f,u,5.8,.6,.42);loose(TRIM,PLAIN,()=>m.arch(f,u,5.4,5.4,1.2,.2,.14,10))}}
    k.solid(box(-13,8.8,33,16.5),-6,13,{openings:[...O,...[-10.6,-5.4,-1,4,9.6,15,20.4,26].flatMap((u,i)=>o.cross(south(16.5,-13,33),u+13,i%2?8.8:5.2,.9,1.6,{n:1,cross:[]})),[south(16.5,-13,33).at(17),2,'round',1.3,2.4,.5,'door']]})
    o.lines(f,[[3.9,.24,.2],[8.5,.2,.16],[11.4,.18,.14],[12.6,.4,.32]]);o.lines(south(16.5,-13,33),[[12.6,.35,.28]])
    for(let i=1;i<n;i++){const u=i*e;block(f,u-.42,u+.42,-1,5.4,.75,-.1,.85);block(f,u-.36,u+.36,5.4,9.2,.5);block(f,u-.32,u+.32,9.2,12.6,.4);loose(TRIM,PLAIN,()=>{for(const [y,q] of [[3.9,.86],[9.1,.6],[12.5,.62]])block(f,u-.48,u+.48,y,y+.24,q);k.beam(o.spot(f,u-.48,.62,5.1),o.spot(f,u,.5,6.7),.16,.2);k.beam(o.spot(f,u+.48,.62,5.1),o.spot(f,u,.5,6.7),.16,.2)});o.pinnacle(...o.spot(f,u,.12,12.7),2.7,.34)}
    for(const i of [0,2,4,6])o.lucarne(...f.at((i+.5)*e,-.1),f.turn+90,12.9,{w:1.9,h:2.1,rows:[[.45,1.35]],wide:1.05,crest:2,deep:2.8,cross:[]})
    o.hip(box(-24.5,8.8,33.4,16.6),P(-20,14.1),P(33.4,14.1),13,17.9,{gables:[0,1],over:.4});k.solid(box(-24,5.2,-13,16.5),-5,12.9,{openings:[...o.cross(north(5.2,-24,-13),6,9.4,1.4,2,{n:2}),...o.cross(north(5.2,-24,-13),6,3.4,1.3,2.2,{n:2}),...o.cross(south(16.5,-24,-13),6,7,1,1.8,{n:1,cross:[]})]});o.hip(box(-24.3,5,-12,16.7),P(-19.5,11.6),P(-12,12.6),12.95,17.3,{gables:[0,1],over:.3})
    for(const u of [-1,3.6,8.4,13.4,18,24])m.dormer(...P(u,15.2),bear(180),14.8,{w:.8,h:.85,deep:1.8,ink:'#ddd8cc'});for(const u of [2,7.2,15.4,20.2])o.stack(...P(u,14.1),76,16.6,19.1,{l:1.4,w:.7,style:'plain',hat:false})
    void striped
  })
}

function westWing(k,m,o,{teeth,walk,tower}){
  const {loose,block}=m,U=-2.9
  k.using(story(['West wing','Westflügel'],['The front to the court carries four dormers with gables of the early Renaissance. A French window with an iron balcony looks over the garden.','Die Hoffront trägt vier Gauben mit Giebeln der frühen Renaissance. Eine Fenstertür mit eisernem Balkon blickt über den Garten.']),()=>{
    const f=east(U,-18.6,1.6),A=[],axes=[-16.2,-10.7,-5.6,-.6]
    axes.forEach((v,i)=>{A.push(...o.cross(f,f.c(v),i>2?6:5.7,i>2?1.2:1.5,i>2?2:2.9,{n:2,cross:[.6],panes:4,hood:i<2?'flat':undefined}));if(i<3)A.push(...o.cross(f,f.c(v),1.1,i>1?1.3:1.6,3.4,{n:2,cross:[.66],panes:4,hood:'flat'}));else A.push([f.at(f.c(v)),1.3,'rect',1.1,2.3,.4,'door'])})
    k.solid(box(-20,-18.6,U,1.6),-5,10.7,{openings:A});o.lines(f,[[5.1,.2,.16]]);o.lines(f,[[10.3,.4,.3]],{from:0,to:f.c(-13.6)});loose(TRIM,PLAIN,()=>{const u=f.c(-.6);m.arch(f,u,3.8,3.8,.7,.24,.2,8);block(f,u-1,u+1,3.6,3.8,.24);for(let i=0;i<4;i++)block(f,u-1.4-i*.3,u+1.4+i*.3,.2,1.25-i*.28,1+i*.4)})
    for(const v of axes.slice(1))o.lucarne(...P(U+.02,v),bear(90),10.6,{w:2.6,h:v>-2?2.7:3.2,rows:[[.3,v>-2?1.9:2.4]],wide:v>-2?1.2:1.5,crest:3,deep:4})
    // Low part in the corner to the south wing.
    const g=east(-4.6,1.4,9);k.solid(box(-20,1.4,-4.6,9),-5,12.4,{openings:[1.4,5.1,8.8].map((y,i)=>[g.at(g.c(4.6)),y,'rect',1.1,i?1.9:2.1,.35,'pane'])});o.lines(g,[[12,.4,.3],[4.2,.2,.15],[8.2,.2,.15]]);o.lucarne(...P(-4.55,4.6),bear(90),12.3,{w:1.7,h:2,rows:[[.4,1.3]],wide:.9,crest:2,deep:2.4,cross:[]});for(const v of [2.4,6.6])o.pinnacle(...at(P(-4.4,v),12.3),2.8,.3)
    o.hip(long(-20,-18.6,U,10),P(-9.5,-15),P(-9.5,10),10.6,16.9,{over:.1,gables:[0,1]})
    const w=west(-20,-8,5.2);for(const v of [-5.5,-1,3])m.dormer(...P(-16.6,v),bear(270),12,{w:1,h:1.1,deep:2.4,ink:'#d9d3c4'});k.solid(box(-20.1,-8,-19,5.2),-5,10.6,{openings:[-6,-2,2.4].flatMap(v=>[...o.cross(w,w.c(v),5.8,1.2,2.4),...o.cross(w,w.c(v),1.8,1.3,2.6)])})
    // The tall block at the corner, with walk, balcony and gable over the window.
    const n=north(-20.3,-11,U),B=[...o.cross(n,n.c(-7.5),5.7,1.6,3.5,{n:2,cross:[.7],panes:5}),[n.at(n.c(-7.5)),1.2,'rect',1.6,2.9,.5,'door']];k.solid(box(-13,-20.3,U,-14),-5,10.1,{openings:B});walk(box(-13,-20.8,U,-14.4),n,10,12.6,[-3.9,-6.2,-8.6]);loose(TRIM,PLAIN,()=>block(n,n.c(-7.5)-1.05,n.c(-7.5)+1.05,9.3,9.5,.2))
    loose('#ece8dc',WOOD,()=>{for(const s of [-1.35,1.35]){block(n,n.c(-7.5)+s-.4,n.c(-7.5)+s+.4,5.7,9.2,.1);block(n,n.c(-7.5)+s-.4,n.c(-7.5)+s+.4,1.2,4.1,.1)}});loose(TRIM,PLAIN,()=>block(n,n.c(-7.5)-2,n.c(-7.5)+2,5.3,5.5,1.1));loose('#3c4147',PLAIN,()=>{const c=n.c(-7.5);for(let u=-1.95;u<2;u+=.2)block(n,c+u-.02,c+u+.02,5.5,6.45,1.05,1);block(n,c-1.98,c+1.98,6.42,6.5,1.07,.98);for(const s of [-1.98,1.98])for(let q=.1;q<1;q+=.2)block(n,c+s-.02,c+s+.02,5.5,6.45,q+.04,q);for(const s of [-1.6,1.6])k.beam(o.spot(n,c+s,.05,3.9),o.spot(n,c+s,.95,5.3),.1)})
    for(let i=0;i<4;i++)k.solid(P2(-5.6-i*.0,-21.6-i*.4,-9.6,-20.2),-1,1.1-i*.27)
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(P(U-.1,-21.1),12.5),at(P(-11,-21.1),12.5),at(P(-11,-18.5),13.7),at(P(U-.1,-18.5),13.7)))
    const T=box(-6.8,-18.7,U,-14.2),tn=north(-18.7,-6.8,U);k.solid(T,10,17.9);o.lines(tn,[[17.6,.28,.2]]);o.lines(east(U,-18.7,-14.2),[[17.6,.28,.2]]);o.hip(T,P(-4.85,-16.5),P(-4.85,-16.4),17.9,21.2,{over:.3});m.finial(...at(P(-4.85,-16.5),21.2),1.6);o.lucarne(...P(-4.7,-18.6),bear(0),17.7,{w:1.3,h:1.4,rows:[[.3,.9]],wide:.6,n:1,crest:1.7,deep:1.8,fancy:false,cross:[]})
    // Carved gable over the corner window, laid against the wall.
    const v=f.c(-16.2);loose(TRIM,PLAIN,()=>{block(f,v-1.4,v+1.4,8.9,9.2,.3);for(const s of [-1.25,1.25])block(f,v+s-.2,v+s+.2,1,12.9,.16);block(f,v-1.5,v+1.5,12.9,13.25,.35);block(f,v-.85,v+.85,13.25,14.5,.25);block(f,v-1,v+1,14.5,14.75,.36);for(const s of [-1,1]){k.beam(o.spot(f,v+s*1.35,.12,13.3),o.spot(f,v+s*.9,.12,14.6),.3,.26);k.beam(o.spot(f,v+s*.9,.12,14.7),o.spot(f,v,.12,16.1),.32,.26)}});k.solid(box(-4,-17.8,U+.02,-14.6),10.5,13,{openings:o.cross(east(U+.02,-17.8,-14.6),1.6,9.9+.8,1.5,1.9,{n:2,panes:4})});for(const s of [-1.3,0,1.3])o.pinnacle(...o.spot(f,v+s,.12,s?13.2:15.9),1.4,.17)
    o.lucarne(...P(-8.4,-17.6),bear(0),13.4,{w:2.1,h:3,rows:[[.7,1.8]],wide:1.2,crest:4,deep:4});o.hip(long(-12,-18.2,-6.6,-13),P(-9.3,-15.6),P(-9.3,-13),13.2,20.3,{over:.2,gables:[0,1]})
    tower(...P(-13.4,-19.9),3,{yc:10,ye:12.7,out:.6,holes:[-80,-40,0,40].map(bear),win:[[bear(-22),6.5,.8,1.4],[bear(-22),1.4,1,1.8,2]],rd:2.75,yd:16.1,top:21.8,tip:4.4});o.stack(...P(-14.6,-18.6),76,15,22.4,{l:1.4,w:.9,ink:BRICKS,style:'plain'});o.lucarne(...P(-15.8,-19.4),bear(280),16,{w:1.3,h:1.5,rows:[[.4,.9]],wide:.6,n:1,crest:1.7,deep:2,cross:[]})
    o.stack(...P(-9.5,-9),76,16,20.2,{l:1.2,w:1,ink:BRICKS,style:'plain'});o.stack(...P(-14.6,-3.4),76,11,16.6,{l:1.1,w:.9,ink:BRICKS,style:'plain'})
    void teeth
  })
}
const P2=(a,b,c,d)=>box(Math.min(a,c),Math.min(b,d),Math.max(a,c),Math.max(b,d))

function keep(k,m,o,{tower,teeth,tent}){
  k.using(story(['Great tower','Großer Turm'],['The keep at the corner to the hill is the strongest part of the castle. Jean de Bueil gave the castle its present form between 1430 and 1450.','Der Donjon an der Ecke zum Hang ist der stärkste Teil des Schlosses. Jean de Bueil gab dem Schloss zwischen 1430 und 1450 seine heutige Gestalt.']),()=>{
    const [x,z]=P(-28,9.7);tower(x,z,6.4,{y0:-4,yc:17,ye:19.9,out:.6,holes:[-20,10,40,100,130,160,190,220,250].map(bear),win:[[bear(5),13.4,1.3,2.1,2],[bear(5),8.8,1.3,2.1,2],[bear(5),4.4,1.3,1.8,2],[bear(150),13,1,1.8],[bear(190),8,1,1.8],[bear(240),12,.9,1.6]],rd:5.2,yd:22.6,top:32.6,tip:2.6,bend:1.2,high:[[bear(160),20.9,.9,1.1],[bear(220),20.9,.9,1.1]]})
    // The angular part towards the garden with a roof of its own.
    const q=box(-35.6,3.9,-30,9.6),n=north(3.9,-35.6,-30),w=west(-35.6,3.9,9.6);k.solid(q,-4,17.1,{openings:[13.4,9].flatMap(y=>[...o.cross(n,n.c(-33.4),y,.8,1.8,{n:1,cross:[.55]}),...o.cross(w,2.6,y,.8,1.8,{n:1,cross:[.55]})])});k.solid(grow(q,.55),17,19.9,{openings:[[n.at(n.c(-34.2),.55),18.5,'rect',.7,.8,.5,'dark'],[n.at(n.c(-31.6),.55),18.5,'rect',.7,.8,.5,'dark'],[w.at(2.8,.55),18.5,'rect',.7,.8,.5,'dark']]});teeth(n,17,{out:.55});teeth(w,17,{out:.55})
    tent(grow(q,.55),P(-32.6,6.6),P(-31.6,7.4),19.85,21.4);k.solid(box(-34.6,4.9,-30.6,9),20,22.4);o.hip(box(-34.6,4.9,-30.6,9),P(-32.6,6.9),P(-32.6,6.9),22.4,27,{over:.3});m.finial(...at(P(-32.6,6.9),27.4),1.8)
    o.lucarne(...P(-28.6,4.6),bear(0),21,{w:2.3,h:3.6,rows:[[.3,.8],[1.7,1.6]],wide:1.2,crest:4,deep:4})
    const [a,c]=P(-21.9,8.9);k.solid(round(a,c,1.65,8,10),-3,24,{openings:[]});o.lines(facesOf(round(a,c,1.65,8,10))[0],[]);for(const f of facesOf(round(a,c,1.65,8,10)))o.lines(f,[[23.7,.3,.22],[20.6,.2,.12]]);for(const f of facesOf(round(a,c,1.68,8,10)))m.loose('#363e45',GLASS,()=>{const u=f.long/2,p=(d,y)=>o.spot(f,u+d,.03,y);k.polygon([p(-.25,21.6),p(.25,21.6),p(.25,22.8),p(-.25,22.8)])});m.spire(a,c,1.75,24,29.4,{n:8,ink:SLATES,seams:false})
    o.stack(...P(-24.6,6.8),76,20,29.2,{l:1.6,w:1.2,ink:BRICKS,style:'plain'})
  })
}

function pavilion(k,m,o){
  const {loose,block}=m,CREAM='#eee3c4'
  k.using(story(['Pavilion wing','Pavillonflügel'],['Added in the 17th century for the marriage of the daughter of Vauban, the builder of fortresses, to the Marquis de Valentinay.','Im 17. Jahrhundert zur Hochzeit der Tochter des Festungsbauers Vauban mit dem Marquis de Valentinay angebaut.']),()=>{
    /** A face with two storeys of windows, closed shutters where `shut` says so. */
    const front=(f,us,shut=()=>false)=>{const open=[];us.forEach((u,i)=>{for(const [y,h] of [[1.3,3],[6.2,2]]){open.push([f.at(u),y,'rect',1.15,h,.3,'pane']);const s=shut(i,y);loose(TRIM,PLAIN,()=>{block(f,u-.8,u+.8,y+h+.1,y+h+.3,.16)});loose('#f1eee4',WOOD,()=>{if(s)block(f,u-.58,u+.58,y,y+h,.03,-.1);else if(y>5)for(const q of [-.9,.9])block(f,u+q-.29,u+q+.29,y,y+h,.07)});if(!s)loose('#e8e4d8',PLAIN,()=>{block(f,u-.03,u+.03,y,y+h,-.12,-.3);for(let j=1;j<4;j++)block(f,u-.57,u+.57,y+h*j/4-.03,y+h*j/4+.03,-.14,-.28)})}});return open}
    const dress=(f)=>{o.lines(f,[[4.95,.3,.22],[8.9,.4,.34],[.9,.25,.12]]);m.balustrade(f,.1,f.long-.1,9.3,{h:.85,step:.34,every:3.4,out:.1})}
    k.using({ink:CREAM,kind:PLAIN},()=>{
      const parts=[[box(-40.6,-17.4,-15,-8.4),[[north(-17.4,-34,-22.4),[1.5,4.35,7.25,10.1],(i,y)=>y>5&&i>0],[south(-8.4,-40.6,-20),[3,7.5,12,16.5],(i,y)=>i>2&&y>5]]],[box(-40.6,-21,-33.8,-8.4),[[north(-21,-40.6,-33.8),[2,4.8],()=>true],[west(-40.6,-21,-8.4),[2.4,6.4,10.2],i=>i>1]]],[box(-22.5,-21.3,-15.4,-16),[[north(-21.3,-22.5,-15.6),[3.6],(i,y)=>y<5],[west(-22.5,-21.3,-17.4),[],()=>0]]]]
      for(const [ring,fs] of parts){k.solid(ring,-3,9.3,{openings:fs.flatMap(([f,us,s])=>us.length?front(f,us,s):[])});for(const [f] of fs)dress(f)}
      dress(east(-33.8,-21,-17.4))
    })
    o.hip(box(-40,-17,-19,-8.8),P(-36,-13.5),P(-19,-13.5),9.5,12.2,{gables:[0,1],over:-.2});o.hip(long(-40,-20.4,-34.4,-8.8),P(-37.2,-17.5),P(-37.2,-13),9.52,12.3,{over:-.2});o.hip(long(-22,-20.8,-16,-13.6),P(-19,-18.4),P(-19,-13.6),9.5,12.4,{gables:[0,1],over:-.2})
    for(const [u,v] of [[-24.2,-10],[-33.2,-14.6],[-20.6,-14.4],[-39.4,-11.6],[-17,-17.6]])o.stack(...P(u,v),76,9.6,14.2,{l:1.3,w:.8,style:'plain'})
    // Steps before the long room and flower beds.
    for(let i=0;i<3;i++)k.solid(P2(-33+i*.1,-17.4,-23.4-i*.1,-19-i*.45),-1,1.25-i*.26);k.using({ink:'#7d8b4e',kind:14,loose:true},()=>k.solid(box(-30.5,-22,-25.5,-20.8),.4,.85));k.using({ink:'#b9524a',kind:14,loose:true},()=>k.lid(box(-30.3,-21.8,-25.7,-21),.9))
  })
}

function chapel(k,m,o,{tent}){
  const {loose,block}=m,{P:Q,F:G}=CHAPEL,w=4.9,Y=2,top=13,L=24.6,ring=[Q(0,-w),Q(L,-w),Q(L+4.4,-2.1),Q(L+4.4,2.1),Q(L,w),Q(0,w)]
  k.using(story(['Chapel','Kapelle'],['The collegiate chapel stands apart in the park beside the old cedars. It was founded in 1538: the building is still Gothic, its ornament already Renaissance.','Die Stiftskapelle steht für sich im Park, neben den alten Zedern. Sie wurde 1538 gestiftet: Der Bau ist noch gotisch, sein Schmuck schon Renaissance.']),()=>{
    const N=G(L,-w,0,-w),S=G(0,w,L,w),W=G(0,-w,0,w),A=[G(L+4.4,-2.1,L,-w),G(L+4.4,2.1,L+4.4,-2.1),G(L,w,L+4.4,2.1)],open=[],big=(f,u,ww,h,y=Y+2.6)=>{open.push([f.at(u),y,'pointed',ww,h,.5,'pane']);loose(TRIM,PLAIN,()=>{block(f,u-ww/2-.2,u+ww/2+.2,y-.28,y,.22);for(const q of ww>1.5?[-ww/6,ww/6]:[0])block(f,u+q-.06,u+q+.06,y,y+h*.72,-.15,-.35);m.arch(f,u,y+h*.74,y+h*.74,ww*.26,.1,-.15,6)})}
    for(const f of A)big(f,f.long/2,1.9,6.4);for(const u of [L-3,L-20])big(N,u,1.5,5.2,Y+3.6);for(const u of [4.4,9.4,14.4])big(S,u,1.5,5.4,Y+3.2)
    m.oval(N,3,Y+6.2,.75,.75)
    open.push([W.at(w),Y+.3,'round',1.9,3.9,.7,'door']);big(W,w,2.4,3.8,Y+5.6)
    k.solid(ring,-3,top,{openings:open});for(const f of [N,S,W,...A])o.lines(f,[[Y+1.4,.3,.24],[top-.45,.45,.35]])
    // Buttresses with pinnacles that rise above the eaves.
    const bay=(f,u)=>{m.buttress(f,u,.75,-3,top-3.2,{out:1,low:1.35,cap:.7});loose(STONE,ASHLAR,()=>block(f,u-.3,u+.3,top-3.2,top+.3,.55));o.pinnacle(...o.spot(f,u,.28,top+.2),3,.36)}
    for(const u of [.3,6.2,12.2,18.2,L-.3])bay(S,u);for(const u of [.3,6.4,17.6,L-.3])bay(N,u);for(const [f,u] of [[A[1],.1],[A[1],A[1].long-.1]])bay(f,u)
    // West front: portal of the Renaissance and gable.
    loose(TRIM,PLAIN,()=>{for(const s of [-1.6,1.6]){block(W,w+s-.24,w+s+.24,Y,Y+4.6,.35);block(W,w+s-.3,w+s+.3,Y+4.6,Y+4.9,.45)}block(W,w-2,w+2,Y+4.9,Y+5.4,.45);m.arch(W,w,Y+.3,Y+3.25,1.05,.3,.25,10)});m.gable(W,top-.05,top+10.9,{thick:.7,copeWide:.4});o.pinnacle(...at(Q(.2,0),top+10.8),2,.24)
    const e=top-.1,r=top+10.2,v=([a,b],y)=>[a,y,b];k.using({ink:SLATES,kind:SLATE},()=>{const a=Q(.3,0),b=Q(L-1.4,0),g=(u,q)=>Q(u,q);for(const s of [-1,1]){o.up(v(g(.3,s*(w+.35)),e),v(g(L+.1,s*(w+.35)),e),v(b,r),v(a,r));o.up(v(g(L+.1,s*(w+.35)),e),v(g(L+4.8,s*2.2),e),v(b,r))}o.up(v(g(L+4.8,-2.2),e),v(g(L+4.8,2.2),e),v(b,r))});loose(LEAD,PLAIN,()=>k.beam(v(Q(.3,0),r+.05),v(Q(L-1.4,0),r+.05),.28,.24))
    const [fx,fz]=Q(12.6,0);k.using({ink:SLATES,kind:SLATE},()=>k.solid(round(fx,fz,.85,8),r-1.6,r+2.6));loose(LEAD,PLAIN,()=>k.cone(fx,fz,1.05,1.05,r+2.5,r+2.8,8));o.bell(fx,fz,[[1.25,r+2.7],[.7,r+3.9],[.38,r+6.6],[.05,r+10.6]],{n:8});m.finial(fx,r+10.5,fz,1.6)
    // Low rooms on both sides: sacristy with a gable to the valley, and one uphill.
    const n1=[Q(8,-9.6),Q(15.4,-9.6),Q(15.4,-w),Q(8,-w)],nf=G(15.4,-9.6,8,-9.6);k.solid(n1,-3,8.6,{openings:[[nf.at(1.6),Y+1.4,'rect',1,2.2,.35,'pane'],[nf.at(5.8),Y+1.4,'rect',1,2.2,.35,'pane']]});o.lines(nf,[[8.2,.4,.3],[Y+1,.24,.18]]);o.strips(nf,[.3,3.7,7.1],Y,8.2,{w:.5});m.gable(nf,8.6,11,{thick:.4,copeWide:.3});o.up(at(Q(8,-9.5),8.6),at(Q(8,-w),8.6),at(Q(11.7,-w),11),at(Q(11.7,-9.5),11));k.using({ink:SLATES,kind:SLATE},()=>{o.up(at(Q(7.7,-9.5),8.6),at(Q(7.7,-w),8.6),at(Q(11.7,-w),11),at(Q(11.7,-9.5),11));o.up(at(Q(15.7,-9.5),8.6),at(Q(15.7,-w),8.6),at(Q(11.7,-w),11),at(Q(11.7,-9.5),11))})
    const s1=[Q(16.4,w),Q(22.2,w),Q(22.2,9.6),Q(16.4,9.6)],sf=G(16.4,9.6,22.2,9.6);k.solid(s1,-3,8.8,{openings:[[sf.at(2.9),Y+1.6,'pointed',1,2.6,.4,'pane']]});o.lines(sf,[[8.4,.4,.3]]);tent(s1,Q(19.3,w),Q(19.3,7.2),8.8,11.6);const s2=[Q(2.6,w),Q(6,w),Q(6,8.2),Q(2.6,8.2)];k.solid(s2,-3,14.6,{openings:[[G(2.6,8.2,6,8.2).at(1.7),Y+1.6,'slit',.3,1,.3,'dark']]});tent(s2,Q(4.3,5.6),Q(4.3,6.4),14.6,18.6)
  })
}

/** Walls of the terraces, the garden with its basin and the orange trees in tubs. */
function terraces(k,m,o){
  const {loose,block}=m,wall=(a,b,y0,y1,{w=.7,cap=.12,lean=0}={})=>{const f=face(P(...a),P(...b));k.using({ink:WALL,kind:ASHLAR},()=>{k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],y0,y1);if(lean)block(f,0,f.long,y0,y1-.9,0,-.1,lean)});loose(TRIM,PLAIN,()=>block(f,0,f.long,y1,y1+.22,cap,-w-cap));return f}
  k.using(story(['Terraces','Terrassen'],['Vauban is said to have drawn the terraces, and André Le Nôtre the garden, in the second half of the 17th century. The wide walls carry the castle above the river Indre.','Vauban soll die Terrassen entworfen haben und André Le Nôtre den Garten, in der zweiten Hälfte des 17. Jahrhunderts. Die breiten Mauern tragen das Schloss über dem Fluss Indre.']),()=>{
    wall([15,-33.6],[-12,-32.6],-9,1.2,{lean:.9});wall([-4,-34.6],[-12,-34.4],-9,1.2,{lean:.9});wall([-4,-32.6],[-4,-34.6],-9,1.2);wall([-12,-34.4],[-12,-32.2],-9,1.2);wall([-12,-32.6],[-49,-30.4],-9,1.25,{lean:.9});m.balustrade(north(-34.2,-12,-4),0,8,1.4,{h:.9,out:-.2})
    wall([48,-36.4],[15,-35.4],-10,.3,{lean:.7});wall([15,-35.4],[15,-33.2],-9,.9);k.using({ink:WALL,kind:ASHLAR},()=>{for(const u of [21,27,33,39,45]){const f=face(P(48,-36.4),P(15,-35.4));m.buttress(f,48-u,1.4,-10,-1.6,{out:.9,low:1.6})}})
    // The dry ditch before the east wing.
    wall([49.5,-29.8],[23.2,-29.8],-7,-1,{w:-.7});wall([23.4,-30],[23.4,-20],-7,.4,{w:.7});wall([49.8,9.6],[49.8,-29.8],-7,-1,{w:.7});loose('#ece8de',WOOD,()=>{const f=face(P(49,-30.6),P(28,-30.6));for(let u=0;u<f.long-1;u+=1.75){const [x,z]=f.at(u);k.box(frame(x,z,f.turn),.12,.12,-1.2,.2);k.beam(o.spot(f,u,0,-1),o.spot(f,u+1.75,0,0),.07);k.beam(o.spot(f,u,0,0),o.spot(f,u+1.75,0,-1),.07);k.beam(o.spot(f,u,0,.1),o.spot(f,u+1.75,0,.1),.09)}})
    const lower=[wall([39,-63.4],[-3,-62],-17,-7.2,{lean:.8}),wall([-3,-62],[-62,-61.2],-17,-7.2,{lean:.8})];k.using({ink:WALL,kind:ASHLAR},()=>{for(const u of [8,17,27])m.buttress(lower[0],39-u,2.4,-17,-9.6,{out:1.8,low:2.6,cap:1.4});for(const u of [-57,-49.5,-42.3,-29.5,-22.5,-15.5])m.buttress(lower[1],-3-u,2.4,-17,-9.6,{out:1.8,low:2.6,cap:1.4})})
    k.using({ink:WALL,kind:ASHLAR},()=>{k.solid(box(-10,-65,-3.4,-61.4),-17,-7.2);k.prism?.();const a=[-2.4,-68.4],b=[38.6,-67.6],v=([p,q],y)=>at(P(p,q),y);for(const [p,q,y,z] of [[a,b,-14.8,-8.6]]){const w=4;k.polygon([v(q,-17),v(p,-17),v(p,y),v(q,z)]);k.polygon([v(p,y),v([p[0],p[1]+w],y),v([q[0],q[1]+w],z),v(q,z)].reverse());o.up(v(p,y),v([p[0],p[1]+w],y),v([q[0],q[1]+w],z),v(q,z));k.polygon([v(q,-17),v(q,z),v([q[0],q[1]+w],z),v([q[0],q[1]+w],-17)]);k.beam(v(p,y+.5),v(q,z+.5),.4,1)}})
    const road=[wall([60,-86.6],[-3.4,-82.6],-18,-12.7,{w:.6}),wall([-7.2,-82.4],[-62,-79.6],-18,-12.7,{w:.6})];void road
    for(const u of [-3.2,-7.4]){k.solid(box(u-.6,-83.2,u+.6,-82),-17,-11.8);loose(TRIM,PLAIN,()=>k.solid(box(u-.85,-83.45,u+.85,-81.75),-11.8,-11.4))}loose('#33373b',PLAIN,()=>{for(let u=-6.7;u<-3.8;u+=.24){const [x,z]=P(u,-82.6);k.box(frame(x,z,76),.05,.05,-16,-12.4)}for(const y of [-15.6,-13.8,-12.6])k.beam(at(P(-6.8,-82.6),y),at(P(-3.8,-82.6),y),.07)})
    // Walls against the hill and at the west ditch.
    wall([-24,23.2],[41.5,22.6],1,7.8,{w:-.8});wall([-43.4,19],[-24,23.2],4,13.6,{w:-.8});wall([-44.6,-21],[-44.6,-4],-5,1.3,{w:-.6})
  })
  // The upper terrace and the court.
  loose('#dccaa4',CLOTH,()=>{k.lid([P(-43,-30.4),P(-12,-32.4),P(14.6,-33.2),P(22.8,-30),P(22.8,-20.1),P(18.8,-20.1),P(18.8,-14),P(20.8,-14),P(20.8,8.7),P(-4.5,8.7),P(-4.5,1.5),P(-2.8,1.5),P(-2.8,-20),P(-13,-23),P(-40.7,-21),P(-43,-21)],.46)})
  loose('#b3aa98',PAVING,()=>{k.lid(box(-2.8,-20,-.6,8.6),.49);k.lid(box(19.2,-14,20.8,8.6),.49)})
  // Roses against the walls of the court.
  k.using({ink:'#5f7a3e',kind:14,loose:true},()=>{for(const [u,v,r] of [[-2.2,-13.4,1],[-2.2,-8.2,.9],[-2.3,-3.2,.7],[20.3,-13.8,.9],[20.3,-10.2,.8],[17.6,8.1,.7],[14.2,8.1,.7],[7.2,8.1,.6],[3.4,8.1,.7]]){const [x,z]=P(u,v);k.cone(x,z,r*.7,r,.3,1.2,8);k.cone(x,z,r,.2,1.2,2.4,8)}})
  const {P:g,F:gf,box:B}=GARDEN,y=-7.5,near=([x,z],q)=>[x,q,z]
  loose('#dccaa4',CLOTH,()=>k.lid([[-50,-13.5],[46,-10.5],[46,13],[-48,14]].map(([a,b])=>g(a,b)),y+.02))
  loose('#6f8a45',PLAIN,()=>{for(const [a,b] of [[-44.6,-30.2],[-27.2,-14.8],[14.8,27.2],[30.2,43]]){k.lid(B(a,-5,b,5),y+.06)}for(const [a,b] of [[-46,-10],[-4,34]])k.lid(B(a,10.6,b,12.8),y+.06)})
  loose('#8d7f86',14,()=>{for(const s of [-1,1])for(const t of [-1,1])k.lid([[s*7,t*6.6],[s*8.8,t*2.6],[s*12.4,t*2.6],[s*12.4,t*7.6],[s*6.4,t*7.6]].map(([a,b])=>g(a,b)),y+.07)})
  loose('#4d6236',14,()=>{const hedge=(a,b,c,d)=>k.solid(B(a,b,c,d),y,y+.5);for(const s of [-1,1]){for(const t of [-1,1]){const p=(a,c)=>s>0?hedge(a,t*7.8-.25,c,t*7.8+.25):hedge(-c,t*7.8-.25,-a,t*7.8+.25);p(6.6,26);p(31.4,45)}const e=s*45.4;hedge(e-.25,-7.6,e+.25,7.6);const q=s*13;hedge(q-.2,-7,q+.2,-2);hedge(q-.2,2,q+.2,7)}})
  for(const [a,r,q] of [[0,5.6,1],[-28.7,2.7,0],[28.7,2.7,0]]){const [x,z]=g(a,0);loose('#dccaa4',CLOTH,()=>k.cone(x,z,r+2,r+2,y,y+.09,32));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.35,r+.35,y,y+.45,32));q?loose('#46615a',GLASS,()=>k.cone(x,z,r-.1,r-.1,y,y+.47,32)):loose('#7c8c4c',14,()=>k.cone(x,z,r,r*.5,y+.4,y+1,20));if(q)loose('#6f8a45',PLAIN,()=>{for(const f of facesOf(round(x,z,r+1,24)))block(f,0,f.long,y,y+.3,0,-.5)})}
  // Orange trees in white tubs.
  const tub=(a,b,s=1)=>{const [x,z]=g(a,b);loose('#ece9e0',WOOD,()=>k.box(frame(x,z,73.6),1.1*s,1.1*s,y,y+1*s));loose('#6b5a45',WOOD,()=>k.cone(x,z,.09,.07,y+1*s,y+1.9*s,5));loose('#4f7438',14,()=>{k.cone(x,z,.6*s,1.25*s,y+1.7*s,y+2.3*s,9);k.cone(x,z,1.25*s,.95*s,y+2.3*s,y+3*s,9);k.cone(x,z,.95*s,.1,y+3*s,y+3.5*s,9)})}
  for(let a=-46;a<44;a+=4.6)if(Math.abs(a)>3)tub(a,-10.2);for(const b of [-5,0,5])for(const s of [-1,1])tub(s*47,b);for(const s of [-1,1])for(const t of [-1,1])tub(s*4.2,t*8.6,.9)
  // Kitchen garden behind the wall to the road.
  const d=-15.05;loose('#dccaa4',CLOTH,()=>k.lid([P(-61,-79),P(56,-85),P(56,-67.5),P(40,-67.2),P(-3,-69),P(-10,-66),P(-61,-64.4)],d+.02))
  loose('#5c7440',14,()=>{for(const [a,b,c,e] of [[-53,-77.6,-34.5,-75],[-28,-78.2,-8.5,-75.6],[-53,-72.6,-34.5,-70],[-28,-73.2,-8.5,-70.6]])k.solid(box(a,b,c,e),d,d+.4);for(const v of [-80.6,-77.6,-74.4,-71.6])for(const [a,b] of [[-4,7],[9,18],[26,34],[36,47]])k.solid(P2(a,v-.06*a,b,v-.06*a+1.7),d,d+.4)})
  for(const [u,v] of [[-31.2,-74],[21.7,-76]]){const [x,z]=P(u,v);loose('#dccaa4',CLOTH,()=>k.cone(x,z,3.6,3.6,d,d+.42,24));loose('#8a6f6c',14,()=>k.cone(x,z,2.4,2.2,d,d+.6,20))}
}

/** The long low house behind the ditch. */
function barn(k,m,o){
  const {F:G,box:B,P:Q}=BARN,n=G(35.6,-3.7,0,-3.7),w=G(0,-3.7,0,3.7),open=[4,10,16,22,28,33].map((u,i)=>[n.at(u),2,'rect',i%2?1:1.5,i%2?1.5:2.6,.35,i%2?'pane':'door'])
  k.solid(B(0,-3.7,35.6,3.7),-3,6,{openings:[...open,[w.at(3.7),2.2,'round',2,3,.5,'door']]});o.lines(n,[[5.6,.35,.25]]);k.using({ink:SLATES,kind:SLATE},()=>k.solid(B(1,-2.8,34.6,2.8),9.2,9.5));for(const [ring,r,s,y,t] of [[B(0,-3.7,35.6,3.7),0,0,6,0]]){void r;void s;void t;const v=([a,b],h)=>[a,h,b],i=B(1.1,-2.5,34.5,2.5),q=grow(ring,.3);k.using({ink:SLATES,kind:SLATE},()=>q.forEach((p,j)=>{const e=q[(j+1)%4],f=i[(j+1)%4],h=i[j];o.up(v(p,y-.1),v(e,y-.1),v(f,9.6),v(h,9.6))}))}
  o.hip(B(1.1,-2.5,34.5,2.5),Q(3.4,0),Q(32.2,0),9.6,12.2,{over:.05});for(const u of [6,14,22,30])m.dormer(...Q(u,-2.9),BARN.bear(0),7,{w:1.1,h:1.3,deep:1.8,ink:'#d9d3c4'});for(const u of [9,34])o.stack(...Q(u,0),68,10,14,{l:1.3,w:.9,style:'plain'})
}

export const castle=surveyed({
  id:'usse',name:['Château d’Ussé','Schloss Ussé'],place:['Rigny-Ussé, France','Rigny-Ussé, Frankreich'],spot:[0.29131,47.24976],zero:53,survey:170,office:'fr',park:110,reach:150,themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf(BARE),
  level:[[[P(-43,-29.5),P(-12,-31),P(14.6,-32),P(22,-29),P(22,-20),P(21,8),P(-6,8),P(-6,-18),P(-40,-18)],.4],[[P(-56,-59.5),P(40,-61.5),P(41,-37.5),P(16,-37),P(14,-35.6),P(-3,-35.8),P(-13,-35.6),P(-50,-32)],-7.55],[[P(-61,-78.6),P(56,-84.6),P(56,-68),P(-3,-65),P(-61,-63)],-15.1],[[P(24.4,-28.8),P(48.6,-28.8),P(48.6,8),P(24.4,8)],-4.6]],
  look:{loose:true,wall:['#e6dcc6',6],trim:'#e8dfcc',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the castle, the heights of its walls and most roofs, and the walls of the terraces. Fronts, dormers, chimneys and the points of the towers, which the laser misses, are drawn by hand after photographs, to about half a metre. The side to the wood and the small yard behind the pavilion wing are partly estimated, because hardly any photograph shows them. Carvings and the beds of the garden are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses, die Höhen der Mauern und der meisten Dächer sowie die Terrassenmauern. Fronten, Gauben, Kamine und die Spitzen der Türme, die der Laser nicht erfasst, sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Seite zum Wald und der kleine Hof hinter dem Pavillonflügel sind zum Teil geschätzt, weil kaum eine Fotografie sie zeigt. Bildhauerarbeiten und Gartenbeete sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle on its terraces above the Indre, with chapel and garden.','Das Schloss auf seinen Terrassen über der Indre, mit Kapelle und Garten.']]],
  mini:{view:[[2,5,-8],14,28,170],foot:-3},home:[[2,5,-8],14,20,120],
  sights:[[['East front','Ostfront'],[31,5,-12],62,7,58],[['Court','Hof'],[4,6,0],-12,14,50],[['Garden','Garten'],[-4,4,-24],-14,12,75],[['Chapel','Kapelle'],[108,8,-13],-20,16,62],[['From above','Von oben'],[4,0,-14],40,58,165]],
  story:[['About the year 1000 Gelduin I built a stronghold of wood and stone here. The castle of today was begun by Jean de Bueil between 1430 and 1450. In 1485 it passed to the family d’Espinay, who changed it in the taste of the Renaissance and founded the chapel in 1538.','Um das Jahr 1000 baute Gelduin I. hier eine Festung aus Holz und Stein. Das heutige Schloss begann Jean de Bueil zwischen 1430 und 1450. 1485 kam es an die Familie d’Espinay, die es im Geschmack der Renaissance veränderte und 1538 die Kapelle stiftete.'],
    ['In the 17th century a pavilion wing was added and the garden laid out. In 1807 the Duchess of Duras bought the castle; the writer Chateaubriand gave the cedars of Lebanon that still stand in the park. The owners say that Charles Perrault had Ussé in mind when he wrote Sleeping Beauty. The family of the Duke of Blacas lives here today.','Im 17. Jahrhundert kam ein Pavillonflügel hinzu, und der Garten wurde angelegt. 1807 kaufte die Herzogin von Duras das Schloss; der Schriftsteller Chateaubriand schenkte die Libanonzedern, die noch heute im Park stehen. Nach Aussage der Besitzer dachte Charles Perrault an Ussé, als er Dornröschen schrieb. Heute wohnt hier die Familie des Herzogs von Blacas.']],
  sources:[['Château d’Ussé: its history','https://www.chateaudusse.fr/visites/son-histoire/?lang=en'],['Château d’Ussé: press file 2024','https://www.chateaudusse.fr/wp-content/uploads/2024/02/Presse_2024_EN.pdf']]
})
