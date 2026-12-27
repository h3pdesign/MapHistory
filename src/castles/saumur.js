import {surveyed} from './survey.js'
import {drum,face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {ASHLAR,CLOTH,frame,grow,PAVING,PLAIN,SLATE,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 lies one metre under the platform before the front to the vines;
// the court lies 6.3 m higher. u runs along the wing above the Loire to the south-east, v from there to the gate.
const D=turned(0,0,128.5),{P,F,box,bear}=D,GATE=turned(-17.7,23.7,236)
const STONE='#efe8d6',TRIM='#e4dac4',SLATES='#646c78',LEAD='#7d8791',WALL='#d6ccb6',GOLD='#d8a636',WOODS='#77593f'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-14,-38],[2,-34],[32,-10],[32,4],[14,24],[4,34],[-12,34],[-36,36],[-38,30],[-24,14],[-36,8],[-36,-4],[-24,-22],[-20,-34]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z]
/** Faces by the side they look to; c gives the place along the face for u or v. */
const north=(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south=(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east=(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west=(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})
/** Corners for a roof whose ridge runs along v. */
const long=(a,b,c,d)=>[P(c,b),P(c,d),P(a,d),P(a,b)]

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#cbbfa4'}),t=tools(k,m,o)
  towers(k,m,o,t);loire(k,m,o,t);vines(k,m,o,t);gateWing(k,m,o,t);court(k,m,o,t);ramparts(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** Stones that carry the walk on the wall, each with a carved panel above. */
  const teeth=(f,y,{h=1.05,out=.5,every=.95,from=0,to=f.long,panel=.7}={})=>loose(TRIM,PLAIN,()=>{const n=Math.max(1,Math.round((to-from)/every));for(let i=0;i<n;i++){const u=from+(i+.5)*(to-from)/n;block(f,u-.21,u+.21,y-h*.45,y+.02,out,-.1,out*.6);block(f,u-.18,u+.18,y-h,y-h*.45,out*.62,-.1,.06);if(panel)block(f,u-.24,u+.24,y+.1,y+.1+panel,out+.1,out-.1)}})
  /** A roof over any ring that leans inwards to a line from r to s. */
  const tent=(ring,r,s,y,top,out=.3)=>{const c=grow(ring,out),d=([a,b],q)=>(a-q[0])**2+(b-q[1])**2,v=([a,b],h)=>[a,h,b],near=a=>d(a,r)<d(a,s)?r:s;k.using({ink:SLATES,kind:SLATE},()=>{c.forEach((p,i)=>{const q=c[(i+1)%c.length],a=near(p),b=near(q);a===b?o.up(v(p,y),v(q,y),v(a,top)):o.up(v(p,y),v(q,y),v(b,top),v(a,top))});k.lid(c,y,[],true)});if(d(r,s)>.01)loose(LEAD,PLAIN,()=>k.beam(v(r,top+.05),v(s,top+.05),.26,.2))}
  /** Eight sides whose faces look the way the walls of the castle do. */
  const eight=(x,z,r)=>round(x,z,r,8,bear(22.5))
  /** A round chimney of stone with a cap. */
  const pipe=(p,y0,y1,r=.36)=>loose(STONE,PLAIN,()=>{k.cone(...p,r*1.35,r*1.3,y0,y0+.7,8);k.cone(...p,r,r*.95,y0+.6,y1-.7,10);k.cone(...p,r*1.45,r*1.45,y1-.7,y1-.45,10);k.cone(...p,r*.95,r*.95,y1-.45,y1-.15,10);k.cone(...p,r*1.4,r*1.2,y1-.15,y1,10)})
  /** Battlements on stones along a face or a ring. */
  const battle=(ring,y,closed=true)=>k.parapet(ring,y,{closed,thick:.4,breast:.8,high:.85,merlon:1.15,gap:.7,loops:false})
  /** A tower of the castle: round below, eight-sided from 11 m up, with a walk under a tall roof. win: [bearing, y, w, h] on the upper part. */
  function tower([x,z],r,{y0,win=[],slit=[],ribs=1,open=true,top=39.3,tip=3}){
    const Y=11,S=15.7,C=24.6,ring=eight(x,z,r*1.045),flat=new Map();for(const [b,,w] of slit)flat.set(b,w+.5)
    k.solid(drum(x,z,r,[...flat],44),y0,Y,{openings:slit.map(([b,y,w,h,kind='rect',back='dark'])=>[side(x,z,r,b,flat.get(b)).at(flat.get(b)/2),y,kind,w,h,.5,back])});k.cone(x,z,r+.7,r+.02,y0,y0+3.6,44)
    loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.08,r+.34,Y-.35,Y-.05,44);k.cone(x,z,r+.34,r*.96,Y-.05,Y+.6,44)})
    const fs=facesOf(ring),near=(f,b)=>Math.abs(((f.turn+90-b)%360+540)%360-180)<20,O=[]
    for(const f of fs)for(const [b,y,w,h] of win)if(near(f,b))O.push(...o.cross(f,f.long/2,y,w,h,{n:2,cross:[.58],panes:4,rim:.24}))
    k.solid(ring,Y-.2,C+.1,{openings:O})
    for(const f of fs){
      const L=f.long,w=win.some(([b])=>near(f,b)),us=ribs>1&&!w?[.32,L*.36,L*.64,L-.32]:[.36,L-.36]
      o.lines(f,[[S,.26,.24]]);loose(STONE,ASHLAR,()=>{for(const u of us)block(f,u-.34,u+.34,Y+.3,C,ribs>1?.42:.24,-.1,ribs>1?.5:.3)})
      if(ribs>1)loose(TRIM,PLAIN,()=>{for(let i=0;i<us.length-1;i++){const a=(us[i]+us[i+1])/2,q=(us[i+1]-us[i])/2-.3;if(q>.15)m.arch(f,a,C-1.2,C-.75,Math.min(q,.62),.24,.45,6)}})
      teeth(f,C,{h:1,out:.6,every:.98,panel:0})
    }
    const wide=grow(ring,.6);k.solid(wide,C,26.4);loose(TRIM,PLAIN,()=>{for(const f of facesOf(wide))block(f,-.05,f.long+.05,C+.25,C+.45,.1)})
    const R=r*1.045,roof=(q,y)=>{o.bell(x,z,[[q,y],[q*.86,y+(top-y)*.09],[q*.44,y+(top-y)*.5],[.06,top]],{n:8});m.finial(x,top-.2,z,tip)}
    // The roof keeps the turn of the eight sides: k.cone starts at north, so the roof is laid as flat pieces.
    const pyramid=(q,y)=>k.using({ink:SLATES,kind:SLATE},()=>{const steps=[[q,y],[q*.84,y+(top-y)*.1],[.08,top]];for(let i=0;i<2;i++){const a=eight(x,z,steps[i][0]),b=eight(x,z,steps[i+1][0]);for(let j=0;j<8;j++){const n=(j+1)%8;o.up(at(a[j],steps[i][1]),at(a[n],steps[i][1]),at(b[n],steps[i+1][1]),at(b[j],steps[i+1][1]))}}k.lid(eight(x,z,q),y,[],true)});void roof
    if(open){battle(wide,26.4);pyramid(R-.25,26.5)}else{for(const f of facesOf(wide))loose('#363e45',PLAIN,()=>{for(const u of [f.long*.28,f.long*.72])block(f,u-.45,u+.45,26.3,27.3,.03)});k.solid(grow(ring,.55),26.3,27.6);pyramid(R+1.35,27.3)}
    loose(LEAD,PLAIN,()=>{for(const p of eight(x,z,open?R-.25:R+1.35)){const q=eight(x,z,(open?R-.25:R+1.35)*.84),i=0;void q;void i}});m.finial(x,top-.2,z,tip)
  }
  /** A roof given by its cut: [v, y] from one eave over the ridge to the other, between u0 and u1. */
  const cut=(u0,u1,list)=>{k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b,z]=list[i+1];o.up(at(P(u0,a),y),at(P(u1,a),y),at(P(u1,b),z),at(P(u0,b),z))}});k.using({ink:STONE,kind:ASHLAR},()=>{for(const u of [u0+.1,u1-.1]){const q=list.map(([v,y])=>at(P(u,v),y));k.polygon(q);k.polygon([...q].reverse())}})}
  const spire=(p,r,y0,y1,{n=8}={})=>{k.using({ink:SLATES,kind:SLATE},()=>{const q=[[r*1.25,y0-.25],[r*.95,y0+(y1-y0)*.1],[.06,y1]];for(let i=0;i<2;i++){const a=round(...p,q[i][0],n,bear(22.5)),b=round(...p,q[i+1][0],n,bear(22.5));a.forEach((c,j)=>{const e=(j+1)%n;o.up(at(c,q[i][1]),at(a[e],q[i][1]),at(b[e],q[i+1][1]),at(b[j],q[i+1][1]))})}k.lid(round(...p,r*1.25,n,bear(22.5)),y0-.25,[],true)});m.finial(p[0],y1-.1,p[1],1.8)}
  return {teeth,tent,eight,pipe,battle,tower,cut,spire}
}

