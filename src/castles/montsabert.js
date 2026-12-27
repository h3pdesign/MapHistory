import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,CLOTH,PLAIN,RUBBLE,SLATE} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. u runs along the northern wing towards the
// south-east, v towards the south-west. Zero is 62 m above the sea; the court lies two metres lower.
const Q=turned(0,0,118),{P,ring,box}=Q
const BARE=[[[-32,-26],[-24,-38],[-14,-34],[4,-20],[33,-6],[30,10],[17,28],[14,32],[2,32],[-16,22],[-14,8],[2,8],[-6,-2],[-34,-20]]]
const WALL='#ddd2bb',TRIM='#e4dbc6',OLD='#d0c5ad',w={style:'cross',edge:.18,sill:true}

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:'#5c636b',lead:'#7d858c',brick:'#cbb9a4',bars:'#e6e2d6'})
  pave(data,ring(area4(-44,-8,-6,-1)))
  k.using({ink:WALL,kind:PLAIN},()=>{keep(k,t);south(k,t);east(k,t);north(k,t);orangery(k,t);terrace(k,t,ground)})
}
/** Machicolation: three rising stones under a bay, with the wall on top. */
const brackets=(t,f,a,b,y,{step=.95,out=.5}={})=>t.loose(TRIM,PLAIN,()=>{const n=Math.round((b-a)/step);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n;for(let j=0;j<3;j++)t.block(f,Math.max(a,u-.16),Math.min(b,u+.16),y+j*.42,y+.46+j*.42,out*(j+1)/3)}for(let i=0;i<n;i++)t.m.arch(f,a+(b-a)*(i+.5)/n,y+1.1,y+1.1,(b-a)/n/2-.14,.16,out,5)})

function keep(k,t){
  const U=-.3,V=16.1
  k.using(story(['Great tower','Großer Turm'],['The oldest of the towers dates from the 14th century. Its battlements, still there on an early photograph, have given way to a plain parapet.','Der älteste der Türme stammt aus dem 14. Jahrhundert. Seine Zinnen, auf einer frühen Fotografie noch zu sehen, sind einer glatten Brüstung gewichen.']),()=>{
    const B=a=>Q.bear(a),[x,z]=t.tower(U,V,4.8,-3.4,18.3,{n:36,belts:[5.2],win:[[B(300),13.4,1,2.6,{...w,hood:'gable'}],[B(300),4.4,1,2.4,w],[B(5),9,1,2.4,{...w,hood:true}],[B(5),1,.9,2,{style:'plain'}],[B(90),7,1,2.2,w]]});k.using({ink:'#bdb3a0',kind:PLAIN},()=>k.cone(x,z,4.95,4.95,18.2,20.1,36));t.loose(TRIM,PLAIN,()=>k.cone(x,z,5.06,5.06,18,18.35,36));k.using({ink:'#a9a89c',kind:CLOTH},()=>k.cone(x,z,4.4,4.4,20,20.14,30))
    // Straight parts that tie the tower to the southern wing.
    const f=t.house(2.4,12.6,6.6,19.2,-3,18.3,{faces:[],eaves:false,win:{s:[[12.9,[5.4],.7,1.2,{rows:3,edge:.12}],[8.6,[5.4],.7,1.8,{rows:4,edge:.12}],[4.6,[5.4],.8,1.8,{rows:4,edge:.12}]],n:[[4,[4.4],1,2,w],[9,[4.4],1,2,w]]}});for(const n of ['s','n'])t.belt(f[n],[[18,.3,.12]]);k.using({ink:'#bdb3a0',kind:PLAIN},()=>k.solid(box(2.4,12.4,6.7,19.4),18.3,20,{top:['#a9a89c',CLOTH]}))
    const g=t.house(6.6,13,11.8,18,-3,17,{eaves:false,flat:'#a9a89c',win:{s:[[-.4,[7.4],.9,2.2,{style:'door',edge:.12}],[6.2,[9.4],.5,1.3,{style:'slit'}]],n:[[1,[10],1,2,w],[5.6,[10],1,2,w],[10,[10],1,2,w]]}});brackets(t,g.s,0,g.s.long,9.6);k.using({ink:WALL,kind:ASHLAR},()=>k.solid(box(6.6,17.9,11.8,18.55),10.9,14.4,{openings:t.rows(t.sides(6.6,17.9,11.8,18.55).s,[[12.4,[7.8,10.4],1,.9,{rows:2,edge:.12}]])}));t.belt(t.sides(6.6,17.9,11.8,18.55).s,[[14.3,.2,.12]]);t.belt(g.s,[[16.8,.3,.12]])
    // Stair turret with a pointed roof of stone.
    const [a,b]=t.tower(9.4,11.6,1.75,-2.6,20.4,{n:18,win:[[B(180),2,.5,1.3,{style:'plain',edge:.1}],[B(180),8,.5,1.3,{style:'plain',edge:.1}],[B(200),14,.5,1.3,{style:'plain',edge:.1}],[B(300),18.2,.4,1.1,{style:'plain',edge:.1}]]});k.using({ink:'#bfb5a1',kind:PLAIN},()=>{for(let i=0;i<13;i++){const r=e=>1.95*(1-e/14.4);k.cone(a,b,r(i),r(i+.75),20.4+i*.4,20.4+(i+1)*.4,18)}});t.m.finial(a,25.5,b,.8)
  })
}

