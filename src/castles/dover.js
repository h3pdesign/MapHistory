import {surveyed} from './survey.js'
import {face} from './facade.js'
import {every,isles,wards} from './isles.js'
import {arc,ASHLAR,at,frame,PAVING,PLAIN,rect,RUBBLE,TILES,WOOD} from './kit.js'

// Dover Castle, drawn over the Environment Agency's laser scan, which gives the wall tops, roofs and ground, on outlines from
// OpenStreetMap. Level 0 lies 110 m above the sea; the inner court lies at 1.5.
const STONE='#b0a793',TRIM='#d3cbb8',PALE='#bcb29d',FLINT='#a39c8e',TILE='#7d5442',IRONSTONE='#a5906f',LEAD='#9aa3a7'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p){
  const {m,sash,small,door,house,stack,flag,rampart,gun}=isles(k,ground,{stone:STONE,trim:TRIM,roof:TILE}),{rows,loose,block,ledge}=m,u=k.using
  const {tower,holes}=wards(k,{trim:TRIM,middle:[-12,-75],paving:['#a39c8d',PAVING]}),mid=r=>r.reduce((a,q)=>[a[0]+q[0]/r.length,a[1]+q[1]/r.length],[0,0])
  // The outer works lost their battlements to the gunners of the 18th century: low breastworks stand there now.
  const low={breast:1,high:.02,merlon:4,gap:.01,thick:.6,cope:TRIM},crest={breast:.7,high:.75,merlon:1.4,gap:.7,thick:.45},slit=['slit',.2,1.4,.6],lamp=['round',.7,1.5,.5,'pane']
  const pair={n:2,w:.62,h:1.7,gap:.2,kind:'pointed',back:'glass',deep:.35,over:false,frame:[TRIM,.16]},tiled={crow:'',over:.35,ink:TILE,kind:TILES}

  /* ---- The Great Tower ---- */
  u({ink:PALE,kind:RUBBLE,...story(['Great Tower','Großer Turm'],['Henry II had it built from 1180 to 1189 by Maurice the Engineer. It is almost 30 m square and 25 m high, with walls up to 6.5 m thick. Here the king received pilgrims on their way to the tomb of Thomas Becket.','Heinrich II. ließ ihn von 1180 bis 1189 durch Maurice den Ingenieur bauen. Er misst fast 30 m im Quadrat und 25 m in der Höhe, seine Mauern sind bis zu 6,5 m dick. Hier empfing der König Pilger auf dem Weg zum Grab von Thomas Becket.'])},()=>{
    const f=frame(-16.8,-66,45),A=14.7,I=13.3,W=24.2,T=27.6,q=(a,b)=>at(f,a,b),turn=n=>([a,b])=>n===0?q(a,b):n===1?q(-b,a):n===2?q(-a,-b):q(b,-a)
    // One side after the other: corner tower, recess, middle buttress, recess, corner tower.
    const side=[[A,-A],[A,-8.6],[I,-8.6],[I,-2.6],[A-.1,-2.6],[A-.1,2.6],[I,2.6],[I,8.6],[A,8.6]],ring=[0,1,2,3].flatMap(n=>side.map(turn(n)))
    const big={n:2,w:.72,h:2.9,gap:.2,kind:'pointed',back:'glass',deep:.6,over:false,frame:[TRIM,.24],bars:[1,3,TRIM]},mids={...big,h:2.3},one={n:1,w:.62,h:1.5,kind:'round',back:'dark',deep:.6,over:false,sill:false,frame:[TRIM,.18]},loop={...one,w:.3,h:1.3}
    const open=[]
    for(let n=0;n<4;n++){
      const t=turn(n),F=(b0,b1,a)=>face(t([a,b1]),t([a,b0])),L=F(-8.6,-2.6,I),R=F(2.6,8.6,I),M=F(-2.6,2.6,A-.1),c=[F(-A,-8.6,A),F(8.6,A,A)]
      for(const g of [L,R])open.push(...rows(g,[[5.2,[3],one],[10.4,[3],mids],[16.2,[3],big],[21,[3],loop]]))
      open.push(...rows(M,[[4.6,[2.6],loop],[10.8,[2.6],one],[16.8,[2.6],one]]))
      for(const g of c)open.push(...rows(g,[[6,[3.05],loop],[11.6,[3.05],loop],[17,[3.05],one]]))
      // The foot spreads in steps; bands mark the storeys.
      loose(TRIM,PLAIN,()=>{for(const [g,l] of [[L,6],[R,6],[M,5.2],[c[0],6.1],[c[1],6.1]]){block(g,-.1,l+.1,-1,3.4,.12,-.1,1.1);ledge(g,0,l,3.4,.22,.12);ledge(g,0,l,W-.4,.24,.12)}})
      loose(TRIM,ASHLAR,()=>{for(const g of [c[0],c[1],M])for(const e of [0,g.long-.42])block(g,e,e+.42,3.4,g===M?W:T,.03)})
    }
    k.solid(ring,-1,W,{openings:open,top:[LEAD,PLAIN]})
    k.parapet(ring,W,{...crest,merlon:1.5,cope:TRIM})
    for(let n=0;n<4;n++){const t=turn(n),r=[[A,-A],[A,-8.4],[8.4,-8.4],[8.4,-A]].map(t),c=mid(r);k.solid(r,W-.2,T,{top:[LEAD,PLAIN],openings:rows(face(t([A,-8.4]),t([A,-A])),[[W+.9,[3.1],loop]]).concat(rows(face(t([8.4,-8.4]),t([8.4,-A])),[]))});k.parapet(r,T,{...crest,breast:.6,high:.7,merlon:1.2,gap:.65,cope:TRIM});if(n===3)flag(...c,T,7.5)}
    u(story(['Forebuilding','Vorbau'],['A guarded stair in three flights climbs past two chapels to the entrance on the second floor. The upper chapel is dedicated to Thomas Becket.','Eine gesicherte Treppe steigt in drei Läufen an zwei Kapellen vorbei zum Eingang im zweiten Obergeschoss. Die obere Kapelle ist Thomas Becket geweiht.']),()=>{
      const box=(a0,a1,b0,b1,y,o=[],c=low)=>{const r=[q(a0,b0),q(a1,b0),q(a1,b1),q(a0,b1)];k.solid(r,-1,y,{openings:o.flatMap(([side_,list])=>rows([face(r[1],r[0]),face(r[2],r[1]),face(r[3],r[2])][side_],list)),top:[LEAD,PLAIN]});if(c)k.parapet(r,y,{...c,cope:TRIM});for(const [i,j] of [[1,0],[2,1],[3,2]]){const g=face(r[i],r[j]);loose(TRIM,PLAIN,()=>{ledge(g,0,g.long,7.6,.2,.12);ledge(g,0,g.long,3.2,.2,.12)})}}
      box(14.4,20.4,-13.4,-7,18.6,[[1,[[5,[3.2],loop],[12.6,[3.2],{...one,h:2}]]],[0,[[12.6,[3],one]]]]);box(14.4,18.8,-7,3.2,16.6,[[1,[[6,[2.6,7.6],loop],[12,[2.6,7.6],one]]]])
      box(14.4,20.1,3.2,7.6,18.6,[[1,[[6,[2.2],loop],[12.6,[2.2],{...one,h:2}]]]]);box(14.4,18,7.6,15.6,14.4,[[1,[[8.4,[2.4,5.6],one]]]])
      box(12,20.8,14.5,22.4,18.6,[[1,[[3.6,[1.9],{...one,w:.9,h:1.4,kind:'rect'}],[9.2,[2],{...one,h:2}],[14,[4.6],{...one,h:2.4}]]],[2,[[9.6,[2.4,6.8],loop],[14,[2.4],one]]]]);box(5.7,12.1,18.5,22.4,18.6,[[2,[[9.6,[3],loop],[13.6,[4.6],one]]]])
      {const g=face(q(5.7,22.4),q(20.8,22.4));loose(TRIM,ASHLAR,()=>{for(const u of [.3,5.2,10,14.8])block(g,u-.4,u+.4,-.5,18.4,.14)})}
      // The stair climbs between the tower and the forebuilding through a high arch to the first door.
      const w=[q(9.5,14.5),q(12.1,14.5),q(12.1,18.7),q(9.5,18.7)],G=face(q(9.5,14.8),q(9.5,18.5));k.solid(w,-1,16.6,{top:[LEAD,PLAIN],openings:rows(G,[[4.6,[1.85],{n:1,w:2.9,h:5.6,kind:'round',back:'dark',deep:1.8,over:false,sill:false,frame:undefined}],[12.8,[1.85],{...one,w:.5,h:1.1,kind:'rect'}]])});k.parapet([q(9.5,14.8),q(9.5,18.5)],16.6,{closed:false,...low,breast:.7})
      for(let i=0;i<11;i++)k.solid([q(2+i*.68,14.9),q(9.6,14.9),q(9.6,18.5),q(2+i*.68,18.5)],i?1.2+i*.3:.4,1.6+i*.3,{top:[TRIM,PAVING]})
      loose('#33353a',WOOD,()=>{for(let i=0;i<=9;i++){const [x,z]=q(1.6,14.9+i*.4);k.cone(x,z,.04,.03,1.4,2.7,5)}})
    })
  })

  /* ---- Inner bailey ---- */
  u({ink:STONE,kind:RUBBLE},()=>{
    // Curtain and towers, clockwise from the west corner; the outside lies on the left.
    const wall=(a,b,y0,y1,t=2.6,o={})=>{const f=face(b,a),r=rect(frame(...f.at(f.long/2,0),f.turn),f.long,t);k.solid(r,y0,y1,{out:.45,top:['#a39c8d',PAVING],openings:o.open?rows(face(r[1],r[0]).d[0]===f.d[0]?face(r[1],r[0]):face(r[3],r[2]),o.open):[]});for(const [i,j] of [[1,0],[3,2]])k.parapet([r[j],r[i]].reverse(),y1,{closed:false,...low,breast:i===1?1:.5,thick:.45})}
    u(story(['Inner bailey','Innerer Burghof'],['Wall with 14 square towers, built for Henry II in the 1180s. The outer ring that followed made Dover the first castle in western Europe with two rings of walls around one middle.','Mauer mit 14 viereckigen Türmen, in den 1180er-Jahren für Heinrich II. gebaut. Mit dem folgenden äußeren Ring wurde Dover die erste Burg in Westeuropa mit zwei Mauerringen um eine Mitte.']),()=>{
      for(const [a,b,y0,y1] of [[[-62.4,-65],[-62.6,-91],-7,7],[[-52,-103.5],[-37,-118],-5,7.6],[[-33,-123],[-10,-113],-10,8.6],[[-11,-113.4],[9,-104.4],-11,8.6],[[8,-105],[21,-96.4],-12,8],[[20.4,-96.8],[41,-79.6],-12,8],[[40.6,-80],[45,-71.6],-11,8],[[44.4,-74],[47,-55],-7,8.6],[[46,-50],[33,-42],-1,11.4],[[25,-37.5],[13,-28],-1,11],[[-2,-22.6],[-9,-25],-4,4.4],[[-9,-24.8],[-34,-26.6],-9,7],[[-36,-27.6],[-48,-33],-10,6],[[-47,-32.4],[-57,-40],-10,7],[[-59.6,-42],[-61.6,-60],-9,7]])wall(a,b,y0,y1)
      const T=(ring,y0,y,o=[])=>{const [cx,cz]=mid(ring),out=Math.atan2(cx+14,-cz-70)*57.2958;tower(ring,y0,y,{out:.55,crest:low,marks:false,openings:holes(ring,[[y-5.4,1,slit]],{least:3}).concat([[out,y-10.5,...slit],...o])});loose(TRIM,ASHLAR,()=>{for(let i=0;i<4;i++){const f=face(ring[(i+1)%4],ring[i]);for(const e of [0,f.long-.4])block(f,e,e+.4,y-9,y,.05,-.1,.12)}})}
      const sq=(x,z,turn,l,w)=>rect(frame(x,z,turn),l,w).reverse()
      T(sq(-63.6,-94,45,7.6,7),-6,10.4);T(sq(-34.6,-123,30,9,7.6),-9,10.8);T(sq(-9.4,-114.6,27,7.2,7),-12,9.4);T(sq(8.8,-106.4,30,6.8,7),-13,8.6);T(sq(35.4,-86.6,40,6.4,7),-12,8);T(sq(44.6,-74,60,6.4,6),-10,9.6);T(sq(47.4,-52.4,60,8.4,8),-5,13.6);T(sq(-63.8,-61,3,5.6,5.4),-8,8.6);T(sq(-60,-40,20,6,6),-11,8.8);T(sq(-33.4,-26,3,5.8,6.4),-10,8.6);T(sq(30.6,-38.6,55,8,8.4),-2,14.6)
    })
    u(story(['King’s Gate','Königstor'],['The northern gate of the inner bailey lies between two square towers behind a barbican of its own. The way bends twice, so that attackers could not run straight at the gate.','Das nördliche Tor des inneren Hofs liegt zwischen zwei viereckigen Türmen hinter einem eigenen Vorwerk. Der Weg knickt zweimal ab, damit Angreifer nicht geradewegs auf das Tor laufen konnten.']),()=>{
      const g=rect(frame(-58,-100,45),7.4,6)
      k.solid(g,-4,10,{openings:[[at(frame(-58,-99,-45),3,0),-1.4,'round',2.5,4.2,1.6,'dark'],[at(frame(-58,-99,-45),-3,0),1.4,'round',2.5,3.6,1.6,'dark']],top:['#a39c8d',PAVING]})
      for(const [x,z] of [[-62,-97],[-54,-104]]){const r=rect(frame(x,z,45),5.6,7.8).reverse();tower(r,-5,10.4,{out:.4,crest:low,marks:false,openings:holes(r,[[4,1,slit]],{least:4})})}
      // The barbican.
      rampart([[-67.4,-101,-8,0],[-68.4,-127.6,-8,3],[-52.4,-134,-8,3.4],[-46,-131.4,-8,1.4],[-38,-125,-6,1]],{thick:2.4,batter:.7})
    })
    u(story(['Palace Gate','Palasttor'],['The southern gate of the inner bailey opens towards the church and the sea.','Das südliche Tor des inneren Hofs öffnet sich zur Kirche und zum Meer hin.']),()=>{
      const f=frame(5.4,-24.4,150),g=rect(f,6,4.6);k.solid(g,-3,12,{openings:[[at(f,3,0),-.4,'round',2.6,4.4,2,'dark'],[at(f,-3,0),1.3,'round',2.6,3.6,2,'dark'],[at(f,3,0),7,...lamp]],top:['#a39c8d',PAVING]})
      for(const [x,z,l,w] of [[0,-21.4,7.4,6.6],[10.8,-25.6,7.4,7]]){const r=rect(frame(x,z,150),l,w).reverse();tower(r,-4,13.8,{out:.4,crest:low,marks:false,openings:holes(r,[[8,1,slit],[2.4,1,slit]],{least:4,inner:null})})}
    })
    u({ink:IRONSTONE,kind:RUBBLE,...story(['Buildings around the court','Gebäude rings um den Hof'],['Halls and lodgings of the kings leaned against the wall from the start. In the 1740s and 1750s they were rebuilt as barracks.','Säle und Wohnungen der Könige lehnten sich von Anfang an an die Mauer. In den 1740er- und 1750er-Jahren wurden sie zu Kasernen umgebaut.'])},()=>{
      const row=(l,n)=>every(2.2,l-2.2,n),wide={...sash,frame:[TRIM,.26],bars:[4,4,'#aab2b6']},two=(l,n)=>[[2.6,row(l,n).filter((_,i)=>i%4!==1),wide],[1.7,row(l,n).filter((_,i)=>i%4===1),{...door,kind:'pointed',w:1.5,h:2.7,over:true}],[5.8,row(l,n),{...wide,h:1.7}]]
      house(-18,-113.1,116.7,27,7,0,8.4,11.6,{...tiled,R:two(27,9)});house(6,-98.3,117,29,8.6,0,8.4,12,{...tiled,R:two(29,9)});house(27.6,-83,123,21,9.6,0,8.2,11.4,{...tiled,R:two(21,6)});house(33.4,-72.6,130,12,10,0,7.6,11,{...tiled,R:two(12,3),E:two(10,3),hip:3})
      for(const [x,z] of [[-24,-117.4],[-14,-112.4],[-1,-102.8],[11,-96.4],[22,-86.8],[31,-81]])stack(x,z,27,1.8,10.4,13.6)
      // Barracks in the south-east, higher than the wall.
      house(34,-53.4,54,26,10.4,0,11,14.6,{...tiled,L:[...two(26,8),[8.6,row(26,8),small]],S:[[5.8,[3,7.4],sash],[8.6,[3,7.4],small],[2.6,[3,7.4],sash]]});house(26.4,-44.6,54,11,9,0,11.4,15,{...tiled,L:[...two(11,3),[8.8,row(11,3),small]],S:[[5.8,[2.8,6.2],sash],[8.8,[2.8,6.2],small]]})
      for(const [x,z] of [[26,-46],[31,-52],[41,-59]])stack(x,z,144,1.8,12.6,17)
      house(9.4,-33.4,52,15,8,0,11,14.4,{...tiled,L:[...two(15,4),[8.6,row(15,4),small]]})
      // In the south and west.
      house(-18.6,-32,94,23,8.6,0,7,10.6,{...tiled,hip:3.4,L:two(23,7)});const w=[[-58,-52],[-58.4,-41],[-49,-36.2],[-40.4,-41],[-48.6,-56]];k.solid(w,-6,7.4,{openings:[...rows(face(w[3],w[4]),two(17,5)),...rows(face(w[4],w[0]),[[2.6,[3,7],sash],[5.8,[3,7],{...sash,h:1.4}]])],top:[LEAD,PLAIN]});k.parapet(w,7.4,{...low,breast:.6})
    })
  })

  /* ---- Outer ring ---- */
  u({ink:STONE,kind:RUBBLE},()=>{
    const T=(ring,y0,y,name,list,o={})=>u(name||{},()=>tower(ring,y0,y,{out:.7,crest:low,marks:false,openings:holes(ring,list||[[y-4,1,slit]],{least:2.6}),...o}))
    u(story(['Outer curtain','Äußere Ringmauer'],['Begun under Henry II in the north-east and finished under King John and Henry III. The ring follows the banks of an earthwork that is far older than the castle.','Unter Heinrich II. im Nordosten begonnen und unter König Johann und Heinrich III. vollendet. Der Ring folgt den Wällen einer Erdburg, die viel älter ist als die Burg.']),()=>{
      rampart([[8,243,-42,-26],[5,232,-40,-25],[-3,205,-36,-24],[-9,188,-33,-21],[-14,180,-33,-21],[-19,159,-32,-23],[-24,139,-29,-20.4],[-25,110,-28,-19],[-25,83,-27,-17.4],[-37,54,-25,-16.8],[-48,37,-23,-15.6],[-60,22,-22,-13]],{thick:1.6})
      rampart([[-67,14,-22,-13.4],[-77,0,-21,-12.6],[-98,-24,-20,-10.4]],{thick:1.6});rampart([[-107,-34,-21,-8.6],[-111,-41,-21,-8],[-111,-49,-21,-6]],{thick:1.8})
      rampart([[-109,-90,-20,-5],[-107,-104,-19,-5],[-105,-130,-19,-4],[-101,-143,-18,-2],[-95,-158,-16,-1]],{thick:1.8})
      rampart([[-44,-172,-14,1],[-28,-168,-15,0],[-2,-160.6,-18,-2]],{thick:1.8});rampart([[12,-155,-18,-2.4],[30,-148,-18,-3],[60,-132,-19,-3.4],[89,-114,-19,-3.4],[110,-101,-17,-3.4]],{thick:1.6})
      rampart([[110,-88,-14,1],[106,-64,-14,2.4]],{thick:2});rampart([[51,-52.6,-10,4],[74,-53,-9.6,4],[101,-56,-9,5]],{thick:2})
      rampart([[46,57,-9,.6],[24,63,-10,-1],[9,64,-12,-1],[-10,22,-13,-1.4],[-14,9,-12,-1.4],[-14,-2,-10,-1.4]],{thick:1.2})
    })
    // Towers of the western side, from south to north.
    for(const [x,z,turn,l,w,y0,y] of [[-9,184,-15,9,8,-35,-19.4],[-24,140,-10,6,6,-31,-18.6],[-25.4,93,0,7,6.4,-30,-15],[-34.6,62,-25,7,6.4,-28,-12.6],[-50.6,36,-40,7,6.4,-25,-11.6]])T(rect(frame(x,z,turn),l,w).reverse(),y0,y)
    T([[-104.1,-36.2],[-112.4,-29.6],[-103.8,-19.1],[-95.6,-25.7]],-22,-6.4,story(['Queen Mary’s Tower','Turm der Königin Maria'],['Rebuilt in the days of Edward IV and again under Mary I.','Unter Eduard IV. und erneut unter Maria I. erneuert.']),[[-10.6,1,slit],[-15,1,slit]])
    T([[-62.4,24.2],[-51.7,16.1],[-56.5,9.6],[-67.3,17.8]].reverse(),-23,-6.6,story(['Peverell’s Tower','Peverell-Turm'],['A gate in the wall to the southern bailey, from the early 13th century.','Ein Tor in der Mauer zum südlichen Hof aus dem frühen 13. Jahrhundert.']),[[-10,2,['pointed',.7,1.5,.5,'pane']],[-15,1,slit]]);u({},()=>T(arc(-49.6,14.4,2.3,0,360,14),-16,-5.8))
    for(const [x,z] of [[-107.6,-106],[-105.8,-130.6]])T(arc(x,z,3.6,0,360,18),-21,z<-120?1.4:-2,null,[[z<-120?-3:-6,-3,slit]])
    house(-97,-118,176,22,6,-10,-5,-1.6,{...tiled,R:[[-7.4,every(2,20,6),small]],L:[[-7.4,every(2,20,6),small]]})

    u(story(['Constable’s Gate','Tor des Kommandanten'],['Built from 1221 to 1227, after the northern gate had almost fallen to Prince Louis of France in 1216. The new entrance stands where the slope is steepest. The Constable of Dover Castle still has rooms here.','Von 1221 bis 1227 gebaut, nachdem das Nordtor 1216 beinahe an Prinz Ludwig von Frankreich gefallen war. Der neue Eingang steht dort, wo der Hang am steilsten ist. Noch heute hat hier der Kommandant der Burg seine Räume.']),()=>{
      const light={...pair,w:.55,h:1.5},slim={n:1,w:.4,h:1.3,kind:'rect',back:'dark',deep:.5,over:false,sill:false},front=[[-117.4,-74.4],[-119.8,-74.6],[-121.6,-72.8],[-121.4,-64],[-120,-61.8],[-117.6,-62.2],[-112.6,-62],[-112.6,-74.6]],F=face(front[2],front[3])
      k.solid(front,-24,-.6,{out:.5,top:['#a39c8d',PAVING],openings:[...rows(F,[[-13.4,[4.4],{n:1,w:2.9,h:4.4,kind:'pointed',back:'dark',deep:2.4,over:true,sill:false}],[-5.6,[1.6,4.4,7.2],{...sash,w:.95,h:2.2,frame:[TRIM,.14]}]]),...rows(face(front[1],front[2]),[[-5.6,[1.25],{...sash,w:.95,h:2.2,frame:[TRIM,.14]}],[-10,[1.25],slim]]),...rows(face(front[3],front[4]),[[-5.6,[1.3],{...sash,w:.95,h:2.2,frame:[TRIM,.14]}],[-10,[1.3],slim]])]});k.parapet(front,-.6,{...crest,cope:TRIM})
      const main=[[-113.6,-75.6],[-113.6,-61.4],[-104.4,-61.8],[-104,-75.2]];k.solid(main,-14,3,{top:[LEAD,PLAIN],openings:[...rows(face(main[0],main[1]),[[.2,[3,7,11],light]]),...rows(face(main[2],main[3]),[[-11.8,[6.4],{n:1,w:2.9,h:3.8,kind:'pointed',back:'dark',deep:1.4,over:true,sill:false}],[-5.6,[3,6.6,10.2],pair],[-1.4,[3,6.6,10.2],pair]])]});k.parapet(main,3,{...crest,cope:TRIM});tower(arc(-109,-68.4,3.6,0,360,20),2,5.4,{out:0,crest:{...crest,breast:.5,merlon:1.7,cope:STONE},marks:false})
      // High arches between the gate and the round towers; rooms of brick with sash windows sit above them.
      for(const [a,b] of [[[-111.4,-80.6],[-117.2,-74.2]],[[-117.2,-62.2],[-111.6,-56.2]]]){
        const g=face(a,b),L=g.long,body=[g.at(0,0),g.at(L,0),g.at(L,-5),g.at(0,-5)],w={...sash,w:1,h:2.1,frame:[TRIM,.14]};k.solid(body,-24,-1.6,{openings:rows(g,[[-19,[L/2],{n:1,w:4.4,h:10.4,kind:'round',back:'dark',deep:3,over:false,sill:false}],[-6.2,[L/2-1.3,L/2+1.3],w]]),top:['#a39c8d',PAVING]})
        loose('#6f5b4c',PLAIN,()=>{m.arch(g,L/2,-10.8,-10.8,2.2,.5,.12,14)});k.parapet([g.at(0,0),g.at(L,0)],-1.6,{...crest,closed:false,cope:STONE})
      }
      for(let i=0;i<3;i++)loose('#8a6f58',PLAIN,()=>{const x=-109.4+i*.9,z=-77.6+i*.7;k.solid(arc(x,z,.42,0,360,8),1,6);k.solid(arc(x,z,.54,0,360,8),5.4,5.7);k.cone(x,z,.3,.16,6,6.8,8)})
      // Round towers on both sides.
      for(const [x,z,r,y] of [[-109.4,-82.4,3.9,.6],[-107.6,-88.6,3.7,.8],[-109.6,-54.4,3.8,-.6],[-107.4,-48.8,3.8,-1]])tower(arc(x,z,r,0,360,20),-24,y,{out:1.6,crest:{...crest,merlon:2.2,cope:STONE},marks:false,openings:[230,270,310].flatMap(b=>[[b,-5,...lamp],[b,-11,...slit]])})
      const wing=[[-108,-59.4],[-107.6,-47.4],[-96,-47],[-96,-59.4]];k.solid(wing,-18,-4,{openings:[...rows(face(wing[1],wing[2]),[[-10.4,[3,7.6],pair],[-6.8,[3,7.6],light]]),...rows(face(wing[2],wing[3]),[[-10.6,[2.4,10],pair],[-11.8,[6.2],door],[-6.8,[2.4,6.2,10],light]])]});for(const z of [-56.2,-50.2])u({ink:TILE,kind:TILES},()=>k.roof(frame(-102,z,90),12.4,6,-4,3.2,{over:.25}));for(const z of [-56.2,-50.2])for(const x of [-108.3,-95.7])u({ink:STONE},()=>k.plate(face([x,z+(x<-100?-3:3)],[x,z+(x<-100?3:-3)]).frame(3,0),[[-3,-4],[3,-4],[0,-.7]],[],.4))
      stack(-101.6,-53.2,90,2,-3,1.4);stack(-106,-59,90,1.8,-3,1.6);house(-101.6,-81.6,176,13,7,-14,-6,-2.6,{...tiled,L:[[-10.4,[2.6,6.5,10.4],pair]],R:[[-10.4,[2.6,6.5,10.4],pair]]})
      // Causeway over the ditch.
      const way=[[-121,-66.4],[-139,-65.4],[-145,-69],[-139,-71],[-121,-72.4]];k.solid(way,-26,-13.4,{out:.6,top:['#8f8a7e',PAVING]});k.parapet([way[1],way[0]].reverse(),-13.4,{closed:false,...low,thick:.4});k.parapet([way[4],way[3]].reverse(),-13.4,{closed:false,...low,thick:.4})
    })
    u(story(['Norfolk Towers and spur','Norfolk-Türme und Spornwerk'],['Once the main gate. In 1216 miners of Prince Louis brought down one of its towers, but the defenders closed the gap with oak beams. Hubert de Burgh then walled up the gate and pushed works and tunnels out to the north.','Einst das Haupttor. 1216 brachten Mineure des Prinzen Ludwig einen der Türme zum Einsturz, doch die Verteidiger schlossen die Lücke mit Eichenbalken. Hubert de Burgh ließ das Tor danach zumauern und schob Werke und Gänge nach Norden vor.']),()=>{
      const r=[[-97.4,-150],[-82,-149.4],[-82,-157.6],[-43.4,-162],[-41,-171.6],[-44,-177.6],[-75,-179],[-84,-177],[-94.6,-157]];k.solid(r.slice(),-18,.8,{out:.7,top:['#7f8a55',PLAIN]});for(let i=4;i<9;i++)k.parapet([r[i%9],r[(i+1)%9]].slice(),.8,{closed:false,...low,breast:1.6,thick:1})
      for(const [x,z,R] of [[-80,-177,5],[-63.6,-178,4.4],[-50,-177.4,4.8]])tower(arc(x,z,R,0,360,22),-20,2.6,{out:1,crest:low,marks:false,openings:[-40,0,40].flatMap(b=>[[b,-2.4,...slit],[b,-8,...slit]])})
      tower(arc(-89,-195,5.6,0,360,24),-26,-8,{out:.6,crest:low,marks:false,openings:[-90,-45,0,45,90].map(b=>[b,-12,...slit])});const c=rect(frame(-96,-211,-28),16,7).reverse();k.solid(c,-27,-16.4,{out:.3,top:['#8a9160',PLAIN],openings:holes(c,[[-20,-3.4,['rect',.7,.7,.5,'dark']]],{inner:null,least:9})});k.solid(rect(frame(-86,-184,-20),11,4.4).reverse(),-26,-11,{top:['#a39c8d',PAVING]})
    })
    u(story(['Fitzwilliam Gate','Fitzwilliam-Tor'],['A side gate of the 1220s, from which the garrison could break out. Its towers have beaks towards the field, and a covered passage leads over the ditch.','Ein Ausfalltor der 1220er-Jahre. Seine Türme haben Schnäbel zum Feld hin, und ein gedeckter Gang führt über den Graben.']),()=>{
      for(const [x,z] of [[1.2,-158],[10,-154.4]]){const f=frame(x,z,24),r=[at(f,-3.4,-2.6),at(f,1.4,-2.8),at(f,4.6,0),at(f,1.4,2.8),at(f,-3.4,2.6)].reverse();tower(r.reverse(),-20,-2.2,{out:.5,crest:low,marks:false,openings:[[24-50,-7,...slit],[24+50,-7,...slit]]})}
      const f=frame(5.4,-155.4,24);k.solid(rect(f,4.4,5).reverse(),-18,-3.4,{openings:[[at(f,2.2,0),-13,'pointed',2,3.4,1.4,'dark'],[at(f,-2.2,0),-10,'pointed',2,3.2,1.4,'dark']],top:['#a39c8d',PAVING]});k.solid(rect(frame(13,-173,24),26,3.4).reverse(),-34,-18.4,{out:.2,top:['#8f8a7e',PAVING]})
    })
    T([[118.4,-94.2],[116.4,-97.6],[113.9,-98],[110.9,-99.7],[107.6,-97.2],[106.6,-91.7],[109.3,-88.3],[113.5,-87.8],[117.7,-90.3]],-17,1.2,story(['Avranches Tower','Avranches-Turm'],['Built in the 1180s for crossbowmen, at the weak spot where an old ditch meets the wall. Three rows of slits cover the slope.','In den 1180er-Jahren für Armbrustschützen an der schwachen Stelle gebaut, an der ein alter Graben auf die Mauer trifft. Drei Reihen von Scharten decken den Hang.']),[[-9,1,slit],[-5.4,1,slit],[-1.8,1,slit]])
    T(rect(frame(103,-50,8),12,7).reverse(),-9,5.4)
    u(story(['Colton’s Gate','Colton-Tor'],['The way from the inner bailey to the church and the Roman lighthouse. The upper floor with eight sides dates from the 14th century.','Der Weg vom inneren Hof zur Kirche und zum römischen Leuchtturm. Das achteckige Obergeschoss stammt aus dem 14. Jahrhundert.']),()=>{
      const f=frame(48.8,56,20);k.solid(rect(f,7.4,8.4).reverse(),-6,4.4,{openings:[[at(f,3.7,0),-1.2,'pointed',2.7,4,2,'dark'],[at(f,-3.7,0),-1.2,'pointed',2.7,4,2,'dark']],top:['#a39c8d',PAVING]});const o=arc(48.8,56,3.9,42.5,402.5,8);k.solid(o,4,9.6,{openings:[20,110,200,290].map(b=>[b,6,'pointed',.8,1.8,.5,'dark']),top:['#a39c8d',PAVING]});k.parapet(o,9.6,{...crest,merlon:1,gap:.6,cope:TRIM})
    })
    u(story(['Canon’s Gate','Canon-Tor'],['The lower entrance near the town, rebuilt for guns in the 1790s, with officers’ rooms above.','Der untere Eingang nahe der Stadt, in den 1790er-Jahren für Kanonen umgebaut, mit Räumen für Offiziere darüber.']),()=>{
      const g=[[34.9,253.4],[32.3,242.3],[9.6,247.2],[5.7,252.2],[6.7,254.8],[11.5,256.3],[16.6,276.3],[4.5,280.8],[5.6,290.9],[29.4,288.8],[24,256]];k.solid(g,-52,-37.4,{out:.4,top:['#a39c8d',PAVING],openings:holes(g,[[-42.6,-3.4,['rect',1,1.7,.4,'glass']]],{inner:null,least:9})});k.parapet(g,-37.4,low)
      const b=[[-7.9,177.4],[-20,181.5],[-17,190.4],[-9,187.6],[6.2,232.1],[23.4,226.3],[16,204.7],[11.7,206.2],[6.2,189.9],[-2.7,192.9]];k.solid(b,-42,-23.4,{openings:holes(b,[[-28,-3.6,['rect',1,1.8,.4,'glass']]],{inner:null,least:5}),top:[LEAD,PLAIN]});k.parapet(b,-23.4,low)
    })
  })

  /* ---- Church and Roman lighthouse ---- */
  u({ink:FLINT,kind:RUBBLE,...story(['Saint Mary in Castro','Saint Mary in Castro'],['An Anglo-Saxon church from about the year 1000 in the shape of a cross. Its builders used flint and Roman bricks. It stood as a ruin and coal store until it was restored from 1860 to 1862.','Eine angelsächsische Kirche aus der Zeit um das Jahr 1000 in Form eines Kreuzes. Die Erbauer verwendeten Feuerstein und römische Ziegel. Sie diente als Ruine und Kohlenlager, bis sie von 1860 bis 1862 wiederhergestellt wurde.'])},()=>{
    const B=81.5,f=frame(139,63.4,B),win={n:1,w:1.1,h:2.6,kind:'round',back:'glass',deep:.5,over:false,frame:['#a8604a',.3],bars:[2,4,'#b9b3a5']},high={...win,w:.9,h:2},o={...tiled,ink:'#74503f'}
    house(...at(f,-14.6,0),B,21.4,10.4,-1,9.4,14,{...o,L:[[5.4,[4,10,16],win]],R:[[5.4,[4,10,16],win],[1.4,[2.6],{...door,kind:'round',w:1.3,h:2.6,frame:['#a8604a',.3]}]],S:[[5,[5.2],win]]});house(...at(f,8,0),B,8,9,-1,9,13.4,{...o,E:[[4.6,[3,6],win]],L:[[4.8,[4.6],high]],R:[[4.8,[4.6],high]]})
    for(const s of [-1,1])house(...at(f,0,s*7.8),B+(s>0?90:-90),8,8.6,-1,7.6,12,{...o,E:[[5,[4.3],win]],L:[[4.8,[4.8],high]],R:[[4.8,[4.8],high]]})
    const t=rect(f,10,10).reverse(),sides=t.map((q,i)=>face(t[(i+1)%4],q)),bell={n:1,w:1,h:2.2,kind:'round',back:'dark',deep:.6,over:false,frame:['#a8604a',.32]};k.solid(t,-1,24.6,{top:[LEAD,PLAIN],openings:sides.flatMap(s=>rows(s,[[15,[3.2,6.8],high],[20,[3.2,6.8],bell]]))});k.parapet(t,24.6,{...crest,cope:TRIM})
    loose('#a8604a',PLAIN,()=>{for(const s of sides){for(const e of [0,s.long-.6])for(let y=9;y<24;y+=1.1)block(s,e,e+.6,y,y+.6,.05);ledge(s,0,s.long,19,.2,.1);ledge(s,0,s.long,24.2,.24,.12)}})
  })
  u({ink:'#a59a86',kind:RUBBLE,...story(['Roman lighthouse','Römischer Leuchtturm'],['Built in the first half of the 2nd century to guide the ships of the Roman fleet into the harbour of Dubris. It once stood about 24 m high; four Roman storeys are left. The top was added in the 15th century, when it served as bell tower.','In der ersten Hälfte des 2. Jahrhunderts gebaut, um die Schiffe der römischen Flotte in den Hafen Dubris zu leiten. Er war einst etwa 24 m hoch; vier römische Geschosse sind erhalten. Den oberen Teil erhielt er im 15. Jahrhundert, als er als Glockenturm diente.'])},()=>{
    const x=105.4,z=70.8,o=r=>arc(x,z,r,22.5,382.5,8);let y=-1
    for(const [r,top] of [[5.6,4.6],[5.3,8.2],[5,11.4],[4.7,14]]){k.solid(o(r),y,top,{openings:y<0?[[80,1.4,'round',1.5,3,1.4,'dark'],[260,1.4,'round',1.3,2.8,1,'dark']]:[80,170,260,350].map(b=>[b,y+1,'round',.9,1.7,.8,'dark']),top:['#94897a',PAVING]});loose('#a2654c',PLAIN,()=>{for(let h=Math.max(y,0)+1.1;h<top-.2;h+=1.15)k.solid(o(r+.03),h,h+.2)});y=top-.2}
    u({ink:'#b0a793'},()=>k.solid(o(4.6),13.8,18.4,{openings:[80,170,260,350].map(b=>[b,15.2,'pointed',.9,1.9,.6,'dark']),top:['#94897a',PAVING]}));k.parapet(o(4.6),18.4,{breast:.4,high:.7,merlon:1.2,gap:.8,thick:.5,loops:false})
  })
  for(const [x,z,t] of [[-70,-170,0],[-56,-170,10],[74,-47,0],[86,-47,0]])gun(x,z,t,Math.max(ground(x,z),z<-150?.8:-9))
  // Visitors in the court.
  for(const [x,z] of [[-44,-80],[-42,-79],[-4,-44],[14,-60],[22,-66],[-30,-94]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'dover',name:['Dover Castle','Dover Castle'],place:['England','England'],spot:[1.3215,51.129],zero:110,survey:240,reach:200,office:'eng',seed:9,woods:[900,.03],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-146,-60],[-146,-78],[-116,-96],[-113,-150],[-108,-222],[-74,-222],[-36,-182],[8,-168],[90,-122],[122,-106],[122,-84],[112,-60],[108,-42],[56,-42],[54,-20],[56,54],[98,76],[100,60],[128,48],[152,48],[154,72],[116,82],[98,84],[56,66],[9,68],[-10,24],[-18,4],[-42,24],[-18,84],[-14,138],[2,176],[38,238],[40,295],[0,295],[-6,240],[-30,184],[-36,96],[-72,24],[-122,-30]],"ledges":[[[8,243],[-9,188],[-24,139],[-25,83],[-37,54],[-48,37],[-60,22],[-77,0],[-98,-24],[-107,-34],[-111,-49],[-120,-62],[-120,-74],[-109,-90],[-105,-130],[-95,-158],[-84,-178],[-44,-178],[0,-161],[89,-114],[118,-98],[110,-88],[102,-55],[51,-52.6]],[[46,57],[24,63],[9,64],[-10,22],[-14,9],[-14,-2]],[[-67,-101],[-68,-128],[-52,-134],[-38,-126]],[[-63,-62],[-66,-94],[-52,-104],[-36,-125],[-10,-112],[8,-106],[36,-88],[47,-72],[50,-50]]],"paving":[[[-60,-88],[-38,-110],[-10,-98],[14,-84],[24,-74],[32,-62],[18,-46],[4,-36],[-34,-38],[-48,-58]],[[-84,-62],[-76,-62],[-70,-138],[-64,-142],[-70,-150],[-82,-126],[-90,-100]],[[-104,-72],[-104,-62],[-86,-62],[-86,-70]],[[-84,-62],[-76,-64],[-66,-36],[-34,-19],[8,-10],[45,27],[41,30],[6,-4],[-36,-13],[-74,-36]]],"lawns":[],"keep":[[-92,-96,13],[-88,-88,12],[-90,-67,12],[-93,-36,7],[-70,-26,11],[-78,-24,10],[-103,-30,6]]},
  soil:{uGrass:'#687f3f',uDry:'#8f9552',uSoil:'#8c8064',uRock:'#c9c3b2',uTree:'#4a6034',uPath:'#a19c92'},air:['#7ea5cb','#dbe4e8'],sun:[225,40],
  clear:(x,z)=>z>(x<-60?430:x<200?290:290-(x-200)*.5),
  sea:{y:-109.6,ink:'#3f7088'},
  look:{wall:['#b5a894',RUBBLE],roof:['#7d5a4a',TILES],trim:'#d9d1c1',eaves:.25,windows:{wide:1.05,high:1.6,every:3.2,story:3.2}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['The key to England above the shortest crossing to France.','Der Schlüssel zu England über der kürzesten Überfahrt nach Frankreich.']]],
  home:[[-24,2,-70],285,24,270],cover:[[-20,8,-70],285,20,200],mini:{view:[[-10,0,-60],285,38,330],foot:-22},
  sights:[
    [['Great Tower','Großer Turm'],[-14,12,-66],100,14,86],[['Inner court','Innenhof'],[-10,6,-66],160,30,100],[['Constable’s Gate','Tor des Kommandanten'],[-108,-7,-68],275,12,72],[['King’s Gate','Königstor'],[-54,3,-108],318,20,76],
    [['Church and Roman lighthouse','Kirche und römischer Leuchtturm'],[122,9,66],200,14,78],[['Norfolk Towers','Norfolk-Türme'],[-66,-4,-172],345,14,96],[['Fitzwilliam Gate','Fitzwilliam-Tor'],[6,-8,-158],20,16,70],[['Colton’s Gate','Colton-Tor'],[46,3,54],245,16,60],
    [['From the town','Von der Stadt'],[-30,-4,0],235,10,330],[['From above','Von oben'],[0,0,-50],285,66,380]
  ],
  story:[
    ['High on the white cliffs lay an old hillfort when the Romans set a lighthouse there. William the Conqueror strengthened the place in 1066. The castle seen today is the work of Henry II, who spent more money on it in the 1180s than on any other in England.','Hoch auf den weißen Klippen lag schon eine alte Wallburg, als die Römer dort einen Leuchtturm errichteten. Wilhelm der Eroberer verstärkte den Ort 1066. Die heutige Burg ist das Werk Heinrichs II., der in den 1180er-Jahren für sie mehr Geld ausgab als für jede andere in England.'],
    ['In 1216 and 1217 Hubert de Burgh held the castle against Prince Louis of France. From the 1740s barracks and gun platforms changed it into a fortress. In tunnels in the cliff Vice Admiral Bertram Ramsay led the evacuation of Dunkirk in May and June 1940. Soldiers were stationed here until 1958.','1216 und 1217 hielt Hubert de Burgh die Burg gegen Prinz Ludwig von Frankreich. Ab den 1740er-Jahren machten Kasernen und Geschützstellungen eine Festung aus ihr. Aus Tunneln in der Klippe leitete Vizeadmiral Bertram Ramsay im Mai und Juni 1940 die Räumung von Dünkirchen. Bis 1958 waren hier Soldaten stationiert.']
  ],
  about:['Outlines come from OpenStreetMap, the heights of walls, towers and roofs from a laser scan with a height every metre. The whole was compared with an aerial photograph from the west, the east side of the Great Tower, the Constable’s Gate, the Avranches Tower and one house of the court with photographs. All other windows and doors are estimated. The barracks and houses in the south and east are simple bodies with windows added by rule.','Die Umrisse stammen aus OpenStreetMap, die Höhen von Mauern, Türmen und Dächern aus einem Laserscan mit einer Höhe je Meter. Das Ganze wurde mit einem Luftbild von Westen verglichen, die Ostseite des Großen Turms, das Tor des Kommandanten, der Avranches-Turm und ein Haus des Hofs mit Fotografien. Alle übrigen Fenster und Türen sind geschätzt. Die Kasernen und Häuser im Süden und Osten sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['English Heritage, Dover Castle','https://www.english-heritage.org.uk/visit/places/dover-castle/history-and-stories/history/']]
})
