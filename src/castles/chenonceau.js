import {surveyed} from './survey.js'
import {drum,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {arc,ASHLAR,CLOTH,GLASS,grow,LEAVES,PLAIN,PLASTER,SLATE,WATER} from './kit.js'

// Drawn by hand after photographs, on a measured outline and heights measured by laser. The house and the gallery over the river
// do not stand quite in one line: L(u, v) is the house, u along its front to the court, v towards the river, G the gallery from
// the house to the far bank. 0 is 60 m above the sea, the river lies 5.5 m below.
const L=turned(-23.6,-22.2,65),G=turned(-8.9,.6,61.4)
const STONE='#efe9db',BASE='#ddd3bd',TRIM='#f3eee2',SLATES='#7b8087',LEAD='#4b5058',SAND='#d2c5a8',LAWN='#5d7a3c',WALL='#c9c0aa'
// Houses of the map within these rings are left out, and no trees of the survey grow there, see scripts/castle_france.py.
const BARE=[[[-62,-110],[-12,-112],[40,-62],[42,60],[14,66],[-40,-20],[-52,-40]],[[-7,-176],[-14,-152],[30,-58],[190,-137],[134,-242]],[[-80,-92],[-44,-30],[-62,-4],[-84,16],[-92,12],[-106,-10],[-142,-42],[-114,-68]]]
const HULL=[[-37,-32],[8,-44],[26,-18],[45,40],[22,61],[-18,10]]
const COURT=[[-57,-86],[-16.5,-105],[2.6,-59.4],[-20.5,-48],[-26.5,-45.2],[-34,-40.6],[-37.5,-44.5],[-45,-58]]
const QUAY=[[-12,-154],[30.3,-61.4],[186,-138],[133,-238],[-8.5,-172.5]],SUNK=[[-1,-166],[35,-75],[171,-141],[131,-227]]
const MEDICI=[[-78,-88],[-47.6,-30.3],[-64,-8],[-82.5,13.5],[-90,13],[-90.5,5],[-104,-11],[-140,-42],[-113,-66],[-100,-81],[-85,-87]]
const story=(name,text)=>({item:{name,text}})
const EAVES=12.4,GROUND=[2,3.1],FIRST=[7.3,2.75]

function more(k){k.using({ink:STONE,kind:PLASTER},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:LEAD}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#8a939c',inlay:'#cbbfa4'})
  const {loose,block}=m
  /** A steep roof over any outline: every edge leans to the nearer end of the ridge, r or s. */
  const tent=(ring,r,s,y,top,over=.3)=>{
    const out=grow(ring,over),near=p=>Math.hypot(p[0]-r[0],p[1]-r[1])<=Math.hypot(p[0]-s[0],p[1]-s[1])?r:s,P=([x,z],h)=>[x,h,z],low=y-over*.9
    k.using({ink:SLATES,kind:SLATE},()=>{out.forEach((a,i)=>{const b=out[(i+1)%out.length],p=near(a),q=near(b);p===q?o.up(P(a,low),P(b,low),P(p,top)):o.up(P(a,low),P(b,low),P(q,top),P(p,top))});k.lid(out,low,[],true)})
    loose('#8a939c',PLAIN,()=>{if(r!==s)k.beam(P(r,top+.04),P(s,top+.04),.24,.2);for(const a of out){const p=near(a);k.beam(P(a,low+.05),P(p,top+.03),.13,.1)}})
  }
  const spike=(x,y,z,h=2.2)=>loose(LEAD,PLAIN,()=>{k.cone(x,z,.17,.07,y-.4,y+h*.35,7);for(const [t,r] of [[.18,.2],[.4,.17],[.6,.13]]){k.cone(x,z,.05,r,y+h*(t-.05),y+h*t,8);k.cone(x,z,r,.05,y+h*t,y+h*(t+.07),8)}k.cone(x,z,.05,.02,y+h*.35,y+h*1.1,5)})
  /** A round turret on a stepped foot under a cone. windows: [bearing, heights...]. */
  function turret([x,z],r,foot,eaves,tip,windows,rings=[1.1,6.2,7,EAVES-1.3],n=28){
    const open=windows.flatMap(([b,...ys])=>{const f=side(x,z,r,b,1);return ys.flatMap(y=>o.cross(f,f.long/2,y,.62,1.25,{n:1,cross:[],rim:.1,panes:3,sill:false}))})
    k.solid(drum(x,z,r,windows.map(([b])=>[b,1]),n),foot,eaves,{openings:open})
    if(foot>-6)k.using({ink:STONE,kind:PLAIN},()=>{const q=[.12,.5,.68,.84,.98];for(let i=0;i<4;i++){const y=foot-1.9+i*.48;k.cone(x,z,r*q[i],r*q[i+1],y,y+.38,n);k.cone(x,z,r*q[i+1]+.05,r*q[i+1]+.05,y+.36,y+.5,n)}})
    loose(TRIM,PLAIN,()=>{for(const y of rings)if(y>foot&&y<eaves)k.cone(x,z,r+.1,r+.2,y,y+.22,n);k.cone(x,z,r+.05,r+.3,eaves-.45,eaves+.05,n)})
    k.using({ink:SLATES,kind:SLATE},()=>{const h=tip-eaves;k.cone(x,z,r+.42,r*.84,eaves,eaves+h*.17,n);k.cone(x,z,r*.84,.08,eaves+h*.17,tip,n)});spike(x,tip,z,2.4)
  }
  const dentils=(f,y,{every=.6,w=.26,h=.3,out=.28}={})=>loose(TRIM,PLAIN,()=>{const n=Math.round(f.long/every);for(let i=0;i<n;i++){const u=(i+.5)*f.long/n;block(f,u-w/2,u+w/2,y,y+h,out)}})
  // Cornice of the house: a band of small niches between two mouldings.
  const cornice=f=>{o.lines(f,[[10.95,.22,.16],[11.75,.16,.2],[EAVES-.05,.4,.45]]);dentils(f,11.3,{every:.55,w:.2,h:.45,out:.12});dentils(f,EAVES-.35,{every:.55,w:.24,h:.28,out:.34})}
  const belts=(f,own)=>o.lines(f,[[1,.24,.22],[6.2,.22,.12],[6.95,.2,.16]],own)
  const hole=(u,w,crown)=>{const r=w/2,q=[[u-r,-7.9],[u+r,-7.9]];for(let i=0;i<=14;i++){const a=i/14*Math.PI;q.push([u+Math.cos(a)*r,crown-r+Math.sin(a)*r])}return q}
  const kit={k,m,o,tent,spike,turret,dentils,cornice,belts,hole}
  house(kit);east(kit);gallery(kit);marques(kit);gardens(kit)
})}