function towers(k,m,o,{tower,pipe,spire,teeth}){
  const {loose,block}=m
  k.using(story(['Towers','Türme'],['Four round towers of the royal fortress of the 13th century. Louis I of Anjou set eight-sided towers with large windows on them after 1360, when he turned the fortress into a palace.','Vier Rundtürme der königlichen Festung des 13. Jahrhunderts. Ludwig I. von Anjou setzte nach 1360 achteckige Türme mit großen Fenstern darauf, als er die Festung zum Palast machte.']),()=>{
    tower(P(17.2,-16.3),5.2,{y0:-1,open:false,top:39.5,slit:[[bear(20),6.5,.45,1.2],[bear(20),3.8,.45,1.2],[bear(65),1.4,.4,1.1],[bear(-30),6,.4,1.1]]})
    tower(P(-26.6,-17),4.9,{y0:-7,ribs:2,top:39.6,win:[[bear(0),20,1.1,2],[bear(0),12.3,1.1,1.6]],slit:[[bear(10),6.4,.4,1.2],[bear(-60),5,.4,1.2]]})
    tower(P(-19.6,19.6),5,{y0:-7,top:39.3,win:[[bear(180),12.2,1.8,2.8],[bear(180),19.8,1.8,2.7],[bear(-45),12,1.1,2.5],[bear(-45),19.9,1.1,2.6]],slit:[[bear(-90),-2.6,1,2.4,'rect','door'],[bear(-100),4,.18,3.2,'rect']]})
    const s=P(15.1,20.8);tower(s,4.9,{y0:-1,ribs:2,top:37.8,tip:.5,win:[bear(180),bear(45)].flatMap(b=>[[b,11.9,1.4,2.5],[b,16.6,1.4,2.3],[b,20.8,1.4,2.2]]),slit:[[bear(170),2.6,.7,1.4],[bear(60),1.4,.6,1.2]]})
    // Leaning supports of the north tower on the side to the valley.
    for(const b of [-62,-22,18]){const f=side(...P(-26.6,-17),4.7,bear(b),2.2);k.using({ink:STONE,kind:ASHLAR},()=>{block(f,.2,2,-8,6,2.4,-.4,3.4);block(f,.35,1.85,6,17,.5,-.4,2.3)});loose(TRIM,PLAIN,()=>block(f,.1,2.1,5.8,6.1,2.55))}
    // The gilded top of the south tower: lily, flowers and flag.
    loose(GOLD,PLAIN,()=>{const [x,z]=s;for(let i=0;i<8;i++){const a=(bear(22.5)+i*45)/57.2958;for(let j=0;j<7;j++){const t=.66+j*.05,q=5.1*(1-t)*.93,y=27.6+(37.8-27.6)*t;k.cone(x+Math.sin(a)*(q+.12),z-Math.cos(a)*(q+.12),.05,.16,y,y+.34,5)}}
      k.cone(x,z,.55,.35,36.9,37.5,8);k.cone(x,z,.22,.16,37.4,39,8);k.cone(x,z,.5,.5,38.5,38.8,8);k.cone(x,z,.3,.42,38.8,39.6,6);k.cone(x,z,.42,.03,39.6,41.2,6);const g=(a,q,y)=>[x+Math.sin(a)*q,y,z-Math.cos(a)*q];for(let i=0;i<4;i++){const a=(bear(0)+i*90)/57.2958;k.beam(g(a,.2,38.8),g(a,.85,40),.2,.16);k.beam(g(a,.85,40),g(a,1.3,39.9),.17,.14);k.beam(g(a,1.3,39.9),g(a,1.35,39.4),.14,.12);k.beam(g(a,.1,42.6),g(a,.8,43.1),.07);k.cone(...[g(a,.85,43)].map(p=>[p[0],p[2]])[0],.14,.2,42.9,43.3,6)}k.cone(x,z,.06,.05,41,46.6,6)})
    loose('#8a2f32',CLOTH,()=>{const [x,z]=s;k.box(frame(x+.55,z,90),.05,1,45.2,46.5)})
    for(const [u,v,y] of [[12.8,18.6,35],[12.9,22.6,34.2]])pipe(P(u,v),27.6,y)
    // Turrets of the stairs beside the towers.
    const w=P(-14.7,17.4);k.solid(round(...w,1.75,18),4,28.6,{openings:[[bear(165),21,'slit',.3,1,.3,'dark']]});loose(TRIM,PLAIN,()=>{k.cone(...w,1.8,2.15,28.2,28.6,18);k.cone(...w,2.15,2.15,29.5,29.75,18);for(const f of facesOf(round(...w,2.05,12)))for(const q of [.25,.75])k.cone(...f.at(f.long*q),.09,.09,28.6,29.5,5)});const q=P(-16,16);k.solid(round(...q,.75,10),24,28.6);k.cone(...q,.95,.1,28.6,31,10);m.finial(q[0],30.9,q[1],.8);pipe(P(-17,15.4),26,31.5)
    const n=P(-21.7,-12.2);k.solid(round(...n,1.7,8,bear(22.5)),3,27.2);for(const f of facesOf(round(...n,1.7,8,bear(22.5))))o.lines(f,[[26.8,.35,.25],[17.4,.2,.14]]);spire(n,1.75,27.3,32.8)
    const e=P(11.4,16.6);k.solid(round(...e,1.3,8,bear(22.5)),14,28.2);spire(e,1.35,28.3,34)
    void teeth
  })
}

