import {surveyed} from './survey.js'
import {facesOf,mason} from './facade.js'
import {clearOf,turned,valois} from './valois.js'
import {ASHLAR,frame,GLASS,IRON,PAVING,PLAIN,RUBBLE,SLATE} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the house to the east, v to the front in the south;
// the middle of the door is 0. The front court lies at 1, the dry moat behind the house at -2.
const Q=turned(-.5,-.1,100.2),STONE='#f1ecdf',TRIM='#f6f2e7',JOINT='#cbc4b4',PLASTER='#dccfa3',ROUGH='#c6bca6',SLATES='#5d636c',LEAD='#828c96'
const FRONT=[[-2.6,15.8],[2.6,15.8],[2.6,62],[-2.6,62]],COURT=[[-30,6],[30,6],[30,62],[-30,62]]
// Houses of the map within this ring are left out, see scripts/castle_france.py.
const BARE=[[[-42,-26],[42,-14],[42,18],[-42,12]]]
const story=(name,text)=>({item:{name,text}}),G={cross:[],panes:6,rim:.16,post:.09,sill:false,ink:'#e9e7e0'}

function more(k){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#5c6570'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:LEAD,inlay:'#d8cfbc'}),t=tools(k,m,o)
  for(const s of [-1,1]){wing(k,m,o,t,s);pavilion(k,m,o,t,s)}
  middle(k,m,o,t);grounds(k,m,o,t)
})}

