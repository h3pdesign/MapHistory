import {surveyed} from './survey.js'
import {drum,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,BRICK,CLOTH,frame,LEAVES,PLAIN,RUBBLE,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the north wall to the east-north-east, v from there
// along the wing to the town. 0 is the court, 89 m above the sea; the town lies some 45 m lower.
const D=turned(-17,-17.5,66),{P,F,box,ring}=D
const STONE='#ddd2b9',TRIM='#efe7d3',WALL='#cfc2a6',REDS='#c78f7b',SLATES='#59606b',LEAD='#7d8791',PANE='#e9e6dc',HEDGE='#4b6236'
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-34.5,-12.5],[21,-38],[43,7],[37,13],[7.5,24],[-6,34],[-14,30]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
/** Bearing on the map of a bearing in the plan: 0 to -v, 90 to +u, 180 to +v. */
const bear=a=>(a-24+360)%360

function more(k,ground){k.using({ink:STONE,kind:RUBBLE},()=>{const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:'#e7dec8',trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#b9ad92'}),t=tools(k,m,o)
  wing(k,m,o,t);court(k,m,o,t);pavilion(k,m,o,t);walls(k,m,o,t);gate(k,m,o,t);k.using({loose:true},()=>grounds(k,m,o,t,ground))
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Light stones around an opening, long and short in turn. */
  const chain=(f,u,y0,y1,w,{from=0,lintel=true}={})=>loose(TRIM,PLAIN,()=>{const h=.42,n=Math.max(1,Math.round((y1-y0)/h)),e=(y1-y0)/n;for(let i=0;i<n;i++)for(const s of [-1,1]){const a=u+s*(w/2+from),b=u+s*(w/2+(i%2?.62:.34));block(f,Math.min(a,b),Math.max(a,b),y0+i*e+.015,y0+(i+1)*e-.015,.05)}if(lintel)block(f,u-w/2-.5,u+w/2+.5,y1,y1+.42,.06)})
  /** A window with its chain: c its middle in the plan. */
  const win=(f,c,y,w,h,{n=2,bars=[.62],kind='rect',panes=4,link=true}={})=>{const u=f.c?f.c(c):c;if(link)chain(f,u,y,y+h,w);loose(TRIM,PLAIN,()=>block(f,u-w/2-.3,u+w/2+.3,y-.24,y-.04,.12));return o.cross(f,u,y,w,h,{n:kind==='rect'?n:1,cross:kind==='rect'?bars:[],kind,rim:0,panes,post:.12,sill:false,ink:PANE,deep:.3})}
  const slit=(f,c,y,w=.5,h=.8)=>[[f.at(f.c?f.c(c):c),y,'rect',w,h,.4,'dark']]
  /**
   * A round tower: win [bearing in the plan, middle height, w, h, lights]; dark: small holes; cone of slate from eaves to top.
   */
  function tower(u,v,r,{y0=-14,eaves,top,win:list=[],dark=[],belt=[],ink=STONE,scars=0}){
    const [x,z]=P(u,v),all=[...list,...dark.map(([b,y,w=.45,h=.7])=>[b,y,w,h,0])],flat=new Map();for(const [b,,w] of all)flat.set(b,Math.max(flat.get(b)||0,w+.6))
    k.using({ink},()=>k.solid(drum(x,z,r,[...flat].map(([b,w])=>[bear(b),w]),36),y0,eaves,{openings:all.flatMap(([b,y,w,h,n])=>{const f=side(x,z,r,bear(b),flat.get(b)),c=f.long/2;return n?(chain(f,c,y-h/2,y+h/2,w),o.cross(f,c,y-h/2,w,h,{n,cross:h>2?[.62]:[],rim:0,panes:h>1.5?4:3,post:.12,sill:false,ink:PANE})):[[f.at(c),y-h/2,'rect',w,h,.4,'dark']]})}))
    for(const [y,q=.14] of belt)loose(WALL,PLAIN,()=>k.cone(x,z,r+q,r+q*.3,y-.18,y+.14,36))
    // Rough stones that stand out of the shaft.
    if(scars)loose('#b9ab8e',PLAIN,()=>{for(let i=0;i<scars;i++){const b=175+k.roll()*140,f=side(x,z,r-.05,bear(b),.4),y=eaves-1.5-k.roll()*(eaves+6);if(all.some(q=>Math.abs(q[0]-b)<16&&Math.abs(q[1]-y)<1.8))continue;block(f,.05,.35,y,y+.26,.18)}})
    if(top){loose(TRIM,PLAIN,()=>k.cone(x,z,r+.05,r+.22,eaves-.25,eaves,36));const h=top-eaves;o.bell(x,z,[[r+.5,eaves-.12],[r*.84,eaves+h*.17],[r*.42,eaves+h*.58],[.12,top]]);loose(LEAD,PLAIN,()=>{k.cone(x,z,.22,.1,top-.5,top+.3,8);k.cone(x,z,.06,.02,top+.3,top+1,5)})}
    return [x,z]
  }
  const stack=(u,v,l,w,y0,y1,{ink='#cba18b',kind=BRICK,pots=0}={})=>{const [x,z]=P(u,v),g=frame(x,z,D.turn);k.using({ink,kind},()=>k.box(g,l,w,y0,y1-.3));loose(ink,PLAIN,()=>{k.box(g,l+.2,w+.2,y1-.85,y1-.7);k.box(g,l+.24,w+.24,y1-.3,y1)});loose('#33302c',PLAIN,()=>k.box(g,l-.35,w-.35,y1-.05,y1+.03));if(pots)loose('#b9705a',PLAIN,()=>{for(let i=0;i<pots;i++){const [a,b]=l>w?P(u+(i-(pots-1)/2)*.55,v):P(u,v+(i-(pots-1)/2)*.55);k.cone(a,b,.17,.13,y1,y1+.7,7)}})}
  return {chain,win,slit,tower,stack}
}

/** The west front to the valley: four round towers with the wing between them. */
function wing(k,m,o,t){
  const {loose}=m,W=-8.7
  k.using(story(['West front','Westfront'],['The two towers in the middle date from the 13th century, those at the ends were rebuilt in the 15th. Then windows took the place of the arrow slits, and the wall between the towers got windows with crosses of stone.','Die beiden mittleren Türme stammen aus dem 13. Jahrhundert, die beiden äußeren wurden im 15. neu gebaut. Damals ersetzten Fenster die Schießscharten, und die Mauer dazwischen erhielt Fenster mit steinernen Kreuzen.']),()=>{
    t.tower(-8.5,1.3,3.45,{eaves:12.6,top:18,win:[[289,9.3,.8,1.4,1],[289,6,.95,2.3,1],[289,1.5,.95,2.2,1]]})
    t.tower(-10.8,18.6,4,{eaves:10.9,top:16.6,win:[[273,10,.75,1.1,1],[273,5.7,1,3.3,1],[273,-.2,.9,2,1]],dark:[[227,6.6,.6,1],[227,4.1,.5,.6],[300,2,.4,.6]],scars:80})
    t.tower(-9.9,32.4,3.75,{eaves:11.1,top:16.6,win:[[263,9.9,.75,1.2,1],[263,4.6,.8,2.4,1],[263,-.7,.85,2.1,1]],dark:[[218,5,.3,.8],[300,.5,.3,.8]],belt:[[2]],scars:70})
    t.tower(-8.2,45.2,4.2,{eaves:11.8,top:19.4,win:[[261,5.4,1.05,1.8,1],[168,10.2,1.6,2.2,2],[168,5.7,1.1,1.8,1],[90,5,1.1,1.8,1]],dark:[[195,-2.5,.25,1.2]]});t.stack(-9.8,46.7,1,1.3,13,16.6,{ink:'#d8cdb4',kind:ASHLAR})
    const w=west(W,1,33);k.solid(box(W,1.4,.3,18),-10,9.3,{openings:[...t.win(west(W,1.4,18),5.6,8.9-.6,.8,1.4,{n:1}).slice(0,0),...t.win(west(W,1.4,18),5.6,5.2,.95,2.3,{n:1}),...t.win(west(W,1.4,18),5.6,1.2,.95,2.1,{n:1}),...court1(k,m,o,t)]})
    k.solid(box(W,18,3.8,33),-10,7.8,{openings:[...t.win(west(W,18,33),23.7,3.8,1.6,2.9),...t.win(west(W,18,33),23.7,-1.1,1.5,2.4,{bars:[.55]}),...t.win(west(W,18,33),27.5,3.8,.85,2.9,{n:1}),...t.win(west(W,18,33),27.5,-1.1,.85,2,{n:1}),...court2(k,m,o,t)]})
    // Upper part of the west wall, higher than the court side.
    k.solid(box(W,1.4,-5,18),9.2,10.4);k.solid(box(W,18,-4.2,33),7.7,10.5,{openings:[...t.win(west(W,18,33),23.7,8.9,1.5,1.2,{bars:[],panes:2,link:false}),...t.win(west(W,18,33),27.5,8.9,.8,1.2,{bars:[],n:1,link:false})]})
    o.lines(w,[[10.15,.25,.2]])
    // Low spur wall with a buttress between the middle towers.
    k.solid(box(-11.4,22,-8.6,29),-14,-1.9);k.solid(box(-9.7,25.2,-8.6,26.6),-3,2);
    // Roofs: the lower one over the brick wing, the high one over the middle.
    const p=(u,v,y)=>at(P(u,v),y),S={ink:SLATES,kind:SLATE},slope=(q)=>{k.using(S,()=>{for(let i=0;i<q.length-1;i++){const [a,b,c,d]=[q[i][0],q[i][1],q[i+1][1],q[i+1][0]];o.up(a,b,c,d)}});}
    slope([[p(-9.2,1.2,10),p(-9.2,18,10)],[p(-3.1,1.2,16.4),p(-3.1,18,16.4)],[p(.1,1.2,10.4),p(.1,18,10.4)]]);slope([[p(-9.2,18,10.2),p(-9.2,38,10.2)],[p(-2.1,18,18.4),p(-2.1,38,18.4)].map((q,i)=>i?p(-2.1,34.5,18.4):q),[p(4.3,18,7.5),p(4.3,38,7.5)]])
    k.using({ink:WALL},()=>{const g=north(1.4,W,.1);k.plate(g.frame(g.long/2,-.3),[[-4.35,9.2],[4.35,9.2],[4.35,10.3],[1.4+0,16.3].map((q,i)=>i?16.2:g.c(-3.1)-g.long/2),[-4.35,10.2]],[],.6)})
    for(const v of [18,34]){const g=v<20?north(v,-9,4.2):south(v-.3,-9,4.2),q=g.c(-2.1)-g.long/2,s=v<20?1:-1;k.using({ink:'#c9bda3',kind:PLAIN},()=>k.plate(g.frame(g.long/2,-.2),s>0?[[-6.6,7.4],[6.6,10],[q,18.2]]:[[-6.6,10],[6.6,7.4],[q,18.2]],[],.4))}
    loose('#b98a6c',PLAIN,()=>{k.beam(p(-3.1,1.2,16.45),p(-3.1,18,16.45),.3,.22);k.beam(p(-2.1,18,18.45),p(-2.1,34.4,18.45),.3,.22)})
    t.stack(-3,11.6,1.3,2,15,18.9,{pots:3});t.stack(-8.2,-1.2,1.1,1.3,11.5,17.4);t.stack(-7.4,22.4,1.4,1.3,9,17.4);t.stack(-7,34.6,1.1,1.1,9.5,16,{pots:1});for(const v of [18.4,24,33.4])t.stack(-2.4,v,.9,1.3,17.4,19.9)
    for(const v of [18.9,23.6])t.stack(.6,v,1.5,.9,10,19.6)
  })
}
/** Openings of the brick wing to the court: two pairs of windows with crosses of stone. */
function court1(k,m,o,t){const f=east(.3,1.4,18);return [11.7,5.4].flatMap(v=>[...t.win(f,v,4.6,1.45,2.3),...t.win(f,v,1.1,1.45,2,{bars:[.55]})])}
/** The same of the middle wing of light stone. */
function court2(k,m,o,t){const f=east(3.8,18,33),O=[];for(const v of [21.3,25.9,30.5]){O.push(...t.win(f,v,3.55,1.3,3.1,{bars:[.58],panes:5}));if(v>30)O.push(...t.win(f,v,.2,1.7,2.5,{kind:'segment',panes:4}));else O.push(...t.win(f,v,.55,1.3,1.9,{kind:'segment',panes:3}))}return O}

/** The court side: brick wing with its stair tower, and the plain middle wing with its dormers. */
function court(k,m,o,t){
  const {loose,block}=m
  k.using(story(['Brick wing and stair tower','Backsteinflügel und Treppenturm'],['Red brick with corners of light stone, a balustrade and dormers of late Gothic: the wing of the 15th century. Its eight-sided stair tower carries a smaller round turret on its shoulder.','Roter Backstein mit Ecken aus hellem Stein, eine Balustrade und spätgotische Gauben: der Flügel des 15. Jahrhunderts. Auf der Schulter des achteckigen Treppenturms sitzt ein kleinerer runder.']),()=>{
    const f=east(.3,1.4,13.4),holes=[11.7,5.4]
    // Skin of brick between the windows, before the wall of stone.
    loose(REDS,BRICK,()=>{for(const [y0,y1] of [[-.3,.75],[3.55,4.25],[7.4,8.35]])block(f,.6,f.long,y0,y1,.045);const e=.75+.35;let a=.6;for(const v of [...holes].sort((p,q)=>q-p)){const c=f.c(v);block(f,a,c-e,-.3,8.35,.045);a=c+e}block(f,a,f.long,-.3,8.35,.045)})
    m.quoins(f,f.long,-.2,8.3,{w:.7});o.lines(f,[[.2,.3,.16],[4.1,.2,.14],[8.3,.25,.2],[9.2,.35,.34]]);loose(TRIM,PLAIN,()=>{block(f,0,f.long,8.5,9.25,.1);for(let i=0;i<26;i++){const c=(i+.5)*f.long/26;block(f,c-.14,c+.14,8.6,9.15,.24)}})
    // Hoods over the windows.
    for(const v of holes)for(const y of [6.95,3.15])loose(TRIM,PLAIN,()=>{const c=f.c(v);block(f,c-1.35,c+1.35,y+.4,y+.56,.2);for(const s of [-1.27,1.27])block(f,c+s-.1,c+s+.1,y-.1,y+.42,.17)})
    // Balustrade of pierced stone: small rings between rails.
    loose(TRIM,PLAIN,()=>{block(f,0,f.long,9.5,9.66,.3,.12);block(f,0,f.long,10.4,10.56,.32,.1);const n=17,e=f.long/n;for(let i=0;i<n;i++){const c=(i+.5)*e;m.arch(f.part(0,f.long,.2),c,10.02,10.02,.2,.14,.1,8,0,360);block(f,i*e-.05,i*e+.05,9.6,10.45,.28,.14)}})
    for(const v of holes){const [x,z]=P(.42,v);o.lucarne(x,z,bear(90),9.5,{w:2.3,h:3,rows:[[.6,1.9]],wide:1.3,crest:3.9,deep:3.6,cross:[.55]})}
    for(const v of [2,8.6]){const [x,z]=P(.45,v);o.pinnacle(x,9.5,z,2.6,.2)}
    // Stair tower: eight sides of brick with quoins of stone.
    const c=P(1.55,15.1),r=1.9,o8=round(...c,r,8,bear(22.5)),fs=o8.map((_,i)=>i),face8=i=>{const a=o8[i],b=o8[(i+1)%8];return side((a[0]+b[0])/2,(a[1]+b[1])/2,0,Math.atan2((a[0]+b[0])/2-c[0],-((a[1]+b[1])/2-c[1]))*57.2958,Math.hypot(a[0]-b[0],a[1]-b[1]))},look=f=>((Math.atan2(f.n[0],-f.n[1])*57.2958+24+720)%360),F8=fs.map(face8),near=(f,b)=>Math.abs((look(f)-b+540)%360-180)<20
    k.using({ink:REDS,kind:BRICK},()=>k.solid(o8,-1,13.6,{openings:F8.flatMap(f=>near(f,90)?[[f.at(f.long/2),.45,'round',.95,2.2,.4,'door'],...[5.3,11.3].flatMap(y=>o.cross(f,f.long/2,y,.62,1.5,{n:1,cross:[.5],rim:.16,panes:2,sill:false}))]:near(f,45)?[3.4,8.4].flatMap(y=>o.cross(f,f.long/2,y,.55,1.1,{n:1,cross:[],rim:.16,panes:2,sill:false})):near(f,135)?[7,12].flatMap(y=>o.cross(f,f.long/2,y-.2,.5,1,{n:1,cross:[],rim:.16,panes:2,sill:false})):[])}))
    for(const f of F8){if(!(look(f)<190||look(f)>330))continue;m.quoins(f,0,-.2,13.2,{w:.42});m.quoins(f,f.long,-.2,13.2,{w:.42});o.lines(f,[[-.2,.5,.12],[4.6,.18,.12],[8.9,.18,.12],[13.2,.4,.28]])}
    {const f=F8.find(f=>near(f,90)),u=f.long/2;loose(TRIM,PLAIN,()=>{m.arch(f,u,.45,2.2,.5,.22,.16,8);for(const s of [-.74,.74])block(f,u+s-.13,u+s+.13,.1,4,.2);block(f,u-.9,u+.9,3.05,3.25,.22);block(f,u-.62,u+.62,3.3,4.3,.1);for(let i=0;i<2;i++)block(f,u-1.2-i*.3,u+1.2+i*.3,-.3,.42-i*.2,.4+i*.35)})}
    const spire=(ring,y,top,q=.3)=>k.using({ink:SLATES,kind:SLATE},()=>{const a=ring.map(([x,z])=>[c[0]+(x-c[0])*(1+q/r),z=c[1]+(z-c[1])*(1+q/r)]),b=ring.map(([x,z])=>[c[0]+(x-c[0])*.8,c[1]+(z-c[1])*.8]),h=(top-y)*.18;a.forEach((s,i)=>{const j=(i+1)%8;o.up(at(s,y),at(a[j],y),at(b[j],y+h),at(b[i],y+h));o.up(at(b[i],y+h),at(b[j],y+h),[c[0],top,c[1]])});k.lid(a,y,[],true)});spire(o8,13.5,19.2);m.finial(c[0],19.1,c[1],2)
    const q=P(2.75,17.6);k.using({ink:REDS,kind:BRICK},()=>{const g=side(...q,1.05,bear(80),.95);k.solid(drum(...q,1.05,[[bear(80),.95]],20),7.4,13.9,{openings:[9.6,12].flatMap(y=>o.cross(g,.475,y,.45,1,{n:1,cross:[],rim:.15,panes:0,sill:false}))})});loose(TRIM,PLAIN,()=>{k.cone(...q,.25,.75,5.6,6.5,16);k.cone(...q,.8,1.2,6.4,7.4,20);k.cone(...q,1.25,1.1,7.4,7.6,20);k.cone(...q,1.05,1.3,13.7,13.95,20)});o.bell(...q,[[1.4,13.9],[.85,14.8],[.06,18.4]],{n:20});loose(LEAD,PLAIN,()=>k.cone(...q,.1,.02,18.3,19.3,5))
    // Short wall that carries the stair against the wing.
    k.solid(box(-.5,13.2,.6,18.2),-1,10.2)
  })
  k.using(story(['Middle wing','Mittelflügel'],['Light stone with tall windows and dormers under flat gables, plainer than the brick wing beside it.','Heller Stein mit hohen Fenstern und Gauben unter flachen Giebeln, schlichter als der Backsteinflügel daneben.']),()=>{
    const f=east(3.8,18,33);o.lines(f,[[2.95,.2,.08],[3.3,.14,.06],[7.35,.2,.14],[7.55,.35,.34]])
    for(const v of [21.3,25.9,30.5]){const [x,z]=P(3.95,v);o.lucarne(x,z,bear(90),7.8,{w:2.1,h:2.6,rows:[[.45,1.9]],wide:1.15,crest:1.05,deep:2.6,cross:[.55],fancy:false});loose(TRIM,PLAIN,()=>{const g=side(x,z,0,bear(90),2.1);for(const s of [.2,1.9])block(g,s-.17,s+.17,7.85,10.4,.08);block(g,-.15,2.25,10.4,10.65,.28)})}
  })
}

/** The south pavilion of the 17th century. */
function pavilion(k,m,o,t){
  const {loose,block}=m,W=-9,E=7.8,N=32.6,S=43.6,Y=8.5
  k.using(story(['South pavilion','Südpavillon'],['A building of the 17th century with tall windows to the town, on the old wall of the castle.','Ein Bau des 17. Jahrhunderts mit hohen Fenstern zur Stadt, auf der alten Mauer der Burg.']),()=>{
    const s=south(S,W,E),e=east(E,N,S),w=west(W,N,S);k.solid(box(W,N,E,S),-12,Y,{openings:[...[-2.3,1.5,5.3].flatMap(u=>t.win(s,u,4.2,1.55,3.4,{bars:[.55],panes:6})),...t.win(s,-1.9,-.3,1.3,2.6,{kind:'segment'}),...[35.4,40.2].flatMap(v=>[...t.win(e,v,3.6,1.4,3.2,{bars:[.55],panes:5}),...t.win(e,v,.5,1.4,2,{kind:'segment'})]),...t.win(w,38.3,3,1.6,3.3,{panes:5}),...t.win(w,38.3,-2.2,1.6,3,{panes:5}),...t.win(w,38.3,6.95,.01,.01,{link:false}).slice(0,0)]})
    o.lines(s,[[3.45,.25,.12],[7.9,.2,.16],[8.15,.35,.36]],{from:4.4});o.lines(e,[[2.95,.2,.08],[7.9,.2,.16],[8.15,.35,.36]]);m.quoins(s,s.long,3.8,7.8,{w:.8});m.quoins(e,0,3.8,7.8,{w:.8});o.lines(north(N,3.8,E),[[8.15,.35,.36]])
    k.using({ink:STONE,kind:RUBBLE},()=>k.plate(w.frame(w.long/2,-.35),[[-5.5,Y-.1],[5.5,Y-.1],[5.5,8.9],[0,14.9],[-5.5,8.9]],[],.7));loose(TRIM,PLAIN,()=>{const q=(v,y)=>at(P(W+.3,v),y);k.beam(q(N-.1,8.9),q(38.1,15),.8,.2);k.beam(q(S+.1,8.9),q(38.1,15),.8,.2)})
    o.hip([P(W+.4,N-.45),P(E+.4,N-.45),P(E+.4,S+.45),P(W+.4,S+.45)],P(W+.4,38.1),P(5,38.1),Y,14.7,{gables:[1,0],over:.05,ridge:'#b98a6c'})
    for(const u of [-3.4,.4,4.2]){const [x,z]=P(u,41.6);loose(LEAD,PLAIN,()=>k.polygon([P(u-.35,41.95),P(u+.35,41.95)].map(q=>at(q,10.55)).concat([[x,11.35,z]])))}
    t.stack(6.9,38.1,1.3,.9,9,17,{ink:'#c5baa2',kind:ASHLAR});k.solid(box(5.8,S-.1,7.5,S+1),-12,3.4);k.solid(box(E-.1,41.8,10.2,45.6),-12,1.9)
  })
}

/** Towers and walls to the north and the east, with the gate, and the terrace wall to the town. */
function walls(k,m,o,t){
  const {loose,block}=m
  k.using({...story(['North and east walls','Nord- und Ostmauer'],['Towers without roofs and walls more than ten metres high close the court towards the hill.','Türme ohne Dach und Mauern von mehr als zehn Metern Höhe schließen den Hof zum Berg hin ab.']),ink:WALL},()=>{
    for(const [u,v,r] of [[17,.6,3.65],[37.2,.7,3.9],[37.5,21.4,3.95]]){const [x,z]=P(u,v);t.tower(u,v,r,{y0:-13,eaves:10.6,ink:WALL,dark:u<20?[]:[[90,3,.25,1.2]]});loose('#a59a80',CLOTH,()=>k.lid(round(x,z,r-.1,30),10.63));loose(WALL,RUBBLE,()=>k.band(round(x,z,r,36),0,1e3,-.55,0,10.55,11.05))}
    k.solid(box(-.2,.6,34.5,2.3),-9,10.4)
    const f=east(36.5,2.5,35),g=f.c(6.6);k.solid(box(34.6,2.5,36.5,35),-10,10.4,{openings:[[f.at(g),-.6,'pointed',1.9,3.4,1.6,'door'],...[-.55,.55].map(s=>[f.at(g+s*1.5),3.6,'rect',.28,4,.5,'stone']),[f.at(f.c(31.4)),3.4,'rect',.6,4.4,.3,'stone']]})
    loose(TRIM,PLAIN,()=>{m.arch(f,g,-.6,1.9,1,.35,.16,8);for(const s of [-1,1])block(f,g+s*1.5-.2,g+s*1.5+.2,-.8,7.8,.1);block(f,g-1.7,g+1.7,7.8,8.1,.18);block(f,g-1.3,g+1.3,3.3,3.5,.14)})
    // Lighter stones along the tops, where the walls have weathered.
    loose('#a99e84',PLAIN,()=>{block(north(.6,-.2,34.5),0,34.6,10.38,10.6,.05,-1.75);block(f,0,f.long,10.38,10.6,.05,-1.95)})
  })
  k.using({...story(['Terrace','Terrasse'],['The south wing that stood here is gone. Its outer wall now carries a terrace with lime trees.','Der Südflügel, der hier stand, ist verschwunden. Seine Außenmauer trägt heute eine Terrasse mit Linden.']),ink:WALL},()=>{
    k.solid(box(7.8,45.6,19.8,47.4),-13,1.2);k.solid(box(18.4,44,19.8,46),-13,1.2);k.solid(box(19.6,44,35,45.4),-13,1.1);loose(TRIM,PLAIN,()=>{block(south(47.4,7.8,19.8),0,12,1.15,1.35,.1,-.7);block(south(45.4,19.8,35),0,15.2,1.05,1.25,.1,-.7)});k.solid(box(7.8,43,19.8,45.7),-13,.05);for(const u of [23.5,29])k.solid(box(u,45.3,u+1.2,46.1),-13,-1.5)
  })
}

/** Gatehouse and round tower at the south-east corner. */
function gate(k,m,o,t){
  const {loose,block}=m
  k.using(story(['South-east tower','Südostturm'],['A round tower with a house of the 15th century behind it. A bridge of stone leads from its foot over the ditch.','Ein runder Turm mit einem Haus des 15. Jahrhunderts dahinter. Von seinem Fuß führt eine steinerne Brücke über den Graben.']),()=>{
    t.tower(38.7,43.7,4.05,{eaves:9.4,top:17,win:[[157,7.9,1.35,1.9,2],[130,4.5,1.2,1.5,1],[192,1.3,1.2,1.5,1]],dark:[[118,-3.6,.6,.7],[150,-2.6,.4,.6]]});t.stack(35.6,44.2,1,1.5,8.5,16.2,{ink:'#d3c6ab',kind:ASHLAR})
    const U=32,E=41.6,N=34.9,S=41.4,e=east(E,N,S),n=north(N,U,E),w=west(U,N,S);k.solid(box(U,N,E,S),-13,9.4,{openings:[...t.win(e,37.9,6.8,.8,1.2,{n:1,bars:[]}),...t.win(e,37.9,3.4,.8,1.2,{n:1,bars:[]}),...t.win(e,37.9,-.3,1,1.4,{n:1,bars:[]}),...t.slit(e,38.4,-5.9,.3,.8),...t.win(n,39.6,2.9,1.1,1.3,{bars:[]}),...t.slit(n,39.9,6.4,.5,1.4),...t.win(w,37,4.2,1.3,2.2),...t.win(w,37,.9,1.3,2,{bars:[.55]}),...t.win(n,33.3,4.2,1,2,{n:1}),[n.at(n.c(33.3)),.15,'rect',1.1,2.3,.4,'door']]})
    k.plate(e.frame(e.long/2,-.35),[[-3.25,9.3],[3.25,9.3],[3.25,9.9],[0,15],[-3.25,9.9]],[],.7);loose(TRIM,PLAIN,()=>{const q=(v,y)=>at(P(E-.35,v),y);k.beam(q(N-.1,9.8),q(38.15,15.1),.85,.2);k.beam(q(S+.1,9.8),q(38.15,15.1),.85,.2);const c=e.c(37.9);block(e,c-.6,c+.6,10.2,12.4,.05);block(n,0,n.long,9.2,9.45,.2)});loose('#363e45',PLAIN,()=>{const c=e.c(37.9);block(e,c-.4,c+.4,10.5,12.1,.07)});m.quoins(e,e.long,-9,9.2,{w:.6});m.quoins(e,0,-9,9.2,{w:.6})
    o.hip([P(U-.1,N-.35),P(E-.6,N-.35),P(E-.6,S+.35),P(U-.1,S+.35)],P(34.4,38.15),P(E-.6,38.15),9.4,14.7,{gables:[0,1],over:.1})
    // Bridge over the ditch.
    const f=F(58.6,42.6,42.5,49);k.using({ink:WALL},()=>{const L=f.long,O=[[-0.01,-8.7],[L,-8.7]],a=[];for(let i=0;i<=10;i++){const q=Math.PI*i/10;a.push([L*.56-Math.cos(q)*3.6,-13+Math.sin(q)*3.4])}k.plate(f.frame(L/2,-1.6),[[0,-17],...a.map(q=>q).flatMap((q,i)=>i?[q]:[[q[0],-17],q]),[a.at(-1)[0],-17],[L,-17],[L,-8.7],[0,-8.7]].map(([u,y])=>[u-L/2,y]),[],3.4);for(const s of [.1,-3.3])k.solid([f.at(0,s),f.at(L,s),f.at(L,s-.4),f.at(0,s-.4)].reverse(),-8.8,-7.8);void O})
  })
}

function grounds(k,m,o,t,ground){
  const {loose,block}=m,Y=.22
  loose('#d8cba9',CLOTH,()=>{k.lid(ring([[.4,2.4],[34.5,2.4],[34.5,34.8],[32,34.8],[32,44],[7.9,44],[7.9,32.6],[3.9,32.6],[3.9,18],[.4,18]]),Y);k.lid(ring([[36.6,4],[58,4],[58,8.2],[36.6,8.2]]),(x,z)=>ground(x,z)+.08)})
  // Parterre: four beds with hedges, cones of box and the well in the middle.
  const cx=19.5,cv=22.4
  for(const a of [-1,1])for(const b of [-1,1]){const q=[[1.3,8.8],[1.3,5.2],[3,4.8],[3.4,3.4],[5,3],[5.2,1.3],[6.2,1.3],[6.2,8.8]].map(([u,v])=>[cx+a*u,cv+b*v]);loose('#7a8d50',LEAVES,()=>k.solid(ring(q),Y,Y+.12));loose(HEDGE,LEAVES,()=>q.forEach((p,i)=>{const r=q[(i+1)%q.length],A=P(...p),B=P(...r);k.beam([A[0],Y+.3,A[1]],[B[0],Y+.3,B[1]],.45,.6)}));loose('#9a8fa5',LEAVES,()=>{for(let i=0;i<5;i++){const [x,z]=P(cx+a*(4.6+k.roll()),cv+b*(4.4+i*.8));k.cone(x,z,.3,.15,Y,Y+.55,6)}});const [x,z]=P(cx+a*6,cv+b*9.4);loose(HEDGE,LEAVES,()=>{k.cone(x,z,.95,1.05,Y,Y+1,10);k.cone(x,z,1.05,.7,Y+1,Y+2.1,10);k.cone(x,z,.7,.1,Y+2.1,Y+2.7,10)})}
  {const [x,z]=P(cx,cv);loose(TRIM,PLAIN,()=>{k.cone(x,z,1.7,1.7,Y,Y+.55,16);k.cone(x,z,.25,.2,Y+.5,Y+1.5,8);k.cone(x,z,.3,.8,Y+1.4,Y+1.75,12)});loose('#5b7a7a',WATER,()=>k.cone(x,z,1.4,1.4,Y+.5,Y+.58,14))}
  // Lime trees cut to a block on the terrace.
  for(const u of [11,15,19,24.5,28.5])for(const v of [40,43]){const [x,z]=P(u,v);loose('#6d5c46',PLAIN,()=>k.cone(x,z,.16,.12,0,2,6));loose('#4f6a35',LEAVES,()=>{k.cone(x,z,1.4,2.2,1.6,2.8,9);k.cone(x,z,2.2,1.9,2.8,4.1,9);k.cone(x,z,1.9,.5,4.1,5.1,9)})}
  // Lower terraces: walls and the small watch tower at their corner, on the map.
  k.using({ink:WALL,kind:RUBBLE,loose:false},()=>{const wall=(a,b,y,w=.6)=>{const f=side((a[0]+b[0])/2,(a[1]+b[1])/2,0,0,1),l=Math.hypot(b[0]-a[0],b[1]-a[1]),g=frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],-(b[1]-a[1]))*57.2958);void f;k.box(g,l,w,-19,y)};wall([34,38.3],[55,31],-9);wall([55,31],[41.5,9.5],-8);wall([1,37.5],[27,28.6],-10);wall([28,29],[31.4,37],-9.2);k.solid(round(32.2,39,1.75,18),-19,-6.4,{openings:[[bear(150),-9.6,'rect',.6,.9,.4,'dark']]});loose('#8f866f',PLAIN,()=>k.cone(32.2,39,1.85,1.85,-6.45,-6.2,18))})
  loose(HEDGE,LEAVES,()=>{for(const [x,z,h] of [[21,23.5,2.2],[24,22.4,2.4],[27,21.4,2],[12,26,1.4]]){const y=ground(x,z);k.cone(x,z,.7,.8,y,y+h*.4,9);k.cone(x,z,.8,.15,y+h*.4,y+h,9)}})
  void block
}

