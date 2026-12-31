import {surveyed} from './survey.js'
import {side} from './facade.js'
import {F,front,spot} from './timber.js'
import {crafts} from './hesse.js'
import {arc,ASHLAR,GLASS,PLAIN,PLASTER,RUBBLE,SLATE} from './kit.js'

// Roofs, wings and chapel stand on the survey. The four great towers, the turrets, slate storeys and all fronts that photographs show are
// drawn by hand: an aerial view from the south was solved as a camera against the survey and its fronts straightened to read them.
const STONE='#98938c',WARM='#aa9f90',TRIM='#c4b194',ROOF='#6d6b6e',CLAD='#55525a',WHITE='#e6e3da',RED='#8e4a46',BAR='#6b5a55',DARK='#6f675f'
const item=(name,text)=>({item:{name,text}})
const tools=(k,ground)=>crafts(k,ground,{stone:STONE,trim:TRIM,roof:ROOF,clad:CLAD,bar:BAR,red:RED})
// Fronts drawn by hand, left to right as seen from outside.
const COURT=F([-8.65,-8.05],[13.3,-10.6]),WING1=F([-.8,24],[-8.7,11.9]),WING2=F([-8.7,11.9],[-14.2,.7]),W1=F([.7,38.7],[8.1,37.6]),W2=F([8.1,37.6],[11.5,33]),W3=F([11.5,33],[14.4,35]),SHUT=F([14.4,35],[20.7,23.7])
const HIGH=F([18.6,17.9],[33.1,26.2]),EAST1=F([34.9,26.6],[36.8,23.8]),EAST2=F([39.5,23.1],[43.2,16.9]),EAST0=F([38.7,24.5],[39.5,23.1])
const INN=F([10.4,55.7],[20.6,47.2]),INNW=F([3.9,52.1],[8.6,55.9]),INNN=F([16.7,41.4],[3.7,51.9]),CH1=F([27.1,45.5],[44.8,50]),CH2=F([48.7,46.6],[53.4,47.5]),CH3=F([54,47],[58.2,43.7]),CH4=F([58.5,43.5],[59.1,38])
const GATE1=F([-20.9,45.6],[-17.9,41.7]),GATE2=F([-19.1,40.2],[-17.9,37.7]),GATEW=F([-30.5,34.4],[-32.8,38.3]),GATES=F([-32.8,38.3],[-21.6,45.2]),WEST=F([-47.75,6.2],[-40.7,5.8]),WEST2=F([-40.7,5.8],[-36.5,3.2])
const PALN=[F([-8.1,-18.8],[-20.3,-19]),F([-20.8,-18.9],[-35.2,-15.2])]

function openings(k,ground,data){
  const {strip}=tools(k,ground)
  // The survey lets the roof of the south wing run down over a notch in its front: its corners go back to the walls.
  for(const b of data)for(const p of b.points)if(p[1]<10.5)for(const [x,z,X,y,Z] of [[14.4,35,14.4,9.4,35],[11.5,33,11.5,9.4,33],[13.3,36.9,11.6,9.4,33.1],[15.9,36.6,14.4,9.4,35],[16.9,37.1,14.4,9.4,35],[18.3,34.8,15.3,9.6,32.9]])if(Math.hypot(p[0]-x,p[2]-z)<.4){p[0]=X;p[2]=Z;if(p[1]>3)p[1]=y}
  strip(data,COURT);strip(data,WING1,{tol:.9});strip(data,WING2,{tol:.7})
  for(const f of [W1,W2,W3,HIGH,EAST1,EAST2,INN,INNW,INNN,CH1,CH2,CH3,CH4,GATE1,GATES,GATEW,WEST,...PALN])strip(data,f)
  strip(data,SHUT,{tol:.75});strip(data,WEST2,{tol:.7});strip(data,GATE2,{tol:.3})
  return []
}