function south(k,t){
  const E=14.3,[x,z]=P(16.3,17.6),r=4.95,ys=[-1.2,2.9,7,11]
  k.using(story(['Southern wing','Südflügel'],['The wing ends in a round tower above the lower garden. Columns of cross windows reach over all floors. After 1575 the family of Aubigné changed the old castle into a house to live in.','Der Flügel endet in einem runden Turm über dem unteren Garten. Säulen aus Kreuzfenstern reichen über alle Geschosse. Nach 1575 baute die Familie d’Aubigné die alte Burg zu einem Wohnschloss um.']),()=>{
    const B=a=>Q.bear(a);k.cone(x,z,r+.6,r,-9,-5.6,36);t.tower(16.3,17.6,r,-9,E,{n:36,win:[[B(158),0],[B(196),1]].flatMap(([a,s])=>ys.map((y,i)=>[a,y,1.35,2.5,i===3?{...w,sill:true}:w]).filter((_,i)=>!s||i>1)),eaves:false})
    const f=t.house(11.4,8,21.2,17.6,-3,E,{faces:['e'],eaves:false,win:{e:ys.map(y=>[y,[12.6],1.35,2.5,w]),w:[[0,[10.4],1.1,2,w]]}});t.belt(f.e,[[E-.3,.3,.2]]);t.loose(TRIM,PLAIN,()=>k.cone(x,z,r+.06,r+.25,E-.3,E,36))
    // One roof over the straight part and its round end.
    k.using({ink:'#5c636b',kind:SLATE},()=>{const top=v=>{const [a,b]=P(16.3,v);return [a,19.2,b]},q=(u,v)=>{const [a,b]=P(u,v);return [a,E-.1,b]},n=16,R=r+.4;for(let i=0;i<n;i++){const a=i=>{const e=-Math.PI/2+Math.PI*i/n;return q(16.3+R*Math.sin(e),17.6+R*Math.cos(e))};k.polygon([a(i),a(i+1),top(16.6)])}k.polygon([q(16.3+R,17.6),q(16.3+R,7.8),top(9.6),top(16.6)]);k.polygon([q(16.3-R,7.8),q(16.3-R,17.6),top(16.6),top(9.6)]);k.polygon([q(16.3+R,7.8),q(16.3-R,7.8),top(9.6)])});{const [a,b]=P(16.3,16.6);t.m.finial(a,19,b,1.6)}t.flue(17,12.8,1.4,2.2,16,21.6,{ink:'#cfc4ae',kind:ASHLAR})
    // Lower middle part with two bays on brackets and two dormers.
    const g=t.house(11.6,-2,20.6,8,-3,12.6,{faces:['e','w'],eaves:'plain',win:{e:ys.slice(0,3).map(y=>[y,[5,1],1.35,2.5,w]),w:[[-1.6,[3],1.4,2.6,{style:'door',edge:.24}],[-1,[6.4,0],1.2,2.2,w],[3.2,[6.4,3,0],1.2,2.3,w],[7.4,[6.4,3,0],1.2,2.3,w]]}}),e=g.e;t.roof(11.6,-2,20.6,8,12.6,18,{along:'v',ends:[.01,.01],over:.3});for(const v of [5,1])t.dormer(e,v,12.4,{w:1.9,h:2.4,deep:3,glass:1.2,light:'cross',rise:2,out:-.05});for(const v of [7,3]){const c=e.c(v);brackets(t,e,c-.95,c+.95,9.2,{step:.95,out:.6});const s=Q.F(21.2,v+.95,21.2,v-.95);k.using({ink:TRIM,kind:PLAIN},()=>k.solid(box(20.5,v-.95,21.2,v+.95),10.4,12.8,{openings:t.win(s,s.long/2,11,1.1,1,{rows:2,edge:.12})}))}
    t.flue(15.6,-2.8,1.6,1.4,16,20.4,{ink:'#cfc4ae',kind:ASHLAR})
  })
}

