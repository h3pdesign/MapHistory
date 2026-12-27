import {ASHLAR,EARTH,grow,IRON,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,point,round,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/byblos.js'

// Byblos Castle, the Gibelet of the crusaders. Outlines from OpenStreetMap (ODbL); heights read from three photographs taken from the
// west, south-west and south. Level 0 is the sea.
const town=flat(townOf(around))
const COAST=[[700,700],[700,-700],[-322,-700],[-291,-573],[-286,-517],[-295,-464],[-309,-418],[-324,-392],[-377,-349],[-417,-342],[-418,-315],[-396,-314],[-383,-306],[-383,-282],[-436,-271],[-434,-258],[-390,-262],[-391,-253],[-370,-252],[-358,-241],[-376,-222],[-365,-217],[-347,-194],[-351,-177],[-361,-169],[-353,-157],[-341,-162],[-344,-170],[-313,-183],[-314,-190],[-323,-188],[-336,-241],[-321,-249],[-292,-247],[-255,-215],[-240,-167],[-262,-131],[-292,-169],[-300,-169],[-274,-132],[-305,-105],[-298,-70],[-317,-55],[-350,-41],[-371,-45],[-387,-56],[-401,-45],[-425,-45],[-423,-22],[-415,-8],[-389,-5],[-349,-13],[-253,-7],[-234,-21],[-217,-4],[-200,50],[-258,92],[-257,116],[-301,130],[-299,142],[-264,190],[-250,189],[-232,212],[-239,255],[-194,326],[-162,315],[-130,292],[-84,308],[-79,316],[-57,313],[-19,349],[-3,378],[-34,421],[-120,456],[-130,473],[-101,479],[-93,496],[-18,446],[-5,421],[77,421],[141,504],[205,700]]
const OUT=[[27.8,-16.4],[28,-24.9],[19.1,-25.3],[19.2,-22.9],[-5.1,-23.5],[-5,-28.3],[-10.5,-27],[-9.9,-23.8],[-20.4,-22.2],[-21.2,-27.4],[-29.5,-25.9],[-27.9,-13.2],[-25.8,-13.6],[-25.3,19.4],[-26.6,19.5],[-27,27.6],[-18.3,27.5],[-18.1,22.1],[20.1,21.7],[20.1,24.7],[27.4,24.7],[27.1,18.2],[21.3,18],[21.1,-16.6]]
const KEEP=[[-7.3,-7.7],[-7,9.7],[11.8,9.3],[11.4,-8.1]],INNER=[[-.5,-12],[17.8,-11.1],[18.7,20],[-10.4,19.7],[-10.4,13.6],[-17.1,13.6],[-17.7,-9.9]]
// Heights of the ground: x, z, height. The digging of the archaeologists left the castle standing free.
const SPOTS=[[-34,-30,23.4],[-34,0,23.6],[-34,22,23.6],[-32,33,23.4],[-24,31,23.8],[-15,-30,23.6],[-14,-24,23.8],[0,-30,23.6],[12,-28,23.8],[24,-30,24],[33,-20,24.2],[32,0,24.4],[33,22,24.6],[25,-10,24.4],[-14,24,24.6],[-9,25,27],[0,24,28],[12,24,27.8],[18,24,26],[24,28,24.4],[0,33,25.4],[-12,34,23.8],[14,34,24.8],[0,46,22.6],[30,46,23],[-30,50,22.8],[-46,10,23.4],[-48,-20,22.6],[46,0,25.4],[44,-34,24.6],[40,-60,25.6],[10,-60,24.6],[14,-44,24],[-24,-50,22.6]]
export function land(x,z,natural){
  if(Math.hypot(x,z)>=690&&x<0&&natural<2)return -8
  if(!within(COAST,x,z)&&Math.hypot(x,z)<700)return -1.2-Math.min(6,apart(COAST,x,z)*.16)
  if(within(OUT,x,z))return within(INNER,x,z)&&apart(INNER,x,z)>.6?28:20
  const m=apart(OUT,x,z),s=apart(COAST,x,z),g=Math.max(1,Math.min(natural-.6,1+s*.55));if(m>60)return g
  let a=0,w=0;for(const [p,q,h] of SPOTS){const v=1/((x-p)**2+(z-q)**2+.5)**1.7;a+=v*h;w+=v}
  const t=Math.min(1,Math.max(0,(m-22)/36));return a/w+(g-a/w)*t*t*(3-2*t)
}

export function build(k,ground){
  const STONE='#c4b08c',PALE='#dcd4c0',DARK='#9d8c6e',c=crusader(k,ground,{stone:STONE,trim:'#d8cbaa',roof:'#c0b08e',dark:'#8f8672'}),{named,made,loose,block,wedges,hole,R,sides,on,person,tree,palm,roll}=c,WALK=['#c2b391',EARTH]
  /** Big bosses and blocks of other colours in a face. */
  const worn=(f,y0,y1,n=1,inks=[PALE,DARK,'#b5a27c','#cfc3a4'],tall=.62,free=[])=>{for(let i=0;i<f.long*n;i++){const v=.2+roll()*(f.long-1.9),y=y0+Math.floor(roll()*(y1-y0)/tall)*tall;if(free.some(([a,b,p,q])=>v+1.6>a&&v<b&&y+tall>p&&y<q))continue;loose(inks[i%inks.length],PLAIN,()=>block(f,v,v+.7+roll()*.9,y,Math.min(y1,y+tall-.1),.05))}}
  const near=(F,x,z)=>F.reduce((a,f)=>f.n[0]*x+f.n[1]*z>a.n[0]*x+a.n[1]*z?f:a)
  /** A tower: solid, ragged crown or battlements, openings by side as [nx, nz, along 0 to 1, y, width, height, kind]. */
  const tower=(ring,y0,y1,{wins=[],ink=STONE,rag=.5,merlons=0,n=1.6,inks}={})=>{
    const r=turn(ring),F=sides(r);made(()=>k.solid(r,y0,y1,{top:WALK,openings:wins.map(([x,z,t,y,w,h,kind='rect'])=>{const f=near(F,x,z);return [f.at(f.long*t),y,kind,w,h,.9]})}),ink)
    if(rag)made(()=>c.wall(r,y1+.9,{rag,step:1.5,inner:[inset(r,.9)],foot:y1-.4}),ink)
    for(const f of F){if(f.long>3)worn(f,y0+4,y1-.4,n,inks,.62,wins.filter(([x,z])=>near(F,x,z)===f).map(([,,t,y,w,h])=>[f.long*t-w/2-.3,f.long*t+w/2+.3,y-.2,y+h+.2]));if(merlons&&f.n[0]*-1+f.n[1]*.25>.3)for(let v=.2;v+1<f.long;v+=1.9)made(()=>k.solid(R(f,v,Math.min(f.long,v+1.15),-.8,0),y1+.3,y1+merlons+roll()*.25),ink)}
    return F
  }
  const inset=(r,d)=>{const x=r.reduce((s,p)=>s+p[0],0)/r.length,z=r.reduce((s,p)=>s+p[1],0)/r.length;return r.map(([a,b])=>{const l=Math.hypot(a-x,b-z);return [a+(x-a)*d*1.4/l,b+(z-b)*d*1.4/l]})}

  named(['Keep','Wohnturm'],['The great tower in the middle, about 22 by 18 metres, was the last refuge of the lords of Gibelet. Its lowest courses are among the largest stones that crusaders ever laid, taken from ancient buildings. Saladin’s men broke part of the castle down in 1190; the vault of the upper hall has stood open since it fell.','Der große Turm in der Mitte, etwa 22 mal 18 Meter, war die letzte Zuflucht der Herren von Gibelet. Seine untersten Lagen gehören zu den größten Steinen, die Kreuzfahrer je verlegten; sie stammen von antiken Bauten. Saladins Leute brachen 1190 einen Teil der Burg ab; das Gewölbe des oberen Saals steht offen, seit es einstürzte.'],()=>{
    const r=turn(KEEP),F=sides(r),W=near(F,-1,0),S=near(F,0,1),E=near(F,1,0),N=near(F,0,-1);
    made(()=>k.solid(r,21,40.4,{top:WALK,openings:[[S.at(6),35.6,'rect',1.1,1.5,.9],[E.at(9),28.3,'pointed',1.5,2.6,1.4,'door'],[N.at(9.4),33.6,'rect',.5,1.4,.9],[W.at(8),33.4,'rect',.5,1.4,.9]]}))
    // The upper storey, broken towards the east.
    const U=turn([[-7.25,-7.7],[-7,9.65],[4.4,9.4],[4.2,-7.9]]),G=sides(U),w=near(G,-1,0),s=near(G,0,1),e=near(G,1,0),n=near(G,0,-1)
    made(()=>k.solid(U,40.3,47.2,{top:WALK,openings:[[s.at(5.8),41,'rect',1.1,1.5,1.2],[w.at(8.8),41.2,'pointed',1.8,2.7,1.6],[w.at(8.4),44.7,'round',2.6,2.3,1.6],[e.at(9),40.7,'pointed',6,5.4,3.4],[n.at(4),42,'rect',.5,1.6,.9]]}))
    wedges(w,8.8,41.2,1.8,2.7,{wide:.45,out:.07});wedges(e,9,40.7,6,5.4,{wide:.6,out:.08,legs:false})
    made(()=>c.wall(U,48.5,{rag:.7,step:1.7,inner:[grow(U,-1.2)],foot:45.4}))
    // Steps of the broken wall in the south and north.
    for(const [f,sg] of [[S,1],[N,0]])for(let i=0;i<6;i++){const a=11.3+i*.95,q=46.2-i*1.05,v0=sg?a:f.long-a-1.1;made(()=>k.solid(R(f,v0,v0+1.1,-2.4,0),40.2,q-roll()*.4,{top:WALK}))}
    made(()=>c.wall(r,41,{rag:.6,step:1.6,inner:[inset(r,1.6)],foot:40}))
    for(const f of F){for(let y=28.2,i=0;y<34;y+=1.25,i++)for(let v=(i%2)*1.3;v+1.2<f.long;){const l=Math.min(f.long-v,2.1+roll()*2.2);loose(['#c9b691','#bba67f','#d2c3a0','#b09c78'][Math.floor(roll()*4)],ASHLAR,()=>block(f,v+.06,v+l-.06,y+.05,y+1.18,.12));v+=l}worn(f,34.4,40,1.6,undefined,.62,[[4.9,9.8,33,37.4]])}
    for(const f of G)worn(f,41,46.6,1.4,undefined,.62,f===w?[[6.8,10.6,40.8,47.3]]:f===e?[[5,13,40,47]]:f===s?[[4.8,6.8,40.6,42.8]]:[[3.4,4.6,41.6,44]])
    loose('#6f7376',IRON,()=>{const P=U.map(([x,z])=>[x*.94-.1,z*.94]);P.forEach((p,i)=>{const q=P[(i+1)%4];for(const h of [48.9,49.5])k.beam([p[0],h,p[1]],[q[0],h,q[1]],.05);k.beam([p[0],47,p[1]],[p[0],49.5,p[1]],.06)})})
    c.flag(1.6,6.6,47.1,5,[['#c8323a',0,.25],['#f3f0ea',.25,.75],['#c8323a',.75,1]],[2,1.3])
  })
  named(['South-western tower','Südwestturm'],['This tower was mended with pale blocks from ancient buildings, so it shines out from the rest. Most of its battlements still stand.','Dieser Turm wurde mit hellen Blöcken antiker Bauten ausgebessert und hebt sich deshalb leuchtend ab. Die meisten seiner Zinnen stehen noch.'],()=>{
    const r=[[-26.6,19.5],[-27,27.6],[-18.3,27.5],[-18.1,18.8]];tower(r,20,37.8,{wins:[[0,1,.6,31,.35,1.5],[-1,0,.5,30,.3,1.4]],rag:.3,merlons:2.2,n:5,ink:'#cdc3ab',inks:[PALE,'#e6dfcd','#cfc3a4','#efe9db',DARK]})
  })
  named(['Western wall','Westmauer'],['The wall between the two western towers is double: two faces of cut stone with rubble between them. Shafts of Roman columns lie across it like bolts and hold it together.','Die Mauer zwischen den beiden Westtürmen ist doppelt: zwei Schalen aus Quadern mit Bruchstein dazwischen. Schäfte römischer Säulen liegen quer darin wie Bolzen und halten sie zusammen.'],()=>{
    const f=face([-25.8,-13.6],[-25.3,19.6]);made(()=>k.solid(R(f,0,f.long,-8,0),20,33.6,{top:WALK}),'#b3a17d');made(()=>c.line(f.at(0,-.5),f.at(f.long,-.5),.9,34.3,{rag:.4,step:1.6,foot:33.2}),'#b3a17d');worn(f,24.4,33.2,3.4,['#c2b08a','#9b8a69','#a8956f','#d3c7a8'],.62,[[8.6,9.4,29.8,31.6],[20.6,21.4,29.8,31.6]]);c.discs(f,[4,8.4,13,17.6,22,26.4,30].flatMap((v,i)=>[[v,25.6+(i%2)*.5,.3],[v+1.6,28.6-(i%3)*.4,.27]]))
    for(const v of [9,21])hole(f,v,30,.18,1.3);loose('#6f7376',IRON,()=>{for(let v=1;v<f.long;v+=3)k.beam(on(f,v,33.6,-1.6),on(f,v,34.8,-1.6),.05);k.beam(on(f,1,34.8,-1.6),on(f,f.long-1,34.8,-1.6),.05)})
  })
  named(['North-western tower','Nordwestturm'],['From here archers covered the bridge to the gate beside it. The tower stands a little askew to the walls.','Von hier aus deckten Bogenschützen die Brücke zum Tor daneben. Der Turm steht etwas schräg zu den Mauern.'],()=>{
    const r=[[-29.5,-25.9],[-27.9,-13.2],[-19.4,-14.6],[-21.2,-27.4]];tower(r,20,39,{wins:[[1,0,.65,34,1,2,'pointed'],[0,-1,.5,32,.25,1.6],[-1,0,.4,31,.25,1.6]],rag:.5,merlons:1.6,n:2.4})
    made(()=>k.solid(turn([[-20.4,-22.3],[-19.4,-14.8],[-12,-13],[-12,-23.4]]),20,34.6,{top:WALK}));made(()=>k.solid(turn([[-18,-15.4],[-17.8,-9.8],[-9,-11],[-9,-16]]),20,37.6,{top:WALK}))
  })
  named(['Gate and bridge','Tor und Brücke'],['The way in led over the ditch on this arch of stone, in the crossfire of two towers. Behind it a passage bends towards the court.','Der Weg hinein führte auf diesem Steinbogen über den Graben, im Kreuzfeuer zweier Türme. Dahinter knickt ein Gang zum Hof ab.'],()=>{
    const f=face([-9.7,-25.6],[-20.8,-25]),L=f.long;made(()=>k.plate(f.frame(L/2,-1),[[-L/2-.4,21],[-2.9,21],[-2.9,28.4],...point(0,2.9,28.4,31.8).slice(1,-1),[2.9,28.4],[2.9,21],[L/2+.6,21],[L/2+.6,33.4],[1,33],[-L/2-.4,33.2]],[],2.2));wedges(f,L/2,23,5.8,8.8,{wide:.55,out:.06,legs:false})
    const n=face([-9.9,-23.4],[-20.2,-22.2]);hole(n,3.2,33.2-3,1.2,2.2);c.discs(face([-20.6,-22.6],[-21.1,-27.2]),[[1.4,26.4,.27],[3.2,27.6,.27],[2,29,.25]]);
    // Later wall that carried the road to the town.
    const q=turn([[-16.6,-48.1],[-16.3,-42.1],[-3.6,-42.9],[-2.4,-76.9],[-7.6,-76.9],[-8.5,-48.7]]);made(()=>k.solid(q,18,31.4,{top:WALK}));for(const e of sides(q))if(e.long>4)worn(e,25,31,1.2);made(()=>k.solid(turn([[-9.4,-43.2],[-4.2,-43],[-5.2,-27.6],[-9.9,-26.8]]),18,32.6,{top:WALK}))
  })
  named(['Northern tower','Nordturm'],['A fifth tower in the middle of the northern wall protected the entrance from its other side.','Ein fünfter Turm in der Mitte der Nordmauer schützte den Eingang von der anderen Seite.'],()=>{tower([[-5.1,-19],[-5,-28.3],[-10.5,-27],[-9.6,-18]],20,36.4,{wins:[[0,-1,.5,31,.25,1.4]],rag:.6,n:2})})
  named(['Northern wall','Nordmauer'],['On this side the wall is best preserved, with slits for archers and rows of ancient columns that show as round discs. Vaulted halls lean against its inside; one shows the history of the excavations.','Auf dieser Seite ist die Mauer am besten erhalten, mit Schießscharten und Reihen antiker Säulen, die sich als runde Scheiben zeigen. Innen lehnen gewölbte Säle an ihr; einer zeigt die Geschichte der Ausgrabungen.'],()=>{
    const f=face([19.4,-22.9],[-5.1,-23.5]),L=f.long;made(()=>k.solid(turn([[19.4,-22.9],[-5.1,-23.5],[-9.6,-20],[-9,-11.6],[-.5,-12],[17.8,-11.1],[20,-14]]),20,35.4,{top:WALK}));made(()=>c.line(f.at(0,-.5),f.at(L,-.5),.9,36.1,{rag:.4,step:1.7,foot:35}));worn(f,24.6,35,3.2)
    for(const v of [4.4,9.8,15.4,21])hole(f,v,31,.18,1.9);hole(f,11.6,32.2,.6,.7);c.discs(f,[2.4,5,7.6,12,14.6,18.4,21.6].flatMap((v,i)=>[[v,25.4+(i%3)*.5,.32],[v+.7,27.4-(i%2)*.4,.3]]))
    const g=face([-9,-11.6],[17.8,-11.1]);for(const v of [4,10,16,22])hole(g,v,28.1,1.6,2.7);worn(g,29,35,.8)
  })
  named(['North-eastern tower','Nordostturm'],['The tower looks over the bed of an ancient street and the hill of the first city.','Der Turm blickt über eine antike Straße und den Hügel der ersten Stadt.'],()=>{const F=tower([[27.8,-16.4],[28,-24.9],[19.1,-25.3],[19.2,-16.2]],20,38,{wins:[[0,-1,.35,32.4,1.1,1.7],[0,-1,.75,32.6,.2,1.5],[1,0,.5,31,.25,1.6]],rag:.25,n:2.6,ink:'#ccb68a'});c.discs(near(F,0,-1),[[1.6,26.6,.3],[5,27.2,.3],[7,26,.28]])})
  named(['Eastern wall','Ostmauer'],['Little more than the foot of this wall and heaps of rubble are left after the destruction of 1190 and later quarrying for stone.','Von dieser Mauer blieben nach der Zerstörung von 1190 und späterem Steinraub kaum mehr als der Fuß und Schutthaufen.'],()=>{
    made(()=>{c.line([20,-16.4],[20,-2],2.2,34,{rag:.8,step:1.6,foot:20});c.line([20,-2],[20.2,10],2.2,31.6,{rag:1.2,step:1.6,foot:20});c.line([20.2,10],[20.3,18.6],2.2,30.4,{rag:1,step:1.6,foot:20})});worn(face([21.2,18],[21.1,-16]),24.6,29,1.6)
    c.fallen(40,()=>[22+roll()*4,-14+roll()*30],{size:[.3,.8]})
  })
  named(['South-eastern tower','Südostturm'],['Half of this tower has fallen. What stands is of pale stone from the ancient city.','Die Hälfte dieses Turms ist eingestürzt. Was steht, ist aus hellem Stein der antiken Stadt.'],()=>{
    const r=[[20.1,24.7],[27.4,24.7],[27.1,17],[20.3,17]];tower(r,20,30.4,{rag:0,ink:'#cdc2a8',n:3,inks:[PALE,'#e6dfcd','#efe9db',DARK]})
    made(()=>{const s=face([20.2,24.7],[27.4,24.7]),e=face([27.4,24.7],[27.1,17]);for(let i=0;i<6;i++)k.solid(R(s,i*1.2,i*1.2+1.22,-1.5,0),30.2,31.4+i*.85-roll()*.3);for(let i=0;i<5;i++)k.solid(R(e,1.4+i*1.2,1.4+i*1.2+1.22,-1.5,0),30.2,35.4-i*.8-roll()*.3)},'#ded6c3')
    const s=face([20.2,24.7],[27.4,24.7]);worn(s,30.4,31.4,3,[PALE,'#efe9db'])
  })
  named(['Southern wall','Südmauer'],['A bank of earth from four thousand years of settlement still covers the outside of this wall.','Ein Hang aus Erde von viertausend Jahren Besiedlung bedeckt noch die Außenseite dieser Mauer.'],()=>{
    const f=face([-18.3,22.1],[20.2,21.7]);made(()=>{c.line(f.at(-.2,-1),f.at(9.8,-1),2,33.2,{rag:.3,step:1.6,foot:20});c.line(f.at(9.8,-1),f.at(26,-1),2,29.8,{rag:.7,step:1.6,foot:20});c.line(f.at(26,-1),f.at(38.4,-1),2,30.6,{rag:.9,step:1.6,foot:20})});worn(face([-18.3,22.1],[-8.4,22]),25.6,32.6,3);hole(f,3.4,29,.9,1.1)
    made(()=>k.solid(turn([[-18.2,13.6],[-10.4,13.6],[-10.4,20.4],[-18.2,20.4]]),20,33,{top:WALK}))
  })
  named(['Court and cistern','Hof und Zisterne'],['The court around the keep is narrow. Rain from the roofs ran into cisterns under it.','Der Hof um den Wohnturm ist schmal. Regen von den Dächern lief in Zisternen darunter.'],()=>{
    c.rooms([[[[-15.6,8],[-9.4,8],[-9.4,12.6],[-15.6,12.6]],1.4],[[[13.4,11],[18,11],[18.2,18],[13.6,18]],1.7],[[[-2,12],[6,12],[6,18],[-2,18]],1.1]])
    for(let i=0;i<10;i++)person(-16+roll()*7,-8+roll()*14,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]});for(let i=0;i<14;i++){const a=i%2,x=a?13+roll()*4:-16+roll()*8,z=-9+roll()*26;if(within(INNER,x,z)&&apart(INNER,x,z)>1)tree(x,z,{h:.8+roll()*1.4,kind:'bush',ink:'#7a8a4c'})}
    made(()=>{for(let i=0;i<7;i++)k.solid(turn([[12.2+i*.6,-8],[12.8+i*.6,-8],[12.8+i*.6,-5.6],[12.2+i*.6,-5.6]]),25,28.3+(6-i)*.42)})
  })

  // The ancient city around the castle: low walls, the theatre, columns, tombs and ramparts, placed by the map.
  named(['Ruins of ancient Byblos','Ruinen des antiken Byblos'],['People have lived on this hill for about 7000 years. Archaeologists laid bare huts of the Stone Age, temples and royal tombs of the Phoenicians, a Roman theatre and a street of columns. They began in the 1920s; the city has been World Heritage since 1984.','Auf diesem Hügel leben seit etwa 7000 Jahren Menschen. Archäologen legten Hütten der Steinzeit, Tempel und Königsgräber der Phönizier, ein römisches Theater und eine Säulenstraße frei. Sie begannen in den 1920er-Jahren; seit 1984 ist die Stadt Welterbe.'],()=>{
    const s=([x,z])=>[x-88,z+38.5],free=(x,z)=>!within(OUT,x,z)&&apart(OUT,x,z)>7
    c.rooms([[[[5.5,14.8],[27.7,53.8],[51.2,41.4],[54.1,47.1],[68.6,40.1],[63.3,26.5],[54,30.3],[47.6,14.5],[31.8,15],[19.9,20.7],[14.1,9.7]].map(s),1.3],[[[-46.9,83.9],[-25.3,81.9],[-24.2,73.2],[-.8,70.7],[3.8,62.1],[1.5,42.2],[-23,45.2],[-22.5,57],[-49.2,59.6]].map(s),1.2]],{thick:1.4,ink:'#bcae90'})
    made(()=>{const r=turn([[-33.1,6.5],[-33.5,-.5],[-69,-.2],[-102.2,-6.5],[-103.7,-.6],[-69.4,6.6]]);c.wall(r,(x,z)=>ground(x,z)+2,{rag:1,step:2.4,inner:[inset(r,.2)],foot:16})},'#b3a486',RUBBLE)
    let n=0;for(let i=0;i<400&&n<74;i++){const x=-175+roll()*215,z=-20+roll()*150,w=3+roll()*5,d=3+roll()*4,a=(roll()-.5)*.5+.45,C=Math.cos(a),D=Math.sin(a),r=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([p,q])=>[x+p*C-q*D,z+p*D+q*C]);if(r.some(([p,q])=>!free(p,q)||!within(COAST,p,q)||apart(COAST,p,q)<16||within([[-160,40],[-122,40],[-122,84],[-160,84]],p,q)||(p>-40&&p<-27&&q<36)))continue;n++;c.rooms([[r,.5+roll()*1.2]],{thick:.7,rag:.5,ink:['#bcae90','#ada083','#c8bb9f'][n%3]});if(n%3===0)c.rooms([[[r[0],[(r[0][0]+r[1][0])/2,(r[0][1]+r[1][1])/2],[(r[2][0]+r[3][0])/2,(r[2][1]+r[3][1])/2],r[3]],.7]],{thick:.6,rag:.4,ink:'#b8aa8c'})}
    // Theatre: a third of the Roman one, moved to the edge of the sea.
    const [tx,tz]=[-144.5,61],y=Math.min(ground(tx,tz),ground(tx+10,tz))+.3;for(let i=0;i<5;i++){const r0=7+i*1.7,r1=r0+1.75;made(()=>k.solid(turn([...Array.from({length:19},(_,j)=>{const a=(-84+j*9.3)*Math.PI/180;return [tx+Math.cos(a)*r1,tz+Math.sin(a)*r1]}),...Array.from({length:19},(_,j)=>{const a=(84-j*9.3)*Math.PI/180;return [tx+Math.cos(a)*r0,tz+Math.sin(a)*r0]})]),y-6,y+.5+i*.5),'#d3cab6',ASHLAR)}loose('#cbbd9c',PAVING,()=>k.lid(turn(Array.from({length:19},(_,j)=>{const a=(-90+j*10)*Math.PI/180;return [tx+Math.cos(a)*7.1,tz+Math.sin(a)*7.1]})),y+.06))
    // Standing columns of the Roman street.
    const col=(x,z,h)=>{const b=ground(x,z);made(()=>{k.solid(turn([[x-.6,z-.6],[x+.6,z-.6],[x+.6,z+.6],[x-.6,z+.6]]),b-1,b+.4);k.cone(x,z,.42,.36,b+.35,b+h,14);k.cone(x,z,.36,.6,b+h-.02,b+h+.7,12)},'#c9b8a8',PLAIN);return b+h+.7}
    const A=[-95.8,22.4],B=[-90.6,31.8];let t0=0;for(let i=0;i<6;i++){const x=A[0]+(B[0]-A[0])*i/5,z=A[1]+(B[1]-A[1])*i/5,t=col(x,z,i===3?4.6:5.8);if(i<2)t0=Math.max(t0,t)}made(()=>{const f=face(A,[A[0]+(B[0]-A[0])/5,A[1]+(B[1]-A[1])/5]);k.solid(R(f,-.5,f.long+.5,-.45,.45),t0-.05,t0+.8)},'#d8ceb8',PLAIN)
    for(let i=0;i<34;i++){const x=38+roll()*34,z=-62+roll()*46,b=ground(x,z),a=.6+roll()*.3,l=1+roll()*2;loose(['#d5ccba','#c4b9a2','#e0d8c8'][i%3],PLAIN,()=>k.beam([x-Math.cos(a)*l,b+.35,z-Math.sin(a)*l],[x+Math.cos(a)*l,b+.35,z+Math.sin(a)*l],.7))}
    for(const [x,z,w] of [[-70,72,3.4],[-62,82,3],[-74,86,3.2],[-52,76,3]]){const b=ground(x,z);made(()=>c.wall(round(x,z,w,10),(p,q)=>ground(p,q)+.7,{rag:.3,step:1.4,inner:[round(x,z,w-.6,10)],foot:b-2}),'#b5a78a',RUBBLE);loose('#5b5142',PLAIN,()=>k.lid(round(x,z,w-.5,10),b+.22))}
  })
  const PATH={ink:'#d3c5a2',kind:EARTH};c.path([[30,-30.6],[31.7,25.2],[-4.8,33],[-17.5,31.5],[-33,31]],2.6,PATH);c.path([[31.7,25.2],[42.5,25.8],[53.2,20],[66.4,4.5],[81.9,4],[90.8,-12.3],[102.3,-27]],2.6,PATH);c.path([[-29.5,-80.4],[-24.2,-80.1],[-25.4,-55.8],[-32,-36.9],[-36,-14],[-36,20],[-33,31]],2.6,PATH)
  c.path([[-70.1,-38.7],[-104.9,-37.4],[-138.7,-40.8],[-153.6,-36.4],[-158.7,-20.4],[-148.6,-9],[-139.5,.1],[-127.9,17.4],[-114.4,29.4],[-106.1,44.4],[-105.5,61.1]],2.4,PATH);c.path([[-36,24],[-60,30],[-92,20],[-114.4,29.4],[-133,28],[-140,42]],2.2,PATH)
  c.path([[38.6,109.8],[24.2,109.9],[-.1,105.8],[-7.3,107.9],[-18.5,115.1]],2.4,PATH)
  for(let i=0;i<30;i++){const [x,z]=[[-35,-10],[-30,33],[31,0],[-60,30],[-110,24]][i%5];person(x+roll()*5-2.5,z+roll()*9-4,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})}
  // Scrub, oleander, cypresses, palms.
  for(let i=0;i<620;i++){const x=-185+roll()*260,z=-70+roll()*230;if(within(OUT,x,z)||apart(OUT,x,z)<1.6||!within(COAST,x,z)||apart(COAST,x,z)<5||(x>28&&x<35&&z<28&&z>-32)||(z<-26&&x<-1&&x>-22))continue;const big=i%14===0;tree(x,z,{h:big?3+roll()*4:.5+roll()*1.3,kind:big?(i%28?undefined:'cypress'):'bush',ink:big?['#4f6b36','#5f7a3c'][i%2]:['#8a9258','#a39b62','#7a8a4c','#b0a469','#c05c80'][i%23===3?4:i%4]})}
  for(const [x,z,h] of [[-52,2,11],[-48,20,8]])tree(x,z,{h,kind:'cypress',ink:'#3f5a34'});for(const [x,z] of [[-30,-34],[-22,31],[2,25],[40,-12],[-44,-30]])palm(x,z,2.4+roll()*3)
  // The Ottoman house at the edge of the cliff.
  named(['House by the sea','Haus am Meer'],['A Lebanese house of the 19th century, left alone when the houses around it were cleared for the excavations.','Ein libanesisches Haus des 19. Jahrhunderts. Es blieb stehen, als man die Häuser ringsum für die Ausgrabungen abtrug.'],()=>{
    const x=-176,z=92,r=turn([[x-8,z-6],[x+8,z-6],[x+8,z+6],[x-8,z+6]]),y=Math.min(...r.map(p=>ground(...p)))+.4,F=sides(r);made(()=>k.solid(r,y-3,y+8,{openings:F.flatMap(f=>[.2,.4,.6,.8].flatMap(t=>[[f.at(f.long*t),y+4.6,'round',1,2.2,.5,'frame'],[f.at(f.long*t),y+1,'rect',.9,1.5,.5,'frame']]))}),'#c39a68');loose('#b4553a',TILES,()=>{const e=[[x-8.6,z-6.6],[x+8.6,z-6.6],[x+8.6,z+6.6],[x-8.6,z+6.6]],a=[x-2.4,y+11.4,z],b=[x+2.4,y+11.4,z],p=i=>[e[i][0],y+7.95,e[i][1]];k.quad(p(1),p(0),a,b);k.quad(p(3),p(2),b,a);k.tri(p(2),p(1),b,[p(2),p(1),b].map(q=>[q[2],q[1]]));k.tri(p(0),p(3),a,[p(0),p(3),a].map(q=>[q[2],q[1]]))})
  })
  named(['Mosque','Moschee'],['The mosque with its blue dome stands beside the way from the castle to the old harbour.','Die Moschee mit ihrer blauen Kuppel steht am Weg von der Burg zum alten Hafen.'],()=>{
    const x=-34,z=-104,y=ground(x,z),r=turn([[x-7,z-6],[x+7,z-6],[x+7,z+6],[x-7,z+6]]);made(()=>{k.solid(r,y-3,y+6.4,{top:WALK,openings:sides(r).flatMap(f=>[.25,.5,.75].map(t=>[f.at(f.long*t),y+1.4,'pointed',1.1,2.8,.5,'frame']))});k.cone(x,z,3.4,3.4,y+6.3,y+7.4,20);k.cone(x-8.4,z+4,1.1,1,y-2,y+12,12);k.cone(x-8.4,z+4,1.5,1.5,y+11.9,y+12.5,12);k.cone(x-8.4,z+4,.8,.7,y+12.4,y+15,12)},'#dccba4');loose('#4a8fc4',PLAIN,()=>{for(let i=0;i<5;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10;k.cone(x,z,3.5*Math.cos(a),3.5*Math.cos(b),y+7.4+2.8*Math.sin(a),y+7.4+2.8*Math.sin(b),20)}})
  })
  const ROCK=['#b9ab92','#a89a80','#cbbfa6','#93866f'];for(let i=0;i<COAST.length;i++){const a=COAST[i],b=COAST[(i+1)%COAST.length];if(Math.hypot(...a)>420||Math.hypot(...b)>420)continue;const f=face(a,b);for(let v=0;v<f.long;v+=2.6){const [x,z]=f.at(v,(roll()-.5)*8);c.rock(x,z,.9+roll()**2*2.6,ROCK[Math.floor(roll()*4)],-.6+roll()*1.4)}}
  for(let i=0;i<16;i++){const x=-280+roll()*50,z=-225+roll()*60;if(!within(COAST,x,z)&&apart(COAST,x,z)>3)c.boat(x,z,0,roll()*360)}
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:.2,clear:(x,z)=>within(OUT,x,z)||apart(OUT,x,z)<8||within([[-16.6,-48.1],[-16.3,-26],[-3,-26],[-2,-78],[-8,-78]],x,z)||Math.hypot(x+34,z+104)<11,tree,trees:560,ground:'#b8ae98',street:'#96928a',walls:['#d9c39a','#cdb48a','#e4d9c2','#c9b089'],roofs:[['#b4553a',TILES]],flat:[['#d9d0bd',PLAIN],['#cfc3aa',PLAIN],['#b4553a',PLAIN]]})
}

