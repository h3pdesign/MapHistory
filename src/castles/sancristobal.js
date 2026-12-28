import {bastions,ccw} from './bastions.js'
import {face} from './facade.js'
import {arc,EARTH,frame,PAVING,PLAIN,PLASTER,RUBBLE} from './kit.js'
import {surveyed} from './survey.js'

// Castillo San Cristóbal in San Juan. Walls, terraces and moats are read from the laser scan of 2018 (USGS, points about half a metre
// apart); fronts around the plaza and the sentry boxes follow photographs. Level 0 is the sea.
const PLAZA=34.2,DECK=38.9,HIGH=45.5,STONE='#ad9775',TRIM='#c2b08d'
// Every ring runs against the clock on the map.
const LAND=[[30,43],[63,-21],[57,-26.5],[100,-73],[105,-68],[130,-90],[94,-101],[88,-101],[38,-75]]
const CAVALIER=[[17,31],[23.5,22],[23,-20],[31,-29],[34.6,-36],[35.8,-44],[36,-58],[38,-75],[12.5,-72],[14,-60],[16,-49],[11,-28],[3.5,-20],[5.5,18]]
const SOUTH_TIP=[[-4,41],[20,57],[30,43],[8,26],[3,23]],LOW_TIP=[[0,52],[0,64],[14,68],[20,57]]
const RAVELIN=[[76.5,8.5],[147,2.5],[120,-48],[104,-38],[101,-32],[109,-17],[108,-12],[83.5,-9.5]]
const TRINIDAD=[[60.5,46],[92.5,46],[91,20],[72,22]],LOWER=[[57,48],[45,64],[69,66.5],[77.5,79.5],[96,67],[92.5,46],[60.5,46]]
const SPUR=[[95,-106],[97,-120],[93.8,-145],[80.5,-130]]
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,skin,breast,flag,shot,gun,box,doorIn,tilted,retain,wallWith}=bastions(k,ground,{stone:STONE,trim:TRIM,old:.85,made:RUBBLE,deck:'#ab9b80'}),{block,loose}=m,u=k.using,{roll}=k
  const low=(x,z)=>ground(x,z)-2.5,paved=(ring,y,ink='#a99b84')=>u({ink,kind:PAVING},()=>k.lid(ring,y)),grass='#74813f'
  u(story(['Land front','Landfront'],['The strongest side looks east, along the only way by which an army could come overland. Work began in 1634; between 1765 and 1790 Tomás O’Daly and those who followed him made the fort what it is today.','Die stärkste Seite blickt nach Osten, auf den einzigen Weg, auf dem ein Heer über Land kommen konnte. Der Bau begann 1634; zwischen 1765 und 1790 machten Tomás O’Daly und seine Nachfolger das Fort zu dem, was es heute ist.']),()=>{
    skin(LAND,low,DECK,{lean:(x,z)=>z<-95?.2:.13});paved([...LAND,[36,-58],[34.6,-36],[31,-29],[23,-20],[23.5,22],[17,31]],DECK)
    breast(LAND,DECK,{thick:5,high:1.75,fall:.5,every:[6,0,6,0,5.6,5.6,0,5.6]})
    for(const [x,z] of [[129,-89.6],[88.6,-100.4]])box(x,z,DECK+.7,{r:1.15,high:2.8,ink:'#a4957b'})
    // The high breastwork that crosses the deck from the sentry box.
    tilted([[86,-99],[91,-99],[95,-88],[91,-87]],DECK-1,41.2)
    for(const [x,z,b] of [[53,-14,117],[46,0,117],[39,14,117],[70,-48,137],[82,-61,137],[114,-83,143],[104,-91,345]])gun(x,z,DECK,b)
  })
  u(story(['Cavalier','Kavalier'],['A second line of guns seven metres above the first. The high platform fired over the heads of the men below. The concrete post at its northern end is from the Second World War.','Eine zweite Reihe Geschütze sieben Meter über der ersten. Die hohe Plattform schoss über die Köpfe der Männer darunter hinweg. Der Betonposten am nördlichen Ende stammt aus dem Zweiten Weltkrieg.']),()=>{
    skin(CAVALIER.slice(0,8),low,HIGH,{lean:(x,z)=>.08});skin([[38,-75],[12.5,-72]],low,HIGH,{lean:.13});skin([[12.5,-72],[14,-60],[16,-49],[11,-28],[3.5,-20]],PLAZA-2,HIGH,{lean:.05});skin([[5.5,18],[17,31]],20,HIGH,{lean:.06});paved(CAVALIER,HIGH)
    breast(CAVALIER.slice(0,8),HIGH,{thick:6.4,high:1.8,fall:.5,every:[0,5.6,5.6,5.6,5.6,5.6,5.6]});breast([[38,-75],[12.5,-72],[14,-60],[16,-49],[11,-28],[3.5,-20]],HIGH,{thick:1.1,high:.95,fall:.05});breast([[3.5,-20],[5.5,18],[17,31]],HIGH,{thick:.9,high:1.2,fall:.05})
    u({ink:'#a29c8d',kind:PLAIN},()=>{const f=frame(35.4,-73,7);k.box(f,5.4,5,HIGH,49.2);k.box(f,4.8,4.4,49.1,51.2);k.box(f,5.6,5.2,51.1,51.5)});loose('#26241f',13,()=>{const g=face([38.2,-75.4],[32.6,-74.7]);for(const [y,d] of [[47.4,.06],[49.9,-.2]]){const [a,b]=[g.at(.8,d),g.at(4.8,d)];k.quad([a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+.45,b[1]],[a[0],y+.45,a[1]])}})
    for(const [x,z,b] of [[15,-10,90],[15,6,90],[25,-48,90]])gun(x,z,HIGH,b)
    // The bell in its arch.
    {const g=face([8.4,25.6],[5,21.4]);loose(TRIM,PLAIN,()=>{block(g,.4,1.2,HIGH,HIGH+3,.3,-.3);block(g,4.2,5,HIGH,HIGH+3,.3,-.3);m.arch(g,2.7,HIGH+3,HIGH+3,1.5,.8,.3,10)});loose('#4a5148',10,()=>{const [x,z]=g.at(2.7,0);k.cone(x,z,.55,.2,HIGH+2.2,HIGH+3.1,12)})}
  })
  u(story(['Troop quarters','Truppenunterkünfte'],['Three floors of rooms for the garrison are built against the cavalier. Under the plaza in front lie five cisterns for rain water, about three million litres together.','Drei Stockwerke mit Räumen für die Besatzung lehnen sich an den Kavalier. Unter dem Platz davor liegen fünf Zisternen für Regenwasser, zusammen etwa drei Millionen Liter.']),()=>{
    const f=face([3.5,-20],[5.5,18]),L=f.long,n=8,s=L/n,W='#e9e0c9',O='#c08f58',open=[]
    const g=face(f.at(0,.5),f.at(L,.5));for(let i=0;i<n;i++)for(const [y,h] of [[34.25,2.7],[38.4,2],[42,2]])open.push([(i+.5)*s,y,i===4&&y<35?'round':'rect',i===4&&y<35?1.7:1.15,h,.5,'dark'])
    u({ink:W,kind:PLASTER},()=>wallWith(g,PLAZA-1,HIGH+.9,open));u({ink:W,kind:PLASTER},()=>{k.quad([g.at(L)[0],PLAZA-1,g.at(L)[1]],[g.at(L,-2)[0],PLAZA-1,g.at(L,-2)[1]],[g.at(L,-2)[0],HIGH+.9,g.at(L,-2)[1]],[g.at(L)[0],HIGH+.9,g.at(L)[1]]);k.quad([g.at(0,-2)[0],PLAZA-1,g.at(0,-2)[1]],[g.at(0)[0],PLAZA-1,g.at(0)[1]],[g.at(0)[0],HIGH+.9,g.at(0)[1]],[g.at(0,-2)[0],HIGH+.9,g.at(0,-2)[1]]);k.solid([g.at(0),g.at(L),g.at(L,-.8),g.at(0,-.8)],HIGH+.2,HIGH+.9)})
    loose('#f0e9d6',PLAIN,()=>{for(let i=0;i<=n;i++){const v=Math.max(.3,Math.min(L-.3,i*s));block(g,v-.3,v+.3,PLAZA,HIGH,.12)}block(g,0,L,37.5,37.75,.14);block(g,0,L,41.1,41.35,.14);block(g,-.2,L+.2,HIGH-.2,HIGH+.15,.35);block(g,-.3,L+.3,HIGH+.15,HIGH+.4,.55);for(const o of open)block(g,o[0]-.9,o[0]+.9,o[1]+o[4]+.12,o[1]+o[4]+.32,.16);for(const i of [1,3,5,7]){const [x,z]=g.at(i*s,-.4);k.box(frame(x,z,g.turn),.9,.9,HIGH+.8,HIGH+1.9);k.box(frame(x,z,g.turn),1.1,1.1,HIGH+1.9,HIGH+2.05)}})
    // Bare stone where the plaster has fallen off.
    loose(O,RUBBLE,()=>{for(const [a,b,y0,y1] of [[.2,s*1.9,34.2,37.4],[.7,s-.7,37.8,41],[s+.7,s*1.35,37.8,40.4],[s*2.2,s*2.42,34.3,36.8],[.7,s*.3,41.5,44.6]])for(const [c,d] of cutOut(a,b,open.filter(o=>o[1]<y1&&o[1]+o[4]>y0),.35))block(g,c,d,y0,y1,.03)})
    const pole=(z,draw)=>flag(4.2,z,HIGH+.9,8,draw);pole(-19,put=>{put('#ece9e1',0,2.7,0,1.6);for(let i=0;i<9;i++){const a=.2+i*.27;put('#a83a3a',a,a+.24,.12+i*.15,.3+i*.15,.01);put('#a83a3a',a,a+.24,1.32-i*.15,1.5-i*.15,.01)}});pole(-15.8,put=>{for(let i=0;i<5;i++)put(i%2?'#e8e6df':'#b03a38',0,2.7,i*.32,i*.32+.32);put('#3f62a3',0,.9,.32,1.28,.01)});pole(-12.6,put=>{for(let i=0;i<7;i++)put(i%2?'#e8e6df':'#a83a3a',0,2.9,i*.24,i*.24+.24);put('#33406f',0,1.2,0,.96,.01)})
  })
  u(story(['Plaza and casemates','Platz und Kasematten'],['The troops drilled here. Eleven vaulted casemates open on it with wide arches. They held men and guns and carry a gun platform on their roof.','Hier exerzierten die Truppen. Elf gewölbte Kasematten öffnen sich mit weiten Bögen auf ihn. Sie nahmen Männer und Geschütze auf und tragen auf dem Dach eine Geschützplattform.']),()=>{
    paved([[-39,-31],[2,20],[6,19],[4,-20],[12,-28],[17,-49],[15.4,-55],[-29,-50],[-45,-52]],PLAZA,'#b59483')
    u({ink:'#a88474',kind:PAVING},()=>{for(let i=0;i<34;i++){const x=-24+roll()*34,z=-44+roll()*44;if(x<-26+(z+38)*.5+5||x>3||z<-46)continue;k.lid([[x,z],[x+3.4,z-.4],[x+3.7,z+2.2],[x+.3,z+2.6]],PLAZA+.012)}})
    const arcade=(a,b,n,w,h,top,o={})=>{const g=face(a,b),s=g.long/n,back=face(g.at(0,-3.9),g.at(g.long,-3.9));u({ink:'#cbb184',kind:PLASTER},()=>wallWith(g,PLAZA-.5,top,Array.from({length:n},(_,i)=>[(i+.5)*s,PLAZA+.02,'round',w,h,3.8,'stone'])))
      loose(TRIM,PLAIN,()=>{for(let i=0;i<n;i++)m.arch(g,(i+.5)*s,PLAZA+h-w/2,PLAZA+h-w/2,w/2,.35,.1,12);block(g,0,g.long,top-.5,top-.2,.3);block(g,0,g.long,top-.2,top+.15,.45);if(o.pillars)for(let i=0;i<=n;i++){const v=Math.max(.5,Math.min(g.long-.5,i*s));block(g,v-.5,v+.5,PLAZA+h-w/2-.35,PLAZA+h-w/2,.16)}})
      for(let i=0;i<n;i++){doorIn(back,(i+.5)*s,PLAZA+.05,1.5,2.6,{o:.14,ink:'#4a3b2b',rim:'#b89c6f'})}return g}
    arcade([-28,-49],[14.6,-54],7,4.9,4.5,41,{pillars:true});arcade([1.6,16.6],[-24.6,-36.6],11,3.6,3.3,DECK)
    // Roofs of both ranges with their outer walls.
    const north=[[12.5,-72],[-50.5,-64],[-49,-49],[-40,-52],[-28,-49],[14.6,-54],[14,-60]];paved(ccw(north),41);skin([[12.5,-72],[-50.5,-64]],low,41,{lean:.16});breast([[12.5,-72],[-50.5,-64]],41,{thick:3.6,high:1.6,fall:.4})
    skin([[-50.5,-64],[-49,-49]],low,41,{lean:.08});breast([[-50.5,-64],[-49,-49]],41,{thick:2,high:.9});tilted([[-49,-49],[-46,-50.5],[-37.4,-34.6],[-39.6,-33.4]],24,(x,z)=>41.4-Math.max(0,Math.min(1,(z+49)/15))*4.4);tilted([[-40,-47],[-28,-48.6],[-26,-42],[-36,-38]],PLAZA-1,39)
    const west=[[-38,-29],[-19.5,4.5],[1,22.5],[3,20],[1.6,16.6],[-24.6,-36.6]];paved(ccw(west),DECK);skin(west.slice(0,4),low,DECK,{lean:.07});breast([[-38,-29],[-19.5,4.5],[1,22.5]],DECK,{thick:3.4,high:1.7,fall:.4,every:[5.6,5.6]});tilted([west[5],[-25.6,-38],[-39,-30.4],[-38,-29]],24,DECK)
    for(const [x,z] of [[-18.4,-25.2],[-12,-12.6]]){u({ink:'#bba983',kind:PLASTER},()=>k.solid(arc(x,z,1.9,0,360,20),PLAZA,PLAZA+1.5));loose('#8f8264',PLAIN,()=>k.lid(arc(x,z,1.5,0,360,20),PLAZA+1.52))}
    const yellow=ccw([[-1,-29.6],[7,-31],[4,-24.4],[0,-22.6]]);u({ink:'#d9a23f',kind:PLASTER},()=>k.solid(yellow,PLAZA-.5,38,{top:['#e9e3d2',PLAIN]}));loose('#efe9d9',PLAIN,()=>k.solid(yellow.map(([x,z])=>[x+(x-2.5)*.06,z+(z+27)*.06]),38,38.4));{const g=face([-1,-29.6],[0,-22.6]);doorIn(g,2,PLAZA,1.2,2.4,{ink:'#5b4632'});doorIn(g,4.8,PLAZA+1,2.2,1.3,{round:false,ink:'#33302b',rim:'#efe9d9'})}
    // The gate with its iron grille at the head of the ramp.
    {const g=face([-39.4,-31],[-35.8,-37.4]);loose(TRIM,PLAIN,()=>{for(const v of [.4,6.9]){const [x,z]=g.at(v,0);k.box(frame(x,z,g.turn),1.2,1.2,PLAZA-3,PLAZA+4.4);k.box(frame(x,z,g.turn),1.5,1.5,PLAZA+4.4,PLAZA+4.7);k.cone(x,z,.45,.1,PLAZA+4.7,PLAZA+5.6,10)}});loose('#27282a',10,()=>{for(let v=1.2;v<6.3;v+=.45){const [x,z]=g.at(v,0);k.beam([x,PLAZA,z],[x,PLAZA+3.2,z],.07)}})}
  })
  u(story(['Ramp from the town','Rampe von der Stadt'],['Carts with guns and powder came up this way to the main gate.','Auf diesem Weg kamen Karren mit Geschützen und Pulver zum Haupttor hinauf.']),()=>{
    const way=[[-76,-23],[-70,-24.6],[-62,-25.6],[-54,-26.4],[-46,-29],[-38.4,-33.4]],y=[26.4,27,28.4,30,32,34];for(let i=0;i<5;i++){const g=face(way[i],way[i+1]);const T=(x,z)=>y[i]+(y[i+1]-y[i])*Math.max(0,Math.min(1,((x-way[i][0])*g.d[0]+(z-way[i][1])*g.d[1])/g.long));tilted([g.at(-.4,3),g.at(g.long+.4,3),g.at(g.long+.4,-3),g.at(-.4,-3)],20,T);for(const o of [3,-2.5])tilted([g.at(-.4,o),g.at(g.long+.4,o),g.at(g.long+.4,o-.5),g.at(-.4,o-.5)],20,(x,z)=>T(x,z)+1)}
  })
  u(story(['Southern bastion','Südbastion'],['Terraces step down here towards the harbour and the old town gate of Santiago, which was pulled down in 1897 together with parts of the fort.','Hier steigen Terrassen zum Hafen und zum alten Stadttor Santiago hinab, das 1897 mit Teilen des Forts abgerissen wurde.']),()=>{
    skin(SOUTH_TIP.slice(0,3),low,31.3,{lean:.08});paved(SOUTH_TIP,31.3);breast([[20,57],[30,43]],31.3,{thick:4,high:1.5,fall:.3,every:5});skin(LOW_TIP,low,23.4,{lean:.07});paved(LOW_TIP.concat([[7,48]]),23.4);breast(LOW_TIP,23.4,{thick:2.6,high:1.5,fall:.3,every:[0,0,5]})
  })
  u(story(['San Carlos ravelin','Ravelin San Carlos'],['A triangle of its own in the moat. If it fell, the guns of the main wall could sweep it, for its back is open towards the castle. Tunnels under the works held mines against besiegers.','Ein eigenes Dreieck im Graben. Fiel es, konnten die Geschütze der Hauptmauer es bestreichen, denn zur Burg hin ist es offen. In Gängen unter den Werken lagen Minen gegen Belagerer.']),()=>{
    skin(RAVELIN.slice(0,4),low,35.6,{lean:.09});skin([...RAVELIN.slice(3),RAVELIN[0]],low,35.6,{lean:.03,ledge:false});paved(RAVELIN,35.6,'#9c9276');breast(RAVELIN.slice(0,4),35.6,{thick:6,high:1.75,fall:.5,every:[6,6,0]});{const g=face([101.4,-32],[109,-16.6]),e=face(g.at(g.long),g.at(0));tilted([e.at(0,-.5),e.at(e.long,-.5),e.at(e.long,11),e.at(0,11)],28,(x,z)=>35.6-Math.max(0,Math.min(1,((x-101.4)*e.n[0]+(z+32)*e.n[1])/11))*5.3,{lid:['#5f7a37',EARTH]})}
    for(const [x,z,b] of [[126,-22,62],[110,-1,176]])gun(x,z,35.6,b);box(145.6,2,35.6+.7,{r:1.05,high:2.6,ink:'#a4957b'})
  })
  u(story(['Trinidad battery','Batterie Trinidad'],['The southern outwork covered the road along the harbour.','Das südliche Vorwerk deckte die Straße am Hafen.']),()=>{
    skin([TRINIDAD[1],TRINIDAD[2],TRINIDAD[3],TRINIDAD[0]],low,30.4,{lean:.08});skin(TRINIDAD.slice(0,2),low,30.4,{lean:.03});paved(TRINIDAD,30.4);breast([TRINIDAD[1],TRINIDAD[2]],30.4,{thick:4.4,high:1.5,fall:.3,every:5});skin(LOWER.slice(0,6),low,22.4,{lean:.08});paved(LOWER,22.4);breast(LOWER.slice(3,5),22.4,{thick:4.4,high:1.5,fall:.3,every:6});tilted([[84,46.4],[92.4,46.4],[95.8,66.6],[88,62]],20,25.4);breast([[96,67],[92.5,46]],25.4,{thick:4,high:1.6,fall:.3,every:5});breast(LOWER.slice(0,4),22.4,{thick:1,high:.9})
  })
  u(story(['Dry moats','Trockengräben'],['The moats never held water. Whoever climbed down into them stood under the fire of several walls at once.','Die Gräben führten nie Wasser. Wer hinabstieg, stand im Feuer mehrerer Mauern zugleich.']),()=>{
    retain([[148,-102],[154,-90],[153,-78],[147,-68],[137.5,-60],[165,-10],[165.5,0],[160,10],[152,15],[99,18.5],[103.6,66],[98,76]],{above:.4});retain([[64,-19.5],[82,-9]]);retain([[120,-48],[104,-70]],{above:.6})
    for(const [a,b] of [[[166,-104],[166,-74]],[[166,-74],[143,-50]],[[152,-103],[166,-104]]]){const g=face(a,b);tilted([g.at(0,.8),g.at(g.long,.8),g.at(g.long,-.8),g.at(0,-.8)],26,(x,z)=>ground(x,z)+1.4)}
  })
  u(story(['Devil’s sentry box','Teufelsturm'],['The Garita del Diablo is one of the oldest parts of the fort. Legend tells of a soldier who vanished from this lonely post on the surf.','Die Garita del Diablo gehört zu den ältesten Teilen des Forts. Eine Sage erzählt von einem Soldaten, der von diesem einsamen Posten in der Brandung verschwand.']),()=>{
    const top=(x,z)=>z>-122?7.4+(z+122)*.75:7.2;skin(SPUR,-2.5,top,{lean:.12});tilted([SPUR[0],[95.2,-119],[93.2,-138.4],[82.6,-129]],3,(x,z)=>Math.min(6.4,ground(x,z)+.2));tilted([SPUR[0],SPUR[1],[95.6,-120],[93.6,-106]],3,(x,z)=>top(x,z));tilted([SPUR[1],SPUR[2],[93.2,-142],[95.6,-120]],3,7.2);tilted([SPUR[2],SPUR[3],[81.6,-129],[93.2,-142]],3,7.2);box(93.4,-143.4,7,{r:1.2,high:2.7,ink:'#a4957b'})
  })
  const xs=[[-60,30,-133],[30,80,-138],[100,250,-116]];for(let i=0;i<620;i++){const [a,b,c]=xs[i%3],x=a+roll()*(b-a),z=c-6+roll()*22;if(ground(x,z)>4.5)continue;p.rock(x,z,.6+roll()**2*1.5,['#6d5f4c','#7a6a54','#5c5244'][i%3],Math.max(-.6,ground(x,z)))}
  for(const [x,z,y] of [[-10,-30],[-4,-14],[-14,-20],[-6,-40],[2,-46],[-20,-34],[-1,6],[0,-2]].map(q=>[...q,PLAZA]).concat([[44,-30,DECK],[52,-46,DECK],[70,-70,DECK],[40,20,DECK],[12,0,HIGH],[14,-40,HIGH],[80,-34],[92,-50],[50,20],[60,4],[120,-70],[-50,-27.6,31],[-60,-25.6,28.8]]))p.person(x,z,roll()*360,{...(y!==undefined?{y}:{}),coat:['#3f5a78','#a44b3c','#54603f','#c9b27a','#d8d5cc','#7fa3b5'][Math.floor(roll()*6)]})
  shot(47,-6,DECK);shot(18,-26,HIGH);p.barrel(-20.6,-30,PLAZA);p.cart(-3,-47,80,PLAZA)
}
/** The parts of a stretch from a to b that no opening touches. */
const cutOut=(a,b,open,gap)=>{let parts=[[a,b]];for(const o of open)parts=parts.flatMap(([c,d])=>{const l=o[0]-o[3]/2-gap,r=o[0]+o[3]/2+gap;return r<c||l>d?[[c,d]]:[[c,l],[r,d]].filter(q=>q[1]-q[0]>.2)});return parts}

