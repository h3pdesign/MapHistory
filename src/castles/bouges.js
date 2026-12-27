import {pave,surveyed} from './survey.js'
import {loire} from './loire.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,BRICK,CLOTH,IRON,LEAVES,PLAIN,RUBBLE,SLATE,within} from './kit.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs from the pool in the west through the house
// to the court in the east, v from the French garden in the north to the yard of the stables. The zero lies 134 m above the sea.
const D=turned(3.66,-0.66,85.6),{P,F,box,ring,bear}=D
const WALL='#ddd3ba',STONE='#e4dcc6',SHADE='#c9bfa6',PANE='#e6e4dc',ZINC='#9aa2a6',SLATES='#5b6067',RENDER='#d5bd8c',BRICKS='#b57f62',ROUGH='#b9ae98',IRONS='#3c4144'
// Houses of the map within these rings are left out, see scripts/castle_france.py.
const BARE=[[[-10.6,-16.6],[15.3,-18.6],[17.9,15.3],[-8.0,17.3]],[[-55.6,24.0],[-40.7,22.8],[-37.1,69.7],[-52.0,70.8]],[[-53.3,53.9],[24.4,47.9],[25.8,65.8],[-51.9,71.8]],[[17.4,21.4],[28.4,20.5],[29.4,33.5],[18.4,34.3]],[[18.7,38.3],[29.7,37.5],[30.6,49.4],[19.6,50.3]]]
const POOL=[[-66,6.2],[-50,6.2],[-50,5.3],...Array.from({length:11},(_,i)=>{const a=(180-18*i)*Math.PI/180;return [-50+Math.sin(a)*4.9,.4-Math.cos(a)*4.9]}),[-50,-5.4],[-66,-5.4]].filter((q,i,l)=>i===0||Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>.05)
const story=(name,text)=>({item:{name,text}}),place=(u,y,v)=>{const [x,z]=P(u,v);return [x,y,z]}

function more(k,ground,p,data){
  // The lawn of the yard is no water, though the map has it so.
  if(data.around)data.around.areas=data.around.areas.filter(([kind,[r]])=>kind!==1||!within(box(-48,22,14,54),...r[0]))
  for(const [a,b,c,d] of [[-19,-18,21,17.4],[20,-9.6,66,9.4],[-66,-18,-18,-13.6],[-66,13.6,-18,17.4],[-16.4,-82,-14.2,-17],[-14,-90,13,-83.6],[-47.6,22.4,13.6,53],[-22.5,-10,-18,10],[-70,-14,-67,14],[-49.8,-13.6,-47.6,-5.6],[-49.8,6.4,-47.6,13.6]])pave(data,box(a,b,c,d))
  k.using({ink:WALL,kind:PLAIN},()=>{const t=loire(k,D,{wall:WALL,stone:STONE,shade:SHADE,pane:PANE,slate:SLATES});house(k,t);k.using({loose:true},()=>stables(k,t));garden(k,ground,p,t);fences(k,ground,t)})
}