export const castle={
  id:'byblos',name:['Byblos Castle','Burg Byblos'],place:['Byblos (Jbeil), Lebanon','Byblos (Dschubail), Libanon'],spot:[35.646455,34.119847],zero:0,dem:'byblos',usual:2018,seed:73,reach:420,
  soil:{uGrass:'#9c9a5e',uDry:'#c2a972',uSoil:'#b89f74',uRock:'#b3a68c',uTree:'#66784a'},sun:[232,42],air:['#4f90d8','#dfe8ee'],haze:.0001,sea:{y:0,ink:'#1f6285'},
  stages:[[2018,['About 2018','Um 2018'],['The castle as photographs from about 2005 to 2018 show it.','Die Burg, wie Fotografien von etwa 2005 bis 2018 sie zeigen.']]],
  home:[[0,33,4],236,11,128],cover:[[-2,33,4],238,9,112],mini:{view:[[0,30,4],236,30,190],foot:8},table:[-6,4,72,236],
  sights:[
    [['From the south-west','Von Südwesten'],[-10,33,8],222,5,92],[['Western wall with ancient columns','Westmauer mit antiken Säulen'],[-26,31,2],262,4,46],[['Keep','Wohnturm'],[0,38,1],292,16,62],[['Gate and bridge','Tor und Brücke'],[-14,29,-22],336,8,36],[['Northern wall','Nordmauer'],[8,30,-22],30,4,44],[['The broken hall of the keep','Der offene Saal des Wohnturms'],[2,41,1],82,14,54],[['Theatre and Roman columns','Theater und römische Säulen'],[-128,22,50],100,20,86],[['Castle, ruins and sea','Burg, Ruinen und Meer'],[-60,20,20],62,26,330]
  ],
  cuts:[],
  story:[['Crusaders under Raymond of Toulouse took Byblos in 1102 or 1104 with ships from Genoa. The Genoese family Embriaco received the town, called Gibelet, and built the castle with stones and columns of the ancient city. Saladin won it in 1187 and had parts torn down in 1190; from 1197 the Embriaco ruled again until the end of the 13th century. Later garrisons repaired it, and in 1369 it held off a fleet from Cyprus. In the 1920s archaeologists began to uncover the much older cities around its walls.','Kreuzfahrer unter Raimund von Toulouse nahmen Byblos 1102 oder 1104 mit Schiffen aus Genua ein. Die genuesische Familie Embriaco erhielt die Stadt, die nun Gibelet hieß, und baute die Burg aus Steinen und Säulen der antiken Stadt. Saladin gewann sie 1187 und ließ 1190 Teile abreißen; ab 1197 herrschten die Embriaco wieder, bis zum Ende des 13. Jahrhunderts. Spätere Besatzungen besserten sie aus, und 1369 wehrte sie eine Flotte aus Zypern ab. In den 1920er-Jahren begannen Archäologen, die viel älteren Städte rings um ihre Mauern freizulegen.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The outlines of the castle and of the largest ancient ruins are from OpenStreetMap. Heights were read from photographs and are good to about two metres; the northern and eastern sides are less certain. The low walls of the excavation are drawn freely, only the theatre, the column street, the ramparts and two temples lie where the map has them. The place of the house by the sea and of the mosque is approximate. The vaulted rooms inside the castle are not drawn.','Die Umrisse der Burg und der größten antiken Ruinen stammen aus OpenStreetMap. Die Höhen wurden aus Fotografien abgelesen und stimmen auf etwa zwei Meter; Nord- und Ostseite sind unsicherer. Die niedrigen Mauern der Ausgrabung sind frei gezeichnet, nur Theater, Säulenstraße, Stadtmauer und zwei Tempel liegen dort, wo die Karte sie zeigt. Die Lage des Hauses am Meer und der Moschee ist ungefähr. Die gewölbten Räume in der Burg sind nicht gezeichnet.'],
  sources:[['Byblos Ruins: Byblos Castle','https://byblosruins.com/castle'],['Crusader Atlas: Byblos Castle (Gibelet)','https://crusaderatlas.com/sites/byblos-castle-gibelet/'],['Byblos Castle, Lebanon','https://ermakvagus.com/Asia/Lebanon/Byblos%20Castle/Byblos%20Castle.htm'],['OpenStreetMap','https://www.openstreetmap.org/#map=18/34.1198/35.6465'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Byblos_Castle']],
  land,build
}
