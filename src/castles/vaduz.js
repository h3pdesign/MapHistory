import {inValley} from './valley.js'
import town from './towns/vaduz.js'
import {builder} from './upper.js'
import {pave} from './survey.js'
import {ASHLAR,DARK,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'

// Vaduz Castle. Outlines and heights of walls and roofs after the surface model of swisstopo (half a metre), fronts by hand after photographs.
// Level 0 lies at 570 m above the sea; the upper court at 11, the lower court in the west at 4.
const STONE='#a0988a',KEEP='#a69e90',WHITE='#ece6d9',TILE='#6b574c',BOARD='#6d5844',DIM='#4b3d31'
const KEEPRING=[[6.6,2.6],[8.6,17.2],[19.8,15.4],[18.7,1.3]],S=[14.2,26.2],N=[9.8,-23.7]
function more(k,ground,p,data){
  const T=builder(k,ground,{stone:STONE,roof:TILE,white:WHITE,trim:'#c9bfad'}),{m,R,B,u,item,P,wall,row,house,cross,chevron,stack,annulus,flags,pane,loose,block,side,F,spot,arc,sides,low}=T,rock={ink:STONE,kind:RUBBLE}
  const hole=(f,u,y,w,h,back='dark',deep=.6)=>[[f.at(u),y,'rect',w,h,deep,back]]
  data.around.trees=data.around.trees.filter(([x,z])=>!(Math.hypot(x-S[0],z-S[1])<13.5||Math.hypot(x-N[0],z-N[1])<16.5||within([[-29,-27],[-29,27],[-8,36],[6,30],[21,18],[17,-12],[0,-28]],x,z)))

  item(['Keep','Bergfried'],['The oldest part, begun in the first half of the 13th century. It rises some 27 metres above the court on the side of the mountain, where an attack was easiest.','Der älteste Teil, begonnen in der ersten Hälfte des 13. Jahrhunderts. Er überragt den Hof um etwa 27 Meter auf der Bergseite, wo ein Angriff am leichtesten war.'],()=>{
    const fs=sides(KEEPRING);fs.forEach((f,i)=>{
      const L=f.long,n=L>12?5:4,ops=Array.from({length:n},(_,j)=>hole(f,L*(j+.5)/n,36.5,1,1.55,'dark',.7)).flat();wall(f,38.15,i===3?[...ops,...hole(f,L*.3,28,.5,.9)]:i===2?[...ops,...hole(f,L*.55,22,.35,1.1)]:ops,{ink:KEEP,kind:RUBBLE})
      // Large stones that stand out a little, and the wooden leaves in the openings under the roof.
      let s=i*97+11;const roll=()=>(s=s*16807%2147483647)/2147483647;loose(['#b9ae99','#a3987f','#bfb5a2','#9a907d'][i],RUBBLE,()=>{for(let j=0;j<150;j++){const w=.45+roll()*.75,h=.35+roll()*.5,a=.3+roll()*(L-w-.6),y=10+roll()*25.6;if(y+h<36.3)block(f,a,a+w,y,y+h,.05+roll()*.1)}})
      loose(BOARD,WOOD,()=>{for(let j=0;j<n;j++){const c=L*(j+.5)/n;block(f,c-.5,c+.5,36.5,37.05,-.25,-.35)}});loose(ASHLAR_INK,ASHLAR,()=>{for(let y=9.5;y<37.6;y+=.92)for(const a of [0,L]){const w=(Math.round(y/.92)+i)%2?1.15:.7;block(f,a?L-w:0,a?L:w,y,y+.86,.05)}})
    })
    // The bay of a garderobe on the side of the road, and one towards the court.
    for(const [f,u,y] of [[fs[2],10.4,28.5],[fs[0],10.6,27]]){loose(STONE,ASHLAR,()=>{block(f,u-.75,u+.75,y+.5,y+2.1,1.05,0);block(f,u-.75,u-.4,y-.2,y+.5,.95,0,.3);block(f,u+.4,u+.75,y-.2,y+.5,.95,0,.3)});loose(TILE,SLATE,()=>{k.quad(spot(f,u-.95,1.25,y+2.05),spot(f,u+.95,1.25,y+2.05),spot(f,u+.95,0,y+2.7),spot(f,u-.95,0,y+2.7))})}
    R.slates(KEEPRING,38.3,[[13.35,9.2,45.6]],{over:.75});R.vane(13.35,45.5,9.2,2.6);const e=fs[2];R.dormer(e,6.6,41.6,[38.3,45.6,5.9],{w:.9,h:.6,deep:1.4,ink:TILE})
  })
  item(['South roundel','Südliches Rondell'],['One of two round towers for guns, built from 1523 to 1529 after the war of 1499 had shown how weak the old walls were. A walk of boards runs round it under the roof.','Einer von zwei runden Geschütztürmen, von 1523 bis 1529 gebaut, nachdem der Krieg von 1499 die Schwäche der alten Mauern gezeigt hatte. Unter dem Dach läuft ein Wehrgang aus Brettern herum.'],()=>{
    const [x,z]=S,low=arc(x,z,12,360,0,40),q=(b,w=1.4)=>side(x,z,12,b,w)
    u(rock,()=>k.solid(low,0,17.8,{out:.5,openings:[[95,13],[150,13.2],[195,13],[238,12.6],[262,8]].flatMap(([b,y])=>{const a=b/57.2958;return [[[x+Math.sin(a)*12,z-Math.cos(a)*12],y,'rect',1.35,.75,1,'dark']]})}))
    annulus([x,z,12,17.8],[x,z,10.2,20.1],{kind:RUBBLE});for(const b of [172,218,255]){const f=side(x,z,10.9,b,1.6);loose('#8d8472',RUBBLE,()=>block(f,.1,1.5,17.6,19.6,1.02,-.6));loose('#2b2622',PLAIN,()=>block(f,.35,1.25,18,19.3,1.05,.6))}
    // Upper storey with its windows and shutters; faces of ten degrees.
    const ring=[...arc(x,z,10.1,285,75,21),[19.8,15.4],[8.6,17.2],[3.9,19.4]],near=b=>{const j=Math.round((285-b-5)/10);return F(ring[j],ring[j+1])},ops=[]
    for(const [b,w,h] of [[250,1.15,1.35],[220,1.15,1.35],[190,1.15,1.35],[160,1.15,1.35],[110,1.1,1.35],[100,.65,.95],[80,.75,1.2]]){const f=near(b),y=h>1.3?21.9:22;ops.push(...pane(f,f.long/2,y,w,h,{bars:[2,2],kind:h>1.3?'segment':'rect',ink:'#d8d0c0',frame:.12}));if(b>150||b===110)for(const s of b===110?[-1,1]:[-1,1]){const g=side(x,z,10.12,b-s*6.3,.75);cross1(g,.375,y,h)}if(b===80){const g=side(x,z,10.12,86,.8);loose('#9c2f33',PLAIN,()=>block(g,0,.8,y,y+1.2,.1));loose(WHITE,PLAIN,()=>{k.beam(spot(g,.05,.12,y+.35),spot(g,.4,.12,y+.7),.18,.04);k.beam(spot(g,.4,.12,y+.7),spot(g,.75,.12,y+.35),.18,.04)})}}
    u({ink:'#aba290',kind:RUBBLE},()=>k.solid(ring,17,28.3,{openings:ops}))
    // The walk of boards on struts.
    const out=arc(x,z,11.4,290,70,44),fs=out.slice(1).map((b,i)=>F(out[i],b));fs.forEach((f,i)=>{const gap=i%6===3;loose(i%3?BOARD:'#7a634c',WOOD,()=>{block(f,0,f.long,25.5,gap?27.2:28.1,.05,-.05);if(gap)block(f,0,f.long,27.85,28.1,.05,-.05);const n=5;for(let j=0;j<n;j++)block(f,f.long*(j+.15)/n,f.long*(j+.85)/n,25.15+((i*3+j*5)%4)*.06,26.9,.09,.04)})});loose(DIM,WOOD,()=>{for(let i=0;i<fs.length;i++){const f=fs[i];k.quad(spot(f,0,-1.3,25.5),spot(f,f.long,-1.3,25.5),spot(f,f.long,0,25.5),spot(f,0,0,25.5));if(i%4===1)k.beam(spot(f,.5,-1.3,23.9),spot(f,.5,0,25.4),.2)}});loose('#2b2622',PLAIN,()=>fs.forEach((f,i)=>{if(i%6===3)block(f,.1,f.long-.1,27.2,27.85,-.4,-.45)}))
    // The loggia on its pier, with half-timbered cheeks and a gable.
    const f=side(x,z,10,130,2.8),L=2.8;u({ink:'#b0a590',kind:RUBBLE},()=>k.solid([f.at(0,2.1),f.at(L,2.1),f.at(L,-.5),f.at(0,-.5)],15.5,21.6))
    loose(BOARD,WOOD,()=>{block(f,-.1,L+.1,21.5,21.75,2.25,0);for(const [a,o] of [[.1,2.1],[L-.1,2.1],[L*.5,2.1],[.1,.1],[L-.1,.1]])k.beam(spot(f,a,o,21.7),spot(f,a,o,24.4),.2);for(const y of [22.15,22.5,22.8])k.beam(spot(f,0,2.12,y),spot(f,L,2.12,y),.12,.14);k.beam(spot(f,0,2.1,24.3),spot(f,L,2.1,24.3),.24,.2)})
    for(const a of [0,L]){const g=a?F(f.at(L,2.1),f.at(L,0)):F(f.at(0,0),f.at(0,2.1));loose(WHITE,PLAIN,()=>block(g,.1,2,21.7,24.3,.02,-.05));loose(BOARD,WOOD,()=>{for(const [c,d,e,h] of [[.1,21.8,2,21.8],[.1,23,2,23],[.1,24.2,2,24.2],[1,21.8,1,24.2],[.2,21.9,.95,22.9],[1.1,23.1,1.9,24.1]])k.beam(spot(g,c,.05,d),spot(g,e,.05,h),.15,.06)})}
    u({ink:TILE,kind:SLATE},()=>{const q=(a,o,y)=>spot(f,a,o,y);for(const [w,v] of [[-.45,L/2],[L+.45,L/2]]){const c=[q(w,2.6,24.1),q(w,-1,24.1),q(v,-1,25.9),q(v,2.6,25.9)];R.up(c);k.polygon(c.map(([a,y,b])=>[a,y-.1,b]).reverse())}});loose(DIM,WOOD,()=>k.polygon([[0,24.35],[L,24.35],[L/2,25.75]].map(([a,y])=>spot(f,a,2.15,y))))
    R.slates([...arc(x,z,11.4,290,70,24),[20.6,15.6],[8.4,17.6],[3.4,19.2]],28.4,[[14.3,28.3,34.4],[14.2,18.2,34.4]],{over:.45,own:[...Array.from({length:25},(_,i)=>i<3||i>21?1:0),1,1,1]});R.vane(14.3,34.3,28.3,2)
    k.beam([4.2,31.2,21],[14.3,34.65,21.2],.5,.35);stack(8.6,22.4,20,31,34.6,.8,.7,'#b5aa97')
  })
  item(['North roundel','Nördliches Rondell'],['The larger of the two round bastions, about 29 metres wide. A walk lies open to the sky behind a parapet with a roof of tiles, and a narrow court opens in the middle.','Das größere der beiden Rondelle, etwa 29 Meter breit. Hinter einer Brustwehr mit Ziegeldach läuft ein offener Umgang, in der Mitte öffnet sich ein enger Hof.'],()=>{
    const [x,z]=N,c=[10,-22.6],ports=[[20,12],[52,11.5],[84,6],[84,12.6],[112,8],[350,12],[325,11.5]].map(([b,y])=>{const a=b/57.2958;return [[x+Math.sin(a)*14.7,z-Math.cos(a)*14.7],y,'rect',1.2,.8,1,'dark']}),notch=[15,45,75,105,345,318].map(b=>{const a=b/57.2958;return [[x+Math.sin(a)*14.7,z-Math.cos(a)*14.7],17.7,'rect',1.5,1.45,1.4,'dark']})
    u({ink:'#9d9588',kind:RUBBLE},()=>k.solid(arc(x,z,14.7,360,0,44),-3,19.5,{out:.7,openings:[...ports,...notch]}))
    const tile={ink:TILE,kind:SLATE};const open=[15,45,75,105,318,345];open.forEach((b,i)=>{const from=b+3.1,to=(open[i+1]??375)-3.1,part={from,to,n:Math.max(2,Math.round((to-from)/7))};annulus([x,z,15.05,19.35],[x,z,12,20.6],{...tile,...part});annulus([x,z,12,20.6],[x,z,11.9,19.7],{ink:'#cfc7b8',kind:PLASTER,inside:true,...part});for(const [t,s] of [[from,1],[to,-1]]){const a=t/57.2958,q=(r,y)=>[x+Math.sin(a)*r,y,z-Math.cos(a)*r],w=[q(14.9,19.4),q(12,20.6),q(12,19.1),q(14.9,19.1)];u(rock,()=>k.polygon(s>0?w:w.reverse()))}});annulus([x,z,14.7,19.15],[x,z,11.9,19.7],{ink:'#8d8472',kind:RUBBLE,n:24});annulus([x,z,11.95,19.7],[...c,8.9,19.7],{ink:'#c3beb3',kind:PAVING});annulus([...c,8.9,19.7],[...c,8.9,20.3],{ink:'#cfc7b8',kind:PLASTER})
    annulus([...c,9.2,20.2],[...c,6.9,21.7],tile);annulus([...c,6.9,21.7],[...c,4.5,20.4],tile);annulus([...c,4.7,16.8],[...c,4.7,20.5],{ink:'#d8d1c2',kind:PLASTER,inside:true});k.using({ink:'#b8b2a6',kind:PAVING},()=>k.lid(arc(...c,4.8,0,360,30),17))
    
  })
  item(['Chapel wing','Osttrakt'],['The old great hall between keep and north roundel. It had two storeys in the 13th century; the chapel of Saint Anne was set up on its ground floor early in the 16th century.','Der alte Palas zwischen Bergfried und nördlichem Rondell. Im 13. Jahrhundert hatte er zwei Geschosse, Anfang des 16. Jahrhunderts wurde im Erdgeschoss die St.-Anna-Kapelle eingerichtet.'],()=>{
    house([[1.6,-8.6],[4.9,.2],[6.7,3],[18.7,1.6],[17.4,-4],[15.6,-8.8],[13.6,-13.6]],20.9,[[7.7,-11],[12.3,1.8],26],{own:[0,1,1,1,1,0,0],gables:{6:'steps'},ink:WHITE,skins:{3:[STONE,RUBBLE],4:[STONE,RUBBLE],5:[STONE,RUBBLE],6:[STONE,RUBBLE]},ops:{0:f=>[...row(f,[2,4.6,7.2],17.6,.9,1.3),...row(f,[2,7],13.6,.8,1.6,{kind:'round',bars:[2,4]}),...hole(f,4.6,11,1.3,2.4,'door')],3:f=>[...hole(f,2.2,17.8,.8,.9),...hole(f,4.2,17.9,.4,.7)],4:f=>[...hole(f,1.4,17.9,.8,.9),...hole(f,3.4,17.8,.4,.8),...hole(f,1.6,9.6,1.1,1.9,'door')],6:f=>pane(f,6.6,22.4,.6,.8)}})
    const g=F([18.2,-1],[15.9,-8]);loose(WHITE,PLAIN,()=>block(g,6.2,7,16.8,18.9,.9,0));loose(TILE,SLATE,()=>block(g,6,7.2,18.9,19.1,1.1,0));stack(9.8,-3.6,70,24.6,28.4);stack(12.6,-11.4,70,21,25.6,.7,.7)
    // Small slate-covered gaps in the roof towards the court.
    const e=F([2.2,-7],[5.2,1]);R.gaube(e,2,22.4,1.3,.9,[20.9,26,5.2],1);R.gaube(e,6,22.4,1.3,.9,[20.9,26,5.2],1)
  })
  item(['West wing','Westtrakt'],['Living rooms of the counts of Sulz, built between 1563 and 1585. The family of the prince lives in the castle today, so it is closed to visitors.','Wohnräume der Grafen von Sulz, zwischen 1563 und 1585 gebaut. Heute wohnt die Fürstenfamilie im Schloss, deshalb ist es nicht zu besichtigen.'],()=>{
    const ring=[[-13.2,-10.4],[-15.2,-1],[-15.4,9.6],[-5.2,11.6],[-4.6,0],[-2.8,-10]];house(ring,[21.6,21.6,21.6,22,22,22],[[-8,-10.2],[-10.6,10.6],26.2],{own:[0,0,1,1,1,0],gables:{5:'steps'},ops:{
      0:f=>[...[2.2,5.2,8].flatMap(u=>{chevron(f,u,18.9,.95,1.35);return pane(f,u,18.9,.95,1.35)}),...[2,5.4].flatMap(u=>{chevron(f,u,14.6,.95,1.4);return pane(f,u,14.6,.95,1.4)}),...pane(f,8,14.2,.7,1.1),...hole(f,2.6,10.6,.55,.9),...hole(f,6.6,10.2,.55,.9),...hole(f,8.4,6.4,.5,.8)],
      1:f=>[...[2.4,5.6,8.8].flatMap(u=>{chevron(f,u,18.9,.95,1.35);return pane(f,u,18.9,.95,1.35)}),...[1.6,4.4,7.6].flatMap(u=>{chevron(f,u,14.6,.95,1.4);return pane(f,u,14.6,.95,1.4,{n:2})}),...[1.6,4.6,7.4,9.4].flatMap(u=>hole(f,u,10.4,.55,.9)),...hole(f,3.2,6.6,.5,.8),...hole(f,8.4,6.6,.5,.8)],
      3:f=>[...row(f,[2,4.8,7.6,10.2],19,.9,1.3),...row(f,[2,4.8,10.2],15,.9,1.5),...hole(f,7.5,11.1,1.3,2.5,'door')],4:f=>[...row(f,[2,4.6,7.4],19,.9,1.3),...row(f,[2,4.6,7.4],15,.9,1.5)],5:f=>pane(f,4.6,23,.6,.8)}})
    const a=F([-13.2,-10.4],[-15.2,-1]),b=F([-15.2,-1],[-15.4,9.6]);for(const [f,u] of [[a,3],[a,7.2],[b,1.8],[b,6.2]])R.gaube(f,u,22.6,2.4,1.25,[21.6,26.2,4.6],2,{ink:TILE,frame:['#8a6a52',.08]});stack(-10.2,-2,80,25,28.8);stack(-9.6,5.6,80,25,28.6)
    // The stair turret in the court with its small dome of copper.
    const [x,z]=[-4.2,1.2];u({ink:WHITE,kind:PLASTER},()=>k.solid(arc(x,z,1.75,360,0,14),9,23.2,{openings:[[90,13],[90,17],[60,20.4]].map(([b,y])=>[[x+Math.sin(b/57.3)*1.75,z-Math.cos(b/57.3)*1.75],y,'rect',.5,.9,.4,'dark'])}));m.cupola(x,z,[[2.05,23.1],[1.9,23.7],[1.3,24.6],[.6,25.1],[.35,25.9],[.01,26.6]],{n:8,ink:'#6f9d86',kind:PLAIN})
    // A bay on the wall of the lower court.
    loose(WHITE,PLASTER,()=>block(b,.1,1.1,12.6,16.4,1.1,0,.1))
  })
  item(['Hall building','Saaltrakt'],['The hall was added at the south-west corner and restored in 1528. Its white gable looks out over the Rhine valley.','Der Saaltrakt wurde an der Südwestecke angefügt und 1528 wiederhergestellt. Sein weißer Giebel blickt über das Rheintal.'],()=>{
    house([[-21,9.4],[-20.8,24.9],[-7.2,25.1],[-6.9,9.6]],[18.4,18.2,18.2,20],[[-20.9,17],[-7,17.4],25],{gables:{0:1.9,2:'plain'},ops:{
      0:f=>[...[5.6,9].flatMap(u=>{chevron(f,u,20.4,.9,1.2);return pane(f,u,20.4,.9,1.2,{kind:'segment'})}),...[4.4,7.6,10.8].flatMap(u=>{loose('#6d6559',PLAIN,()=>{for(const s of [-1,1])k.beam(spot(f,u+s*.55,.05,16.65),spot(f,u,.05,17.4),.1,.04);block(f,u-.08,u+.08,17.3,17.6,.06)});return pane(f,u,14.6,1.05,1.75,{bars:[2,3]})}),...[4.4,7.6,10.8].flatMap(u=>hole(f,u,10.2,.7,1.2)),...[6,9.4].flatMap(u=>hole(f,u,6.4,.45,.8)),...hole(f,3.6,22.2,.3,.4),...hole(f,11.4,22.2,.3,.4)],
      1:f=>[...row(f,[2.4,5.4,8.6],14.6,1,1.6),...row(f,[2.6,6.2,9.6],10.4,.8,1.3),...row(f,[4.4],6.6,.7,1.1)],3:f=>row(f,[8.6,11.6],14.8,1,1.6)}})
    // Iron anchors in the shape of an S.
    const f=F([-21,9.4],[-20.8,24.9]);loose('#4b443c',PLAIN,()=>{for(const [u,y] of [[1.4,13.2],[3,11.6],[6.4,8.8],[9.6,12.4],[13.8,12.6],[12.6,9.6]]){let q;for(let i=0;i<=8;i++){const t=i/8*6.2832,v=spot(f,u+Math.sin(t)*.28,.06,y+(i/8-.5)*1.5);if(q)k.beam(q,v,.09,.05);q=v}}});stack(-13.4,14.6,90,22.4,26.8);R.vane(-19,24.9,17,1.5)
    for(const u of [4.2,9])R.dormer(F([-20.8,24.9],[-7.2,25.1]),u,20.4,[18.2,25,7.9],{w:.8,h:.6,deep:1.3,ink:TILE})
  })
  item(['South buildings and small tower','Südbauten und Kleiner Turm'],['Kitchens and stairs close the court on the south side. The small square tower beside them has a pointed roof.','Küchen und Treppen schließen den Hof nach Süden. Daneben steht der kleine quadratische Turm mit spitzem Dach.'],()=>{
    house([[-7.4,13.6],[-7,24.6],[3.8,24.8],[7,17.4],[6.4,13.4]],[24.3,24.6,25,25.4,24.3],[[-6,18.8],[4.6,18.8],27.9],{own:[0,0,1,1,1],ink:WHITE,skins:{1:[STONE,RUBBLE]},ops:{1:f=>[...row(f,[7.2,9.4],20.6,.8,1.2),...row(f,[6.6,8.8],15.8,.8,1.2),...hole(f,8,11.4,.6,.9)],4:f=>[...row(f,[2.4,5.4,8.6,11.4],20.4,.9,1.4),...row(f,[2.4,5.4,11.4],16,.9,1.5),...hole(f,8.6,11,1.4,2.5,'door')]}});stack(1.6,20.6,0,26,29.4)
    const r=[[-7.5,20.4],[-7.3,25.3],[-2.6,25.4],[-2.6,20.4]];sides(r).forEach((f,i)=>{wall(f,28.1,[...hole(f,2.4,25.9,.5,.6),...i===1?[...hole(f,1.8,18.6,.5,1),...hole(f,2.7,18.6,.5,1),...hole(f,2.3,23.4,.45,.6)]:[]],{ink:STONE,kind:RUBBLE,...i===1?{}:{y0:20}});if(i===1){cross1(f,1.25,18.6,1);cross1(f,3.25,18.6,1)}for(const s of [-1,1])cross1(f,2.4+s*.5,25.8,.8,.4)});R.slates(r,28.2,[[-5,22.9,32.6]],{over:.4});R.tip(-5,32.5,22.9,1.3)
  })
  item(['North-west houses','Nordwestbauten'],['A dwelling tower stands in the north-west corner; its timbers were felled around 1287. White stepped gables show it from afar.','In der Nordwestecke steht ein Wohnturm, dessen Hölzer um 1287 gefällt wurden. Weiße Treppengiebel machen ihn weithin sichtbar.'],()=>{
    house([[-18.2,-24.6],[-17.9,-15.2],[-9,-15.4],[-9.4,-26]],18.3,[[-18,-20.6],[-9.2,-21],22],{gables:{0:'steps'},ops:{0:f=>[...[2.8,6].flatMap(u=>{chevron(f,u,14.4,.9,1.2,.5);return pane(f,u,14.4,.9,1.2,{n:2})}),...pane(f,3.2,18.6,.6,.8),...pane(f,5.8,18.6,.6,.8)],1:f=>row(f,[2.4,5.6],14.4,.9,1.2),3:f=>row(f,[2.6,6],14.2,.8,1.2)}})
    house([[-13.4,-16],[-12.6,-10.6],[-6.8,-11],[-7,-16]],[18,18.2,18.2,18],[[-10.2,-17.6],[-9.8,-10.8],20.8],{own:[0,1,1,0],gables:{1:'plain'},bare:[3],ops:{0:f=>row(f,[2.6],14.4,.9,1.2),2:f=>row(f,[2.4],14.4,.9,1.2)}})
    house([[-8.9,-26.6],[-7.9,-16.6],[-1,-18.6],[-.4,-24],[-4.2,-28]],[24.2,24.2,24.2,24.2,24.2],[[-8.4,-21.8],[-2.6,-22.6],28.2],{own:[0,0,1,1,1],gables:{0:1.2},ops:{0:f=>[...row(f,[3.4,6.4],21.4,.8,1.2),...pane(f,4.9,25,.6,.8)],1:f=>[...row(f,[2,4.6],20.6,.8,1.3),...hole(f,3.4,8.6,2.4,3.2,'dark')],3:f=>row(f,[2.4],20.4,.8,1.2),4:f=>row(f,[2.2],20.4,.8,1.2)}});stack(-6.2,-20.6,0,26.4,29.8)
    house([[-1.4,-23.6],[-1.2,-18.4],[4,-12.6],[8.4,-17.4],[3.4,-24.8]],[23,22.6,21.6,21.6,22.4],[[1.4,-21.4],[5.4,-16.4],26],{own:[0,0,1,1,0],ops:{1:f=>[...row(f,[1.8,4.2,6.4],18.4,.9,1.3),...row(f,[1.8,6.4],14.4,.9,1.4),...hole(f,4.1,10,1.3,2.4,'door')]}});stack(3,-17.6,45,24,27.8,.8,.7);stack(6.6,-19,45,24,27.4,.7,.6)
  })
  item(['Western ring wall','Westliche Ringmauer'],['The outer wall stands on the edge of the cliff, more than a hundred metres above the town. A range with a lean-to roof leans on its northern half.','Die äußere Mauer steht am Rand des Felsens, mehr als hundert Meter über der Stadt. An ihre Nordhälfte lehnt sich ein Bau mit Pultdach.'],()=>{
    const W=[[-23.9,-24.8],[-25.3,-15],[-27.6,-7],[-28.4,-1],[-27.4,6],[-27.2,14],[-28.4,19.2]],T=[9,8.8,7.8,7.2,5.9,5.2,4.8],foot=q=>ground(...q)-3
    for(let i=1;i<W.length;i++){const [a,b]=[W[i-1],W[i]],f=F(a,b),y0=Math.min(foot(f.at(0,1.4)),foot(f.at(f.long,1.4)))-2,win=i<3?[2.2,5,7.6].flatMap(u=>u<f.long-.6?hole(f,u,T[i]-1.7,.6,.85,'pane'):[]):i===3?[1.4,3.4].flatMap(u=>hole(f,u,5.4,.4,.9)):[];u(rock,()=>{T_front(f,y0,T[i-1],T[i],win);const g=F(b,a),h=g.part(0,g.long,.9);if(i>2)T_front(h,2,T[i],T[i-1],[]);for(const e of [0])k.quad(P(f.at(0,0),T[i-1]),P(f.at(f.long,0),T[i]),P(f.at(f.long,-.9),T[i]),P(f.at(0,-.9),T[i-1]))})}
    B.stepped([[W[3][0]+.02,W[3][1]+1,6.6],[...W[4],5.9],[...W[5],5.2],[...W[6],4.9]],{thick:.8,merlon:[.95,.75,.85],cope:'#7d5f50',wall:false})
    // The low range behind it, with its roof falling to the west.
    const roof=(a,b,c,d,ya,yb)=>u({ink:'#745d50',kind:SLATE},()=>{R.up([P(a,ya),P(b,ya),P(c,yb),P(d,yb)])});roof([-24.3,-25.1],[-25.8,-15],[-18.4,-14.6],[-17.6,-24.8],9,12.4);roof([-25.8,-15],[-28,-6.6],[-20.4,-5.4],[-18.4,-14.6],9,12)
    wall(F([-20.6,-5.4],[-18.5,-14.4]),11.9,row(F([-20.6,-5.4],[-18.5,-14.4]),[2,4.6,7],8.4,.8,1.1),{y0:2});wall(F([-27.6,-6.6],[-20.6,-5.4]),9,[...hole(F([-27.6,-6.6],[-20.6,-5.4]),4.6,5.4,1.3,2.2,'door')],{y0:1,top:[[7.1,11.9],[0,8.9]]});stack(-23.6,-12,10,9.4,13.2,.7,.6);stack(-24.6,-19.6,10,9.4,13,.7,.6)
    // Bay with a chute, and the three flags of the country and the princely house.
    const f=F(W[4],W[5]);loose(WHITE,PLASTER,()=>block(f,3,4.1,3.4,6,.95,0,.2));loose(TILE,SLATE,()=>block(f,2.85,4.25,6,6.15,1.1,0));for(const [z,inks] of [[4.6,['#cf3a34','#e3b93a']],[10,['#2f4f9b','#c62f36']],[16,['#cf3a34','#e3b93a']]])flags(-26,z,ground(-25.6,z),9.5,inks,200,1.7,2.2)
    // Turret of the south-west corner, half-timbered towards the court.
    const r=[[-28.7,19.2],[-28.9,25],[-21.8,25.2],[-21.6,19.2]];sides(r).forEach((g,i)=>{wall(g,i===3?5.2:8.6,i===0?[...hole(g,2.4,6.6,.5,.8,'pane'),...hole(g,3.2,6.6,.5,.8,'pane')]:i===1?hole(g,3.4,6.4,.6,.8,'pane'):[],{ink:STONE,kind:RUBBLE,y0:-9});if(i===3){loose(WHITE,PLAIN,()=>block(g,0,g.long,5.2,8.6,-.05,-.12));m.truss(g,5.2,[[0,8.6],[g.long,8.6]],[5.2,8.4],{step:1.5,rails:[.45]})}});R.slates(r,8.7,[[-25.4,22.2,11.8],[-24.2,22.2,11.8]],{over:.45});R.tip(-25.4,11.7,22.2,1.1)
  })
  item(['Way up from the south','Aufgang von Süden'],['When the roundels were built, the gate was moved to the south-west corner. A covered wooden walk and terraces with vines lie below the south side.','Mit dem Bau der Rondelle wurde das Tor an die Südwestecke verlegt. Unter der Südseite liegen ein gedeckter hölzerner Gang und Terrassen mit Reben.'],()=>{
    const path=[[-20.2,25.2],[-19,31.4],[-13.6,34.6],[-9.4,31.6]];for(let i=1;i<path.length;i++){const f=F(path[i-1],path[i]),L=f.long;u(rock,()=>k.solid([f.at(0,.1),f.at(L,.1),f.at(L,-2.6),f.at(0,-2.6)],-7,4.6));loose(BOARD,WOOD,()=>{block(f,0,L,4.6,5.6,.12,.02);block(f,0,L,6.9,7.1,.12,-.05);for(let u=.1;u<L;u+=2)block(f,u,u+.16,4.6,7,.1,-.06)});u({ink:TILE,kind:SLATE},()=>{const q=(a,o,y)=>spot(f,a,o,y);R.up([q(-.3,.55,6.9),q(L+.3,.55,6.9),q(L+.3,-1.3,8.1),q(-.3,-1.3,8.1)]);R.up([q(-.3,-3.1,6.9),q(L+.3,-3.1,6.9),q(L+.3,-1.3,8.1),q(-.3,-1.3,8.1)])})}
    // Walls of the garden, with merlons under tiles along the road.
    B.stepped([[15.4,38,10.2],[16.6,48,9.4],[17.2,60,8.8]],{thick:.7,merlon:[1.3,.75,.7],cope:'#7d5f50'});B.stepped([[-10,31.6,6.6],[2.6,36.6,8.2],[14,40.8,9]],{thick:.6,merlon:[1.3,.75,.6],cope:'#7d5f50'});B.stepped([[-12,36,3.6],[2,42,6],[14.6,47,8]],{thick:.6,merlon:[1.3,.75,.6],cope:'#7d5f50'})
    loose('#5d7a3a',LEAVES,()=>{for(const [a,b,c,d] of [[-7,34.8,10,41.4],[-9,37.8,10,45.4]])for(let i=0;i<=14;i++){const x=a+(c-a)*i/14,z=b+(d-b)*i/14,y=ground(x,z);k.cone(x,z,.75,.3,y,y+1.3+(i%3)*.25,6)}})
    const g=[[15.4,65],[15.2,77.4],[20.6,77.6],[20.4,65]];house(g,10.6,[[17.9,66.6],[17.9,76],13],{ink:'#b0a590',kind:RUBBLE,ops:{3:f=>hole(f,6.2,6.4,2.6,3,'door')}});flags(20.8,40.4,ground(20.8,40.4),13,['#2f4f9b','#c62f36'],120,1.3,7)
  })
  for(const [x,z,t,c] of [[1,4,90,'#4f6a86'],[2.4,5.4,300,'#8a5a4a'],[-21,2,20,'#6a5f86'],[24,-28,200,'#a05a4a'],[25,-26.6,20,'#4f6a5a'],[27,30,150,'#5a5f7a']])p.person(x,z,t,{coat:c})
  function cross1(f,c,y,h,wide=.72){loose('#9c2f33',PLAIN,()=>block(f,c-wide/2,c+wide/2,y-.06,y+h+.06,.12,.01));loose('#efeae0',PLAIN,()=>{for(const e of [-1,1])k.beam(spot(f,c-e*wide*.34,.14,y+.04),spot(f,c+e*wide*.34,.14,y+h-.04),.15,.04)})}
  function T_front(f,y0,ya,yb,ops){T.front(k,f,[[0,y0],[f.long,y0],[f.long,yb],[0,ya]],ops)}
}
const ASHLAR_INK='#b8ad98'
export const castle=inValley(town,{river:-124},{
  id:'vaduz',name:['Vaduz Castle','Schloss Vaduz'],place:['Vaduz, Liechtenstein','Vaduz, Liechtenstein'],spot:[9.52435,47.13957],zero:570,survey:60,office:'ch',themes:[['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[WHITE,PLASTER],trim:'#a79c8c',roof:[TILE,SLATE],finial:0,loose:true},
  clear:(x,z)=>Math.hypot(x-S[0],z-S[1])<15||Math.hypot(x-N[0],z-N[1])<17||x>-31&&x<20&&z>-28&&z<30||x>10&&x<60&&z>10&&z<44,
  mini:{view:[[-2,14,0],250,14,150],foot:-8},table:[-2,0,40,250],
  more(k,ground,p,data){more(k,ground,p,data)},
  about:['Outlines and heights of walls and roofs were read from the surface model and aerial pictures of swisstopo, to about half a metre. Fronts, shutters, gallery and dormers are drawn by hand after photographs from the road, the town and the slopes. The court is closed to visitors and hardly photographed, so its doors and windows are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern und Dächern sind aus dem Oberflächenmodell und den Luftbildern von swisstopo gelesen, auf etwa einen halben Meter genau. Fronten, Läden, Wehrgang und Gauben sind von Hand nach Fotografien von der Straße, aus dem Ort und von den Hängen gezeichnet. Der Hof ist nicht zugänglich und kaum fotografiert, seine Türen und Fenster sind deshalb geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The castle after its rebuilding from 1904 to 1914, home of the princes of Liechtenstein.','Das Schloss nach dem Wiederaufbau von 1904 bis 1914, Wohnsitz der Fürsten von Liechtenstein.']]],
  home:[[-2,16,2],262,12,125],
  sights:[[['From the mountain','Von der Bergseite'],[8,14,-2],80,9,95,null,[130,36]],[['South roundel','Südliches Rondell'],[14,18,28],150,3,42,null,[170,38]],[['White gable over the valley','Weißer Giebel über dem Tal'],[-20,12,12],285,2,60,null,[250,34]],[['North roundel','Nördliches Rondell'],[8,12,-22],32,8,70,null,[80,36]],[['From above','Von oben'],[0,14,0],200,52,110]],
  story:[
    ['A castle guarded this shelf of rock above the Rhine valley from the 12th or 13th century on. Its keep and great hall belong to the first half of the 13th century, and in 1322 it is named for the first time.','Seit dem 12. oder 13. Jahrhundert bewacht eine Burg diese Felsterrasse über dem Rheintal. Bergfried und Palas gehören in die erste Hälfte des 13. Jahrhunderts, 1322 wird sie zum ersten Mal genannt.'],
    ['In the Swabian War of 1499 the Confederates took and wrecked the castle. The counts of Sulz rebuilt it and added the two roundels from 1523 to 1529, and later the west wing.','Im Schwabenkrieg von 1499 nahmen die Eidgenossen die Burg ein und verwüsteten sie. Die Grafen von Sulz bauten sie wieder auf und fügten von 1523 bis 1529 die beiden Rondelle und später den Westtrakt hinzu.'],
    ['The princes of Liechtenstein bought the county of Vaduz in 1712. They lived in Vienna, and the castle served as barracks and inn and fell into decay. Prince Johann II had it rebuilt from 1904 to 1914.','1712 kauften die Fürsten von Liechtenstein die Grafschaft Vaduz. Sie lebten in Wien, das Schloss diente als Kaserne und Schenke und verfiel. Fürst Johann II. ließ es von 1904 bis 1914 wieder aufbauen.'],
    ['Prince Franz Josef II moved here for good in 1938. The castle is still the home of the ruling family.','Fürst Franz Josef II. zog 1938 auf Dauer hierher. Bis heute ist das Schloss Wohnsitz der regierenden Familie.']],
  sources:[['Historical Lexicon of Liechtenstein: Schloss Vaduz','https://historisches-lexikon.li/Vaduz_(Schloss)']]
})