function tools(k,m,o){
  const {loose,block}=m,{spot,cross}=o
  const ring=(f,u,y,a,b,t,out,n=16)=>{const p=i=>spot(f,u+Math.cos(i/n*6.2832)*a,out,y+Math.sin(i/n*6.2832)*b);for(let i=0;i<n;i++)k.beam(p(i),p(i+1),t,t)}
  const disc=(f,u,y,a,b,out,n=16)=>k.polygon(Array.from({length:n},(_,i)=>spot(f,u+Math.cos(i/n*6.2832)*a,out,y+Math.sin(i/n*6.2832)*b)))
  /** Fine joints between the courses of stone, left out at windows [u, y, w, h]. */
  const joints=(f,y0,y1,wins,e=.56)=>loose(JOINT,PLAIN,()=>{for(let y=y0;y<y1;y+=e){let a=0;for(const [u,q,w,h] of wins.filter(v=>y>v[1]-.35&&y<v[1]+v[3]+.75).sort((p,q)=>p[0]-q[0])){if(u-w/2-.3>a)block(f,a,u-w/2-.3,y,y+.05,.02,-.02);a=u+w/2+.3}if(f.long>a)block(f,a,f.long,y,y+.05,.02,-.02)}})
  /** Toothed stones: dir -1 to the left, 1 to the right, 0 to both sides. */
  const teeth=(f,u,dir,y0,y1,{w=.75,h=.56,out=.05}={})=>loose(TRIM,PLAIN,()=>{for(let y=y0,i=0;y<y1-.1;y+=h,i++){const l=i%2?w*.62:w;block(f,dir>0?u:u-l,dir<0?u:u+l,y,Math.min(y1,y+h)-.04,out)}})
  /** The gable over a window: a flat arch, or two scrolls that meet. */
  const hood=(f,u,y,w,arch)=>loose(TRIM,PLAIN,()=>{const h=w/2+.38,p=(a,b)=>spot(f,u+a,.16,y+b);block(f,u-h,u+h,y,y+.14,.26);block(f,u-w/2-.1,u+w/2+.1,y-.3,y,.08)
    if(arch){for(let i=0;i<6;i++){const q=j=>{const s=-1+j/3;return p(s*h,.14+.42*(1-s*s))};k.beam(q(i),q(i+1),.3,.13)}ring(f,u,y+.3,.12,.12,.07,.12,8)}
    else for(const s of [-1,1]){k.beam(p(s*h,.12),p(s*.36,.44),.3,.13);ring(f,u+s*.21,y+.32,.17,.17,.1,.16,8)}})
  /** A tall window with small panes. */
  const pane=(f,u,y,w,h,arch,own={})=>{hood(f,u,y+h+.42,w,arch);return cross(f,u,y,w,h,{...G,...own,cross:h>2.6?[.72]:[]})}
  /** A bust in an oval niche under a small gable with garlands. */
  const bust=(f,u,y,r=1)=>{loose('#d5cdbb',PLAIN,()=>disc(f,u,y,.62*r,.82*r,.03));loose(TRIM,PLAIN,()=>{ring(f,u,y,.68*r,.9*r,.17*r,.08);const [x,z]=f.at(u,.16);for(const [a,b,c,d] of [[.16,.36,-.66,-.34],[.36,.4,-.34,-.2],[.4,.13,-.2,-.04],[.12,.12,-.04,.08],[.12,.21,.06,.2],[.21,.21,.2,.36],[.21,.08,.36,.52]])k.cone(x,z,a*r,b*r,y+c*r,y+d*r,8)
    const p=(a,b)=>spot(f,u+a*r,.1,y+b*r);block(f,u-.62*r,u+.62*r,y+1.12*r,y+1.24*r,.2);k.beam(p(-.62,1.24),p(0,1.5),.18,.12);k.beam(p(.62,1.24),p(0,1.5),.18,.12);for(const s of [-1,1]){k.beam(p(s*.7,1),p(s*.86,.5),.12,.14);k.beam(p(s*.5,-.86),p(0,-1.06),.14,.14)}})}
  /** A round window in a stone frame that stands on the slate. */
  const eye=(f,u,y,r=.62)=>{const c=r+.42,q=f.at,g=f.part(u-c,u+c);k.solid([g.at(0),g.at(2*c),g.at(2*c,-1.5),g.at(0,-1.5)],y-.4,y+r+.3);loose(TRIM,PLAIN,()=>{ring(g,c,y+r+.15,r+.1,r+.1,.24,.08);block(g,-.25,2*c+.25,y-.1,y+.16,.18);for(const s of [-1,1])k.beam(spot(g,c+s*(c+.2),.05,y+.1),spot(g,c+s*(r+.12),.05,y+r),.2,.2);for(let i=0;i<8;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;k.beam(spot(g,c+Math.cos(a)*(r+.35),-.3,y+r+.2+Math.sin(a)*(r+.35)),spot(g,c+Math.cos(b)*(r+.35),-.3,y+r+.2+Math.sin(b)*(r+.35)),1.1,.2)}const [x,z]=g.at(c,-.1);k.cone(x,z,.2,.12,y+2*r+.6,y+2*r+.8,6);k.cone(x,z,.18,.05,y+2*r+.8,y+2*r+1.2,6)})
    loose('#39434b',GLASS,()=>disc(g,c,y+r+.15,r,r,.03));loose('#e9e7e0',PLAIN,()=>{block(g,c-.04,c+.04,y+.2,y+2*r+.1,.06,0);block(g,c-r,c+r,y+r+.11,y+r+.19,.06,0)})}
  /** A dormer of stone with a low gable. */
  const dormer=(f,u,y,{w=2.3,h=2.3,wide=1.25,high=1.75}={})=>{const g=f.part(u-w/2,u+w/2),c=w/2,q=g.at,T=y+h;k.solid([q(0),q(w),q(w,-3.4),q(0,-3.4)],y-.5,T,{openings:cross(g,c,y+.12,wide,high,{...G,panes:4,rim:.12})});teeth(g,0,1,y,T,{w:.42,h:.46});teeth(g,w,-1,y,T,{w:.42,h:.46})
    loose(TRIM,PLAIN,()=>{block(g,-.25,w+.25,T,T+.22,.28,-.3);k.polygon([spot(g,-.2,.1,T+.2),spot(g,w+.2,.1,T+.2),spot(g,c,.1,T+.85)]);k.beam(spot(g,-.3,.06,T+.26),spot(g,c,.06,T+.92),.4,.15);k.beam(spot(g,w+.3,.06,T+.26),spot(g,c,.06,T+.92),.4,.15)});k.using({ink:SLATES,kind:SLATE},()=>{const a=spot(g,-.25,.1,T+.24),b=spot(g,w+.25,.1,T+.24),r=spot(g,c,.1,T+.95),e=spot(g,c,-4,T+.95);o.up(a,r,e);o.up(a,e,spot(g,-.25,-3.6,T+.24));o.up(b,r,e);o.up(b,e,spot(g,w+.25,-3.6,T+.24))})}
  /** The main cornice with small blocks and lions' heads. */
  const cornice=(f,y)=>{o.lines(f,[[y-1.15,.16,.1],[y-.32,.16,.4],[y-.16,.2,.62]]);loose(TRIM,PLAIN,()=>{const n=Math.round(f.long/.55);for(let i=0;i<n;i++)block(f,(i+.25)*f.long/n,(i+.75)*f.long/n,y-.56,y-.34,.3);const l=Math.max(2,Math.round(f.long/2.7));for(let i=0;i<=l;i++){const u=.2+i*(f.long-.4)/l;block(f,u-.12,u+.12,y-.16,y+.06,.7,.5)}});loose('#6f757b',PLAIN,()=>block(f,-.6,f.long+.6,y+.03,y+.12,.68,.2))}
  /** A white chimney: l along u. */
  const stack=(u,v,l,w,y0,y1)=>{const c=Q.box(u-l/2,v-w/2,u+l/2,v+w/2);k.solid(c,y0,y1-.5);loose(TRIM,PLAIN,()=>{for(const f of facesOf([...c].reverse())){for(const [y,h,q] of [[y0+(y1-y0)*.45,.2,.12],[y1-1.5,.18,.1],[y1-.75,.25,.16],[y1-.5,.3,.34]])block(f,-q,f.long+q,y,y+h,q,-.3);for(let y=y0+.6;y<y1-1.6;y+=.5)block(f,0,f.long,y,y+.04,.02)}k.solid(Q.box(u-l/2-.1,v-w/2-.1,u+l/2+.1,v+w/2+.1),y1-.5,y1-.05);for(let i=0;i<Math.max(1,Math.round(l/.8));i++){const n=Math.max(1,Math.round(l/.8)),[x,z]=Q.P(u-l/2+(i+.5)*l/n,v);k.cone(x,z,.22,.18,y1-.05,y1+.35,8)}})}
  return {joints,teeth,hood,pane,bust,eye,dormer,cornice,stack,ring,disc}
}