/** The wing above the Loire. */
function loire(k,m,o,{teeth,cut,pipe,tent,battle}){
  const {loose}=m,V=-19.4,U0=-23,U1=14
  k.using(story(['Wing above the Loire','Flügel über der Loire'],['The front to the town and the river. A walk on carved stones runs below the roof over its whole length.','Die Front zur Stadt und zum Fluss. Unter dem Dach läuft über die ganze Länge ein Wehrgang auf gemeißelten Steinen.']),()=>{
    const f=north(V,U0,U1),O=[];for(const u of [4.2,-2.6,-9.1])O.push(...o.cross(f,f.c(u),11.9,1.7,3,{n:2,cross:[.6],panes:4}));O.push([f.at(f.c(9.9)),11.4,'round',1.7,3.9,.5,'pane']);loose(TRIM,PLAIN,()=>{const u=f.c(9.9);m.arch(f,u,11.4,14.45,1,.26,.14,8);m.block(f,u-.06,u+.06,11.4,15.1,-.1,-.4);m.block(f,u-.8,u+.8,13.4,13.55,-.1,-.4)})
    for(const u of [11.6,7.4,3,-.6,-5.5,-12.5])O.push([f.at(f.c(u)),7.4,'rect',.5,1.7,.5,'dark']);for(const u of [-14.6,1])O.push([f.at(f.c(u)),12.2,'rect',.45,1.1,.5,'dark'])
    const c=south(-7.6,U0,U1),Q=[];for(const u of [-10,-6,-2,2])for(const [y,h] of [[8,1.6],[11.6,1.7],[15.4,1.6]])Q.push(...o.cross(c,c.c(u),y,1.1,h,{n:1,cross:[],panes:3}));Q.push([c.at(c.c(-4)),6.3,'rect',1.2,2.4,.4,'door'],[c.at(c.c(4)),6.3,'round',1.4,2.7,.5,'door'])
    k.solid(box(U0,V,U1,-7.6),-3,18.2,{openings:[...O,...Q]});teeth(f,18.1,{h:1.15,out:.6,every:.85,panel:0});k.solid(box(U0,V-.6,U1,-8),18.1,20.7);o.lines(f.part(0,f.long,.6),[[18.3,.2,.12]]);k.solid(box(U0,-12,U1,-7.7),18,20.9);o.lines(c,[[20.5,.35,.3]])
    battle([f.at(0,.6),f.at(f.long,.6)],20.7,false)
    cut(U0,U1,[[V+.3,21.2],[-14.2,27.1],[-12.2,23.7],[-7.2,21]]);loose(LEAD,PLAIN,()=>k.beam(at(P(U0,-14.2),27.15),at(P(U1,-14.2),27.15),.28,.22))
    for(const u of [9.9,-.4,-5.9])o.lucarne(...P(u,V-.1),bear(0),20.6,{w:1.9,h:2.8,rows:[[.5,1.9]],wide:1.1,crest:1.6,deep:2.6,fancy:false,cross:[.55]});for(const [u,v,y] of [[6.4,-16,28.4],[.8,-16,28.6],[-12,-15.6,30],[-13.4,-15.6,30.2],[3.6,-12.6,28],[-8,-12.4,28]])pipe(P(u,v),22,y)
    // The square turret beside the north tower.
    const q=box(-20.9,-22.4,-17.2,-18);k.solid(q,-3,21.4,{openings:[...o.cross(north(-22.4,-20.9,-17.2),1.85,12,.7,1.5,{n:1,cross:[]}),[north(-22.4,-20.9,-17.2).at(1.85),17,'rect',.5,.8,.4,'dark']]});for(const g of [north(-22.4,-20.9,-17.2),east(-17.2,-22.4,-19)])teeth(g,21.4,{h:.9,out:.45,panel:0});k.solid(grow(q,.45),21.3,23.6);tent(grow(q,.45),P(-19,-20.4),P(-19,-20.4),23.6,27.6,.25);loose(STONE,ASHLAR,()=>m.block(north(-22.4,-20.9,-17.2),.1,3.6,-4,7,.3,-.1,1.4))
  })
}

