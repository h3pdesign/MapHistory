import {arc,ASHLAR,IRON,GLASS,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {lakes,nordic} from './nordic.js'
import {props} from './props.js'

// Glücksburg. Outlines from OpenStreetMap in metres around 9.5439 E, 54.832 N. Heights by the scale of a straight view of the south front
// and one of the north front, windows from photographs of every side and from the air. Level 0 is the court before the door, the lake lies 4 m lower.
const LAKE=-4,YARD=-2.3,EAVES=13.8,RIDGE=22
const pond=[[103.8,17.7],[103.3,-2],[87,-115.6],[75.2,-126.6],[38.5,-141.7],[.6,-152.5],[-3.3,-157.9],[0,-171.7],[8.6,-184.8],[8.8,-202.8],[4.7,-211.5],[5,-227.2],[12.4,-233.9],[25.7,-272],[37,-285],[23,-310],[22,-325],[63,-357],[70,-396],[69,-414],[61,-431],[24,-471],[6,-474],[-17,-485],[-33,-502],[-47,-547],[-59,-559],[-72,-563],[-88,-562],[-106,-549],[-120,-534],[-127,-483],[-161,-460],[-161,-399],[-172,-346],[-240,-284],[-268,-234],[-271,-183],[-282,-155],[-276,-110],[-264,-50],[-234.2,-29.4],[-222.4,12.5],[-225.7,41.7],[-217,58.3],[-192.2,74.8],[-97.7,113.8],[-5.6,146.8],[9,140.7],[65.9,134.7],[101.1,136.1],[107.8,135.3],[110.4,132.6],[105.3,119.8],[98.5,111.4],[96.4,97.4],[105.7,76],[106.3,54.4],[101.6,30.9]]
const isle=[[-36.8,-26.2],[-33.8,-26],[-17.6,-60.5],[-19.7,-65.1],[-7.6,-109.1],[-5,-110.7],[54.2,-106.8],[73.7,-103.1],[79.1,-99.2],[81.7,-92.8],[71.1,-30.5],[69,-27.5],[64.5,-25.4],[57.8,-25.5],[45.9,-28.3],[32.2,-34.6],[14.4,-37.4],[5,-16.5],[6.8,-12.5],[4.5,-.2],[-8.9,6.4],[-13,4],[-30,-18]]
const islet=[[59.8,49],[62.8,52],[67.5,49],[67.7,46.1],[64,42.8]]
const water=lakes([pond],{water:LAKE,deep:2.6,bank:4})
const far=(ring,x,z)=>{let d=1e9;for(let i=0;i<ring.length;i++){const [ax,az]=ring[i],[bx,bz]=ring[(i+1)%ring.length],ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));d=Math.min(d,Math.hypot(ax+ex*t-x,az+ez*t-z))}return d}
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
// The way from the yard up to the court: how high it has risen at a place, 0 to 1.
const rise=(x,z)=>soft((x-1.6)*-.468+(z+53.4)*.884,2,28)
export function land(x,z,natural){
  if(within(isle,x,z))return LAKE-.3+(YARD-LAKE+.3)*soft(far(isle,x,z),0,3.5)
  if(within(islet,x,z))return LAKE+.5
  const d=Math.hypot(x+10,z+20),y=Math.max(natural,LAKE+.8);return water(x,z,LAKE+1.4+(y-LAKE-1.4)*soft(d,130,330))
}
const WHITE='#e9e6dd',FRAME='#7f8c96',SLATES='#6d7276',TILE='#b8654a',COPPER='#5d8577',STONE='#a39486',IRONY='#2f3335'

