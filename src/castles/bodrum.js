import {ASHLAR,frame,IRON,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,round,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/bodrum.js'

// Bodrum, the castle of Saint Peter. Outlines from OpenStreetMap (ODbL); heights read from photographs taken from the sea in the south,
// south-east and east, scaled by the width of the English tower. Level 0 is the sea.
const town=flat(townOf(around))
const COAST=[[900,-900],[-900,-900],[-900,336],[-879,338],[-832,326],[-831,329],[-795,313],[-797,309],[-792,307],[-790,314],[-773,309],[-753,299],[-741,288],[-721,235],[-714,138],[-706,110],[-717,87],[-721,56],[-734,34],[-698,-7],[-679,3],[-637,3],[-572,-19],[-570,-14],[-579,-11],[-578,0],[-560,-8],[-565,-22],[-493,-54],[-479,-58],[-468,-56],[-392,-29],[-386,-29],[-376,-41],[-376,-44],[-392,-64],[-400,-65],[-415,-84],[-479,-110],[-485,-107],[-489,-119],[-509,-113],[-510,-118],[-492,-125],[-512,-183],[-520,-187],[-569,-174],[-621,-212],[-586,-261],[-619,-285],[-494,-446],[-505,-455],[-486,-467],[-450,-481],[-433,-461],[-377,-457],[-311,-460],[-295,-473],[-154,-469],[-32,-404],[-19,-328],[-12,-317],[25,-300],[37,-259],[-18,-151],[-132,-17],[-276,-30],[-292,-10],[-293,-1],[-364,87],[-379,93],[-397,94],[-407,91],[-419,80],[-426,80],[-433,86],[-434,98],[-425,109],[-388,115],[-362,112],[-348,102],[-264,1],[-136,12],[-105,33],[-98,24],[-88,29],[-96,50],[-94,74],[-57,86],[-55,74],[-40,79],[-36,94],[-12,105],[14,111],[36,121],[56,113],[60,124],[74,123],[80,106],[74,103],[72,97],[81,96],[81,92],[74,93],[76,83],[96,46],[101,23],[95,20],[107,-3],[113,6],[124,-20],[117,-88],[220,-134],[298,-162],[378,-154],[460,-131],[538,-100],[577,-91],[615,-75],[712,-28],[757,6],[810,75],[799,136],[784,182],[785,204],[798,228],[900,270]]
// The walls, walked with the outer side on the right: [x, z, height of the walk].
const WEST=[[-43,-31,17.5],[-78.4,43.4,17.5]],SOUTH=[[-69,59.4,19],[-51,66.4,20.5],[46.4,99,23.4]],EAST=[[57.2,97.4,23],[59.4,88,23.4],[79,1.6,25],[80,-2.4,25]],NORTHEAST=[[80,-2.4,18.6],[84,-14,18.6],[78.6,-28.8,18.2]],NORTH=[[78.6,-28.8,17.4],[29,-48.4,17.4],[24,-48.2,17.4],[18.6,-46.4,17.4],[14.4,-43.2,17.4],[11.4,-38.8,17.4],[5.2,-28.8,17.2],[-29.6,-46,17.2],[-33.4,-47.2,17.2],[-44.4,-41.6,17.2],[-48,-34,17.2],[-43,-31,17.4]]
const MAIN=[...WEST,[-84.6,52.4],...SOUTH,...EAST,...NORTHEAST.slice(1),...NORTH.slice(1,-1)].map(p=>p.slice(0,2)),TOP=[[-9,20],[45,34],[45,86],[-9,76]]
const BATTERY=[[-84,50],[-91.4,60.6],[-53.2,73.4],[-51,66.6],[-69,59.4]],MOAT=[[-43.4,-31.6],[-78.6,43],[-88,40],[-98,20],[-59,-39],[-52,-52],[-36,-60],[4,-42],[14,-56],[32,-61],[84,-39],[80,-28],[29,-48.6],[18.6,-46.6],[5.2,-29],[-31,-47],[-44.6,-41.8],[-48.4,-34]]
export function land(x,z,natural){
  if(Math.hypot(x,z)>=890&&natural<1)return -8
  if(!within(COAST,x,z)&&Math.hypot(x,z)<900)return -1.2-Math.min(6,apart(COAST,x,z)*.16)
  if(within(MAIN,x,z)){const d=within(TOP,x,z)?0:apart(TOP,x,z);return apart(MAIN,x,z)<3?3:Math.max(12,25-d*.37)}
  if(within(BATTERY,x,z))return 4
  const m=apart(MAIN,x,z)
  if(within(MOAT,x,z))return 4.2
  if(m>70)return Math.max(1.2,natural)
  // The park and the quays in the north and west, bare rock in the south and east.
  const s=apart(COAST,x,z),rock=1+8*s/(s+m+.1)
  return z<-20||x<-60?Math.min(rock+1,Math.max(1.6,Math.min(6,natural))):rock
}

export function build(k,ground){
  const STONE='#b5a68c',PALE='#cdc3ae',DARK='#988a74',c=crusader(k,ground,{stone:STONE,trim:'#d8d0bf',roof:'#b0a48c'}),{u,named,made,loose,block,line,wedges,hole,R,sides,on,person,tree,roll,chance}=c,WALK=['#b7ad99',PAVING],GREEN='#8d9384'
  /** A wall with a walk and merlons along points [x, z, height]. */
  const run=(P,foot,{thick=3.4,ink=STONE,slits=true}={})=>{for(let i=1;i<P.length;i++){
    const [a,b]=[P[i-1],P[i]],f=face(a,b),n=Math.max(1,Math.round(f.long/16));for(let j=0;j<n;j++){const y=a[2]+(b[2]-a[2])*(j+.5)/n;made(()=>k.solid(R(f,j*f.long/n-(j?0:.2),(j+1)*f.long/n+(j<n-1?0:.2),-thick,0),foot,y,{top:WALK}),ink)}
    made(()=>c.breast([f.at(0,-.06),f.at(f.long,-.06)],s=>a[2]+(b[2]-a[2])*Math.hypot((s?.[0]??s)-a[0],0)/Math.max(.1,Math.abs(b[0]-a[0])),{thick:.8,high:1.9,low:.8,wide:2.1,gap:.9,rag:.12}),ink)
    // Lighter and darker courses, and green blocks from the Mausoleum.
    for(let j=0;j<f.long*.55;j++){const v=roll()*(f.long-1.6),y=foot+4+roll()*(a[2]-foot-5);loose([PALE,DARK,'#c2b397',GREEN][j%7===3?3:j%3],PLAIN,()=>block(f,v,v+.7+roll()*.9,y,y+.44,.06))}
    if(slits)for(let v=7;v<f.long-4;v+=13)hole(f,v,a[2]-3.2,.24,1.1)
  }}
  /** A square tower: ring, foot, height of its platform, windows [face, along, height, width, height of the window]. */
  const tower=(r,y0,y1,wins,{ink=STONE,crown=false,merlon=1.3,high=1}={})=>{const t=turn(r),F=sides(t);made(()=>{k.solid(t,y0,y1,{top:WALK,openings:wins.map(([i,v,y,w,h])=>[F[i].at(v),y,'rect',w,h,.7,'frame'])});if(crown){k.corbels(t,y1-1.7,{out:.7,high:1,every:1.05});k.band(t,0,k.lengthOf(t),-.2,.75,y1-.72,y1+.02)}k.parapet(t,y1,{thick:.6,breast:.9,high,merlon,gap:.95,out:crown?.75:0,loops:false})},ink)
    for(const f of F)for(let j=0;j<f.long*2.4;j++){const v=.3+roll()*(f.long-1.6),y=y0+1+roll()*(y1-y0-3.4);loose([PALE,DARK,'#c2b397'][j%3],PLAIN,()=>block(f,v,v+.6+roll()*.7,y,y+.42,.05))}return F}
  const near=(F,x,z)=>F.reduce((b,f,i)=>{const [p,q]=f.at(f.long/2);return Math.hypot(p-x,q-z)<Math.hypot(...F[b].at(F[b].long/2).map((v,j)=>v-[x,z][j]))?i:b},0)

  named(['French tower','Französischer Turm'],['The tallest tower stands on the highest point of the old island. The first keep of the castle was built here after 1407, and this tower between 1427 and 1431. A small round turret for the watch rises from one corner.','Der höchste Turm steht auf dem höchsten Punkt der einstigen Insel. Nach 1407 entstand hier der erste Bergfried der Burg, zwischen 1427 und 1431 dieser Turm. An einer Ecke ragt ein kleiner runder Ausguck auf.'],()=>{
    const r=[[35.5,38.8],[26.1,38.6],[25.9,47.9],[35.3,48]],F=sides(r),e=near(F,36,43),s=near(F,30,48),n=near(F,30,38),w=near(F,25,43);tower(r,20,44,[[e,3,34,.9,1.1],[e,6.4,39.6,.9,1],[s,4.6,39.4,1,1.2],[s,4.6,33,.8,1.1],[n,4.6,38.6,.9,1.1],[w,5,39,.9,1.1]],{high:1.3});made(()=>{k.cone(34.6,39.6,.9,1.35,42.2,44,14);k.cone(34.6,39.6,1.35,1.35,44,47.4,14)});loose('#8a8a86',IRON,()=>k.beam([31,44,43],[31,51,43],.09));c.flag(31,43,44,7.4,[['#c8202c',0,1]],[2.4,1.6]);loose('#f3efe8',PLAIN,()=>{})
  })
  named(['Italian tower','Italienischer Turm'],['The second tower on the summit was finished in 1436 under Angelo Muscetola. Its platform juts out on corbels, so that stones could be dropped on attackers.','Der zweite Turm auf dem Gipfel wurde 1436 unter Angelo Muscetola vollendet. Seine Plattform kragt auf Konsolen vor, damit man Steine auf Angreifer werfen konnte.'],()=>{
    const r=[[10.9,33.5],[1.5,33.4],[1.4,42.6],[10.8,42.8]],F=sides(r),e=near(F,11,38),s=near(F,6,43),n=near(F,6,33),w=near(F,1,38);tower(r,18,40.4,[[s,3,35,.9,1.2],[s,6.4,29.8,.9,1.2],[w,4.6,34.6,.9,1.2],[n,4.6,35,.9,1.2],[e,4.6,31,.9,1.2]],{crown:true,high:.5,merlon:1.1});made(()=>k.solid(turn([[8,34.6],[10,34.6],[10,37],[8,37]]),40.3,42.6),PALE)
  })
  named(['Inner castle','Innere Burg'],['Between the two towers lie halls that knights of several nations built against each other. A vaulted building of 1518 joins the towers. Today the rooms show finds from ancient shipwrecks.','Zwischen den beiden Türmen liegen Säle, die Ritter mehrerer Nationen aneinanderbauten. Ein gewölbter Bau von 1518 verbindet die Türme. Heute zeigen die Räume Funde aus antiken Schiffswracks.'],()=>{
    const list=[[[[24.9,38.8],[11,33.8],[11,43],[24.9,47.4]],33.6],[[[14.5,48.7],[6.4,48.8],[6.7,62.6],[14.7,62.4]],30],[[[2.8,43.8],[-5,42.6],[-7.9,60.7],[0,61.9]],30.4],[[[.8,21],[-7.7,19.8],[-10.5,39],[-2.1,40.3]],29],[[[31,53.1],[17.2,51.4],[16.6,56.3],[30.4,58]],30.2],[[[29.6,71.1],[30.8,60.4],[17.9,59],[16.7,69.7]],29.4],[[[42.7,67.9],[34.4,67.4],[33.4,84.1],[41.7,84.5]],29],[[[6,66.4],[-6.2,64.5],[-7.9,75.1],[4.3,77]],28.4],[[[7.4,74.9],[20,76.6],[20.8,70.5],[8.2,68.8]],28.8]]
    list.forEach(([r,y],i)=>{const t=turn(r),F=sides(t),l=F.reduce((a,b)=>b.long>a.long?b:a);made(()=>{k.solid(t,12,y,{top:WALK,openings:[[l.at(l.long*.3),25.1,i%3?'rect':'pointed',1.3,2.3,.8,'door'],[l.at(l.long*.68),26,'rect',.8,1.1,.6,'frame']]});k.band(t,0,k.lengthOf(t),-.5,0,y-.05,y+.8)},[STONE,'#c1b59d',DARK][i%3],i%2?RUBBLE:ASHLAR)})
    // The wall of the inner castle and a gate with steps.
    run([[-9,24,29],[-13,40,29],[-15,64,28],[-10,80,27.6]],10,{thick:1.6,slits:false});loose(PALE,PAVING,()=>k.lid(turn([[-1.8,42],[25,49],[33,52],[33,58],[-8,62]]),25.12))
  })
  named(['English tower','Englischer Turm'],['The knights of England built the tower at the south-eastern corner from about 1410. The arms of King Henry IV sit above the door. Two cellars deep in its foot served as a prison. An ancient stone lion looks out of the western wall.','Die Ritter Englands bauten den Turm an der Südostecke ab etwa 1410. Über der Tür sitzt das Wappen König Heinrichs IV. Zwei Keller tief im Fuß dienten als Gefängnis. Ein antiker Löwe aus Stein blickt aus der Westwand.'],()=>{
    const r=[[61.9,99.1],[49.1,96.1],[46.5,107],[59.3,110.1]],F=sides(r),e=near(F,61,105),s=near(F,53,109),w=near(F,48,102);tower(r,2,31.4,[[s,4.2,23.4,1.1,1.5],[s,9,22.6,.9,1.3],[e,3,24,1,1.4],[e,7.4,18.6,.8,1],[w,5,24,1,1.4]],{ink:'#b0a084',high:1.1})
    made(()=>{k.solid(turn([[59.6,100.4],[61.4,100.8],[61,102.8],[59.2,102.4]]),31.3,34)},PALE);const f=F[w];loose('#ddd6c6',PLAIN,()=>{block(f,6.8,8.6,19.4,20.4,.35);block(f,8.2,9,20,20.9,.6)});loose('#e2dccd',PLAIN,()=>{block(F[s],5.6,7,26.4,27.8,.1);block(F[near(F,55,97)],5.6,7.4,27.6,29,.1)})
  })
  named(['Snake tower','Schlangenturm'],['This round tower is one of the oldest. A snake carved beside its door gave it the name; the sick may have been cared for here.','Dieser runde Turm gehört zu den ältesten. Eine Schlange, neben der Tür eingemeißelt, gab ihm den Namen; vielleicht wurden hier Kranke gepflegt.'],()=>{
    const t=round(22.1,-20.1,5.35,28);made(()=>{k.solid(t,7,31,{top:WALK,openings:[[[19,-15.6],12.4,'rect',1.2,2.2,1,'door'],[[27.4,-20],25,'rect',.7,1,.7],[[18.4,-24],24.6,'rect',.7,1,.7]]});k.parapet(t,31,{thick:.6,breast:.9,high:.9,merlon:1.3,gap:.9,loops:false})},'#ab9c82')
  })
  named(['German tower','Deutscher Turm'],['The German tower belongs to the first castle. Its name recalls the engineer Heinrich Schlegelholt, who directed the building. Its platform rests on a ring of corbels.','Der Deutsche Turm gehört zur ersten Burg. Sein Name erinnert an den Baumeister Heinrich Schlegelholt, der den Bau leitete. Seine Plattform ruht auf einem Kranz von Konsolen.'],()=>{
    const a=round(54.2,-6,6,40).filter(([x,z])=>(x-54.2)*.72+(z+6)*-.69>-2.6),t=turn([[56.2,.1],[48.2,-8.2],...a.sort((p,q)=>Math.atan2(p[1]+6,p[0]-54.2)-Math.atan2(q[1]+6,q[0]-54.2)).filter(([x,z])=>Math.hypot(x-56.2,z-.1)>1&&Math.hypot(x-48.2,z+8.2)>1)].sort((p,q)=>Math.atan2(p[1]+6,p[0]-54.2)-Math.atan2(q[1]+6,q[0]-54.2)));made(()=>{k.solid(t,8,27.6,{top:WALK});k.corbels(t,26,{out:.6,high:.9,every:.95});k.band(t,0,k.lengthOf(t),-.4,.65,26.88,28.6)},'#b0a084')
  })
  named(['Eastern wall','Ostmauer'],['The high wall towards the open bay was strengthened against cannon after 1480. Many of its greenish blocks come from the Mausoleum of Halicarnassus, one of the Seven Wonders of the ancient world.','Die hohe Mauer zur offenen Bucht wurde nach 1480 gegen Kanonen verstärkt. Viele ihrer grünlichen Blöcke stammen vom Mausoleum von Halikarnassos, einem der Sieben Weltwunder der Antike.'],()=>{
    run(EAST,2);const f=face(EAST[1],EAST[2]);for(const v of [30,57])made(()=>k.solid(R(f,v,v+1.6,-1,.5),2,23.4));for(const v of [16,44,71])loose('#e2dccd',PLAIN,()=>block(f,v,v+1.5,20,21.4,.1))
    // A path of earth inside.
    made(()=>k.solid(turn([[56.4,88],[75.4,2.4],[71,1.4],[52,87]]),8,20.4,{top:['#b3a67f',PAVING]}),DARK,RUBBLE)
  })
  named(['Gatineau tower','Gatineau-Turm'],['The bastion at the eastern corner bears the name of Jacques de Gatineau, captain from 1512 to 1514. Steps lead down to a dungeon; over its door stands in Latin: here God is absent.','Die Bastion an der Ostecke trägt den Namen von Jacques de Gatineau, Kapitän von 1512 bis 1514. Stufen führen hinab in ein Verlies; über der Tür steht auf Lateinisch: Hier ist Gott fern.'],()=>{
    run(NORTHEAST,2);made(()=>{k.solid(turn([[74,-24],[80,-3],[70,-1],[62,-20]]),6,18.4,{top:WALK});k.solid(turn([[79,-28],[83,-26.6],[82,-23],[78,-24.4]]),18,22);k.parapet(turn([[79,-28],[83,-26.6],[82,-23],[78,-24.4]]),22,{thick:.5,breast:.5,high:.7,merlon:.9,gap:.7,loops:false})},'#ab9c82')
  })
  named(['Southern wall','Südmauer'],['On this side the rock falls to the sea. A lower wall in front kept attackers from the foot of the main one.','Auf dieser Seite fällt der Fels zum Meer ab. Eine niedrigere Mauer davor hielt Angreifer vom Fuß der Hauptmauer fern.'],()=>{
    run(SOUTH,2);made(()=>{line([-50,74],[-6,88],1.6,11.4,{rag:.2,step:2.6,foot:-2});line([-6,88],[44,104.6],1.6,14.4,{rag:.3,step:2.6,foot:-2})},'#a89a80',RUBBLE);for(const v of [22,60])made(()=>k.solid(R(face(SOUTH[1],SOUTH[2]),v,v+5,-1,1.4),2,21.4,{top:WALK}))
  })
  named(['Western wall and moat','Westmauer und Graben'],['The way in runs through seven gates and along the dry moat below this double wall. The knights enlarged it until 1522, because they expected the cannon of the sultan.','Der Weg hinein führt durch sieben Tore und den trockenen Graben unterhalb dieser doppelten Mauer entlang. Die Ritter verstärkten sie bis 1522, weil sie die Kanonen des Sultans erwarteten.'],()=>{
    run(WEST,0,{thick:3.6});const f=face(...WEST);made(()=>line(f.at(2,-9),f.at(f.long-6,-9),1.6,15.6,{rag:.2,step:3,foot:6}))
    // Outer wall towards the harbour, with a gate and a ramp.
    run([[-59,-39,9],[-97.6,20,9],[-104,30.6,9]],-1,{thick:2.4,slits:false});run([[-34,-60,9],[-53,-51,9],[-59,-39,9]],-1,{thick:2.6,slits:false})
    const g=face([-59,-39],[-97.6,20]),G=R(g,30,39,-6,1.2);made(()=>{k.solid(G,-1,13.4,{top:WALK,openings:[[g.at(34.5,1.2),4.35,'pointed',2.6,3.6,3,'door']]});k.parapet(turn(G),13.4,{thick:.6,breast:.6,high:.9,merlon:1.2,gap:.8,loops:false})},PALE);wedges(g,34.5,4.35,2.6,3.6,{wide:.5,out:1.28});loose('#d9d2c2',PLAIN,()=>block(g,33.6,35.4,9.2,10.6,1.3))
  })
  named(['Commandant’s tower and battery','Kommandantenturm und Batterie'],['The captain of the castle lived at the south-western corner. In front of it a low platform for cannon reaches to the water of the harbour.','Der Kapitän der Burg wohnte an der Südwestecke. Davor reicht eine niedrige Plattform für Kanonen bis ans Wasser des Hafens.'],()=>{
    const T=[[-70.2,46.6],[-81.6,48],[-84.9,52.6],[-69.3,59.6],[-66.5,53.3]],F=sides(T);made(()=>{k.solid(turn(T),0,22,{top:WALK,openings:[[F.find(f=>f.n[1]>.8).at(8),17,'rect',1,1.4,.7,'frame'],[F.find(f=>f.n[1]>.8).at(4),10,'rect',.9,1.2,.7]]});k.parapet(turn(T),22,{thick:.6,breast:.9,high:1,merlon:1.4,gap:.9,loops:false})})
    made(()=>{k.solid(turn([[-66.5,53.3],[-49.2,61],[-46,53.9],[-64,47.7]]),0,18.4,{top:WALK});k.solid(turn([[-79,48.6],[-75.4,47.4],[-73.6,51.4],[-77.4,53]]),21.9,26,{top:WALK})})
    const B=[[-91.6,50,8.4],[-91.4,60.6,8.4],[-53.2,73.4,8.4],[-51,66.8,8.4]];run([[-88,40,8.4],...B],-3,{thick:2.2});made(()=>k.solid(turn([[-84,52],[-89.4,51],[-89.2,59],[-54.4,70.6],[-53,66]]),-2,6.6,{top:WALK}));loose('#2f2f2e',IRON,()=>{const f=face([-89.2,59],[-54.4,70.6]);for(let v=4;v<34;v+=5)k.beam(on(f,v,7.5,-3),on(f,v,7.9,-.2),.42)});made(()=>{const f=face([-89.2,59],[-54.4,70.6]);for(let v=4;v<34;v+=5)k.solid(R(f,v-.5,v+.5,-2.4,-1.2),6.5,7.3)},'#c3a98a')
  })
  named(['Northern wall','Nordmauer'],['The side towards the land is the strongest: a moat, a double wall and a bastion under Grand Master del Carretto from the last years before 1522.','Die Seite zum Land ist die stärkste: ein Graben, eine doppelte Mauer und eine Bastion aus der Zeit des Großmeisters del Carretto in den letzten Jahren vor 1522.'],()=>{
    run(NORTH,0,{thick:2.9});run([[84,-40,8],[32,-61,8],[14,-56,8],[4,-42,8],[-34,-60,8]],-1,{thick:2,slits:false})
    // The older wall behind.
    made(()=>{line([66,-14],[28,-28],2,19,{rag:.4,step:2.4,foot:6});line([16,-22],[-26,-28],2,18,{rag:.4,step:2.4,foot:6})},DARK)
  })
  named(['Chapel and minaret','Kapelle und Minarett'],['The chapel was built before 1437 and renewed by Spanish knights in 1519. After the knights had left, it became a mosque with a slender minaret. The one of today replaces an older one destroyed in the First World War.','Die Kapelle entstand vor 1437 und wurde 1519 von spanischen Rittern erneuert. Nach dem Abzug der Ritter wurde sie zur Moschee mit einem schlanken Minarett. Das heutige ersetzt ein älteres, das im Ersten Weltkrieg zerstört wurde.'],()=>{
    const t=turn([[-34.3,42.6],[-47,38.5],[-50.1,47.8],[-37.4,51.9]]),F=sides(t),y=ground(-42,45),s=F.reduce((a,f)=>f.n[1]>a.n[1]?f:a),n=F.reduce((a,f)=>f.n[1]<a.n[1]?f:a),e=F.reduce((a,f)=>f.n[0]>a.n[0]?f:a),w=F.reduce((a,f)=>f.n[0]<a.n[0]?f:a);made(()=>k.solid(t,y-5,y+6.4,{openings:[[w.at(w.long/2),y+.1,'pointed',1.8,3.2,1,'door'],...[3,7,10.6].map(v=>[s.at(v),y+2.6,'pointed',.9,2.4,.8]),...[3,7,10.6].map(v=>[n.at(v),y+2.6,'pointed',.9,2.4,.8])]}),PALE,RUBBLE)
    // Low gable roof of tiles.
    const m=[w.at(w.long/2),e.at(e.long/2)],q=[[s.at(0),s.at(s.long)],[n.at(0),n.at(n.long)]];for(const [a,b] of q){const c0=Math.hypot(a[0]-m[0][0],a[1]-m[0][1])<Math.hypot(a[0]-m[1][0],a[1]-m[1][1])?m:[m[1],m[0]];loose('#b0684a',TILES,()=>k.quad([a[0],y+6.35,a[1]],[b[0],y+6.35,b[1]],[c0[1][0],y+8.6,c0[1][1]],[c0[0][0],y+8.6,c0[0][1]]))}for(const [f,i] of [[w,0],[e,1]]){const a=f.at(0),b=f.at(f.long);loose(PALE,RUBBLE,()=>k.polygon([[a[0],y+6.3,a[1]],[b[0],y+6.3,b[1]],[m[i][0],y+8.6,m[i][1]]]))}
    const [x,z]=[-36,53.6];made(()=>{k.solid(turn([[x-1.3,z-1.3],[x+1.3,z-1.3],[x+1.3,z+1.3],[x-1.3,z+1.3]]),y-3,y+7);k.cone(x,z,1.05,.95,y+7,y+17,14);k.cone(x,z,.95,1.5,y+16.4,y+17.4,14);k.cone(x,z,1.5,1.5,y+17.4,y+18.4,14);k.cone(x,z,.8,.75,y+17.4,y+21,14)},'#c99a72');loose('#a5512f',PLAIN,()=>k.cone(x,z,1,.05,y+21,y+25,14))
  })
  named(['Garden and museum halls','Garten und Museumssäle'],['Since the 1960s the castle has been a museum of underwater archaeology. Long halls and pergolas stand among olive, mulberry and pine trees; peacocks walk between ancient altars.','Seit den 1960er-Jahren ist die Burg ein Museum für Unterwasserarchäologie. Lange Säle und Lauben stehen zwischen Oliven, Maulbeerbäumen und Kiefern; Pfauen gehen zwischen antiken Altären umher.'],()=>{
    for(const [r,h,ink] of [[[[-35.8,-23.4],[-39.6,-25.1],[-57.9,13.8],[-54.2,15.6]],3,'#a86a48'],[[[-13.3,-4.5],[-25.8,-9.9],[-36.1,13.6],[-23.5,19.1]],4.6,'#b0684a'],[[[62.3,52],[51.5,50],[46.8,75.4],[57.5,77.4]],5,'#a86a48'],[[[-9.6,-10.5],[-18.8,-15.5],[-20,-13.3],[-10.8,-8.3]],3,'#a86a48'],[[[-10.6,-32.6],[-20.2,-36.5],[-21.3,-33.9],[-11.7,-30]],3,'#a86a48']]){const t=turn(r),y=Math.max(...t.map(p=>ground(...p))),a=sides(t).reduce((p,q)=>q.long>p.long?q:p),w=sides(t).reduce((p,q)=>q.long<p.long?q:p).long,b=a.long;made(()=>k.solid(t,y-6,y+h,{openings:Array.from({length:Math.max(1,Math.floor(b/4.4))},(_,i,q)=>[a.at((i+.5)*b/Math.max(1,Math.floor(b/4.4))),y+.6,'rect',1.6,h-1.5,.4,'frame'])}),PALE,RUBBLE)
      const g=(v,o,q)=>[...a.at(v,o)].flatMap((p,i)=>i?[q,p]:[p]);loose(ink,TILES,()=>{k.quad(g(-.4,.4,y+h),g(b+.4,.4,y+h),g(b+.4,-w/2,y+h+w*.2),g(-.4,-w/2,y+h+w*.2));k.quad(g(b+.4,-w-.4,y+h),g(-.4,-w-.4,y+h),g(-.4,-w/2,y+h+w*.2),g(b+.4,-w/2,y+h+w*.2))});loose(PALE,RUBBLE,()=>{k.polygon([g(0,-w,y+h),g(0,0,y+h),g(0,-w/2,y+h+w*.19)]);k.polygon([g(b,0,y+h),g(b,-w,y+h),g(b,-w/2,y+h+w*.19)])})}
    c.path([[-56.3,29.1],[-38,-10.9],[-28.2,-6.6],[-47,38.5]],2.6,{ink:'#cbbfa6'});c.path([[-34.3,40],[-8.8,18.1],[9.3,2.5],[16.2,-4.9],[29,-14],[45.1,-1.4]],3,{ink:'#cbbfa6'});c.path([[9.3,2.5],[29.6,1.3],[45,8],[48,33],[43,78]],2.6,{ink:'#cbbfa6'})
    for(let i=0;i<60;i++){const x=-44+roll()*50,z=-22+roll()*66,y=ground(x,z);if(!within(MAIN,x,z))continue;made(()=>k.cone(x,z,.42,.38,y-.2,y+1,10),i%2?'#d9d2c2':'#b9ab92',PLAIN)}
    for(let i=0;i<34;i++){const t=i/34;person(-44+t*80+roll()*4,30-t*30+roll()*10,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})}
    const INK=['#5f7a3c','#6f8748','#4f6b36','#869660'];for(let i=0;i<230;i++){const x=-74+roll()*150,z=-40+roll()*130;if(!within(MAIN,x,z)||apart(MAIN,x,z)<6||within([[-14,18],[46,30],[48,88],[-14,80]],x,z)||within([[-52,36],[-32,41],[-35,56],[-53,50]],x,z)||within([[-14,-6],[-26,-11],[-38,14],[-23,21]],x,z)||within([[-35,-23],[-40,-26],[-60,14],[-53,17]],x,z)||within([[63,50],[50,48],[45,77],[58,79]],x,z)||Math.hypot(x-22,z+20)<8||Math.hypot(x-54,z+6)<9)continue;tree(x,z,{h:2.6+roll()*4.4,ink:INK[i%4],kind:i%4===0?'bush':undefined})}
  })

  // Pale rocks along the shore, scrub on the slopes, pines on the lawn in the east.
  const ROCK=['#cfc9bd','#b9b2a4','#dcd6ca','#a8a092']
  for(let i=0;i<COAST.length;i++){const a=COAST[i],b=COAST[(i+1)%COAST.length];if(Math.hypot(...a)>190||Math.hypot(...b)>190||(a[0]<40&&a[1]<-10))continue;const f=face(a,b);for(let v=0;v<f.long;v+=1.3){const [x,z]=f.at(v,(roll()-.5)*7);c.rock(x,z,.7+roll()**2*2.4,ROCK[Math.floor(roll()*4)],-.6+roll()*1.6)}}
  for(let i=0;i<260;i++){const x=-60+roll()*160,z=-4+roll()*128;if(!within(COAST,x,z)||within(MAIN,x,z)||apart(MAIN,x,z)<2||apart(COAST,x,z)<3)continue;tree(x,z,{h:1+roll()*2.4,kind:'bush',ink:['#8a9258','#6f7d45','#a39b62'][i%3]})}
  for(let i=0;i<70;i++){const x=76+roll()*28,z=-50+roll()*60;if(!within(COAST,x,z)||within(MAIN,x,z)||apart(MAIN,x,z)<4)continue;tree(x,z,{h:5+roll()*4,ink:['#4f6b36','#5f7a3c'][i%2]})}
  for(let i=0;i<150;i++){const x=-90+roll()*190,z=-98+roll()*60;if(within(MAIN,x,z)||within(MOAT,x,z)||apart(MAIN,x,z)<3||!within(COAST,x,z))continue;tree(x,z,{h:3+roll()*5,ink:['#5f7a3c','#4f6b36','#6f8748'][i%3]})}
  for(let i=0;i<46;i++){const a=i%2,x=a?-150-roll()*170:-160+roll()*110,z=a?-24+roll()*90:100+roll()*150;if(within(COAST,x,z)||apart(COAST,x,z)<8)continue;c.boat(x,z,0,roll()*360)}for(let i=0;i<12;i++)c.boat(120+roll()*160,-60+roll()*200,0,roll()*360)
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:.2,clear:(x,z)=>within(MAIN,x,z)||within(MOAT,x,z)||within(BATTERY,x,z)||apart(MAIN,x,z)<14,tree,trees:520,ground:'#b8ae98',street:'#96928a',walls:['#f0ede6','#e8e4da','#f4f2ec','#ebe6da'],roofs:[['#e3ded2',PLAIN],['#d9d3c5',PLAIN]],flat:[['#e3ded2',PLAIN],['#d5cfc1',PLAIN],['#ece8de',PLAIN]]})
  void frame;void WOOD;void chance
}