function house({k,m,o,spike,turret,cornice,belts,hole}){
  const {P,F,box,bear}=L,{cross,strips,hip,lucarne,stack}=o,{loose,block}=m
  k.using(story(['House of Bohier','Haus der Bohiers'],['Thomas Bohier and above all his wife Katherine Briçonnet had this square house built from 1513 to 1517, on the piers of an old mill in the river.','Thomas Bohier und vor allem seine Frau Katherine Briçonnet ließen dieses quadratische Haus 1513 bis 1517 auf den Pfeilern einer alten Mühle im Fluss bauen.']),()=>{
    // The foot in the water with the passage of the mill.
    k.using({ink:BASE,kind:ASHLAR},()=>k.plate(F(-1.25,-.85,-1.25,21.7).frame(11.275,-11.8),[[-11.275,-8],[11.275,-8],[11.275,1.1],[-11.275,1.1]],[hole(12.25-11.275,3.7,-.2)],23.6))
    const open=[],N=F(22.35,-.85,-1.25,-.85),W=F(-1.25,-.85,-1.25,21.7),S=F(-1.25,21.7,22.35,21.7),E=F(22.35,21.7,22.35,-.85)
    const pair=(f,u,w=1.95,rows=[GROUND,FIRST])=>{for(const [y,h] of rows){open.push(...cross(f,u,y,w,h,{cross:[.6],panes:4}));strips(f,[u-w/2-.42,u+w/2+.42],y-.1,y+h+.55,{w:.24,out:.09});o.lines(f,[[y+h+.5,.16,.16]],{from:u-w/2-.7,to:u+w/2+.7})}}
    // North front: the door under the balcony with its two round ends.
    const u=x=>22.35-x
    for(const x of [4.8,17.2]){pair(N,u(x));loose(TRIM,PLAIN,()=>{for(const [a,b,c,d] of [[-1.1,1.1,5.78,5.9],[-1.1,1.1,7,7.12],[-1.1,-.98,5.8,7.1],[.98,1.1,5.8,7.1]])block(N,u(x)+a,u(x)+b,c,d,.12);m.arch(N,u(x),6.45,6.45,.36,.12,.12,12,0,360);block(N,u(x)-.2,u(x)+.2,6.2,6.7,.1)})}
    const c=u(11);open.push([N.at(c),1.6,'round',2.5,3.9,.7,'door']);loose(TRIM,PLAIN,()=>{m.arch(N,c,1.6,4.25,1.25,.3,.16,14);m.arch(N,c,1.6,4.25,1.65,.16,.24,14)})
    open.push(...cross(N,c,7.45,2.3,2.4,{cross:[],panes:3,rim:.1}));loose(TRIM,PLAIN,()=>{block(N,c-1.75,c-1.45,7.2,10,.14);block(N,c+1.45,c+1.75,7.2,10,.14);block(N,c-1.45,c+1.45,10.05,10.35,.14);m.arch(N,c-1.1,10,10,.38,.28,.14,6,90,180);m.arch(N,c+1.1,10,10,.38,.28,.14,6,0,90)})
    for(const s of [-1,1]){
      const [x,z]=N.at(c+s*2.35,.35)
      loose(STONE,PLAIN,()=>{for(const [a,b,y,e] of [[.4,.62,4.1,.45],[.62,.85,4.55,.4],[.9,1.1,4.95,.4],[1.1,1.35,5.35,.45],[1.35,1.45,5.8,.4]])k.cone(x,z,a,b,y,y+e,20);k.cone(x,z,.36,.36,1.6,4.1,12)})
      loose(TRIM,PLAIN,()=>{k.cone(x,z,1.5,1.5,6.2,6.4,24);k.cone(x,z,1.42,1.42,6.4,7.2,24);k.cone(x,z,1.52,1.52,7.2,7.36,24);for(let i=0;i<14;i++){const a=i/14*6.2832,q=1.44;k.box({x:x+Math.sin(a)*q,z:z-Math.cos(a)*q,ux:Math.sin(a),uz:-Math.cos(a)},.1,.36,6.5,7.1)}})
    }
    loose(TRIM,PLAIN,()=>{block(N,c-2,c+2,6.1,7.2,.8);block(N,c-2,c+2,7.2,7.36,.9);block(N,c-2,c+2,5.75,6.1,.8,-.1,.4);for(let i=0;i<7;i++)block(N,c-1.35+i*.45-.14,c-1.35+i*.45+.14,6.4,7.05,.88,.7)})
    // West front, the middle axis wider, with a small balcony over the passage of the mill.
    const w=x=>x+.85;for(const x of [5.2,17])pair(W,w(x),x===5.2?1.95:1.8);pair(W,w(11.2),2.5);loose(TRIM,PLAIN,()=>{const c=w(11.2);block(W,c-1.6,c+1.6,1.2,2,.8);block(W,c-1.7,c+1.7,2,2.15,.9);block(W,c-1.5,c+1.5,.6,1.2,.6,-.1,.1);m.arch(W,w(11.4),-6,-2.05,1.85,.35,.12,14);for(let i=0;i<7;i++)block(W,c-1.35+i*.45-.13,c-1.35+i*.45+.13,1.35,1.9,.87,.7)})
    // Towards the river, beside the gallery; towards the terrace over the arch.
    pair(S,14.6,1.05);pair(S,19.4,1.8)
    pair(E,21.7-9.8,1.9,[FIRST]);open.push(...cross(E,21.7-11.2,GROUND[0],1.5,3,{cross:[.6],panes:4}),[E.at(21.7-8.4),1.6,'rect',1.3,2.9,.5,'door'])
    k.solid(box(-1.25,-.85,22.35,21.7),1.05,EAVES,{openings:open})
    for(const f of [N,W,S,E]){belts(f);cornice(f)}
    // Small lights of the kitchens in the foot.
    const slit=(f,u,y,w,h)=>{loose(TRIM,PLAIN,()=>{block(f,u-w/2-.12,u+w/2+.12,y-.12,y+h+.12,.03)});loose('#2c3136',GLASS,()=>{const p=(a,b)=>{const [x,z]=f.at(u+a,.05);return [x,y+b,z]};k.quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h))})}
    for(const x of [5,17.6])slit(W,w(x),-1.4,.55,1.4);for(const x of [2.4,6.4])slit(W,w(x),-3,1.1,.4);slit(N,u(2.6),-.4,.6,1);slit(N,u(19.8),-.2,.6,.8)
    // The corner turrets.
    turret(P(-.5,-.2),1.75,.9,15,20.2,[[bear(-35),2.4,7.6,12.6],[bear(-120),2.6,7.8]]);turret(P(22.3,-.9),1.75,.9,15.2,20.6,[[bear(-8),2.4,7.6,12.6]]);turret(P(-.6,21.7),1.7,.9,14.8,19.8,[[bear(-75),2.4,7.6,12.4],[bear(200),7.6,12.4]])
    for(const [x,z] of [P(22.3,-.9)])k.using({ink:BASE,kind:ASHLAR},()=>k.cone(x,z,1.9,1.8,-8,1,24))
    // Two pavilions with ridges towards the river, joined by a third one across.
    const top=23
    hip([P(-1.25,-.85),P(9.4,-.85),P(9.4,21.7),P(-1.25,21.7)].map((_,i,a)=>a[(i+1)%4]),P(4.3,4.9),P(4.3,15.6),EAVES,top,{over:.35})
    hip([P(12.8,-.85),P(22.35,-.85),P(22.35,21.7),P(12.8,21.7)].map((_,i,a)=>a[(i+1)%4]),P(17.8,4.6),P(17.8,15.2),EAVES,top-.4,{over:.35})
    hip([P(4,.6),P(18,.6),P(18,20.2),P(4,20.2)],P(4,10.6),P(18,10.6),EAVES+.2,top-.1,{gables:[1,1]})
    for(const [a,b,y] of [[4.3,4.9,top],[4.3,15.6,top],[17.8,4.6,top-.4],[17.8,15.2,top-.4]]){const [x,z]=P(a,b);spike(x,y,z,3)}
    // Dormers: the middle ones have a second storey.
    const small={w:3.1,h:3.3,rows:[[.6,2.35]],wide:1.75,crest:3.2,deep:3.6,cross:[.6]},big={w:3.9,h:3.4,rows:[[.6,2.4]],wide:2.5,crest:4.1,deep:6.5,cross:[.6]}
    for(const [a,b,t,d] of [[4.8,-.7,0,small],[17.2,-.7,0,small],[11,-.75,0,big],[-1.1,5.2,270,small],[-1.15,11.2,270,big],[-1.1,17,270,small],[13.8,21.5,180,{...small,w:2.4,wide:1.2,deep:3}],[19.4,21.5,180,small],[22.2,9.8,90,small]]){
      lucarne(...P(a,b),bear(t),EAVES+.2,d)
      if(d===big){const f=side(...P(a,b),.06,bear(t),1.4);loose('#363e45',GLASS,()=>{const p=(u,y)=>{const [x,z]=f.at(u,.02);return [x,y,z]};k.quad(p(.35,16.7),p(1.05,16.7),p(1.05,18.1),p(.35,18.1))})}
    }
    // Chimneys: broad ones with pilasters and niches.
    const rich=(a,b,t,y0,y1,l,w)=>{const [x,z]=P(a,b);stack(x,z,L.turn+t,y0,y1,{l,w,style:'plain',hat:false,foot:.62});for(const f of facesOf(o_rect(x,z,l,w,L.turn+t)))strips(f,f.long>2?[.2,f.long/2,f.long-.2]:[.2,f.long-.2],y1-3.6,y1-1.6,{w:.3,out:.12})}
    rich(3.2,8.4,0,14,24.9,3,1.5);rich(3.2,13.3,0,14,24.9,3,1.5);rich(14.9,16.4,0,14,24.6,2.9,2.4);rich(18.8,10.6,0,16,25.2,3.2,1.2);rich(22.2,15.6,0,EAVES,22.6,2.2,1.8);rich(3.6,22.3,0,6,24.6,1.9,1.2)
  })
  k.using(story(['Drawbridge and terrace','Zugbrücke und Terrasse'],['A round terrace stands before the door. The gap to the pier of the stone bridge is closed by a drawbridge.','Vor der Tür liegt eine runde Terrasse. Die Lücke zum Pfeiler der steinernen Brücke schließt eine Zugbrücke.']),()=>{
    const ring=[...Array.from({length:7},(_,i)=>{const a=(180+i*15)/57.2958;return P(9+Math.cos(a)*2.9,-3.6+Math.sin(a)*2.9)}),...Array.from({length:7},(_,i)=>{const a=(270+i*15)/57.2958;return P(13+Math.cos(a)*2.9,-3.6+Math.sin(a)*2.9)}),P(15.9,-.8),P(6.1,-.8)]
    k.using({ink:BASE,kind:ASHLAR},()=>{k.solid(grow(ring,-.35),-8,.2);k.solid(ring,.2,1.6,{top:[SAND,CLOTH]});loose(BASE,PLAIN,()=>{for(const [y,d] of [[-1.4,-.3],[-.8,-.2],[-.2,-.08]])k.solid(grow(ring,d),y,y+.5)})})
    const open=(f)=>{const [x,z]=f.at(f.long/2),[a,b]=P(11,-6.5);return Math.hypot(x-a,z-b)>1.1&&Math.hypot(x-P(11,-.8)[0],z-P(11,-.8)[1])>1.2}
    for(const f of facesOf([...ring].reverse()))if(open(f))k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-.35),f.at(0,-.35)],1.5,2.55)
    // The pier at the end of the stone bridge, with two round corners.
    k.using({ink:BASE,kind:ASHLAR},()=>{const pier=[P(6.8,-15.8),P(6.8,-11.6),P(7.4,-10.4),P(8.6,-10),P(12.4,-10),P(14,-10.6),P(14.6,-11.8),P(14.4,-14),P(12.8,-15.8)];k.solid(pier,-8,1.35,{top:[SAND,CLOTH]});for(const [a,b,r] of [[7.2,-11.6,1.9],[13.6,-12.4,2]]){const [x,z]=P(a,b);k.cone(x,z,.5,r,-1.6,.6,18);k.cone(x,z,r,r,.6,1.4,18);const path=arc(x,z,r,L.bear(a<10?185:-20),L.bear(a<10?185:-20)+190,16);k.band(path,0,k.lengthOf(path,false),-.15,.15,1.3,2.4,{closed:false})}})
    loose('#6b553e',PLAIN,()=>{k.solid(box(9.4,-10.2,12.6,-6.3),1.25,1.5);for(const a of [9.5,12.5])for(const y of [1.95,2.45])k.beam([...P(a,-10.2)].flatMap((v,i)=>i?[y,v]:[v]),[...P(a,-6.3)].flatMap((v,i)=>i?[y,v]:[v]),.07)})
    // The stone bridge from the court on a pointed arch.
    const f=F(6.9,-26.5,6.9,-14.6),h=f.long/2,e=[[-1.9,-7.9],[1.9,-7.9]];for(let i=0;i<=8;i++){const t=i/8;e.push([1.9*(1-t**1.7),-3.4+3.1*Math.sin(t*1.5708)])}for(let i=7;i>=0;i--){const t=i/8;e.push([-1.9*(1-t**1.7),-3.4+3.1*Math.sin(t*1.5708)])}
    k.using({ink:BASE,kind:ASHLAR},()=>{k.plate(f.frame(h,-2.9),[[-h,-8],[h,-8],[h,1.3],[-h,.9]],[e.map(([a,b])=>[a+1.6,b])],5.8);for(const g of [f,F(12.7,-14.6,12.7,-26.5)])k.solid([g.at(0),g.at(g.long),g.at(g.long,-.35),g.at(0,-.35)],.8,2.05)})
    k.using({ink:SAND,kind:CLOTH,loose:true},()=>k.lid(box(7.2,-26.4,12.4,-14),1.37))
  })
}
const o_rect=(x,z,l,w,t)=>{const a=t/57.2958,u=[Math.sin(a),-Math.cos(a)];return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([p,q])=>[x+u[0]*p*l/2-u[1]*q*w/2,z+u[1]*p*l/2+u[0]*q*w/2]).reverse()}