/** The low wings between the middle and the pavilions; s: -1 west, 1 east. */
function wing(k,m,o,t,s){
  const {F,P,box}=Q,{loose,block}=m,{lines}=o,a=Math.min(s*3.4,s*17.8),b=Math.max(s*3.4,s*17.8),S=5.8,N=-5.3,EAVE=14,f=F(a,S,b,S),n=F(b,N,a,N),at=u=>u-a,un=u=>b-u,us=[6.65,10.7,14.5].map(u=>u*s)
  k.using(story(['Entrance front','Eingangsfront'],['White stone from Bourré, which grows harder and paler with age, laid in one smooth sheet with fine joints. Busts look out of oval niches between the windows.','Weißer Stein aus Bourré, der mit den Jahren härter und heller wird, glatt verlegt mit feinen Fugen. Zwischen den Fenstern blicken Büsten aus ovalen Nischen.']),()=>{
    const open=[],hole=[];for(const u of us){open.push(...t.pane(f,at(u),3.1,1.5,3.75,true),...t.pane(f,at(u),8.75,1.45,3.35,false),[f.at(at(u)),1.6,'rect',1.3,.7,.4,'dark']);hole.push([at(u),3.1,1.5,4.6],[at(u),8.75,1.45,4])}
    const bs=[4.45,8.65,12.55,16.6].map(u=>at(u*s));for(const u of bs)t.bust(f,u,10.45);t.joints(f,2.9,12.8,[...hole,...bs.map(u=>[u,9.6,1.3,2.4])]);lines(f,[[2.4,.3,.14],[2.7,.12,.2],[7.65,.14,.14],[8.45,.18,.18]]);t.cornice(f,EAVE);k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(a,0,b,S),-3,EAVE,{openings:open}))
  })
  k.using(story(['Garden front','Gartenfront'],['The side towards the garden is plainer: yellow plaster between toothed blocks of white stone.','Die Seite zum Garten ist schlichter: gelber Putz zwischen verzahnten weißen Quadern.']),()=>{
    const open=[];for(const u of us){const c=un(u);open.push(...t.pane(n,c,3.1,1.5,3.75,true),...t.pane(n,c,8.75,1.45,3.35,false),[n.at(c),-.7,'rect',1.4,2,.5,'pane']);for(const e of [-1,1]){t.teeth(n,c+e*.92,e,2.8,13);t.teeth(n,c+e*.85,e,-1.4,2.2)}}
    for(const e of [0,n.long])t.teeth(n,e,e?-1:1,-2.4,13,{w:1});lines(n,[[2.4,.3,.14],[2.7,.12,.2],[7.65,.14,.14],[8.45,.18,.18]]);t.cornice(n,EAVE);k.using({ink:PLASTER,kind:PLAIN},()=>k.solid(box(a,N,b,.01),-3.5,EAVE,{openings:open}))
  })
  const c=box(a-.2,N-.35,b+.2,S+.35),mid=s*10.4;o.hip(c,P(mid-2.3,.3),P(mid+2.3,.3),EAVE+.1,20.9,{over:.1})
  for(const g of [f,n]){const p=g===f?at:un;t.dormer(g.part(0,g.long,.3),p(us[0]),EAVE);t.dormer(g.part(0,g.long,.3),p(us[2]),EAVE);t.eye(g.part(0,g.long,.3),p(us[1]),EAVE)}
}

