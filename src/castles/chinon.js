import {surveyed} from './survey.js'
import {drum,face,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {area,ASHLAR,CLOTH,EARTH,grow,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TIMBER,WOOD} from './kit.js'

// Drawn by hand after photographs, on heights measured by laser. 0 is the court of the Middle Castle, 86 m above the sea.
// LODGE: u runs east along the river front, v to the river. CLOCK: u runs along the gate tower to the river, v into the castle.
const LODGE=turned(-70,13,92.3),CLOCK=turned(99.6,0,173.7)
const TUFA='#ece2c6',GOLD='#dccda6',OLD='#c9bd9f',TRIM='#f1e9d4',SLATES='#59606b',LEAD='#76808a',GRASS='#6d8344',SAND='#d8c9a6',RED='#7d3c36',HEDGE='#4d6635'
const BARE=[[[-152,-76],[-60,-76],[112,-52],[122,-12],[118,22],[70,19],[42,24],[-24,29],[-50,28],[-108,26],[-150,14]],[[140,-46],[172,-56],[222,-56],[246,-40],[246,-1],[139,1]]]
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r
const sides=({F})=>({north:(v,a,b)=>Object.assign(F(b,v,a,v),{c:u=>b-u}),south:(v,a,b)=>Object.assign(F(a,v,b,v),{c:u=>u-a}),east:(u,a,b)=>Object.assign(F(u,b,u,a),{c:v=>b-v}),west:(u,a,b)=>Object.assign(F(u,a,u,b),{c:v=>v-a})})

// The walls, seen from outside from left to right: points [x, z, top], foot, court behind. The land is cut along them.
const WALLS=[
  // Fort du Coudray
  {p:[[-137,3,-2],[-131,1.6,-2],[-118,2.3,-2],[-109,4.8,-1.9],[-99.5,12.2,-1.6]],foot:[-9.3,-11.4,-14,-14.6],court:-2.8},
  {p:[[-90.8,11,-1.8],[-90.5,-2.6,-1.8]],foot:[-12.2],court:-2.8},{p:[[-90.7,-7.4,-1.4],[-91,-11,-1.2]],foot:[-12]},
  {p:[[-85.6,-21,-.8],[-85.6,-33,-1],[-88.9,-33.6,-1.2],[-88.9,-45,-1]],foot:[-12.4,-12,-11.8],court:-2,rough:.5},
  {p:[[-92.6,-50.6,-1.1],[-109,-48.3,-1],[-116,-43.5,-1.1],[-125.3,-37.6,-1.1]],foot:[-11,-11.2,-11.2],court:-2.1},
  {p:[[-131.4,-32,-1.5],[-134.8,-21.6,-1.6]],foot:[-12.6],court:-2.6},{p:[[-136.4,-15.6,-1.7],[-137.6,-9.5,-1.8]],foot:[-11.4],court:-2.8},{p:[[-137.4,-4.4,-1.8],[-138,1,-1.2]],foot:[-11.2],court:-3.3},
  // Middle Castle: ditch, north side, east front, river side
  {p:[[-75.5,-54,.8],[-75.3,-49.8,-.4],[-66.4,-46.8,1.6],[-66.6,-41,1.6],[-69.6,-33,1.6],[-70,-5.2,.9]],foot:[-9.4,-10.6,-10.6,-12,-12.4],court:1,rough:.6},{p:[[-70,-1.2,.7],[-70,7.2,1]],foot:[-12.5],court:-.3},
  {p:[[101,-44,9.6],[80,-44.6,10],[62,-44.2,10]],foot:[-7,-7.2],thick:1.6},{p:[[62,-44,4.4],[60.5,-47.3,4.4],[54,-46.3,4.2],[46,-43.5,3.6],[32.6,-43.6,3.2]],foot:[-9,-9,-9,-10.2],court:2},
  {p:[[26,-45,3.2],[8,-45.3,3.4]],foot:[-12.2],court:1.8},{p:[[-1,-46.5,3.2],[-14,-47.8,2.8],[-30,-49.7,2.6],[-45,-51.7,2.8],[-51,-53.6,2.8],[-58,-56.5,3.6],[-66,-59.4,2.4]],foot:[-14.8,-15,-15,-15,-16,-16.2],court:1.4,rough:.35},
  {p:[[101.5,-6.6,3.6],[107,-7.4,3.6],[109.4,-11,3.8],[109.2,-18,3.8],[108.7,-26,3.9],[107.6,-31,8],[107,-34.6,8.2]],foot:[-6.2,-6.2,-6.2,-6.2,-6.2,-6.6],court:2.2,thick:1.8},
  {p:[[-24,20,1.4],[-15.4,19.3,1]],foot:[-11],court:-.1,rough:.6},{p:[[-3.2,18.9,1.8],[7.6,19.5,1.8]],foot:[-9.4],court:.4,rough:.4},{p:[[15,19.3,2.2],[31,19.4,2.2],[42,17.6,3]],foot:[-9,-9.6],court:.6,rough:.5},
  {p:[[65.6,13.4,.4],[75,10.8,-.2],[84,8,-1.2],[96.6,4.8,-2.4]],foot:[-5,-6,-6.8],thick:1,cren:1},
  // Between the two ways behind the clock tower
  {p:[[56,1.5,3.2],[76,0,3.3],[96,-2.9,3.3]],foot:[-.6,-2.8],court:2.7,thick:.7},
  // Fort Saint-Georges
  {p:[[167,-4.3,.2],[190,-7.7,.5],[190.6,-9.3,.5],[203.6,-10.4,.2]],foot:[-9.8,-10,-12],court:.2,rough:.5},{p:[[203.6,-10.4,1],[204,-3.4,1],[216,-5.4,1.3],[216.6,-8.5,1.4]],foot:[-12.6,-13.4,-14],court:.8,thick:1.4},{p:[[216.6,-8.6,1.2],[230,-9.6,1.4],[240.6,-12.6,2]],foot:[-14.6,-15.6],court:1.2,rough:.5},
  {p:[[240.6,-12.6,2.2],[239.6,-22,2.6],[236,-32,3.6]],foot:[-7,-3],court:1.8,rough:.7},{p:[[226,-46.6,5.4],[215,-50.3,5],[205,-50.2,4.6],[192,-47.6,4.8],[183,-44.4,4.4],[166,-40.2,3]],foot:[-.6,-1.8,-2,-2,-2],court:2.4,thick:1.8,rough:.8}
]
const strips=WALLS.flatMap(({p,foot,thick=1.4})=>foot.map((y,i)=>{const f=face(p[i].slice(0,2),p[i+1].slice(0,2)),L=f.long,o=-thick*.7;return [[f.at(-2,o),f.at(L+2,o),f.at(L+2,3.6),f.at(-2,3.6)],y]}))

function more(k,ground,p){k.using({ink:TUFA,kind:ASHLAR},()=>{
  const m=mason(k,{stone:TUFA,trim:TRIM,roof:SLATES,metal:'#59616b'}),o=valois(k,m,{stone:TUFA,trim:TRIM,slate:SLATES,lead:LEAD}),t=tools(k,m,o)
  ramparts(k,m,o,t);coudray(k,m,o,t);middle(k,m,o,t,p);lodge(k,m,o,t);clock(k,m,o,t);east(k,m,o,t);georges(k,m,o,t);court(k,m,o,t,p,ground)
})}

function tools(k,m,o){
  const {loose,block}=m
  const roof=({P},list,ink=SLATES)=>k.using({ink,kind:SLATE},()=>list.forEach(q=>o.up(...q.map(([u,v,y])=>at(P(u,v),y)))))
  /** Red shutters behind a window of stone. */
  const red=(f,u,y,w,h,deep=.29)=>loose(RED,WOOD,()=>block(f,u-w/2+.02,u+w/2-.02,y+.02,y+h-.02,-deep+.03,-deep-.02))
  const win=(f,u,y,w,h,{n=2,cross=[.6],shut=false,...own}={})=>{if(shut)red(f,u,y,w,h);return o.cross(f,u,y,w,h,{n,cross,panes:3,rim:.16,...own})}
  /** An upright wall between two places; tops: heights along it; rough: how ragged the top is. holes: [u, y, w, h, 'round' or 'rect'], open right through. */
  const slab=(a,b,y0,tops,thick,{rough=0,holes=[],out=0}={})=>{
    const f=face(a,b),L=f.long,n=Math.max(tops.length-1,Math.round(L/(rough?1.3:4))),line=[]
    for(let i=0;i<=n;i++){const s=i/n*(tops.length-1),j=Math.min(tops.length-2,Math.floor(s));line.push([L/2-i/n*L,tops[tops.length-1-j]+(tops[tops.length-2-j]-tops[tops.length-1-j])*(s-j)+(rough?(k.roll()-.5)*2*rough:0)])}
    const hole=([u,y,w,h,kind='round'])=>{const c=u-L/2,q=[[c-w/2,y],[c+w/2,y]];if(kind==='rect')return [...q,[c+w/2,y+h],[c-w/2,y+h]];const s=y+h-w/2;for(let i=0;i<=10;i++){const e=i/10*Math.PI;q.push([c+Math.cos(e)*w/2,s+Math.sin(e)*w/2])}return q}
    k.plate(f.frame(L/2,out-thick/2),[[-L/2,y0],[L/2,y0],...line],holes.map(hole),thick);return f}
  /** A lump of broken wall: rings of a plan with jagged heights. */
  const ruin=(ring,y0,y1,{rough=.9,ink=OLD,n=5}={})=>k.using({ink,kind:RUBBLE},()=>{
    const c=[0,1].map(i=>ring.reduce((s,q)=>s+q[i],0)/ring.length),fine=ring.flatMap((a,i)=>{const b=ring[(i+1)%ring.length],m_=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/1.5));return Array.from({length:m_},(_,j)=>[a[0]+(b[0]-a[0])*j/m_,a[1]+(b[1]-a[1])*j/m_])})
    const low=y0+(y1-y0)*(y1-y0>6?.62:.35),lean=[(k.roll()-.5)*.5,(k.roll()-.5)*.5];k.solid(pos(fine.map(([x,z])=>{const e=1-k.roll()*.05;return [c[0]+(x-c[0])*e,c[1]+(z-c[1])*e]})),y0,low,{out:.2})
    for(let i=0;i<n;i++){const t=(i+1)/n,y=low+(y1-low)*(t**.8);k.solid(pos(fine.map(([x,z])=>{const e=1-t*.3*rough-k.roll()*.16;return [c[0]+(x-c[0])*e+lean[0]*t*rough,c[1]+(z-c[1])*e+lean[1]*t*rough]})),low+(y1-low)*(i/n)**.8-.3,y+(k.roll()-.5)*.2,{out:.08})}})
  const bridge=(a,b,y0,y1,w,arches,foot)=>{const f=face(a,b),L=f.long,c=f.frame(L/2,0);const yy=u=>y0+(y1-y0)*u/L
    const holes=arches.map(([s,e,top])=>{const r=(e-s)/2,m_=(s+e)/2-L/2,q=[[m_-r,foot+.3],[m_+r,foot+.3]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;q.push([m_+Math.cos(t)*r,top-r*.8+Math.sin(t)*r*.8])}return q})
    k.plate(c,[[-L/2,foot-.6],[L/2,foot-.6],[L/2,y1],[-L/2,y0]],holes,w)
    loose('#c9bfa8',PAVING,()=>o.up(at(f.at(0,w/2),yy(0)+.03),at(f.at(L,w/2),yy(L)+.03),at(f.at(L,-w/2),yy(L)+.03),at(f.at(0,-w/2),yy(0)+.03)))
    for(const s of [-1,1]){const O=s*(w/2-.18);k.beam(at(f.at(0,O),y0+.45),at(f.at(L,O),y1+.45),.36,.95)}
    return f}
  return {roof,red,win,slab,ruin,bridge}
}

