import {surveyed} from './survey.js'
import {bodies,every,isles,wards} from './isles.js'
import {arc,ASHLAR,at,area,frame,grow,PAVING,PLAIN,rect,SLATE} from './kit.js'

// Bamburgh Castle, drawn over the Environment Agency's laser scan, which gives the wall tops, roofs and ground, on outlines from
// OpenStreetMap. Level 0 lies 46 m above the sea; the inner ward lies at 0, the west ward at -16, the village at -33.
const STONE='#b3a593',TRIM='#c9bca8',DARK='#a89c8a',LEAD='#92989b',ROOF='#6e6f70'
const story=(name,text)=>({item:{name,text}})

function more(k,ground,p,data){
  // The North Sea polygon ends abruptly at the survey tile. The continuous
  // sea plane already follows the dunes, so omit only that clipped patch.
  if(data?.around)data.around.areas=data.around.areas.filter(([kind,[ring]])=>kind!==1||!ring.some(([x,z])=>z<=-245))
  const {m,stack,flag,rampart,gun}=isles(k,ground,{stone:STONE,trim:TRIM,roof:ROOF}),{rows,loose,ledge}=m,u=k.using,{facing}=wards(k,{trim:TRIM,middle:[-10,10]})
  const crest={breast:.75,high:.8,merlon:1.4,gap:.75,thick:.45,cope:TRIM},top=[LEAD,PLAIN],walk=['#a3927e',PAVING],slit=['slit',.2,1.5,.6]
  // Windows: round ones of the keep, Tudor ones in pairs under a straight hood, tall ones of the halls with tracery.
  const round={n:1,w:1.05,h:2.3,kind:'round',back:'glass',deep:.45,over:true,sill:true,bars:[1,3,'#e6e1d5']},tudor={n:2,w:.68,h:1.7,gap:.16,kind:'rect',back:'glass',deep:.35,over:false,frame:[TRIM,.18],hood:'flat'},single={...tudor,n:1,w:.6,h:1.4},three={...tudor,n:3},hall={n:4,w:.78,h:5.6,gap:.16,kind:'pointed',back:'pane',deep:.45,over:true,bars:[1,3,TRIM]},gate={n:1,w:2.9,h:4.1,kind:'round',back:'dark',deep:2,over:true,sill:false}
  const plain={n:1,w:1,h:1.6,kind:'rect',back:'glass',deep:.35,over:false,sill:true,frame:[TRIM,.2],bars:[2,2,'#e6e1d5']}
  /** Where a side looks: C to the village over the cliff, W to the yards, E and N along the ridge. */
  const looks=e=>{const c=e.n[0]*-.45+e.n[1]*.9;return c>.6?'C':c<-.6?'W':e.n[0]>0?'E':'N'}
  const {spread,body,drum,rail}=bodies(k,m,{trim:TRIM,crest,top,walk,looks,facing,rampart})

  u({ink:STONE,kind:ASHLAR},()=>{
    /* ---- Keep ---- */
    u({ink:'#b49f8d',...story(['Keep','Bergfried'],['The Norman keep of the 12th century on its broad moulded plinth. Its walls are up to about three metres thick. In the 18th century the charity of Lord Crewe ran a school and an infirmary in the castle and set larger windows into it.','Der normannische Wohnturm des 12. Jahrhunderts auf seinem breiten, profilierten Sockel. Seine Mauern sind bis etwa drei Meter dick. Im 18. Jahrhundert betrieb die Stiftung Lord Crewes in der Burg eine Schule und ein Krankenhaus und setzte größere Fenster ein.'])},()=>{
      const r=[[14,20],[30.4,28.5],[20.5,47.2],[4.7,38.5]],fs=facing(r)
      for(const [o,y] of [[1.5,-.1],[1.2,.45],[.9,1],[.6,1.5]])k.solid(grow(r,o),-3.5,y,{top:[TRIM,PLAIN]})
      const door={n:1,w:1.5,h:2.6,kind:'round',back:'door',deep:.9,over:true,sill:false}
      const low={...round,w:.6,h:1.9,bars:[1,3,'#e6e1d5']},bays=e=>every(5.4,e.l-5.4,3)
      k.solid(r,-3,17.2,{top,openings:fs.flatMap(e=>{const v=bays(e),front=e.n[0]>.5&&e.n[1]>0;return rows(e.f,[[3,front?v.slice(0,2):v,low],[7.2,v,{...round,h:2.5}],[12.6,v,{...round,w:.85,h:1.8}]]).concat(front?rows(e.f,[[1.55,[v[2]],door]]):[])})})
      k.parapet(r,17.2,crest)
      // Broad flat pilasters at the corners rise as turrets, two narrow ones divide every side into three bays.
      fs.forEach((e,i)=>{const g=fs[(i+3)%4],a=e.p,h=v=>[(e.q[0]-e.p[0])/e.l*v,(e.q[1]-e.p[1])/e.l*v],w=v=>[(g.p[0]-g.q[0])/g.l*v,(g.p[1]-g.q[1])/g.l*v],pt=(s,t)=>{const x=h(s),y=w(t);return [a[0]+x[0]+y[0],a[1]+x[1]+y[1]]},c=[pt(-.45,-.45),pt(3.3,-.45),pt(3.3,3.3),pt(-.45,3.3)],q=area(c)<0?[...c].reverse():c
        k.solid(q,1.2,20.2,{top,openings:facing(q).flatMap(s=>s.n[0]*e.n[0]+s.n[1]*e.n[1]>.9||s.n[0]*g.n[0]+s.n[1]*g.n[1]>.9?[[s.f.at(s.l/2),9.6,...slit],[s.f.at(s.l/2),17.6,...slit]]:[])});k.parapet(q,20.2,{...crest,merlon:1.05,gap:.7})
        for(const v of [e.l/2-(e.l-10.8)/4,e.l/2+(e.l-10.8)/4])m.block(e.f,v-.5,v+.5,1.2,17.2,.35,-.1,.3)})
      loose(TRIM,PLAIN,()=>k.band(grow(r,.02),0,k.lengthOf(r,true),-.05,.12,11.3,11.55,{closed:true}));flag(7.2,37.8,20.4,8)
    })
    /* ---- Range above the village ---- */
    u({ink:DARK,...story(['Range of the west ward and clock tower','Trakt des westlichen Hofs und Uhrturm'],['Lodgings in the Tudor style from the restoration of 1894 to 1904 for William Armstrong, the engineer and arms manufacturer. The round tower at the end, medieval in its lower parts, carries the clock.','Wohnungen im Tudorstil aus der Wiederherstellung von 1894 bis 1904 für William Armstrong, den Ingenieur und Rüstungsfabrikanten. Der runde Turm am Ende, unten mittelalterlich, trägt die Uhr.'])},()=>{
      const r=[[-60.7,9],[-58.5,4.8],[-41.2,16.1],[-38.5,11.7],[-31.9,15.9],[-33.2,18.5],[-16,28.4],[-14.5,26.7],[-8.1,30.6],[-9.4,33],[1.6,38.7],[-1.8,46.8],[-7.9,43.4]]
      const n=area(r)<0?[...r].reverse():r,fs=facing(n);k.solid(n,-15,2.2,{out:.4,top:[ROOF,SLATE],openings:fs.flatMap(e=>looks(e)==='C'?[...spread(e,4.4,plain,-1.8),...spread(e,7.4,plain,-5.6)]:looks(e)==='W'&&e.l>4?(e.c[0]<-25?[...spread(e,4.6,tudor,-5.6),...spread(e,4.6,three,-1.7)]:spread(e,4.6,tudor,-.9)):[])});k.parapet(n,2.2,{...crest,merlon:3,gap:.7,high:.6})
      loose(TRIM,PLAIN,()=>{for(const e of fs)if(e.l>5)ledge(e.f,0,e.l,1.8,.22,.14)});for(const [x,z] of [[-52,11],[-42,19],[-31,24],[-21,31],[-11,37]])stack(x,z,123,2.4,2,4.8)
      const t=arc(-64,4.2,4.5,0,360,20);k.solid(t,-20,5.4,{out:1.2,top:walk,openings:[[250,2.6,'rect',.7,1.1,.4,'glass'],[232,2.6,'rect',.7,1.1,.4,'glass'],[214,2.6,'rect',.7,1.1,.4,'glass'],...[185,225,265].map(a=>[a,-4,...slit])]});k.solid(arc(-64,4.2,4.9,0,360,20),4.9,6.6,{top:walk});loose(TRIM,PLAIN,()=>{for(const y of [.6,4.7])k.band(t,0,k.lengthOf(t,true),-.1,.3,y,y+.3,{closed:true})});flag(-64,4.2,6.6,3);
      const e=facing(arc(-64,4.2,4.55,0,360,20)).find(e=>e.n[0]<-.1&&e.n[0]>-.4&&e.n[1]>.85),disc=(q,w)=>Array.from({length:20},(_,i)=>[q*Math.cos(i*Math.PI/10),w+q*Math.sin(i*Math.PI/10)]);loose(TRIM,PLAIN,()=>k.plate(e.f.frame(e.l/2,.2),disc(1.05,3.2),[],.14));loose('#ece6d6',PLAIN,()=>k.plate(e.f.frame(e.l/2,.27),disc(.88,3.2),[],.1));loose('#2b2b2b',PLAIN,()=>{const v=(a,y)=>{const [x,z]=e.f.at(e.l/2+a,.34);return [x,y,z]};k.beam(v(0,3.2),v(0,3.95),.07);k.beam(v(0,3.2),v(.42,3.5),.09)});drum(-4.6,45.8,3.4,-19,4,{holes:[150,210,260].map(a=>[a,-2,...slit])})
    })
    u({},()=>{rail([[14,54.9,-17,1],[-1.8,47.2,-17,1]]);drum(17,56.8,4,-20,4.2,{holes:[130,180,230].map(a=>[a,-2,...slit])});rail([[28.4,65,-13,1.4],[20,60.4,-13,1.4]])})
    /* ---- Main building ---- */
    u(story(['Captain’s Lodge','Hauptmannshaus'],['The rooms stand on a vault of the 14th century with ten ribs. Everything above it was rebuilt by the architect Charles Ferguson after 1894.','Die Räume stehen auf einem Gewölbe des 14. Jahrhunderts mit zehn Rippen. Alles darüber baute der Architekt Charles Ferguson nach 1894 neu.']),()=>{
      body([[35,51],[43,50.5],[49.5,55.5],[50,60.5],[42,61],[41,55]],-1.5,4.4,[['WEN',1.2,3.8,tudor]],{c:{merlon:1,gap:.6}})
      body([[28,64.5],[31.5,60],[44,62],[43,76],[34,71.5],[28,67.6]],-15,10.4,[['CN',-6,4.6,single],['CN',-.8,4.4,tudor],['CN',3.2,4.4,three],['CN',7.2,4.4,tudor]],{out:.5,courses:[2.4,6.4]})
      body([[31,53],[42.6,55.4],[42,65],[31.4,62.8]],-2,15.4,[['WNE',3.6,3.8,tudor],['WNEC',11.8,3.8,tudor],['WNE',7.6,3.8,three]],{courses:[6.6,10.9]});drum(32,61.6,1.9,8,18,{n:8,out:0,holes:[[250,14.6,...slit]]})
      body([[44.4,60],[54.2,60.6],[52.6,77.8],[41.6,76.4]],-14,15.8,[['CW',2.6,3.6,three],['CW',7.2,3.6,three],['CWEN',11.8,3.8,tudor],['C',-3,3.6,tudor]],{out:.6,courses:[6.2,10.9,15.2]});drum(47.4,77.6,3.5,-18,2.8,{out:.6,holes:[150,200,240].map(a=>[a,-1.6,...slit])})
      for(const [x,z] of [[36,68],[46,63],[50,72],[36,58]])stack(x,z,95,1.9,z===68?10:15,z===68?13.4:18.4)
    })
    u(story(['King’s Hall','Königshalle'],['Armstrong’s great hall on the site of the medieval one, whose three doors to kitchen, pantry and buttery still stand. Its false hammerbeam roof is carved from teak.','Armstrongs große Halle an der Stelle der mittelalterlichen, deren drei Türen zu Küche und Vorratsräumen noch stehen. Ihr Dachstuhl mit Stichbalken ist aus Teakholz geschnitzt.']),()=>{
      const r=[[53.6,65],[72.6,66.6],[71.6,79],[52.4,77.4]],fs=body(r,-12,10.8,[['CW',4.4,4.6,{...hall,n:3}],['C',-.6,4.6,tudor],['W',.9,4.6,single]],{out:.5,courses:[3.6]}),f=frame(62.6,72,95);u({ink:ROOF,kind:SLATE},()=>k.roof(f,18,9.8,10.9,3,{over:0}))
      // Oriels towards the yard, buttresses towards the village.
      for(const e of fs.filter(e=>e.l>15)){const cliff=looks(e)==='C';if(!cliff){const g=[e.f.at(1.2,-.2),e.f.at(1.9,1.7),e.f.at(5.3,1.7),e.f.at(6,-.2)];body(g,-1,9.4,[['W',3.4,3,{...hall,n:3,h:4.8}]],{c:{merlon:.8,gap:.5}})}else for(let i=0;i<5;i++){const v=.6+i*(e.l-1.2)/4;m.block(e.f,v-.45,v+.45,-12,8.6,1,-.1,.8)}}
    })
    u(story(['Cross Hall and great kitchen','Querhalle und Große Küche'],['The Cross Hall joins the King’s Hall like the arm of a T. In the medieval kitchen three huge fireplaces stand side by side.','Die Querhalle schließt an die Königshalle an wie der Balken eines T. In der mittelalterlichen Küche liegen drei riesige Kamine nebeneinander.']),()=>{
      body([[72.4,66],[75.4,62.8],[84.6,62.4],[85,66.4],[97.6,67],[97.6,79.6],[72,79.6]],-9,11.8,[['CW',1.8,4.2,tudor],['CW',7.8,4.2,tudor],['C',-3,4.2,single]],{out:.5,courses:[6.6]})
      body([[71.6,72.8],[81.2,73.2],[81,80.4],[71.4,80]],-9,15.2,[['CW',12,3.4,tudor],['CN',7.4,3.4,three],['CN',2,3.4,tudor]],{out:.4,courses:[10.9]});body([[76.4,79.6],[81.4,79.8],[81.2,84.4],[76.6,84.2]],-10,11.8,[['CEN',7.4,3.6,tudor],['CEN',1.6,3.6,tudor],['C',-4,3.6,single]],{out:.4,courses:[5.8],c:{merlon:.9,gap:.55}})
      body([[92.4,75.6],[99.6,75.8],[99.4,85.6],[92.8,85.4]],-11,14.2,[['CEN',10,3.6,tudor],['CEN',5,3.6,three],['CEN',0,3.6,tudor],['C',-5,3.6,single]],{out:.5,courses:[8.6,3.6]});body([[95.4,67],[98.2,67],[98.2,76],[95.4,76]],8,14.8,[],{c:{merlon:.9,gap:.55}})
      for(const [x,z] of [[78,65],[88,70],[90,77],[84,75]])stack(x,z,5,2.2,11.6,14.6)
    })
    u({ink:DARK,...story(['Eastern range','Östlicher Trakt'],['Rooms of the restoration on the foundations of the old curtain wall. They end in a tower with a rounded front.','Räume der Wiederherstellung auf den Grundmauern der alten Ringmauer. Sie enden in einem Turm mit runder Stirn.'])},()=>{
      body([[97.4,65],[108,65.2],[117,55.4],[124,60],[119.6,64.4],[112,73],[98,79.4]],-8,8.3,[['CWE',1.4,4.2,three],['CWE',5.2,4.2,tudor],['C',-3,4.2,single]],{out:.5,courses:[4.4]});body([[119,63],[121,61.6],[124.6,62],[126.4,64.4],[126.4,68],[124.8,70.4],[121,71],[118,69]],-9,4.6,[['CE',.6,2.6,single]],{out:.5,c:{merlon:1,gap:.6}})
      for(const [x,z] of [[104,70],[113,64]])stack(x,z,50,2.2,8,11.2)
    })
    /* ---- Chapel ruin ---- */
    u(story(['Chapel ruin','Kapellenruine'],['The footings of the 12th-century chapel with its round apse. An earlier church on the rock kept the relics of King Oswald.','Die Grundmauern der Kapelle des 12. Jahrhunderts mit ihrer runden Apsis. Eine ältere Kirche auf dem Felsen bewahrte die Reliquien König Oswalds.']),()=>{
      const wall=(a,b,y,o={})=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l*.45,-(b[0]-a[0])/l*.45];k.solid([[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[b[0]-n[0],b[1]-n[1]],[a[0]-n[0],a[1]-n[1]]],-1,y,o)}
      for(const [a,b,y] of [[[93,42],[99,42.3],1.5],[[99,42.3],[107,42.8],3.8],[[107,42.8],[115,43.8],2],[[93,42],[92.6,50.4],1.5],[[92.6,50.4],[113,51.6],1.5],[[113,51.6],[115,51],1.9]])wall(a,b,y)
      const c=arc(116.5,47.4,4.6,10,170,8);for(let i=0;i<c.length-1;i++)wall(c[i],c[i+1],i%3?3.6:4.2)
    })
    /* ---- Walls of the inner ward and gates ---- */
    u({},()=>{rail([[27.4,17,-4,.6],[40,18.6,-5,1.2],[60,26.6,-5,1.2],[80,32,-6,1.3],[104,39.4,-7,1.4]]);rail([[111,39.4,-6,1.4],[121.6,41.8,-6,1.4],[127.4,46.6,-7,1.6],[128.6,53,-7,1.6],[127.6,60,-7,1.6]]);for(const [x,z,t] of [[44,22,10],[52,25,10],[72,32,10],[88,36.6,10],[124,46,50]])gun(x,z,t,Math.max(ground(x,z),-.2))})
    u(story(['Inner gate','Inneres Tor'],['The way climbs between high walls through this gate. Its vault dates from the 12th century, the upper parts mostly from the 19th.','Der Weg steigt zwischen hohen Mauern durch dieses Tor an. Sein Gewölbe stammt aus dem 12. Jahrhundert, das Obere meist aus dem 19.']),()=>{
      const r=[[109,23.2],[112.6,21],[118,24.4],[117.6,32.4],[113,33.4],[108.8,32]],n=area(r)<0?[...r].reverse():r;k.solid(n,-18,.9,{out:.4,top,openings:facing(n).flatMap(e=>e.l<6?[]:rows(e.f,[[e.n[0]>0?-12.4:-10.4,[e.l/2],gate],[-5,[e.l*.3,e.l*.7],tudor]]))});k.parapet(n,.9,crest);drum(111,31,1.9,-10,3.8,{n:8,out:0});body([[104.4,30.6],[109.4,31],[109,38.6],[104.6,37.6]],-11,-.6,[['W',-4,3,single]],{c:{merlon:1,gap:.6}})
    })
    u(story(['Main gate','Haupttor'],['Two round towers flank the vaulted gateway, the only way in from the south-east. Much of it goes back to the 12th century.','Zwei runde Türme rahmen die gewölbte Durchfahrt, den einzigen Zugang von Südosten. Vieles davon geht auf das 12. Jahrhundert zurück.']),()=>{
      const r=[[137.6,62],[149.4,62.6],[149,69],[138,69]],n=area(r)<0?[...r].reverse():r;k.solid(n,-19,-6,{top:walk,openings:facing(n).flatMap(e=>e.l>10?rows(e.f,[[-14.2,[e.l/2],{...gate,w:2.8,h:3.8}],[-8.6,[e.l/2],single]]):[])});k.parapet(n,-6,crest);for(const x of [139.4,147.4])drum(x,68.4,2.6,-20,-4.4,{out:.5,holes:[130,180,230].flatMap(a=>[[a,-12.4,...slit],[a,-8,...slit]])})
      rail([[137.6,67.6,-12,-5.4],[127.2,62.8,-9,-3.4]]);const q=[[140.4,40],[145.6,41.6],[149.6,62.8],[144.4,63.6]];body(q,-20,-9.3,[],{roof:walk,out:.3})
    })
    /* ---- Outer walls ---- */
    u({ink:DARK,...story(['Walls towards the sea','Mauern zum Meer hin'],['The curtain follows the edge of the black basalt rock high above the dunes. Guns from the time of Napoleon still stand on it.','Die Ringmauer folgt der Kante des schwarzen Basaltfelsens hoch über den Dünen. Noch heute stehen Geschütze aus der Zeit Napoleons darauf.'])},()=>{
      rail([[118.4,26.4,-18,-9.4],[128,32.6,-18,-9.4],[140.4,40,-18,-9.4]],{rim:false});rail([[80,20.8,-16,-6.4],[92,23,-16,-8],[108.4,26.6,-16,-9.6]]);rail([[29.4,-2,-13,-5.6],[44,8.4,-14,-4.6],[61,17.6,-15,-4.2],[80,20.8,-16,-5]],{rim:false})
      const b=[[19.4,-20.6],[24.8,-17.4],[26,-15.4],[25.6,-11],[29.4,-1.8],[24.6,1],[18.8,-7]];body(b,-14,-5.5,[],{roof:walk,out:.3});rail([[-25.3,-55,-18,-9],[-10,-44.6,-17,-9.6],[0,-37,-17,-9.4],[12,-28.4,-16,-9.6],[20,-22.4,-15,-8.8]],{rim:false,thick:1.9});for(const [x,z] of [[-14,-44],[-6,-38.6],[2,-32.4]])gun(x,z,37)
    })
    u(story(['Neville Tower and Smith Gate','Neville-Turm und Schmiedetor'],['A cross wall divides the wards. The Neville Tower holds medieval masonry, the Smith Gate near the sea is largely of the 19th century.','Eine Quermauer trennt die Höfe. Der Neville-Turm enthält mittelalterliches Mauerwerk, das Schmiedetor nahe dem Meer stammt größtenteils aus dem 19. Jahrhundert.']),()=>{
      rail([[-61.6,-5.4,-17,-3],[-52,-17,-17,-3],[-44,-27,-17,-4],[-35,-39,-17,-4]],{thick:1.8});drum(-65.8,-6,3.9,-18,-3.4,{holes:[300,250].map(a=>[a,-9,...slit])})
      const pass=(r,y0,y1,foot)=>{const n=area(r)<0?[...r].reverse():r;k.solid(n,y0,y1,{out:.3,top,openings:facing(n).flatMap(e=>e.l<4.6?[]:rows(e.f,[...(Math.abs(e.n[0]*.79+e.n[1]*.61)>.7&&foot?[[foot,[e.l/2],{...gate,w:2.4,h:3.6}]]:[]),[y1-3.4,[e.l/2],tudor]]))});k.parapet(n,y1,crest)}
      pass([[-53.4,-24.4],[-46.4,-24.4],[-47.4,-17.6],[-52.4,-18.6]],-17,-3.4);pass([[-39,-43],[-35,-47.6],[-27,-50.6],[-21.4,-46],[-22.4,-40],[-30.4,-38.6]],-18,-4.6,-13.6);body([[-24.6,-47.8],[-21.4,-45.6],[-22.6,-42.8],[-25.6,-44.6]],-10,-2.4,[],{c:{breast:.3,high:.3,merlon:3,gap:.01}})
      const b=[[-49,-13.6],[-42,-23],[-29,-22],[-27.4,-17.6],[-36,-8.6],[-37,-5],[-41.4,-5]];body(b,-10,-3.6,[['WCEN',-7.4,3.8,tudor]],{roof:[ROOF,SLATE],c:{breast:.4,high:.6,merlon:2.6}});const o=arc(-38.6,-7,3,22.5,382.5,8);k.solid(o,-10,-3.8,{openings:[80,130,180].map(a=>[a,-7.4,...slit])});u({ink:ROOF,kind:SLATE},()=>k.cone(-38.6,-7,3.3,.1,-3.8,-1.2,8));body([[-43.6,-26],[-31.4,-40],[-24.6,-37.6],[-29.4,-34],[-36.6,-25]],-13,-5.6,[['WCEN',-9.4,3.8,tudor]],{c:{breast:.4,high:.6}})
    })
    u({ink:DARK,...story(['Stables','Ställe'],['Stables of the late 19th century with small eight-sided towers at the corners.','Ställe des späten 19. Jahrhunderts mit kleinen achteckigen Ecktürmen.'])},()=>{
      rail([[-68,-10.4,-19,-13.4],[-77,-17,-20,-14],[-98,-49.6,-20,-13.6],[-116,-72,-22,-13]]);body([[-97.4,-49.4],[-94.4,-51],[-82.8,-35.8],[-71.6,-44.2],[-66,-45.6],[-64.6,-42.4],[-67.8,-38],[-69.4,-34.4],[-64.8,-25],[-76.8,-17]],-19,-14.2,[['WEN',-17.2,4.4,tudor]],{roof:[ROOF,SLATE],c:{breast:.4,high:.6,merlon:1,gap:.6}})
      for(const [x,z] of [[-65.6,-43.8],[-65.8,-26],[-76,-18],[-95,-49.6]])drum(x,z,1.7,-19,-12.6,{n:8,out:.2,c:{breast:.4,high:.6,merlon:.7,gap:.45}})
    })
    u({ink:DARK,...story(['Windmill','Windmühle'],['The stump of the windmill in which the charity of the 18th century ground cheap corn for the poor.','Der Stumpf der Windmühle, in der die Stiftung des 18. Jahrhunderts billiges Korn für die Armen mahlte.'])},()=>{
      k.cone(-115.3,-78.7,2.9,2.3,-16,-4.2,18);k.solid(arc(-115.3,-78.7,2.45,0,360,18),-4.6,-4)
    })
  })
  for(const [x,z] of [[40,40],[42,41],[70,48],[84,52],[34,34],[-20,8],[-18,9],[-40,2]])p.figure?.(x,z)
}

