import {ASHLAR,PAVING,PLAIN,RUBBLE,TILES,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,round} from './crusader.js'

// Saint Hilarion on its twin peaks above Kyrenia. Lines of walls and paths from OpenStreetMap, ruins and rocks from a satellite
// picture and photographs. Level 0 is 600 metres above the sea, about that of the car park.
const HULL=[[-195,-150],[-60,-165],[30,-100],[85,-75],[95,-20],[85,30],[45,60],[0,78],[-55,72],[-75,0],[-140,-25],[-195,-60]]
// Single heights: lower ward, rock of Prince John's tower, middle ward, upper ward with its two crests, cliffs.
const SPOTS=[[36,50,4],[10,62,5],[-20,66,6],[-45,61,9],[-30,45,11],[0,40,9],[30,30,6],[55,28,3],[70,22,0],[74,0,2],[74,-17,5],[70,-35,14],[50,-5,12],[20,10,20],[-10,10,28],[-35,20,27],[-52,30,27],[-59,0,46],[-61,-25,66],[-40,-5,45],[-15,-8,42],[8,-14,36],[36,-20,28],[60,-30,20],
  [-5,-33,88],[-20,-35,84],[-35,-38,78],[3,-31,80],[-46,-42,76],[-12,-23,62],[-30,-23,62],[12,-26,46],
  [26,-38,42],[45,-48,42],[58,-50,40],[28,-50,43],[14,-48,46],[20,-66,42],[55,-70,40],[2,-62,50],[-10,-60,58],[-30,-60,66],[-52,-60,76],[-63,-50,80],
  [-75,-58,86],[-90,-60,92],[-100,-64,98],[-118,-60,107],[-135,-54,115],[-148,-66,126],[-90,-88,90],[-75,-78,84],[-108,-88,98],[-122,-92,103],[-132,-90,104],[-141,-91,101],[-149,-92,97],[-118,-122,118],[-142,-128,126],[-166,-118,124],[-163,-90,88],[-95,-115,98],[-68,-92,84],[-60,-125,76],
  [-100,-152,58],[-60,-160,36],[-22,-130,28],[-24,-92,40],[12,-94,24],[42,-88,14],[78,-64,5],[96,-72,-15],[-150,-166,60],[-188,-150,56],[-178,-92,72],[-198,-92,60],[-172,-34,72],[-122,-34,86],[-100,-38,82],[-82,-32,72],[-78,0,46],[-70,40,24]]
export function land(x,z,natural){
  if(Math.hypot(x,z)>=890&&natural<-599)return -612
  const inside=within(HULL,x,z),d=inside?0:apart(HULL,x,z);if(d>50)return natural
  let s=0,w=0;for(const [a,b,h] of SPOTS){const v=1/((x-a)**2+(z-b)**2+2)**1.8;s+=v*h;w+=v}
  const g=s/w+(Math.sin(x*.71+z*.33)*Math.sin(z*.57-x*.21))*.7,t=d/50;return g+(natural-g)*t*t*(3-2*t)
}