// The middle of the windows along the long fronts, from the middle of the house.
const COLS=[-11.75,-8.85,-5.9,5.9,8.85,11.75],MID=[-2.75,0,2.75],HALF=14.2,DEEP=10.35
const glass=(o={})=>({hood:'none',rim:.2,cols:4,rows:6,sill:true,...o})
function house(k,t){
  const {loose,block,m}=t
  /** One long front: f its wall, g the middle that stands forward. */
  const front=(f,g)=>{
    const a=[],b=[],c=f.long/2,d=g.long/2
    for(const v of COLS){a.push(...t.win(f,c+v,1.6,1.38,3.5,glass()),...t.win(f,c+v,6.65,1.38,3.75,glass()));a.push([f.at(c+v),.06,'segment',1.4,.56,.3,'pane'])}
    for(const v of MID){const w=v?1.38:1.7;b.push(...t.win(g,d+v,v?1.6:.78,w,v?3.5:4.32,glass({round:true,door:!v,rows:v?6:7,rim:.24})),...t.win(g,d+v,6.2,w,4.2,glass({sill:false,rows:7})));if(v)b.push([g.at(d+v),.06,'segment',1.3,.56,.3,'pane'])}
    // Grooves between the courses of the middle and of the corners.
    loose(SHADE,PLAIN,()=>{
      for(let y=1.1;y<11;y+=.44){if(y>5.5&&y<6.3)continue;const low=y<5.6,gaps=MID.map(v=>[d+v-(v?.95:1.1),d+v+(v?.95:1.1)]),cut=low?y>.7&&y<5.35:y<10.7;let u=0;for(const [p,q] of cut?gaps:[]){block(g,u,p,y,y+.045,.012);u=q}block(g,u,g.long,y,y+.045,.012);for(const [p,q] of [[0,1],[f.long-1,f.long]])block(f,p,q,y,y+.045,.012)}
    })
    // The balcony on four consoles.
    loose(STONE,PLAIN,()=>{block(g,.05,g.long-.05,5.86,6.12,1.35,-.1,1.25);for(const v of [-4.1,-1.45,1.45,4.1])for(const [y0,y1,o0,o1] of [[5.3,5.86,.75,1.1],[4.75,5.3,.45,.75],[4.1,4.75,.3,.45],[3.5,3.95,.05,.22]])block(g,d+v-.27,d+v+.27,y0,y1,o1,-.1,o0)})
    loose(IRONS,IRON,()=>{const q=(u,o,y)=>t.spot(g,u,o,y),A=[.1,1.28],B=[g.long-.1,1.28];for(const y of [6.2,6.42,7,7.12]){k.beam(q(...A,y),q(...B,y),.045);for(const u of [.1,g.long-.1])k.beam(q(u,0,y),q(u,1.28,y),.045)}const r=g.part(.1,g.long-.1,1.28);for(let i=0;i<=18;i++){const u=i*r.long/18;block(r,u-.02,u+.02,6.15,7.1,.02,-.02);if(i<18)m.arch(r,u+r.long/36,6.71,6.71,.19,.035,.02,8,0,360)}})
    // Steps to the door, half an oval.
    k.using({ink:ROUGH,kind:ASHLAR},()=>{for(let i=0;i<5;i++){const w=1.55+i*.36,o=.75+i*.4;k.solid(Array.from({length:13},(_,j)=>{const s=Math.PI*j/12;return g.at(d-Math.cos(s)*w,Math.sin(s)**.6*o)}).concat([g.at(d+w,-.2),g.at(d-w,-.2)]),-.6,.75-i*.15)}})
    // The pediment.
    loose(STONE,PLAIN,()=>{const L=[-.35,g.long+.35];t.slab(g,[[L[0],11.86],[L[1],11.86],[d,13.75]],.02,-.6);for(const [p,q] of [[L[0]-.1,d],[L[1]+.1,d]])k.beam(t.spot(g,p,-.05,11.92),t.spot(g,q,-.05,13.86),.62,.24)})
    loose('#efe8d6',PLAIN,()=>{const e=(u,y,a,b,o,n=14)=>t.slab(g,Array.from({length:n},(_,i)=>[d+u+Math.cos(i/n*6.2832)*a,y+Math.sin(i/n*6.2832)*b]),o,0);e(0,12.55,.5,.55,.2);e(0,13.2,.35,.18,.24);for(const s of [-1,1]){e(s*.95,12.45,.5,.3,.16);e(s*1.25,12.72,.24,.24,.24);e(s*1.75,12.28,.6,.17,.12);e(s*2.35,12.2,.3,.12,.1)}})
    return [a,b]
  }
  k.using(story(['The house','Das Haus'],['The ironmaster Leblanc de Marnaval had the old fortified house pulled down and built this one of dressed stone in the 1760s. Its architect is not known.','Der Hüttenbesitzer Leblanc de Marnaval ließ das alte feste Haus abreißen und in den 1760er Jahren dieses aus Werkstein bauen. Der Architekt ist nicht bekannt.']),()=>{
    const E=t.east(DEEP,-HALF,HALF),W=t.west(-DEEP,-HALF,HALF),N=t.north(-HALF,-DEEP,DEEP),S=t.south(HALF,-DEEP,DEEP),E2=t.east(DEEP+.32,-4.6,4.6),W2=t.west(-DEEP-.32,-4.6,4.6);for(const f of [E,W,N,S,E2,W2])f.c=null
    const [a,b]=front(E,E2),[c,d]=front(W,W2),open=[...a,...c]
    // The short sides: five windows in a row, the middle under a small pediment.
    const N2=t.north(-HALF-.2,-3.05,3.05),S2=t.south(HALF+.2,-3.05,3.05);N2.c=S2.c=null
    for(const [f,g] of [[N,N2],[S,S2]]){
      const c=f.long/2,mid=[...t.win(g,3.05,1.6,1.6,3.5,glass({round:true,deep:.16})),...t.win(g,3.05,6.65,1.6,3.75,glass({deep:.16})),[g.at(3.05),.06,'segment',1.4,.56,.16,'pane']]
      for(const v of [-7.95,-4.55,4.55,7.95]){const door=f===N&&Math.abs(v)>7;open.push(...t.win(f,c+v,door?1.1:1.6,1.38,door?4:3.5,glass({door})),...t.win(f,c+v,6.65,1.38,3.75,glass()));if(!door)open.push([f.at(c+v),.06,'segment',1.4,.56,.3,'pane'])
        if(door){const s=v>0?-1:1;k.using({ink:ROUGH},()=>{const b=(p,q,y)=>k.solid([f.at(Math.min(p,q),1.3),f.at(Math.min(p,q),-.1),f.at(Math.max(p,q),-.1),f.at(Math.max(p,q),1.3)].reverse(),-.8,y);b(c+v-.95,c+v+.95,1.05);for(let i=0;i<5;i++)b(c+v+s*(.95+i*.32),c+v+s*(1.27+i*.32),.88-i*.17)});loose(IRONS,IRON,()=>{const q=(d,y)=>t.spot(f,c+v+d*s,1.25,y);k.beam(q(-.9,2),q(.95,2),.05);k.beam(q(.95,2),q(2.5,1.1),.05);k.beam(t.spot(f,c+v-.9*s,0,2),q(-.9,2),.05);for(let i=0;i<=16;i++){const d=-.9+i*.21,y=d<.95?1.05:1.05-(d-.95)*.55;k.beam(q(d,Math.max(0,y)),q(d,y+.95),.03)}})}}
      k.solid([g.at(0),g.at(6.1),g.at(6.1,-.5),g.at(0,-.5)],-1,11.4,{openings:mid});t.belt(g,[[5.72,.26,.12],[11.3,.22,.14],[11.52,.36,.45]])
      loose(STONE,PLAIN,()=>{t.slab(g,[[-.35,11.86],[6.45,11.86],[3.05,13.2]],.02,-.6);for(const p of [-.4,6.5])k.beam(t.spot(g,p,-.05,11.92),t.spot(g,3.05,-.05,13.28),.6,.2);for(const q of f===N?[[1.2,9.9],[4.9,4.6]]:[[1.05,9.9],[5.05,9.9]])m.arch(g,q[0],q[1],q[1],.32,.1,.05,12,0,360)})
      loose('#efe8d6',PLAIN,()=>{for(const [u,y,a,b] of [[0,12.4,.35,.4],[-.8,12.25,.5,.22],[.8,12.25,.5,.22],[-1.7,12.08,.5,.12],[1.7,12.08,.5,.12]])t.slab(g,Array.from({length:12},(_,i)=>[3.05+u+Math.cos(i/12*6.2832)*a,y+Math.sin(i/12*6.2832)*b]),.14,0)})
      loose(SHADE,PLAIN,()=>{for(let y=1.1;y<11;y+=.44){if(y>5.5&&y<6.3)continue;const w=y>.9&&y<5.4||y>6.4&&y<10.7;for(const [p,q] of w?[[0,1.95],[4.15,6.1]]:[[0,6.1]])block(g,p,q,y,y+.045,.012);for(const [p,q] of [[0,1],[f.long-1,f.long]])block(f,p,q,y,y+.045,.012)}})
    }
    k.solid(box(-DEEP,-HALF,DEEP,HALF),-1,11.4,{openings:open});k.solid(box(-DEEP-.32,-4.6,DEEP+.32,4.6),-1,11.4,{openings:[...b,...d]})
    k.using({ink:ROUGH},()=>{for(const f of [E,W,N,S])for(const [p,q] of f.long>25?[[0,f.long/2-4.6],[f.long/2+4.6,f.long]]:[[0,f.long]])loose(STONE,PLAIN,()=>block(f,p,q,.68,.78,.05))})
    for(const f of [E,W,N,S,E2,W2]){t.belt(f,[[5.72,.26,.12]]);t.belt(f,[[11.3,.22,.14],[11.52,.36,.45]],-.05,f.long+.05)}
    // The breastwork before the roof: balusters over the windows, closed over the middle.
    for(const f of [E,W,N,S]){const c=f.long/2,h=f.long>25?4.7:3.1,g=f.part(0,f.long,-.3);loose(STONE,PLAIN,()=>{block(g,0,g.long,11.85,12.02,.24,-.24);block(g,c-h,c+h,12,12.9,.2,-.2)});for(const [p,q] of [[.1,c-h],[c+h,f.long-.1]])m.balustrade(g,p,q,12,{h:.92,every:(q-p)/Math.round((q-p)/2.95),step:.3,pier:1,ink:STONE})}
    // A low roof of metal.
    const r=(u,v,y)=>[place(-u,y,-v),place(u,y,-v),place(u,y,v),place(-u,y,v)],A=r(DEEP-.55,HALF-.55,11.75),B=r(2.6,2.7,13.75),C=place(0,14,0);k.using({ink:ZINC,kind:PLAIN,loose:'roof'},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(A[i],A[j],B[j],B[i]);t.o.up(B[i],B[j],C)}})
    loose('#b7bdbf',PLAIN,()=>{for(let i=0;i<4;i++)k.beam([A[i][0],A[i][1]+.03,A[i][2]],[B[i][0],B[i][1]+.03,B[i][2]],.1,.06)})
    for(const [u,v,l,w,y] of [[-2.5,-8.7,.7,2,13.3],[2.5,-9.4,1.6,4.6,13.3],[5.3,-10.2,2,.7,13.1],[-6.2,-3.7,2,.7,13.2],[-6.7,3.9,2.1,.8,13.2],[7.4,-3.7,1,.7,13.1],[2.6,6.8,1.2,1,13.4],[5.5,7,1.8,.6,13.1]])k.using({ink:STONE},()=>k.solid(box(u-l/2,v-w/2,u+l/2,v+w/2),11.6,y))
    const [x,z]=P(0,0);loose(IRONS,IRON,()=>k.cone(x,z,.05,.03,13.9,19,6))
  })
}

