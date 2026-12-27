import {surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,CLOTH,DARK,LEAVES,PLAIN,RUBBLE,SLATE} from './kit.js'
import {face} from './facade.js'
import {manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The house and the wings stand three degrees askew to
// each other, so H is the frame of the house, W that of the wings and M that of the moat, which was drawn from the aerial picture.
// The court lies at about -0.5, 43 m above the sea at 0.
const W=turned(0,0,134.7),H=turned(...W.P(.8,-30.7),137.8),M=turned(0,0,128)
const BARE=[[[40.5,-78.4],[80.8,-34],[33.4,9],[-6.9,-35.4]],[[-13,-57.9],[56.6,8.2],[6,59.4],[-62.3,-8.2]]]
const WALL='#f1e9d2',TRIM='#e6dcc2',ROOF='#6b7078',SHUT='#dedbd8'

function more(k,ground){
  const house=manor(k,H,{wall:[WALL,PLAIN],trim:TRIM,slate:ROOF}),wings=manor(k,W,{wall:['#eae1ca',ASHLAR],trim:TRIM,slate:ROOF})
  k.using({ink:WALL,kind:PLAIN},()=>{main(k,house);side(k,wings);west(k,wings);east(k,wings);moat(k,wings,ground)})
}

function main(k,t){
  const E=14.9,{loose,block,spot}=t,A=23.9,three=[-2.85,0,2.85],outer=[-13.7,-11.2,-8.6,-5.9,5.9,8.6,11.2,13.7],low={rows:5,edge:.16,shut:SHUT,sill:false},first={rows:5,edge:.16,shut:SHUT},top={rows:4,edge:.16,hood:false}
  k.using(story(['The marshal’s house','Das Haus des Marschalls'],['Marshal de Contades had it built from 1772 to 1776 by the architect Nicolas Barré. It came through the Revolution unharmed, with its furniture, and still belongs to his descendants.','Marschall de Contades ließ es von 1772 bis 1776 vom Architekten Nicolas Barré bauen. Es überstand die Revolution unversehrt und mit seinen Möbeln und gehört noch immer seinen Nachkommen.']),()=>{
    const back=[-21,-17.5,...outer,...three,17.5,21],sides=[-7.5,-3,1.5]
    const f=t.house(-A,-11.1,A,5.4,-2,E,{belts:[1,5.9,6.3],eaves:'teeth',win:{s:[[1.2,outer,1.15,3,low],[6.6,outer,1.15,2.9,first],[11.1,outer,1.1,1.8,top]],n:[[1.2,back,1.15,3,low],[6.6,back,1.15,2.9,first],[11.1,back,1.1,1.8,top]],w:[[6.6,sides,1.15,2.9,first],[11.1,sides,1.1,1.8,top]],e:[[6.6,sides,1.15,2.9,first],[11.1,sides,1.1,1.8,top]]}})
    const c=t.house(-4.9,4,4.9,5.95,-2,E,{belts:[5.9,6.3],eaves:'teeth',faces:['s','e','w'],win:{s:[[.9,three,1.4,3.7,{style:'arch',edge:.16,shut:SHUT,sill:false,rows:6}],[6.6,three,1.2,2.9,{...first,hood:'gable'}],[11.1,three,1.15,1.8,top]]}});t.pediment(c.s,.1,9.7,E,2.3,{out:.34});loose(TRIM,PLAIN,()=>{for(let i=0;i<13;i++){const a=(i-6)/6,[x,y,z]=spot(c.s,4.9+a*3,.24,E+.55+(1-Math.abs(a))*.7);k.cone(x,z,.26,.05,y-.3,y+.3,6)}})
    t.steps(c.s,4.9,10.6,.85,-.4,{n:6,tread:.42,ink:'#c9c0ad'})
    // Main roof between the pavilions, with round windows of stone and tall chimneys of brick.
    t.roof(-A,-11.1,A,5.4,E,22.1,{ends:[6.2,6.2]});for(const u of [-11.2,-8.5,8.5,11.2])t.dormer(f.s,u,E+.35,{style:'eye',w:1.7,deep:1.6,out:-.35});for(const u of [-11.2,-5.9,0,5.9,11.2])t.dormer(f.n,u,E+.35,{style:'eye',w:1.7,deep:1.6,out:-.35})
    for(const u of [-9.8,-3.6,4.6,10.8])t.flue(u,1.3,.95,1.7,17,23.9,{ink:'#cba391'});for(const u of [-12.8,-8.6,-2.2,4.4,15.4])t.flue(u,-6.6,.95,1.9,17.4,22.9,{ink:'#d6c9b2',kind:ASHLAR})
    // The two pavilions with their pointed roofs.
    for(const s of [-1,1]){const a=s<0?-A:15.2,b=s<0?-15.2:A,u=(a+b)/2,g=t.house(a,2,b,11.7,-2,E,{belts:[1,5.9,6.3],eaves:'teeth',faces:['s','e','w'],win:{s:[[.8,[u],1.5,3.9,{style:'arch',edge:.2,sill:false,rows:6}],[6.6,[u],1.3,3,{rows:5,edge:.2,shut:s>0?SHUT:undefined,hood:'gable'}],[11.1,[u],1.15,1.8,top]],[s<0?'e':'w']:[[1.2,[7.4],1.05,3,{...low,shut:undefined}],[6.6,[7.4],1.05,2.9,{...first,shut:undefined}],[11.1,[7.4],1,1.8,top]],[s<0?'w':'e']:[[11.1,[4.5,8.4],1.05,1.8,top],[6.6,[8.4],1.05,2.8,first]]}})
      for(let y=.2;y<5.6;y+=.62)loose('#d9cfb6',PLAIN,()=>{const w=1.25;block(g.s,0,4.35-w,y,y+.05,.02);block(g.s,4.35+w,g.s.long,y,y+.05,.02)});t.roof(a,1.4,b,11.7,E,21.2,{along:'v',ends:[4.6,4.4],over:.5});t.dormer(g.s,u,E+.7,{w:2,h:2.4,deep:2.2,out:-.8,glass:1.15,rise:.75});t.steps(g.s,g.s.long/2,3.4,.75,-.4,{n:5,tread:.4,ink:'#c9c0ad'})}
  })
  loose('#e8e4da',PLAIN,()=>{for(const u of [-12.4,-9.8,-7.2,7.2,9.8,12.4])k.solid(H.box(u-.5,7.2,u+.5,8.2),-1,.3)});for(const u of [-12.4,-9.8,-7.2,7.2,9.8,12.4])loose('#4d6a3c',LEAVES,()=>{const [x,z]=H.P(u,7.7);k.cone(x,z,.45,.9,.3,1.2,8);k.cone(x,z,.9,.15,1.2,2,8)})
}

/** The low wings with flat roofs beside the house. */
function side(k,t){
  const {loose}=t,E=7.3,o={belts:[.6,5.7],eaves:'bold',flat:'#9aa2a8',kind:PLAIN},g={rows:6,edge:.2}
  k.using(story(['Low wings','Niedrige Flügel'],['Two low wings with flat roofs join the house to the older stables on both sides.','Zwei niedrige Flügel mit flachem Dach verbinden das Haus auf beiden Seiten mit den älteren Stallungen.']),()=>{
    const a=t.house(-30,-29,-22.6,-11.2,-1.6,E,{...o,win:{s:[[1.2,[-26.3],1.2,3.2,g]],e:[[1.2,[-13.4,-16.2],1.2,3.2,g]],w:[[1.2,[-26,-21],1.1,2.6,g]]}}),b=t.house(25.2,-31,33,-8.4,-1.8,E,{...o,win:{s:[[1.2,[29.4],1.2,3.2,g]],w:[[1.2,[-14.6,-11],1.2,3.2,g]],e:[[1.2,[-28,-23,-18,-13],1.2,3,g]]}})
    for(const f of [a.s,a.e,b.s,b.w,b.e])k.using({ink:TRIM,kind:PLAIN},()=>t.block(f,.1,f.long-.1,E,E+.6,0,-.4));for(const [u,v] of [[-26.5,-16.4],[-26.5,-24.6],[28.8,-13.6],[29,-27.6]])t.flue(u,v,1,1.7,E,10.2)
    loose('#4f6d3b',LEAVES,()=>{t.block(b.w,.2,b.w.long-13.2,-1.4,5.6,.4);t.block(b.s,.2,3,-1.4,5.4,.4);t.block(b.s,5.6,b.s.long-.2,-1.4,5.3,.4)})
  })
}
const tower=(k,t,u,v,r,name)=>k.using(name,()=>{
  const [x,z]=W.P(u,v);t.tower(u,v,r,-6,6.6,{kind:ASHLAR,win:[[W.bear(200),2.2,.8,1.4,{rows:3}],[W.bear(120),2.4,.7,1.2,{rows:3}],[W.bear(240),2.4,.7,1.2,{rows:3}]],n:32});t.loose(TRIM,PLAIN,()=>{for(let i=0;i<44;i++){const a=i/44*6.2832,c=[x+Math.sin(a)*(r+.18),z-Math.cos(a)*(r+.18)];k.cone(c[0],c[1],.08,.17,5.1,5.8,5)}k.cone(x,z,r+.36,r+.42,5.8,6.7,32)})
  t.bell(x,z,[[r+.6,6.6],[r*.72,8.7],[r*.42,10.8],[.9,12.2]],{n:32,ink:ROOF});t.loose('#59626b',PLAIN,()=>{for(let i=0;i<6;i++){const a=i/6*6.2832;k.beam([x+Math.sin(a)*.72,12.1,z-Math.cos(a)*.72],[x+Math.sin(a)*.72,13.3,z-Math.cos(a)*.72],.14)}k.cone(x,z,.95,.85,11.9,12.2,12);k.cone(x,z,1,.06,13.3,15.2,12)});t.finial(x,15.1,z,1.2)
})
function west(k,t){
  const {loose,block,dormer}=t,E=5.7
  k.using(story(['Stables','Stallungen'],['The stables frame the court. White dormers stand above a row of blind arches, the one in the middle with a carved horse.','Die Stallungen rahmen den Hof. Über einer Reihe von Blendbögen stehen weiße Gauben, die mittlere mit einem gemeißelten Pferd.']),()=>{
    const at=[-7.6,-3.6,.4,4.4,8.4,12.4,16.4,20],f=t.house(-40.3,-10.6,-30.6,24,-2,E,{kind:PLAIN,belts:[.2,4.9],win:{e:[[-.6,[-7.6,.4,8.4,16.4],1.15,3.4,{rows:6,sill:false,edge:.12}],[.6,[-3.6,4.4,12.4],1.1,2.2,{rows:4,edge:.12}]],w:[[2,[-6,2,10,18],1,1.6,{rows:3}]]}})
    loose(TRIM,PLAIN,()=>{for(const v of at.slice(0,-1)){t.arch(f.e,f.e.c(v),0,2.9,1.45,.22,.07,8)}});t.roof(-40.3,-10.6,-30.6,24,E,11.1,{along:'v',ends:[0,0],shift:-.4});for(const v of [-5.6,1.6,9.6,15.4])dormer(f.e,v,E+.5,{w:1.7,h:1.7,deep:2,glass:1,style:'gable',out:-.3});dormer(f.e,5.6,E+.2,{w:2.3,h:2,deep:2,glass:.4,style:'bow',out:-.15})
    const g=t.house(-40.3,-27,-30.6,-10.6,-2,E,{win:{e:[[.2,[-24],1.2,3.4,{style:'door'}]],w:[[1.4,[-24,-19,-14],1.1,2,{rows:4}]],s:[]},faces:['w','n']});void g;t.roof(-40.3,-27,-30.6,-10.6,E,10.4,{along:'v',ends:[3,3]});t.house(-47,18.6,-40,25.6,-3,4.2,{top:7,win:{n:[[.8,[-44],1,1.7,{rows:3}]],w:[[.8,[22],1,1.7,{rows:3}]]}})
  })
  tower(k,t,-33.6,27.2,5.1,story(['Old towers','Alte Türme'],['Two round towers and the moat are left of the older castle that stood here before 1772.','Zwei Rundtürme und der Graben blieben von der älteren Burg, die hier vor 1772 stand.']))
}
function east(k,t){
  const {loose,block,dormer,spot}=t,E=5.4
  k.using(story(['Chapel','Kapelle'],['The chapel of the 16th century, older than the house, shows its steep gable with a small bell tower to the court.','Die Kapelle aus dem 16. Jahrhundert, älter als das Haus, zeigt zum Hof ihren steilen Giebel mit einem kleinen Glockenturm.']),()=>{
    const f=t.house(30.2,-3.4,42.6,4.8,-2.4,6.9,{win:{w:[[-.9,[.7],1.15,2.4,{style:'door',hood:'gable'}],[4.6,[.7],.9,1.2,{style:'arch',rows:2}]],n:[[2.4,[34,38.5],1.1,3.2,{style:'pointed',rows:6}]],e:[[2.2,[.7],2.2,4.2,{style:'pointed',rows:7}]]},top:13.4,along:'u',ends:[0,0]}),g=f.w
    loose(TRIM,PLAIN,()=>{for(const s of [-1,1])for(let i=1;i<9;i++){const [x,y,z]=spot(g,g.long/2+s*(g.long/2)*(1-i/9),-.1,6.9+6.5*i/9);k.cone(x,z,.18,.05,y+.15,y+.6,5)}for(const s of [-1,1])block(g,g.long/2+s*.62-.18,g.long/2+s*.62+.18,12.6,15.1,.1,-.6);block(g,g.long/2-.95,g.long/2+.95,12.4,12.9,.16,-.7)});const [x,z]=g.at(g.long/2,-.3);k.cone(x,z,.95,.05,15,17,4);k.cone(x,z,.3,.38,14.1,14.6,8)
    const v=t.house(31.6,-8.4,36.4,-3.4,-2,4.4,{top:6.8,win:{w:[[-1,[-6],2,3.6,{style:'gate'}]]}});void v
  })
  k.using(story(['Coach house','Remise'],['Coaches and harness still stand behind the wide openings of the eastern wing.','Hinter den weiten Öffnungen des Ostflügels stehen noch immer Kutschen und Geschirre.']),()=>{
    const f=t.house(30.4,4.8,42.6,32,-3,E,{kind:PLAIN,belts:[4.6],win:{w:[[2,[8,24.6],1,1.4,{rows:3}]],e:[[1,[8,13,18,23,28],1.1,1.8,{rows:4}]],s:[[1,[37,40.5],1.1,1.9,{rows:4}],[-1.6,[38.7],1.1,1.7,{rows:3}]]}});t.roof(30.4,4.8,42.6,32,E,11,{along:'v',ends:[0,5]})
    for(const v of [12.6,16.4,20.2]){loose('#2c2824',DARK,()=>block(f.w,f.w.c(v)-1.35,f.w.c(v)+1.35,-1.6,2,.02));loose(TRIM,PLAIN,()=>t.arch(f.w,f.w.c(v),-1.4,2.1,1.5,.24,.08,8))}loose(TRIM,PLAIN,()=>{for(const v of [8.6,24.4])t.arch(f.w,f.w.c(v),-1.4,2.1,1.5,.24,.08,8)});for(const v of [10.8,19])dormer(f.w,v,E+.5,{w:1.7,h:1.7,deep:2,glass:1})
  })
  tower(k,t,31.4,30.3,4.8,{})
}
function moat(k,t,ground){
  const {balustrade}=t,left=[[-37,29.2],[-36.4,33.2],[-30.6,34.4],[-30,40],[-27.4,46.4],[-22.6,51.8],[-17,55.2],[-11.8,57]],right=[[-5.2,57.2],[2.6,57],[9.6,54.8],[14.6,50],[17.4,43],[24.6,44],[25.6,39.4]]
  k.using(story(['Moat','Graben'],['The dry moat of the older castle curves around the court. A stone bridge crosses it, and a balustrade runs along its edge.','Der trockene Graben der älteren Burg umzieht den Hof im Bogen. Eine Steinbrücke führt hinüber, an seinem Rand läuft eine Balustrade.']),()=>{
    for(const line of [left,right])for(let i=0;i<line.length-1;i++){const f=face(M.P(...line[i]),M.P(...line[i+1])),[x,z]=f.at(f.long/2,-3),y=Math.max(-2.4,ground(x,z))+.12;k.using({ink:'#bdb29c',kind:RUBBLE},()=>k.solid([f.at(-.1,.35),f.at(f.long+.1,.35),f.at(f.long+.1,-.45),f.at(-.1,-.45)],-8.5,y));balustrade(f,0,f.long,y,{h:.95,step:.42,every:3.4,ink:'#cfc6b2'})}
    const b=M.box(-11.6,54.5,-5.4,72);k.using({ink:'#bdb29c',kind:RUBBLE},()=>k.solid(b,-3.2,-1.75,{top:['#c9b48e',CLOTH]}));for(const u of [-11.6,-5.4]){const f=face(...u<-9?[M.P(u,57),M.P(u,72)]:[M.P(u,72),M.P(u,57)]);balustrade(f,0,f.long,-1.8,{h:.95,step:.42,every:3.4,ink:'#cfc6b2'});k.using({ink:'#bdb29c',kind:RUBBLE},()=>{for(const q of [2,8,14])k.solid([f.at(q-.8,0),f.at(q+.8,0),f.at(q+.8,-6),f.at(q-.8,-6)],-8,-3)})}
  })
}

export const castle=surveyed({
  id:'montgeoffroy',name:['Château de Montgeoffroy','Schloss Montgeoffroy'],place:['Mazé-Milon, France','Mazé-Milon, Frankreich'],spot:[-0.2764,47.4689],zero:43,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['6',['Baroque','Barock']]],
  clear:(x,z)=>clearOf(BARE)(x,z)||Math.hypot(x+4,z-14)<44,
  look:{loose:true,wall:['#e4dac6',6],trim:'#d9cfba',windows:{wide:1,high:1.5,every:5,story:3.2},parts:[]},
  more,
  about:['The ground with its moat, the trees and the houses around come from the laser survey of the French mapping agency, and so do the outlines and heights of all buildings. The fronts towards the court are drawn by hand after photographs, window by window: house, pavilions, stables, chapel and towers. Estimated are the garden front and the outer sides of the wings. Statues and carvings are simplified, and the inside is not shown.','Gelände mit Graben, Bäume und Häuser ringsum stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse und Höhen aller Gebäude. Die Fronten zum Hof sind von Hand nach Fotografien gezeichnet, Fenster für Fenster: Haus, Pavillons, Stallungen, Kapelle und Türme. Geschätzt sind die Gartenfront und die Außenseiten der Flügel. Bauschmuck ist vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The house of the marshal with its court of honour between stables, chapel and moat.','Das Haus des Marschalls mit seinem Ehrenhof zwischen Stallungen, Kapelle und Graben.']]],
  mini:{view:[[0,5,0],W.bear(200),32,150],foot:-4},home:[[0,5,0],W.bear(196),15,120],cover:[[2,6,-6],W.bear(196),14,98],
  sights:[[['Court front','Hoffront'],[...H.P(0,2).slice(0,1),7,H.P(0,2)[1]],H.bear(180),5,62],[['Stables and old tower','Stallungen und alter Turm'],[W.P(-33,8)[0],4,W.P(-33,8)[1]],W.bear(118),9,48],[['Chapel and coach house','Kapelle und Remise'],[W.P(32,12)[0],5,W.P(32,12)[1]],W.bear(262),8,50],[['Garden front','Gartenfront'],[H.P(0,-8)[0],7,H.P(0,-8)[1]],H.bear(12),10,48],[['Moat and bridge','Graben und Brücke'],[M.P(-10,52)[0],0,M.P(-10,52)[1]],M.bear(205),12,60],[['From above','Von oben'],[0,0,0],W.bear(190),50,160]],
  story:[['An older castle with towers and a moat stood here. Its two round towers were kept, and so was the chapel of the 16th century.','Hier stand eine ältere Burg mit Türmen und Graben. Zwei ihrer Rundtürme blieben erhalten, ebenso die Kapelle aus dem 16. Jahrhundert.'],
    ['The Marshal de Contades had the present house built from 1772 to 1776. Its architect was Nicolas Barré.','Der Marschall de Contades ließ das heutige Haus von 1772 bis 1776 bauen. Architekt war Nicolas Barré.'],
    ['The castle came through the Revolution without damage. The founder’s descendants have kept it with its furniture of that time and still live there.','Das Schloss überstand die Revolution ohne Schaden. Die Nachkommen des Bauherrn haben es mit den Möbeln der Zeit bewahrt und leben noch immer dort.']],
  sources:[['French Ministry of Culture, Mérimée PA00109179','https://pop.culture.gouv.fr/notice/merimee/PA00109179'],['Pays de la Loire tourism: Château de Montgeoffroy','https://www.enpaysdelaloire.com/objet_touristique/23493']]
})
