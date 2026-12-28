import {ASHLAR,frame,GLASS,IRON,PAVING,PLAIN,PLASTER,TILES,within} from './kit.js'
import {face} from './facade.js'
import {apart,moved} from './fort.js'
import {bastions,ccw,curved} from './bastions.js'
import {props} from './props.js'
import {southern} from './southern.js'
import {drawTown,townOf} from './town.js'
import around from './towns/morrohavana.js'

// El Morro of Havana. The plan is read from a satellite picture, the heights from photographs taken across the harbour, with the
// lighthouse as the measure. Level 0 is the sea.
const DECK=26.1,YARD=18.3,WAY=21.5
/** Outer edge of the upper walls, from the south-west corner along the harbour, the land front and the sea. */
const WEST=[[-36,29.5],[-38.5,40.5],[-7,53.5]],SOUTH=[[-7,53.5],[0,51],[20,45.5],[40,40]],HARBOUR=[[40,40],[72,38],[104,35]],EAST=[[104,35],[66,3],[63,-1],[57,2.5]],RECESS=[[57,2.5],[56.5,14],[48.5,19],[43,14],[47,9]]
const CURTAIN=[[47,9],[40,0],[31,-20],[22,-38],[27,-50]],EAR=[[27,-50],[33,-46],[40,-50],[39,-55]],AUSTRIA=[[39,-55],[33,-92]],NORTH=[[33,-92],[-9,-84],[-11,-82],[-10,-65.5]]
const INNER=[[-10,-65.5],[-3,-66],[2.5,-65],[3.5,-54],[-1,-50.5],[0,-43],[33,22],[-11,32.5],[-21,36.5],[-36,29.5]]
const UPPER=[WEST,SOUTH,HARBOUR,EAST,RECESS,CURTAIN,EAR,AUSTRIA,NORTH,INNER].flatMap(p=>p.slice(0,-1))
/** The lower batteries towards the sea, from north to south. */
const SEA=[[-9,-53.5],[-34,-45],[-39.5,-42],[-40,-27],[-42,-23],[-44,-26],[-57,-19],[-57.8,0],[-66.5,10],[-63,18],[-57,27],[-67,33],[-74,26],[-80.5,36],[-78,39.5],[-52,41.5],[-38.5,42]]
const LOWER=[...SEA,[-36,29.5],[-21,36.5],[-11,32.5],[33,22],[0,-43],[-1,-50.5]]
const BLOCK=[[0,-31.5],[-41,-11],[-36.5,-3],[-43.5,.5],[-40,6.5],[-48,10.5],[-41,25.5],[-27,17.5],[-20.5,31],[21,9]]
const MOAT=curved([[36,-104],[45,-106.5],[51,-101],[53,-91],[56.5,-52]]).concat([[59,-50],[60,-27],[77,-9]],curved([[110,21],[121,30.5],[125,37],[123,43],[117.6,49.6]]))
const COVER=[[60,-97],[61,-76],[63,-57],[66,-57],[67,-49],[79,-36],[80,-30],[80,-19],[87,-12],[85,-10],[132,32]]
const VELASCO=[[170,-141],[152,-173],[123,-166],[105,-151],[83,-156],[71,-149],[66,-136],[40,-123],[39,-106]]
const APOSTLES=[[3,66],[5,80],[10,92],[20,105],[33,118],[47,131]],BACK=[[56,119],[45,112],[35,102],[26,89],[21,79],[14,70],[7,65]]
const POST=[...APOSTLES,...BACK]
const COAST=[[-95,43],[-88,38],[-82,37],[-78,24],[-70,22],[-64,24],[-66,14],[-73,8],[-66,-4],[-64,-22],[-50,-30],[-46,-48],[-20,-57],[-16,-66],[-17,-88],[10,-94],[30,-99],[28,-110],[33,-128],[60,-142],[66,-156],[85,-168],[98,-162],[110,-160],[125,-177],[150,-187],[160,-215],[178,-230],[215,-262],[262,-310],[262,262],[215,226],[165,208],[150,186],[116,154],[101,136],[82,125],[51,121],[46,134],[30,121],[17,107],[7,93],[1,80],[-6,82],[-26,73],[-36,70],[-50,62],[-62,60],[-68,54],[-88,52]]
const SPOTS=[[100,-60,20.5],[100,-100,20.5],[80,-20,21.2],[110,8,21.3],[140,25,21.4],[150,-60,20],[170,0,19.5],[170,-110,20],[210,-60,19.5],[230,40,18],[230,-160,19],[66,-90,21],[62,-60,21.4],[70,-35,WAY],[62,-25,WAY],[90,1,WAY],[108,17,WAY],[128,38,WAY],[118,48,WAY],[55,-107,20.3],[60,-120,19.9],[100,-140,19.9],[140,-150,19.9],[60,47.5,18.5],[95,46.5,19],[125,58,17],[120,50,WAY],[126,46,WAY],[170,52,16],[60,56,11.5],[95,66,11],[103,80,8.6],[130,64,11],[160,72,9],[30,56,11.5],[30,62,10.5],[30,74,8.4],[50,76,8],[40,84,6.8],[50,92,6.6],[70,100,6.4],[62,116,5.4],[80,112,4.5],[100,112,4.5],[140,100,6],[180,110,6.5],[110,136,3],[180,170,3.4],[230,150,5],[0,0,13],[20,30,14],[-30,0,10],[0,-70,9],[-45,47,12.6],[-60,45,12],[-75,45,10],[-88,45,6],[-20,58,12],[-5,63,10],[8,64,8.6],[-30,64,7.4],[-55,54,5],[-85,39,6],[-60,-10,7],[-45,-32,7],[-20,-53,7],[-13,-75,7],[20,-91,7],[45,-128,8],[75,-154,9],[110,-158,8],[150,-178,9],[185,-190,12],[165,-150,18]]
const FLOOR=moved(MOAT,-1.3),TRENCH=[...FLOOR,[104,35],[40,0],[20,-60],[33,-92]],clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export function land(x,z,natural){
  const far=Math.hypot(x,z);if(far>=890&&natural<1)return -8
  if(x>261||z>261||z<-309)return natural<1.4?-3:natural
  if(!within(COAST,x,z))return x<230&&z<200&&z>-250||natural<2.5?-1.2-Math.min(6,apart(COAST,x,z)*.12):natural
  let s=0,w=0;for(const [a,b,h] of SPOTS){const v=1/((x-a)**2+(z-b)**2+2)**1.7;s+=v*h;w+=v}
  const d=apart(COAST,x,z),out=clamp((x-200)/55,0,1),rough=(Math.sin(x*.83+z*.37)*Math.sin(z*.71-x*.29)+Math.sin(x*.31)*Math.sin(z*.27))*clamp((18-d)/10,0,1)*1.7
  let h=Math.min(.35+d*(z>116?.5:2.1),s/w+(x<12||z<-95?rough:0));h+=(Math.max(1.5,natural)-h)*out*out*(3-2*out)
  if(apart(APOSTLES,x,z,false)<6&&!within(POST,x,z)&&z>70)h=Math.min(h,.9)
  if(within(POST,x,z))return Math.min(h,5.9)
  if(within(UPPER,x,z))return Math.min(h,x>10&&z>-60&&z<34?7:14)
  if(within(LOWER,x,z))return Math.min(h,15)
  if(within(TRENCH,x,z))return Math.min(h+3,6.8+clamp((x-58)/50,0,1)*10+clamp(z,-90,0)*.012)
  return h
}

