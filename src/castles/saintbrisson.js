import {pave,surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {side} from './facade.js'
import {ASHLAR,DARK,IRON,PLAIN,RUBBLE} from './kit.js'
import {manor,story,strip} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The wings stand on the edge of a court shaped like a
// hexagon, 155 m above the sea at 0; outside the walls go down 8 m to the slope. Every wing has its own directions: N the northern
// range, H the middle pavilion, G the wing with the gallery, W the western wing, T its tall pavilion, A the block with the terrace.
const N=turned(-12,-2.4,92.5),H=turned(-1,-1.4,95),G=turned(4,-1.2,120),W=turned(-25.2,0,97.6),T=turned(-27.5,12.7,81.5),A=turned(-21.5,17,67)
const BARE=[[[-34,-19],[6,-19],[30,-6],[30,8],[22,10],[14,22],[20,36],[14,40],[4,32],[-12,42],[-24,42],[-26,28],[-35,20]]],COURT=[[-21,-3],[3,-2],[18,8],[10,20.4],[10,24],[5.6,27.4],[-14.6,33.6],[-18.4,32],[-18,22],[-23,12]]
const WALL='#dfd6c2',TRIM='#ebe3d0',OLD='#cfc4aa',ROOF='#575e68',SHUT='#8d9298'
const low={rows:4,edge:.18},tall={rows:6,edge:.18},cross={style:'cross',edge:.2,sill:false}

function more(k,ground,p,data){
  const at=(Q,wall=[WALL,RUBBLE])=>manor(k,Q,{wall,trim:TRIM,slate:ROOF,lead:'#7b838b',brick:'#b57f6a',bars:'#f0eee6'}),g=at(G,[WALL,ASHLAR])
  pave(data,strip([[-20,20],[-21,8],[-19,-.4],[0,.6],[14,9],[9,19],[7,23],[-12,30]],4.6))
  k.using({ink:WALL,kind:PLAIN},()=>{gallery(k,g);middle(k,at(H),at(N));towers(k,g);west(k,at(W),at(T),at(A));curtain(k,g)})
}
/** A low iron rail before a tall window. */
const rail=(t,f,u,y,w)=>t.loose('#4b4f52',IRON,()=>{for(const h of [.05,.85])t.block(f,u-w/2,u+w/2,y+h,y+h+.05,.12,.08);for(let i=0;i<=5;i++)t.block(f,u-w/2+w*i/5-.02,u-w/2+w*i/5+.02,y+.05,y+.88,.12,.08)})

function gallery(k,t){
  const {loose,block,spot}=t,E=12,L=10.2,s=t.sides(0,-6.6,L,0).s,step=1.92,at=i=>.98+i*step
  k.using(story(['Gallery wing','Galerieflügel'],['Five arches open to the court. Above them five windows stand between half columns, and higher up two windows with stone posts. This front dates from the late 19th century.','Fünf Bogen öffnen sich zum Hof. Darüber stehen fünf Fenster zwischen Halbsäulen und noch höher zwei Fenster mit steinernen Pfosten. Diese Front stammt aus dem späten 19. Jahrhundert.']),()=>{
    const up=[];for(let i=0;i<5;i++)up.push(...t.win(s,at(i),4.6,1.1,2.9,{style:'arch',edge:.2,rows:5,key:true}));for(const i of [1,3])up.push(...t.win(s,at(i),9,1.5,1.9,{style:'cross',edge:.2,sill:true}))
    k.solid(G.box(0,-6.6,L,0),4.1,E,{openings:[...up,...t.rows(t.sides(0,-6.6,L,0).n,[[5,[2.2,5,8],1.1,2.2,tall],[9,[2.2,5,8],1.1,1.7,low]])]});k.solid(G.box(0,-6.6,L,-2.2),-9,4.2,{openings:[...t.rows(t.sides(0,-6.6,L,-2.2).s,[[.1,[at(4)],1,2.4,{style:'door',edge:.1}]]),...t.rows(t.sides(0,-6.6,L,0).n,[[1,[2.2,8],1,1.5,low],[-4.4,[5],.5,1.2,{style:'slit'}]])]});k.solid(G.box(0,-.62,L,0),-1,4.15,{openings:Array.from({length:5},(_,i)=>[s.at(at(i)),.05,'round',1.36,3.3,1,'open'])})
    loose(TRIM,PLAIN,()=>{for(let i=0;i<5;i++)t.m.arch(s,at(i),2.67,2.67,.68,.22,.06,10);for(let i=0;i<6;i++){const u=at(i)-step/2;block(s,Math.max(0,u-.3),Math.min(L,u+.3),2.45,2.68,.1);block(s,Math.max(0,u-.32),Math.min(L,u+.32),0,.35,.1);const [x,,z]=spot(s,Math.min(L-.2,Math.max(.2,u)),.04,0);k.cone(x,z,.2,.17,4.65,7.5,8);k.cone(x,z,.17,.3,7.5,7.8,8);k.cone(x,z,.28,.28,4.45,4.65,8)}for(const i of [1,3])for(const q of [-1.15,1.15]){const [x,,z]=spot(s,at(i)+q,.04,0);block(s,at(i)+q-.14,at(i)+q+.14,8.75,11.3,.1)}})
    t.belt(s,[[4.1,.3,.22],[7.85,.22,.16],[8.25,.28,.32],[8.55,.16,.12]]);t.cornice(s,E,'plain');for(let i=0;i<5;i++)rail(t,s,at(i),4.6,1.1);t.roof(0,-6.6,L,0,E,16.2,{along:'u',ends:[.01,.01],over:.3});for(const i of [1,3])t.dormer(s,at(i),12.1,{w:1.5,h:2,rise:.75,out:-.25,light:'arch',glass:.8,deep:2})
  })
  k.using(story(['Eastern pavilion','Ostpavillon'],['The square eastern pavilion has a steep roof with two vanes and a dormer with a curved gable. It was a tower once, cut down in the 19th century.','Der quadratische Ostpavillon trägt ein steiles Dach mit zwei Wetterfahnen und eine Gaube mit gebogenem Giebel. Einst war er ein Turm, im 19. Jahrhundert wurde er gekürzt.']),()=>{
    const f=t.house(L,-7,16.6,.12,-9,12.6,{edge:true,foot:0,win:{s:[[1,[12.1,14.9],1.15,1.9,{...low,shut:SHUT}],[4.6,[12.1,14.9],1.2,3.1,tall],[9.2,[12.1,14.9],1.15,1.9,low]],e:[[4.6,[-1.4],1.1,3,tall],[9.2,[-1.4],1.05,1.8,low],[1,[-1.4],1.05,1.8,low]],n:[[1,[11.8,14.8],1.05,1.8,low],[4.8,[11.8,14.8],1.1,2.6,tall],[9.2,[11.8,14.8],1.05,1.7,low],[-4.6,[13.3],.5,1.2,{style:'slit'}]]},belts:[4.15,8.6]});for(const u of [12.1,14.9])for(const y of [4.6,9.2])rail(t,f.s,f.s.c(u),y,1.15);t.roof(L,-7,16.6,.12,12.6,20.4,{along:'u',ends:[2.7,2.7],over:.35});t.dormer(f.s,13.4,12.8,{w:1.9,h:2.3,rise:.7,style:'bow',out:-.2,glass:.95});for(const u of [12.9,13.9]){const [x,z]=G.P(u,-3.4);t.m.finial(x,20.2,z,2.4)}t.flue(16.5,-3.2,1.1,2,9,18.4);t.flue(L,-4.6,1,1.6,13,17.6)
  })
}

function middle(k,h,n){
  const {loose,block}=h
  k.using(story(['Middle pavilion','Mittelpavillon'],['The tallest house reaches out over the northern slope. A small pointed door leads in from the court.','Das höchste Haus ragt über den Nordhang hinaus. Eine kleine spitzbogige Tür führt vom Hof hinein.']),()=>{
    const E=13.8,s=[-2.8,.2,3],f=h.house(-5,-12.6,4.6,0,-9,E,{edge:true,foot:0,win:{s:[[1,[-3,3],1.15,1.9,{...low,shut:SHUT}],[.1,[.2],1.15,2.9,{style:'pointed',edge:.26,sill:false,back:'door'}],[4.5,s,1.15,2.7,{...tall,shut:SHUT}],[8.2,s,1.15,2.2,{...low,shut:SHUT}],[11.4,s,1.05,1.6,low]],n:[[1,[-2.6,2.2],1.1,2,low],[4.6,[-2.6,2.2],1.15,2.8,tall],[8.6,[-2.6,2.2],1.1,2.1,low],[11.5,[-2.6,2.2],1,1.4,low],[-4.2,[-.2],.7,1.4,{style:'arch',edge:.16}]],e:[[4.8,[-9.6],1.1,2.4,tall],[8.6,[-9.6],1.1,2,low]],w:[[4.8,[-11.2],.9,2.2,low]]}});h.roof(-5,-12.6,4.6,0,E,21.4,{along:'v',ends:[4.2,4.2],over:.35});h.dormer(f.s,-.2,14,{w:1.7,h:2.2,rise:.65,style:'bow',out:-.3,glass:.9});h.flue(4.3,-6.4,1.1,1.8,12,22.8);h.flue(-4.8,-5.2,1,1.6,12,21.4);for(const v of [-8.2,-4.4]){const [x,z]=H.P(-.2,v);h.m.finial(x,21.2,z,1.6)}loose(TRIM,PLAIN,()=>block(f.s,5.2-1,5.2+1,3.4,3.6,.24))
  })
  k.using(story(['Northern range','Nordflügel'],['Behind this range lies the old curtain wall. Its owners restored the castle from 1819, after it had stood empty since the Revolution.','Hinter diesem Flügel liegt die alte Ringmauer. Ab 1819 stellten die Besitzer das Schloss wieder her, das seit der Revolution leer gestanden hatte.']),()=>{
    const E=12.8,s=[-7.6,-4.6,-1.6,1.4,4.4],f=n.house(-10,-10.3,6.6,0,-9,E,{win:{s:[[1,[-7.6,-4.6,1.4,4.4],1.15,1.9,{...low,shut:SHUT}],[.1,[-1.6],1.2,2.6,{style:'door',edge:.22,hood:true}],[4.6,s,1.15,2.6,{...tall,shut:SHUT}],[8.8,s,1.1,2,low]],n:[[4.8,[-7,-3.4,.2,3.8],1.1,2.1,cross],[8.9,[-7,-3.4,.2,3.8],1,1.6,cross],[.6,[-5,2],.8,1.3,low],[-4.4,[-6,-1,3.6],.4,1.4,{style:'slit'}]]}});n.belt(f.s,[[4.1,.2,.1]]);n.roof(-10,-10.3,6.6,0,E,18.4,{along:'u',ends:[.01,.01],over:.35});for(const u of [-5.4,-.2,4.4])n.dormer(f.s,u,12.9,{w:1.6,h:2,rise:.6,style:'bow',out:-.3,glass:.9});n.flue(-9.4,-4.8,1,1.8,14,21);n.flue(5.6,-5.4,1,1.8,14,21)
  })
}

function towers(k,t){
  const tower=(x,z,r,list,E,top)=>{const [u,v]=[(x-4)*.866+(z+1.2)*.5,-(x-4)*.5+(z+1.2)*.866];t.tower(u,v,r,-9.4,E,{n:30,win:list,cap:[[r+.45,E],[r*.52,E+(top-E)*.46],[.08,top]],point:2.6,kind:RUBBLE,capInk:ROOF});t.loose(TRIM,PLAIN,()=>{for(let i=0;i<36;i++){const a=i/36*6.2832;k.cone(x+Math.sin(a)*(r+.16),z-Math.cos(a)*(r+.16),.09,.18,E-.75,E-.35,4)}})},s={rows:4,edge:.16}
  k.using(story(['Round towers','Rundtürme'],['The castle is a hexagon with round and square towers in turn. The eastern round tower was rebuilt in the 19th century and once held the chapel.','Das Schloss ist ein Sechseck, auf dem runde und eckige Türme wechseln. Der östliche Rundturm wurde im 19. Jahrhundert neu gebaut und enthielt einst die Kapelle.']),()=>{
    tower(22.6,1.2,3.5,[155,95,35].flatMap(b=>[[b,.9,1.1,1.9,s],[b,4.7,1.2,2.8,{...s,rows:6}],[b,8.9,1.1,1.7,s],[b,11.4,1,1.3,s]]),13.8,21.6);tower(-24,-13,4,[[300,12,1,1.6,s],[300,7,.35,1.2,{style:'slit'}],[250,3,.35,1.2,{style:'slit'}],[350,8,1,1.6,s],[20,3,.9,1.6,s],[350,-2,.35,1.2,{style:'slit'}],[290,-4,.35,1.2,{style:'slit'}]],15.4,24.4)
    for(const y of [4.2,8.4,11]){const [x,z]=[22.6,1.2];t.loose(TRIM,PLAIN,()=>k.cone(x,z,3.6,3.64,y,y+.18,30))}
  })
}

function west(k,w,t,a){
  const {loose,block}=w
  k.using(story(['Western curtain wall','Westliche Ringmauer'],['The curtain wall of the 15th century has windows with stone crosses. Rooms were built against its inner side.','Die Ringmauer des 15. Jahrhunderts hat Fenster mit Steinkreuzen. An ihre Innenseite wurden Räume angebaut.']),()=>{
    w.house(-1.9,-10,3.9,9,-9.2,14,{win:{w:[[10,[-5.6,1,5.4],.95,1.7,cross],[4.8,[-4.6,.4,5.4],1,1.9,cross],[-.4,[-5.4,2],.35,1.4,{style:'slit'}],[-4.4,[-1.6],.35,1.4,{style:'slit'}]],e:[[1,[1.4,5.4],1.1,1.9,low],[4.8,[-1,2.6,6.2],1.1,2.4,tall],[9.2,[-1,2.6,6.2],1.05,1.8,low]]}});w.roof(-1.9,-10,3.9,9,14,15.8,{along:'v',ends:[.01,.01],over:.25})
  })
  k.using(story(['Tall western pavilion','Hoher Westpavillon'],['This square tower drops more than twenty metres to the foot of the slope. Two rows of windows climb it, with narrow arched openings at the bottom.','Dieser viereckige Turm fällt über zwanzig Meter zum Fuß der Böschung ab. Zwei Reihen von Fenstern steigen an ihm auf, unten sitzen schmale Bogenöffnungen.']),()=>{
    const f=t.house(-4,-5,2.8,5,-8.4,15.4,{win:{w:[[12.3,[-1.3,2],1.05,1.8,low],[8.6,[-1.3,2],1.1,2.2,{...low,rows:5}],[4.3,[-1.3,2],1.15,2.7,tall],[.4,[-1.3,2],.95,1.9,low],[-5.8,[-1.3,1.6],.75,2.7,{style:'arch',edge:.14,sill:false}]],n:[[9,[-1],1,1.8,low]]}});for(const v of [-1.3,2])rail(t,f.w,f.w.c(v),4.3,1.15);k.using({ink:OLD,kind:RUBBLE},()=>{const q=(o,y)=>T.box(-4-o,-5-o,2.8,5+o);k.solid(q(.35),-9.4,-6.6)});t.roof(-4,-5,2.8,5,15.4,20.6,{along:'v',ends:[3.4,2.6],over:.3});t.flue(-.4,4.6,1.7,1,14,23);for(const v of [-1.5,2.2]){const [x,z]=T.P(-.6,v);t.m.finial(x,20.4,z,1.4)}
  })
  k.using(story(['Block with the terrace','Block mit der Terrasse'],['A terrace on brackets crowns the southern end of the living rooms.','Eine Terrasse auf Kragsteinen krönt das südliche Ende der Wohnräume.']),()=>{
    const f=a.house(-4,-7,2.3,3.4,-9,14.2,{eaves:'plain',win:{s:[[11.2,[-1.8],.95,2.1,{style:'door',edge:.14}],[11.4,[.6],.8,1.4,low]],e:[[.1,[-3.6],1.1,2.3,{style:'door'}],[1,[0],1.05,1.8,low],[4.8,[-3.6,0],1.1,2.3,tall],[9.2,[-3.6,0],1.05,1.8,low]],w:[[11.4,[.6],1,1.3,{style:'plain',edge:.1}],[4,[1.6],.3,2.4,{style:'slit'}],[-2,[-1],.3,1.2,{style:'slit'}]]}});a.roof(-4,-7,2.3,3.4,14.2,16.4,{along:'v',ends:[.01,0],over:.25});a.flue(-.6,2.9,1.4,.9,14,19.6)
    const g=a.house(-4.2,3.4,2.4,7,-9,10.6,{eaves:false,flat:'#b9b1a2',win:{e:[[4.8,[5.2],1,1.8,low]]}});for(const n of ['w','s','e']){const r=g[n];a.loose(TRIM,PLAIN,()=>{for(let u=.25;u<r.long;u+=.6)block(r,u-.13,u+.13,9.9,10.4,.42);block(r,-.45,r.long+.45,10.4,10.7,.5)});a.loose('#4b4f52',IRON,()=>{for(const y of [11.1,11.6])block(r,-.35,r.long+.35,y,y+.05,.4,.35);for(let u=-.3;u<=r.long+.4;u+=.8)block(r,u,u+.05,10.7,11.65,.4,.35)})}
  })
}

function curtain(k,t){
  const {loose}=t,wall=(a,b,w,y,ink=WALL)=>k.using({ink,kind:RUBBLE},()=>{const f=t.face(a,b);k.solid([f.at(0),f.at(f.long),f.at(f.long,-w),f.at(0,-w)],-9.4,y);loose(TRIM,PLAIN,()=>t.block(f,-.1,f.long+.1,y,y+.16,.1,-w-.1));loose('#3a3734',DARK,()=>{for(let u=3;u<f.long-2;u+=3.6)for(const [d,h] of [[0,-2],[1.4,-5]]){const x=u+d;if(x<f.long-1)t.block(f,x-.06,x+.06,h,h+1,.03)}})})
  k.using(story(['Southern curtain wall','Südliche Ringmauer'],['In 1793 the owner had the keep and the southern curtain wall pulled down. Since then the court lies open behind a low wall, with the stump of a round tower at its corner.','1793 ließ der Besitzer den Bergfried und die südliche Ringmauer abtragen. Seither liegt der Hof offen hinter einer niedrigen Mauer, mit dem Stumpf eines Rundturms an der Ecke.']),()=>{
    wall([-23.6,23.6],[-19.8,33.4],1.3,.9);wall([-14.4,35.2],[3.4,28],1,.9);wall([10.6,20.8],[18.6,7],1,.9)
    const [x,z]=[-17,35.6];k.using({ink:'#a8a290',kind:RUBBLE},()=>{k.cone(x,z,3.7,3.35,-9.6,-7,26);k.cone(x,z,3.35,3.35,-7,1.7,26)});loose(TRIM,PLAIN,()=>{k.cone(x,z,3.5,3.55,.7,.95,26);k.cone(x,z,3.5,3.5,1.6,1.85,26)});loose('#3a3734',DARK,()=>{for(const b of [230,265,200,300]){const f=side(x,z,3.35,b,.8);t.block(f,.34,.46,-3,-2,.04)}})
  })
  k.using(story(['Gate and bridge','Tor und Brücke'],['A fixed bridge crosses the ditch to the forecourt in the south-east.','Eine feste Brücke führt über den Graben zum Vorhof im Südosten.']),()=>{
    const a=[7.6,25],d=[.58,.815],n=[-d[1],d[0]],q=(s,o)=>[a[0]+d[0]*s+n[0]*o,a[1]+d[1]*s+n[1]*o],box=(s0,s1,o0,o1)=>[q(s0,o0),q(s1,o0),q(s1,o1),q(s0,o1)];k.using({ink:OLD,kind:ASHLAR},()=>{k.solid(box(-1.5,14,-2.1,2.1),-.9,.02);for(const s of [1.2,5.8,10.4])k.solid(box(s,s+1.5,-2,2),-9.4,-.85);for(const o of [-2.1,1.75])k.solid(box(.5,14,o,o+.35),0,1);for(const o of [-2.7,2.7])k.solid(box(-.4,.7,o-.55,o+.55),-9,2.9)});loose(TRIM,PLAIN,()=>{for(const o of [-2.7,2.7]){k.solid(box(-.55,.85,o-.7,o+.7),2.9,3.15);const [x,z]=q(.15,o);k.cone(x,z,.2,.35,3.15,3.5,8);k.cone(x,z,.35,.06,3.5,4,8)}})
    k.using({ink:WALL,kind:RUBBLE},()=>{k.solid([[10.6,20.8],[11.2,24.2],[10,25],[9.6,21]],-9.4,.9);k.solid([[3.4,28],[5,26.6],[6,27.6],[4.4,29]],-9.4,.9)})
  })
}

export const castle=surveyed({
  id:'saintbrisson',name:['Château de Saint-Brisson','Schloss Saint-Brisson'],place:['Saint-Brisson-sur-Loire, France','Saint-Brisson-sur-Loire, Frankreich'],spot:[2.6822,47.6501],zero:155,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Middle Ages to 19th century','Mittelalter bis 19. Jahrhundert']]],
  clear:clearOf(BARE),level:[[COURT,0],[[[-38,-20],[8,-20],[32,-6],[32,10],[23,12],[15,23],[18,30],[8,34],[-10,44],[-26,44],[-29,28],[-38,20]],(x,z,y)=>Math.min(y,-7.4)]],
  look:{loose:true,wall:['#e6dcc6',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground and trees come from the laser survey of the French mapping agency, and so do the outlines and heights of all buildings. The front of the gallery wing, the eastern pavilion and the western side above the slope are drawn by hand after photographs. Few photographs of the outside were found, so the northern side and parts of the court are estimated.','Boden und Bäume stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen aller Gebäude. Die Front des Galerieflügels, der Ostpavillon und die Westseite über der Böschung sind von Hand nach Fotografien gezeichnet. Von außen fanden sich nur wenige Fotografien, deshalb sind die Nordseite und Teile des Hofs geschätzt.'],
  stages:[[2026,['Today','Heute'],['The hexagon on its hill, open to the south since 1793.','Das Sechseck auf seinem Hügel, seit 1793 nach Süden offen.']]],
  mini:{view:[[-4,2,8],205,28,120],foot:-9},home:[[-10,3,8],222,8,88],cover:[[-10,4,8],226,6,74],
  sights:[[['Gallery wing and eastern pavilion','Galerieflügel und Ostpavillon'],G.P(8,0).toSpliced(1,0,7),G.bear(196),2,36],[['Western side above the slope','Westseite über der Böschung'],[-26,3,12],248,0,56],[['Court','Hof'],[-2,6,0],186,18,60],[['Eastern round tower','Östlicher Rundturm'],[20,7,3],128,4,44],[['From above','Von oben'],[-3,0,8],160,52,96]],
  story:[['In 1135 King Louis VI besieged a castle here. Between 1210 and 1241 Stephen of Sancerre built a new one.','1135 belagerte König Ludwig VI. hier eine Burg. Zwischen 1210 und 1241 baute Stephan von Sancerre eine neue.'],
    ['The Séguier family owned it from 1567 and turned it into a residence. In 1793 Nicolas-Maximilien Séguier had the keep and the southern wall pulled down.','Ab 1567 gehörte sie der Familie Séguier, die sie zum Wohnschloss machte. 1793 ließ Nicolas-Maximilien Séguier den Bergfried und die südliche Mauer abtragen.'],
    ['Its last private owner left the castle to the village in 1987. It has been a listed monument since 1993.','Die letzte private Besitzerin vermachte das Schloss 1987 dem Dorf. Seit 1993 steht es unter Denkmalschutz.']],
  sources:[['French Ministry of Culture, Mérimée PA00099002','https://pop.culture.gouv.fr/notice/merimee/PA00099002'],['frenchchateau.net: Château de Saint-Brisson','https://frenchchateau.net/chateaux-of-centre/chateau-de-saint-brisson.html']]
})
