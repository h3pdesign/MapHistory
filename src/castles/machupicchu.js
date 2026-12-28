import {frame,at,rect,arc,ASHLAR,CLOTH,FIELD,LEAVES,PAVING,PLAIN,ROCK,THATCH,WATER,WOOD} from './kit.js'
import {props} from './props.js'
import {chance,ruins} from './ruin.js'
import {EDGE,HOUSES,inside,slope,terraces,WALLS} from './machupicchuPlan.js'

// Machu Picchu, in metres around 72.5450 W, 13.1633 S. Level 0 lies 2,430 metres above the sea, about the height of the main plaza.
// machupicchuPlan.js holds the terraces, walls and houses of the plan; the temples and all that people did there stand here.
const LIVED=1500,FOUND=1911,NOW=2024,LEFT=1532
const A=[-1e4,LEFT],B=[LEFT+1,1912],C=[1913,1e4],RUIN=[LEFT+1,1e4]
/* Huayna Picchu and Huchuy Picchu, [x, z, [distance, height above the sea]...]: the radar in space missed the tops of these towers of rock. Heights of the
   summits from OpenStreetMap, their slopes from the photograph of the town seen from the guardhouse. scripts/castle_land.py reads this line. */
const PEAKS=[[-107,-734,[[0,2693],[22,2684],[49,2645],[77,2605],[100,2565],[122,2532],[155,2455],[190,2375],[230,2280]]],[-186,-258,[[0,2479],[14,2470],[24,2455],[36,2435],[50,2405],[70,2360],[95,2300]]]]
/* The Urubamba, from OpenStreetMap. */
const RIVER=[[[1203,1859],[1206,1774],[1226,1708],[1387,1660],[1511,1565],[1652,1541],[1717,1507],[1884,1394],[1950,1322]],[[1950,-940],[1890,-962],[1830,-955],[1695,-829],[1584,-781],[1495,-724],[1436,-646],[1398,-424],[1347,-343],[1311,-247],[1159,-92],[1078,-56],[1028,-65],[909,-174],[843,-205],[639,-356],[547,-407],[415,-454],[385,-488],[371,-533],[382,-679],[415,-762],[610,-931],[787,-1029],[856,-1115],[863,-1183],[788,-1455],[745,-1478],[622,-1471],[555,-1493],[381,-1640],[293,-1680],[185,-1794],[81,-1833],[3,-1854],[-324,-1891],[-387,-1889],[-452,-1864],[-656,-1697],[-834,-1513],[-1137,-1391],[-1176,-1338],[-1227,-1168],[-1188,-885],[-1063,-714],[-1045,-552],[-934,-467],[-808,-298],[-747,-153],[-707,54],[-603,194],[-592,374],[-791,553],[-891,720],[-879,814],[-806,1047],[-808,1113],[-871,1198],[-924,1235],[-979,1240],[-1302,1175],[-1492,1188],[-1650,1120]]]
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
/** The land: the slope of the plan, joined to the wide one; under the terraces it lies deeper, for they are drawn as bodies. */
export function land(x,z,natural){
  const d=inside(x,z),e=Math.min(x+160,280-x,z+260,460-z);if(e<=0)return natural
  const y=slope(x,z),w=soft(e,0,50);return y*w+natural*(1-w)-soft(d,0,5)*5
}
/* Houses with a roof of straw today, and those of the fine masonry of the royal quarter and the temples. */
const ROOFED=new Set([310,319,320,314,12]),fine=h=>h.x>-1&&h.x<30&&h.z>34&&h.z<74||h.x>22&&h.x<40&&h.z>84&&h.z<98||h.id===170