/** The chapel, the library and the great arch between them. */
function east({k,m,o,tent,spike,turret,cornice,belts,hole}){
  const {P,F,box,ring,bear}=L,{cross,strips,lucarne}=o,{loose,block}=m,back=r=>[...r].reverse()
  k.using(story(['Chapel','Kapelle'],['Its glass was lost to a bomb in 1944; the windows of today are by Max Ingrand, from 1954. In the Revolution Louise Dupin saved the chapel by using it as a store for wood.','Ihre Fenster zerstörte 1944 eine Bombe, die heutigen von 1954 schuf Max Ingrand. In der Revolution rettete Louise Dupin die Kapelle, indem sie Holz darin lagern ließ.']),()=>{
    const foot=ring([[22,-.9],[30.9,-.9],[32.2,1.2],[32.2,3.8],[30.6,5.8],[22,5.8]]),wall=ring([[22,-.55],[29.4,-.55],[31,1.1],[31,3.6],[29.4,5.3],[22,5.3]]),high=ring([[22,-.35],[29.2,-.35],[30.7,1.2],[30.7,3.5],[29.2,5.1],[22,5.1]]),open=[]
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(foot,-8,1.2,{out:.25}));k.solid(wall,1.2,3.95)
    for(const f of facesOf(back(high))){
      const [x,z]=f.at(f.long/2);if(f.long<1.4||Math.hypot(x-P(22,2.4)[0],z-P(22,2.4)[1])<1)continue
      for(const u of f.long>5?[f.long*.34,f.long*.72]:[f.long/2]){
        const w=f.long>5?1.35:Math.min(1.25,f.long-.75);open.push([f.at(u),4.5,'point',w,4.7,.45,'pane'])
        loose(TRIM,PLAIN,()=>{block(f,u-.05,u+.05,4.5,8.2,-.1,-.4);m.arch(f,u-w/4,7.3,7.3,w/4-.05,.08,-.1,6);m.arch(f,u+w/4,7.3,7.3,w/4-.05,.08,-.1,6);m.arch(f,u,8.25,8.25,.18,.08,-.1,10,0,360);block(f,u-w/2-.16,u-w/2,4.5,7.9,.08);block(f,u+w/2,u+w/2+.16,4.5,7.9,.08);const p=(a,y)=>{const [x,z]=f.at(u+a,.05);return [x,y,z]};for(const s of [-1,1]){k.beam(p(s*(w/2+.08),7.9),p(s*(w/3),8.8),.2,.16);k.beam(p(s*(w/3),8.8),p(0,9.4),.2,.16)}})
      }
      loose(TRIM,PLAIN,()=>{for(const u of f.long>5?[.25,f.long*.53,f.long-.25]:[.2,f.long-.2]){block(f,u-.2,u+.2,1.3,3.7,.55);block(f,u-.2,u+.2,3.7,9.9,.3);block(f,u-.24,u+.24,9.9,10.2,.36);block(f,u-.2,u+.2,10.2,11,.2)}})
      o.lines(f,[[3.75,.25,.4],[10.2,.16,.14],[11.05,.35,.4]])
    }
    k.solid(high,3.95,11.4,{openings:open});tent(high,P(20,2.4),P(27.4,2.4),11.4,17)
    lucarne(...P(30.45,2.35),bear(90),11.4,{w:1.8,h:2.2,rows:[[.4,1.5]],wide:.8,n:1,crest:2,deep:2.6})
    const [a,b]=P(27.4,2.4);m.figure(a,17.1,b,1.7,{ink:'#8b8674',turn:90})
    // The spire of wood and lead, partly gilt.
    const [x,z]=P(25.1,2.4),D='#474c53',GOLD='#b7923f',ring8=(r,h,ink)=>loose(ink,PLAIN,()=>{for(let i=0;i<8;i++){const t=i*.7854;k.box({x:x+Math.sin(t)*r,z:z-Math.cos(t)*r,ux:Math.sin(t),uz:-Math.cos(t)},.12,.14,h[0],h[1])}})
    loose(D,PLAIN,()=>{k.cone(x,z,.95,.85,15.6,18,12);k.cone(x,z,1,.9,18,18.25,12);k.cone(x,z,.95,.95,20.1,20.4,12);k.cone(x,z,.9,.55,20.4,21.1,12);k.cone(x,z,.62,.62,22.6,22.85,10);k.cone(x,z,.6,.3,22.85,23.5,10);k.cone(x,z,.3,.12,23.5,24.4,8);k.cone(x,z,.04,.03,24.3,25.7,5)});ring8(.8,[18.2,20.2],D);ring8(.5,[21,22.7],D)
    loose(GOLD,PLAIN,()=>{for(const [r,y] of [[.99,17],[.97,17.6],[.98,20.2],[.65,22.7],[.32,23.5]])k.cone(x,z,r,r,y,y+.12,12);k.beam([x-.3,25.2,z],[x+.3,25.2,z],.07);k.cone(x,z,.14,.14,24.3,24.5,8)})
  })
  k.using(story(['Terrace over the arch','Terrasse über dem Bogen'],['Water of the Cher once drove a mill here. Its two piers still carry the house.','Hier trieb das Wasser des Cher einst eine Mühle an. Ihre beiden Pfeiler tragen das Haus noch heute.']),()=>{
    const f=F(26.8,14.2,26.8,5);k.using({ink:BASE,kind:ASHLAR},()=>k.plate(f.frame(f.long/2,-2.3),[[-4.6,-8],[4.6,-8],[4.6,1.4],[-4.6,1.4]],[hole(0,7.7,.35)],4.6));loose(TRIM,PLAIN,()=>m.arch(f,4.6,-5,.35-3.85,3.85,.5,.14,18))
    o.lines(f,[[1.2,.25,.25]]);m.balustrade(f,.2,f.long-.2,1.45,{h:1,step:.34,out:-.15});k.using({ink:'#cbbfa6',kind:CLOTH,loose:true},()=>k.lid(box(22.4,5.6,26.6,13.8),1.46))
  })
  k.using(story(['Library wing','Bibliotheksflügel'],['Catherine de’ Medici had her library in this wing above the water.','In diesem Flügel über dem Wasser hatte Katharina von Medici ihre Bibliothek.']),()=>{
    const body=ring([[22,14],[27.4,13.9],[30,14.7],[31.5,16],[31.8,17.9],[30.4,19.9],[22,20.6]]),foot=ring([[22,13.9],[26.6,13.7],[31,14.4],[33.2,16.6],[32.6,19.2],[30.8,20.7],[22,21.6]]),open=[]
    k.using({ink:BASE,kind:ASHLAR},()=>k.solid(foot,-8,-.6,{out:.2}));k.solid(grow(body,.3),-.6,1.1);const faces=facesOf(back(body))
    for(const f of faces){
      const [x,z]=f.at(f.long/2);if(Math.hypot(x-P(22,17.3)[0],z-P(22,17.3)[1])<1.5)continue
      const south=f.long>7
      if(south){for(const [y,h] of [[2.4,2.6],[7.4,2.5]])open.push(...cross(f,2.6+2.6,y,1.5,h,{cross:[.6],panes:3}))}
      if(f.long>1.6)for(const y of [2.6,7.6])open.push(...cross(f,south?f.long-1:f.long/2,y,.75,1.35,{n:1,cross:[],panes:3,rim:.12}))
      belts(f);o.lines(f,[[10.6,.18,.14],[11.35,.4,.35]]);loose(TRIM,PLAIN,()=>{for(const e of [0,1,2])block(f,f.long/2-Math.min(.9,f.long*.3)*(1-e*.2),f.long/2+Math.min(.9,f.long*.3)*(1-e*.2),.55-e*.4,.95-e*.4,.42-e*.12)})
    }
    k.solid(body,1.05,11.7,{openings:open});tent(body,P(20.5,17.2),P(28.4,17.1),11.7,17.6)
    lucarne(...P(31.4,17),bear(90),11.7,{w:1.7,h:2,rows:[[.4,1.4]],wide:.75,n:1,crest:1.9,deep:2.6});lucarne(...P(26.6,20.1),bear(180),11.7,{w:1.9,h:2.2,rows:[[.4,1.5]],wide:.9,n:1,crest:2.1,deep:2.6})
    turret(P(24.9,12.9),1.35,.9,13.6,17.8,[[bear(70),2.6,7.4,11.4]],[1.1,6.2,7,11.3],20);turret(P(23.6,21.2),1.6,.9,15.4,20.6,[[bear(170),3,7.6,12.4]],[1.1,6.2,7,11.5],24);turret(P(23,6.6),1,1.5,13.2,16.6,[[bear(110),4,8]],[6.2,11],16)
  })
}