function more(k,ground,p,data){
  const t=tools(k,ground),{m,a,block,loose,win,lancet,octagon,dormers,strings,frieze,turret}=t,{slab,wall}=a,{slit}=m,story=(name,text,draw)=>k.using(item(name,text),draw),slate={ink:ROOF,kind:SLATE},stone={ink:STONE,kind:RUBBLE},warm={ink:WARM,kind:RUBBLE},clad={ink:CLAD,kind:SLATE}
  const D=-12,X=(f,u,y,n=2,h=1.7,o)=>win(f,u,y,n,.62,h,{across:.6,...o}),red=(f,u,y,n=1,w=.75,h=1.35)=>win(f,u,y,n,w,h,{ink:'#a8746a',frame:.13})
  /** Two pointed lights under one frame of light stone. */
  const twin=(f,u,y,w=.75,h=2.1)=>[-1,1].flatMap(s=>lancet(f,u+s*(w/2+.11),y,w,h))
  const four=ring=>ring.map((q,i)=>F(q,ring[(i+1)%ring.length])),low=(...q)=>Math.min(...q.map(v=>ground(...v)))
  // ---------------------------------------------------------------- The keep
  story(['New keep','Neuer Bergfried'],['Prince Georg gave it this form between 1881 and 1885. The square foot carries four round turrets, above them rises an eight-sided shaft with a gallery on brackets. The roof ends about 45 metres above the court.','Fürst Georg gab ihm zwischen 1881 und 1885 diese Gestalt. Der quadratische Fuß trägt vier runde Ecktürmchen, darüber steigt ein achteckiger Schaft mit einem Umgang auf Konsolen auf. Das Dach endet rund 45 Meter über dem Hof.'],()=>{
    const ring=[[-16.9,-.5],[-8.4,-1],[-8.7,-8.6],[-17.2,-8.1]],[s,e,n,w]=four(ring),c=[-12.8,-4.8]
    wall(s,-4,19.5,[...X(s,4,15.2,2,1.6),...X(s,4,12.6,1,1.6),...X(s,3.4,9.2,1,1.1),[s.at(3.5),3.9,'round',1.5,2.7,.5,'door'],...slit(s,2.2,17.4,.5,.4),...slit(s,5.4,17.4,.5,.4)],stone)
    wall(e,-4,19.5,[...X(e,2.6,2.7,2,2.1),...X(e,5.6,5.6,2,1.9),...X(e,4.9,10.4,1,1.7),...X(e,2.4,17.2,1,1.3),...X(e,4.3,17.2,1,1.3),[e.at(4.6),0,'rect',1.1,2.1,.4,'door'],...slit(e,6.4,.6,.7,.5)],stone)
    wall(n,-4,19.5,[...X(n,4,13,2,1.6),...X(n,4,16.6,1,1.4)],stone);wall(w,-4,19.5,[...X(w,4,14,2,1.6),...X(w,2.4,17.2,1,1.3),...X(w,5.2,17.2,1,1.3)],stone)
    // Oriel with two pointed windows above the court.
    const o=e.part(1.9,4.7,.75);k.using({ink:TRIM,kind:ASHLAR},()=>{front(k,o,[[0,12.6],[2.8,12.6],[2.8,16.2],[0,16.2]],twin(o,1.4,13.4,.72,2));for(const u of [0,2.8]){const q=[spot(o,u,0,12.6),spot(o,u,-.75,12.6),spot(o,u,-.75,16.2),spot(o,u,0,16.2)];k.quad(...u?q:q.reverse())}});slab([spot(o,-.15,.15,16.1),spot(o,2.95,.15,16.1),spot(o,2.95,-.8,16.9),spot(o,-.15,-.8,16.9)],slate);loose(TRIM,PLAIN,()=>{for(const u of [.3,2.5])for(let i=0;i<3;i++)block(o,u-.22,u+.22,11.3+i*.43,11.75+i*.43,-.5+i*.24,-.8);block(o,-.08,2.88,12.5,12.75,.08,-.8)})
    // The upper gallery between the turrets, with its small roof against the shaft.
    for(const [i,f] of [s,e,n,w].entries()){const g=f.part(0,f.long,.5);frieze(f,.8,f.long-.8,19.4,{step:.95,high:.95,out:.5});wall(g,19.55,22.6,[2.4,4.2,6].filter(u=>u<g.long-1.4).flatMap(u=>X(g,u,20.7,1,1.15)),stone);strings(g,[20.2],.8,g.long-.8);const h=c,q=[g.at(0,.25),g.at(g.long,.25)],r=q.map(([x,z])=>[h[0]+(x-h[0])*.6,h[1]+(z-h[1])*.6]);slab([[q[0][0],22.5,q[0][1]],[q[1][0],22.5,q[1][1]],[r[1][0],24.6,r[1][1]],[r[0][0],24.6,r[0][1]]],slate);void i}
    const eyes=(x,z,r,ys)=>ys.flatMap(([y,b])=>X(side(x,z,r,b,.7),.35,y,1,1,{across:0,frame:.09,bars:null}))
    turret(-8.7,-.8,1.15,15.8,17.2,25,28.8,{ops:()=>eyes(-8.7,-.8,1.13,[[23.4,150],[21,180]])});turret(-16.8,-.4,1.1,15.8,17.2,25,28.6,{ops:()=>eyes(-16.8,-.4,1.08,[[23.4,190],[21,160]])});turret(-17.2,-8.3,1.1,15.8,17.2,25,28.6);turret(-8.9,-8.9,1.6,8.6,11,25.8,30.4,{ops:()=>eyes(-8.9,-8.9,1.58,[[24,120],[21.4,90],[17.6,72],[15.2,72]])})
    for(const [x,z,r] of [[-8.7,-.8,1.15],[-16.8,-.4,1.1],[-17.2,-8.3,1.1],[-8.9,-8.9,1.6]])loose(TRIM,PLAIN,()=>{for(const y of [19.6,23])k.cone(x,z,r+.1,r+.1,y,y+.18,14)})
    // Shaft, gallery and roof.
    octagon(...c,3.55,22,34,{ink:STONE,kind:RUBBLE,ops:(f,i)=>i%2?[...X(f,f.long/2,24.4,1,1.2,{across:0}),...m.round(f,f.long/2,28.2,.6,1.4,{bars:null}),...X(f,f.long/2,32,2,1,{across:0,frame:.09})]:m.round(f,f.long/2,26.8+i*.3,.6,1.4,{bars:null})})
    for(const f of four(arc(...c,3.55,22.5,-337.5,8)))frieze(f,0,f.long,34.1,{step:.7,high:1,out:.5})
    octagon(...c,4.05,34.2,37.2,{ink:STONE,kind:RUBBLE,ops:f=>[.3,.7].flatMap(q=>X(f,f.long*q,35.5,1,.9,{across:0,frame:.1,bars:null}))})
    a.needle(...c,[[4.6,37.05],[3.9,38.1],[.12,45.6]],{n:8,turn:22.5});loose('#5d6268',PLAIN,()=>{const [x,z]=c;k.cone(x,z,.18,.12,45.4,46.2,7);k.cone(x,z,.08,.3,46.2,46.5,9);k.cone(x,z,.3,.06,46.5,46.8,9);k.beam([x,46.7,z],[x,49,z],.07);k.beam([x-.7,48.4,z],[x+.7,48.4,z],.45,.05)})
  })
  // ---------------------------------------------------------------- The old keep in the east
  story(['Old keep','Alter Stock'],['Also called the flag tower. Its two galleries on brackets and the corner turrets come from the rebuilding of the 19th century.','Auch Fahnenturm genannt. Die beiden Umgänge auf Konsolen und die Ecktürmchen stammen vom Umbau des 19. Jahrhunderts.'],()=>{
    const ring=[[25.4,3.4],[34.1,6.3],[36.9,-1.9],[28.2,-4.8]],fs=four(ring),[s,e,n,w]=fs,c=[31.15,.75],scale=(q,r)=>q.map(([x,z])=>[c[0]+(x-c[0])*r,c[1]+(z-c[1])*r])
    wall(s,D,18.4,[...lancet(s,4.2,10.4,.8,2.4),...X(s,6.6,14.6,1,1.4)],stone);wall(e,D,18.4,[...twin(e,3.6,15.6,.5,1.5),...X(e,3.6,11.6,1,1.5),...X(e,4.4,6,1,1.3),...X(e,3.4,.6,1,1.2)],stone);wall(n,D,18.4,[...X(n,4.4,15.2,2,1.4),...X(n,4.4,10,2,1.5)],stone);wall(w,D,18.4,[...X(w,3.4,9.4,1,1.4),...X(w,5.4,14,2,1.5)],stone)
    loose('#cfc6b4',PLAIN,()=>{for(let y=D;y<17;y+=.55)for(const f of [s,e]){const l=Math.round(y/.55)%2?.55:.85;block(f,f===s?f.long-l:0,f===s?f.long:l,y,y+.5,.05)}})
    for(const f of fs){frieze(f,.3,f.long-.3,18.4,{step:.62,high:.8,out:.45});const g=f.part(-.4,f.long+.4,.45);wall(g,18.5,21.4,[1.8,3.4,5.2,7,8.4].flatMap(u=>X(g,u,20.1,1,.65,{across:0,frame:0,bars:null})),stone);const [o,i]=[f.part(-.75,f.long+.75,.85),f.part(.35,f.long-.35,-.4)];slab([spot(o,0,0,21.3),spot(o,o.long,0,21.3),spot(i,i.long,0,23.6),spot(i,0,0,23.6)],slate)}
    const up=four(scale(ring,.9));for(const f of up){wall(f,21,26.6,[...X(f,f.long*.5,24.8,1,1.1,{across:0}),...slit(f,f.long*.25,24.4,.8,.35)],stone);frieze(f,.2,f.long-.2,26.8,{step:.7,high:.75,out:.45});const g=f.part(-.4,f.long+.4,.45);wall(g,26.9,30.4,[.24,.42,.58,.76].flatMap(q=>m.round(g,g.long*q,28.2,.55,1.05,{bars:null})),stone);strings(g,[27.7])}
    const top=scale(ring,1.04).map(([x,z])=>[x,30.3,z]),r0=[30.2,37.8,.4],r1=[32.1,37.8,1.1];slab([top[0],top[1],r1,r0],slate);slab([top[1],top[2],r1],slate);slab([top[2],top[3],r0,r1],slate);slab([top[3],top[0],r0],slate);loose('#5d6268',PLAIN,()=>{for(const [x,y,z] of [r0,r1]){k.cone(x,z,.05,.17,y+.2,y+.45,7);k.cone(x,z,.17,.04,y+.45,y+.7,7);k.beam([x,y,z],[x,y+2.2,z],.07)}})
    for(const [i,[x,z]] of scale(ring,.97).entries())if(i<3)turret(x,z,.95,24.6,26,31,34.4,{n:14});turret(...scale(ring,.93)[3],1.75,14,16,34.6,40,{ops:()=>[[32.6,200],[32.6,250],[28,270],[23,250]].flatMap(([y,b])=>X(side(...scale(ring,.93)[3],1.73,b,.7),.35,y,1,1,{across:0,frame:.09,bars:null}))})
    // Square bay at the south-east corner of the lower gallery.
    {const q=[[33.2,6.9],[34.7,7.4],[35.2,5.9],[33.7,5.4]];k.using(stone,()=>k.solid(q,17.2,22.8,{openings:four(q).slice(0,2).flatMap(f=>X(f,.8,20.6,1,.8,{across:0,frame:.1,bars:null}))}));loose(TRIM,PLAIN,()=>k.cone(34.2,6.4,.2,1,16,17.25,4));a.needle(34.2,6.4,[[1.45,22.7],[.01,25.6]],{n:4,turn:64})}
  })
  // ---------------------------------------------------------------- The tower at the south end
  story(['South tower','Südturm'],['It guards the drive to the inner gate. A storey clad in slate with rows of windows stands out on brackets, a steep roof covers it.','Er bewacht die Auffahrt zum inneren Tor. Ein mit Schiefer verkleidetes Geschoss mit Fensterbändern kragt über Konsolen vor, darüber sitzt ein steiles Dach.'],()=>{
    const ring=[[-6.9,37.7],[-.9,41.4],[1.4,37.4],[-4.7,33.6]],fs=four(ring),[s,e,n,w]=fs,c=[-2.8,37.5]
    wall(s,D,11.4,[...X(s,2.4,5.5,2,2.5),...X(s,4.4,5.5,2,2.5),...win(s,3.4,1.9,3,.55,1.8),...slit(s,3.2,-1.4,1),...slit(s,3.2,-4.4,1)],warm);wall(e,D,11.4,[...X(e,2.4,7.4,1,1.7),...slit(e,2.4,2,1)],warm);wall(n,D,11.4,[],warm);wall(w,D,11.4,[...X(w,2.2,6,1,1.7),...slit(w,2.2,1,1),...slit(w,2.2,-3,1)],warm)
    loose('#d8d0c0',PLAIN,()=>{for(let y=D;y<11;y+=.6){const l=Math.round(y/.6)%2?.45:.8;block(s,s.long-l,s.long,y,y+.55,.05);block(e,0,l,y,y+.55,.05);block(s,0,l,y,y+.55,.05)}})
    for(const f of [s,e,w])frieze(f,0,f.long,5,{step:.62,high:.5,out:.16})
    // Balcony with an iron rail.
    loose(TRIM,PLAIN,()=>{block(s,1.2,5.7,4.75,5,1.1);for(const u of [1.6,3.45,5.3])block(s,u-.15,u+.15,3.7,4.75,1,-.05,.1)});loose('#3f4143',PLAIN,()=>{for(const y of [5.2,6]){k.beam(spot(s,1.25,1.02,y),spot(s,5.65,1.02,y),.06);for(const u of [1.25,5.65])k.beam(spot(s,u,1.02,y),spot(s,u,0,y),.06)}for(let u=1.25;u<5.7;u+=.22)k.beam(spot(s,u,1.02,5),spot(s,u,1.02,6),.03)})
    const L=11.5,H=15.4;for(const f of fs){const o=.75,g=f.part(-o,f.long+o,o),n=Math.max(4,Math.round(g.long/.95));loose(TRIM,PLAIN,()=>{for(let i=0;i<=n;i++){const u=f.long*i/n;block(f,Math.max(0,u-.14),Math.min(f.long,u+.14),10.4,11.5,o,-.05,.08)}});wall(g,L,H,Array.from({length:n-2},(_,i)=>g.long*(i+1.5)/n).flatMap(u=>win(g,u,13.3,1,.62,1.25,{ink:CLAD,frame:.07})),clad);loose(DARK,PLAIN,()=>{block(g,0,g.long,L-.05,L+.2,.1);block(g,0,g.long,12.9,13.05,.08)})}
    k.using(clad,()=>k.solid(fs.map(f=>f.at(-.75,.75)),L-.05,L+.05));const e0=fs.map(f=>{const [x,z]=f.at(-1.1,1.1);return [x,15.3,z]}),tip=[c[0],24.9,c[1]];for(let i=0;i<4;i++){slab([e0[i],e0[(i+1)%4],tip],slate);a.ridge(e0[i],tip,ROOF)}
    loose('#5d6268',PLAIN,()=>k.beam(tip,[tip[0],26.8,tip[2]],.08));dormers(s,16.2,24.9,2.3,[[18.6,3.5]],{w:.8,h:.8})
    for(const f of fs){const [x,z]=f.at(-.8,.8);octagon(x,z,.8,11.2,16.6,{...clad,ops:g=>g.n[0]*f.n[0]+g.n[1]*f.n[1]>.6?win(g,g.long/2,13.4,1,.3,1.1,{ink:CLAD,frame:.05,bars:null}):[]});loose(DARK,PLAIN,()=>k.cone(x,z,.1,.8,10.2,11.25,8));t.spire(x,z,.82,16.5,20,{curve:.5})}
  })
  // ---------------------------------------------------------------- The round tower in the north-west
  story(['Round tower','Runder Turm'],['A mighty tower of the outer castle with a bell-shaped roof.','Ein mächtiger Turm der Außenseite mit glockenförmigem Dach.'],()=>{
    const [x,z,r]=[-40.7,-15.7,4.3];turret(x,z,r,D-1,D,17.6,26.6,{bell:1,n:32,ops:()=>[[14.9,190],[14.9,240],[14.9,290],[14.9,340],[8,250],[8,300],[8,350],[3,270],[3,320],[-3,300]].flatMap(([y,b])=>X(side(x,z,r-.02,b,.8),.4,y,1,1.3,{frame:.12}))});loose(TRIM,PLAIN,()=>{for(const y of [13.6,17.1])k.cone(x,z,r+.12,r+.12,y,y+.22,32)})
    const f=side(x,z,r+.35,188,4);wall(f,13.4,17.4,[1,2,3].flatMap(u=>win(f,u,15,1,.6,1.2,{ink:CLAD,frame:.07})),clad)
  })
  // ---------------------------------------------------------------- Palace range on the court
  story(['Palace range','Palas'],['The great hall lies here. Pairs of pointed windows and wide arches open to the court.','Hier liegt der große Saal. Gekuppelte Spitzbogenfenster und weite Bögen öffnen sich zum Hof.'],()=>{
    const f=COURT;wall(f,-3,14.4,[...[4.9,10,14.7,19.5].flatMap(u=>X(f,u,12.2,2,1.5)),...lancet(f,.75,7.6,.85,2.4),...[5.1,10.2,14.7,19.4].flatMap(u=>twin(f,u,7.6,.85,2.3)),...X(f,.75,3.9,1,1.8),[f.at(4.4),0,'pointed',2.7,5.2,1.4,'dark'],[f.at(14.5),0,'pointed',3,5.4,1.4,'dark'],...X(f,9.4,2.4,2,1.8),...X(f,19.4,2.4,2,1.8)],stone)
    loose(TRIM,PLAIN,()=>{for(const [u,r,h] of [[4.4,1.35,5.2],[14.5,1.5,5.4]])for(const s of [-1,1]){block(f,u+s*(r+.18)-.18,u+s*(r+.18)+.18,-.5,h-r*1.7,.08);k.beam(spot(f,u+s*(r+.18),.03,h-r*1.7),spot(f,u+s*r*.74,.03,h-r*.6),.36,.12);k.beam(spot(f,u+s*r*.74,.03,h-r*.6),spot(f,u,.03,h+.2),.36,.12)}for(const u of [5.1,10.2,14.7,19.4]){for(const q of [-1,1])m.arch(f,u+q*.49,7.6,9.45,.5,.18,.06,8);block(f,u-1.1,u+1.1,7.35,7.6,.12)}});strings(f,[13.95],0,f.long,DARK);dormers(f,14.5,19.6,5,[[16.4,8.6]],{w:1.5,h:1.1})
    // Fronts to the north, half hidden by trees.
    for(const [i,q] of PALN.entries())wall(q,D,0,Array.from({length:Math.floor(q.long/3.6)},(_,j)=>(j+.5)*q.long/Math.floor(q.long/3.6)).flatMap(u=>[...X(q,u,10.2,2,1.6),...X(q,u,6,2,1.9),...X(q,u,2,2,1.7)]),{...stone,ring:[[0,D],[q.long,D],[q.long,i?12.5:13.9],[0,i?12.6:15.7]]})
  })
  // Gable of the north-east house towards the court: twin windows under a round arch.
  {const f=F([14.4,-5.5],[21.6,-9.2]).part(0,8,.12);loose(TRIM,PLAIN,()=>{m.arch(f,4.7,10.6,12.6,1,.3,.12,12);block(f,3.6,5.8,10.3,10.6,.2);for(const u of [3.7,5.42])block(f,u-.08,u+.3,10.6,12.6,.1);block(f,4.62,4.78,10.6,13.2,.1)});loose('#363e45',GLASS,()=>{for(const u of [4.2,5.2])k.quad(...[[-.42,10.6],[.42,10.6],[.42,13],[-.42,13]].map(([q,y])=>spot(f,u+q,.06,y)))})}
  for(const [x,z,y] of [[29.5,-27.6,9.5],[29.2,-31.8,9.5],[18.2,-33.5,10],[11.2,-34.4,8]])turret(x,z,1.25,y,y+1.8,y+9.6,y+14,{ops:()=>X(side(x,z,1.23,x>20?80:350,.7),.35,y+7.4,1,1,{across:0,frame:.09,bars:null})})
  // ---------------------------------------------------------------- West wing on the court
  story(['Old wing','Alter Flügel'],['Its front to the court rests on a row of flat arches. A stair with a stone balustrade leads up to the main tower.','Seine Hofseite ruht auf einer Reihe flacher Bögen. Eine Treppe mit steinerner Brüstung führt zum Hauptturm.'],()=>{
    const rows=(f,us)=>us.flatMap(u=>[...X(f,u,6.1,1,2,{}),...X(f,u,2.3,1,2),...win(f,u,-.1,2,.6,.8)]);wall(WING1,-3,9.7,rows(WING1,[2,6.6,11.4]),stone);wall(WING2,-3,9.7,[...rows(WING2,[4.2]),...X(WING2,11,6.1,1,2),...X(WING2,11,2.3,1,2),...X(WING2,8.7,2.3,1,2),[WING2.at(8.7),5.5,'rect',1.1,2.6,.35,'pane']],stone)
    for(const f of [WING1,WING2]){loose(TRIM,PLAIN,()=>{const n=Math.round(f.long/1.7),w=f.long/n;for(let i=0;i<n;i++)m.arch(f,w*(i+.5),4.55,4.55,w/2-.12,.2,.16,8);for(let i=0;i<=n;i++)block(f,Math.max(0,w*i-.14),Math.min(f.long,w*i+.14),4.1,4.6,.2,-.05,.04)});dormers(f,9.75,14.2,4.6,f===WING1?[[10.8,2.4,7,11.6],[12.4,5]]:[[10.8,2.4,7],[12.4,9]],{w:1.1,h:.9})}
    const f=WING2;loose(TRIM,PLAIN,()=>{block(f,7.8,9.6,5.2,5.45,.9);block(f,7.8,9.6,6.2,6.35,.92,.72);for(let i=0;i<6;i++)block(f,7.85+i*.31,8+i*.31,5.45,6.2,.86,.76);for(const u of [8.05,9.35])block(f,u-.12,u+.12,4.4,5.2,.7,-.05,.05)})
    // Stair and terrace with balusters.
    const g=f.part(0,f.long,2.6);k.using({ink:STONE,kind:RUBBLE},()=>k.solid([f.at(8.6,.05),f.at(8.6,2.6),f.at(12.2,2.6),f.at(12.2,.05)].reverse(),-3,1.95));k.using({ink:'#9b9184',kind:ASHLAR},()=>{for(let i=0;i<9;i++)block(f,5.2+i*.38,8.65,-1+i*.22,.1+i*.22,2.3,.5)});for(const [u0,y0,u1,y1] of [[8.6,1.95,12.2,1.95],[5.2,.1,8.5,1.95]])k.using({ink:TRIM,kind:PLAIN,loose:true},()=>{k.beam(spot(g,u0,-.12,y0+.95),spot(g,u1,-.12,y1+.95),.28,.16);for(let i=0;i<=12;i++){const t0=i/12,[x,z]=g.at(u0+(u1-u0)*t0,-.12);k.column(x,z,.09,y0+(y1-y0)*t0,y0+(y1-y0)*t0+.9,{n:7})}})
  })
  // ---------------------------------------------------------------- Stair turret in the court
  story(['Stair turret','Treppenturm'],['The upper part is clad in slate.','Der obere Teil ist mit Schiefer verkleidet.'],()=>{const [x,z]=[11.1,14.7];octagon(x,z,2.1,-3,13.6,{ink:STONE,kind:RUBBLE,ops:(f,i)=>f.n[1]<.2?[1.5,5,8.6,11.6].flatMap((y,j)=>(i+j)%2?X(f,f.long/2,y,1,1.2,{across:0}):[]):[]});octagon(x,z,2.2,13.6,18.4,{...clad,ops:f=>win(f,f.long/2,16,1,.6,1.2,{ink:WHITE,frame:.07,bars:[1,5]})});t.spire(x,z,2.25,18.3,26,{curve:.52,foot:.5})})
  // ---------------------------------------------------------------- South wing: white walls and red shutters
  story(['South wing','Südflügel'],['White walls with a bay window beside bare stone with red shutters. The rooms above the front court have windows with stone crosses.','Weiße Wände mit einem Erker neben nacktem Stein mit roten Läden. Die Räume über dem Vorhof haben Fenster mit Steinkreuzen.'],()=>{
    const white=(f,y1,ops)=>{wall(f,D,2,ops.filter(o=>o[1]<1.9),{...stone});wall(f,2,y1,ops.filter(o=>o[1]>=1.9),{ink:WHITE,kind:PLASTER})},r={ink:RED,frame:.11};white(W1,10.2,[...win(W1,.9,6.9,1,.95,1.7,r),...win(W1,3.75,6.9,1,1,1.7,{ink:STONE,frame:.09}),...win(W1,.75,3.2,1,1.2,1.7,r),...win(W1,3.75,3.2,1,.65,1.6,r),...win(W1,5.75,3.2,1,.7,1.6,r),...X(W1,1.1,-.4,2,1.6),...win(W1,3.6,-.5,1,.8,1.5,r),...m.round(W1,7,-.6,1.1,1.2)])
    white(W2,9.6,[...win(W2,1.1,7.1,1,.75,1.6,r),...win(W2,2.8,7.3,1,.8,1.7,r),...win(W2,4.6,2.1,1,.9,2.6,r)]);white(W3,9.6,[...win(W3,1.7,6.6,2,.7,2.3,{across:.6,ink:STONE,frame:.09})])
    // Bay of glass at the corner.
    const o=W2.part(.1,3.4,1);k.using({ink:WHITE,kind:PLASTER},()=>{front(k,o,[[0,2.2],[3.3,2.2],[3.3,5.6],[0,5.6]],win(o,1.65,2.9,4,.62,2.1,{ink:RED,frame:.08}));for(const u of [0,3.3]){const q=[spot(o,u,0,2.2),spot(o,u,-1,2.2),spot(o,u,-1,5.6),spot(o,u,0,5.6)];k.quad(...u?q:q.reverse())}k.quad(spot(o,0,-1,2.2),spot(o,3.3,-1,2.2),spot(o,3.3,0,2.2),spot(o,0,0,2.2))});slab([spot(o,-.2,.25,5.5),spot(o,3.5,.25,5.5),spot(o,3.5,-1,6.3),spot(o,-.2,-1,6.3)],slate)
    wall(SHUT,D,9.7,[...[3.2,3.2+6.4].flatMap(u=>win(SHUT,u,7,3,.62,2.4,{across:.62})),...[3.6,10.1].flatMap(u=>X(SHUT,u,2.8,2,2.1)),...slit(SHUT,6.6,-.3,.55,.5),...slit(SHUT,9.7,-.3,.5,.45),[SHUT.at(9.8),-3.6,'rect',.85,1.9,.35,'door'],[SHUT.at(12.3),-4.2,'rect',.8,2,.35,'door']],stone);frieze(SHUT,0,SHUT.long,6.5,{step:.72,high:.5,out:.18})
    loose('#8a2c33',PLAIN,()=>{for(const u of [3.6,10.1])for(const s of [-1,1]){const c=u+s*1.42;block(SHUT,c-.45,c+.45,2.7,5,.1);for(const y of [3,3.9,4.8])block(SHUT,c-.45,c+.45,y-.05,y+.05,.14)}})
    a.chimney(4.6,35.6,13,17,{w:.9,l:.9,ink:'#97675a'})
  })
  // ---------------------------------------------------------------- The high house with its slate storeys
  story(['High house','Hoher Bau'],['Five storeys above the front court. An archway leads through its ground floor, two rows of windows sit in the slate of the roof.','Fünf Geschosse über dem Vorhof. Durch das Erdgeschoss führt ein Tor, zwei Fensterreihen sitzen im Schiefer des Daches.'],()=>{
    const f=HIGH,y=Math.max(-6,ground(...f.at(12.4,1.5))),tall=u=>win(f,u,y+2.4,2,.62,3.4,{ink:'#a8746a',across:.7,frame:.13});wall(f,D,14.3,[...[6.9,9,11.6,14,16].flatMap(u=>red(f,u,11.4)),...[6.9,9,11.6,14,16].flatMap(u=>red(f,u,8.3,1,.85,1.6)),...[6.9,9,11.6,14.2].flatMap(u=>red(f,u,4.9,1,.8,1.5)),...tall(7.4),...tall(10),[f.at(13.4),y-.3,'round',3,4.1,1.6,'dark']],stone)
    loose(TRIM,PLAIN,()=>{m.arch(f,13.4,y-.3,y+2.3,1.5,.32,.08,14);block(f,12.95,13.85,y+4.2,y+5.3,.12)});const e=EAST2;wall(e,D,14.3,[1.6,3.3,5.4].flatMap(u=>[...red(e,u,11.2),...red(e,u,7.7)]).concat(red(e,1.8,4.2),[[e.at(5),Math.max(-7,ground(...e.at(5,1)))+.1,'round',1.1,2.3,.4,'door']]),stone,);wall(EAST1,D,14.6,[...red(EAST1,1.5,11.2),...red(EAST1,1.5,7.7,2,.6,1.4)],stone)
    // Slate storeys that stand up out of the roof.
    const store=(q,u0,u1,y0,y1,us,d,back,ww=.85)=>{const g=q.part(u0,u1,-d),W=u1-u0;k.using(clad,()=>{front(k,g,[[0,y0],[W,y0],[W-.25,y1],[.25,y1]],us.flatMap(u=>win(g,u-u0,y0+.65,1,ww,1.2,{ink:RED,frame:.09})));for(const s of [0,1]){const u=s?W:0,v=s?W-.25:.25,t=[spot(g,u,0,y0),spot(g,u,-back,y0),spot(g,v,-back,y1),spot(g,v,0,y1)];k.quad(...s?t:t.reverse())}});slab([spot(g,-.2,.3,y1-.06),spot(g,W+.2,.3,y1-.06),spot(g,W-.2,-back,y1+back*.45),spot(g,.2,-back,y1+back*.45)],slate);loose('#a5a19c',PLAIN,()=>block(g,0,W,y0-.05,y0+.12,.18))}
    store(f,3.6,13.8,14.1,16.4,[5.2,7.6,9.8,12],.35,3.4);store(f,5.4,12.4,17,18.9,[7.4,10.2],1.9,3,.7);store(e,-.4,6.9,13.9,16.2,[1.4,3.4,5.4],.3,3);store(e,.6,5.6,16.8,18.5,[2,4],1.7,2.5,.7);a.chimney(21.6,19.4,17,21.6,{w:.9,l:1.5,ink:TRIM});a.chimney(31,14.6,19,22.4,{w:.9,l:1.3,ink:'#97675a'})
  })
  // ---------------------------------------------------------------- Chapel
  story(['Castle church','Schlosskirche'],['Built about 1500. The way into the inner castle runs below it through the Iron Gate with its portcullis.','Um 1500 gebaut. Unter ihr führt der Weg durch das Eiserne Tor mit seinem Fallgatter in die innere Burg.'],()=>{
    const L=(f,u,y,w=1.25,h=3)=>a.light(f,u,y,w,h,{n:2,rows:5,deep:.55,ink:TRIM}),ring=[[0,D],[18.2,D],[18.2,3.1],[0,4.6]];wall(CH1,D,0,[...L(CH1,6.7,.3,1.2,2.9),...L(CH1,11.1,0,1.2,2.9),...L(CH1,15.6,-.4,1.2,2.9),...win(CH1,1.6,2.8,2,.5,1),...red(CH1,2.2,.4,1,.5,1),...m.round(CH1,2.2,-2.2,.8,1.1),...slit(CH1,11,-2.4,.5,.9)],{...warm,ring});wall(CH2,D,4.1,L(CH2,2.5,-.3),warm);wall(CH3,D,4.4,L(CH3,2.6,-.3),warm);wall(CH4,D,4.3,L(CH4,2.8,-.3),warm)
    for(const f of [CH1,CH2,CH3,CH4])strings(f,[-3],f===CH1?6:0,f.long,TRIM);const g=F([59.6,38],[59.4,33.4]);const y=low([61,36])
    // Gate with its portcullis below the choir.
    {const f=F([59.7,37.5],[59.7,33.5]).part(0,4,.12);loose('#33302e',PLAIN,()=>k.quad(spot(f,.7,.03,y),spot(f,3.3,.03,y),spot(f,3.3,.03,y+3.4),spot(f,.7,.03,y+3.4)));loose('#8a3a38',PLAIN,()=>{for(const u of [.3,3.7])block(f,u-.14,u+.14,y,y+8.4,.9,.6);block(f,-.1,4.1,y+8.4,y+9.1,1.1,-.05);for(let u=.7;u<3.4;u+=.29)block(f,u-.06,u+.06,y+3.5,y+7.4,.7,.6);for(let q=y+3.9;q<y+7.4;q+=.65)block(f,.4,3.6,q-.06,q+.06,.74,.62)});slab([spot(f,-.4,1.4,y+9.1),spot(f,4.4,1.4,y+9.1),spot(f,4.4,-.1,y+10),spot(f,-.4,-.1,y+10)],slate);void g}
    dormers(CH1,5,12.3,8,[[6,3.4,9.6,14.6],[8.2,6,12]],{w:.5,h:.45})
  })
  // ---------------------------------------------------------------- House at the drive with the glass oriel
  story(['House at the drive','Haus an der Auffahrt'],['A long house with a round stair tower. Its oriel of wood and glass rests on red struts.','Ein langes Haus mit rundem Treppenturm. Sein Erker aus Holz und Glas ruht auf roten Streben.'],()=>{
    const N=INNN,e=INNW,c={ink:TRIM};wall(INN,D-2,2.8,[...X(INN,4.6,.2,2,1.7),...X(INN,9.2,.2,2,1.7),...X(INN,9.2,-3.4,2,1.6),...X(INN,4.6,-3.4,2,1.6),...X(INN,9.2,-7,2,1.5),...slit(INN,12.4,-1,1),...slit(INN,12,-4,1)],warm)
    wall(N,D,2.5,[...[2.4,7.4,13.6].flatMap(u=>X(N,u,-.4,2,1.7,c)),...[2.4,7.4,13.6].flatMap(u=>X(N,u,-4.4,2,1.8,c)),...slit(N,11,-4,1)],stone);frieze(N,0,N.long,-1.3,{step:.8,high:.45,out:.15})
    const y=ground(...e.at(3.2,1));wall(e,D,0,[...win(e,3,-3.9,3,.6,2,{across:.62}),[e.at(3),y+.5,'round',1.05,2.2,.4,'door']],{...warm,ring:[[0,D],[e.long,D],[e.long,3.7],[0,2.6]]});loose(TRIM,PLAIN,()=>m.arch(e,3,y+.5,y+2.15,.55,.34,.08,10))
    const o=e.part(1.2,4.8,1.1);k.using(clad,()=>{front(k,o,[[0,-1],[3.6,-1],[3.6,2.7],[0,2.7]],win(o,1.8,.2,4,.68,1.9,{ink:RED,frame:.09,bars:[2,4]}));for(const u of [0,3.6]){const q=[spot(o,u,0,-1),spot(o,u,-1.1,-1),spot(o,u,-1.1,2.7),spot(o,u,0,2.7)];k.quad(...u?q:q.reverse())}k.quad(spot(o,0,-1.1,-1),spot(o,3.6,-1.1,-1),spot(o,3.6,0,-1),spot(o,0,0,-1))});slab([spot(o,-.2,.3,2.6),spot(o,3.8,.3,2.6),spot(o,3.8,-1.2,3.6),spot(o,-.2,-1.2,3.6)],slate);loose('#7d3335',PLAIN,()=>{for(const u of [.2,3.4])k.beam(spot(o,u,-.1,-1),spot(o,u,-1.05,-3),.18);block(o,0,3.6,-1.15,-.95,.05,-1.1)})
    const [x,z]=[9.6,55.6];turret(x,z,1.55,D-3,D-2,4,9.4,{ink:WARM,n:20,ops:()=>[[1.4,215],[-2.4,240],[-4.6,190]].flatMap(([q,b])=>X(side(x,z,1.53,b,.7),.35,q,1,1.3))});loose(TRIM,PLAIN,()=>k.cone(x,z,1.65,1.65,2.3,2.5,16));dormers(INN,2.9,6.8,4.4,[[4.2,3.4,6.8]],{w:.8,h:.7});dormers(N,2.6,6.8,4.4,[[4,3,8,13]],{w:.8,h:.7})
  })
  // ---------------------------------------------------------------- Gatehouse on the drive
  story(['Middle gate','Mittleres Tor'],['The drive runs through this gatehouse. Its upper storey stands out on small arches, turrets sit on the corners.','Die Auffahrt führt durch dieses Torhaus. Das Obergeschoss kragt auf kleinen Bögen vor, an den Ecken sitzen Türmchen.'],()=>{
    const y=ground(-17,40.5),brown={ink:'#a89b8a',kind:RUBBLE};wall(GATE1,D-3,1.6,[...X(GATE1,2.4,-3.6,2,1.7),...slit(GATE1,2.4,-.1,.7)],brown);wall(GATE2,D-3,1.6,[[GATE2.at(1.35),y-.3,'round',2.4,3.8,3,'dark'],...win(GATE2,1.4,-3.2,3,.45,1.5,{across:.6})],brown);wall(GATES,D-3,1.6,[2.6,6.6,10.8].flatMap(u=>[...X(GATES,u,-3.6,2,1.7),...slit(GATES,u,-.1,.7)]),brown)
    wall(GATEW,D-3,1.6,[[GATEW.at(2.3),ground(...GATEW.at(2.3,1.5))-.3,'round',2.5,3.9,3,'dark'],...slit(GATEW,.8,-.1,.7),...slit(GATEW,3.8,-.1,.7)],brown);loose(TRIM,PLAIN,()=>m.arch(GATEW,2.3,-9,ground(...GATEW.at(2.3,1.5))+2.35,1.25,.32,.08,12));{const o=GATEW.part(1.2,3.4,.8);k.using({ink:TRIM,kind:ASHLAR},()=>{front(k,o,[[0,-4.6],[2.2,-4.6],[2.2,-1],[0,-1]],X(o,1.1,-3.6,2,1.7));for(const u of [0,2.2]){const q=[spot(o,u,0,-4.6),spot(o,u,-.8,-4.6),spot(o,u,-.8,-1),spot(o,u,0,-1)];k.quad(...u?q:q.reverse())}k.quad(spot(o,0,-.8,-4.6),spot(o,2.2,-.8,-4.6),spot(o,2.2,0,-4.6),spot(o,0,0,-4.6))})}
    for(const f of [GATE1,GATE2,GATES,GATEW]){frieze(f,0,f.long,-.6,{step:.62,high:.5,out:.18});strings(f,[-4.6],0,f.long,TRIM)};turret(-18,37.8,.85,-3,-1.8,2.6,5.4,{ink:'#a89b8a',n:12});turret(-30,31.6,.85,-3,-1.8,2.6,5.4,{ink:'#a89b8a',n:12});turret(-32.7,38.2,.8,-1,0,2.6,5.2,{ink:'#a89b8a',n:12})
    dormers(GATE1,1.7,7.2,4.4,[[3.2,2.4]],{w:.9,h:.9});a.chimney(-26.2,36,6.4,9.6,{w:.7,l:.7,ink:'#97675a'})
    // The red wooden gate beside it.
    const g=F([-17.6,37.2],[-11.2,31.8]),b=ground(...g.at(3));loose('#7f2f35',PLAIN,()=>{block(g,0,g.long,b-.2,b+2,.08,-.08);for(let u=.2;u<g.long;u+=.4)block(g,u,u+.05,b-.2,b+2.05,.11)})
  })
  // ---------------------------------------------------------------- House in the west: slate above stone
  story(['West house','Westlicher Bau'],['A storey clad in dark slate stands on old walls.','Ein mit dunklem Schiefer verkleidetes Geschoss steht auf alten Mauern.'],()=>{
    const two=(f,y1,top,us,door)=>{wall(f,D,y1,[...us.flatMap(u=>red(f,u,y1-2.6,1,.95,1.5)),...door||[]],warm);wall(f.part(0,f.long,.15),y1,top,us.flatMap(u=>win(f,u,y1+.75,1,.75,1.6,{ink:RED,frame:.09}).map(o=>[f.part(0,f.long,.15).at(u),...o.slice(1)])),clad);loose(DARK,PLAIN,()=>block(f,0,f.long,y1-.1,y1+.15,.28))}
    two(WEST,6.2,9.3,[1.5,3.9,6.2]);const f=WEST2,y=ground(...f.at(2.4,1.5));two(f,6.2,10.1,[1.2,3.4],[[f.at(2.4),y-.2,'round',1.9,2.9,1.2,'dark']])
    const q=WEST.part(0,6,1.3);slab([spot(q,0,0,.6),spot(q,6,0,.6),spot(q,6,-1.35,1.7),spot(q,0,-1.35,1.7)],slate);const [x,z]=[-52.3,.5];octagon(x,z,2.75,6.2,10,{...clad,ops:h=>h.n[0]<.4?win(h,h.long/2,7,1,.7,1.5,{ink:RED,frame:.09}):[]})
  })
  a.needle(56.4,3.3,[[4.1,9.8],[2.2,12],[.01,14.8]],{n:4,turn:42});
  // Fountain in the garden.
  {const [x,z]=[48.2,-8],y=ground(x,z);k.using({ink:TRIM,kind:ASHLAR},()=>k.cone(x,z,1.5,1.5,y-.3,y+.45,18));loose('#7e97a0',GLASS,()=>k.cone(x,z,1.25,1.25,y+.4,y+.47,18));loose(TRIM,PLAIN,()=>k.cone(x,z,.2,.12,y+.3,y+1.6,8))}
}
const plain={windows:null,dormers:false,chimneys:false,roof:[ROOF,SLATE],finial:0,trim:DARK,wall:[STONE,RUBBLE]},off={skip:true}
const ruled={...plain,windows:{wide:.85,high:1.6,every:3.4,story:3.5}}

