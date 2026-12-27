import {onPaving,pave,PAVED,SIDE,surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,BRICK,CLOTH,frame,grow,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. In the main plan T u runs from the gate of 1604
// over the moat to the east-north-east, v along the front to the south-south-east. 0 is 77 m above the sea, the level of the court; the water
// lies 3.7 m lower.
const T=turned(14.5,27,70),{P,ring}=T,G=turned(...P(.3,0),65.1),Q=turned(...P(2.6,27.6),64),W=turned(-33.32,106.13,33)
const STONE='#e2d9c3',TRIM='#ece4d1',GREY='#c3baa7',OLD='#c2b7a1',BRICKS='#c0998a',SLATES='#5a616b',LEAD='#87929a',GRASS='#78885a',HEDGE='#4c6635',SAND='#cfbda0',WATER=-3.7,FOOT=-5
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-98,38],[-81,38],[-81,55],[-98,55]],[[-24,-8],[-2,-26],[14,-14],[20,14],[44,48],[62,86],[70,128],[56,136],[34,120],[36,96],[16,60],[2,24],[-20,10]],[[-62,78],[-46,72],[-30,84],[-6,108],[22,124],[10,144],[-14,142],[-40,128]]]
const MOAT=ring([[2,-34.5],[20,-34.5],[21.8,-6],[24,6],[24.6,66],[23.2,71],[22,86],[24,118],[24,123],[6,121],[3,116],[2.6,104],[5,73],[7,66],[6,50],[6,34],[7,28],[2,20],[0,0],[-1.2,-20]])
const DEEP=grow(MOAT,-1.2)
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** The four sides of a plan, as seen from outside; c gives the place along a side for its u or v. */
const sides=T=>({north:(v,a,b)=>Object.assign(T.F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(T.F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(T.F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(T.F(u,a,u,b),{c:v=>v-a})})
const bearing=f=>(Math.atan2(f.n[0],-f.n[1])*180/Math.PI+360)%360

// The picture from above shows the tents of a feast on the lawns: all green first, then the real ways.
const LAWN=ring([[-60,-32],[-20,-32],[-20,-50],[8,-50],[8,-36],[26,-52],[64,-52],[66,108],[30,130],[-14,108],[-34,96],[-62,56]])
const WAYS=[...[[[22,-2.6],[70,-2.6],[70,2.6],[22,2.6]],[[-13,-2.4],[-1,-2],[-1,2],[-13,2.4]],[[-13.5,-6],[-9.6,-6],[-9.4,20],[-7,27],[-7,31],[-13,31]],[[-13.5,-4],[-9.6,-4],[-11,-22],[-15,-30],[-20,-32],[-22,-30],[-16,-23]],[[-34,30],[-7,28],[-7,31.5],[-34,34]],[[23,67.6],[70,67.6],[70,71],[23,71]],
  [[-60,54],[-46,52],[-20,56],[-10,60],[-6,67],[4,68],[4,71],[-6,72],[-8,104],[-12,104],[-11,76],[-16,66],[-26,63],[-34,68],[-36,78],[-28,90],[-34,92],[-50,72],[-62,60]]].map(ring),W.ring([[-46,-9],[-28,-9],[-28,-4.2],[-46,-4.2]]),[P(2,-46),P(6,-37),P(21,-39),P(46,-47),P(46,-51),P(20,-43)]]
function lawns(data){const paved=data.around?.paved,xs=LAWN.map(q=>q[0]),zs=LAWN.map(q=>q[1]),e=SIDE/PAVED*.7;if(!paved)return;for(let z=Math.min(...zs);z<Math.max(...zs);z+=e)for(let x=Math.min(...xs);x<Math.max(...xs);x+=e)if(onPaving(paved,x,z)&&within(LAWN,x,z))paved[Math.floor((z/SIDE+.5)*PAVED)*PAVED+Math.floor((x/SIDE+.5)*PAVED)]=0;for(const w of WAYS)pave(data,w)}

function more(k,ground,p,data){lawns(data);k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m,o)}
  bethune(kit);small(kit);gallery(kit);coq(kit);ruined(kit);golden(kit);moat(kit)
})}

function tools(k,m,o){
  const {loose,block}=m,on=(f,c)=>f.c?f.c(c):c
  const win=(f,c,y,w=1.35,h=3.2,more={})=>o.cross(f,on(f,c),y,w,h,{n:w>1?2:1,cross:h>3?[.34,.67]:h>1.5?[.6]:[],rim:.2,post:.13,panes:h>3?6:3,deep:.3,...more})
  /** A window walled up with stone. */
  const blind=(f,c,y,w=1.2,h=3.6)=>{const u=on(f,c);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.1)-.1,u+s*(w/2+.1)+.1,y,y+h,.06);block(f,u-w/2-.2,u+w/2+.2,y+h,y+h+.22,.08);block(f,u-w/2-.2,u+w/2+.2,y-.2,y,.1)});return [[f.at(u),y,'rect',w,h,.18,'stone']]}
  const door=(f,c,y,w=1.1,h=2.3,kind='rect',back='door')=>{const u=on(f,c);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*(w/2+.12)-.12,u+s*(w/2+.12)+.12,y,y+h,.08);block(f,u-w/2-.24,u+w/2+.24,y+h,y+h+.26,.1)});return [[f.at(u),y,kind,w,h,.35,back]]}
  /** Bricks between two chains of light stones, long and short in turn; inlay: a slim light field in the middle. */
  const brick=(f,a,b,y0,y1,{inlay=0,teeth=true}={})=>{if(b-a<.25)return;loose(BRICKS,BRICK,()=>block(f,a,b,y0,y1,.04));loose(TRIM,PLAIN,()=>{if(teeth){const n=Math.max(1,Math.round((y1-y0)/.95)),e=(y1-y0)/n,t=Math.min(.22,(b-a)*.25);for(let i=0;i<n;i++){block(f,a-.02,a+t,y0+i*e,y0+(i+.5)*e,.055);block(f,b-t,b+.02,y0+i*e,y0+(i+.5)*e,.055)}}if(inlay){const c=(a+b)/2;block(f,c-inlay/2,c+inlay/2,y0+.45,y1-.6,.07);block(f,c-inlay/4,c+inlay/4,y0+.25,y1-.35,.07)}})}
  /** An oval hole in a wall, with its light frame. */
  const oval=(f,c,y,a=.36,b=.45,{rim=.2,back='#2b2a29',square=0}={})=>{const u=on(f,c),e=(p,q,d)=>k.polygon(Array.from({length:16},(_,i)=>o.spot(f,u+Math.cos(i/8*Math.PI)*p,d,y+Math.sin(i/8*Math.PI)*q)));loose(TRIM,PLAIN,()=>{if(square)block(f,u-a-square,u+a+square,y-b-square,y+b+square,.06);e(a+rim,b+rim,.075)});loose(back,PLAIN,()=>e(a,b,.09))}
  /** A small pointed gable over a window. */
  const cap=(f,c,y,w=1.9)=>loose(TRIM,PLAIN,()=>{const u=on(f,c),s=(a,b)=>o.spot(f,u+a,.12,y+b);block(f,u-w/2,u+w/2,y,y+.2,.24);k.polygon([[-w/2,.2],[w/2,.2],[0,w*.42]].map(([a,b])=>o.spot(f,u+a,.08,y+b)));for(const e of [-1,1])k.beam(s(e*w/2,.2),s(0,w*.44),.3,.14)})
  const dormer=(f,c,y,{out=.03,w=1.9,h=2.5,sill=.45,high=1.7,wide=1.05,deep=2,crest=1.5,...more}={})=>o.lucarne(...f.at(on(f,c),out),bearing(f),y,{w,h,rows:[[sill,high]],wide,crest,deep,fancy:false,cross:[.55],...more})
  /** A tall chimney of brick and stone. */
  const stack=(T,u,v,l,w,y0,y1,{foot=0,ink=BRICKS}={})=>{const [x,z]=T.P(u,v),g=frame(x,z,T.turn);k.using({ink,kind:BRICK},()=>k.box(g,l,w,y0,y1-.4));loose(TRIM,PLAIN,()=>{for(let y=y0+.8;y<y1-1.6;y+=1.15){k.box(g,l+.05,w+.05,y,y+.16);for(const s of [-1,1])for(const t of [-1,1]){const [a,b]=T.P(u+s*(l/2-.11),v+t*(w/2-.11));k.box(frame(a,b,T.turn),.27,.27,y+.16,y+.62)}}k.box(g,l+.2,w+.2,y1-.95,y1-.75);k.box(g,l+.35,w+.35,y1-.45,y1-.2);k.box(g,l+.1,w+.1,y1-.2,y1);if(foot)k.box(g,l+.3,w+.3,y0,foot)});loose('#2f2c2a',PLAIN,()=>k.box(g,l-.3,w-.3,y1-.05,y1+.03))}
  const spike=(x,y,z,h=1.6)=>loose('#4a525b',IRON,()=>{k.cone(x,z,.12,.05,y-.2,y+h*.4,6);k.cone(x,z,.07,.18,y+h*.35,y+h*.45,7);k.cone(x,z,.18,.03,y+h*.45,y+h*.6,7);k.cone(x,z,.04,.02,y+h*.6,y+h,6)})
  /** A wall with an arch that lets one look through. */
  const hollow=(f,c,half,y0,y1,r,spring,t=.8)=>{const h=[[-r,y0+.05],[r,y0+.05]];for(let i=0;i<=12;i++){const a=i/12*Math.PI;h.push([Math.cos(a)*r,spring+Math.sin(a)*r])}k.plate(f.frame(on(f,c),-t/2),[[-half,y0],[half,y0],[half,y1],[-half,y1]],[h],t)}
  /** A low wall along a line of places with a flat stone on it. */
  const kerb=(line,foot,y,{t=.6,ink=OLD,cap=true}={})=>{for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]);k.using({ink,kind:RUBBLE},()=>k.solid([f.at(-.02),f.at(f.long+.02),f.at(f.long+.02,-t),f.at(-.02,-t)],foot,y));if(cap)loose(GREY,PLAIN,()=>block(f,-.05,f.long+.05,y,y+.14,.08,-t-.08))}}
  /** A roof with one slope, or a part of one: a and b below at y, c above b and d above a at top. */
  const slope=(a,b,y,c,d,top,ink=SLATES)=>k.using({ink,kind:SLATE},()=>{o.up(at(a,y),at(b,y),at(c,top),at(d,top));const l=v=>[v[0],v[1]-.16,v[2]];k.polygon([at(a,y),at(b,y),l(at(b,y)),l(at(a,y))]);k.polygon([at(b,y),at(a,y),l(at(a,y)),l(at(b,y))])})
  const ivy=(line,y0,y1,t=.5)=>loose(HEDGE,LEAVES,()=>{for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),n=Math.max(1,Math.round(f.long/1.6)),e=f.long/n;for(let j=0;j<n;j++){const w=((i*3+j*7)%5)/5;k.solid([f.at(j*e,t*(.5+w*.5)),f.at((j+1)*e,t*(.6+w*.4)),f.at((j+1)*e,-1.2),f.at(j*e,-1.2)],y0+w*1.1,y1-w*.8)}}})
  return {win,blind,door,brick,oval,cap,dormer,stack,spike,hollow,kerb,slope,ivy}
}