/** The gallery on five arches. */
function gallery({k,m,o,tent,spike,dentils,hole}){
  const {P,F,box}=G,{cross}=o,{loose,block}=m,U0=.1,U1=7.9,END=62,AXES=[.9,7.7,13.5,19.7,26.2,32.7,39.5,46.8,55.3],PIERS=[7.7,19.7,32.7,46.8]
  k.using(story(['Gallery over the Cher','Galerie über dem Cher'],['Diane de Poitiers had the bridge built. Catherine de’ Medici set the gallery on it in 1576, built by Jean Bullant after drawings by Philibert de l’Orme: 60 m long and 6 m wide. In the First World War it was a hospital ward, in the Second its south door led out of the occupied zone.','Diane de Poitiers ließ die Brücke bauen. Katharina von Medici setzte 1576 die Galerie darauf, gebaut von Jean Bullant nach Zeichnungen von Philibert de l’Orme: 60 m lang und 6 m breit. Im Ersten Weltkrieg war sie Lazarett, im Zweiten führte ihre Südtür aus der besetzten Zone.']),()=>{
    const from=-5,l=END-from,mid=(END+from)/2,W=F(U0,from,U0,END),E=F(U1,END,U1,from),sides=[[W,v=>v-from],[E,v=>END-v]]
    // The bridge: one body with five arches cut through it, and piers with noses against the stream.
    k.using({ink:BASE,kind:ASHLAR},()=>{
      k.plate(W.frame(l/2,-3.9),[[-l/2,-8],[l/2,-8],[l/2,1.25],[-l/2,1.25]],[[3.85,3.5,-.2],[13.85,7.6,.55],[26.2,8.6,.6],[39.7,9.6,.55],[54.6,11.2,.5]].map(([v,w,c])=>hole(v-mid,w,c)),7.8)
      for(const v of PIERS){const w=v===7.7?1.95:2.1;k.solid([P(.4,v-w),P(-1.1,v-w),P(-2.1,v-w+1),P(-2.1,v+w-1),P(-1.1,v+w),P(.4,v+w)],-8,.85,{out:.15});k.solid([P(7.6,v-w),P(8.9,v-w),P(10.3,v),P(8.9,v+w),P(7.6,v+w)],-8,.85,{out:.15})
        for(const r of [[P(.4,v-w),P(-1.1,v-w),P(-2.1,v-w+1),P(-2.1,v+w-1),P(-1.1,v+w),P(.4,v+w)],[P(7.6,v-w),P(8.9,v-w),P(10.3,v),P(8.9,v+w),P(7.6,v+w)]])loose('#b5ab95',PLAIN,()=>k.solid(grow(r,.18),.85,1.2))}
    })
    for(const [f,q] of sides)loose(TRIM,PLAIN,()=>{for(const [v,w,c] of [[3.85,3.5,-.2],[13.85,7.6,.55],[26.2,8.6,.6],[39.7,9.6,.55],[54.6,11.2,.5]])m.arch(f,q(v),-6,c-w/2,w/2,.5,.07,16)})
    const open=[]
    for(const [f,q] of sides){
      AXES.forEach((v,i)=>{
        const u=q(v);open.push(...cross(f,u,7.55,1.3,3,{n:2,cross:[.5],panes:3,rim:.18,ink:TRIM}))
        if(!PIERS.includes(v))open.push(...cross(f,u,2.4,1.35,2.9,{n:2,cross:[],panes:5,rim:.2}))
        // A low arch over each upper window that reaches the cornice, and a sunk panel to the next one.
        loose(TRIM,PLAIN,()=>{for(const s of [-1,1]){block(f,u+s*.98-.14,u+s*.98+.14,7.3,10.9,.1);block(f,u+s*1.05-.22,u+s*1.05+.22,10.7,11,.22)}block(f,u-1.35,u+1.35,10.95,11.12,.2);m.arch(f,u,10.05,10.05,1.5,.2,.24,10,42,138)})
        const next=AXES[i+1]??61.6,a=Math.min(q(v+1.6),q(next-1.6)),b=Math.max(q(v+1.6),q(next-1.6))
        if(b-a>1)loose(TRIM,PLAIN,()=>{block(f,a,b,8.1,8.24,.1);block(f,a,b,10.2,10.34,.1);block(f,a,a+.14,8.1,10.34,.1);block(f,b-.14,b,8.1,10.34,.1);block(f,a+.3,b-.3,8.5,9.95,.03)})
      })
      o.lines(f,[[1.15,.2,.14],[6.15,.28,.22],[7,.2,.16],[11.25,.16,.16],[EAVES-.35,.4,.5]]);dentils(f,11.6,{every:.75,w:.3,h:.42,out:.36})
    }
    const S=F(U0,END,U1,END);for(const y of [2.6,7.8])open.push([S.at(3.9),y,'rect',1.4,2.6,.3,y<3?'door':'pane']);o.lines(S,[[6.15,.28,.22],[EAVES-.35,.4,.5]]);m.quoins(W,W.long,-6,12,{w:1,h:.55,out:.08});m.quoins(E,0,-6,12,{w:1,h:.55,out:.08})
    k.solid(box(U0,from,U1,END),1.2,EAVES,{openings:open})
    // Half-round bays on the piers with arched windows and a balcony on top.
    PIERS.forEach(v=>{for(const [u,b] of [[.25,270],[7.75,90]]){
      const [x,z]=P(u,v),r=1.8,B=G.bear(b),f=side(x,z,r,B,1.7)
      k.solid(drum(x,z,r,[[B,1.7]],26),1.2,6.3,{openings:[[f.at(.85),2.3,'round',1.2,2.9,.4,'pane']]});loose(TRIM,PLAIN,()=>{m.arch(f,.85,2.3,4.6,.6,.18,.1,10);block(f,.35,1.35,3.75,3.85,-.2,-.35);block(f,.8,.9,2.3,5,-.2,-.35);k.cone(x,z,r+.05,r+.3,1.05,1.35,26);k.cone(x,z,r+.05,r+.35,6.05,6.4,26)});k.band(round(x,z,r+.12,26),0,2*Math.PI*r,-.28,0,6.4,7.3)
    }})
    // The low link to the corner tower of the house.
    const link=box(-.75,-5,1,-.4),K=F(-.75,-5,-.75,-.4);k.using({ink:BASE,kind:ASHLAR},()=>k.solid(grow(link,.06),-8,1.1));k.using({ink:STONE},()=>k.solid(link,1,6.3,{openings:[...cross(K,2.6,2.4,.8,2,{n:1,cross:[],panes:4,rim:.14})]}));o.lines(K,[[6.05,.28,.22],[1.1,.2,.14]])
    // Roof, dormers with round windows, chimney.
    tent(box(U0,from+2,U1,END),P(4,1),P(4,57),EAVES,20.1,.45)
    for(const [f,q] of sides)for(const v of AXES)eye(f,q(v))
    const [x,z]=P(5.4,60.6);o.stack(x,z,G.turn+90,EAVES-.2,24.4,{l:1.9,w:1.4,style:'plain',hat:false,foot:0});for(const v of [1,57])spike(...[P(4,v)].flatMap(([a,b])=>[a,20.1,b]),1.4)
    function eye(f,u){
      const g=f.part(u-1.25,u+1.25,-.25),y=EAVES+.05
      k.using({ink:TRIM,kind:PLAIN},()=>{k.solid([g.at(.2),g.at(2.3),g.at(2.3,-2.6),g.at(.2,-2.6)],y,y+2.75)})
      loose(TRIM,PLAIN,()=>{block(g,0,2.5,y,y+.4,.16);block(g,0,2.5,y+2.1,y+2.35,.2);m.arch(g,1.25,y+1.65,y+1.65,1.3,.2,.2,8,38,142);block(g,.55,1.95,y+2.35,y+2.8,.06);m.arch(g,1.25,y+1.22,y+1.22,.55,.2,.12,14,0,360);for(const s of [0,1]){const p=(a,h)=>{const [x,z]=g.at(s?2.5-a:a,.02);return [x,h,z]};k.beam(p(-.12,y+.45),p(.2,y+1.5),.3,.24);k.beam(p(.2,y+1.5),p(.12,y+2.1),.24,.24)}})
      loose('#30363c',GLASS,()=>k.polygon(Array.from({length:14},(_,i)=>{const a=i/14*6.2832,[x,z]=g.at(1.25+Math.cos(a)*.55,.03);return [x,y+1.22+Math.sin(a)*.55,z]})))
      k.using({ink:SLATES,kind:SLATE},()=>{const p=(a,b,h)=>{const [x,z]=g.at(a,b);return [x,h,z]};o.up(p(.05,.05,y+2.3),p(1.25,.05,y+3),p(1.25,-3.4,y+3),p(.05,-2.9,y+2.3));o.up(p(1.25,.05,y+3),p(2.45,.05,y+2.3),p(2.45,-2.9,y+2.3),p(1.25,-3.4,y+3))})
    }
    // The old annexe between the gallery and the house, half sunk to the river.
    const A=L.box(11.6,21.6,15.4,27.4);k.using({ink:BASE,kind:ASHLAR},()=>k.solid([L.P(11.2,21.6),L.P(18.4,21.8),L.P(18.8,24),L.P(17,28.4),L.P(11.2,28.6)],-8,1.2));k.solid(A,1.1,6.4,{openings:[...cross(L.F(15.4,27.4,15.4,21.6),1.4,2.5,.7,1.6,{n:1,cross:[],rim:.12,panes:3}),...cross(L.F(15.4,27.4,15.4,21.6),4.2,2.5,1,2.4,{n:1,cross:[],rim:.12,panes:4})]});loose(TRIM,PLAIN,()=>k.solid(grow(A,.25),6.15,6.5))
    const [c,d]=L.P(16.6,23.6);k.cone(c,d,1.35,1.35,1,5.2,12);k.using({ink:SLATES,kind:SLATE},()=>k.cone(c,d,1.6,.05,5.2,7.1,12));for(const y of [1.6,3.6]){const f=side(c,d,1.36,L.bear(110),.6);loose('#30363c',GLASS,()=>{const p=(a,b)=>{const [x,z]=f.at(a,.02);return [x,y+b,z]};k.quad(p(0,0),p(.6,0),p(.6,1),p(0,1))})}
    // Steps and quay on the far bank.
    k.using({ink:WALL,kind:ASHLAR},()=>{k.solid(box(-1.2,60,.2,66),-8,.4);k.solid(box(8.4,57.2,14,62),-8,-.6)})
  })
}