function more(k,ground){
  const S=bastions(k,ground,{stone:'#bdb39c',trim:'#cdc4ae',deck:'#b9b09c',lime:'#dcc9a4',dark:'#5f5c55',pale:'#e6dfcd',old:.62}),{loose,block,skin,breast,tilted,prism,retain,gun,hole,ports,doorIn,flag,box,patch}=S,{roll}=k,p=props(k,ground),{palm}=southern(k,ground)
  const u=(item,draw)=>k.using({item},draw),story=(name,text)=>({name,text}),q=([x,z],y)=>[x,y,z],lid=(ring,y,ink='#b9b09c',kind=PAVING)=>k.using({ink,kind},()=>k.lid(ccw(ring),y))
  /** A low wall along a path, from the ground or a level to `high` metres above it. */
  const low=(path,high,thick,{y,ink='#b9b09c',sink=1.5}={})=>k.using({ink,kind:ASHLAR},()=>{for(let i=1;i<path.length;i++){const f=face(path[i-1],path[i]),n=y===undefined?Math.ceil(f.long/6):1;for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,g=y??Math.max(ground(...f.at(a,-thick/2)),ground(...f.at(b,-thick/2)));k.solid(ccw([f.at(a),f.at(b),f.at(b,-thick),f.at(a,-thick)]),g-sink,g+high)}}})
  const way=(P,wide,ink,lift=.12)=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]);patch(f.at(-.4,wide/2),f.at(f.long+.4,wide/2),f.at(f.long+.4,-wide/2),f.at(-.4,-wide/2),ink,lift)}}
  const tiled=(ring,y,top,{ink='#dcc79a',roof='#b8613f',hip=0,over=.4}={})=>{const r=ccw(ring),a=face(r[0],r[1]),b=face(r[1],r[2]),l=a.long>b.long?a:b,s=a.long>b.long?b:a,c=[0,1].map(i=>r.reduce((t,v)=>t+v[i]/4,0));k.using({ink,kind:PLASTER},()=>k.solid(r,ground(...c)-2,y));k.using({ink:roof,kind:TILES},()=>k.roof(frame(c[0],c[1],Math.atan2(l.d[0],-l.d[1])*57.2958),l.long,s.long,y,top-y,{over,hip}));return r}

  // The rock of the headland, broken into blocks.
  for(let n=0,t=0;n<330&&t<9000;t++){const x=-96+roll()*140,z=-100+roll()*175;if(!within(COAST,x,z)||within(LOWER,x,z)||within(UPPER,x,z)||x>-8&&z>-60||apart(COAST,x,z)>15)continue;n++;p.rock(x,z,.5+roll()**2*1.1,['#b3a68e','#c6bba4','#9a8f7b','#d3c9b4'][n%4])}
  for(let n=0,t=0;n<170&&t<4000;t++){const x=28+roll()*150,z=-215+roll()*112;if(!within(COAST,x,z)||apart(COAST,x,z)>9||within([...VELASCO,[60,-112]],x,z))continue;n++;p.rock(x,z,.8+roll()**2*2.2,['#8f8470','#a89c86','#b9ae98'][n%3])}

  u(story(['Lower batteries over the sea','Untere Batterien über dem Meer'],['The outline follows the rock: a staircase of short walls, each with a few guns that swept the entrance of the harbour. They stand straight on the cliff.','Der Umriss folgt dem Fels: eine Treppe kurzer Mauern, jede mit ein paar Geschützen, die die Hafeneinfahrt bestrichen. Sie stehen unmittelbar auf der Klippe.']),()=>{
    skin(SEA,4.5,YARD,{lean:.13});lid(LOWER,YARD)
    breast(SEA,YARD,{thick:2.3,high:1.35,fall:.3,every:[[8,16],0,0,0,0,[7],[9],[6],0,0,0,0,0,0,[5,11,17,23],[6]],throat:.8,mouth:1.7,sill:.35})
    low([[-35,-26.4],[-5.6,-36.6],[-9,-47]],1.5,1.1,{y:YARD})
    for(const [x,z] of [[-27,-38.5],[-20,-41],[-14,-43]])gun(x,z,YARD,335);gun(-50,-12,YARD,300);gun(-59,12,YARD,240);gun(-70,35.5,YARD,250)
    skin([[-10,-65.5],[-12.5,-63],[-10,-53.5],[-7,-52.6]],4.5,DECK,{lean:.11})
  })
  u(story(['Upper walls and land front','Obere Mauern und Landfront'],['Bautista Antonelli gave the castle two half bastions towards the land, joined by a curtain wall. Their breastworks are several metres thick. This is where the British attacked in 1762, because the sea side could not be climbed.','Bautista Antonelli gab der Burg zur Landseite zwei Halbbastionen, verbunden durch eine Kurtine. Ihre Brustwehren sind mehrere Meter dick. Hier griffen 1762 die Briten an, denn die Seeseite war nicht zu ersteigen.']),()=>{
    lid(UPPER,DECK)
    skin(WEST,9,DECK,{lean:.13});skin([...SOUTH,...HARBOUR.slice(1)],10,DECK,{lean:.07});skin([...EAST,...RECESS.slice(1),...CURTAIN.slice(1),...EAR.slice(1),...AUSTRIA.slice(1)],5,DECK,{lean:.12});skin(NORTH,4.5,DECK,{lean:.11})
    skin(INNER,YARD-.3,DECK,{lean:.01,ledge:false,ink:'#cbbf9f'})
    breast(WEST,DECK,{thick:1.7,high:1.3,fall:.2});breast(SOUTH,DECK,{thick:1.6,high:1.3,fall:.2,every:[0,6.5,6.5],throat:.8,mouth:1.1,sill:.7});breast(HARBOUR,DECK,{thick:1.8,high:1.4,fall:.2,every:7,throat:.8,mouth:1.1,sill:.7})
    breast(EAST.slice(0,2),DECK,{thick:6.4,high:1.7,fall:.8,every:6.5});breast(EAST.slice(1),DECK,{thick:3,high:1.6});breast(RECESS,DECK,{thick:2.2,high:1.6});breast(CURTAIN.slice(0,4),DECK,{thick:6.4,high:1.7,fall:.8,every:6});breast(CURTAIN.slice(3).concat(EAR.slice(1)),DECK,{thick:2.4,high:1.6});breast(AUSTRIA,DECK,{thick:6.4,high:1.7,fall:.8,every:6});breast(NORTH,DECK,{thick:2.4,high:1.5,every:[9,0,8]})
    low([[-11,32.5],[33,22],[0,-43]].map(([x,z])=>[x,z]),.75,.8,{y:DECK,sink:.05})
    // A room without a roof beside the arch at the northern end of the street.
    tilted([[-10,-65.5],[-12.5,-63],[-10,-53.5],[-6,-54.5],[-7.6,-63]],YARD,DECK+.02);tilted([[-1,-50.5],[3.5,-54],[-6,-54.5],[-9,-53.5],[-7,-49.4]],YARD+5.4,DECK-.02)
    for(const [x,z,b] of [[9,-74,340],[18,-76,350],[10,-60,80],[44,-74,0]])if(x<40)gun(x,z,DECK,b)
    for(const [x,z] of [[8,48.4],[14,46.6],[19,45],[24.5,43.5],[30,42],[40,39],[45,38.6]])gun(x,z-3,DECK,175,{long:2.4})
    box(-6.4,52.7,DECK,{r:.95,high:2.2,ink:'#cfc7b2'});box(103.2,34.8,DECK,{r:1.25,high:2.7,ink:'#cfc7b2'})
  })
  u(story(['Casemates over the harbour','Kasematten über dem Hafen'],['Behind this wall lie vaulted rooms with a row of windows towards the channel. A terrace runs along their foot to the gate above the lower battery.','Hinter dieser Mauer liegen gewölbte Räume mit einer Fensterreihe zur Einfahrt. An ihrem Fuß führt eine Terrasse zum Tor über der unteren Batterie.']),()=>{
    const [a,b,c,d]=SOUTH;ports(a,b,20.2,[4.6],{w:1.1,h:1.8,lean:.07,top:DECK});ports(b,c,20.2,[3,8.2,18],{w:1.1,h:1.8,lean:.07,top:DECK});ports(b,c,18.4,[12.8],{w:2.6,h:3.4,lean:.07,top:DECK,rim:'#8b8475'});ports(c,d,20.2,[3,8.5,14,19],{w:1.1,h:1.8,lean:.07,top:DECK})
    const terrace=[[-7,54.5],[0,51.5],[20,46],[40,40.4],[40,47],[38,47.6],[21.5,51.6],[21.5,62],[13,62.4],[4,59],[-6,59.4]];tilted(terrace,7,18.2,{ink:'#c3b9a2'})
    low([[13,62.4],[21.5,62],[21.5,51.6],[38,47.6]],.95,.5,{y:18.2,sink:.05,ink:'#e6e0d2'});const e=face([21.5,62],[21.5,51.6]);doorIn(e,3.2,ground(24,59)+.1,2.4,3.2)
    // The white slope below the wall further along.
    const at=x=>40-(x-40)*.075;tilted([[40,at(40)],[40,at(40)+6.4],[104,at(104)+6],[105.4,at(105)]],12,(x,z)=>24-(z-at(x))*.42,{ink:'#c9c0ab',lid:['#e2dccd',PLASTER]})
  })
  u(story(['Barracks','Kasernen'],['The great block in the middle holds the quarters of the garrison, the church and the stores, around passages like narrow streets. Its flat roof is laid with red bricks, with openings that let light into the rooms.','Der große Block in der Mitte enthält Unterkünfte, Kirche und Lager, umgeben von Gängen wie engen Gassen. Sein flaches Dach ist mit roten Ziegeln belegt, Öffnungen lassen Licht in die Räume.']),()=>{
    const r=ccw(BLOCK);k.using({ink:'#dcbf97',kind:PLASTER},()=>k.solid(r,YARD-1,26.2,{top:['#b0694a',PAVING]}))
    r.forEach((a,i)=>{const f=face(a,r[(i+1)%r.length]),L=f.long,wide=L>30,n=Math.round(L/3.1)
      loose('#e6d6b4',PLAIN,()=>{block(f,0,L,25.5,25.9,.25);block(f,0,L,21.9,22.15,.12)});k.using({ink:'#d5b78e',kind:PLASTER},()=>k.solid([f.at(0,.05),f.at(L,.05),f.at(L,-.4),f.at(0,-.4)],26.1,26.8))
      loose('#cdb48c',PLASTER,()=>{for(let v=1.1;v<L-1;v+=2.1)block(f,v,v+1.1,26.8,27.4,.05,-.4)})
      if(a[1]<30&&f.n[1]<-.5&&wide)for(let j=0;j<7;j++)hole(f,4+j*(L-8)/6,YARD+.7,3.6,4.6,{round:true,ink:'#4b4136',frame:'#e0cda6'})
      else for(let j=0;j<n;j++){const v=(j+.5)*L/n;hole(f,v,YARD+(j%4===2?.05:1),1.05,j%4===2?2.6:1.7,{round:true,frame:'#efe4c8',ink:j%4===2?'#54483a':'#2b2723'});hole(f,v,22.9,1.05,1.9,{round:true,frame:'#efe4c8'})}})
    const c=[[4.4,-9.4],[-1.6,-6.3],[-7.6,-3.2],[-13.6,.4],[-19.6,3.6],[-25,9.6],[-30,-.2]];for(const [x,z] of c)k.using({ink:'#a86244',kind:PLASTER},()=>k.solid([[x-1.2,z-.4],[x-.4,z+1.3],[x+1.3,z+.5],[x+.5,z-1.2]],26,26.9,{top:['#3c3630',PLAIN]}))
    gun(17,17,YARD,70)
  })
  u(story(['Lighthouse','Leuchtturm'],['The light of 1845 replaced an older tower. It stands about 45 metres above the sea and was first lit on 24 July 1845. The stone shaft carries the name of Governor O’Donnell.','Das Leuchtfeuer von 1845 ersetzte einen älteren Turm. Es steht rund 45 Meter über dem Meer und brannte erstmals am 24. Juli 1845. Der steinerne Schaft trägt den Namen des Gouverneurs O’Donnell.']),()=>{
    const [x,z]=[-54.5,34],cone=(r0,r1,y0,y1,ink,kind=PLAIN,n=28)=>k.using({ink,kind},()=>k.cone(x,z,r0,r1,YARD+y0,YARD+y1,n))
    for(let i=0;i<16;i++)cone(3.2-i*.043,3.157-i*.043,i*1.18,i*1.18+1.18,['#c9c1ad','#beb49e','#d2cbb9','#c4baa4'][i%4],ASHLAR)
    cone(2.6,3.1,18.9,19.4,'#d9d2c0');cone(3.1,3.1,19.4,19.75,'#d9d2c0');cone(2.05,2.05,19.75,21.4,'#c9ccca');k.using({ink:'#6d8a8c',kind:GLASS},()=>k.cone(x,z,1.72,1.72,YARD+21.4,YARD+24.2,16));cone(2.15,2.15,24.2,24.5,'#c3c7c6')
    loose('#b9bebd',PLAIN,()=>{const c=[[1,0],[.93,.35],[.72,.68],[.4,.92],[.1,1]];for(let i=0;i<4;i++)k.cone(x,z,2.05*c[i][0],2.05*c[i+1][0],YARD+24.5+c[i][1]*1.7,YARD+24.5+c[i+1][1]*1.7,20);k.cone(x,z,.42,.42,YARD+26.1,YARD+26.8,10);k.cone(x,z,.05,.03,YARD+26.8,YARD+29,5);for(let i=0;i<12;i++){const a=i*Math.PI/6;k.beam([x+Math.cos(a)*1.78,YARD+21.4,z+Math.sin(a)*1.78],[x+Math.cos(a)*1.78,YARD+24.2,z+Math.sin(a)*1.78],.1,.1)}})
    loose('#e4e6e4',IRON,()=>{for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/12,e=(t,y)=>[x+Math.cos(t)*3,YARD+y,z+Math.sin(t)*3];k.beam(e(a,19.75),e(a,20.85),.06,.06);k.beam(e(a,20.85),e(b,20.85),.06,.06);k.beam(e(a,20.3),e(b,20.3),.04,.04)}})
    for(const [b,ys] of [[215,[1,6,11,16]],[125,[3,8,13]],[310,[3.5,9,14.5]]]){const a=b/57.2958,n=[Math.sin(a),-Math.cos(a)];for(const y of ys){const r=3.2-y*.0365,c=[x+n[0]*r,z+n[1]*r],f=face([c[0]-n[1]*-1*.5,c[1]+n[0]*-1*.5],[c[0]+n[1]*-1*.5,c[1]-n[0]*-1*.5]),g=f.n[0]*n[0]+f.n[1]*n[1]>0?f:face([c[0]+n[1]*-.5,c[1]+n[0]*.5],[c[0]-n[1]*-.5,c[1]-n[0]*.5]);hole(g,.5,YARD+y,y===1?1:.6,y===1?2.2:1.2,{o:.08,frame:'#e0dac9'})}}
  })
  u(story(['Signal station and mast','Signalstation und Mast'],['From here arriving ships were announced to the town. Its low red roof and the tall white mast stand above the harbour wall.','Von hier aus meldete man der Stadt ankommende Schiffe. Ihr flaches rotes Dach und der hohe weiße Mast stehen über der Hafenmauer.']),()=>{
    const r=ccw([[-7.6,32],[-2.6,30.8],[.8,43.6],[-4.4,45]]),c=[-3.4,37.9];k.using({ink:'#e6d9b8',kind:PLASTER},()=>k.solid(r,DECK,DECK+5.2));const t=face(r[0],r[1]).long>8?face(r[0],r[1]):face(r[1],r[2])
    k.using({ink:'#a94f38',kind:TILES},()=>k.roof(frame(c[0],c[1],Math.atan2(t.d[0],-t.d[1])*57.2958),14.6,6.6,DECK+5.2,1.5,{over:.5,hip:3.2}))
    r.forEach((a,i)=>{const f=face(a,r[(i+1)%4]),n=Math.round(f.long/1.5);for(let j=0;j<n;j++)hole(f,(j+.5)*f.long/n,DECK+3.3,1.05,1.3,{ink:'#4f7f78',frame:'#efe7d2'});for(let j=0;j<n/3;j++)hole(f,(j*3+1.5)*f.long/n,DECK+.3,1,2.1,{ink:'#5d6f66'})})
    const m=[7.5,41.5];loose('#eceae2',PLAIN,()=>{k.cone(...m,.3,.17,DECK,DECK+15,8);k.cone(...m,.15,.07,DECK+14.4,DECK+22,7);k.beam([m[0]-4,DECK+14.5,m[1]+1.6],[m[0]+4,DECK+14.5,m[1]-1.6],.16,.16)});loose('#8a8a86',IRON,()=>{for(const [a,b] of [[-5,3],[5,-5],[6,2],[-4,-5]])k.beam([m[0]+a,DECK,m[1]+b*.6],[m[0],DECK+14.6,m[1]],.035,.035)})
    // The flag of Cuba: five stripes, a red triangle, a white star.
    flag(m[0],m[1],DECK+13,8.8,put=>{for(let i=0;i<5;i++)put(i%2?'#f2f0ea':'#1f3f8f',0,3.4,i*.36,(i+1)*.36);for(let i=0;i<5;i++)put('#c0272d',i*.3,i*.3+.3,.18*i,1.8-.18*i,.02);put('#f6f4ee',.36,.7,.74,1.06,.04)})
  })
  u(story(['Moat','Graben'],['The moat is cut into the living rock, and its floor lies far below the covered way. On 30 July 1762 British miners blew a breach beside the bastion here, and soldiers stormed the castle over a narrow ridge of rubble.','Der Graben ist in den gewachsenen Fels gehauen, sein Boden liegt weit unter dem gedeckten Weg. Am 30. Juli 1762 sprengten britische Mineure neben der Bastion eine Bresche, und Soldaten stürmten die Burg über einen schmalen Schuttgrat.']),()=>{
    retain(MOAT,{above:.25,thick:2.6,lean:.05})
  })
  u(story(['Covered way and gate house','Gedeckter Weg und Torbau'],['Defenders could walk behind a low breastwork along the outer edge of the moat. At its harbour end a small bridge leads to a vaulted house with a steep stone roof, today’s way into the castle.','Hinter einer niedrigen Brustwehr konnten Verteidiger am äußeren Rand des Grabens entlanggehen. Am Hafenende führt eine kleine Brücke in ein gewölbtes Haus mit steilem Steindach, den heutigen Zugang zur Burg.']),()=>{
    const f=face([111.6,51.4],[114.6,43.2]),L=f.long,y=WAY;k.using({ink:'#c9c1ae',kind:ASHLAR},()=>prism(f,[[0,14],[L,14],[L,y+2.4],[L/2,y+5.6],[0,y+2.4]],-12.4,0));k.using({ink:'#e4ddce',kind:PLASTER},()=>{for(const [a,b] of [[[L+.15,y+2.45],[L/2,y+5.75]],[[L/2,y+5.75],[-.15,y+2.45]]]){const p=([v,h],d)=>q(f.at(v,d),h);k.quad(p(a,-.3),p(a,-12.4),p(b,-12.4),p(b,-.3))}})
    k.using({ink:'#c9c1ae',kind:ASHLAR},()=>prism(f,[[L/2-.9,y+5.3],[L/2+.9,y+5.3],[L/2,y+7]],-.9,.12));hole(f,L/2,y,1.5,2.6,{round:true,frame:'#ddd6c5',o:.05});loose('#b3aa95',PLAIN,()=>{block(f,L/2-1.2,L/2-1.05,y,y+4.2,.1);block(f,L/2+1.05,L/2+1.2,y,y+4.2,.1);block(f,L/2-1.2,L/2+1.2,y+4.2,y+4.4,.14)})
    k.using({ink:'#6d5a45',kind:PAVING},()=>k.solid([f.at(L/2-1,5.6),f.at(L/2-1,-.2),f.at(L/2+1,-.2),f.at(L/2+1,5.6)],y-.3,y+.02));loose('#3f3a34',IRON,()=>{for(const s of [-1,1])for(const h of [.55,1.05])k.beam(q(f.at(L/2+s,0),y+h),q(f.at(L/2+s,5.6),y+h),.07,.07)})
    low([...COVER].reverse(),1.15,1);low([[132,32],[140,37]],1.6,1);low([[170,51.4],[138,50.4],[119.4,51.6]],1.2,1.6)
    k.using({ink:'#b4aa95',kind:ASHLAR},()=>k.solid(ccw([[63.4,-34.6],[67.4,-36.4],[69.8,-29.4],[65.8,-27.6]]),WAY-1,WAY+2.3))
  })
  u(story(['Battery Velasco','Batterie Velasco'],['The long battery beside the castle bears the name of Luis de Velasco, the naval captain who commanded El Morro in 1762 and died of the wounds he received in the last assault.','Die lange Batterie neben der Burg trägt den Namen von Luis de Velasco, dem Kapitän der Marine, der El Morro 1762 befehligte und an den Wunden des letzten Sturms starb.']),()=>{
    skin(VELASCO,5,20,{lean:.1});lid([...VELASCO,[45,-104],[60,-111],[80,-125],[110,-127],[135,-136],[150,-124]],20.05);breast(VELASCO,20,{thick:2,high:1.2,every:[0,9,0,8,0,0,8,0]})
    for(const [x,z,ink] of [[85,-138,'#6fa3b8'],[97,-136,'#4d86a6'],[110,-137,'#e3ded0'],[121,-144,'#e6e1d4'],[137,-153,'#74a9b8'],[1.5,-75,'#e4dfd2'],[25,-80,'#ece8dc']]){
      const y=x<30?DECK:20.05,r=Array.from({length:24},(_,i)=>{const a=-i*Math.PI/12,c=Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6*3.6,s=Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.8*6;return [x+c*.98+s*-.16,z+s*.98+c*.16]});k.using({ink:'#c2b79f',kind:ASHLAR},()=>k.solid(ccw(r),y,y+3.1,{top:[ink,PLAIN]}))}
  })
  u(story(['Battery of the Twelve Apostles','Batterie der Zwölf Apostel'],['Twelve heavy guns, each named after an apostle, stand just above the water below the castle. The curved wall ends in a sentry box; behind it lies a long low guard house.','Zwölf schwere Geschütze, jedes nach einem Apostel benannt, stehen dicht über dem Wasser unterhalb der Burg. Die gebogene Mauer endet in einem Wachtürmchen; dahinter liegt ein langes, niedriges Wachhaus.']),()=>{
    const y=6.6,path=[...curved(APOSTLES),[56,119]];skin(path,-2,y,{lean:.14,ink:'#8f8878',edge:'#b5ab95'});lid([...APOSTLES,...BACK],y);breast(path,y,{thick:2.6,high:1.35,fall:.3,ink:'#b5ab95'});box(47,129.6,y,{r:1,high:2.3,ink:'#c3b9a3'})
    const s=APOSTLES,long=[0];for(let i=1;i<s.length;i++)long.push(long[i-1]+face(s[i-1],s[i]).long)
    for(let n=0;n<12;n++){const v=6+n*(long.at(-1)-11)/11,i=Math.max(1,long.findIndex(l=>l>=v)),f=face(s[i-1],s[i]),[x,z]=f.at(v-long[i-1],-4.4);k.using({ink:'#8d8574',kind:ASHLAR,loose:true},()=>k.solid(ccw([[x-1.2,z-1.2],[x+1.2,z-1.2],[x+1.2,z+1.2],[x-1.2,z+1.2]]),y,y+.75));gun(x,z,y+.7,Math.atan2(f.n[0],-f.n[1])*57.2958,{long:3.6})}
    const A=curved([[22.6,79],[26,89],[34,99],[45,109],[55,117]]),B=curved([[30,78],[33.5,87],[41,95],[51,104.6],[61,113]]),mid=A.map((a,i)=>[(a[0]+B[i][0])/2,(a[1]+B[i][1])/2])
    for(let i=1;i<A.length;i++){const w=(a,b,y0,y1)=>k.quad(q(a,y0),q(b,y0),q(b,y1),q(a,y1));k.using({ink:'#dcc58f',kind:PLASTER},()=>{w(A[i-1],A[i],5,9.3);w(B[i],B[i-1],5,9.3)});k.using({ink:'#b65a38',kind:TILES},()=>{k.quad(q(A[i-1],9.2),q(A[i],9.2),q(mid[i],10.8),q(mid[i-1],10.8));k.quad(q(mid[i-1],10.8),q(mid[i],10.8),q(B[i],9.2),q(B[i-1],9.2))});const f=face(A[i-1],A[i]);if(f.long>2.4)hole(f,f.long/2,y,1.3,2,{ink:i%2?'#3f6b62':'#4a3d30',frame:'#efe6cd'})}
    k.using({ink:'#dcc58f',kind:PLASTER},()=>{for(const [a,m,b] of [[B[0],mid[0],A[0]],[A.at(-1),mid.at(-1),B.at(-1)]])k.polygon([q(a,5),q(b,5),q(b,9.2),q(m,10.8),q(a,9.2)])})
    const h=tiled([[18,64.6],[37,61],[38,69],[19.4,72.4]],12.2,14.4,{ink:'#d9d1bd'});h.forEach((a,i)=>{const f=face(a,h[(i+1)%4]);if(f.long>12)for(let j=0;j<4;j++)hole(f,3+j*4.4,9.6,1.3,2,{ink:'#4a5d50',frame:'#efe9d8'})})
    tiled([[7.4,70],[15,69],[16,75],[9,76.6]],9,10.6);tiled([[51,94],[56.4,86],[63,88.4],[57,98]],9.4,10.8,{hip:2});tiled([[63,87.6],[72.4,92],[63.6,108],[55,103]],10.6,13.2,{hip:4,ink:'#e2c472'});tiled([[70,118],[75,110],[80,114],[75,121]],7.6,9,{hip:2})
  })
  u({name:['Ways and gardens','Wege und Gärten'],text:['Roads, lawns and trees of today around the castle; the single trees are placed after a satellite picture.','Heutige Straßen, Rasen und Bäume rund um die Burg; die einzelnen Bäume stehen nach einem Satellitenbild.']},()=>{
    way([[22,58],[40,58],[68,58.4],[93,67],[103,81]],4,'#b3a790');way([[88,104],[100,86],[113,77],[134,73],[160,75],[200,82]],6,'#a59c8d',.14);way([[151,34],[145,6],[149,-34],[163,-74],[186,-114],[215,-160],[236,-196]],8.5,'#77777a',.16);way([[151,34],[166,42],[200,44],[258,46]],8.5,'#77777a',.18);way([[126,40],[146,32]],5,'#bdb197',.18);way([[68,-93],[76,-98],[82,-110],[86,-128]],3,'#c9bfab');way([[150,-128],[166,-122],[184,-114]],5,'#c4baa6')
    for(let i=1;i<COVER.length;i++){const a=COVER[i-1],b=COVER[i],f=face(a,b);patch(f.at(0,-1.2),f.at(f.long,-1.2),f.at(f.long,-8),f.at(0,-8),'#b7ae9b',.1)}
    for(const [x,z,h] of [[52,65,6],[68,64,9],[90,76,8],[48,98,7],[52,103,6],[108,96,7],[120,92,9],[118,108,10],[128,102,8],[140,112,10],[96,120,7],[146,126,10],[158,116,9],[170,96,8],[185,120,9],[200,140,10],[172,140,8],[210,100,9],[150,150,8]])p.tree(x,z,{h,ink:['#4d6a35','#5a7439','#456031'][Math.floor(x)%3]})
    for(const [x,z] of [[58,76],[64,79],[70,81],[75,83],[82,87],[84,92],[76,106],[94,100],[103,101],[105,109],[118,78],[128,76],[132,80],[124,84],[134,88],[111,120],[121,125],[126,128],[137,120],[160,104],[166,110],[190,96]])palm(x,z,6+roll()*3.4)
    for(let i=0;i<46;i++){const x=42+roll()*130,z=48+roll()*22;if(z>58&&x<104||z<50)continue;p.tree(x,z,{h:1.6+roll()*1.8,kind:'bush',ink:['#5f7b3d','#4e6b35','#6f8745'][i%3]})}
    for(let i=0;i<14;i++)p.tree([-30,-22,-14,-6,-34,-46,-70][i%7]+roll()*3,[61,60,64,66,58,52,49][i%7]+roll()*3,{h:1.3+roll(),kind:'bush',ink:'#5d7440'})
    for(const [x,z] of [[91,-105],[94,-104],[97,-102],[100,-102],[103,-102]])gun(x,z,ground(x,z),150,{long:3.4})
  })
  // The old town of Havana across the channel.
  const PALE=['#eadfc4','#e3c79c','#d9b3a0','#cfd6c4','#e9e6dc','#c9d3d8','#e0b98a'];drawTown(k,townOf(around),{y:(x,z)=>ground(x,z),sea:.2,clear:(x,z)=>within(COAST,x,z),tree:p.tree,trees:150,ground:'#b5ab98',street:'#8f8b84',walls:PALE,roofs:[['#b0694a',TILES],['#c9bfac',PLAIN]],flat:[['#c9bfac',PLAIN],['#b8ae9d',PLAIN],['#d6cebd',PLAIN]]})
  const coats=['#3f5a78','#a44b3c','#54603f','#c9b27a','#d8d5cc','#7fa3b5']
  for(const [x,z,y] of [[-60,36,YARD],[-68,30,YARD],[-48,38,YARD],[-52,0,YARD],[-30,-40,YARD],[-46,33,YARD],[14,36,DECK],[30,30,DECK],[60,28,DECK],[84,33,DECK],[24,-10,DECK],[12,-30,DECK],[4,-70,DECK],[16,-62,DECK],[70,-32],[68,-40],[122,42],[128,40],[120,45.4],[138,34],[98,6],[92,2],[110,-60],[120,-20],[30,108,6.6],[20,96,6.6],[42,116,6.6],[90,-146,20.05],[60,-124,20.05]])p.person(x,z,roll()*360,{...(y!==undefined?{y}:{}),coat:coats[Math.floor(roll()*6)]})
  for(const [x,z,t,l] of [[-150,110,40,9],[-230,60,300,12],[-60,210,120,7],[-280,-120,20,14]])p.boat(x,z,0,t,{long:l,sail:'#ece7da'})
}

