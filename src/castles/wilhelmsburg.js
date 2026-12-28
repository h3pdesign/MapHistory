import {inValley} from './valley.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {props} from './props.js'
import {arc,area,ASHLAR,DARK,EARTH,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WATER,WOOD,within} from './kit.js'
import town from './towns/wilhelmsburg.js'

// Schloss Wilhelmsburg. Outlines after the land register of Thuringia, the court after an aerial picture and the plan of 1913, windows
// measured in straight photographs of each front. The palace has axes of its own: u to the right, v towards the garden, seen from above
// with the garden below; the origin lies in the southern half of the court. Level 0 is the court, 320 m above the sea.
const C=.94483,S=-.32755,L=(u,v)=>[u*C-v*S,u*S+v*C],own=(x,z)=>[x*C+z*S,z*C-x*S],at=(u,v,y)=>{const [x,z]=L(u,v);return [x,y,z]},TURN=-19.12
const WHITE='#f0ebe2',RED='#a34f46',STONES='#b4605a',SAND='#c39a82',CREAM='#e6d3a4',TILE='#945443',GREY='#474c55',GOLD='#c99a3c',SHUTTER='#8f9a86',WALL='#b5a08e',COPE='#a08f80',GRASS='#6b8a3c',HEDGE='#48682e',GRAVEL='#d2b9a2'
const W0=-22.85,E0=27.55,N0=-37.5,S0=23.3,S1=24.1,JOG=-2.9,CW=-14,CE=13.65,CN=-23,CS=8.3,MID=-7.4,EAVE=10.7,RIDGE=18,RW=-18.4,RE=20.6,RN=-30.2,RS=15.9
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const gap=(ring,u,v)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [a,b]=ring[i],[c,e]=ring[(i+1)%ring.length],p=c-a,q=e-b,t=Math.max(0,Math.min(1,((u-a)*p+(v-b)*q)/(p*p+q*q||1)));d=Math.min(d,Math.hypot(a+p*t-u,b+q*t-v))}return d}

/* ---- The ground: the level hill, the lane behind it, the terraces, the cellar with its roof terrace, the road up from the town ---- */
const HILL=[[47.3,-49.5],[-24.5,-49.5],[-25,-44],[-57,-36],[-91,-26.5],[-95.5,-2],[-90,5],[-83,9],[-70,13.6],[-46,17.2],[-43,24],[-41.5,29],[-31,31],[-30,36],[47.3,36]]
const LANE=[[47.3,-60],[60,-60],[61,37],[47.3,37]],TERRACE=[[-75,42],[-59,28.3],[-41.5,29.3],[-31.2,31.3],[-28.8,50.4]],YARD=[[-90,50],[-31,52],[-36,100],[-60,96]]
const POND=[[0,101],[-13,99],[-17,100],[-20,107],[-20,110],[-18,113],[-7,120],[10,130],[30,141],[35,142],[43,139],[47,132],[47,126],[46,118],[44,113],[41,109],[30,106],[15,104]]
/** The way up from the town: [u, v, height]. */
const ROAD=[[-116,-10,-14],[-112,-6,-13.4],[-98,5,-10.4],[-84,16,-7.2],[-66,22.6,-4.4],[-49,26,-1.9],[-44,24.5,-.9]]
const hill=u=>Math.min(0,(u+27)*.035),roof=(u,v)=>-2.1-(v-28)*.1+(u+30)*.012
/** The bank and the walls of the garden, each a little farther south in the east. */
const bank=u=>50.5+(u+25)*.07,line=[u=>54.5+(u+25)*.07,u=>65+(u+25)*.075,u=>78+(u+25)*.085,u=>90+(u+25)*.115]
/** Strips of the garden from wall to wall: [from, to, height above, height below]. */
const STRIPS=[[()=>36.2,bank,-2.4,-2.9],[bank,line[0],-2.9,-5.6],[line[0],line[1],-6.6,-7],[line[1],line[2],-9.7,-10.3],[line[2],line[3],-12.8,-14.8],[line[3],u=>line[3](u)+6,-15.9,-16.4]]
const garden=(u,v)=>{if(v<36.2)return 0;for(const [a,b,h,l] of STRIPS)if(v<b(u))return mix(h,l,(v-a(u))/(b(u)-a(u)));return -16.6}
/** The great stair beside the garden: [v, height] from landing to landing. */
const STAIR=[[38.5,-.3],[43.5,-2.6],[50.5,-2.7],[58.5,-6.7],[66,-6.9],[72.5,-10],[80.5,-10.2],[88,-13.1],[94.5,-13.4],[101,-16.4],[112,-16.9]]
const stair=v=>{for(let i=1;i<STAIR.length;i++)if(v<=STAIR[i][0]){const [a,b]=[STAIR[i-1],STAIR[i]];return mix(a[1],b[1],Math.max(0,(v-a[0])/(b[0]-a[0])))}return -16.9}
const road=(u,v)=>{let d=1e9,y=0;for(let i=1;i<ROAD.length;i++){const [a,b,h]=ROAD[i-1],[c,e,l]=ROAD[i],p=c-a,q=e-b,t=Math.max(0,Math.min(1,((u-a)*p+(v-b)*q)/(p*p+q*q))),s=Math.hypot(a+p*t-u,b+q*t-v);if(s<d){d=s;y=mix(h,l,t)}}return [d,y]}
function land(x,z,nat){
  const [u,v]=own(x,z);if(u<-160||u>140||v<-120||v>190)return nat
  const d=gap(HILL,u,v)
  if(within(HILL,u,v))return u>40&&v<34?-.65:hill(u)-.25-Math.max(0,4-d)*.75
  if(within(LANE,u,v))return -.65
  if(within(POND,u,v))return -18.6-Math.min(1.5,gap(POND,u,v)*.3)
  if(u>-31.5&&u<49&&v>30&&v<line[3](u)+7)return Math.min(u<-27?-12.6-(v-50)*.09:0,...[-3.2,-1.6,0,1.6,3.2].map(o=>garden(u,Math.max(36.4,v+o))))-.4
  if(within(TERRACE,u,v))return -13
  if(u>=49&&u<56&&v>=36&&v<112)return stair(v)-.7
  let y=nat
  // The slopes fall away below the walls and meet the lie of the land farther out.
  const low=v<-30?hill(u)-3:Math.min(hill(u)-4.5,-5.5);if(u<47)y=mix(Math.min(y,low),y,soft(d,2,16))
  if(u>=56&&v>=30)y=mix(stair(v)-.4,y,soft(u,58,80));else if(u>=47)y=mix(-.6,y,soft(gap(LANE,u,v),1,18))
  if(u<-31&&u>-100&&v>40&&v<110)y=mix(Math.min(y,-12.6-(v-50)*.09),y,within(YARD,u,v)?0:soft(gap(YARD,u,v),0,12))
  const [r,q]=road(u,v);if(r<10)y=mix(q-.1,y,soft(r,3.4,10))
  const p=gap(POND,u,v);if(p<12)y=mix(-16.9,y,soft(p,3,12))
  return y
}
/** Where the town leaves the ground to this file: the castle hill, the road and the town church. */
const KEEP=[[-98,-30],[-57,-41],[-27,-53],[36,-53],[36,-47.5],[62,-47.5],[62,44],[56,106],[52,146],[34,146],[-24,118],[-37,101],[-44,97],[-78,88],[-92,62],[-87,21],[-98,6]],CHURCH=[[-414,8],[-354,24],[-354,50],[-382,51],[-414,42]]
const clear=(x,z)=>{const [u,v]=own(x,z);return within(KEEP,u,v)||within(CHURCH,u,v)||road(u,v)[0]<5}