/** A roof of slate in two slopes over a long house: [inwards, height] of the break, top of the ridge. */
function broken(k,t,u0,v0,u1,v1,y,brk,top,ends=[1,1]){
  const long=u1-u0>v1-v0,w=(long?v1-v0:u1-u0)/2,r=(d,h,o=0)=>[place(u0+(long&&!ends[0]?o:d),h,v0+(!long&&!ends[0]?o:d)),place(u1-(long&&!ends[1]?o:d),h,v0+(!long&&!ends[0]?o:d)),place(u1-(long&&!ends[1]?o:d),h,v1-(!long&&!ends[1]?o:d)),place(u0+(long&&!ends[0]?o:d),h,v1-(!long&&!ends[1]?o:d))]
  const A=r(-.4,y),B=r(brk[0],brk[1]),R=long?[place(u0+(ends[0]?w:0),top,v0+w),place(u1-(ends[1]?w:0),top,v0+w)]:[place(u0+w,top,v0+(ends[0]?w:0)),place(u0+w,top,v1-(ends[1]?w:0))]
  k.using({ink:SLATES,kind:SLATE},()=>{for(let i=0;i<4;i++){const j=(i+1)%4;t.o.up(A[i],A[j],B[j],B[i])}const s=long?[[B[0],B[1],R[1],R[0]],[B[2],B[3],R[0],R[1]],[B[3],B[0],R[0]],[B[1],B[2],R[1]]]:[[B[1],B[2],R[1],R[0]],[B[3],B[0],R[0],R[1]],[B[0],B[1],R[0]],[B[2],B[3],R[1]]];for(const q of s)t.o.up(...q);k.polygon([...A]);k.polygon([...A].reverse())})
  t.loose('#7f878c',PLAIN,()=>k.beam(R[0],R[1],.3,.16))
}
function stables(k,t){
  const {loose,block,m}=t,Y=-2.6,EAVE=2.3
  k.using(story(['Stables and yard','Ställe und Wirtschaftshof'],['The yard lies almost three metres below the house. Stables, tack room and orangery stand around it.','Der Hof liegt fast drei Meter tiefer als das Haus. Ställe, Sattelkammer und Orangerie stehen um ihn herum.']),()=>{
    const E=t.east(-47.7,22.2,53.2),N=t.north(53.2,-47.7,15.2),W=t.west(-57.5,22.2,63.8),S=t.south(64,-57.5,15.2),e=[],n=[],w=[],s=[],q={hood:'none',rim:.1,cols:2,rows:4,ink:'#cda56f'}
    // Nine glazed arches to the west of the yard.
    for(let i=0;i<9;i++){const v=24.2+i*3.35;e.push(...t.win(E,v,Y+.05,2.2,3.25,{hood:'none',rim:.36,round:true,door:true,cols:6,rows:6,ink:BRICKS}))}
    for(const u of [13.4,3,-7.2])n.push(...t.win(N,u,Y+.05,1.3,3,{...q,door:true,rows:6}));for(const u of [10.6,6,0,-4.2,-10.2])n.push(...t.win(N,u,Y+1.3,1.3,1.75,q))
    for(const u of [-13.6,-19.4,-30.2,-33.4,-44.6])n.push(...t.win(N,u,Y+1.2,1,1.9,{...q,round:true,ink:BRICKS,rim:.25}));for(const u of [-16.5,-27.6,-41.6])n.push(...t.win(N,u,Y+.05,1.05,3.05,{...q,round:true,door:true,rows:6,ink:BRICKS,rim:.25}));for(const u of [-22.2,-24.9,-36.2,-38.9])t.win(N,u,Y+.6,1.2,2.5,{...q,round:true,blind:true,ink:BRICKS,rim:.25})
    for(let v=26;v<62;v+=6)w.push(...t.win(W,v,.2,1,1.3,q));for(let u=-54;u<14;u+=6.5)if(u<-36||u>-7)s.push(...t.win(S,u,-1.2,1.1,1.6,q))
    k.using({ink:RENDER,kind:PLAIN},()=>{k.solid(box(-57.5,22.2,-47.7,63.8),-4,EAVE,{openings:[...e,...w]});k.solid(box(-57.5,53.2,15.2,64),-4,EAVE,{openings:[...n,...s]})})
    k.using({ink:ROUGH,kind:RUBBLE},()=>{for(const f of [N,S,W])for(const [a,b] of f===N?[[0,.9],[2.7,11.3],[13.1,21.5],[23.3,30.9],[32.5,42],[43.7,56],[57.6,62.8]]:[[0,f.long]])block(f,a,b,-3.6,Y+.6,.05)})
    for(const f of [E,N,W,S])loose(BRICKS,BRICK,()=>{block(f,0,f.long,EAVE-.62,EAVE-.42,.08);block(f,0,f.long,EAVE-.2,EAVE,.3);for(let u=.1;f===E||f===N?u<f.long-.2:0;u+=.45)block(f,u,u+.2,EAVE-.42,EAVE-.2,.2)})
    broken(k,t,-57.5,22.2,-47.7,63.8,EAVE,[1.7,5.8],8.9);broken(k,t,-57.5,53.2,15.2,64,EAVE,[1.75,5.8],8.8)
    k.using({ink:SLATES,kind:SLATE},()=>{const a=[place(-35,3.1,63.9),place(-7.6,3.1,63.9),place(-7.6,1.6,66.3),place(-35,1.6,66.3)];t.o.up(...a)});k.using({ink:RENDER,kind:PLAIN},()=>k.solid(box(-34.8,63.8,-7.8,66),-4,1.65))
    for(const [u,v] of [[-52,60.6],[-32,60.8],[-5.4,60],[5.4,60],[9,60]])t.flue(u,v,.9,.7,5,9.6,{ink:BRICKS})
    loose('#5a7239',LEAVES,()=>k.solid(ring([[-30,32.4],[-5.4,32.4],[-5.4,34],[-4,34],[-4,42.6],[-5.4,42.6],[-5.4,44],[-30,44],[-30,42.8],[-33.4,41.6],[-34.6,38.2],[-33.4,34.8],[-30,33.6]]),-3.6,Y+.14));loose('#33502c',LEAVES,()=>{for(const [u,v] of [[-27.4,33.8],[-8.8,33.8],[-27.4,42.4],[-8.8,42.4]]){const [x,z]=P(u,v);k.cone(x,z,.9,1,Y,Y+.5,12);k.cone(x,z,1,.45,Y+.5,Y+1.9,12);k.cone(x,z,.45,.1,Y+1.9,Y+2.15,12)}})
    // Two small lodges at the way in.
    for(const [a,b,c,d,h] of [[14,25.4,20.6,34.4,3.2],[14,42,20.6,50.6,3.2]]){const f=t.west(a,b,d),g=t.south(d,a,c),i=t.north(b,a,c);k.using({ink:RENDER,kind:PLAIN},()=>k.solid(box(a,b,c,d),-4.2,.2,{openings:[...t.win(f,(b+d)/2,-2.6,1.1,2.2,{...q,door:true}),...t.win(g,(a+c)/2,-1.5,1.1,1.3,q),...t.win(i,(a+c)/2,-1.5,1.1,1.3,q)]}));t.across(a,b,c,d,.2,h,{e0:3,e1:3,over:.35})}
  })
  k.using(story(['Terrace wall','Terrassenmauer'],['A stone balustrade separates the garden from the yard below.','Eine steinerne Balustrade trennt den Garten vom Hof darunter.']),()=>{
    k.using({ink:ROUGH,kind:RUBBLE},()=>k.solid(box(-47.7,21.5,5,22.2),-4,.16));const f=t.south(21.9,-47.6,5);m.balustrade(f,0,f.long,.16,{h:.95,every:3.6,step:.34,pier:.7,ink:STONE})
    const [x0,z0]=P(5.4,22.6),[x1,z1]=P(11.6,22.6);k.using({ink:ROUGH},()=>{k.stairs([x0,z0,.1],[x1,z1,Y],2,{solidTo:-4});k.solid(box(5,20.9,12.6,21.6),-4,.16);k.solid(box(3.6,21.4,5.4,23.6),-4,.12)});for(const v of [23.75]){const h=(u,y)=>place(u,y,v);loose(STONE,PLAIN,()=>{k.beam(h(5,1),h(11.8,-1.6),.34,.18);k.beam(h(5,.2),h(11.8,-2.45),.34,.2);for(let i=0;i<=17;i++){const u=5.2+i*.38,y=.25-(u-5)*.39,[x,z]=P(u,v);k.cone(x,z,.09,.05,y,y+.75,6)}})}
    const g=t.south(21.3,5,12.6);m.balustrade(g,0,g.long,.16,{h:.95,every:3.6,step:.34,pier:.7,ink:STONE})
  })
}