/** The wing to the vines with its projecting house and the square stair tower. */
function vines(k,m,o,{teeth,pipe,tent,battle,eight,spire}){
  const {loose}=m,U=16.4,B=6.6
  k.using(story(['Wing to the vines','Flügel zu den Weinbergen'],['Between the east and the south tower a square house stands out from the wall. Its two large windows rest on panels of pierced stone.','Zwischen Ost- und Südturm springt ein viereckiges Haus aus der Mauer vor. Seine beiden großen Fenster ruhen auf durchbrochenen Steinplatten.']),()=>{
    const f=east(U,-14,19),O=[...o.cross(f,f.c(1),8.6,1.9,3.6,{n:2,cross:[.62],panes:4,rim:.24}),...o.cross(f,f.c(-6.4),11,.7,1.2,{n:1,cross:[],panes:2}),...o.cross(f,f.c(14.3),8.8,1,2.6,{n:1,cross:[.6]}),[f.at(f.c(14.3)),2,'rect',.7,1.1,.4,'dark']],c=west(B,-8,13),Q=[]
    for(const v of [-5.4,-1.2,3,7.2])for(const [y,h] of [[8,2.2],[13,2.6]])Q.push(...o.cross(c,c.c(v),y,1.5,h,{n:2,cross:[.6]}));Q.push([c.at(c.c(9.6)),6.3,'round',1.3,2.6,.5,'door'],[c.at(c.c(.9)),6.3,'round',1.3,2.6,.5,'door'])
    k.solid(box(B,-14,U,19),-4,18,{openings:[...O,...Q]});loose(STONE,ASHLAR,()=>m.block(f,f.c(3),f.c(-8),-3,2.6,.1,-.1,.9));o.lines(c,[[17.7,.35,.3],[11.6,.2,.14]])
    const g=east(U,-8,3.2);teeth(g,17.9,{h:1.3,out:.62,every:1.05,panel:0});loose(TRIM,PLAIN,()=>{for(let i=0;i<10;i++)m.arch(g,.6+i*1.1,17.6,17.6,.34,.2,.55,5)});k.solid(box(U-3,-8,U+.6,3.2),17.9,19.3);battle([P(U+.6,3.2),P(U+.6,-8)],19.3,false)
    o.hip(long(B,-12,U+.1,19),P(11.5,-12),P(11.5,19),18.1,27.4,{gables:[1,1],over:.4});o.lucarne(...P(U+.5,-1.7),bear(90),19.7,{w:2.6,h:3.2,rows:[[.6,2.2]],wide:1.6,crest:3.2,deep:3.4,fancy:false,cross:[.55]})
    const a=[20.4,3.2,12.6],q=box(U-3,a[1],a[0],a[2]),e=east(a[0],a[1],a[2]),n=north(a[1],U,a[0]),s=south(a[2],U,a[0]),H=[...o.cross(e,e.c(9.4),13.9,1,3.2,{n:1,cross:[.55],panes:4,rim:.24}),...o.cross(e,e.c(6.2),13.9,1.9,3.2,{n:2,cross:[.55],panes:4,rim:.24})]
    for(const v of [11,8.8,5.2])H.push(...o.cross(e,e.c(v),10.6,.55,v>6?.9:1.3,{n:1,cross:[],panes:0}));for(const v of [10.8,5])H.push([e.at(e.c(v)),18.9,'rect',.5,.9,.4,'dark']);H.push(...o.cross(n,2.4,10.8,.5,1.2,{n:1,cross:[],panes:0}),...o.cross(s,2,12,.6,1.4,{n:1,cross:[],panes:0}))
    k.solid(q,-3,20.4,{openings:H});loose(TRIM,PLAIN,()=>{for(const [v,w] of [[9.4,1.2],[6.2,2.1]]){const u=e.c(v);m.block(e,u-w/2,u+w/2,12.7,13.7,.06);for(let i=0;i<w/.42;i++)k.cone(...e.at(u-w/2+.21+i*.42,.08),.12,.12,12.95,13.45,6)}});o.lines(e,[[20,.35,.3]]);o.lines(n,[[20,.35,.3]]);loose(STONE,ASHLAR,()=>{for(const h of [e,n,s])m.block(h,0,h.long,-3,2,.1,-.1,.8)})
    o.hip(long(12.6,a[1],a[0],a[2]),P(16.6,6.6),P(16.6,9.4),20.4,26.4,{over:.4});for(const v of [6.6,9.4])m.finial(...at(P(16.6,v),26.6),1.6)
    // Square stair tower beside the east tower.
    const t=box(15.4,-12,20.2,-7.8),te=east(20.2,-12,-7.8);k.solid(t,-3,24.3,{openings:[8,14,18.2,21.6].map(y=>[te.at(2.3),y,'rect',.75,1.3,.4,'pane'])});for(const h of [te,south(-7.8,15.4,20.2)])teeth(h,24.3,{h:1.3,out:.6,panel:0});k.solid(grow(t,.6),24.2,26.4);for(const h of [te,south(-7.8,15.4,20.2)])loose('#363e45',PLAIN,()=>{for(const u of [1.2,2.9])m.block(h,u-.35,u+.35,25.7,26.5,.62)});k.solid(grow(t,.55),26.3,27.3);tent(grow(t,.6),P(17.6,-9.9),P(17.6,-9.9),27.2,35,.6);m.finial(...at(P(17.6,-9.9),34.8),2.4)
    for(const [u,v,y] of [[13.4,-7.4,33.8],[15.2,-13.6,36],[14.4,3,30],[12.8,11.6,30.4],[8.6,-3.4,28.6],[8.6,1.8,28.6],[8.6,6.2,28.6]])pipe(P(u,v),y>33?26:21,y,.4)
    // Stair of the court in the east corner.
    const x=P(8.4,-10.3);k.solid(eight(...x,2.8),4,26.6,{openings:facesOf(eight(...x,2.8)).flatMap(h=>{const b=((h.turn+90-bear(225))%360+540)%360-180;return Math.abs(b)<50?[9,13.4,17.8,22].flatMap(y=>o.cross(h,h.long/2,y,.8,1.7,{n:1,cross:[]})):[]})});for(const h of facesOf(eight(...x,2.8)))o.lines(h,[[26,.45,.35],[20.6,.22,.16],[11.8,.22,.16]]);spire(x,2.85,26.6,36.4)
  })
}