function east(k,t){
  const E=13.8,A=17.4,B=26.2,N=-16.2,S=-1.8,ys=[-1.2,3,7.2]
  k.using(story(['Eastern pavilion','Ostpavillon'],['A crown of machicolation with corner turrets runs round the main building. A steep slate roof rises behind it.','Ein Wehrgang auf Kragsteinen mit Ecktürmchen läuft um das Hauptgebäude. Dahinter steigt ein steiles Schieferdach auf.']),()=>{
    const f=t.house(A,N,B,S,-4,E,{faces:[],eaves:false,win:{e:[...ys.map(y=>[y,[-7.6],1.4,2.6,w]),[3.2,[-13.4],.7,2,{style:'plain'}],[-1,[-13.4],.7,1.8,{style:'plain'}]],s:ys.map(y=>[y,[23.2],1.2,2.4,w]),n:ys.slice(1).map(y=>[y,[20,23.4],1.2,2.3,w])}});for(const n of ['n','s','e'])t.belt(f[n],[[E-.25,.3,.3]])
    // Battlement walk on the eastern and northern sides.
    for(const [n,a,b,ring4] of [['e',0,f.e.long,[B-.2,N-.55,B+.55,S+.1]],['n',0,f.n.long,[A,N-.55,B+.55,N+.2]]]){brackets(t,f[n],a,b,9.6);k.solid(box(...ring4),10.9,E,{openings:t.rows(t.sides(...ring4)[n],[[12,n==='e'?[-14.6,-12,-10.2,-4.6]:[19,21.4,24],.6,.8,{style:'plain',edge:.1}]])})}
    t.m.hood(box(A-.4,N-.9,B+.9,S+.4).reverse(),[[0,E],[1,15.2],[4,21.4]],{ink:'#5c636b',seams:0});for(const v of [N+3.6,S-3.8]){const [x,z]=P(22,v);t.m.finial(x,21.2,z,1.8)}t.dormer(f.e,-7.6,E-3,{w:2,h:5,deep:3,glass:1.3,light:'cross',rise:2.6,out:.62})
    t.flue(20,S-.9,1.2,1.8,13,22.4,{ink:'#cfc4ae',kind:ASHLAR});t.flue(24.4,-11.2,1.6,1.2,15,23.4,{ink:'#cfc4ae',kind:ASHLAR})
    for(const [u,v,r,top,cap] of [[B+.1,S+.1,1.5,E,[[1.75,E],[1.2,15.4],[.1,18]]],[B+.4,N-.4,1.25,E+.6,[[1.5,E+.6],[.9,16.8],[.08,20.4]]]]){const [x,z]=P(u,v);t.loose(TRIM,PLAIN,()=>{for(let i=0;i<4;i++)k.cone(x,z,r*(.3+i*.2),r*(.5+i*.2),9+i*.44,9.44+i*.44,18)});t.tower(u,v,r,10.7,top,{n:18,win:[[Q.bear(130),12,.4,.8,{style:'plain',edge:.08}],[Q.bear(60),12,.4,.8,{style:'plain',edge:.08}]],cap,point:1.4})}
  })
}