function fences(k,ground,t){
  const {loose,block,m}=t,low=(f)=>{const [x,z]=f.at(f.long/2);return ground(x,z)}
  const rail=pts=>{for(let i=0;i<pts.length-1;i++){const f=F(...pts[i],...pts[i+1]),y=low(f);k.using({ink:ROUGH,kind:RUBBLE},()=>block(f,0,f.long,y-.6,y+.12,.2,-.2));m.balustrade(f,0,f.long,y+.1,{h:.95,every:9,step:.36,pier:.5,ink:STONE})}}
  rail(curve(-4.6,-81.6,9.6,8.6,-90,-8,4));rail(curve(4.6,-81.6,8.6,8.6,8,90,4));rail(curve(-59.6,-11.6,10,8.4,-85,-5,4))
  k.using(story(['Gate','Tor'],['The railing between the stone posts has gilded points.','Das Gitter zwischen den Steinpfeilern hat vergoldete Spitzen.']),()=>{
    const f=t.east(66.4,-6.6,5.8),y=low(f);loose('#2f3a36',IRON,()=>{for(const h of [.35,2,2.3])block(f,0,f.long,y+h-.03,y+h+.03,.03,-.03);for(let u=.12;u<f.long;u+=.24)block(f,u-.014,u+.014,y+.1,y+2.4,.014,-.014)});loose('#c9a24a',PLAIN,()=>{for(let u=.12;u<f.long;u+=.24){const [x,z]=f.at(u);k.cone(x,z,.045,.005,y+2.4,y+2.68,4)}})
    for(const v of [-6.9,6.1]){const [x,z]=P(66.4,v);k.using({ink:STONE},()=>{k.solid(box(66,v-.4,66.8,v+.4),y-1,y+2.7);k.solid(box(65.85,v-.55,66.95,v+.55),y+2.7,y+2.95)});m.vase(x,y+2.95,z,1,{ink:STONE})}
    const wall=pts=>{for(let i=0;i<(pts.length-1)*2;i++){const e=i>>1,g=i%2?F(...pts[e],...pts[e+1]):F(...pts[e+1],...pts[e]),h=low(g);k.using({ink:ROUGH,kind:RUBBLE},()=>block(g,-.1,g.long+.1,h-1,h+1.7,.25,-.25));loose(STONE,PLAIN,()=>block(g,-.1,g.long+.1,h+1.68,h+1.85,.32,-.32))}};wall(curve(62,-7,4.4,6,0,88,4));wall(curve(62,6.4,4.4,6,92,180,4))
  })
}