/** The wing to the forecourt with the gatehouse and the long stair before it. */
function gateWing(k,m,o,{teeth,tent,pipe,battle}){
  const {loose,block}=m,A=P(-15.6,17.2),B=P(-3.4,20.4),f=face(A,B)
  k.using(story(['Wing at the gate','Flügel am Tor'],['Two dormers with rich tracery stand on the walk between the west tower and the gate.','Zwei Gauben mit reichem Maßwerk stehen auf dem Wehrgang zwischen Westturm und Tor.']),()=>{
    const ring=[A,B,P(10,20.4),P(10,11.6),P(-16,11.6)],c=north(11.6,-16,7),O=[...o.cross(f,3.4,11.9,1,2.4,{n:1,cross:[.55],hood:'flat',rim:.22}),...o.cross(f,8.6,9.4,1.9,4.6,{n:2,cross:[.36,.68],panes:5,hood:'flat',rim:.24}),[f.at(1.2),10,'rect',.4,.7,.4,'dark'],[f.at(1.2),13,'rect',.4,.7,.4,'dark']],Q=[-12.5,-8.5,-4.5,-.5].flatMap(u=>[[8,2.2],[13,2.4]].flatMap(([y,h])=>o.cross(c,c.c(u),y,1.4,h,{n:2,cross:[.6]})))
    k.solid([...ring].reverse(),-5,17.6,{openings:[...O,...Q,[c.at(c.c(2.4)),6.3,'round',2.6,3.9,.8,'dark']]});o.lines(f,[[14.8,.22,.18]]);o.lines(c,[[17.4,.4,.32]])
    teeth(f,17.6,{h:1.4,out:.65,every:1,panel:0});loose(TRIM,PLAIN,()=>{for(let i=0;i<12;i++)m.arch(f,.52+i*1.05,17.2,17.2,.36,.2,.6,5)});const w=[f.at(-.2,.65),f.at(f.long,.65),f.at(f.long,-3),f.at(-.2,-3)];k.solid(w,17.5,19.6);battle([f.at(0,.65),f.at(f.long,.65)],19.6,false)
    tent([...ring].reverse(),P(-14,15.4),P(7,15.8),17.7,27.2,.35)
    for(const u of [4.2,9]){o.lucarne(...f.at(u,.35),f.turn+90,19.5,{w:2.2,h:3.7,rows:[[.6,2.8]],wide:1.4,crest:3.6,deep:4,cross:[.6]});for(const s of [-1.2,1.2])o.pinnacle(...o.spot(f,u+s,.5,19.6),6,.26)}
    for(const [u,y] of [[.9,28.6],[6.6,29.4],[11.4,29.6]])pipe(f.at(u,-1.6),21,y);for(const [u,v,y] of [[-6,13.4,29],[-7.4,13.4,29],[2.4,18.6,28.6],[-10.6,13.4,28.6]])pipe(P(u,v),22,y)
    // Stepped wall behind the gatehouse.
    for(const [a,b,y] of [[-1.4,5.6,23.6],[-.6,4.6,24.8],[.6,3.4,26]])k.solid(box(a,20.1,b,20.9),17,y);for(const u of [-2,-.9,5.2])pipe(P(u,20.4),20,26.8,.42)
    // Tower with a flat pyramid in the corner of the court.
    const q=box(3.4,10.4,8.6,15.6);k.solid(q,4,25.8,{openings:[8.6,13.4,18.6,22.6].flatMap(y=>o.cross(north(10.4,3.4,8.6),2.6,y,1.2,2.1,{n:2,cross:[.6]}))});for(const h of [north(10.4,3.4,8.6),west(3.4,10.4,15.6)])o.lines(h,[[25.4,.4,.3],[17.2,.22,.16]]);tent(q,P(6,13),P(6,13),25.8,30)
    k.solid(box(5,19,11.4,23.2),-3,16.6);tent(box(5,19,11.4,23.2),P(5,19.6),P(11,19.6),16.6,20)
  })
  k.using(story(['Gate','Tor'],['The gatehouse stands before the old wall, with two hanging turrets and slots for the beams of a drawbridge. The long stair between walls has taken the place of the bridge.','Das Torhaus steht vor der alten Mauer, mit zwei hängenden Türmchen und Schlitzen über dem Tor. Die lange Treppe zwischen Mauern hat die Brücke ersetzt.']),()=>{
    const {P:G,F:H,box:X}=GATE,g=H(0,4.6,0,-4.6),c=4.6,r=H(-9,4.6,0,4.6),l=H(0,-4.6,-9,-4.6)
    const arch=h=>[h.at(4),.2,'pointed',4.6,10,1.1,'stone'],slits=h=>[[h.at(1.6),16.9,'rect',.7,.9,.4,'dark'],[h.at(5.2),16.9,'rect',.7,.9,.4,'dark']]
    k.solid(X(-9,-4.6,0,4.6),-4,18.7,{openings:[[g.at(c),6.3,'round',3.3,4.9,4,'dark'],...[2.4,c,6.8].map((u,i)=>[g.at(u),16.8,i%2?'rect':'slit',i%2?.8:.25,i%2?.95:1.3,.4,'dark']),arch(r),arch(l),...slits(r),...slits(l)]})
    loose(TRIM,PLAIN,()=>{m.arch(g,c,6.3,9.55,1.95,.42,.12,12);block(g,c-1.9,c+1.9,15.2,16,.55,-.1,.35);block(g,c-1.9,c+1.9,14.2,15.2,.34);for(let i=0;i<5;i++){const u=c-1.5+i*.75;block(g,u-.16,u+.16,12.4,14.2,.42,-.1,.2)}block(g,c-1.7,c+1.7,12.1,12.35,.12)});loose('#4b463e',PLAIN,()=>{for(let i=0;i<4;i++){const u=c-1.12+i*.75;block(g,u-.2,u+.2,12.5,14.1,.03)}})
    for(const h of [g,r,l])o.lines(h,[[15.7,.2,.16],[18.4,.35,.3]]);for(const h of [r,l]){const u=4;k.solid([h.at(u-.5,-1),h.at(u+.5,-1),h.at(u+.5,-1.2),h.at(u-.5,-1.2)],3,3.1);loose('#363e45',PLAIN,()=>block(h,u-.4,u+.4,4.4,6.2,-1,-1.08));loose(TRIM,PLAIN,()=>block(h,u-.6,u+.6,4.1,4.4,-.9,-1.08))}
    for(const v of [-4.6,4.6]){const [x,z]=G(-.1,v);loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)k.cone(x,z,.5+i*.24,.62+i*.24,11.7+i*.62,12.32+i*.62,16)});const b=v<0?[216,256,300]:[216,256,172],R=1.7;k.solid(drum(x,z,R,b.map(q=>[q,.9]),24),14.7,19,{openings:b.map(q=>[side(x,z,R,q,.9).at(.45),17,'rect',.55,.7,.35,'dark'])});loose(TRIM,PLAIN,()=>{k.cone(x,z,R,R+.2,16,16.25,24);k.cone(x,z,R,R+.3,18.7,19,24)});o.bell(x,z,[[R+.45,18.9],[R*.8,19.9],[.06,22.9]],{n:24});m.finial(x,22.8,z,1)}
    o.hip(X(-9,-4.6,0,4.6),G(-8,0),G(-2,0),18.7,21.4,{over:.3})
    // Stair between walls with leaning supports.
    const n=26,y0=.4,y1=6.2;for(let i=0;i<n;i++){const u=.6+i*.72;k.using({ink:'#cfc5b0',kind:PAVING},()=>k.solid(X(u,-1.9,u+.76,1.9),-4,y1-(y1-y0)*(i+1)/n))}
    const slope=(v0,v1,list)=>k.using({ink:WALL,kind:ASHLAR},()=>{for(let i=0;i<list.length-1;i++){const [a,y]=list[i],[b]=list[i+1];k.solid(X(a,v0,b,v1),-5,y);loose(TRIM,PLAIN,()=>k.solid(X(a-.05,v0-.1,b+.05,v1+.1),y,y+.18))}})
    slope(1.9,3,[[0,9.6],[2.4,7.6],[6,6.2],[10,4.8],[14,3.6],[17,2.4],[20]]);slope(-3,-1.9,[[0,10.6],[2,8.6],[6,7],[10,5.2],[14,3.8],[17,2.6],[20]])
    k.using({ink:WALL,kind:ASHLAR},()=>{for(const [h,us] of [[H(0,3,20,3),[4,8,12,16]],[H(20,-3,0,-3),[4,8,12,16]]])for(const u of us){const q=h.at(u),d=Math.hypot(q[0]-G(0,0)[0],q[1]-G(0,0)[1]);m.buttress(h,u,1,-5,6-d*.27,{out:.6,low:1.2,cap:.6})}})
    loose('#7a4a36',PLAIN,()=>{for(const v of [-1.6,1.6]){for(let i=0;i<=8;i++){const u=1+i*2.2,[x,z]=G(u,v),y=y1-(y1-y0)*u/19;k.box(frame(x,z,236),.06,.06,y,y+1)}k.beam(at(G(1,v),y1+.6),at(G(18.6,v),y0+1.1),.07)}})
  })
}