export function build(k,ground){
  const plan=terraces(),g=(x,z)=>plan.height(x,z)??ground(x,z),{wall,line,crag}=ruins(k,g),{tree,person}=props(k,g),STONE='#a5a094',PALE='#b7b3a7',ROCKY='#96928a',STRAW='#97845a'
  const during=(span,draw)=>k.using({span,loose:true},draw),story=(name,text,draw)=>k.using({item:{name,text},loose:true},draw),paint=(ink,kind,draw)=>k.using({ink,kind,loose:true},draw)

  /* ---- Terraces ---- */
  const flat=q=>{const [a,b,c]=q,ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l]}
  const GREEN=['#5a6f36','#657939','#546834','#707c42'],EARTH=['#958f76','#8b8a69','#9b957d','#7f8560']
  const across=p=>{const [a,b,c]=p,long=Math.max(...p.map((q,i)=>Math.hypot(q[0]-p[(i+1)%3][0],q[2]-p[(i+1)%3][2])));return Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/long}
  k.using({loose:true},()=>{
    for(let [a,b,c] of plan.tris){
      let n=flat([a,b,c]);if(n[1]<0){[b,c]=[c,b];n=n.map(v=>-v)}
      const p=[a,b,c],wide=across(p)
      const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3,lawn=!town(x,z)
      // A wall leans back a little; what is broader is a bank of earth, or bare rock at the foot of the town.
      if(n[1]<.62&&(wide<.6||!lawn)){
        const l=Math.hypot(n[0],n[2]),ux=n[2]/l,uz=-n[0]/l,natural=wide>1.3
        k.using({ink:natural?ROCKY:STONE,kind:natural?ROCK:FIELD},()=>k.tri(a,b,c,p.map(q=>[q[0]*ux+q[2]*uz,q[1]/l])))
      }else{
        const own=q=>(lawn?GREEN:EARTH)[Math.floor((chance(q[0],q[2])+1)*2)]
        k.using({kind:lawn?LEAVES:PLAIN},()=>k.tri(a,b,c,p.map(q=>[q[0],q[2]+(n[1]<.62?q[1]:0),own(q)])))
      }
    }
  })

  /* ---- Houses ---- */
  /* thatch: a steep roof of straw over a body l by w; eaves, rise in metres. */
  const thatch=(f,l,w,eaves,rise,ink=STRAW)=>paint(ink,THATCH,()=>{
    const o=.55,a=l/2+.45,b=w/2+o,e=eaves-rise*o/(w/2),t=.32,top=eaves+rise+.1,s=Math.hypot(b,top-e),c=(u,v,h)=>{const [x,z]=at(f,u,v);return [x,h,z]}
    for(const i of [-1,1]){
      const p=[c(-i*a,i*b,e),c(i*a,i*b,e),c(i*a,0,top),c(-i*a,0,top)],n=p.map(([x,y,z])=>[x,y-t,z])
      k.quad(...p,[[0,0],[2*a,0],[2*a,s],[0,s]]);k.quad(n[0],n[1],p[1],p[0],[[0,-.3],[2*a,-.3],[2*a,0],[0,0]]);k.quad(n[1],n[2],p[2],p[1],[[0,0],[0,s],[.3,s],[.3,0]]);k.quad(n[3],n[0],p[0],p[3],[[0,s],[0,0],[.3,0],[.3,s]]);k.quad(n[3],n[2],n[1],n[0])
    }
  })
  const T=.75
  /* h: a house of the plan. whole: also today with its roof. sides: doors [side, place, width] or none for one or more on the lower long side. */
  function house({id,x,z,turn,l,w,y,doors},{stone=fine({id,x,z})?ASHLAR:FIELD,whole=ROOFED.has(id),high=w>4.5?2.7:2.35,niches=l>3.4,ink=stone===ASHLAR?PALE:STONE}={}){
    const f=frame(x,z,turn),L=l+2*T,W=w+2*T,ring=(a,b)=>[[-a,-b],[0,-b],[a,-b],[a,0],[a,b],[0,b],[-a,b],[-a,0]].filter(([u])=>u).map(p=>at(f,...p)),outer=ring(L/2,W/2),inner=ring(l/2,w/2),rise=(w/2+T)*1.12,E=y+high,local=(px,pz)=>{const u=px-f.x,v=pz-f.z;return [u*f.ux+v*f.uz,-u*f.uz+v*f.ux]}
    const gable=(px,pz)=>{const [a,b]=local(px,pz);return Math.abs(a)>l/2-.04?E+rise*Math.max(0,1-Math.abs(b)/(W/2)):E}
    if(!doors.length){
      const low=[2,3].map(s=>g(...at(f,0,(s===2?-1:1)*(W/2+1)))),side=Math.abs(low[0]-y)<Math.abs(low[1]-y)?2:3,n=l>13?3:l>7.5?2:1
      doors=Array.from({length:n},(_,i)=>[side,(i-(n-1)/2)*l/n,.95])
    }
    const holes=[],spot=(s,o,out)=>at(f,...s<2?[(s?1:-1)*(l/2+out),o]:[o,(s===2?-1:1)*(w/2+out)])
    for(const [s,o,d] of doors)holes.push([...spot(s,o,T),y+.03,d,Math.min(1.95,high-.25),'inca'])
    if(niches)for(const s of [0,1,2,3]){
      const long=s<2?w:l,n=Math.floor((long-.8)/1.55)
      for(let i=0;i<n;i++){const o=(i-(n-1)/2)*1.55;if(!doors.some(d=>d[0]===s&&Math.abs(d[1]-o)<d[2]/2+.5))holes.push([...spot(s,o,0),y+1.15,.5,.68,'inca','stone',.32])}
    }
    const windows=w>3?[[...spot(0,0,T),E+.15,.6,.75,'inca'],[...spot(1,0,T),E+.15,.6,.75,'inca']]:[]
    const body=(top,rag)=>k.using({ink,kind:stone},()=>wall(outer,top,{inner:[inner],rag,step:rag?1.7:3,windows:[...holes,...windows],sink:1.4}))
    if(whole)body(gable,0);else{
      during(A,()=>body(gable,0))
      const lost=[chance(x,z),chance(z,x)].map(v=>v>.1)
      during(RUIN,()=>body((px,pz)=>{const [a]=local(px,pz),t=gable(px,pz);return t>E+.05&&lost[a>0?1:0]?E+(t-E)*.25:Math.min(t,E+rise*.93)-.25},.45))
    }
    for(const span of whole?[A,C]:[A])during(span,()=>thatch(f,L,W,E,rise,whole&&span===C?'#94815a':STRAW))
  }
  const quarters=[
    [h=>h.id===170,['House of the Priest','Haus des Priesters'],['A large house on the south side of the Sacred Plaza, with two doors. Its name is a guess of the first archaeologists.','Ein großes Haus an der Südseite des Heiligen Platzes mit zwei Türen. Sein Name ist eine Vermutung der ersten Archäologen.']],
    [h=>h.x>150,['Storehouses','Speicher'],['Long houses above the lower terraces, for harvest and tools. Some carry roofs of straw again today.','Lange Häuser über den unteren Terrassen für Ernte und Geräte. Einige tragen heute wieder Dächer aus Stroh.']],
    [h=>h.x>-1&&h.x<30&&h.z>34&&h.z<74,['Royal quarter','Königliches Viertel'],['The finest dwelling in the town, with its own court and the first fountain at its door. The Inca emperor Pachacuti probably stayed here.','Die feinste Wohnung der Stadt, mit eigenem Hof und dem ersten Brunnen vor der Tür. Wahrscheinlich wohnte hier der Inka Pachacútec.']],
    [h=>h.z>76&&h.x<48,['Houses by the main gate','Häuser am Haupttor'],['Rows of houses climb from the temples to the main gate. Doors, windows and niches are narrower above, and the gables once carried steep roofs of straw.','Hausreihen steigen von den Tempeln zum Haupttor an. Türen, Fenster und Nischen sind oben schmaler, und die Giebel trugen einst steile Dächer aus Stroh.']],
    [h=>h.z>20&&h.x>45,['Quarter of the Mortars','Viertel der Mörser'],['A dense quarter below the plaza. Two round basins in the floor of one house gave it its name. They may have been mirrors of water for watching the sky.','Ein dichtes Viertel unterhalb des Platzes. Zwei runde Becken im Boden eines Hauses gaben ihm den Namen. Vielleicht waren es Wasserspiegel zur Beobachtung des Himmels.']],
    [h=>h.z<-108||h.id<5,['Northern houses','Nördliche Häuser'],['Halls and huts by the way to the Sacred Rock and Huayna Picchu.','Hallen und Hütten am Weg zum Heiligen Felsen und zum Huayna Picchu.']],
    [()=>true,['Eastern town','Oststadt'],['Three groups of large halls around courts look onto the plaza, with smaller houses and workshops on the slope behind them. Outlines and most doors follow the plan, heights are estimated.','Drei Gruppen großer Hallen um Höfe blicken auf den Platz, dahinter am Hang liegen kleinere Häuser und Werkstätten. Umrisse und die meisten Türen folgen dem Plan, die Höhen sind geschätzt.']]
  ],left=new Set(HOUSES.filter(h=>![3,4,234].includes(h.id)))
  for(const [mine,name,text] of quarters)story(name,text,()=>{for(const h of [...left])if(mine(h)){left.delete(h);house(h)}})
  // Walls of courts and lanes.
  k.using({ink:STONE,kind:FIELD,loose:true},()=>{for(const w of WALLS)for(let i=1;i<w.length;i++){const [a,b]=[w[i-1],w[i]];const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.9)continue
    // The top follows the higher ground beside the wall, level or sloping, never in jumps.
    const beside=[.2,.5,.8].map(t=>{const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,u=-(b[1]-a[1])/l*.9,v=(b[0]-a[0])/l*.9;return Math.max(g(x+u,z+v),g(x-u,z-v))}),tilt=Math.max(-.35,Math.min(.35,(beside[2]-beside[0])/(l*.6))),h=beside[1]+1.15+.35*chance(Math.round(a[0]/9),Math.round(a[1]/9))
    line(a,b,.75,(x,z)=>h+tilt*(((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/l-l/2),{rag:.22,step:3,sink:1})}})

  /* ---- Stairs, fountains, moat, gate ---- */
  /* Steps from one place down or up to another, every fourth of a metre. */
  const stairs=(a,b,w,ya=g(...a),yb=g(...b))=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(2,Math.round(Math.abs(yb-ya)/.27)),turn=Math.atan2(b[0]-a[0],a[1]-b[1])*57.2958;paint('#b9b1a2',PAVING,()=>{for(let i=0;i<n;i++){const t=(i+.5)/n,f=frame(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,turn),y=ya+(yb-ya)*t+.18;k.box(f,l/n+.03,w,y-1.5,y)}})}
  const climb=(points,w)=>{for(let i=1;i<points.length;i++)stairs(points[i-1],points[i],w)}
  story(['Dry moat and long stairway','Trockengraben und große Treppe'],['A ditch divides the fields from the town and drains the whole hill. Beside it a stairway drops some 40 metres from the main gate to the plaza terraces.','Ein Graben trennt die Felder von der Stadt und entwässert den ganzen Hang. Daneben führt eine Treppe vom Haupttor rund 40 Meter hinab zu den Terrassen am Platz.'],()=>climb([[1,160.5],[17,146],[33,132],[50,117]],2.2))
  story(['Stairway of the Fountains','Treppe der Brunnen'],['A canal 749 metres long brought spring water into the town. It fell through 16 fountains, one below the other, first past the royal quarter and the Temple of the Sun. Their basins are simplified here.','Ein 749 Meter langer Kanal brachte Quellwasser in die Stadt. Es fiel durch 16 Brunnen untereinander, zuerst am königlichen Viertel und am Sonnentempel vorbei. Ihre Becken sind hier vereinfacht.'],()=>{
    climb([[9.5,80.8],[23,76.3],[36,72.4]],1.7)
    for(let i=0;i<8;i++){const x=11.5+i*3.3,z=77.9-i*.98,y=g(x,z),f=frame(x,z,73);k.using({ink:PALE,kind:ASHLAR},()=>{k.box(frame(...at(f,-.75,0),73),.35,1.7,y-1,y+1.5);for(const s of [-1,1])k.box(frame(...at(f,.1,s*.72),73),1.5,.25,y-1,y+1)});paint('#5f7f86',WATER,()=>{const q=rect(frame(...at(f,.1,0),73),1.4,1.2);k.polygon([...q].reverse().map(([a,b])=>[a,y+.3,b]))});paint('#cfe0e4',PLAIN,()=>k.beam([...at(f,-.5,0),0].slice(0,1).concat(y+1.45,at(f,-.5,0)[1]),[at(f,-.35,0)[0],y+.3,at(f,-.35,0)[1]],.05))}
  })
  climb([[4,251],[-2,276],[-7,299]],3);climb([[53,206],[37,214]],2.6);climb([[43.5,213],[50.5,229.5]],2);climb([[137,360.5],[123.5,374.5]],3);climb([[191.5,174],[171,188.5]],2.6)
  story(['Main gate','Haupttor'],['The Inca road enters the town here. Inside, a stone ring above the lintel and two pegs in the walls held the door.','Hier betritt die Inkastraße die Stadt. Innen hielten ein Steinring über dem Sturz und zwei Zapfen in den Wänden die Tür.'],()=>{
    const f=frame(-4,164.5,2),y=g(-4,163);k.using({ink:PALE,kind:ASHLAR},()=>wall(rect(f,1.1,7),y+3.3,{rag:.12,windows:[[...at(f,.55,0),y+.02,1.35,2.35,'inca']]}))
  })

  /* ---- Temples ---- */
  const poly=(points,w,top,o)=>{for(let i=1;i<points.length;i++)line(points[i-1],points[i],w,top,{rag:.12,step:2.5,...o})}
  story(['Temple of the Sun','Sonnentempel'],['A curved wall of the finest masonry grows out of a natural rock. Around the June solstice the rising sun shines through one of its windows along a cut edge of the rock inside. The cave below was lined with stone and may have held royal mummies.','Eine geschwungene Mauer aus feinstem Steinwerk wächst aus dem gewachsenen Fels. Um die Junisonnenwende scheint die aufgehende Sonne durch eines ihrer Fenster entlang einer behauenen Kante des Felsens darin. Die Höhle darunter war mit Stein ausgekleidet und barg vielleicht königliche Mumien.'],()=>{
    const y=g(26,91)+.2,c=[25,91.3],a=arc(...c,4.3,8,168,12),b=arc(...c,3.45,8,168,12),W=[[23.6,87.2],[25,95.6]]
    k.using({ink:'#a29a8b',kind:ROCK},()=>{crag(26.6,91.4,4.9,4.4,170,y-7,y+.15,{lean:.08,tip:.9,n:12});crag(25.3,91.3,1.9,1.3,165,y,y+.75,{lean:.3,tip:.6,n:8})})
    k.using({ink:'#bdb8ab',kind:ASHLAR},()=>{
      const ring=[...a,W[1],[W[1][0]-.85,W[1][1]-.1],[W[0][0]-.85,W[0][1]],W[0],a[0]],hole=[...b,[24.9,94.6],[23.9,88]]
      wall(ring.slice(0,-1),y+3.5,{inner:[hole],rag:.1,step:2,sink:.5,windows:[[29.2,89.8,y+1.35,.62,.85,'inca'],[28.2,94.4,y+1.35,.62,.85,'inca'],...[60,95,125].map(t=>{const [p]=arc(...c,3.45,t,t+1,1);return [...p,y+1.3,.42,.55,'inca','stone',.3]})]})
    })
    // The hut with a roof of straw beside it, a hall open to the fountains.
    const h=frame(23,82.2,73),e=g(23,82.2);k.using({ink:PALE,kind:ASHLAR},()=>{for(const s of [-1,1])wall(rect(frame(...at(h,s*2.4,0),73),.7,3.8),(x,z)=>{const v=Math.abs(-(x-h.x)*h.uz+(z-h.z)*h.ux);return e+2.3+Math.max(0,1.9-v)*1.1},{rag:0,step:1});wall(rect(frame(...at(h,0,1.6),73),4.2,.7),e+2.3,{rag:0})})
    for(const s of [A,C])during(s,()=>thatch(h,5.5,3.8,e+2.3,2.1))
    during(A,()=>thatch(frame(26.2,91.4,168),8.7,6.2,y+3.7,2.6))
  })
  story(['Temple of the Three Windows','Tempel der Drei Fenster'],['Three great windows look east over the plaza to the sunrise; two more were walled up into niches. The west side was open, its roof beam rested on the standing stone. The windows recall the myth of the first Inca, who came out of a cave with three openings.','Drei große Fenster blicken nach Osten über den Platz zum Sonnenaufgang, zwei weitere wurden zu Nischen vermauert. Die Westseite war offen, ihr Dachbalken lag auf dem stehenden Stein. Die Fenster erinnern an die Sage von den ersten Inka, die aus einer Höhle mit drei Öffnungen kamen.'],()=>{
    const a=[-36.4,18.4],b=[-29.8,28.8],y=g(-36,25)+.05,on=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],out=([x,z])=>[x+.6,z-.4]
    k.using({ink:PALE,kind:ASHLAR},()=>{poly([a,b],1,y+3.4,{windows:[...[.3,.5,.7].map(t=>[...out(on(t)),y+.95,1.05,1.5,'inca']),...[.12,.88].map(t=>{const [x,z]=on(t);return [x-.5,z+.4,y+.95,1,1.45,'inca','stone',.4]})]});poly([a,[-40,20.6]],1,(x,z)=>y+3.4+1.6*Math.max(0,1-Math.abs(Math.hypot(x+38.2,z-19.5))/2));poly([b,[-33.7,30.9]],1,(x,z)=>y+3.4+1.6*Math.max(0,1-Math.abs(Math.hypot(x+31.7,z-29.9))/2));k.box(frame(-36.9,25.6,148),.75,.7,y-.5,y+2.4)})
    during(A,()=>thatch(frame(-35,24.8,147.6),14,6,y+3.3,3.4))
  })
  story(['Main Temple','Haupttempel'],['Three walls of huge fitted blocks around a stone altar, open to the south. The back wall has sunk at one corner, because the ground beneath gave way. The small room behind it, the Sacristy, holds a famous stone with 32 corners.','Drei Mauern aus gewaltigen, eingepassten Blöcken um einen steinernen Altar, nach Süden offen. Die Rückwand ist an einer Ecke eingesunken, weil der Boden nachgab. Im kleinen Raum dahinter, der Sakristei, sitzt ein berühmter Stein mit 32 Ecken.'],()=>{
    const y=g(-48,22)+.05,n=[-53.1,20.2],e=[-46.2,16.6],niche=(p,q,t,s)=>{const x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t;return [x+s[0],z+s[1],y+2.2,.55,.75,'inca','stone',.4]}
    k.using({ink:PALE,kind:ASHLAR},()=>{poly([n,e],1.3,(x,z)=>y+3.9-(x>-48.5?.45:0),{windows:[.14,.26,.38,.5,.62,.74,.86].map(t=>niche(n,e,t,[.3,.6]))});poly([n,[-50.4,26.4]],1.2,(x,z)=>y+3.9-soft(z,22,27)*.9,{windows:[.35,.55,.75].map(t=>niche(n,[-50.4,26.4],t,[.6,-.25]))});poly([e,[-42.6,22.7]],1.2,(x,z)=>y+3.6-soft(z,19,23)*.8,{windows:[.35,.55,.75].map(t=>niche(e,[-42.6,22.7],t,[-.55,.3]))})
      k.box(frame(-48.9,19.7,62.4),4.3,1,y-.4,y+1.35);k.box(frame(-50.6,20.6,62.4),1.1,.9,y-.4,y+.75)
      poly([[-55.2,17.6],[-53.4,20.4]],.8,y+2.8);poly([[-55.6,13.6],[-52.2,18.4]],.8,y+3)})
    during(A,()=>thatch(frame(-46.9,21.2,62.4),9.4,7.4,y+3.9,3.8))
  })
  story(['Intihuatana','Intihuatana'],['A pillar carved from the living rock on the highest place of the town. It marked the course of the sun: at noon at the equinoxes it stands almost without a shadow. The name, the place where the sun is tied, is modern. A corner broke off in 2000 while a commercial was filmed.','Ein Pfeiler, aus dem gewachsenen Fels gehauen, am höchsten Platz der Stadt. Er zeigte den Lauf der Sonne: Mittags zur Tagundnachtgleiche steht er fast ohne Schatten. Der Name, Ort, an dem die Sonne angebunden wird, ist modern. Im Jahr 2000 brach bei Werbeaufnahmen eine Ecke ab.'],()=>{
    const y=g(-71.5,-22),f=frame(-71.5,-22,20);k.using({ink:'#b8b0a2',kind:ROCK},()=>{crag(-71.5,-22,2.1,1.7,20,y-.5,y+.55,{lean:.12,tip:.85,n:9});k.box(frame(...at(f,.1,.1),24),2.3,1.7,y+.3,y+.85);k.box(frame(...at(f,-.5,.1),24),1.1,1.5,y+.8,y+1.05);k.solid(rect(frame(...at(f,.25,0),24),.42,.4),y+.8,y+1.9,{out:.09})})
    k.using({ink:PALE,kind:ASHLAR},()=>poly([[-63.8,-10.6],[-68.9,-15],[-66.6,-16.9]],.8,g(-66,-13)+2.4,{windows:[[-66.5,-13.2,g(-66,-13)+1,.6,.8,'inca']]}))
  })
  story(['Sacred Rock','Heiliger Fels'],['A slab of granite, seven metres long, whose outline repeats the mountains behind it. Two halls, open to the court before it, stand at its sides.','Eine sieben Meter lange Granitplatte, deren Umriss die Berge dahinter wiederholt. Zu ihren Seiten stehen zwei Hallen, die sich zum Hof öffnen.'],()=>{
    const y=g(-86,-184),q=frame(-84.8,-187,139),top=[[-3.7,.5],[-2.6,1.9],[-1.2,2.6],[0,3.1],[.9,2.7],[2,2.9],[3.1,1.6],[3.7,.4]];k.using({ink:'#aaa294',kind:ROCK},()=>{for(let i=1;i<top.length;i++){const [a,b]=[top[i-1],top[i]],c=(u,v,h)=>{const [x,z]=at(q,u,v);return [x,y+h,z]},t=.55;k.quad(c(a[0],t,-.6),c(b[0],t,-.6),c(b[0],t*.5,b[1]),c(a[0],t*.5,a[1]));k.quad(c(b[0],-t,-.6),c(a[0],-t,-.6),c(a[0],-t*.5,a[1]),c(b[0],-t*.5,b[1]));k.quad(c(a[0],t*.5,a[1]),c(b[0],t*.5,b[1]),c(b[0],-t*.5,b[1]),c(a[0],-t*.5,a[1]))}k.box(frame(-84.8,-187,139),8.2,2.4,y-1,y+.3)})
    // The two halls: three walls, a beam and a roof of straw.
    for(const [x,z,turn,s] of [[-93.6,-185.6,38,1],[-83.8,-178.4,38,-1]]){const f=frame(x,z,turn),l=8,w=4,e=g(x,z);k.using({ink:STONE,kind:FIELD},()=>{for(const i of [-1,1])wall(rect(frame(...at(f,i*l/2,0),turn),.7,w),(a,b)=>e+2.2+Math.max(0,w/2-Math.abs(-(a-f.x)*f.uz+(b-f.z)*f.ux))*1.1,{rag:0,step:1});wall(rect(frame(...at(f,0,-s*(w/2-.35)),turn),l-.7,.7),e+2.2,{rag:0})});for(const sp of [A,C])during(sp,()=>{thatch(f,l+.7,w,e+2.2,2.2);paint('#6d5a40',WOOD,()=>k.beam([at(f,-l/2,s*(w/2-.2))[0],e+2.1,at(f,-l/2,s*(w/2-.2))[1]],[at(f,l/2,s*(w/2-.2))[0],e+2.1,at(f,l/2,s*(w/2-.2))[1]],.2))})}
  })
  story(['Temple of the Condor','Tempel des Kondors'],['Two leaning rocks rise like wings behind a carved head on the ground. Rooms and caves lie below. The wings are simplified here.','Zwei schräge Felsen erheben sich wie Schwingen hinter einem gemeißelten Kopf am Boden. Darunter liegen Räume und Höhlen. Die Schwingen sind hier vereinfacht.'],()=>{
    const y=g(55,80.5);k.using({ink:'#9c9485',kind:ROCK},()=>{crag(52.4,78.6,3.6,1.5,75,y-2,y+4.6,{lean:.5,tip:.3,shift:[-1.2,-.4]});crag(57.4,76.8,3.2,1.4,50,y-2,y+4,{lean:.5,tip:.3,shift:[1.2,-.5]})});paint('#c9c1b2',PLAIN,()=>{k.cone(55.4,80.8,.9,.8,y,y+.25,10);k.beam([55.4,y+.2,81.2],[55.6,y+.25,82.6],.4)})
  })
  story(['Guardhouse','Wächterhaus'],['From this hut the whole town and the road lie in view. It is the place of the famous photograph. Its roof of straw is modern.','Von dieser Hütte überblickt man die ganze Stadt und die Straße. Hier entsteht das berühmte Foto. Ihr Strohdach ist modern.'],()=>house({id:999,x:47,z:231,turn:130,l:6.4,w:3,y:g(47,231),doors:[[2,-1.8,1],[2,1.8,1]]},{whole:true}))
  story(['Funerary rock','Grabfelsen'],['A boulder with carved steps on the terrace above the town. Burials were found nearby, so the dead may have been laid out here. That is a guess.','Ein Felsblock mit gehauenen Stufen auf der Terrasse über der Stadt. In der Nähe fand man Gräber, vielleicht wurden hier die Toten aufgebahrt. Das ist eine Vermutung.'],()=>{const y=g(46,248),f=frame(46,248,60);k.using({ink:'#aba395',kind:ROCK},()=>{crag(46,248,2.2,1.1,60,y-.6,y+1.25,{lean:.12,tip:.88,n:9});for(let i=0;i<3;i++)k.box(frame(...at(f,-2.3-i*.3,.1),60),.35,1,y-.3,y+.95-i*.3)})})
  story(['Hall with ten doors','Halle mit zehn Türen'],['The longest building of Machu Picchu, on the road to the Inca bridge. Travellers and herds of llamas may have rested here.','Das längste Gebäude von Machu Picchu, an der Straße zur Inkabrücke. Vielleicht rasteten hier Reisende und Herden von Lamas.'],()=>house({id:998,x:17.5,z:298,turn:121.5,l:48,w:5.6,y:g(17.5,298),doors:Array.from({length:10},(_,i)=>[2,(i-4.5)*4.8,1.6])},{niches:false,high:3}))
  // The quarry.
  story(['Quarry','Steinbruch'],['Granite boulders of a rock slide inside the town. The builders worked them on the spot. Places and sizes here follow the plan, shapes are free.','Granitblöcke eines Bergsturzes mitten in der Stadt. Die Baumeister bearbeiteten sie an Ort und Stelle. Lage und Größe folgen hier dem Plan, die Formen sind frei.'],()=>k.using({ink:'#a69e90',kind:ROCK},()=>{
    for(const [x,z,r] of [[-46,72,3],[-40,75,4.4],[-28,73,2.4],[-22,77,2.8],[-34,82,2.4],[-17,83,2.4],[-44,82,3],[-28,86,2.2],[-34,92,4.6],[-44,93,2.6],[-19,92,2.4],[-50,96,2.4],[-25,96,2],[-40,99,1.6],[-52,103,2.6],[-44,104,1.8],[-17,101,1.8],[-24,102,1.8],[-43,112,2.6],[-33,112,5.4],[-22,109,2.6],[-39,121,2.8],[-27,121,2.4],[-33,123,1.8],[-28,63,2.2],[-51,-135,3],[-47,-128,3.4],[-68,-135,2.4],[-60,-126,2.6]]){const y=g(x,z);crag(x,z,r*(.95+.2*chance(x,z)),r*.72,chance(z,x)*90,y-1.2,y+r*(.62+.2*chance(x,z,3)),{lean:.35,tip:.4,n:9})}
  }))

  // The river, in steps down its valley.
  story(['Urubamba','Urubamba'],['The river, sacred to the Inca as the Willkamayu, loops around the mountain some 450 metres below the town.','Der Fluss, den Inka als Willkamayu heilig, windet sich rund 450 Meter unter der Stadt um den Berg.'],()=>paint('#7d8f86',PLAIN,()=>{
    for(const line of RIVER){
      const rows=[];for(let i=1;i<line.length;i++){const [a,b]=[line[i-1],line[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/40);for(let j=i>1?1:0;j<=n;j++){const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n,u=-(b[1]-a[1])/l*13,v=(b[0]-a[0])/l*13;rows.push([x,z,u,v,Math.max(ground(x,z),ground(x+u,z+v),ground(x-u,z-v))+1])}}
      for(let i=1;i<rows.length;i++){const [a,b]=[rows[i-1],rows[i]],c=(r,s)=>[r[0]+r[2]*s,r[4],r[1]+r[3]*s];k.quad(c(a,-1),c(a,1),c(b,1),c(b,-1))}
    }
  }))

  /* ---- People, animals, plants ---- */
  const llama=(x,z,turn,ink=['#e9e0cd','#8a6a4a','#d2bd99','#5b4635'][Math.floor((chance(x,z)+1)*2)])=>{const f=frame(x,z,turn),y=g(x,z),p=(a,b,h)=>{const [u,v]=at(f,a,b);return [u,y+h,v]};paint(ink,CLOTH,()=>{k.beam(p(-.55,0,.95),p(.5,0,1),.46,.5);k.beam(p(.42,0,1.05),p(.72,0,1.72),.2,.24);k.beam(p(.68,0,1.72),p(1.02,0,1.66),.17,.18);for(const [a,b] of [[-.45,.14],[-.45,-.14],[.4,.14],[.4,-.14]])k.beam(p(a,b,0),p(a,b,.85),.11,.12);for(const s of [-.06,.06])k.beam(p(.72,s,1.76),p(.7,s,1.95),.05)})}
  const herd=n=>{for(let i=0;i<n;i++)llama(-34+chance(i,1)*17,-42+chance(i,2)*48-chance(i,1)*20,chance(i,3)*180)}
  const on=(n,seed,draw)=>{for(let i=0,m=0;m<n&&i<n*40;i++){const x=60+chance(i,seed)*165,z=110+chance(i,seed+1)*305;if(inside(x,z)>4&&draw(x,z,i)!==false)m++}}
  during(A,()=>{
    herd(16);for(let i=0;i<46;i++){const x=-20+chance(i,11)*60,z=-20+chance(i,12)*135;if(inside(x,z)>5&&!HOUSES.some(h=>Math.hypot(h.x-x,h.z-z)<h.l/2+1.5))person(x,z,chance(i,13)*180,{coat:['#a33b2c','#d8c79a','#7a4a2a','#3f5a6b','#c98a3a'][i%5],cloak:i%3?'#8d3a2e':undefined})}
    // Maize and potatoes stand in rows on the terraces of the fields.
    for(let j=0;j<900;j++){
      const x=20+(chance(j,21)+1)*95,z=95+(chance(j,22)+1)*55;if(inside(x,z)<4||town(x,z))continue
      const f=frame(x,z,112),q=[-2.4,2.4].map(a=>at(f,a,0)),ys=q.map(p=>g(...p));if(Math.abs(ys[0]-ys[1])>.6||Math.abs(ys[0]-g(x,z))>.4)continue
      paint(['#8a9a3e','#9aa548','#7b9040','#b0a552'][j%4],LEAVES,()=>{const h=1.5+.3*chance(j,3),c=(p,y,s)=>[p[0]+f.uz*s*-.3,y,p[1]+f.ux*s*.3];for(const s of [-1,1]){const a=[c(q[0],ys[0],s),c(q[1],ys[1],s),c(q[1],ys[1]+h,s*.4),c(q[0],ys[0]+h,s*.4)];s>0?k.quad(...a):k.quad(a[1],a[0],a[3],a[2])}k.quad(c(q[0],ys[0]+h,.4),c(q[1],ys[1]+h,.4),c(q[1],ys[1]+h,-.4),c(q[0],ys[0]+h,-.4))})
    }
  })
  during(B,()=>{
    // Bushes and trees over the ruins; the farmers of 1911 had cleared some terraces for themselves.
    for(let i=0;i<1500;i++){const x=54+chance(i,31)*170,z=105+chance(i,32)*305;if(inside(x,z)<2||x>62&&x<130&&z>82&&z<135)continue;const big=chance(i,33)>.55;tree(x,z,{h:big?5+chance(i,34)*2.5:2.6+chance(i,34),kind:big?'round':'bush',ink:['#4f6a34','#5b7639','#46602f','#667f42'][i%4]})}
    for(let i=0;i<420;i++){const x=chance(i,41)*95,z=-20+chance(i,42)*165;if(inside(x,z)<2)continue;tree(x,z,{h:2.2+chance(i,43)*.9,kind:'bush',ink:['#5b7639','#6c8544','#4f6a34'][i%3]})}
    story(['Farmers and explorers, 1911','Bauern und Forscher, 1911'],['The families Richarte and Álvarez lived here and grew maize on the old terraces. On 24 July 1911 one of their boys led Hiram Bingham of Yale through the ruins. Agustín Lizárraga of Cusco had left his name on a wall in 1902. The hut is invented.','Die Familien Richarte und Álvarez lebten hier und bauten auf den alten Terrassen Mais an. Am 24. Juli 1911 führte einer ihrer Jungen Hiram Bingham aus Yale durch die Ruinen. Agustín Lizárraga aus Cusco hatte 1902 seinen Namen an einer Wand hinterlassen. Die Hütte ist erfunden.'],()=>{
      const f=frame(92,108,112),y=g(92,108);paint('#8a7553',WOOD,()=>k.box(f,4,2.6,y-.6,y+1.7));thatch(f,4,2.6,y+1.7,1.5,'#8b7a55');for(const [x,z,coat] of [[88,107,'#7a4a2a'],[86.5,108,'#c9b48a'],[-30,18,'#b9a67c'],[-31.5,19,'#7d5a3c'],[-29,20,'#a33b2c']])person(x,z,chance(x,z)*180,{coat})
    })
  })
  during(C,()=>{
    herd(9);const walk=[[47,238],[44,222],[36,214],[52,200],[8,158],[-4,150],[-46,30],[-40,29],[-43,27],[-60,-8],[-70,-18],[-72,-26],[-84,-181],[-88,-179],[20,78],[30,74],[10,20],[-18,-60],[-14,-118],[34,60],[60,70],[45,110]]
    walk.forEach(([x,z],i)=>{for(let j=0;j<3;j++){const a=x+chance(i,j)*3,b=z+chance(j,i+5)*3;if(plan.height(a,b)!==undefined)person(a,b,chance(i,j,2)*180,{coat:['#c8483a','#3f6f9e','#e8e4da','#e0a53a','#4d7a52','#5d5d66'][(i+j)%6]})}})
    // The single tree on the plaza, and trees on the slope below the huts.
    tree(37,38,{h:6,kind:'round'});for(let i=0;i<14;i++)tree(150+chance(i,51)*25,195+chance(i,52)*20,{h:6+chance(i,53)*2,kind:'round'})
  })
}
/* Where the ground between the houses is trodden earth, not grass. */
const TOWN=[[[-45,-112],[-28,-138],[40,-118],[60,-70],[62,-10],[78,34],[111,62],[62,112],[4,152],[-6,164],[-28,160],[-14,85],[2,42],[30,22],[24,12],[6,-18],[-12,-36],[-24,-85]],[[150,152],[203,152],[203,192],[150,192]],[[-58,14],[-30,16],[-24,44],[-44,52]]]
const town=(x,z)=>TOWN.some(r=>{let odd=false;r.forEach(([ax,az],i)=>{const [bx,bz]=r[(i+1)%r.length];if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)odd=!odd});return odd})&&!(x>17&&x<48&&z>18&&z<70-(x-30)*.2&&x>17+(z-24)*.32)

