import {ASHLAR,EARTH,frame,IRON,PAVING,PLAIN,RUBBLE,WOOD,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,round,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/beaufort.js'

// Beaufort on its crest above the Litani, as photographed in 2022, before the fighting of 2026. Walls after our plan of the castle, which
// follows the survey of 1877 and OpenStreetMap (ODbL). Level 0 lies 687 metres above the sea, a little below the upper castle.
const town=flat(townOf(around))
const UP=[[4.7,-79],[-5.9,-66.5],[-24.8,-41.3],[-34.6,-27.4],[-36,-17.7],[-27,4.9],[-12.1,7.7],[-1,8],[-2,-9.1],[.7,-19.5],[5.2,-23.7],[11,-42],[12.4,-60],[13.5,-75.8]]
const LOW=[[13.5,-75.8],[23.5,-83.7],[21.6,-90.4],[31.6,-97.5],[41.3,-97],[37.8,-72.9],[44.7,-72],[46.8,-67.6],[44.1,-63.9],[41,-63.1],[43.1,-39.1],[47,-31.3],[48,-7.6],[49.7,4],[47.4,7.9],[34,6.2],[31.8,15.7],[20.9,10.9],[8,10],[-1,8],[-2,-9.1],[.7,-19.5],[5.2,-23.7],[11,-42],[12.4,-60]]
const DITCH=[[14,14],[13.2,24],[-34.4,26],[-41,23],[-43,16],[-44,-6],[-46,-28],[-35.6,-46],[-12,-75],[-5.4,-70],[-27,-40.6],[-37.4,-27],[-38.8,-17],[-31,6],[-26,11],[-10,10.6],[2,20.6],[9,17.6]]
const KEEP=[[-13.1,-33.5],[-23.3,-19.6],[-34.2,-27.8],[-24.8,-41.3]]
const up=(x,z)=>5.6+1.8*Math.max(0,1-Math.hypot(x+22,z+30)/24)-2.4*Math.max(0,Math.min(1,(-z-52)/22)),low=(x,z)=>-10.6-Math.max(0,x-24)*.16-2.4*Math.max(0,Math.min(1,(-z-40)/40))
export function land(x,z,natural){
  // The cliff between the wards is drawn by itself, so the land keeps back from it.
  if(within(UP,x,z)){const e=apart(UP,x,z);return e<2.8&&x>-4&&z>-76?low(x,z):up(x,z)-(e<2.4?2.6:0)}
  if(within(LOW,x,z)){const e=apart(LOW,x,z);return low(x,z)-(x>30&&e<3?3:0)}
  if(within(DITCH,x,z))return -7.4-Math.max(0,-z-40)*.03
  const d=Math.min(apart(UP,x,z),apart(LOW,x,z)),n=natural
  // The crest falls away steeply under the outer wall in the east; the map's heights are too smooth there.
  if(x>8&&z<22){const t=Math.min(1,d/34);return (low(x,z)-9-d*.72)*(1-t)+Math.min(n,-16)*t}
  const t=Math.min(1,d/40);return Math.min(n,-1.6)*(1-t)+n*t
}

export function build(k,ground){
  const PALE='#d3c5a4',OLD='#bdb092',c=crusader(k,ground,{stone:PALE,trim:'#e3d8bd',roof:'#b3a67f'}),{u,named,made,loose,block,wall,line,mass,wedges,hole,R,sides,slits,fallen,person,tree,rock,roll,chance,rooms}=c,TOP=['#a9a06c',EARTH],ROCK=['#c1b8a5','#aea591','#cdc4b0','#a69d8a']

  named(['Keep','Wohnturm'],['The square keep is the oldest part, built by the crusaders after they took the hill in 1139. It was about 13 metres wide with walls almost three metres thick. Bombs and shells of the wars since 1976 tore it open; two broken corners stand like horns.','Der viereckige Wohnturm ist der älteste Teil. Die Kreuzfahrer bauten ihn, nachdem sie den Berg 1139 eingenommen hatten. Er war etwa 13 Meter breit, mit fast drei Meter dicken Mauern. Bomben und Granaten der Kriege seit 1976 rissen ihn auf; zwei zerbrochene Ecken ragen wie Hörner auf.'],()=>{
    const K=turn(KEEP),I=turn([[-17.7,-33.1],[-23.9,-24.6],[-29.9,-29.1],[-24.1,-37.2]]),F=sides(K),w=F.find(f=>f.n[0]<-.7),s=F.find(f=>f.n[1]>.7)
    made(()=>wall(K,[[-24.8,-41.3,15.6],[-27.4,-38,17.8],[-29.4,-35,16],[-31,-32.4,12.4],[-32.6,-30,12],[-34.2,-27.8,15.2],[-31,-25.4,16.8],[-27.6,-22.8,15.4],[-23.3,-19.6,12],[-18,-27,9.4],[-13.1,-33.5,8.6],[-18,-37,10.4]],{rag:1,step:.95,inner:[I],foot:-2,windows:[[-31.6,-31.4,8.9,.24,1.8,'rect',.3,.8],[-28.4,-23.4,8.6,.24,1.9,'rect',.3,.8],[-15.4,-30.4,6.6,1.3,2.3,'round']]}))
    for(const f of [w,s])for(let i=0;i<70;i++){const v=roll()*(f.long-1.3),y=1.6+Math.floor(roll()*16)*.62;loose(['#c4b594','#ddd1b4','#b5a686','#e2d8c0'][i%4],PLAIN,()=>block(f,v,v+.7+roll()*.6,y,y+.52,.07))}
    // Rubble shows in the torn walls, the fill of the ground floor lies inside.
    made(()=>k.solid(turn([[-18,-33],[-23.8,-25],[-29.6,-29.2],[-24,-36.8]]),-1,7.2,{top:TOP}),OLD,RUBBLE);fallen(34,()=>[-24+(roll()-.5)*9,-31+(roll()-.5)*8],{size:[.3,.8],y:7.2})
    loose('#6a6660',IRON,()=>k.beam([-27.4,14,-33],[-27.4,25,-33],.13))
  })
  named(['Upper castle','Obere Burg'],['The upper castle follows the crest for about 90 metres. The oldest walls are of smooth blocks, later ones of stones with a rough face. Most of it is a field of stones and grass.','Die obere Burg folgt dem Kamm etwa 90 Meter weit. Die ältesten Mauern bestehen aus glatten Blöcken, spätere aus Steinen mit rauer Stirn. Das meiste ist ein Feld aus Steinen und Gras.'],()=>{
    made(()=>{line([4.7,-79],[-5.9,-66.5],2.4,x=>7+2*chance(Math.round(x/3),1),{rag:.9,step:1.3,foot:-8});line([-5.9,-66.5],[-24.8,-41.3],2.4,(x,z)=>7.2+2.4*chance(Math.round(z/6),4),{rag:1,step:1.5,foot:-8});line([-34.4,-27.4],[-36,-17.7],2.2,8.6,{rag:.8,step:1.3,foot:-8});line([-36,-17.7],[-27,4.9],2.3,(x,z)=>6.6+2.8*chance(Math.round(z/5),7),{rag:1,step:1.4,foot:-8});line([-27,4.9],[-12.1,7.7],2.4,[[-27,5,9.4],[-20,6,6.8],[-12,8,8.6]],{rag:.9,step:1.2,foot:-8});line([-12.1,7.7],[-1,8],2.4,8.4,{rag:1,step:1.2,foot:-8})})
    // Eastern edge towards the lower ward.
    made(()=>{line([-.4,7],[-1.6,-9.1],1.8,[[0,7,9.8],[-1,-2,7],[-2,-9,8.6]],{rag:.8,step:1.1,foot:1});line([-1.6,-9.1],[.9,-19.5],1.8,8.2,{rag:1.1,step:1.1,foot:1});line([4.8,-24.5],[9.6,-42],1.6,(x,z)=>6.4+1.8*chance(Math.round(z/4),3),{rag:.8,step:1.2,foot:1})},OLD,RUBBLE)
    rooms([[[[-12,-14],[-3.4,-13],[-4.6,-1],[-13,-2.4]],2,5.4],[[[-15,-3],[-5,-1],[-6,6],[-16,4]],2.6,5.4],[[[-32,-16],[-24,-13],[-21,-3],[-28,-1]],1.8,5.6],[[[-14,-46],[-6,-52],[-.4,-45],[-8,-38]],1.6,5.6]],{ink:OLD,thick:1.1})
    // A concrete lookout of the last war on the ruins.
    made(()=>k.solid(R(face([-9,2],[-6,2.6]),0,3,-2.8,0),6,8.7,{top:['#9a978c',PLAIN]}),'#a3a094',PLAIN);made(()=>k.solid(R(face([-9.2,2.2],[-5.8,2.9]),0,3.4,-3.3,.2),9.6,9.85),'#8f8c82',PLAIN);loose('#5d574e',IRON,()=>{for(const [x,z] of [[-8.7,1.8],[-6.2,2.3],[-8.2,-.6],[-5.7,-.1]])k.beam([x,8.6,z],[x,9.7,z],.09)})
    c.path([[7,-66],[-3,-58],[-10,-44],[-12,-26],[-15,-12],[-18,0]],1.8,{ink:'#cdbf9c',kind:EARTH});for(let i=0;i<9;i++)person(-10+roll()*5,-46+i*4,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#54603f'][i%4]})
  })
  named(['Vaulted hall','Gewölbter Saal'],['The Knights Templar held Beaufort from 1260 to 1268 and are thought to have built this hall on the eastern side of the upper castle.','Die Tempelritter hielten Beaufort von 1260 bis 1268 und bauten vermutlich diesen Saal an der Ostseite der oberen Burg.'],()=>{
    const Q=[[1.8,-60.1],[9.5,-59.9],[8.8,-43.9],[1.7,-44.3]];made(()=>wall(turn(Q),[[2,-60,9.6],[9.5,-60,8.6],[9,-52,7.2],[8.8,-44,10.6],[2,-44,10.2],[2,-52,8.8]],{rag:.7,step:1.2,inner:[turn([[3.2,-58.6],[8.2,-58.5],[7.6,-45.4],[3.1,-45.6]])],foot:-1,windows:[[5.4,-44,4.2,1.6,2.9,'pointed'],[9.2,-54,4.8,.9,1.5,'pointed']]}));u({ink:'#c5b694',kind:RUBBLE},()=>k.vault(frame(5.5,-49,0),5.2,6.6,6.2,8.4,9.4))
  })
  named(['North tower','Nordturm'],['A large tower closed the northern end of the crest. Its lower walls stand on the bare rock.','Ein großer Turm schloss das nördliche Ende des Kamms ab. Seine unteren Mauern stehen auf dem nackten Fels.'],()=>{
    const N=turn([[21.6,-90.4],[23.5,-83.7],[10.1,-75.8],[3.3,-79.5],[5.9,-88.7],[13.7,-92.1]]);mass(N,-22,2.4,{left:[[21.6,-90,5.4],[23.5,-84,3.4],[10,-76,6.4],[3.3,-79.5,7.6],[6,-89,8.4],[13.7,-92,6.6]],rag:1,top:TOP,openings:[[[17,-79.8],-2.4,'pointed',1.8,3.2,2]]});slits(sides(N).find(f=>f.n[0]<-.8),-2,[2.4,7],1.5);rooms([[[[9,-87],[17,-86],[16,-81],[9,-81]],1.4,2.4]],{ink:OLD})
  })
  named(['Round tower','Rundturm'],['After Saladin had taken the castle in 1190, his successors strengthened the southern side with towers. A steep skirt of masonry protects this one from mines and rams.','Nachdem Saladin die Burg 1190 eingenommen hatte, verstärkten seine Nachfolger die Südseite mit Türmen. Ein steiler Mantel aus Mauerwerk schützt diesen hier vor Minen und Rammböcken.'],()=>{
    const [x,z]=[4.1,14.2],T=round(x,z,4.7,28);made(()=>{const a=round(x,z,8.4,28),b=round(x,z,4.7,28);for(let i=0;i<28;i++){const j=(i+1)%28;u({loose:true,ink:i%5?PALE:OLD,kind:ASHLAR},()=>k.quad([a[i][0],-13,a[i][1]],[a[j][0],-13,a[j][1]],[b[j][0],-.4,b[j][1]],[b[i][0],-.4,b[i][1]]))}wall(T,[[x,z+4.7,8.6],[x-4.7,z,9.6],[x+4.7,z,6.2],[x,z-4.7,8]],{rag:1.1,step:.9,inner:[round(x,z,2.7,20)],foot:-13,windows:[[x+1,z+4.6,2.4,.24,1.5,'rect',.3,.8],[x-4,z+2.6,2.6,.24,1.5,'rect',.3,.8]]});k.solid(round(x,z,2.9,16),-6,3,{top:TOP})})
    const S=turn([[-24.6,10],[-16.4,11.6],[-10,12.2],[2.6,10.4],[2,5],[-24.4,2]]);mass(S,-9,4.4,{left:[[-24,10,7],[-10,12,5.4],[0,10,8]],rag:.8,top:TOP});slits(face([-24.6,10],[-16.4,11.6]),-1,[2,6],1.4)
    // Smooth talus of the south-western corner.
    const p=[[-37.8,-17],[-31.4,5.4],[-26.4,11.6]],q=[[-43.4,-16],[-37.6,9],[-28.6,17.4]];for(let i=0;i<2;i++)for(let r=0;r<3;r++){const g=(j,s)=>[p[j][0]+(q[j][0]-p[j][0])*s,4-11.6*s,p[j][1]+(q[j][1]-p[j][1])*s];loose(['#cbbd9b','#d6caac','#c0b18f'][(i+r)%3],ASHLAR,()=>k.quad(g(i,(r+1)/3),g(i+1,(r+1)/3),g(i+1,r/3),g(i,r/3)))}
  })
  named(['Lower ward','Unterer Hof'],['The lower ward lies on a ledge of the rock on the eastern side, more than ten metres below the crest. The way in led through it, past the arrow slits. Vaulted halls lined its outer wall.','Der untere Hof liegt auf einem Felsabsatz der Ostseite, über zehn Meter unter dem Kamm. Durch ihn führte der Weg hinein, vorbei an den Schießscharten. Gewölbte Säle säumten seine Außenmauer.'],()=>{
    const P=[[21,-91],[31.6,-97.6],[41.2,-97],[37.8,-73]],Q=[[41,-63.4],[43.1,-39.1],[47,-31.3],[48,-7.6],[49.6,4],[47.4,7.8],[34,6.2],[31.8,15.6],[20.9,10.9],[9,10.8]],T=(x,z)=>low(x,z)+2.6+2.4*chance(Math.round(x/5),Math.round(z/6),9);made(()=>{for(const L of [P,Q])for(let i=1;i<L.length;i++)line(L[i-1],L[i],2.3,T,{rag:1,step:1.7,foot:-38})})
    for(let i=2;i<5;i++){const f=face(Q[i],Q[i-1]).n[0]>0?face(Q[i],Q[i-1]):face(Q[i-1],Q[i]);slits(f.n[0]>0?f:face(Q[i],Q[i-1]),-13,Array.from({length:Math.floor(f.long/6)},(_,j)=>3+j*6),1.4)}
    mass([[37.9,-73.5],[44.7,-72],[46.8,-67.6],[44.1,-63.9],[36.4,-64.2]],-40,-10.4,{left:[[38,-73,-6],[47,-68,-8.6],[44,-64,-7.4],[36,-64,-5]],rag:.9,top:TOP})
    // Halls along the outer wall, partly fallen in.
    for(const [a,b,w] of [[[37.4,-60],[39,-41],7],[[42,-29],[43.4,-9],7.4]]){const y=low(...a)+.02;c.hall(a,b,w,{y,high:5,crown:4,spring:1.3,ink:PALE})}
    const G=turn([[33.6,6.6],[47,8],[48.8,2],[46,-4],[34,-4]]);mass(G,-34,-8,{left:[[34,6,-4],[47,8,-6.4],[46,-4,-6],[34,-4,-2.6]],rag:.9,top:TOP,openings:[[[34,1],-12.1,'pointed',2.4,3.6,2.6]]});wedges(sides(G).find(f=>f.n[0]<-.8),5.2,-12.1,2.4,3.6,{wide:.5})
    rooms([[[[18,-38],[28,-38],[28,-26],[18,-26]],1.7],[[[16,-20],[25,-19],[24,-6],[15,-7]],2.2],[[[22,-74],[33,-76],[34,-64],[23,-62]],1.6]],{ink:OLD,thick:1})
    c.path([[17,16],[14,4],[12,-14],[17,-46],[19,-64],[28,-84]],2.2,{ink:'#cdbf9c',kind:EARTH});loose('#7a5a44',IRON,()=>{const L=[[13.4,3],[11.2,-14],[15.6,-44],[17.6,-63]];for(let i=1;i<L.length;i++){const f=face(L[i-1],L[i]),n=Math.ceil(f.long/3);for(let j=0;j<n;j++){const a=f.at(j*f.long/n),b=f.at((j+1)*f.long/n),h=ground(...a),g=ground(...b);k.beam([a[0],h,a[1]],[a[0],h+1.05,a[1]],.05);k.beam([a[0],h+1,a[1]],[b[0],g+1,b[1]],.05)}}});for(let i=0;i<7;i++)person(14+roll()*3,-6-i*8,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})
    fallen(70,()=>[14+roll()*26,-70+roll()*70],{size:[.3,.9],inks:ROCK})
  })
  named(['Rock and ditch','Fels und Graben'],['In the west and south a ditch was cut into the rock, with basins for water. In the east the crest drops steeply towards the Litani, nearly 500 metres below.','Im Westen und Süden wurde ein Graben in den Fels gehauen, mit Becken für Wasser. Im Osten fällt der Kamm steil zum Litani ab, der fast 500 Meter tiefer fließt.'],()=>{
    c.cliff([[6,10.4],[-2.4,6],[-3.4,-9.1],[-.4,-19.9],[4,-24.4],[9.9,-42.2],[11.2,-60],[12.2,-74.6]].reverse(),(x,z)=>up(x,z)-1.7,(x,z)=>low(x,z)-1.4,{ink:ROCK,rough:2.6,step:2.6,rows:7,lip:3,cap:'#a39a68'})
    c.cliff([[6,-81],[-6.6,-67.4],[-25.6,-42],[-35.6,-28],[-37,-17.6],[-29,5]],(x,z)=>4.4,-8,{ink:ROCK,rough:2.4,step:2.4,rows:5,lip:1.6})
    c.cliff([[-12,-75.6],[-35.8,-46.4],[-46.4,-28],[-44.6,-6],[-43.4,16.4],[-41.4,23.4],[-34.4,26.6],[13,24.6]].reverse(),(x,z)=>Math.max(ground(x-5,z+(z>14?5:0)),-7)+.05,-8,{ink:ROCK,rough:.8,step:3,rows:3,lip:.5,cap:'#a39c60'})
    c.cliff([[20,12],[33,17],[36,8],[49,10],[52,4],[50,-8],[49,-32],[45,-40],[43,-62],[49,-68],[46,-75],[40,-75],[43,-99],[31,-100]].reverse().slice().reverse(),(x,z)=>low(x,z)-7,(x,z)=>low(x,z)-26,{ink:ROCK,rough:5,step:4,rows:5,lip:4});
    const w=turn([[-28,-7],[-36,-7]].concat([[-36.6,2],[-31,3]]));void w
    loose('#3f6a66',PLAIN,()=>k.lid(round(-34.4,17.6,3.4,14),-7.3));for(let i=0;i<120;i++){const s=i%3,x=s?44+roll()*60:-48-roll()*14,z=-100+roll()*110;if([UP,LOW,DITCH].some(r=>within(r,x,z)||apart(r,x,z)<2))continue;rock(x,z,.7+roll()*2.6,ROCK[i%4])}
  })

  // Low houses of Arnoun, dry grass and holm-oak scrub.
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-500,clear:(x,z)=>[UP,LOW,DITCH].some(r=>within(r,x,z)||apart(r,x,z)<7),tree,trees:220,ground:'#a99f80',street:'#8b877e',walls:['#e4dcc6','#d8caa9','#ede6d6','#cfc0a0'],roofs:[['#cfc6b0',PLAIN],['#bfb59d',PLAIN]],flat:[['#cfc6b0',PLAIN],['#beb59f',PLAIN],['#d9d1bd',PLAIN]]})
  const D=['#7f8650','#949158','#6b7a45','#a39b62']
  for(let i=0;i<1700;i++){const a=roll()*6.283,d=roll()**1.5*320,x=5+Math.cos(a)*(d+30),z=-35+Math.sin(a)*(d+52);if([UP,LOW,DITCH].some(r=>within(r,x,z)||apart(r,x,z)<1.6))continue;tree(x,z,{h:.7+roll()*2.2,kind:'bush',ink:D[i%4]})}
  for(let i=0;i<420;i++){const s=i%3?UP:LOW,x=s===UP?-36+roll()*48:8+roll()*38,z=s===UP?-78+roll()*84:-90+roll()*98;if(!within(s,x,z)||apart(s,x,z)<2.6||within(KEEP,x,z))continue;tree(x,z,{h:.4+roll()*1.1,kind:'bush',ink:['#a39b62','#b3a567','#7f8650','#c0b070'][i%4]})}
  for(let i=0;i<150;i++){const x=-70-roll()*240,z=-200+roll()*400;tree(x,z,{h:3+roll()*4,ink:['#5f7342','#6f8048'][i%2]})}
  fallen(130,()=>[-34+roll()*42,-70+roll()*74],{size:[.25,.8],inks:ROCK});void WOOD;void PAVING;void hole
}