export const castle={
  id:'bodrum',name:['Bodrum Castle','Kastell von Bodrum'],place:['Bodrum, Türkiye','Bodrum, Türkei'],spot:[27.42927,37.03187],zero:0,dem:'bodrum',usual:2026,seed:67,reach:420,
  soil:{uGrass:'#a09a62',uDry:'#bfa973',uSoil:'#b09a72',uRock:'#a59c8b',uTree:'#66784a'},sun:[150,44],air:['#4f90d8','#dfe8ee'],haze:.0001,sea:{y:0,ink:'#1f5f80'},
  stages:[[2026,['Today','Heute'],['The castle of today, after photographs from 2004 to 2024.','Das Kastell von heute, nach Fotografien von 2004 bis 2024.']]],
  home:[[14,16,40],150,11,260],cover:[[14,17,44],152,8,225],mini:{view:[[4,12,30],150,28,330],foot:-8},table:[0,28,128,150],
  sights:[
    [['From the sea in the south','Vom Meer im Süden'],[20,18,60],168,4,190],[['Eastern side','Ostseite'],[40,18,30],72,4,190],[['The two towers','Die zwei Türme'],[18,36,42],150,10,64],[['English tower','Englischer Turm'],[54,18,102],140,6,62],[['Snake tower and garden','Schlangenturm und Garten'],[10,20,-8],300,28,84],[['Moat and gate','Graben und Tor'],[-70,8,4],250,14,72],[['Chapel','Kapelle'],[-40,20,48],250,20,52],[['Castle and town','Kastell und Stadt'],[0,10,0],166,28,420]
  ],
  cuts:[],
  story:[['The Knights Hospitaller, who ruled Rhodes, lost their castle at Smyrna to Timur in 1402. In its place they began this one about 1407 on a small peninsula, where the palace of King Mausolus had once stood. The nations of the order each built and defended a tower. For new walls they broke up the Mausoleum, one of the Seven Wonders. When Rhodes fell to Sultan Suleiman, the garrison left without a fight in January 1523. From 1895 the castle was a prison. A French warship shelled it in the First World War. Since the 1960s it has been a museum of finds from the sea.','Die Johanniter, die Rhodos beherrschten, verloren 1402 ihre Burg in Smyrna an Timur. An ihrer Stelle begannen sie um 1407 diese auf einer kleinen Halbinsel, wo einst der Palast des Königs Mausolos gestanden hatte. Die Nationen des Ordens bauten und verteidigten je einen Turm. Für neue Mauern brachen sie das Mausoleum ab, eines der Sieben Weltwunder. Als Rhodos an Sultan Süleyman fiel, zog die Besatzung im Januar 1523 kampflos ab. Ab 1895 war das Kastell ein Gefängnis. Im Ersten Weltkrieg beschoss es ein französisches Kriegsschiff. Seit den 1960er-Jahren ist es ein Museum für Funde aus dem Meer.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['Outlines of walls and buildings are from OpenStreetMap. Heights were read from three photographs taken from the sea and are good to about two metres in the south and east; the northern and western walls are less certain. The ground inside is simplified. The outer gates are drawn as one. Houses of the town follow the map, their heights are mostly estimated.','Die Umrisse von Mauern und Gebäuden stammen aus OpenStreetMap. Die Höhen wurden aus drei Fotografien vom Meer aus abgelesen und stimmen im Süden und Osten auf etwa zwei Meter; Nord- und Westmauer sind unsicherer. Das Gelände im Inneren ist vereinfacht. Die äußeren Tore sind als eines gezeichnet. Die Häuser der Stadt folgen der Karte, ihre Höhen sind meist geschätzt.'],
  sources:[['Ancient History Sites: Bodrum Castle','https://www.ancient-history-sites.com/sites/bodrum-castle/'],['Le Crac: Castle of St. Peter, Bodrum','https://lecrac.blogspot.com/2014/03/castle-of-st-peter-bodrum.html'],['OpenStreetMap','https://www.openstreetmap.org/#map=17/37.0319/27.4293'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Bodrum_Castle']],
  land,build
}