export function build(k,ground){
  const m=mason(k,{stone:WHITE,trim:WHITE,roof:SLATES,metal:IRONY}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{tile:TILE,copper:COPPER}),p=props(k,ground)
  const story=(name,text,draw)=>k.using({item:{name,text}},draw)
  const SW=[-49.1,12.2],SE=[-18.1,26.5],NE=[-4.7,-3],NW=[-35.6,-17.1],S=face(SW,SE),E=face(SE,NE),N=face(NE,NW),W=face(NW,SW)
  const third=S.long/3,P=(e,q)=>{const t=e/S.long,s=q/E.long;return [(SW[0]*(1-t)+SE[0]*t)*(1-s)+(NW[0]*(1-t)+NE[0]*t)*s,(SW[1]*(1-t)+SE[1]*t)*(1-s)+(NW[1]*(1-t)+NE[1]*t)*s]}
  const A=1.2,B=5.8,C=10.45
  /* A window with leaded panes in a grey-blue cross of wood. */
  const win=(f,y,list,{w=1.8,h=2.4,a=6,b=7,kind='rect',back='pane',cross=.42}={})=>{
    loose(FRAME,PLAIN,()=>{for(const u of list){block(f,u-w/2-.16,u+w/2+.16,y-.14,y,.1);block(f,u-.055,u+.055,y,y+h-(kind==='rect'?0:.12),-.06,-.2);if(cross)block(f,u-w/2,u+w/2,y+h*(1-cross)-.05,y+h*(1-cross)+.05,-.06,-.2)}})
    return rows(f,[[y,list,{n:1,w,h,kind,over:false,sill:false,rim:0,frame:[FRAME,.07],bars:[a,b,FRAME],deep:.24,back}]])
  }
  const lights=(f,y,list,w=.62,h=.8)=>win(f,y,list,{w,h,a:2,b:3,cross:0})
  /* A window under a flat arch: its head is a polygon of glass before the wall. */
  const flat=(f,u,y,w,h,back='pane')=>{const top=n.bow(u,y+h,w,.32,8);loose(back==='pane'?'#363e45':'#33414f',GLASS,()=>n.sheet(f,[[u-w/2,y+h-.02],[u+w/2,y+h-.02],...top],.015));loose(FRAME,PLAIN,()=>{for(let i=0;i<8;i++)k.beam(n.at(f,...top[i],.04),n.at(f,...top[i+1],.04),.1,.09)});return win(f,y,[u],{w,h,a:8})}
  const ties=(f,list)=>loose(IRONY,IRON,()=>{for(const [u,y,l=.8] of list){block(f,u-.035,u+.035,y-l,y,.06,-.02);k.beam(n.at(f,u-.2,y-.1,.08),n.at(f,u,y+.02,.1),.06);k.beam(n.at(f,u,y+.02,.1),n.at(f,u+.2,y-.1,.08),.06)}})
  const pipe=(f,u,y1=EAVES,y0=LAKE)=>loose(IRONY,IRON,()=>{const [x,z]=f.at(u,.12);k.cone(x,z,.08,.08,y0,y1,6);k.cone(x,z,.1,.24,y1-.35,y1,6)})
  /* A small closet on brackets with a tiled roof against the wall. */
  const closet=(f,u,y0,y1,w=1.4,o=.85)=>{
    const g=f.part(u-w/2,u+w/2,o);k.using({ink:WHITE,kind:PLASTER},()=>k.solid([f.at(u-w/2,o),f.at(u+w/2,o),f.at(u+w/2,-.1),f.at(u-w/2,-.1)],y0,y1,{openings:lights(g,y1-1.35,w>2?[w*.28,w*.72]:[w/2],.42,.5)}))
    loose('#8d6f5f',PLAIN,()=>{const c=w>2?3:2;for(let i=0;i<=c;i++){const v=Math.max(u-w/2+.12,Math.min(u+w/2-.12,u-w/2+w*i/c));for(let j=0;j<3;j++)block(f,v-.12,v+.12,y0-.5+j*.17,y0-.33+j*.17,o*(j+1)/3)}})
    loose(TILE,TILES,()=>{const q=(v,y,s)=>n.at(f,v,y,s),a=u-w/2-.12,b=u+w/2+.12;k.quad(q(a,y1-.05,o+.18),q(b,y1-.05,o+.18),q(b,y1+.95,-.02),q(a,y1+.95,-.02));k.polygon([q(a,y1-.05,o+.18),q(a,y1+.95,-.02),q(a,y1-.05,-.02)]);k.polygon([q(b,y1-.05,o+.18),q(b,y1-.05,-.02),q(b,y1+.95,-.02)])})
  }
  const DOOR=17.05
  /* ---- The three houses ---- */
  story(['Three houses side by side','Drei Häuser nebeneinander'],['Nikolaus Karies built the castle from 1582 to 1587 as three gabled houses that touch each other. The middle one holds one great hall on every floor; smaller halls lie in the houses beside it.','Nikolaus Karies baute das Schloss von 1582 bis 1587 als drei Giebelhäuser, die aneinanderstoßen. Das mittlere birgt auf jedem Geschoss einen großen Saal, die äußeren kleinere Säle.'],()=>{
    const s=[5.8,14.2,19.7,28.4],e=[6.1,12.9,19.7,26.4],o=[
      ...[A,B,C].flatMap(y=>win(S,y,s)),...lights(S,-1.2,[5.7,14.4,18.3,28.4],.68,.9),
      ...[A,B,C].flatMap(y=>win(E,y,e)),...lights(E,6.7,[15.55,17],.45,.5),...lights(E,2.1,[17,21.6],.45,.5),...lights(E,-1.2,[6.1,11.3,13.4,15.7],.6,.85),...flat(E,19.5,-1.85,2.3,1.35),[E.at(25.9),-2.05,'rect',1.7,2.3,.4,'door'],
      ...[A,B,C].flatMap(y=>win(W,y,e)),...lights(W,6.7,[15.2,17.2],.45,.5),...lights(W,2.1,[15.2,17.2],.45,.5),...lights(W,-1.4,[6.1,12.9,19.7,26.4],.5,1.05),...lights(W,10.9,[4.2],.4,.5),
      ...[A,B,C].flatMap(y=>win(N,y,[5.2,28.8])),...flat(N,DOOR,B+.05,2.45,2.35),...flat(N,DOOR,C,2.45,2.3),[N.at(DOOR),.03,'rect',2.15,3.15,.9,'dark']]
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid([SW,SE,NE,NW],LAKE-2,EAVES,{openings:o,under:false}))
    k.using({ink:STONE,kind:ASHLAR},()=>k.band([SW,SE,NE,NW],0,1e3,-.1,.14,LAKE-2,-2.1))
    loose(WHITE,PLAIN,()=>{for(const f of [E,W])for(let i=0;i<60;i++){const u=.3+i*.54;block(f,u,u+.2,EAVES-.45,EAVES-.22,.12)}for(const f of [E,W])block(f,0,f.long,EAVES-.22,EAVES,.18)})
    ties(E,[[9.4,9.3],[22.6,9.3],[9.4,4.6],[22.6,4.6]]);ties(W,[[9.4,9.4],[22.8,9.4],[9.4,4.7],[22.8,4.7],[16,4.7]]);ties(S,[[16.6,10],[18.1,10.2],[22.6,9.8],[11.6,10],[23.4,4.9]]);ties(N,[[24.9,9.9],[9.5,9.8]])
    for(const u of [third,third*2])pipe(S,u);for(const [f,l] of [[E,[14.9,17.8]],[W,[14.7,17.7,28.8]]])for(const u of l)pipe(f,u);pipe(E,3.4)
    closet(E,16.35,9.2,12.2,2.7,1);closet(W,16.2,9.2,12.3,2.8,1)
    loose('#59626a',PLAIN,()=>{for(const u of [8,16.6,23.6])block(S,u-.5,u+.7,-2.05,-1.95,.5)})
    // Balcony on the west front.
    loose(STONE,PLAIN,()=>{block(W,3.2,8,B-.35,B-.12,1.15);for(const u of [3.6,5.6,7.6])block(W,u-.1,u+.1,B-.7,B-.35,.9,-.05,.1)});loose(IRONY,IRON,()=>{const q=(u,y,s)=>n.at(W,u,y,s);for(const y of [B+.02,B+.95]){k.beam(q(3.2,y,1.1),q(8,y,1.1),.06);for(const u of [3.2,8])k.beam(q(u,y,0),q(u,y,1.1),.06)}for(let i=0;i<=24;i++)k.beam(q(3.2+i*.2,B-.12,1.1),q(3.2+i*.2,B+.95,1.1),.025);for(const u of [3.2,8])for(const s of [.3,.6,.85])k.beam(q(u,B-.12,s),q(u,B+.95,s),.025);for(let i=0;i<8;i++){const a=i*.6+3.5;k.beam(q(a-.2,B+.3,1.12),q(a,B+.65,1.12),.03);k.beam(q(a,B+.65,1.12),q(a+.2,B+.3,1.12),.03)}})
    // The cellar entrance on the terrace.
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid([E.at(27.4,1.5),E.at(28.9,1.5),E.at(28.9,-.1),E.at(27.4,-.1)],LAKE,-.3));loose(TILE,TILES,()=>{const q=(u,y,s)=>n.at(E,u,y,s);k.quad(q(27.2,-.4,1.8),q(29.1,-.4,1.8),q(29.1,.5,0),q(27.2,.5,0))})
  })
  /* ---- Roofs and gables ---- */
  story(['Gables and roofs','Giebel und Dächer'],['Three steep saddle roofs run from north to south. Rain from their valleys leaves through the long pipes between the houses.','Drei steile Satteldächer laufen von Norden nach Süden. Das Regenwasser aus den Kehlen fließt durch die langen Rohre zwischen den Häusern ab.'],()=>{
    for(let i=0;i<3;i++){const a=i*third,b=a+third,c=(a+b)/2;m.saddle(P(a,.15),P(b,.15),P(a,E.long-.15),P(b,E.long-.15),P(c,.1),P(c,E.long-.1),EAVES,RIDGE,{ink:TILE,kind:TILES,over:i===1?0:.35})}
    loose('#5d6468',PLAIN,()=>{for(const e of [third,third*2])k.beam([P(e,0)[0],EAVES+.12,P(e,0)[1]],[P(e,E.long)[0],EAVES+.12,P(e,E.long)[1]],.6,.12)})
    // Strips on the gables, as a frame of timber drawn in plaster, and their windows.
    const gable=(f,i,low,up,clock)=>{
      const u0=i*third,c=u0+third/2,h=RIDGE-EAVES,half=y=>third/2*(1-(y-EAVES)/h),o=[...win(f,15.55,low,{w:1.15,h:1.5,a:4,b:5}),...up?win(f,18.85,[up],{w:1.1,h:1.45,a:4,b:5}):[]]
      const g=f.part(u0,u0+third,.02),hole=q=>{const u=(q[0][0]-g.at(0)[0])*g.d[0]+(q[0][1]-g.at(0)[1])*g.d[1]-third/2;return [[u-q[3]/2,q[1]],[u+q[3]/2,q[1]],[u+q[3]/2,q[1]+q[4]],[u-q[3]/2,q[1]+q[4]]]}
      k.using({ink:WHITE,kind:PLASTER},()=>k.plate(g.frame(third/2,-.3),[[-third/2,EAVES],[third/2,EAVES],[0,RIDGE+.1]],o.map(hole),.6))
      loose('#363e45',GLASS,()=>{for(const q of o){const [a,b]=hole(q)[0].map(v=>v),w=q[3];n.sheet(g,[[a+third/2,b],[a+third/2+w,b],[a+third/2+w,b+q[4]],[a+third/2,b+q[4]]],-.24)}})
      loose('#e2ded3',PLAIN,()=>{
        for(const [y,t] of [[14.45,.16],[17.65,.14],[20.45,.12]]){const w=half(y+t)-.05;block(f,c-w,c+w,y,y+t,.1)}
        for(const d of [-3.75,-2.05,-.75,.75,2.05,3.75])if(!low.some(u=>Math.abs(u-c-d)<.72))block(f,c+d-.08,c+d+.08,14.6,Math.min(17.65,RIDGE-(Math.abs(d)+.1)/(third/2)*h),.06);for(const d of [-1.55,1.55])block(f,c+d-.07,c+d+.07,17.79,Math.min(20.45,RIDGE-(Math.abs(d)+.1)/(third/2)*h),.06)
      })
      ties(f,[-2,.2,2.1].map(d=>[c+d,17.9,.55]).concat([[c-.8,20.7,.45],[c+.8,20.7,.45]]))
      loose('#9c5a45',PLAIN,()=>{for(const s of [-1,1])k.beam(n.at(f,c+s*(third/2-.05),EAVES+.1,-.05),n.at(f,c,RIDGE+.22,-.05),.5,.16)});loose(STONE,PLAIN,()=>{const [x,z]=f.at(c,-.1);k.cone(x,z,.12,.2,RIDGE+.15,RIDGE+.5,8);k.cone(x,z,.27,.27,RIDGE+.5,RIDGE+.62,10);k.cone(x,z,.27,.05,RIDGE+.62,RIDGE+.85,10)})
      if(clock){loose('#2766a8',PLAIN,()=>block(f,c-.72,c+.72,18.75,20.2,.14));loose('#22262b',PLAIN,()=>arch(f,c,19.47,19.47,.42,.24,.17,20,0,360));loose('#d9b95c',PLAIN,()=>{for(let j=0;j<12;j++){const t=j/12*6.2832;k.beam(n.at(f,c+Math.cos(t)*.46,19.47+Math.sin(t)*.46,.19),n.at(f,c+Math.cos(t)*.62,19.47+Math.sin(t)*.62,.19),.06)}k.beam(n.at(f,c,19.47,.2),n.at(f,c-.3,19.75,.2),.06);k.beam(n.at(f,c,19.47,.2),n.at(f,c+.15,18.98,.2),.05)})}
    }
    gable(S,0,[5.6,7.9],5.6);gable(S,1,[14.8,19.4]);gable(S,2,[26.2,28.5],28.5);gable(N,0,[5.7,8.1],5.7);gable(N,1,[14.7,19.4],0,true);gable(N,2,[26.9,29.4],28.9)
    // The dormers as small houses on the long fronts.
    const dormer=(f,u)=>{
      const w=4.4,y1=17.3,top=21,g=f.part(u-w/2,u+w/2,.06),slope=(RIDGE-EAVES)/(third/2),run=y=>-(y-EAVES)/slope,q=(v,y,s)=>n.at(f,u+v,y,s)
      k.using({ink:WHITE,kind:PLASTER},()=>k.solid([f.at(u-w/2,.06),f.at(u+w/2,.06),f.at(u+w/2,-3.4),f.at(u-w/2,-3.4)],EAVES-.05,y1,{openings:win(g,14.9,[1.25,w-1.25],{w:1.05,h:1.6,a:4,b:5})}))
      loose(WHITE,PLASTER,()=>n.sheet(f,[[u-w/2,y1],[u+w/2,y1],[u,top]],.06));loose('#363e45',GLASS,()=>n.sheet(f,[[u-.3,18],[u+.3,18],[u+.3,18.8],[u+.2,19.02],[u,19.1],[u-.2,19.02],[u-.3,18.8]],.08))
      loose(FRAME,PLAIN,()=>{block(f,u-.03,u+.03,18,19.05,.11);for(const y of [18.35,18.7])block(f,u-.3,u+.3,y,y+.04,.11)});loose(WHITE,PLAIN,()=>{arch(f,u,18.8,18.8,.33,.1,.14,8);block(f,u-w/2-.1,u+w/2+.1,y1-.08,y1+.1,.2);block(f,u-w/2-.1,u+w/2+.1,EAVES,EAVES+.18,.22)})
      loose(TILE,TILES,()=>{for(const s of [-1,1]){const l=[q(s*(w/2+.25),y1-.25,.35),q(0,top+.12,.35),q(0,top+.12,run(top)-.3),q(s*(w/2+.25),y1-.25,run(y1))];s<0?k.quad(...l):k.quad(...l.reverse())}})
      loose('#e2ded3',PLAIN,()=>{for(const s of [-1,1])k.beam(q(s*(w/2+.12),y1-.1,.12),q(0,top+.12,.12),.18,.3)});loose('#8f5a49',PLAIN,()=>k.beam(q(0,top+.18,.35),q(0,top+.18,run(top)-.3),.26,.18))
    }
    for(const f of [E,W])for(const u of [9.7,22.8])dormer(f,u)
    // Chimneys on the ridges and small roofs across the valleys.
    const stack=(e,q,l=1.9,w=1.4,h=1.3)=>{const [x,z]=P(e,q),g={...S.frame(0),x,z};k.using({ink:'#a88f80',kind:7},()=>{k.box(g,w,l,RIDGE-1.6,RIDGE+h);k.box(g,w+.2,l+.2,RIDGE+h-.05,RIDGE+h+.15)});loose('#2a2522',PLAIN,()=>k.box(g,w-.5,l-.5,RIDGE+h+.14,RIDGE+h+.18))}
    stack(third/2+.9,10.2);stack(third/2+.9,21.6);stack(third*2.5-.9,10.2);stack(third*2.5-.9,22.2);stack(third*1.5,.95,1,1,.5)
    for(const e of [third,third*2]){const a=P(e-3.6,19.4),b=P(e+3.6,19.4),f=face(a,b),q=(u,y,o)=>n.at(f,u,y,o);loose(TILE,TILES,()=>{k.quad(q(0,EAVES+2.6,1.4),q(7.2,EAVES+2.6,1.4),q(7.2,EAVES+5,0),q(0,EAVES+5,0));k.quad(q(7.2,EAVES+2.6,-1.4),q(0,EAVES+2.6,-1.4),q(0,EAVES+5,0),q(7.2,EAVES+5,0))});loose('#8f5a49',PLAIN,()=>k.beam(q(0,EAVES+5.05,0),q(7.2,EAVES+5.05,0),.28,.2))}
    // Skylights.
    loose('#495057',GLASS,()=>{for(const f of [E,W])for(const u of [15,16.2,17.5])for(const o of [-2.6]){const y=EAVES+2.6*(RIDGE-EAVES)/(third/2)+.12;k.quad(n.at(f,u-.2,y-.3,o+.24),n.at(f,u+.2,y-.3,o+.24),n.at(f,u+.2,y+.35,o-.2),n.at(f,u-.2,y+.35,o-.2))}})
    const [fx,fz]=P(third*1.5,E.long-3);p.banner(fx,fz,RIDGE-.2,{h:9.5,wide:2.9,high:1.7,ink:'#28449a',turn:60})
  })
  /* ---- Lantern ---- */
  story(['Lantern','Dachreiter'],['The open lantern of copper stands in the middle of the roofs, above the great halls.','Der offene Dachreiter aus Kupfer steht mitten über den Dächern, über den großen Sälen.'],()=>{
    const [x,z]=P(third*1.5,15.9);n.turned(x,z,[[1.75,20.3],[1.75,22.2],[2,22.35],[1.95,22.6],[1.62,23.3],[1.38,24.2],[1.3,24.9],[1.45,25],[1.45,25.12]],{n:8,turn:22.5,seams:8});n.turned(x,z,[[1.05,25],[1.05,25.05]],{n:8,turn:22.5})
    loose(COPPER,PLAIN,()=>{for(let i=0;i<8;i++){const a=(i+.5)/8*6.2832,b=(i+1.5)/8*6.2832,q=(t,r,y)=>[x+Math.sin(t)*r,y,z-Math.cos(t)*r];k.cone(x+Math.sin(a)*1.18,z-Math.cos(a)*1.18,.13,.11,25.05,27.6,7);k.beam(q(a,1.18,26),q(b,1.18,26),.08);k.beam(q(a,1.18,27.45),q(b,1.18,27.45),.14,.22);k.beam(q(a,1.18,25.1),q(b,1.18,26),.035);k.beam(q(b,1.18,25.1),q(a,1.18,26),.035)}k.cone(x,z,.3,.45,26.5,27,10);k.cone(x,z,.45,.1,27,27.3,10)})
    n.turned(x,z,[[1.55,27.5],[1.6,27.7],[1.12,28],[1.05,28.15],[1.36,28.5],[1.3,28.95],[.85,29.35],[.3,29.65],[.12,30.4],[.07,31]],{n:8,turn:22.5,seams:8});n.vane(x,z,30.9,2.6)
  })
  /* ---- Corner towers ---- */
  const tower=(x,z,turn,list)=>{
    const R=5.72,a=R*Math.cos(Math.PI/8),ring=(r=R)=>arc(x,z,r,turn+22.5,turn+382.5,8),f=b=>side(x,z,a,b+turn,4.3),mid=2.15,o=[]
    for(let b=0;b<360;b+=45){const [kind,extra]=list[b/45]||[],g=f(b)
      if(kind==='win')for(const y of [1.3,6.05,10.8])o.push(...win(g,y,[mid],{w:1.75}))
      if(extra!=='arch'&&kind!=='in')o.push([g.at(mid),-1.7,'round',1.15,.75,.75,'dark'])
      if(extra==='arch')o.push([g.at(mid),YARD-1,'round',2,2.6,.6,'door'])
    }
    k.using({ink:WHITE,kind:PLASTER},()=>k.solid(ring(),LAKE-2,15.8,{openings:o,under:false}));k.using({ink:STONE,kind:ASHLAR},()=>k.band(ring(),0,1e3,-.1,.16,LAKE-2,-2.1))
    for(let b=0;b<360;b+=45){const [kind,extra]=list[b/45]||[],g=f(b)
      if(kind==='high')closet(g,mid+.2,9.7,12.9);if(kind==='low')closet(g,mid,5,8.5)
      loose('#2c2f31',PLAIN,()=>n.sheet(g,[[mid-.2,15.1],[mid+.2,15.1],[mid+.2,15.6],[mid-.2,15.6]],.03))
      loose(IRONY,IRON,()=>{for(const u of [.75,1.15,3.2])block(g,u-.03,u+.03,13.5+(u>3?.2:0),14.6,.05,-.02);if(!kind)for(const y of [4.2,9])block(g,mid-1,mid+1.1,y,y+.06,.05,-.02)});if(!kind)ties(g,[[mid+.4,8.9],[mid-.3,4.3]])
      if(extra==='arch')loose(STONE,PLAIN,()=>arch(g,mid,YARD-1,YARD+.6,1.02,.32,.12,10))
    }
    // A bell-shaped roof of slate with a small iron lantern.
    n.turned(x,z,[[6.35,15.55],[5.35,16.35],[4.25,17.75],[3.1,19.75],[1.95,22.05],[.75,24.55],[.42,25.15]],{n:8,ink:SLATES,kind:SLATE,turn:turn+22.5});loose('#565b5e',PLAIN,()=>{const q=[[6.35,15.55],[5.35,16.35],[4.25,17.75],[3.1,19.75],[1.95,22.05],[.75,24.55]];for(const c of ring(1).map(([u,v])=>[u-x,v-z]))for(let i=0;i<5;i++)k.beam([x+c[0]*q[i][0],q[i][1]+.03,z+c[1]*q[i][0]],[x+c[0]*q[i+1][0],q[i+1][1]+.03,z+c[1]*q[i+1][0]],.16,.09)})
    n.turned(x,z,[[.62,24.95],[.62,25.2],[.42,25.5],[.38,25.6]],{n:8,ink:'#3a3e40',turn});loose('#3a3e40',IRON,()=>{for(let i=0;i<6;i++){const t=i/6*6.2832;k.cone(x+Math.sin(t)*.27,z-Math.cos(t)*.27,.05,.05,25.6,26.75,5)}k.cone(x,z,.16,.16,25.6,26.75,6)});n.turned(x,z,[[.4,26.7],[.42,26.8],[.2,27.1],[.06,27.8]],{n:8,ink:'#3a3e40'});loose(IRONY,IRON,()=>{k.cone(x,z,.04,.02,27.7,29.6,5);k.beam([x-.8,28.7,z],[x+.7,28.7,z],.05);k.beam([x-.8,28.7,z-.01],[x-.45,28.9,z],.05)})
  }
  // The faces of each tower from the north clockwise: with windows, with a closet high or low, blank, or hidden in the houses.
  story(['Towers and closets','Türme und Aborterker'],['Eight-sided towers with small cabinets stand at the four corners. The little boxes on brackets were privies that emptied into the lake; the low openings near the water were made for guns.','Achteckige Türme mit kleinen Kabinetten stehen an den vier Ecken. Die Kästchen auf Konsolen waren Aborte, die sich in den See leerten; die niedrigen Öffnungen nahe am Wasser waren für Geschütze gedacht.'],()=>{
    const w=['win'],q=['high'],l=['low'],b=[],i=['in']
    tower(-18.6,28.2,9,[b,w,l,w,q,b,w,i]);tower(-50.6,13,4,[i,i,w,w,b,q,w,l]);tower(-35,-20.6,4,[b,['win','arch'],b,i,i,w,q,w]);tower(-2.4,-5.4,4,[['win','arch'],b,w,q,b,i,i,b])
  })
  /* ---- The north front with the door ---- */
  story(['Door and stair turrets','Portal und Treppentürme'],['Over the door stand the arms of Duke John the Younger and his motto, from which the castle has its name: Gott gebe Glück mit Frieden, God grant fortune with peace.','Über der Tür stehen das Wappen Herzog Johanns des Jüngeren und sein Wahlspruch, der dem Schloss den Namen gab: Gott gebe Glück mit Frieden.'],()=>{
    for(const u of [third,third*2]){
      const [x,z]=N.at(u,-.7),b=N.turn,look=((Math.atan2(N.n[0],-N.n[1])*57.2958)+360)%360,small={n:1,w:.88,h:1.2,kind:'rect',over:false,sill:false,rim:0,frame:[FRAME,.07],bars:[4,5,FRAME],deep:.22,back:'pane'}
      k.using({ink:WHITE,kind:PLASTER},()=>n.round(x,z,2.35,-2.5,14.1,[[look+(u<17?-9:9),[[3,small],[7.5,small],[11.5,small]]]],{n:30}));loose(WHITE,PLAIN,()=>k.cone(x,z,2.4,2.55,13.8,14.1,30));n.turned(x,z,[[2.75,14.02],[2.5,14.3],[1.7,14.95],[.9,15.45],[.12,15.9]],{n:20,seams:14,ink:'#59625f'})
    }
    const u=DOOR;loose('#33414f',GLASS,()=>n.sheet(N,[[u-1.07,3.16],[u+1.07,3.16],...n.bow(u,3.16,2.14,.36,8)],.02));loose('#3f5f86',WOOD,()=>{block(N,u-1.07,u-.05,.05,2.65,-.18,-.26);block(N,u-1.07,u+1.07,2.6,2.72,-.1,-.26)});loose('#55402f',PLAIN,()=>{const q=n.bow(u,3.18,2.3,.4,8);for(let i=0;i<8;i++)k.beam(n.at(N,...q[i],.05),n.at(N,...q[i+1],.05),.16,.12);for(const s of [-1,1])block(N,u+s*1.13-.07,u+s*1.13+.07,.03,3.2,.08)})
    // The arms in sandstone.
    loose('#a59c86',PLAIN,()=>{block(N,u-1.25,u+1.25,4.45,5.6,.16);block(N,u-1.35,u+1.35,5.5,5.72,.26);block(N,u-1.3,u+1.3,4.95,5.03,.22);for(let i=0;i<4;i++)block(N,u-1.05+i*.62,u-.65+i*.62,5.08,5.45,.27);block(N,u-1.15,u+1.15,4.15,4.45,.1);for(let i=0;i<5;i++){const [x,z]=N.at(u-1.05+i*.52,.1);k.cone(x,z,.03,.12,3.95,4.2,6)}});loose('#5d594e',PLAIN,()=>{for(const s of [-.72,0,.72])block(N,u+s-.3,u+s+.3,4.52,4.9,.18)})
    // Two lions with shields on stone posts.
    for(const s of [-1,1]){const [x,z]=N.at(u+s*2.45,1.5),t=v=>[x+N.d[0]*v,z+N.d[1]*v];loose('#aaa08d',PLAIN,()=>{const g=N.frame(u+s*2.45,1.5);k.box(g,1,.85,-.05,.25);k.box(g,.75,.62,.25,1.2);k.box(g,.95,.8,1.2,1.4)});loose('#2b2c2c',PLAIN,()=>{const q=(a,b,y)=>{const c=t(a);return [c[0]+N.n[0]*b,y,c[1]+N.n[1]*b]};k.beam(q(s*.22,0,1.45),q(s*.02,0,2.3),.42,.36);k.beam(q(s*.1,0,2.2),q(-s*.1,0,2.72),.3,.3);const h=t(-s*.18);k.cone(h[0],h[1],.2,.24,2.55,2.72,8);k.cone(h[0],h[1],.24,.08,2.72,2.98,8);k.beam(q(-s*.05,.05,2.15),q(-s*.42,.05,2.3),.13);k.beam(q(-s*.1,-.08,1.95),q(-s*.42,-.05,1.95),.13);k.beam(q(s*.3,0,1.5),q(s*.5,0,2.2),.07);k.beam(q(s*.05,.12,1.42),q(-s*.25,.12,1.45),.16)})}
  })
  grounds(k,ground,{m,n,p,story,N,E,win,DOOR})
}

