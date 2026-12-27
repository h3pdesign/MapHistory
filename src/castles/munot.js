import {inValley} from './valley.js'
import town from './towns/munot.js'
import {builder} from './upper.js'
import {ASHLAR,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'

// The Munot at Schaffhausen. Outlines and heights after the surface model of swisstopo (half a metre), fronts by hand after photographs.
// Level 0 lies at 400 m above the sea; the floor of the moat at 22, the platform at 42.4.
const LIME='#c2beb2',PALE='#d2cec2',TILE='#664f43',RED='#6e2f2a',WHITE='#ebe7dc',COPPER='#6d9181',C=[-1,-1],TOWER=[-6,22.8]
const P2=(b,r,[x,z]=C)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r]
function more(k,ground,p,data){
  const T=builder(k,ground,{stone:LIME,roof:TILE,white:WHITE,trim:PALE,timber:RED,bar:'#4a3a34'}),{m,R,u:use,item,P,wall,house,annulus,flags,pane,loose,block,F,spot,sides,arc}=T,ash={ink:LIME,kind:ASHLAR},tile={ink:TILE,kind:SLATE}
  const round=(x,z,r,b,w)=>{const a=P2(b,r,[x,z]),t=[-Math.cos(b/57.2958),-Math.sin(b/57.2958)];return F([a[0]-t[0]*w/2,a[1]-t[1]*w/2],[a[0]+t[0]*w/2,a[1]+t[1]*w/2])}
  const hoop=(x,z,r,y,h=.34,from=0,to=360,ink=PALE)=>loose(ink,PLAIN,()=>{const n=Math.round((to-from)/6);for(let i=0;i<n;i++){const q=j=>P2(from+(to-from)*j/n,r,[x,z]);k.beam(P(q(i),y),P(q(i+1),y),h,h)}})
  const inMoat=(x,z)=>Math.hypot(x+1,z+1)<30||Math.hypot(x-TOWER[0],z-TOWER[1])<8||Math.abs(z-12.5)<3.5&&x<-20||within([[10,20],[4,26],[56,96],[62,92]],x,z)||within([[-14,-55],[-10,-20],[-3,-20],[-6,-56]],x,z)||within([[-92,17],[-26,17],[-8,30],[8,28],[60,96],[-92,96]],x,z)
  data.around.trees=data.around.trees.filter(([x,z])=>!inMoat(x,z))
  item(['Round fortress','Rundbau'],['The drum is some fifty metres wide, and its walls are four metres thick. The town built it from 1563 to 1585 in the manner of Albrecht Dürer, who had proposed round bastions against cannon, and citizens had to work on it without pay.','Der Rundbau ist rund fünfzig Meter breit, seine Mauern sind vier Meter dick. Die Stadt baute ihn von 1563 bis 1585 nach der Art Albrecht Dürers, der runde Bastionen gegen Kanonen vorgeschlagen hatte, und die Bürger mussten dabei ohne Lohn arbeiten.'],()=>{
    const ports=[[10,35.2],[52,35.2],[96,35.2],[318,35.2],[272,35]],slits=[[22,37.8],[31,37.9],[70,37.6],[112,37.8],[338,37.8],[300,37.6],[285,37.9],[225,38],[212,38.6],[24,33.6],[27,33.6],[80,33.6]]
    use(ash,()=>{k.solid(arc(...C,26.9,360,0,72),19,31,{out:.7,openings:[[20,24],[340,24.2],[62,24]].map(([b,y])=>[P2(b,26.9),y,'rect',1.4,.8,1,'dark'])});k.solid(arc(...C,26.55,360,0,72),31,41.6,{openings:[...ports.map(([b,y])=>[P2(b,26.55),y,'round',1.5,1.5,1.2,'dark']),...slits.map(([b,y])=>[P2(b,26.55),y,'rect',.55,.6,.9,'dark'])]})})
    for(const [b,y] of ports){const f=round(...C,26.6,b,3);loose(PALE,PLAIN,()=>{block(f,.35,2.65,y-.5,y-.2,.16);block(f,.35,2.65,y+1.75,y+2,.16);block(f,.35,.65,y-.2,y+1.75,.14);block(f,2.35,2.65,y-.2,y+1.75,.14)})}
    hoop(...C,26.95,31.05);hoop(...C,26.8,41.6,.36,238,488)
    // The high walk over two thirds of the round: outer wall with windows, roof, and posts towards the platform.
    const from=239,to=487,mid=(from+to)/2,win=[248,266,284,304,325,346,8,28,50,70,92,112],out=arc(...C,26.4,to,from,54),inn=arc(...C,24.9,from,to,54);use({ink:'#b9b4a7',kind:ASHLAR},()=>k.solid([...out,...inn],41.5,46.5,{openings:win.map(b=>[P2(b,26.4),43.6,'rect',.85,1.25,1.3,'dark'])}))
    for(const b of win){const f=round(...C,26.4,b,1.6);loose(PALE,PLAIN,()=>{block(f,.2,1.4,43.3,43.55,.3);block(f,.55,1.05,42.6,43.3,.3,0,.3)})}
    annulus([...C,27.05,46.35],[...C,22.4,48.3],{...tile,from,to,n:60});annulus([...C,22.4,48.3],[...C,18.7,46.3],{...tile,from,to,n:60});loose(TILE,PLAIN,()=>annulus([...C,18.7,46.15],[...C,22.4,48.1],{ink:TILE,kind:PLAIN,from,to,n:40,inside:true}))
    for(const [b,s] of [[from,1],[to,-1]]){const q=[P(P2(b,26.4),42),P(P2(b,26.4),46.5),P(P2(b,22.4),48.2),P(P2(b,19),46.3),P(P2(b,19),42)];use(ash,()=>{k.polygon(s>0?q:[...q].reverse())})}
    loose('#5f4a3b',WOOD,()=>{for(let i=0;i<=30;i++){const b=from+(to-from)*i/30,a=P2(b,19.1);k.beam(P(a,42.4),P(a,46.3),.24);if(i<30){const c=P2(from+(to-from)*(i+1)/30,19.1);k.beam(P(a,46.15),P(c,46.15),.24);k.beam(P(a,43.4),P(c,43.4),.1)}}})
    // Lower side to the south with its roof of tiles.
    annulus([...C,27.2,41.6],[...C,22.4,43.6],{...tile,from:127,to:239,n:28});annulus([...C,22.4,43.6],[...C,22.3,42.4],{ink:LIME,kind:ASHLAR,from:127,to:239,n:28,inside:true})
    // Bays on corbels with chutes, over the foot of the wall.
    for(const b of [356,42,84,300]){const f=round(...C,26.3,b,2.1);loose('#b9b4a7',ASHLAR,()=>{block(f,0,2.1,43.7,46.6,1.35);block(f,.05,.5,42.7,43.7,1.2,0,.3);block(f,1.6,2.05,42.7,43.7,1.2,0,.3)});loose('#2b2724',PLAIN,()=>block(f,.8,1.3,45.2,45.8,1.38,1.3));use({...tile,loose:true},()=>{const q=(a,o,y)=>spot(f,a,o,y);R.up([q(-.25,1.65,46.55),q(2.35,1.65,46.55),q(1.05,-.6,48)]);R.up([q(-.25,1.65,46.55),q(1.05,-.6,48),q(-.25,-.8,46.6)]);R.up([q(2.35,1.65,46.55),q(2.35,-.8,46.6),q(1.05,-.6,48)])})}
  })
  item(['Platform and casemate','Zinne und Kasematte'],['Guns stood on the open platform. Below it lies a vaulted hall on nine huge pillars, lit by four round shafts. Balls are held up here in summer.','Auf der offenen Zinne standen Geschütze. Darunter liegt eine gewölbte Halle auf neun mächtigen Pfeilern, die vier runde Schächte erhellen. Im Sommer finden hier oben Bälle statt.'],()=>{
    use({ink:'#cfccc2',kind:PAVING},()=>k.lid(arc(...C,25,0,360,48),42.4));for(const b of [40,130,220,310]){const [x,z]=P2(b,8.6);use(ash,()=>k.solid(arc(x,z,1.45,360,0,16),42.3,43.3));loose('#1f1d1b',PLAIN,()=>k.lid(arc(x,z,1.15,0,360,16),43.32))}
    for(const [b,c] of [[205,['#1f1e1c','#e3a92c']],[222,['#1f1e1c','#e3a92c']],[236,['#c63a34','#f0ece2']]]){const [x,z]=P2(b,21.6);flags(x,z,42.4,7,c,b,1.1,3.2)}
    for(const [x,z,t,c] of [[3,2,40,'#7a4f45'],[4.2,1,220,'#4b6178'],[-10,6,120,'#5a6a4c'],[8,-10,300,'#6b5b80']])k.using({},()=>p.person(x,z,t,{coat:c,y:42.4}))
  })
  item(['Tower of the watchman','Turm der Munotwacht'],['The watchman of the Munot still lives in the half-timbered storey of the tower. He or she looks after the deer in the moat and rings the bell by hand at nine every evening.','In der Fachwerkstube des Turms wohnt bis heute die Munotwacht. Sie versorgt die Damhirsche im Graben und läutet jeden Abend um neun Uhr von Hand die Glocke.'],()=>{
    const [x,z]=TOWER,r=4.95;use(ash,()=>k.solid(arc(x,z,r,360,0,30),25,50.3,{out:.25,openings:[[[...P2(205,r,TOWER)],28.5,'round',1.5,2.5,1,'door'],...[[190,34],[190,37.4],[200,46.6],[150,41],[130,47],[250,44],[262,47.2],[215,42.5],[300,47],[95,45]].map(([b,y])=>[P2(b,r,TOWER),y,'rect',.6,.65,.8,'dark'])]}));hoop(x,z,r+.1,45.4,.34)
    // Ten-sided room of timber on a stone ledge.
    const n=10,ring=arc(x,z,5.75,360,0,n),fs=sides(ring);annulus([x,z,r,49.6],[x,z,5.65,50.9],{ink:PALE,kind:ASHLAR,n:30});loose(PALE,PLAIN,()=>fs.forEach(f=>block(f,-.05,f.long+.05,50.6,51.2,.12)));fs.forEach((f,i)=>{const L=f.long;use({ink:WHITE,kind:PLASTER},()=>T.front(k,f,[[0,51.1],[L,51.1],[L,54.6],[0,54.6]],pane(f,L*.5,52.4,.62,1.15,{n:i%3?1:2,ink:RED})));loose('#2f4038',PLAIN,()=>{if(i%2)for(const s of [-1,1]){const c=L*.5+s*(i%3?.62:.95);block(f,c-.22,c+.22,52.35,53.6,.1)}});m.truss(f,51.2,[[0,54.5],[L,54.5]],[51.25,51.95,54.4],{step:L/2.6,rails:[]})})
    R.slates(arc(x,z,6.75,360,0,n),54.2,[[x,z,63.6]],{over:.1});loose(TILE,PLAIN,()=>arc(x,z,6.7,360,0,n).forEach(q=>k.beam(P(q,54.3),[x,63.5,z],.2,.12)))
    for(const b of [198,18,108,288]){const f=round(x,z,4.6,b,1.5);loose(RED,WOOD,()=>block(f,.1,1.4,56.4,57.6,.35,-1.2));loose('#241f1c',PLAIN,()=>block(f,.35,1.15,56.7,57.3,.38,.3));use({...tile,loose:true},()=>R.up([spot(f,-.25,.95,57.4),spot(f,1.75,.95,57.4),spot(f,1.75,-2.3,59),spot(f,-.25,-2.3,59)]))}
    T.stack(x-1.9,z-1.6,30,57,63.4,.9,.7,PALE)
    // Small open lantern with the bell.
    const o=arc(x,z,.72,360,0,8);loose('#4d5a52',PLAIN,()=>{for(const q of o)k.beam(P(q,62.4),P(q,65.4),.16);k.solid(arc(x,z,.85,360,0,8),61.9,62.7);k.cone(x,z,.42,.2,63.6,64.5,10)});m.cupola(x,z,[[1.35,65.2],[1.2,65.7],[.6,66.4],[.24,67.3],[.1,68.2],[.02,68.9]],{n:8,ink:COPPER,kind:PLAIN});loose(COPPER,PLAIN,()=>k.beam([x,68.6,z],[x,71.2,z],.07));loose('#4c4a42',PLAIN,()=>{k.cone(x,z,.03,.28,68.7,69,8);k.cone(x,z,.28,.03,69,69.3,8)})
    // The low block that ties the tower to the round.
    const b=[[-13.4,17.6],[-16.4,21.2],[-10.6,24.6],[-8.6,19.6]];sides(b).forEach((f,i)=>wall(f,44.6,i===1?[34,37.4,41].map(y=>[f.at(f.long*.45),y,'rect',.55,.6,.8,'dark']):[],{...ash,y0:26}));R.slates(b,44.7,[[-12,20.6,46]],{over:.35})
  })
  item(['Caponiers in the moat','Kaponnieren im Graben'],['Three low gun towers with stone domes stand in the dry moat. From here defenders could sweep its floor, far ahead of their time. Fallow deer have grazed in the moat since the beginning of the 20th century.','Drei niedrige Geschütztürme mit steinernen Kuppeln stehen im trockenen Graben. Von hier ließ sich seine Sohle bestreichen, was der Zeit weit voraus war. Seit Anfang des 20. Jahrhunderts weiden Damhirsche im Graben.'],()=>{
    for(const [x,z] of [[4,-32],[28.2,-11.4],[-25,-21.4]]){
      const bear=Math.atan2(x-C[0],-(z-C[1]))*57.2958,dark='#7d7467';use({ink:PALE,kind:ASHLAR},()=>k.solid(arc(x,z,4,360,0,24),20,25.6,{openings:[-70,0,70].map(d=>[P2(bear+d,4,[x,z]),23,'rect',1.1,.55,.9,'dark'])}))
      m.cupola(x,z,[[4.5,25.4],[4.2,26],[3.3,26.3],[3.35,27],[3,28.2],[2.3,29.2],[1.75,29.6]],{n:24,ink:dark,kind:RUBBLE});loose('#24211f',PLAIN,()=>k.solid(arc(x,z,1.7,360,0,12),29.4,30.1));m.cupola(x,z,[[2.4,30],[1.5,30.8],[.6,31.6],[.15,32],[.02,32.7]],{n:20,ink:dark,kind:RUBBLE})
      // Slanting roofs of stone slabs between the little tower and the foot of the round.
      for(const s of [-1,1]){const far=P2(bear+s*31,27.4),top=P2(bear+s*3,26.8),t=P2(bear+s*88,3.9,[x,z]),n=P2(bear+s*10,3.2,[x,z]),q=[P(far,25.2),P(t,25.2),P(n,29.6),P(top,30.9)];use({ink:dark,kind:RUBBLE},()=>R.up(q));use({ink:PALE,kind:ASHLAR},()=>{const w=[[...far],[...t]],f=s>0?F(w[0],w[1]):F(w[1],w[0]);wall(f,25.3,[],{ink:PALE,kind:ASHLAR,y0:20});loose(PALE,PLAIN,()=>block(f,0,f.long,25.1,25.4,.25))})}
    }
    for(const [x,z,t] of [[38,2,40],[40,6,120],[36,10,250],[-38,-4,80],[-44,1,200],[20,-42,10]]){const y=ground(x,z),c=Math.sin(t/57.3),d=-Math.cos(t/57.3);loose('#a97b4f',PLAIN,()=>{k.beam([x-c*.5,y+.75,z-d*.5],[x+c*.5,y+.78,z+d*.5],.34,.4);k.beam([x+c*.5,y+.85,z+d*.5],[x+c*.78,y+1.3,z+d*.78],.16);k.beam([x+c*.72,y+1.3,z+d*.72],[x+c*1.02,y+1.22,z+d*1.02],.15);for(const e of [-.42,.42])for(const w of [-.1,.1])k.beam([x+c*e-d*w,y-.05,z+d*e+c*w],[x+c*e-d*w,y+.65,z+d*e+c*w],.07)})}
    // Walls of the moat.
    const M=[[-13,-49.6],[-12.4,-53],[-2,-54],[9,-53.4],[20,-49.6],[31,-43.6],[41,-34.6],[48,-23],[51,-10],[51.4,-2]];for(let i=1;i<M.length;i++){const f=F(M[i],M[i-1]);use({ink:'#b5ad9c',kind:RUBBLE},()=>k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-1),f.at(0,-1)],19,Math.max(ground(...f.at(1,-2.6)),ground(...f.at(f.long-1,-2.6)))+.9))}
  })
  item(['Bridge to the fortress','Brücke zur Festung'],['A narrow bridge crosses the moat on the side away from the town.','Auf der vom Ort abgewandten Seite führt eine schmale Brücke über den Graben.'],()=>{
    const f=F([-5.6,-27],[-9.8,-52]),L=f.long;use({ink:'#b5ad9c',kind:RUBBLE},()=>{for(const u of [6,13,20])k.solid([f.at(u,0),f.at(u+1.6,0),f.at(u+1.6,-2.2),f.at(u,-2.2)],19,30.2)});loose('#6d5844',WOOD,()=>{block(f,0,L,30.2,30.9,.15,-2.35);for(const o of [.05,-2.25])for(const y of [31.4,31.9])k.beam(spot(f,0,o,y),spot(f,L,o,y),.09);for(let u=0;u<=L;u+=2)for(const o of [.05,-2.25])k.beam(spot(f,u,o,30.8),spot(f,u,o,31.95),.12)})
    const d=round(...C,27.05,349,2.6);loose(PALE,PLAIN,()=>{block(d,0,.45,30.9,33.6,.3);block(d,2.15,2.6,30.9,33.6,.3);block(d,0,2.6,33.6,34,.35)});loose('#4a3426',WOOD,()=>block(d,.45,2.15,30.9,33.6,.12))
  })
  item(['Wings to the town','Schenkelmauern'],['Two walls ran down from the Munot to the town. The eastern one keeps its covered walk over a row of arches; the Roman Tower beside it is medieval in spite of its name.','Zwei Mauern liefen vom Munot zur Stadt hinab. Die östliche hat ihren gedeckten Wehrgang über einer Reihe von Bögen behalten; der Römerturm daneben ist trotz seines Namens mittelalterlich.'],()=>{
    const f=F([6.8,26.6],[57,93.5]),L=f.long,top=u=>37-u*.267,N=13,step=5.9,front=[],bays=[]
    for(let i=0;i<N;i++){const c=6+i*step,w=2.15,b=ground(...f.at(c,1))-1.5,s=top(c)-3.6;bays.push([c,w,b,s])}
    // Arches towards the vineyard; the wall behind stands a step back.
    use({ink:PALE,kind:PLASTER},()=>{for(let i=0;i<N;i++){const [c,w,b,s]=bays[i],a=i?bays[i-1][0]+step/2:0,e=i<N-1?c+step/2:L,ar=Array.from({length:9},(_,j)=>{const t=Math.PI*(1-j/8);return [c+Math.cos(t)*w,s-1.6+Math.sin(t)*1.9]});T.front(k,f,[[a,b-2],[c-w,b-2],...ar,[c+w,b-2],[e,b-2],[e,top(e)-1.5],[a,top(a)-1.5]],[]);const q=[[c-w,b-2],...ar,[c+w,b-2]];q.slice(1).forEach(([u,y],j)=>{const [v,z]=q[j];k.quad(spot(f,v,-1.3,z),spot(f,u,-1.3,y),spot(f,u,0,y),spot(f,v,0,z))});T.front(k,{...f,at:(u,o=0)=>f.at(u,o-1.3)},[[c-w,b-2],[c+w,b-2],[c+w,s+.5],[c-w,s+.5]],[])}
      const g=F(f.at(L,-2.6),f.at(0,-2.6)),y0=ground(...f.at(L,-4))-3;T.front(k,g,[[0,y0],[L,18],[L,top(0)-.3],[0,top(L)-.3]],Array.from({length:16},(_,i)=>[g.at(4+i*5),top(L-4-i*5)-1.7,'rect',.4,.6,.6,'dark']));const e=F(f.at(L,0),f.at(L,-2.6));T.front(k,e,[[0,y0],[2.6,y0],[2.6,top(L)-.2],[0,top(L)-1]],[])})
    loose('#4d3d31',WOOD,()=>{for(let u=0;u<L;u+=2.4)k.beam(spot(f,u,-.1,top(u)-1.6),spot(f,u,-.1,top(u)-.2),.18);k.quad(spot(f,0,-.9,top(0)-1.5),spot(f,L,-.9,top(L)-1.5),spot(f,L,-.9,top(L)+.4),spot(f,0,-.9,top(0)+.4));k.beam(spot(f,0,-.05,top(0)-1),spot(f,L,-.05,top(L)-1),.12)})
    use(tile,()=>{const w=[spot(f,-.5,.6,top(0)-.4),spot(f,L+.3,.6,top(L)-.4),spot(f,L+.3,-3,top(L)+2),spot(f,-.5,-3,top(0)+2)];R.up(w);k.polygon(w.map(([a,b,c])=>[a,b-.15,c]).reverse())})
    // Western wall, bare, with loopholes; it steps down with the slope.
    const top2=x=>x>-40?27.9:27.9+(x+40)*.27,W=[[-26.5,-34],[-34,-42],[-42,-52],[-52,-62],[-62,-72],[-72,-82],[-82,-92]];for(const [a,b] of W){const s=F([b,13.8],[a,13.8]),n=F([a,11.6],[b,11.6]),q=[top2(b),top2(a)],l=s.long;use({ink:'#d2ccbd',kind:RUBBLE},()=>{T.front(k,s,[[0,ground((a+b)/2,16)-6],[l,ground((a+b)/2,16)-6],[l,q[1]],[0,q[0]]],[2,5,8].flatMap(u=>u<l-1?[[s.at(u),q[0]-1.3,'rect',.35,.5,.6,'dark']]:[]));T.front(k,n,[[0,ground((a+b)/2,9)-4],[l,ground((a+b)/2,9)-4],[l,q[0]],[0,q[1]]],[]);k.quad(spot(s,0,0,q[0]),spot(s,l,0,q[1]),spot(s,l,-2.2,q[1]),spot(s,0,-2.2,q[0]))})}
    // Roman Tower.
    const r=[[38.8,57.9],[34.6,61.2],[39.1,66],[43.3,62.7]];sides(r).forEach((g,i)=>wall(g,38.2,[...pane(g,g.long/2,35.4,.8,1.1,{ink:'#8c7866'}),...i%2?[[g.at(g.long/2),29,'rect',.35,.8,.5,'dark']]:[]],{ink:'#d6d0c1',kind:PLASTER,y0:11}));R.slates(r,38.3,[[39,62,42.2]],{over:.5});R.tip(39,42.1,62,.9)
  })
  item(['Vineyard and stairs','Rebberg und Römerstieg'],['Vines grow right up to the wall between the two wings. A straight flight of steps climbs through them from the old town to the tower.','Zwischen den beiden Schenkelmauern reichen die Reben bis an den Bau. Eine gerade Treppe steigt durch sie von der Altstadt zum Turm hinauf.'],()=>{
    const s=F([-10.6,28.6],[-64,82.4]),L=s.long;loose('#aaa496',PLAIN,()=>{for(let u=0;u<L;u+=1.5){const [x,z]=s.at(u+.75,0),y=ground(x,z)+.18;k.quad(spot(s,u,-1,y),spot(s,u,1,y),spot(s,u+1.5,1,y),spot(s,u+1.5,-1,y));k.quad(spot(s,u,1,y),spot(s,u,-1,y),spot(s,u+1.5,-1,y),spot(s,u+1.5,1,y))}});loose('#57534b',PLAIN,()=>{for(let u=0;u<L;u+=6){const a=s.at(u,1.1),b=s.at(Math.min(L,u+6),1.1),h=q=>ground(...q)+1.1;k.beam(P(a,h(a)),P(b,h(b)),.07);k.beam(P(a,h(a)-1.1),P(a,h(a)),.07)}})
    loose('#68823c',LEAVES,()=>{for(let x=-86;x<52;x+=2.7)for(let z=20;z<92;z+=6.6){const a=[x,z],b=[x+.4,z+5.8],ok=([x,z])=>within([[-90,18],[-34,18],[-14,31],[1,31],[6,31.5],[52,95],[-60,95],[-90,58]],x,z)&&Math.abs((x+10.6)*s.n[0]+(z-28.6)*s.n[1])>2.2&&Math.hypot(x-TOWER[0],z-TOWER[1])>9;if(ok(a)&&ok(b))k.beam([a[0],ground(...a)+.75,a[1]],[b[0],ground(...b)+.75,b[1]],.5,1.1)}})
  })
}
export const castle=inValley(town,{river:-9,vines:10},{
  id:'munot',name:['Munot','Munot'],place:['Schaffhausen, Switzerland','Schaffhausen, Schweiz'],spot:[8.63989,47.69689],zero:400,survey:60,office:'ch',themes:[['A',['Switzerland','Schweiz']]],
  look:{wall:[LIME,ASHLAR],trim:PALE,roof:[TILE,SLATE],finial:0,loose:true},
  clear:(x,z)=>Math.hypot(x+1,z+1)<54&&z<14||within([[-92,10],[-20,10],[10,20],[60,90],[60,96],[-92,96]],x,z)||within([[34,57],[34,67],[45,67],[45,57]],x,z),
  mini:{view:[[0,34,10],205,16,165],foot:8},table:[-1,6,46,205],
  more(k,ground,p,data){more(k,ground,p,data)},
  about:['Outlines and heights of walls and roofs were read from the surface model and aerial pictures of swisstopo, to about half a metre. Windows, bays, timber framing and arches are drawn by hand after photographs. The hall under the platform is described but not shown.','Umrisse und Höhen von Mauern und Dächern sind aus dem Oberflächenmodell und den Luftbildern von swisstopo gelesen, auf etwa einen halben Meter genau. Fenster, Erker, Fachwerk und Bögen sind von Hand nach Fotografien gezeichnet. Die Halle unter der Zinne ist beschrieben, aber nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The fortress, landmark of Schaffhausen.','Die Festung, das Wahrzeichen von Schaffhausen.']]],
  home:[[2,34,18],208,9,150],
  sights:[[['Tower of the watchman','Turm der Munotwacht'],[-6,44,20],205,2,52],[['Moat and caponiers','Graben und Kaponnieren'],[14,30,-18],48,12,56,null,[42,38]],[['Eastern wing and Roman Tower','Östliche Schenkelmauer und Römerturm'],[30,26,56],232,6,62],[['Platform','Zinne'],[-2,42,2],165,38,75],[['From above','Von oben'],[0,30,10],180,60,150]],
  story:[
    ['A fortification called Annot or Unot stood on this hill since 1098. Between 1563 and 1585 the town replaced it with the round fortress. The work cost 47,528 guilders, the price of some 800 houses.','Seit 1098 stand auf diesem Hügel eine Befestigung namens Annot oder Unot. Zwischen 1563 und 1585 ersetzte die Stadt sie durch die runde Festung. Der Bau kostete 47.528 Gulden, so viel wie rund 800 Häuser.'],
    ['Its only battle came in 1799, when French and Austrian troops fought for the crossing of the Rhine. Afterwards the walls served as a quarry for the growing town.','Ihren einzigen Kampf erlebte sie 1799, als Franzosen und Österreicher um den Rheinübergang rangen. Danach dienten die Mauern der wachsenden Stadt als Steinbruch.'],
    ['The drawing teacher Johann Jakob Beck saved the Munot. On 30 October 1839 it was opened again, and on the same day he founded the society that still cares for it.','Der Zeichenlehrer Johann Jakob Beck rettete den Munot. Am 30. Oktober 1839 wurde er wieder eingeweiht, und am selben Tag gründete Beck den Verein, der sich bis heute um ihn kümmert.']],
  sources:[['Stadtarchiv Schaffhausen: Munot','https://www.schaffhausen-geschichte.ch/munot-1.html']]
})