/** The court, the open side with its wall and the small houses there. */
function court(k,m,o,{tent,eight,spire,cut}){
  const {loose}=m
  k.using(story(['Court','Hof'],['The fourth wing of the palace is gone, so the court opens towards the plain. The round opening in its floor gives light to a room below.','Der vierte Flügel des Palasts fehlt, darum öffnet sich der Hof zur Ebene. Die runde Öffnung im Boden gibt einem Raum darunter Licht.']),()=>{
    const a=P(-24.6,-8),b=P(-21.6,15.4);k.using({ink:'#cbbfa6',kind:PAVING},()=>k.solid([P(-23.8,-8),P(7,-8),P(7,12),P(-21,12)],-5,6.3));k.using({ink:WALL,kind:ASHLAR},()=>k.solid([a,P(-23.6,-8),P(-20.6,15.4),b],-7,7.3));const f=face(a,b);loose(TRIM,PLAIN,()=>{m.block(f,0,f.long,7.2,7.45,.16,-1.1);m.block(f,0,f.long,6,6.3,.14)})
    const [x,z]=P(-3.8,1);k.cone(x,z,1.5,1.5,6.2,6.75,16);loose('#3b4046',PLAIN,()=>k.cone(x,z,1.2,1.2,6.7,6.78,16))
    const q=box(-20.6,-5,-13.6,1);k.solid(q,4,10.4,{openings:[...o.cross(south(1,-20.6,-13.6),2,7.4,.9,1.5,{n:1,cross:[]}),[south(1,-20.6,-13.6).at(5),6.3,'rect',1,2.2,.4,'door'],...o.cross(west(-20.6,-5,1),3,7.4,.7,1.3,{n:1,cross:[]})]});tent(q,P(-17.1,-2),P(-17.1,-2),10.4,14.7,.45);m.finial(...at(P(-17.1,-2),14.5),.9)
    // House at the foot of the north tower, with small windows in two rows.
    const h=box(-29.6,-13,-20.8,-7.4),w=west(-29.6,-13,-7.4),s=south(-7.4,-29.6,-20.8);k.solid(h,-7,14.8,{openings:[[w.at(3),12.4,'rect',.7,1.1,.4,'pane'],[w.at(3),7.4,'rect',.6,.9,.4,'pane'],...[1.8,4.4].map(u=>[s.at(u),12.2,'rect',.8,1.3,.4,'pane']),...[2.4].map(u=>[s.at(u),9,'rect',.8,1.3,.4,'pane'])]});for(const g of [w,s])o.lines(g,[[8.2,.25,.2],[5.6,.25,.2],[14.4,.35,.3]]);tent(h,P(-26,-10.6),P(-22,-10.6),14.8,17.4,.4)
    k.solid(box(-20.8,-9.6,-10,-6.6),4,11);cut(-21,-10,[[-6.1,10.8],[-9.5,14],[-9.5,10.8]])
    const t=P(-14.4,-8.6),r=eight(...t,2.7);k.solid(r,4,20,{openings:facesOf(r).flatMap(g=>{const b=((g.turn+90-bear(200))%360+540)%360-180;return Math.abs(b)<60?[8.4,12.6,16.6].map(y=>[g.at(g.long/2),y,'rect',.6,1.2,.35,'pane']):[]})});for(const g of facesOf(r))o.lines(g,[[16,.22,.18],[19.6,.4,.35]]);spire(t,3,20,26.4)
  })
}