/** Shared by both pavilions: strings and cornice. */
const belts=(o,f,Y,x={})=>o.lines(f,[[4.2,.16,.1],[5.15,.2,.14],[9.72,.18,.1],[Y-.36,.36,.3]],x)

function bethune({k,m,o,win,blind,door,brick,oval,cap,dormer,stack,spike}){
  const {loose,block}=m,Y=12,{north,south,east,west}=sides(T),X0=-16.3,X1=-8.4,X2=.6,X3=4.4,N=-44.2,M=-34,I=-32.7,S=-23.7
  k.using(story(['Béthune pavilion','Pavillon Béthune'],['Philippe de Béthune had this house of brick and tuffeau built after 1604. Its steep roofs, tall windows and light corner stones belong to the taste of the early 17th century.','Philippe de Béthune ließ dieses Haus aus Backstein und Tuffstein nach 1604 bauen. Steile Dächer, hohe Fenster und helle Eckquader entsprechen dem Geschmack des frühen 17. Jahrhunderts.']),()=>{
    const e=east(X3,M,S),s=south(S,X1,X3),w=west(X1,I,S),c=south(I,X0,X1),b=west(X0,N,I),n=north(N,X0,X2),r=east(X2,N,M),q=north(M,X2,X3)
    const O=[...win(e,-28.85,.6),...win(e,-28.85,5.45,1.35,4),...[-5.7,2.3].flatMap(u=>[...win(s,u,.6),...win(s,u,5.45,1.35,3.6)]),...[-31.5,-25.6].flatMap(v=>[...win(w,v,.6,1.25),...win(w,v,5.45,1.25,3.7)]),...door(w,-28.55,.1,1.2,2.5),[w.at(w.c(-28.55)),6.4,'round',.8,2,.35,'stone'],
      ...door(c,-13.6,.1,1.25,2.8,'rect','dark'),...win(c,-10,.6,1.3),...[-13.6,-10].flatMap(u=>win(c,u,5.45,1.3,3.7)),...[-41.2,-35.8].flatMap(v=>[...blind(b,v,5.45,1.2,3.4),...win(b,v,10.1,.8,1.1)]),
      ...[-14,-10.6,-7].flatMap(u=>[...win(n,u,.6,1.2,2.8),...win(n,u,5.45,1.2,3.4),...win(n,u,10.1,.8,1.1)]),...win(r,-35.5,10,.75,1.2),...win(r,-39.8,10,.75,1.2),...win(r,-35.5,5.45,.85,2.9),...win(r,-39.8,5.45,1.15,2.9)]
    k.solid(ring([[X0,N],[X2,N],[X2,M],[X3,M],[X3,S],[X1,S],[X1,I],[X0,I]]),FOOT,Y,{openings:O});loose(GREY,ASHLAR,()=>{block(e,0,e.long,FOOT,-.6,.22,-.1,.5);block(s,s.c(.3),s.long,FOOT,-.6,.22,-.1,.5);block(q,0,q.long,FOOT,-.6,.2)})
    for(const f of [e,s,w,c,b,n,r,q])belts(o,f,Y);loose(TRIM,PLAIN,()=>{for(const f of [w,c])block(f,0,f.long,-.3,.35,.1)})
    // The side to the moat.
    for(const [a,d] of [[.75,3.95],[6.35,9.55]]){brick(e,a,d,5.5,9.65,{inlay:.75});for(const [y,z] of [[9.95,10.65],[10.85,11.55]]){brick(e,a,d+(a<1?.2:0),y,z,{teeth:false});loose(TRIM,PLAIN,()=>block(e,(a+d)/2-.45,(a+d)/2+.45,(y+z)/2-.1,(y+z)/2+.1,.06))}brick(e,(a+d)/2-.4,(a+d)/2+.4,.7,3,{teeth:false});brick(e,(a+d)/2-.4,(a+d)/2+.4,4.5,4.95,{teeth:false})}
    oval(e,-28.85,10.65);dormer(e,-28.85,Y+.35,{out:-.35,w:2.1,h:2.9,high:1.9})
    // The side to the gallery, with windows that break through the eaves.
    for(const [a,d] of [[-7.8,-6.75],[-4.6,1.25],[3.3,3.85]]){const [x,z]=[s.c(a),s.c(d)];brick(s,x,z,5.5,9.65);brick(s,x,z,9.95,10.7,{teeth:false});brick(s,x,z,10.9,11.55,{teeth:false});if(a<0)brick(s,x,Math.min(z,s.c(-3.2)),.45,4.1)}
    for(const u of [-5.7,2.3]){cap(s,u,9.3);dormer(s,u,9.95,{w:1.9,h:3.6,sill:.35,high:2.7,wide:1.05})}
    // The two sides to the court.
    for(const [f,list] of [[w,[[-32.45,-32.3],[-30.7,-29.75],[-27.35,-26.4],[-24.8,-24.1]]],[c,[[-15.9,-14.6],[-12.6,-10.95],[-9.05,-8.7]]]])for(const [a,d] of list){brick(f,f.c(a),f.c(d),.45,4.1);brick(f,f.c(a),f.c(d),5.5,9.65);brick(f,f.c(a),f.c(d),10,11.5)}
    for(const v of [-31.5,-25.6])oval(w,v,10.65);for(const u of [-13.6,-10]){oval(c,u,10.65);dormer(c,u,Y+.05,{w:1.95,h:2.1,sill:.3,high:1.5,wide:1.1})}dormer(w,-28.55,9.95,{w:3,h:3.7,sill:.5,high:2.6,wide:1.1,crest:1.6});cap(c,-13.6,3.1,2)
    loose(TRIM,PLAIN,()=>{const u=w.c(-28.55);block(w,u-1.1,u-.75,.3,3.6,.2);block(w,u+.75,u+1.1,.3,3.6,.2);block(w,u-1.2,u+1.2,2.9,3.2,.3);m.arch(w,u,3.2,3.2,.85,.3,.22,10);block(w,u-1.15,u+1.15,5.35,5.6,.25);m.arch(w,u,5.6,8.05,.42,.2,.1,8);m.arch(w,u,5.35,5.3,.9,.2,.12,8)})
    for(const u of [-13.6,-7])dormer(n,u,Y+.05,{w:2,h:2.4});dormer(r,-39.8,Y+.05,{w:1.8,h:2.2,high:1.5,sill:.35})
    for(const [f,l] of [[e,[0,e.long]],[s,[0,s.long]],[w,[w.long]],[c,[0]],[b,[0,b.long]]])for(const u of l)m.quoins(f,u,.3,Y-.4,{w:.7,h:.5})
    const roof=(a,b,c,d,r,s,t)=>o.hip([P(...a),P(...b),P(...c),P(...d)],P(...r),P(...s),Y,t,{over:.45})
    roof([X2,I],[X0,I],[X0,N],[X2,N],[-3.9,-38.4],[-12,-38.4],21.7);roof([X3,M],[X3,S],[X1,S],[X1,M],[-2.3,-31.2],[-2.3,-28.3],21.9)
    // The ridge between the two roofs.
    k.using({ink:SLATES,kind:SLATE},()=>{for(const [x,s] of [[X1-.3,1],[X2+.3,-1]])o.up(at(P(x,-39),Y-.4),at(P(x,-29),Y-.4),at(P(-3.9,-29.5),21.7),at(P(-3.9,-39),21.7)),void s});loose(LEAD,PLAIN,()=>k.beam(at(P(-3.9,-38.4),21.75),at(P(-3,-29.6),21.8),.28,.22))
    stack(T,-2.4,-25,1.5,.95,13,23.4,{foot:14.4});stack(T,-15.3,-39.6,1,2,12,23.6,{foot:13.4});stack(T,-8.4,-40.5,1.7,1,16,23.4);stack(T,-.2,-37.6,1.05,2.1,11.6,24.4,{foot:14.6});stack(T,.9,-33.6,.9,1.5,12,22.6,{foot:14.4})
  })
  k.using(story(['Round tower','Rundturm'],['A round tower with a pointed roof stands at the corner towards the Cher.','Ein runder Turm mit spitzem Dach steht an der Ecke zum Cher.']),()=>{
    const [x,z]=P(.1,-45.6),R=4.15,b=T.bear(78),h=T.bear(330),f=side(x,z,R,b,1.7),g=side(x,z,R,h,1.7),O=[...o.cross(f,.85,.1,.95,2.5,{n:1,cross:[],rim:.18}),...o.cross(f,.85,3.1,.9,1.1,{n:1,cross:[],rim:.18,panes:2}),...o.cross(f,.85,5.5,1.05,2.8,{rim:.2}),...o.cross(f,.85,10,.95,1.15,{rim:.18,cross:[],panes:2}),...o.cross(g,.85,5.5,1.05,2.8,{rim:.2}),...o.cross(g,.85,.8,1.05,2,{rim:.2}),...o.cross(g,.85,10,.95,1.15,{rim:.18,cross:[],panes:2})]
    k.solid(drum(x,z,R,[[b,1.7],[h,1.7]],44),-3,Y,{openings:O});loose(TRIM,PLAIN,()=>{for(const [y,d] of [[4.2,.1],[5.15,.12],[9.72,.1],[Y-.35,.26]])k.cone(x,z,R+.03,R+d,y,y+.2,44)});o.bell(x,z,[[R+.5,Y-.2],[R-.35,13.3],[.06,20.6]],{n:44});spike(x,20.5,z,1.3)
    for(const a of [b,h]){const d=side(x,z,R-.25,a,1.7);dormer(d,.85,Y+.1,{out:0,w:1.7,h:2.2,high:1.5,sill:.35,wide:.95,deep:1.6})}stack(T,1.6,-48,1.05,1.05,11.8,22.8,{foot:14.2})
  })
}

