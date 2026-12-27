import {arc,area,ASHLAR,frame,grow,IRON,PAVING,PLAIN,RUBBLE,TILES,WOOD,within} from './kit.js'
import {face,mason} from './facade.js'
import {apart,fort} from './fort.js'
import {props} from './props.js'
import {ruins} from './ruin.js'
import {drawTown,townOf} from './town.js'
import around from './towns/kolossi.js'

// Kolossi. Outlines of tower, courts, sugar mill and aqueduct from OpenStreetMap (ODbL). The four walls of the tower were read from
// photographs laid flat with a grid in metres. Level 0 is the ground before the southern wall of the tower.
const town=townOf(around),turn=r=>area(r)<0?r:[...r].reverse()
const E=[.9952,-.0976],S=[.0976,.9952],T=(u,v)=>[-.3+E[0]*u+S[0]*v,-.1+E[1]*u+S[1]*v],NW=T(-8.05,-8),NE=T(8.05,-8),SE=T(8.05,8),SW=T(-8.05,8)
const SITE=[[-30,-24],[2,-33],[27,-40],[58,-40],[71,22],[64,30],[30,43],[-2,58],[-18,62],[-26,30]],MILL=[[54.2,3.1],[46.2,5.8],[54.1,28.8],[62.1,26.1]]
export function land(x,z,natural){
  const fall=-Math.max(0,x-24)*.045-Math.max(0,z-30)*.05+Math.max(0,-z-16)*.03
  if(within(SITE,x,z))return fall
  const d=apart(SITE,x,z);return d>70?natural:fall+(natural-fall)*(d/70)**1.4
}