/** Bastions of the late 16th century, the bridge to the park and the seats of the open-air stage. */
function ramparts(k,m,o){
  const {loose,block}=m
  k.using(story(['Bastions','Bastionen'],['Philippe Duplessis-Mornay, governor from 1589, had the castle ringed with these walls. Part of the north side fell in 2001 and was built up again from 2004 to 2007.','Philippe Duplessis-Mornay, Gouverneur ab 1589, ließ das Schloss mit diesen Mauern umgeben. Ein Teil der Nordseite stürzte 2001 ein und wurde von 2004 bis 2007 wieder aufgebaut.']),()=>{
    // [x, z, foot, top, ground inside], left to right as seen from outside.
    const L=[[-108,73,-12,1.4,.2],[-42,48.8,-12,1.5,.5],[-22.5,42,-12,1.7,.8],[-16.5,59.5,-12,1.7,.9],[25,54.5,-14,2.1,1.6],[19.5,35,-13,2.6,1.6],[56.5,16,-19,2.7,1.9],[37.5,2,-20,1.3,.6],[45.5,-6.5,-20,1,.3],[3,-35,-16,.4,-.8],[8.2,-46.5,-24,-2.6,-4.5],[-26,-77,-27,-4,-4.8],[-46.8,-48.5,-16,-3.6,-4.7],[-44,-46.5,-16,-3.4,-4.5],[-52,-38,-16,-2.6,-3.6],[-62,-26,-14,-.2,-1]]
    const off=q=>L.map(([x,z],i)=>{const n=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]},a=i?n(L[i-1],L[i]):n(L[0],L[1]),b=i<L.length-1?n(L[i],L[i+1]):a,s=1+a[0]*b[0]+a[1]*b[1],d=typeof q==='function'?q(L[i]):q;return [x+(a[0]+b[0])/s*d,z+(a[1]+b[1])/s*d]})
    const out=off(p=>(p[3]-p[2])*.13),lip=off(.12),in1=off(-.7),in2=off(-4.2)
    k.using({ink:WALL,kind:ASHLAR},()=>{for(let i=0;i<L.length-1;i++){const p=L[i],q=L[i+1];k.quad(at(out[i],p[2]),at(out[i+1],q[2]),at(q,q[3]-1.3),at(p,p[3]-1.3));k.quad(at(p,p[3]-1.3),at(q,q[3]-1.3),at(q,q[3]),at(p,p[3]));k.quad(at(in1[i+1],q[3]-3),at(in1[i],p[3]-3),at(in1[i],p[3]),at(in1[i+1],q[3]))}})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<L.length-1;i++){const p=L[i],q=L[i+1];k.beam(at(lip[i],p[3]-1.35),at(lip[i+1],q[3]-1.35),.34,.3);o.up(at(p,p[3]),at(q,q[3]),at(in1[i+1],q[3]),at(in1[i],p[3]))}})
    loose('#c9b98f',CLOTH,()=>{for(let i=2;i<L.length-1;i++){const p=L[i],q=L[i+1];o.up(at(in1[i],p[4]),at(in1[i+1],q[4]),at(in2[i+1],q[4]),at(in2[i],p[4]))}})
    // Small guard turrets at three corners.
    for(const [x,z,y] of [[45.5,-6.5,1],[3,-35,.4],[8.2,-46.5,-2.6]]){const r=round(x,z,1.15,4,20);loose(TRIM,PLAIN,()=>k.cone(x,z,.4,1.1,y-2.6,y-1.3,8));k.solid(r,y-1.4,y+2.2,{openings:facesOf(r).map(f=>[f.at(f.long/2),y+.6,'slit',.15,.8,.25,'dark'])});loose(TRIM,PLAIN,()=>k.solid(grow(r,.14),y+2,y+2.25));k.using({ink:SLATES,kind:SLATE},()=>{const g=grow(r,.22);g.forEach((p,i)=>o.up(at(p,y+2.2),at(g[(i+1)%4],y+2.2),[x,y+5,z]))})}
    // Walls from the north tower to the corner of the bastion.
    k.using({ink:WALL,kind:ASHLAR},()=>{const f=face([-7.4,-33.6],[0,-42.4]);for(let i=0;i<6;i++){const a=i*f.long/6,b=a+f.long/6;k.solid([f.at(b,.5),f.at(a,.5),f.at(a,-.5),f.at(b,-.5)].reverse(),-8,8.6-i*1.25)}k.solid([[-2.6,-26.4],[-1.7,-26],[3,-33.6],[2,-34]],-4,1.6)})
  })
  // Foot bridge on stone piers to the park.
  k.using({ink:WALL,kind:ASHLAR},()=>{const f=face([-44,50],[-30,85.6]);k.solid([f.at(0,1.4),f.at(f.long,1.4),f.at(f.long,-1.4),f.at(0,-1.4)],-.7,.1);for(const s of [1.4,-1.25])k.solid([f.at(0,s),f.at(f.long,s),f.at(f.long,s-.15),f.at(0,s-.15)],.1,1.1);for(const u of [6,12.5,19,25.5,32])k.solid([f.at(u-.6,1.5),f.at(u+.6,1.5),f.at(u+.6,-1.5),f.at(u-.6,-1.5)],-13,-.6);k.solid([[-49.5,47.5],[-45.6,45.9],[-44.2,49.6],[-48,51]],-6,3.2)});k.using({ink:SLATES,kind:SLATE},()=>{const c=[[-49.9,47.3],[-45.4,45.5],[-43.8,49.8],[-48.2,51.4]];c.forEach((p,i)=>o.up(at(p,3.2),at(c[(i+1)%4],3.2),[-46.8,5.2,48.5]))})
  // Seats and sand of the open-air stage under the court wall.
  loose('#e2ded2',PLAIN,()=>{const A=[[-43.5,-35],[-49,-25.5],[-52,-14],[-52.6,-4]],B=[[-30.5,-34.5],[-39,-23.5],[-42.4,-14],[-42.6,-9.5]];for(let i=0;i<9;i++){const t=i/8,y=-1.1-t*2,p=A.map((a,j)=>[a[0]+(B[j][0]-a[0])*t,a[1]+(B[j][1]-a[1])*t]);for(let j=0;j<3;j++)k.beam(at(p[j],y),at(p[j+1],y),.5,.5)}})
  loose('#d9b57a',CLOTH,()=>k.lid([[-28,-31],[-24,-26],[-31.5,-8.5],[-39,-11],[-36.5,-21.5]],-3.35))
  loose('#d9ccb0',CLOTH,()=>{const a=[[-17,37.4],[2,36.4],[13,32.4],[20,24],[38.4,2.8],[40.6,-3.4]],b=[[-17,33.4],[1,32.2],[8.6,28.6],[16,21],[34.6,.6],[36.4,-3]];for(let i=0;i<5;i++)k.lid([b[i],a[i],a[i+1],b[i+1]].reverse(),1.3)})
  void WOOD;void block
}

