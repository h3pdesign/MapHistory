import {surveyed} from './survey.js'
import {face} from './facade.js'
import {isles,wards} from './isles.js'
import {arc,ASHLAR,at,frame,grow,PAVING,PLAIN,rect,RUBBLE,SLATE,WOOD} from './kit.js'

// Beaumaris Castle, drawn over the Welsh Government's laser scan of 2022, which gives the outlines, wall tops and ground; windows after
// descriptions. Level 0 lies 5 m above the sea, at the grass of the inner ward.
const STONE='#9d9686',TRIM='#b4ab9a'
const story=(name,text)=>({item:{name,text}})
/** Outline of a tower with a round front: middle of the round, radius, bearing it looks to, depth behind the middle. */
const round=(x,z,r,b,d)=>{const f=frame(x,z,b);return [...arc(x,z,r,b-90,b+90,16),at(f,-d,r),at(f,-d,-r)]}

function more(k,ground,p){
  const {m}=isles(k,ground,{stone:STONE,trim:TRIM}),{rows,loose,arch}=m,u=k.using
  const {tower,curtain}=wards(k,{trim:TRIM,middle:[-3,-3]})
  const slit=['slit',.22,1.7,.9],small=['rect',.7,1.2,.8,'dark'],tall=['pointed',1.7,4.2,1,'dark'],worn={breast:.5,high:.35,merlon:2.6,gap:1.6,thick:.6,cope:undefined},floor=['#8a8375',PAVING]
  u({ink:STONE,kind:RUBBLE},()=>{
    u(story(['Towers of the inner ward','Türme des inneren Hofs'],['Six towers and two gatehouses stand around the high wall. They were planned about twice as high, with turrets, but money and men went to the war in Scotland.','Sechs Türme und zwei Torhäuser stehen an der hohen Mauer. Sie waren etwa doppelt so hoch geplant, mit Türmchen, doch Geld und Leute gingen in den Krieg in Schottland.']),()=>{
      for(const [x,z,r,b] of [[22.4,-42,6.6,28],[-43.2,-24.6,6.8,298],[-27.2,37.6,6.8,208],[39.8,19.6,6.9,118]])tower(arc(x,z,r,0,360,30),-1,12.4,{out:.7,crest:worn,hole:arc(x,z,2.8,0,360,16),openings:[-75,-25,25,75].flatMap(d=>[[b+d,2,...slit],[b+d,7.6,...slit]]).concat([[b+180,1,'round',1.1,2.1,.9,'dark']])}),k.solid(arc(x,z,2.85,0,360,16),-1,.4,{top:floor,under:false})
      const w=round(-39.6,7.8,6.4,262,6);tower(w,-1,12.6,{out:.7,crest:worn,hole:[[-41,5],[-40.4,10.6],[-35.6,10],[-36.2,4.6]],openings:[...[212,262,312].flatMap(b=>[[b,2,...slit],[b,7.6,...slit]]),[82,1,'round',1.2,2.2,.9,'dark']]});k.solid([[-41.1,4.9],[-40.5,10.7],[-35.5,10.1],[-36.1,4.5]],-1,.4,{top:floor,under:false})
    })
    u(story(['Chapel tower','Kapellenturm'],['Its upper floor holds the chapel: a small vaulted room with pointed windows between slender ribs, the finest one in the castle.','Im Obergeschoss liegt die Kapelle: ein kleiner gewölbter Raum mit Spitzbogenfenstern zwischen schlanken Rippen, der schönste der Burg.']),()=>{
      const c=round(34.4,-12.4,6.3,76,7);tower(c,-1,12,{out:.7,crest:{...worn,breast:.9},openings:[...[31,53.5,76,98.5,121].flatMap(b=>[[b,1.6,...slit],[b,6,'pointed',.75,2.8,.9,'pane']]),[256,1,'round',1.3,2.3,.9,'dark'],[256,6,'pointed',1.1,2.2,.9,'dark']]})
    })
    u(story(['Inner curtain','Innere Mauer'],['Up to 11 m high and almost 5 m thick. A passage runs through it at the height of the first floor around nearly the whole ward.','Bis zu 11 m hoch und fast 5 m dick. In Höhe des ersten Stocks läuft ein Gang durch sie, fast um den ganzen Hof.']),()=>{
      const o={crest:worn,out:.5,inside:true}
      for(const [ring,list] of [
        [[[-37,-28.6],[-36,-23.4],[-22,-26.8],[-23.4,-31.4]],[]],[[[2.6,-35.6],[3.6,-31],[19.6,-35.6],[17,-39.8]],[]],[[[20.4,-36],[25.6,-37.4],[30.2,-18.6],[25.2,-17.6]],[[23.4,-27]]],[[[28.6,-6.4],[33.4,-7.4],[38.2,13.4],[32.6,14.6]],[[31.2,4]]],
        [[[34,18.6],[35.2,23],[21.2,26.6],[20,22]],[]],[[[-4,27.6],[-3.2,33],[-21.4,36.8],[-22.6,32]],[]],[[[-25.4,31.6],[-31,31.4],[-34.8,14.2],[-30.4,13]],[[-28.4,22]]],[[[-32,1],[-36.8,.6],[-41,-18.4],[-36.6,-19]],[[-35,-9]]]
      ])curtain(ring,-1,11.6,{...o,openings:list.flatMap(q=>[[q,.8,'round',1.2,2.2,1,'dark'],[q,6,'rect',.9,1.6,1,'dark']])})
    })
    u({ink:'#a29a89',...story(['North gatehouse','Nördliches Torhaus'],['The back of the greater gatehouse shows five tall windows of a hall on the first floor. The storey above them was never built.','Die Rückseite des größeren Torhauses zeigt fünf hohe Fenster einer Halle im ersten Stock. Das Geschoss darüber wurde nie gebaut.'])},()=>{
      for(const [x,z] of [[-20.2,-36.6],[-5,-40.6]]){const r=round(x,z,5.7,-15,7);tower(r,-1,16.4,{out:.7,crest:worn,hole:grow(r,-2.4),openings:[-60,-15,30].flatMap(b=>[[b,1.8,...slit],[b,7,...slit],[b,12,...small]])});k.solid(grow(r,-2.35),-1,.3,{top:floor,under:false})}
      const F=face([-8.6,-42.2],[-15.6,-40.4]);k.solid([[-15.6,-40.4],[-14,-34],[-7,-35.8],[-8.6,-42.2]],-1,15.6,{top:PAVED,openings:[...rows(F,[[.3,[3.6],{n:1,w:2.8,h:4,kind:'pointed',back:'dark',deep:2.2,over:true,sill:false}],[8.4,[3.6],{n:1,w:1.4,h:2.8,kind:'pointed',back:'dark',deep:1,over:false}]])]})
      const hall=[[-24.4,-32],[-22,-21.6],[3.8,-28],[1.4,-38]],G=face([-20.4,-21.9],[2.6,-27.7]);k.solid([hall[0],hall[1],hall[2],hall[3]],-1,11.8,{holes:[[[-20.6,-30.8],[-19.4,-25],[.4,-30],[-1,-35.6]]],openings:[...rows(G,[[5.2,[3.4,7.6,11.9,16.2,20.4],{n:1,w:1.9,h:4.4,kind:'round',back:'dark',deep:1.2,over:true}],[.4,[11.9],{n:1,w:2.8,h:3.9,kind:'round',back:'dark',deep:2,over:true,sill:false}],[.6,[5,18.6],{n:1,w:1.1,h:2.1,kind:'round',back:'dark',deep:1,over:true,sill:false}]])]})
      const cross=frame(-9.6,-30.6,75);for(const s of [-3.2,3.2])k.solid(rect(frame(...at(cross,s,0),75),1,9),-1,4)
      for(const [x,z] of [[-21.4,-19.4],[4.6,-26]]){const t=arc(x,z,3.2,0,360,20);k.solid(t,-1,13,{out:.4,openings:[[165,2,...slit],[165,8,...slit]]});k.parapet(t,13,worn)}
    })
    u({ink:'#a29a89',...story(['South gatehouse and barbican','Südliches Torhaus und Vorwerk'],['Whoever entered here met a barbican with a bent way, then three portcullises and two doors in the vaulted passage. Its rear half stops at the footings.','Wer hier eintrat, traf auf ein Vorwerk mit geknicktem Weg, dann auf drei Fallgitter und zwei Türen im gewölbten Durchgang. Die hintere Hälfte endet bei den Fundamenten.'])},()=>{
      for(const [x,z] of [[-.2,36.6],[15,33]]){const r=round(x,z,6.1,165,7);tower(r,-1,11,{out:.7,crest:worn,hole:grow(r,-2.5),openings:[120,165,210].flatMap(b=>[[b,1.8,...slit],[b,7,...slit]])});k.solid(grow(r,-2.45),-1,.3,{top:floor,under:false})}
      const F=face([4.8,38.4],[11.2,36.8]);k.solid([[4.6,37.4],[11,35.8],[9,27.6],[2.6,29.2]],-1,10.4,{top:PAVED,openings:[...rows(F,[[.3,[3.2],{n:1,w:2.8,h:3.9,kind:'pointed',back:'dark',deep:2.2,over:true,sill:false}],[6.6,[3.2],{n:1,w:1.1,h:2.2,kind:'pointed',back:'dark',deep:1,over:false}]]),[[5.8,28.4],.3,'round',2.8,3.7,2,'dark']]})
      const low=(a,b,h)=>{const f=face(a,b);k.solid(rect(frame(...f.at(f.long/2,0),f.turn),f.long,1.6),-1,h)};low([-6,27.6],[-9.4,17.6],1.2);low([-9.4,17.6],[14.4,11.4],.8);low([14.4,11.4],[17,21.6],1.4);low([2.6,28.6],[.4,17],1);low([9,27],[6.6,15],1);for(const [x,z] of [[-10.2,16.6],[15.2,10.2]])k.solid(arc(x,z,2.7,0,360,20),-1,2)
      const b=[[4,40.8],[4.6,47.4],[6.8,48.6],[16.4,46.4],[17,44.4],[16.2,38]];for(let i=0;i<b.length-1;i++){const f=face(b[i],b[i+1]);k.solid(rect(frame(...f.at(f.long/2,0),f.turn),f.long+1,1.5),-1,5.4,{openings:i===3?[[f.at(f.long*.3),1.6,...slit],[f.at(f.long*.7),1.6,...slit]]:i===0?[[f.at(f.long/2),.2,'round',1.9,3,.9,'dark']]:[]})}
    })
    u(story(['Outer curtain','Äußere Mauer'],['A lower ring with twelve towers and two gates, set askew to the inner gates so that nobody could run straight through. From loops all around archers covered the moat.','Ein niedrigerer Ring mit zwölf Türmen und zwei Toren, schräg versetzt zu den inneren Toren, damit niemand geradewegs hindurchstürmen konnte. Aus Scharten ringsum bestrichen Schützen den Graben.']),()=>{
      const line=[[-9.4,52.4],[-41,53],[-54.6,9],[-61.4,-31],[-42.4,-45.4],[-23,-57.6],[-5,-58.6]],east=[[14,-58.6],[33,-58.4],[41.6,-36],[49,-15.4],[53,6],[55.4,28],[22.6,49],[8,52]]
      for(const path of [line,east])for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],f=face(a,b),r=rect(frame(...f.at(f.long/2,0),f.turn),f.long,2.6),n=Math.max(2,Math.round(f.long/5));curtain(r,-2,5,{out:.4,least:7,crest:{breast:.9,high:.8,merlon:1.7,gap:.8,thick:.5},openings:Array.from({length:n},(_,j)=>[f.at(f.long*(j+.5)/n,1.3),1.2,...slit]).concat(Array.from({length:n},(_,j)=>[f.at(f.long*(j+.5)/n,-1.3),1.2,...slit]))})}
      for(const [x,z,r,y] of [[-41,53,3.6,7.4],[-54.6,9,3,6.4],[-58.6,-11,3,6.6],[-62.4,-32,4.7,8.6],[-42.4,-45.6,3.2,6.8],[-23,-58,3.4,7],[33.4,-58.6,4.2,7],[41.8,-36,2.8,6.6],[49.4,-15.4,3,5.8],[53,6,2.8,6],[55.6,27.6,3.8,6.4],[-47.6,31.6,3,6.6]]){const b=Math.atan2(x+3,-(z+3))*180/Math.PI;tower(arc(x,z,r,0,360,20),-2,y,{out:.5,crest:{breast:.8,high:.7,merlon:1.2,gap:.7,thick:.45},openings:[-45,0,45].map(d=>[b+d,1.6,...slit])})}
    })
    u(story(['Gate next the Sea','Tor am Meer'],['Ships of 40 tons could sail up to this gate at high tide and unload at a dock beside it. The spur wall with a platform guarded it; murder holes open above the entrance.','Schiffe von 40 Tonnen konnten bei Flut bis vor dieses Tor fahren und an einem Dock daneben entladen. Die vorspringende Mauer mit einer Plattform schützte es; über dem Eingang öffnen sich Gusslöcher.']),()=>{
      for(const [x,z] of [[-6.8,55],[4.6,54.4]]){const r=round(x,z,3.7,178,4.4);tower(r,-2,10.4,{out:.5,crest:{breast:.8,high:.7,merlon:1.2,gap:.7},hole:arc(x,z,1.7,0,360,10),openings:[130,178,226].flatMap(b=>[[b,1.6,...slit],[b,6,...slit]])});k.solid(arc(x,z,1.75,0,360,10),-2,4,{top:floor,under:false})}
      const F=face([-3.4,56],[1.2,55.8]);k.solid([[-3.6,50.4],[-3.4,56],[1.2,55.8],[1.1,50.2]],-2,9.6,{top:PAVED,openings:[...rows(F,[[.2,[2.3],{n:1,w:2.4,h:3.6,kind:'pointed',back:'door',deep:1.4,over:true,sill:false}],[6,[2.3],{n:1,w:.9,h:1.6,kind:'pointed',back:'dark',deep:.8,over:false}]]),[[-1.2,50.3],.2,'round',2.4,3.4,1.2,'dark']]});k.parapet([[1.2,55.8],[-3.4,56]].reverse(),9.6,{closed:false,loops:false,breast:.8,high:.7,merlon:1.1,gap:.6})
      loose(TRIM,PLAIN,()=>arch(F,2.3,.2,2.4,1.45,.3,.16,10))
      u({ink:'#8a7455',kind:WOOD},()=>k.solid(rect(frame(-1.1,64.6,178),17.4,2.8),-.25,.05));for(const z of [60.6,65,69.4])k.solid(rect(frame(-1.1,z,88),.5,2.6),-2.4,-.25)
      // The spur beside the dock.
      const S=[[19.8,49.6],[24.6,49],[29.6,77.4],[25.2,79.6]];curtain(S,-2.4,5.4,{out:.5,crest:{breast:.9,high:.8,merlon:1.7,gap:.8,thick:.5},openings:[55,61,67,73].flatMap(z=>[[[20.6+(z-49)*.18,z],1.2,...slit],[[25+(z-49)*.17,z],1.2,...slit]])})
    })
    u(story(['Llanfaes Gate','Llanfaes-Tor'],['The northern gate of the outer ring, named after the town whose people had to move for the castle. It was left half built.','Das nördliche Tor des äußeren Rings, benannt nach dem Ort, dessen Bewohner der Burg weichen mussten. Es blieb halb fertig.']),()=>{
      for(const x of [-2.4,11]){const r=round(x,-61,3.6,0,5);tower(r,-2,x<0?8.6:7.8,{out:.5,crest:worn,openings:[[0,1.6,...slit],[-50,1.6,...slit],[50,1.6,...slit]]})}
      k.solid([[1.2,-62.2],[1.2,-56],[7.4,-56],[7.4,-62.2]],-2,7.6,{top:PAVED,openings:[[[4.3,-62.2],.2,'pointed',2.6,3.6,1.4,'dark'],[[4.3,-56],.2,'round',2.6,3.4,1.4,'dark']]})
    })
  })
  const coat=['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'];for(let i=0;i<34;i++){const [x,z,a,b]=[[-3,-2,18,12],[8,4,14,8],[-40,70,18,4],[60,60,10,10],[-14,44,8,2]][i%5];p.person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:coat[i%6]})}
}
const PAVED=['#a09a8c',PAVING]