export function build(k,ground){
  const {person,tree}=props(k,ground),{hole}=fort(k,ground),{wall,line}=ruins(k,ground),{roll}=k,u=k.using
  const HONEY='#d3b78a',WORN='#948c7b',PALE='#ddcaa2',GREY='#a79c86',FLOOR='#c9b48c',m=mason(k,{stone:HONEY,trim:PALE,metal:'#4b4a48'}),{block,arch,loose}=m
  const named=(name,text,draw)=>u({item:{name,text}},draw),R=(f,a,b,c,d)=>turn([f.at(a,c),f.at(b,c),f.at(b,d),f.at(a,d)]),q=(f,v,y,o)=>{const [x,z]=f.at(v,o);return [x,y,z]}
  const south=face(SW,SE),east=face(SE,NE),north=face(NE,NW),west=face(NW,SW),SIDES=[south,east,north,west]

  named(['Tower','Turm'],['Louis de Magnac, grand commander of the Hospitallers on Cyprus, had this tower built in the 1450s on the place of an older castle. It is about 16 metres square and 20 metres high, with walls more than a metre thick. From here the order ran its richest estate, with sugar and wine.','Louis de Magnac, Großkomtur der Johanniter auf Zypern, ließ diesen Turm in den 1450er Jahren an der Stelle einer älteren Burg bauen. Er misst etwa 16 Meter im Quadrat und ist 20 Meter hoch, seine Mauern sind über einen Meter stark. Von hier verwaltete der Orden sein reichstes Gut mit Zucker und Wein.'],()=>{
    // Windows: face, along, sill, width, height, kind.
    const list=[
      [south,3.7,12.5,.85,1.05,'segment'],[south,9.35,12.5,.9,1.05,'segment'],[south,4.9,7.5,.5,.6,'rect'],[south,14.35,15.3,.16,.9,'rect'],[south,7.5,15.9,.32,.32,'rect'],[south,10.3,14,.32,.32,'rect'],[south,12.2,12.9,.32,.32,'rect'],[south,14.45,11.5,.32,.32,'rect'],
      [west,4.6,12.1,.8,1.35,'segment'],[west,12.9,12.1,.7,1.35,'segment'],[west,5.3,16.1,.55,.6,'rect'],[west,11.85,16.1,.55,.55,'rect'],[west,4.2,5.2,.8,.75,'rect'],[west,12,5.2,.75,.7,'rect'],[west,4.3,2,.2,.85,'rect'],
      [north,3.3,12.1,.7,1.15,'segment'],[north,12.3,12.1,.85,1.15,'segment'],[north,9.7,12,.6,1,'rect'],[north,4.6,9.2,.5,.6,'rect'],[north,10.9,9,.55,.7,'rect'],[north,4.7,5.6,.6,.6,'rect'],[north,11.4,5.3,.75,.6,'rect'],
      [east,5,12.1,.8,1.3,'segment'],[east,11.4,12.1,.9,1.3,'segment'],[east,6.5,5.5,.7,1.3,'segment'],[east,5.1,16.2,.5,.55,'rect'],[east,11.5,16.1,.5,.55,'rect'],[east,2.9,9.6,.14,.75,'rect'],[east,9.2,9.8,.14,.7,'rect']
    ],door=[[south.at(9.75),4.9,'segment',1.05,1.95,.9,'door']]
    const open=(lo,hi)=>list.filter(w=>w[2]>=lo&&w[2]+w[4]<hi).map(([f,v,y,w,h,kind])=>[f.at(v),y,kind,w,h,.75,'dark'])
    const K=turn([NW,NE,SE,SW])
    u({ink:HONEY,kind:ASHLAR},()=>{k.solid(K,-1.5,10.72,{openings:[...open(0,10.7),...door]});k.solid(K,10.72,17.7,{openings:open(10.7,17.7),top:[FLOOR,PAVING]})})
    // The paler course all round.
    loose(PALE,PLAIN,()=>{for(const f of SIDES)block(f,-.03,f.long+.03,10.72,11,.035)})
    for(const [f,v,y,w,h,kind] of list)if(kind==='segment')loose(PALE,PLAIN,()=>{arch(f,v,y,y+h-w*.32,w/2,.2,.04,8,14,166);block(f,v-w/2-.2,v+w/2+.2,y-.24,y,.14,-.1,.06);if(f===south||f===east)for(const s of [-1,1])block(f,v+s*(w/2+.02)-.1,v+s*(w/2+.02)+.1,y-.5,y-.24,.14,-.1,.02)});else if(w>.45)loose(PALE,PLAIN,()=>{block(f,v-w/2-.22,v+w/2+.22,y+h,y+h+.24,.025);block(f,v-w/2-.16,v+w/2+.16,y-.18,y,.04)})
    // The sides to the rain are dark grey, most of all high up and where a spout let the water run down.
    const dark=(f,y0,y1,ink,mark=[],o=.03)=>u({ink,kind:ASHLAR,loose:true},()=>{const g=f.frame(0,o/2-.02),cut=(v,y,w,h,kind)=>(kind==='segment'?[[-w/2,0],[w/2,0],[w/2,h-w*.3],[w*.25,h-.05],[-w*.25,h-.05],[-w/2,h-w*.3]]:[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]]).map(([a,b])=>[v+a,y+b]);k.plate(g,mark.length?mark:[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],mark.length?[]:list.filter(w=>w[0]===f&&w[2]>y0&&w[2]+w[4]<y1).map(([,v,y,w,h,kind])=>cut(v,y,w,h,kind)),o)})
    dark(west,11.02,17.7,'#9d9584');dark(west,4.6,10.7,'#b3a68c');dark(north,11.02,17.7,'#a0977f');dark(west,0,0,'#6e6a60',[[8.25,3],[8.9,1.6],[9.3,5],[9.5,11],[9.7,17.7],[8,17.7],[8.15,11]],.05)
    // Holes left by the scaffold, and by the beams of a building that leaned against the eastern wall.
    for(const [v,y] of [[1.3,4.3],[4.1,4.2],[6.9,4],[9.3,3.8],[12.5,3.7]])hole(north,v,y,.2,.24);for(let i=0;i<5;i++)hole(east,10.3+i*.62,3.8,.2,.24)
    // Spouts, and the dark streak of the water below that on the west.
    loose(GREY,PLAIN,()=>{for(const [f,v] of [[south,12.7],[west,8.7],[east,8.2],[north,5.4]])block(f,v-.14,v+.14,17.95,18.2,.7)});
    // Corbels of a latrine in the north.
    loose(WORN,PLAIN,()=>{for(const v of [7.95,8.75,9.55]){block(north,v-.13,v+.13,17.3,17.7,.35);block(north,v-.13,v+.13,17.65,18.1,.7)}block(north,7.8,9.7,18.1,18.35,.75)})
    // Vaulted rooms: three stores, two halls and two chambers above each other.
    const N=Math.atan2(-S[0],S[1])*57.2958,room=(v,z,l,w,y,s,c,more)=>{const [x,g]=T(v,z);k.vault(frame(x,g,more?.across?N+90:N),l,w,y,s,c,more)},stone={ink:'#d8c39a',kind:ASHLAR}
    u(stone,()=>{for(const v of [-4.7,0,4.7])room(v,0,13.4,3.9,.1,1.7,4.2);for(const z of [-3.55,3.55])room(-.4,z,12.6,6,4.9,6.9,10.1,{across:true});for(const v of [-3.55,3.55])room(v,0,13.2,6,10.75,12.6,17.1)})
    u({part:'core'},()=>{
      // Fireplaces of the upper chambers, a lily of the Magnac arms on their hoods.
      for(const v of [-3.55,3.55]){const s=Math.sign(v),f=face(T(s*.62,-s*1.5),T(s*.62,s*1.5)),b=(a,c,y0,y1,o,low)=>u({ink:PALE,kind:PLAIN},()=>block(f,a,c,y0,y1,o,-.05,low));b(.25,.6,10.75,12.4,.5);b(2.4,2.75,10.75,12.4,.5);b(.15,2.85,12.4,12.75,.62);b(.45,2.55,12.75,15,.12,.5)}
      u({ink:'#8d6a45',kind:WOOD},()=>{for(const z of [-3.55,3.55])for(let i=0;i<3;i++){const [x,g]=T(-4+i*3,z);k.solid(turn([[x-.9,g-.35],[x+.9,g-.35],[x+.9,g+.35],[x-.9,g+.35]]),5.55,5.65);k.solid(turn([[x-.08,g-.25],[x+.08,g-.25],[x+.08,g+.25],[x-.08,g+.25]]),4.9,5.55)}})
      u({ink:'#a5532f',kind:PLAIN},()=>{for(const v of [-4.7,0,4.7])for(let i=0;i<5;i++){const [x,g]=T(v+(i%2?1.2:-1.2),-5+i*2.3);k.cone(x,g,.12,.36,.1,.75,9);k.cone(x,g,.36,.14,.75,1.15,9)}})
    })
    // Merlons with a square hole each and a walled breast.
    const merlons=(f,ink,breast,bits)=>{u({ink,kind:ASHLAR},()=>{for(const [a,b] of breast)k.solid(R(f,a,b,0,-.5),17.6,18.95);for(const [a,b,h=19.85] of bits)k.solid(R(f,a,b,0,-.5),18.9,h)});for(const [a,b] of bits)if(b-a<4)hole(f,(a+b)/2,19.1,.2,.22)}
    merlons(south,HONEY,[[0,16.1]],[[0,3.3],[3.6,5.4],[5.8,7.4],[11.6,12.3]])
    merlons(west,WORN,[[.5,15.5]],[[.5,3.1],[3.95,5.75],[6.6,8.3],[9.15,10.9],[11.75,12.9],[13.5,15.5]])
    merlons(north,WORN,[[.5,16.1]],[[.5,2.9],[3.7,5.2],[5.9,7.2],[7.9,8.8],[9.5,10.1],[10.7,12.1],[12.9,16.1]])
    merlons(east,HONEY,[[.5,16]],[[4.7,6.3],[7.1,8.7],[9.5,11.1],[11.9,13],[13.6,16]])
    // The head of the spiral stair stands a little higher.
    const head=turn([T(4.6,4.6),T(7.55,4.6),T(7.55,7.5),T(4.6,7.5)]);u({ink:HONEY,kind:ASHLAR},()=>{k.solid(head,17.65,20.4,{openings:[[T(4.6,6),17.75,'segment',.8,1.8,.4,'door']]});k.solid(R(south,13.1,16.1,0,-.5),18.9,20.7);k.solid(R(east,.5,3.6,0,-.5),18.9,20.6)});hole(south,14.6,19.6,.2,.22)
  })
  named(['Door and murder box','Tür und Wehrerker'],['The way in lies on the first floor and could be closed by a small drawbridge, whose chains ran through two holes. From the box high above, defenders could drop stones on anyone at the door.','Der Eingang liegt im ersten Stock und ließ sich mit einer kleinen Zugbrücke schließen, deren Ketten durch zwei Löcher liefen. Aus dem Erker hoch darüber konnten Verteidiger Steine auf jeden werfen, der vor der Tür stand.'],()=>{
    // The frame into which the drawbridge closed.
    loose(PALE,ASHLAR,()=>{block(south,8.75,9.05,4.6,7.95,.08);block(south,10.45,10.75,4.6,7.95,.08);block(south,8.75,10.75,7.7,7.98,.1);arch(south,9.75,4.9,6.4,.52,.18,.05,8,10,170)});for(const v of [9.22,10.28])hole(south,v,7.3,.16,.16)
    // The box: six stepped corbels, small pointed arches between them, a twisted cord and a plain wall.
    loose(HONEY,PLAIN,()=>{const a=7.9,b=11.6,e=(b-a-.3)/5;for(let i=0;i<6;i++){const v=a+.15+i*e;for(let j=0;j<3;j++)block(south,v-.15,v+.15,16.2+j*.5,16.72+j*.5,.42*(j+1),-.1,.42*(j+1)-.24)
      if(i<5){const c=v+e/2,w=e/2-.15,p=(s,y,o)=>q(south,c+s,y,o),A=[[-w,17.7],[-w*.72,17.92],[-w*.4,17.9],[0,18.14],[w*.4,17.9],[w*.72,17.92],[w,17.7]];for(let j=0;j<6;j++){const [s,y]=A[j],[t,g]=A[j+1];k.quad(p(s,y,1.26),p(t,g,1.26),p(t,18.3,1.26),p(s,18.3,1.26));k.quad(p(s,y,1.26),p(s,y,.9),p(t,g,.9),p(t,g,1.26))}}}
      block(south,a,b,18.28,18.42,1.36,.9);for(let i=0;i<14;i++)block(south,a+i*.264,a+i*.264+.17,18.3,18.4,1.4,1.3)})
    u({ink:HONEY,kind:ASHLAR,loose:true},()=>{block(south,7.9,11.6,18.4,19.75,1.28,.9);block(south,7.9,8.25,18.4,19.75,1.28,-.5);block(south,11.25,11.6,18.4,19.75,1.28,-.5)})
    // Stone flight of today and the bridge to the door.
    const [dx,dz]=south.at(9.75),a=[.55,19.8],b=[dx-.35,10.9];u({ink:'#cfb88d',kind:RUBBLE},()=>{k.stairs([...a,0],[...b,4.85],2.1);const f=face([b[0]-1.05,b[1]+.02],[b[0]+1.05,b[1]+.02]);k.solid(R(f,0,2.1,.02,-1),-.6,4.85)})
    u({ink:'#7a6049',kind:WOOD},()=>k.solid(turn([[dx-1.1,dz+.05],[dx+.75,dz+.05],[dx+.75,10],[dx-1.1,10]]),4.68,4.88))
    loose('#3f3d3a',IRON,()=>{for(const s of [-1,1]){const p=(t,h)=>[a[0]+(b[0]-a[0])*t+s,4.85*t+h,a[1]+(b[1]-a[1])*t];k.beam(p(0,1),p(1,1),.05);k.beam(p(0,.55),p(1,.55),.03);for(let i=0;i<=7;i++)k.beam(p(i/7,.05),p(i/7,1),.035);k.beam(p(1,1),[dx+(s<0?-1.05:.7),5.85,dz+.1],.05)}})
  })
  named(['Coats of arms','Wappen'],['On the eastern wall a frame in the shape of a cross holds coats of arms: in the middle that of the kings of Cyprus, beside it those of two grand masters of the Hospitallers, below that of Louis de Magnac.','An der Ostwand fasst ein kreuzförmiger Rahmen Wappen ein: in der Mitte das der Könige von Zypern, daneben die zweier Großmeister der Johanniter, darunter das von Louis de Magnac.'],()=>{
    const c=7.1,y=8.8,cross=(a,b,o)=>[[-a/3,0],[a/3,0],[a/3,b/3],[a,b/3],[a,b*.68],[a/3,b*.68],[a/3,b],[-a/3,b],[-a/3,b*.68],[-a,b*.68],[-a,b/3],[-a/3,b/3]].map(([s,t])=>q(east,c+s,y+t,o))
    loose(PALE,PLAIN,()=>{const A=cross(.86,1.86,.02),edges=A.length;for(let i=0;i<edges;i++){const a=A[i],b=A[(i+1)%edges];k.beam(a,b,.13)}});loose('#e6d9ba',PLAIN,()=>{for(const [s,t,w,h] of [[0,1.45,.38,.34],[0,.92,.42,.5],[-.56,.95,.36,.46],[.56,.95,.36,.46],[0,.3,.36,.44]])k.polygon([[-w/2,h/2],[-w/2,-h*.1],[0,-h/2],[w/2,-h*.1],[w/2,h/2]].map(([p,r])=>q(east,c+s+p,y+t+r,.06)))})
    loose('#8f7d5c',PLAIN,()=>{for(const [s,t] of [[0,.92],[-.56,.95],[.56,.95]]){block(east,c+s-.02,c+s+.02,y+t-.2,y+t+.24,.085);block(east,c+s-.18,c+s+.18,y+t+.03,y+t+.07,.085)}})
  })
  named(['Courts of the older castle','Höfe der älteren Burg'],['The low walls south and west of the tower are older than it. They belonged to the castle that the Hospitallers used since the 13th century. Raids of the Genoese and the Mamluks damaged it before the tower was built.','Die niedrigen Mauern südlich und westlich des Turms sind älter als er. Sie gehörten zu der Burg, die die Johanniter seit dem 13. Jahrhundert nutzten. Überfälle von Genuesen und Mamluken beschädigten sie, bevor der Turm entstand.'],()=>{
    const W={ink:'#c9b28a',kind:RUBBLE}
    u(W,()=>{
      wall(turn([[4.75,8.1],[5.65,8.1],[6.55,19.4],[7.35,26.6],[6.45,26.65],[5.65,19.4]]),[[5,8,3.6],[6,14,3.4],[6.1,19.4,2.7],[6.9,26.4,2.2]],{rag:.3,windows:[[5.95,12.6,.02,1.35,2.6,'pointed']]})
      line([6.6,26.3],[-6.8,27.4],.85,[[6,26,2.2],[-1,26.9,1.3],[-6.8,27.4,2.4]],{rag:.5});line([-6.8,27.4],[-15.9,28.2],.85,[[-7,27,2.6],[-15.9,28.2,3.2]],{rag:.4})
      line([-15.6,28.2],[-17.4,13.2],.95,[[-15.9,28.2,3.4],[-16.5,21,4.4],[-17.4,13.2,3.6]],{rag:.8,windows:[[-16.4,22.5,1.3,.9,1.3],[-17,17.4,1.3,.9,1.3]]});line([-17.5,13.4],[-8,8.7],.9,[[-17.4,13.2,3.4],[-8,8.7,3]],{rag:.4})
      line([-7.9,13.7],[-6.6,26.6],.8,[[-7.9,13.9,3],[-6.9,23,2.2],[-6.6,26,2.4]],{rag:.5,windows:[[-7.3,19,.02,1.2,1.9]]});line([-6.9,23],[.3,22.4],.7,[[-6.9,23,1.6],[.3,22.4,.7]],{rag:.3})
    })
    // Footings of vanished rooms west of the tower.
    u({ink:'#c7bba2',kind:RUBBLE},()=>{for(const [a,b,h] of [[[-10.4,-5.6],[-11.6,7.4],.5],[[-11,1],[-19,2],.6],[[-15.6,-4.6],[-16.6,10.6],.4],[[-10.4,-5.6],[-20,-4.4],.5],[[-19,2],[-20.2,11.2],.6]])line(a,b,.7,h,{rag:.25})})
    // Two pointed arches on a short pier across the western room.
    const f=face([-8.6,20.6],[-15.9,21.4]),L=f.long,g=f.frame(L/2,0),half=L/2,op=(c,w)=>[[c-w,.02],[c+w,.02],[c+w,1.5],[c+w*.72,2.35],[c+w*.34,2.9],[c,3.15],[c-w*.34,2.9],[c-w*.72,2.35],[c-w,1.5]]
    u({ink:PALE,kind:ASHLAR,loose:true},()=>k.plate(g,[[-half,0],[half,0],[half,3.4],[half*.3,3.75],[-half*.3,3.6],[-half,3.2]],[op(-half/2,half/2-.42),op(half/2,half/2-.42)],.6));u({ink:PALE,kind:PLAIN},()=>k.column(...f.at(L/2),.4,-.1,1.5))
    loose('#ddcfae',PLAIN,()=>{for(const [x,z,t] of [[-10.6,17,20],[-12.4,24.6,70],[-3,17.6,110],[2.6,24,40]]){const a=t/57.3,d=[Math.sin(a)*.6,Math.cos(a)*.6];k.beam([x-d[0],.28,z-d[1]],[x+d[0],.28,z+d[1]],.5)}for(const [x,z] of [[-13.6,18.4],[-9.9,25.4]])k.cone(x,z,.36,.36,0,.6,10)})
  })
  named(['Eastern forework','Vorwerk im Osten'],['A low wall before the eastern side covered a second way to the tower. Its gate has a frame for a drawbridge like the main door.','Eine niedrige Mauer vor der Ostseite deckte einen zweiten Weg zum Turm. Ihr Tor hat wie die Haupttür einen Rahmen für eine Zugbrücke.'],()=>{
    u({ink:'#cdb58a',kind:RUBBLE},()=>{wall(turn([[7.75,-9],[10.3,-9.2],[10.1,-12.5],[5,-12.3],[5.2,-8.75],[7.7,-8.95]]),3.6,{rag:.18})
      wall(turn([[9.9,-9.1],[10.75,-9.2],[11.1,2.2],[10.85,8.1],[9.4,8.1],[9.4,7.35],[10.05,7.35],[10.25,2.2]]),[[10.3,-9,3.5],[10.6,-2,3],[10.7,2.2,3.7],[10.4,7.7,3]],{rag:.3,windows:[[10.95,4.6,.05,1.25,2.35,'pointed']]})})
    const f=face([10.98,7],[11.12,2]);loose(PALE,ASHLAR,()=>{for(const v of [1.35,3.5])block(f,v-.15,v+.15,0,3.05,.1);block(f,1.2,3.65,2.9,3.15,.12)})
  })
  named(['Sugar mill','Zuckermühle'],['Sugar cane grew on the wet ground around the castle. An aqueduct brought water to the mill north of this vaulted hall, where the cane was crushed. The juice was then boiled and dried in clay moulds. An inscription on the hall names a repair under the Ottomans in 1591.','Zuckerrohr wuchs auf dem feuchten Boden rund um die Burg. Ein Aquädukt brachte Wasser zur Mühle nördlich dieser gewölbten Halle, wo das Rohr zerdrückt wurde. Der Saft wurde dann gekocht und in Tonformen getrocknet. Eine Inschrift an der Halle nennt eine Reparatur unter den Osmanen im Jahr 1591.'],()=>{
    const [A,B,C,D]=MILL,f=face(B,C),y=ground(54,16)-.1,F=frame((A[0]+C[0])/2,(A[1]+C[1])/2,f.turn-90),L=f.long,half=Math.hypot(A[0]-B[0],A[1]-B[1])/2,at=(a,b)=>[F.x+f.d[0]*a+f.n[0]*b,F.z+f.d[1]*a+f.n[1]*b]
    const curve=(w,s,c,n=9,p=.75)=>Array.from({length:n},(_,i)=>{const t=Math.PI*i/(n-1);return [Math.cos(t)*w,s+(c-s)*Math.sin(t)**p]}),wallInk={ink:'#cbb58d',kind:RUBBLE,loose:true}
    const edge=[[half,0],...curve(half,3.9,7.1)].filter((p,i,a)=>!i||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>.05),full=[...edge,[-half,0]],inner=[[half-1.1,.05],[half-1.1,3],...curve(half-1.1,3,6.3,9,.85).slice(1,-1),[-half+1.1,3],[-half+1.1,.05]]
    const P=(a,[b,h])=>{const [x,z]=at(a,b);return [x,y+h,z]}
    u({...wallInk,ink:'#bfae8d'},()=>{for(let i=0;i<full.length-1;i++)k.quad(P(-L/2,full[i]),P(-L/2,full[i+1]),P(L/2,full[i+1]),P(L/2,full[i]))})
    u({...wallInk,ink:'#a8946f'},()=>{for(let i=0;i<inner.length-1;i++)k.quad(P(L/2-1,inner[i]),P(L/2-1,inner[i+1]),P(-L/2,inner[i+1]),P(-L/2,inner[i]))})
    // Open pointed end in the north, closed gable with three windows in the south.
    const end=(a,holes)=>{const [x,z]=at(a,0),g=frame(x,z,Math.atan2(f.n[0],-f.n[1])*57.2958);u(wallInk,()=>k.plate(g,full.map(([b,h])=>[b,y+h]),holes.map(r=>r.map(([b,h])=>[b,y+h])),.8))}
    end(-L/2+.4,[[...inner].reverse().map(([b,h])=>[b*.94,h]).reverse()]);end(L/2-.4,[Array.from({length:12},(_,i)=>[Math.cos(i/12*6.283)*.45,5.3+Math.sin(i/12*6.283)*.45]),[[-2.2,2.4],[-1.4,2.4],[-1.4,3.3],[-2.2,3.3]],[[1.4,2.4],[2.2,2.4],[2.2,3.3],[1.4,3.3]]])
    // Sloping buttresses along both sides.
    u(wallInk,()=>{for(const s of [-1,1]){const g=s>0?face(B,C):face(D,A);for(let i=0;i<6;i++){const v=1+i*(g.long-2)/5;block(g,v-.6,v+.6,y-.4,y+4.1,.35,-.2,1.5)}}})
    // Ruins of the mill and the boiling house north of it.
    u({ink:'#c4ae86',kind:RUBBLE},()=>{line([53.8,2.6],[51.4,-5.4],.8,[[53.8,2.6,3.4],[51.4,-5.4,1.6]].map(([a,b,h])=>[a,b,y+h]),{rag:.6});line([45.8,5.2],[43.4,-2.6],.8,y+1.6,{rag:.5});line([43.4,-2.6],[51.4,-5.4],.8,y+1.2,{rag:.5});line([48.6,-4.2],[49.8,-.2],.6,y+.9,{rag:.3})})
    const [mx,mz]=[45.4,-7.6],my=ground(mx,mz);loose('#b8ab92',PAVING,()=>{k.cone(mx,mz,2.7,2.7,my-.3,my+.5,20);k.cone(mx,mz,1.5,1.5,my+.5,my+.8,18);k.cone(mx,mz,.3,.24,my+.8,my+1.3,8)})
  })
  named(['Aqueduct','Aquädukt'],['Water from the river Kouris ran along this wall to the wheel of the sugar mill. The great tree beside it is a tipu tree from South America, planted about 200 years ago.','Wasser aus dem Fluss Kouris lief auf dieser Mauer zum Rad der Zuckermühle. Der große Baum daneben ist ein Tipubaum aus Südamerika, vor etwa 200 Jahren gepflanzt.'],()=>{
    const Q=[[-29,-140.5],[7.1,-78.4],[26.1,-41.1],[28.8,-36.6],[40.5,-10.5]],top=ground(40,-10)+5.4
    for(let i=1;i<Q.length;i++){const f=face(Q[i-1],Q[i]),n=Math.max(1,Math.round(f.long/7)),e=f.long/n;for(let j=0;j<n;j++){const [x,z]=f.at((j+.5)*e),g=ground(x,z),h=Math.max(1.2,top-g+(i<3?(3-i)*.2:0)),open=i===3||(i===2&&j%2===0)||(i===4&&j<3)
      const w=open?Math.min(e/2-.6,1.7):0,spring=h-1-w,F=f.frame((j+.5)*e,0),hole=open&&h>2.6?[[[-w,.05],[w,.05],[w,Math.max(.3,spring)],[w*.7,Math.max(.3,spring)+w*.72],[0,Math.max(.3,spring)+w],[-w*.7,Math.max(.3,spring)+w*.72],[-w,Math.max(.3,spring)]].map(([a,b])=>[a,g+b])]:[]
      u({ink:'#bda880',kind:RUBBLE,loose:true},()=>k.plate(F,[[-e/2,g-.6],[e/2,g-.6],[e/2,g+h],[-e/2,g+h]],hole,1.1))}}
  })

  // Garden terrace, column, paths and boundary walls.
  const TERRACE=[[10.9,7.7],[12.7,7.5],[13.1,9.8],[15.1,9.9],[16.9,10.9],[18.3,12.4],[18.9,14.4],[18.7,16.4],[17.8,18.2],[16.3,19.5],[14.3,20.1]],low={ink:'#c4b08b',kind:RUBBLE}
  const fence=(pts,h,thick=.45)=>u(low,()=>{for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],thick,(x,z)=>ground(x,z)+h,{rag:.06,step:4,sink:.8})})
  fence(TERRACE,.7);fence([[29.4,42.5],[42.4,39.1],[42.1,35.4]],1);fence([[41.9,32.4],[41.6,30.8],[54.1,28.8]],1);fence([[62.1,26.1],[68.3,27.8],[71.3,21.7],[58.9,-39.1],[45,-38.8]],1.1);fence([[24,-37.6],[2.4,-31.5],[-29.2,-22.6],[-27.9,-11.7],[-25.1,31.7],[-24.6,34.2],[-17.2,65.2],[-1.8,57.7]],1.1);fence([[5.2,54.7],[29.4,42.5]],1)
  const patch=(ring,h,ink)=>loose(ink,PAVING,()=>k.lid(turn(ring),(x,z)=>ground(x,z)+h)),way=(pts,w,ink='#c8b797')=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),n=Math.ceil(f.long/4);for(let j=0;j<n;j++)patch(R(f,j*f.long/n-.1,(j+1)*f.long/n+.1,w/2,-w/2),.06,ink)}}
  patch([[-5.6,9],[4.9,8],[5.6,19.4],[6.4,25.8],[-6,26.6],[-7.2,14]],.04,'#c9b795');patch([[-8.6,9.6],[-8.2,14],[-7.2,26.6],[-15.2,27.4],[-16.6,13.6]],.04,'#bfae8c');patch(arc(21.8,16.6,2.6,0,360,18),.07,'#d6c8a6');way([[12.7,33.7],[12.1,28.8],[11.3,24],[9.4,19],[6.4,13]],1.8);way([[11.3,24],[17.1,23.1],[19.8,22.3],[24.1,17.4],[23.4,11.7],[18.7,4.3],[11.4,2.6]],1.6);way([[53.2,35.5],[38.8,34.8],[15,37.8],[12.7,33.7]],2)
  loose('#ddd2b6',PLAIN,()=>k.column(21.8,16.6,.3,ground(21.8,16.6),ground(21.8,16.6)+3.6))
  const post=(pts,ink='#5c5a52')=>loose(ink,IRON,()=>{for(let i=1;i<pts.length;i++){const f=face(pts[i-1],pts[i]),n=Math.ceil(f.long/2.4),p=(j,h)=>{const [x,z]=f.at(j*f.long/n);return [x,ground(x,z)+h,z]};for(let j=0;j<n;j++){k.beam(p(j,0),p(j,1.5),.06);for(const h of [.7,1.4])k.beam(p(j,h),p(j+1,h),.03)}}});post([[48.7,29.7],[42.8,5.3],[29.4,4.5],[25.4,-37.9]]);post([[-9.4,-7.4],[-10.7,-13.2],[-27.9,-11.7]]);post([[-12.4,28.4],[-12,33.2],[-24.6,34.2]])

  // Plants of the garden: the great tree, cypresses, olives, hedges and cactus.
  const G=['#5f7340','#6d7f4a','#52683a','#7a8550'],big=(x,z,h,ink)=>{
    // A trunk that forks early under a wide crown.
    const y=ground(x,z)-.3,r=h*.42;loose('#6d5a45',WOOD,()=>{k.beam([x,y,z],[x,y+h*.32,z],h*.05);for(let i=0;i<6;i++){const a=i*1.047+roll()*.4;k.beam([x,y+h*.3,z],[x+Math.cos(a)*r*.7,y+h*.62,z+Math.sin(a)*r*.7],h*.022)}})
    for(let i=0;i<15;i++){const a=i*2.4,d=r*Math.sqrt(i/15)*.95;tree(x+Math.cos(a)*d,z+Math.sin(a)*d,{y:y+h*(.62-.2*(d/r)**2)+roll()*h*.05,h:h*(.34+roll()*.08),kind:'bush',ink})}
  };big(24.6,-24.5,24,'#63793f');for(const [x,z,h] of [[14.4,5,9],[18.9,0,10],[17.7,-16.8,9]])big(x,z,h,'#6a7d43')
  for(const [x,z,h] of [[13.2,-2,8],[13.8,-7,9],[35,-2,10],[38,1.5,9],[31,31,8],[-20,-14,9],[-22.4,4,10],[-23,17,9],[36,18,8],[37.6,24,9]])tree(x,z,{h,kind:'cypress',ink:'#4a5f3a'})
  for(let i=0;i<26;i++){const x=-24+roll()*30,z=-28+roll()*13;if(within(SITE,x,z)&&apart(SITE,x,z)>2)tree(x,z,{h:3+roll()*2.4,ink:['#7f8a68','#8b9472'][i%2]})}
  for(let i=0;i<60;i++){const t=i/60,p=TERRACE[1+Math.floor(t*9)],r=TERRACE[2+Math.floor(t*9)],s=t*9%1;tree(p[0]+(r[0]-p[0])*s-(p[0]-13)*.09,p[1]+(r[1]-p[1])*s+(13-p[1])*.09,{h:.9+roll()*.5,kind:'bush',ink:G[i%4]})}
  for(let i=0;i<42;i++){const x=27+roll()*18,z=8+roll()*24;if(Math.abs(z-34)>3)tree(x,z,{h:1.2+roll()*3,kind:roll()<.6?'bush':'round',ink:G[i%4]})}
  // Orchards and vineyards of the plain, then the houses of the village.
  const near=(x,z)=>within(SITE,x,z)||apart(SITE,x,z)<4
  for(const ring of [[[-228,11],[-208,119],[-109,108],[-125,23],[-144,24],[-151,-1]],[[127,17],[152,19],[202,5],[190,-68],[142,-61]],[[124,93],[125,145],[140,235],[191,216],[169,116],[220,103],[213,64],[162,73]],[[21,136],[60,259],[124,236],[109,133],[97,113]]])for(let x=-228;x<222;x+=6.5)for(let z=-70;z<260;z+=6.5)if(within(ring,x,z))tree(x+roll(),z+roll(),{h:3+roll()*1.4,kind:'bush',ink:['#55703a','#5f7a40','#4d6636'][Math.floor(roll()*3)]})
  for(let i=0;i<260;i++){const a=roll()*6.28,d=70+roll()*260,x=Math.cos(a)*d,z=Math.sin(a)*d;if(!near(x,z)&&!town.houses.some(h=>within(grow(h.rings[0],h.rings[0].length>2&&area(h.rings[0])<0?2:-2),x,z)))tree(x,z,{h:2.5+roll()*5,ink:G[i%4]})}
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-200,clear:near,tree,walls:['#e6dcc6','#d9c8a6','#efe9dc','#d3bb93','#e0d2b8'],roofs:[['#b5694a',TILES],['#c08a66',TILES]],flat:[['#cfc8ba',PLAIN],['#bdb5a6',PLAIN]]})
  for(let i=0;i<20;i++){const t=roll()*360;if(i<8)person(-3+roll()*8,20.6+roll()*4,t,{coat:['#3f5a78','#a44b3c','#e3ddd0','#54603f'][i%4]});else if(i<11)person(T(-3+i-8,2)[0],T(0,-2+i-8)[1],t,{y:17.7,coat:['#c9824a','#3f5a78','#e3ddd0'][i%3]});else person(20+roll()*8,20+roll()*8,t,{coat:['#c9824a','#3f5a78','#54603f'][i%3]})}
}

