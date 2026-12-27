import {face,mason} from './facade.js'
import {roofer,turned} from './roofs.js'
import {battler} from './battlements.js'
import {between,nearest} from './ruin.js'
import {props} from './props.js'
import {arc,ASHLAR,CLOTH,EARTH,frame,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,RUBBLE,SLATE,WATER,within,WOOD} from './kit.js'

// Drachenfels in metres around 7.2102 E, 50.665 N; level 0 is 290 m above the sea, the terrace below the summit. Walls, paths and
// houses follow OpenStreetMap (ODbL). Heights, windows and the broken tops were read off photographs over that plan.
const STONE='#a59c8d',DARKER='#b0a898',CAP='#bcb3a2',WHITE='#ece9e1',ROOF='#4d535b',CONCRETE='#dfddd6'
const story=(name,text)=>({item:{name,text}}),P=([x,z],y)=>[x,y,z]
// The summit: its edge, and heights known on it.
const TOP=[[6.9,-12.6],[6.8,-15.8],[5.7,-25.5],[-.8,-37.8],[-4,-46.8],[-17.2,-42],[-20.4,-38.8],[-21.2,-29.5],[-20.3,-23.2],[-17.6,-20],[-8.6,-12.4],[-1,-11.8]]
const high=between([[-10,-38,28],[-17,-38,28],[-18,-28,28.5],[-15,-20.5,28.6],[-8,-30,29.4],[0,-31,29],[2.4,-20.2,31],[4.6,-14.4,30],[-6,-21,30],[-8,-14.4,28.6],[-1,-13,29.4],[-6,-44,28],[-14,-25,29.4],[-8,-27.6,30.4],[3,-27,30.4]])
// Below: paths, ledges and the foot of the cliffs.
const low=between([[30,17.7,-.6],[37.2,10.8,.6],[39.6,-.7,2.4],[39,-5.5,3.2],[35.6,-13.8,5],[30,-23,7.4],[24.2,-32.2,10],[18,-41,12.2],[11.8,-49.5,14.5],[3,-55,16],[-5.5,-59.4,17.4],[-18.9,-55.7,19],[-20,-50,20],[-14,-46.4,21.4],[-3.2,-50.8,22.8],[3.2,-49.9,23.4],[4.4,-46.7,23.9],[2.4,-42.3,24.6],[2,-38.8,25],[6,-32,24],[10.9,-25,22.6],[12.5,-33.3,20.4],[10.7,-42.7,18],[10.3,-47.2,16.4],
  [13.6,-20,20.4],[15,-10,18.4],[10,-9,23],[14,-1,16],[20,-2,13.4],[21,7,5.6],[24,-16,11.5],[27,-6,8],[30,3,4],[24,11.6,1],[12,8,6.5],[8,11,3],[4,3,9],[-4,-4,12],[-4,5,5],[-12,4,4.4],[-20,5,3],[-10,-68,14],[0,-80,9],[22,-60,8.6],[38,-40,3.4],[42,-18,1.4],[-38,8,-3],[-34,-26,.5],[-33.4,-36,1.5],[-38,-46,0],[-42,-58,-2],[-40,-18,-2],[-39,-4,-2.4],[-28,5,1.4],[-40.4,4,-3.6],[-41.5,-10,-5],[-42.6,-17,-6],[-48,-24,-7.4],[-50,-35,-9.4],[-52,-43,-10.8],[-60,-54,-13],
  [-32,20,-1.4],[-23,26,-.6],[-18,45,-.2],[-20,57,0],[-40,40,-8],[-46,62,-14],[-38,70,-8],[-30,86,-13],[0,96,-13],[24,100,-14],[46,90,-14],[56,70,-11],[62,40,-9],[64,10,-8],[63,-25,-12],[62,-60,-18],[-60,10,-13],[-66,-20,-17],[-60,-75,-16],[-40,-82,0],[30,-90,2]],3)
// The lower cliff towards the Rhine: a ledge above it, with its own heights.
const LEDGE=[[-20,-56],[-30,-62],[-36.5,-57],[-35.4,-50],[-30.6,-43],[-27.8,-34],[-31.4,-20],[-36.4,-12],[-33.4,-4],[-26,-.6],[-15,-1],[-8,-12],[-17,-20],[-21,-38],[-16,-46]]
const shelf=between([[-28,-46,13.4],[-33,-54,11],[-26,-52,15],[-24,-40,17],[-24.6,-33,15.6],[-26,-24,14],[-31,-13,12.6],[-28,-5,11.4],[-20,-6,12.4],[-14,-8,13]])
const PLAZA=[[-21,65.5],[-17.8,60],[-8.3,51.9],[-5.6,47.9],[-3.5,39.2],[-2.6,34],[14,38],[14.5,57.5],[33,57],[33.8,46.6],[39.6,45],[44.2,43.4],[43.4,54.8],[36,81],[14.4,85.2],[12.5,87],[-23.8,73.4],[-29.8,75.8],[-34.9,72.6],[-36.1,68.4],[-31.9,63.6],[-25,61.8]]
const GARDEN=[[-22.4,12],[-23.1,8.8],[-10.9,8.3],[8.8,13.2],[17.1,11.2],[30.4,14.2],[29,20],[29.2,47],[27,57],[14,59.6],[-9,55],[-5.8,47.8],[-3.7,39.2],[-2.9,34],[-5.7,27.8],[-15.8,18.4],[-18.1,18.6]]
const EAST=[[28.6,22.6],[38,22],[42.4,25.6],[38.8,39.4],[34,43.6],[28.8,46.6]]
const ROAD=[[43,46],[53,48],[56.4,30],[57.2,14],[58,-6],[58.2,-20],[57.6,-36],[55.6,-53],[52.2,-72],[47,-92],[33,-92.6],[38.8,-77],[44.7,-50],[47.2,-26],[48.8,-7.4],[46.5,17.7],[45.4,24],[43.2,25.6],[39.2,39.6],[34,44.6]]
const RAIL=[[49.7,55.3],[52.3,44.9],[54.8,30.2],[55.3,8.8],[56.4,-15.3],[56,-39.1],[54.8,-51.6],[51.9,-74.2],[47.2,-95.6],[38.8,-119.9],[28.7,-142.1],[13,-167.6],[-9.8,-196.4],[-35.8,-220.8],[-62.6,-243.9]]
const grade=z=>z>20?-1.4:-1.4-(20-z)*.115
const WALKS=[[[-18.2,63.3],[-17.5,52.5],[-17.3,48.4],[-22.8,25.7],[-32,19.9],[-38.7,9.8],[-40.4,3.9],[-42.2,-17.4],[-49.5,-28.3],[-51.1,-41.9],[-53.9,-47],[-64,-57],[-82,-67],[-117,-81],[-142,-89],[-159,-118],[-162,-148],[-146,-168],[-92,-191]],[[29.4,17.7],[37.2,10.8],[39.6,-.7],[39,-5.5],[35.6,-13.8],[24.2,-32.2],[11.8,-49.5],[-5.5,-59.4],[-18.9,-55.7],[-20.1,-53.2],[-19.6,-49.3],[-14.1,-46.2],[-3.2,-50.8],[3.2,-49.9],[4.4,-46.7],[2.4,-42.3]],[[11.8,-49.5],[10.3,-47.2],[12.5,-33.3],[11.5,-24.8],[2,-38.8]]]
const RIVER=[[303,1900],[156,1414],[17,1060],[-63,911],[-209,590],[-474,251],[-704,1],[-1046,-472],[-1282,-875],[-1817,-1900],[-1900,-1900],[-1900,-1315],[-1820,-1187],[-1711,-949],[-1575,-679],[-1444,-474],[-1299,-241],[-1056,196],[-895,445],[-738,692],[-570,941],[-440,1102],[-316,1359],[-243,1538],[-198,1900]]
const mix=(a,b,t)=>a+(b-a)*t,soft=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function land(x,z,natural){
  // The satellite measured the crowns of the wood: the ground lies deeper.
  const far=natural-soft(natural,-150,-60)*7,d=Math.hypot(x-4,z*.92)
  if(d>150)return far
  if(within(TOP,x,z))return high(x,z)
  if(within(LEDGE,x,z))return shelf(x,z)
  if(within(GARDEN,x,z))return 1.5
  if(within(grow(turned(EAST),-1.2),x,z))return 1.1
  if(within(PLAZA,x,z))return 0
  if(within(ROAD,x,z))return grade(z)
  return mix(low(x,z),far,soft(d,64,125))
}