function marques({k,m,o}){
  const {cross,bell,lantern,lucarne,stack}=o,{loose,block}=m,[x,z]=[-39.3,-48.7],[a,b]=[-36.6,-54.5],TOWER='#dccbb2'
  k.using(story(['Tower of the Marques','Turm der Marques'],['The keep of the castle of the Marques family that stood here before. Bohier pulled the rest down and gave the tower windows and dormers in the style of the Renaissance.','Der Bergfried der Burg, die der Familie Marques gehörte. Bohier riss den Rest ab und gab dem Turm Fenster und Gauben im Stil der Renaissance.']),()=>{
    const open=[],flats=[]
    for(const t of [62,150]){const f=side(x,z,5.1,t,2.8);flats.push([t,2.8]);for(const [y,h] of [[1.7,3.6],[6.8,2.9]]){open.push(...cross(f,1.4,y,1.7,h,{cross:[.6],panes:4,rim:.3}));loose(TRIM,PLAIN,()=>{block(f,.05,2.75,y+h+.35,y+h+.6,.22);block(f,.05,2.75,y-.35,y-.1,.2)})}}
    k.using({ink:TOWER},()=>k.solid(drum(x,z,5.1,flats,44),-8,11,{openings:open}));k.using({ink:BASE,kind:ASHLAR},()=>k.cone(x,z,5.5,5.12,-8,.4,40))
    m.crown(x,z,5.1,11.3,{out:.45,drop:1.1,n:32,breast:.02,high:.02,merlon:9,gap:.01});const wins=[20,105,195,235,275,315].map(t=>[side(x,z,5.55,t,.8).at(.4),12.6,'rect',.6,.9,.4,'pane'])
    k.solid(drum(x,z,5.55,[20,105,195,235,275,315].map(t=>[t,.9]),44),11.3,14.6,{openings:wins});loose(TRIM,PLAIN,()=>{k.cone(x,z,5.6,5.75,11.3,11.6,44);k.cone(x,z,5.6,5.9,14.2,14.65,44)})
    bell(x,z,[[6.05,14.6],[4.9,16.3],[3.6,18.6],[2.4,20.9],[1.5,22.4],[1.15,23]],{ink:SLATES});lantern(x,z,1.1,23,26,{tip:2.6,ink:'#6f7780'})
    for(const t of [62,150]){const f=side(x,z,6,t,2);lucarne(...f.at(1),t,12.2,{w:2.7,h:3,rows:[[.3,2.3]],wide:1.6,crest:2.2,deep:3})}
    stack(...[[x-3.6,z+2.2]].flat(),30,13,24.6,{l:2.2,w:1.2,style:'plain',hat:false})
    // The stair turret with its door to the court.
    const flat=[[70,1.9],[20,.9],[110,.9]],f=side(a,b,2.35,70,1.9),win=[[70,.9]].concat([[20,.9],[110,.9]]).flatMap(([t])=>{const g=side(a,b,2.35,t,t===70?1.9:.9);return [8.2,12,15.4].filter((_,i)=>t!==70||i).map(y=>[g.at(g.long/2),y,'rect',.6,1.2,.35,'pane'])})
    k.using({ink:TOWER},()=>k.solid(drum(a,b,2.35,flat,28),-8,11));k.solid(drum(a,b,2.45,flat,28),11,17.6,{openings:win});loose(TRIM,PLAIN,()=>{k.cone(a,b,2.4,2.65,11,11.35,28);k.cone(a,b,2.4,2.6,13.9,14.1,28);k.cone(a,b,2.45,2.95,17,17.65,28);m.pilaster(f,.25,1.4,4.4,{w:.3});m.pilaster(f,1.65,1.4,4.4,{w:.3});block(f,-.1,2,4.4,5,.3);block(f,.2,1.7,5,6.4,.16);m.arch(f,.95,6.4,6.4,.5,.2,.16,8)});loose('#5f4a35',PLAIN,()=>block(f,.5,1.4,1.4,3.7,.04))
    m.frieze(face2(f),0,1.9,17,{every:.63});k.using({ink:SLATES,kind:SLATE},()=>{k.cone(a,b,3.05,1.9,17.6,18.8,28);k.cone(a,b,1.9,.06,18.8,22.2,28)});m.finial(a,22.1,b,2)
    k.using({ink:WALL,kind:ASHLAR},()=>{const g=side(a,b,3.4,70,3);for(let i=0;i<4;i++)k.solid([g.at(.2-i*.1,i*.35),g.at(2.8+i*.1,i*.35),g.at(2.8+i*.1,-1.5),g.at(.2-i*.1,-1.5)],.3,1.35-i*.16)})
    loose('#4c6b34',LEAVES,()=>{for(const [t,y,r] of [[96,1.2,1.1],[104,2.6,1.2],[112,1.4,1.2],[120,3.2,1],[98,4.3,.8],[108,4.9,.7],[128,1.3,1]]){const q=side(x,z,5.1,t,1).at(.5);k.cone(...q,r*.8,r,y-1,y,8);k.cone(...q,r,.2,y,y+r,8)}})
  })
  const court=[...COURT].reverse()
  k.using(story(['Forecourt','Vorhof'],['A square of land with water on every side, where the older castle stood.','Ein Viereck mit Wasser auf allen Seiten, auf dem die ältere Burg stand.']),()=>{
    k.using({ink:WALL,kind:ASHLAR},()=>{
      k.solid(COURT,-8,.75,{out:.5,top:['#d8cfba',CLOTH]});loose(WALL,PLAIN,()=>{for(const [i,f] of facesOf(court).entries())if(f.long>4){const cut=f.long>30?0:0;void i;for(const [p,q] of gaps(f,cut))block(f,p,q,.7,1.35,.12,-.5)}})
      k.cone(-34.4,-40.6,.5,1.3,-2.6,-.4,16);k.cone(-34.4,-40.6,1.3,1.3,-.4,.8,16);k.band(round(-34.4,-40.6,1.35,16),0,8.2,-.3,0,.7,1.8)
      // The bridge from the gardens.
      const f=face3([-53.5,-93.6],[-57.5,-104.4]);k.plate(f.frame(f.long/2,-2.2),[[-f.long/2-1,-8],[f.long/2+1,-8],[f.long/2+1,.5],[-f.long/2-1,.7]],[Array.from({length:12},(_,i)=>i).map(i=>i===0?[-2,-7.9]:i===1?[2,-7.9]:[2*Math.cos((i-2)/9*Math.PI),-3.2+2*Math.sin((i-2)/9*Math.PI)])],4.4)
      k.using({ink:'#d8cfba',kind:CLOTH,loose:true},()=>k.lid([f.at(-1.5,-.3),f.at(f.long+1.2,-.3),f.at(f.long+1.2,-4.1),f.at(-1.5,-4.1)],.76));for(const s of [0,-4])k.solid([f.at(0,s),f.at(f.long,s),f.at(f.long,s-.4),f.at(0,s-.4)],.5,1.5)
    })
    // Old well by the tower.
    k.using({ink:STONE},()=>{const r=round(-31.5,-57,1,12);k.band(r,0,k.lengthOf(r),-.25,0,.7,1.6)});m.finial(-31.5,1.6,-57,2)
  })
  function gaps(f){
    // Open where the bridges and the tower meet the court.
    const spots=[[-39.3,-48.7,5.2],[-36.6,-54.5,2.4],[...L.P(9.7,-25.5),2.8],[-51,-91,3.2]],n=Math.ceil(f.long),out=[];let s=null
    for(let i=0;i<=n;i++){const u=f.long*i/n,[p,q]=f.at(u),free=i<n&&!spots.some(([c,d,r])=>Math.hypot(p-c,q-d)<r);if(free&&s===null)s=u;if(!free&&s!==null){if(u-s>1)out.push([s,u]);s=null}}
    return out
  }
}
const face3=(a,b)=>facesOf([a,b])[0],face2=f=>f

