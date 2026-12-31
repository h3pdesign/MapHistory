import {pave,surveyed} from './survey.js'
import {carpenter,F,front,spot} from './timber.js'
import {scrollwork} from './scrollwork.js'
import {axes} from './axes.js'
import {arc,ASHLAR,GLASS,IRON,PLAIN,PLASTER,SLATE,WOOD} from './kit.js'

// Drawn by hand: walls, windows and roofs measured in aerial photographs whose cameras were solved with the survey of Saxony. The palace has
// axes of its own: u to the right, v towards the southern forecourt, the court around 0. Heights are metres over 510.6: the court lies at 4.85.
const WHITE='#ece9e2',TERRA='#ad8873',EDGE='#bf9986',SLATES='#4a4f57',DEEP='#3a3e45',COPPER='#7fa79c',H0=4.85,EAVE=16.3
const {L,W,own,at,box}=axes(0,0,-23.766)
/** The four corner houses: outline, and outline of the belvedere on its roof. */
const HOUSES=[
  {id:'nw',o:[-42,-14,-43.6,-14.8],t:[-33.9,-22.9,-35.2,-24.5]},
  {id:'ne',o:[16.5,43.4,-43.6,-14.2],t:[23.4,34.3,-34.3,-23.6]},
  {id:'sw',o:[-42,-14.4,14.8,44.9],t:[-33.5,-22.6,23.5,34.2]},
  {id:'se',o:[16,45,15.6,44.9],t:[23.9,34.9,23.4,34.1]}
]
const COURT=box(-32,34,-33.6,33),LAND=box(-39,41,-41,42.5),BRIDGE=box(-5.6,7,-68,-43.6)
const bridge=v=>4.7+Math.min(0,v+50)*.1

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>{const [u,v]=own(x,z);return !(u>-46&&u<57&&v>-70&&v<50)&&!(u>-40&&u<42&&v>45&&v<148)})
  data.around.areas=data.around.areas.filter(a=>a[0]!==3)
  pave(data,COURT);pave(data,box(-6.5,7.5,45,60));pave(data,box(-20,22,60,146),(x,z)=>{const [u,v]=own(x,z);return Math.hypot((u-.5)/15,(v-111)/24)<1&&Math.hypot((u-.5)/9,(v-112)/12)>1})
  pave(data,box(-46.5,-42.2,-60,-28));pave(data,box(-52,-48,-60,60))
  const m=carpenter(k,{stone:'#bdb3a3',trim:TERRA,roof:SLATES,bar:'#d5cabb'}),{loose,block,arch,pane}=m
  const S=scrollwork(k,m,ground,{wall:WHITE,trim:TERRA,slate:SLATES}),{u,item,wall,roof,quoins,eaves,band,brow,up,tip}=S
  const slate=list=>roof(list,SLATES)

  // Windows. Each one: [metres from the left end, sill, width, height, lights].
  const win=(f,list)=>list.flatMap(([c,y,w=1.3,h=2.1,n=1,kind='rect'])=>{
    const all=n*w+(n-1)*.22
    loose(TERRA,PLASTER,()=>{if(kind==='rect'){block(f,c-all/2-.2,c+all/2+.2,y+h,y+h+.24,.07);if(w>.8)block(f,c-all/2-.28,c+all/2+.28,y+h+.24,y+h+.34,.15)}else arch(f,c,y,y+h-w/2,w/2,.3,.09,12);for(const s of [-1,1])if(kind==='rect')block(f,c+s*(all/2+.1)-.1,c+s*(all/2+.1)+.1,y,y+h,.07);for(let i=1;i<n;i++){const q=c-all/2+i*(w+.22)-.11;block(f,q-.11,q+.11,y,y+h,.05,-.25)}block(f,c-all/2-.28,c+all/2+.28,y-.18,y,.16)})
    return pane(f,c,y,w,h,{n,gap:.22,kind,frame:0,deep:.3,bars:w>.8?[2,h>1.7?4:2]:[2,2]})})
  const both=(q,ys=[11.8,5.8])=>q.flatMap(c=>ys.map(y=>[c,y])),twin=(q,ys=[11.8,5.8])=>q.flatMap(c=>ys.map(y=>[c,y,1.18,2.1,2])),tiny=(q,ys)=>q.flatMap(c=>ys.map(y=>[c,y,.72,.95])),vents=q=>q.map(c=>[c,3.05,.42,.5])
  const cornice=f=>{eaves(f,EAVE,{ink:EDGE});loose(EDGE,PLAIN,()=>{for(let c=.45;c<f.long;c+=.9)block(f,c-.12,c+.12,EAVE-.62,EAVE-.35,.2)})}
  const pipe=(f,c,y1=EAVE-.4,y0)=>loose('#3c4147',IRON,()=>{const [x,z]=f.at(c,.16);k.cone(x,z,.085,.085,y0??ground(x,z)-.2,y1,6)})

  // Roofs.
  /** A roof that rises from one rectangle to another in steps [share of the way, height], both [u0, u1, v0, v1]. */
  const taper=(a,b,steps,ink=SLATES)=>{
    const R=t=>a.map((q,i)=>q+(b[i]-q)*t),C=([u0,u1,v0,v1])=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
    for(let i=1;i<steps.length;i++){const lo=C(R(steps[i-1][0])),hi=C(R(steps[i][0]));roof([0,1,2,3].flatMap(j=>{const n=(j+1)%4,q=[at(...lo[j],steps[i-1][1]),at(...lo[n],steps[i-1][1]),at(...hi[n],steps[i][1]),at(...hi[j],steps[i][1])],same=(s,t)=>Math.hypot(...s.map((v,e)=>v-t[e]))<.05;return [same(q[2],q[3])?q.slice(0,3):q]}),ink)
      loose(DEEP,PLAIN,()=>{for(let j=0;j<4;j++)k.beam(at(...lo[j],steps[i-1][1]+.02),at(...hi[j],steps[i][1]+.02),.2,.12)})}
  }
  const wide=([a,b,c,d],o)=>[a-o,b+o,c-o,d+o]
  /** A long roof between two gables that vanish in other roofs: along 'u' or 'v' from a to b, eaves at c0 and c1, ridge at cr. */
  const ridge=(way,a,b,c0,c1,cr,y,top,y1=y)=>{const q=(s,c,h)=>way==='u'?at(s,c,h):at(c,s,h);slate([[q(a,c0,y),q(b,c0,y),q(b,cr,top),q(a,cr,top)],[q(a,c1,y1),q(b,c1,y1),q(b,cr,top),q(a,cr,top)]]);loose(DEEP,PLAIN,()=>k.beam(q(a,cr,top+.03),q(b,cr,top+.03),.3,.16))}
  const chimney=(a,b,y0,y1,w=.55,d=.55,ink='#4c4f54')=>{u({ink,kind:ink==='#4c4f54'?SLATE:PLASTER,loose:'roof'},()=>k.solid(box(a-w,a+w,b-d,b+d),y0,y1));loose('#6b6a68',PLAIN,()=>k.solid(box(a-w-.12,a+w+.12,b-d-.12,b+d+.12),y1,y1+.16))}
  /** A small house on the roof with a hipped cap of its own. ops: windows by side; line: where its ridge runs. */
  const cube=([a,b,c,d],y0,y1,top,ops={},{line=[(a+b)/2,(a+b)/2,(c+d)/2,(c+d)/2],over=.5,kick=.14}={})=>{
    for(const s of 'nsew'){const f=s==='n'?W('n',a,b,c):s==='s'?W('s',a,b,d):s==='e'?W('e',c,d,b):W('w',c,d,a);wall(f,y1,win(f,(ops[s]||[]).map(([q,...r])=>[f.of(q),...r])),{y0:s==='s'?Math.max(y0,d>44?15:y0):y0});quoins(f,y0,y1-.4,[0,1],EDGE,.55);eaves(f,y1,{ink:EDGE,h:.42})}
    taper(wide([a,b,c,d],over),line,[[0,y1-.05],[kick,y1+(top-y1)*(kick*.72)],[1,top]])
  }
  const flagpole=(a,b,y,h=3)=>{const [x,z]=L(a,b);tip(x,y,z,h)}

  /** The great roof of a corner house with its belvedere. */
  function crown({o,t}){
    const T=(s,f)=>{const n=s==='n'||s==='s';return (n?[t[0]+2.6,t[1]-2.6]:[t[2]+2.5,t[3]-2.5]).map(q=>[q,27.85,.75,1.15])}
    taper(wide(o,.45),t,[[0,EAVE-.08],[.1,EAVE+1],[1,26.9]]);cube(t,25,29.9,37.5,{n:T('n'),s:T('s'),e:T('e'),w:T('w')},{over:.7,kick:.2});flagpole((t[0]+t[1])/2,(t[2]+t[3])/2,37.4,3.4)
  }
  const dorm=(f,run,list,top=26.9)=>{for(const [c,y=19] of list)brow(f,c,y,[EAVE,top,run],1.35,.75,SLATES)}

  // Outer fronts, one long wall each.
  item(['North front','Nordseite'],['The gate side towards the town, 85 metres long and without a tower on the ground: the four corner houses only show above the roof.','Die Torseite zur Stadt, 85 Meter lang und ohne Turm am Boden: Die vier Eckhäuser zeigen sich erst über dem Dach.'],()=>{
    const f=W('n',-42,43.4,-43.6)
    wall(f,EAVE,[...win(f,[...both([4.5,21.4,23.7,29.2,34.2,61.7,64,80.7]),...twin([11.2,16.4,69.2,74]),...both([51.4,55]),...tiny([51.4,55],[9.5]),...tiny([29.2],[9.4,14.75]),...vents([4.5,13.8,22.5,66.6,71.6,80.7]),[36.2,1.2,.6,.8]]),[f.at(42.7),4.65,'round',3.1,4.5,1.4,'door']])
    base(f,4.35);for(const c of [27.2,60.2])pipe(f,c);portal(f,42.7)
  })
  item(['West front','Westseite'],['The valley side. The wall stands on the steep edge of the hill, so its plain lower part is highest here.','Die Talseite. Die Mauer steht auf der steilen Hangkante, darum ist ihr glatter unterer Teil hier am höchsten.'],()=>{
    const f=W('w',-43.6,44.9,-42)
    wall(f,EAVE,win(f,[...both([3.7,9.2,17,21.4,23.6,36.1,41.4,47.1,52.6,57.7,64.7,67,84.4]),...twin([72.2,77.8]),...tiny([12.3,14.1],[12.5]),...tiny([28.7,31.4],[13.6,11.2,8.4,5.9]),...vents([4,17.2,39,46,54.8,62,70,81]),[40,.9,.7,.9],[74.6,.9,.7,1.2]]));base(f,4.35);for(const c of [33.4,60.9])pipe(f,c)
  })
  item(['South front','Südseite'],['The clock tower stands over the southern gate. The balustrade between the two stair houses is a piece of the walk that once led around the whole roof.','Über dem Südtor steht der Uhrturm. Die Balustrade zwischen den beiden Treppenhäusern ist ein Stück des Umgangs, der einst um das ganze Dach führte.'],()=>{
    const f=W('s',-42,45,44.9)
    wall(f,EAVE,[...win(f,[...both([4.3,10,17.2,36.7,47.6,68,80.6],[11.8,6.3]),...both([41.3,43.5],[13.2]),...both([21.2,23.4,61,63.2],[11.8,6.3]),...both([74],[11.8,6.3]),...tiny([13,14.8,70.3,72],[12.6]),...tiny([28,30.2,54,56.6],[13.6,11.2,8.6,6.1]),...tiny([10,17.2,59.2],[4.1])]),[f.at(42.4),3.9,'round',3.2,4.5,1.6,'door']])
    base(f,3.9,.1);for(const c of [26.2,59])pipe(f,c)
    gate(f,42.4)
    // The bracketed walk with its balustrade.
    loose(EDGE,PLAIN,()=>{const a=26.8,b=58.2;block(f,a,b,EAVE-.3,EAVE+.1,.55);for(let c=a+.35;c<b;c+=.75){block(f,c-.13,c+.13,EAVE-.75,EAVE-.3,.42);block(f,c-.13,c+.13,EAVE-1.1,EAVE-.75,.2)}
      for(let c=a+.1;c<=b;c+=3.12)block(f,c-.16,c+.16,EAVE+.1,EAVE+1.12,.5,.18);block(f,a,b,EAVE+.98,EAVE+1.14,.52,.16);for(let c=a+.4;c<b;c+=.39){const [x,z]=f.at(c,.34);k.cone(x,z,.05,.1,EAVE+.1,EAVE+.5,6,{under:false,over:false});k.cone(x,z,.1,.045,EAVE+.5,EAVE+.98,6,{under:false,over:false})}})
    u({ink:SLATES,kind:SLATE,loose:'roof'},()=>k.lid(box(-15.2,16.2,42,45.4),EAVE+.1))
    snail(f)
  })
  item(['East front','Ostseite'],['Four tall arched windows in two rows mark the palace church, which stands out from the square.','Vier hohe Bogenfenster in zwei Reihen zeigen die Schlosskirche an, die aus dem Viereck vortritt.'],()=>{
    const f=W('e',15.6,44.9,45),g=W('e',-43.6,-14.8,43.4)
    wall(f,EAVE,win(f,[...both([5.2,7.4,17.7,23,25]),[12.7,11.8,1.18,2.1,2],[12.7,5.8],...vents([5.2,17.7])]));base(f,4.35)
    wall(g,EAVE,win(g,[...both([5.2,7.2,10.7,18.4,23.9]),...tiny([14,15.8],[12.5,6.6]),...vents([8.8,18.4])]));base(g,4.35);pipe(f,20.4)
  })
  function base(f,y,o=.16){loose('#d6d0c6',PLASTER,()=>block(f,.02,f.long-.02,Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.6))))-1.4,y-.2,o*.4,-.1,o*3));band(f,y-.2,'#8c7a6f',.2,.14);quoins(f,y,EAVE-.5,[0,1],EDGE,.66);cornice(f)}

  /** The northern portal: columns in pairs, above them a second storey with the arms of Saxony that rises over the eaves. */
  function portal(f,c){
    const RED='#b77f67',PALE='#cfa48c',y=4.65,post=(q,y0,y1,r,o)=>loose(PALE,PLAIN,()=>{const [x,z]=f.at(c+q,o);block(f,c+q-r*1.7,c+q+r*1.7,y0,y0+.9,o+r*1.6,0);k.column(x,z,r,y0+.9,y1,{n:10})})
    loose(RED,ASHLAR,()=>{block(f,c-5,c-1.62,y-.3,10.6,.4);block(f,c+1.62,c+5,y-.3,10.6,.4);block(f,c-1.62,c+1.62,9.35,10.6,.4);block(f,c-3.6,c+3.6,11.5,15.2,.35)})
    loose(PALE,PLAIN,()=>{arch(f,c,y,7.55,1.6,.42,.5,14);block(f,c-.24,c+.24,8.95,9.9,.72,.3);block(f,c-5.35,c+5.35,10.6,10.85,.75,0);block(f,c-5.2,c+5.2,10.85,11.3,.6,0);block(f,c-5.5,c+5.5,11.3,11.55,.95,0);block(f,c-3.9,c+3.9,15.2,15.5,.7,0);block(f,c-3.7,c+3.7,15.5,15.85,.5,0);block(f,c-4.05,c+4.05,15.85,16.1,.85,0)})
    for(const q of [-4.45,-2.75,2.75,4.45])post(q,y-.1,10.6,.27,.72);for(const q of [-3.15,-1.75,1.75,3.15])post(q,11.55,15.2,.19,.6)
    // Statues in the niches, scrolls beside the upper storey, obelisks on the corners.
    loose('#8f5d4b',PLAIN,()=>{for(const [q,v,w,h] of [[-3.6,6.4,.75,2.3],[3.6,6.4,.75,2.3]])k.polygon(Array.from({length:14},(_,i)=>{const a=i/7*Math.PI,top=a<=Math.PI;return spot(f,c+q+Math.cos(a)*w/2,.42,top?v+h-w/2+Math.sin(a)*w/2:v)}))})
    for(const q of [-3.6,3.6]){const [x,z]=f.at(c+q,.62);loose(PALE,PLAIN,()=>{k.cone(x,z,.3,.2,6.4,7.4,8);k.cone(x,z,.22,.26,7.4,7.9,8);k.cone(x,z,.13,.13,7.95,8.25,8)})}
    loose(PALE,PLAIN,()=>{for(const s of [-1,1])for(let i=0;i<14;i++){const e=t=>{const a=t/14*4.4;return [s*(4.55-Math.cos(a)*(.62-.03*t)),12.35+Math.sin(a)*(.62-.03*t)+(t<3?0:.1)]},[a,b]=[e(i),e(i+1)];k.beam(spot(f,c+a[0],.3,b[1]?a[1]:a[1]),spot(f,c+b[0],.3,b[1]),.3,.24)}})
    shield(f,c,11.95,1.15,2.5,.42);for(const q of [-2.45,2.45])shield(f,c+q,12.6,.55,.9,.4)
    for(const q of [-4.95,4.95])S.obelisk(f,c+q,11.55,1.9,.45,PALE)
    // The crest over the eaves with a roof of its own behind it.
    u({ink:RED,kind:ASHLAR},()=>k.solid([f.at(c-2.1,.3),f.at(c+2.1,.3),f.at(c+2.1,-1.6),f.at(c-2.1,-1.6)],16,18.6));loose(PALE,PLAIN,()=>{block(f,c-2.35,c+2.35,18.6,18.85,.5,-1.7);for(const s of [-1,1])block(f,c+s*1.85-.2,c+s*1.85+.2,16.1,18.6,.42);const q=[[-2.35,18.85],[2.35,18.85],[0,20.1]].map(([a,b])=>spot(f,c+a,.4,b)),r=q.map(([x,h,z],i)=>spot(f,c+[-2.35,2.35,0][i],-1.6,h));k.tri(...q,[[0,0],[1,0],[0,1]]);k.quad(q[1],r[1],r[2],q[2]);k.quad(q[2],r[2],r[0],q[0])});shield(f,c,16.45,.9,1.7,.32)
    for(const q of [-3,3]){const [x,z]=f.at(c+q,.4);loose(PALE,PLAIN,()=>{k.cone(x,z,.32,.2,16.1,17.2,8);k.cone(x,z,.2,.26,17.2,17.7,8);k.cone(x,z,.14,.12,17.75,18.05,8)})}
  }
  /** A coat of arms: gold and black bars of Saxony with the green crancelin. */
  function shield(f,c,y,w,h,o){const q=(a,b,e=o)=>spot(f,c+a*w,e,y+b*h);loose('#d8b48f',PLAIN,()=>{block(f,c-w*1.12,c+w*1.12,y-.08,y+h+.08,o,.1)});for(let i=0;i<6;i++)loose(i%2?'#c9a03f':'#2f2a28',PLAIN,()=>k.quad(q(-.85,.1+i*.135,o+.03),q(.85,.1+i*.135,o+.03),q(.85,.1+(i+1)*.135,o+.03),q(-.85,.1+(i+1)*.135,o+.03)));loose('#4f7a45',PLAIN,()=>k.beam(q(-.8,.85,o+.06),q(.8,.18,o+.06),.12,.04))}
  /** The southern gate: an arch between pillars under a pediment. */
  function gate(f,c){
    const RED='#b77f67',PALE='#cfa48c'
    loose(RED,ASHLAR,()=>{for(const s of [-1,1])for(let y=3.4,i=0;y<9.6;y+=.62,i++)block(f,c+s*2.45-.75,c+s*2.45+.75,y,y+.56,i%2?.62:.5)});loose(PALE,PLAIN,()=>{arch(f,c,3.9,6.8,1.65,.4,.45,14);block(f,c-.22,c+.22,8.2,9.3,.66,.2);block(f,c-3.4,c+3.4,9.55,9.85,.75,0);block(f,c-3.2,c+3.2,9.85,10.35,.6,0);block(f,c-3.6,c+3.6,10.35,10.6,.95,0)
      const a=[[-3.6,10.6],[3.6,10.6],[0,12.7]].map(([q,y])=>spot(f,c+q,.55,y));k.tri(...a,[[0,0],[1,0],[0,1]]);for(const s of [-1,1])k.beam(spot(f,c+s*3.75,.5,10.65),spot(f,c,.5,12.85),.95,.24)});shield(f,c,10.75,.5,1,.62)
    loose('#b98a74',PLAIN,()=>{for(const s of [-1,1])S.obelisk(f,c+s*3.3,10.7,1.4,.45,PALE)})
  }
  /** The round stair at the south-east corner under a copper cone. */
  function snail(f){const [x,z]=f.at(80,.2),y=ground(...f.at(80,4))-1.5,r=3.9
    u({ink:WHITE,kind:PLASTER},()=>k.solid(arc(x,z,r,0,360,20),y,9,{openings:[[200,6,'rect',.8,1.1,.3,'pane'],[150,6,'rect',.8,1.1,.3,'pane']]}));loose(EDGE,PLAIN,()=>k.solid(arc(x,z,r+.16,0,360,28),8.75,9.05))
    u({ink:COPPER,kind:PLAIN,loose:'roof'},()=>k.cone(x,z,r+.4,.05,9.02,12.7,16));loose('#6d978c',PLAIN,()=>{for(let i=0;i<16;i++){const a=i/8*Math.PI;k.beam([x+Math.cos(a)*(r+.38),9.08,z+Math.sin(a)*(r+.38)],[x,12.72,z],.08,.1)}})}

  const foot=(f,a=0,b=f.long)=>{loose('#cdbfae',PLAIN,()=>block(f,a,b,H0-.4,H0+.45,.1))}
  const door=(f,c,w=1.35,h=2.7,ink='#2f6b52')=>{loose(TERRA,PLASTER,()=>{block(f,c-w/2-.24,c-w/2,H0,H0+h,.09);block(f,c+w/2,c+w/2+.24,H0,H0+h,.09);block(f,c-w/2-.24,c+w/2+.24,H0+h,H0+h+.28,.11)});loose(ink,WOOD,()=>block(f,c-w/2,c+w/2,H0,H0+h,-.18,-.24));return [[f.at(c),H0+.06,'rect',w,h-.08,.3,'door']]}
  const face=(f,list,extra=[],ends=[0,1])=>{wall(f,EAVE,[...win(f,list),...extra],{y0:3});foot(f);quoins(f,H0+.45,EAVE-.5,ends,EDGE,.66);cornice(f)}
  /** A row of arches with a dark walk behind. */
  const arcade=(f,list,w=3,h=5.4)=>list.map(c=>{loose(TERRA,PLASTER,()=>{arch(f,c,H0+.1,H0+h-w/2,w/2,.34,.1,14);block(f,c-w/2-.5,c-w/2+.02,H0+h-w/2-.25,H0+h-w/2,.16);block(f,c+w/2-.02,c+w/2+.5,H0+h-w/2-.25,H0+h-w/2,.16)});return [f.at(c),H0+.06,'round',w,h,2.6,'dark']})
  // The roofs of the corner houses.
  const names={sw:['Hare House','Hasenhaus'],nw:['Summer House','Sommerhaus'],ne:['Corner house by the northern gate','Eckhaus am Nordtor'],se:['Corner house by the southern gate','Eckhaus am Südtor']},told={sw:['Named after some hundred painted scenes of a topsy-turvy world in which hares hunt and sit in judgement.','Benannt nach rund hundert gemalten Szenen einer verkehrten Welt, in der Hasen jagen und Gericht halten.'],nw:['Princely guests lived here. It was the first house to get its roof, in 1568.','Hier wohnten fürstliche Gäste. Es war das erste Haus unter Dach, schon 1568.'],ne:['One of two houses beside the church. They are the Linden House, where the elector’s family lived, and the Kitchen House.','Eines der beiden Häuser neben der Kirche. Es sind das Lindenhaus, in dem die Kurfürstenfamilie wohnte, und das Küchenhaus.'],se:['One of two houses beside the church. They are the Linden House, where the elector’s family lived, and the Kitchen House.','Eines der beiden Häuser neben der Kirche. Es sind das Lindenhaus, in dem die Kurfürstenfamilie wohnte, und das Küchenhaus.']}
  for(const h of HOUSES)item(names[h.id],told[h.id],()=>{
    crown(h);const [a,b,c,d]=h.o,t=h.t,N=W('n',a,b,c),Z=W('s',a,b,d),E=W('e',c,d,b),V=W('w',c,d,a),runs={N:t[2]-c,Z:d-t[3],E:b-t[1],V:t[0]-a}
    if(h.id==='nw'){dorm(N,runs.N,[[7],[14],[21]]);dorm(V,runs.V,[[6,18.6],[13],[20]]);dorm(Z,runs.Z,[[17],[22,18.6]]);dorm(E,runs.E,[[11],[18]]);chimney(-36.4,-33.8,20,31,.7,1.3,'#a88f7e');chimney(-20,-30,20,25.5);courtNW()}
    if(h.id==='ne'){dorm(N,runs.N,[[6],[13.5],[21]]);dorm(E,runs.E,[[7],[14.5]]);dorm(Z,runs.Z,[[5],[11]]);dorm(V,runs.V,[[9],[16],[23]]);chimney(20.5,-24.5,20,25.3);courtNE()}
    if(h.id==='sw'){dorm(V,runs.V,[[6]]);dorm(Z,runs.Z,[[4.5,18.4]]);chimney(-32,20.7,20,28)
      cube([-41,-32,23.2,33.2],17,21.4,29,{w:[[25.2,18.6,.95,1.6,2],[31.2,18.6,.95,1.6,2]],n:[[-38.4,18.8,.7,1]],s:[[-38.4,18.8,.7,1]]},{line:[-36,-31,28.2,28.2],over:.55,kick:.16})
      cube([-34.2,-23.2,33,43.6],17,20.9,27.8,{s:[[-31.6,18.3,.95,1.6,2],[-26.4,18.3,.95,1.6,2]],e:[[38.8,18.5,.7,1]],w:[[38.8,18.5,.7,1]]},{line:[-28.7,-28.7,32,38],over:.55,kick:.16})
      cube([-24,-15.6,24.6,32.4],17,21.2,26.6,{e:[[26.6,18.6,.95,1.6],[30.4,18.6,.95,1.6]]},{line:[-24,-19.6,28.5,28.5],over:.5});courtSW()}
    if(h.id==='se'){dorm(Z,runs.Z,[[8],[15],[22]]);dorm(E,runs.E,[[7],[14],[21]]);dorm(V,runs.V,[[7]]);chimney(22.6,38.5,20,25.6);courtSE()}
  })
  function courtNW(){const s=W('s',-29,-14,-14.8),e=W('e',-33.6,-14.8,-14);face(s,[[2.7,11.8,1.25,2.3,2,'round'],[10.4,12],[2.7,5.8,1.25,2.3,2,'round'],[10.4,5.9]]);face(e,both([4.6,10,16.4],[12,5.9]))}
  function courtNE(){const w=W('w',-33.6,-14.2,16.5),s=W('s',16.5,31,-14.2);face(w,[...both([1.3,8.6,13.5],[11.4,5.6])],door(w,4));face(s,[[4.9,12.8],[9.9,12.6,1.2,2.4,2,'round'],[13.3,12.8],[13.4,5.8]],[...door(s,4.9),...door(s,10.1,1.9,3.2,'#8a5a3e')]);loose('#bd8a72',PLAIN,()=>{arch(s,10.1,H0+3.4,H0+3.4,1.15,.35,.3,12);for(const q of [8.8,11.4])block(s,q-.24,q+.24,H0,H0+3.6,.32);k.beam(spot(s,8.4,.2,H0+3.7),spot(s,10.1,.2,H0+5.2),.4,.2);k.beam(spot(s,10.1,.2,H0+5.2),spot(s,11.8,.2,H0+3.7),.4,.2)})}
  function courtSW(){const e=W('e',14.8,31,-14.4),n=W('n',-32,-14.4,14.8);face(e,[...both([8.8],[12]),[13,12],[3.2,12],[13.2,5.9]],door(e,8.8),[1]);face(n,both([3.5,9,14],[12,5.9]))}
  function courtSE(){const w=W('w',15.6,28.4,16),n=W('n',16,34,15.6);face(w,[[5.2,12],[10.4,12,1.18,2.1,2],[5.2,5.9],[10.4,5.9,1.18,2.1,2]],[],[0]);face(n,both([3.4,8.6,14],[12,5.9]))}

  item(['North wing','Nordflügel'],['The way in from the bridge. Its court side has a gate with a pediment and green doors.','Der Weg herein von der Brücke. Auf der Hofseite sitzen ein Tor mit Giebel und grüne Türen.'],()=>{
    const f=W('s',-14,16.5,-33.6),c=14.8
    face(f,[...both([1.5,6.8,14.7,19.6,25.4,28.6],[12]),...tiny([10.7],[14.2,11.8,8]),...tiny([1.6,6.8],[9.1]),[28.6,5.9]],[...door(f,6.9),...door(f,19.6),...door(f,24),[f.at(c),H0+.06,'round',2.7,4,3,'dark']],[])
    loose('#c18e76',ASHLAR,()=>{for(const s of [-1,1])block(f,c+s*2-.55,c+s*2+.55,H0,9.4,.3);block(f,c-2.8,c+2.8,9.4,9.85,.4)});loose('#d0a48c',PLAIN,()=>{arch(f,c,H0,H0+2.65,1.35,.32,.34,14);block(f,c-3,c+3,9.85,10.05,.6);k.tri(...[[-3,10.05],[3,10.05],[0,11.5]].map(([q,y])=>spot(f,c+q,.3,y)),[[0,0],[1,0],[0,1]]);for(const s of [-1,1])k.beam(spot(f,c+s*3.1,.3,10.1),spot(f,c,.3,11.65),.6,.2)})
    ridge('u',-20,23,-44.05,-33.15,-38.6,EAVE-.08,21.6);dorm(W('n',-42,43.4,-43.6),4.9,[[31.5,18.4],[37,18.4],[49,18.4],[54.5,18.4]],21.6);dorm(f,4.9,[[4,18.3],[11,18.3],[18.5,18.3],[26,18.3]],21.6);chimney(-7.2,-37.2,20,23.6);chimney(9,-37.6,20,23.6)
  })
  item(['West wing','Westflügel'],['Arches open towards the court. An open gallery with the portraits of the Wettins once joined the Summer House and the Hare House here.','Bögen öffnen sich zum Hof. Ein offener Gang mit der Ahnengalerie der Wettiner verband hier einst Sommerhaus und Hasenhaus.'],()=>{
    const f=W('e',-9,14.8,-32)
    face(f,[[6,12,1.15,2.1,2],[11,12,1.15,2.1,2],[16.2,12,1.15,2.1,2],[21.2,12,1.15,2.1,2],[2,12],[5.6,5.9]],arcade(f,[11.3,15.8,20.6]),[])
    ridge('v',-20,20,-42.45,-31.55,-37.2,EAVE-.08,21.9);dorm(W('w',-43.6,44.9,-42),5,[[38,18.4],[44,18.4],[50,18.4],[56,18.4]],21.9);dorm(f,5,[[5,18.3],[12,18.3],[19,18.3]],21.9)
    // The stair house in the corner.
    cube([-41,-29,-15.5,-9],4,21.3,25.9,{s:[[-30.5,14,.8,1.3],[-30.5,10.6,.8,1.3],[-30.5,7.2,.8,1.3]],e:[[-12.4,18.2,.85,1.4],[-12.4,13.4,.85,1.4],[-12.4,9,.85,1.4]],w:[[-12.2,18.6,.85,1.4]]},{line:[-37.8,-32.2,-12.2,-12.2]});chimney(-39.6,-14.4,20,24)
  })
  item(['Clock tower and south wing','Uhrturm und Südflügel'],['A clock and bell tower was set over the southern gate in 1572. The two houses with steep roofs beside it hold stairs.','Über das Südtor kam 1572 ein Uhr- und Glockenturm. In den beiden Häusern mit steilem Dach daneben liegen Treppen.'],()=>{
    const f=W('n',-8.4,10.9,33),c=f.of(.9)
    face(f,both([3,16.3],[12,5.9]),[[f.at(c),H0+.06,'round',3,4.4,3,'dark']],[]);loose('#c18e76',PLAIN,()=>{arch(f,c,H0,H0+2.9,1.5,.4,.3,14);block(f,c-2.4,c+2.4,9.7,10,.35)})
    ridge('u',-9,11.5,42.2,32.55,37.4,EAVE-.08,21.4)
    const T=[-2.6,4.4,33.1,42.7],a=(d,q)=>[[q-1,23.1,1,2.4],[q+1,23.1,1,2.4]].map(w=>[...w,1,'round']);cube(T,15,27,32.9,{s:a('s',.9),n:a('n',.9),e:[[37.9,23.3,1,2,1,'round']],w:[[37.9,23.3,1,2,1,'round']]},{over:.6,line:[.9,.9,37.3,38.5],kick:.2})
    for(const [d,v] of [['s',42.7],['n',33.1]]){const g=W(d,-2.6,4.4,v),h=g.of(.9),y=20.7,r=1.45,q=(t,s,o)=>spot(g,h+Math.sin(t)*s,o,y+Math.cos(t)*s);band(g,22.4,EDGE,.25,.14)
      loose('#e9e6de',PLAIN,()=>k.polygon(Array.from({length:28},(_,i)=>q(-i/14*Math.PI,r,.06))));loose('#a87f4a',PLAIN,()=>{arch(g,h,y,y,r-.08,.16,.14,28,0,360);for(let i=0;i<12;i++)k.beam(q(i*Math.PI/6,r*.72,.09),q(i*Math.PI/6,r*.9,.09),.1,.04);k.beam(q(.9,0,.12),q(.9,r*.55,.12),.12,.05);k.beam(q(3.6,0,.14),q(3.6,r*.82,.14),.09,.05)});wall(g,17,[],{y0:16})}
    const [x,z]=L(.9,37.9);loose('#d9a93a',IRON,()=>{k.cone(x,z,.1,.45,33,33.35,12);k.cone(x,z,.45,.45,33.35,33.55,12);k.cone(x,z,.45,.08,33.55,33.95,12);k.cone(x,z,.05,.02,33.9,35.4,6)})
    const small=q=>[q-1.05,q+1.05].flatMap(c=>[[c,20.1,.75,1.05],[c,17.7,.75,1.05]])
    cube([-14.4,-8.3,30,44.5],4,22.4,26.2,{s:small(-11.3),n:[[-11.3,18.4,.9,1.5],[-11.3,13,.9,1.5],[-11.3,8.8,.9,1.5]],e:[[31.6,12.6,.8,1.4],[31.6,7,.8,1.4],[38,19.4,.8,1.2]],w:[[38,19.4,.8,1.2]]},{line:[-11.35,-11.35,33.4,41.4]})
    cube([10.8,15.8,28.2,44.5],4,22.4,26.2,{s:small(13.3),n:[[13.3,18.4,.9,1.5],[13.3,13,.9,1.5],[13.3,8.8,.9,1.5]],w:[[30.4,12.6,.8,1.4],[30.4,7,.8,1.4],[38,19.4,.8,1.2]]},{line:[13.3,13.3,31.2,41.8]})
  })
  item(['Palace church','Schlosskirche'],['Consecrated on 30 January 1572, one of the first churches built for Protestant services. Lucas Cranach the Younger painted the elector, his wife and their 14 children under the cross on its altar.','Am 30. Januar 1572 geweiht, eine der ersten für den evangelischen Gottesdienst gebauten Kirchen. Lucas Cranach der Jüngere malte auf dem Altar den Kurfürsten, seine Frau und ihre 14 Kinder unter dem Kreuz.'],()=>{
    const e=W('e',-14.8,15.7,52.6),s=W('s',45,52.6,15.7),n=W('n',43.4,52.6,-14.8),w=W('w',-8,15.6,34),A=(q,y,h)=>q.map(c=>[c,y,2.5,h,1,'round'])
    wall(e,EAVE,win(e,[...A([4.6,9.5,14.3,18.6],11.7,3.4),...A([4.6,9.5,14.3,18.6],6.2,3.4),[1.3,12,.8,1.2],[1.3,8.4,.8,1.2],[22.6,12,.8,1.2],[22.6,8.4,.8,1.2],[27,12.4],[27,9.9,1.1,1.6],[27,6.3]]))
    wall(s,EAVE,win(s,[[3.8,12,1.1,1.9]]));wall(n,EAVE,win(n,[[4.6,12],[4.6,6.2]]));base(e,4.35);base(s,4.35);base(n,4.35)
    face(w,[...[3.4,8.1,12.6,17].flatMap(c=>[[c,11.3,2.2,3.2,1,'round'],...c===8.1?[]:[[c,6.2,2.2,3.2,1,'round']]]),...tiny([21.4],[13.2,10.4,7])],arcade(w,[8.1],2.3,4.4),[])
    taper([33.5,53.05,-15.3,16.15],[42.4,43.8,-8,7.2],[[0,EAVE-.08],[.1,EAVE+1.05],[1,25.6]])
    // The white gable with its round window on the south side.
    const g=W('s',43.6,52.4,15.9),c=4.4;S.gable(g,[0,EAVE],[c,21],[8.8,EAVE],[],{ink:WHITE,trim:EDGE,base:EAVE-.2,back:false,w:.3});S.hole(g,c,18.1,.55,TERRA);const q=(a,v,y)=>at(43.6+a,v,y);slate([[q(-.2,16.2,EAVE),q(c,16.2,21.1),q(c,11.1,21.1)],[q(9,16.2,EAVE),q(c,16.2,21.1),q(c,11.1,21.1)]])
    dorm(e,9.2,[[6,18.8],[15,18.8],[24,18.8]],25.6);dorm(w,8.8,[[7,18.8],[15,18.8]],25.6)
    // The stair tower between the church and the corner house.
    cube([31,42.5,-14.6,-8],4,24.4,28.8,{w:[14.4,11.4,8.4,20.4].flatMap(y=>[[-12.6,y,.8,1.15],[-10,y,.8,1.15]]),s:[[32.4,14.4,.8,1.15],[32.4,9,.8,1.15],[33.6,20.4,.8,1.15],[37.5,21.6,.8,1.15]],e:[[-11.3,21.8,.85,1.3]]},{line:[34.6,39,-11.3,-11.3]})
  })

  item(['Bridge and gatehouse','Brücke und Torhaus'],['The bridge over the old ditch and the gatehouse in front of the northern gate date from about 1573.','Die Brücke über den alten Graben und das Torhaus vor dem Nordtor stammen von etwa 1573.'],()=>{
    const E=W('w',-68,-43.6,-5.6),R=W('e',-68,-43.6,7),top=(f,q)=>bridge(f===E?-68+q:-43.6-q)
    for(const f of [E,R]){const y0=Math.min(...[0,.3,.6,1].map(t=>ground(...f.at(f.long*t,.6))))-1.2,ring=[[0,y0],[f.long,y0],[f.long,top(f,f.long)+1.05],[0,top(f,0)+1.05]],holes=(f===E?[6.5,13]:[17.9,11.4]).map(c=>[f.at(c),y0+.1,'round',4.8,1.9-y0,3.5,'dark'])
      u({ink:WHITE,kind:PLASTER},()=>{front(k,f,ring,holes);front(k,F(f.at(f.long,-.55),f.at(0,-.55)),[[0,1],[f.long,1],[f.long,top(f,0)+1.05],[0,top(f,f.long)+1.05]],[])});loose(EDGE,PLAIN,()=>{k.beam(spot(f,0,-.28,top(f,0)+1.1),spot(f,f.long,-.28,top(f,f.long)+1.1),.8,.16);for(const [p] of holes){const c=(p[0]-f.at(0)[0])*f.d[0]+(p[1]-f.at(0)[1])*f.d[1];arch(f,c,-.5,-.5,2.4,.3,.08,14)}})}
    u({ink:'#a5877a',kind:ASHLAR},()=>k.lid(BRIDGE,(x,z)=>bridge(own(x,z)[1])));loose(WHITE,PLASTER,()=>block(E,17,18.6,-2.4,3.6,.15,-.1,1.6))
  })

  // Stone basins in the court.
  for(const [a,b,r] of [[-12.5,-6,1.05],[-13,14,1.3],[14.5,-5,1.15]]){const [x,z]=L(a,b),y=ground(x,z);loose('#a69f93',PLAIN,()=>{k.solid(arc(x,z,r*1.5,0,360,8),y-.3,y+.12);k.cone(x,z,r*.8,r,y+.1,y+.85,12);k.cone(x,z,.16,.12,y+.8,y+1.9,8);k.cone(x,z,.12,.26,y+1.9,y+2.05,8)});loose('#2f3a3b',PLAIN,()=>k.lid(arc(x,z,r*.92,0,360,12),y+.87))}
  // Garden walls between the palace and the stables, bushes and trees that the photographs show.
  loose('#e3ded4',PLASTER,()=>{for(const [a,b,c,d] of [[-41.6,-41.2,45,60],[-9,-8.6,46,60],[8.6,9,46,60],[-37,-9,59.6,60]]){const q=box(a,b,c,d),y=Math.min(...q.map(o=>ground(...o)));k.solid(q,y-1,ground(...L((a+b)/2,(c+d)/2))+1.1)}})
  for(const [a,b,h] of [[-28,50,1.4],[-20,52,1.6],[-15,48,1.3],[14,50,2.2]])p.tree(...L(a,b),{kind:'bush',h,ink:'#5c7440'})
  for(const [a,b,h] of [[-9,95,9],[9,96,8],[12,122,8],[64,36,12],[55,-6,4]])p.tree(...L(a,b),{h,ink:h<5?'#5a3240':'#55703a'})
}
const HOUSE=['#e9e5dc',PLASTER],yard={wall:HOUSE,trim:TERRA,chimneys:false}
export const castle=surveyed({
  id:'augustusburg',name:['Augustusburg Hunting Lodge','Schloss Augustusburg'],place:['Germany','Deutschland'],spot:[13.09931,50.81293],zero:510.6,survey:280,reach:280,park:200,office:'sn',more,
  level:[[LAND,(x,z)=>{const v=own(x,z)[1];return v>33?4.5:H0-.02}]],clear:(x,z)=>{const [u,v]=own(x,z);return u>-60&&u<64&&v>-96&&v<150},
  sun:[205,38],
  look:{loose:true,wall:HOUSE,roof:['#4e535b',SLATE],windows:{wide:1,high:1.5,every:3.6,story:3.1},trim:TERRA,
    parts:[[...L(-29,100),{...yard,windows:null,name:['Western stables','Westliches Stallgebäude'],text:['Long stable of the outer court. Parts of its old floors, ceilings and doors survive.','Langer Stall des Wirtschaftshofs. Teile der alten Böden, Decken und Türen sind erhalten.']}],[...L(31,100),{...yard,name:['Eastern stables','Östliches Stallgebäude'],text:['One of the two wings left of a second court, which once was closed in the south too.','Einer der beiden erhaltenen Flügel eines zweiten Hofs, der einst auch im Süden geschlossen war.']}],...[111,120].map(v=>[...L(.5,v),{...yard,name:['Well house','Brunnenhaus'],text:['Over a well 130.6 metres deep, sunk through hard rock from 1568 to 1577.','Über einem 130,6 Meter tiefen Brunnen, der von 1568 bis 1577 durch hartes Gestein getrieben wurde.']}])],
    openings:(k,ground,data)=>{for(const b of data){if(!b.foot[0])continue;const q=b.foot[0].map(o=>own(...o)),n=q.length,u=q.reduce((s,o)=>s+o[0]/n,0),v=q.reduce((s,o)=>s+o[1]/n,0);if(u>-44&&u<55&&v>-52&&v<47)b.skip=true}return []}},
  home:[at(0,0,8),232,26,190],mini:{view:[at(0,2,12),215,27,185],foot:-3},table:[...L(0,0),110,14],
  about:['Outline, roofs and ground come from the official 3D survey of Saxony. The windows, portals and roof houses are drawn by hand after 26 aerial photographs: their cameras were solved with the survey, so that every wall could be turned upright and measured. The carving of the portals, the figures and the coats of arms are simplified. Windows low in the court that market stalls or shadows hide are estimates. The stables, the well house and the gatehouse are measured, but their windows are added by rule. The rooms are not shown.','Umriss, Dächer und Gelände stammen aus der amtlichen 3D-Vermessung von Sachsen. Fenster, Portale und Dachhäuser sind von Hand nach 26 Luftbildern gezeichnet: Ihre Kameras wurden mit der Vermessung berechnet, sodass sich jede Wand aufrichten und messen ließ. Der Schmuck der Portale, die Figuren und die Wappen sind vereinfacht. Tief liegende Fenster im Hof, die Stände oder Schatten verdecken, sind geschätzt. Ställe, Brunnenhaus und Torhaus sind vermessen, ihre Fenster aber nach Regeln ergänzt. Die Räume werden nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The palace with its four corner houses, the stables and the well house.','Das Schloss mit seinen vier Eckhäusern, den Ställen und dem Brunnenhaus.']]],
  sights:[[['Four crowns above the hill','Vier Kronen über dem Berg'],at(0,0,10),236,16,150],[['Northern portal','Nordportal'],at(.7,-44,10),14,12,42,undefined,[320,34]],[['Courtyard','Schlosshof'],at(6,-14,9),200,24,42],[['Palace church','Schlosskirche'],at(50,0,10),82,12,62,undefined,[120,34]],[['Clock tower and southern gate','Uhrturm und Südtor'],at(.8,44,14),200,10,46],[['Hare House','Hasenhaus'],at(-30,32,20),238,18,52],[['Belvedere','Belvedere'],at(-28,-30,29),300,16,34],[['Stables and well house','Ställe und Brunnenhaus'],at(0,100,6),205,24,110],[['From above','Von oben'],at(0,20,4),204,56,190]],
  story:[['A knights’ castle called Schellenberg stood on this hilltop from about 1220. After a fire it fell into decay, and in 1567 Elector Augustus of Saxony had its remains cleared away to build a hunting and pleasure palace that bears his name.','Auf dieser Bergkuppe stand seit etwa 1220 die Ritterburg Schellenberg. Nach einem Brand verfiel sie, und 1567 ließ Kurfürst August von Sachsen ihre Reste abräumen, um ein Jagd- und Lustschloss zu bauen, das seinen Namen trägt.'],['The foundation stone was laid on 30 March 1568. Hieronymus Lotter, mayor of Leipzig, led the works until the elector dismissed him in 1571, and Rochus zu Lynar took over. On 30 January 1572 the palace and its church were opened. The plan is a square with four corner houses, so that the court between them has the shape of a Greek cross.','Der Grundstein wurde am 30. März 1568 gelegt. Hieronymus Lotter, Bürgermeister von Leipzig, leitete den Bau, bis der Kurfürst ihn 1571 entließ und Rochus zu Lynar übernahm. Am 30. Januar 1572 wurden Schloss und Kirche eingeweiht. Der Grundriss ist ein Quadrat mit vier Eckhäusern, sodass der Hof zwischen ihnen die Form eines griechischen Kreuzes hat.'],['Water was the great trouble of a palace on a mountain. Miners, and later poachers as a punishment, sank the well by lighting fires against the rock, a little more than a metre in a month. The court painter Heinrich Göding painted the rooms of all four houses from 1570 to 1573.','Wasser war die große Sorge eines Schlosses auf dem Berg. Bergleute, später zur Strafe auch Wilderer, trieben den Brunnen mit Feuer in den Fels, etwas mehr als einen Meter im Monat. Der Hofmaler Heinrich Göding malte von 1570 bis 1573 die Räume aller vier Häuser aus.'],['In the 18th century the court no longer came to hunt. The palace became an office and from 1790 to 1849 a prison, and its roofs lost their many chimneys and most of the walk around them. In 1933 the National Socialists ran a concentration camp here and later a school for party leaders. Today it holds museums of motorcycles and of hunting, and a youth hostel.','Im 18. Jahrhundert kam der Hof nicht mehr zur Jagd. Das Schloss wurde Amtssitz und von 1790 bis 1849 Gefängnis, und seine Dächer verloren die vielen Schornsteine und den größten Teil ihres Umgangs. 1933 richteten die Nationalsozialisten hier ein Konzentrationslager ein und später eine Schule für Parteiführer. Heute sind hier Museen für Motorräder und für die Jagd und eine Jugendherberge.']],
  sources:[['Augustusburg / Scharfenstein / Lichtenwalde Schlossbetriebe: Schloss Augustusburg','https://www.augustusburg-schloss.de/ausstellungen-1/schloss-augustusburg'],['Veikkos Archiv: Schloss Augustusburg','https://veikkos-archiv.com/index.php?title=Schloss_Augustusburg']]
})