function ramparts(k,m,o,{slab}){
  const {loose}=m
  k.using(story(['Ramparts','Mauern'],['The walls follow the edge of a rock about 400 metres long. Two ditches cut it into three castles, each of which could be defended alone.','Die Mauern folgen dem Rand eines etwa 400 Meter langen Felsens. Zwei Gräben teilen ihn in drei Burgen, von denen sich jede allein verteidigen ließ.']),()=>{
    for(const {p,foot,court,thick=1.4,rough=0,cren} of WALLS)foot.forEach((y,i)=>{
      const a=p[i].slice(0,2),b=p[i+1].slice(0,2),t=[p[i][2],p[i+1][2]],g=face(a,b),L=g.long
      k.using({ink:rough?GOLD:i%2?GOLD:'#e4d8b8',kind:ASHLAR},()=>slab(a,b,y-2.5,t,thick,{rough}))
      // Its leaning foot, darker where the rock begins.
      if(y<-5)k.using({ink:OLD,kind:RUBBLE},()=>k.solid([g.at(0,-.05),g.at(L,-.05),g.at(L,-.4),g.at(0,-.4)],y-2.5,y+2.6,{out:.75}))
      if(!rough)loose('#bfb69f',PLAIN,()=>k.beam(at(g.at(0,-thick/2),t[0]+.06),at(g.at(L,-thick/2),t[1]+.06),thick+.2,.16))
      if(cren)for(let u=1;u<L;u+=2.6)k.solid([g.at(u,.1),g.at(u+.8,.1),g.at(u+.8,-1.05),g.at(u,-1.05)],t[0]+(t[1]-t[0])*u/L-.4,t[0]+(t[1]-t[0])*u/L+.55)
      if(court!==undefined)k.using({ink:GRASS,kind:EARTH},()=>k.solid([g.at(-.2,-thick+.05),g.at(L+.2,-thick+.05),g.at(L+.2,-4),g.at(-.2,-4)],Math.min(y,court-2),court,{top:[GRASS,EARTH],under:false}))
    })
  })
}

