import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,spot} from './timber.js'
import {arc,ASHLAR,at,frame,GLASS,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,SLATE,WATER,within} from './kit.js'

// Walls and roofs from the survey, fronts, towers, the inner court and the square by hand after plates of 1906.
const STONE='#d6c49b',TRIM='#e2d3b0',PALE='#e2d6b8',SHADE='#b39f78',BLUE='#686b6c',BRONZE='#5f7f70',GREEN='#5f7c3d',DARK='#2f2c28',WHITE='#e6e2d6'
const make=k=>carpenter(k,{stone:STONE,trim:TRIM,roof:BLUE,bar:'#e3ddcd'})
/** The four floors of the palace: sills of the windows, and the string courses with panels under them. */
const SILLS=[[7.2,2],[12.15,2.5],[17.45,2.6],[23.9,2.1]],COURSES=[11,16.25,22.6]
/** Fronts of the palace, left to right as somebody sees them who stands before them. */
const eastNorth=F([31,-7.4],[16.2,-12.1]),westNorth=F([-17,-20.6],[-32.1,-24.7]),eastOut=F([28.1,3.3],[31.7,-6.4]),eastIn=F([14.7,-10.4],[12.9,-3.4]),westIn=F([-18.6,-11.3],[-16.6,-18.1]),westOut=F([-33.3,-24.2],[-35.6,-14.4]),eastBack=F([13.2,-.3],[25.2,3.3]),westBack=F([-34.3,-12.8],[-20.5,-9.1])
const wings=[[F([13.2,-.5],[7.4,14.3]),4],[F([6,18],[1.2,30.2]),3],[F([-29.4,22.4],[-25.7,9.4]),3],[F([-24.6,5.6],[-20.4,-9.2]),4],[F([-22,25.6],[-29,23.6]),2],[F([.1,31.3],[-9.7,28.8]),2]]
const outer=[[F([6.9,50.1],[25.3,3.1]),14],[F([-34.2,-13],[-48.3,36.8]),14]]
const tower=F([-11.6,26.4],[-19.1,24.3]),lantern=[F([-11.6,29],[-20.8,26.6]),F([-20.8,26.6],[-22.8,35.1]),F([-22.8,35.1],[-13.6,37.5]),F([-13.6,37.5],[-11.6,29])]
const altane=F([3.4,51],[-4.1,70.7]),gate=F([-28,76],[-13.2,81.2]),even=(f,n)=>Array.from({length:n},(_,i)=>f.long*(i+.5)/n),before=(f,d)=>({...f,at:(u,o=0)=>f.at(u,o+d)})