export function build(k,ground){
  const {u,named,made,R,mass,wedges,hall,arch,block,loose,fallen,path,person,tree,rock,wall,line,crag,roll}=crusader(k,ground,{stone:'#c4b494',trim:'#d8c6a0',roof:'#aea286'})
  const OLD='#b8a98b',G=(x,z)=>ground(x,z),at=(f,v,y,w,h,kind='rect',d=.6)=>[f.at(v),y,kind,w,h,d,'dark']
  const climb=(P,thick,h,{ink=OLD,teeth=true,rag=.25,sink=2.2}={})=>made(()=>{for(let i=1;i<P.length;i++){const a=P[i-1];line(a,P[i],thick,(x,z)=>G(x,z)+h+(teeth&&Math.floor(Math.hypot(x-a[0],z-a[1])/1.9)%2?.95:0),{rag,step:.95,sink})}},ink,RUBBLE)
  // Half-round towers in front of a wall.
  const drum=(x,z,r,h,o={})=>{const y=G(x,z);mass(round(x,z,r,18),y-7,y+h,{ink:OLD,kind:RUBBLE,high:1.1,rag:.8,thick:.8,...o})}
  // Walls of a ruined room: [top above the floor at each corner], windows as in ruin.js.
  const shell=(ring,y,tops,{thick=1,windows=[],ink=OLD,rag=.7,foot=3}={})=>made(()=>wall(ring,ring.map((p,i)=>[...p,y+tops[i%tops.length]]),{rag,step:1.4,inner:[inset(ring,thick)],foot:y-foot,windows}),ink,RUBBLE)
  const inset=(ring,t)=>{const c=[ring.reduce((s,p)=>s+p[0],0)/ring.length,ring.reduce((s,p)=>s+p[1],0)/ring.length];return ring.map((p,i)=>{const a=ring[(i+3)%4],b=ring[(i+1)%4],n=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/l*t,(q[1]-p[1])/l*t]},[m,o]=[n(a),n(b)];return [p[0]+m[0]+o[0],p[1]+m[1]+o[1]]},c)}

  named(['Main gate and barbican','Haupttor und Vorwerk'],['The only way in leads through this gate at the foot of the mountain. Defenders stood in a box on stone brackets above the arch. The tower beside it now holds a small exhibition.','Der einzige Zugang führt durch dieses Tor am Fuß des Berges. Über dem Bogen standen Verteidiger in einem Erker auf steinernen Konsolen. Der Turm daneben beherbergt heute eine kleine Ausstellung.'],()=>{
    const A=[24,56.6],B=[37.4,48.6],f=face(A,B),y=G(30,54)-.2
    mass(R(f,0,f.long,0,-2.4),y-3,y+7.4,{ink:'#c9b48e',kind:RUBBLE,high:1.2,rag:.7,openings:[at(f,9.6,y+.1,2,3,'segment',1.8)]})
    loose('#d9c8a4',ASHLAR,()=>{arch(f,9.6,y+.1,y+2.2,1,.45,.06,10,12,170);arch(f,9.6,y+2.6,y+3.6,1.35,.35,.05,10,12,170);for(let i=0;i<5;i++)for(let j=0;j<2;j++)block(f,7.6+i*.95,8+i*.95,y+6+j*.5,y+6.5+j*.5,.45+j*.4)});made(()=>k.solid(R(f,7.4,12,.95,-.3),y+7,y+8.3),OLD,RUBBLE)
    // The tower inside the gate.
    const t=face([37.8,46],[44.6,42]),g=G(41,42)-.3;mass([[36.6,43.6],[42.8,39.6],[46.8,45.4],[43.6,48.6],[39.2,48.8]],g-3,g+9.6,{ink:'#c0ae8c',kind:RUBBLE,high:1.3,rag:.9,openings:[at(face([42.8,39.6],[36.6,43.6]),3.6,g+5.6,1.3,1.4),at(face([42.8,39.6],[36.6,43.6]),2.6,g+.2,1.1,2.1,'segment'),at(t,3,g+5.8,1,1.4)]})
    climb([[24,56.8],[14,59.6],[-12.2,66.9]],1.5,4.2);climb([[52,41],[60,33],[68.7,27.6],[72.3,19.9]],1.6,4.6);climb([[45.4,46],[52,41]],1.6,5.4)
    // Outer apron towards the car park.
    climb([[27.4,59],[32.6,64.4],[36.7,70.7]],1,1.6,{teeth:false})
  })
  named(['Walls of the lower ward','Mauern der unteren Burg'],['The lower ward held stables, stores and lodgings for the soldiers. In danger the farmers brought their animals here. Its western wall climbs the slope for more than a hundred metres, with half-round towers of the Byzantine time.','In der unteren Burg lagen Ställe, Speicher und Unterkünfte der Soldaten. Bei Gefahr brachten die Bauern ihr Vieh hierher. Die westliche Mauer steigt mehr als hundert Meter weit den Hang hinauf, mit halbrunden Türmen aus byzantinischer Zeit.'],()=>{
    climb([[-12.2,66.9],[-14.6,70.5],[-47.3,63.5]],1.5,4.6);climb([[-47.3,63.5],[-53,32],[-59,-1.4],[-62.9,-26.7],[-66,-34],[-72,-42]],1.7,4.4)
    for(const [x,z,r,h] of [[-46.6,62.6,3.6,6.6],[-53.6,31,2.6,6],[-59.6,-1,2.5,6],[-14.4,70,2.4,5.4],[70.6,24.6,3,6],[76.8,-17,2.8,5.6],[2.4,62.8,2.4,5.6]])drum(x,z,r,h)
    climb([[72.3,19.9],[76.6,-17.5],[72.3,-34.6],[69.3,-51.9]],1.5,3.2,{rag:.7})
    // Stable, today roofed again, a cistern and foundations.
    const y=G(-33,38);mass([[-41,33],[-27,30.6],[-25.8,37.6],[-39.8,40]],y-3,y+3.4,{ink:'#cbbd9f',kind:RUBBLE,high:0,top:['#d8d2c4',PLAIN],openings:[at(face([-39.8,40],[-25.8,37.6]),4,y+.1,1.3,2,'segment'),at(face([-39.8,40],[-25.8,37.6]),9.5,y+1,.9,1)]})
    shell([[2,20],[11,17],[12.6,22],[3.6,25]],G(7,21)-.6,[2.2,1.4,2.6,1.2],{thick:.8});shell([[14,2],[20,0],[21.4,5],[15.4,7]],G(18,4)-.6,[3.4,1.6,2,1],{thick:.8})
  })
  named(["Prince John's tower",'Turm des Prinzen Johann'],['The tower stands on a crag of its own with a sheer drop. Prince John of Antioch, uncle of the young king, held the castle in 1373 against the Genoese. The story goes that he mistrusted his Bulgarian guards, called them up one by one and had them thrown from here.','Der Turm steht auf einer eigenen Felsnadel über einem senkrechten Abgrund. Prinz Johann von Antiochia, Onkel des jungen Königs, hielt die Burg 1373 gegen die Genuesen. Man erzählt, er habe seinen bulgarischen Wachen misstraut, sie einzeln heraufrufen und von hier hinabstürzen lassen.'],()=>{
    const y=G(-5,-33)-1,q=[[-9,-36.6],[-1.6,-35],[-2.8,-29.4],[-10.2,-31]],w=face(q[3],q[2]);mass(q,y-4,y+6.6,{ink:'#c6b694',kind:RUBBLE,high:.8,rag:.2,openings:[at(w,2.2,y+3,.6,1.5,'segment'),at(w,5.4,y+3.2,.6,1.4,'segment'),at(face(q[2],q[1]),2.8,y+3,.7,1.5,'segment'),at(face(q[0],q[3]),2.8,y+1.1,1,2,'segment',1)]})
    made(()=>{for(const [a,b] of [[q[3],q[2]],[q[2],q[1]],[q[0],q[1]],[q[0],q[3]]]){const f=face(a,b);for(let v=.1;v<f.long-1;v+=2)k.solid(R(f,v,v+1.1,-.05,-.7),y+7,y+8.3)}},OLD,RUBBLE)
  })
  named(['Way up to the middle ward','Aufgang zur mittleren Burg'],['Under the crag a tower with two pointed vaults above each other guarded the middle ward. A wooden drawbridge once closed it.','Unter dem Felsen bewachte ein Turm mit zwei spitzbogigen Gewölben übereinander die mittlere Burg. Einst schloss ihn eine hölzerne Zugbrücke.'],()=>{
    const a=[12.6,-17.6],b=[9,-25],y=G(...a)+.1;hall(a,b,5.4,{y,high:4.6,crown:3.6,spring:1.4,ink:'#c3b190'});hall([12.3,-18.3],[9.4,-24.4],5,{y:y+4.6,high:4.8,crown:3.9,spring:1.7,inner:.66,ink:'#cbb995'})
    const f=face([15.4,-18.8],[12,-25.6]);made(()=>k.solid(R(f,-.2,1.6,.4,-1.2),y-3,y+8.6),'#bca988',RUBBLE);u({ink:'#b9ab8f',kind:PAVING},()=>k.stairs([16.6,-13.6,y-1],[14.8,-18.4,y+4.6],1.3))
  })
  named(['Byzantine church','Byzantinische Kirche'],['Monks lived here before there was a castle. A dome covered their church of the 10th or 11th century. Dome and vaults have fallen, but piers, arches and the apse still stand high.','Hier lebten Mönche, ehe es eine Burg gab. Eine Kuppel krönte ihre Kirche aus dem 10. oder 11. Jahrhundert. Kuppel und Gewölbe sind eingestürzt, doch Pfeiler, Bögen und Apsis stehen noch hoch.'],()=>{
    const y=G(28,-50)+.2,q=[[19.4,-55.6],[33.4,-51],[30.4,-42],[16.4,-46.6]],s=face(q[3],q[2]);shell(q,y,[6.4,7.6,5,3.6],{thick:1.3,rag:1.2,windows:[[23.4,-44.2,y+.05,1.4,2.4,'pointed'],[28,-42.8,y+2.6,.8,1.8,'pointed'],[26,-53.4,y+2.4,.8,1.9,'pointed']]})
    // Apse and piers.
    const m=[31.9,-46.5];made(()=>wall(Array.from({length:9},(_,i)=>{const t=(-90+i*22.5+18)/57.3;return [m[0]+Math.cos(t)*3.4,m[1]+Math.sin(t)*3.4]}).concat(Array.from({length:9},(_,i)=>{const t=(90-i*22.5+18)/57.3;return [m[0]+Math.cos(t)*2.5,m[1]+Math.sin(t)*2.5]})),(x,z)=>y+(z<m[1]?5.4:4),{rag:.7,step:1.2,foot:y-3}),'#b7805f',RUBBLE)
    for(const [v,o,h] of [[3.4,-1.9,6.6],[6.8,-1.9,7.4],[10.4,-1.9,7],[3.4,-7.4,5.2],[6.8,-7.6,7.8],[10.4,-7.6,7.4]]){const [x,z]=s.at(v,o);made(()=>k.solid([[x-.7,z-.7],[x-.7,z+.7],[x+.7,z+.7],[x+.7,z-.7]],y-2,y+h),roll()<.5?'#bd8a68':OLD,RUBBLE)}
  })
  named(['Hall and belvedere','Saal und Belvedere'],['East of the church lie the great hall, kitchen and stores, and a vaulted loggia whose wide pointed arches frame the coast. The hall has a new roof and a café.','Östlich der Kirche liegen der große Saal, Küche und Vorräte und eine gewölbte Loggia, deren weite Spitzbögen die Küste rahmen. Der Saal hat ein neues Dach und ein Café.'],()=>{
    const y=G(46,-49)-.4,q=[[37.6,-54.1],[56.7,-51.6],[55.6,-43.7],[36.5,-46.3]],s=face(q[3],q[2]),n=face(q[1],q[0]);mass(q,y-5,y+5,{ink:'#c9b893',kind:RUBBLE,high:0,openings:[at(s,3,y+.2,1.3,2.3,'segment'),...[7,11,15].map(v=>at(s,v,y+1.4,.9,1.5,'segment')),...[3,7,11,15.6].map(v=>at(n,v,y+1.2,1.1,2,'pointed'))]})
    k.using({ink:'#b8643f',kind:TILES},()=>k.roof({x:46.6,z:-48.9,...(t=>({turn:t*57.2958,ux:Math.sin(t),uz:-Math.cos(t)}))(Math.atan2(19.1,-2.5))},19.3,8,y+5,1.9,{over:.5,gable:{ink:'#c9b893',kind:RUBBLE}}))
    const b=[[51.6,-72.1],[59.4,-73.7],[61.4,-66],[53.4,-64.4]],g=G(56,-69)-.3,o=face(b[2],b[1]),nn=face(b[1],b[0]);mass(b,g-5,g+5.2,{ink:'#cdbc98',kind:RUBBLE,high:.5,rag:.3,openings:[at(o,3.9,g+.6,3.4,3.7,'pointed',2.6),at(nn,4,g+.6,3.4,3.7,'pointed',2.6),at(face(b[0],b[3]),4,g+.1,1.4,2.4,'pointed',1)]})
    shell([[38,-66],[48,-67.4],[49,-60.6],[39,-59.2]],G(43,-63)-.4,[3.2,2.4,3.6,1.8],{windows:[[43,-66.8,G(43,-63)+.9,.9,1.4,'segment']]})
    const c=G(16,-69)-.4;shell([[11,-73.6],[20.7,-71.2],[18.4,-64.8],[9.6,-67.4]],c,[4.6,3,4,2],{windows:[[15.8,-72.6,c+1.6,.9,1.5,'segment']]})
    climb([[62,-66],[66,-60],[69.3,-51.9]],1.2,2.6,{teeth:false})
  })
  named(['Gate of the upper ward','Tor der oberen Burg'],['A steep path climbs to the pass between the two peaks. A Lusignan arch, with a tower beside it, closes the last ward, which was reserved for the royal family.','Ein steiler Weg führt zum Sattel zwischen den beiden Gipfeln. Ein Bogen der Lusignans mit einem Turm daneben schließt die letzte Burg ab, die der königlichen Familie vorbehalten war.'],()=>{
    const f=face([-60.6,-62],[-62.4,-53.6]),y=G(-61,-58)-.3;for(const [a,b] of [[0,3.1],[5.3,f.long]])made(()=>k.solid(R(f,a,b,.8,-.8),y-4,y+5.4),'#c3b190',RUBBLE);made(()=>k.solid(R(f,3,5.4,.8,-.8),y+3.3,y+5.2),'#c3b190',RUBBLE);wedges(f,4.2,y+.1,2.1,3.3,{wide:.5,out:.9})
    drum(-64.6,-50.6,3.4,6.4,{ink:'#bfae8c'});climb([[-60.8,-62],[-57,-70],[-56,-80]],1.3,2.8,{teeth:false,rag:.7})
    climb([[-64.6,-50.6],[-77.1,-50.1],[-102,-50.1],[-117.7,-54.2],[-131.7,-47.3],[-147.9,-55.6]],1.5,3.4);drum(-103,-50,2.6,5);drum(-131.7,-47.6,2.6,5.2)
    mass([[-153.3,-77.9],[-149.1,-79.5],[-147.1,-74.3],[-151.4,-72.7]],Math.min(G(-153.3,-77.9),G(-149.1,-79.5),G(-147.1,-74.3),G(-151.4,-72.7))-2,G(-150,-76)+4.4,{ink:OLD,kind:RUBBLE,high:.9,rag:.7})
  })
  named(["Royal apartments and Queen's window",'Königliche Gemächer und Fenster der Königin'],['The kings and queens of Cyprus from the house of Lusignan spent the hot summers here. Two storeys of the 14th century close the court in the west. A window with fine tracery and stone seats opens the wall above the abyss; people call it the window of the queen.','Die Könige und Königinnen von Zypern aus dem Haus Lusignan verbrachten hier die heißen Sommer. Zwei Geschosse aus dem 14. Jahrhundert schließen den Hof im Westen ab. Ein Fenster mit feinem Maßwerk und steinernen Sitzbänken öffnet die Wand über dem Abgrund; man nennt es das Fenster der Königin.'],()=>{
    const q=[[-133.6,-105.4],[-125.4,-103],[-134,-76.4],[-142.2,-78.8]],y=102.2,w=face(q[0],q[3]),o=face(q[2],q[1]),W=(f,v,s,a,h,kind='pointed')=>[...f.at(v),s,a,h,kind]
    shell(q,y,[10.6,6.2,5,9.8],{thick:1.15,rag:1,foot:13,ink:'#c6b592',windows:[...[3.6,8.4,19.4,24].map(v=>W(w,v,y+6,1.1,2.1)),W(w,13.6,y+5.7,2.5,2.8),...[5,11,17,23].map(v=>W(w,v,y+1.2,.8,1.5,'segment')),W(o,4.6,y+.1,1.4,2.4),W(o,13,y+.1,1.6,2.6),W(o,21.4,y+.1,1.4,2.4),W(o,9,y+1.4,.8,1.4)]})
    // Tracery of the window: a shaft with two small arches and a quatrefoil.
    loose('#dccca8',PLAIN,()=>{const p=(s,h)=>{const [x,z]=w.at(13.6+s,-.5);return [x,y+5.7+h,z]};k.beam(p(0,0),p(0,1.6),.13);for(const s of [-1,1])for(let i=0;i<4;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4,c=s*.62;k.beam(p(c+Math.cos(a)*.58,1.45+Math.sin(a)*.62),p(c+Math.cos(b)*.58,1.45+Math.sin(b)*.62),.12)}for(let i=0;i<8;i++){const a=i*Math.PI/4,b=a+Math.PI/4;k.beam(p(Math.cos(a)*.3,2.3+Math.sin(a)*.26),p(Math.cos(b)*.3,2.3+Math.sin(b)*.26),.1)}})
    // Cross walls of the storeys, kitchen and cistern of the court.
    made(()=>{for(const v of [9.6,18])line(o.at(v,-1),o.at(v,-7.4),.9,y+3.8,{rag:1.1,step:1.3,sink:3})},OLD,RUBBLE)
    shell([[-76,-92],[-62,-94],[-60.4,-85],[-74.4,-83]],G(-68,-88)-.4,[3.4,4.4,2.4,1.4],{windows:[[-68,-93.4,G(-68,-88)+1.2,.9,1.4,'segment']]});shell([[-112,-74],[-103,-76],[-101.6,-70.4],[-110.6,-68.4]],G(-107,-72)-.5,[2.4,1.4,2.8,1.6],{thick:.8})
  })

  // Rock: ragged crests and lone blocks.
  const ROCK=['#c4bcaa','#b9ae9a','#cbc3b1','#c0ab8e'],crest=(n,spot,size)=>{for(let i=0;i<n;i++){const [x,z]=spot(i),r=size[0]+roll()*(size[1]-size[0]),y=G(x,z);loose(ROCK[i%4],PLAIN,()=>crag(x,z,r*1.25,r*(.7+roll()*.35),roll()*180,y-r*1.3,y+r*(.35+roll()*.75),{lean:.42,n:7,rows:3,tip:.42}))}}
  const along=(P,w)=>i=>{const t=(i+roll())%1*(P.length-1)*.999+0,j=Math.floor(t),s=t-j,[a,b]=[P[j],P[j+1]];return [a[0]+(b[0]-a[0])*s+(roll()-.5)*w,a[1]+(b[1]-a[1])*s+(roll()-.5)*w]}
  crest(60,()=>along([[-108,-120],[-128,-126],[-150,-128],[-172,-112]],13)(roll()),[2,5]);crest(46,()=>along([[-104,-57],[-124,-61],[-146,-64],[-160,-80]],7)(roll()),[1.4,3.4]);crest(60,()=>along([[4,-24],[-14,-21],[-34,-29],[-50,-37]],10)(roll()),[1.6,4]);crest(16,()=>along([[-14,-39],[-30,-41],[-44,-45]],5)(roll()),[1.5,3])
  crest(40,()=>along([[-20,-84],[14,-86],[46,-80],[80,-66]],10)(roll()),[1.6,4]);crest(24,()=>along([[-60,-140],[-100,-140],[-150,-150]],16)(roll()),[2,5]);crest(26,()=>[-175+roll()*100,-28+roll()*50],[.8,3.4]);crest(20,()=>[-45+roll()*100,-10+roll()*50],[.6,2])
  fallen(70,()=>[-45+roll()*110,-10+roll()*65],{size:[.25,.7]});fallen(40,()=>[-120+roll()*60,-95+roll()*35],{size:[.25,.7]})

  // Paths, the road with the car park and the café at the gate.
  const way={ink:'#c3b79c',kind:PAVING,lift:.25};path([[36,52],[42,37],[34,34.7],[24,33],[5,41],[-14.3,48.2],[-24.8,48.7],[-28.6,44.2],[-30,29.2],[-15.5,13.6],[-1.5,-3],[8,-10],[12.6,-17]],1.8,way);path([[9,-25],[12,-34],[17,-41]],1.8,way);path([[22,-58],[14.6,-63],[4.4,-66],[-10,-64],[-34,-63],[-56,-60],[-73.5,-68],[-90.4,-76],[-108,-84],[-122,-88]],1.7,way);path([[-91,-76],[-100.8,-63.7]],1.3,way)
  path([[22.9,77.6],[-5,88.9],[-19.7,95.5],[-41.6,105.5],[-84,122.8],[-112.5,129.3],[-143.2,127.3],[-151,134.7],[-149.5,138.6],[-104.4,155.6],[-61.7,167.6],[16.7,182.3],[51.1,187.6],[110,160],[170,120],[240,90],[330,60]],6.4,{ink:'#8e8b86',lift:.35});path([[22,77],[4,84],[-10,97]],15,{ink:'#8e8b86',lift:.4});path([[18,172],[50,177]],20,{ink:'#8e8b86',lift:.4})
  const cafe=[[11.3,85.3],[26.5,83.4],[27.4,91.5],[12.3,93.3]],cy=G(19,88)-.2;mass(cafe,cy-3,cy+3.2,{ink:'#d9c7b0',kind:PLAIN,high:0,openings:[2,5,8,11,13.6].map(v=>at(face(cafe[3],cafe[2]),v,cy+.9,1.6,1.5))});k.using({ink:'#b4483e',kind:TILES},()=>k.roof({x:19.4,z:88.4,...(t=>({turn:t*57.2958,ux:Math.sin(t),uz:-Math.cos(t)}))(Math.atan2(15.2,1.9))},15.4,8.2,cy+3.2,1.5,{over:.7}))
  const CAR=['#d9dadb','#7a2f2c','#3b4a5e','#c9c4b8'];for(let i=0;i<7;i++){const x=-3+i*3.2,z=95-i*2.6,y=G(x,z)+.45;loose(CAR[i%4],PLAIN,()=>{k.solid([[x-.9,z-2],[x-.9,z+2],[x+.9,z+2],[x+.9,z-2]],y,y+.8);k.solid([[x-.8,z-1.1],[x-.8,z+1.2],[x+.8,z+1.2],[x+.8,z-1.1]],y+.8,y+1.4)})}

  // Scrub and trees: cypresses between the peaks, bushes everywhere, thin on the rock.
  const INK=['#6d7848','#7d8550','#5b6a3c','#8e8a55'],busy=(x,z)=>[[[17,-57],[62,-54],[60,-40],[14,-42]],[[-144,-107],[-122,-105],[-132,-74],[-145,-76]],[[-10,80],[30,74],[32,96],[-12,104]],[[-42,30],[-24,29],[-24,40],[-41,42]],[[50,-74],[62,-75],[63,-63],[50,-63]]].some(r=>within(r,x,z))
  for(let i=0;i<430;i++){const x=-52+roll()*124,z=-14+roll()*74;if(within(HULL,x,z)&&!busy(x,z))tree(x,z,{h:1.6+roll()*3,kind:roll()<.8?'bush':'round',ink:INK[i%4]})}
  for(let i=0;i<74;i++){const t=roll(),x=-58-t*64+roll()*6,z=-70-roll()*38;if(!busy(x,z))tree(x,z,{h:4+roll()*6,kind:roll()<.7?'cypress':'round',ink:['#48603a','#54683c'][i%2]})}
  for(let i=0;i<900;i++){const a=roll()*6.283,d=70+roll()**.7*330,x=-30+Math.cos(a)*d,z=-20+Math.sin(a)*d;if(!busy(x,z)&&!within(HULL,x,z)&&!(z>60&&Math.abs(z-(100+(x+20)*(x<0?-.25:.0)))<9))tree(x,z,{h:(z>95?2.4:1.2)+roll()*2.6,kind:z>95&&roll()<.5?'round':'bush',ink:INK[i%4]})}
  for(let i=0;i<14;i++)rock(-170+roll()*230,-20+roll()*80,1+roll()*1.6,'#bdb5a4')
  for(const [x,z] of [[33,47],[24,36],[-10,46],[-29,38],[-12,10],[14,-38],[30,-37],[44,-39],[58,-61],[-30,-61],[-86,-74],[-112,-84],[-118,-88],[6,88],[-2,90]])person(x,z,roll()*360,{coat:['#3f5a78','#a44b3c','#e3ddd0','#c9824a'][Math.floor(roll()*4)]})
}