/** The western castle with its round keep. */
function coudray(k,m,o,{slab,ruin,bridge}){
  const {loose}=m
  const tower=(x,z,r,y0,y1,{wins=[],batter=.5,ink=TUFA,rim=1,floor=y1-1.1,kind=ASHLAR,wall=.7}={})=>{
    const flats=[];for(const [b,,w] of wins)if(!flats.some(q=>q[0]===b))flats.push([b,Math.max(...wins.filter(q=>q[0]===b).map(q=>q[2]))+1])
    const ring=pos(drum(x,z,r,flats,Math.max(26,Math.round(r*7)))),foot=y0+(y1-y0)*.42,open=wins.map(([b,y,w,h,q='rect',back='dark'])=>{const f=side(x,z,r,b,flats.find(e=>e[0]===b)[1]);return [f.at(f.long/2),y,q,w,h,.6,back]})
    k.using({ink,kind},()=>{k.solid(ring,foot,floor,{openings:open.filter(q=>q[1]>foot),top:['#b5ab96',PAVING]});k.using({ink:GOLD},()=>k.solid(ring,y0-2,foot,{out:batter,openings:open.filter(q=>q[1]+q[4]<foot)}));if(rim)k.solid(ring,floor-.05,y1,{holes:[round(x,z,r-wall,24)],top:['#c3b99f',PAVING]})})
    return ring}
  k.using(story(['Coudray Tower','Coudray-Turm'],['King Philip II had this round keep built after he took the castle in 1205. In 1308 leading Templars, among them their last grand master Jacques de Molay, were held here. Signs scratched into its walls are thought to be theirs.','König Philipp II. ließ diesen runden Wohnturm bauen, nachdem er die Burg 1205 erobert hatte. 1308 waren hier führende Templer gefangen, darunter ihr letzter Großmeister Jacques de Molay. In die Wände geritzte Zeichen sollen von ihnen stammen.']),()=>{
    const [x,z,r]=[-89.03,-16.69,6.07],W=[[205,1.4,1.2,2.4,'round','dark'],[262,3.6,.5,.8],[80,4.6,.5,.7],[140,4.4,.5,.8],[60,-5,.16,2,'rect'],[100,-5.4,.16,2,'rect'],[330,4.8,.5,.8]],flats=W.map(q=>[q[0],q[2]+1]),low=pos(drum(x,z,r+.35,flats.slice(4,6),42)),up=pos(drum(x,z,r,flats.filter((_,i)=>i<4||i===6),42)),O=q=>q.map(([b,y,w,h,s='rect',c='dark'])=>[side(x,z,b===60||b===100?r+.35:r,b,w+1).at(w/2+.5),y,s,w,h,.7,c])
    k.using({ink:GOLD},()=>k.solid(low,-14,.7,{out:.35,openings:O(W.slice(4,6))}));loose(TRIM,PLAIN,()=>k.cone(x,z,r+.45,r+.02,.62,.95,42))
    // Open above, as today: the wall is three metres thick.
    k.solid(up,.7,9.7,{openings:O(W.filter((_,i)=>i<4||i===6)),holes:[round(x,z,2.95,28)],top:['#c3b48e',RUBBLE]});k.using({ink:'#8b8271',kind:PAVING},()=>k.lid(round(x,z,3,28),.8))
    for(let i=0;i<22;i++){const a=i*16.4+k.roll()*5;if(a>190&&a<268)continue;const f=side(x,z,r,a,1.9);k.solid([f.at(0,0),f.at(1.9,0),f.at(1.9,-.8),f.at(0,-.8)],9.6,10.1+k.roll()*.45)}
    loose('#6d675b',PLAIN,()=>{for(let i=0;i<16;i++){const f=side(x,z,r,i*23+7,.3);m.block(f,0,.3,5.6+(i%3)*1.1,5.9+(i%3)*1.1,.02)}})
    // The ruined wall beside it that led to the gate.
    ruin([[-92.5,-11.6],[-88.4,-10.6],[-88.6,-8.4],[-93,-8.6]],-10,.4,{rough:.7});ruin([[-86.5,-23],[-84,-23],[-84.2,-20],[-86.6,-20.4]],-12,1.4,{rough:1})
  })
  k.using(story(['Boissy Tower','Boissy-Turm'],['A tower of the 13th century, round towards the ditch and pointed towards the town. In the 16th century it took the name of the captain Claude Gouffier de Boisy.','Ein Turm des 13. Jahrhunderts, zum Graben rund, zur Stadt hin spitz. Im 16. Jahrhundert erhielt er den Namen des Hauptmanns Claude Gouffier de Boisy.']),()=>{
    const R=pos([[-97.4,9.9],[-94.4,10.9],[-91.6,12.9],[-89.4,15.5],[-88.5,18],[-89.4,20.2],[-91.4,21.6],[-94.6,21.9],[-103.8,19],[-104.8,17.1],[-103,14.9]]),f=face([-103.8,19],[-94.6,21.9]),g=face([-104.8,17.1],[-103.8,19]),e=face([-89.4,20.2],[-88.5,18])
    k.solid(R,-5,3.4,{openings:[...o.cross(f,6.9,-1.3,.9,1.8,{n:1,cross:[.5],panes:3,rim:.12}),[f.at(4.6),-.4,'rect',.35,.9,.6,'dark'],[g.at(1.1),0,'rect',.16,1.5,.6,'dark'],[e.at(1.2),-1,'rect',.3,.9,.6,'dark']]});k.using({ink:GOLD},()=>k.solid(R,-19,-5,{out:.5,openings:[[f.at(5.6),-9.4,'rect',.16,2,.4,'dark']]}))
    loose(OLD,PLAIN,()=>{k.band(R,0,k.lengthOf(R),-.05,.05,-1.9,-1.5);k.band(R,0,k.lengthOf(R),-.05,.05,-4.9,-4.5)});for(const [q,u] of [[f,.02],[g,.05]])m.quoins(q,u,-15,3,{ink:OLD,w:.9,h:.6})
    k.using({ink:'#a59b84'},()=>k.corbels(R,2.9,{out:.55,high:.8,wide:.38,every:.9}));k.solid(pos(grow(R,.6)),3.65,3.95,{top:['#a9a294',PAVING]});k.solid(pos(grow(R,.6)),3.9,4.7,{holes:[grow(R,.1)]})
  })
  k.using(story(['Mill Tower','Mühlenturm'],['Richard the Lionheart had this tower built at the western tip of the rock from 1190.','Richard Löwenherz ließ diesen Turm ab 1190 an der westlichen Spitze des Felsens bauen.']),()=>{
    const [x,z]=[-139.43,3.93];tower(x,z,3.58,-5,7.2,{batter:.12,floor:4,wins:[[250,1.2,1.1,2,'round'],[190,1.2,1.1,2,'round'],[130,1.2,1,1.9,'round'],[310,1.2,1,1.9,'round'],[220,-3.2,.16,1.8],[40,-1,.9,1.9,'round']]})
    const sq=turned(x,z,20),R=pos(sq.box(-3.7,-3.7,3.7,3.7));k.using({ink:GOLD},()=>k.solid(R,-15,-4.6,{out:.7}));k.using({ink:OLD,kind:ASHLAR},()=>{const c=sq.box(-3.9,-3.9,3.9,3.9);for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4];o.up(at(a,-4.7),at([x+(a[0]-x)*.64+(b[0]-x)*.1,z+(a[1]-z)*.64+(b[1]-z)*.1],-1.4),at([x+(c[(i+3)%4][0]-x)*.2+(a[0]-x)*.6,z+(c[(i+3)%4][1]-z)*.2+(a[1]-z)*.6],-4.5));k.cone(a[0]*.62+x*.38,a[1]*.62+z*.38,1.9,.1,-4.8,-.8,4)}})
    // The wall that once ran down to the town.
    slab([-150,29],[-142.4,9],-18,[-12.5,-9.6,-8],1.4,{rough:.5});loose('#c3b99f',PLAIN,()=>k.band(round(x,z,3.58,30),0,22.4,-.05,.08,4,4.25))
  })
  k.using(story(['Fort du Coudray','Fort du Coudray'],['The western castle, cut off from the rest by a ditch 12 metres deep. Three small round towers stand on its outer side.','Die westliche Burg, durch einen zwölf Meter tiefen Graben vom Rest getrennt. An ihrer Außenseite stehen drei kleine Rundtürme.']),()=>{
    tower(-88.35,-48.36,5,-13,-.6,{batter:.7,floor:-1.5,ink:GOLD});tower(-127.95,-34.86,3.8,-14.5,-.2,{batter:.5,floor:-1.5,wins:[[300,-4,.16,1.8]]})
    const R=[...Array.from({length:13},(_,i)=>{const a=(180+i*15)/57.2958;return [-138.4+Math.sin(a)*2.5,-17.9-Math.cos(a)*2.5]}),[-134.6,-20.4],[-134.6,-15.4]];k.solid(pos(R),-15,-2.7,{out:.5,top:['#c3b99f',PAVING]});slab([-138.4,-20.4],[-134.8,-20.4],-3,[-1.5,-1.7],.5,{rough:.2});k.solid(round(-138.4,-17.9,2.5,20),-2.8,-1.5,{holes:[round(-138.4,-17.9,1.9,20)]})
    k.solid([[-142.3,-9.8],[-136.6,-9.8],[-137.2,-4],[-143,-4.4]],-14,-2,{out:.4,top:['#a9a294',PAVING]});ruin([[-137.6,-9.6],[-136.4,-9.6],[-136.6,-4.4],[-137.8,-4.4]],-4,-.9,{rough:.2,n:2})
    // Walls that close the ditch at both ends.
    slab([-88,17.2],[-73.6,17.6],-15,[-2.6,-2.4,-2.4],1.9,{rough:.12});slab([-75.6,-51.4],[-84,-51.6],-13,[-1.4,-1.8,-2.2],1.3,{rough:.4})
    ruin([[-71.6,-26],[-69,-26],[-68.8,-8],[-72,-7.4],[-74.6,-11],[-75,-17],[-73.8,-22]],-13,-5.2,{rough:.8})
    loose(HEDGE,LEAVES,()=>{for(let i=0;i<17;i++){const x=-67.4-(i>1?.4:0),z=-34+i*1.7,h=2.2+k.roll();k.cone(x,z,1.1,1.35,.6,.6+h*.6,7);k.cone(x,z,1.35,.3,.6+h*.6,.8+h,7)}})
    // Bridge to the Middle Castle.
    bridge([-91.4,-5.2],[-68.6,-2.4],-2.5,-.35,2.5,[[2.2,7.6,-4.2],[9.2,15,-3.7],[16.6,21.6,-3.2]],-12.8);const f=face([-91.4,-5.2],[-68.6,-2.4]);for(const u of [8.4,15.8])for(const s of [1,-1]){const g=s>0?f.part(u-.7,u+.7,1.2):face(f.at(u+.7,-1.2),f.at(u-.7,-1.2));m.buttress(g,.7,1.4,-14,-4.4,{out:.7,low:2.3,cap:1})}
  })
}