function openings(k,ground){
  const m=make(k),{block,loose,arch,pane,round,door,balustrade,pillar,ledge}=m,list=[],put=(...o)=>o.forEach(q=>list.push(...q))
  /** Two lights with a stone post between them under a straight hood, as on all fronts of the 19th century. */
  const pair=(f,u,y,h,w=.66)=>{put(pane(f,u,y,w,h,{n:2,gap:.24,bars:[1,3],frame:.18}));loose(TRIM,PLAIN,()=>{block(f,u-w-.42,u+w+.42,y+h+.18,y+h+.36,.2);block(f,u-.12,u+.12,y,y+h,.1)})}
  /** A string course: two ledges with a row of upright panels between them. */
  const course=(f,y,a=0,b=f.long,step=.95)=>loose(TRIM,PLAIN,()=>{block(f,a-.05,b+.05,y-.16,y+.08,.26);block(f,a-.05,b+.05,y-1.12,y-.94,.2);const n=Math.max(1,Math.round((b-a)/step));for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;block(f,Math.max(a,u-.07),Math.min(b,u+.07),y-.94,y-.16,.12)}})
  const base=(f,a=0,b=f.long)=>loose(SHADE,PLAIN,()=>block(f,a-.05,b+.05,4,ground(...f.at((a+b)/2,1))+.75,.16))
  // The two pavilions.
  for(const [f,places,main] of [[eastNorth,[3.7,7.95,12.2],1],[westNorth,[3.6,7.85,12.1],1],[eastOut,[2.8,7.4]],[westOut,[2.8,7.4]],[eastIn,[2,5.4]],[westIn,[1.8,5.2]]]){
    base(f);for(const y of COURSES)course(f,y);loose(TRIM,PLAIN,()=>{block(f,-.1,f.long+.1,27.7,28.05,.2);block(f,-.15,f.long+.15,28.05,28.5,.5,-.1,.25);for(let u=.4;u<f.long;u+=.62)block(f,u-.1,u+.1,27.45,27.75,.22)})
    for(const [y,h] of SILLS.slice(1))for(const u of places)if(!main||u!==places[1]||y>23)pair(f,u,y,h)
    if(!main){for(const u of places)pair(f,u,...SILLS[0],.55);continue}
    // The middle of the front: a balcony on corbels, pairs of columns that carry a second one, and arms above.
    const u=places[1],b=before(f,1.25);if(f===eastNorth)put(door(f,u,ground(...f.at(u,1)),1.5,3.2,'rect'));else pair(f,u,7.1,2.1)
    put(pane(f,u,11.2,1.5,3.5,{bars:[2,5]}),pane(f,u,16.4,1.4,3.3,{bars:[2,5]}))
    loose(TRIM,PLAIN,()=>{for(const [y,r] of [[11,2.35],[16.25,2.2]]){block(f,u-r,u+r,y-.3,y+.02,1.42);for(const s of [-1,1]){block(f,u+s*(r-.35)-.2,u+s*(r-.35)+.2,y-1.4,y-.3,1.1,-.05,.1);block(f,u+s*.8-.14,u+s*.8+.14,y-1.1,y-.3,.8,-.05,.1)}}
      for(const s of [-1,1])for(const d of [1.25,1.75]){k.column(...f.at(u+s*d,1.05),.16,11,15.4,{n:9});k.box(frame(...f.at(u+s*d,1.05)),.45,.45,15.3,15.6)}
      block(f,u-.7,u+.7,20.1,21.4,.22);block(f,u-.35,u+.35,21.3,21.75,.3);for(const s of [-1,1])k.cone(...f.at(u+s*.95,.05),.36,.2,20.1,21.5,7);for(const s of [-1,1])block(f,u+s*1.35-.13,u+s*1.35+.13,16.3,20,.16)})
    balustrade(b,u-2.3,u+2.3,11,{h:.95,step:.3,every:2.3,ink:TRIM});balustrade(b,u-2.15,u+2.15,16.25,{h:.95,step:.3,every:2.2,ink:TRIM})
  }
  for(const [f,places] of [[eastBack,[3,7,10.4]],[westBack,[3.4,7.2,11]]]){loose(TRIM,PLAIN,()=>block(f,-.1,f.long+.1,28.05,28.5,.5,-.1,.25));for(const u of places)pair(f,u,24.4,1.8)}
  // Wings and the middle building towards the forecourt.
  for(const [f,n] of wings){base(f);course(f,COURSES[0]);course(f,COURSES[1]);loose(TRIM,PLAIN,()=>block(f,0,f.long,21.35,21.65,.14));for(const u of even(f,n))for(const [y,h] of SILLS.slice(0,3))pair(f,u,y,h)}
  for(const [f,n] of outer){base(f);course(f,COURSES[0]);course(f,COURSES[1]);for(const u of even(f,n))for(const [y,h] of SILLS.slice(0,3))pair(f,u,y,h,.58)}
  // The clock tower over the two gateways.
  {
    const f=tower,L=f.long;base(f,0,.5);base(f,L-.5,L);for(const u of [2.05,L-2.05]){put([[f.at(u),ground(...f.at(u,1))-.1,'round',2.3,3.9,1.4,'dark']]);loose(TRIM,PLAIN,()=>arch(f,u,6,ground(...f.at(u,1))+2.65,1.17,.32,.16,12));for(const [y,h] of [[12.15,2.5],[17.45,2.3],[23.6,1.4],[26.2,1.5]])pair(f,u,y,h,.6)}
    course(f,11);course(f,16.25);course(f,22.6);balustrade(before(f,.5),0,L,10.95,{h:1,step:.34,every:2.5,ink:TRIM});loose(TRIM,PLAIN,()=>{block(f,0,L,10.6,10.95,.7);block(f,-.4,L+.4,28.6,28.9,.2);for(let u=.2;u<L;u+=.55)block(f,u-.12,u+.12,28.9,29.5,.24);block(f,-.6,L+.6,29.5,30,.45,-.1,.28)})
  }
  for(const f of lantern){
    const c=f.long/2;for(const d of [-2.1,-.7,.7,2.1]){put([[f.at(c+d),32.7,'pointed',.95,3.6,.5,'dark']]);loose(TRIM,PLAIN,()=>{block(f,c+d-.6,c+d-.47,32.7,35.6,.12);block(f,c+d+.47,c+d+.6,32.7,35.6,.12);block(f,c+d-.03,c+d+.03,32.7,35.8,-.1,-.25);arch(f,c+d,35.5,35.5,.48,.13,.12,8)})}
    loose(TRIM,PLAIN,()=>{block(f,-.1,f.long+.1,32,32.55,.18);block(f,-.15,f.long+.15,36.7,37,.2);block(f,-.25,f.long+.25,38.2,38.7,.45,-.1,.2)})
  }
  // The outer fronts of the south: older and plainer, with gables; the gate in the Steingasse.
  {
    const s=(f,places,rows,w=.5)=>{for(const [y,h] of rows)for(const u of places)pair(f,u,y,h,w)},R=[[7.6,1.7],[12,1.9]],west=F([-48.2,36.8],[-54.1,66.3]),a=F([-53.6,67],[-33.2,74.2]),b=F([-33.2,74.2],[-28,76]),d=F([-13.3,81.5],[-2.8,85.5]),e=F([-2.7,85.3],[10.1,51.4]),court=[F([-10.1,71.6],[-25,66.5]),F([-30.2,64.6],[-43.5,59.9])]
    s(west,even(west,8),[[6.2,1.7],[10.8,1.9],[15.3,1.7]]);s(a,even(a,6),[[7,1.7],[11.8,1.9]]);s(b,[1.4,4],R);s(d,even(d,3),[[7.8,1.7],[12.4,1.9],[17.2,1.9]]);s(e,even(e,10),[[7.9,1.9],[12.6,2.2],[17.6,2.1]]);s(gate,[8.5,11,13.6],R);s(gate,[2.2,5.4],[[13.2,1.7]])
    for(const f of court){s(f,even(f,4),[[12,1.8]]);s(f,f===court[0]?[1.9,5.9,9]:even(f,4),[[7.8,1.6]])}
    for(const [f,u] of [[a,2.7],[a,13.6],[b,2.5],[gate,7.9],[court[0],7.8],[court[1],7.9]])put(pane(f,u,17,.6,1.4,{n:2,gap:.18,bars:[1,3]}))
    for(const f of [west,a,b,gate,d,...court])loose(TRIM,PLAIN,()=>block(f,0,f.long,11,11.25,.14))
    // Portal: an arch between pillars, over it the arms with two figures; beside it a small door.
    const u=3.6,y=ground(...gate.at(u,1)),g=gate;put([[g.at(u),y-.1,'round',3,4.2,1.5,'dark'],[g.at(7.1),y,'round',1.1,2.5,.6,'door']])
    loose(PALE,PLAIN,()=>{arch(g,u,y,y+2.6,1.52,.3,.22,14);for(const q of [-1,1]){block(g,u+q*2.2-.32,u+q*2.2+.32,y,y+2.5,.42);block(g,u+q*2.2-.25,u+q*2.2+.25,y+2.5,y+4.5,.3);k.cone(...g.at(u+q*1.7,.45),.4,.15,y,y+.7,7)}block(g,u-2.6,u+2.6,y+4.5,y+4.9,.4);block(g,u-2.7,u+2.7,y+4.9,y+5.3,.75,-.1,.42)
      block(g,u-.7,u+.7,y+5.3,y+7,.3);block(g,u-.85,u+.85,y+7,y+7.25,.42);for(const q of [-1,1])k.beam(spot(g,u+q*.9,.3,y+6.4),spot(g,u+q*2.2,.35,y+5.5),.55,.35);arch(g,7.1,y,y+1.95,.56,.25,.16,10);block(g,6.2,8,y+3,y+3.3,.4)});m.figure(...spot(g,u,.2,y+7.2),1.5,{ink:PALE,turn:160,n:7})
    // Inner court: the south side of the middle building.
    const n=[[F([-41.6,39.1],[-26.7,43.1]),4],[F([-24.6,43.7],[-17,45.7]),2],[F([-14.9,46.3],[-2.8,49.6]),4]];for(const [f,c] of n){for(const v of even(f,c))for(const [q,h] of SILLS.slice(0,3))if(!(f===n[1][0]&&q<8))pair(f,v,q,h,.56);loose(TRIM,PLAIN,()=>{for(const q of [11,16.25])block(f,0,f.long,q-.2,q,.18)})}
    const p=n[1][0];for(const v of [1.9,5.7]){put([[p.at(v),ground(...p.at(v,1))-.1,'round',2.3,3.7,1.4,'dark']]);loose(TRIM,PLAIN,()=>arch(p,v,6,ground(...p.at(v,1))+2.45,1.17,.28,.14,10))}
    const w=F([-44,50.7],[-42.5,43.4]);s(w,[1.9,5.2],[[7.2,1.7],[12,1.9],[16.2,1.6]])
  }
  // The Altane: arches of rough stone, above them a gallery of half columns, on top the plastered floor of 1812.
  {
    const f=altane,L=f.long,y=ground(...f.at(L/2,2)),n=7,e=L/n,quarter=[0,30,60,90,120,150]
    for(let i=0;i<n;i++){
      const u=(i+.5)*e;put([[f.at(u),y+.1,'round',1.7,3.7,.7,'door']]);loose(PALE,PLAIN,()=>{for(const a of quarter)arch(f,u,y+2.95,y+2.95,.87,.62,a%60?.12:.2,2,a+1,a+29);block(f,u-.2,u+.2,y+3.75,y+4.4,.4)})
      put([[f.at(u),12.05,'round',1.25,3.5,.6,'dark']]);loose('#8c8a78',PLAIN,()=>{for(let q=12.15;q<15.1;q+=.2)block(f,u-.6,u+.6,q,q+.12,-.3,-.45)});loose(PALE,PLAIN,()=>{arch(f,u,12,14.93,.65,.34,.16,10);block(f,u-.15,u+.15,15.5,16.1,.32)})
      balustrade(before(f,.45),u-e/2+.35,u+e/2-.35,11.4,{h:.95,step:.24,every:9,ink:PALE,pier:.2});put(pane(f,u,18.05,1.15,2,{bars:[2,4],frame:.2}));loose(PALE,PLAIN,()=>block(f,u-.9,u+.9,17.75,17.9,.28))
    }
    loose(PALE,PLAIN,()=>{
      for(let i=0;i<=n;i++){const u=Math.max(.35,Math.min(L-.35,i*e));for(let j=0;j<5;j++)block(f,u-.5,u+.5,y+j*.56,y+j*.56+.5,.26);block(f,u-.6,u+.6,y+2.8,y+3.05,.36);block(f,u-.2,u+.2,10.4,11,.45);block(f,u-.38,u+.38,11.35,12.35,.55);k.column(...f.at(u,.28),.2,12.35,16,{n:9});block(f,u-.34,u+.34,15.9,16.3,.5)}
      block(f,0,L,11,11.35,.62);block(f,0,L,16.3,16.75,.34);block(f,-.1,L+.1,16.75,17.05,.62);block(f,0,L,20.9,21.2,.3);for(let u=.25;u<L;u+=.75)block(f,u-.12,u+.12,21.2,21.65,.75);block(f,-.1,L+.1,21.65,22,1.05)
    })
  }
  // The arcade on the Schlossplatz: three arches into the vaulted hall, a room for the guard on each side.
  {
    const hall=F([66.5,-80.4],[68.7,-68.7]),rooms=[F([64.3,-86.3],[65.4,-80.6]),F([67.7,-68.1],[68.7,-62.5])],y=ground(63,-75)
    for(const u of [2,5.95,9.9]){put([[hall.at(u),y,'round',3.1,5.2,2.6,'stone']]);loose(TRIM,PLAIN,()=>{arch(hall,u,y,y+3.65,1.56,.34,.14,14);block(hall,u-.2,u+.2,y+5,y+5.7,.22)})}
    for(const f of rooms){const u=f.long/2;put([[f.at(u),y+.9,'round',1.9,3.4,.4,'pane']]);loose(TRIM,PLAIN,()=>{arch(f,u,y+.9,y+3.35,.97,.3,.14,12);for(const v of [.3,f.long-.3])block(f,v-.3,v+.3,y,y+6.4,.14)})}
    for(const f of [hall,...rooms])loose(TRIM,PLAIN,()=>{ledge(f,0,f.long,y+6.6,.3,.25);block(f,0,f.long,y-1,y+.5,.12)});balustrade(hall,0,hall.long,14.62,{h:.9,step:.36,every:3.9,ink:TRIM});for(const f of rooms)balustrade(f,0,f.long,14.62,{h:.9,step:.36,every:2.8,ink:TRIM})
  }
  return list
}