function build(k,ground){
  const m=carpenter(k,{stone:SAND,trim:RED,roof:TILE,bar:CREAM}),{loose,block,arch,cupola,balustrade,figure}=m,p=props(k,ground),{roll}=k
  const {u:use,item,sides,wall,roof:cover,some,vane}=scrollwork(k,m,ground,{wall:WHITE,trim:RED,tile:TILE,slate:GREY,roofs:{edge:'#2f3238',metal:GOLD}})
  const cc=r=>area(r)>0?[...r].reverse():r,slab=(a,b,c,d)=>cc([[a,c],[b,c],[b,d],[a,d]].map(q=>L(...q))),solid=(r,y0,y1,o)=>k.solid(cc(r.map(([a,b])=>L(a,b))),y0,y1,o)
  /** A face of the palace looking n, s, e or w, from a to b on its own axis, at c on the other; of: the place of an own coordinate on it. */
  const W=(d,a,b,c)=>{const f=d==='n'?F(L(b,c),L(a,c)):d==='s'?F(L(a,c),L(b,c)):d==='e'?F(L(c,b),L(c,a)):F(L(c,a),L(c,b));f.of=q=>d==='n'||d==='e'?b-q:q-a;return f}
  /** Turns a sloping face so that it looks up. */
  const up=r=>{const [a,b,c]=r,n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);return n>0?r:[...r].reverse()}
  /** Level or sloping ground cover: a ring of own places at the height h or at the heights of h. */
  const sheet=(r,h,ink,kind=PLAIN,lift=0)=>loose(ink,kind,()=>k.polygon(cc(r).map(([a,b])=>at(a,b,(typeof h==='function'?h(a,b):h)+lift))))
  const chip=(f,a,b,y0,y1,o=.05)=>k.quad(spot(f,a,o,y0),spot(f,b,o,y0),spot(f,b,o,y1),spot(f,a,o,y1))
  /** Red corner stones, long and short by turns. */
  const quoins=(f,y0,y1,ends=[0,1],[long,short]=[.95,.6],s=.5)=>loose(STONES,PLASTER,()=>{for(const e of ends)for(let y=y0,i=e;y<y1-.15;y+=s,i++){const w=i%2?long:short,h=Math.min(y+s-.03,y1);e?chip(f,f.long-w,f.long+.02,y,h):chip(f,-.02,w,y,h)}})
  /** A window of n lights: red frame of stone, cream wooden sashes with small panes, shutters where shut. y and h: sill and height of the opening. */
  const win=(f,c,y,{n=2,w=.78,h=1.86,rows=6,shut=false,rim=.3,gap:g=.36}={})=>{
    const all=n*w+(n-1)*g
    loose(CREAM,PLAIN,()=>{for(let i=0;i<n;i++){const a=c-all/2+i*(w+g);for(const s of [a,a+w-.07])block(f,s,s+.07,y,y+h,-.12,-.24);for(const [e,t,o] of [[h*.55,.08,-.1],[h-.07,.07,-.12],[0,.08,-.12]])block(f,a,a+w,y+e,y+e+t,o,-.24)}})
    if(shut)for(const s of [-1,1]){const q=c+s*(all/2+rim+.42);loose(SHUTTER,WOOD,()=>block(f,q-.4,q+.4,y-.08,y+h+.08,.09,.01));loose('#737e6c',PLAIN,()=>{for(let i=0;i<7;i++)if(i!==3)chip(f,q-.31,q+.31,y+.12+i*h/7,y+.24+i*h/7,.1)})}
    return some(f,[[c,y,w,h,n]],{bars:[2,rows,CREAM],ink:RED,frame:rim,gap:g})
  }
  // The rows of windows: the tall ones of the main storey, the low ones below it, those of the halls on the ground floor.
  const UP=7.5,LOW={h:1.2,rows:4},HALL={h:1.95},pick=(f,list,y,o)=>list.flatMap(q=>win(f,f.of(q),y,o))
  const cornice=(f,ink=SAND)=>{loose(ink,PLAIN,()=>{block(f,-.04,f.long+.04,EAVE-.55,EAVE-.3,.1);block(f,-.1,f.long+.1,EAVE-.3,EAVE-.08,.24)});loose('#3a3432',IRON,()=>block(f,-.35,f.long+.35,EAVE-.1,EAVE+.02,.52,.36))}
  const pipe=(f,c,y1=EAVE-.2)=>loose('#4b4543',IRON,()=>{const [x,z]=f.at(c,.14);k.cone(x,z,.07,.07,-.4,y1,6)})
  /** The way through a wing: walls, vault and paving between two arches. */
  const way=(u0,u1,w,h)=>use({ink:'#d9cfc2',kind:PLASTER},()=>{for(const s of [-1,1])k.solid(slab(u0,u1,...[MID+s*w/2,MID+s*(w/2+.3)].sort((a,b)=>a-b)),-.3,h+.2);k.solid(slab(u0,u1,MID-w/2,MID+w/2),h,h+.2)})
  const gateway=(f,w,h)=>[[f.at(f.of(MID)),0,'round',w,h,.7,'open']]

  item(['West wing','Westflügel'],['The narrow entrance wing with the rooms of the landgrave. In the corner next to the tower lies the palace church.','Der schmale Eingangsflügel mit den Räumen des Landgrafen. In der Ecke am Turm liegt die Schlosskirche.'],west)
  item(['North wing','Nordflügel'],['On the ground floor lies the great Court Room with its row of columns, where the household ate.','Im Erdgeschoss liegt die große Hofstube mit ihrer Säulenreihe, in der das Gesinde aß.'],north)
  item(['East wing','Ostflügel'],['Behind the upper windows lies the Giants’ Hall, the great banqueting hall of the palace, above the kitchens and the rear gateway.','Hinter den oberen Fenstern liegt der Riesensaal, der große Festsaal des Schlosses, über den Küchen und der hinteren Torfahrt.'],east)
  item(['South wing','Südflügel'],['The building of this wing began on 25 February 1586, when the others already had their roof. It looks over the terraced garden.','Der Bau dieses Flügels begann am 25. Februar 1586, als die übrigen schon unter Dach waren. Er blickt über den Terrassengarten.'],south)
  item(['Roof','Dach'],['Until about 1820 the roof had many more dormers: a whole storey of rooms lay behind them.','Bis etwa 1820 trug das Dach viel mehr Zwerchhäuser: Hinter ihnen lag ein ganzes Geschoss mit Zimmern.'],roofs)
  item(['Stair towers','Treppentürme'],['In each corner of the court an eight-sided tower with a spiral stair joins two wings.','In jeder Ecke des Hofs verbindet ein achteckiger Turm mit Wendeltreppe zwei Flügel.'],stairs)
  item(['Church tower','Schlosskirchenturm'],['The tower stands before the west front. The palace church behind it was consecrated on 23 May 1590; altar, pulpit and organ stand above each other in one line.','Der Turm steht vor der Westfront. Die Schlosskirche dahinter wurde am 23. Mai 1590 geweiht; Altar, Kanzel und Orgel stehen in einer Achse übereinander.'],belfry)

  function west(){
    const O=W('w',N0,S1,W0),I=W('e',CN,CS,CW),end=[-33.7,-28,-25.3],mid=[-19.1,-12.6,-2.2,1.7,6.2],yard=[6.1,2,-2.55,-13.25,-19.1]
    wall(O,EAVE,[...pick(O,[...end,...mid],UP),...pick(O,[MID],UP,{n:3}),...pick(O,end,1.75,HALL),...pick(O,[-19.1],4.75,LOW),...pick(O,mid.slice(1),4.75,{...LOW,shut:true}),...pick(O,mid,2,LOW),...[8.3,5.2,2.2].flatMap(y=>pick(O,[11.3,21.9],y,{h:1.45,rows:4})),...gateway(O,2.8,3.4)])
    wall(I,EAVE,[...pick(I,yard,UP),...pick(I,[MID],UP,{n:3}),...pick(I,yard,4.7,LOW),...pick(I,yard,1.95,LOW),...gateway(I,3.1,3.4)])
    way(W0+.5,CW-.5,3.1,3.45);cornice(O,RED);cornice(I);quoins(O,-1,EAVE-.6);pipe(O,O.of(-22.7));pipe(O,O.of(8.7))
    loose('#8e7f72',RUBBLE,()=>{chip(I,0,I.of(-4.4),0,.75,.06);chip(I,I.of(-10.4),I.long,0,.75,.06)})
    portal(O,O.of(MID),{w:2.8,h:3.4,half:2.5,top:4.55,peak:5.5});crest(O,O.of(MID),5.5,1.2)
    // The gate to the court: columns on pedestals, a tablet, and the arms in an oval between scrolls and figures.
    const c=I.of(MID);loose(SAND,ASHLAR,()=>{for(const s of [-1,1]){const q=c+s*2.2;block(I,q-.45,q+.45,0,1.3,.85);block(I,q-.55,q+.55,1.3,1.5,.95);block(I,q-.6,q+.5,1.5,3.85,.28);block(I,q-.5,q+.5,3.85,4.15,.95);block(I,q-.65,q+.65,4.15,4.7,.95)}arch(I,c,0,1.85,1.55,.42,.32,14);block(I,c-2.7,c+2.7,4.1,4.35,.35);block(I,c-1.5,c+1.5,4.35,4.75,.35)})
    loose(SAND,PLAIN,()=>{for(const s of [-1,1]){const [x,z]=I.at(c+s*2.2,.5);k.cone(x,z,.27,.27,1.5,2.4,10);k.cone(x,z,.26,.2,2.4,3.65,10);k.cone(x,z,.22,.36,3.65,3.85,10)}block(I,c-2.85,c+2.85,4.7,4.92,1.05);block(I,c-.8,c+.8,3.8,5.5,.4);block(I,c-1.05,c+1.05,5.5,5.68,.5);for(const s of [-1,1]){block(I,c+s*1.15-.22,c+s*1.15+.22,4.92,6.6,.45);block(I,c+s*1.15-.32,c+s*1.15+.32,6.6,6.8,.55);k.beam(spot(I,c+s*1.4,.3,6.4),spot(I,c+s*2.2,.3,5.1),.5,.35)}arch(I,c,5.68,6.35,.78,.24,.5,12)})
    loose('#b38a73',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>spot(I,c+Math.cos(i*.3927)*.62,.3,6.35+Math.sin(i*.3927)*.78))));crest(I,c,5.85,.5,.35)
    for(const s of [-1,1]){const [x,z]=I.at(c+s*2.05,.45);figure(x,4.92,z,1.35,{ink:'#b89079',turn:90+TURN,arm:true,n:7});loose(SAND,PLAIN,()=>arch(I,c+s*1.65,5.35,5.35,.3,.14,.4,8,0,360))}
  }
  /** Pillars, arch and gable of the outer gates. */
  function portal(f,c,{w,h,half,top,peak}){
    loose(SAND,ASHLAR,()=>{arch(f,c,0,h-w/2,w/2,.38,.16,14);for(const s of [-1,1]){const q=c+s*(half-.4);block(f,q-.32,q+.32,0,top-.4,.3);block(f,q-.42,q+.42,0,.7,.42);block(f,q-.42,q+.42,h-w/2,h-w/2+.25,.42);block(f,q-.42,q+.42,top-.65,top-.4,.42)}block(f,c-half,c+half,top-.4,top-.12,.3)})
    loose(SAND,PLAIN,()=>{block(f,c-half-.2,c+half+.2,top-.12,top+.1,.55);k.polygon([[-half,top],[half,top],[0,peak]].map(([a,y])=>spot(f,c+a,.2,y)));for(const s of [-1,1])k.beam(spot(f,c+s*(half+.25),.3,top+.12),spot(f,c,.3,peak+.12),.6,.24);chip(f,c-1.1,c+1.1,top+.15,top+.45,.22)})
  }
  /** Carved arms: a shield with a helmet and leaves around it. */
  function crest(f,c,y,r=1,o=.2){loose('#b38a73',PLAIN,()=>{k.polygon([[0,0],[.3,.25],[.32,.75],[-.32,.75],[-.3,.25]].map(([a,b])=>spot(f,c+a*r,o+.12,y+b*r)));block(f,c-.2*r,c+.2*r,y+.75*r,y+1.05*r,o+.14);for(const s of [-1,1])for(const [a,b,d] of [[.5,.35,.17],[.62,.7,.15],[.42,1,.14],[.85,.2,.12]])arch(f,c+s*a*r,y+b*r,y+b*r,d*r,.1*r,o+.06,6,0,360)})}
  /** A door under a round arch between pillars with a small gable. */
  function door(f,c,{half=1.15,top=3.2,peak=1.1}={}){
    loose('#4a3428',WOOD,()=>chip(f,c-.75,c+.75,.2,2.5,.03))
    loose(SAND,ASHLAR,()=>{arch(f,c,.2,1.75,.75,.28,.14,10);for(const s of [-1,1]){const q=c+s*(half-.02);block(f,q-.2,q+.2,.1,top-.35,.22);block(f,q-.28,q+.28,.1,.7,.3);block(f,q-.27,q+.27,top-.6,top-.35,.3)}block(f,c-half-.25,c+half+.25,top-.35,top-.08,.24)})
    loose(SAND,PLAIN,()=>{block(f,c-half-.35,c+half+.35,top-.08,top+.08,.4);block(f,c-.5,c+.5,top+.08,top+peak,.16);block(f,c-.62,c+.62,top+peak,top+peak+.12,.26);arch(f,c,top+peak+.1,top+peak+.1,.42,.14,.2,8);for(const s of [-1,1])k.beam(spot(f,c+s*.6,.12,top+peak-.1),spot(f,c+s*1.15,.12,top+.15),.24,.2)})
    crest(f,c,top+.15,.75,.12)
  }

  function north(){
    const O=W('n',W0,E0,N0),I=W('s',CW,CE,CN),q=[23.2,17.6,11.6,5,-1.2,-6.5,-12.5,-18.6]
    wall(O,EAVE,[...pick(O,q,UP),...pick(O,q,1.75,HALL)]);wall(I,EAVE,[...pick(I,[10.4,4.8,-1.2,-6.6,-10.9],UP,{shut:true}),...pick(I,[10.6,-1.1,-6.2,-10.6],1.9,HALL)]);cornice(O);cornice(I);quoins(O,-1,EAVE-.6)
    closet('n',-10.6,-8.1,1.3);closet('n',12.8,15.4,1.3);door(I,I.of(5.2))
  }
  /** The narrow shafts of the privies on the outer walls, deep metres before them. */
  function closet(d,a,b,deep){
    const y1=EAVE-.35,q=(o,s,y)=>d==='n'?at(s,N0-o,y):at(E0+o,s,y),f=d==='n'?W('n',a,b,N0-deep):W('e',a,b,E0+deep);use({ink:WHITE,kind:PLASTER},()=>k.solid(d==='n'?slab(a,b,N0-deep,N0+.1):slab(E0-.1,E0+deep,a,b),-1.4,y1));loose('#4a3f3a',DARK,()=>{for(const y of [3.2,5.8,8.6])chip(f,f.long/2-.14,f.long/2+.14,y,y+.42,.02)})
    cover([up([q(deep+.25,a-.2,y1),q(deep+.25,b+.2,y1),q(-.1,b+.2,EAVE+.62),q(-.1,a-.2,EAVE+.62)])])
  }
  function east(){
    const O=W('e',N0,S0,E0),I=W('w',CN,CS,CE),g=O.of(-.4),c=I.of(MID)
    wall(O,EAVE,[...pick(O,[-33.3,-27.4,-20.9,-14.2,MID,-.4,5.8,12.3,18.9],UP),...pick(O,[-14.2,-.4,18.9],4.75,LOW),...pick(O,[-14.2,18.9],2,LOW),...pick(O,[-33.3,-27.4,-20.9,5.8,12.3],1.75,HALL),...gateway(O,3,3.7)])
    wall(I,EAVE,[...pick(I,[-20.2,-14.4,MID,.2,6],UP,{shut:true}),...pick(I,[-14.4,.2],4.75,{...LOW,shut:true}),...pick(I,[-19.6,-14.4,.2,5.3],1.5,{h:1.5,rows:4}),...gateway(I,3.5,3.6)])
    way(CE+.5,E0-.5,3.6,3.75);cornice(O);cornice(I);quoins(O,-1,EAVE-.6);closet('e',-18.7,-16.1,1.05);closet('e',8.6,10.1,.65);pipe(O,O.of(-11));pipe(I,I.of(-17.2))
    // The wooden gate beside the way through.
    loose(RED,PLAIN,()=>{block(O,g-1.75,g+1.75,2.75,3.05,.07);for(const s of [-1,1])block(O,g+s*1.6-.15,g+s*1.6+.15,0,2.75,.07)});loose('#c2a86a',WOOD,()=>{for(let i=0;i<7;i++)chip(O,g-1.43+i*.41,g-1.05+i*.41,0,2.75,.04)})
    portal(O,O.of(MID),{w:3,h:3.7,half:2.5,top:4.85,peak:6.05});crest(O,O.of(MID),6.1,.9)
    loose(SAND,ASHLAR,()=>{arch(I,c,0,1.85,1.75,.4,.24,14);for(const s of [-1,1]){const q=c+s*2.45;block(I,q-.35,q+.35,0,4.1,.35);block(I,q-.45,q+.45,0,1,.5);block(I,q-.45,q+.45,3.7,4.1,.5)}block(I,c-2.9,c+2.9,4.1,4.4,.4)});loose(SAND,PLAIN,()=>{block(I,c-3.15,c+3.15,4.4,4.62,.6);block(I,c-1,c+1,4.62,6.5,.26);block(I,c-1.15,c+1.15,6.5,6.68,.4);for(const s of [-1,1]){block(I,c+s*.95-.14,c+s*.95+.14,4.62,6.5,.36);k.beam(spot(I,c+s*1.1,.15,5.6),spot(I,c+s*1.7,.15,4.75),.25,.25)}});crest(I,c,4.85,1.15,.28)
    loose('#8e7f72',RUBBLE,()=>{chip(O,0,O.of(1.5),-.4,.35,.06);chip(O,O.of(-10),O.long,-.4,.35,.06)})
  }
  function south(){
    const A=W('s',W0,JOG,S1),B=W('s',JOG,E0,S0),I=W('n',CW,CE,CS),q=[9.6,5.4,-1.7,-6.3,-10]
    wall(A,EAVE,[8,4.7,1.5].flatMap(y=>pick(A,[-19.7,-15.6,-11.2,-6.8],y,{h:1.6,rows:5})));wall(B,EAVE,[...pick(B,[-.2,5.9,12.1,18.2,23],UP),...pick(B,[18.2,23],4.5,{h:1.4,rows:4}),...pick(B,[-.2,5.9,12.1],1.3,HALL),...pick(B,[18.2,23],1.3,{h:1.3,rows:4}),...pick(B,[8.9],2.4,{n:1,w:.95,h:1.9})]);wall(W('e',S0,S1,JOG),EAVE)
    // Two empty stone frames beside the corner.
    loose(RED,PLAIN,()=>{const c=A.of(-4.4);for(const y of [8.6,5]){block(A,c-.42,c+.42,y+.95,y+1.12,.06);block(A,c-.42,c+.42,y-.17,y,.06);for(const s of [-1,1])block(A,c+s*.35-.07,c+s*.35+.07,y,y+.95,.06)}})
    wall(I,EAVE,[...pick(I,q,UP),...pick(I,q,4.6,{h:1.5,rows:5}),...pick(I,[5.4,-1.7,-6.3],1.7,{h:1.4,rows:4})]);cornice(A);cornice(B);cornice(I);quoins(A,-1,EAVE-.6);quoins(B,-1,EAVE-.6,[1]);pipe(A,A.of(-13.3));pipe(B,B.of(15.1));pipe(B,.35)
    // The church door beside the west tower, with ivy next to it, and the rich door by the east tower.
    door(I,I.of(-10.1));door(I,I.of(9.7),{peak:1.4});loose('#3f5c2a',LEAVES,()=>{const c=I.of(-7.9);for(let i=0;i<80;i++){const [x,z]=I.at(c+(roll()-.5)*2.6,.1+roll()*.5),y=roll()**.8*5;k.cone(x,z,.42,.12,y-.1,y+.45,5)}})
  }

  function roofs(){
    const o=.5,w=[RW,RN],e=[RE,RN],se=[RE,RS],sw=[RW,RS],hi=([a,b])=>at(a,b,RIDGE),lo=(a,b)=>at(a,b,EAVE),r=(...q)=>up(q)
    cover([r(lo(W0-o,N0-o),lo(W0-o,S1+o),hi(sw),hi(w)),r(lo(W0-o,N0-o),lo(E0+o,N0-o),hi(e),hi(w)),r(lo(E0+o,N0-o),lo(E0+o,S0+o),hi(se),hi(e)),
      r(lo(W0-o,S1+o),lo(JOG,S1+o),hi([JOG,RS]),hi(sw)),r(lo(JOG,S0+o),lo(E0+o,S0+o),hi(se),hi([JOG,RS])),
      r(lo(CW+o,CN+o),lo(CW+o,CS-o),hi(sw),hi(w)),r(lo(CW+o,CN+o),lo(CE-o,CN+o),hi(e),hi(w)),r(lo(CE-o,CN+o),lo(CE-o,CS-o),hi(se),hi(e)),r(lo(CW+o,CS-o),lo(CE-o,CS-o),hi(se),hi(sw))])
    // Tiles on the ridges and on the four hips.
    loose('#bb6343',TILES,()=>{for(const [a,b] of [[w,e],[e,se],[se,sw],[sw,w]])k.beam(at(...a,RIDGE+.02),at(...b,RIDGE+.02),.34,.2);for(const [a,b,c] of [[W0-o,N0-o,w],[E0+o,N0-o,e],[E0+o,S0+o,se],[W0-o,S1+o,sw]])k.beam(at(a,b,EAVE+.05),at(...c,RIDGE+.03),.3,.18)})
    const O=W('w',N0,S1,W0),I=W('e',CN,CS,CW),A=W('e',N0,S0,E0),J=W('w',CN,CS,CE),G=W('n',W0,E0,N0),D=W('s',CW,CE,CN),B=W('s',W0,E0,S0),H=W('n',CW,CE,CS),n=-.3
    for(const [f,c,run,half] of [[O,MID,RW-W0,4.05],[I,MID,CW-RW,4.25],[A,MID,E0-RE,3.75],[J,MID,RE-CE,3.75],[G,n,RN-N0,3.9],[D,n,CN-RN,3.9],[B,n,S0-RS,3.9],[H,n,RS-CS,3.9]])dormer(f,f.of(c),half,run)
    // Small hatches with dark covers, and the chimneys.
    const hatch=(f,run,list)=>{for(const [c,h] of list){const t=(h-EAVE)/(RIDGE-EAVE),s=.77/(RIDGE-EAVE),q=(a,i)=>spot(f,f.of(c)+a,.5-(run+.5)*i,mix(EAVE,RIDGE,i)+.14);loose('#2e3136',GLASS,()=>k.quad(q(-.4,t),q(.4,t),q(.4,t+s),q(-.4,t+s)));loose('#4a4644',PLAIN,()=>{for(const a of [-.44,.44])k.beam(q(a,t),q(a,t+s),.1,.16);k.beam(q(-.44,t+s),q(.44,t+s),.1,.16)})}}
    hatch(O,RW-W0,[[-30,12.4],[-27,15.6],[-20,12.4],[-14.6,15.6],[-13.6,12.4],[0,12.4],[3,15.4],[6.6,12.4]]);hatch(I,CW-RW,[[-1.6,11.9],[-13.4,11.9]]);hatch(A,E0-RE,[[-13.6,12.6],[-20,13.6],[-28,12.6],[4,12.6],[12,14]])
    hatch(B,S0-RS,[[7,12.8],[11,13],[16,12.6],[21,13],[10,15.8],[-12,12.8]]);hatch(D,CN-RN,[[-8,13],[8,13]]);hatch(G,RN-N0,[[-15,13],[8,13],[18,14]])
    for(const [a,b] of [[-18,-17.4],[-18.1,2.5],[14,-29.7],[21,-17.8],[-13.5,-30.6]]){use({ink:'#e2dbd0',kind:PLASTER,loose:'roof'},()=>k.solid(slab(a-.42,a+.42,b-.35,b+.35),16.4,18.9));loose('#a5573f',TILES,()=>k.solid(slab(a-.55,a+.55,b-.48,b+.48),18.9,19.1))}
  }
  /** A house of its own across the eaves: three windows, a flat cornice and a gable with a green shutter. run: metres from the wall to the ridge. */
  function dormer(f,c,half,run){
    const top=14.1,peak=17.75,back=h=>-run*(h-EAVE)/(RIDGE-EAVE),q=(a,o,y)=>spot(f,c+a,o,y)
    use({ink:WHITE,kind:PLASTER},()=>front(k,f,[[c-half,EAVE-.1],[c+half,EAVE-.1],[c+half,top],[c,peak-.25],[c-half,top]],win(f,c,11.85,{n:3,h:1.5,rows:5}),.02))
    use({ink:WHITE,kind:PLASTER,loose:'roof'},()=>{for(const s of [-1,1]){const r=[q(s*half,.02,EAVE),q(s*half,back(top)-.2,top),q(s*half,.02,top)];k.polygon(s>0?r:r.reverse())}})
    loose(RED,PLAIN,()=>{block(f,c-half-.12,c+half+.12,top-.42,top-.2,.12);block(f,c-half-.3,c+half+.3,top-.2,top+.02,.3);for(const s of [-1,1])k.beam(q(s*(half+.42),.28,top-.02),q(0,.28,peak-.02),.14,.26)});quoins(f.part(c-half,c+half),EAVE+.15,top-.45,[0,1],[.6,.38],.4)
    loose('#6f7d70',IRON,()=>block(f,c-half,c+half,EAVE-.05,EAVE+.12,.35))
    loose('#3f6a50',WOOD,()=>chip(f,c-.36,c+.36,14.85,16,.06));loose(SAND,PLAIN,()=>{for(const s of [-1,1])chip(f,c+s*.44-.08,c+s*.44+.08,14.75,16.1,.05);chip(f,c-.52,c+.52,14.63,14.77,.07)})
    cover([-1,1].map(s=>up([q(s*(half+.5),.4,top-.05),q(0,.4,peak),q(0,back(peak),peak),q(s*(half+.5),back(top-.05),top-.05)])));loose('#bb6343',TILES,()=>k.beam(q(0,.42,peak+.02),q(0,back(peak),peak+.02),.3,.18))
  }

  function stairs(){
    for(const [a,b,s,t] of [[CW,CN,1,1],[CE,CN,-1,1],[CE,CS,-1,-1],[CW,CS,1,-1]]){
      const oct=r=>cc(Array.from({length:8},(_,i)=>{const g=(22.5+i*45)*Math.PI/180;return L(a+Math.sin(g)*r,b-Math.cos(g)*r)})),[x,z]=L(a,b),all=sides(oct(2.54)),mid=f=>own(...f.at(f.long/2))
      const inner=f=>{const [u,v]=mid(f);return u>CW+.2&&u<CE-.2&&v>CN+.2&&v<CS-.2},main=all.find(f=>{const [u,v]=mid(f);return (u-a)*s>1.4&&(v-b)*t>1.4}),c=main.long/2,rustic=s===1&&t===1
      const open=[[15.1,1.3],[12.6,1.5],[8.85,1.1],[5.6,1.35]].flatMap(([y,h])=>win(main,c,y,{n:1,w:.62,h,rows:5,rim:.2}));use({ink:WHITE,kind:PLASTER},()=>k.solid(oct(2.54),-.4,17.4,{openings:open}))
      loose(STONES,PLASTER,()=>{for(const f of all)for(const e of [0,1])for(let y=inner(f)?.1:EAVE+.6,i=e;y<16.6;y+=.47,i++){if(y>9.8&&y<10.8)continue;const w=i%2?.52:.3,h=y+.44;e?chip(f,f.long-w,f.long+.02,y,h):chip(f,-.02,w,y,h)}})
      loose(RED,PLAIN,()=>{k.solid(oct(2.66),16.95,17.2);k.solid(oct(2.85),17.2,17.45);k.solid(oct(2.66),EAVE-.5,EAVE-.25)});loose('#5b6067',SLATE,()=>k.solid(oct(2.82),EAVE-.25,EAVE-.08))
      cupola(x,z,[[3,17.4],[2.62,17.78],[1.35,19.3],[.16,20.8]],{n:8,turn:22.5+TURN,ink:GREY});loose('#3b4046',PLAIN,()=>k.cone(x,z,.17,.1,20.7,21.5,8));loose(GOLD,PLAIN,()=>{k.cone(x,z,.08,.3,21.45,21.72,10);k.cone(x,z,.3,.08,21.72,21.98,10)});vane(x,21.95,z,1.5)
      // The door in the foot of the tower, that in the north-west between blocks of stone.
      loose('#40302a',WOOD,()=>chip(main,c-.5,c+.5,.35,2.3,.04));loose(SAND,ASHLAR,()=>{arch(main,c,.35,1.8,.5,.2,.14,9);for(const e of [-1,1]){const q=c+e*.8;if(rustic)for(let i=0;i<6;i++)block(main,q-.18,q+.18,.3+i*.46,.7+i*.46,.2+(i%2)*.05);else{block(main,q-.14,q+.14,.3,3.1,.22);block(main,q-.17,q+.17,.3,.9,.28)}}block(main,c-1,c+1,3.1,3.35,.24)});loose(SAND,PLAIN,()=>{block(main,c-1.1,c+1.1,3.35,3.5,.36);block(main,c-.5,c+.5,3.5,4.6,.14);block(main,c-.6,c+.6,4.6,4.72,.22);arch(main,c,4.7,4.7,.36,.14,.18,8)});crest(main,c,3.55,.72,.1)
      loose('#b7a596',PLAIN,()=>{for(let i=0;i<3;i++)block(main,c-1.25-i*.05,c+1.25+i*.05,-.1,.33-i*.12,.55+i*.36,-.1)})
    }
  }

  function belfry(){
    const U0=-27.3,U1=-21.2,V0=13.2,V1=19.35,cu=(U0+U1)/2,cv=(V0+V1)/2,[x,z]=L(cu,cv),X=W('w',V0,V1,U0),N=W('n',U0,U1,V0),R=W('s',U0,U1,V1),c=X.long/2,big={h:1.6,rows:4,w:.72}
    wall(X,14.8,[...win(X,c,12.5,big),...win(X,c,9.05,{...big,h:1.35}),...win(X,c,5.45,{n:1,h:1.3,rows:4}),...win(X,c,2.95,{n:1,h:1.3,rows:4})]);for(const f of [N,R])wall(f,14.8,[...pick(f,[-25],12.5,big),...pick(f,[-25],8.9,{n:1,w:.7,h:1.6,rows:4})]);wall(W('e',V0,V1,U1),14.8,[],{y0:14})
    for(const f of [X,N,R]){const e=f===X?[0,1]:f===N?[1]:[0];quoins(f,-1,10.9,e,[.95,.6],.52);quoins(f,11.5,14.3,e,[.95,.6],.52);loose(RED,PLAIN,()=>{block(f,-.05,f.long+.05,11,11.2,.1);block(f,-.15,f.long+.15,11.2,11.4,.24);block(f,-.05,f.long+.05,14.35,14.6,.1);block(f,-.2,f.long+.2,14.6,14.82,.3)})}
    // The skirt of slate from the square to the eight-sided storey.
    const q=[[U0-.45,V0-.45],[U1+.45,V0-.45],[U1+.45,V1+.45],[U0-.45,V1+.45]],i=[[-2.1,-2.1],[2.1,-2.1],[2.1,2.1],[-2.1,2.1]].map(([a,b])=>at(cu+a,cv+b,15.75));cover(q.map((e,j)=>up([at(...e,14.83),at(...q[(j+1)%4],14.83),i[(j+1)%4],i[j]])),GREY)
    const oct=r=>cc(arc(x,z,r,22.5+TURN,382.5+TURN,8)),faces=sides(oct(2.3))
    use({ink:'#e9e2d6',kind:PLASTER,loose:'roof'},()=>k.solid(oct(2.3),14.8,18.6,{openings:faces.map(f=>[f.at(f.long/2),16.45,'round',1.02,1.8,.25,'dark'])}))
    loose('#5f7f69',WOOD,()=>{for(const f of faces)for(let y=16.5;y<18;y+=.17){const w=y>17.7?.32:.48;k.quad(spot(f,f.long/2-w,-.05,y),spot(f,f.long/2+w,-.05,y),spot(f,f.long/2+w,-.18,y+.14),spot(f,f.long/2-w,-.18,y+.14))}})
    loose(STONES,PLAIN,()=>{for(const f of faces)arch(f,f.long/2,16.45,17.75,.52,.16,.06,8);k.solid(oct(2.62),16.1,16.32);k.solid(oct(2.62),18.45,18.7);k.solid(oct(2.95),18.7,18.92)})
    loose('#b9a79c',PLAIN,()=>{for(const [a,b] of oct(2.52)){k.cone(a,b,.24,.24,15.3,16.1,6);k.cone(a,b,.19,.16,16.32,18.15,8);k.cone(a,b,.17,.27,18.15,18.45,8)}})
    // Clocks to the west and to the south.
    for(const f of faces){const [a,b]=own(...f.at(f.long/2));if(!(a<cu-1.8||b>cv+1.8))continue;const t=(o,s,r)=>spot(f,f.long/2+Math.sin(s)*r,o,17.45+Math.cos(s)*r);loose('#ece6d8',PLAIN,()=>k.polygon(Array.from({length:16},(_,i)=>t(.09,-i*.3927,.56))));loose('#2c2a2a',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(t(.12,i*.5236,.4),t(.12,i*.5236,.53),.05,.03);k.beam(t(.13,0,0),t(.13,5.3,.36),.05,.03);k.beam(t(.13,0,0),t(.13,.5,.46),.04,.03)})}
    const o={n:8,turn:22.5+TURN,ink:GREY};cupola(x,z,[[3.1,18.9],[2.7,19.1],[2.35,19.7],[2.05,20.4],[1.6,20.9],[1.12,21.15],[1.02,21.8],[1.2,21.95],[1.2,22.05],[.1,22.1]],o)
    loose(GREY,SLATE,()=>{for(const [a,b] of arc(x,z,.92,22.5+TURN,382.5+TURN,8))k.cone(a,b,.13,.13,22,23.35,4)});use({ink:'#24262b',kind:DARK,loose:'roof'},()=>k.cone(x,z,.6,.6,22,23.3,8))
    cupola(x,z,[[1.35,23.25],[1.05,23.5],[.95,23.9],[.6,24.35],[.17,24.8],[.1,25.6]],o);loose(GOLD,PLAIN,()=>{k.cone(x,z,.1,.36,25.5,25.85,10);k.cone(x,z,.36,.1,25.85,26.2,10)});vane(x,26.15,z,2.1)
    // Little spires on four corners of the roof.
    for(let j=0;j<4;j++){const g=(45+j*90+TURN)*Math.PI/180,[a,b]=[x+Math.sin(g)*2.25,z-Math.cos(g)*2.25];use({ink:GREY,kind:SLATE,loose:'roof'},()=>{k.cone(a,b,.42,.42,19.2,20.4,4);k.cone(a,b,.58,.06,20.4,21.7,4)});loose(GOLD,PLAIN,()=>k.cone(a,b,.09,.09,21.65,21.85,6))}
  }

  /* ---- Court, forecourt and walls ---- */
  const cobble='#a59a92',flat=(r,ink,kind,lift)=>sheet(r,a=>hill(a),ink,kind,lift)
  // The hill in two pieces: level under the palace, falling a little to the west.
  flat([[-27,-43.5],...HILL.slice(3,14),[-27,36]],GRAVEL,EARTH,0);flat([HILL[0],HILL[1],HILL[2],[-27,-43.5],[-27,36],HILL[14]],GRAVEL,EARTH,0)
  flat([[W0-.2,MID-1.7],[E0+.2,MID-1.7],[E0+.2,MID+1.7],[W0-.2,MID+1.7]],cobble,PAVING,.05);flat([[-22.9,-10.4],[-22.9,-4.4],[-26.9,-4.2],[-26.9,-10.4]],cobble,PAVING,.06);flat([[-26.9,-10.4],[-26.9,-4.2],[-30,-4],[-35,1],[-39,9],[-41,24],[-43,24],[-46,17.5],[-43,6],[-36,-6]],cobble,PAVING,.06)
  for(const r of [[[-89,-21],[-53.5,-33],[-52.3,-30],[-55.5,12],[-62,12],[-83,5.5],[-91.5,-1]],[[-49,-33.8],[-46.5,-34.5],[-37.5,-6],[-44,6],[-46.5,12],[-53,12]],[[-42,-36],[-30,-38.5],[-28.5,-35],[-28.5,-14],[-31,-11],[-34,-14]],[[33,-28],[41.5,-28],[41.5,-1],[36,-4],[33,-12]],[[39,3],[45,2],[46,24],[41.5,9]]])flat(r,GRASS,LEAVES,.08)
  sheet(LANE,-.4,'#b9aa98',PAVING);sheet([[56,-48],[60,-48],[61,20],[57,20]],-.32,GRASS,LEAVES)
  /** A stone wall along own places: h metres over the ground inside, down to the lower ground outside. */
  const rampart=(pts,h,{t=.9,level=hill,foot}={})=>{for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],c=Math.max(1,Math.round(l/12));for(let j=0;j<c;j++){
    const q=[0,1].map(s=>[mix(a[0],b[0],(j+s)/c),mix(a[1],b[1],(j+s)/c)]),r=e=>[[0,1],[1,1],[1,-1],[0,-1]].map(([i,s])=>[q[i][0]+n[0]*e*s,q[i][1]+n[1]*e*s]),top=(level(...q[0])+level(...q[1]))/2+h,low=foot??Math.min(...q.flatMap(([u,v])=>[-3,3].map(s=>ground(...L(u+n[0]*s,v+n[1]*s)))))-1.6
    use({ink:WALL,kind:RUBBLE,loose:true},()=>solid(r(t/2),low,top,{under:false}));loose(COPE,PLAIN,()=>solid(r(t/2+.1),top,top+.16))}}}
  item(['Ring wall','Ringmauer'],['Walls hold up the castle hill on all sides; those of the terraces alone run for almost half a kilometre and are up to twelve metres high.','Mauern stützen den Schlossberg auf allen Seiten; allein die der Terrassen sind zusammen fast einen halben Kilometer lang und bis zu zwölf Meter hoch.'],()=>{
    rampart([[47.3,-49.5],[-24.5,-49.5],[-25,-44]],1.5);rampart([[-25,-44],[-57,-36],[-91,-26.5],[-95.5,-2],[-90,5],[-83,9],[-70,13.6]],.95);rampart([[45.2,-49],[45.2,-10]],2.5,{t:1.6});rampart([[46.9,0],[47.3,36]],2.2,{t:1.1})
    rampart([[-30,36],[47.3,36]],.95,{t:1.1});rampart([[-41.5,29],[-31,31],[-30,36]],1.1)
    // The arch at the top of the great stair.
    const f=F(L(47.6,37.6),L(62,37.6)),b=F(L(62,36.8),L(47.6,36.8)),r=[[0,-3],[14.4,-3],[14.4,2],[8.5,2.6],[0,3.2]],o=(g,a)=>[[g.at(a),-.3,'round',1.9,2.6,.4,'open']]
    use({ink:WALL,kind:RUBBLE},()=>{front(k,f,r,o(f,4));front(k,b,r.map(([a,y])=>[14.4-a,y]).reverse(),o(b,10.4));solid([[46.6,36.4],[48.2,36.4],[48.2,38.2],[46.6,38.2]],-4,4.9)});loose(COPE,PLAIN,()=>{arch(f,4,-.3,1.35,.95,.4,.1,10);k.beam(spot(f,0,-.4,3.28),spot(f,8.5,-.4,2.68),1,.16);k.beam(spot(f,8.5,-.4,2.68),spot(f,14.4,-.4,2.08),1,.16);solid([[46.4,36.2],[48.4,36.2],[48.4,38.4],[46.4,38.4]],4.9,5.1)})
  })
  item(['Witches’ Tower','Hexenturm'],['A tower in the eastern ring wall, with a round stair turret at its side.','Ein Turm in der östlichen Ringmauer mit rundem Treppentürmchen an der Seite.'],()=>{
    const r=[[44.9,-9.8],[43.6,-9.3],[42.9,-5.5],[43.7,-2.5],[48.7,-2.7],[50.3,-6.7],[48.2,-10.2]],c=[46.4,-6.2],wide=e=>r.map(([a,b])=>{const l=Math.hypot(a-c[0],b-c[1]);return [a+(a-c[0])/l*e,b+(b-c[1])/l*e]}),t=L(45.8,-1.4),ink='#efeae0'
    use({ink:'#d9cbbb',kind:RUBBLE},()=>{solid(wide(.55),-2.5,1.9);k.cone(...t,2.65,2.5,-2.5,1.9,20)});loose('#9c8c7c',PLAIN,()=>{solid(wide(.68),1.9,2.12);k.cone(...t,2.7,2.35,1.9,2.15,20)})
    const open=sides(cc(r.map(q=>L(...q)))).filter(f=>f.long>3).flatMap((f,i)=>win(f,f.long/2,i%2?6.4:3.7,{n:1,w:.6,h:1.25,rows:4,rim:.2}));use({ink,kind:PLASTER},()=>{solid(r,-1,8.5,{openings:open});k.cone(...t,2.1,2.1,-1,6.6,20)});loose('#d4c8b8',PLAIN,()=>{solid(wide(.14),5.35,5.6);k.cone(...t,2.24,2.24,4.6,4.85,20);solid(wide(.2),8.2,8.45);k.cone(...t,2.25,2.25,6.3,6.5,20)})
    use({ink:'#c66a44',kind:TILES,loose:'roof'},()=>{const e=wide(.7),g=wide(-.5),n=r.length;for(let i=0;i<n;i++){const j=(i+1)%n;for(const q of [[at(...e[i],8.45),at(...e[j],8.45),at(...g[j],10),at(...g[i],10)],[at(...g[i],10),at(...g[j],10),at(...c,15)]])k.polygon(up(q))}k.cone(...t,2.75,2.1,6.5,7.3,20);k.cone(...t,2.1,.05,7.3,10.3,20)})
    loose('#3a3d42',IRON,()=>{const [x,z]=L(...c);k.cone(x,z,.42,.12,14.5,15.6,8);k.cone(x,z,.1,.05,15.6,17,6);k.cone(x,z,.05,.35,16.2,16.3,8);k.cone(...t,.25,.02,10,11.3,8)})
  })

  /* ---- The garden ---- */
  const hedge=(r,y,h=.45,ink=HEDGE)=>loose(ink,LEAVES,()=>solid(r,y,y+h,{under:false})),box=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]],disc=(u,v,r,n=14)=>Array.from({length:n},(_,i)=>[u+Math.cos(i/n*6.2832)*r,v+Math.sin(i/n*6.2832)*r])
  const rim=(a,b,c,d,y,w=.4,h=.45)=>{hedge(box(a,b,c,c+w),y,h);hedge(box(a,b,d-w,d),y,h);hedge(box(a,a+w,c+w,d-w),y,h);hedge(box(b-w,b,c+w,d-w),y,h)},flower=(u,v,y,r,h)=>k.cone(...L(u,v),r,r*.4,y,y+h,5)
  const U=[-31,-18,-4,10,24,38,48.5]
  item(['Terraced garden','Terrassengarten'],['Landgrave Maurice had the garden laid out from 1602. The box parterre follows a plan of 1672; the terraces were restored for the State Garden Show of 2015.','Landgraf Moritz ließ den Garten ab 1602 anlegen. Das Buchsparterre folgt einem Plan von 1672, die Terrassen wurden zur Landesgartenschau 2015 wiederhergestellt.'],()=>{
    // Beds with round middles under the south front.
    for(const [a,b] of [[-.5,8.6],[9.2,18.3],[18.9,28]]){rim(a,b,26,34,.02);const c=(a+b)/2;for(const s of [-1,1]){hedge(box(...s<0?[a+.4,c-1.7]:[c+1.7,b-.4],29.7,30.3),.02);hedge(box(c-.3,c+.3,...s<0?[26.4,28.3]:[31.7,33.6]),.02)}hedge(disc(c,30,1.75),.02,.42);sheet(disc(c,30,1.3),.5,'#8a6f55')
      loose('#7a5a80',LEAVES,()=>{for(const [u,v] of disc(c,30,.75,9))flower(u,v,.5,.22,.45)});for(const x of [a+2.3,b-2.3])for(const z of [28.1,31.9]){sheet(box(x-1.4,x+1.4,z-1,z+1),.11,'#8a6f55');loose(['#c0504f','#d8b25a','#b9728f'][Math.floor(roll()*3)],LEAVES,()=>{for(let i=0;i<8;i++)flower(x-1.1+roll()*2.2,z-.75+roll()*1.5,.1,.2,.4)})}}
    rim(-16,-7,26,34,.02);sheet(box(-15.4,-7.6,26.6,33.4),.12,GRASS,LEAVES);for(const a of [-19.2,-4])hedge(box(a,a+1.8,26,34),.02,1.1);rim(30,39.5,26,34.5,.02,.5,.6);sheet(box(30.7,38.8,26.7,33.8),.12,GRASS,LEAVES)
    // Lawns and paths of the terraces, each strip from wall to wall, and the retaining walls between them.
    STRIPS.forEach(([a,b,h,l],i)=>{const gravel=i===0||i===5;loose(gravel?GRAVEL:GRASS,gravel?EARTH:LEAVES,()=>{for(let j=1;j<U.length;j++)k.quad(...[[U[j-1],1],[U[j],1],[U[j],0],[U[j-1],0]].map(([u,t])=>at(u,t?b(u):a(u),t?l:h)))})})
    const hold=(fn,top,low,t=.7,ink='#c3ad9b')=>{for(let j=1;j<U.length;j++){const a=U[j-1]+(j===1?2.2:0),b=U[j],r=o=>[[a,fn(a)-t/2-o],[b,fn(b)-t/2-o],[b,fn(b)+t/2+o],[a,fn(a)+t/2+o]];use({ink,kind:RUBBLE,loose:true},()=>solid(r(0),low-1,top,{under:false}));loose('#9a5f45',PLAIN,()=>solid(r(.06),top,top+.09))}}
    hold(line[0],-5.5,-6.6,.5);hold(line[1],-6.9,-9.7);hold(line[2],-10.2,-12.8);hold(line[3],-14.7,-15.9,.6,WALL)
    // Vines along the great wall, shrubs along the lower ones.
    for(let u=-16;u<45;u+=2.1)if(roll()<.8){const [x,z]=L(u,37.3);loose(['#6d8a35','#5f7d30'][Math.floor(roll()*2)],LEAVES,()=>{k.cone(x,z,.9,1,-2.4,-1.5,6);k.cone(x,z,1,.4,-1.5,-.9+roll()*.4,6)})}
    for(let u=-24;u<46;u+=6.4+roll()*2)for(const [i,y] of [[1,-9.7],[2,-12.8]]){const [x,z]=L(u,line[i](u)+1);loose('#58752f',LEAVES,()=>{k.cone(x,z,.5,.75,y-.1,y+.8,6);k.cone(x,z,.75,.2,y+.8,y+1.5,6)})}
    parterre()
    // Paths with a round basin on the two middle terraces, and beds of herbs and flowers beside them.
    for(const [i,off,c,beds] of [[2,5.5,13,[[-12,-1,0],[-7,1,1],[-3,1,1],[4,-1,2],[6,1,3],[12,-1,1],[17,1,2],[19,-1,3],[26,1,0],[30,-1,1],[33,1,2],[41,-1,3]]],[3,6.5,12.5,[[-11,-1,1],[-8,1,0],[-4,1,2],[3,1,3],[6,-1,0],[10.5,-1,1],[18,-1,2],[22,1,1],[26,1,0],[32,-1,1],[36,-1,2],[32,1,3]]]]){
      const [a,b,h,l]=STRIPS[i],y=(u,v)=>mix(h,l,(v-a(u))/(b(u)-a(u))),mid=u=>a(u)+off;for(let j=1;j<U.length;j++){const [s,t]=[U[j-1],U[j]];sheet([[s,mid(s)-.75],[t,mid(t)-.75],[t,mid(t)+.75],[s,mid(s)+.75]],y,GRAVEL,EARTH,.07)}
      const w=mid(c),e=y(c,w);use({ink:'#b8a592',kind:PLAIN,loose:true},()=>solid(disc(c,w,1.35,16),e-.3,e+.5));sheet(disc(c,w,1.1,16),e+.53,'#4c5a55',WATER)
      for(const [u,s,kind] of beds){const v=mid(u)+s*3,g=y(u,v);sheet(box(u-1.6,u+1.6,v-1.5,v+1.5),y,['#a58d72','#7b5f49','#8a7358','#6f5a48'][kind],PLAIN,.09);if(kind===1)rim(u-1.8,u+1.8,v-1.7,v+1.7,g-.1,.3,.55);loose(['#7d8f45','#a05a6c','#8a7fa8','#6f8a3c'][kind],LEAVES,()=>{for(let n=0;n<12;n++)flower(u-1.25+(n%4)*.83,v-1.05+Math.floor(n/4)*1.05,g,.26,.55+roll()*.3)})}}
  })
  function parterre(){
    // Fourteen fields of clipped box: leaves around two stars, with cut corners between them.
    const y=v=>mix(-2.4,-2.9,(v-36.2)/14)-.02,wide=4.5,h=2.3,w=wide/2-.35
    const leaf=(u,v,a,l,r)=>{const c=Math.cos(a),s=Math.sin(a),q=[0,1,2,3,4,5,4,3,2,1].map((i,j)=>[i/5*l,Math.sin(i/5*Math.PI)*(j<5?r:-r)]);hedge(q.map(([p,b])=>[u+c*p-s*b,v+s*p+c*b]),y(v),.46,roll()<.5?HEDGE:'#527432')}
    for(let i=0;i<14;i++){const c=-19+i*wide+wide/2-.18
      for(const v of [41.4,46.6]){
        for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){leaf(c+s*.3,v+t*.3,Math.atan2(h*t,w*s),2.45,.5);hedge([[c+s*w,v+t*.35],[c+s*w,v+t*(h-.5)],[c+s*(w-.55),v+t*1.1]],y(v),.46);hedge([[c+s*.3,v+t*h],[c+s*(w-.4),v+t*h],[c+s*.75,v+t*(h-.75)]],y(v),.46)}
        for(const s of [0,Math.PI])leaf(c+Math.cos(s)*.35,v,s,1.45,.28)}
      if([5,8,12].includes(i)){const v=44,e=y(v);loose('#b8a592',PLAIN,()=>k.cone(...L(c,v),.95,.95,e,e+.4,14));loose('#a4576b',LEAVES,()=>k.cone(...L(c,v),.75,.3,e+.4,e+.95,8))}}
    // Lemon trees in tubs.
    for(const [u,v] of [[3,38.6],[8,38.6],[13,38.6],[18,38.6],[23,38.6],[6,49.5],[15,49.8],[24,50.1]]){const [x,z]=L(u,v),e=y(v);loose('#d8d0c0',WOOD,()=>k.cone(x,z,.32,.4,e,e+.6,8));p.tree(x,z,{y:e+.5,h:1.9,kind:'round',ink:'#5b7a34'})}
  }
  item(['Water stair','Wassertreppe'],['The long stair climbs beside the terraces. In the 17th century water ran down here in steps from the castle hill.','Die lange Treppe steigt neben den Terrassen hinauf. Im 17. Jahrhundert floss hier Wasser in Stufen vom Schlossberg hinab.'],()=>{
    const a=49.3,b=54,stone=(r,y0,y1,ink=WALL,kind=RUBBLE)=>use({ink,kind,loose:true},()=>solid(r,y0,y1,{under:false}))
    for(let i=1;i<STAIR.length;i++){const [v0,y0]=STAIR[i-1],[v1,y1]=STAIR[i]
      if(y0-y1<1){sheet(box(a,b,v0,v1),(u,v)=>stair(v),'#b89c86',PAVING,.03);for(const u of [a+.1,b-.1])stone(box(u-.45,u+.45,v0,v1),y1-2.4,y1+.55);continue}
      const n=Math.round((y0-y1)/.17),s=(v1-v0)/n;for(let j=0;j<n;j++)stone(box(a+.5,b-.5,v0+s*j,v0+s*(j+1)),y1-.6,y0-(y0-y1)*(j+.5)/n,'#a7755f',PLAIN)
      // Cheeks in three blocks on both sides.
      for(let j=0;j<3;j++)for(const u of [a+.1,b-.1]){const q=[mix(v0,v1,j/3),mix(v0,v1,(j+1)/3)],y=mix(y0,y1,j/3);stone(box(u-.45,u+.45,...q),y1-2.6,y+.5);stone(box(u-.55,u+.55,q[0]-.05,q[1]),y+.5,y+.66,'#8d6a58',PLAIN)}}
    // Small flights at the west end of the terraces.
    for(const [v0,y0,v1,y1] of [[36.8,0,41.5,-2.5],[50.6,-2.9,56,-6.6],[62.5,-7,67.5,-9.7],[75.5,-10.3,80.4,-12.8]]){const n=Math.round((y0-y1)/.2);for(let j=0;j<n;j++)stone(box(-30.4,-28.9,mix(v0,v1,j/n),mix(v0,v1,(j+1)/n)),y1-1.5,mix(y0,y1,(j+.5)/n),'#b59a86',PLAIN)}
    // The wall along the west edge of the garden goes down to the town. Beyond the stair runs a hedge.
    rampart([[-30.8,51],[-31.6,60],[-32.5,69],[-34,80],[-35.6,90],[-37,100]],1.2,{t:1.8,level:(u,v)=>garden(-29,v),foot:-19});rampart([[-38.3,107],[-43,118],[-48.3,129]],3.4,{t:1.2,level:()=>-17.4,foot:-21})
    for(let v=40;v<108;v+=4)hedge(box(56.2,57.4,v,v+4),stair(v)-1.4,2.2,'#4d6f2f')
  })
  item(['Palace pond','Schlossteich'],['The pond lies at the foot of the garden. An engine of 1687 lifted the water for the fountains of the terraces.','Der Teich liegt am Fuß des Gartens. Eine Wasserkunst von 1687 hob das Wasser für die Brunnen der Terrassen.'],()=>sheet(POND,-17.35,'#4e6058',WATER))

  /* ---- Cellar terrace, chancellery and gatehouses ---- */
  item(['Great Cellar','Pfalzkeller'],['A broad terrace covers the vaulted cellars below the castle. A balustrade runs along its edge above the arches.','Eine breite Terrasse deckt die gewölbten Keller unter dem Schloss. Über den Bögen läuft an ihrem Rand eine Balustrade.'],()=>{
    const f=F(L(-75,42),L(-28.8,50.4)),h=f.part(4,42,5.2),g=[6,15.5,25,34.5],e=f.part(0,f.long,.02)
    use({ink:'#c0ac9a',kind:RUBBLE,loose:true},()=>{const c=cc(TERRACE.map(q=>L(...q)));c.forEach((a,i)=>{const b=c[(i+1)%c.length],y=q=>roof(...own(...q));k.quad([a[0],-15,a[1]],[b[0],-15,b[1]],[b[0],y(b),b[1]],[a[0],y(a),a[1]])})});sheet(TERRACE,roof,'#7b736d',PAVING)
    for(let i=0;i<5;i++){const y=[i/5,(i+1)/5].map(t=>roof(mix(-75,-28.8,t),mix(42,50.4,t))),q=f.part(f.long*i/5,f.long*(i+1)/5);loose(COPE,PLAIN,()=>k.beam(spot(q,0,.1,y[0]),spot(q,q.long,.1,y[1]),.7,.2));balustrade(q,0,q.long,(y[0]+y[1])/2+.05,{h:.95,every:4.7,step:.55,ink:'#b5a08e'})}
    for(const a of [7,16,25,34,42]){loose('#3b3430',DARK,()=>chip(e,a-.3,a+.3,-7.4,-6.6,.03));loose(RED,PLAIN,()=>{for(const s of [-1,1])chip(e,a+s*.38-.08,a+s*.38+.08,-7.5,-6.5,.05)})}
    // The lower building with its row of gates.
    const foot=(o,b=-5)=>cc([h.at(-o,o),h.at(h.long+o,o),h.at(h.long+o,b),h.at(-o,b)]);use({ink:'#b8a797',kind:RUBBLE},()=>k.solid(foot(0),-16,-9.2,{openings:g.map(a=>[h.at(a),-13.3,'round',2.4,2.9,.7,'dark'])}));loose(COPE,PLAIN,()=>{for(const a of g)arch(h,a,-13.3,-11.6,1.2,.35,.08,10);k.solid(foot(.15),-9.2,-9)})
  })
  /** A plain house over four own corners, the first two along its front: walls, rows of windows, a hipped roof. */
  const house=(q,y0,eave,ridge,{ink='#e9e2cf',kind=PLASTER,rows=[],hip=2.5,step=3}={})=>{
    if(area(q)>0)q=[q[1],q[0],q[3],q[2]]
    const m=q.reduce((s,e)=>[s[0]+e[0]/4,s[1]+e[1]/4],[0,0]),E=q.map(([a,b])=>{const l=Math.hypot(a-m[0],b-m[1]);return at(a+(a-m[0])/l*.6,b+(b-m[1])/l*.6,eave-.1)}),half=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
    q.forEach((a,i)=>{const f=F(L(...a),L(...q[(i+1)%4])),n=Math.max(1,Math.floor((f.long-1)/step));wall(f,eave,rows.flatMap(y=>some(f,Array.from({length:n},(_,j)=>[f.long*(j+.5)/n,y,.85,1.35]),{ink:'#8a5a48',frame:.12,bars:[2,3]})),{ink,kind,y0})})
    const s=half(q[0],q[3]),e=half(q[1],q[2]),t=hip/Math.hypot(e[0]-s[0],e[1]-s[1]),R=[at(mix(s[0],e[0],t),mix(s[1],e[1],t),ridge),at(mix(e[0],s[0],t),mix(e[1],s[1],t),ridge)];cover([[E[0],E[1],R[1],R[0]],[E[1],E[2],R[1]],[E[2],E[3],R[0],R[1]],[E[3],E[0],R[0]]].map(up),TILE)
  }
  item(['Gatehouses','Torwächterhäuser'],['Low houses of stone and timber on the southern edge of the forecourt.','Niedrige Häuser aus Stein und Fachwerk am Südrand des Vorplatzes.'],()=>{
    house([[-61,20.4],[-47.1,22.8],[-46,17.5],[-62,16.4]],-7,3.2,7.4,{ink:'#b9a995',kind:RUBBLE,rows:[.7],hip:.4});house([[-70,17.5],[-61.2,20.3],[-62.2,16.4],[-69.2,14.1]],-8,1.6,5,{ink:'#d5c6ae',rows:[-.9],hip:.4})
    m.beams(F(L(-61,20.42),L(-47.1,22.82)),0,14.1,.3,3.1,[.1,1.2,3.5,5.8,8.1,10.4,12.7,14],{ink:'#6b4636',rails:[.12],struts:{0:1,6:-1}})
  })
  item(['Chancellery','Kanzlei'],['The former chancellery below the forecourt, on the way up from the town.','Die ehemalige Kanzlei unterhalb des Vorplatzes, am Weg von der Stadt herauf.'],()=>{
    const q=[[-79.8,32.4],[-67.6,34],[-65.8,25.1],[-83.3,21.6]],f=F(L(...q[0]),L(...q[1]));house(q,-14,2.4,7.6,{ink:'#e6d7ae',rows:[-9.4,-5.6,-1.4],hip:4});house([[-67.2,33.8],[-61.8,29.4],[-59,27],[-65.6,25.4]],-13,-1,1.6,{ink:'#ddd5c6',hip:.6})
    for(const c of [3.4,8.8]){const g=f.part(c-1,c+1,-.7),s=(a,o,y)=>spot(f,c+a,o,y);use({ink:'#e6d7ae',kind:PLASTER,loose:'roof'},()=>k.solid(cc([g.at(0),g.at(2),g.at(2,-2.5),g.at(0,-2.5)]),2.4,4.4,{openings:some(g,[[1,3,.85,1.1]],{ink:RED,frame:.12})}));cover([-1,1].map(e=>up([s(e*1.3,-.4,4.3),s(0,-.4,5.6),s(0,-3.6,5.6),s(e*1.3,-3.6,4.3)])))}
  })

  /* ---- Road, streams, church, trees, people ---- */
  const strip=(pts,w,ink,kind,lift)=>loose(ink,kind,()=>{for(let i=1;i<pts.length;i++){const f=F(L(...pts[i-1]),L(...pts[i])),n=Math.max(1,Math.ceil(f.long/5));for(let j=0;j<n;j++){const q=(t,o)=>{const [x,z]=f.at(f.long*t,o);return [x,ground(x,z)+lift,z]};k.quad(q(j/n,w/2),q((j+1)/n,w/2),q((j+1)/n,-w/2),q(j/n,-w/2))}}})
  strip(ROAD,4.6,'#8f867e',PAVING,.2);strip([[-160,290],[-190,271],[-222,257],[-252,249],[-297,226],[-350,200],[-393,185],[-435,180],[-488,171],[-522,164],[-562,151],[-594,130],[-603,110],[-603,86],[-600,73],[-586,31],[-586,13],[-602,-3],[-647,-25],[-690,-69],[-720,-102],[-751,-133],[-790,-151],[-842,-179]],5,'#55685f',WATER,.35)
  item(['St George’s Church','Stadtkirche St. Georg'],['The late Gothic town church on the Old Market, with two unequal towers.','Die spätgotische Stadtkirche am Altmarkt mit ihren zwei ungleichen Türmen.'],church)
  function church(){
    const d=[Math.cos(.3),Math.sin(.3)],q=(a,b)=>[-384+d[0]*a-d[1]*b,32+d[1]*a+d[0]*b],P=(a,b,h)=>at(...q(a,b),h),g=Math.min(...[[-20,-11],[20,-11],[20,11],[-20,11]].map(s=>ground(...L(...q(...s)))))-1,y=g+13,t=g+29,ink='#cbb9a0',ring=l=>l.map(s=>q(...s))
    use({ink,kind:ASHLAR,loose:true},()=>{solid(ring([[-19,-11.5],[11,-11.5],[11,11.5],[-19,11.5]]),g-2,y);solid(ring([[10,-5.5],[20,-5.5],[25,-2.4],[25,2.4],[20,5.5],[10,5.5]]),g-2,y);k.polygon([P(-19,-11.5,y),P(-19,11.5,y),P(-19,0,t)]);k.polygon([P(11,11.5,y),P(11,-11.5,y),P(11,0,t)])})
    for(const s of [-1,1])for(let a=-15;a<10;a+=5.5){loose('#39424b',GLASS,()=>{const r=[[-1,3.5],[1,3.5],[1,9],[0,11],[-1,9]].map(([o,h])=>P(a+o,s*11.56,g+h));k.polygon(s>0?r:r.reverse())});loose('#a89882',PLAIN,()=>solid(ring([[a-3.2,s*11.4],[a-2.2,s*11.4],[a-2.2,s*13],[a-3.2,s*13]]),g-2,g+10))}
    loose('#8a5240',TILES,()=>{for(const s of [-1,1])k.polygon(up([P(-19.4,s*12,y-.3),P(11.4,s*12,y-.3),P(11.4,0,t),P(-19.4,0,t)]));const top=[P(10,0,y+9),P(18,0,y+9)];for(const r of [[P(10,-6,y-.2),P(20,-6,y-.2),top[1],top[0]],[P(20,-6,y-.2),P(25.6,-2.6,y-.2),top[1]],[P(25.6,-2.6,y-.2),P(25.6,2.6,y-.2),top[1]],[P(25.6,2.6,y-.2),P(20,6,y-.2),top[1]],[P(20,6,y-.2),P(10,6,y-.2),top[0],top[1]]])k.polygon(up(r))})
    for(const [b,h,w] of [[-8,30,3.6],[7.5,33,3.4]]){const [x,z]=L(...q(-19.5,b)),turn=TURN+17.2,oct=r=>cc(arc(x,z,r,turn+22.5,turn+382.5,8));use({ink,kind:ASHLAR,loose:true},()=>{k.solid(cc(arc(x,z,w*1.4,turn+45,turn+405,4)),g-2,g+h-7);k.solid(oct(w),g+h-7,g+h)});loose('#ece6da',PLAIN,()=>k.solid(oct(w+.35),g+h-.3,g+h+.1));loose('#2e2c2b',DARK,()=>{for(const f of sides(oct(w)))chip(f,f.long/2-.5,f.long/2+.5,g+h-4.6,g+h-1.8,.04)});cupola(x,z,[[w+.6,g+h],[w*.92,g+h+1.6],[w*.66,g+h+3.6],[1.3,g+h+5],[1.15,g+h+7.4],[1.5,g+h+7.6],[.9,g+h+9],[.12,g+h+11.6]],{n:8,turn:turn+22.5,ink:GREY})}
    const [x,z]=L(...q(3,0));loose(GREY,SLATE,()=>{k.cone(x,z,.9,.9,t-1,t+2,8);k.cone(x,z,1.2,.03,t+2,t+10,8)})
  }
  // Trees after the aerial picture; the one before the east front is drawn lower so that the windows stay in sight.
  const tree=(u,v,h,kind='round',ink)=>p.tree(...L(u,v),{h,kind,ink:ink||['#5c7a38','#66823d','#4f6d33','#6f8641'][Math.floor(roll()*4)]})
  for(const [u,v,h,kind,ink] of [[-33,15,3,'bush'],[-37,21.5,10],[-31,26.5,8],[-61,7,8],[-73,9,11],[-79,5,10],[-31.5,3,5,'bush'],[34,14,7.5],[37,-32,4],[44.5,14,4],[41.5,30,3.5,'bush','#5b3440'],[-38,-53,15,'round','#4a2f35'],[-66,-43,13,'spruce','#7d9196'],[-50,-46,11],[-80,-39,12],[-90,-36,12],[-30,-60,12],[-26,67,5],[45,81,5.5],[-15,76,5],[44,73,4],[-27,74,5],[4,74,3],[-8,85,3.5],[28,97,8],[31,93,6],[-17,95,6],[-22,112,8],[-14,122,9],[50,138,9],[22,143,10],[49,112,7],[-90,58,10],[-80,60,12],[-66,60,11],[-52,82,12],[-64,72,6],[-83,72,8],[-72,82,6],[-46,62,7],[66,42,6],[70,30,7]])tree(u,v,h,kind,ink)
  for(let i=0;i<150;i++){const u=-95+roll()*145,v=-84+roll()*34;if(u<-26&&v>-40-(u+98)*.22||u>34&&v>-64||clear(...L(u,v)))continue;tree(u,v,6+roll()*6)}
  for(let i=0;i<90;i++){const u=64+roll()*70,v=-90+roll()*230;tree(u,v,3.5+roll()*(u>95?8:4))}
  for(const [u,v] of [[-6,-3],[-5,-2.4],[3,-14],[8,-4],[9,-3.6],[-30,-8],[-31,-7],[-50,-12],[-24,45],[-10,38.2],[30,38.4],[51.5,62],[51,46.5],[33,-20],[-22,51.5]]){const y=v>36&&u<49?garden(u,v):u>49?stair(v):hill(u);p.person(...L(u,v),roll()*360,{y:y+.05,coat:['#7d2f2a','#39506b','#5a6a4a','#c9b48a','#40404a'][Math.floor(roll()*5)]})}
  // Benches in the court and by the lawn.
  for(const [u,v] of [[-13.4,-17.5],[-28,-20],[-28,-30]]){const f=F(L(u,v+1),L(u,v-1)),y=hill(u)+.05;loose('#4b3a2e',WOOD,()=>{block(f,0,2,y+.42,y+.5,.5);block(f,0,2,y+.6,y+.95,.08);for(const a of [.2,1.8])block(f,a-.05,a+.05,y,y+.45,.45)})}
}