function middle(k,m,o,{slab,ruin},p){
  const {loose}=m
  // Towers open to the court: a round front and straight sides back to the wall.
  const horse=(x,z,r,back,y0,y1,{rim=.9,out=.7}={})=>{const R=pos([[x-r,back],...Array.from({length:19},(_,i)=>{const a=(-90+i*10)/57.2958;return [x+Math.sin(a)*r,z-Math.cos(a)*r]}),[x+r,back]]);k.using({ink:GOLD},()=>k.solid(R,y0-2,y0+7,{out}));k.solid(R,y0+7,y1-rim,{top:['#b5ab96',PAVING]});if(rim)k.solid(R,y1-rim-.05,y1,{holes:[pos(grow(R,-.7)).reverse()]});return R}
  k.using(story(['Dog Tower','Hundeturm'],['Philip II built it when he repaired the northern walls after the siege of 1205. It is shaped like a horseshoe. The kennels of the king’s hounds beside it gave it its name.','Philipp II. baute ihn, als er nach der Belagerung von 1205 die Nordmauer erneuerte. Sein Grundriss gleicht einem Hufeisen. Seinen Namen hat er von den Zwingern der königlichen Jagdhunde daneben.']),()=>{
    horse(3.62,-49.23,4.7,-40.4,-15,7.6);loose('#3a332b',PLAIN,()=>{for(const a of [-50,0,50])for(const y of [-2,3]){const f=side(3.62,-49.23,4.72,a,.2);m.block(f,0,.2,y,y+1.8,.02)}});loose(OLD,PLAIN,()=>{for(const y of [.2,-4.6])k.cone(3.62,-49.23,4.78+(y<0?.12:0),4.78+(y<0?.1:0),y,y+.35,40)})
    slab([8.2,-40.4],[-1,-40.4],-1,[3.6,3.2,2.6],1,{rough:.4,holes:[[3.2,1.6,1.2,1.9]]})
  })
  k.using(story(['Argenton Tower','Argenton-Turm'],['A thick tower of the late 15th century, built against cannon. It is named after the historian Philippe de Commynes, lord of Argenton, who was captain of the castle from 1472 to 1477.','Ein dicker Turm des späten 15. Jahrhunderts, gegen Kanonen gebaut. Er heißt nach dem Geschichtsschreiber Philippe de Commynes, Herr von Argenton, der von 1472 bis 1477 Hauptmann der Burg war.']),()=>{
    horse(-70.67,-63.89,5.2,-53.4,-17.4,.9,{out:.9});k.using({ink:TUFA},()=>{for(let i=0;i<7;i++)k.solid([[-76,-55+i*-1.5],[-75.2,-55+i*-1.5],[-75.2,-55.8+i*-1.5],[-76,-55.8+i*-1.5]],.8,1.4)})
  })
  k.using(story(['Middle Castle','Mittlere Burg'],['The largest of the three parts, with the royal lodgings on its southern edge. The palace once had three wings around a court; only the southern one is left.','Der größte der drei Teile, mit den Wohnbauten der Könige am Südrand. Der Palast hatte einst drei Flügel um einen Hof, geblieben ist nur der südliche.']),()=>{
    horse(29.28,-45.7,3.9,-42.6,-12.6,3.8,{rim:0});horse(-49.6,-55.6,3.5,-52,-17.4,-1.6,{rim:0,out:.4});loose('#5c7340',LEAVES,()=>{k.cone(-49.6,-55.4,3,2.4,-1.7,.2,9);k.cone(-49.6,-55.2,2.4,.4,.2,1.6,9)})
    // Terraces high behind the north-east wall, and their hedges.
    const lawn={top:[GRASS,EARTH]};k.using({ink:GOLD,kind:ASHLAR},()=>{k.solid([[62.6,-43.4],[97.6,-43.4],[97.6,-29.4],[88.6,-29.4],[88.6,-31.6],[62.6,-32.4]],-8,9.8,lawn);k.solid([[62.6,-32.6],[97.8,-31],[97.8,-12.6],[80,-12],[66,-10.6],[62.6,-13]],-5,6.8,lawn);k.solid([[97.6,-43.4],[106,-43],[106,-10],[101,-8.6],[97.6,-12.8]],-5,2.6,lawn)})
    loose(HEDGE,LEAVES,()=>{for(const [a,b,y] of [[[66,-9.4],[84,-10.6],6.4],[[84,-10.6],[97,-13],6.9],[[64,-20],[81.6,-20.4],7.4]])for(let i=0;i<14;i++){const u=(i+.5)/14,x=a[0]+(b[0]-a[0])*u,z=a[1]+(b[1]-a[1])*u,h=1.1+k.roll()*.7;k.cone(x,z,1.1,1.3,y-1.4,y+h*.3,7);k.cone(x,z,1.3,.3,y+h*.3,y+h,7)}})
    loose(SAND,CLOTH,()=>k.lid([[63.5,-31.8],[81.4,-31.2],[81.4,-22.6],[63.5,-22.6]],6.86));k.using({ink:SLATES,kind:SLATE},()=>{const f={P:(x,z)=>[x,z]};for(const [a,b] of [[-28,-24.8],[-24.8,-21.6]])o.up(at(f.P(82,a),a<-26?8.8:10),at(f.P(88.8,a),a<-26?8.8:10),at(f.P(88.8,b),b>-22?8.8:10),at(f.P(82,b),b>-22?8.8:10))});loose('#8a7a63',WOOD,()=>k.solid([[82.4,-27.6],[88.4,-27.6],[88.4,-22],[82.4,-22]],6.7,8.8))
    // The timber pavilions over the stones of vanished walls.
    for(const [x0,z0,x1,z1,y,e,t_] of [[3.2,11,11.2,18.4,.7,3.4,5.8],[46.8,-38.6,53,-32.2,2.4,5,7.7]]){loose('#6e5c48',TIMBER,()=>{for(const x of [x0+.4,(x0+x1)/2,x1-.4])for(const z of [z0+.4,z1-.4])k.box({x,z,ux:1,uz:0,turn:90},.24,.24,y,e)});o.hip([[x0,z1],[x0,z0],[x1,z0],[x1,z1]],[(x0+x1)/2,(z0+z1)/2+.6],[(x0+x1)/2,(z0+z1)/2-.6],e,t_)}
    // Low walls of vanished rooms.
    ruin([[-7,6.4],[-4,6],[-3.4,8.4],[-6.4,8.8]],-.4,.9,{rough:.3});ruin([[-2.8,9],[-1.9,9],[-1.6,15],[-2.6,15]],-.4,1.3,{rough:.4});ruin([[0,6.4],[5.6,6.4],[5.6,9.4],[0,9.8]],-.4,.6,{rough:.2,n:2});ruin([[-68,2.6],[-62.6,3.6],[-63,5],[-68,4]],-.8,.9,{rough:.5});slab([-69.4,3.4],[-69.4,7.4],-3,[1,1],.8,{rough:.3})
    // Broken masonry above the way down to the gate.
    ruin([[42,16.8],[41.6,14.4],[48.6,10.8],[54.4,10],[56.6,13],[56,17.4]],-4,2.7,{rough:.5});ruin([[52.6,14],[56.8,14],[56.6,18.4],[53.4,18]],-6,3.7,{rough:.9});ruin([[57,12.4],[65.6,11.2],[66,15],[57.4,16.2]],-6,1.5,{rough:.5})
    k.solid([[7.6,18.6],[14.9,18.8],[14.8,21.9],[7.7,22]],-11,3,{out:.5,top:['#b5ab96',PAVING]});ruin([[8,19],[14.6,19],[14.6,21.6],[8,21.6]],2.4,3.8,{rough:.4,n:2})
  })
  k.using(story(['Treasury Tower','Schatzturm'],['Henry II had it built in the second half of the 12th century. Three vaulted rooms probably held the chests of the royal treasure.','Heinrich II. ließ ihn in der zweiten Hälfte des 12. Jahrhunderts bauen. In drei gewölbten Räumen standen wohl die Truhen des königlichen Schatzes.']),()=>{
    const f=face([-15.4,22.8],[-3.2,22.8]);k.solid([[-15.4,18.2],[-3.2,18.2],[-3.2,22.8],[-15.4,22.8]],-14,1.7,{out:.5,top:['#b5ab96',PAVING],openings:[[f.at(3),-5,'round',1.2,2.4,.8,'dark'],[f.at(8.6),-5,'round',1.2,2.4,.8,'dark']]});ruin([[-15.2,22.4],[-3.6,22.4],[-3.4,25.2],[-15,25.4]],-14,-2,{rough:1});ruin([[-15.2,18.4],[-3.4,18.4],[-3.4,20.4],[-15.2,20.6]],1,3.4,{rough:.5,n:2})
  })
}