export const castle={
  id:'sainthilarion',name:['Saint Hilarion Castle','Burg Sankt Hilarion'],place:['Kyrenia, Cyprus','Kyrenia, Zypern'],spot:[33.281,35.312],zero:600,dem:'sainthilarion',usual:2018,seed:93,reach:420,
  soil:{uGrass:'#8d8c55',uDry:'#b0a06c',uSoil:'#a98d67',uRock:'#beb6a5',uTree:'#606f41'},sun:[150,40],air:['#5f9cdc','#dfe7ec'],haze:.00008,sea:{y:-600,ink:'#2f6d90'},
  stages:[[2018,['About 2018','Um 2018'],['The ruin as photographs from 2013 to 2019 show it.','Die Ruine, wie Fotografien von 2013 bis 2019 sie zeigen.']]],
  home:[[-40,54,-28],142,6,300],cover:[[-30,56,-28],142,4,250],mini:{view:[[-40,50,-25],150,24,420],foot:-20},table:[-35,-22,132,150],
  sights:[
    [['Main gate','Haupttor'],[30,9,53],166,8,48],[['Walls of the lower ward','Mauern der unteren Burg'],[-48,26,30],108,16,120],[["Prince John's tower",'Turm des Prinzen Johann'],[-5,90,-33],170,4,62],[['Church and hall of the middle ward','Kirche und Saal der mittleren Burg'],[36,46,-50],140,30,78],[['Loggia above the coast','Loggia über der Küste'],[57,43,-69],40,10,40],[["Royal apartments, Queen's window","Königliche Gemächer, Fenster der Königin"],[-138,107,-92],268,4,46],[['Upper ward','Obere Burg'],[-108,100,-82],110,34,130],[['Towards the sea','Blick zum Meer'],[-60,70,-60],196,20,300]
  ],
  cuts:[],
  story:[['The castle bears the name of a hermit who is said to have lived and died here. A monastery grew around his grave, and in the 11th century the Byzantines turned it into a fortress to watch the pass and the coast against Arab raiders. In 1191 it surrendered to Guy of Lusignan, who fought for Richard the Lionheart.','Die Burg trägt den Namen eines Einsiedlers, der hier gelebt haben und gestorben sein soll. Um sein Grab entstand ein Kloster, und im 11. Jahrhundert machten die Byzantiner daraus eine Festung, um Pass und Küste gegen arabische Überfälle zu bewachen. 1191 ergab sie sich Guido von Lusignan, der für Richard Löwenherz kämpfte.'],['Between 1228 and 1232 the supporters of Emperor Frederick II and the family of Ibelin fought over it. In the quiet century that followed it became the summer palace of the kings, who called it Dieudamour. The Venetians had it dismantled in the late 15th century to save the cost of a garrison. In 1964 and 1974 it was fought over once more.','Zwischen 1228 und 1232 kämpften die Anhänger Kaiser Friedrichs II. und die Familie Ibelin darum. Im ruhigen Jahrhundert danach wurde sie zum Sommerpalast der Könige, die sie Dieudamour nannten. Die Venezianer ließen sie im späten 15. Jahrhundert schleifen, um die Besatzung zu sparen. 1964 und 1974 wurde noch einmal um sie gekämpft.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Lines of walls, paths and some buildings are from OpenStreetMap, the ruins of the upper ward from a satellite picture. The rock is modelled from single heights that we estimated from photographs; its shape is right in outline, not in detail. Heights of walls and the number and place of many windows are estimates to about two metres. Nothing lost has been rebuilt, and rooms inside are not drawn. Bushes, loose rocks, cars and visitors are placed freely.','Mauerlinien, Wege und einige Gebäude stammen aus OpenStreetMap, die Ruinen der oberen Burg aus einem Satellitenbild. Der Fels ist aus einzelnen Höhen geformt, die wir nach Fotografien geschätzt haben; er stimmt im Umriss, nicht im Einzelnen. Höhen der Mauern sowie Zahl und Platz vieler Fenster sind auf etwa zwei Meter geschätzt. Nichts Verlorenes wurde ergänzt, Räume innen sind nicht gezeichnet. Büsche, lose Felsen, Autos und Besucher sind frei gesetzt.'],
  sources:[['Heaven Games: Castle of the week, Saint Hilarion','https://stronghold2.heavengames.com/history/cw/cw128/'],['Cyprus Discovery: St. Hilarion Castle','https://cyprusdiscovery.com/st-hilarion-castle/'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Saint_Hilarion_Castle']],
  land,build
}