export const castle={
  id:'kolossi',name:['Kolossi Castle','Burg Kolossi'],place:['Limassol, Cyprus','Limassol, Zypern'],spot:[32.93412,34.66524],zero:47,dem:'kolossi',usual:2026,seed:23,reach:260,fade:[620,1050],
  soil:{uGrass:'#9a9a5c',uDry:'#b5a572',uSoil:'#c0a67c',uRock:'#b9ab90',uTree:'#5f7340'},sun:[212,44],air:['#6fa6dc','#e8e8e4'],haze:.0001,
  stages:[[2026,['Today','Heute'],['The tower of the 1450s after the repair of 1933, with the low walls of the older castle beside it.','Der Turm aus den 1450er Jahren nach der Instandsetzung von 1933, daneben die niedrigen Mauern der älteren Burg.']]],
  home:[[2,7,3],152,16,58],cover:[[0,8,3],146,8,50],mini:{view:[[3,5,4],150,26,78],foot:-1},table:[4,6,34,155],
  sights:[
    [['Southern front','Südseite'],[1,8.5,8],176,3,34],[['Coats of arms','Wappen'],[7.8,9.6,-.3],96,0,9],[['Door and murder box','Tür und Wehrerker'],[1.4,12,8],196,-14,19],[['Courts','Höfe'],[-6,1.5,18],206,34,26],[['Eastern side','Ostseite'],[9,8,-1],78,8,34],[['North-western corner','Nordwestecke'],[-2,9,-2],322,6,40],[['Sugar mill','Zuckermühle'],[51,3,10],326,14,34],[['Aqueduct','Aquädukt'],[34,3,-26],96,7,36],[['From above','Von oben'],[14,0,4],176,58,110]
  ],
  cuts:[[['Through the tower, along the stores','Durch den Turm, längs der Keller'],[1,0],-4.7,[[-5,8,0],96,6,36]],[['Through the halls','Durch die Säle'],[0,1],-3.4,[[0,8,-3],186,6,36]]],
  story:[['The Hospitallers received land at Kolossi in 1210 and governed their estates on Cyprus from here. After the fall of Acre in 1291 it became for a while one of their main seats. The Templars held it from 1306 until their order was dissolved.','Die Johanniter erhielten 1210 Land bei Kolossi und verwalteten von hier ihre Güter auf Zypern. Nach dem Fall von Akkon 1291 wurde es für einige Zeit einer ihrer wichtigsten Sitze. Von 1306 bis zur Auflösung ihres Ordens saßen die Templer hier.'],['The commandery, called Commandaria, lent its name to the sweet wine of the region, which is still made. Sugar brought even more. The tower shows how rich the estate was when its commander Louis de Magnac had it built.','Die Kommende, genannt Commandaria, gab dem süßen Wein der Gegend ihren Namen, der noch heute gekeltert wird. Zucker brachte noch mehr ein. Der Turm zeigt, wie reich das Gut war, als sein Komtur Louis de Magnac ihn bauen ließ.']],
  themes:[['k',['Crusades','Kreuzzüge']],['é',['Knights Templar','Tempelritter']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the castle as it stands today. Its four walls were measured in photographs and are true to about 30 centimetres; outlines of courts, mill and aqueduct come from the map. Nothing ruined has been rebuilt. Vaults inside follow descriptions: three stores, two halls, two chambers. Their exact size and direction, the tables and jars are our guess. Plants are placed freely.','Das Modell zeigt die Burg, wie sie heute steht. Ihre vier Wände wurden in Fotografien gemessen und stimmen auf etwa 30 Zentimeter; die Umrisse von Höfen, Mühle und Aquädukt stammen aus der Karte. Nichts Zerstörtes wurde ergänzt. Die Gewölbe innen folgen Beschreibungen: drei Keller, zwei Säle, zwei Kammern. Ihre genaue Größe und Richtung, Tische und Krüge sind unsere Annahme. Pflanzen sind frei gesetzt.'],
  sources:[['Cyprus University of Technology, Apsida: Kolossi Castle','https://apsida.cut.ac.cy/items/show/45385'],['History Hit: Kolossi Castle','https://www.historyhit.com/locations/kolossi-castle/'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  land,build
}