const KEEP={nw:[-12,-23.2],ne:[-3.3,-27.2],se:[.7,-17.8],sw:[-7.8,-14.2]}
const HOTEL=[[24.9,53.2],[26.9,53],[26.2,42.7],[25.7,31.2],[26.3,26.3],[27.6,19.9],[19.8,18.3],[13.6,17.1],[11.5,30.5],[11.6,39],[12.5,54.3]]
export function build(k,ground){
  const m=mason(k,{stone:STONE,trim:CAP,roof:ROOF,metal:'#3e4247'}),{block,loose}=m,R=roofer(k,m,{ink:ROOF,edge:'#5b6167'}),S=battler(k,m,R,{stone:STONE,trim:CAP,ground}),B=battler(k,m,R,{stone:DARKER,kind:ASHLAR,trim:CAP,ground}),p=props(k,ground),{roll}=k
  const w=(a,b,more)=>({n:1,w:a,h:b,gap:.16,kind:'rect',over:false,sill:false,deep:0,frame:[CAP,.1],bars:[2,2,WHITE],...more}),dress=(f,list,out=.06)=>m.dress(f.part(0,f.long,out),list)
  const fence=(path,h=1.05,ink='#44494b',every=1.6)=>loose(ink,PLAIN,()=>{const y=q=>q[2]??ground(q[0],q[1]);for(let i=1;i<path.length;i++){const [a,b]=[path[i-1],path[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/every)),q=t=>[a[0]+(b[0]-a[0])*t,y(a)+(y(b)-y(a))*t,a[1]+(b[1]-a[1])*t],up=(v,e)=>[v[0],v[1]+e,v[2]];for(let j=0;j<=n;j++)k.beam(up(q(j/n),-.3),up(q(j/n),h),.07);for(const e of [h,h*.55])k.beam(up(q(0),e),up(q(1),e),.06)}})

  /* ======== The castle ======== */
  k.using(story(['Keep','Bergfried'],['A dwelling tower of three storeys, 9 by 10.5 m, built of rough blocks of trachyte that was broken on this very hill. In the 18th century its corner towards the Rhine fell down the cliff, so that one looks into the rooms.','Ein Wohnturm mit drei Geschossen, 9 mal 10,5 m groß, aus rauen Quadern von Trachyt, der an diesem Berg gebrochen wurde. Im 18. Jahrhundert stürzte seine Ecke zum Rhein den Fels hinab, so dass man in die Räume blickt.']),()=>{
    const {nw,ne,se,sw}=KEEP,n=face(ne,nw),e=face(se,ne),o=face(nw,sw),s=face(sw,se),T=1.75,on=(f,list)=>list.map(([u,y])=>[...f.at(u),y])
    B.ruin(on(n,[[0,48],[5.4,47.9],[6.6,46.2],[7.5,43.6],[8.3,41.2],[n.long,40.6]]),{thick:T,rough:.5,foot:26,holes:[[0,4.5,43,1.25,1.4],[0,4.55,38.4,.45,1.25],[0,4.75,32.8,.95,1.2]]})
    B.ruin(on(e,[[0,48.2],[e.long,48]]),{thick:T,rough:0,foot:26,holes:[[0,5.3,43.4,1.35,1.05],[0,7,37,1.45,1.75],[0,2.9,32.8,.4,1.7]]})
    B.ruin(on(o,[[0,41],[3.4,40.5],[4.7,38.4],[5.7,35.4],[6.3,32]]),{thick:T,rough:.7,foot:26,holes:[[0,2.2,34.2,1.3,2.3]]})
    B.ruin(on(s,[[5,37.6],[5.7,41.2],[6.4,45.4],[7.3,48],[s.long,49]]),{thick:T,rough:.8,foot:26})
    // The rough courses at the foot and the merlons, renewed after 1890.
    k.using({ink:DARKER,kind:ASHLAR},()=>{for(const [f,u1] of [[n,n.long],[e,e.long],[o,6.2]])B.lump(f,-.2,u1+.2,26,30.6,.22,-.5)
    for(let i=0;i<5;i++)B.lump(e,1.75+i*1.9,2.75+i*1.9,48,49,0,-.7);for(const u of [.1,1.9,3.7])B.lump(n,u,u+1,47.8,48.95,0,-.7);B.lump(s,8.1,s.long,48.7,49.9,0,-1);B.lump(e,0,.8,48,49.9,0,-1.2)})
    // Dark blocks among the pale ones.
    ;['#857d70','#968e80'].forEach((ink,j)=>loose(ink,PLAIN,()=>{for(const [f,u1,top,open] of [[n,9.2,[[0,47],[5.2,47],[9.6,38]],[[4.5,43.8],[4.55,39],[4.75,33.4]]],[e,9.9,[[0,47.4],[10.2,47.4]],[[5.3,43.9],[7,37.9],[2.9,33.6]]],[o,3.6,[[0,39.6],[4,39]],[[2.2,35.3]]],[s,9,[[7.4,47],[9.2,47.6]],[]]])for(let i=0;i<f.long*9;i++){const u=.4+roll()*(u1-.4),l=top.findIndex(q=>q[0]>=u),[a,b]=[top[l-1],top[l]];if(!a)continue;const high=a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0]),y=30.8+Math.floor((roll()*.8+j*.2)*(high-31.4)/.42)*.42,h=.17+roll()*.17;if(open.every(([v,q])=>Math.abs(u-v)>1.2||Math.abs(y-q)>1.5))k.polygon([[u-h,y],[u+h,y],[u+h,y+.33],[u-h,y+.33]].map(([v,q])=>P(f.at(v,.03),q)))}}))
    // Inside: the ledge under the roof and corbels for the floors.
    const N=face(nw,ne).part(T,n.long-T,T),E=face(ne,se).part(T,e.long-T,T),inner=(f,u0,u1,y0,y1)=>k.using({ink:PALE,kind:RUBBLE},()=>block(f,u0,u1,y0,y1,.05))
    loose('#7d766a',PLAIN,()=>{block(N,2.2,6,46.7,46.95,.3);block(E,0,6.6,46.7,46.95,.3);for(const [f,us] of [[N,[2.6,3.7,4.9]],[E,[1,2.4,3.9,5.3]]])for(const y of [35.4,41.6])for(const u of us)block(f,u-.16,u+.16,y,y+.34,.45)})
    // The twin window with its small column, the wide one above the entrance and the cross window on the north side.
    loose(CAP,PLAIN,()=>{const c=e.at(5.3,-.5);k.cone(...c,.11,.1,43.4,44.1,9);k.solid(rect(frame(...c,e.turn),.24,.42),44.1,44.45);block(e,4.55,6.05,44.45,44.62,.06);block(e,6.15,6.3,36.9,38.85,.06);block(e,7.72,7.87,36.9,38.85,.06);block(e,6.15,7.87,38.75,38.95,.06);block(e,6.15,7.87,36.85,37,.06);block(n,4.43,4.57,43,44.4,-.3,-.45);block(n,3.75,5.25,44.4,44.6,.05)})
    loose('#8b8f90',PLAIN,()=>{for(const [x,z,h] of [[-2.2,-19.4,4.4],[-.6,-18.4,3.6],[-3.8,-25.4,3.4],[-6.4,-25.2,2.6]])k.cone(x,z,.05,.03,47.8,48+h,5);for(const u of [.35,.8])k.beam(P(E.at(u,.35),38.6),P(E.at(u,.35),48.6),.05);for(let y=38.9;y<48.4;y+=.42)k.beam(P(E.at(.35,.35),y),P(E.at(.8,.35),y),.04)})
    // Concrete holds up the broken south wall.
    k.using({ink:'#c5c0b5',kind:PLASTER},()=>{k.solid(rect(s.frame(6,-.75),2.6,2.1),20,33.2);k.solid(rect(s.frame(3.2,-1),3.4,1.9),20,29.6)})
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(turned([nw,ne,se,sw].map(([x,z])=>[x+(-5.6-x)*.12,z+(-20.6-z)*.12])),24,30.2))
    loose('#5d713f',LEAVES,()=>{for(const [u,y,r] of [[5.6,30.4,1],[5.9,32.4,.9],[5.4,34.2,.7],[6.4,29,1.2]]){const c=o.at(u,.1);k.cone(...c,r*.6,r,y-1,y,8);k.cone(...c,r,r*.3,y,y+1.1,8)}})
  })
  k.using(story(['Remains of the great hall','Reste des Palas'],['Two teeth of wall stand on the northern edge of the rock, with a wide window arched in brick between them. Next to the hall stood a chapel, named before 1247.','Zwei Mauerzähne ragen am nördlichen Rand des Felsens auf, dazwischen ein breites Fenster mit einem Bogen aus Ziegeln. Neben dem Palas stand eine Kapelle, die vor 1247 genannt wird.']),()=>{
    S.ruin([[-17.2,-41.3,35.4],[-13.8,-42.6,35.2]],{thick:1.5,rough:.7,foot:20});S.ruin([[-13.6,-42.7,31.6],[-10.2,-44.1,32.2],[-9.6,-44.4,35.6]],{thick:1.3,rough:.5,foot:20,holes:[[0,1.9,29.2,2.1,1.75,true]]})
    S.ruin([[-9.5,-44.4,36],[-6.4,-45.6,36.6],[-4.6,-46.3,34.4],[-3.9,-46.6,31]],{thick:1.4,rough:.8,foot:20});S.ruin([[-4,-46.6,31.4],[-4.9,-48.2,29.6]],{thick:1.2,rough:.6,foot:20})
    // A cross wall leans on the inner side and runs down to the court.
    S.ruin([[-10,-43.6,33.6],[-9,-41.4,31.2],[-8.1,-39.6,29]],{thick:.8,rough:.5,foot:26})
    const f=face([-4,-46.6],[-17.2,-41.3]);loose('#b48f7c',PLAIN,()=>{const c=f.long-5.6;for(const e of [.04,-1.36])for(let i=0;i<9;i++){const t=(i+.5)/9*Math.PI,q=([u,y])=>P(f.at(u,e),y),a=t-.16,b=t+.16;k.beam(q([c+Math.cos(a)*1.15,30.3+Math.sin(a)*.8]),q([c+Math.cos(b)*1.15,30.3+Math.sin(b)*.8]),.26,.1)}})
    loose('#3a352f',PLAIN,()=>{const i=face([-17.2,-41.3],[-4,-46.6]);for(const [u,y] of [[1.2,31.4],[2.5,31.2],[8.6,33.4],[10,33.2],[9.4,30.6]])block(i.part(0,i.long,-1.38),u-.16,u+.16,y,y+.34,.03)})
  })
  k.using(story(['Court of the upper castle','Hof der Oberburg'],['The bare rock beside the keep reaches 321 m above the sea and 270 m above the Rhine. Railings and low walls guard the edge.','Der blanke Fels neben dem Bergfried liegt 321 m über dem Meer und 270 m über dem Rhein. Geländer und niedrige Mauern sichern den Rand.']),()=>{
    S.ruin([[-15,-36.6,29.2],[-17.6,-35.1,29.3],[-18.9,-33.6,29.4],[-20.8,-29.5,29.4],[-20,-24.5,29.4],[-19.4,-23.3,29.4]],{thick:.6,rough:.1,foot:22});S.ruin([[-20,-38.7,29],[-17.4,-40.9,29.4]],{thick:.7,rough:.2,foot:20});S.ruin([[-17.2,-40.6,29.8],[-14.8,-36.5,29]],{thick:.7,rough:.3,foot:24})
    loose('#b3a992',EARTH,()=>{for(let x=-20;x<6;x+=1.15)for(let z=-46;z<-12;z+=1.15){const c=[[x,z],[x+1.15,z],[x+1.15,z+1.15],[x,z+1.15]];if(c.every(q=>within(TOP,...q)))R.up(c.map(q=>P(q,high(...q)+.12)))}})
    S.ruin([[6.5,-15.8,31],[5.4,-25.5,31],[-1.1,-37.7,29.8]],{thick:.9,rough:.2,foot:20})
    fence([[-3,-15.8,29.6],[.2,-13,30.1],[3.4,-11.9,30.1],[6.4,-12.9,30.1],[6.6,-15.8,30.4]]);fence([[-18.9,-33.6,28.7],[-17.8,-24.3,28.7],[-19.4,-23.3,28.7],[-18.3,-20.4,28.7],[-17.2,-20.4,28.7],[-11.4,-20.7,29.6]]);fence([[-12.4,-37.7,28.2],[-10.3,-41.6,28.2],[-5.4,-40.3,28]])
    // Bare trachyte around the foot of the keep and on the very top.
    S.crag([[.4,-13.6],[4.6,-15.6],[5,-20.6],[4,-26],[-.6,-28.6],[-1.4,-24],[1,-18.6]],[[1.8,-16.8],[3.4,-17.4],[3.7,-20.6],[3,-24],[.6,-25.6],[.3,-23],[2.2,-19]],28.6,31.3,['#a99f8d','#b7ad9a','#9b917f'])
    S.crag([[-2,-29.4],[-7,-30],[-13.6,-27],[-15.6,-22.4],[-12.6,-22.6],[-3.6,-26.6]],[[-3.4,-27.6],[-7,-28],[-12.4,-25],[-13.2,-23.2],[-12,-23],[-3.6,-27]],28,31.6,['#a99f8d','#b7ad9a','#9b917f'])
    loose('#7b6a55',PLAIN,()=>{for(const [x,z,t] of [[-7.9,-39.6,20],[-9.8,-39.4,340],[-14.5,-32.9,60]]){const y=ground(x,z),f=frame(x,z,t);k.solid(rect(f,1.7,.45),y+.38,y+.48);k.solid(rect(f,1.4,.1),y-.1,y+.38)}})
  })
  k.using(story(['Zwinger and small round tower','Zwinger und kleiner Rundturm'],['A second ring of walls was laid around the east and north sides in the 15th century. A small round tower with loopholes covered the gate.','Im 15. Jahrhundert wurde an der Ost- und Nordseite ein zweiter Mauerring angelegt. Ein kleiner Rundturm mit Schießscharten deckte das Tor.']),()=>{
    S.ruin([[16.3,-28.1,17],[17.4,-23.8,22.6],[19,-17.6,23.4],[20.6,-11.2,22.8],[22,-5.8,20],[23.7,.9,13.6]],{thick:1,rough:.5,foot:8,sunk:2,holes:[[1,3.2,13.6,.8,1.9],[2,1.6,14.2,.7,2,true],[2,4.4,14.4,.7,2,true],[1,5.2,19.2,.4,.6],[2,3,19.4,.4,.6],[3,2,19,.4,.6]],dark:1})
    S.ruin([[13,-31.5,22.2],[12.6,-27.3,23.8],[12.3,-23.9,23.2]],{thick:.8,rough:.4,foot:17});S.ruin([[11.2,-46.2,20.4],[12,-41.6,22.6],[12.7,-37.1,22.2]],{thick:.9,rough:.4,foot:12})
    // The small tower, open towards the court.
    const ring=arc(13.9,-51.2,2.9,150,420,14);S.ruin(ring.map(([x,z],i)=>[x,z,[18.4,19.6,20,20.2,20,20.3,19.8,19.6,19.9,19.5,18.8,18.6,17.9,17.2,16.6][i]]),{thick:.9,rough:.35,foot:9,holes:[[3,.65,17.4,.5,.35],[6,.65,17.4,.5,.35],[9,.65,17.2,.5,.35]],dark:1})
    // The ring on the north side, with a window and the arch of a hearth.
    S.ruin([[11.6,-51.1,17.8],[9.3,-53.4,19],[6.5,-55,19.6],[3.2,-57.4,19.8],[.2,-58.9,20.2],[-2.3,-60,20.6],[-4.9,-60.7,20.4],[-7,-60.6,19.8],[-9.3,-60,18.4]].reverse(),{thick:.9,rough:.5,foot:10})
    S.ruin([[-4,-51.9,25],[1.5,-51.2,26.8],[5.7,-50,27.6],[7.9,-47.8,27.4],[9.2,-43.2,26.4],[10,-40,25],[9.3,-38.9,24.2]],{thick:1,rough:.5,foot:14,holes:[[1,2.2,24.4,.75,1.05],[0,2.8,23.6,.5,.35],[3,2.2,24.2,.5,.35]]})
    S.ruin([[-10,-59.4,17.4],[-11,-55.8,18.2]],{thick:1,rough:.4,foot:12})
    fence([[-9.3,-60],[-25.6,-54.7],[-25.3,-50.3],[-17,-41.3]])
  })

  /* ======== The rock ======== */
  k.using(story(['The Dragon’s Rock','Der Drachenfels'],['The trachyte of this hill was quarried since Roman times and went into Cologne Cathedral. Prussia bought the summit in 1836 to stop the quarry, one of the first cases of landscape protection. Since the falls of rock around 1970, beams of concrete and long steel anchors hold the cliff.','Der Trachyt dieses Berges wurde seit römischer Zeit gebrochen und am Kölner Dom verbaut. 1836 kaufte Preußen den Gipfel, um den Steinbruch zu beenden, ein früher Fall von Landschaftsschutz. Seit den Felsstürzen um 1970 halten Balken aus Beton und lange Stahlanker die Wand.']),()=>{
    const inks=['#aca290','#bab09f','#9a907f'],[a,b,c]=[S.crag,inks,TOP]
    a([[9.4,-9.4],[8,-16],[7,-26],[.6,-39],[-2,-49],[-19.4,-45],[-24.4,-40.4],[-26,-30],[-25.4,-21.6],[-23,-14.6],[-13,-5],[0,-3]],c.map(([x,z])=>[x+(-7-x)*.02,z+(-27-z)*.02]),7,28.4,b)
    a([[-40,-60],[-39,-50],[-34.4,-42],[-31.4,-33],[-35,-19],[-40,-11.6],[-36,-1],[-26,3.4],[-14,2],[-11,-7],[-20,-20],[-24,-40],[-22,-56],[-31,-66]],[...[[-36.2,-57],[-35.2,-50],[-30.4,-43],[-27.6,-34],[-31.2,-20],[-36.2,-12],[-33.2,-4],[-26,-.8],[-15.4,-1.2],[-12,-8]],[-20.4,-20],[-24.4,-40],[-22.4,-55],[-30,-61.6]],-5,11.6,b)
    // The ridge that comes down from the keep to the house.
    a([[1,2],[12,2],[16,-7],[8,-13],[-4,-11]],[[2.4,-7.4],[8,-6.6],[9.6,-9.4],[6.4,-12],[-2,-11]],8,26,b);a([[8,9],[19,8],[23,-1],[15,-8],[7,-5]],[[11,2.4],[16,2],[18,-2],[13.4,-6.4],[9,-4]],3,18.6,b);a([[17,13],[25,13],[29,5],[23,-3],[16,3]],[[19,8.6],[23,8.4],[25,4],[22,.6],[18.4,4]],.4,9.6,b)
    // The great buttress of 1855.
    k.using({ink:STONE,kind:ASHLAR},()=>{for(const [x,z,y0,y1,l] of [[-12,-7.8,5,12,7],[-11.2,-9,12,16,6.8],[-10.2,-10.4,16,20,6.6],[-9.4,-11.6,20,24.4,6.4]])k.solid(rect(frame(x,z,50),l,3.4),y0,y1)})
    loose('#cbc7bc',PLAIN,()=>{const beam=(q,y,h=.7)=>{for(let i=1;i<q.length;i++)k.beam(P(q[i-1],y),P(q[i],y),.7,h)};beam([[-21.4,-38.4],[-22.2,-30],[-21.4,-22.8]],25.4);for(const [x,z,y] of [[-23.6,-36,18],[-24,-32,18],[-24,-27,18],[-23.2,-23.6,18],[-22.4,-26,22.6],[-22.5,-33.6,22.6]])k.solid(rect(frame(x,z,4),1.1,.9),y-.5,y+.6);for(const [x,z,y] of [[-34.2,-18,3],[-37,-12,4],[-34.6,-6,3.4],[-29.8,-30,5.6],[-30.6,-37,5],[-36.2,-50,4.6]])k.solid(rect(frame(x,z,10),1.1,1),y-.5,y+.6)})
  })

  /* ======== Terrace, house and railway ======== */
  k.using(story(['House on the Drachenfels','Haus am Drachenfels'],['Travellers have been served below the summit since the 19th century. This house with its white walls and slate roof dates from the 1930s.','Unterhalb des Gipfels werden seit dem 19. Jahrhundert Reisende bewirtet. Dieses Haus mit weißen Mauern und Schieferdach stammt aus den 1930er-Jahren.']),()=>{
    const ring=turned(HOTEL),L=(a,b)=>face(HOTEL[a],HOTEL[b]);k.using({ink:WHITE,kind:PLASTER},()=>{k.solid(ring,-3,8.1);k.solid(arc(11.7,41.5,2.6,0,360,24),0,8.6)})
    R.slates(ring,8.1,[[19.6,46.6,13.6],[19.1,36,13.6],[19.4,30,13.5],[20.6,24.6,13.4]],{over:.6,own:ring.map(([,z])=>z>42.8?0:z>32?1:z>25?2:3)});R.cap(11.7,41.5,2.6,8.6,11.4,{n:24,turn:0,lip:.55,knob:0,foot:.2})
    const cas=(a=.85,b=1.35,more)=>w(a,b,{frame:['#b9a98f',.12],bars:[2,3,WHITE],...more}),shut=(f,u,y,a,b)=>R.shutters(f,u,y,a,b,['#39443c',null])
    const row=(f,us,y,green,own=cas())=>{dress(f,[[y,us,own]]);if(green)for(const u of us)shut(f,u,y,own.w,own.h)},even=(f,n)=>Array.from({length:n},(_,i)=>(i+.5)*f.long/n)
    const w1=L(9,10),w2=L(8,9),w3=L(7,8),e1=L(1,2),e2=L(2,3),e3=L(3,4),e4=L(4,5),s=L(10,0),nn=L(5,7)
    row(w1,[7,9.4,11.8,14].filter(u=>u<w1.long-.8),5.3,true);row(w2,[1.6,4.2,6.6],5.3,true);row(w3,even(w3,5),5.3,true);row(w1,[8,12],2,false);row(w3,even(w3,4),2,false);row(s,[2,4.4],5.2,false,cas(1,1.4,{bars:null,panes:'#b8a78f'}));row(s,[7.4,10.4],5.2,false)
    for(const [f,n] of [[e1,4],[e2,4],[e3,2],[e4,2]]){row(f,even(f,n),5.3,true);row(f,even(f,n),1.9,false,cas(1.1,1.8));const c=even(f,n);dress(f,[[-1.3,c,w(1.5,2.2,{kind:'segment',frame:['#b9a98f',.14],bars:[3,2,'#5d5148']})]])}row(nn,even(nn,5),5.3,true);row(nn,even(nn,4),2,false)
    // A balcony runs along the side to the valley of the railway.
    loose('#e6e3db',PLAIN,()=>{for(const f of [e2,e3,e4]){block(f,-.1,f.long+.1,4.3,4.5,1.25);block(f,-.1,f.long+.1,4.5,5.4,1.25,1.17);for(let u=.4;u<f.long;u+=2.6)block(f,u-.09,u+.09,3.5,4.3,1.1)}})
    for(const [q,y] of [[250,2],[250,5],[300,2],[300,5],[200,5]]){const a=q/57.2958,c=[11.7+Math.sin(a)*2.6,41.5-Math.cos(a)*2.6],t=[Math.cos(a)*.6,Math.sin(a)*.6],f=face([c[0]-t[0],c[1]-t[1]],[c[0]+t[0],c[1]+t[1]]);dress(f,[[y,[.6],cas(.62,1.25)]],.1);if(y>4)loose('#b9a98f',PLAIN,()=>block(f,.3,.9,7.2,7.8,.12))}
    // Bare stones look out of the plaster at the corners.
    loose('#a08f76',PLAIN,()=>{for(const [f,u] of [[s,.3],[s,s.long-.3],[w1,w1.long-.3],[e1,.3],[nn,.3],[nn,nn.long-.3],[w3,.3]])for(let i=0;i<13;i++)block(f,u-(i%2?.28:.46),u+(i%2?.28:.46),.2+i*.6,.62+i*.6,.05);for(const f of [w1,w2,w3,s])for(let i=0;i<Math.round(f.long*1.3);i++){const u=.8+roll()*(f.long-1.6),y=.4+roll()*7;block(f,u-.25,u+.25,y,y+.24,.035)}})
    const e=[8.1,13.5,6.4];for(const [f,n] of [[e1,2],[e2,5],[e3,2],[e4,2]])for(const u of even(f,n))R.gaube(f,u,9.3,1.5,.95,e,1);for(const [f,n] of [[w1,2],[w3,3]])for(const u of even(f,n))R.gaube(f,u+1,9.3,1.4,.9,e,1)
    m.chimney(15.6,50.6,82,9,13.8,{l:1.6,w:.9,flues:0,hat:false,ink:WHITE,box:1});m.chimney(20.2,41,84,12,14.6,{l:1.4,w:.8,flues:0,hat:false,ink:ROOF,box:1});m.chimney(21,28,84,12,14.6,{l:1.2,w:.8,flues:0,hat:false,ink:ROOF,box:1});loose('#5b6167',PLAIN,()=>{for(const u of [.2,s.long-.2])k.beam(P(s.at(u,.12),0),P(s.at(u,.12),8),.12)})
  })
  k.using(story(['Glass cube','Glaskubus'],['The glass restaurant of 2013 took the place of a much larger one of concrete from the 1970s.','Das gläserne Restaurant von 2013 trat an die Stelle eines viel größeren aus Beton von den 1970er-Jahren.']),()=>{
    const ring=turned([[27.4,58.7],[13.8,60.4],[15.5,74],[29.2,72.1]]),link=turned([[25.4,58.9],[24.9,53.2],[14.3,54.4],[14.9,60.3]]);k.using({ink:'#54595b',kind:PLASTER},()=>k.solid(link,0,6.2));k.using({ink:'#6d8f96',kind:GLASS},()=>k.solid(grow(ring,-.35),0,7.9));loose('#6f7a50',PLAIN,()=>k.lid(link,6.25))
    k.using({ink:CONCRETE,kind:PLASTER},()=>{k.solid(ring,7.7,8.5);k.solid(grow(ring,.05),-.1,.15)})
    for(let i=0;i<4;i++){const f=face(ring[i],ring[(i+1)%4]);const g=f.n[0]*(ring[i][0]-21.5)+f.n[1]*(ring[i][1]-66.3)>0?f:face(f.at(f.long),f.at(0)),n=6;k.using({ink:CONCRETE,kind:PLASTER},()=>{for(let j=0;j<=n;j++){const u=Math.max(.17,Math.min(g.long-.17,j*g.long/n));k.solid(rect(g.frame(u,-.2),.32,.5),0,7.8)}});loose('#d2d0c9',PLAIN,()=>block(g,0,g.long,3.05,3.4,-.1,-.36));loose('#4d5456',PLAIN,()=>{for(let j=0;j<n;j++)block(g,(j+.5)*g.long/n-.04,(j+.5)*g.long/n+.04,.1,3,-.28,-.36)})}
    loose('#8d9194',PLAIN,()=>k.lid(grow(ring,-.3),8.52));loose('#2c3a52',GLASS,()=>{const f=face(ring[0],ring[1]),g=face(ring[1],ring[2]),q=(a,b)=>[ring[0][0]+(ring[1][0]-ring[0][0])*a+(ring[2][0]-ring[1][0])*b,ring[0][1]+(ring[1][1]-ring[0][1])*a+(ring[2][1]-ring[1][1])*b];for(let i=0;i<7;i++)for(let j=0;j<5;j++){const a=.09+i*.12,b=.1+j*.165;k.solid(turned([q(a,b),q(a+.105,b),q(a+.105,b+.145),q(a,b+.145)]),8.6,8.68)}})
  })
  k.using(story(['Terrace','Aussichtsplateau'],['From here the view goes over the Rhine, the island of Nonnenwerth and as far as Cologne. Wide steps lead up to the garden of the house.','Von hier geht der Blick über den Rhein, die Insel Nonnenwerth und bis nach Köln. Breite Stufen führen zum Garten des Hauses hinauf.']),()=>{
    const wall=(path,ink='#cbc6ba')=>R.rampart(path,ground,{ink,thick:.6,sunk:3});wall([[-24,73.8,1],[-10,79.1,1],[-8.6,79.6,.9]]);wall([[-7,80.2,.9],[12.5,87.6,1],[14.4,85.6,1],[38.4,81.3,1]]);wall([[-21,65.5,.8],[-24,73.8,.8],[-30.2,76.2,.8],[-35.3,72.9,.8],[-36.6,68.2,.8],[-32.1,63.1,.8],[-25,61.3,.8],[-21,60.4,.8]]);wall([[-18.1,59.6,1],[-8.3,51.9,1.4],[-5.6,47.9,2.4],[-3.5,39.2,2.4],[-2.6,34,2.4],[-5.5,27.5,2.4],[-15.6,18.1,2.4],[-18.1,18.5,2.4],[-22.6,11.7,2.4],[-23.5,8.4,2.6]],STONE)
    wall([[-23.5,8.4,2.6],[-10.9,7.8,3],[8.9,12.7,3],[17.1,10.7,3],[30.7,13.7,2.4]],STONE);fence([[-24,73.8,.9],[-30.2,76.2,.7],[-35.3,72.9,.7],[-36.6,68.2,.7],[-32.1,63.1,.7]],.7)
    loose('#a5a19a',PAVING,()=>{k.lid(turned(PLAZA),.07);k.lid(turned(GARDEN),1.57);k.solid(turned(EAST),-2.4,1.18);for(let i=0;i<9;i++)R.up([ROAD[i],ROAD[i+1],ROAD[19-i-1],ROAD[19-i]].map(([x,z])=>[x,grade(z)+.1,z]))});loose('#eceae3',PLAIN,()=>{for(let i=0;i<3;i++){const z=58.6+i*3,x=[-9,-11.5,-14][i],d=i*1.3;k.solid(turned([[13.6,z+.4],[x,z-2.6+d],[x-.4,z-2+d],[13.8,z+1.3]]),0,1.35-i*.45);k.solid(turned([[13.8,60.2],[x+4,z-2.4+d],[x,z-2.2+d],[13.8,z+.6]]),0,1.3-i*.45)}})
    // Stairs along the glass house and sunshades on both sides of the old one.
    k.using({ink:CONCRETE,kind:PLASTER},()=>{for(let i=0;i<9;i++)k.solid(rect(frame(30.6+i*.12,59.4+i*.95,173),.97,2.4),-2,1.4-i*.16)})
    const shade=(x,z,r,h=3,ink='#eeebe3')=>{const y=ground(x,z);loose('#8d9092',PLAIN,()=>k.cone(x,z,.06,.06,y,y+h+.6,6));loose(ink,CLOTH,()=>{k.cone(x,z,r,.06,y+h,y+h+.8,4);k.cone(x,z,r*.98,r,y+h-.25,y+h,4)});loose('#6f5b46',PLAIN,()=>{for(const [a,b] of [[1.1,.6],[-1.1,-.5],[.2,1.4]]){k.solid(arc(x+a,z+b,.42,0,360,8),y+.7,y+.76);k.cone(x+a,z+b,.05,.05,y,y+.7,5);for(const c of [-.7,.7])k.solid(rect(frame(x+a+c,z+b,0),.4,.4),y+.4,y+.46)}})}
    for(const [x,z] of [[5.9,21.7],[4.5,30.5],[4.4,40.3]])shade(x,z,3.1);for(const [x,z] of [[-2,19],[-8,14],[1,15]])shade(x,z,2);loose('#e7e4db',CLOTH,()=>{for(const [x,z] of [[32.4,33],[35.4,31],[33,38],[36,36.6]])k.cone(x,z,.1,.28,ground(x,z)+1,ground(x,z)+3.4,6)})
    loose('#d2452d',PLAIN,()=>{for(const x of [9.9,10.9]){k.beam([x,1.5,63.2],[x-.3,2.9,63.4],.35);k.beam([x-.3,2.9,63.4],[x+.2,3.9,63.1],.45,.3)}})
    for(let i=0;i<26;i++){const x=-26+roll()*50,z=56+roll()*24;if(within(PLAZA,x,z)&&!(x>12&&z<76))p.person(x,z,undefined,{coat:['#8a5a4a','#4f6a86','#c0b49a','#5b6b50','#b04a3c'][i%5]})}for(const [x,z] of [[4,-14.6],[-14,-30],[-16.6,-26],[-9,-36],[-15.6,-34],[2.6,-22]])p.person(x,z,undefined,{coat:'#4f6a86'})
  })
  k.using(story(['Monument of 1857','Denkmal von 1857'],['A Gothic pillar for the volunteers of the wars against Napoleon, designed by Ernst Friedrich Zwirner, master builder of Cologne Cathedral. Its slender spire is lost.','Ein gotischer Pfeiler für die Freiwilligen der Kriege gegen Napoleon, entworfen von Ernst Friedrich Zwirner, dem Kölner Dombaumeister. Seine schlanke Spitze ist verloren.']),()=>{
    const x=-29.6,z=69,f=frame(x,z,20),o=(s,e=0)=>rect(f,s,s+e);k.using({ink:'#b59f7c',kind:ASHLAR},()=>{k.solid(rect(f,3.4,3.4),-.3,.35);k.solid(rect(f,2.7,2.7),.3,.8);k.solid(o(1.9),.8,3.2);k.solid(o(2.15),3.2,3.45);k.solid(o(1.45),3.4,9.6);k.solid(rect(f,1,1.2),9.5,10.4);k.solid(rect(f,.55,.7),10.3,10.9)})
    k.using({ink:'#a8926f',kind:ASHLAR},()=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const c=rect(f,1.9,1.9)[(a>0?1:0)+(b>0?a>0?1:3:0)],g=frame(...c,65);k.solid(rect(g,.5,.5),.7,6.4);k.cone(...c,.34,.04,6.4,7.8,4)}});loose('#6f6350',PLAIN,()=>{const r=turned(o(1.45));r.forEach((q,i)=>{const g=face(q,r[(i+1)%4]),h=g.n[0]*(q[0]-x)+g.n[1]*(q[1]-z)>0?g:face(g.at(g.long),g.at(0));for(const u of [.45,1])block(h,u-.13,u+.13,4.2,8.6,.03);block(h,.2,1.25,8.9,9.15,.12)})})
  })
  k.using(story(['Rack railway','Drachenfelsbahn'],['The oldest rack railway in Germany that is still running has climbed from Königswinter to the terrace since 1883.','Die älteste noch betriebene Zahnradbahn Deutschlands fährt seit 1883 von Königswinter zur Terrasse hinauf.']),()=>{
    const way=RAIL.map(([x,z])=>[x,z,z>-100?grade(z)+.2:Math.min(grade(z)+.15,ground(x,z)+.6)]);loose('#8b8478',EARTH,()=>{for(let i=1;i<way.length;i++){const [a,b]=[way[i-1],way[i]],f=face(a,b),q=(u,e,y)=>P(f.at(u,e),y);R.up([q(0,2,a[2]),q(f.long,2,b[2]),q(f.long,-2,b[2]),q(0,-2,a[2])])}})
    loose('#5d5046',WOOD,()=>{for(let i=1;i<9;i++){const [a,b]=[way[i-1],way[i]],f=face(a,b);for(let u=.4;u<f.long;u+=.9){const y=a[2]+(b[2]-a[2])*u/f.long;k.beam(P(f.at(u,.9),y+.06),P(f.at(u,-.9),y+.06),.22,.12)}}});loose('#6f6a66',IRON,()=>{for(let i=1;i<way.length;i++){const [a,b]=[way[i-1],way[i]],f=face(a,b);for(const e of [-.5,0,.5])k.beam(P(f.at(0,e),a[2]+.2),P(f.at(f.long,e),b[2]+.2),e?.08:.16,.14)}})
    loose('#d8d6cf',PLAIN,()=>{for(const [x,z] of [[57.6,30],[58,14],[58.2,-4],[58.4,-22],[58,-40]])k.cone(x,z,.13,.09,grade(z)-1,grade(z)+6.4,7)})
    // The wall under the track, with its blind arches.
    const out=[[54.2,57.2],[56.4,31],[57.4,8.6],[58.4,-15.4],[58,-39.4]];k.using({ink:STONE,kind:RUBBLE},()=>{for(let i=1;i<out.length;i++){const f=face(out[i-1],out[i]);if(f.long)k.solid(rect(f.frame(f.long/2,0),f.long+.4,.9),-22,grade((out[i-1][1]+out[i][1])/2)+(i>3?-1.4:-.1))}})
    loose('#5b544a',PLAIN,()=>{for(let i=1;i<4;i++){const f=face(out[i],out[i-1]);for(let u=2.4;u<f.long-2;u+=4.2){const y=grade(f.at(u)[1])-1,q=(a,b)=>P(f.at(u+a,.5),b);k.polygon([q(-1.4,y-4),q(1.4,y-4),...Array.from({length:9},(_,j)=>q(Math.cos(j/8*Math.PI)*1.4,y-1.4+Math.sin(j/8*Math.PI)*1.4))])}}})
    R.rampart([[43,25.3,1.4],[45.1,23.8,1.4],[46.1,17.7,1.4],[48.5,-7.5,-.6],[46.8,-26.1,-3.4],[44.3,-50.3,-6.6],[38.4,-77.1,-9.6],[32.2,-92.9,-11]],ground,{ink:STONE,thick:.7});R.rampart([[30.2,47.3,1.6],[33.6,46.5,1.4],[33.3,43.8,1.4],[36.3,43.1,1.2],[38.9,39.6,1.2],[41.7,29.8,1.2],[43,25.3,1.4]],ground,{ink:'#d6d3ca',thick:.4})
  })
  k.using(story(['Station','Bergstation'],['A roof of white beams links the upper station with the terrace.','Ein Dach aus weißen Balken verbindet die Bergstation mit der Terrasse.']),()=>{
    const row=[[39.2,80.4],[44.9,60.6],[49.8,56.4]],a=[47.1,55.8],b=[43.4,54.8],c=[35.3,80.5],d=[38.4,81.3],f=face([35.9,80.6],[43.8,55.2]),g=face([38.6,81.2],[46.6,56]);k.using({ink:'#f1efe9',kind:PLASTER},()=>{k.solid(rect(frame(37.2,79.8,17),2.6,3.3),-12,4.3);k.solid(turned([[36.6,80.8],[38.6,81.4],[44.4,62.8],[51.8,57.2],[49.8,63.8],[44.2,62.4]].slice(0,4).concat([[46,55.6],[43.4,60]])),-12,-.2)
      for(const h of [f,g]){for(let i=0;i<=6;i++)k.solid(rect(h.frame(1+i*(h.long-2)/6,0),.45,.45),-.3,3.9);k.solid(rect(h.frame(h.long/2),h.long,.5),3.8,4.3)}for(let i=0;i<=6;i++)k.beam(P(f.at(1+i*(f.long-2)/6),4.05),P(g.at(1+i*(g.long-2)/6),4.05),.4,.45);k.solid(turned([[43.4,54.8],[45,49.4],[52.4,51.4],[51,58]]),3.8,4.3);for(const [x,z] of [[45.4,50.2],[51.6,52],[50.6,57.2]])k.solid(rect(frame(x,z,17),.4,.4),-1.6,3.9)});row.length=0
  })

  /* ======== Wood and river ======== */
  const greens=['#5b763b','#4f6a34','#68813f','#738b45','#466030'],free=(x,z)=>!within(grow(turned(EAST),1.5),x,z)&&!within(grow(turned(PLAZA),2),x,z)&&!within(grow(turned(GARDEN),2),x,z)&&!within(grow(turned(ROAD),2.5),x,z)&&!within(grow(turned(TOP),2.5),x,z)&&nearest(RAIL,x,z).d>4&&WALKS.every(q=>nearest(q,x,z).d>1.8)&&!within(RIVER,x,z),steep=(x,z)=>Math.hypot(ground(x+2,z)-ground(x-2,z),ground(x,z+2)-ground(x,z-2))/4
  const bare=[[[-44,-24],[-25,-41],[-20,-20],[-12,-8],[2,-3],[26,8],[24,12],[4,8],[-20,1],[-38,2]],[[22,-30],[8,-60],[-14,-62],[-26,-50],[-20,-40],[10,-10],[24,2]]],rows=[[-200,364],[-187,391],[-143,389],[-71,404],[-2,469],[30,434],[88,416],[125,387],[104,309],[53,309],[-99,258],[-162,258],[-164,301]]
  for(const [n,from,to] of [[420,14,75],[620,60,170],[800,150,560]])for(let i=0,c=0;i<n*4&&c<n;i++){const a=roll()*6.2832,d=Math.sqrt(from*from+roll()*(to*to-from*from)),x=2+Math.cos(a)*d,z=-8+Math.sin(a)*d;if(!free(x,z)||steep(x,z)>1.4||bare.some(r=>within(r,x,z))||within(rows,x,z))continue;p.tree(x,z,{kind:'crown',h:from>100?14+roll()*9:from>50?9+roll()*7:6+roll()*4.5,ink:greens[Math.floor(roll()*5)]});c++}
  for(const [x,z,h] of [[-20,62.4,9],[-11,49.4,10],[-7,44,8],[-9,30,10],[-20,24,8],[-19,-47.6,7],[-8,-56,8],[7,-53,7],[14,-36,7],[15,-26,6],[9.6,-19,5],[-12,-47.4,4],[30,8,6]])p.tree(x,z,{h,ink:greens[Math.floor(roll()*5)]})
  for(const [x,z,h] of [[-14,-14,3],[-21,-17,3.4],[-23,-42,3.4],[6,-8,2.6],[11,-13,3],[17,0,2.6],[-26,-30,3.4],[-29,-22,4],[-30,-8,4],[-28,-44,5],[-24,-3,5]])p.tree(x,z,{kind:'bush',h,ink:'#6f8347'})
  // The vineyards on the southern slope.
  loose('#7f9148',LEAVES,()=>{for(let i=0;i<19;i++){const z=264+i*8;for(let x=-195;x<120;x+=12)if(within(rows,x,z)&&within(rows,x+11,z)){const a=ground(x,z),b=ground(x+11,z);k.beam([x,a+.7,z],[x+11,b+.7,z],1,1.5)}}})
  loose('#b3a78f',EARTH,()=>{for(const q of WALKS)for(let i=1;i<q.length;i++){const f=face(q[i-1],q[i]),n=Math.max(1,Math.round(f.long/4));for(let j=0;j<n;j++){const u=j*f.long/n,v=(j+1)*f.long/n,h=t=>Math.max(ground(...f.at(t)),ground(...f.at(t,1)),ground(...f.at(t,-1)))+.07;R.up([P(f.at(u,1),h(u)),P(f.at(v,1),h(v)),P(f.at(v,-1),h(v)),P(f.at(u,-1),h(u))])}}})
  loose('#5a7074',WATER,()=>k.lid(turned(RIVER),-240))
}

