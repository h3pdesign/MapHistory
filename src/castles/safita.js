import {EARTH,frame,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/safita.js'

// Safita, the Chastel Blanc of the Templars. The tower was placed after a satellite picture, its fronts after photographs, the lost
// walls after an old plan that was turned to fit. Level 0 is the square before the western door.
const town=flat(townOf(around))
const E=[.9969,-.0785],S=[.0785,.9969],T=(u,v)=>[E[0]*u+S[0]*v,E[1]*u+S[1]*v],BASE=[T(-16.2,-9.1),T(16.2,-9.1),T(16.2,9.1),T(-16.2,9.1)],TOP=[T(-15.9,-8.8),T(15.9,-8.8),T(15.9,8.8),T(-15.9,8.8)]
const YARD=[[-29,-13],[-14,-15],[20,-15],[23,4],[20,12],[-14,16],[-29,15]]
const OUTER=[[62.1,-29.7],[53.4,-32.1],[16.9,-32.9],[-9.1,-28.8],[-30.1,-26.8],[-46.2,-21.1],[-57.4,-13.6],[-66.9,1.8],[-65,28],[-55.8,39.6],[-45.7,44.4],[-31.4,53.6],[-11.1,54.2],[-1,54.4],[14.4,51.2],[33.4,42.1],[57.4,22.1],[65.7,15.8]]
export function land(x,z,natural){
  if(within(YARD,x,z))return x>-10?-Math.max(0,x+10)*.06:0
  const d=apart(YARD,x,z),yard=-Math.max(0,Math.min(33,x+10))*.06,near=yard-Math.max(0,d-3)*(x>10?.17:.1)
  const t=Math.min(1,Math.max(0,(d-22)/60));return near+(Math.min(natural,3)-near)*t*t*(3-2*t)
}

export function build(k,ground){
  const {u,named,made,R,mass,arch,block,loose,fallen,path,person,tree,hole,wall,line,palm,roll}=crusader(k,ground,{stone:'#cfc0a0',trim:'#dfd2b4',roof:'#c9c0ac'})
  const PALE='#d3c5a6',GREY='#a39c8c',OLD='#bdae8e',N=face(BASE[1],BASE[0]),W=face(BASE[0],BASE[3]),Z=face(BASE[3],BASE[2]),O=face(BASE[2],BASE[1])
  const up=f=>face(f===N?TOP[1]:f===W?TOP[0]:f===Z?TOP[3]:TOP[2],f===N?TOP[0]:f===W?TOP[3]:f===Z?TOP[2]:TOP[1]),[n,w,s,o]=[N,W,Z,O].map(up)

  named(['Great tower','Großer Turm'],['The Templars rebuilt their White Castle, Chastel Blanc, as one huge tower, probably after the earthquake of 1202. It is about 32 metres long, 18 wide and 28 high, with walls more than three metres thick. Below is a church, above it a hall for the garrison, on top a platform from which Tortosa and the hills towards Krak could be watched.','Die Templer bauten ihre Weiße Burg, Chastel Blanc, als einen einzigen riesigen Turm neu, wohl nach dem Erdbeben von 1202. Er ist etwa 32 Meter lang, 18 breit und 28 hoch, mit mehr als drei Meter starken Mauern. Unten liegt eine Kirche, darüber ein Saal für die Besatzung, oben eine Plattform, von der man Tortosa und die Berge zum Krak hin beobachten konnte.'],()=>{
    const open=(f,v,y,a,h,d=1.4,kind='segment')=>[f.at(v),y,kind,a,h,d,'dark']
    made(()=>k.solid(BASE,-6,19.7,{openings:[open(W,8.7,1.7,1.5,2.55,1.3),open(W,8.95,12,1.9,4.7,1.1),open(O,9.1,12.8,1,2.6,1.6),open(Z,11.4,12.6,1,2.7,1.6),open(Z,21,12.6,1,2.7,1.6),open(N,11.4,12.6,1,2.7,1.6),open(N,21,12.6,1,2.7,1.6)]}),PALE)
    made(()=>k.solid(TOP,19.7,27.4,{top:['#cbc4b2',PAVING],openings:[open(w,5.3,20.7,.62,2,1.6),open(w,11.9,21,.24,1.5,1),...[4.6,12.3,19.6,27].map(v=>open(s,v,21,.24,1.5,1)),...[4.6,12.3,19.6,27].map(v=>open(n,v,21,.24,1.5,1)),open(o,5.4,21,.24,1.5,1),open(o,12.4,21,.24,1.5,1)]}),PALE)
    // Edge where the upper half steps back, dark streaks of the rain, holes of the scaffold.
    loose(GREY,PLAIN,()=>{for(const f of [N,W,Z,O])block(f,0,f.long,19.55,19.72,.05)})
    const streak=(f,v,a,y0,y1,ink)=>loose(ink,PLAIN,()=>k.plate(f.frame(v,.012),[[-a*.3,y0],[a*.25,y0+.6],[a*.5,y1],[-a*.5,y1]],[],.05))
    for(const f of [n,w,s,o])for(let i=0;i<f.long/2.6;i++){const v=1.3+i*2.6+roll()*.9;if(v<f.long-1)streak(f,v,.2+roll()*.5,20+roll()*4,27.35,['#c4b69a','#bfb196','#c9ba9b'][i%3])}
    for(const f of [N,W,Z,O])for(let i=0;i<f.long/4-.5;i++)for(const y of [5.4,10.6,16.8])hole(f,Math.min(f.long-1,2+i*4+roll()),y+roll()*.6,.16,.18)
    // Big stones with a rough face in the lowest courses.
    for(const f of [N,W,Z,O])for(let y=-1.6,j=0;y<4;y+=.72,j++)for(let v=.05+(j%2)*.5;v<f.long-1.5;){const a=.9+roll()*.9;if(roll()<.42&&!(f===W&&v+a>7.4&&v<10&&y+.7>1))loose(['#c6b594','#d9ccb0','#bcab8b'][j%3],PLAIN,()=>block(f,v,v+a-.06,y,y+.66,.05+roll()*.05));v+=a}
    // Frames of door and windows.
    loose('#dfd2b4',PLAIN,()=>{arch(W,8.7,1.7,3.5,.75,.34,.05,8,12,170);arch(W,8.95,12,15.3,.95,.42,.06,8,12,170);block(W,7.6,10.3,11.7,12,.14)})
    for(const f of [Z,N,O])for(const v of f===O?[9.1]:[11.4,21])loose('#d8caa9',PLAIN,()=>arch(f,v,12.6,14.7,.5,.3,.04,6,12,170))
    loose('#3f3d3a',PLAIN,()=>{for(const v of [8.6,8.95,9.3])k.beam(...[12.1,15.6].map(y=>{const [x,z]=W.at(v,-.3);return [x,y,z]}),.05);for(const y of [13,14,15])k.beam(...[8.1,9.8].map(v=>{const [x,z]=W.at(v,-.3);return [x,y,z]}),.04)})
    loose('#6b523a',WOOD,()=>block(W,8,9.4,1.75,4.2,-.5,-.62))
    // The white pipe on the western front.
    loose('#e4e0d6',PLAIN,()=>k.beam(...[1.4,19].map(y=>{const [x,z]=W.at(13.6,.12);return [x,y,z]}),.16))
    // Chapel with its half dome, hall of two aisles on three pillars.
    const turn=94.5-90,F=(a,b)=>{const [x,z]=T(a,b);return frame(x,z,90-turn)},stone={ink:'#d5c6a2',kind:RUBBLE}
    u(stone,()=>{k.vault(F(-1.6,0),22.4,10.6,1.75,9.6,16.6,{ribs:3,inkRib:'#dfd2b4'});for(const v of [-2.95,2.95])k.vault(F(0,v),24.8,5.5,18,20.6,25.4,{ribs:4,groin:true,columns:true,inkRib:'#e0d4b8'})})
  })
  named(['Platform','Plattform'],['A few merlons with arrow slits are left on the edge of the roof. A stair in the wall leads up from the hall. Templars could signal from here to Krak and to their towers on the coast.','Auf dem Dachrand stehen noch einige Zinnen mit Schießscharten. Eine Treppe führt vom Saal herauf. Von hier konnten die Templer dem Krak und ihren Türmen an der Küste Zeichen geben.'],()=>{
    made(()=>wall(TOP,28.15,{rag:.35,step:1.6,inner:[[[-15.1,-8],[15.1,-8],[15.1,8],[-15.1,8]].map(p=>T(...p))],foot:27.1}),PALE)
    const bits=(f,list)=>{for(const [a,b,h] of list){made(()=>k.solid(R(f,a,b,-.02,-.74),27.9,h),PALE);if(b-a>1.6)hole(f,(a+b)/2,28.1,.14,.6)}}
    bits(w,[[0,2.2,28.9],[5.6,7.2,28.8],[10.1,11.6,28.9],[16.4,17.6,29.3]]);bits(o,[[0,1.8,29],[4.6,6.4,28.7],[9.4,11.2,28.9],[15.6,17.6,28.8]])
    bits(n,[[0,1.6,29],[4.2,6,29.1],[8.4,10.2,29.1],[12.6,14.4,28.9],[21,22.8,29],[30,31.8,29.1]]);bits(s,[[0,1.7,28.8],[7.2,9,28.9],[15.8,17.6,28.8],[24.4,26.2,29],[30,31.8,29.1]])
    made(()=>k.solid([T(4.4,4.4),T(10.8,4.4),T(10.8,7),T(4.4,7)],27.3,29.2,{top:['#b9ab8d',EARTH]}),PALE)
    loose('#2e2b27',PLAIN,()=>k.lid([T(-3.4,4.6),T(1.4,4.6),T(1.4,6.4),T(-3.4,6.4)],27.46));loose('#33312f',PLAIN,()=>{const p=[[-3.6,4.4],[1.6,4.4],[1.6,6.6],[-3.6,6.6]].map(q=>T(...q));for(let i=0;i<3;i++)for(const y of [27.95,28.45])k.beam([p[i][0],y,p[i][1]],[p[i+1][0],y,p[i+1][1]],.05);for(const q of p)k.beam([q[0],27.3,q[1]],[q[0],28.5,q[1]],.06)})
    loose('#c9c7c2',PLAIN,()=>{for(const [a,b,h] of [[-15,-7.6,4],[-14.4,0,6],[-15,7.8,5],[14.8,-7.6,4]]){const [x,z]=T(a,b);k.beam([x,27.3,z],[x,27.4+h,z],.07)}})
    for(const [a,b,h] of [[15.2,-7.9,1.3],[14,8.1,1.1],[6,-8.2,1],[-2,-8.2,.9],[-9,8.2,1],[3,8.2,.8]]){const [x,z]=T(a,b);tree(x,z,{h:h+.9,y:28,kind:'bush',ink:'#66763f'})}
  })
  named(['Church of Saint Michael','Kirche Sankt Michael'],['The ground floor is a church with a pointed vault and a round apse in the east. It has stayed a church: today the Greek Orthodox parish of the town prays here. A cistern cut into the rock below held water for a siege.','Das Erdgeschoss ist eine Kirche mit Spitztonne und runder Apsis im Osten. Sie ist eine Kirche geblieben: Heute betet hier die griechisch-orthodoxe Gemeinde der Stadt. Eine Zisterne im Fels darunter hielt Wasser für eine Belagerung bereit.'],()=>{
    // Steps to the door, between low walls with railings.
    const g=W.at(8.7,0),d=W.n;u({ink:'#cfc3aa',kind:PAVING},()=>{k.solid(R(W,6.4,11,2.2,0),-.6,1.68);k.stairs([g[0]+d[0]*6.2,g[1]+d[1]*6.2,0],[g[0]+d[0]*2.2,g[1]+d[1]*2.2,1.68],4.6)})
    loose('#33312f',PLAIN,()=>{for(const v of [6.5,10.9]){const p=(o,y)=>{const [x,z]=W.at(v,o);return [x,y,z]};k.beam(p(.2,2.6),p(2.2,2.6),.06);k.beam(p(2.2,2.6),p(6.2,.95),.06);for(const [o,y] of [[.2,1.65],[1.2,1.65],[2.2,1.65],[3.5,1.1],[4.9,.55],[6.2,0]])k.beam(p(o,y),p(o,y+.98),.05)}})
    for(const v of [4.6,5.4,3.6])tree(...W.at(v,1),{h:1.8,y:-.1,kind:'bush',ink:'#4f6a38'})
    loose('#e0cfb0',PLAIN,()=>k.solid(R(W,11.8,13.6,2.6,1),-.3,2.1))
  })
  named(['Remains of the inner ward','Reste der inneren Burg'],['A platform and an inner wall once surrounded the tower. Only pieces are left among the houses, among them the foot of a small tower in the south-west.','Einst umgaben eine Terrasse und eine innere Mauer den Turm. Zwischen den Häusern stehen nur noch Stücke, darunter der Fuß eines kleinen Turms im Südwesten.'],()=>{
    const free=(x,z)=>!town.houses.some(h=>within(h.rings[0],x,z)||apart(h.rings[0],x,z)<1.4),L=(a,b,t,h)=>{const f=face(a,b),n=Math.max(1,Math.round(f.long/5));for(let i=0;i<n;i++){const p=f.at(i*f.long/n),q=f.at((i+1)*f.long/n);if(free(...f.at((i+.5)*f.long/n)))made(()=>line(p,q,t,(x,z)=>ground(x,z)+h,{rag:.7,step:1.3,sink:1.6}),OLD,RUBBLE)}}
    L([-16,-15.4],[12,-17.4],1.4,1.2);L([20,-17],[21.6,10],1.6,1);L([-6.5,12],[-5,22],1.5,1.6);L([-33.8,14],[-33.1,22.6],2,2.4);L([-33.1,22.6],[-24.3,26.1],2,3);L([-24.3,26.1],[-6,24.4],2,1.8)
    fallen(26,()=>{const a=roll()*6.28;return [Math.cos(a)*(20+roll()*8),Math.sin(a)*(13+roll()*7)]},{size:[.25,.6]})
  })
  named(['Eastern gate and outer wall','Osttor und Außenmauer'],['An outer wall ran in an oval around the hill. Of it little more than one wall of the great entrance tower in the east still stands; elsewhere houses are built on its line. The course shown follows an old plan.','Eine äußere Mauer zog sich im Oval um den Hügel. Von ihr steht kaum mehr als eine Wand des großen Torturms im Osten; sonst sind Häuser auf ihre Linie gebaut. Der gezeigte Verlauf folgt einem alten Plan.'],()=>{
    const free=(x,z)=>!town.houses.some(h=>within(h.rings[0],x,z)||apart(h.rings[0],x,z)<1.8)
    for(let i=0;i<OUTER.length-1;i++){const f=face(OUTER[i],OUTER[i+1]),m=Math.max(1,Math.round(f.long/6));for(let j=0;j<m;j++){const c=f.at((j+.5)*f.long/m);if(free(...c)&&roll()<.62)made(()=>line(f.at(j*f.long/m),f.at((j+1)*f.long/m),1.8,(x,z)=>ground(x,z)+1.1,{rag:.35,step:1.4,sink:2.6}),OLD,RUBBLE)}}
    const y=ground(62,-8),g=face([63.4,1],[62,-15]);made(()=>k.solid(R(g,0,g.long,0,-2.6),y-2.5,y+7.2,{openings:[[g.at(8),y+.1,'segment',3.2,4,1.8,'dark']],top:['#b0a080',EARTH]}),PALE);made(()=>wall(R(g,0,g.long,0,-2.6),(x,z)=>y+8+(z<-8?1.2:0),{rag:.7,step:1.4,foot:y+6}),PALE)
    loose('#dfd2b4',PLAIN,()=>arch(g,8,y+.1,y+2.2,1.6,.5,.06,8,12,170))
  })

  // The square, lanes and the town around.
  loose('#c2b8a4',PAVING,()=>k.lid([[-28,-11],[-17.2,-11],[-16,11],[-28,12]],.05));path([[-28,2],[-40,11],[-52,4]],3.4)
  const G=['#5b6d3c','#6b7a48','#4f6338'],near=(x,z)=>within(YARD,x,z)||apart(YARD,x,z)<3
  for(const [x,z,h] of [[-24,-13,6],[-20,-15,7],[-12,-35,7],[2,-35,6],[8,-33,8],[18,-30,6],[27,-26,7],[36,-14,6],[38,6,6],[36,14,7],[-22,17,5],[-30,20,5]])tree(x,z,{h,ink:G[h%3]})
  for(const [x,z] of [[-22,13.4],[26,-3]])palm(x,z,6)
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-900,clear:near,tree,trees:360,ground:'#b4a88c',street:'#8f8a82',walls:['#ddd4c0','#cfc3aa','#e6dfd0','#d5c6a6','#c9bda5'],roofs:[['#c8c0b0',PLAIN]],flat:[['#cdc5b5',PLAIN],['#bdb4a2',PLAIN],['#d8d1c2',PLAIN],['#c0674a',PLAIN]]})
  for(let i=0;i<14;i++)i<4?person(...T(-10+i*5,-2+i),roll()*360,{y:27.42,coat:['#c9824a','#3f5a78','#e3ddd0'][i%3]}):person(-26+roll()*6,-9+roll()*18,roll()*360,{coat:['#3f5a78','#a44b3c','#e3ddd0','#54603f'][i%4]})
}