export const castle={
  id:'beaufort',name:['Beaufort Castle','Burg Beaufort'],place:['Arnoun, Lebanon','Arnun, Libanon'],spot:[35.532,33.324],zero:687,dem:'beaufort',usual:2022,seed:61,reach:420,
  soil:{uGrass:'#a39c60',uDry:'#bfae76',uSoil:'#a8916a',uRock:'#b3aa98',uTree:'#6f7d48'},sun:[232,38],air:['#5b93d4','#e3e6e2'],haze:.00011,
  stages:[[2022,['Before the war of 2026','Vor dem Krieg von 2026'],['The ruin as photographs show it up to 2022. In 2026 there was fighting around the castle and a very large explosion in the ridge nearby. Damage had not been examined by August 2026.','Die Ruine, wie Fotografien bis 2022 sie zeigen. 2026 wurde um die Burg gekämpft, und im Bergrücken in der Nähe gab es eine sehr große Explosion. Bis August 2026 waren die Schäden nicht untersucht.']]],
  home:[[4,-6,-30],168,13,205],cover:[[4,-6,-32],150,20,180],mini:{view:[[4,-8,-34],140,30,240],foot:-50},table:[4,-34,82,140],
  sights:[
    [['Keep from the west','Wohnturm von Westen'],[-25,7,-30],262,4,46],[['From the south','Von Süden'],[4,0,-14],176,8,96],[['Lower ward','Unterer Hof'],[24,-8,-24],150,34,82],[['Round tower and ditch','Rundturm und Graben'],[2,0,14],206,10,48],[['Above the Litani','Über dem Litani'],[24,-12,-34],88,6,190],[['Vaulted hall','Gewölbter Saal'],[5.5,6,-46],166,24,30],[['The whole crest','Der ganze Kamm'],[4,-8,-34],320,42,220]
  ],
  cuts:[[['Through the keep','Durch den Wohnturm'],[.81,-.59],-1,[[-23,8,-30],150,8,60]]],
  story:[['King Fulk of Jerusalem took the hill in 1139 and gave it to the lords of Sidon. After Hattin, Saladin besieged it for a year. Its lord Reginald of Sidon won months by talks, until it fell in 1190. By treaty it came back to the crusaders in 1240. In 1260 Julian of Sidon, deep in debt, sold it to the Knights Templar. The Mamluk sultan Baybars conquered it in 1268. Cannon of the governor of Acre broke its walls in 1782 and an earthquake in 1837. From 1976 to 2000 it was a military post, bombed again and again. In July 2026 it was added to the World Heritage List, and at the same time to the list of sites in danger.','König Fulko von Jerusalem nahm den Berg 1139 ein und gab ihn den Herren von Sidon. Nach Hattin belagerte Saladin die Burg ein Jahr lang. Ihr Herr Rainald von Sidon gewann mit Verhandlungen Monate, bis sie 1190 fiel. Durch Vertrag kam sie 1240 an die Kreuzfahrer zurück. 1260 verkaufte der hoch verschuldete Julian von Sidon sie an die Tempelritter. Der Mamlukensultan Baibars eroberte sie 1268. Kanonen des Statthalters von Akkon brachen 1782 ihre Mauern, 1837 ein Erdbeben. Von 1976 bis 2000 war sie Militärposten und wurde immer wieder bombardiert. Im Juli 2026 kam sie auf die Liste des Welterbes und zugleich auf die Liste der gefährdeten Stätten.']],
  themes:[['k',['Crusades','Kreuzzüge']],['é',['Knights Templar','Tempelritter']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The model shows the ruin before the war of 2026; nothing was completed. Walls follow our plan of the castle, which goes back to a survey of the 19th century and OpenStreetMap. The keep follows photographs from 1982 to 2022. There are few open photographs of the lower ward and the north tower, so their heights are estimates, as are the levels of the rock. Repairs of recent years may be missing.','Das Modell zeigt die Ruine vor dem Krieg von 2026; nichts wurde ergänzt. Die Mauern folgen unserem Plan der Burg, der auf eine Aufnahme des 19. Jahrhunderts und OpenStreetMap zurückgeht. Der Wohnturm folgt Fotografien von 1982 bis 2022. Vom unteren Hof und vom Nordturm gibt es wenige freie Fotografien, daher sind ihre Höhen geschätzt, ebenso die Höhen des Felsens. Ausbesserungen der letzten Jahre können fehlen.'],
  sources:[['Yasmine and Grussenmeyer: The restoration of Beaufort Castle, 2003','https://www.cipaheritagedocumentation.org/wp-content/uploads/2018/11/Grussenmeyer-Yasmine-The-restoration-of-Beaufort-Castle-South-Lebanon.-A-3D-restitution-according-to-historical-documentation.pdf'],['ICOMOS Lebanon: Alert on Beaufort Castle, 2026','https://lebanon.icomos.org/icomos-lebanon-urgent-alert-on-beaufort-castle-calling-for-action/'],['The Art Newspaper, 3 August 2026','https://www.theartnewspaper.com/2026/08/03/unesco-urged-to-investigate-after-israeli-forces-trigger-explosion-near-lebanons-world-heritage-listed-beaufort-castle'],['OpenStreetMap','https://www.openstreetmap.org/#map=17/33.324/35.532'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Beaufort_Castle,_Lebanon']],
  land,build
}