export const castle={
  id:'drachenfels',name:['Drachenfels','Drachenfels'],place:['Königswinter, Germany','Königswinter, Deutschland'],spot:[7.2102,50.665],zero:290,dem:'drachenfels',usual:2025,seed:9,reach:110,farthest:1400,haze:.0001,air:['#7fa8d2','#dbe4e8'],sun:[222,38],
  soil:{uGrass:'#586f3b',uDry:'#77824d',uSoil:'#82765f',uRock:'#a99e8a',uTree:'#3f5730'},
  stages:[[2025,['Today','Heute'],['The keep and the walls of the hall stand as ruins on the rock. The terrace below was laid out anew in 2013.','Bergfried und Mauern des Palas stehen als Ruinen auf dem Fels. Die Terrasse darunter wurde 2013 neu angelegt.']]],
  home:[[4,16,0],205,16,170],cover:[[-4,26,-16],214,12,110],mini:{view:[[0,16,5],205,20,200],foot:-6},cuts:[],
  sights:[[['Keep from the terrace','Bergfried von der Terrasse'],[-4,34,-22],196,-4,62],[['Keep from the court','Bergfried vom Hof'],[-6,38,-21],352,10,44],[['Hall and keep from the east','Palas und Bergfried von Osten'],[-4,33,-30],62,22,70],[['The cliff towards the Rhine','Die Felswand zum Rhein'],[-14,18,-24],262,6,110],[['Terrace, house and monument','Terrasse, Haus und Denkmal'],[4,4,50],186,24,105],[['View over the Rhine','Blick über den Rhein'],[-10,20,-10],70,14,210]],
  themes:[['g',['History of Germany','Geschichte Deutschlands']]],
  story:[
    ['Archbishop Arnold I of Cologne began the castle after 1138 to guard the south of his lands. Around 1149 it passed to the collegiate church of St Cassius in Bonn.','Erzbischof Arnold I. von Köln begann die Burg nach 1138, um den Süden seines Landes zu sichern. Um 1149 ging sie an das Bonner Cassiusstift.'],
    ['Burgraves who called themselves after the Drachenfels lived here from 1176 to 1530. They grew rich from the quarries on the hill, whose trachyte went into Cologne Cathedral.','Von 1176 bis 1530 saßen hier Burggrafen, die sich nach dem Drachenfels nannten. Reich wurden sie durch die Steinbrüche am Berg, deren Trachyt am Kölner Dom verbaut wurde.'],
    ['In the Thirty Years’ War the castle was damaged in 1634 and then razed. It was never rebuilt. Around 1788 walls fell down the cliff that the quarries had undermined.','Im Dreißigjährigen Krieg wurde die Burg 1634 beschädigt und dann geschleift. Sie wurde nie wieder aufgebaut. Um 1788 stürzten Mauern den Hang hinab, den die Steinbrüche untergraben hatten.'],
    ['Legend says that Siegfried slew his dragon here. Byron and the Romantics made the ruin famous. In 1836 Prussia bought the summit to save it.','Der Sage nach erschlug Siegfried hier den Drachen. Byron und die Romantiker machten die Ruine berühmt. 1836 kaufte Preußen den Gipfel, um ihn zu retten.']],
  about:['The outlines of walls, paths and houses follow OpenStreetMap. The size of the keep is that given in books. Heights, windows and broken tops were read off some forty photographs from the air, the Rhine, the terrace and the court, to about one metre. There is no survey behind this model: the heights of the paths and ledges, the shape of the rock and the walls hidden by trees are estimated.','Die Umrisse von Mauern, Wegen und Häusern folgen OpenStreetMap. Die Größe des Bergfrieds ist die in der Literatur genannte. Höhen, Fenster und abgebrochene Kronen wurden an rund vierzig Fotografien aus der Luft, vom Rhein, von der Terrasse und vom Hof abgelesen, auf etwa einen Meter. Eine Vermessung liegt dem Modell nicht zugrunde: Die Höhen der Wege und Absätze, die Form des Felsens und die von Bäumen verdeckten Mauern sind geschätzt.'],
  sources:[['KuLaDig: Drachenfels Castle','https://www.kuladig.de/Objektansicht/O-73681-20130909-3'],['Burgen-web: Burg Drachenfels','https://www.burgen-web.de/burgdrachenfels.pdf'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright'],['Copernicus DEM GLO-30, © DLR e.V. 2010-2014 and Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM']],
  land,build
}
