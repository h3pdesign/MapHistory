import {surveyed} from './survey.js'
import {face} from './facade.js'
import {isles,wards} from './isles.js'
import {arc,ASHLAR,at,frame,grow,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'
import {ruins} from './ruin.js'

// Harlech Castle, drawn over the Welsh Government's laser scan of 2022, which gives the outlines, wall tops and ground; windows after
// a photograph and descriptions. Level 0 lies 50 m above the sea.
const STONE='#aba295',TRIM='#bbb1a1'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,door}=isles(k,ground,{stone:STONE,trim:TRIM}),{rows,loose,arch}=m,u=k.using,{line}=ruins(k,ground)
  const {tower,curtain,holes}=wards(k,{trim:TRIM,middle:[2,-6]})
  const slit=['slit',.22,1.7,.9],small=['rect',.8,1.3,.8,'dark'],worn={breast:.55,high:.4,merlon:2.8,gap:1.7,thick:.6,cope:undefined}
  u({ink:STONE,kind:RUBBLE},()=>{
    u(story(['Corner towers','Ecktürme'],['Round towers of four floors stand at the corners. Those toward the sea carry turrets for watchmen.','Runde Türme mit vier Geschossen stehen an den Ecken. Die beiden zur See hin tragen Türmchen für Wächter.']),()=>{
      for(const [x,z,r,y,foot,turret] of [[-20.4,-30.6,5.8,20.4,-2,[-18.6,-26]],[23.6,-35.6,6,20.8,0,null],[-19.2,20.8,5.8,20.6,-2,[-17.8,15.8]],[24.6,22.4,5.8,22,1,null]]){
        const ring=arc(x,z,r,0,360,28),b=Math.atan2(x-2,-(z+6))*180/Math.PI,on=(d,h,o)=>[b+d,h,...o]
        tower(ring,foot,y,{out:.8,crest:worn,hole:arc(x,z,3,0,360,18),openings:[...[-55,0,55].flatMap(d=>[on(d,8.6,slit),on(d,12.6,small)]),...[-28,28].map(d=>on(d,16.4,small)),on(180,8,['round',1.1,2.2,.9,'dark']),on(180,14.6,['round',.9,2,.9,'dark'])]});k.solid(arc(x,z,3.05,0,360,18),foot,y-8,{top:['#8a8375',PAVING],under:false})
        if(turret){const t=arc(...turret,2.7,0,360,18);k.solid(t,6,y+4.6,{openings:[[b,y+1.6,'slit',.22,1.2,.5],[b+90,y+1.6,'slit',.22,1.2,.5]]});k.parapet(t,y+4.6,{breast:.6,high:.7,merlon:1,gap:.6,thick:.4,loops:false})}
      }
    })
    u(story(['Inner curtain','Innere Mauer'],['Walls of 12 m around a yard of about 40 by 45 m. Before 1289, during the Welsh revolts, they were made thicker.','Mauern von 12 m um einen Hof von etwa 40 mal 45 m. Vor 1289, in der Zeit der walisischen Aufstände, wurden sie verstärkt.']),()=>{
      const o={crest:worn,out:.5}
      curtain([[-15.4,-33],[-15.4,-29],[18.4,-31.6],[18.4,-35.8]],1,18.6,{...o,openings:[[[-6,-30],9,'pointed',1.6,3.2,1,'dark'],[[4,-31],9,'pointed',1.6,3.2,1,'dark'],[[1,-34.6],7.2,'round',1.7,2.5,1.2,'dark']]})
      curtain([[-20.6,-23.6],[-20.6,13],[-16.8,13],[-16.8,-23.6]],1,18.6,{...o,openings:[[-15,-9,-3,3,8].map(z=>[[-20.6,z],9.4,'rect',1.7,2.6,1,'dark']),[-15,-9,-3,3,8].map(z=>[[-16.8,z],9.2,'rect',2,3,1,'dark'])].flat()})
      curtain([[-14,18],[-14,21.8],[19.4,22.4],[19.4,18.6]],1,19.2,{...o,openings:[[[0,18.4],8,'round',1.4,2.4,1,'dark'],[[8,18.4],13,'rect',1.1,1.8,1,'dark'],[[-6,21.8],13,'rect',1,1.6,1,'dark']]})
      curtain([[21.2,-30.4],[21.2,-17],[25.4,-17],[25.4,-30.4]],1,18.8,o);curtain([[21.4,4.6],[21.4,17.4],[26,17.4],[26,4.6]],1,20.4,o)
    })
    u({ink:'#b3a998',kind:ASHLAR,...story(['Gatehouse','Torhaus'],['The heart of the castle and the house of its constable. The first of them was Master James of Saint George himself, who planned the castle. Three gates and three portcullises blocked the way; large windows look into the safe yard.','Das Herz der Burg und das Haus ihres Verwalters. Der erste war Meister James of Saint George selbst, der die Burg plante. Drei Tore und drei Fallgitter sperrten den Weg; große Fenster blicken in den sicheren Hof.'])},()=>{
      const D=(z,s)=>[...arc(27.6,z,5.8,0,180,16),[21.4,z+5.8],[21.4,z-5.8]],win=['pointed',1.5,3.2,.9,'dark']
      for(const z of [-12.2,-.4])tower(D(z),1,24.6,{out:.7,crest:worn,hole:grow(D(z),-2.6),openings:[...[60,90,120].flatMap(b=>[[b,9.2,...slit],[b,14.4,...slit],[b,19.4,...small]])]})
      for(const z of [-12.2,-.4])k.solid(grow(D(z),-2.55),1,10,{top:['#8a8375',PAVING],under:false})
      const F=face([31,-3.6],[31,-9]);k.solid([[21.4,-9],[21.4,-3.6],[31,-3.6],[31,-9]],1,25.6,{top:['#a59d8c',PAVING],openings:rows(F,[[7.4,[2.7],{n:1,w:2.7,h:4.2,kind:'round',back:'dark',deep:2.4,over:false,sill:false}],[15,[2.7],{n:1,w:1.5,h:3,kind:'pointed',back:'dark',deep:.9,over:false}]])});loose(TRIM,PLAIN,()=>arch(F,2.7,7.4,10.3,1.6,.35,.2,12));k.parapet([[31,-9],[31,-3.6]],25.6,{closed:false,loops:false,breast:.8,high:.7,merlon:1.2,gap:.7})
      // The house behind, without its floors and roof: outer wall, cross walls, and the show side to the yard.
      const ring=[[13,-18],[13,5.4],[22,5.4],[22,-18]],yardside=face([13,-14.6],[13,2])
      k.solid(ring,2,24.6,{holes:[[[16,-15.6],[16,-9],[20.4,-9],[20.4,-15.6]],[[16,-3.6],[16,3],[20.4,3],[20.4,-3.6]]],openings:[...rows(yardside,[[7,[8.3],{n:1,w:2.9,h:3.8,kind:'round',back:'dark',deep:2,over:true,sill:false}],[12.4,[2.6,8.3,14],{n:1,w:1.7,h:3.4,kind:'pointed',back:'dark',deep:1,over:true}],[18.4,[2.6,8.3,14],{n:1,w:1.7,h:3.4,kind:'pointed',back:'dark',deep:1,over:true}],[7.4,[3,13.6],{...door,kind:'round',w:1.2}]]),[[18.6,-18],12.6,...win],[[18.6,-18],18.6,...win],[[18.6,5.4],12.6,...win],[[18.6,5.4],18.6,...win]]})
      for(const [a,b] of [[[13,-14],[13,1.6]],[[17,5.4],[22,5.4]],[[22,-18],[17,-18]]])k.parapet([a,b],24.6,{closed:false,loops:false,breast:.7,high:.7,merlon:1.6,gap:.9,thick:.5})
      for(const z of [-17.4,5]){const t=arc(13.6,z,3.6,0,360,22);k.solid(t,2,30.2,{out:.4,openings:[[270,10,...slit],[250,17,...slit],[290,23,...slit],[270,27,'rect',.6,1,.5,'dark']]});k.parapet(t,30.2,{breast:.6,high:.75,merlon:1.1,gap:.65,thick:.4,loops:false});loose(TRIM,PLAIN,()=>k.band(t,0,k.lengthOf(t),-.05,.14,29.8,30.1))}
      k.stairs([10.6,-13.4,7.2],[12.6,-9.6,7.2],1,{solidTo:6});k.stairs([6.6,1.6,7.1],[12.8,1.6,12.2],1.8,{solidTo:6})
      loose('#dcdad2',PLAIN,()=>k.cone(13.8,-15.6,.09,.05,30.2,38,6));for(const [ink,y] of [['#e9e7e0',36.6],['#3d7a43',35.5]])loose(ink,PLAIN,()=>{const q=[[13.9,y,-15.6],[17,y+.2,-14.8],[17,y+1.3,-14.8],[13.9,y+1.1,-15.6]];k.quad(...q);k.quad(...[...q].reverse())})
    })
    u(story(['Outer ward and barbican','Äußerer Hof und Vorwerk'],['A low outer wall runs closely around the high one, which could shoot over it. Before the gate the bridge crossed a ditch cut into the rock, between two gate towers.','Eine niedrige äußere Mauer läuft dicht um die hohe, die über sie hinwegschießen konnte. Vor dem Tor führte die Brücke über einen in den Fels gehauenen Graben, zwischen zwei Tortürmen hindurch.']),()=>{
      const low=[[36.4,-12.4,8.8],[34.4,-22,8.6],[32.6,-34,8.4],[31.6,-40,8.2],[27.6,-44,8.4],[20,-43.4,8.4],[8,-41,8.4],[-4,-39.6,8.2],[-15,-39.4,7.8],[-24,-38.6,7],[-27.6,-34,6.4],[-29,-24,5.6],[-30,-8,5.4],[-29.6,8,5],[-28.6,22,3.6],[-24.8,28.4,3.2],[-16,30.4,4.6],[-4,31,7.8],[1,33.4,8.8],[5.4,33.6,8.8],[8,31.6,8.8],[27,31,9],[32.4,27,9.2],[34.4,18,8.8],[36.4,2,8.8],[36.9,-1.2,8.8]]
      for(let i=0;i<low.length-1;i++){const [a,b]=[low[i],low[i+1]];line(a,b,1.5,[a,b],{rag:.25,sink:5,step:1.6})}
      for(const z of [-10.4,-3]){const t=arc(36.8,z,2,0,360,16);k.solid(t,-6,z<-5?13:12.6,{out:.5,openings:[[90,9,'slit',.22,1.3,.5]]})}
      for(const x of [-2.8,3.2]){const t=arc(x,-41.4,1.8,0,360,14);k.solid(t,-1,x<0?9:8.4,{out:.3,top:['#8a8375',PAVING]})}
    })
    u({ink:'#a59b8b',...story(['Buildings in the yard','Bauten im Hof'],['Of the hall and the kitchen on the west side, the chapel in the north and the granary in the south only low walls remain.','Von Halle und Küche an der Westseite, der Kapelle im Norden und dem Kornhaus im Süden stehen nur niedrige Mauern.'])},()=>{
      const o={rag:.3,sink:1,step:1};line([-7.6,6.4],[-7.6,17.8],.9,[[-7.6,7,11],[-7.6,17,12.4]],o);line([-7.8,5.6],[-7.8,-13],.9,7.9,o);line([-16.8,5.6],[-7.8,5.6],.9,8.6,o);line([-16.6,-13],[-7.8,-13],.9,8.2,o)
      line([-8.2,-28.4],[-8.2,-21.6],1.1,[[-8.2,-28,15.6],[-8.2,-22,12]],{...o,windows:[]});line([1.4,-29.4],[1.4,-23],1.1,[[1.4,-29,10.4],[1.4,-23,8]],o);line([-8.2,-22],[1.4,-23],.9,8.2,o);line([4,12],[4,17.6],.9,8,o);line([4,12],[15,12],.9,7.9,o)
    })
    u({ink:'#7f7a70',kind:RUBBLE,...story(['Way from the sea','Weg vom Meer'],['When the castle was built the sea reached the foot of the rock. A walled stair of 108 steps led down to a water gate; over it food from Ireland saved the castle in the siege of 1294 to 1295.','Zur Bauzeit reichte das Meer bis an den Fuß des Felsens. Eine ummauerte Treppe mit 108 Stufen führte zu einem Wassertor; über sie rettete Nahrung aus Irland die Burg bei der Belagerung von 1294 bis 1295.'])},()=>{
      const w=[[-29.4,14],[-38,18],[-44,4],[-43,-16],[-46,-34],[-52,-46]].flatMap((q,i,all)=>i<all.length-1?[0,1,2].map(j=>[0,1].map(c=>q[c]+(all[i+1][c]-q[c])*j/3)):[q]);for(let i=0;i<w.length-1;i++)line(w[i],w[i+1],1.1,[w[i],w[i+1]].map(([x,z])=>[x,z,ground(x,z)+1.7]),{rag:.3,sink:2,step:1.8})
    })
  })
  // The footbridge of 2015 from the town.
  loose('#6d7376',PLAIN,()=>{const path=[[39,-6.8,8.6],[54,-6.6,8.4],[62,-1,7.6],[70,7,7.4]];for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],c=[(a[0]+b[0])/2,(a[1]+b[1])/2],d=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[0]-a[0],-(b[1]-a[1]))*180/Math.PI,f=frame(...c,t);k.solid(rect(f,d+.6,2.6),Math.min(a[2],b[2])-.35,Math.min(a[2],b[2])-.1,{top:['#8f8577',WOOD]});for(const s of [-1.25,1.25]){const y=Math.min(a[2],b[2]),q=at(f,-d/2,s),r=at(f,d/2,s);k.beam([q[0],y+1,q[1]],[r[0],y+1,r[1]],.08);for(let j=0;j<=d;j+=1.6){const [x,z]=at(f,j-d/2,s);k.beam([x,y-.2,z],[x,y+1,z],.05)}}}for(const x of [44,51])k.solid(arc(x,-6.7,.45,0,360,10),-1,8.2)})
  const coat=['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'];for(let i=0;i<34;i++){const [x,z,a,b]=[[2,-10,8,8],[2,8,8,5],[60,20,8,14],[-25,0,2,14],[62,-14,6,8]][i%5];p.person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:coat[i%6]})}
}