function north(k,t){
  k.using(story(['Northern wing','Nordflügel'],['The northern wing closes the court. A gabled house and a slim round tower stand at its western end.','Der Nordflügel schließt den Hof. An seinem westlichen Ende stehen ein Giebelhaus und ein schlanker runder Turm.']),()=>{
    const f=t.house(-1,-14.6,17.6,-4,-3,13.4,{faces:['n','s'],eaves:'plain',win:{s:[[-1.2,[3.4,6.2,9],1.2,2.3,w],[3.2,[3.4,6.2,9],1.2,2.3,w],[7.6,[3.4,6.2,9],1.2,2.3,w]],n:[[3.6,[2,6,10,14],1.2,2.2,w],[8,[2,6,10,14],1.2,2.2,w]]}});t.roof(-1,-14.6,17.6,-4,13.4,18.4,{along:'u',ends:[.01,.01],over:.3});t.flue(9.8,-8.8,1.4,1.4,16,20.8,{ink:'#cfc4ae',kind:ASHLAR});for(const u of [4.8,8.4])t.dormer(f.s,u,13.2,{w:1.7,h:2.2,deep:2.6,glass:1.1,light:'cross',rise:1.6,out:-.1})
    const g=t.house(-5.6,-12,1.4,-1.2,-3,12.2,{faces:['s','w','e'],eaves:false,belts:[7.6],win:{s:[[8.6,[-1.2],.9,2.2,{rows:5}],[3.4,[-1.2],.9,2.8,{rows:6}],[-1.4,[-2.6],1.3,2.5,{style:'door',edge:.24}]],w:[[3.4,[-6.4],1,2.2,w],[8.6,[-6.4],1,2,w]]}});t.roof(-5.6,-12,1.4,-1.2,12.2,17.8,{along:'v',ends:[.01,0],over:.15});t.loose(TRIM,PLAIN,()=>{for(const s of [-1,1])t.m.arch(g.s,g.s.long/2+s*.9,13.4,13.4,.24,.1,.08,8,0,360)})
    t.tower(-3.6,-14,2.9,-2.6,14.8,{n:26,win:[[Q.bear(300),7.4,.45,1.2,{style:'plain',edge:.1}],[Q.bear(270),2.6,.45,1.2,{style:'plain',edge:.1}]],cap:[[3.2,14.8],[2.2,16.6],[1.1,19],[.12,21.4]],point:1.8})
  })
}

function orangery(k,t){
  k.using(story(['Orangery and chapel wing','Orangerie und Kapellenflügel'],['The orangery and the chapel were built at the end of the 17th century, when the southern rampart gave way to a terrace with formal beds.','Orangerie und Kapelle entstanden am Ende des 17. Jahrhunderts, als der südliche Wall einer Terrasse mit strengen Beeten wich.']),()=>{
    const a={style:'arch',edge:.2,rows:5};t.house(-31.4,-18,-11.6,-9.4,-3,6.6,{faces:['s','n'],eaves:'plain',win:{s:[[-1,[-28.4,-23.4,-18.6,-13.8],1.9,3.8,a]],n:[[1,[-26,-18],1.2,2,{}]]}});t.roof(-31.4,-18,-11.6,-9.4,6.6,11,{along:'u',ends:[.01,.01],over:.25});t.house(-39.4,-20.6,-31.2,-8,-3,6.2,{edge:true,win:{s:[[-1,[-35.3],1.9,3.8,a]],w:[[-.8,[-17,-12],1.2,2.4,{}]]}});t.roof(-39.4,-20.6,-31.2,-8,6.2,11.4,{along:'v',ends:[4,4],over:.35});t.house(-11.6,-17.6,-5.8,-11.4,-3,6.6,{win:{s:[[-1.2,[-8.8],1.2,2.4,{style:'door',edge:.2}],[2.8,[-8.8],1.1,1.8,{}]]}});t.roof(-11.6,-17.6,-5.8,-11.4,6.6,9.2,{along:'u',ends:[.01,.01],over:.2})
  })
}