export const castle=surveyed({
  id:'luynes',name:['Château de Luynes','Schloss Luynes'],place:['Luynes, France','Luynes, Frankreich'],spot:[.55329,47.38638],zero:89,survey:170,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf([...BARE,box(36,-2,62,12),box(36,34,60,52)]),
  level:[[box(1,3.4,33.5,42.6),.15],[box(-5,4,1,40),-.2],[box(-9.5,2,-7.4,30),(x,z,h)=>Math.min(h,-3)],[box(-4,42.8,31,47),-7]],
  look:{loose:true,wall:['#e4dbc6',6],trim:'#ebe3d2',windows:{wide:.9,high:1.5,every:6.5,story:3.2},parts:[]},
  more,
  about:['The ground, trees and the houses of the town come from the laser survey of the French mapping agency, and so do the outline of the castle and the heights of its walls and roofs. Fronts, windows, dormers and chimneys are drawn by hand after photographs, to about half a metre. The points of the round towers, which the laser misses, are measured in photographs. Estimated are parts of the south pavilion and of the south-east house that trees hide on the court side. The castle is private, and the inside is not shown.','Gelände, Bäume und die Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Schlosses und die Höhen der Mauern und Dächer. Fronten, Fenster, Gauben und Kamine sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Spitzen der Rundtürme, die der Laser nicht erfasst, sind in Fotografien gemessen. Geschätzt sind Teile des Südpavillons und des Hauses im Südosten, die zum Hof hin von Bäumen verdeckt sind. Das Schloss ist in Privatbesitz, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle on its spur above the town.','Das Schloss auf seinem Sporn über der Stadt.']]],
  mini:{view:[[-8,2,0],250,20,150],foot:-9},home:[[-10,3,4],236,9,125],cover:[[-10,4,4],240,8,105],
  sights:[[['West front','Westfront'],[-16,4,2],248,3,80],[['Court','Hof'],[-9,6,2],108,14,40],[['Brick wing','Backsteinflügel'],[-13,7,-9],85,10,28],[['Front to the town','Stadtseite'],[8,2,14],158,6,95],[['Gate and ditch','Tor und Graben'],[24,3,-8],62,12,60],[['From above','Von oben'],[2,0,0],140,48,130]],
  story:[['A first castle was destroyed at the end of the 10th century in the war between Anjou and Touraine. A new one rose early in the 12th century and changed again and again.','Eine erste Burg wurde Ende des 10. Jahrhunderts im Krieg zwischen Anjou und Touraine zerstört. Zu Beginn des 12. Jahrhunderts entstand eine neue, die sich immer wieder veränderte.'],
    ['Its strongest side looks west, with four round towers of the 13th and 15th centuries. In the 15th century the wing of brick and stone with the stair tower was built in the court, in the 17th a pavilion to the south.','Ihre stärkste Seite blickt nach Westen, mit vier Rundtürmen aus dem 13. und 15. Jahrhundert. Im 15. Jahrhundert kam im Hof der Flügel aus Backstein und Stein mit dem Treppenturm hinzu, im 17. ein Pavillon im Süden.'],
    ['Early in the 17th century Charles d’Albert, favourite of Louis XIII, bought the castle. His son, the second Duke of Luynes, had much of the town rebuilt. The castle cannot be visited.','Zu Beginn des 17. Jahrhunderts kaufte Charles d’Albert, der Günstling Ludwigs XIII., das Schloss. Sein Sohn, der zweite Herzog von Luynes, ließ große Teile der Stadt umgestalten. Besichtigen kann man das Schloss nicht.']],
  sources:[['Ministry of Culture: château de Luynes (French)','https://www.pop.culture.gouv.fr/notice/merimee/PA00097847'],['Touraine Val de Loire: Luynes','https://www.tourainevaldeloire.com/en/discover/towns-and-villages/petites-cites-de-caractere-de-touraine/luynes/']]
})