export const castle=inValley(town,{river:-60,vines:0,walls:['#ebe5d8','#e3d6bd','#f0ece3','#d9c6a0','#cfae8c','#e6dccb','#d8cfc0'],roofs:[['#a9563b',TILES],['#94503a',TILES],['#b5654a',TILES],['#7c4a3b',TILES]],flat:[['#a05a42',TILES],['#6d6460',SLATE]]},{
  id:'wilhelmsburg',name:['Wilhelmsburg Castle','Schloss Wilhelmsburg'],place:['Schmalkalden, Germany','Schmalkalden, Deutschland'],spot:[10.455763,50.723083],zero:320,dem:'wilhelmsburg',usual:2025,seed:1585,reach:130,near:0,clear,
  soil:{uGrass:'#66823f',uDry:'#8a8c52',uSoil:'#96866c',uRock:'#8f8272',uTree:'#4a6832'},sun:[205,44],air:['#7ea9d6','#dde6e8'],haze:.0002,farthest:750,fade:[620,880],
  stages:[[2025,['Today','Heute'],['The palace with its terraced garden, restored, above the old town.','Das Schloss mit dem wiederhergestellten Terrassengarten über der Altstadt.']]],
  home:[at(4,14,-2),196,17,150],cover:[at(0,10,2),200,18,140],mini:{view:[at(0,-4,6),205,30,120],foot:-2},table:[...L(0,-6),48,200],
  sights:[[['Garden front and terraces','Gartenfront und Terrassen'],at(10,44,-3),172,12,96],[['Court','Schlosshof'],at(-6,-9,6),108,40,50],[['Gate to the court','Hofportal'],at(-14,MID,4.6),71,3,15],[['Church tower','Kirchturm'],at(-24,16,14),268,4,42],[['West front','Westfront'],at(-22,-8,7),258,6,58],[['East front','Ostfront'],at(27,-8,7),88,12,56],[['Box parterre','Buchsparterre'],at(12,44,-2),178,34,46],[['Water stair and Witches’ Tower','Wassertreppe und Hexenturm'],at(50,40,-1),190,10,72],[['Palace and old town','Schloss und Altstadt'],at(-30,0,0),80,24,190],[['From above','Von oben'],at(0,-6,6),160.9,62,130]],
  cuts:[],themes:[],
  story:[
    ['In December 1530 Protestant princes and cities agreed in Schmalkalden to defend their faith together: this became the Schmalkaldic League. The castle stands above the town where they met.','Im Dezember 1530 vereinbarten protestantische Fürsten und Städte in Schmalkalden, ihren Glauben gemeinsam zu verteidigen: Daraus wurde der Schmalkaldische Bund. Das Schloss steht über der Stadt, in der sie sich trafen.'],
    ['Landgrave William IV of Hesse-Kassel had the old castle above the town pulled down in the autumn of 1584. The foundation stone of his second residence was laid on 4 May 1585, and by the end of November the first wings had their roof. The masters Christoph and Hans Müller led the building.','Landgraf Wilhelm IV. von Hessen-Kassel ließ im Herbst 1584 die alte Burg über der Stadt abreißen. Am 4. Mai 1585 wurde der Grundstein seiner Nebenresidenz gelegt, Ende November waren die ersten Flügel unter Dach. Die Baumeister Christoph und Hans Müller leiteten den Bau.'],
    ['The palace church was consecrated on 23 May 1590. Altar, pulpit and organ stand above each other in one axis. The Renaissance organ is the oldest in Thuringia that can still be played.','Die Schlosskirche wurde am 23. Mai 1590 geweiht. Altar, Kanzel und Orgel stehen in einer Achse übereinander. Die Renaissanceorgel ist die älteste in Thüringen, die noch spielbar ist.'],
    ['Landgrave Maurice laid out the terraced garden from 1602, and waterworks followed in 1687. The box parterre of today follows a plan of 1672; the terraces were restored for the State Garden Show of 2015.','Landgraf Moritz legte ab 1602 den Terrassengarten an, 1687 folgte eine Wasserkunst. Das heutige Buchsparterre folgt einem Plan von 1672; die Terrassen wurden zur Landesgartenschau 2015 wiederhergestellt.'],
    ['Until about 1820 the roof held a second upper floor behind many more dormers. The repair of the roof goes on until 2029, wing by wing.','Bis etwa 1820 lag im Dach hinter viel mehr Zwerchhäusern ein zweites Obergeschoss. Die Sanierung des Dachs läuft Flügel für Flügel bis 2029.']
  ],
  sources:[['Thuringian Palaces and Gardens Foundation: Wilhelmsburg Castle (German)','https://www.thueringerschloesser.de/projects/schloss-wilhelmsburg-schmalkalden/'],['Thuringian Palaces and Gardens Foundation: the terraced garden (German)','https://www.thueringerschloesser.de/?p=10768'],['Blog of the foundation: treasures in the attic (German)','https://blog.thueringerschloesser.de/schaetze-auf-dem-dachboden/'],['Germanisches Nationalmuseum: Schmalkalden, Schloss Wilhelmsburg (German)','https://schloesser.gnm.de/wiki/Schmalkalden,_Schloss_Wilhelmsburg_(Th%C3%BCringen)'],['© GDI-Th, land register, terrain and aerial picture of Thuringia, CC BY 4.0, changed','https://www.geoproxy.geoportal-th.de/'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Copernicus DEM','https://spacedata.copernicus.eu/collections/copernicus-digital-elevation-model']],
  about:['The outline of the palace, the walls and the beds of the garden follow the land register and the aerial picture of Thuringia, the court also a plan of 1913. Heights were worked out from photographs and the shaded relief, with an expected error of about half a metre at the palace and one metre in the garden. The windows of the west front, the court, the east and the south side were read from photographs; those of the north side stand after the plan, their heights after the other wings. The scaffolding of the present roof repair is left out. Gatehouses, chancellery, cellar and the town church are simplified, houses of the town follow OpenStreetMap with roofs and windows by rule. The rooms are not shown.','Der Umriss des Schlosses, die Mauern und die Beete des Gartens folgen dem Liegenschaftskataster und dem Luftbild von Thüringen, der Hof auch einem Grundriss von 1913. Die Höhen wurden aus Fotografien und der Reliefschummerung bestimmt, mit einem erwarteten Fehler von etwa einem halben Meter am Schloss und einem Meter im Garten. Die Fenster der Westfront, des Hofs, der Ost- und der Südseite sind aus Fotografien abgelesen; die der Nordseite stehen nach dem Grundriss, ihre Höhen nach den anderen Flügeln. Das Gerüst der laufenden Dachsanierung ist weggelassen. Torwächterhäuser, Kanzlei, Keller und Stadtkirche sind vereinfacht, die Häuser der Stadt folgen OpenStreetMap mit Dächern und Fenstern nach Regeln. Die Räume sind nicht gezeigt.'],
  land,build
})