/** The open court before the palace and the closed one behind it: gravel and stones, no trees. */
const FORE=[[-20,-22],[-28,24],[-9,31],[4,31],[16,-6],[34,-14],[16,-26]],COURT=[[-43,43],[-3,51],[2,53],[-5,71],[-10,72],[-43,60]]
/** Edge of the terrace above the square, from north to south, and the terrace behind it. */
const EDGE=[[53.8,-134],[57.6,-117],[63.2,-99]],SOUTH=[[73.6,-52.8],[74.6,-40],[76.2,-17.5]]

function more(k,ground,p,data){
  pave(data,FORE);pave(data,COURT)
  const m=make(k),{block,loose,arch,sheds,balustrade,figure,chimney,flag}=m,slate=draw=>k.using({ink:BLUE,kind:SLATE},draw),stone=(draw,ink=STONE)=>k.using({ink,kind:ASHLAR},draw)
  /** Lace of small lilies along the top of a wall. */
  const lace=(f,a,b,y,step=.92)=>loose(TRIM,PLAIN,()=>{block(f,a,b,y,y+.16,.3,.12);const n=Math.max(1,Math.round((b-a)/step));for(let i=0;i<n;i++){const u=a+(b-a)*(i+.5)/n;block(f,u-.07,u+.07,y+.16,y+1.05,.27,.15);block(f,u-.27,u+.27,y+.52,y+.68,.26,.16);k.beam(spot(f,u-.4,.21,y+.14),spot(f,u-.05,.21,y+.5),.09,.1);k.beam(spot(f,u+.4,.21,y+.14),spot(f,u+.05,.21,y+.5),.09,.1)}})
  /** An eight-sided corner turret with a pinnacle. */
  const pin=(x,z,y0,y1,r=.5,h=3.9)=>{stone(()=>k.cone(x,z,r,r,y0,y1,8));loose(TRIM,PLAIN,()=>{for(const y of [...COURSES,y1].filter(y=>y>y0&&y<=y1))k.cone(x,z,r+.12,r+.12,y-.2,y+.08,8);k.cone(x,z,r*.72,r*.66,y1,y1+h*.42,8);k.cone(x,z,r*.95,r*.85,y1+h*.42,y1+h*.5,8);k.cone(x,z,r*.6,.06,y1+h*.5,y1+h,8);for(const q of [.66,.8])k.cone(x,z,r*.52,r*.2,y1+h*q,y1+h*q+.16,6);k.cone(x,z,.12,.16,y1+h-.12,y1+h+.12,6)})}
  for(const f of [eastNorth,westNorth])for(const [a,b] of [[.7,f.long-.7]])lace(f,a,b,28.5);for(const f of [eastOut,westOut,eastIn,westIn])lace(f,.6,f.long-.3,28.5);for(const f of [eastBack,westBack])lace(f,.4,f.long-.4,28.5)
  for(const f of [eastNorth,westNorth]){for(const u of [.1,f.long-.1])pin(...f.at(u,.05),5,28.5,.52,4.3);for(const u of [1.35,f.long-1.35])pin(...f.at(u,.02),11,28.5,.2,2.6)}
  for(const [x,z] of [[28.2,3.1],[13,-3.2],[-18.7,-11.1],[-35.5,-14.2],[13.3,-.5],[-34.2,-12.9]])pin(x,z,22,28.5,.38,3.4)
  // Clock tower: corners, parapet with the clock, pinnacles.
  {
    for(const u of [-.1,tower.long+.1])pin(...tower.at(u,.05),5,30,.48,3.6);lace(tower,.4,tower.long-.4,30,.8)
    const side_=[F([-22.2,25.5],[-24.8,36.6]),F([-24.8,36.6],[-12.2,39.9]),F([-12.2,39.9],[-9.5,28.8])];for(const f of side_){loose(TRIM,PLAIN,()=>block(f,0,f.long,31.2,31.7,.36,-.1,.15));lace(f,.3,f.long-.3,31.7,.85)}for(const q of [[-22.2,25.5],[-24.8,36.6],[-12.2,39.9],[-9.5,28.8]])pin(...q,28,31.7,.4,3.2)
    for(const f of lantern){const c=f.long/2;pin(...f.at(0),31.8,38.7,.42,4.2);lace(f,.5,c-1.25,38.7,.8);lace(f,c+1.25,f.long-.5,38.7,.8)
      loose(TRIM,PLAIN,()=>{block(f,c-1.25,c+1.25,37.4,40,.36,-.2);k.beam(spot(f,c-1.35,.1,40),spot(f,c,.1,40.9),.5,.24);k.beam(spot(f,c+1.35,.1,40),spot(f,c,.1,40.9),.5,.24);arch(f,c,38.8,38.8,.92,.16,.46,20,0,360)});loose(WHITE,PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>spot(f,c+Math.cos(i*.31416)*.92,.4,38.8+Math.sin(i*.31416)*.92))))
      loose(DARK,PLAIN,()=>{for(let i=0;i<12;i++){const a=i*Math.PI/6;k.beam(spot(f,c+Math.cos(a)*.7,.42,38.8+Math.sin(a)*.7),spot(f,c+Math.cos(a)*.84,.42,38.8+Math.sin(a)*.84),.05,.05)}k.beam(spot(f,c,.44,38.8),spot(f,c+.36,.44,39.05),.08,.04);k.beam(spot(f,c,.44,38.8),spot(f,c-.12,.44,39.5),.06,.04)})}
    flag(-17.2,42.6,32.1,5.5,['#f1ede4','#4a8f56'],70)
  }
  // Round stair tower: its curved slate hood, lantern and vane; and the bay at the corner of the Steingasse.
  {
    const [x,z]=[-43.4,57];loose(TRIM,PLAIN,()=>{k.cone(x,z,3.2,3.2,18.7,19.2,20);k.cone(x,z,2.7,2.9,24,24.6,20);k.cone(x,z,2.62,2.62,21.4,21.65,20)});for(const [b,y,r] of [[60,21.9,2.52],[110,21.9,2.52],[20,21.9,2.52],[75,9.5,3.02],[95,13,3.02],[75,16.2,3.02]]){const f=side(x,z,r,b,1);loose('#363e45',GLASS,()=>k.quad(spot(f,.15,.08,y),spot(f,.85,.08,y),spot(f,.85,.08,y+1.5),spot(f,.15,.08,y+1.5)));loose(TRIM,PLAIN,()=>{for(const u of [.05,.85])block(f,u,u+.12,y,y+1.6,.14,0);block(f,0,1,y-.15,y,.2,0);block(f,0,1,y+1.5,y+1.65,.2,0)})}
    const hood=(x,z,list,n=8)=>slate(()=>{for(let i=1;i<list.length;i++)k.cone(x,z,list[i-1][1],list[i][1],list[i-1][0],list[i][0],n,{under:false})});hood(x,z,[[24.6,3],[25.2,2.7],[26.6,2.75],[27.8,2.3],[28.8,1.2],[29.1,.75],[30,.7]]);hood(x,z,[[30,.95],[30.6,.4],[31.8,.06]]);loose(DARK,IRON,()=>{k.beam([x,31.6,z],[x,33.2,z],.07);k.cone(x,z,.05,.17,32,32.2,7);k.cone(x,z,.17,.05,32.2,32.4,7)})
    const [a,c]=[-54.6,66.9],y=ground(a-1,c+1);loose(PALE,PLAIN,()=>{k.box(frame(a,c),1.1,1.1,y-1,y+1);k.column(a,c,.32,y+1,y+4.2,{n:12});k.cone(a,c,.4,1.75,y+4.2,y+6,8);k.cone(a,c,1.85,1.85,y+6,y+6.3,8);k.cone(a,c,1.8,1.8,16.4,16.8,8)});stone(()=>k.cone(a,c,1.6,1.6,y+6.3,16.5,8))
    for(const b of [180,225,270])for(const [q,h] of [[11.7,2],[14.6,1.3]]){const f=side(a,c,1.49,b,1);loose('#363e45',GLASS,()=>k.quad(spot(f,.12,.02,q),spot(f,.88,.02,q),spot(f,.88,.02,q+h),spot(f,.12,.02,q+h)));loose(TRIM,PLAIN,()=>{for(const u of [0,.45,.88])block(f,u,u+.12,q,q+h,.09,0)})}hood(a,c,[[16.8,1.95],[17.4,1.7],[18.4,1.75],[19.4,1.3],[20.1,.5],[21.4,.05]])
  }
  // Eight-sided stair tower beside the Altane.
  {
    const [x,z]=[-.6,52.6],y=ground(x-4,z+4),o=(r,a,b,openings=[],ink=PALE)=>k.using({ink,kind:PLASTER},()=>k.solid(arc(x,z,r,22.5,382.5,8),a,b,{openings})),holes=(r,list)=>[180,225,270,315].flatMap(b=>{const f=side(x,z,r*.924,b,2);return list.flatMap(([q,kind,w,h])=>m.pane(f,1,q,w,h,{kind,bars:[3,4],frame:.1}))})
    o(3,y-1,16.2,holes(3,[[12,'round',1,2.6]]),STONE);o(2.55,16.2,26.4,holes(2.55,[[17.4,'rect',1.15,2.4],[23.6,'rect',1.3,1.9]]));loose(PALE,PLAIN,()=>{for(const [r,q] of [[3.1,10.2],[3.1,11.5],[3.25,15.9]])k.cone(x,z,r,r,q,q+.25,8)})
    slate(()=>{for(const [a,b,q,h] of [[3.15,2.2,26.3,27.2],[2.2,1,27.2,28.9],[1,.35,28.9,30.6],[.35,.03,30.6,33.4]])k.cone(x,z,a,b,q,h,8,{under:false})});const f=side(x,z,2.78,225,1.6);loose('#4b3a2c',PLAIN,()=>block(f,.2,1.4,y,y+2.4,.12,0));loose('#93604c',PLAIN,()=>block(f,-.1,1.7,y+2.6,y+2.8,1.1,0,.6))
  }
  // Fountain with an eight-sided basin and the lion on its column.
  {
    const [x,z]=[-7.5,57.5],y=ground(x,z);stone(()=>{k.solid(arc(x,z,3.1,22.5,382.5,8),y-.6,y+.18);k.solid(arc(x,z,2.6,22.5,382.5,8),y-.6,y+.38);k.solid(arc(x,z,2.1,22.5,382.5,8),y,y+1.5,{holes:[arc(x,z,1.75,22.5,382.5,8)]})},PALE);k.using({ink:'#4d6a6c',kind:WATER},()=>k.lid(arc(x,z,1.8,22.5,382.5,8),y+1.3))
    loose(PALE,PLAIN,()=>{k.cone(x,z,.55,.42,y+.4,y+1.8,8);k.cone(x,z,.42,.6,y+1.8,y+2.4,8);k.cone(x,z,.6,.65,y+2.4,y+2.6,8);k.cone(x,z,.38,.32,y+2.6,y+4.2,8);k.cone(x,z,.46,.46,y+4.2,y+4.4,8);k.box(frame(x,z,20),.6,.5,y+4.4,y+5.1);k.beam([x-.2,y+5.1,z],[x+.1,y+5.7,z],.36,.3);k.cone(x+.12,z,.24,.14,y+5.6,y+6,7)});loose(DARK,IRON,()=>{for(let i=0;i<4;i++){const a=i*1.5708+.4,q=(r,h)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r];k.beam(q(.5,1.6),q(1.2,2.4),.05);k.beam(q(1.2,2.4),q(1.6,2.2),.05);k.beam(q(1.6,2.2),q(1.6,1.4),.04)}})
  }
  // Dormers, chimneys, gables.
  {
    const rows=(f,low,high,back,n,y)=>sheds(f,low,high,back,even(f,n).map(u=>[u,y]),{w:1.3,h:.75,ink:BLUE});rows(outer[0][0],22,29,6.5,9,23.6);rows(outer[1][0],22,29,6.5,9,23.6);for(const [f,n] of wings.slice(0,4))rows(f,22,29,6.5,n,23.6);for(const [f,n] of wings.slice(4))rows(f,22,29,6.5,n,23.6)
    for(const [x,z,b] of [[22,-5,105],[27,-3,105],[-23.5,-17,105],[-29,-19,105]])chimney(x,z,b,28.6,33.6,{l:1,w:.8,flues:1,hat:false,ink:TRIM});for(const [x,z] of [[14,22],[11,30],[-34,10],[-39,28],[2,66],[4,76]])chimney(x,z,20,24,30,{l:1.1,w:.8,flues:1,hat:false,ink:TRIM})
    const cap=(f,u,half,y0,top)=>{for(const s of [-1,1])m.cope(f,u+s*half,u,y0,top);loose(TRIM,PLAIN,()=>{k.cone(...f.at(u,-.1),.3,.1,top,top+.6,7);k.cone(...f.at(u,-.1),.16,.02,top+.6,top+1.3,7)})};cap(gate,7.9,3.6,17.4,23)
  }
  // The square: round bed with four lawns, the bronze duke in its middle, balls of clipped trees in tubs.
  const ball=(x,z,y)=>{loose('#6b5237',PLAIN,()=>{k.box(frame(x,z,18),.8,.8,y+.1,y+.75);k.cone(x,z,.07,.06,y+.7,y+2.2,6)});loose('#4a6a35',LEAVES,()=>{for(const [a,b,c,d] of [[.5,1.15,1.9,2.5],[1.15,1.15,2.5,3.1],[1.15,.45,3.1,3.8]])k.cone(x,z,a,b,y+c,y+d,9)})}
  k.using({item:{name:['Schlossplatz','Schlossplatz'],text:['The square between palace, theatre and arcade. In its middle Duke Ernst I, the builder of the neo-Gothic palace, in bronze.','Der Platz zwischen Schloss, Theater und Arkaden. In seiner Mitte in Bronze Herzog Ernst I., der Bauherr des neugotischen Schlosses.']}},()=>{
    const [x,z]=[15,-60],y=ground(x,z),q=(r,b)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r]
    k.using({ink:'#cdbf9f',kind:PAVING},()=>k.solid(arc(x,z,30,0,360,56),y-1,y+.06,{under:false}))
    for(let i=0;i<4;i++){const b=i*90+18,w=t=>Math.asin(2.2/t)*57.2958,ring=[...arc(x,z,28.6,b+w(28.6),b+90-w(28.6),18),...arc(x,z,10.4,b+w(10.4),b+90-w(10.4),9).reverse()];k.using({ink:GREEN,kind:LEAVES},()=>k.solid(ring,y-.5,y+.2,{under:false}))
      const inner=[...arc(x,z,24,b+16,b+74,12),...arc(x,z,23,b+16,b+74,12).reverse()];loose('#93584f',LEAVES,()=>k.solid(inner,y,y+.28,{under:false}));for(const [r,d] of [[27,8],[27,82],[19.5,12],[19.5,78],[12.4,18],[12.4,72]])ball(...q(r,b+d),y)
      loose(DARK,IRON,()=>{for(let j=0;j<18;j++){const a=b+6+j*78/17;k.beam([q(29,a)[0],y,q(29,a)[1]],[q(29,a)[0],y+.75,q(29,a)[1]],.05);if(j<17)k.beam([q(29,a)[0],y+.72,q(29,a)[1]],[q(29,a+78/17)[0],y+.72,q(29,a+78/17)[1]],.035)}})}
    stone(()=>{for(let i=0;i<4;i++)k.box(frame(x,z,18),4.6-i*.6,4.6-i*.6,y-.3,y+.25+i*.22);k.box(frame(x,z,18),2.1,2.1,y+.9,y+1.5);k.box(frame(x,z,18),1.6,1.6,y+1.5,y+3.9);k.box(frame(x,z,18),2,2,y+3.9,y+4.2)},'#c9c0ad');figure(x,y+4.2,z,3.1,{ink:BRONZE,turn:18,n:9})
    for(const b of [63,243]){const [a,c]=q(31.5,b);loose(DARK,IRON,()=>{k.cone(a,c,.3,.12,y,y+1,8);k.cone(a,c,.08,.06,y+1,y+4,7);for(let i=0;i<5;i++){const t=i*1.2566;k.beam([a,y+3.4,c],[a+Math.cos(t)*.7,y+3.9,c+Math.sin(t)*.7],.05)}});loose('#e9e4d2',PLAIN,()=>{for(let i=0;i<5;i++){const t=i*1.2566;k.cone(a+Math.cos(t)*.7,c+Math.sin(t)*.7,.13,.2,y+3.9,y+4.3,7)}})}
  })
  // Terrace of the court garden: a long wall with blind arches, two open stairs beside the arcade.
  k.using({item:{name:['Arcade','Arkaden'],text:['Ernst I had the terrace wall with its vaulted hall built around 1840. Two open stairs lead past it into the court garden.','Ernst I. ließ die Terrassenmauer mit ihrer gewölbten Halle um 1840 bauen. Zwei Freitreppen führen an ihr vorbei in den Hofgarten.']}},()=>{
    const Y=14.05,wall=(line,foot)=>{for(let i=1;i<line.length;i++){const f=F(line[i-1],line[i]),L=f.long;stone(()=>block(f,-.2,L+.2,foot-2,Y+.15,0,-1.1));loose(TRIM,PLAIN,()=>{block(f,-.2,L+.2,Y+.1,Y+.35,.22,-1.2);block(f,-.1,L+.1,foot-1,foot+.6,.14)});const n=Math.max(1,Math.round(L/4.4)),e=L/n
      for(let j=0;j<n;j++){const u=(j+.5)*e;loose(TRIM,PLAIN,()=>arch(f,u,foot,foot+4,1.5,.3,.12,12));loose(SHADE,PLAIN,()=>k.polygon([spot(f,u-1.5,.03,foot),spot(f,u+1.5,.03,foot),...Array.from({length:11},(_,t)=>spot(f,u+Math.cos(t*.31416)*1.5,.03,foot+4+Math.sin(t*.31416)*1.5))]))}balustrade(before(f,-.6),0,L,Y+.35,{h:.85,step:.4,every:4.4,ink:TRIM})}}
    wall(EDGE,6.7);wall(SOUTH,7);const lawn=(line,d)=>{const ring=[...line.map(([x,z])=>[x+.9,z]),...line.map(([x,z])=>[x+d,z]).reverse()];stone(()=>k.solid(ring,6,Y-.12,{under:false}));k.using({ink:GREEN,kind:LEAVES},()=>k.lid(ring,Y))};lawn(EDGE,7);lawn(SOUTH,7)
    // Hall roof and the two stairs.
    for(const f of [F([63.2,-99],[77,-101.2]),F([84,-54.3],[73.6,-52.8])]){stone(()=>block(f,0,f.long,4,Y+.15,0,-.8));loose(TRIM,PLAIN,()=>block(f,0,f.long,Y+.1,Y+.35,.12,-.9))}
    const stairs=(a,b,w,to=5)=>k.using({ink:PALE,kind:PLAIN},()=>k.stairs(a,b,w,{solidTo:to}));stairs([64.7,-100.4,6.8],[65.6,-94.2,10.3],3.6);stone(()=>k.solid(rect(frame(66.3,-91.6,8),5.6,4.2),5,10.3),PALE);stairs([67.9,-91.6,10.3],[74.8,-92.7,14.1],4.6);stairs([70.8,-48.6,6.8],[70.9,-55,10.3],3.6);stone(()=>k.solid(rect(frame(71.4,-57.8,8),5.6,4.2),5,10.3),PALE);stairs([73.1,-57.9,10.3],[80,-59.2,14.1],4.6)
  })
  // The bronze rider: Ernst II, patron of the arts.
  k.using({item:{name:['Ernst II on horseback','Reiterstandbild Ernsts II.'],text:['Bronze by Gustav Eberlein. The duke gave up the baroque garden and had a landscape park laid out up to the fortress.','Bronze von Gustav Eberlein. Der Herzog gab den Barockgarten auf und ließ einen Landschaftspark bis hinauf zur Veste anlegen.']}},()=>{
    const [x,z]=[157.3,-129.4],y=ground(x,z);stone(()=>{k.box(frame(x,z,62),5.2,3.6,y-1,y+.6);k.box(frame(x,z,62),4.4,2.6,y+.6,y+4.2);k.box(frame(x,z,62),4.8,3,y+4.2,y+4.5)},'#a99f90');p.horse(x,z,242,{y:y+4.5,ink:BRONZE});const f=frame(x,z,242),[a,c]=at(f,0,0);figure(a,y+5.9,c,1.9,{ink:BRONZE,turn:242,arm:true,n:7})
  })
}