export const castle={
  id:'machupicchu',name:['Machu Picchu','Machu Picchu'],place:['Peru','Peru'],spot:[-72.5450,-13.1633],zero:2430,dem:'machupicchu',usual:LIVED,seed:47,reach:250,wide:9,lands:[],shade:[25,90,330],clear:(x,z)=>inside(x,z)>-5,
  soil:{uGrass:'#5f7d3c',uDry:'#7c8a4c',uSoil:'#7a6f50',uRock:'#8d877a',uTree:'#3f5a2c',uPath:'#a89c80',uWater:'#6d7a68'},sun:[112,44],jungle:true,air:['#7ba4d0','#dfe6e6'],haze:.00009,fields:0,farthest:2600,
  stages:[[LIVED,['The Inca estate, about 1500','Das Landgut der Inka, um 1500'],['Lived in: roofs of straw, maize on the terraces, llamas on the plaza. Walls, terraces and houses follow the plan and photographs. Roofs, crops, people and the missing tops of walls are reconstructed.','Bewohnt: Dächer aus Stroh, Mais auf den Terrassen, Lamas auf dem Platz. Mauern, Terrassen und Häuser folgen dem Plan und Fotos. Dächer, Felder, Menschen und die fehlenden Mauerkronen sind rekonstruiert.']],
    [FOUND,['Overgrown, 1911','Überwachsen, 1911'],['As Hiram Bingham saw it: ruins under trees and bushes, and two farming families on the terraces. The plants stand where chance put them, after the photographs of 1911 and 1912.','Wie Hiram Bingham es sah: Ruinen unter Bäumen und Büschen und zwei Bauernfamilien auf den Terrassen. Die Pflanzen stehen zufällig, nach den Fotos von 1911 und 1912.']],
    [NOW,['Machu Picchu today','Machu Picchu heute'],['Cleared and repaired. World Heritage since 1983. A few houses carry roofs of straw again.','Freigelegt und ausgebessert. Seit 1983 Welterbe. Einige Häuser tragen wieder Dächer aus Stroh.']]],
  home:[[-38,56,-60],164,4,330],cover:[[-38,56,-60],164,4,330],mini:{view:[[10,0,20],150,34,560],foot:-60,loose:true},
  sights:[
    [['The famous view','Der berühmte Blick'],[-30,47,-60],165,4,315],[['Temple of the Sun','Sonnentempel'],[27,5,90],80,24,38],[['Sacred Plaza','Heiliger Platz'],[-42,15,26],205,30,55],[['Intihuatana','Intihuatana'],[-71,29,-22],150,18,26],
    [['Royal quarter','Königliches Viertel'],[14,3,55],60,30,75],[['Main plaza','Hauptplatz'],[-14,2,-20],120,30,190],[['Eastern halls','Osthallen'],[4,11,-70],235,28,80],[['Sacred Rock','Heiliger Fels'],[-87,8,-184],205,18,38],
    [['Terraces of the fields','Terrassen der Felder'],[95,-10,120],70,26,170],[['Main gate and moat','Haupttor und Graben'],[2,32,158],140,26,60],[['Guardhouse','Wächterhaus'],[47,57,231],75,20,42],[['The whole mountain','Der ganze Berg'],[0,-40,40],100,16,1100],
    [['Farmers’ hut, 1911','Hütte der Bauern, 1911'],[90,-8,108],60,22,60,FOUND]
  ],
  cuts:[],
  story:[
    ['Machu Picchu lies on a saddle between two mountains, some 450 metres above a bend of the Urubamba. It was an estate of the Inca emperor Pachacuti and his family, not a lost capital: a place to stay in the dry season, to feast, to hunt and to honour the sun, the water and the peaks. Bones from its graves were dated in 2021 to about 1420 to 1530, so people lived here some decades earlier than the Spanish chronicles suggest. Perhaps 750 people filled it when the court was present.','Machu Picchu liegt auf einem Sattel zwischen zwei Bergen, rund 450 Meter über einer Schleife des Urubamba. Es war ein Landgut des Inka Pachacútec und seiner Familie, keine verlorene Hauptstadt: ein Ort für die Trockenzeit, für Feste, zur Jagd und zur Verehrung von Sonne, Wasser und Gipfeln. Knochen aus den Gräbern wurden 2021 auf etwa 1420 bis 1530 datiert. Hier lebten also Menschen einige Jahrzehnte früher, als die spanischen Chroniken vermuten lassen. War der Hof da, füllten es vielleicht 750 Menschen.'],
    ['The builders fitted granite without mortar and spent most of their work below the ground. Under the terraces lie layers of earth, sand and broken stone, and 129 outlets drain the hill, on which nearly two metres of rain fall each year. The town was left soon after the Spanish conquest. Local farmers always knew it. Agustín Lizárraga came in 1902, and Hiram Bingham made it famous after 1911. The things he took to Yale returned to Cusco from 2011 on.','Die Baumeister fügten Granit ohne Mörtel und steckten die meiste Arbeit in den Boden. Unter den Terrassen liegen Schichten aus Erde, Sand und Bruchstein, und 129 Auslässe entwässern den Hang, auf den im Jahr fast zwei Meter Regen fallen. Bald nach der spanischen Eroberung wurde die Stadt verlassen. Die Bauern der Gegend kannten sie immer. Agustín Lizárraga kam 1902, und Hiram Bingham machte sie nach 1911 berühmt. Was er nach Yale brachte, kehrte ab 2011 nach Cusco zurück.']
  ],
  themes:[],
  sources:[['K. R. Wright, The Masterful Water Engineers of Machu Picchu, Water 13 (2021), 3049, with site map, CC BY 4.0','https://www.mdpi.com/2073-4441/13/21/3049'],['R. L. Burger and others, New AMS dates for Machu Picchu, Antiquity 95 (2021)','https://www.cambridge.org/core/journals/antiquity/article/new-ams-dates-for-machu-picchu-results-and-implications/323804857B6EE4DD85B5B337F9E3C933'],['UNESCO World Heritage: Historic Sanctuary of Machu Picchu','https://whc.unesco.org/en/list/274/'],['Copernicus DEM GLO-30','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['Every terrace, wall and house was traced from the site map published by Kenneth R. Wright and laid over OpenStreetMap; within the town it fits to about a metre, on the slopes above to several metres. Heights come from space, good to a few metres on such slopes, and were corrected at about 100 places read in two photographs. Radar cuts off the tops of Huayna Picchu and Huchuy Picchu, so both were raised to their true height with slopes read from a photograph. The levels between them, the heights of walls and many doors are estimated. The temples are drawn after photographs, in simpler form. Where the map marks no door, one was set on the nearer side.','Jede Terrasse, jede Mauer und jedes Haus wurde vom Plan nachgezeichnet, den Kenneth R. Wright veröffentlicht hat, und über OpenStreetMap gelegt. In der Stadt passt er auf etwa einen Meter, an den Hängen darüber auf mehrere Meter. Die Höhen stammen aus dem All, an solchen Hängen auf wenige Meter genau, und wurden an rund 100 Stellen nach zwei Fotos berichtigt. Radar schneidet die Gipfel von Huayna Picchu und Huchuy Picchu ab, daher wurden beide auf ihre wahre Höhe gebracht, mit Hängen nach einem Foto. Die Stufen dazwischen, die Höhen der Mauern und viele Türen sind geschätzt. Die Tempel sind nach Fotos gezeichnet, in einfacherer Form. Wo der Plan keine Tür zeigt, wurde eine auf der näheren Seite gesetzt.'],
  land,build
}