function small({k,m,o,win,blind,door,brick,oval,cap,dormer,stack}){
  const {loose,block}=m,{north,south,east,west}=sides(Q),A=6.85,B=5.1,Y=12.4
  k.using(story(['Small pavilion','Kleiner Pavillon'],['The smaller pavilion at the other end of the gallery has the same brick and stone. Its foot stands in the moat.','Der kleinere Pavillon am anderen Ende der Galerie zeigt den gleichen Wechsel von Backstein und Stein. Sein Fuß steht im Wassergraben.']),()=>{
    const e=east(A,-B,B),n=north(-B,-A,A),s=south(B,-A,A),w=west(-A,-B,B)
    const O=[...win(e,0,.8,1.2,2.8,{back:'dark',panes:0}),...win(e,0,5.45,1.3,3.9,{back:'dark'}),...[3.2,-3.9].flatMap(u=>[...win(n,u,.7,1.25,3.1),...win(n,u,5.45,1.25,3.5)]),...win(s,3.4,.8,1.15,2.8,{back:'dark',panes:0}),...blind(s,3.4,5.45,1.15,3.9),...blind(s,-.5,5.45,1.05,3.9),...win(s,-4.6,.8,1.1,2.4),
      ...[-3.1,3.1].flatMap(v=>[...win(w,v,.7,1.3,3.1),...win(w,v,5.45,1.3,3.7)]),...door(w,0,.1,1.1,2.5),[w.at(w.c(0)),6.6,'round',.8,2,.35,'stone']]
    k.solid(Q.box(-A,-B,A,B),FOOT,Y,{openings:O});for(const f of [e,n,s])loose(GREY,ASHLAR,()=>{const a=f===n?0:f===s?f.c(3):0,b=f===n?n.c(1):f.long;block(f,a,b,FOOT,-.7,.25,-.1,.6)})
    for(const f of [e,n,s,w])belts(o,f,Y);for(const f of [e,n,s,w])for(const u of [0,f.long])m.quoins(f,u,.3,Y-.4,{w:.7,h:.5});loose(TRIM,PLAIN,()=>block(w,0,w.long,-.4,.4,.1))
    for(const [a,d] of [[.75,3.85],[6.35,9.45]]){brick(e,a,d,5.5,9.65,{inlay:.75});for(const [y,z] of [[9.95,10.75],[11,11.8]]){brick(e,a,d,y,z,{teeth:false});loose(TRIM,PLAIN,()=>block(e,(a+d)/2-.45,(a+d)/2+.45,(y+z)/2-.1,(y+z)/2+.1,.06))}brick(e,(a+d)/2-.4,(a+d)/2+.4,.8,3,{teeth:false})}oval(e,0,10.8);dormer(e,0,Y+.4,{out:-.35,w:2.1,h:2.9,high:1.9})
    for(const [a,d] of [[6.2,4.3],[2.15,-2.85],[-4.95,-6.2]]){const [x,z]=[n.c(a),n.c(d)];brick(n,x,z,5.5,9.65);brick(n,x,z,9.95,10.75,{teeth:false});brick(n,x,z,11,11.8,{teeth:false});if(a<0)brick(n,x,z,.45,4.1)}for(const u of [3.2,-3.9]){cap(n,u,9.2);dormer(n,u,10,{w:1.9,h:3.9,sill:.4,high:2.8})}
    loose('#b9a48f',RUBBLE,()=>{for(const [a,d] of [[-6.1,-1.3],[.3,2.6],[4.2,6.1]]){block(s,s.c(a),s.c(d),5.5,9.6,.03);block(s,s.c(a),s.c(d),10,10.8,.03)}});oval(s,3.4,10.8)
    for(const [a,d] of [[-4.45,-4.1],[-2.15,-1.35],[1.35,2.15],[4.1,4.45]]){for(const [y,z] of [[.5,4.1],[5.5,9.65],[10,11.8]])brick(w,w.c(a),w.c(d),y,z)}for(const v of [-3.1,3.1])oval(w,v,10.8)
    loose(TRIM,PLAIN,()=>{const u=w.c(0);for(const q of [-1,1])block(w,u+q*.95-.2,u+q*.95+.2,.3,3.3,.2);m.arch(w,u,3.1,3.1,.8,.3,.2,10);block(w,u-1.2,u+1.2,5.35,5.6,.25);m.arch(w,u,5.6,8.25,.42,.2,.1,8)});dormer(w,0,Y-.35,{w:3.4,h:1.3,sill:.2,high:.8,wide:.7,crest:1.7,deep:1.4})
    o.hip([Q.P(A,B),Q.P(-A,B),Q.P(-A,-B),Q.P(A,-B)],Q.P(2.2,0),Q.P(-1.9,0),Y,22.2,{over:.45});stack(Q,1.6,3.5,1.6,1,13,24.6,{foot:14.4})
  })
}