function terrace(k,t,ground){
  k.using({ink:OLD,kind:RUBBLE},()=>{const l=[[-46.5,41],[-22,31.6],[6.4,25]],m=[[24.6,20.6],[35,15.4]];for(const q of [l,m])for(let i=1;i<q.length;i++){const f=Q.F(...q[i-1],...q[i]),n=Math.ceil(f.long/6);for(let j=0;j<n;j++){const a=j*f.long/n,b=(j+1)*f.long/n+.05,y=Math.max(...[a,b].map(u=>ground(...f.at(u,-1.6))));k.solid([f.at(a,.3),f.at(b,.3),f.at(b,-.4),f.at(a,-.4)],y-6,y+.7)}}})
  for(const u of [-30,-22,-14])t.topiary(u,-6.6,ground(...P(u,-6.6)),1.6,.6)
}

export const castle=surveyed({
  id:'montsabert',name:['Château de Montsabert','Schloss Montsabert'],place:['Coutures, France','Coutures, Frankreich'],spot:[-.3438,47.3759],zero:62,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e4dac4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, the trees and the houses come from the laser survey of the French mapping agency, and so do the outlines and heights of the castle. The western side is drawn by hand after recent photographs, the southern side after an early one. No usable photographs were found of the court, the northern side and the orangery, so their windows are estimated.','Der Boden, die Bäume und die Häuser stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen des Schlosses. Die Westseite ist von Hand nach neueren Fotografien gezeichnet, die Südseite nach einer frühen. Von Hof, Nordseite und Orangerie fanden sich keine brauchbaren Fotografien, ihre Fenster sind deshalb geschätzt.'],
  stages:[[2026,['Today','Heute'],['The castle on its terrace at the edge of the woods.','Das Schloss auf seiner Terrasse am Waldrand.']]],
  mini:{view:[[P(8,2)[0],5,P(8,2)[1]],Q.bear(215),26,130],foot:-5},home:[[P(8,3)[0],7,P(8,3)[1]],Q.bear(212),14,84],cover:[[P(10,3)[0],8,P(10,3)[1]],Q.bear(208),9,68],
  sights:[[['Great tower from the west','Großer Turm von Westen'],[P(4,14)[0],9,P(4,14)[1]],Q.bear(292),4,44],[['Southern side','Südseite'],[P(18,8)[0],8,P(18,8)[1]],Q.bear(132),4,52],[['Eastern pavilion','Ostpavillon'],[P(24,-8)[0],10,P(24,-8)[1]],Q.bear(66),10,30],[['Court','Hof'],[P(6,2)[0],7,P(6,2)[1]],Q.bear(268),20,40],[['From above','Von oben'],[P(2,0)[0],2,P(2,0)[1]],Q.bear(215),55,140]],
  story:[['Guy de Pommerieux held the castle in the 14th century. It passed to the family of Laval, and in 1371 to Bertrand du Guesclin, the great commander of the king of France, when he married Jeanne de Laval.','Guy de Pommerieux besaß die Burg im 14. Jahrhundert. Sie kam an die Familie Laval und 1371 an Bertrand du Guesclin, den großen Feldherrn des französischen Königs, als er Jeanne de Laval heiratete.'],
    ['The family of Aubigné followed in 1575, changed the castle and built the chapel.','1575 folgte die Familie d’Aubigné, baute die Burg um und errichtete die Kapelle.'],
    ['The architect Hodé restored it in the 19th century. It has been protected since 1986.','Der Architekt Hodé erneuerte es im 19. Jahrhundert. Seit 1986 steht es unter Schutz.']],
  sources:[['French Ministry of Culture, Mérimée: Château de Montsabert','https://pop.culture.gouv.fr/notice/merimee/PA00109068'],['Atlantic Loire Valley: Château de Montsabert','https://www.atlantic-loire-valley.com/visits/castles/chateau-de-montsabert']]
})