export const castle=surveyed({
  id:'sancristobal',name:['San Cristóbal, San Juan','San Cristóbal, San Juan'],place:['Puerto Rico, United States','Puerto Rico, USA'],spot:[-66.1112,18.4672],zero:0,survey:280,reach:260,office:'us',seed:34,woods:[60,0],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"flat":true,"own":[[-79,-29],[-50,-68],[30,-100],[75,-150],[100,-150],[140,-108],[172,-108],[172,20],[118,32],[118,92],[90,98],[40,84],[-6,72],[-14,30],[-46,-18]],"masses":[[31,[[30,43],[63,-21],[57,-26.5],[100,-73],[105,-68],[130,-90],[94,-101],[88,-101],[38,-75],[-50.5,-64],[-49,-49],[-38,-29],[-19.5,4.5],[1,22.5],[8,26]]],[27,[[-4,41],[20,57],[30,43],[8,26],[3,23]]],[19,[[0,52],[0,64],[14,68],[20,57],[14,44]]],[27.4,[[76.5,8.5],[147,2.5],[120,-48],[104,-38],[101,-32],[109,-17],[108,-12],[83.5,-9.5]]],[18,[[57,48],[45,64],[69,66.5],[77.5,79.5],[96,67],[91,20],[72,22]]],[21,[[-77,-20],[-54,-23],[-38,-30],[-41,-36],[-56,-30],[-77,-28]]]],"ledges":[[[148,-102],[154,-90],[153,-78],[147,-68],[137.5,-60],[165,-10],[165.5,0],[160,10],[152,15],[99,18.5],[103.6,66],[98,76],[120,70],[190,20],[190,-102]],[[64,-19.5],[82,-9],[83.5,-9.5],[104,-38],[120,-48],[104,-70],[57,-26.5]]],"lawns":[[[57,-26.5],[100,-73],[130,-90],[150,-100],[153,-80],[137,-60],[164,0],[150,15],[98,18],[96,60],[50,60],[34,46],[63,-21]]],"paving":[]},
  soil:{uGrass:'#5f7a37',uDry:'#8a8a4c',uSoil:'#8f7b5a',uRock:'#7d6d54',uTree:'#49622f',uPath:'#a8a196'},air:['#5f97d6','#e3e9ea'],haze:.00008,sun:[166,50],sea:{y:0,ink:'#17526b'},
  look:{loose:true,wall:['#e6d3a6',PLAIN],roof:['#b9b2a4',PLAIN],flat:['#b5afa3',PLAIN],town:['#ead9a9','#dfae86','#e9e4d6','#a9c3c4','#e2c06f','#d99a86','#c8d3b4','#f0ead9'],trim:'#efe9da',eaves:.2,windows:{wide:1.1,high:2.2,every:3.6,story:4.4}},more,
  land:(x,z,natural)=>{if(Math.hypot(x,z)>=890&&natural<1)return -8;return natural<(z<-85?1.1:.7)?-3.5:natural},
  themes:[['c',['Pirates of the Caribbean','Piraten der Karibik']]],
  stages:[[2025,['Today','Heute'],['The fort of the 18th century after the clearances of 1897, with posts of the Second World War.','Das Fort des 18. Jahrhunderts nach den Abbrüchen von 1897, mit Posten des Zweiten Weltkriegs.']]],
  home:[[52,24,-26],62,24,310],cover:[[52,26,-28],60,24,235],mini:{view:[[45,14,-20],62,32,430],foot:4},
  sights:[
    [['Land front','Landfront'],[80,34,-40],82,12,150],[['Plaza and quarters','Platz und Unterkünfte'],[0,38,-14],248,24,42],[['Casemates','Kasematten'],[-8,37,-46],170,16,36],[['Cavalier','Kavalier'],[28,44,-20],100,12,80],[['San Carlos ravelin','Ravelin San Carlos'],[112,34,-16],110,24,110],[['Devil’s sentry box','Teufelsturm'],[92,8,-138],30,8,48],[['From the sea','Vom Meer aus'],[45,24,-70],350,10,230],[['From above','Von oben'],[50,20,-20],180,64,360]
  ],
  story:[
    ['El Morro guarded the sea, but the attacks of 1598 and 1625 came by land. So Spain closed the land side of San Juan with this second castle. It is among the largest the Spanish built in America. In 1797 a British army under Ralph Abercromby landed east of the town and left again after two weeks.','El Morro bewachte die See, doch die Angriffe von 1598 und 1625 kamen über Land. Deshalb schloss Spanien die Landseite von San Juan mit diesem zweiten Kastell. Es gehört zu den größten, die Spanier in Amerika bauten. 1797 landete ein britisches Heer unter Ralph Abercromby östlich der Stadt und zog nach zwei Wochen wieder ab.'],
    ['In 1897 part of the outer works was torn down, so that the town could grow. In the Second World War the American army added observation posts and a bunker, today the entrance for visitors. The castle has been a national historic site since 1949.','1897 wurde ein Teil der Außenwerke abgerissen, damit die Stadt wachsen konnte. Im Zweiten Weltkrieg baute die amerikanische Armee Beobachtungsposten und einen Bunker, heute der Eingang für Besucher. Seit 1949 ist das Kastell nationale historische Stätte.']
  ],
  about:['Walls, terraces, moats and ground are read from a laser scan of 2018 with points about half a metre apart. The fronts around the plaza, sentry boxes and stains on the walls follow photographs; the number of windows and arches is partly estimated. Tunnels and rooms are left out, and so is the outermost line in the east. The houses of the town are measured bodies with windows added by rule; their colours are chosen, not real.','Mauern, Terrassen, Gräben und Gelände sind aus einem Laserscan von 2018 mit Punkten etwa alle halbe Meter gelesen. Die Fronten um den Platz, Wachtürmchen und Flecken an den Mauern folgen Fotografien; die Zahl der Fenster und Bögen ist zum Teil geschätzt. Gänge und Räume fehlen, ebenso die äußerste Linie im Osten. Die Häuser der Stadt sind vermessene Körper mit Fenstern nach Regeln; ihre Farben sind gewählt, nicht echt.'],
  sources:[['National Park Service, Castillo San Cristóbal','https://www.nps.gov/saju/learn/historyculture/san-cristobal.htm'],['National Park Service, timeline','https://www.nps.gov/saju/learn/historyculture/timeline.htm'],['UNESCO, La Fortaleza and San Juan National Historic Site','https://whc.unesco.org/en/list/266']]
})