function gallery({k,m,o,brick,oval,hollow,kerb,door}){
  const {loose,block}=m,{north,south,east,west}=sides(G),I=-1.6,E=1.6,N0=-23.4,S0=22.4,H=4.1
  k.using(story(['Gallery','Galerie'],['A wall with a walk on top joins the two pavilions. To the court it opens in niches with arches, to the moat it looks through oval windows.','Eine Mauer mit einem Gang darauf verbindet die beiden Pavillons. Zum Hof öffnet sie sich in Bogennischen, zum Graben blickt sie durch ovale Fenster.']),()=>{
    for(const [a,b] of [[N0,-H],[H,S0]]){
      const [w,e,f]=[west(I,a,b),east(E,a,b),west(I-.45,a,b)].map(f=>({...f,c:undefined})),n=5,L=(b-a)/n;k.using({ink:OLD,kind:RUBBLE},()=>k.solid(G.box(I,a,E,b),FOOT,4.6,{out:.1}));k.solid(G.box(I-.45,a,E+.05,b),4.35,5)
      loose(BRICKS,BRICK,()=>block(w,0,w.long,0,4.36,.05))
      for(let i=0;i<n;i++){const u=(i+.5)*L,v=e.long-u
        hollow(f,u,L/2,-.3,4.36,1.32,2.62,.42);loose(TRIM,PLAIN,()=>{block(w,u-1.3,u+1.3,2.5,2.68,.1);k.polygon([...Array.from({length:9},(_,j)=>j/8*Math.PI)].map(q=>o.spot(w,u+Math.cos(q)*.85,.07,2.9+Math.sin(q)*.7)));m.arch(f,u,2.62,2.62,1.32,.3,.07,12);block(f,u-.16,u+.16,3.85,4.4,.14);block(w,u-1.3,u+1.3,0,.3,.12)});oval(w,u,1.4,.36,.6,{rim:.18})
        brick(f,i?u-L/2-.35:0,u-L/2+.35,3.6,4.2,{teeth:false});oval(e,v,1.55,.42,.6,{rim:.12,square:.32});if(i<n-1){loose(BRICKS,BRICK,()=>{const c=v-L/2;block(e,c-.42,c+.42,.8,2.6,.05);block(e,c-.28,c+.28,.6,2.8,.05)})}}
      o.lines(f,[[4.36,.2,.12],[4.8,.22,.24]]);o.lines(e,[[4.7,.3,.28]])
      // The parapet: light posts, every second field of brick.
      const p=east(E+.12,a,b),g=west(I-.4,a,b);loose(TRIM,PLAIN,()=>{block(p,0,p.long,5,5.18,.05,-.35);block(p,0,p.long,5.88,6.05,.1,-.4)});const c=Math.round(p.long/.62),d=p.long/c;for(let i=0;i<c;i++){loose(i%2?TRIM:BRICKS,i%2?PLAIN:BRICK,()=>block(p,(i+.5)*d-(i%2?.17:.2),(i+.5)*d+(i%2?.17:.2),5.15,5.9,.02,-.28))}loose('#4d4844',IRON,()=>{k.beam(o.spot(g,0,-.1,5.9),o.spot(g,g.long,-.1,5.9),.05);for(let u=.4;u<g.long;u+=1.9)k.beam(o.spot(g,u,-.1,5),o.spot(g,u,-.1,5.9),.05)})
    }
  })
  k.using(story(['Gate','Tor'],['The main gate over the moat: columns, a round gable and a bell in an iron cage. The arms in the gable were added in 1823.','Das Haupttor über dem Graben: Säulen, ein runder Giebel und eine Glocke im eisernen Käfig. Das Wappen im Giebel kam 1823 hinzu.']),()=>{
    const A=-2.3,B=2.1,w=west(A,-H,H),e=east(B,-H,H),u=w.c(0),v=e.c(0);for(const s of [-1,1])k.solid(s<0?G.box(A,-H,B,-1.5):G.box(A,1.5,B,H),FOOT,4.4,{openings:s>0?door(e,2.75,.25,1,2.2):[]});k.solid(G.box(A,-1.6,B,1.6),FOOT,.12,{top:[SAND,CLOTH]});k.solid(G.box(A,-H,B,H),4.3,6.1);for(const f of [w,e])hollow(f,0,1.6,-.4,4.35,1.2,2.7)
    for(const f of [w,e])o.lines(f,[[4.45,.2,.16],[5.75,.36,.34]]);for(const [f,c] of [[w,u],[e,v]]){loose(TRIM,PLAIN,()=>m.arch(f,c,.1,2.7,1.2,.28,.1,14));brick(f,.7,c-1.7,4.75,5.6,{teeth:false});brick(f,c+1.7,f.long-.7,4.75,5.6,{teeth:false})}
    for(const q of [-1.9,-3.7,1.9,3.7])loose(TRIM,PLAIN,()=>{const [x,z]=e.at(v+q,.28);k.column(x,z,.24,.3,4.35,{n:12});block(e,v+q-.34,v+q+.34,-.1,.35,.6);block(e,v+q-.32,v+q+.32,4.3,4.5,.58)});loose(TRIM,PLAIN,()=>block(e,0,e.long,4.45,4.7,.6));o.strips(w,[.35,u-1.75,u+1.75,w.long-.35],0,4.45,{w:.5,out:.12});for(const q of [-2.85,2.85])oval(w,q,5.18,.24,.24,{rim:.1})
    // The round gable with the arms.
    for(const f of [e,w]){const c=f===e?v:u,half=Array.from({length:15},(_,i)=>i/14*Math.PI).map(a=>[Math.cos(a)*1.75,6.1+Math.sin(a)*1.95]);k.plate(f.frame(c,-.35),half,[],.7);loose(TRIM,PLAIN,()=>{m.arch(f,c,6.1,6.1,1.55,.42,.22,12);k.polygon([[-.45,6.5],[.45,6.5],[.5,7.2],[0,7.55],[-.5,7.2]].map(([a,b])=>o.spot(f,c+a,.12,b)));block(f,c-.95,c-.6,6.4,6.9,.12);block(f,c+.6,c+.95,6.4,6.9,.12)})}
    m.balustrade(e,0,v-2,6.1,{h:.95,step:.36,every:9});m.balustrade(e,v+2,e.long,6.1,{h:.95,step:.36,every:9})
    loose('#3b3a3a',IRON,()=>{const c=G.P(-.2,0),q=[45,135,225,315].map(a=>[c[0]+Math.sin(a/57.3)*.95,c[1]-Math.cos(a/57.3)*.95]);q.forEach((a,i)=>{const b=q[(i+1)%4],t=[c[0]+(a[0]-c[0])*.25,10.6,c[1]+(a[1]-c[1])*.25];k.beam(at(a,6.1),at(a,9.7),.09);k.beam(at(a,9.7),t,.08);for(const y of [8.6,9.7])k.beam(at(a,y),at(b,y),.07)});k.cone(c[0],c[1],.42,.2,8.7,9.3,12);k.cone(c[0],c[1],.03,.03,9.3,11.3,5);const g=west(A+.1,-H,H);k.beam(o.spot(g,0,0,7),o.spot(g,g.long,0,7),.05);for(let i=0;i<=8;i++)k.beam(o.spot(g,i*g.long/8,0,6.1),o.spot(g,i*g.long/8,0,7),.05)})
  })
  k.using(story(['Bridge','Brücke'],['Three arches lead over the moat, which is 21 m wide.','Drei Bögen führen über den 21 m breiten Graben.']),()=>{
    const t=sides(T),a=2,b=23.2,V=2.6,mid=(a+b)/2,arch=[-5.2,0,5.2].map(c=>[[c-2.15,-4.9],[c+2.15,-4.9],...Array.from({length:11},(_,i)=>{const q=i/10*Math.PI;return [c+Math.cos(q)*2.15,-3.5+Math.sin(q)*2.05]})])
    k.using({ink:GREY,kind:RUBBLE},()=>{for(const f of [t.south(V,a,b),t.north(-V,a,b)])k.plate(f.frame(f.c(mid),-.3),[[-10.6,FOOT],[10.6,FOOT],[10.6,.2],[-10.6,.2]],arch,.6);k.solid(T.box(a,-V+.5,b,V-.5),-1.35,.2,{top:[SAND,CLOTH]});for(const c of [-2.6,2.6])k.solid(T.box(mid+c-.45,-V+.1,mid+c+.45,V-.1),FOOT,-1);for(const c of [-9.3,9.3])k.solid(T.box(mid+c-1.3,-V+.1,mid+c+1.3,V-.1),FOOT,-1)
      kerb([P(a+.3,-V),P(b,-V),P(b+3.4,-V-1.4)].reverse(),-2,1.15,{t:.5});kerb([P(a+.3,V),P(b,V),P(b+3.4,V+1.4)],-2,1.15,{t:.5})});for(const f of [t.south(V,a,b),t.north(-V,a,b)])loose(TRIM,PLAIN,()=>{block(f,0,f.long,-.15,.05,.12);for(const c of [-5.2,0,5.2])m.arch(f,f.long/2+c,-3.5,-3.5,2.1,.3,.04,12)})
  })
}