/** A tall pavilion under a dome with four sides and an open lantern. */
function pavilion(k,m,o,t,s){
  const {F,P,box}=Q,{loose,block}=m,{lines}=o,a=Math.min(s*17.7,s*34.3),b=Math.max(s*17.7,s*34.3),N=-9.2,S=6.4,EAVE=17.9,f=F(a,S,b,S),n=F(b,N,a,N),e=F(b,S,b,N),w=F(a,N,a,S),C=(a+b)/2,V=(N+S)/2,mark=s*(26.2+5.2)
  k.using(story(s<0?['West pavilion','Westpavillon']:['East pavilion','Ostpavillon'],['The ends of the house rise a storey higher and carry domes of slate, each with an open lantern among white chimneys.','Die Enden des Hauses sind ein Geschoss höher und tragen Hauben aus Schiefer, jede mit einer offenen Laterne zwischen weißen Kaminen.']),()=>{
    const FLOORS=[[3.1,3.75,true],[8.75,3.35,false],[13.95,2.2,false]],fo=[],hole=[],us=[21,26.2,31.6].map(u=>u*s-a);for(const u of us)for(const [y,h,q] of FLOORS){fo.push(...t.pane(f,u,y,1.45,h,q));hole.push([u,y,1.45,h+.7])}
    const bs=[23.6,28.9].map(u=>u*s-a);for(const u of bs)t.bust(f,u,10.45);t.joints(f,2.9,16.7,[...hole,...bs.map(u=>[u,9.6,1.3,2.4])]);const L=[[2.4,.3,.14],[2.7,.12,.2],[7.65,.14,.14],[8.45,.18,.18],[12.75,.14,.14],[13.5,.16,.18]];lines(f,L);t.cornice(f,EAVE);k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(a,S-.6,b,S),-3,EAVE,{openings:fo}))
    // The three other sides: rough stone between chains of blocks.
    const ro=[];for(const [g,ws] of [[n,[4.7,11.9]],[e,[4.7,10.9]],[w,[4.7,10.9]]]){const inner=s<0?g===e:g===w,vis=u=>!inner||(g===e?u>12.2:u<3.4);if(inner){const u=g===e?13.7:1.9;for(const y of [3.4,9])ro.push([g.at(u),y,'rect',.6,1.5,.4,'pane'])}else for(const u of ws){for(const [y,h,q] of FLOORS){ro.push(...t.pane(g,u,y,1.45,h,q));for(const d of [-1,1])t.teeth(g,u+d*.9,d,y-.3,y+h+.4)}ro.push([g.at(u),-.4,'rect',1.4,1.9,.5,'pane']);for(const d of [-1,1])t.teeth(g,u+d*.82,d,-.8,1.8)}
      if(!inner)t.teeth(g,g.long/2+.35,-1,-2.4,16.7,{w:.8});for(const u of [0,g.long])if(vis(u))t.teeth(g,u,u?-1:1,-2.4,16.7,{w:1.15});lines(g,L);t.cornice(g,EAVE);loose(TRIM,PLAIN,()=>{if(!inner)block(g,0,g.long,-3,-1.4,.14)})}
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(a,N,b,S-.59),-3.5,EAVE,{openings:ro}));
    m.hood([...box(a-.35,N-.35,b+.35,S+.35)].reverse(),[[0,EAVE+.05],[.45,EAVE+1.3],[1.05,EAVE+2.6],[1.95,EAVE+3.9],[3.1,EAVE+4.9],[4.6,EAVE+5.7],[6.2,EAVE+6.25],[7.2,EAVE+6.4]],{ink:SLATES,kind:SLATE,seams:0})
    // Eyes to the front, dormers to the other sides.
    const ff=f.part(0,f.long,.34);for(const u of [21,31.4])t.eye(ff,u*s-a,EAVE+.05,.6);for(const g of s<0?[n,w]:[n,e])for(const u of g===n?[4.9,11.7]:[4.9,10.7])t.dormer(g.part(0,g.long,.36),u,EAVE,{w:2.4,h:2.2});
    const x0=s*26.4;t.stack(s*17.9,1,1.3,2.4,14,26.6);t.stack(s*22.5,.6,2.5,1.3,21,26.4);t.stack(s*30.4,-1.6,2.5,1.3,20.5,26.3)
    const [x,z]=P(x0,V);k.using({ink:LEAD,kind:PLAIN},()=>k.solid(box(x0-2,V-2,x0+2,V+2),EAVE+5.8,EAVE+6.9));for(const g of facesOf([...box(x0-1.95,V-1.95,x0+1.95,V+1.95)].reverse()))m.balustrade(g,0,g.long,EAVE+6.9,{h:.8,every:4,step:.32,ink:LEAD,pier:.2});o.lantern(x,z,1.75,EAVE+6.9,EAVE+11,{n:8,tip:3.6})
  })
}