export const castle=surveyed({
  id:'bamburgh',name:['Bamburgh Castle','Bamburgh Castle'],place:['England','England'],spot:[-1.71086,55.60935],zero:46,survey:240,reach:200,office:'eng',seed:7,woods:[500,.02],
  // For scripts/castle_lidar.py, which reads this line as JSON.
  scan:{"own":[[-124,-88],[-108,-88],[-60,-52],[-24,-60],[24,-26],[34,-4],[62,14],[108,18],[122,24],[148,38],[154,64],[150,74],[130,74],[104,88],[70,88],[40,84],[24,68],[-8,52],[-72,10],[-104,-48],[-124,-74]],"ledges":[[[-60.7,9.4],[-7.9,43.8],[-4,49.6],[14,55],[28,66],[43,77],[53,80],[72,80],[92,86],[100,86],[113,73],[126,70],[129,54],[122,41],[104,39],[80,32],[60,26.4],[40,18.6],[27,17]],[[-25.3,-55],[20,-22.4],[25,-17],[29.4,-2],[61,17.6],[80,20.8],[108,26.6],[112.6,21],[118.4,26.4],[140.4,40],[146,41.6],[149.6,63],[148,72]],[[137.6,68],[132,65.4],[127,63]],[[-28,-50],[-35,-39],[-61,-5],[-68,-10],[-77,-17],[-98,-49.6],[-116,-72]]],"paving":[[[120,28],[132,38],[136,48],[140,58],[143,72],[146,92],[149,92],[146,64],[142,46],[136,38],[124,30]],[[108,26],[84,24.6],[60,21],[34,6],[30,12],[52,23],[84,30],[104,34]],[[30,12],[20,2],[-16,-14],[-24,-40],[-30,-40],[-22,-10],[8,6],[26,18]],[[-34,-46],[-60,-52],[-80,-62],[-80,-58],[-60,-46],[-38,-40]]],"lawns":[],"keep":[]},
  soil:{uGrass:'#6d8343',uDry:'#a39c66',uSoil:'#8f8262',uRock:'#5d5852',uTree:'#4b6135',uPath:'#aaa08c'},air:['#7fa6cc','#dde6ea'],sun:[215,36],
  clear:(x,z)=>x*.55-z*.83>-20,
  sea:{y:-45.4,ink:'#3b6a80'},
  look:{wall:['#b39d88',ASHLAR],roof:['#8a5444',SLATE],trim:'#dcd2c0',eaves:.25,windows:{wide:1.05,high:1.6,every:3.2,story:3.1}},more,
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  stages:[[2025,['Today','Heute'],['A Norman keep and halls of about 1900 on a long rock above the North Sea.','Ein normannischer Wohnturm und Säle aus der Zeit um 1900 auf einem langen Felsen über der Nordsee.']]],
  home:[[20,-6,20],215,12,260],cover:[[22,-4,24],215,12,190],mini:{view:[[16,0,14],215,34,330],foot:-32},
  sights:[
    [['From the village','Vom Dorf'],[0,-8,20],250,8,230],[['Keep','Bergfried'],[17,9,34],110,14,72],[['King’s Hall and Captain’s Lodge','Königshalle und Hauptmannshaus'],[58,4,68],200,12,100],[['Inner ward','Innerer Hof'],[74,4,58],320,22,84],
    [['Main gate','Haupttor'],[143,-10,64],165,12,62],[['Clock tower and west ward','Uhrturm und westlicher Hof'],[-46,-2,2],20,24,90],[['From the dunes','Von den Dünen'],[20,-8,10],20,8,270],[['From above','Von oben'],[10,0,10],205,66,330]
  ],
  story:[
    ['Ida, the first king of Bernicia, is said to have built a stockade here in 547. The rock became the seat of the kings of Northumbria. Vikings plundered it in 993. In 1095 King William II besieged it, and a Norman keep rose in the following century.','Ida, der erste König von Bernicia, soll hier 547 eine Palisadenburg errichtet haben. Der Fels wurde zum Sitz der Könige von Northumbria. 993 plünderten ihn Wikinger. 1095 belagerte ihn König Wilhelm II., und im folgenden Jahrhundert entstand ein normannischer Wohnturm.'],
    ['In the Wars of the Roses the castle held out for Henry VI, until the guns of the Earl of Warwick broke it in 1464. After centuries as a ruin a charity repaired it from 1757 under John Sharp, with a school, an infirmary and a coastguard. William Armstrong bought it in 1894 and had it rebuilt.','In den Rosenkriegen hielt sich die Burg für Heinrich VI., bis die Kanonen des Grafen von Warwick sie 1464 brachen. Nach Jahrhunderten als Ruine setzte sie eine Stiftung ab 1757 unter John Sharp instand, mit Schule, Krankenhaus und Küstenwache. William Armstrong kaufte sie 1894 und ließ sie neu aufbauen.']
  ],
  about:['Outlines come from OpenStreetMap, the heights of walls, towers and roofs from a laser scan with a height every metre. The side towards the village, the keep and the west ward were compared with photographs. All other windows and doors follow the description of the listed building, and their number and places are estimated. The houses of the village are simple bodies with windows added by rule.','Die Umrisse stammen aus OpenStreetMap, die Höhen von Mauern, Türmen und Dächern aus einem Laserscan mit einer Höhe je Meter. Die Seite zum Dorf, der Bergfried und der westliche Hof wurden mit Fotografien verglichen. Alle übrigen Fenster und Türen folgen der Beschreibung des Baudenkmals, ihre Zahl und Lage sind geschätzt. Die Häuser des Dorfs sind einfache Körper mit Fenstern nach Regeln.'],
  sources:[['Bamburgh Castle, history','https://www.bamburghcastle.com/castle/'],['Historic England, Bamburgh Castle','https://historicengland.org.uk/listing/the-list/list-entry/1280155']]
})