/** The gate of the servants with its two half round towers, and the house beside it. */
function coq({k,m,o,win,door,stack,spike,hollow,slope,kerb,dormer}){
  const {loose,block}=m,{north,south,east,west}=sides(T),A=4.6,B=9.5,N=66.8,S=72,Y=9.3
  k.using(story(['South gate','Südtor'],['A gate tower between two half round towers. Its bridge crosses the moat a second time.','Ein Torturm zwischen zwei halbrunden Türmen. Seine Brücke überquert den Graben ein zweites Mal.']),()=>{
    const e=east(B,N,S),w=west(A,N,S),c=69.4;k.solid(T.box(A,N,B,c-1.35),FOOT,4.4);k.solid(T.box(A,c+1.35,B,S),FOOT,4.4);k.solid(T.box(A,c-1.5,B,c+1.5),FOOT,.05,{top:[SAND,CLOTH]});k.solid(T.box(A,N,B,S),4.2,Y,{openings:[...win(e,c,5.7,1.2,2.4),...win(w,c,5.7,1.1,2.1)]});hollow(e,c,1.45,-.4,4.25,1.25,2.2);hollow(w,c,1.45,-.4,4.25,1.25,2.2)
    for(const f of [e,w]){loose(TRIM,PLAIN,()=>{m.arch(f,f.c(c),.05,2.2,1.25,.32,.1,14);block(f,f.c(c)-.2,f.c(c)+.2,3.3,4,.2)});for(const u of [0,f.long])m.quoins(f,u,.2,Y-.4,{w:.75,h:.5});o.lines(f,[[4.3,.2,.12],[Y-.35,.35,.28]])}for(const f of [north(N,A,B),south(S,A,B)])o.lines(f,[[Y-.35,.35,.28]])
    o.hip([P(B,N),P(B,S),P(A,S),P(A,N)],P(7.05,68.6),P(7.05,70.4),Y,13.9,{over:.4});stack(T,7.6,67.6,1.3,.8,10,15.6);dormer(w,c,Y+.9,{out:-.6,w:1.1,h:1,sill:.2,high:.7,wide:.6,deep:1,crest:.8})
    for(const [u,v,b] of [[7.4,65.2,40],[7.1,73.3,140]]){const [x,z]=P(u,v),R=2.65,h=T.bear(b),f=side(x,z,R,h,1);k.solid(drum(x,z,R,[[h,1]],32),FOOT,4.5,{openings:o.cross(f,.5,2.2,.55,1.2,{n:1,cross:[],rim:.14,panes:0,back:'dark'})});k.cone(x,z,R+.2,R+.05,FOOT,-1.2,32);loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.03,R+.12,-.3,0,32);k.cone(x,z,R+.05,R+.25,4.3,4.6,32)});o.bell(x,z,[[R+.28,4.55],[R+.05,5.5],[R*.82,6.7],[R*.5,7.8],[.05,8.5]],{n:32});if(v<69)loose('#2b2a29',PLAIN,()=>{const g=side(x,z,R+.1,T.bear(75),2.4);k.polygon([[0,-4],[2.4,-4],[2.4,-2.9],...Array.from({length:7},(_,i)=>{const a=i/6*Math.PI;return [1.2+Math.cos(a)*1.2,-2.9+Math.sin(a)*1]}),[0,-2.9]].map(([a,y])=>o.spot(g,a,.12,y)));for(const s of [0])void s})}
    // The bridge of planks.
    loose('#8d7a63',WOOD,()=>k.solid(T.box(9.4,68.3,24.2,70.5),-.25,.05));k.using({ink:GREY,kind:ASHLAR},()=>k.solid(T.box(15.8,68.2,17,70.6),FOOT,-.25));loose('#7c4a3d',IRON,()=>{for(const v of [68.4,70.4]){for(const y of [.55,1.05])k.beam(at(P(9.6,v),y),at(P(24,v),y),.07);for(let u=10;u<24.2;u+=1.55)k.beam(at(P(u,v),0),at(P(u,v),1.1),.07)}})
  })
  k.using({...story(['House by the south gate','Haus am Südtor'],['A low house leans against the wall above the moat.','Ein niedriges Haus lehnt sich an die Mauer über dem Graben.']),ink:OLD,kind:RUBBLE},()=>{
    const f=T.F(-3.4,72.3,-5.2,104.5),q=ring([[-3.4,72.3],[5.2,72.3],[3.2,104.5],[-5.2,104.5]]),O=[2.5,5.5,9,13,17,20.5,25,29].flatMap((u,i)=>i%3===1?door(f,u,-.3,1.05,2.1):o.cross(f,u,.8,1,1.2,{cross:[],panes:2,rim:.16}));k.solid(q,-2,4.1,{openings:O});const [a,b,c,d]=q;slope(f.at(-.3,.45),f.at(f.long+.3,.45),4.15,c,b,5.75,'#6d7a88');k.using({},()=>{for(const [x,y] of [[a,b],[d,c]]){k.polygon([at(x,4),at(y,4),at(y,5.65),at(x,4.1)]);k.polygon([at(x,4.1),at(y,5.65),at(y,4),at(x,4)])}})
    for(const [x,z] of [[-3.4,-1],[-1,1.6],[1.6,4.6]])k.solid(T.box(x,71.7,z,72.4),-1,5.7+(x+3.4)*.42)
  })
}