function gardens({k,m}){
  const {loose}=m,ball=(x,z,r,y,ink='#3f5a30')=>loose(ink,LEAVES,()=>{k.cone(x,z,r*.75,r,y,y+r*.7,9,{under:false});k.cone(x,z,r,r*.72,y+r*.7,y+r*1.35,9,{under:false});k.cone(x,z,r*.72,0,y+r*1.35,y+r*1.75,9,{under:false})})
  const along=(ring,step,draw)=>{let s=step/2,i=0;facesOf(ring).forEach(f=>{while(s<f.long){draw(...f.at(s),i++);s+=step}s-=f.long})}
  const INKS=['#c98aa0','#8d7bb5','#d9c7d2','#b85f7c']
  /** A lawn within a border of flowers: the line of white santolina, small trees and balls of box. */
  function bed(list,y,{wide=3.3,scrolls=[],balls=6.5,big=[]}={}){
    const ring=list,inner=grow(ring,-wide)
    k.using({ink:'#5f7a40',kind:CLOTH,loose:true},()=>{k.lid(ring,y+.05);k.using({ink:LAWN},()=>k.lid(inner,y+.12));k.using({ink:'#7c6a56'},()=>k.lid(ring,y+.08,[grow(ring,-wide*.72)]))})
    loose('#cfd0bd',LEAVES,()=>k.band(inner,0,k.lengthOf(inner),-.22,.22,y,y+.3))
    loose('#4a6636',LEAVES,()=>k.band(ring,0,k.lengthOf(ring),-.35,0,y,y+.35))
    // Flowers in short strips of one colour.
    const mid=grow(ring,-wide*.36),l=k.lengthOf(mid),n=Math.round(l/2.6);for(let i=0;i<n;i++)loose(INKS[Math.floor(k.roll()*4)],LEAVES,()=>k.band(mid,i*l/n,(i+.8)*l/n,-.55,.55,y,y+.38+k.roll()*.2))
    if(balls)along([...mid].reverse(),balls,(x,z,i)=>i%2?ball(x,z,.62,y):loose('#6d8a48',LEAVES,()=>{k.cone(x,z,.05,.05,y,y+1.1,5);k.cone(x,z,.3,.45,y+1,y+1.4,7);k.cone(x,z,.45,0,y+1.4,y+1.9,7)}))
    for(const [x,z] of big)ball(x,z,1.35,y)
    for(const [x,z,r,s,t] of scrolls)loose('#b9c49a',LEAVES,()=>{const p=i=>{const a=t+i/22*s*9.4,q=r*(1-i/24);return [x+Math.cos(a)*q,z+Math.sin(a)*q]};for(let i=0;i<22;i++){const [a,b]=p(i),[c,d]=p(i+1);k.beam([a,y+.16,b],[c,y+.16,d],.24,.1)}})
  }
  const bow=(x,z,r,a0,a1,n=8)=>Array.from({length:n+1},(_,i)=>{const a=(a0+(a1-a0)*i/n)/57.2958;return [x+Math.cos(a)*r,z+Math.sin(a)*r]})
  k.using(story(['Garden of Diane de Poitiers','Garten der Diane de Poitiers'],['Eight great triangles of lawn on a terrace that is walled against the floods of the Cher, about 12,000 square metres. The planting of today follows Achille Duchêne.','Acht große Rasendreiecke auf einer Terrasse, die Mauern gegen das Hochwasser des Cher schützen, zusammen etwa 12.000 Quadratmeter. Die heutige Bepflanzung geht auf Achille Duchêne zurück.']),()=>{
    const Y=-1.95
    k.using({ink:WALL,kind:ASHLAR,loose:true},()=>{k.solid(QUAY,-8,-.28,{out:.8,holes:[SUNK],top:['#dcd3bf',CLOTH]});k.solid(grow(SUNK,.1),-6,Y,{top:[SAND,CLOTH]});loose(WALL,PLAIN,()=>{k.band(QUAY,0,k.lengthOf(QUAY),-.7,0,-.3,.35);k.band(SUNK,0,k.lengthOf(SUNK),0,.45,-.35,.2)})})
    // The flower border below the wall.
    loose('#64773f',LEAVES,()=>k.band(SUNK,0,k.lengthOf(SUNK),-2,-.2,Y,Y+.35))
    const beds=[
      [[[8,-162.5],[60.5,-188.5],[72.5,-164.5],[67,-157]],[[13,-164],[59.5,-186.5]],[[56,-176,4,1,0],[59,-167.5,3.4,-1,2],[42,-172,2.8,1,1]]],
      [[[67.5,-190.5],[118.5,-214.5],[89.5,-166.5],[78,-167.5]],[[69,-189.5],[114,-211.5]],[[82,-177,4,1,1],[94,-189,4.2,-1,3],[80,-187,2.6,1,0]]],
      [[[127,-219],[145,-184],...bow(122,-172,9.6,-28,-168),[95,-162]].slice(),[[126.5,-216],[143,-185.5]],[[126,-199,4.4,1,2],[131,-190,3,-1,1],[115,-186,3,1,0]]],
      [[[98.5,-155.5],...bow(122,-172,9.6,142,12),[148.5,-179.5],[166,-145.5],[98.5,-152.5]],[[147.5,-177],[163,-147]],[[142,-162,4.2,1,0],[150,-155,3,-1,2],[130,-157.5,2.6,1,1]]],
      [[[96.5,-149],[159,-141.5],[105.5,-115],[93,-141]],[[106,-118],[97,-147]],[[103,-137,4,1,1],[112,-129,3.4,-1,0],[125,-137,3,1,2]]],
      [[[87.5,-138],[99.5,-110.5],[47,-87.5],[76.5,-138]],[[97.5,-112.5],[49.5,-91]],[[80,-126,4,1,0],[86,-116,3.6,-1,1],[68,-109,3,1,2]]],
      [[[73,-141],[39.5,-84],[20,-119.5],...bow(43,-135,9.6,165,30),[53,-139.5]].filter((_,i,a)=>i<a.length-1),[[38,-87.5],[21.5,-118]],[[42,-112,4.4,1,2],[37,-100,3,-1,0],[55,-122,2.6,1,1]]],
      [[[-.5,-158],[68,-151.5],[68,-147.5],...bow(43,-135,9.6,-45,-160),[17.5,-124]],[[1.5,-156.5],[18,-127]],[[14,-146,4.2,1,1],[22,-136,3.4,-1,2],[33,-149.5,2.8,1,0]]]
    ]
    for(const [r,big,scrolls] of beds)bed(r,Y,{big,scrolls})
    k.using({ink:LAWN,kind:CLOTH,loose:true},()=>k.lid(arc(83,-152,11,0,360,36),Y+.1));loose(WALL,PLAIN,()=>{const r=arc(83,-152,3.4,0,360,24);k.band(r,0,k.lengthOf(r),-.3,0,Y,Y+.45)});loose('#7d9aa0',WATER,()=>k.lid(arc(83,-152,3.2,0,360,24),Y+.35));loose('#e8eef0',WATER,()=>{k.cone(83,-152,.1,.22,Y,Y+4.6,8);k.cone(83,-152,.22,.04,Y+4.6,Y+5.8,8)})
    // Vases on the wall.
    facesOf([...QUAY].reverse()).forEach((f,i)=>{if(f.long>90&&(i===3||i===0||i===2))for(let u=8;u<f.long-6;u+=11){const [x,z]=f.at(u,-1.2);m.vase(x,-.3,z,1.1,{fill:'#5a7a3c'})}})
  })
  k.using(story(['Garden of Catherine de’ Medici','Garten der Katharina von Medici'],['Five lawns around a round pond, about 5,500 square metres. From here the west side of the castle shows best.','Fünf Rasenflächen um ein rundes Becken, etwa 5.500 Quadratmeter. Von hier zeigt sich die Westseite des Schlosses am besten.']),()=>{
    const Y=-1.95,[x,z]=[-85.3,-30.2]
    k.using({ink:WALL,kind:ASHLAR,loose:true},()=>{k.solid(MEDICI,-8,Y,{out:.5,top:[SAND,CLOTH]});loose(WALL,PLAIN,()=>facesOf([...MEDICI].reverse()).forEach(f=>{const [a,b]=f.at(f.long/2);if(a>-86&&f.long>4)m.block(f,0,f.long,Y-.2,Y+.75,.1,-.55)}))})
    const b=(list,own)=>bed(list,Y,{wide:2.6,balls:4.6,...own})
    b([[-78,-75],[-58,-39],...bow(x,z,12,-31,-122),[-102,-51.5]],{big:[[-77.5,-73],[-60,-40],[-100,-51.5]]})
    b([[-58,-35.5],[-57,-30],[-60,-22.5],[-67,-13],...bow(x,z,12,46,-11,5)],{wide:2.2,big:[[-59,-34.5],[-67,-15]]})
    b([[-69.5,-10],[-83.5,5.5],[-113.5,-22.3],...bow(x,z,12,160,58)],{big:[[-71,-10],[-83.5,3]]})
    b([[-116,-25.2],...bow(x,z,12,172,220,5),[-104.5,-49],[-124,-31]],{wide:2.3,big:[[-122,-31]]})
    b([[-88,-83.5],[-80,-78],[-105,-55],[-113,-63]],{wide:2.2,big:[[-81.5,-77.5]]});b([[-115.5,-61],[-107.5,-52.5],[-129,-33.5],[-136.5,-41.5]],{wide:2.2,big:[[-135,-41.5],[-128.5,-35]]})
    const r=arc(x,z,8,0,360,40);loose('#e3dccb',PLAIN,()=>k.band(r,0,k.lengthOf(r),-.1,.8,Y,Y+.55));loose('#5d7f74',WATER,()=>k.lid(r,Y+.3));loose('#e8eef0',WATER,()=>{for(let i=0;i<10;i++){const a=i*.6283,q=t=>[x+Math.sin(a)*t,z-Math.cos(a)*t];const [c,d,e]=[q(.3),q(1.6),q(3.4)];k.beam([c[0],Y+.4,c[1]],[d[0],Y+2.2,d[1]],.08);k.beam([d[0],Y+2.2,d[1]],[e[0],Y+.4,e[1]],.08)}})
  })
}

