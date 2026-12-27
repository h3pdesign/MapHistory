import {surveyed} from './survey.js'
import {face} from './facade.js'
import {every,isles} from './isles.js'
import {chance,ruins} from './ruin.js'
import {arc,ASHLAR,at,frame,IRON,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE} from './kit.js'

// Stirling Castle, drawn by hand on a laser scan of walls and roofs (Scottish Public Sector LiDAR, phase 4) after photographs.
// Level 0 lies 100 m above the sea, a little below the Inner Close.
const STONE='#a8a08f',GOLD='#e2c98f',TRIM='#bcb09b',ROOF='#5f666d',GREY='#9b978c'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,sash,small,slit,door,rampart,house,stack,battle,gun,flag}=isles(k,ground,{stone:STONE,trim:TRIM,roof:ROOF}),{rows,ledge,block,arch,loose}=m,{crag}=ruins(k,ground),u=k.using
  u({ink:STONE,kind:RUBBLE},()=>{
  /* ---- Outer defences of Queen Anne ---- */
  u(story(['Outer defences','Äußere Verteidigung'],['Built from 1708 to 1714 by Theodore Dury, after a French fleet with the Jacobite pretender had appeared off the coast. Guns behind thick walls cover a ditch cut into the rock.','Von 1708 bis 1714 von Theodore Dury gebaut, nachdem eine französische Flotte mit dem jakobitischen Thronanwärter vor der Küste erschienen war. Geschütze hinter dicken Mauern bestreichen einen in den Fels gehauenen Graben.']),()=>{
    // The upper battery: a broad vaulted platform in the shape of a hook, with grass on its walls.
    const top=[[10,75],[31.6,46],[29.6,34],[34.8,34],[36,45],[52,47],[54.6,31],[61.8,31.4],[63.4,24.4],[69,24.4],[64.6,59],[59.6,58],[40,55.6],[20.4,84]]
    k.solid(top,-16,-1.6,{out:.7,top:['#8d9068',PLASTER],openings:[...[[14,80],[21,68.6],[28,59]].map(q=>[[q[0]+9,q[1]+3],-5.6,'round',1,1.6,1,'dark'])]});k.band(top,0,k.lengthOf(top),-1.1,0,-1.7,-.5);loose(TRIM,PLAIN,()=>k.band(top,0,k.lengthOf(top),-1.15,.08,-.5,-.36))
    for(const [x,z,t] of [[62.6,34,100],[61.4,42,100],[60.6,50,98],[31,60,128],[26,67,128]])gun(x,z,t,-1.6)
    house(13,87.6,140,17.4,8.4,-15,-6,-3.8,{crow:'ES',L:[[-9.4,every(2,15,5),{...sash,h:1.6}]],R:[[-12.6,every(3,14,3),slit]]})
    // Outer front with the French Spur to the north-east, and the counterscarp beyond the ditch.
    rampart([[69.4,24.6,-18,-6],[80.4,20,-19,-6],[89,8.4,-20,-6.4],[88.4,4.4,-20,-6.6],[84,-1.6,-20,-6.8],[74,-9,-16,-1.6],[64.4,-3.4,-10,-1]].reverse(),{thick:3,batter:1.4})
    rampart([[64.6,59,-17,-3.6],[63.6,72,-17,-3.6],[60.6,99,-16,-3.8],[42,91.6,-18,-5.4],[21,84,-18,-6.6]],{thick:3,batter:1.2})
    for(const [x,z,t] of [[59,82,95],[58.4,89,95],[82,14,60],[84,6,70],[76,19.4,150]])gun(x,z,t,ground(x,z)+.1)
    rampart([[72.6,99,-16,-10],[75.6,74.4,-16,-10.4],[80,31.6,-16,-9.8],[92,20,-19,-11.4],[104,9.6,-22,-14]].reverse(),{thick:.9,batter:.3})
    // The bridge and the gate in the outer wall.
    k.solid([[62,71],[76,71.6],[75.8,75.4],[61.8,75]],-17,-9.6,{top:['#a39a8c',PAVING]});for(const z of [71.2,75.2])k.solid(rect(frame(69.4,z,92),12,.5),-10,-8.5)
    k.solid([[59.6,69.6],[64,70],[63.4,76.6],[59,76.2]],-10,-3,{top:['#8d9068',PLASTER],openings:[[[63.8,73.2],-9.55,'round',2.9,4,1.2,'door'],[[59.2,73],-9.55,'round',2.9,4,1.2,'dark']]});{const f=face([63.4,76.6],[64,70]);loose(TRIM,PLAIN,()=>{arch(f,3.3,-9.5,-7,1.5,.4,.2,10);ledge(f,.2,6.4,-4.4,.4,.3);block(f,2.7,3.9,-5.4,-4.4,.25)})}
    // Guardroom Square.
    k.solid([[47.4,63.6],[58,65.4],[57.4,58],[48.4,56.8]],-10,-4.8,{top:['#8d9296',SLATE],openings:rows(face([47.4,63.6],[58,65.4]),[[-8.8,[2,5,8],sash]])});house(41.6,81,108.6,18,7,-11,-5.4,-3.4,{hip:2,L:[[-8.6,every(2,16,5),sash]]});house(54.6,84,7,12,6,-11,-5.6,-3,{hip:1.6,L:[[-8.6,every(2,10,3),sash]]})
  })

  /* ---- Forework ---- */
  u({ink:GREY,kind:ASHLAR,...story(['Forework','Vorwerk'],['The show front of James IV, finished about 1506: a gate between round towers that once were twice as high, with conical roofs. The central arch was for the king, the narrow ones beside it for everybody else.','Die Schauseite Jakobs IV., um 1506 vollendet: ein Tor zwischen Rundtürmen, die einst doppelt so hoch waren und spitze Dächer trugen. Der mittlere Bogen war für den König, die schmalen daneben für alle anderen.'])},()=>{
    const wall=(a,b,y0,y1)=>{const path=[a,b];rampart([[...a,y0,y1],[...b,y0,y1]],{thick:2.4,batter:.7,cope:false});k.parapet(path,y1,{closed:false,thick:.6,breast:.9,high:.85,merlon:1.6,gap:.85,out:.05});loose(TRIM,PLAIN,()=>k.band(path,0,k.lengthOf(path,false),-.1,.2,y1-.5,y1-.2,{closed:false}))}
    wall([45.6,17.4],[38.6,19.6],-10,2.6);wall([25.4,25.2],[-6.6,34.6],-9,3.2)
    // Gatehouse: two drums before a block with three arches.
    const F=face([29.6,25.6],[37.6,21.6])
    k.solid([[24.4,25.6],[22.4,20.6],[36,14.6],[39.4,20]],-6,3.6,{top:['#a59d8e',PAVING],openings:[...rows(F,[[-4.4,[4.45],{n:1,w:2.6,h:4.4,kind:'round',back:'door',deep:1.6,over:true,sill:false}],[-4.4,[1.9,7],{n:1,w:.9,h:2.3,kind:'round',back:'dark',deep:1.2,over:true,sill:false}]]),...rows(face([36,14.6],[22.4,20.6]),[[-2.6,[7.4],{n:1,w:2.6,h:3.6,kind:'round',back:'dark',deep:1.6,over:true,sill:false}]])]})
    battle([[24.4,25.6],[22.4,20.6],[36,14.6],[39.4,20]],3.6,{breast:.7})
    for(const [x,z] of [[27.6,28.2],[39,22.8]]){const r=arc(x,z,3.1,0,360,30);k.solid(r,-9,4,{out:.5,top:['#a59d8e',PAVING],openings:[100,160,220].flatMap(b=>[[b,-1.6,'slit',.24,1.3,.8],[b,-4.4,'round',.5,.5,.8]])});loose(TRIM,PLAIN,()=>{for(const y of [-3.2,2.8])k.band(r,0,k.lengthOf(r),-.05,.16,y,y+.3)});battle(r,4,{breast:.8,high:.8,merlon:1.3,gap:.75,out:.1})}
  })
  u(story(['Elphinstone Tower and Three Gun Battery','Elphinstone-Turm und Dreikanonenbatterie'],['The eastern tower of the forework was cut down in 1689 to make a place for three guns. The house beside it was that of the fort major.','Der östliche Turm des Vorwerks wurde 1689 abgetragen, um Platz für drei Kanonen zu schaffen. Das Haus daneben gehörte dem Platzmajor.']),()=>{
    house(38.8,10.4,61,13.4,8,-10,3.4,6.6,{crow:'ES',L:[[-1.6,every(2,11.4,4),sash],[1,every(2,11.4,4),sash]],R:[[-1,[3,10],small],[1.2,[3,6.6,10],small]]});house(53,2.6,61,15.6,9.6,-12,3.2,6.6,{crow:'ES',L:[[-2,every(2,13.6,5),sash],[1,every(2,13.6,5),sash]],R:[[-5,[4,11],small],[-1.4,[3,8,12.6],sash],[1.2,[3,8,12.6],small]],E:[[-2,[3,6.6],sash],[1,[3,6.6],sash]]})
    stack(45.8,6.6,151,2.6,2,7.6);stack(33.4,13.2,151,2,2,7.4);stack(59.4,-1,151,2.4,2,7.6)
  })

  /* ---- Palace of James V ---- */
  u({ink:GREY,kind:ASHLAR,...story(['Palace of James V','Palast Jakobs V.'],['Built about 1538 to 1542 for James V and Mary of Guise by masons who knew the Loire castles: one of the first Renaissance fronts in Britain. Statues of gods, planets and devils stand in the recesses, the king himself at the north-east corner. Lions are said to have been kept in the court.','Um 1538 bis 1542 für Jakob V. und Marie de Guise von Steinmetzen gebaut, die die Loire-Schlösser kannten: eine der ersten Renaissancefassaden Britanniens. In den Nischen stehen Götter, Planeten und Teufel, an der Nordostecke der König selbst. Im Hof sollen Löwen gehalten worden sein.'])},()=>{
    const NW=[-34,2.6],NE=[-1.4,-7],SE=[12,22.6],SW=[-26,36.6],outer=[NW,SW,SE,NE],court=[[-24,12],[-19.6,24],[-6,19.4],[-10.4,7.4]]
    const E=face(SE,NE),S=face(SW,SE),N=face(NE,NW),W=face(NW,SW),great={n:1,w:1.7,h:3.4,kind:'rect',back:'pane',deep:.5,over:false,frame:[TRIM,.26],bars:[2,2,TRIM]}
    /** A front with great windows between recessed bays, each with a statue on a shaft, under a cornice with cherubs. */
    const plan=(f,n,edge=2.4)=>{const e=(f.long-2*edge)/(2*n-1);return {win:Array.from({length:n},(_,i)=>edge+e*2*i),bay:Array.from({length:n-1},(_,i)=>edge+e*(2*i+1))}}
    const pE=plan(E,5,3.4),pS=plan(S,6,3.4),pN=plan(N,5,3.6),attic={...small,w:.9,h:1.1}
    const front=(f,q,low)=>[[5.2,q.win,great],[5.1,q.bay,{n:1,w:2,h:5.4,kind:'round',back:'stone',deep:.55,over:false,sill:false}],[1,q.win.filter((_,i)=>i%2===0),{...small,frame:[TRIM,.14]}],...low?[[-2.6,q.win,small]]:[]]
    k.solid(outer,-9,12.4,{holes:[court],top:['#8b8c88',PAVING],openings:[...rows(E,front(E,pE)),...rows(S,front(S,pS,true)),...rows(N,front(N,pN)),...rows(W,[[10.2,[1.2],small],[8.2,[7.2],sash],[7.8,[15.4],{...small,w:1.2,h:1.9,kind:'round',back:'stone',deep:.3}],[10.8,[19.6],small],[9.4,[25],sash],[9.7,[29.8],{...sash,w:1.3,h:1.7}],[1.6,[25.6],{...sash,h:3.2}],[2.2,[29.4],{...sash,w:1.8,h:3.2}]])],yard:rows(face(court[0],court[1]),[[5,[3,6.4,9.8],sash]])})
    for(const [f,q] of [[E,pE],[S,pS],[N,pN]]){
      loose(TRIM,PLAIN,()=>{ledge(f,0,f.long,3.9,.35,.24);ledge(f,0,f.long,11.2,.45,.34);block(f,0,f.long,-.4,-.1,.14);for(let c=.8;c<f.long;c+=1.5)block(f,c-.14,c+.14,10.8,11.2,.26,-.1,.08)
        for(const c of q.win){const g=v=>{const [x,z]=f.at(c+v,.1);return [x,0,z]},t=(v,y)=>{const a=g(v);a[1]=y;return a};k.beam(t(-1.15,8.95),t(0,9.8),.2,.2);k.beam(t(0,9.8),t(1.15,8.95),.2,.2);ledge(f,c-1.1,c+1.1,8.75,.2,.14)}
        for(const c of q.bay){arch(f,c,5.1,9.5,1.02,.22,.14,10);const [x,z]=f.at(c,.12);k.column(x,z,.2,3.6,6.4,{n:9});k.cone(x,z,.25,.42,6.3,6.7,9)}})
      for(const c of q.bay){const [x,z]=f.at(c,.12);m.figure(x,6.7,z,1.9,{ink:TRIM,turn:f.turn-90});const [a,b]=f.at(c,.1);k.beam([a,12.6,b],[a,13.2,b],.3);m.figure(a,13.9,b,1.2,{ink:TRIM,turn:f.turn-90})}
      // Iron grilles before the great windows.
      loose('#3a3b3c',IRON,()=>{for(const c of q.win){for(let i=0;i<=5;i++){const [x,z]=f.at(c-.8+i*.32,.12);k.beam([x,5.2,z],[x,8.6,z],.045)}for(const y of [5.9,6.8,7.7]){const a=f.at(c-.85,.12),b=f.at(c+.85,.12);k.beam([a[0],y,a[1]],[b[0],y,b[1]],.045)}}})
    }
    battle([SW,SE,NE,NW],12.3,{closed:false,breast:.65,high:.8,merlon:1.5,gap:.8,thick:.4,cope:TRIM})
    // The western wall was never finished with a front: it ends in a long gable, cut off flat, with a stone point at each end.
    {const c=W.long/2,q=[[0,12.3],[W.long,12.3],[W.long,12.9],[28.6,13.2],[22.8,17.6],[7.8,17.2],[3.4,13],[0,12.9]];u({kind:RUBBLE},()=>k.plate(W.frame(c,-.4),q.map(([a,b])=>[a-c,b]),[],.8));loose(TRIM,PLAIN,()=>{for(const [a,b] of [[7.8,17.1],[22.8,17.5]]){const [x,z]=W.at(a,-.4);k.cone(x,z,.34,.2,b,b+.7,6);k.cone(x,z,.3,.04,b+.7,b+1.9,6)}})}
    // Four slate roofs around the court.
    u({ink:ROOF,kind:SLATE},()=>{const f=(a,b,w,h)=>{const g=face(a,b);k.roof(frame(...g.at(g.long/2,0),g.turn),g.long,w,12.3,h,{over:0,hip:3})};f([-30.4,6.6],[-4,-1.6],8.6,3.6);f([-4.6,-2],[6.2,24],8.6,3.8);f([8,19],[-22.6,30.4],8.4,3.6);f([-29.2,5.6],[-21.6,30.6],7.2,3.2)})
    for(const [x,z,t] of [[-12.6,3,160],[-24,5,160],[1.6,9,70],[4.8,17.4,70],[-5,24,160],[-17,28.4,160],[-27.4,15,70]])stack(x,z,t,2.6,12,18)
    // Prince's Tower, older than the palace, at the end of the forework.
    const T=[[-16,30.4],[-15.4,39.2],[-6.4,37.6],[-7.6,29.6]];k.solid(T,-10,12.6,{out:.4,top:['#8b8c88',PAVING],openings:[...rows(face(T[1],T[2]),[[-3,[4.6],small],[1.4,[4.6],sash],[5.4,[4.6],sash],[9,[4.6],small]]),...rows(face(T[2],T[3]),[[5.4,[4],sash],[1.2,[4],small]])]});battle(T,12.6,{breast:.7})
    rampart([[-15.6,39,-13,1.4],[-25.4,39.6,-13,1.4],[-31,36,-14,1]].reverse(),{thick:1.2})
  })
  u(story(['Ladies’ Lookout','Ladies’ Lookout'],['A terrace above the western cliff with a view over the old royal garden, the King’s Knot.','Eine Terrasse über dem westlichen Felsabsturz mit Blick auf den alten königlichen Garten, den King’s Knot.']),()=>rampart([[-27.6,36.4,-14,.4],[-39,31.4,-16,.6],[-43.4,22,-14,.6],[-51.4,13.6,-14,.8],[-51,4,-12,1.6]],{thick:.8}))

  // The western cliff: upright columns of dolerite that reach up to the walls, in the middle almost to their top.
  loose('#6b6862',PLAIN,()=>{const edge=[[-27.6,36.4,-8.5],[-39,31.4,-8],[-43.4,22,-6.6],[-51.4,13.6,-5],[-51,4,.4],[-54.4,-6,1.6],[-60.6,-22,4],[-68.4,-38,3.6],[-76,-52,1],[-83.4,-64,-1],[-85,-79.4,-3]]
    for(let i=0;i<edge.length-1;i++){const [a,b]=[edge[i],edge[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/2),e=[(b[1]-a[1])/l,-(b[0]-a[0])/l],t=Math.atan2(b[0]-a[0],a[1]-b[1])*180/Math.PI
      for(let j=0;j<n;j++)for(const far of [0,1]){const s=(j+.5+(far?.4:0)+.3*chance(j,i,far))/n,o=far?3.4:1.5,x=a[0]+(b[0]-a[0])*s+e[0]*o,z=a[1]+(b[1]-a[1])*s+e[1]*o,y=a[2]+(b[2]-a[2])*s-(far?4.5:0)+(far?2.6:1.1)*chance(i,j,5+far),low=Math.min(ground(x+e[0]*2,z+e[1]*2),y-3)-2,w=1.7+.75*chance(j,i,far+7);crag(x,z,w,2.1,t+30*chance(i,j,far+9),low,y,{lean:.2,n:6,rows:3,tip:.42+.25*chance(j,i,far+3),shift:[-e[0]*1.3,-e[1]*1.3]})}}})

  /* ---- Great Hall ---- */
  u({ink:GOLD,kind:PLASTER,...story(['Great Hall','Großer Saal'],['The largest medieval hall in Scotland, finished about 1503 for James IV. Since the restoration of 1999 its walls wear lime plaster in “king’s gold” again and shine far over the plain. At the baptism of Prince Henry in 1594 a ship with real guns brought in the fish.','Der größte mittelalterliche Saal Schottlands, um 1503 für Jakob IV. vollendet. Seit der Restaurierung von 1999 tragen seine Mauern wieder Kalkputz in „Königsgold“ und leuchten weit über die Ebene. Bei der Taufe des Prinzen Henry 1594 fuhr ein Schiff mit echten Kanonen den Fisch herein.'])},()=>{
    const pair={n:2,w:.75,h:2.7,gap:.22,kind:'round',back:'glass',deep:.5,over:true},T='#cbb88c',f=frame(4.6,-26.9,162),l=43,w=14.2,r=rect(f,l,w),L=face(r[1],r[0]),R=face(r[3],r[2]),S=face(r[2],r[1]),N=face(r[0],r[3]),high=[[8.6,[8.4,15,21.4,27.8,34.6].map(c=>43-c),pair]],low={...small,w:.7,h:1}
    k.solid(r,-9,13,{openings:[...rows(L,[...high,[-3.6,[10,17,24,31],{...door,kind:'round',w:1.1}],[.6,[12,20,28,36],low]]),...rows(R,[...high,[3.4,[14,20.6,30],low],[2.3,[6],{...door,kind:'round',w:1.5,h:2.8}]]),...rows(S,[[9,[4.6,9.6],pair],[-.6,[4.4,9.8],low]]),...rows(N,[[9,[4.6,9.6],pair]])]})
    // The great bays that light the high table, one on each long side near the south end.
    for(const [g,c] of [[L,5.6],[R,37.4]]){const b=[g.at(c-3.1),g.at(c-2,2),g.at(c+2,2),g.at(c+3.1)],q=face(b[1],b[2]),tallest={n:2,w:.8,h:3.4,gap:.24,kind:'round',back:'glass',deep:.4,over:true};k.solid([b[0],b[1],b[2],b[3]],-9,13.2,{openings:rows(q,[[3.4,[2],tallest],[8.4,[2],tallest]])});battle(b,13,{closed:false,breast:.7,ink:T});for(const [a,e] of [[b[0],b[1]],[b[2],b[3]]]){const s=face(a,e);loose('#4a5156',PLAIN,()=>{for(const y of [3.6,8.6])block(s,s.long/2-.4,s.long/2+.4,y,y+3,.04)})}}
    // Stair turrets with cones of stone.
    for(const [g,c,h] of [[L,30.4,17],[L,41,16.4],[R,3.2,15.8],[R,24,15.8]]){const [x,z]=g.at(c,.5),a=arc(x,z,1.9,0,360,16);k.solid(a,-9,h-2.2,{openings:[2,6,10].map(y=>[g.turn-90,y,'slit',.24,1,.4])});u({ink:'#8c8272',kind:PAVING},()=>k.cone(x,z,2.15,.1,h-2.3,h+1.4,16));m.finial(x,h+1.3,z,.8)}
    for(const g of [L,R])k.parapet([g.at(g.long),g.at(0)],12.8,{closed:false,out:.25,thick:.42,breast:.75,high:.8,merlon:1.5,gap:.8,loops:false});for(const g of [L,R])k.corbels([g.at(g.long),g.at(0)],12.1,{closed:false,out:.24,every:.9,high:.6,wide:.28})
    u({ink:'#6d6a63',kind:SLATE},()=>k.roof(f,l-1,w-2.2,13,6.4,{over:0}));for(const g of [S,N]){m.steps(g,13,19.8,{n:9,out:.02,ink:T,half:7.1});const [x,z]=g.at(7.1,-.3);m.figure(x,20.2,z,2,{ink:'#d6b765',turn:g.turn-90})}
    for(const [g,c] of [[R,17],[R,27.4],[L,14.6],[L,22.6],[L,36.4]])u({ink:GOLD,kind:PLASTER},()=>{const [x,z]=g.at(c,-.8);k.solid(rect(frame(x,z,162),2,1.3),12,18.6);loose(T,PLAIN,()=>k.solid(rect(frame(x,z,162),2.3,1.6),18.4,18.8))})
    // The bridge from the hall to the palace.
    k.solid([[-2.8,-8],[1.8,-9],[2.6,-5.4],[-2,-4.4]],3.4,12.4,{});u({ink:ROOF,kind:SLATE},()=>k.roof(frame(0,-6.7,162),4,4.4,12.4,2,{over:.1}))
  })

  /* ---- Chapel Royal ---- */
  u({ink:'#b9ae99',...story(['Chapel Royal','Königliche Kapelle'],['James VI had it built in 1594 within a few months, for the baptism of his son Henry. Its door is a small Roman triumphal arch between pairs of round-headed windows.','Jakob VI. ließ sie 1594 in wenigen Monaten für die Taufe seines Sohnes Henry errichten. Die Tür ist ein kleiner römischer Triumphbogen zwischen Paaren rundbogiger Fenster.'])},()=>{
    const pair={n:2,w:.95,h:3,gap:.26,kind:'round',back:'glass',deep:.4,over:'high',bars:[2,4,TRIM]},h=house(-29.2,-46.2,79.4,34.8,11.4,-3,10,15.8,{crow:'ES',over:.35,R:[[5.2,[4.2,9,13.4,21.6,26,30.8],pair],[2.4,[17.5],{n:1,w:1.7,h:3.4,kind:'round',back:'door',deep:.5,over:true,sill:false}]],L:[[5.4,[6,14,22,30],{...sash,h:2}]],E:[[5.4,[5.7],pair]]})
    loose(TRIM,PLAIN,()=>{const f=h.R;for(const c of [14.9,15.8,19.2,20.1]){const [x,z]=f.at(c,.42);k.column(x,z,.24,2.2,6.8,{n:10})}block(f,14.3,20.7,6.8,7.7,.8);block(f,14.2,20.8,1.6,2.3,.8);block(f,16,19,7.7,9.6,.5);const q=(v,y)=>{const [x,z]=f.at(17.5+v,.5);return [x,y,z]};k.beam(q(-1.8,9.6),q(0,10.6),.3,.3);k.beam(q(0,10.6),q(1.8,9.6),.3,.3);ledge(f,0,34.8,9.6,.35,.25)})
    for(let i=0;i<3;i++){const f=h.R;k.solid([f.at(14-i*.3,.6+i*.45),f.at(21+i*.3,.6+i*.45),f.at(21+i*.3,-.1),f.at(14-i*.3,-.1)],.4,2.35-i*.22,{top:['#b8ab97',PAVING]})}
  })

  /* ---- King's Old Building ---- */
  u(story(['King’s Old Building','King’s Old Building'],['The lodging of James IV, begun about 1496. After a fire in 1855 the north end was rebuilt with turrets by Robert Billings. Today the museum of the Argyll and Sutherland Highlanders.','Die Wohnung Jakobs IV., um 1496 begonnen. Nach einem Brand 1855 baute Robert Billings das Nordende mit Türmchen neu. Heute Museum der Argyll and Sutherland Highlanders.']),()=>{
    const h=house(-49.6,-21.4,154.6,32,11.2,-14,15,19.6,{L:[[4.4,[2.6,6.6,11,20,24.6,29],sash],[8,[2.6,6.6,11,15.4,20,24.6,29],sash],[11.6,[2.6,6.6,11,15.4,20,24.6,29],sash]],R:[[6.7,[1.2,3.2,6.8,11.3,16.6,21.7],small],[10,[2.4,6.8,16.7,21.7,29.3],sash],[10.3,[4.3],small],[10,[12.9],{...sash,n:2,gap:.2,w:.9}],[13,[17,21.8],{...sash,h:1.6}],[13,[12.9],{...sash,n:2,gap:.2,w:.9,h:1.6}]],E:[[8,[3,8],sash],[11.6,[3,8],sash]]})
    for(const c of [3.2,8,12.7,17.4,22.3]){const [x,z]=h.R.at(c,-.45);m.dormer(x,z,h.R.turn+90,15,{w:1.5,h:1.5,deep:2.6,ink:STONE,kind:PLAIN})}
    // Stair tower on the court side, with its door up an outer stair.
    {const [x,z]=h.L.at(15.4,1.6),r=arc(x,z,2.6,22.5,382.5,8);k.solid(r,-2,17,{openings:[[65,7.4,'round',1.1,2.3,.4,'door'],[65,11.6,'rect',.6,1,.3,'glass'],[65,14.4,'rect',.6,1,.3,'glass']]});loose(TRIM,PLAIN,()=>k.band(r,0,k.lengthOf(r),-.05,.16,16.6,16.95));m.spire(x,z,2.6,17,21.6,{n:8,turn:22.5});k.stairs([-37.4,-22,3],[-41.4,-24.4,7.4],1.8,{solidTo:1})}
    house(-56,-43.4,61,19,11,-10,15.6,21,{L:[[5.6,every(3,16,5),sash],[9.4,every(3,16,5),sash],[13,[4,9.5,15],small]],R:[[8,[3,7],sash],[12,[3,7],sash]],E:[[4.6,[3,8],sash],[8.4,[3,8],{...sash,n:2,gap:.2}],[12.4,[5.5],sash]],S:[[7.4,[1.4],slit],[11,[1.4],slit]]})
    for(const [x,z,r,y] of [[-49.8,-53,1.3,14],[-44.8,-43.6,1.3,14]])m.turret(x,z,r,[y-4,y-2,y+2.6,y+6.6],{n:12,crenel:false,openings:[[60,y,'slit',.24,.9,.3]]})
    k.solid(arc(-59,-42.6,3.2,0,360,20),0,20.6,{openings:[[150,16,'rect',.8,1.4,.3,'glass'],[330,16,'rect',.8,1.4,.3,'glass']]});m.crown(-59,-42.6,3.2,20.8,{out:.45,drop:1})
    {const q=rect(frame(-65.9,-42.8,61),3.2,3.2);k.solid(q,11.4,19.8);battle(q,19.8,{breast:.5,high:.7,merlon:.9,gap:.5,thick:.35,cope:TRIM})}
    house(-43.4,-.4,96,14.4,9.4,-10,8.6,12.6,{hip:3.4,L:[[4.4,every(2,12.4,4),sash]],R:[[2.4,every(2,12.4,4),sash],[6,every(2,12.4,4),sash]],S:[[5,[3,6.4],sash]]})
    stack(-55.4,-31.6,64,3.4,16,22.6);stack(-49.4,-19.6,64,4,16,21.8);stack(-43.4,-8,64,3.4,14,20.4);stack(-47,-47.6,151,2.6,16,22.6);stack(-63.7,-39.7,151,3,16,23);stack(-49,.8,6,2.6,9,15);stack(-36.8,-1.2,6,2.4,9,15.4)
  })

  /* ---- Kitchens, Grand Battery, North Gate ---- */
  u(story(['Great Kitchens and Grand Battery','Große Küchen und Große Batterie'],['The vaulted kitchens of the Great Hall were filled with earth in 1689 to carry guns, and dug out again in 1921. The battery looks to the bridge where William Wallace won in 1297.','Die gewölbten Küchen des Großen Saals wurden 1689 mit Erde gefüllt, um Kanonen zu tragen, und 1921 wieder ausgegraben. Die Batterie blickt auf die Brücke, an der William Wallace 1297 siegte.']),()=>{
    k.solid([[11.6,-51.4],[25.2,-47.4],[20.6,-37.8],[10.8,-41.6]],-10,6.2,{top:['#7e8a50',PLASTER],openings:[...rows(face([20.6,-37.8],[25.2,-47.4]),[[-5.6,[5.4],{...door,kind:'round'}],[-1.4,[3,8],small]]),...rows(face([10.8,-41.6],[20.6,-37.8]),[[-4.6,[3,7.6],small]])]});battle([[11.6,-51.4],[25.2,-47.4],[20.6,-37.8],[10.8,-41.6]],6.2,{breast:.3,high:.4,merlon:2.6})
    house(28.6,-36.6,41,9.4,6.6,-9,3.4,5.8,{L:[[-4,[2,4.6,7.2],sash]],R:[[-3,[2,4.6,7.2],sash]]})
    rampart([[-13,-60,-9,2.6],[-2,-57,-10,3],[12,-54,-14,3.4],[21,-58.4,-14,2.6],[25,-55.6,-14,.6],[33,-46.4,-14,.6],[44,-32,-16,.8],[54,-19.6,-16,1],[61.4,-9.6,-15,1.2],[64.4,-4,-14,1.2]],{thick:2.2,batter:1.2});for(let i=0;i<7;i++){const t=i/6;gun(30.4+t*24,-46+t*31.4,52,ground(30+t*24,-45+t*31)+.15)}
    // The North Gate, once with the mint above it.
    k.solid([[-3.4,-63],[4,-60.6],[2,-54.4],[-5.6,-56.8]],-13,2.6,{top:['#8b8c88',PAVING],openings:[[[.4,-62],-9.6,'round',2.6,3.6,1.4,'dark'],[[-1.8,-55.6],-7.4,'round',2.4,3,1.4,'dark']]});house(4,-68,37,7.4,6,-12,-7.6,-5.2,{crow:'ES',R:[[-10.4,[2,5],small]]})
  })
  u(story(['Douglas Gardens','Douglas-Garten'],['Here, or in the rooms nearby, James II stabbed the Earl of Douglas in 1452 and had his body thrown out of the window. The upper powder magazine stands at its end.','Hier oder in den Räumen daneben erstach Jakob II. 1452 den Grafen von Douglas und ließ die Leiche aus dem Fenster werfen. Am Ende steht das obere Pulvermagazin.']),()=>{
    rampart([[-51,4,-14,2],[-54.4,-6,-16,2.4],[-60.6,-22,-16,5],[-68.4,-38,-16,6],[-76,-52,-16,6.6],[-83.4,-64,-14,8],[-85,-79.4,-14,8.4],[-80,-81.4,-9,8.6],[-60,-74.4,-8,6.4],[-40,-70,-8,5],[-22,-66,-9,3],[-13,-60,-9,2.6]],{thick:1.6,batter:1.2});house(-78.6,-67,9,14.6,6.4,2,6.6,8.8,{crow:'',E:[[4,[3.2],slit]]})
  })
  u(story(['Nether Bailey','Nether Bailey'],['The lower ward to the north. Four powder magazines of the early 19th century stand behind blast walls.','Der untere Hof im Norden. Vier Pulvermagazine des frühen 19. Jahrhunderts stehen hinter Schutzmauern.']),()=>{
    rampart([[-85.6,-82,-14,-1],[-86.4,-91,-15,-3.6],[-97,-107,-18,-8],[-105,-114,-22,-10.6],[-106.6,-118,-24,-11],[-106.4,-147,-26,-10.4],[-103.6,-163,-26,-9.6],[-95,-165.4,-20,-7],[-76,-163,-20,-6],[-60,-162,-20,-6],[-48,-152,-18,-5.6],[-35.6,-139,-16,-5.8],[-22,-122,-18,-7.4],[-5.6,-102.4,-22,-10.6],[1.4,-102.6,-24,-10.8],[7,-94.6,-24,-10.6],[7,-79,-22,-10.8],[13,-73,-22,-9.6],[24.6,-56.4,-20,-1.4]],{thick:1.2})
    for(const [x,z,l] of [[-45,-100.4,50],[-78.6,-119.4,7.6],[-95.6,-126,13.6]]){house(x,z,117.4,l,6,-16,-10,-7.2,{crow:'',L:[[-13,every(2.6,l-2.6,Math.max(1,Math.round(l/8))),small]]});const f=frame(x,z,117.4);for(const s of [-1,1])k.solid(rect(frame(...at(f,0,s*6),117.4),l+8,.7),-17,-11.6)}
  })
  })
  // The statue of Robert the Bruce on the esplanade, trees in the gardens, visitors.
  k.solid(rect(frame(103,58,20),2.4,2.4),-15,-9.6,{top:['#a39a8c',PLAIN]});m.figure(103,-9.6,58,3.2,{ink:'#8d8878',turn:140});flag(-8,33.6,13,6,true)
  for(const [x,z,h] of [[-71,-69,12],[-65,-68,11],[-49,-64,11],[-42,-63,9],[-34,-62,18],[-26,-63,17],[-20,-61,16],[-68,-56,8]])p.tree(x,z,{h,kind:'crown'});p.tree(-9,60,{h:20,kind:'crown'})
  for(let i=0;i<60;i++){const [x,z,a,b]=[[-23,-24,14,14],[25,0,12,12],[110,70,24,40],[4,52,10,10],[44,38,6,5],[40,-22,8,8]][i%6];p.person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'][i%6]})}
}

export const castle=surveyed({
  id:'stirling',name:['Stirling Castle','Stirling Castle'],place:['Scotland','Schottland'],spot:[-3.9478,56.1238],zero:100,survey:150,reach:150,office:'sco',seed:9,woods:[160,.1],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-108,-166],[-94,-168],[-58,-165],[-34,-141],[-4,-105],[8,-97],[10,-80],[27,-57],[67,-6],[92,-2],[106,8],[80,40],[76,100],[58,102],[16,100],[2,86],[-10,62],[-20,42],[-34,38],[-54,14],[-64,-22],[-88,-62],[-88,-92],[-109,-116]],"ledges":[[[-106,-163],[-95,-165],[-60,-162],[-35.6,-139],[-5.6,-102.4],[1.4,-102.6],[7,-94.6],[7,-79],[24.6,-56.4],[44,-32],[64.4,-4],[74,-9],[84,-1.6],[89,8.4],[80.4,20],[69.4,24.6],[64.6,59],[63.6,72],[60.6,99],[42,91.6],[21,84],[16,97],[4,86],[-10,70],[-16,39],[-31,36],[-39,31.4],[-43.4,22],[-51.4,13.6],[-54.4,-6],[-68.4,-38],[-83.4,-64],[-86.4,-91],[-105,-114]],[[-85,-79],[-60,-74],[-40,-70],[-13,-60],[12,-54],[21,-58],[25,-55],[44,-32],[64,-4],[45,17],[38,19],[25,25],[-7,34],[-26,37],[-34,5],[-54,-6],[-68,-38],[-83,-64]],[[64.6,59],[69.4,24.6],[80.4,20],[89,8.4],[104,9.6],[80,31.6],[75.6,74.4],[72.6,99],[60.6,99],[63.6,72]]],"paving":[[[-46,-34],[-12,-42],[-6,-13],[-1,-7],[-34,2]],[[2,-4],[18,-8],[24,-30],[44,-28],[60,-8],[34,12],[12,20]],[[42,58],[62,60],[62,76],[60,96],[34,84]],[[64,71],[76,71],[80,34],[106,10],[170,20],[190,100],[90,130],[72,100],[76,76],[62,76]],[[34,22],[42,24],[50,46],[36,44]]],"lawns":[[[-12,50],[4,40],[24,42],[26,50],[10,72],[-6,70]]]},
  soil:{uGrass:'#5c7a38',uDry:'#7f8a50',uSoil:'#6f6757',uRock:'#6b665c',uTree:'#3f5631',uPath:'#969086'},
  look:{wall:['#b5ab99',ASHLAR],roof:['#5f656b',SLATE],trim:'#d1c5b0',eaves:.3,windows:{wide:1.05,high:1.8,every:3.4,story:3.4}},more,
  level:[[[[65,60],[69.8,25.6],[81,20.8],[89.6,9.6],[103,10.6],[79.4,31.6],[75,74],[72,98],[61.2,98.4],[64.2,72]],-15.6]],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The favourite seat of the Stewart kings, on a crag above the crossing of the Forth.','Der Lieblingssitz der Stuart-Könige, auf einem Felsen über dem Übergang am Forth.']]],
  home:[[4,2,-6],122,22,240],cover:[[2,3,2],128,15,150],mini:{view:[[-10,0,-15],140,30,330],foot:-22},
  sights:[
    [['Palace front','Palastfassade'],[4,6,16],112,9,58],[['Great Hall','Großer Saal'],[6,5,-26],72,14,82],[['Inner Close','Innerer Hof'],[-22,5,-22],195,38,72],[['Gate of the forework','Tor des Vorwerks'],[33,0,22],155,10,52],
    [['Outer defences','Äußere Verteidigung'],[56,-6,60],112,16,110],[['Chapel Royal','Königliche Kapelle'],[-28,6,-42],170,16,46],[['Western cliff','Westlicher Felsen'],[-45,0,-10],255,8,170],[['From above','Von oben'],[0,0,-20],180,66,330]
  ],
  story:[
    ['Who held Stirling held Scotland: here the road to the Highlands crosses the Forth. In the wars of independence the castle changed hands again and again. Wallace won at the bridge below in 1297, Bruce at Bannockburn in 1314, when an English army marched to relieve the castle.','Wer Stirling hielt, hielt Schottland: Hier überquert der Weg ins Hochland den Forth. In den Unabhängigkeitskriegen wechselte die Burg immer wieder den Besitzer. Wallace siegte 1297 an der Brücke unterhalb, Bruce 1314 bei Bannockburn, als ein englisches Heer zum Entsatz der Burg heranzog.'],
    ['Under James IV, James V and James VI it became a residence. Mary Queen of Scots was crowned here in 1543, nine months old. The last siege, by Bonnie Prince Charlie in 1746, failed. The army left in 1964, and hall and palace have been restored since.','Unter Jakob IV., Jakob V. und Jakob VI. wurde sie zur Residenz. Maria Stuart wurde hier 1543 gekrönt, neun Monate alt. Die letzte Belagerung, durch Bonnie Prince Charlie 1746, scheiterte. 1964 zog die Armee aus, seitdem wurden Saal und Palast restauriert.']
  ],
  about:['Outlines, walls and roofs are drawn by hand on a laser scan with a height every half metre. The western side with its cliff follows a photograph; windows and ornament of the other sides are estimated from descriptions and still need comparing with photographs. The statues of the palace are simple figures, not portraits of each one. The rock and the ground come from the same scan. The houses of the town are simple bodies with windows added by rule.','Umrisse, Mauern und Dächer sind von Hand auf einem Laserscan mit einer Höhe je halbem Meter gezeichnet. Die Westseite mit ihrem Felsabsturz folgt einer Fotografie; Fenster und Schmuck der anderen Seiten sind nach Beschreibungen geschätzt und noch mit Fotografien zu vergleichen. Die Statuen des Palasts sind einfache Figuren, keine Abbilder jeder einzelnen. Felsen und Gelände stammen aus demselben Scan. Die Häuser der Stadt sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Historic Environment Scotland, SM90291','https://portal.historicenvironment.scot/designation/SM90291']]
})