function grounds(k,ground,{m,n,p,story,N,E}){
  const {loose,block,arch,rows}=m,{person,tree,boat}=p,{roll}=k,u=(ink,kind,draw)=>k.using({ink,kind},draw)
  k.water(pond.map(([x,z])=>{const l=Math.hypot(x+60,z+190);return [x+(x+60)/l*1.5,z+(z+190)/l*1.5]}),LAKE)
  /* ---- Court on granite walls, terrace and the way down to the yard ---- */
  const court=[N.at(1,-1),N.at(33,-1),[-29,-22.4],[-23.4,-24.6],[-15.2,-28.2],[-10.2,-25.4],[-6.2,-17.2],[-6,-11]]
  u('#9f9385',ASHLAR,()=>k.solid(court,LAKE-1,.02,{top:['#a59e93',PAVING]}))
  const f=face([1.6,-53.4],[-12.8,-26.2]),q=(a,b,y)=>{const [x,z]=f.at(a,b);return [x,y,z]},level=a=>{const [x,z]=f.at(a);return YARD+(.05-YARD)*rise(x,z)}
  u('#9f9385',ASHLAR,()=>{for(let i=0;i<12;i++){const a=f.long*i/12,b=f.long*(i+1)/12,ya=level(a)+.03,yb=level(b)+.03,w=2.4;k.quad(q(a,w,ya),q(b,w,yb),q(b,-w,yb),q(a,-w,ya));k.quad(q(a,w,LAKE),q(b,w,LAKE),q(b,w,yb),q(a,w,ya));k.quad(q(b,-w,LAKE),q(a,-w,LAKE),q(a,-w,ya),q(b,-w,yb))}})
  loose('#c3bdb1',PLAIN,()=>{for(let i=0;i<12;i++){const a=f.long*i/12,b=f.long*(i+1)/12,ya=level(a)+.06,yb=level(b)+.06;k.quad(q(a,.4,ya),q(b,.4,yb),q(b,-.4,yb),q(a,-.4,ya))}})
  const hedge=(path,h=1.7,w=1.5,up=0)=>loose('#5c7636',LEAVES,()=>{for(let i=0;i<path.length-1;i++){const g=face(path[i],path[i+1]),c=Math.max(1,Math.round(g.long/3));for(let j=0;j<c;j++){const a=g.at(g.long*j/c-.1),b=g.at(g.long*(j+1)/c+.1),y=(p_)=>Math.max(ground(...p_),up?YARD+(.05-YARD)*rise(...p_):-9);const ya=y(a),yb=y(b);k.beam([a[0],ya+h/2-.2,a[1]],[b[0],yb+h/2-.2,b[1]],w,h+.4)}}})
  hedge([[-23.2,-26.6],[-15.8,-29.4],[-2,-54.4]],1.7,1.5,1);hedge([[-9.4,-26],[4.9,-51.6]],1.7,1.5,1);hedge([[1.3,-24.8],[8.5,-41.8]],1.1,1.2);hedge([[-19,-34],[-7,-57]],.9,1);hedge([[-2.6,-28.6],[5.6,-46]],.7,.8)
  loose('#a9a095',PLAIN,()=>{for(const [x,z] of [[-4.6,-32],[.2,-42]])k.band(arc(x,z,1.4,0,360,14),0,1e3,-.25,0,YARD-.1,YARD+.25)})
  // Lamps on stone posts, a white bench, railing round the court.
  const lamp=(x,z,y)=>{loose('#9f978a',PLAIN,()=>k.cone(x,z,.26,.22,y-.3,y+1.15,8));loose('#26292b',IRON,()=>{k.cone(x,z,.05,.05,y+1.1,y+1.6,5);k.cone(x,z,.13,.22,y+1.6,y+2.1,6);k.cone(x,z,.28,.1,y+2.1,y+2.35,6);k.cone(x,z,.1,.02,y+2.35,y+2.6,6)})}
  for(const s of [-3,3]){const [x,z]=f.at(f.long-1.2,s);lamp(x,z,0)}for(const s of [-1,1]){const [x,z]=N.at(17.05+s*4.6,3);lamp(x,z,0)}
  const rail=(path,y=0)=>loose('#3a3d3f',IRON,()=>{for(let i=0;i<path.length-1;i++){const g=face(path[i],path[i+1]),c=Math.max(1,Math.round(g.long/2));for(const v of [.45,.95])k.beam([path[i][0],y+v,path[i][1]],[path[i+1][0],y+v,path[i+1][1]],.05);for(let j=0;j<=c;j++){const [x,z]=g.at(g.long*j/c);k.cone(x,z,.04,.035,y,y+1.05,5)}}})
  rail([[-29,-22],[-23.4,-24.2],[-16.4,-27.3]]);rail([[-9.6,-24.8],[-6.6,-17],[-6.3,-11.6]])
  loose('#eeece6',PLAIN,()=>{const [x,z]=N.at(8.6,3.2),g=N.frame(8.6,3.2);k.box(g,2,.45,.42,.48);k.box({...g,x:x-N.n[0]*.25,z:z-N.n[1]*.25},2,.06,.5,.95);for(const s of [-.85,.85])k.box({...g,x:x+N.d[0]*s,z:z+N.d[1]*s},.08,.4,0,.42)})
  const terrace=[E.at(21.6,.1),E.at(21.6,4.4),E.at(25,6.4),[-8.6,6.2],[-1.8,4],[4.3,-.4],[5,-3],[-1,-4],E.at(32,.1)];u('#9f9385',ASHLAR,()=>k.solid(terrace,LAKE-1,-2.04,{top:['#b5aa99',PAVING]}));rail(terrace.slice(1,6),-2.04)
  loose('#b5402f',4,()=>{const [x,z]=E.at(23.4,4);k.cone(x,z,.05,.05,-2,.6,5);k.cone(x,z,.35,.05,-.9,.7,8)});loose('#e9e6dd',9,()=>{for(const [a,b] of [[25.4,4.2],[29.6,5]]){const [x,z]=E.at(a,b);k.cone(x,z,.05,.05,-2,1,5);k.cone(x,z,.4,.05,-.5,1,8)}})
  /* ---- The yard ---- */
  loose('#b6aa95',PAVING,()=>k.lid([[8.5,-93],[-.2,-58.5],[1,-50],[10,-47],[50.5,-37.8],[59,-80],[22.5,-89],[21,-91]],YARD+.06))
  const leaf='#e8e5da',sash={n:1,w:1.15,h:1.6,kind:'rect',over:false,sill:false,rim:0,frame:[leaf,.09],bars:[2,3,leaf],deep:.16},list=(a,b,s)=>Array.from({length:Math.max(1,Math.floor((b-a)/s)+1)},(_,i)=>a+i*s)
  story(['Outbuildings','Wirtschaftshof'],['The low white wings belonged to the farm of the castle. The gate house stands over the way to the town; the taller house with the curved gable was built for the gentlemen of the court.','Die niedrigen weißen Flügel gehörten zum Wirtschaftshof des Schlosses. Das Torhaus steht über dem Weg zur Stadt; das höhere Haus mit dem geschweiften Giebel war für die Kavaliere des Hofes bestimmt.'],()=>{
    const y=YARD,o=l=>[[y+.9,list(2,l-2,2.9),sash]],white={ink:'#ebe8df',kind:PLASTER,roof:'#c06c4c'}
    const wing=(a,b,deep,h=3.1,t=7.4,more={})=>{const g=Math.hypot(b[0]-a[0],b[1]-a[1]);return n.house(a,b,deep,y-1.5,y+h,y+t,{...white,front:o(g),back:o(g),...more})}
    wing([60.3,-38.2],[65.1,-59.8],10.5);wing([66.3,-65.1],[71.7,-89],10.5);wing([22.6,-90.4],[60.4,-81.8],9.4,3.1,7.2,{doors:[[y+.05,[5,20,29],{n:1,w:1.5,h:2.3,kind:'round',over:false,sill:false,back:'door'}]],front:[[y+.9,[2.2,8,11,14,17,23,26,32.5,35.5],sash]]});wing([7.1,-93.7],[20.7,-90.8],9.6,3.1,7)
    // Gate house with its gables to both sides.
    const out=face([65.1,-59.6],[66.3,-65.3]),into=face([56,-67.6],[54.8,-61.9]);u('#ebe8df',PLASTER,()=>{for(const g of [out,into]){const e=.9;k.solid([g.at(0,e),g.at(g.long,e),g.at(g.long,-5.2),g.at(0,-5.2)],y-1.5,y+5,{openings:rows(g.part(0,g.long,e),[[y+.02,[g.long/2],{n:1,w:3,h:4.1,kind:'round',over:false,sill:false,back:'dark',deep:.9}]])});k.plate(g.frame(g.long/2,e-.3),[[-g.long/2,y+5],[g.long/2,y+5],[0,y+8.6]],[],.6);loose('#dcd8cc',PLAIN,()=>{const w=g.part(0,g.long,e);block(w,-.1,g.long+.1,y+4.9,y+5.1,.15);arch(w,g.long/2,y,y+2.62,1.55,.25,.12,14);for(const s of [-1,1])k.beam(n.at(w,g.long/2+s*3,y+5,.02),n.at(w,g.long/2,y+8.8,.02),.3,.25);arch(w,g.long/2,y+6.5,y+6.5,.45,.12,.08,12,0,360)});loose('#33393e',GLASS,()=>{const w=g.part(0,g.long,e);k.polygon(Array.from({length:14},(_,i)=>n.at(w,g.long/2+Math.cos(i/14*6.2832)*.44,y+6.5+Math.sin(i/14*6.2832)*.44,.03)))})}})
    m.saddle([65.1,-59.6],[66.3,-65.3],[54.8,-61.9],[56,-67.6],out.at(out.long/2,.6),into.at(into.long/2,.6),y+5,y+8.6,{ink:'#c06c4c',kind:TILES,over:.2})
    // House of the gentlemen: twelve windows, a curved gable in the middle.
    const a=[-.3,-58],b=[10.2,-92.2],g=face(a,b),top=[[y+4.6,list(2.3,34,2.85),sash]];n.house(a,b,12.4,y-1.5,y+7.2,y+12.4,{...white,hip:4.5,front:[[y+1,list(2.3,34,2.85).filter((_,i)=>i!==2&&i!==9),{...sash,h:1.8}],...top],back:[[y+1,list(2.3,34,2.85),sash],...top],doors:[[y+.05,[8,27.95],{n:1,w:1.25,h:2.4,kind:'rect',over:false,sill:false,back:'door'}]]})
    const c=g.long/2;u('#ebe8df',PLASTER,()=>{k.solid([g.at(c-2.1,.12),g.at(c+2.1,.12),g.at(c+2.1,-3),g.at(c-2.1,-3)],y+7.1,y+10.6,{openings:rows(g.part(0,g.long,.12),[[y+8.1,[c],sash]])});k.plate(g.frame(c,-.13),[[-2.1,y+10.6],[2.1,y+10.6],[1.9,y+11.1],[1.2,y+11.4],[1.1,y+12.3],[.75,y+13],[.7,y+13.9],[0,y+14.5],[-.7,y+13.9],[-.75,y+13],[-1.1,y+12.3],[-1.2,y+11.4],[-1.9,y+11.1]],[],.5)});loose('#dcd8cc',PLAIN,()=>{block(g,c-2.2,c+2.2,y+10.5,y+10.68,.24);block(g,c-1,c+1,y+12.4,y+12.55,.22);block(g,c-.3,c+.3,y+11.2,y+12,.15)})
    m.saddle(g.at(c-2.1,0),g.at(c+2.1,0),g.at(c-2.1,-5),g.at(c+2.1,-5),g.at(c,-.2),g.at(c,-5),y+10.4,y+12,{ink:'#c06c4c',kind:TILES,over:.15})
    for(const [q_,s] of [[g,[8,14,22,29]]])for(const v of s)u('#cfc6b6',PLASTER,()=>k.box(q_.frame(v,-6.2),.9,.8,y+11.6,y+13.6))
    for(const [x,z] of [[30,-93.3],[46,-89.7],[62,-50],[66.5,-76]])u('#cfc6b6',PLASTER,()=>k.box({...g.frame(0),x,z},.9,.8,y+6,y+8.4))
    loose('#5b4a35',PLASTER,()=>{for(const [d,r] of [[g,g.long],[face([22.6,-90.4],[60.4,-81.8]),38]])block(d,0,r,y-.1,y+.35,.04)})
  })
  // Bridge to the town with two arches of granite, and the wooden one in the north.
  {const g=face([74,-58.2],[99,-52.6]),mid=g.long/2,w=2.6;u('#a59a8b',ASHLAR,()=>{const r=[g.at(0,w),g.at(g.long,w),g.at(g.long,-w),g.at(0,-w)];k.solid(r,LAKE-2,YARD+.1,{top:['#a9a196',PAVING],openings:[g.part(0,g.long,w),(()=>{const [a,b]=[g.at(g.long,-w),g.at(0,-w)];return face(a,b)})()].flatMap(h=>[mid-4,mid+4].map(v=>[h.at(v),LAKE-.5,'round',2.6,1.75,1.2,'dark']))})});rail([g.at(0,w-.2),g.at(g.long,w-.2)],YARD+.1);rail([g.at(0,-w+.2),g.at(g.long,-w+.2)],YARD+.1)
    const h=face([35.2,-105.5],[47,-142.5]);loose('#7d6d59',WOOD,()=>k.solid([h.at(0,1.2),h.at(h.long,1.2),h.at(h.long,-1.2),h.at(0,-1.2)],YARD-.35,YARD-.1));rail([h.at(0,1.1),h.at(h.long,1.1)],YARD-.1);rail([h.at(0,-1.1),h.at(h.long,-1.1)],YARD-.1)}
  /* ---- Limes cut to a block, reeds, trees and the wooded shores ---- */
  loose('#4f7030',LEAVES,()=>{const g=face([10,-47.5],[48,-38]);for(let i=0;i<7;i++){const a=g.at(3+i*5.4,-2),b=g.at(3+i*5.4+5.2,-2);k.beam([a[0],YARD+4.2,a[1]],[b[0],YARD+4.2,b[1]],7.5,3.6)}});loose('#5d4a35',WOOD,()=>{const g=face([10,-47.5],[48,-38]);for(let i=0;i<8;i++)for(const s of [-4.4,.4]){const [x,z]=g.at(4+i*5,s);k.cone(x,z,.25,.2,YARD-.2,YARD+2.8,6)}})
  loose('#9a9a5c',LEAVES,()=>{const path=[[5.6,-16.5],[8,-22],[14.4,-36.6],[32.2,-33.8],[45.9,-27.4]];for(let i=0;i<path.length-1;i++){const g=face(path[i],path[i+1]);for(let j=0;j<g.long*5;j++){const [x,z]=g.at(roll()*g.long,(roll()-.35)*4);k.cone(x,z,.12,.02,LAKE-.2,LAKE+1.1+roll()*.9,4,{under:false})}}})
  const greens=['#4c6630','#587338','#446029','#5f7a3c'],leafy=()=>greens[Math.floor(roll()*4)]
  for(const [x,z,h] of [[60,-29.5,7],[66,-31,8],[70,-38,7],[53,-31,5],[73,-48,6],[76,-72,9],[78,-86,10],[64,-101,9],[48,-104,8],[70,-98,10],[-3,-105,6],[13,-85,7],[63.8,47,8],[60.8,47.8,5],[112,-60,14],[109,-40,12],[92,-128,14],[100,-90,16],[104,-72,15],[96,-106,15]])tree(x,z,{h,ink:leafy()})
  for(let i=0;i<1500;i++){const a=roll()*6.2832,d=110+roll()**.7*600,x=-60+Math.cos(a)*d,z=-150+Math.sin(a)*d*1.15,o=water.near(x,z);if(!water.wet(x,z)&&o>3&&!(x>118&&z>-260&&z<330&&roll()<.93))tree(x,z,{h:12+roll()*8,kind:'crown',ink:leafy()})}
  const coats=['#7d2f2a','#39506b','#5a6a4a','#8a7a66','#40404a','#a88a3e'];for(const [x,z,t,y] of [[-17,-17,200,.03],[-15.8,-18.2,210,.03],[-22,-20,150,.03],[-11,-14,300,.03],[14,-62,40],[16,-60,220],[34,-66,100],[40,-55,300],[52,-74,20],[24,-80,160]])person(x,z,t,{coat:coats[Math.floor(roll()*6)],y:y??YARD+.06})
  boat(-120,-60,LAKE,30,{long:4.5,sail:'#f1ede2'})
}