/** The lodgings of the kings. */
function lodge(k,m,o,{roof,red,win,slab,ruin}){
  const {P,F,box}=LODGE,{north,south,west,east}=sides(LODGE),{block,loose}=m,E=22.5,Z=41.6
  k.using(story(['Royal lodgings','Königliches Wohnhaus'],['Begun about 1370 by Louis I of Anjou and enlarged under Charles VII. In the great hall beside them Joan of Arc was presented to the king in 1429. They stood without a roof for about 200 years, until 2010.','Um 1370 von Ludwig I. von Anjou begonnen, unter Karl VII. erweitert. Im großen Saal daneben wurde Jeanne d’Arc 1429 dem König vorgestellt. Rund 200 Jahre lang standen sie ohne Dach, bis 2010.']),()=>{
    // Western wing
    const n=north(-6,0,E),s=south(5.6,0,E),w=west(0,-6,5.6),N=[],S=[],W=[]
    N.push(...win(n,n.c(10),3.7,1.5,2.5,{shut:true}),...win(n,n.c(15.2),4,1.1,2,{n:2}),...win(n,n.c(17.6),4,1.1,2,{n:2}),[n.at(n.c(11.4)),-.2,'rect',1,2.3,.4,'door'],[n.at(n.c(13.3)),-.2,'rect',1,2.3,.4,'door'],[n.at(n.c(16.4)),.6,'rect',.6,1.6,.4,'pane'],[n.at(n.c(7.4)),-.2,'round',1.3,2.8,.7,'dark'],[n.at(n.c(7.1)),3.6,'round',1,2.2,.4,'stone'],[n.at(n.c(1.9)),3.2,'rect',1,2.3,.4,'door'])
    red(n,n.c(11.4),-.2,1,2.3,.35);red(n,n.c(13.3),-.2,1,2.3,.35);red(n,n.c(1.9),3.2,1,2.3,.35)
    S.push(...win(s,s.c(4.4),1.2,1.2,2),...win(s,s.c(5.6),5,1.2,2),...win(s,s.c(9.3),5,1.1,1.9),[s.at(s.c(13.6)),5.6,'rect',.5,.8,.4,'pane'],...win(s,s.c(17.4),3.5,1.3,2.4),...win(s,s.c(17.4),-.8,1.3,2.4))
    W.push(...win(w,w.c(-3.7),3.3,1.2,2.2,{shut:true}),[w.at(w.c(-4.2)),-3.4,'round',1,2.5,.7,'stone'])
    k.solid(box(0,-6,E,5.6),-9.4,7.4,{openings:[...N,...S,...W]});k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(-.1,-6.1,E,5.7),-16,-9.3,{out:.7}))
    // Older masonry in the lower front to the river.
    loose(GOLD,ASHLAR,()=>{block(s,11.6,E,-8,2.4,.05);block(s,7.4,11.6,-9,-.6,.05)});loose('#a89e88',RUBBLE,()=>block(s,7.4,E,-9.4,-4.6,.09));loose('#b7ad98',RUBBLE,()=>block(n,n.c(7.9),n.c(.8),2.6,6.4,.03))
    m.gable(w,7.4,13.4,{thick:.7,openings:[],copeWide:.24,cope:TRIM});loose(TRIM,PLAIN,()=>{
      for(const q of [-1,1])for(let i=1;i<=5;i++){const t=i/6.2,[x,z]=w.at(w.long/2+q*w.long/2*(1-t),-.35);k.cone(x,z,.12,.3,7.5+6*t,7.9+6*t,6);k.cone(x,z,.3,.04,7.9+6*t,8.25+6*t,6)}
      const [x,z]=w.at(w.long/2,-.35);k.box({x,z,ux:-.04,uz:1,turn:182},.18,.2,13.4,14.6);k.box({x,z,ux:-.04,uz:1,turn:182},.8,.2,13.9,14.12);for(const u of [.2,w.long-.2])block(w,u-.35,u+.35,7.1,7.5,.35,-.7);k.beam(at(w.at(.2,.5),7.9),at(w.at(.2,-.6),7.95),.36,.5)})
    
    loose(TRIM,PLAIN,()=>{for(let i=0;i<9;i++)block(n,n.c(.9+i*.82),n.c(.9+i*.82)+.3,6.2,6.8,.24);block(n,n.c(8.2),n.long,6.8,7.1,.34)});loose('#6b4a3a',PLAIN,()=>{const [x,z]=n.at(n.c(8.7),.1);k.cone(x,z,.06,.06,0,7.2,6)})
    roof(LODGE,[[[.35,-6.5,6.95],[E,-6.5,6.95],[E,-.2,13.2],[.35,-.2,13.2]],[[.35,6.1,7],[E,6.1,7],[E,-.2,13.2],[.35,-.2,13.2]]]);loose(LEAD,PLAIN,()=>k.beam(at(P(.4,-.2),13.25),at(P(E,-.2),13.25),.26,.2));k.using({ink:'#4a4d52',kind:SLATE},()=>k.lid(box(0,-6.4,E,6),6.94,[],true))
    const shaft=(u,v,y0,y1,l,b)=>{const q=box(u-l/2,v-b/2,u+l/2,v+b/2);k.solid(q,y0,y1-.5);k.solid(pos(grow(pos(q),.14)),y1-.52,y1-.2);k.solid(pos(grow(pos(q),.04)),y1-.22,y1);loose('#3a3632',PLAIN,()=>k.solid(pos(grow(pos(q),-.22)),y1-.1,y1+.02))}
    shaft(.85,-.2,11.6,16.6,1.1,2.1);shaft(10.6,-.2,11.6,16,1.1,1.5)
    // Tower with the small rooms at the ditch
    const a=west(-3.6,-2.4,4.6),b=face(P(0,-2.4),P(-3.6,-2.4));k.solid(box(-3.6,-2.4,.1,4.6),-10,6.2,{top:['#a9a294',PAVING],openings:[[a.at(1.2),3.6,'rect',.35,1.2,.4,'dark'],[a.at(5.4),-1,'rect',.35,1.1,.4,'dark'],[b.at(1.6),3.4,'rect',.45,1.3,.4,'dark'],[b.at(1.6),-1.4,'rect',.35,1.1,.4,'dark']]});k.solid(box(-3.6,1.4,-2.6,4.6),6.1,6.9);k.using({ink:GOLD},()=>k.solid(box(-3.6,-2.4,.1,4.6),-15,-9.9,{out:.6}))
    // Stair tower to the court, under a pointed roof
    const T=[[20,-8.6],[21,-9.8],[23.6,-9.8],[24.9,-8.6],[24.9,-5.6],[20,-5.6]].map(q=>P(...q)),tf=face(P(23.6,-9.8),P(21,-9.8)),tw=face(P(20,-8.6),P(20,-6.1)),ne=face(P(24.9,-8.6),P(23.6,-9.8));k.solid(pos(T),-2,6.9,{openings:[[tw.at(1.3),-.2,'rect',1.1,2.2,.4,'dark'],[tw.at(1.3),4.2,'rect',.8,1.4,.35,'pane'],[tf.at(1.3),3.2,'rect',.4,1,.35,'dark'],[ne.at(.9),1.8,'rect',.4,1,.35,'dark']]});o.lines(tf,[[6.6,.3,.16]]);k.using({ink:SLATES,kind:SLATE},()=>{const c=at(P(22.4,-7.2),12.6),g=pos(grow(pos(T),.35)),h=pos(grow(pos(T),-.55));g.forEach((q,i)=>{const j=(i+1)%g.length;o.up(at(q,6.8),at(g[j],6.8),at(h[j],7.9),at(h[i],7.9));o.up(at(h[i],7.9),at(h[j],7.9),c)});k.lid(g,6.79,[],true)});m.finial(...at(P(22.4,-7.2),12.5),1.5)
    // Eastern wing, taller
    const en=north(-6,E,Z),es=south(5.4,E,Z);k.solid(box(E,-6,Z,5.4),-9.4,8.3,{openings:[...win(en,en.c(26.6),4.6,1.2,2),[en.at(en.c(37.6)),-.1,'rect',1.1,2.3,.4,'door'],[en.at(en.c(37.6)),3.3,'rect',1.1,2.2,.4,'door'],[en.at(en.c(35)),.6,'rect',.5,.8,.35,'dark'],[en.at(en.c(35)),3.6,'rect',.5,.8,.35,'dark'],[en.at(en.c(31)),-.1,'rect',1.1,2.3,.4,'door'],...win(en,en.c(32.4),4.4,1.3,2.1),...win(es,es.c(36.6),4.4,1.2,2.2),...win(es,es.c(36.8),-.4,1.2,2.2),[es.at(es.c(39)),-1,'round',.55,2,.4,'pane'],[es.at(es.c(39.75)),-1,'round',.55,2,.4,'pane']]});red(en,en.c(37.6),-.1,1.1,2.3,.35);red(en,en.c(37.6),3.3,1.1,2.2,.35);red(en,en.c(31),-.1,1.1,2.3,.35)
    k.solid(box(27.6,3.2,Z,5.4),8.2,10.3);k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(E,-6,Z+.05,5.5),-15,-9.3,{out:.7}));loose(GOLD,ASHLAR,()=>block(es,es.c(27.6),es.long,-8.6,-1.4,.05));loose('#a89e88',RUBBLE,()=>block(es,es.c(27.6),es.long,-9.4,-5.8,.1))
    loose(TRIM,PLAIN,()=>{block(es,es.c(27.6),es.long,10,10.3,.2);block(en,0,en.long,8,8.3,.2)})
    roof(LODGE,[[[E+.6,-6.45,7.85],[Z-.6,-6.45,7.85],[Z-.6,0,16],[E+.6,0,16]],[[E+.6,5.9,9.8],[Z-.6,5.9,9.8],[Z-.6,0,16],[E+.6,0,16]]]);loose(LEAD,PLAIN,()=>k.beam(at(P(E+.6,0),16.05),at(P(Z-.6,0),16.05),.28,.22))
    const gw=west(E,-6,5.4),G=(f,list,thick)=>k.plate(f.frame(f.long/2,-thick/2),list.map(([v,y])=>[f.c(v)-f.long/2,y]),[],thick);G(gw,[[-6,7],[5.4,7],[5.4,10.6],[0,16.7],[-6,8.7]],.7)
    loose(TRIM,PLAIN,()=>{k.beam(at(gw.at(gw.c(-6.1),-.3),8.75),at(gw.at(gw.c(0),-.3),16.8),.85,.22);k.beam(at(gw.at(gw.c(0),-.3),16.8),at(gw.at(gw.c(5.4),-.3),10.7),.85,.22);for(let i=1;i<=5;i++){const t=i/6.2,[x,z]=gw.at(gw.c(-6*(1-t)),-.3);k.cone(x,z,.12,.28,8.9+8*t,9.25+8*t,6);k.cone(x,z,.28,.03,9.25+8*t,9.6+8*t,6)}})
    shaft(E+.9,0,14.4,19.2,1.1,2);shaft(31,.2,14.6,18.6,1,1.5)
    // Its eastern gable is a ruin
    const ge=east(Z,-6,5.4);G(ge,[[5.4,6],[-6,6],[-6,9],[-4.9,9.7],[-4.7,11.6],[-3.6,12.4],[-3.4,14.4],[-2.4,15],[-2.1,17],[-1,17.6],[.7,17.4],[1.1,16.2],[5.4,11.2]].reverse(),.9);k.using({ink:GOLD,kind:ASHLAR},()=>red(ge,ge.c(2.6),6.4,1,2,-.06))
    // Dormers of slate
    const dormer=(u,v0,y,d,h=1.4,b=1.5)=>{const g=d<0?north(v0,u-b/2,u+b/2):south(v0,u-b/2,u+b/2);k.using({ink:SLATES,kind:SLATE},()=>k.solid(box(u-b/2,v0,u+b/2,v0-d*3),y-1.4,y+h,{openings:[[g.at(b/2),y-.1,'rect',b*.55,h*.8,.2,'pane']]}));roof(LODGE,[[[u-b/2-.2,v0+d*.25,y+h-.1],[u,v0+d*.25,y+h+1],[u,v0-d*4,y+h+1],[u-b/2-.2,v0-d*4,y+h-.1]],[[u+b/2+.2,v0+d*.25,y+h-.1],[u,v0+d*.25,y+h+1],[u,v0-d*4,y+h+1],[u+b/2+.2,v0-d*4,y+h-.1]]]);loose('#e5dcc6',PLAIN,()=>{const p_=(a,c)=>at(g.at(b/2+a,.02),c);k.polygon([p_(-b/2,y+h),p_(b/2,y+h),p_(0,y+h+.9)])})}
    dormer(27,-4.5,11,-1);dormer(35.6,-4.5,11,-1);dormer(38.4,4.4,11.5,1,.7,.9);dormer(30.6,4.4,11.5,1,.7,.9)
    // Round stair turret at the north-east corner
    {const [x,z]=P(41.4,-6),r=1.55;k.solid(round(x,z,r,18),-2,11.6,{openings:[]});loose('#35332f',PLAIN,()=>{for(const [a,y] of [[350,1.6],[350,5],[330,8.6],[40,3.4],[40,9.4]]){const f=side(x,z,r-.02,a,.4);block(f,0,.4,y,y+.8,.03)}});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.02,r+.26,11.2,11.65,18));o.bell(x,z,[[r+.36,11.6],[r*.82,12.8],[.05,17.2]],{n:24});m.finial(x,17,z,1.6)}
    // Square tower to the river with a round turret
    const q=box(19.6,3,25.6,7.7),f=south(7.7,19.6,25.6),fw=west(19.6,5.7,7.7);k.solid(q,-8,13,{openings:[[f.at(1.1),11.6,'rect',.5,.7,.35,'dark'],[f.at(2.3),11.6,'rect',.5,.7,.35,'dark'],[f.at(2.6),7.6,'rect',.6,1.1,.35,'pane'],[f.at(2.2),1.4,'rect',.18,1.3,.35,'dark'],[f.at(3.6),1.1,'rect',.18,1.3,.35,'dark'],[fw.at(1),9.4,'rect',.6,1,.35,'pane']]});k.using({ink:OLD,kind:RUBBLE},()=>k.solid(box(19.6,3,25.6,7.7),-16,-2.6,{out:.9}));loose(TRIM,PLAIN,()=>block(f,0,f.long,12.7,13,.2))
    o.hip([P(19.6,7.7),P(19.6,-1),P(25.6,-1),P(25.6,7.7)],P(22.6,5.2),P(22.6,.4),13,16.6,{over:.4})
    {const [x,z]=P(26.6,7.4),r=2.05;k.solid(round(x,z,r,24),-3,13.4);k.using({ink:OLD,kind:RUBBLE},()=>k.solid(round(x,z,r+.1,24),-15,-2.9,{out:.9}));loose('#35332f',PLAIN,()=>{for(const [a,y,h] of [[150,8.2,1.2],[150,4.2,1.2],[215,10.4,.6],[180,11.8,.6],[190,0,1.3]]){const g=side(x,z,r-.02,a,.55);block(g,0,.55,y,y+h,.03)}});loose(TRIM,PLAIN,()=>k.cone(x,z,r+.02,r+.36,12.9,13.45,24));o.bell(x,z,[[r+.5,13.4],[r*.8,14.7],[.05,18.6]],{n:28});m.finial(x,18.4,z,1.7)}
    // What is left of a tower beyond the gable
    ruin([[-27.4,17.4],[-24,17.4],[-24,22.2],[-27.4,22.2]],-13,5.6,{rough:1,ink:GOLD});slab(P(41.6,5.2),P(44.4,5.2),-10,[9,7.4,5],1,{rough:.6})
  })
}