function ruined({k,m,o,r,ivy,oval}){
  const {loose,block}=m
  k.using({...story(['Ruined range','Ruine am Graben'],['Between the small pavilion and the south gate only the outer walls of a range are left. Part of the castle was destroyed in 1813.','Zwischen dem kleinen Pavillon und dem Südtor stehen von einem Trakt nur noch die Außenmauern. Ein Teil des Schlosses wurde 1813 zerstört.']),ink:OLD,kind:RUBBLE},()=>{
    const out=[[7.2,32.8],[7,42],[7.9,50],[7.3,58],[6.5,64]],back=[[5.4,64],[6.1,58],[6.7,50],[5.8,42],[6,32.8]],q=ring([...out,...back]).reverse(),h=v=>v<37?4.6:v<44?5.6:v<54?7:v<60?5.8:4.8,tops=[...out,...back].map(([u,v])=>[...P(u,v),h(v)])
    r.wall(q,tops,{rag:.9,step:1.3,foot:FOOT,seed:2,windows:[[37,.6,1.3,2.2],[42.4,.6,1.4,2.3],[48,.8,1.1,2],[54.6,.8,1.1,2]].map(([v,y,w,g])=>[...P(7.3,v),y,w,g,'segment'])})
    const [f,g]=[T.F(7,42,7.2,32.8),T.F(7.9,50,7,42)];loose(BRICKS,BRICK,()=>{for(const [a,u] of [[f,T.F(7,42,7.2,32.8).long-4.2],[g,7.55]])for(const s of [-1,1])block(a,u+s*.85-.13,u+s*.85+.13,.4,3,.06)});ivy(ring([[7.9,56],[8,50],[7.3,43]]),3.4,8);ivy(ring([[7.1,37.4],[7.2,33.4]]),3.4,5.2,.3)
    r.line(P(-5.6,38.6),P(-6.3,65),.75,4.2,{rag:1.1,foot:-1.2,seed:4,windows:[42,47,52,57].map(v=>[...P(-6,v),.6,1.1,2.1])});r.line(P(-5.6,38.4),P(5.8,38),.7,5.6,{rag:.9,foot:-1.2,seed:5});r.line(P(-7,65.2),P(5,66.3),.8,5,{rag:1.2,foot:-1.2,seed:6,windows:[[...P(-2,65.6),.1,1.2,2.4,'round']]})
  })
  k.using({...story(['Wall with niches','Mauer mit Nischen'],['Niches with statues once decorated this wall of the court. Behind it a vineyard grows today.','Nischen mit Statuen schmückten einst diese Mauer am Hof. Dahinter wächst heute ein Weingarten.']),ink:GREY,kind:RUBBLE},()=>{
    const f=face(P(-47.5,39.1),P(-4.8,33.4)),n=9,L=f.long/n;r.line(f.at(0,.4),f.at(f.long,.4),.75,4.1,{rag:.8,foot:-1.2,seed:8})
    // Seen from the lawn the face looks north.
    const s=face(P(-4.8,33.4),P(-47.5,39.1));for(let i=0;i<n;i++){const u=(i+.45)*L,h=i<6?5.2:4.6;k.using({ink:STONE,kind:ASHLAR},()=>{k.solid([s.at(u-1.25,.35),s.at(u+1.25,.35),s.at(u+1.25,-.7),s.at(u-1.25,-.7)],-1,h-.5,{openings:[[s.at(u,.35),1.1,'round',1.05,2.4,.55,'stone']]});if(i%2===0)k.plate(s.frame(u,-.15),Array.from({length:9},(_,j)=>j/8*Math.PI).map(a=>[Math.cos(a)*1.32,h-.5+Math.sin(a)*1.32]),[],.9)})
      const g=s.part(u-1.25,u+1.25,.35);loose(TRIM,PLAIN,()=>{for(const a of [.22,2.28])for(let y=.2;y<h-.9;y+=.62)block(g,a-.22,a+.22,y,y+.5,.09);block(g,-.1,2.6,h-.7,h-.45,.22);block(g,.6,1.9,.85,1.1,.15);m.arch(g,1.25,2.95,2.95,.53,.16,.06,8);if(i%2===0)m.arch(g,1.25,h-.5,h-.5,1.1,.25,.16,10)});loose(BRICKS,BRICK,()=>{if(i<n-1)block(s,u+1.45,u+L-1.45,.5,2.9,.05)})}
    r.line(P(-47.5,39.4),P(-57.5,51.5),.7,3.4,{rag:1,foot:-1.2,seed:9});r.line(P(-57.5,51.5),W.P(8.6,3.4),.7,2.2,{rag:.4,foot:-1.4,seed:10})
  })
  k.using({...story(['Tour du Coq','Tour du Coq'],['The round tower at the southern corner dates from the 13th century. The castle once had nine towers joined by walls.','Der runde Turm an der Südecke stammt aus dem 13. Jahrhundert. Die Burg hatte einst neun Türme, verbunden durch Mauern.']),ink:OLD,kind:RUBBLE},()=>{
    const [x,z]=P(2.8,118.2);r.wall(round(x,z,4.2,28),8.2,{rag:.9,step:1,inner:[round(x,z,3.1,24)],foot:FOOT,seed:12,windows:[[20,.8],[80,3.6],[150,1.5]].map(([a,y])=>{const f=side(x,z,4.2,T.bear(a),1);return [...f.at(.5),y,.45,1.2]})})
    r.line(P(4.9,72.5),P(2.7,114.6),1.2,5.9,{rag:.35,foot:FOOT,seed:13});r.line(P(-1,116),P(-13,107),.9,3.2,{rag:.8,foot:-2,seed:14});r.line(P(-13,107),P(-37.5,92.5),.9,3.4,{rag:1,foot:-2,seed:15})
    const e=T.F(6.4,121,24.6,124.6);k.plate(e.frame(e.long/2,-.5),[[-e.long/2,FOOT],[e.long/2,FOOT],[e.long/2,1.2],[-e.long/2,2]],[[[-3.4,-4.9],[.2,-4.9],...Array.from({length:11},(_,i)=>{const a=i/10*Math.PI;return [-1.6+Math.cos(a)*1.8,-3.1+Math.sin(a)*1.8]})]],1)
  })
}