const plain={windows:null,dormers:false,chimneys:false,finial:0,eaves:0},palace={...plain,wall:[STONE,ASHLAR],roof:[BLUE,SLATE]}
export const castle=surveyed({
  id:'ehrenburg',region:'coburghofgarten',name:['Ehrenburg Palace','Schloss Ehrenburg'],place:['Germany','Deutschland'],spot:[10.9675,50.2583],zero:297,survey:200,reach:140,more,woods:[60,.1],clear:(x,z)=>within(FORE,x,z)||within(COURT,x,z)||Math.hypot(x-15,z+60)<31||Math.hypot(x-157.3,z+129.4)<7,
  level:[[[[49,-140],[52,-134],[56,-117],[61.5,-99],[61.5,-93],[63.5,-88],[73.6,-88],[75,-64],[67.5,-62],[69,-50],[72,-40],[74,-17],[70,-17],[60,-50],[55,-90],[45,-120]],6.8]],
  look:{wall:['#ddcfae',PLASTER],trim:'#cbbb97',windows:{wide:1,high:1.7,every:3.2,story:3.7},dormers:false,openings,parts:[
    [-29,-18,{...palace,name:['Ehrenburg Palace','Schloss Ehrenburg'],text:['Town palace of the dukes of Saxe-Coburg, begun in 1543. Its fronts of sandstone in the style of the English Gothic date from 1816 to 1840.','Stadtschloss der Herzöge von Sachsen-Coburg, 1543 begonnen. Seine Sandsteinfassaden im Stil der englischen Gotik stammen aus den Jahren 1816 bis 1840.'],bands:(x,y,z)=>x>-8&&x<6&&z>52&&z<72&&x<2?[[17,PALE,ASHLAR],[Infinity,'#ddd2b8',PLASTER]]:null}],
    [71,-75,{...plain,wall:[STONE,ASHLAR],flat:['#b9ae97',PAVING],name:['Arcade','Arkaden'],text:['A vaulted hall behind three arches, with a room for the guard on each side.','Eine gewölbte Halle hinter drei Bögen, mit je einem Raum für die Wache.']}],
    [-10,-160,{windows:{wide:1.1,high:2.2,every:3.4,story:4.6},wall:['#e3d6b4',PLASTER],roof:['#6a6f73',SLATE],dormers:false,name:['State Theatre','Landestheater'],text:['The former court theatre of 1840, opposite the palace.','Das ehemalige Hoftheater von 1840, dem Schloss gegenüber.']}],
    [45,-207,{name:['Palais Edinburgh','Palais Edinburgh'],text:['Named after Alfred, Duke of Edinburgh, a son of Queen Victoria, who became Duke of Saxe-Coburg and Gotha in 1893.','Benannt nach Alfred, Herzog von Edinburgh, einem Sohn der Queen Victoria, der 1893 Herzog von Sachsen-Coburg und Gotha wurde.']}],
    [-75,90,{wall:['#bfae8a',ASHLAR],windows:{kind:'pointed',wide:1.6,high:6,every:5.4,story:30,from:4},name:['St Moriz','St. Moriz'],text:['The main church of Coburg with its two unequal towers. Martin Luther preached here at Easter 1530.','Die Coburger Hauptkirche mit ihren zwei ungleichen Türmen. Ostern 1530 predigte hier Martin Luther.']}]
  ]},
  about:['Walls, roofs and the ground come from the official 3D survey of today. The fronts, the clock tower, the inner court with its arcaded wing, the fountain and the round flower bed are drawn by hand after plates in the inventory of monuments of 1906. No plate shows the outer sides, the south wing and the chapel: their windows, the place of the gate in the Steingasse, and all colours are estimated. The houses of the town have windows by rule. The inside is not shown.','Mauern, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Die Fassaden, der Uhrturm, der Innenhof mit der Altane, der Brunnen und das runde Blumenbeet sind von Hand nach Tafeln im Denkmälerinventar von 1906 gezeichnet. Die Außenseiten, der Südflügel und die Kapelle sind auf keiner Tafel zu sehen: Ihre Fenster, der Ort des Tors in der Steingasse und alle Farben sind geschätzt. Die Häuser der Stadt haben Fenster nach Regel. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The palace as Ernst I left it, with the round bed on the square and the arcade below the court garden.','Das Schloss, wie Ernst I. es hinterließ, mit dem runden Beet auf dem Platz und den Arkaden unter dem Hofgarten.']]],
  home:[[-2,12,-12],20,18,150],mini:{view:[[-2,14,18],20,30,175],foot:4},table:[-6,14,92,17],
  sights:[[['Front','Schauseite'],[-2,15,0],17,7,84],[['Clock tower','Uhrturm'],[-16,27,28],17,6,48],[['Inner court','Innenhof'],[-9,11,59],292,44,42],[['Altane','Altane'],[0,14,61],280,30,34],[['Arcade','Arkaden'],[70,9,-76],270,9,62],[['Duke Ernst II','Herzog Ernst II.'],[157.3,33,-129.4],300,10,28],[['St Moriz','St. Moriz'],[-95,30,105],45,18,170],[['From above','Von oben'],[-5,5,5],20,58,270]],
  story:[
    ['Duke Johann Ernst had grown tired of the fortress on its hill. From 1543 he built himself a palace in the town, on the place of a dissolved monastery of the Franciscans, and in 1547 the court moved down. The name is said to come from Emperor Charles V, who called it a castle of honour because it was built without forced labour.','Herzog Johann Ernst war der Festung auf dem Berg müde. Ab 1543 baute er sich ein Schloss in der Stadt, auf dem Platz eines aufgelösten Franziskanerklosters, und 1547 zog der Hof herunter. Der Name soll auf Kaiser Karl V. zurückgehen, der es eine Ehrenburg nannte, weil es ohne Frondienst gebaut wurde.'],
    ['After a fire in 1690 the north was rebuilt with three wings, a chapel and the Hall of Giants, whose ceiling rests on 28 stucco giants. From 1816 Duke Ernst I had the baroque fronts cased in sandstone, after designs in which Karl Friedrich Schinkel had a part.','Nach einem Brand 1690 wurde der Norden mit drei Flügeln, Kapelle und dem Riesensaal neu gebaut, dessen Decke 28 Riesen aus Stuck tragen. Ab 1816 ließ Herzog Ernst I. die barocken Fassaden mit Sandstein verkleiden, nach Entwürfen, an denen Karl Friedrich Schinkel beteiligt war.'],
    ['Ernst’s younger son Albert married Queen Victoria in 1840. She came to Coburg several times and stayed in the Ehrenburg.','Ernsts jüngerer Sohn Albert heiratete 1840 Queen Victoria. Sie kam mehrmals nach Coburg und wohnte in der Ehrenburg.']],
  sources:[['Lehfeldt and Voss: Bau- und Kunst-Denkmäler Thüringens, Amtsgerichtsbezirk Coburg, 1906','https://digital.ub.uni-paderborn.de/download/pdf/8215474.pdf'],['Bavarian Palace Administration, Ehrenburg Palace','https://www.schloesser.bayern.de/englisch/palace/objects/co_ehren.htm']]
})