/** A flat band along points of the plan, a little above the ground. */
const ribbon=(k,ground,pts,w,up=.09)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2],e=[(b[0]-a[0])/l*w*.3,(b[1]-a[1])/l*w*.3],q=(u,v)=>{const [x,z]=P(u,v);return [x,ground(x,z)+up,z]};k.polygon([q(a[0]-n[0]-e[0],a[1]-n[1]-e[1]),q(a[0]+n[0]-e[0],a[1]+n[1]-e[1]),q(b[0]+n[0]+e[0],b[1]+n[1]+e[1]),q(b[0]-n[0]+e[0],b[1]-n[1]+e[1])])}}
const curve=(u,v,a,b,from,to,n=12)=>Array.from({length:n+1},(_,i)=>{const t=(from+(to-from)*i/n)*Math.PI/180;return [u+Math.sin(t)*a,v-Math.cos(t)*b]})

function garden(k,ground,p,t){
  const {loose}=t,LINE='#d3cab4',HEDGE='#48652f',BOX='#3f5a2f'
  k.using(story(['Hedges of lime trees','Lindenhecken'],['Rows of limes, clipped into high green walls, frame the garden and the court.','Reihen von Linden, zu hohen grünen Wänden geschnitten, fassen Garten und Hof ein.']),()=>loose(HEDGE,LEAVES,()=>{
    for(const [a,b,c,d,h] of [[-20.4,-81.5,-16.6,-18.2,4.9],[-57.5,-21.8,-20.4,-18.2,4.2],[16.6,-79,20.4,-23,4.9],[17,-22,62.6,-13.4,4.7],[17,13.6,62.6,20,4.9],[-57.5,17.8,16,21,3.4]]){const n=Math.ceil((b-a+0*c)||1),L=c-a>d-b?c-a:d-b,m=Math.round(L/3.4);for(let i=0;i<m;i++){const s=i/m,e=(i+1)/m,q=(i*.618%1)*.12,o=(i*.37%1)*.1;c-a>d-b?k.solid(box(a+(c-a)*s,b-o,a+(c-a)*e,d+o),-3.4,h+q):k.solid(box(a-o,b+(d-b)*s,c+o,b+(d-b)*e),-3.4,h+q)}}
  }))
  k.using(story(['French garden','Französischer Garten'],['Low box hedges draw a pattern on the lawn north of the house. Clipped yews stand along its edges.','Niedrige Buchshecken zeichnen nördlich des Hauses ein Muster in den Rasen. Geschnittene Eiben stehen an seinen Rändern.']),()=>{
    loose(LINE,CLOTH,()=>{for(const s of [-1,1])for(const [q,w] of [[[[8.2,-22.6],[8.2,-29],[10.8,-29],[10.8,-72],[8.4,-72],[8.4,-76]],.45],[curve(0,-76,8.4,7.4,90,0,10),.45],[curve(0,-31.4,6.9,7.4,0,180,14),.5],[curve(0,-75,6.9,7.4,0,180,14),.5]])ribbon(k,ground,q.map(([u,v])=>[u*s,v]),w)})
    // Hedges of box, as strips with a flat top.
    const bush=(pts,w,h=.7)=>{for(let i=0;i<pts.length-1;i++){const [a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,d=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2],q=[[a[0]-d[0]*.7+d[1],a[1]-d[1]*.7-d[0]],[b[0]+d[0]*.7+d[1],b[1]+d[1]*.7-d[0]],[b[0]+d[0]*.7-d[1],b[1]+d[1]*.7+d[0]],[a[0]-d[0]*.7-d[1],a[1]-d[1]*.7+d[0]]],y=ground(...P(...a));k.solid(ring(q),y-.2,y+h+(i%2)*.012,{under:false})}}
    loose('#6a7f3a',LEAVES,()=>{for(const s of [-1,1]){
      const r=(q,w,h)=>bush(q.map(([u,v])=>[u*s,v]),w,h)
      r([...curve(0,-46.5,4.6,4.7,180,95,6),[5.4,-46.5],[5.4,-60.5],...curve(0,-60.5,4.6,4.4,85,0,6)],.7,.5)
      for(const [c,d] of [[-31.4,1],[-75,-1]]){
        r(curve(0,c,5.9,6.3,d>0?35:145,d>0?168:12,12),1);r([[.5,c+6.3*d],[.6,c+1*d],[.35,c-6*d]],1.1)
        for(const [e,l] of [[4.4,3],[2.6,4],[.7,4.4],[-1.2,4.3],[-3,3.4]])r([[.8,c+(e+1.7)*d],[l*.55,c+(e+.7)*d],[l,c+(e+.1)*d],[l*.98,c+(e-.7)*d]],.62)
      }
      for(let i=0;i<5;i++){const v=-46.6-i*3.4,q=i%2?1:-1;r(curve(8.2+q*.4,v,1.55,1.35,q*30,q*300,8),.62);r([[8.2-q*1.7,v-1.5],[8.2,v-1.7],[8.2+q*1.7,v-2.1]],.6)}
    }for(const v of [-39.6,-67.4])bush(curve(0,v,.65,.65,0,360,8),1.1)})
    for(const u of [-12.8,12])for(const v of [-27.4,-47,-61,-74]){const [x,z]=P(u,v),y=ground(x,z);loose(BOX,LEAVES,()=>{k.cone(x,z,.95,1.05,y,y+.5,12);k.cone(x,z,1.05,.4,y+.5,y+2.2,12);k.cone(x,z,.4,.08,y+2.2,y+2.45,12)})}
    const [x,z]=P(0,-53.4),y=ground(x,z);loose(STONE,PLAIN,()=>{k.cone(x,z,1,.85,y-.1,y+.35,12);k.cone(x,z,.6,.5,y+.35,y+1.3,12)});t.m.figure(x,y+1.3,z,1.7,{ink:'#d8d2c2',turn:bear(0),arm:true})
  })
  k.using(story(['Court of honour','Ehrenhof'],['Bands of white gravel roll like waves along both sides of the court.','Bänder aus weißem Kies rollen wie Wellen an beiden Seiten des Hofs entlang.']),()=>{
    loose('#e9e4d6',CLOTH,()=>{for(const [v,s] of [[-10.7,1],[10.5,-1]]){for(let i=0;i<14;i++){const u=20.8+i*2.95;ribbon(k,ground,[[u,v+s*.75],[u+.8,v+s*.75],[u+1.7,v+s*.2],[u+2.3,v-s*.5],[u+3,v-s*.65],[u+3.5,v-s*.2],[u+3.2,v+s*.2]],.5,.36)}}})
    loose('#5f7842',CLOTH,()=>{for(const v of [-10.7,10.5])ribbon(k,ground,Array.from({length:43},(_,i)=>[20+i,v]),2.5,.24)})
  })
  k.using(story(['Mirror pool','Spiegelbecken'],['The pool lies on the axis of the house, so that the west front is mirrored in it.','Das Becken liegt in der Achse des Hauses, sodass sich die Westfront darin spiegelt.']),()=>{
    k.water(ring(POOL),-.32);const [x,z]=P(-49.6,.4);loose('#4c4a40',PLAIN,()=>{k.cone(x,z,1,.7,-1,.15,9);k.cone(x,z,.6,.25,.15,.7,8)});t.m.figure(x,.5,z,1,{ink:'#4c4a40',turn:bear(270),arm:true});const q=[...POOL];loose(STONE,PLAIN,()=>{for(let i=0;i<q.length;i++){const [a,b]=[q[i],q[(i+1)%q.length]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*.45,-(b[0]-a[0])/l*.45];k.solid(ring([[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],b,a]),-1.2,.14)}})
  })
}