export const castle={
  id:'morrohavana',name:['El Morro, Havana','El Morro, Havanna'],place:['Havana, Cuba','Havanna, Kuba'],spot:[-82.3567,23.1505],zero:0,dem:'morrohavana',usual:2025,seed:52,reach:420,
  soil:{uGrass:'#6b7d3c',uDry:'#94844f',uSoil:'#a5937a',uRock:'#a89c86',uTree:'#4d6432',uPath:'#c2b69c'},sun:[225,42],air:['#5497d8','#e2e9ec'],haze:.00009,sea:{y:0,ink:'#154b69'},
  stages:[[2025,['Today','Heute'],['The Spanish castle with the lighthouse of 1845 and the signal station above the harbour.','Die spanische Burg mit dem Leuchtturm von 1845 und der Signalstation über dem Hafen.']]],
  home:[[-14,16,6],222,8,270],cover:[[-10,17,8],226,8,215],mini:{view:[[0,8,0],226,28,430],foot:-6},table:[4,4,120,226],
  sights:[
    [['From the Malecón','Vom Malecón aus'],[-12,16,20],205,3,250],[['Lighthouse','Leuchtturm'],[-52,30,34],232,8,95],[['Land front','Landfront'],[36,20,-14],75,9,95],[['Gate house','Torbau'],[104,24,40],118,10,36],[['Upper terrace','Obere Terrasse'],[10,28,34],78,16,70],[['Battery of the Twelve Apostles','Batterie der Zwölf Apostel'],[28,9,98],200,16,80],[['Sea walls','Seemauern'],[-40,16,-20],305,12,130],[['From above','Von oben'],[16,10,-10],190,64,360]
  ],
  cuts:[],
  story:[
    ['In 1587 the field marshal Juan de Tejeda and the engineer Bautista Antonelli came to Havana to protect the harbour in which the treasure fleets gathered. El Morro was begun in 1589 and finished in 1630, together with the small fort of La Punta on the other side of the entrance. A chain between the two could close the harbour.','1587 kamen der Feldmeister Juan de Tejeda und der Ingenieur Bautista Antonelli nach Havanna, um den Hafen zu schützen, in dem sich die Schatzflotten sammelten. El Morro wurde 1589 begonnen und 1630 fertig, zusammen mit dem kleinen Fort La Punta auf der anderen Seite der Einfahrt. Eine Kette zwischen beiden konnte den Hafen sperren.'],
    ['In the summer of 1762 a British army besieged the castle for 44 days. Luis de Velasco held it until a mine opened the wall. Havana fell in August, and Spain gave Florida to get it back in 1763. Since 1982 El Morro has belonged to the World Heritage of Old Havana and its fortifications.','Im Sommer 1762 belagerte ein britisches Heer die Burg 44 Tage lang. Luis de Velasco hielt sie, bis eine Mine die Mauer öffnete. Havanna fiel im August, und Spanien gab 1763 Florida her, um es zurückzubekommen. Seit 1982 gehört El Morro zum Welterbe der Altstadt von Havanna und ihrer Festungsanlagen.']
  ],
  themes:[['c',['Pirates of the Caribbean','Piraten der Karibik']]],
  about:['There is no open survey of this place. The plan was read from a satellite picture, and heights from photographs taken across the harbour, with the lighthouse as the measure; they are good to about two metres. The depth of the moat, the fronts of the barracks and the number of gun openings are estimates. Boats, visitors and most trees are invented.','Für diesen Ort gibt es keine offene Vermessung. Der Grundriss wurde aus einem Satellitenbild gelesen, die Höhen aus Fotografien über den Hafen hinweg, mit dem Leuchtturm als Maß; sie stimmen auf etwa zwei Meter. Die Tiefe des Grabens, die Fronten der Kasernen und die Zahl der Schießscharten sind geschätzt. Boote, Besucher und die meisten Bäume sind erfunden.'],
  sources:[['Palacio del Segundo Cabo, Office of the Historian of Havana: El Castillo de los Tres Reyes del Morro (Spanish)','https://segundocabo.ohc.cu/2022/06/06/el-castillo-de-los-tres-reyes-del-morro-testigo-de-la-toma-de-la-habana-por-los-ingleses/'],['UNESCO, Old Havana and its Fortification System','https://whc.unesco.org/en/list/204'],['OpenStreetMap','https://www.openstreetmap.org/#map=18/23.1505/-82.3567'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Castillo_de_los_Tres_Reyes_del_Morro']],
  land,build:more
}