export const castle=surveyed({
  id:'chenonceau',name:['Château de Chenonceau','Schloss Chenonceau'],place:['France','Frankreich'],spot:[1.0704,47.32472],zero:60,survey:170,office:'fr',park:120,reach:175,themes:[['5',['Renaissance','Renaissance']]],
  soil:{uGrass:'#5b7340',uDry:'#76844f',uSoil:'#776c55',uRock:'#8f8a7f',uTree:'#3a5230',uPath:'#b9ab8d',uWater:'#4c5f56'},
  clear:clearOf(BARE),
  level:[[grow(QUAY,-3),-2.7],[grow(MEDICI,-3),-2.7],[grow(COURT,-3),0],[HULL,-5.6]],
  look:{loose:true,wall:['#ddd2bc',6],trim:'#e6dfcf',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency. The outline of the castle comes from OpenStreetMap and the aerial picture, the heights of its roofs from the laser. Water sends no laser light back, so the heights of the walls above the river are read off photographs. Fronts, dormers, chimneys and gardens are drawn by hand after photographs, to about half a metre; the front between the chapel and the library and the building beside the gallery are partly hidden there and simplified. Ornament is simplified, the flowers change every season. The inside is missing.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts. Der Umriss des Schlosses folgt OpenStreetMap und dem Luftbild, die Höhen der Dächer dem Laser. Wasser wirft das Laserlicht nicht zurück, deshalb sind die Höhen der Mauern über dem Fluss aus Fotografien abgelesen. Fronten, Gauben, Kamine und Gärten sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau; die Front zwischen Kapelle und Bibliothek und der Anbau neben der Galerie sind dort teils verdeckt und vereinfacht. Der Schmuck ist vereinfacht, die Blumen wechseln mit der Jahreszeit. Das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The castle over the Cher with its two gardens.','Das Schloss über dem Cher mit seinen beiden Gärten.']]],
  mini:{view:[[-4,2,2],236,22,190],foot:-5.5},
  home:[[-3,3,0],239,15,146],
  sights:[[['West side over the Cher','Westseite über dem Cher'],[2,5,6],243,5,125],[['Entrance','Eingang'],[-13,8,-22],340,9,46],[['Chapel and library','Kapelle und Bibliothek'],[0,6,-14],80,10,75],[['Tower of the Marques','Turm der Marques'],[-38,8,-50],55,9,52],[['Garden of Diane de Poitiers','Garten der Diane de Poitiers'],[60,0,-110],150,30,190],[['Garden of Catherine de’ Medici','Garten der Katharina von Medici'],[-78,-2,-30],262,38,88],[['From above','Von oben'],[-5,0,-45],250,52,330]],
  story:[['Thomas Bohier and above all his wife Katherine Briçonnet had this house built from 1513 to 1517. They pulled down the older castle of the Marques family but for its keep, and set the house on the piers of its fortified mill, in the middle of the water. The kitchens lie inside the piers.','Thomas Bohier und vor allem seine Frau Katherine Briçonnet ließen dieses Haus 1513 bis 1517 bauen. Von der älteren Burg der Familie Marques blieb nur der Bergfried stehen; das Haus setzten sie auf die Pfeiler der befestigten Mühle, mitten ins Wasser. In den Pfeilern liegen die Küchen.'],
    ['Diane de Poitiers, the favourite of Henry II, laid out the great garden and had the bridge over the Cher built. His widow Catherine de’ Medici got Chenonceau in exchange for Chaumont and put the gallery on the bridge in 1576; it was opened the next year with a feast for her son Henry III.','Diane de Poitiers, die Favoritin Heinrichs II., legte den großen Garten an und ließ die Brücke über den Cher bauen. Seine Witwe Katharina von Medici bekam Chenonceau im Tausch gegen Chaumont und setzte 1576 die Galerie auf die Brücke; eingeweiht wurde sie im Jahr darauf mit einem Fest für ihren Sohn Heinrich III.']],
  sources:[['Château de Chenonceau: visit guide','https://www.chenonceau.com/wp-content/uploads/2025/11/guide-de-visite-UK.pdf'],['Château de Chenonceau','https://chenonceau.com/en/chateau']]
})