export const castle=surveyed({
  id:'saumur',name:['Château de Saumur','Schloss Saumur'],place:['France','Frankreich'],spot:[-0.07233,47.257],zero:71,survey:170,office:'fr',park:110,reach:150,themes:[['4',['Late Middle Ages','Spätmittelalter']]],
  clear:(x,z)=>clearOf([...BARE,[[-22,42],[-16,59],[25,54],[20,36],[56,16],[38,2],[45,-6],[3,-35],[8,-46],[-26,-76],[-52,-38],[-62,-26],[-60,10],[-42,48]]])(x,z),
  level:[[[[-26,-73],[4,-46.5],[-2,-38],[-12,-37],[-18,-34],[-46,-38],[-42,-46.5]],-4.6],[[[4,-32],[40,-7],[33,1],[2,-24]],-.8],[[[-21,38],[-18,32.6],[1,31],[8,27.5],[15,20],[33,1],[36,-4],[43,-6],[36,2],[53,15.6],[17.6,33],[22,52.5],[-15,57.5]],1.25],[GATE.box(1.5,-3.4,21,3.4),.1]],
  look:{loose:true,wall:['#e8dfcb',6],trim:'#ebe3d2',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, the town around, the bastions and the outline of the castle come from the laser survey of the French mapping agency, and so do the heights of its walls and most roofs. Fronts, dormers, chimneys and the points of the towers, which the laser misses, are drawn by hand after photographs, to about half a metre. The walls to the court are largely estimated, because hardly any photograph shows them; the scaffold that has long stood in the court is left out, and the inside is not shown.','Gelände, Stadt, Bastionen und der Umriss des Schlosses stammen aus der Laservermessung des französischen Kartenamts, ebenso die Höhen der Mauern und der meisten Dächer. Fronten, Gauben, Kamine und die Spitzen der Türme, die der Laser nicht erfasst, sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Wände zum Hof sind großenteils geschätzt, weil kaum eine Fotografie sie zeigt; das Gerüst, das auf neueren Bildern im Hof steht, fehlt hier ebenso wie das Innere.'],
  stages:[[2026,['Today','Heute'],['The castle on its bastions above the Loire and the town.','Das Schloss auf seinen Bastionen über der Loire und der Stadt.']]],
  home:[[0,8,0],150,16,150],
  sights:[[['Gate','Tor'],[-15,9,18],216,9,52],[['Front to the vines','Front zu den Weinbergen'],[8,9,6],128,8,75],[['From the Loire','Von der Loire'],[4,2,-14],24,12,120],[['Court','Hof'],[-4,8,2],290,28,70],[['From above','Von oben'],[0,0,0],110,58,190]],
  story:[['The kings of France built a fortress on this hill early in the 13th century. Louis I, Duke of Anjou from 1360, made it a palace: he raised the round towers into tall eight-sided ones with large windows and gilded tops. A picture in the Très Riches Heures of the Duke of Berry, on the page for September, shows it like that. Later King René of Anjou lived here; in 1480 the castle went back to the crown.','Die Könige von Frankreich bauten zu Beginn des 13. Jahrhunderts auf diesem Hügel eine Festung. Ludwig I., Herzog von Anjou seit 1360, machte daraus einen Palast: Er erhöhte die runden Türme zu hohen achteckigen mit großen Fenstern und vergoldeten Spitzen. So zeigt ihn ein Bild im Stundenbuch Très Riches Heures des Herzogs von Berry, auf dem Blatt für September. Später wohnte hier König René von Anjou; 1480 fiel das Schloss an die Krone zurück.'],
    ['Philippe Duplessis-Mornay, governor from 1589, had the bastions built. After that the castle was a prison and, from 1814 to 1889, a store of arms. The town bought it in 1906 and opened a museum in 1912. Bombs hit it in 1940. In 2015 the south tower got back a gilded top 12.5 metres high.','Philippe Duplessis-Mornay, Gouverneur ab 1589, ließ die Bastionen bauen. Danach war das Schloss Gefängnis und von 1814 bis 1889 Waffenlager. Die Stadt kaufte es 1906 und eröffnete 1912 ein Museum. 1940 trafen es Bomben. 2015 erhielt der Südturm wieder eine vergoldete Spitze von 12,5 Metern Höhe.']],
  sources:[['Château de Saumur: history','https://www.chateau-saumur.fr/en/discover/history'],['Château de Saumur: press file 2025 (French)','https://chateau-saumur.fr/images/professionnel/presse/fichiers/Dossier_de_presse_2025.pdf']]
})