/** The western side: a gate between two towers and the long wing. */
function golden({k,m,o,r,kerb,win,blind,door,brick,dormer,stack,spike,hollow}){
  const {loose,block}=m,{north,south,east,west}=sides(W),w0=W.P,GR='#cfc6b2'
  k.using({...story(['Golden pavilions','Goldene Pavillons'],['Two great round towers guard the western gate. The rooms above it are called the golden pavilions; they keep painted decoration of the 17th century.','Zwei mächtige Rundtürme schützen das Westtor. Die Räume darüber heißen goldene Pavillons; in ihnen ist bemalter Schmuck des 17. Jahrhunderts erhalten.']),ink:GR,kind:RUBBLE},()=>{
    const A=-1.2,B=2.9,N=-22.3,S=3.4,c=-5.6,Y=9.5,w=west(A,N,S),e=east(B,N,S),n=north(N,A,B),s=south(S,A,B),hi=[...win(e,-19.5,6.2,1.1,1.9),...win(e,-15.5,6.2,1.1,1.9),...win(e,-10.6,6.2,1.1,1.9),...win(e,-1,6.2,1.1,1.9),...win(e,c,5.6,1.2,2.2),...win(w,-18,6.4,.5,1,{panes:0})]
    k.solid(W.box(A,N,B,c-1.7),-3.5,4.8,{openings:[...win(e,-19.5,1.2,1.1,1.8),...door(e,-15.5,-.2,1.1,2.3),...win(e,-10.6,1.2,1.1,1.8)]});k.solid(W.box(A,c+1.7,B,S),-3.5,4.8,{openings:door(e,-1,-.2,1.1,2.3)});k.solid(W.box(A,N,B,S),4.6,Y,{openings:hi});k.solid(W.box(A,c-1.8,B,c+1.8),-3.5,-.25,{top:[SAND,CLOTH]})
    k.using({ink:STONE,kind:ASHLAR},()=>{hollow(w,c,1.8,-.6,4.65,1.15,2.05);hollow(e,c,1.8,-.6,4.65,1.25,2.3)});loose(TRIM,PLAIN,()=>{for(const f of [w,e]){m.arch(f,f.c(c),-.25,2.1,1.2,.3,.1,14);m.arch(f,f.c(c),3.6,3.6,.95,.22,.12,10);block(f,f.c(c)-1.25,f.c(c)+1.25,3.4,3.6,.15)}});for(const f of [w,e,n,s])o.lines(f,[[Y-.35,.35,.28]]);o.lines(w,[[6.1,.2,.1]]);o.lines(e,[[5.1,.2,.1]]);for(const u of [0,e.long])m.quoins(e,u,-.2,Y-.4,{w:.7,h:.5})
    // The way over the ditch between low walls.
    k.solid(W.box(-30,-9.4,-1.2,-3.9),-5,-.72,{top:[SAND,CLOTH]});for(const [a,b] of [[-9.4,-9.4],[-3.9,-3.9]])kerb(a<-5?[w0(-30,a),w0(-6.2,b-.3)]:[w0(-6.2,b+.3),w0(-30,a)],-5,.15,{t:.45})
    // The box on corbels above the gate.
    const g=west(A-1,c-1.25,c+1.25);k.using({ink:STONE,kind:ASHLAR},()=>k.solid(W.box(A-1,c-1.25,A+.2,c+1.25),5.5,Y,{openings:blind(g,c,7,1.1,1.7)}));loose(TRIM,PLAIN,()=>{for(const q of [.25,.95,1.55,2.25])for(let i=0;i<3;i++)block(g,q-.15,q+.15,5.5-.32*(i+1),5.5-.32*i,-.05-i*.3,-1.1);o.lines(g,[[5.5,.18,.08],[Y-.35,.35,.22]])})
    o.hip([w0(B,N),w0(B,S),w0(A,S),w0(A,N)],w0(.85,-20),w0(.85,1.6),Y,13.4,{over:.4})
    for(const [u,v,R] of [[-1.2,-10.7,3.35],[-2,-.7,3.45]]){const [x,z]=w0(u,v),b=W.bear(268),f=side(x,z,R,b,1.8),lo=side(x,z,R,W.bear(v<-5?300:235),.8);k.solid(drum(x,z,R,[[b,1.8],[W.bear(v<-5?300:235),.8]],44),-3.5,Y,{openings:[...o.cross(f,.9,6.75,1.1,1.75,{rim:.26}),[lo.at(.4),2.6,'rect',.25,.9,.4,'dark']]});k.cone(x,z,R+.55,R+.02,-3.5,1.6,40,{over:false});loose(TRIM,PLAIN,()=>{k.cone(x,z,R+.02,R+.14,6.1,6.32,44);k.cone(x,z,R+.05,R+.32,Y-.35,Y,44)})
      o.bell(x,z,[[R+.5,Y-.1],[R-.2,10.6],[.75,15]],{n:40});loose(LEAD,PLAIN,()=>k.cone(x,z,.8,.6,14.9,15.15,16));spike(x,15.1,z,1.1);dormer(side(x,z,R-.35,b,1.9),.95,Y+.35,{out:0,w:1.8,h:2.3,sill:.35,high:1.6,wide:1.05,crest:1,deep:1.6})}
    for(const v of [-18,-13,-1])dormer(e,v,Y,{w:1.5,h:1.9,sill:.3,high:1.3,wide:.85,deep:1.3,crest:1.1});stack(W,1.6,2.4,1,1.5,10,16)
    k.solid(W.box(-.6,-25.8,2.6,N+.1),-3.5,5.6,{openings:[]});o.hip([w0(2.6,-25.8),w0(2.6,N),w0(-.6,N),w0(-.6,-25.8)],w0(1,-24.6),w0(1,N),5.6,8,{gables:[0,1]});k.solid(W.box(2.7,.4,6.4,4.7),-2,7.4);o.hip([w0(6.4,4.7),w0(2.7,4.7),w0(2.7,.4),w0(6.4,.4)],w0(4.8,2.5),w0(4.2,2.5),7.4,8.8,{over:.2})
  })
  k.using({...story(['Long wing','Langer Flügel'],['The long wing continues the gate to the south. Its outer side is the old curtain wall with a storey of windows on top.','Der lange Flügel setzt das Tor nach Süden fort. Seine Außenseite ist die alte Ringmauer mit einem Fenstergeschoss darauf.']),ink:GR,kind:RUBBLE},()=>{
    const q=[[-2.4,4.5],[8.3,4.5],[6.8,25],[8.1,46.3],[-2.9,50],[-3.9,25]].map(c=>w0(...c)),Y=8.1,TOP=13.5,e1=face(q[2],q[1]),e2=face(q[3],q[2]),o1=face(q[0],q[5]),o2=face(q[5],q[4]),D=u=>[e1.long-u,e1]
    const O=[...[3,7.5,16].flatMap(u=>o.cross(e1,D(u)[0],1,1.1,1.6,{rim:.2,cross:[.6],panes:2})),...[5.2,11.5].flatMap(u=>door(e1,D(u)[0],-.3,1.1,2.3)),...[...door(e2,e2.long-2.6,-.3,2.6,3.1,'round')],...[7,10.5,17.5].flatMap(u=>o.cross(e2,e2.long-u,1,1.1,1.6,{rim:.2,cross:[.6],panes:2})),...door(e2,e2.long-14,-.3,1.1,2.3),...[e1,e2].flatMap(f=>[.22,.5,.78].flatMap(t=>o.cross(f,f.long*t,4.8,.9,1.2,{rim:.18,cross:[],panes:2})))]
    k.solid(q,-3.5,Y,{openings:O});loose(TRIM,PLAIN,()=>m.arch(e2,e2.long-2.6,-.3,1.5,1.35,.3,.1,12));for(const f of [e1,e2])o.lines(f,[[4,.18,.08],[Y-.3,.3,.24]]);for(const f of [o1,o2]){o.lines(f,[[5.55,.22,.14],[Y-.3,.3,.08]]);loose(TRIM,ASHLAR,()=>block(f,0,f.long,5.75,Y-.3,.02));loose(GR,RUBBLE,()=>block(f,0,f.long,-3.5,-.6,.1,-.1,.5));const n=7,L=f.long/n;for(let i=0;i<n;i++){dormer(f,(i+.5)*L,5.8,{out:.36,w:1.35,h:2.75,sill:.45,high:1.75,wide:.85,deep:1.6,crest:1.1});const a=i*L-.55,b=i*L+.55;if(i&&i%2===0)brick(f,a,b,6,7.6,{teeth:false})}}
    for(const f of [e1,e2])for(const t of [.1,.28,.5,.72,.9])dormer(f,f.long*t,Y-.45,{w:1.45,h:2.1,sill:.55,high:1.2,wide:.85,deep:1.5,crest:1})
    const g=.4,E=[w0(-2.52,4.2),w0(8.7,4.2),w0(7.2,25),w0(8.55,46.4),w0(-3.05,50.2),w0(-4.02,25)],R=[w0(3,4.2),w0(1.4,25),w0(2.6,48.25)];k.using({ink:SLATES,kind:SLATE},()=>{const y=Y-g;for(const [a,b,c,d] of [[E[0],E[5],R[1],R[0]],[E[5],E[4],R[2],R[1]],[E[1],E[2],R[1],R[0]],[E[2],E[3],R[2],R[1]]])o.up(at(a,y),at(b,y),at(c,TOP),at(d,TOP));k.lid(E,y,[],true)});loose(LEAD,PLAIN,()=>{k.beam(at(R[0],TOP+.05),at(R[1],TOP+.05),.26,.2);k.beam(at(R[1],TOP+.05),at(R[2],TOP+.05),.26,.2)})
    for(const [a,b,c] of [[q[0],q[1],w0(3,4.5)],[q[3],q[4],w0(2.6,48.05)]]){const l=[at(a,Y-.2),at(b,Y-.2),at(c,TOP-.25)];k.polygon(l);k.polygon([...l].reverse())}
    stack(W,1.4,24.8,1.9,.9,12,16);stack(W,1.9,33.2,1.2,1.2,12,15.6);stack(W,2.5,45.6,1.2,1.4,12,15.6);stack(W,-2.7,15.6,1,.9,8,13.8)
    const [x,z]=w0(-4.8,46.6);r.wall(round(x,z,2.4,18),6.4,{rag:.9,step:1,foot:-3.5,seed:21})
  })
}