export const castle=surveyed({
  id:'harlech',name:['Harlech Castle','Harlech Castle'],place:['Wales','Wales'],spot:[-4.1092,52.8599],zero:50,survey:150,reach:130,office:'wal',seed:3,woods:[110,.1],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-32,-40],[-24,-46],[22,-49],[34,-46],[41,-14],[58,-12],[74,6],[70,12],[42,0],[37,28],[26,35],[-28,34],[-34,10]],"ledges":[[[34.4,-22],[31.6,-40],[27.6,-44],[8,-41],[-15,-39],[-24,-38.6],[-29,-24],[-30,-8],[-29,18],[-24.8,28.4],[-4,31],[4,34],[27,31],[34.4,18],[37,-3]]],"paving":[[[60,0],[74,4],[72,20],[56,34],[50,26]],[[9,-12],[9,0],[13,0],[13,-12]]],"lawns":[]},
  soil:{uGrass:'#5f7d3a',uDry:'#838a50',uSoil:'#6f6757',uRock:'#7b766c',uTree:'#3f5631',uPath:'#99938a'},air:['#7fa3c6','#d9e2e6'],sun:[145,42],
  look:{wall:['#b9b0a2',ASHLAR],roof:['#565c66',SLATE],trim:'#c9beac',eaves:.3,windows:{wide:1,high:1.5,every:3.3,story:3}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['On a steep rock that the sea once washed, built from 1283 to 1289 in seven years.','Auf einem steilen Felsen, den einst das Meer umspülte, von 1283 bis 1289 in sieben Jahren gebaut.']]],
  home:[[0,8,-4],215,14,170],cover:[[2,9,-4],218,10,132],mini:{view:[[2,0,-4],215,30,250],foot:-20},
  sights:[
    [['Gate side','Torseite'],[30,14,-6],88,12,84],[['Gatehouse from the yard','Torhaus vom Hof'],[14,14,-6],262,30,58],[['Above the sea plain','Über der Küstenebene'],[-20,6,-4],292,4,170],[['Inner yard','Innerer Hof'],[0,8,-6],10,42,72],[['South side','Südseite'],[2,10,22],172,10,96],[['From above','Von oben'],[2,0,-6],180,66,210]
  ],
  story:[
    ['Harlech held out in 1294 with a few dozen men because ships could reach the foot of the rock. In 1404 Owain Glyndŵr took it after a long siege and held his court and a parliament here, until the English won it back in 1409.','Harlech hielt 1294 mit wenigen Dutzend Mann stand, weil Schiffe den Fuß des Felsens erreichten. 1404 nahm Owain Glyndŵr die Burg nach langer Belagerung und hielt hier Hof und ein Parlament, bis die Engländer sie 1409 zurückgewannen.'],
    ['In the Wars of the Roses it stood for Lancaster for seven years and fell in 1468; the song “Men of Harlech” is linked with this siege. In March 1647 it was the last royal castle to surrender in the Civil War. It is a World Heritage Site.','In den Rosenkriegen hielt sie sieben Jahre für Lancaster und fiel 1468; das Lied „Men of Harlech“ wird mit dieser Belagerung verbunden. Im März 1647 ergab sie sich als letzte königliche Burg des Bürgerkriegs. Sie gehört zum Welterbe.']
  ],
  about:['Outlines, wall tops and ground come from a laser scan of 2022 with a height every metre. The five windows toward the sea and the broken battlements follow a photograph of about 1890; the other windows and the loops are estimated from descriptions. The rough tops of the low walls are invented. The houses of the town are simple bodies with windows added by rule.','Umrisse, Mauerkronen und Gelände stammen aus einem Laserscan von 2022 mit einer Höhe je Meter. Die fünf Fenster zur See und die abgebrochenen Zinnen folgen einer Fotografie um 1890; die übrigen Fenster und die Scharten sind nach Beschreibungen geschätzt. Die Bruchkanten der niedrigen Mauern sind erfunden. Die Häuser des Ortes sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Cadw, Harlech Castle','https://cadw.gov.wales/visit/places-to-visit/harlech-castle'],['UNESCO, Castles and Town Walls of King Edward in Gwynedd','https://whc.unesco.org/en/list/374']]
})