export const castle={
  id:'gluecksburg',name:['Glücksburg Castle','Schloss Glücksburg'],place:['Germany','Deutschland'],spot:[9.5439,54.832],zero:24,dem:'gluecksburg',usual:2025,seed:17,reach:170,
  soil:{uGrass:'#647f3c',uDry:'#7f8a4a',uSoil:'#7d7058',uRock:'#7f7a62',uTree:'#435a2c'},sun:[150,40],air:['#86acd2','#dbe4e6'],haze:.00014,
  stages:[[2025,['Today','Heute'],['The castle of 1587 in its lake, with the outbuildings on the island before it.','Das Schloss von 1587 in seinem Teich, mit dem Wirtschaftshof auf der Insel davor.']]],
  home:[[-22,7,0],128,13,118],cover:[[-25,9,4],136,10,92],mini:{view:[[-26,10,5],150,20,100],foot:-4},
  sights:[
    [['South front','Südseite'],[-33,8,19],205,4,72],[['North front and door','Nordseite und Portal'],[-20,8,-10],27,6,52],[['East front','Ostseite'],[-10,8,11],108,6,66],[['West front','Westseite'],[-42,8,-3],285,6,68],
    [['Lantern and roofs','Dachreiter und Dächer'],[-26,20,4],62,32,52],[['Door with the lions','Portal mit den Löwen'],[-20.2,3,-10],25,4,17],[['Castle yard','Wirtschaftshof'],[28,1,-66],215,26,95],[['From above','Von oben'],[-8,0,-30],165,42,220]
  ],
  cuts:[],
  story:[
    ['Cistercian monks from Guldholm founded the abbey of Ryd here in 1209. In 1582 it came to Duke John the Younger of Sønderborg. He had it pulled down and Nikolaus Karies build a castle on its place until 1587. The builders dammed a stream, so that the walls now rise straight from a lake.','Zisterzienser aus Guldholm gründeten hier 1209 das Kloster Ryd. 1582 kam es an Herzog Johann den Jüngeren von Sonderburg. Er ließ es abreißen und Nikolaus Karies bis 1587 an seiner Stelle ein Schloss bauen. Man staute einen Bach, sodass die Mauern heute gerade aus einem See aufsteigen.'],
    ['The line of dukes ended in 1779. In 1825 Frederik VI gave the castle to Vilhelm, father of the later King Christian IX, whose children sat on the thrones of Denmark, Greece, Britain and Russia. Frederik VII of Denmark spent his summers here from 1857 and died in the castle in 1863.','Die Linie der Herzöge erlosch 1779. 1825 überließ Friedrich VI. das Schloss Wilhelm, dem Vater des späteren Königs Christian IX., dessen Kinder auf den Thronen von Dänemark, Griechenland, Großbritannien und Russland saßen. Friedrich VII. von Dänemark verbrachte hier ab 1857 die Sommer und starb 1863 im Schloss.']
  ],
  themes:[],
  sources:[['lex.dk: Lyksborg','https://lex.dk/Lyksborg_Slot'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Walls, towers, island and lake follow OpenStreetMap; heights were read by scale from straight views of the south and north fronts, windows from photographs of every side and from the air. Expected error of the heights: about one metre. The outbuildings are simplified, their windows evenly spaced. Inside there are no rooms.','Mauern, Türme, Insel und See folgen OpenStreetMap; die Höhen sind im Maßstab aus geraden Ansichten der Süd- und Nordseite abgelesen, die Fenster nach Fotos aller Seiten und aus der Luft gezeichnet. Erwarteter Fehler der Höhen: rund ein Meter. Der Wirtschaftshof ist vereinfacht, seine Fenster stehen in gleichen Abständen. Innen gibt es keine Räume.'],
  land,build
}