function moat({k,m,o,kerb}){
  const {loose}=m
  k.using({...story(['Moat','Wassergraben'],['Low walls line the moat in front of the castle.','Niedrige Mauern säumen den Wassergraben vor dem Schloss.']),ink:OLD,kind:RUBBLE},()=>{
    const bank=[[21.8,-6],[24,6],[24.6,66],[23.2,71],[22,86],[24,118],[24,125]],top=(a,b)=>{const p=a.map(c=>P(...c));kerb([...p].reverse(),FOOT,b,{t:1})}
    top([[20,-34.5],[21.8,-6],[22,-3.2]],.5);top([[23.8,3.2],[24,6],[24.6,67.6]],.5);top(bank.slice(3),.4);kerb([P(19.8,-35),P(4,-35)].reverse(),FOOT,.85,{t:.8});kerb([P(4,-35.2),P(4,-34.2)],FOOT,.85)
    loose(GRASS,CLOTH,()=>{const lawn=(x,z)=>-.42+.35*Math.max(0,Math.min(1,(z+6)/60)),g=[[20,-34.5],[21.8,-6],[24,6],[24.6,66],[23.2,71],[22,86],[24,118]];for(let i=0;i<g.length-1;i++){const [a,b]=[g[i],g[i+1]];if(i===1){k.lid(ring([[a[0]+.6,a[1]],[a[0]+4,a[1]],[a[0]+4.4,-3],[a[0]+1,-3]]),lawn);k.lid(ring([[23.6+.6,3],[27.6,3],[28,6],[24.6,6]]),lawn);continue}k.lid(ring([[a[0]+.6,a[1]],[a[0]+4,a[1]],[b[0]+4,b[1]],[b[0]+.6,b[1]]]),lawn)}})
    // The terrace towards the river.
    kerb(ring([[7.4,-45.5],[8.4,-50],[6.4,-57.3],[-6,-55.4],[-7.6,-52.6],[-21,-51]]),-5.5,.75,{t:.8});kerb([[50,-47],[33,-36.5],[20,-26.5],[7.5,-18.5]],-5.5,.45,{t:.8})
  })
  // Clipped bushes before the gallery and two old sculptures by the drive.
  loose(HEDGE,LEAVES,()=>{for(const s of [-1,1])for(let i=0;i<5;i++){const [x,z]=G.P(-5.4,s*(6.3+i*3.8));k.cone(x,z,.75,1.1,-.2,.6,12);k.cone(x,z,1.1,.85,.6,1.2,12);k.cone(x,z,.85,.2,1.2,1.6,12)}})
  k.using({ink:GREY,kind:RUBBLE},()=>{for(const v of [-6.5,6.5]){const [x,z]=P(57,v),g=frame(x,z,T.turn);k.box(g,2.2,1.4,-.3,1.3);k.box(g,1.7,1,1.3,2.1);k.cone(x,z,.6,.3,2.1,2.9,8)}})
  k.water(MOAT,WATER)
}

export const castle=surveyed({
  id:'sellescher',name:['Château de Selles-sur-Cher','Schloss Selles-sur-Cher'],place:['Selles-sur-Cher, France','Selles-sur-Cher, Frankreich'],spot:[1.5494,47.275],zero:77,survey:190,office:'fr',park:150,reach:170,themes:[['6',['Baroque','Barock']]],
  clear:clearOf([...BARE,grow(MOAT,4)]),
  land:(x,z,y)=>within(DEEP,x,z)?FOOT:y,
  woods:[250,.03],look:{loose:true,wall:['#d9d0ba',6],trim:'#ddd2bd',eaves:()=>0,windows:{wide:1,high:1.5,every:9,story:3.4},parts:[]},
  more,
  about:['The ground, trees and town houses come from the laser survey of the French mapping agency, and so do the places, eaves and ridges of the castle, to about half a metre. Fronts, windows, dormers, chimneys and roofs are drawn by hand after photographs. The front of the Béthune pavilion to the river and parts of the court side of the western wing are estimated, and so are the low ruins under trees between the western wing and the Tour du Coq. The aerial picture showed tents on the lawns; they are left out and the ways are drawn after other photographs. Carvings are simplified. The inside is not shown.','Gelände, Bäume und Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage, Traufen und Firste des Schlosses, auf etwa einen halben Meter genau. Fronten, Fenster, Gauben, Schornsteine und Dächer sind von Hand nach Fotografien gezeichnet. Geschätzt sind die Flussseite des Pavillons Béthune, Teile der Hofseite des Westflügels und die niedrigen Mauerreste unter Bäumen zwischen dem Westflügel und der Tour du Coq. Das Luftbild zeigte Zelte auf den Rasenflächen; sie sind weggelassen, die Wege sind nach anderen Fotografien gezeichnet. Der Bauschmuck ist vereinfacht. Das Innere ist nicht dargestellt.'],
  stages:[[2026,['Today','Heute'],['The pavilions of the 17th century between the medieval walls and towers.','Die Pavillons des 17. Jahrhunderts zwischen den mittelalterlichen Mauern und Türmen.']]],
  mini:{view:[[16,4,36],70,26,170],foot:-4},home:[[16,4,24],78,9,84],
  sights:[[['Main gate','Haupttor'],[15,4,27],74,5,34],[['Béthune pavilion','Pavillon Béthune'],[2,8,0],40,4,52],[['Court','Hof'],[4,6,8],221,4,34],[['South gate and moat','Südtor und Graben'],[42,4,84],20,6,42],[['Golden pavilions','Goldene Pavillons'],[-32,5,106],222,5,44],[['From above','Von oben'],[14,0,54],110,44,165]],
  story:[['A first keep stood here on the Cher in 935. Robert de Courtenay rebuilt the castle in 1212. Nine towers joined by walls protected it; the Tour du Coq at the southern corner and the two towers of the western gate still stand.','Ein erster Wehrturm stand hier am Cher im Jahr 935. Robert de Courtenay baute die Burg 1212 neu. Neun Türme, verbunden durch Mauern, schützten sie; die Tour du Coq an der Südecke und die beiden Türme des Westtors stehen noch.'],
    ['In 1604 Philippe de Béthune took over the castle. Jacques II Androuet du Cerceau designed the new pavilion of brick and light tuffeau stone with the gate and the gallery over the moat. Part of the castle was destroyed in 1813, and a restoration followed from 1880. The castle has had new owners since 2012.','1604 übernahm Philippe de Béthune das Schloss. Jacques II. Androuet du Cerceau entwarf den neuen Pavillon aus Backstein und hellem Tuffstein mit dem Tor und der Galerie über dem Graben. 1813 wurde ein Teil des Schlosses zerstört, ab 1880 folgte eine Restaurierung. Seit 2012 hat das Schloss neue Eigentümer.']],
  sources:[['Château de Selles-sur-Cher: history','https://www.chateau-selles-sur-cher.com/en'],['Château de Selles-sur-Cher: Pavillon Béthune','https://www.chateau-selles-sur-cher.com/en/?p=17111'],['Château de Selles-sur-Cher: medieval architecture (French)','https://www.chateau-selles-sur-cher.com/larchitecture-medievale/'],['Château de Selles-sur-Cher: golden pavilions (French)','https://www.chateau-selles-sur-cher.com/decouvrir-le-chateau/pavillons-dores']]
})