/** The gate of the Middle Castle, tall and narrow. */
function clock(k,m,o,{roof,win}){
  const {P,box}=CLOCK,{north,south,west}=sides(CLOCK),{block,loose}=m,U=6.4,V=2.8,shape=(d=0)=>pos([[-6.2-d,-V-d],[U,-V-d],...Array.from({length:15},(_,i)=>{const a=(-84+i*12)/57.2958;return [U+Math.cos(a)*(V+d),Math.sin(a)*(V+d)]}),[U,V+d],[-6.2-d,V+d]].map(q=>P(...q)))
  k.using(story(['Clock Tower','Uhrturm'],['The gate to the Middle Castle since the late 12th century. The tall, narrow tower of today dates from the late 14th. A clock was put into it in 1399, and its bell, called Marie-Javelle, still strikes the hours.','Seit dem späten 12. Jahrhundert das Tor zur Mittleren Burg. Der hohe, schmale Turm von heute stammt aus dem späten 14. Jahrhundert. 1399 kam eine Uhr hinein, und ihre Glocke, die Marie-Javelle, schlägt noch immer die Stunden.']),()=>{
    const e=north(-V,-6.2,U),w=south(V,-6.2,U),n=west(-6.2,-V,V),small=(f,u,y)=>win(f,u,y,.95,1.5,{n:1,cross:[.52],panes:2,rim:.14})
    const O=[...small(e,e.c(4),12),...small(e,e.c(.3),12),...small(e,e.c(3.7),8.5),...small(e,e.c(-.7),8.7),...small(e,e.c(1.5),5),[e.at(e.c(1.7)),-4.8,'pointed',2.3,3.9,.9,'dark'],...small(w,w.c(4),12),...small(w,w.c(-1),12),...small(w,w.c(2.6),8.2),...small(w,w.c(-2),7),...small(w,w.c(1.5),3.4),[w.at(w.c(1.7)),-4.2,'pointed',2.3,3.6,.9,'dark'],...small(n,2.8,11.6),...small(n,2.8,7.6)]
    k.solid(shape(),-4.95,15.5,{openings:O});k.using({ink:GOLD},()=>k.solid(shape(),-12,-4.9,{out:.5}))
    loose('#35332f',PLAIN,()=>{const [x,z]=P(U,0);for(const [b,y] of [[180,9.4],[180,5.6],[215,1]]){const f=side(x,z,V-.02,b,.85);block(f,0,.85,y,y+1.3,.04);loose(TRIM,PLAIN,()=>{block(f,-.15,0,y-.1,y+1.4,.08);block(f,.85,1,y-.1,y+1.4,.08);block(f,-.15,1,y+1.3,y+1.5,.08)})}})
    loose(TRIM,PLAIN,()=>{for(const [f,u] of [[e,1.7],[w,1.7]])m.arch(f,f.c(u),-4.8,-2,1.25,.3,.1,8)})
    k.corbels(shape(),14.1,{out:.62,high:1.35,wide:.4,every:.95});k.solid(shape(.68),15.4,15.75,{top:['#b5ab96',PAVING]});k.solid(shape(.68),15.7,16.9,{holes:[shape(.25)]});loose(TRIM,PLAIN,()=>{k.band(shape(.68),0,k.lengthOf(shape(.68)),-.02,.1,16.72,16.95);k.band(shape(.68),0,k.lengthOf(shape(.68)),-.02,.08,15.4,15.6)})
    // Roof between a slender point in the north and the bell in the south
    k.solid(box(-5.4,-2.2,5,2.2),15.6,16.5);k.using({ink:SLATES,kind:SLATE},()=>{for(const u of [-5.4,5]){const a=at(P(u,-2.2),16.5),b=at(P(u,2.2),16.5),c=at(P(u,0),20);k.polygon([a,b,c]);k.polygon([b,a,c])}});roof(CLOCK,[[[-5.4,-2.6,16.1],[5.1,-2.6,16.1],[5.1,0,20],[-5.4,0,20]],[[-5.4,2.6,16.1],[5.1,2.6,16.1],[5.1,0,20],[-5.4,0,20]]]);loose(LEAD,PLAIN,()=>k.beam(at(P(-5,0),20.05),at(P(5,0),20.05),.24,.2))
    k.using({ink:SLATES,kind:SLATE},()=>k.solid(box(-5.7,-2.3,-2.6,2.3),16,17.4));o.hip([P(-5.7,2.3),P(-5.7,-2.3),P(-2.6,-2.3),P(-2.6,2.3)],P(-4.15,0),P(-4.15,0),17.4,23.2,{over:.3})
    for(const u of [3.7,2.1]){const q=box(u-.45,-1.1,u+.45,1.1);k.solid(q,16,21.2);k.solid(pos(grow(pos(q),.12)),21.15,21.5)}
    const [x,z]=P(5.6,0);k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,1.15,1.05,15.7,19.9,8));o.lantern(x,z,1,19.8,23,{n:8,tip:2.8});loose('#b08d57',PLAIN,()=>{k.cone(x,z,.18,.5,20.4,20.9,10);k.cone(x,z,.5,.1,20.9,21.3,10)})
    // A second turret of the watchman, at the corner to the castle, and the broken wall beside the gate
    const c=west(-6.2,-V,V);block(c,-.3,1.4,-7,3.4,.8,-.1,1.6)
  })
}