export const castle=surveyed({
  id:'bouges',name:['Château de Bouges','Schloss Bouges'],place:['Bouges-le-Château, France','Bouges-le-Château, Frankreich'],spot:[1.6729,47.0424],zero:134,survey:200,office:'fr',park:150,reach:230,woods:[60,.25],sun:[140,40],themes:[['6',['Baroque','Barock']]],
  clear:clearOf([...BARE,ring([[-70,-24],[-22,-24],[-22,-92],[21.5,-92],[21.5,-23],[70,-23],[70,21],[24,22],[24,52],[-60,68],[-60,22],[-70,20]])]),
  level:[[ring(POOL),-1],[box(-47.5,21.9,13.6,53),-2.62]],
  look:{loose:true,wall:['#d9cfba',6],trim:'#e2d8c4',windows:{wide:.95,high:1.3,every:5,story:2.9},parts:[]},
  more,
  about:['The ground, the outlines and the heights of the house, the stables, the hedges and the pool come from the laser survey of the French mapping agency. The four fronts and the yard are drawn by hand after photographs, to about half a metre. The carvings in the pediments and the patterns of box and gravel are simplified. The backs of the stables and the small lodges are estimated. The inside with its furniture is not shown.','Gelände, Umrisse und Höhen von Haus, Ställen, Hecken und Becken stammen aus der Laservermessung des französischen Kartenamts. Die vier Fronten und der Wirtschaftshof sind von Hand nach Fotografien gezeichnet, auf etwa einen halben Meter genau. Die Bildwerke in den Giebelfeldern und die Muster aus Buchs und Kies sind vereinfacht. Die Rückseiten der Ställe und die kleinen Pförtnerhäuser sind geschätzt. Das Innere mit seinen Möbeln fehlt.'],
  stages:[[2026,['Today','Heute'],['The house between its court, the French garden and the pool.','Das Haus zwischen Ehrenhof, französischem Garten und Wasserbecken.']]],
  mini:{view:[place(0,6,0),bear(125),24,105],foot:-3},home:[place(4,6.5,0),bear(76),11,46],cover:[place(3,6.8,0),bear(100),7,44],
  sights:[[['Court front','Hoffront'],place(10,6.6,0),bear(90),5,34],[['Balcony and pediment','Balkon und Giebelfeld'],place(10.5,8.6,0),bear(72),2,17],[['Front to the pool','Front zum Becken'],place(-10,6,0),bear(262),6,42],[['French garden','Französischer Garten'],place(0,0,-46),bear(8),30,78],[['Stables','Ställe'],place(-24,0,40),bear(98),26,56],[['From above','Von oben'],place(-4,0,2),bear(140),42,150]],
  story:[['In 1759 the ironmaster Leblanc de Marnaval bought the estate. About 1765 he pulled down the medieval house and built the present one.','1759 kaufte der Hüttenbesitzer Leblanc de Marnaval das Gut. Um 1765 riss er das mittelalterliche Haus ab und baute das heutige.'],
    ['He went bankrupt and had to sell in 1781. From 1818 to 1824 the house belonged to Talleyrand.','Er ging bankrott und musste 1781 verkaufen. Von 1818 bis 1824 gehörte das Haus Talleyrand.'],
    ['Henry Viguier, owner of a department store in Paris, bought Bouges in 1917. He and his wife filled it with furniture of the 18th century and left it to the State in 1967.','Henry Viguier, Besitzer eines Pariser Kaufhauses, kaufte Bouges 1917. Er und seine Frau richteten es mit Möbeln des 18. Jahrhunderts ein und überließen es 1967 dem Staat.']],
  sources:[['The Magazine Antiques: The château of Bouges in France','https://www.themagazineantiques.com/?p=11109'],['French ministry of culture: Château de Bouges','https://www.culture.gouv.fr/rechercher-une-publication-du-ministere-de-la-culture/repertoire-des-informations-publiques/Monuments-nationaux/chateau-de-bouges'],['Château de Bouges: Park and gardens','https://artsandculture.google.com/story/fAVhZ0IedQiKIg'],['Les Châteaux de la Loire: Parc et château de Bouges','https://leschateauxdelaloire.org/en/chateauxparcs-jardins/parc-et-chateau-de-bouges-3/']]
})