export const castle=surveyed({survey:170,office:'he',woods:[250,0],clear:(x,z)=>Math.hypot(x+40.7,z+15.7)<9||x>-8&&x<24&&z>-6&&z<20||x>16&&x<30&&z>24&&z<38||x>-20&&x<4&&z>42&&z<56,id:'braunfels',name:['Braunfels Castle','Schloss Braunfels'],place:['Hesse','Hessen'],spot:[8.38745,50.51383],zero:280,more,sun:[215,38],
  look:{wall:[STONE,RUBBLE],trim:DARK,town:['#e4ded2','#ebe7de','#d9cfbf','#e2d6c3','#dcd3c6'],windows:{wide:1.15,high:1.6,every:4.4,story:3.6},dormers:{every:9},openings,parts:[
    [-12,-3.5,off],[31,1,off],[-2.8,37.5,off],[-42.6,-12,off],
    ...[[0,-14],[-14,-14],[-30,-10],[-20,-7],[-37,-2.5],[-40,2],[-48,1],[-52.5,.5],[-36.2,2],[-10,20],[-12,28],[5,30],[4,38],[14,28],[33,17],[41.5,18],[38,23.4],[8,-24],[14,-31],[16,45],[22,41],[37,42],[52,40],[51,44.5],[57,41],[-25,38],[-23,33],[-36.8,-1],[24.9,22.9],[24,47],[26.2,39.2],[-37.2,16.2],[-21,33.5],[30.3,-29.5],[46,23.5],[-58,-12],[-45,-39],[-27,-1],[-26,-6.5],[-20.5,-7.2],[-19,14],[-36.6,-1]].map(q=>[...q,plain]),
    [-18,3,ruled],[-20,14,ruled],[-19,17,ruled],[22,-17,ruled],[24,-30,ruled],[7,-30,ruled],[29,-8,ruled],[50,19,{...ruled,wall:[STONE,RUBBLE]}],[49,24,ruled],[50.5,28,ruled],[37,29,plain],[34,29,plain],[33.8,27.2,plain],
    [56,3,{...ruled,wall:[WHITE,PLASTER],windows:{wide:.8,high:1.4,every:2.6,story:6,from:8.6},bands:()=>[[1.2,STONE,RUBBLE],[Infinity,WHITE,PLASTER]],name:['Garden house','Gartenhaus'],text:['A white pavilion on the wall of the castle garden.','Ein weißer Pavillon auf der Mauer des Schlossgartens.']}],[48,-27,{...ruled,battle:{}}]
  ]},
  about:['Roofs, wings, chapel and the ground come from the official 3D survey of today. The towers, turrets and fronts are drawn by hand after about 40 photographs, one of them an aerial view that was straightened after the survey. Heights of the towers are measured in the official surface model. Estimated are the fronts to the north and north-east, which trees hide. The houses of the town have windows by rule. The inside is not shown.','Dächer, Flügel, Kirche und Gelände stammen aus der amtlichen 3D-Vermessung von heute. Türme, Türmchen und Fassaden sind von Hand nach etwa 40 Fotografien gezeichnet, darunter ein Luftbild, das nach der Vermessung entzerrt wurde. Die Höhen der Türme sind im amtlichen Oberflächenmodell gemessen. Geschätzt sind die Seiten nach Norden und Nordosten, die Bäume verdecken. Die Häuser der Stadt haben Fenster nach Regel. Das Innere fehlt.'],
  stages:[[2025,['Today','Heute'],['The seat of the counts and princes of Solms-Braunfels. Its silhouette of towers and turrets was made in the 19th century on top of medieval walls.','Der Sitz der Grafen und Fürsten zu Solms-Braunfels. Die Silhouette aus Türmen und Türmchen entstand im 19. Jahrhundert auf mittelalterlichen Mauern.']]],
  home:[[2,9,8],160,20,140],
  sights:[[['New keep','Neuer Bergfried'],[-12,22,-3],150,14,75],[['Inner court','Innerer Hof'],[-2,6,-1],128,30,48],[['Old keep','Alter Stock'],[31,17,2],140,12,75],[['South wing','Südflügel'],[8,4,34],170,20,50],[['Middle gate','Mittleres Tor'],[-22,-2,40],135,14,42],[['Castle church','Schlosskirche'],[45,0,44],165,12,60],[['Over the town','Über der Stadt'],[0,0,0],20,28,300]],
  story:[['A document of 1246 names the castellum bruninvels for the first time. About 1280 Heinrich II made it the seat of his own line, the counts of Solms-Braunfels. The castle still belongs to the family.','Eine Urkunde von 1246 nennt zum ersten Mal das castellum bruninvels. Um 1280 machte Heinrich II. es zum Sitz einer eigenen Linie, der Grafen von Solms-Braunfels. Bis heute gehört das Schloss der Familie.'],
    ['In 1679 a fire destroyed almost all buildings. The counts built a baroque palace out of what was left, and in the 19th century the princes turned that into a knight’s castle as they imagined one: with higher towers, galleries on brackets and pointed roofs.','1679 zerstörte ein Brand fast alle Gebäude. Die Grafen bauten aus den Resten ein Barockschloss, und im 19. Jahrhundert machten die Fürsten daraus eine Ritterburg, wie man sie sich vorstellte: mit höheren Türmen, Umgängen auf Konsolen und spitzen Dächern.']],
  sources:[['alleburgen.de: Braunfels','https://www.alleburgen.de/bd.php?id=10444'],['Burgenwelt: Schloss Braunfels','https://www.burgenwelt.org/deutschland/braunfels/Burgenwelt-Braunfels-Deutschland.pdf']]
})