/** The narrow middle with the door and the main stair. */
function middle(k,m,o,t){
  const {F,P,box}=Q,{loose,block}=m,{lines,spot,cross}=o,S=6.9,N=-6.4,EAVE=17.9,f=F(-3.4,S,3.4,S),n=F(3.4,N,-3.4,N),c=3.4,L=[[2.4,.3,.14],[2.7,.12,.2],[7.65,.14,.14],[8.45,.18,.18],[12.75,.14,.14],[13.5,.16,.18]]
  k.using(story(['Middle of the house','Mitte des Hauses'],['Henri Hurault and his wife Marguerite Gaillard de La Morinière had the house built between 1624 and 1630 by Jacques Bougier, called Boyer de Blois.','Henri Hurault und seine Frau Marguerite Gaillard de La Morinière ließen das Haus zwischen 1624 und 1630 von Jacques Bougier, genannt Boyer de Blois, bauen.']),()=>{
    const open=[...cross(f,c,2.95,1.6,3,{...G,cross:[.74],panes:4}),...t.pane(f,c,8.75,1.45,3.35,false),...t.pane(f,c,13.95,1.45,2.2,false)];t.joints(f,2.9,16.7,[[c,2.9,2.6,5.4],[c,8.75,1.45,4],[c,13.95,1.45,2.9]])
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,c+s*1.15-.2,c+s*1.15+.2,2.9,6.2,.2);block(f,c-1.7,c+1.7,6.2,6.45,.4);const p=(a,b)=>spot(f,c+a,.25,b);for(let i=0;i<8;i++){const q=j=>{const s=-1+j/4;return p(s*1.65,6.45+.62*(1-s*s))};if(i<3||i>4)k.beam(q(i),q(i+1),.45,.18)}t.ring(f,c,7.5,.5,.55,.18,.2,12)});loose('#ddd4c0',PLAIN,()=>t.disc(f,c,7.5,.46,.5,.12,12))
    for(const g of [f,n]){lines(g,L);t.cornice(g,EAVE)}for(const g of [F(-3.4,N,-3.4,S),F(3.4,S,3.4,N)])t.cornice(g,EAVE)
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(-3.4,0,3.4,S),-3,EAVE,{openings:open}))
    const no=[];for(const s of [-1,1]){const u=c+s*1.25;for(const [y,h] of [[5.9,2.4],[10.05,2.2],[14.15,2]])no.push(...t.pane(n,u,y,1.05,h,false));no.push([n.at(u),2.95,'rect',1.15,2.2,.5,'door'],[n.at(u),-.6,'rect',1,1.5,.5,'dark'])}t.joints(n,-1.5,16.7,[-1,1].flatMap(s=>[[c+s*1.25,-.6,1.05,1.6],[c+s*1.25,2.9,1.05,2.4],[c+s*1.25,5.9,1.05,3],[c+s*1.25,10.05,1.05,2.8],[c+s*1.25,14.15,1.05,2.6]]))
    k.using({ink:STONE,kind:PLAIN},()=>k.solid(box(-3.39,N,3.39,.01),-3.5,EAVE,{openings:no}))
    o.hip([P(3.75,N-.35),P(3.75,S+.35),P(-3.75,S+.35),P(-3.75,N-.35)],P(0,-2.4),P(0,2.9),EAVE+.05,24.4,{over:.1})
    // On the roof: a bust in a round frame, chimneys, a little lantern, a cross.
    {const g=f.part(0,f.long,.25);k.solid([g.at(c-1.25),g.at(c+1.25),g.at(c+1.25,-1.4),g.at(c-1.25,-1.4)],EAVE-.2,EAVE+1.8);t.bust(g,c,EAVE+1.5,1.15);loose(TRIM,PLAIN,()=>{for(const s of [-1,1])t.ring(g,c+s*1.35,EAVE+.45,.3,.3,.2,.05,8)})}
    t.eye(n.part(0,n.long,.25),c,EAVE,.8);for(const s of [-1,1])for(const v of [3.2,-3.4])t.stack(s*3,v,.9,1.3,17.8,22.6)
    const [x,z]=P(0,1.9);o.lantern(x,z,.72,24.1,26.3,{n:6,tip:3.4});const [a,b]=P(0,-2.4);loose('#5c6570',IRON,()=>{k.beam([a,24.3,b],[a,26.6,b],.08);k.beam([a-.6,25.7,b],[a+.6,25.7,b],.08)})
  })
  // The steps to the front: they spread to three sides.
  k.using(story(['Steps','Freitreppe'],['Broad steps lead to the door on three sides.','Breite Stufen führen von drei Seiten zur Tür.']),()=>{for(let i=0;i<8;i++){const g=(8-i)*.62;k.solid(box(-2.9-g,5,2.9+g,9.4+g),0,1+(i+1)*.24,{out:0})}
    for(const s of [-1,1])for(let i=0;i<6;i++){const g=(6-i)*.42;k.solid(box(s*21-1.6-g,6,s*21+1.6+g,7.9),0,1+(i+1)*.32,{out:0})}})
  // The bridge over the moat to the garden.
  k.using(story(['Bridge to the garden','Brücke zum Garten'],['It crosses the dry moat and ends in the hall behind the middle door.','Sie überquert den trockenen Graben und endet vor der mittleren Tür.']),()=>{
    const w=F(-3,-25,-3,-8.6),e=F(3,-8.6,3,-25),hole=g=>[4.5,11].map(u=>[g.at(u),-2.4,'round',4,3.4,1.6,'dark']);k.using({ink:'#d9cfb9'},()=>k.solid(box(-3,-25,3,-8.6),-4,2.05,{openings:[...hole(w),...hole(e)],top:['#c9c0ad',PAVING]}));k.solid(box(-3.1,-9,3.1,-6),-4,2.85);for(let i=0;i<4;i++)k.solid(box(-3,-8.9-(4-i)*.4,3,-8.8),1,2.05+(i+1)*.2,{out:0})
    for(const g of [w,e]){loose(TRIM,PLAIN,()=>block(g,0,g.long,1.75,2.1,.14));loose('#3f4a42',IRON,()=>{for(const y of [2.35,3])k.beam(spot(g,0,-.15,y),spot(g,g.long,-.15,y),.06);const c=Math.round(g.long/.9);for(let i=0;i<c;i++){const u=(i+.5)*g.long/c;t.ring(g,u,2.68,.3,.26,.05,-.15,8)}});for(const u of [.3,g.long-.3])loose(TRIM,PLAIN,()=>block(g,u-.3,u+.3,2,3.2,.05,-.6))}
  })
}