export const castle=surveyed({
  id:'beaumaris',name:['Beaumaris Castle','Beaumaris Castle'],place:['Wales','Wales'],spot:[-4.0897,53.2648],zero:5,survey:150,reach:120,office:'wal',seed:8,woods:[110,.1],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-68,-34],[-26,-64],[-6,-67],[16,-67],[40,-64],[62,28],[32,52],[32,82],[-12,80],[-12,62],[-46,60]],"ledges":[],"paving":[[[-6,72],[3,72],[4,84],[-8,84]]],"lawns":[]},
  soil:{uGrass:'#5f8038',uDry:'#7f9048',uSoil:'#6f6757',uRock:'#77716a',uTree:'#3f5631',uPath:'#a09a8e'},air:['#7fa3c6','#d9e2e6'],
  look:{wall:['#cfc8ba',ASHLAR],roof:['#565c66',SLATE],trim:'#d9d1c1',eaves:.3,windows:{wide:1,high:1.5,every:3.2,story:3}},more,
  // The yard, then the moat on three sides.
  level:[[[[-59,-31],[-23,-55],[33,-56],[52,28],[21,47],[-39,50.4]],.1],[[[-43.4,55.4],[-57,10],[-67.4,-31],[-66,-37],[-44,-49.6],[-25,-62.4],[-6,-65.6],[16,-65.6],[38,-63],[42,-74],[16,-79],[-10,-78],[-33,-73],[-56,-57],[-80,-41],[-81,-28],[-70,12],[-55,64],[-46,73],[-14,76],[19,79],[24.6,80],[19.6,52.6],[9,56],[4,60],[-8,60],[-14,56]],-1.5]],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The last and most regular of Edward I’s castles in Wales, begun in 1295 and never finished.','Die letzte und regelmäßigste Burg Eduards I. in Wales, 1295 begonnen und nie vollendet.']]],
  home:[[-2,2,2],205,26,180],cover:[[-3,3,8],206,18,150],mini:{view:[[-4,0,0],200,40,240],foot:-3},
  sights:[
    [['Gate next the Sea','Tor am Meer'],[-1,4,56],196,16,46],[['Across the moat','Über den Graben'],[-44,3,8],238,16,74],[['Inner ward','Innerer Hof'],[-6,5,-22],165,28,58],[['Chapel tower','Kapellenturm'],[32,5,-12],290,24,56],
    [['Between the walls','Zwischen den Mauern'],[-42,4,14],205,22,48],[['Dock and spur wall','Dock und Sporn'],[14,2,58],150,16,70],[['Llanfaes Gate','Llanfaes-Tor'],[4,4,-56],12,12,72],[['From above','Von oben'],[-3,0,0],180,72,205]
  ],
  story:[
    ['After the revolt of Madog ap Llywelyn, Edward I had a castle built on the “beautiful marsh” of Anglesey. In the first summer some 2,600 people worked here under Master James of Saint George. Two rings of walls, four-sided and even, stand one within the other and let archers shoot from several levels at once.','Nach dem Aufstand des Madog ap Llywelyn ließ Eduard I. auf dem „schönen Sumpf“ von Anglesey eine Burg bauen. Im ersten Sommer arbeiteten hier rund 2600 Menschen unter Meister James of Saint George. Zwei Mauerringe, vierseitig und ebenmäßig, liegen ineinander und ließen Schützen aus mehreren Höhen zugleich schießen.'],
    ['The money ran short from 1296 on; about 1330 the work stopped for good. Owain Glyndŵr’s men held the castle from 1403 to 1405, and in the Civil War it surrendered to Parliament in 1646. It is a World Heritage Site together with Caernarfon, Conwy and Harlech.','Ab 1296 fehlte das Geld; um 1330 endete die Arbeit für immer. Von 1403 bis 1405 hielten Owain Glyndŵrs Leute die Burg, im Bürgerkrieg ergab sie sich 1646 dem Parlament. Zusammen mit Caernarfon, Conwy und Harlech gehört sie zum Welterbe.']
  ],
  about:['Outlines, wall tops and ground come from a laser scan of 2022 with a height every metre. The plan was compared with a photograph from the air, the court side of the north gatehouse with one from the ground; other windows, gates and loops are estimated. Broken tops are drawn as low battlements. The houses of the town are simple bodies with windows added by rule.','Umrisse, Mauerkronen und Gelände stammen aus einem Laserscan von 2022 mit einer Höhe je Meter. Der Grundriss wurde mit einem Luftbild verglichen, die Hofseite des nördlichen Torhauses mit einer Aufnahme vom Boden; andere Fenster, Tore und Scharten sind geschätzt. Bruchkanten sind als niedrige Zinnen gezeichnet. Die Häuser der Stadt sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Cadw, Beaumaris Castle','https://cadw.gov.wales/visit/places-to-visit/beaumaris-castle'],['UNESCO, Castles and Town Walls of King Edward in Gwynedd','https://whc.unesco.org/en/list/374']]
})
