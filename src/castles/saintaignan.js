import {pave,surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ruins} from './ruin.js'
import {ASHLAR,BRICK,CLOTH,frame,GLASS,grow,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on an aerial picture and on heights measured by laser. In the main plan u runs along the wing above the
// Cher to the east-south-east, v over the court to the south-south-west. 0 is 99 m above the sea; the court lies about there.
const D=turned(35,5,114),{P,box,ring}=D
const STONE='#e3dac2',TRIM='#ece4d1',OLD='#cfc5ae',DARK='#aaa391',SLATES='#5e646c',LEAD='#87929a',BRICKS='#bda091',CHEQUER='#cba898',GRASS='#78885a',HEDGE='#4c6635',SAND='#cfbda0'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-66,4],[-50,-40],[-42,-58],[-26,-58],[30,-30],[72,2],[78,22],[70,36],[48,52],[20,52],[4,52],[-14,46],[-40,36],[-64,30]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** The four sides of a plan T, as seen from outside; c gives the place along a side for its u or v. */
const sides=T=>({north:(v,a,b)=>Object.assign(T.F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(T.F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(T.F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(T.F(u,a,u,b),{c:v=>v-a})})
const {north,south,east,west}=sides(D)
// The line of the great stair, [u, v, height, width], from the gate down to the town.
const STEPS=[[-6.5,37.7,-.85,4],[-2,38,-2,4],[3,39.4,-3.6,3.9],[8,41,-5.2,3.9],[12.5,41.3,-6.6,3.9],[17,40.5,-8.1,3.9],[22,38.7,-9.8,3.9],[27.5,36.1,-11,4]]
const stairs=grow([...STEPS.map(([u,v,,w])=>P(u,v-w/2)),...[...STEPS].reverse().map(([u,v,,w])=>P(u,v+w/2))],.3)

// The court is all gravel; the picture from above has shadows on it.
const YARD=[P(-31.6,29.6),P(5.4,29.4),P(5.8,2.6),P(-24,-1.2),P(-35.6,-1),[2,-15.2],[-23,-31.6],[-24,-40],[-20,-45],[-30,-48],[-35,-42],[-31,-33],[-40.4,-14],[-34.8,-9],[-36,7.6],[-18,12],[-13.6,19],[-19,26],[-37.4,20.6],[-37.4,31],[-24,37]]
function more(k,ground,p,data){pave(data,YARD);k.using({ink:STONE,kind:ASHLAR},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),kit={k,m,o,p,ground,r:ruins(k,ground),...tools(k,m,o)}
  river(kit);tower(kit);court(kit);chapel(kit);stables(kit);hagard(kit);terraces(kit)
})}

function tools(k,m,o){
  const {loose,block}=m
  const win=(f,c,y,w=1.35,h=2,more={})=>o.cross(f,f.c?f.c(c):c,y,w,h,{n:w>1?2:1,cross:h>1.5?[.6]:[],rim:.18,post:.14,panes:3,deep:.3,...more})
  /** A plain window with shutters folded back. */
  const shut=(f,c,y,w=1,h=1.8,ink='#c9cbc8')=>{const u=f.c?f.c(c):c,q=o.cross(f,u,y,w,h,{n:2,post:.07,cross:[.66],rim:.12,panes:0,deep:.22});loose(ink,WOOD,()=>{for(const s of [-1,1])block(f,u+s*(w*.78)-w*.24,u+s*(w*.78)+w*.24,y,y+h,.08)});return q}
  const door=(f,c,y,w=1.1,h=2.3,kind='segment',back='door')=>{const u=f.c?f.c(c):c;loose(TRIM,PLAIN,()=>m.arch(f,u,y,y+h-w/2,w/2+.04,.2,.08,10));return [[f.at(u),y,kind,w,h,.35,back]]}
  /** A chimney of brick and stone. */
  const stack=(T,u,v,l,w,y0,y1,ink=BRICKS)=>{const [x,z]=T.P(u,v),g=frame(x,z,T.turn);k.using({ink,kind:ink===BRICKS?BRICK:ASHLAR},()=>k.box(g,l,w,y0,y1-.2));loose(ink===BRICKS?'#c9a596':TRIM,PLAIN,()=>{k.box(g,l+.16,w+.16,y1-1.1,y1-.95);k.box(g,l+.24,w+.24,y1-.3,y1)});loose('#2f2c2a',PLAIN,()=>k.box(g,l-.35,w-.35,y1-.05,y1+.03));loose('#a5684f',PLAIN,()=>{const n=Math.max(1,Math.round(l/.7));for(let i=0;i<n;i++){const [a,b]=T.P(u+(T.flat?0:(i-(n-1)/2)*l/n),v);k.cone(a,b,.16,.13,y1,y1+.5,8)}})}
  const spike=(x,y,z,h=1.6)=>loose('#4a525b',IRON,()=>{k.cone(x,z,.12,.05,y-.2,y+h*.4,6);k.cone(x,z,.07,.18,y+h*.35,y+h*.45,7);k.cone(x,z,.18,.03,y+h*.45,y+h*.6,7);k.cone(x,z,.04,.02,y+h*.6,y+h,6)})
  /** Fields of a front between small pilasters, on two floors. */
  const bays=(f,us,list,w=.34)=>{for(const [a,b] of list)o.strips(f,us.map(u=>f.c?f.c(u):u),a,b,{w,out:.1})}
  /** A gentle or steep roof on one side: from a to b at y, up to c and d at top. */
  const slope=(a,b,y,c,d,top,ink=SLATES,kind=SLATE)=>k.using({ink,kind},()=>{o.up(at(a,y),at(b,y),at(d,top),at(c,top));const l=v=>[v[0],v[1]-.18,v[2]];k.polygon([at(a,y),at(b,y),l(at(b,y)),l(at(a,y))]);k.polygon([at(b,y),at(a,y),l(at(a,y)),l(at(b,y))])})
  /** A wall along a line of places, its foot below, its top at `y` and a flat stone on it. */
  const kerb=(line,foot,y,{t=.6,ink=OLD,kind=ASHLAR,cap=true,out=0}={})=>{for(let i=0;i<line.length-1;i++){const f=face(line[i],line[i+1]),a=f.at(-.02),b=f.at(f.long+.02),c=f.at(f.long+.02,-t),d=f.at(-.02,-t);k.using({ink,kind},()=>k.solid([a,b,c,d],foot,y,{out}));if(cap)loose(TRIM,PLAIN,()=>block(f,-.05,f.long+.05,y,y+.16,.08,-t-.08))}}
  return {win,shut,door,stack,spike,bays,slope,kerb}
}

/** The wing above the river, with its pavilion on the terrace. */
function river({k,m,o,win,shut,door,stack,spike,bays}){
  const {loose,block}=m
  k.using(story(['Wing above the Cher','Flügel über dem Cher'],['Claude I de Beauvilliers built the wing that looks down on the river. Pilasters divide its fronts and richly carved dormers stand before the roof.','Claude I. de Beauvilliers baute den Flügel, der auf den Fluss hinabblickt. Pilaster gliedern seine Fronten, und reich verzierte Gauben stehen vor dem Dach.']),()=>{
    const W=-24.6,E=-5,N=-12.6,S=-1.5,Y=8.35,s=south(S,W,E),n=north(N,W,5),bear=D.bear(180),up=D.bear(0)
    const O=[...[-18,-11.6,-8.2].flatMap(u=>[...win(s,u,1.1,1.55,2.35),...win(s,u,5.35,1.4,2.1)]),...door(s,-22.6,-.1,1.1,2.4,'round','dark'),...door(s,-20.9,-.1,1.1,2.4,'round','dark')]
    const Q=[-17.5,-12.2,-7.6,-2.4,2.1].flatMap(u=>[...win(n,u,1,1.2,2),...win(n,u,5,1.2,2)])
    k.solid(box(W,N,E,S),-8.6,Y,{openings:[...O,...Q.filter(q=>q[0][0]<P(-5.6,N)[0])]});k.solid(box(-5.02,N,5,-6),-9,Y,{openings:Q.filter(q=>q[0][0]>P(-5.4,N)[0])})
    o.lines(s,[[-.6,.95,.16],[3.95,.22,.14],[4.75,.25,.16],[Y-.42,.42,.28]]);o.lines(n,[[.2,.25,.14],[4.2,.25,.16],[Y-.42,.42,.28]]);bays(s,[-19.3,-16.6,-14.9,-13,-10.4,-9.4,-6.9],[[.4,3.9],[5,Y-.45]]);bays(n,[-19.5,-15,-10,-5,0,4.6],[[.5,4.2],[4.5,Y-.45]])
    o.hip([P(5,S),P(W+1,S),P(W+1,N),P(5,N)],P(5,-7),P(W+1,-7),Y,13.8,{over:.4,gables:[1,1]})
    for(const u of [-18,-8.2])o.lucarne(...P(u,S+.03),bear,Y,{w:2.45,h:2.6,rows:[[.55,1.75]],wide:1.35,crest:2.6,deep:2.2});for(const u of [-17.5,-12.2,-7.6,-2.4,2.1])o.lucarne(...P(u,N-.03),up,Y,{w:2.2,h:2.6,rows:[[.55,1.75]],wide:1.2,crest:2.4,deep:2})
    stack(D,-16.2,-8.2,1.7,1,12,17.6);stack(D,.3,-8,1.7,1,12,17);stack(D,-10.5,-6.4,1.2,1,13,17)
  })
  k.using(story(['Pavilion on the terrace','Pavillon an der Terrasse'],['The end of the wing opens to the terrace through three tall doors between pilasters and niches. A balustrade runs along the foot of its steep roof.','Das Ende des Flügels öffnet sich mit drei hohen Türen zwischen Pilastern und Nischen zur Terrasse. Am Fuß des steilen Dachs läuft eine Balustrade.']),()=>{
    const T=turned(...P(-28.9,-7.7),127.5),q=sides(T),A=4.95,B=7.85,Y=9.7,w=q.west(-A,-B,B),s=q.south(B,-A,A),n=q.north(-B,-A,A),e=q.east(A,-B,B),O=[...[-2.4,1.9].flatMap(u=>[...win(s,u,.95,1.5,2.35),...win(s,u,5.5,1.4,2.4),...win(n,u,1,1.3,2),...win(n,u,5.4,1.3,2.2)])]
    loose('#c4c9cc',WOOD,()=>{for(const v of [-4.1,0,4.1]){const u=w.c(v);block(w,u-.75,u+.75,4.2,7.8,.03);for(let i=0;i<3;i++)block(w,u-.72+i*.72-.02+.0,u-.72+i*.72+.02,4.2,7.8,.05)}})
    k.solid(T.box(-A,-B,A,B),-8,Y,{openings:O});for(const f of [w,s,n,e]){o.lines(f,[[Y-.5,.5,.32],[4.6,.25,.14]].slice(0,f===w?1:2));if(f!==w)o.lines(f,[[-.6,1.15,.16]])}
    o.strips(w,[1.2,2.75,5.15,6.45,9.25,10.55,12.95,14.5].map(u=>u),5.3,8.5,{w:.36,out:.12});o.lines(w,[[8.5,.22,.18]]);loose('#9b9384',PLAIN,()=>{for(const u of [1.97,5.8,9.9,13.73])k.polygon([[-.25,5.7],[.25,5.7],[.25,6.8],[.18,7],[0,7.1],[-.18,7],[-.25,6.8]].map(([a,y])=>o.spot(w,u+a,.03,y)))});loose(TRIM,PLAIN,()=>{for(const u of [1.97,5.8,9.9,13.73])m.arch(w,u,8.95,8.95,.22,.09,.07,12,0,360)})
    bays(s,[-4.2,-.3,3.9],[[.6,4.55],[5,Y-.55]]);for(const f of [w,s,n])for(const u of [0,f.long])m.quoins(f,u,f===w?4.3:.6,Y-.6,{w:.7,h:.5})
    const b=q.west(-A+.25,-B+.4,B-.4);m.balustrade(b,0,b.long,Y,{h:.95,step:.3,every:5});o.hip([T.P(A,-B),T.P(A,B),T.P(-A,B),T.P(-A,-B)],T.P(.2,-3.2),T.P(.2,3.4),Y,19.2,{over:.3})
    o.lucarne(...T.P(-A+.15,0),T.bear(270),Y+.2,{w:3,h:3.5,rows:[[.75,2.3]],wide:1.6,crest:2.8,deep:3});for(const u of [-2.4,1.9])o.lucarne(...T.P(u,B+.02),T.bear(180),Y,{w:2.35,h:3.1,rows:[[.6,2.1]],wide:1.3,crest:3,deep:2.4})
    for(const u of [0])o.lucarne(...T.P(u,-B-.02),T.bear(0),Y,{w:2.35,h:3.1,rows:[[.6,2.1]],wide:1.3,crest:3,deep:2.4});stack(T,3,4.4,1,2.2,10,19.6,STONE);{const [x,z]=T.P(.2,0);spike(x,19.2,z,3)}
  })
  k.using({...story(['Bay with chequered walls','Vorbau mit Schachbrettmauern'],['Bricks and light stones form a chequered pattern on this tall bay above the Cher.','Ziegel und helle Steine bilden an diesem hohen Vorbau über dem Cher ein Schachbrettmuster.'])},()=>{
    const A=4.9,B=11,N=-17.7,Y=10.9,n=north(N,A,B),e=east(B,N,-6),w=west(A,N,-6),O=[...win(n,7.95,-1.6,1.3,2.2),...win(n,7.95,2.9,1.4,2.2),...win(n,7.95,7.3,1.1,2.1),...win(e,-15,3.4,1.1,2),...win(e,-15,7.5,.9,1.8,{n:1})];k.solid(box(A,N,B,-6),-10,Y,{openings:O});for(const f of [n,e,w])o.lines(f,[[1.3,.25,.15],[5.9,.22,.14],[Y-.4,.4,.28]])
    loose(CHEQUER,PLAIN,()=>{for(const [f,u0,u1] of [[n,0,n.long]])for(let y=1.6,i=0;y<Y-.6;y+=.46,i++)for(let u=u0,j=0;u<u1-.2;u+=.5,j++){if((i+j)%2)continue;if(Math.abs(u+.25-n.c(7.95))<1.1&&(y>2.5&&y<5.5||y>6.9&&y<9.7))continue;if(y>5.4&&y<6.1)continue;block(f,u,Math.min(u+.48,u1),y,y+.44,.02)}})
    o.hip([P(B,N),P(B,-7),P(A,-7),P(A,N)],P(7.95,-14.6),P(7.95,-7),Y,16.7,{over:.35,gables:[0,1]});o.lucarne(...P(7.95,N-.03),D.bear(0),Y,{w:2.1,h:2.6,rows:[[.5,1.8]],wide:1.15,crest:2,deep:2});o.lucarne(...P(B+.02,-14.6),D.bear(90),Y,{w:1.6,h:1.9,rows:[[.5,1.1]],wide:.75,crest:1.5,deep:1.6,n:1});stack(D,5.6,-10.2,1.5,1,12,18.6);{const [x,z]=P(7.95,-14.6);spike(x,16.9,z,2)}
  })
  k.using(story(['Houses at the north corner','Häuser an der Nordecke'],['Behind this plain front stand several houses of different age, one beside the other.','Hinter dieser schlichten Front stehen mehrere Häuser verschiedenen Alters nebeneinander.']),()=>{
    const A=11,B=22.6,N=-12.3,Y=11,n=north(N,A,B),O=[[13.1,1],[15.8,0],[18.2,0],[21,0]].flatMap(([u,a])=>[...a?[...win(n,u,-1.4,1.2,2),...win(n,u,3,1.35,2.1),...win(n,u,7.4,1.2,2.2)]:[...win(n,u,-1.2,1,1.7),...shut(n,u,3.2,1,2,'#b9c3c8'),...shut(n,u,7.4,1,2,'#b9c3c8')]])
    k.solid(box(A,N,B,-1),-9.5,Y,{openings:O});o.lines(n,[[1.6,.2,.12],[6.4,.2,.12],[Y-.35,.35,.24]]);o.hip([P(B,-1.4),P(A-3,-1.4),P(A-3,N),P(B,N)],P(20.6,-6.4),P(A-3,-6.4),Y,17.2,{over:.35,gables:[1,1]})
    k.using({ink:'#c3a193',kind:BRICK},()=>{const e=east(B,N,-1.4);m.gable(e,Y-.1,17.4,{thick:.5,cope:TRIM,copeWide:.25,mid:e.c(-6.4)})});o.lucarne(...P(13.1,N-.03),D.bear(0),Y,{w:2.2,h:2.5,rows:[[.5,1.75]],wide:1.2,crest:2.2,deep:2});o.lucarne(...P(17.2,N-.03),D.bear(0),Y,{w:1.7,h:2.1,rows:[[.5,1.4]],wide:1,crest:1.4,deep:2,fancy:false,n:2,back:.4})
    stack(D,14.4,-7.4,2,1,15.5,20.4);stack(D,19.6,-7.6,1.7,1,14.5,20.2);stack(D,22.2,-9,1.1,1,11,19.6);stack(D,11.6,-9.4,1.4,1,12,18.8)
    // The house of brick and stone behind the court wing, with its gable to the inner terrace.
    const C=14.8,F=20.8,S=1.7,s=south(S,C,F),V=[...win(s,17.8,4,1.3,1.9),...win(s,17.8,7.4,1.3,1.9)];k.using({ink:'#c3a193',kind:BRICK},()=>{k.solid(box(C,-2,F,S),2,10.8,{openings:V});m.gable(s,10.7,16.5,{thick:.45,cope:TRIM,copeWide:.3})});for(const u of [0,s.long])m.quoins(s,u,3,10.6,{w:.9,h:.45});o.lines(s,[[6.6,.25,.14],[10.4,.35,.22]]);loose('#363e45',GLASS,()=>block(s,2.5,3.5,11.8,13.4,.04));loose(TRIM,PLAIN,()=>{block(s,2.2,2.5,11.6,13.6,.08);block(s,3.5,3.8,11.6,13.6,.08);block(s,2.1,3.9,13.5,13.8,.1);block(s,2.95,3.05,11.8,13.4,.07)})
    o.hip([P(F,-6.4),P(F,S),P(C,S),P(C,-6.4)],P(17.8,-6.4),P(17.8,S-.2),10.8,16.3,{over:.3,gables:[1,1]});stack(D,20.4,-.6,1,1.4,11,18.2)
    // The lower part with a bent roof before the east range.
    const G=31.6,n2=north(-11.9,B,G),R=[...shut(n2,24.3,3.2,1.1,2.2,'#b9c3c8'),...shut(n2,28.6,3.2,1.1,2,'#b9c3c8')];k.solid(box(B,-11.9,G,-.4),-10.5,8.8,{openings:R});loose(BRICKS,BRICK,()=>block(n2,n2.c(27.6),n2.c(25.4),2.6,5.9,.03));o.lines(n2,[[8.45,.35,.22]]);m.oval(n2,n2.c(26.5),7.6,.32,.45)
    o.hip([P(G,-.4),P(B,-.4),P(B,-11.9),P(G,-11.9)],P(29.4,-6.5),P(B,-6.5),8.8,14.2,{over:.3,gables:[0,1]});o.lucarne(...P(25,-11.8),D.bear(0),9.1,{w:1.7,h:2,rows:[[.4,1.4]],wide:1,crest:1.3,deep:2.4,fancy:false,back:.4});stack(D,24,-7.4,1.6,1,12.5,17.4);stack(D,30.4,-8.2,1,1.3,10,16.6)
  })
}

/** The stair tower of the 19th century in the corner of the court. */
function tower({k,m,o,win,door,spike}){
  const {loose,block}=m
  k.using(story(['Stair tower','Treppenturm'],['Between 1856 and 1900 this tower replaced the old outer stair. Its open work of piers and its lantern recall the famous stair of Blois.','Zwischen 1856 und 1900 ersetzte dieser Turm die alte Außentreppe. Seine Pfeiler und seine Laterne erinnern an die berühmte Treppe von Blois.']),()=>{
    const [x,z]=P(-2.7,-.1),r=3.75,q=round(x,z,r,8,D.bear(22.5)),fs=facesOf(q),of=b=>fs.reduce((a,f)=>{const t=D.bear(b)*Math.PI/180,g=h=>h.n[0]*Math.sin(t)-h.n[1]*Math.cos(t);return g(f)>g(a)?f:a}),s=of(180),se=of(135),sw=of(225),c=s.long/2
    const O=[...door(s,c,-.35,1.35,2.5),...door(s,c,3.1,1.4,2.2,'round','pane'),...door(s,c,7.3,.75,1.45,'round','pane')];k.solid(q,-1.5,10.9,{openings:O});m.balustrade(s,c-.75,c+.75,3.05,{h:.8,every:9,step:.25,out:.1})
    loose('#363e45',GLASS,()=>{for(const [f,y] of [[se,2.2],[sw,3.9]])block(f,c-.28,c+.28,y,y+.95,.03)});loose(TRIM,PLAIN,()=>{for(const [f,y] of [[se,2.2],[sw,3.9]]){block(f,c-.42,c+.42,y-.15,y,.08);block(f,c-.42,c+.42,y+.95,y+1.1,.08)}for(const f of [se,sw])m.arch(f,c,8.4,8.4,.36,.12,.08,12,0,360)});loose('#363e45',GLASS,()=>{for(const f of [se,sw])k.polygon(Array.from({length:12},(_,i)=>o.spot(f,c+Math.cos(i/12*6.2832)*.36,.02,8.4+Math.sin(i/12*6.2832)*.36)))})
    // The mouldings climb with the steps inside.
    loose(TRIM,PLAIN,()=>{for(const f of [s,se,sw])for(const y of [1.9,5.9]){if(f===s&&y<4)continue;k.beam(o.spot(f,.4,.05,y+.6),o.spot(f,f.long-.4,.05,y-.5),.2,.14)}for(const f of fs){block(f,0,f.long,-.4,.5,.12);for(const y of [9.5,10.6])block(f,-.1,f.long+.1,y,y+.3,.22);m.arch(f,c,8.9,9,1.05,.2,.14,10)}})
    for(const [a,b] of round(x,z,r+.05,8,D.bear(22.5))){const t=Math.atan2(a-x,-(b-z))*57.2958,g=frame(a,b,t);k.box(g,.62,.62,-.6,9.6);loose(TRIM,PLAIN,()=>{for(const y of [.6,3.9,6.6])k.box(g,.82,.82,y,y+.25);k.box(g,.5,.5,9.6,13.6)});o.pinnacle(a,13.6,b,2,.24)}
    const top=round(x,z,r-.25,8,D.bear(22.5));k.solid(top,10.9,13.7,{openings:[]});for(const f of facesOf(top)){const e=f.long/2;loose(TRIM,PLAIN,()=>{block(f,0,f.long,13.5,13.8,.2);for(let i=0;i<5;i++)block(f,e-.9+i*.45-.06,e-.9+i*.45+.06,11.2,13.2,.06)})}
    m.cupola(x,z,[[r+.05,13.75],[2.5,15.6],[1.35,17.7],[.8,18.9]],{turn:D.bear(22.5),ink:'#83888c',ribs:LEAD});for(let i=0;i<8;i++){const f=side(x,z,r-.55,D.bear(i*45),1.3);if(i%2){loose(TRIM,PLAIN,()=>m.arch(f,.65,14.6,14.6,.42,.16,.12,12,0,360));loose('#363e45',GLASS,()=>block(f,.3,1,14.25,14.95,.04))}else{k.using({ink:TRIM},()=>k.solid([f.at(.1,.1),f.at(1.2,.1),f.at(1.2,-1),f.at(.1,-1)],13.7,15.6));loose('#363e45',GLASS,()=>block(f,.35,.95,13.9,15.3,.12));k.using({ink:TRIM,kind:ASHLAR},()=>m.gable(f.part(0,1.3,.12),15.5,16.4,{thick:.4,copeWide:.15}))}}
    o.lantern(x,z,.8,18.8,22,{n:8,tip:2.6})
  })
}

/** The wing at the court towards the town. */
function court({k,m,o,win,door,stack,spike,bays}){
  const {loose,block}=m
  k.using(story(['Wing at the court','Flügel am Hof'],['Claude de Husson built the first house of the Renaissance here between 1520 and 1537: two wings at a right angle, with dormers in the manner of the wing of Francis I at Amboise.','Claude de Husson baute hier zwischen 1520 und 1537 das erste Haus der Renaissance: zwei Flügel im rechten Winkel, mit Gauben nach dem Vorbild des Flügels Franz’ I. in Amboise.']),()=>{
    const Y=8.6,s=south(2.2,.4,5.9),O=[2.1,4.5].flatMap(u=>[...win(s,u,.7,1.25,2.35),...win(s,u,5.1,1.25,2.35)]);k.solid(box(-.5,-6,6,2.2),-1.5,Y,{openings:O});o.lines(s,[[-.9,1.1,.16],[3.75,.2,.14],[4.4,.22,.16],[Y-.42,.42,.28]]);bays(s,[1.1,3.3,5.5],[[.3,3.7],[4.65,Y-.45]])
    k.using({ink:SLATES,kind:SLATE},()=>o.up(at(P(-.6,2.5),Y-.2),at(P(8,2.5),Y-.2),at(P(10,-1.4),13.2),at(P(-.6,-1.4),13.2)));loose('#a3abb0',PLAIN,()=>k.solid(box(-.6,-6.4,14.8,-1.3),10.8,13.25));o.lucarne(...P(2.1,2.22),D.bear(180),Y,{w:2.3,h:2.7,rows:[[.5,1.85]],wide:1.25,crest:2.7,deep:2.2});stack(D,1.6,-3,1.6,1,13,17.4)
    const A=5.9,B=15,V=22.3,w=west(A,2.2,V),e=east(B,-1,20.6),so=face(P(A,V),P(B,20.6)),c=v=>w.c(v),Q=[...win(w,6.8,.6,1.35,2.35),...win(w,4.6,.6,1.1,2.2),...door(w,8.9,-.9,1,2.2),...win(w,13.3,.6,1.35,2.35),...win(w,6.8,5.1,1.35,2.35),...win(w,13.3,5.1,1.35,2.35),...win(w,19,5.1,1.35,2.35)].filter(q=>1),U=[...win(so,4.3,.6,1.35,2.2),...win(so,4.3,5.1,1.35,2.35)],R=[5,9.5,14].flatMap(v=>[...win(e,v,3.8,1.1,1.9),...win(e,v,7,1,1.5)])
    k.solid(ring([[A,-1],[B,-1],[B,20.6],[A,V]]),-9.5,Y+.3,{openings:[...Q,...U,...R]});for(const f of [w,so])o.lines(f,[[-1,1.2,.16],[3.75,.22,.15],[4.4,.22,.16],[Y-.15,.45,.3]]);o.lines(e,[[Y-.1,.4,.26]]);bays(w,[3.2,11,16,21.8],[[.4,3.7],[4.65,Y-.2]]);bays(so,[.4,2.6,6.6,8.8],[[.4,3.7],[4.65,Y-.2]]);void c
    o.hip([P(B,-1),P(B,20.6),P(A,V),P(A,-1)],P(10.4,-6),P(10.4,17.2),Y+.3,14.9,{over:.4,gables:[1,0]});for(const v of [6.8,13.3])o.lucarne(...P(A-.03,v),D.bear(270),Y+.3,{w:2.45,h:2.6,rows:[[.55,1.8]],wide:1.35,crest:2.6,deep:2.4});{const f=so,[x,z]=f.at(4.3,.03);o.lucarne(x,z,D.bear(180)-10.6,Y+.3,{w:2.1,h:2.1,rows:[[.45,1.4]],wide:1.05,crest:1.4,deep:2,fancy:false})}
    stack(D,10.2,9.6,2.6,1,13.5,17.6);stack(D,12.6,18.4,1,1.7,10,17.3);stack(D,14.4,12.6,1,1.4,9,15.4);{const [x,z]=P(10.4,17.2);spike(x,14.9,z,2)}
    // The turret at the corner of the inner terrace.
    const [x,z]=P(15.6,20.2),r=1.25;k.solid(round(x,z,r,20),-9.5,11.2);loose(TRIM,PLAIN,()=>{for(const y of [3.9,8.4,10.9])k.cone(x,z,r+.05,r+.16,y,y+.3,20)});o.bell(x,z,[[r+.3,11.2],[r*.7,12.7],[.05,15.6]],{n:20});spike(x,15.5,z,1.2)
  })
}

/** The range above the bastion, with its chapel and the tower of stone and brick. */
function chapel({k,m,o,win,shut,stack,spike}){
  const {loose,block}=m
  k.using(story(['Chapel','Kapelle'],['A small chapel with pointed windows stands out over the wall of the bastion.','Eine kleine Kapelle mit Spitzbogenfenstern ragt über die Mauer der Bastion hinaus.']),()=>{
    const A=24.9,B=34.4,N=-3,S=8.7,Y=9.3,e=east(B,N,S),w=west(A,.5,S),s=south(S,A,B),O=[...win(e,1.4,.2,1.1,1.7),...win(e,1.4,3.7,1.7,2.4,{n:2})],Q=[...win(w,3,4,1.1,1.8),...win(w,6.4,4,1.1,1.8),...win(s,28,4.2,1.1,1.8)];k.using({ink:'#d6ccb4'},()=>k.solid(box(A,N,B,S),-7,Y,{openings:[...O,...Q]}));for(const f of [e,w,s])o.lines(f,[[Y-.35,.35,.22]]);loose('#3a3a3c',IRON,()=>{const c=e.c(1.4);block(e,c-1.1,c+1.1,4.55,4.62,.32,.27);for(let i=0;i<=10;i++)block(e,c-1.1+i*.22-.015,c-1.1+i*.22+.015,3.75,4.6,.31,.28)})
    o.hip([P(B,N),P(B,S),P(A,S),P(A,N)],P(29.5,-6.5),P(29.5,5.2),Y,14.1,{over:.35,gables:[1,0]});o.lucarne(...P(B+.02,1.3),D.bear(90),Y,{w:2,h:1.9,rows:[[.35,1.35]],wide:1.15,crest:1,deep:2.4,fancy:false});stack(D,29.6,3.2,.9,1.3,13,16.6)
    const [x,z]=P(34.1,6.1),r=3.05,q=round(x,z,r,8,D.bear(22.5)),fs=facesOf(q),open=[];for(const f of fs){const t=f.n[0]*(P(1,0)[0]-P(0,0)[0])+f.n[1]*(P(1,0)[1]-P(0,0)[1]);if(t>.3){const c=f.long/2;open.push([f.at(c),6.1,'pointed',1.3,2.5,.4,'pane']);loose(TRIM,PLAIN,()=>{m.arch(f,c,6.1,7.6,.72,.2,.1,10);block(f,c-.05,c+.05,6.1,8,-.12,-.3);for(const s of [-1,1])k.beam(o.spot(f,c,-.18,7.8),o.spot(f,c+s*.5,-.18,8.2),.1,.1);block(f,c-.95,c+.95,5.8,6.05,.18)})}}
    k.solid(q,-6.5,9.3,{openings:open});for(const f of fs)o.lines(f,[[4.9,.2,.14],[9,.35,.22]]);for(const [i,[a,b]] of round(x,z,r+.15,8,D.bear(22.5)).entries()){void i;const t=Math.atan2(a-x,-(b-z))*57.2958,g=frame(a,b,t);k.box(g,.75,.6,-6.5,8.4);k.box(g,1.5,.6,-6.5,2.4)}
    o.bell(x,z,[[r+.4,9.25],[.06,12.9]],{n:8});spike(x,12.8,z,1.3)
  })
  k.using(story(['Tower of stone and brick','Turm aus Stein und Backstein'],['The corner towards the river is a square tower. Rough stone reaches up to the last floor, which is built of brick.','Die Ecke zum Fluss bildet ein quadratischer Turm. Der raue Stein reicht bis unter das letzte Geschoss, das aus Backstein besteht.']),()=>{
    const T=turned(...P(36.1,-4.6),85),q=sides(T),A=3.75,B=3.45,Y=9.1,Y1=6.3,b=T.box(-A,-B,A,B),n=q.north(-B,-A,A),s=q.south(B,-A,A),e=q.east(A,-B,B),w=q.west(-A,-B,B),S=[...o.cross(e,B,3.9,.95,1.7,{n:1,cross:[],kind:'segment',rim:.2,panes:3}),...o.cross(n,A,3,.9,1.6,{n:1,cross:[],rim:.18}),...o.cross(n,A-1.6,-1,.6,1,{n:1,cross:[],rim:.18})]
    k.using({ink:'#c9beab',kind:RUBBLE},()=>{k.solid(b,-14.5,-7.4,{out:1.5});k.solid(b,-7.4,Y1,{openings:S})});k.using({ink:BRICKS,kind:BRICK},()=>k.solid(b,Y1,Y,{openings:[...shut(e,B,Y1+.35,1.25,2.1),...win(n,A,Y1+.4,1.2,1.9)]}));for(const f of [n,s,e,w]){for(const u of [0,f.long])m.quoins(f,u,-7,Y-.2,{w:.85,h:.45,out:.04});o.lines(f,[[Y1-.1,.25,.14],[Y-.3,.3,.22]])}
    o.hip([T.P(A,-B),T.P(A,B),T.P(-A,B),T.P(-A,-B)],T.P(0,-.8),T.P(0,.8),Y,15,{over:.4});o.lucarne(...T.P(A+.03,0),T.bear(90),Y,{w:2.3,h:2.5,rows:[[.45,1.75]],wide:1.2,crest:2.2,deep:2.6});for(const [u,y0,y1,l] of [[-.6,-1,16.6,1.5]])stack(T,u,B-.15,l,1.15,y0+8,y1)
  })
  k.using({...story(['Bastion','Bastei'],['The high sloping wall towards the town carries a small inner terrace.','Die hohe geböschte Mauer zur Stadt trägt eine kleine innere Terrasse.']),ink:DARK,kind:RUBBLE},()=>{
    const q=ring([[14.6,.5],[35.6,-1.5],[36.4,8],[36.3,17.2],[26,18.9],[16,20.8]]);k.solid(q,-14.5,2.6,{out:2.5});k.solid(q,2.6,3.05,{top:[SAND,CLOTH]});kerbs(q)
    function kerbs(r){for(const f of facesOf(area2(r)?r:[...r].reverse())){const [x,z]=f.at(f.long/2,-1),v=[(x-35)*Math.cos(.4189)+(z-5)*Math.sin(.4189),-(x-35)*Math.sin(.4189)+(z-5)*Math.cos(.4189)];if(v[1]<8.6||v[0]<16)continue;k.using({ink:OLD,kind:ASHLAR},()=>k.solid([f.at(0),f.at(f.long),f.at(f.long,-.5),f.at(0,-.5)],2.9,3.95));loose(TRIM,PLAIN,()=>block(f,-.05,f.long+.05,3.95,4.1,.08,-.58))}}
    const w=north(20.75,7.4,16);void w;k.solid(box(7,20,16,21),-10,-.9)
  })
}
const area2=r=>r.reduce((s,[x,z],i)=>{const [a,b]=r[(i+1)%r.length];return s+x*b-a*z},0)>0

/** The stables in the west with the tower of the 19th century, and the house beside them. */
function stables({k,m,o,win,shut,door,stack,spike,slope}){
  const {loose,block}=m
  k.using(story(['Stables','Stallungen'],['The long stables lean against the old wall. Jasmine and ivy grow between their round arched doors.','Die langen Stallungen lehnen sich an die alte Mauer. Zwischen ihren Rundbogentüren wachsen Rankpflanzen.']),()=>{
    const T=turned(-31.1,-33.2,116.6),q=sides(T),V=22.2,Y=6.6,e=q.east(0,0,V),n=q.north(0,-9.2,0),O=[...door(e,19.4,1.9,.95,1.9,'round','pane'),...door(e,15.2,1.1,1.3,3.1,'round','door'),...door(e,11,1.9,.95,1.9,'round','pane'),...door(e,7,1.1,1.3,3.1,'round','door'),...door(e,3,1.9,.95,1.9,'round','pane')];k.solid(T.box(-9.2,0,0,V),-1,Y,{openings:O});o.lines(e,[[Y-.45,.45,.28]]);loose('#e3e0d8',WOOD,()=>{for(const v of [15.2,7])block(e,e.c(v)-.6,e.c(v)+.6,1.1,3.4,-.2,-.33)})
    loose('#4e6a38',LEAVES,()=>{for(const v of [.8,5,9,13.1,17.3,21.3])block(e,e.c(v)-1.05,e.c(v)+1.05,1,5.9,.35)});slope(T.P(.45,V),T.P(.45,-.1),Y-.2,T.P(-9.3,V),T.P(-9.3,-.1),14.6);k.plate(n.frame(n.long/2,-.25),[[n.c(0)-4.6,Y-.2],[n.c(-9.2)-4.6,Y-.2],[n.c(-9.2)-4.6,14.8]].sort(()=>0),[],.5);loose(OLD,PLAIN,()=>k.beam(o.spot(n,0,-.2,Y+.05),o.spot(n,9.2,-.2,14.8),.55,.3));{const s=q.south(V,-9.2,0);k.plate(s.frame(4.6,-.25),[[-4.6,Y-.2],[4.6,Y-.2],[-4.6,14.6]],[],.5)}
    o.lucarne(...T.P(-.1,14.6),T.bear(90),Y,{w:2.6,h:2.7,rows:[[.5,1.8]],wide:1.2,crest:1.7,deep:3,fancy:false,n:1,cross:[]});loose('#dddbd4',WOOD,()=>{const f=side(...T.P(.0,14.6),0,T.bear(90),1.2);block(f,.02,1.18,Y+.5,Y+2.3,-.1,-.2)})
  })
  k.using(story(['House at the court','Haus am Hof'],['A house of two floors with white shutters.','Ein zweigeschossiges Haus mit weißen Fensterläden.']),()=>{
    const T=turned(-34.9,-9,98),q=sides(T),A=-8.4,V=13.6,Y=8.7,e=q.east(0,0,V),n=q.north(0,A,0),O=[...[2.3,8.6,11.6].flatMap(v=>shut(e,v,1.9,1,2)),...door(e,5.6,1.1,1.1,2.3,'rect','door'),...[2.3,5.6,8.6,11.6].flatMap(v=>shut(e,v,5.6,1,1.9))];k.solid(T.box(A,0,0,V),-1,Y,{openings:O});for(const f of [e,n]){o.lines(f,[[4.8,.2,.12],[Y-.35,.35,.24]]);for(const u of [0,f.long])m.quoins(f,u,1,Y-.4,{w:.9,h:.5})}
    o.hip([T.P(0,0),T.P(0,V),T.P(A,V),T.P(A,0)],T.P(-4.4,2.6),T.P(-4.4,V-2.6),Y,17,{over:.4});for(const v of [2.4,5.6,8.6,11.6])o.lucarne(...T.P(-.25,v),T.bear(90),Y,{w:1.3,h:1.6,rows:[[.3,1.15]],wide:.75,crest:.9,deep:1.6,fancy:false,n:2,back:.2});stack(T,-1.4,.3,2.2,.9,8,18.4);stack(T,-4.6,12.9,1.6,.9,12,18.6);stack(T,-7.4,3,1,1.2,10,17.4)
    k.solid(T.box(-13,6,A+.2,12.4),-1,9.6);o.hip([T.P(-13,6),T.P(A+2,6),T.P(A+2,12.4),T.P(-13,12.4)],T.P(-10.8,9.2),T.P(A+1,9.2),9.6,13.4,{over:.3})
    loose(OLD,ASHLAR,()=>{for(let i=0;i<4;i++)block(e,e.c(5.6)-1.2-i*.3,e.c(5.6)+1.2,.6,1.05-i*.0-.17*i+.06,.6+i*.32)})
  })
  k.using(story(['Coach house','Remise'],['Arches on both sides open this long building to the court and to the esplanade.','Bögen auf beiden Seiten öffnen diesen langen Bau zum Hof und zur Esplanade.']),()=>{
    const T=turned(-37,7.6,104),q=sides(T),B=18.2,Y=7.3,M=6.2,V=12.4,n=q.north(0,0,B),s=q.south(V,-.5,14.5),e=q.east(B,0,M),O=[...[3.6,9.1,14.6].flatMap(u=>door(n,u,.4,1.5,3.1,'round','door')),...[6.4,11.8].flatMap(u=>door(n,u,1.5,.85,1.6,'round','pane')),...[.8,3.6,6.4,9.1,11.8,14.6].slice(1).flatMap(u=>win(n,u,5.1,.8,1.3,{n:2,cross:[],post:.07})),...win(n,1,1.6,.55,1.1,{n:1}),...win(n,17.3,1.6,.55,1.1,{n:1})]
    k.solid(T.box(0,0,B,M),-1,Y,{openings:O});for(const f of [n,e])o.lines(f,[[4.4,.25,.14],[Y-.4,.4,.26],[.3,.5,.1]]);for(const [a,b] of [[0,2],[B-2,B]])loose(TRIM,PLAIN,()=>{for(let y=.9;y<Y-.6;y+=.62)if(y<4||y>4.6)block(n,n.c(b),n.c(a),y,y+.5,y>1.4&&y<2.9?.0:.07)})
    slope(T.P(B,-.4),T.P(0,-.4),Y,T.P(B,M),T.P(0,M),10.3);loose('#e3e0d8',WOOD,()=>{for(const u of [3.6,9.1,14.6])block(n,n.c(u)-.7,n.c(u)+.7,.45,2.75,-.2,-.33)});const S=[1.5,4,6.5,9,11.5].flatMap(u=>door(s,u,.6,1.5,2.9,'round',u>9?'door':'pane'));k.solid(T.ring([[-.5,M],[B,M],[B-.2,V-3],[14.5,V],[-.5,V]]),-1,8.6,{openings:S});o.lines(s,[[4.2,.25,.14],[8.2,.4,.26]]);k.solid(T.box(0,M-.3,B,M+.35),8,10.7)
    k.using({ink:'#d5d8d9',kind:PLAIN},()=>o.up(...[[-.6,M+.3,10.5],[B,M+.3,10.5],[B,V-3,9.6],[14.6,V+.2,8.75],[-.6,V+.2,8.75]].map(([u,v,y])=>at(T.P(u,v),y))));stack(T,.8,3,.9,.9,8,12.6);k.using({ink:SLATES,kind:SLATE},()=>k.solid(T.box(-4.5,9.5,-.5,16),-1,4.4))
  })
  k.using(story(['Octagonal tower','Achteckiger Turm'],['Élodie de Beauvilliers and the prince of Chalais, who moved in in 1830, put this tower in medieval dress at the end of the stables.','Élodie de Beauvilliers und der Fürst von Chalais, die 1830 einzogen, stellten diesen Turm in mittelalterlichem Kleid an das Ende der Stallungen.']),()=>{
    const x=-19.3,z=18.8,r=5,turn=36.5,q=round(x,z,r,8,turn),fs=facesOf(q),open=[],lead=f=>Math.atan2(f.n[0],-f.n[1])*57.2958;fs.forEach(f=>{const c=f.long/2,a=(lead(f)+360)%360;if(a>10&&a<200){open.push(...win(f,c,6.6,1.15,2));open.push(...win(f,c,10.8,1.15,2));open.push(...door(f,c,.35,1.1,2.4,'segment'))}else if(a<=10||a>300)open.push(...win(f,c,10.8,1.15,2));open.push([f.at(c),16.1,'rect',.55,1.5,.5,'dark'])})
    k.solid(q,-.5,17.6,{openings:open.filter(Boolean)});loose(TRIM,PLAIN,()=>{for(const f of fs){block(f,-.05,f.long+.05,-.3,1,.22);block(f,0,f.long,5.2,5.45,.16);for(let u=.2;u<f.long;u+=.52)block(f,u-.13,u+.13,17,17.7,.42,-.1,.08)}});k.solid(round(x,z,r+.48,8,turn),17.6,18.7);loose(TRIM,PLAIN,()=>{for(const f of facesOf(round(x,z,r+.48,8,turn)))block(f,-.05,f.long+.05,18.6,18.85,.1)})
    k.using({ink:'#c5d2d8',kind:PLAIN},()=>k.cone(x,z,r-.5,.05,18.7,20.3,8));loose('#8c979c',PLAIN,()=>{for(const [a,b] of round(x,z,r-.5,8))k.beam([a,18.75,b],[x,20.35,z],.12,.1)});loose('#4a525b',IRON,()=>k.cone(x,z,.06,.03,20.2,25,6))
  })
}

/** What is left of the medieval castle: the round tower, the wall beside it and the pieces on the wooded mound. */
function hagard({k,m,o,r,win}){
  const {loose,block}=m
  k.using(story(['Hagard tower','Hagard-Turm'],['This round tower is probably what is left of the castle that Count Eudes I of Blois founded in the 10th century.','Dieser runde Turm ist wahrscheinlich der Rest der Burg, die Graf Eudes I. von Blois im 10. Jahrhundert gründete.']),()=>{
    const [x,z]=[-34.2,-49.3];r.wall(round(x,z,4.35,28),[[-37,-52,15.3],[-31,-50,15],[-33,-46,14.6],[-37,-46.5,15.4]],{rag:.5,step:1,foot:-4,inner:[round(x,z,2.6,14)],windows:[[x+2.4,z+3.6,9.5,.8,1.7,'rect','dark',.7],[x-3.5,z+2.5,10.6,.7,1.8,'rect','dark',.7],[x+1.6,z+4,1.9,1,2.2,'rect','door',.4]],seed:2});loose('#6f7d48',LEAVES,()=>k.lid(round(x,z,2.7,14),13.2));k.solid(round(x,z,2.65,14),12,13.15)
  })
  k.using(story(['Old curtain wall','Alte Ringmauer'],['A wall once joined the round tower to the keep of the 12th century in the south-west. A gate leads through it to the court.','Eine Mauer verband den runden Turm einst mit dem Bergfried des 12. Jahrhunderts im Südwesten. Ein Tor führt hindurch zum Hof.']),()=>{
    const a=[-35.4,-45.4],b=[-41.2,-34.6],f=face(a,b),mid=[(a[0]+b[0])/2-.6,(a[1]+b[1])/2+1.2];void f;r.line([-35.2,-45.8],[-41.6,-33.4],2,[[-36,-45,11.4],[-38.5,-40,12.4],[-41,-34.5,14]],{rag:.4,foot:-1,seed:5,windows:[[mid[0]+.9,mid[1]+.6,1.25,2.5,3.6,'round']]});r.line([-41.4,-33.8],[-50,-16.4],2.1,[[-41,-34,14.4],[-45,-26,15.4],[-49.6,-17,15.8]],{rag:.5,foot:-1,seed:6})
    // The arch of the gate on the outer side.
    const g=face([-42.2,-33.6],[-36.1,-45.4]);loose(TRIM,PLAIN,()=>{const c=(g.at(0)[0]-mid[0])*-g.d[0]+(mid[1]-g.at(0)[1])*g.d[1];m.arch(g,c,1.2,3.6,1.35,.55,.1,14)})
  })
  k.using({...story(['Ruins on the mound','Ruinen auf dem Hügel'],['The keep of the 12th century stood here. Trees now cover the mound behind broken walls.','Hier stand der Bergfried des 12. Jahrhunderts. Heute bedecken Bäume den Hügel hinter zerbrochenen Mauern.']),ink:OLD},()=>{
    r.line([-50,-16.6],[-54.4,-9.6],2.4,[[-50,-16,15],[-54,-10,13.5]],{rag:.9,foot:-1,seed:9});r.line([-46.6,9],[-40.4,11.3],1.5,[[-46,9,12.4],[-41,11,9.4]],{rag:.7,foot:-2,seed:11});r.line([-63,7.6],[-53.4,10.6],1.6,[[-63,8,11.6],[-53,10.6,13.2]],{rag:.9,foot:-3,seed:12});r.line([-53.6,10.4],[-49.4,12.8],1.8,[[-53,10,13.4],[-49,13,12.6]],{rag:.6,foot:-3,seed:13});r.line([-49.6,12.8],[-46.4,9],1.6,12.4,{rag:.6,foot:-3,seed:14});r.line([-49.4,12.8],[-45.4,18.4],1.3,[[-49,13,11.8],[-46,18,5.4]],{rag:.5,foot:-3,seed:15})
    r.line([-63,7.8],[-64.6,-1.6],1.6,[[-63,8,11.4],[-64.6,-1,9.6]],{rag:1,foot:-3,seed:16})
  })
}

/** Walls of the terraces, the gate and the great stair to the town. */
function terraces({k,m,o,p,kerb,ground}){
  const {loose,block}=m
  k.using(story(['Great stair','Große Treppe'],['A broad stair between balustrades climbs in a curve from the town to the gate of the court.','Eine breite Treppe zwischen Balustraden steigt im Bogen von der Stadt zum Tor des Hofs hinauf.']),()=>{
    for(let i=0;i<STEPS.length-1;i++){
      const [a,b]=[STEPS[i],STEPS[i+1]],n=Math.max(4,Math.round((a[2]-b[2])/.18)),dir=j=>{const s=STEPS[Math.max(0,j-1)],e=STEPS[Math.min(STEPS.length-1,j+1)],l=Math.hypot(e[0]-s[0],e[1]-s[1]);return [-(e[1]-s[1])/l,(e[0]-s[0])/l]},[d,e]=[dir(i),dir(i+1)]
      const q=(t,s,w=0)=>{const x=d[0]+(e[0]-d[0])*t,z=d[1]+(e[1]-d[1])*t,h=(a[3]+(b[3]-a[3])*t)/2+w;return P(a[0]+(b[0]-a[0])*t+s*x*h,a[1]+(b[1]-a[1])*t+s*z*h)}
      loose('#c6bfae',PLAIN,()=>{for(let j=0;j<n;j++){const y=a[2]+(b[2]-a[2])*(j+.0)/n;k.solid([q(j/n,-1),q((j+1)/n,-1),q((j+1)/n,1),q(j/n,1)],y-1.6,y)}})
      for(const s of [-1,1]){const A=q(0,s),B=q(1,s),A2=q(0,s,.45),B2=q(1,s,.45);k.using({ink:DARK},()=>{const m1=(a[2]+b[2])/2;void m1;const w=(u,v,y0,y1)=>{const L=[...at(u,-14)],R=[...at(v,-14)];const g=[L,R,at(v,y1),at(u,y0)];k.quad(...g);k.quad(...[...g].reverse())};w(A,B,a[2]+.3,b[2]+.3);w(A2,B2,a[2]+.3,b[2]+.3);k.polygon([at(A,a[2]+.3),at(B,b[2]+.3),at(B2,b[2]+.3),at(A2,a[2]+.3)]);k.polygon([at(A2,a[2]+.3),at(B2,b[2]+.3),at(B,b[2]+.3),at(A,a[2]+.3)])})
        loose(TRIM,PLAIN,()=>{const c=(t,y)=>{const u=q(t,s,.22);return [u[0],a[2]+(b[2]-a[2])*t+y,u[1]]};k.beam(c(0,1.15),c(1,1.15),.42,.2);const c2=Math.round(5.2/.42);for(let j=0;j<c2;j++){const [x,y,z]=c((j+.5)/c2,.3);k.cone(x,z,.09,.13,y,y+.35,5);k.cone(x,z,.13,.07,y+.35,y+.78,5)}const [x,y,z]=c(0,.2);k.box(frame(x,z,D.turn),.45,.5,y,y+1.05)})}
    }
    for(const s of [-1,1]){const [x,z]=P(28.4,35.7+s*2.3);loose(TRIM,PLAIN,()=>{k.box(frame(x,z,D.turn),.75,.75,-13,-9.6);k.cone(x,z,.42,.2,-9.6,-9.1,10)})}
    // The landing before the gate, on its walls, and the house below it.
    const L=ring([[-15,31],[-9.4,30],[-8.6,35.4],[-6.3,35.6],[-6.3,39.9],[-13.6,41.4]]);k.using({ink:DARK},()=>k.solid(L,-9,-.8,{top:[SAND,CLOTH]}));for(const [a,b] of [[[-13.6,41.4],[-6.3,39.9]],[[-15,31.4],[-13.6,41.4]],[[-8.6,35.4],[-9.3,30.4]]]){const f=face(P(...a),P(...b));m.balustrade(f,.1,f.long-.1,-.8,{h:1.05,out:-.25})}
    const w=south(46.7,-12,-1.6),O=[...[-9.6,-4].flatMap(u=>o.cross(w,w.c(u),-7.8,1.1,1.7,{rim:.16}))];k.solid(box(-12,41.2,-1.6,46.7),-10,-5,{openings:O});o.lines(w,[[-5.3,.3,.22]]);o.hip([P(-1.6,46.7),P(-12,46.7),P(-12,41.2),P(-1.6,41.2)],P(-4.4,42.4),P(-10.5,42.4),-5,-1.7,{over:.3,gables:[0,0]})
  })
  k.using(story(['Gate of the court','Hoftor'],['A gate of wrought iron closes the court at the head of the stair.','Ein schmiedeeisernes Tor schließt den Hof am oberen Ende der Treppe ab.']),()=>loose('#3f5247',IRON,()=>{
    const f=south(30.6,-15.2,-9.2),y=-.75,bar=(u,a,b,t=.03)=>block(f,u-t,u+t,y+a,y+b,t,-t);for(const u of [.3,1.5,4.5,5.7]){for(const s of [-.25,.25])bar(u+s,0,3.9,.05);for(let a=.3;a<3.9;a+=.6){block(f,u-.25,u+.25,y+a,y+a+.05,.03,-.03);k.beam(o.spot(f,u-.22,0,y+a),o.spot(f,u+.22,0,y+a+.55),.04);k.beam(o.spot(f,u+.22,0,y+a),o.spot(f,u-.22,0,y+a+.55),.04)}block(f,u-.32,u+.32,y+3.9,y+4.05,.1,-.1);m.arch(f,u,y+4.4,y+4.4,.2,.1,.05,10,0,360)}
    block(f,.1,5.9,y+3.3,y+3.38,.04,-.04);block(f,.1,5.9,y+3.65,y+3.72,.04,-.04);m.arch(f,3,y+4.4,y+4.4,.5,.14,.05,14,0,360);for(let u=1.9;u<4.4;u+=.18)bar(u,.05,3.2,.018);for(const a of [.1,1.3,1.6,3.1])block(f,1.75,4.25,y+a,y+a+.06,.03,-.03);for(const s of [-1,1])for(let i=0;i<8;i++){const g=t=>o.spot(f,s<0?-t*2.4:6+t*2.4,0,y+3*(1-t)**2+.4);k.beam(g(i/8),g((i+1)/8),.07)}
  }))
  k.using({...story(['Terraces','Terrassen'],['Walls hold the terraces around the court. The upper one, by the river, looks far over the valley of the Cher.','Mauern stützen die Terrassen um den Hof. Die obere am Fluss blickt weit über das Tal des Cher.']),ink:OLD},()=>{
    const W=l=>l.map(q=>P(...q));kerb(W([[-31.2,38],[-31.4,30.2],[-16.6,30.4]]).reverse(),-4,.95,{t:.7});kerb(W([[-8.4,30],[8.6,29.7],[8.6,22.4]]),-8,.55,{t:.8});k.using({ink:DARK,kind:RUBBLE},()=>{k.solid(ring([[6.8,27.6],[10.2,27.6],[10.2,31.6],[6.8,31.6]]),-9.6,.3,{out:1});k.solid(ring([[2.4,29.6],[4.2,29.6],[4.2,31],[2.4,31]]),-6.5,-1.2,{out:.4})})
    // The round terrace in the south and the road that climbs along the wall.
    const [cx,cz]=P(-36,45.4),arc=Array.from({length:19},(_,i)=>{const a=(D.bear(38)+i*8.4)*Math.PI/180;return [cx+Math.sin(a)*10.4,cz-Math.cos(a)*10.4]});kerb([...arc].reverse(),-6.4,1.15,{t:.7,ink:DARK});kerb([arc.at(-1),[-37,33.4],[-49,29.6],[-62,25.4]].reverse(),-6,1.7,{t:.6,ink:DARK})
    // The upper terrace.
    kerb([[-23.8,-38.4],[-24.4,-35.4],[-22.8,-32.6],[-17.4,-28.9],[-9.6,-23],[3.6,-15.4]],-.5,4.7,{t:.6});kerb([[3.8,-28.8],[-9,-41.6],[-19.8,-45.6]],-8,4.9,{t:.6});kerb([P(-38,-18.6),[3.8,-28.8]],-8,4.9,{t:.6});kerb([[-19.8,-45.6],[-30.4,-49.6]],-6,3.2,{t:.6});kerb(W([[-15.8,-20.4],[-24.4,-23.2],[-24.9,-17],[-31.2,-17.2],[-38,-18.6]]),-9.6,4.9,{t:.6});kerb(W([[-18.2,-13],[-15.8,-20.4]]),-8.5,4.9,{t:.6})
    loose(HEDGE,LEAVES,()=>{for(let i=0;i<8;i++){const t=(i+.5)/8,x=-22+t*22.5,z=-31.2+t*14.4;k.cone(x,z,.95,.7,1,4.3,9)}});for(const [u,v] of [[-29.5,11.6],[-28.8,19],[-27.6,5],[-25,25.6]]){const [x,z]=P(u,v),y=ground(x,z);loose(OLD,PLAIN,()=>k.box(frame(x,z,D.turn),1,1,y-.2,y+.85));m.vase(x,y+.85,z,.9,{ink:'#4a5049',fill:'#5b7a3f'})}
    loose('#8b7fa0',LEAVES,()=>{for(const [a,b] of [[-30.6,-17],[-8,6.4]])k.solid(box(a,28.2,b,29.2),-1.2,.35)});loose(GRASS,CLOTH,()=>k.lid(box(-23.6,2.2,-10,4.4),ground(...P(-17,3))+.15))
  })
  for(const [u,v,h] of [[33,24,14],[37,20,15],[41,26,16],[36,30,14],[40,33,15],[31,29,13],[45,29,14],[44,20,13],[34,37,13],[40,40,13],[4,46,10]]){const [x,z]=P(u,v);p.tree(x,z,{kind:'round',h,ink:['#5c7a3c','#54713a','#668244'][h%3]})}
  for(const [x,z,h] of [[-54,-2,15],[-57,4,14],[-52,4,13],[-59,-4,15],[-55,-8,14],[-61,1,13],[-50,7,11]])p.tree(x,z,{kind:'round',h,ink:['#5c7a3c','#54713a','#668244'][h%3]})
  void ground
}

export const castle=surveyed({
  id:'saintaignan',name:['Château de Saint-Aignan','Schloss Saint-Aignan'],place:['Saint-Aignan-sur-Cher, France','Saint-Aignan-sur-Cher, Frankreich'],spot:[1.3742,47.2696],zero:99,survey:170,office:'fr',park:110,reach:140,themes:[['5',['Renaissance','Renaissance']]],
  clear:clearOf([...BARE,ring([[24,14],[52,14],[52,46],[24,46]])]),land:(x,z,y)=>within(stairs,x,z)?Math.min(y,-11.5):y,
  woods:[250,.03],look:{loose:true,wall:['#d9d0ba',6],trim:'#ddd2bd',eaves:(x,y,z)=>Math.hypot(x-10,z-5)<62?.32:0,windows:{wide:1,high:1.5,every:9,story:3.4},parts:[]},
  more,
  about:['The ground, trees and town houses come from the laser survey of the French mapping agency, and so do the places, eaves and ridges of the castle. Fronts, windows, dormers, chimneys and roofs are drawn by hand after photographs. Of the fronts to the inner terrace and to the esplanade there were only distant views, so their windows are partly estimated. The broken walls on the wooded mound hide under trees; their course and height are estimated. Carvings are simplified. The inside is not shown.','Gelände, Bäume und Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso Lage, Traufen und Firste des Schlosses. Fronten, Fenster, Gauben, Kamine und Dächer sind von Hand nach Fotografien gezeichnet. Von den Fronten zur inneren Terrasse und zur Esplanade gab es nur Ansichten aus der Ferne, ihre Fenster sind daher zum Teil geschätzt. Die zerbrochenen Mauern auf dem bewachsenen Hügel liegen unter Bäumen; ihr Verlauf und ihre Höhe sind geschätzt. Der Bauschmuck ist vereinfacht. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The Renaissance wings, the stables and the remains of the medieval castle.','Die Flügel der Renaissance, die Stallungen und die Reste der mittelalterlichen Burg.']]],
  mini:{view:[[5,4,-2],195,26,150],foot:-14},home:[[20,2,2],186,17,88],
  sights:[[['Court','Hof'],[20,6,0],228,6,42],[['Above the town','Über der Stadt'],[28,0,14],195,8,95],[['Chapel and bastion','Kapelle und Bastei'],[62,0,12],105,2,58],[['From the Cher','Vom Cher'],[36,2,-6],20,6,95],[['Hagard tower','Hagard-Turm'],[-38,6,-36],72,4,38],[['From above','Von oben'],[2,0,-4],170,48,150]],
  story:[['Count Eudes I of Blois founded a castle on this rock above the Cher in the 10th century. In 1037 Foulques Nerra of Anjou besieged it; its lord Geoffroy de Donzy died as a prisoner at Loches. The round Hagard tower is probably what remains of this first castle.','Graf Eudes I. von Blois gründete im 10. Jahrhundert eine Burg auf diesem Felsen über dem Cher. 1037 belagerte sie Foulques Nerra von Anjou; ihr Herr Geoffroy de Donzy starb als Gefangener in Loches. Der runde Hagard-Turm ist wahrscheinlich der Rest dieser ersten Burg.'],
    ['Claude de Husson built a house in the new style of the Renaissance between 1520 and 1537. The Beauvilliers, who held the castle from 1537 to the Revolution, added the wing above the river. After 1830 the octagonal tower and later the stair tower were built. The castle is private; the court and the terrace are open to visitors.','Claude de Husson baute zwischen 1520 und 1537 ein Haus im neuen Stil der Renaissance. Die Beauvilliers, denen das Schloss von 1537 bis zur Revolution gehörte, fügten den Flügel über dem Fluss hinzu. Nach 1830 entstanden der achteckige Turm und später der Treppenturm. Das Schloss ist in Privatbesitz; Hof und Terrasse stehen Besuchern offen.']],
  sources:[['Ministry of Culture: Saint-Aignan, a walk through the town (French)','https://www.culture.gouv.fr/Media/medias-creation-rapide/Parcours-Saint-Aignan.pdf'],['Ministry of Culture: Château de Saint-Aignan (French)','https://pop.culture.gouv.fr/notice/merimee/PA00098563']]
})