/** The front to the east, where the masonry stands open. */
function east(k,m,o,{slab,ruin,bridge}){
  const {loose}=m
  k.using(story(['East front','Ostfront'],['The Great Portal and the round corner tower once closed the Middle Castle to the plateau. Their vaults have fallen, and the core of the walls lies open.','Das Große Tor und der runde Eckturm schlossen einst die Mittlere Burg zur Hochfläche hin ab. Ihre Gewölbe sind eingestürzt, das Innere der Mauern liegt offen.']),()=>{
    const [x,z,r]=[104.1,-39.02,5.05];k.solid(round(x,z,r,36),1,2.9,{top:[GRASS,EARTH]});k.using({ink:GOLD},()=>k.solid(round(x,z,r,36),-5,1.05,{out:.2}));k.using({ink:OLD},()=>k.solid(round(x,z,r+.2,36),-13,-4.9,{out:1.2}))
    // The tall broken shell above it, hollow to the south-east
    ruin([[97.6,-43.6],[101.4,-44],[102.6,-41.6],[101.6,-38.8],[98.6,-38.2]],2,11.4,{rough:1.3,ink:'#cdbb90'});ruin([[99,-38.6],[101.8,-39],[104,-36.6],[103,-34.6],[99.6,-35]],2,10.4,{rough:1.4,ink:'#cdbb90'})
    // The flat face of cut stone beside it
    slab([107.2,-34],[104.4,-37],-6,[10.4,10,9.2],1.4,{rough:.3});slab([107.7,-29.4],[107.1,-34.4],-6,[8,10.2,10.4],1.6,{rough:.25});ruin([[103,-36.4],[106.6,-36],[106.6,-33.8],[102.6,-33.6]],2,10.2,{rough:.7})
    ruin([[101.6,-24.6],[106.4,-24.6],[106.2,-21.4],[101.8,-20.8]],2,11.2,{rough:1.1,ink:'#cdbb90'});ruin([[101.2,-21],[103.4,-21],[103.6,-14],[101.6,-14]],2,7.6,{rough:.7,ink:'#cdbb90'})
    ruin([[106.4,-13.6],[108.8,-13.6],[109,-9.4],[106.6,-9.4]],2,4,{rough:.5});slab([102.6,-6],[106.2,-6.9],-7,[7.6,5.4,4],1.4,{rough:.4});ruin([[100.6,-9.8],[103,-9.4],[102.8,-7],[100.2,-7.2]],1.6,5,{rough:.7})
    m.buttress(face([109.35,-13],[109.25,-18]),1.4,2.8,-7,.4,{out:.3,low:2.4,cap:2.4})
    // The lower wall at its foot, with grass and bushes on top
    k.using({ink:OLD,kind:ASHLAR},()=>k.solid(pos([[106,-6.8],[110.6,-5],[113.2,-9.6],[113.4,-27],[110.8,-33.6],[108,-35],[107,-30],[107.6,-10]]),-14,-6,{out:.4,top:[GRASS,EARTH]}));loose('#5f7a3c',LEAVES,()=>{for(const [a,b,s] of [[111,-24,1.8],[111,-28,2],[110.6,-20,1.2]]){k.cone(a,b,s,s*.8,-6.1,-6+s,8);k.cone(a,b,s*.8,.2,-6+s,-5+s*1.8,8)}})
  })
  k.using(story(['Bridge','Brücke'],['A bridge of stone crosses the ditch to the gate under the clock tower.','Eine steinerne Brücke führt über den Graben zum Tor unter dem Uhrturm.']),()=>{
    const a=[139.6,.4],b=[102.6,-.6],f=bridge(a,b,-6,-5,4.6,[[2.2,7.6,-7],[9.4,14.8,-7],[16.6,21.6,-7],[23.2,27.6,-7.2]],-12.8);for(const u of [8.5,15.7,22.4])for(const s of [1,-1]){const g=s>0?f.part(u-.75,u+.75,2.2):face(f.at(u+.75,-2.2),f.at(u-.75,-2.2));m.buttress(g,.75,1.5,-14,-7.4,{out:.5,low:2,cap:1})}
    loose(TRIM,PLAIN,()=>{for(const s of [2.34,-2.34])for(let u=.6;u<f.long-6;u+=.9){const [x,z]=f.at(u,s);k.box({x,z,ux:f.d[0],uz:f.d[1],turn:f.turn},.4,.3,-6.3+u/f.long,-5.9+u/f.long)}})
    for(const s of [1,-1])k.solid(round(...f.at(29.4,s*2.4),1.5,18),-13.5,-4.6,{out:.4})
    // The small outwork south of the bridge
    slab([104.4,2.6],[111.4,2.6],-9,[-2,-1.8,-2.2],1.2,{rough:.4});slab([115,16.4],[119.4,6.2],-14.5,[-4.8,-4.8],1,{});slab([119.4,6.2],[111.6,3],-13,[-4.8,-4.6],1,{});slab([106,14],[115,16.4],-14.5,[-9,-5.4],1,{rough:.3})
  })
}

function georges(k,m,o,{slab,ruin}){
  const {loose,block}=m
  k.using(story(['Visitor building','Besucherzentrum'],['Built in 2010 by the architects Hervé Beaudouin and Benoît Engel. Its roofs of grass continue the ground of Fort Saint-Georges.','2010 nach Plänen der Architekten Hervé Beaudouin und Benoît Engel gebaut. Seine Dächer aus Gras setzen den Boden des Fort Saint-Georges fort.']),()=>{
    const hay=['#a3946a',CLOTH],pale={ink:'#e3d9c2',kind:ASHLAR},f=face([142.3,-26.4],[144.6,-6.6]),L=f.long
    k.using(pale,()=>{k.solid(pos([[142.3,-26.4],[144.6,-6.6],[156.6,-7.4],[153.6,-27.6]]),-8,.7,{top:hay});k.solid(pos([[143.8,-32.8],[144,-26.6],[156,-28],[155.4,-34.6]]),-8,.7,{top:hay});k.solid(pos([[148.8,-6.6],[149,-2.2],[156.8,-2.4],[156.8,-7]]),-9,.7,{top:hay});k.solid(pos([[153.4,-34.8],[162,-36.6],[167,-30],[167.2,-6],[156.4,-6.4]]),-8,1.2,{top:hay})})
    // The wall of set bricks that lets the light in, and a dark edge of old stone above
    loose('#4a463f',PLAIN,()=>{for(let r=0;r<7;r++)for(let u=.8+(r%2)*.55;u<L-1;u+=1.1)block(f,u,u+.52,-3.6+r*.42,-3.38+r*.42,.02)});loose('#9d9582',RUBBLE,()=>block(f,-.02,L+.02,-.3,.72,.03))
    const h=face([148.8,-6.6],[149,-2.2]);loose('#38424a',PLAIN,()=>block(h,.05,3.4,-6.2,-.9,.03));loose('#8d949a',PLAIN,()=>{for(const u of [.1,1.2,2.3,3.4])block(h,u-.05,u+.05,-6.2,-.9,.08);block(h,0,3.4,-3.6,-3.5,.08);block(h,0,3.45,-.95,-.8,.08)})
    k.using(pale,()=>k.solid(pos([[155.4,-15.8],[160.2,-16.4],[161.4,-5.4],[156.6,-4.8]]),.5,4,{top:['#8a5a4a',PAVING]}));k.using(pale,()=>k.solid(pos([[161.4,-10.8],[167.4,-11.2],[167.6,-4],[161.6,-4]]),-9,.2,{top:['#b5b4ae',PAVING]}));loose('#6d7d8c',PLAIN,()=>k.solid(pos([[151,-32],[155.6,-32.6],[156,-28.6],[151.4,-28]]),.6,.9))
    // The way up beside it, with steps
    k.using({ink:'#c4c0b6',kind:PLAIN},()=>{k.solid(pos([[146,-37.4],[172,-41.4],[172,-40.6],[146,-36.6]]),-7,-1.4);k.solid(pos([[143.4,-33.4],[155,-35.2],[162,-37],[171,-40],[171,-38.4],[162,-36.4]]),-7,-1.2)});k.using({ink:'#bdb7aa',kind:PAVING},()=>k.stairs([143.6,-35,-5.6],[152,-36.2,-3.2],2.4))
  })
  k.using(story(['Fort Saint-Georges','Fort Saint-Georges'],['Here Henry II, king of England and lord of half of France, built a palace from about 1160. He died in it in 1189. Digs from 2003 to 2010 found its traces; nothing of it stands above the ground.','Hier baute Heinrich II., König von England und Herr über halb Frankreich, ab etwa 1160 einen Palast. 1189 starb er darin. Grabungen von 2003 bis 2010 fanden seine Spuren, über dem Boden steht davon nichts mehr.']),()=>{
    ruin([[144,-41.6],[147,-42],[165,-40.4],[165,-38],[147,-39],[144.4,-38.4]],-7,3,{rough:.8});ruin([[143.6,-41.6],[147.4,-41.8],[147.2,-38.4],[144,-38.2]],-6,4.2,{rough:.7});ruin([[226,-47],[231.4,-42.4],[236.4,-32],[234,-31],[229,-40.6],[224.6,-45]],-3,4.8,{rough:.7})
    const S={top:[GRASS,EARTH]};k.using({ink:GOLD},()=>k.solid(pos([[167,-5],[190,-8.6],[190.8,-10.2],[204,-11],[205,-14],[167.4,-14]]),-5,.5,S));k.using({ink:GOLD},()=>k.solid(pos([[204.4,-11],[204.8,-4.4],[215.4,-6.2],[216.4,-9.4],[230,-10.6],[239.6,-13.4],[238.8,-20],[214,-15]]),-9,1.2,S))
    // A grey roof shelters the dig
    k.using({ink:'#8f979d',kind:PLAIN},()=>{o.up([212.4,2.7,-17],[236,2.7,-21.4],[239.4,1.7,-12.6],[215.6,1.7,-8.4])});loose('#7d7466',WOOD,()=>k.solid(pos([[213,-16.6],[235.8,-20.8],[238.8,-13],[216,-9]]),1,1.72))
  })
}