function grounds(k,m,o,t){
  const {F,box,ring}=Q,{loose,block}=m
  k.using({ink:'#cdb491',kind:PLAIN,loose:true},()=>k.lid(ring(COURT),1.05));k.using({ink:'#aca397',kind:PLAIN,loose:true},()=>k.lid(ring(FRONT),1.1))
  // Walls where the court ends above the moat, with a chain on low stones.
  k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const [a,b] of [[-46,-34.2],[34.2,46]])k.solid(box(a,3.4,b,4.2),-4,1.3)})
  loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<5;i++){const [x,z]=Q.P(s*(35.4+i*2.4),4.7);k.cone(x,z,.2,.14,.8,1.75,8);if(i){const [a,b]=Q.P(s*(33+i*2.4),4.7);k.beam([a,1.5,b],[x,1.5,z],.05,.05)}}})
}

export const castle=surveyed({
  id:'cheverny',name:['Château de Cheverny','Schloss Cheverny'],place:['France','Frankreich'],spot:[1.45802,47.50022],zero:91,survey:170,office:'fr',park:130,reach:170,woods:[180,.3],themes:[['6',['Baroque','Barock']]],
  clear:clearOf([Q.box(-46,-27,38,9),Q.ring(COURT)]),
  level:[[Q.ring(COURT),1]],
  look:{loose:true,wall:['#ddd3bd',6],trim:'#e6dfcf',eaves:0,windows:{wide:1,high:1.6,every:5.6,story:3.7,sill:false},parts:[]},
  more,
  about:['The ground, trees and houses around come from the laser survey of the French mapping agency, and so do the outline of the house and the heights of its roofs. All fronts, dormers, chimneys and lanterns are drawn by hand after photographs, to about half a metre. The two halves are drawn as exact mirror images. Estimated are the side towards the east, the arches of the bridge and the back of the roofs. The busts and garlands are simplified, and the inside is not shown.','Gelände, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso der Umriss des Hauses und die Höhen seiner Dächer. Alle Fronten, Gauben, Kamine und Laternen sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die beiden Hälften sind genaue Spiegelbilder. Geschätzt sind die Ostseite, die Bögen der Brücke und die Rückseiten der Dächer. Büsten und Girlanden sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house has been open to visitors since 1922.','Seit 1922 ist das Haus für Besucher geöffnet.']]],
  home:[[0,9,4],196,9,105],cover:[[0,10,2],206,14,95],
  sights:[[['Entrance front','Eingangsfront'],[0,11,6],190,3,72],[['Door and busts','Tür und Büsten'],[-6,9.5,5],196,2,27],[['Dome and lantern','Haube und Laterne'],[-26,20,-4],222,14,36],[['Garden front','Gartenfront'],[0,9,-6],22,7,78],[['From above','Von oben'],[0,2,8],205,48,150]],
  story:[['Cheverny was built between 1624 and 1630, for Henri Hurault and his wife Marguerite Gaillard de La Morinière. Their daughter Élisabeth finished the rooms with the painter Jean Mosnier by about 1650.','Cheverny entstand zwischen 1624 und 1630, für Henri Hurault und seine Frau Marguerite Gaillard de La Morinière. Ihre Tochter Élisabeth vollendete die Räume bis etwa 1650 mit dem Maler Jean Mosnier.'],
    ['The family bought the house back in 1825 and opened it to visitors in 1922. Hergé took it as the model for Marlinspike, the home of Captain Haddock in the Tintin books, first seen in The Secret of the Unicorn.','Die Familie kaufte das Haus 1825 zurück und öffnete es 1922 für Besucher. Hergé nahm es zum Vorbild für Mühlenhof, das Heim von Kapitän Haddock in Tim und Struppi, zuerst in Das Geheimnis der „Einhorn“.']],
  sources:[['Loire châteaux: Cheverny','https://www.loire-chateaux.org/le-chateau-de-cheverny/'],['Blois Chambord: Château de Cheverny','https://www.bloischambord.com/en/discover-the-destination/the-loire-valley-castles/chateau-de-cheverny/']]
})
