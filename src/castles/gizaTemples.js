import {ASHLAR,BRICK,CASING,COBBLE,DARK,EARTH,FIELD,PAVING,PLAIN,PLASTER,ROCK,frame,grow,rect,within} from './kit.js'
import {base,box,BOATS,FIRST,FLOOR,HOLLOW,KHAFRE,KHUFU,MENKAURE,NOW,near} from './gizaLand.js'
import {CORE,GRANITE,TODAY,WHITE,chance,gang,shaft,story} from './gizaPyramids.js'

// Temples, causeways, boat pits and walls of Giza.
const SAND='#bda67d',ROCKS='#bfa273',MUD='#a98a62',KHUFU_=[FIRST+1,NOW],KHAFRE_=[-2493,NOW],MENKAURE_=[-2471,NOW]

export function temples(k,ground,own){
  const during=(span,draw)=>k.using({span},draw),{person,boat,blocks}=own,loose=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)
  const pillar=(x,z,w,y0,y1,d=w)=>k.solid(box(x-w/2,x+w/2,z-d/2,z+d/2),y0,y1)
  /* A way with its bank: places [x, z, height]; w wide on top, spreading downwards to the ground. */
  const bank=(places,w,lean=.18,above=0)=>{
    const rows=[];places.slice(1).forEach((b,i)=>{const a=places[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/28));for(let j=i?1:0;j<=n;j++)rows.push(a.map((v,e)=>v+(b[e]-v)*j/n))})
    k.sweep(rows.map((p,i)=>{const q=rows[Math.max(0,i-1)],r=rows[Math.min(rows.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1]),s=[-(r[1]-q[1])/l,(r[0]-q[0])/l],low=Math.min(ground(p[0],p[1],-1400),p[2])-2,o=w/2+(p[2]-low)*lean,c=(d,h)=>[p[0]+s[0]*d,h,p[1]+s[1]*d];return [c(-w/2,p[2]+above),c(w/2,p[2]+above),c(o,low),c(-o,low)]}))
    return rows
  }
  /* The covered passage on top of a causeway: walls with batter, a roof with a slit for the light. */
  const covered=(places,w=7,h=4.4)=>{
    bank(places,w+3)
    k.using({kind:CASING},()=>k.sweep(places.map((p,i)=>{const q=places[Math.max(0,i-1)],r=places[Math.min(places.length-1,i+1)],l=Math.hypot(r[0]-q[0],r[1]-q[1]),s=[-(r[1]-q[1])/l,(r[0]-q[0])/l],c=(d,e)=>[p[0]+s[0]*d,p[2]+e,p[1]+s[1]*d];return [c(-w/2+.4,h),c(w/2-.4,h),c(w/2,-.3),c(-w/2,-.3)]})))
    loose('#2a221b',DARK,()=>{for(let i=1;i<places.length;i++){const [a,b]=[places[i-1],places[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),s=[-(b[1]-a[1])/l*.22,(b[0]-a[0])/l*.22];k.quad([a[0]+s[0],a[2]+h+.03,a[1]+s[1]],[b[0]+s[0],b[2]+h+.03,b[1]+s[1]],[b[0]-s[0],b[2]+h+.03,b[1]-s[1]],[a[0]-s[0],a[2]+h+.03,a[1]-s[1]])}})
  }
  /* Walls that time has broken: each [x0, z0, x1, z1, thick], in blocks of uneven height. */
  const broken=(walls,y,high,seed,long=4)=>walls.forEach(([x0,z0,x1,z1,t],w)=>{
    const l=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(l/long)),turn=Math.atan2(x1-x0,-(z1-z0))*180/Math.PI
    for(let i=0;i<n;i++){const c=chance(seed+w*13+i),h=high*(.25+.75*chance(seed+w*13+i*.37));if(c<.09)continue;const a=(i+.5)/n;k.using({tone:.88+.2*c},()=>k.solid(rect(frame(x0+(x1-x0)*a,z0+(z1-z0)*a,turn+(c-.5)*3),l/n*(.93+.07*c),t*(.8+.25*chance(seed+i*.7+w))),y-1.5,y+h,{out:.12}))}
  })
  /* A hollow in the ground: its walls, floor and a strip around it that hides the pressed land. */
  const pit=(ring,floor,{wide=11,wall=ROCKS,kind=ROCK,lean=0,level}={})=>{
    const fine=ring.flatMap((p,i)=>{const q=ring[(i+1)%ring.length],n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/7));return Array.from({length:n},(_,j)=>[p[0]+(q[0]-p[0])*j/n,p[1]+(q[1]-p[1])*j/n])}),out=grow(fine,wide),deep=lean?grow(fine,-lean):fine,h=([x,z])=>level??base(x,z),n=fine.length,s=(a,y)=>[a[0],y,a[1]]
    // Rings run against the clock on the map, like all walls.
    loose(wall,kind,()=>{for(let i=0;i<n;i++){const e=(i+1)%n,[a,b,c,d]=[fine[i],fine[e],deep[i],deep[e]];k.quad(s(c,floor),s(d,floor),s(b,h(b)+.06),s(a,h(a)+.06))}k.lid(deep,floor)})
    loose(SAND,EARTH,()=>{for(let i=0;i<n;i++){const e=(i+1)%n;k.quad(s(fine[i],h(fine[i])+.06),s(fine[e],h(fine[e])+.06),s(out[e],base(...out[e])+.04),s(out[i],base(...out[i])+.04))}})
  }
  const ships=(x,z,l,w,along)=>Array.from({length:14},(_,i)=>{const a=-i/14*6.283,c=Math.cos(a),s=Math.sin(a),u=Math.sign(c)*Math.abs(c)**.8*l/2,v=s*w/2;return along?[x+u,z+v]:[x+v,z-u]}).reverse()

  /* ---- Khufu ---- */
  const c1=[[236,-357,.2],[330,-401,-4.5],[560,-509,-17],[905,-671,-36]],t1=['Causeway of Khufu','Aufweg des Cheops'],d1=['Herodotus found it hardly less of a work than the pyramid itself: some 700 metres of covered passage with carved walls, on a bank that crossed the edge of the plateau. Only its foundations were found, under the houses of today. Height and slope are estimated.','Herodot hielt ihn für ein kaum geringeres Werk als die Pyramide: rund 700 Meter überdachter Gang mit Reliefs, auf einem Damm über den Rand des Plateaus. Nur Fundamente wurden gefunden, unter den heutigen Häusern. Höhe und Neigung sind geschätzt.']
  const m1=['Mortuary temple of Khufu','Totentempel des Cheops']
  k.using({ink:WHITE,kind:ASHLAR},()=>{
    during(KHUFU_,()=>{
      story(k,t1,d1,()=>k.using({ink:'#e2d3b0'},()=>covered(c1)))
      story(k,m1,['52 metres wide, with a court paved in black basalt and pillars of red granite. Only the pavement is left, so its walls are a reconstruction.','52 Meter breit, mit einem Hof aus schwarzem Basalt und Pfeilern aus rotem Granit. Nur das Pflaster ist erhalten, die Wände sind rekonstruiert.'],()=>{
        k.solid(box(194,236,-383,-331),-1.5,7.6,{out:.5,holes:[box(203,230,-377,-337)],top:['#ddcda8',PAVING]})
        k.using({ink:GRANITE,kind:CASING},()=>{for(let z=-374.5;z<=-338;z+=4.1)for(const x of [205.7,227.3])pillar(x,z,1.1,-.3,5.6);for(let x=209.8;x<227;x+=4.4)for(const z of [-374.5,-339])pillar(x,z,1.1,-.3,5.6)})
        k.solid(box(203.1,207.4,-376.9,-337.1),5.6,6.7);k.solid(box(225.6,229.9,-376.9,-337.1),5.6,6.7);k.solid(box(207.41,225.59,-376.9,-372.6),5.6,6.7);k.solid(box(207.41,225.59,-341.4,-337.1),5.6,6.7)
        loose('#4a4745',PAVING,()=>k.lid(box(203,230,-377,-337),.06))
      })
      story(k,['Enclosure wall','Umfassungsmauer'],['A wall some eight metres high ran around the pyramid at a distance of ten metres. Its foundations are found, its height is estimated.','Eine rund acht Meter hohe Mauer umgab die Pyramide im Abstand von zehn Metern. Ihre Fundamente sind gefunden, die Höhe ist geschätzt.'],()=>wall(KHUFU,10.3,3.1,6))
      story(k,['Valley temple and harbour of Khufu','Taltempel und Hafen des Cheops'],['The temple where the causeway ended lies under the town. A floor of black-green basalt was found in 1990. Its form here is invented.','Der Tempel am Ende des Aufwegs liegt unter der Stadt. 1990 fand man einen Boden aus schwarzgrünem Basalt. Seine Gestalt ist hier erfunden.'],()=>k.solid(rect(frame(926,-683,65),50,35),-46,-31,{out:.6,top:['#ddcda8',PAVING]}))
    })
    during(TODAY,()=>{
      story(k,m1,['The black basalt pavement of the court is all that one sees of the temple.','Vom Tempel sieht man nur noch das schwarze Basaltpflaster des Hofes.'],()=>{loose('#55504c',FIELD,()=>k.lid([[202,-383],[200,-352],[203,-331],[229,-332],[231,-356],[228,-382]],.12));k.using({ink:'#4d4845'},()=>broken([[201,-380,201,-334,1.4],[229,-378,230,-340,1.2]],-.2,.7,40,3))})
      story(k,t1,['A few foundations show its line up to the edge of the plateau. The rest is under the houses of Nazlet el-Samman.','Einige Fundamente zeigen seine Richtung bis zum Rand des Plateaus. Der Rest liegt unter den Häusern von Nazlet el-Samman.'],()=>k.using({ink:CORE},()=>broken([[240,-356,322,-394,5]],base(270,-372)-.4,.9,70,5)))
    })
  })
  function wall(p,gap,t,h,cut=0){const r=p.half+gap,o=r+t,y=p.y;k.solid(box(p.x-o,p.x+o,p.z-o,p.z+o),y-1.5,y+h,{holes:[box(p.x-r,p.x+r,p.z-r,p.z+r)],top:['#e6d9b8',PLAIN]})}
  // Boat pits.
  const b=['Boat pits','Bootsgruben'],bt=['Seven ships were buried around the Great Pyramid. The three large hollows on the east side are empty. In a sealed pit on the south side a cedar ship, 43 metres long, was found in 1954 in 1,224 pieces; it now stands in the Grand Egyptian Museum. The second one is being lifted since 2011.','Rund um die Große Pyramide lagen sieben Schiffe. Die drei großen Gruben auf der Ostseite sind leer. In einer versiegelten Grube auf der Südseite fand man 1954 ein 43 Meter langes Schiff aus Zedernholz in 1.224 Teilen, heute steht es im Großen Ägyptischen Museum. Das zweite wird seit 2011 gehoben.']
  BOATS.forEach(([x,z,l,w,along],i)=>during([i>4?-2519:FIRST+1,1e4],()=>story(k,b,i>4?['Five pits for ships lie beside the mortuary temple of Khafre, cut into the rock. They were found robbed.','Neben dem Totentempel des Chephren liegen fünf Gruben für Schiffe im Fels. Sie wurden ausgeraubt gefunden.']:bt,()=>{
    pit(ships(x,z,l,w,along),base(x,z)-(i<3?6.4:i<5?3.4:4.6),{lean:i<3?1:.2,level:base(x,z)})
    if(i===3||i===4)during(i===3?[FIRST+1,1954]:[FIRST+1,2010],()=>k.using({ink:'#e0d2ae',kind:ASHLAR},()=>{for(let u=0;u<18;u++)k.solid(box(x-15.8+u*1.76,x-14.08+u*1.76,z-2.4,z+2.4),-.7,.42+.1*chance(u+i))}))
  })))

  /* ---- Khafre ---- */
  const m2=['Mortuary temple of Khafre','Totentempel des Chephren'],t2=['Causeway of Khafre','Aufweg des Chephren'],v2=['Valley temple of Khafre','Taltempel des Chephren'],s2=['Sphinx temple','Sphinxtempel']
  const c2=[[-37,3,6.6],[200,61.4,-13.4],[436,119.5,-31.6]],W0=-152,E0=-38,court=box(-103,-76,-13,17)
  during(KHAFRE_,()=>{
    k.using({ink:WHITE,kind:CASING},()=>{
      story(k,m2,['112 metres long, the first temple with all five parts that later kings kept: an entrance hall, a court with pillars, five niches for statues, storerooms and an altar. The plan is measured in the ruin, the walls are completed.','112 Meter lang und der erste Tempel mit allen fünf Teilen, die spätere Könige beibehielten: Eingangshalle, Hof mit Pfeilern, fünf Nischen für Statuen, Magazine und Altar. Der Plan ist an der Ruine gemessen, die Wände sind ergänzt.'],()=>{
        k.solid(box(-112,-66,-22,26),8,21.5,{out:.7,holes:[court],top:['#ddcda8',PAVING]});k.solid(box(W0,-112.01,-22,26),8,19,{out:.7,top:['#ddcda8',PAVING]});k.solid(box(-65.99,E0,-19,23),8,18.5,{out:.7,top:['#ddcda8',PAVING]})
        k.using({ink:GRANITE},()=>{for(let i=0;i<4;i++)for(const [x,z] of [[-98+i*5.6,-9.6],[-98+i*5.6,13.6],[-99.6,-5.6+i*5],[-79.4,-5.6+i*5]])pillar(x,z,1.9,9.4,16.4)})
        loose('#efe4c8',PLAIN,()=>{for(let i=0;i<4;i++)for(const [x,z,t] of [[-98+i*5.6,-8.4,180],[-98+i*5.6,12.4,0],[-98.4,-5.6+i*5,90],[-80.6,-5.6+i*5,270]])king(x,z,9.6,t,3.6)})
        loose('#e9dfc6',PAVING,()=>k.lid(court,9.66))
      })
      story(k,t2,['494 metres of covered passage, cut from the rock at its foot, link the two temples of Khafre. It bends aside for the Sphinx. Line and length are measured, walls and roof are completed.','494 Meter überdachter Gang, unten aus dem Fels gehauen, verbinden die beiden Tempel des Chephren. Er weicht dem Sphinx aus. Verlauf und Länge sind gemessen, Wände und Dach ergänzt.'],()=>k.using({ink:'#e2d3b0'},()=>covered(c2)))
      story(k,['Enclosure wall','Umfassungsmauer'],['The court around the pyramid was paved with limestone and shut in by a wall.','Der Hof um die Pyramide war mit Kalkstein gepflastert und von einer Mauer umschlossen.'],()=>wall(KHAFRE,10.1,3.3,6))
    })
    k.using({ink:GRANITE,kind:CASING},()=>story(k,v2,['45 metres square and cased with granite inside and out. Before its two doors on the river side lay pairs of sphinxes. 23 statues of the king sat in the hall, lit by slits under the roof. Measured in the ruin; the roof is completed.','45 Meter im Quadrat, innen und außen mit Granit verkleidet. Vor den beiden Türen auf der Flussseite lagen Paare von Sphingen. In der Halle saßen 23 Statuen des Königs im Licht schmaler Schlitze unter dem Dach. An der Ruine gemessen, das Dach ist ergänzt.'],()=>{
      k.solid(box(436,481,118.3,163.3),-42,-27.6,{out:1,openings:[[[481.5,128],-39.9,'rect',2.8,6,4,'dark'],[[481.5,153.5],-39.9,'rect',2.8,6,4,'dark']],top:['#e0d0aa',PAVING]})
    }))
  })
  // The hall of the valley temple: closed rooms while the roof stood, open to the sky today.
  const hall=[[439.4,135.8],[439.4,145.8],[456.2,145.8],[456.2,153.15],[462.9,153.15],[462.9,128.45],[456.2,128.45],[456.2,135.8]],lobby=box(469.3,473,131.8,149.8),posts=[];for(let i=0;i<6;i++)posts.push([459.55,131.3+i*3.8]);for(let i=0;i<5;i++)for(const z of [139,142.6])posts.push([441.8+i*3.25,z])
  const statues=(ink,draw)=>loose(ink,PLAIN,()=>{for(let i=0;i<7;i++)for(const [z,t] of [[136.6,180],[145,0]])if(draw(i,z))king(441+i*2.35,z,-39.9,t,2);for(let i=0;i<4;i++)for(const [z,x] of [[129.6,0],[152,0]])if(i<1&&draw(i,z))king(459.5,z,-39.9,z<140?180:0,2)})
  during(KHAFRE_,()=>k.using({part:'room',item:{name:v2,text:['The T-shaped hall. Sixteen pillars, each cut from one block of granite, stand on a floor of white alabaster.','Die T-förmige Halle. Sechzehn Pfeiler, jeder aus einem einzigen Granitblock, stehen auf einem Boden aus weißem Alabaster.']},ink:GRANITE,kind:CASING},()=>{
    k.solid(hall,-39.9,-31.4,{inside:true});k.solid(lobby,-39.9,-31.4,{inside:true});k.using({part:'core'},()=>{for(const [x,z] of posts)pillar(x,z,1.04,-39.95,-34.6);k.solid(box(458.9,460.2,128.5,153.1),-34.6,-33.4);for(const z of [139,142.6])k.solid(box(439.5,456.1,z-.6,z+.6),-34.6,-33.4)})
  }))
  during(TODAY,()=>{
    story(k,v2,['The best preserved temple of its time, dug out of the sand by Auguste Mariette from 1853 on. In a pit in the entrance hall he found the famous seated statue of Khafre. Granite lines the hall; the great blocks of limestone behind it weigh up to 150 tonnes.','Der am besten erhaltene Tempel seiner Zeit, von Auguste Mariette ab 1853 aus dem Sand geholt. In einer Grube der Eingangshalle fand er die berühmte Sitzstatue des Chephren. Granit verkleidet die Halle, die großen Kalksteinblöcke dahinter wiegen bis zu 150 Tonnen.'],()=>{
      k.using({ink:'#c6b28f',kind:CASING},()=>{
        k.solid(box(436.5,480.4,118.8,162.8),-42,-39.9,{out:.4})
        k.solid(box(437,480,119.3,162.3),-39.9,-31.8,{out:.6,holes:[hall,lobby],top:['#c6b28f',ROCK]})
        broken([[438,121,478,121,3],[438,161,478,161,3],[438.4,124,438.4,158,2.4],[466,122,466,160,3.4],[478,124,478,158,3]],-31.8,2.9,200,5)
      })
      k.using({ink:'#b49584',kind:CASING},()=>{for(const [x,z] of posts)pillar(x,z,1.04,-39.95,-35.5);k.solid(box(458.95,460.15,129,152.8),-35.5,-34.2);k.solid(box(440.2,449,138.4,139.6),-35.5,-34.2);k.solid(box(440.2,455.8,142,143.2),-35.5,-34.2)
        // Granite of the walls stands before the limestone.
        const n=hall.length;hall.forEach((p,i)=>{const q=hall[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,s=[-(q[1]-p[1])/l*.2,(q[0]-p[0])/l*.2],e=within(hall,x+s[0],z+s[1])?1:-1;k.solid(rect(frame(x+s[0]*e,z+s[1]*e,Math.atan2(q[0]-p[0],-(q[1]-p[1]))*180/Math.PI),l-.4,.36),-39.92,-34.8+chance(i)*.9)})
        for(const z of [128,153.5])for(const s of [-2.6,2.6])k.solid(box(480.2,481,z+s-1.4,z+s+1.4),-42,-34.4)})
      loose('#d8ccb2',PAVING,()=>{k.lid(hall,-39.86);k.lid(lobby,-39.86)})
    })
    story(k,m2,['The largest blocks of the plateau stand here, one of them estimated at over 200 tonnes. The outline is measured, the single stones are made up.','Hier stehen die größten Blöcke des Plateaus, einer wird auf über 200 Tonnen geschätzt. Der Umriss ist gemessen, die einzelnen Steine sind erfunden.'],()=>k.using({ink:'#c8b48f',kind:CASING},()=>{
      k.using({ink:'#b99e72'},()=>k.solid(box(-146,-42,-19,23),8.4,10,{out:.4}))
      broken([[-62,-17,-42,-17,3.4],[-62,21,-42,21,3.4],[-43,-14,-43,18,3.6],[-64,-16,-64,20,4],[-74,-20,-104,-20,3.6],[-74,24,-104,24,3.6],[-74,-12,-74,16,3],[-104,-12,-104,16,3],[-108,-20,-144,-20,3],[-108,24,-144,24,3],[-145,-16,-145,20,3],[-120,-14,-120,18,2.4]],9.9,7,300,6)
      broken([[-56,-8,-56,12,2.4],[-50,-6,-50,10,2.4],[-126,-10,-142,-10,1.6],[-126,-3,-142,-3,1.6],[-126,4,-142,4,1.6],[-126,11,-142,11,1.6]],9.9,3,340,4)
    }))
    story(k,t2,['The bank cut from the rock still runs down to the valley, and the way to the pyramids follows it.','Der aus dem Fels gehauene Damm führt noch hinab ins Tal, und der Weg zu den Pyramiden folgt ihm.'],()=>k.using({ink:'#c8b38c',kind:ROCK},()=>bank(c2.map(([x,z,y],i)=>[x,z,y-(i?3.2:.6)]),8,.5)))
  })
  // The Sphinx temple, never finished.
  const sc=box(448.5,471.5,75,100)
  const sphinx=(top,ink,kind,seed)=>{
    k.using({ink,kind},()=>{
      k.solid(box(437.5,483,65.6,109.6),-42,FLOOR+.02,{out:.3});k.solid(box(437.5,483,65.6,109.6),FLOOR+.02,top,{out:.4,holes:[sc],top:[ink,kind],openings:[[[483.2,71.5],-39.7,'rect',2.4,4.4,3.4,'dark'],[[483.2,103.7],-39.7,'rect',2.4,4.4,3.4,'dark']]})
      if(seed)broken([[440,67.5,481,67.5,2.6],[440,107.6,481,107.6,2.6],[481,70,481,105,2.6],[439.6,70,439.6,105,2.6]],top,1.6,seed,4)
    })
    k.using({ink:seed?'#b7a180':GRANITE,kind:CASING},()=>{for(let i=0;i<7;i++)for(const x of [450.6,469.4])pillar(x,77.6+i*3.3,1.5,FLOOR,seed?FLOOR+1.4+chance(seed+i+x)*1.4:top-1.2);for(let i=0;i<5;i++)for(const z of [77.2,97.8])pillar(453.6+i*3.2,z,1.5,FLOOR,seed?FLOOR+1.2+chance(seed+i+z)*1.3:top-1.2)})
  }
  during([-2493,NOW],()=>story(k,s2,['Built of blocks from the hollow around the Sphinx, layer by layer, with a court of 24 pillars, perhaps for the hours of the day. The granite casing was never finished.','Gebaut aus den Blöcken der Grube um den Sphinx, Lage für Lage, mit einem Hof aus 24 Pfeilern, vielleicht für die Stunden des Tages. Die Granitverkleidung wurde nie vollendet.'],()=>sphinx(-31.5,'#d5bf92',ASHLAR,0)))
  during(TODAY,()=>story(k,s2,['Cores of huge blocks are left, worn by wind and damp. Plan measured, stones made up.','Erhalten sind Kerne aus riesigen Blöcken, von Wind und Feuchtigkeit zerfressen. Der Plan ist gemessen, die Steine sind erfunden.'],()=>sphinx(-36,'#c3ad88',CASING,400)))
  during([-2519,1e4],()=>story(k,['Hollow of the Sphinx','Grube des Sphinx'],['Quarrymen cut a trench around a block of rock and carved the lion from it. The layers of stone in its walls match those of the body and the blocks of the temple in front.','Steinbrecher legten rings um einen Felsblock einen Graben an und schlugen daraus den Löwen. Die Schichten in den Wänden entsprechen denen des Körpers und den Blöcken des Tempels davor.'],()=>pit(HOLLOW,FLOOR,{wide:9})))

  /* ---- Menkaure ---- */
  const c3=[[-399,387,10.4],[-60,387,-13],[250,387,-31.5]],t3=['Causeway of Menkaure','Aufweg des Mykerinos'],m3=['Mortuary temple of Menkaure','Totentempel des Mykerinos'],v3=['Valley temple of Menkaure','Taltempel des Mykerinos']
  during(MENKAURE_,()=>{
    story(k,m3,['The king died before it was ready. His son Shepseskaf finished the limestone temple in mud brick, plastered white. Plan measured, heights estimated.','Der König starb, bevor er fertig war. Sein Sohn Schepseskaf vollendete den Kalksteintempel in Lehmziegeln mit weißem Putz. Der Plan ist gemessen, die Höhen sind geschätzt.'],()=>k.using({ink:'#eadfc3',kind:PLASTER},()=>{
      k.solid(box(-453,-399,360,414),10.5,20,{out:.6,holes:[box(-439,-411,367,407)],top:['#d8c9a6',PLAIN]});for(let i=0;i<8;i++)for(const x of [-436.6,-413.4])pillar(x,370+i*4.9,1.2,12,17.4);loose('#d9caa6',PAVING,()=>k.lid(box(-439,-411,367,407),12.36))
    }))
    k.using({ink:'#c8b083',kind:BRICK},()=>{
      story(k,t3,['Never finished in stone. Shepseskaf had it walled and vaulted in mud brick, only for the first stretch from the temple. How far the walls reached is not known.','In Stein nie vollendet. Schepseskaf ließ ihn mit Lehmziegeln ummauern und überwölben, vom Tempel aus nur auf der ersten Strecke. Wie weit die Mauern reichten, ist nicht bekannt.'],()=>{bank(c3,8);k.using({ink:'#eadfc3',kind:PLASTER},()=>k.sweep([[-399.5,10.4],[-190,-4.1]].map(([x,y])=>[[x,y-.3,383.6],[x,y+3.4,383.8],[x,y+4.2,387],[x,y+3.4,390.2],[x,y-.3,390.4]])))})
      story(k,v3,['Built of mud brick by Shepseskaf. In 1908 to 1910 George Reisner found here the finest statues of the king with goddesses. A village soon grew inside its court.','Von Schepseskaf aus Lehmziegeln gebaut. George Reisner fand hier 1908 bis 1910 die schönsten Statuen des Königs mit Göttinnen. Bald wuchs in seinem Hof ein Dorf.'],()=>k.using({ink:'#e6dabb',kind:PLASTER},()=>k.solid(box(250,302,361,412),-38,-29,{out:.6,holes:[box(264,294,372,401)],top:['#cdbb95',PLAIN]})))
      story(k,['Enclosure wall','Umfassungsmauer'],['Walls of rough stones enclosed the pyramid and those of the queens.','Mauern aus groben Steinen umschlossen die Pyramide und die der Königinnen.'],()=>k.using({ink:'#cdb78c',kind:CASING},()=>{const [x0,x1,z0,z1]=[-625,-454,322,520],y=9.5;for(const [a,b,c,d] of [[x0,x1,z0,z0+2.4],[x0,x0+2.4,z0+2.41,z1],[x0+2.41,x1,z1-2.4,z1]])for(let s=0;s<4;s++){const lx=(b-a)>(d-c),q=lx?box(a+(b-a)*s/4,a+(b-a)*(s+1)/4-.01,c,d):box(a,b,c+(d-c)*s/4,c+(d-c)*(s+1)/4-.01),g=q.map(p=>base(...p));k.solid(q,Math.min(...g)-1,Math.max(...g)+4)}}))
    })
  })
  during(TODAY,()=>{
    story(k,m3,['Its limestone core stands up to thirteen metres high. The mud brick has crumbled away.','Der Kern aus Kalkstein steht bis zu dreizehn Meter hoch. Die Lehmziegel sind zerfallen.'],()=>k.using({ink:'#c8b48f',kind:CASING},()=>broken([[-452,361.5,-400,361.5,4],[-452,412.5,-400,412.5,4],[-451,365,-451,409,4],[-401,365,-401,382,4],[-401,392,-401,409,4],[-440,366,-440,408,3],[-411,366,-411,381,2.4],[-411,393,-411,408,2.4],[-447,383,-440,383,2.6],[-447,391,-440,391,2.6]],12.3,6.5,500,5)))
    story(k,t3,['A bank of rough blocks marks its first stretch.','Ein Damm aus groben Blöcken zeigt seine erste Strecke.'],()=>k.using({ink:'#c9b591',kind:ROCK},()=>bank([[-399,387,9.6],[-190,387,-4.6]],7,.6)))
    story(k,v3,['The mud brick walls lie under the sand again, to protect them.','Die Lehmziegelmauern liegen zum Schutz wieder unter dem Sand.'],()=>k.using({ink:'#bfa57a',kind:CASING},()=>broken([[252,363,300,363,2],[252,410,300,410,2],[252,363,252,410,2],[300,363,300,410,2]],-36.8,.5,540,6)))
  })

  /* ---- Khentkawes, the Wall of the Crow, the valley ---- */
  const q=['Tomb of Khentkawes','Grab der Chentkaus'],qt=['Sometimes called the fourth pyramid: a stump of rock left standing in the quarry, with a second storey of masonry. Khentkawes was a queen between the 4th and 5th dynasty, mother of two kings, perhaps ruler herself.','Manchmal die vierte Pyramide genannt: ein stehen gelassener Felsklotz im Steinbruch mit einem gemauerten Aufsatz. Chentkaus war eine Königin zwischen der 4. und 5. Dynastie, Mutter zweier Könige, vielleicht selbst Herrscherin.']
  during(MENKAURE_,()=>story(k,q,qt,()=>k.using({ink:WHITE,kind:CASING},()=>{k.solid(box(166,212,267,311),-28.5,-17,{out:1.6});k.solid(box(172,200,277,298),-17,-9.4,{out:1.2})})))
  during(TODAY,()=>story(k,q,qt,()=>k.using({ink:'#c4ae87',kind:ROCK},()=>{const r=(i)=>grow(box(166,212,267,311),-i);for(const [a,h0,h1] of [[.4,-28.5,-24.6],[1.4,-24.6,-21.6],[2.3,-21.6,-18.4]])k.solid(r(a),h0,h1,{out:.6});k.using({ink:'#c4af8a',kind:CASING},()=>broken([[173,279,199,279,4],[173,296,199,296,4],[175,283,175,292,5],[197,283,197,292,5],[180,287,193,287,7]],-18.4,6.6,600,6))})))
  during([-2519,1e4],()=>story(k,['Wall of the Crow','Mauer der Krähe'],['200 metres long, ten metres thick and ten high, with a gate seven metres high. It parted the city of the builders from the land of the dead, and perhaps held off floods from the desert.','200 Meter lang, zehn Meter dick und zehn hoch, mit einem sieben Meter hohen Tor. Sie trennte die Stadt der Erbauer vom Land der Toten und hielt vielleicht Sturzfluten aus der Wüste ab.'],()=>k.using({ink:'#cbb893',kind:CASING},()=>{
    const f=frame(626,440,93),g=u=>base(626+u,440);for(const [a,b] of [[-97,-60],[-60,-22],[-22,20],[25,62],[62,97]])k.solid(rect(frame(626+(a+b)/2,440+(a+b)*.026,93),b-a-.02,9.6),-46,g((a+b)/2)+8.8,{out:.9});k.solid(rect(frame(648.5,441.2,93),5.2,9.6),-31.5,-28.6)
  })))
  return {bank,pit,broken,pillar,king}
  /* A king on his throne, looking along the bearing. */
  function king(x,z,y,turn,h){
    const f=frame(x,z,turn),s=h/2,p=(a,b,c)=>{const q=[f.x+a*s*f.ux-b*s*f.uz,f.z+a*s*f.uz+b*s*f.ux];return [q[0],y+c*s,q[1]]}
    k.beam(p(-.35,0,.42),p(.3,0,.42),.62*s,.84*s);k.beam(p(-.42,0,.8),p(-.42,0,1.35),.62*s,.2*s);k.beam(p(.3,0,.84),p(-.3,0,.84),.52*s,.22*s);k.beam(p(.36,0,0),p(.36,0,.92),.46*s,.18*s);k.beam(p(-.2,0,.85),p(-.2,0,1.5),.5*s,.26*s);k.beam(p(-.16,0,1.5),p(-.16,0,1.98),.36*s,.32*s)
  }
}