function court(k,m,o,t,p,ground){
  const {loose}=m,path=(list,w)=>loose(SAND,CLOTH,()=>{for(let i=0;i<list.length-1;i++){const f=face(list[i],list[i+1]),n=Math.max(1,Math.round(f.long/2.4)),y=(u,q)=>{const [x,z]=f.at(u,q);return [x,ground(x,z)+.09,z]};for(let j=0;j<n;j++){const a=f.long*j/n-.1,b=f.long*(j+1)/n+.1;for(const [c,d] of [[-w/2,0],[0,w/2]])o.up(y(a,c),y(b,c),y(b,d),y(a,d))}}})
  k.using(story(['Courts','Höfe'],['Lawns and old trees grow where halls and kitchens once stood.','Rasen und alte Bäume wachsen, wo einst Säle und Küchen standen.']),()=>{
    path([[-68,1.6],[-40,2.8],[-10,4],[14,8],[36,8]],6.4);path([[-24,13.6],[10,14.6],[40,12]],7);path([[34,4.4],[46,.6],[60,-3],[80,-5],[97,-7.4]],3.6);path([[40,8],[56,6.4],[76,4.6],[95,1.2]],4.4);path([[-14,.6],[-7,-12],[-1,-22],[0,-37]],1.4);path([[-92,-5],[-104,-7],[-134,-10.6]],3);path([[-134,-10.6],[-132.5,-24],[-126,-33],[-112,-43],[-94,-46]],3);path([[-97,2],[-98,9]],5);path([[-97,-10],[-116,-14.4],[-133,-15.6]],1.6);path([[-98,-14],[-112,-18.6],[-131,-19]],1.6);path([[-69,5],[-51,5.6]],3.4);path([[-44.4,6.2],[-31,7]],3)
    p.tree(-111.5,-27.6,{y:-3,h:12.5,kind:'bush',ink:'#33492b'})
    for(const [x,z,h,y=-2.3] of [[-99.8,-40.6,9],[-95.8,-42.6,9.5],[-94,-39,9],[-127.8,-18,10],[-119.7,-13.4,10.5]])p.tree(x,z,{y,h,kind:'cypress',ink:'#33502f'});p.tree(-100,6.8,{y:-3,h:4,kind:'bush',ink:'#4c6a35'})
    for(const [x,z,h] of [[-33,-20,14],[-29,-6,16],[-58,-8,10],[-55,-36,16],[-46,-42,15],[-14,-44,15],[6,-22,14],[10,-14,11],[24,-2,10],[36,7,7],[22,-26,10],[32,-34,14],[50,-24,14],[45,-14,10]])p.tree(x,z,{h,kind:'round',ink:['#5b763b','#67803f','#4f6a35'][Math.floor(k.roll()*3)]})
  })
}

export const castle=surveyed({
  id:'chinon',name:['Château de Chinon','Burg Chinon'],place:['France','Frankreich'],spot:[0.2362,47.168],zero:86,survey:250,office:'fr',woods:[250,.12],park:210,reach:270,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:(x,z)=>clearOf([[[-72,5],[-22,4],[-20,30],[-74,28]],[[96,-60],[134,-56],[138,18],[94,14]],[[-92,-50],[-66,-46],[-68,16],[-92,16]],[[-124,-40],[-98,-44],[-90,-34],[-98,-14],[-122,-16]],[[60,-46],[110,-48],[110,-6],[60,-10]],[[140,-46],[240,-46],[242,-2],[140,4]],[[-106,8],[-86,8],[-86,24],[-106,24]],[[-146,-4],[-134,-4],[-134,12],[-146,12]],[[-6,-56],[12,-56],[12,-38],[-6,-38]],[[-80,-72],[-62,-72],[-62,-52],[-80,-52]],[[-24,5],[42,4],[42,28],[-24,28]],[[-24,16],[100,-10],[100,14],[66,18]],[[-70,-9],[40,-3],[40,12],[-70,12]]])(x,z)||WALLS.some(({p})=>p.some(([a,b],i)=>{if(!i)return false;const [c,d]=p[i-1],l=Math.hypot(a-c,b-d),t=Math.max(0,Math.min(1,((x-c)*(a-c)+(z-d)*(b-d))/l/l));return Math.hypot(x-c-(a-c)*t,z-d-(b-d)*t)<3.6})),
  level:[[[[102.5,-3.4],[113,-3.4],[113,2.6],[102.5,2.6]],-6.2],...strips,[[[107,-31],[114,-36],[112,-47],[101,-49],[101,-44.6],[106,-43]],-10.4],[[[108,-6],[113,-4],[116.5,-10],[116.5,-28],[110,-38],[108,-34]],-11.4],[[[-88.6,-46],[-73,-46],[-73.4,15.6],[-88.6,15.6]],-12.3],[[[62,-44],[108,-44],[108,-8],[99,-9],[62,-12]],2],[[[141.4,-34],[167,-38],[167,-2],[149,-2],[143,-6]],-5.8],[[[167,-38],[238,-34],[238,-13],[167,-13]],1.3]],
  look:{loose:true,wall:['#e8dfcb',6],trim:'#ebe3d2',windows:{wide:.9,high:1.5,every:3.2,story:3},parts:[]},
  soil:{uGrass:'#5d7640',uDry:'#7d8d50',uSoil:'#776c55',uRock:'#a89c80',uTree:'#3a5230',uPath:'#9c9079'},
  home:[[-5,-6,4],165,24,300],mini:{view:[[-4,-4,2],168,24,300],foot:-24},
  sights:[[['Clock Tower','Uhrturm'],[103,5,-14],80,9,55],[['Royal lodgings','Königliches Wohnhaus'],[-54,5,12],303,14,48],[['Over the river','Über dem Fluss'],[-52,0,16],196,7,92],[['Fort du Coudray','Fort du Coudray'],[-100,-3,-10],95,34,95],[['North side','Nordseite'],[-10,-3,-46],20,10,95],[['Fort Saint-Georges','Fort Saint-Georges'],[158,-3,-16],258,16,48],[['From above','Von oben'],[20,-4,0],180,55,330]],
  stages:[[2026,['Today','Heute'],['Walls and towers of three castles on one rock, the roofed lodgings and the visitor building.','Mauern und Türme dreier Burgen auf einem Felsen, die Wohnbauten mit ihrem Dach und das Besucherzentrum.']]],
  story:[['A castle stood on this rock above the river Vienne when Henry II, count of Anjou and king of England, made it the centre of his lands on the continent. He kept part of his treasure here, built a palace on Fort Saint-Georges from about 1160 and died there in 1189.','Auf diesem Felsen über der Vienne stand bereits eine Burg, als Heinrich II., Graf von Anjou und König von England, sie zum Mittelpunkt seiner Länder auf dem Festland machte. Er verwahrte hier einen Teil seines Schatzes, baute ab etwa 1160 auf dem Fort Saint-Georges einen Palast und starb dort 1189.'],
    ['In 1205 King Philip II of France took Chinon after a long siege, mended the walls and built the round Coudray Tower. In 1308 it held the leaders of the Templars.','1205 eroberte König Philipp II. von Frankreich Chinon nach langer Belagerung, erneuerte die Mauern und baute den runden Coudray-Turm. 1308 saßen dort die Anführer der Templer gefangen.'],
    ['Charles VII held court here while the English ruled in Paris. In early 1429 Joan of Arc came to Chinon and won him over to her plan to fight on. Later the castle was left to decay. Between 2000 and 2010 it was thoroughly repaired, and the lodgings got their roofs back.','Karl VII. hielt hier Hof, als in Paris die Engländer herrschten. Anfang 1429 kam Jeanne d’Arc nach Chinon und gewann ihn für ihren Plan, weiterzukämpfen. Später verfiel die Burg. Zwischen 2000 und 2010 wurde sie gründlich instand gesetzt, und die Wohnbauten bekamen ihre Dächer zurück.']],
  about:['The ground, the town below and the place, width and height of the walls and towers come from the laser survey of the French mapping agency. Windows, chimneys, gables and the broken masonry are drawn by hand after photographs, to about half a metre. The laser hardly sees dark slate, so the roof of the western lodging is read from photographs. Estimated are the backs of the northern towers, parts of the river side and the exact shape of the ruins, which are simplified. The timber crane at the Coudray is left out, and the inside is not shown.','Gelände, die Stadt unterhalb sowie Ort, Breite und Höhe der Mauern und Türme stammen aus der Laservermessung des französischen Kartenamts. Fenster, Schornsteine, Giebel und das zerbrochene Mauerwerk sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Dunklen Schiefer erfasst der Laser kaum, deshalb ist das Dach des westlichen Wohnbaus aus Fotografien abgelesen. Geschätzt sind die Rückseiten der nördlichen Türme, Teile der Flussseite und die genaue Form der Ruinen, die vereinfacht sind. Der hölzerne Kran am Coudray fehlt, und das Innere ist nicht gezeigt.'],
  bare:BARE,more,
  sources:[['Forteresse royale de Chinon: guidebook (PDF)','https://forteressechinon.fr/sites/forteressechinon/files/2026-08/guidebook_1.pdf'],['Forteresse royale de Chinon: brochure 2026 (PDF)','https://forteressechinon.fr/sites/forteressechinon/files/2026-03/professional_brochure_fortress_chinon_2026.pdf'],['Ministère de la Culture: Forteresse royale de Chinon (French)','https://www.culture.gouv.fr/regions/drac-centre-val-de-loire/actualites-regionales-centre-val-de-loire/actualites-a-la-une/Mention-speciale-pour-la-forteresse-royale-de-Chinon-37']]
})