export const castle={
  id:'safita',name:['Chastel Blanc (Safita)','Chastel Blanc (Safita)'],place:['Safita, Syria','Safita, Syrien'],spot:[36.11712,34.82057],zero:381,dem:'safita',usual:2010,seed:61,reach:420,
  soil:{uGrass:'#8f9358',uDry:'#b3a878',uSoil:'#a58a66',uRock:'#b5ab98',uTree:'#5b6d3c'},sun:[214,42],air:['#5c97d8','#e6e6de'],haze:.0001,
  stages:[[2010,['About 2010','Um 2010'],['The tower and the town as photographs from before the war in Syria show them.','Turm und Stadt, wie Fotografien aus der Zeit vor dem Krieg in Syrien sie zeigen.']]],
  home:[[0,11,2],238,13,92],cover:[[0,12,1],234,9,78],mini:{view:[[0,10,0],236,28,130],foot:-6},table:[0,2,52,236],
  sights:[
    [['Western front with door','Westfront mit Tür'],[-16,12,1],266,2,44],[['Southern side','Südseite'],[1,13,9],176,8,56],[['Eastern front with window of the apse','Ostfront mit Fenster der Apsis'],[16,14,-1],86,8,46],[['Platform on the roof','Plattform auf dem Dach'],[0,28,0],220,38,48],[['Eastern gate','Osttor'],[62,-3,-7],94,10,34],[['On its hill','Auf seinem Hügel'],[0,4,0],150,15,300]
  ],
  cuts:[[['Through church and hall','Durch Kirche und Saal'],[.0785,.9969],-2.6,[[0,13,-1],176,3,54]]],
  story:[['A castle stood here from about 1112, under the counts of Tripoli. Nur ad-Din took and wrecked it around 1170, and the Templars built it up again. In 1188 Saladin passed it without taking it. The earthquake of 1202 did heavy damage; the tower of today probably dates from the years after it.','Seit etwa 1112 stand hier eine Burg der Grafen von Tripolis. Nur ad-Din nahm und zerstörte sie um 1170, die Templer bauten sie wieder auf. 1188 zog Saladin vorbei, ohne sie einzunehmen. Das Erdbeben von 1202 richtete schwere Schäden an; der heutige Turm stammt wohl aus den Jahren danach.'],['In February 1271 Sultan Baybars appeared before the walls on his way to Krak. The garrison left on the advice of the master of the order and withdrew to Tortosa. The town later grew over the walls, but the tower was never pulled down, for its church stayed in use.','Im Februar 1271 stand Sultan Baibars auf dem Weg zum Krak vor den Mauern. Auf Rat des Ordensmeisters zog die Besatzung nach Tortosa ab. Später wuchs die Stadt über die Mauern, doch der Turm wurde nie abgerissen, denn seine Kirche blieb in Gebrauch.']],
  themes:[['k',['Crusades','Kreuzzüge']],['é',['Knights Templar','Tempelritter']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The tower was placed after a satellite picture. Written sources give its height as 27 or 38 metres; photographs fit about 28. Door and windows of the west and east were read from photographs, good to about a metre. The windows of the northern side and the narrow slits at the level of the hall on the long sides are estimates, as are the sizes of the rooms inside; the apse is not drawn. The lines of the lost walls follow an old plan, how much of them still stands is our guess. Houses are from maps, their heights estimated.','Der Turm wurde nach einem Satellitenbild gesetzt. Schriftliche Quellen nennen 27 oder 38 Meter Höhe; zu den Fotografien passen etwa 28. Tür und Fenster im Westen und Osten wurden aus Fotografien abgelesen, auf etwa einen Meter genau. Die Fenster der Nordseite und die schmalen Scharten in Höhe des Saals an den Längsseiten sind geschätzt, ebenso die Maße der Räume innen; die Apsis ist nicht gezeichnet. Die Linien der verlorenen Mauern folgen einem alten Plan, wie viel davon noch steht, ist unsere Annahme. Häuser stammen aus Karten, ihre Höhen sind geschätzt.'],
  sources:[['Templar Fortifications in Outremer: Chastel Blanc','https://www.lundyisleofavalon.co.uk/templars/templars1/castelblanc.htm'],['Come to Syria: Safita','https://cometosyria.com/en/pages/Safita+Syria/89/38'],['Rome Art Lover: Safita','https://www.romeartlover.it/Safita.html'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Chastel_Blanc']],
  land,build
}
