import {pave,surveyed} from './survey.js'
import {clearOf,turned} from './valois.js'
import {ASHLAR,CLOTH,DARK,PLAIN,RUBBLE,TILES,WOOD} from './kit.js'
import {area4,manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. The buildings stand around a court that opens to the
// north: u runs to the right as seen from the south, v towards the south. The court lies at 0, 70 m above the sea.
const Q=turned(0,0,94),{P,ring,box}=Q
const BARE=[[[-71,-34],[-44,-30],[-42,-4],[-31,5],[-2,8],[0,-26],[14,-25],[14,8],[24,15],[24,30],[-76,22]]]
const WALL='#e6dcc5',TRIM='#dacdaf',SHEET='#d9d8d2',s={rows:5,edge:.16},low={style:'low',rows:5,edge:.18,key:true},small={style:'plain',edge:.14}

function more(k,ground,p,data){
  const t=manor(k,Q,{wall:[WALL,ASHLAR],trim:TRIM,slate:'#575d66',lead:'#7b838b',brick:'#c9ab9c',bars:'#d8d4c8'})
  for(const a of [[-29,-28.6,0,-26],[-22,-26,-20,8],[-12.4,-26,-10.4,8],[-28,-12.6,-1,-10.8],[-24,-2.4,-1,-.6]])pave(data,ring(area4(...a)))
  k.using({ink:WALL,kind:PLAIN},()=>{north(k,t);house(k,t);chapel(k,t);east(k,t);west(k,t);garden(k,t,ground)})
}
/** Round windows with a flat frame. */
const eyes=(t,f,us,y,r=.62)=>{const open=[];for(const u of us){const c=f.c(u);t.loose(TRIM,PLAIN,()=>t.m.arch(f,c,y,y,r,.24,.1,14,0,360));t.loose('#39424a',DARK,()=>t.m.arch(f,c,y,y,.02,r,.03,14,0,360));t.loose('#d8d4c8',PLAIN,()=>{t.block(f,c-.04,c+.04,y-r,y+r,.07);t.block(f,c-r,c+r,y-.04,y+.04,.07)})}return open}

function north(k,t){
  const {loose,block}=t
  k.using(story(['Northern range','Nordtrakt'],['Round windows run below the eaves of the northern range. At its end stands a pavilion with a richly framed window, now walled up.','Unter der Traufe des Nordtrakts läuft eine Reihe runder Fenster. An seinem Ende steht ein Pavillon mit einem reich gerahmten, heute vermauerten Fenster.']),()=>{
    // Corner block with two axes, tall and plain on the court side.
    const E=9.9,a=[-51.9,-47.4],f=t.house(-54.4,-25.4,-45,-16,-1,E,{edge:true,eaves:'plain',faces:['n','e'],belts:[4.2,7.7],win:{n:[[.8,a,1.3,2.5,low],[4.8,a,1.3,2.5,low]],e:[[.7,[-19.6],1.2,2.2,s],[-.2,[-22.8],1.1,2.7,{style:'door'}],[4.7,[-22.8,-19.6],1.2,2.4,s],[8,[-20.4],.7,1,small]]}});eyes(t,f.n,a,8.7);t.roof(-54.4,-25.4,-45,-16,E,14.2,{along:'v',ends:[4,3],over:.35});t.m.finial(...(q=>[q[0],14,q[1]])(P(-49.7,-21.4)),1);t.flue(-49,-15.6,1.1,1.6,9,16)
    const g=t.house(-63,-25.1,-54.4,-16.8,-1,10,{faces:['n'],eaves:'plain',flat:SHEET,belts:[4.2,7.7],win:{n:[[-.3,[-57],1.9,3.5,{style:'arch',back:'door',edge:.24,sill:false,key:true}],[5.2,[-61.6,-59,-56.2],1,.95,small],[.9,[-61.4],.8,1.3,small]],s:[[.8,[-60.5,-57],1.1,2.1,s],[5,[-60.5,-57],1.1,2,s]]}});eyes(t,g.n,[-61.6,-59,-56.2],8.7);k.using({ink:SHEET,kind:CLOTH},()=>{const q=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z]};k.polygon([q(-63,-16.6,9.9),q(-54.4,-16.6,9.9),q(-54.4,-25.2,10.3),q(-63,-25.2,10.3)])})
    const h=t.house(-71.4,-26.7,-62.8,-17.9,-1,10.6,{edge:true,eaves:'bold',belts:[4.3],win:{n:[[.8,[-65],.9,1.4,small]],w:[[1,[-24.6,-20.4],1.1,1.9,s],[5.4,[-24.6,-20.4],1.1,2.1,s]],s:[[5.4,[-67.1],1.1,2.1,s],[-.2,[-67.1],1.2,2.4,{style:'door'}]]}}),n=h.n,c=n.c(-67.1);t.roof(-71.4,-26.7,-62.8,-17.9,10.6,15.2,{along:'v',ends:[4,4],over:.4});t.m.finial(...(q=>[q[0],15,q[1]])(P(-67.1,-22.3)),1.1)
    loose('#8a7a62',WOOD,()=>{block(n,c-.8,c+.8,4.9,8,.04);for(const q of [-1,1])k.beam(t.spot(n,c-q*.75,.1,5),t.spot(n,c+q*.75,.1,7.9),.12)});loose(TRIM,PLAIN,()=>{for(const q of [-1,1]){block(n,c+q*1.05-.2,c+q*1.05+.2,4.8,8,.26);block(n,c+q*1.75-.2,c+q*1.75+.2,5.6,8.4,.18);k.beam(t.spot(n,c+q*1.6,.2,8.5),t.spot(n,c+q*.3,.2,9.3),.3,.26)}block(n,c-1.5,c+1.5,4.5,4.85,.42);block(n,c-1.6,c+1.6,8,8.45,.34);t.m.arch(n,c,8.45,8.45,.5,.2,.2,8);block(n,c-.7,c+.7,9.5,9.9,.12);for(const q of [-.9,0,.9])block(n,c+q-.16,c+q+.16,4,4.5,.3)})
  })
}

function house(k,t){
  k.using(story(['Main house','Wohnhaus'],['The house on the court is of fine cut stone. A small gable crowns its middle above the door.','Das Wohnhaus am Hof ist aus feinem Haustein. Ein kleiner Giebel krönt seine Mitte über der Tür.']),()=>{
    const E=8.6,u=[-13.4,-10.2,-7,-.6,2.4],f=t.house(-54.4,-16,-45,5,-1,E,{faces:['e','w'],eaves:'plain',belts:[4.3],win:{e:[[.7,u,1.1,2.4,s],[4.8,u.slice(0,4),1.1,2.2,s]],w:[[.8,[-13.6,-10],1.1,2.2,s],[4.8,[-13.6,-10],1.1,2,s]]}}),e=f.e;t.roof(-54.4,-16,-45,5,E,12.3,{along:'v',ends:[0.01,.01],over:.3});for(const v of [-6,-.4])t.flue(-49.8,v,1.6,.9,10.5,14.2)
    const b=Q.F(-44.7,-1.8,-44.7,-5.8);k.solid(box(-46,-5.8,-44.7,-1.8),-1,9.3,{openings:[...t.win(b,2,-.1,1.35,2.9,{style:'door',edge:.22,hood:'gable'}),...t.win(b,2,5,1.3,2.6,{rows:5,edge:.24,hood:true})]});t.pediment(b,.1,3.9,9.3,1.5,{out:.3,back:-3.4});t.teeth(b,.2,9,{w:.55,h:.42});t.loose(TRIM,PLAIN,()=>t.m.arch(e,e.c(-9),6.3,6.3,.3,.14,.06,10,0,360))
    t.house(-65,-6,-54.4,3,-1,7.8,{win:{n:[[.8,[-62.6,-58.4],1.1,2.2,s],[4.8,[-62.6,-58.4],1.1,1.9,s]],w:[[1,[-3.4,.4],1.1,2.2,s]],s:[[5,[-62,-59],1,1.4,s]]}});t.roof(-65,-6,-54.4,3,7.8,11.6,{along:'u',ends:[0,.01],over:.25});t.house(-65,3,-54.8,8.2,-.5,4.6,{flat:'#8a8f94',win:{s:[[1.4,[-62.6,-59.6,-57],1,1.7,s]]}})
  })
}

function chapel(k,t){
  const {loose}=t,w={style:'pointed',edge:.2}
  k.using(story(['Castle chapel','Schlosskapelle'],['The seneschal of Anjou had the vault of the chapel painted in the middle of the 15th century. Its steep roof stands above the older part of the castle.','Der Seneschall von Anjou ließ das Gewölbe der Kapelle in der Mitte des 15. Jahrhunderts ausmalen. Ihr steiles Dach überragt den älteren Teil des Schlosses.']),()=>{
    const f=t.house(-50.6,5,-38.7,13.4,-1,7.6,{faces:['n','s'],eaves:'plain',win:{n:[[3.2,[-41.8],.95,2.9,w],[-.2,[-44],1.2,2.3,{style:'low',back:'door',edge:.16,rows:1}]],s:[[3.2,[-47,-42],.95,2.9,w]],e:[[2.8,[9.2],1.7,3.8,{...w,edge:.26}]]}});t.roof(-50.6,5,-38.7,13.4,7.6,15,{along:'u',ends:[0,0],over:.2});loose('#6d6f6c',DARK,()=>t.block(f.e,f.e.c(9.2)-.55,f.e.c(9.2)+.55,9.4,11.2,.03));t.win(f.e,f.e.c(9.2),9.4,1.1,1.8,{style:'cross',edge:.15,sill:false})
    k.using({ink:'#d5c9ad',kind:ASHLAR},()=>{const b=(g,u)=>{const q=(a,o)=>g.at(a,o);k.solid([q(u-.5,-.1),q(u+.5,-.1),q(u+.5,1.5),q(u-.5,1.5)],-1,4.2);k.solid([q(u-.5,-.1),q(u+.5,-.1),q(u+.5,.8),q(u-.5,.8)],4.2,5.6)};for(const u of [.5,6.8])b(f.n,u);for(const u of [.5,6,11.4])b(f.s,u);for(const u of [.5,7.9])b(f.e,u);k.solid(box(-48.6,2.6,-45,5),-1,3.2,{top:['#5a6068',CLOTH]})})
  })
}

function east(k,t){
  const {loose,block}=t
  k.using(story(['Eastern wing','Ostflügel'],['The long eastern wing ends in a tall gable with crow steps. It closes the court together with the southern wing.','Der lange Ostflügel endet in einem hohen Giebel mit Stufen. Zusammen mit dem Südflügel schließt er den Hof.']),()=>{
    const E=8.3,lo=[-17.6,-14,-10.4,-6.6,1,4.6,7.6],up=[-20.6,-17,-13.4,-9.8,-6.2,-2.6,1,4.6,7.4],f=t.house(.4,-23,10.4,10,-1,E,{faces:['w','e'],eaves:'plain',belts:[4.7],win:{w:[[.9,lo,.95,1.8,{rows:4,edge:.12}],[-.2,[-21],1.3,2.9,{style:'door',edge:.12}],[-.2,[-2.8],1.7,3,{style:'arch',back:'door',edge:.22,sill:false}],[5.9,up,1.05,1.5,{rows:4,edge:.12}]],e:[[1,[-18,-10,-2],1,1.7,s],[5.7,[-18,-13,-8,-3,2],1,1.5,s]],n:[[3.6,[7.4],.5,.9,small]]}})
    t.roof(.4,-22.2,10.4,10,E,14.4,{along:'v',ends:[.01,.01],over:.25});const w=f.w,c=w.c(-2.8);loose(TRIM,PLAIN,()=>{for(const q of [-1,1])k.beam(t.spot(w,c+q*1.3,.14,3.3),t.spot(w,c,.14,4.1),.22,.2);block(w,c-1.4,c+1.4,3.1,3.35,.2)})
    // The gable with its steps and a chimney on top.
    const n=f.n,m=n.long/2;k.solid([n.at(0,.02),n.at(n.long,.02),n.at(n.long,-.9),n.at(0,-.9)],E-.3,E+.5);for(let i=0;i<13;i++){const y=E+i*.5,h=m*(1-i/13.4)+.05;k.solid([n.at(m-h,.02),n.at(m+h,.02),n.at(m+h,-.9),n.at(m-h,-.9)],y,y+.56)}k.solid([n.at(m-.9,.04),n.at(m+.9,.04),n.at(m+.9,-.92),n.at(m-.9,-.92)],14,16.4);loose(TRIM,PLAIN,()=>block(n,m-1,m+1,16.2,16.45,.1,-1));k.using({ink:'#cfc3a8',kind:RUBBLE},()=>k.solid(box(-.4,-23.4,.6,-21.6),-1,7))
  })
  k.using(story(['Corner pavilion','Eckpavillon'],['A square pavilion with a tall hipped roof joins the eastern and southern wings.','Ein quadratischer Pavillon mit hohem Walmdach verbindet Ost- und Südflügel.']),()=>{
    t.house(0,10,12.8,25,-1,11.8,{faces:['s','e','w'],edge:true,eaves:'plain',belts:[5.4],win:{s:[[2.4,[3,6.4,9.8],1.15,2.2,s],[6.4,[3,6.4,9.8],1.15,2.3,s],[9.8,[3,9.8],.9,1.1,small]],e:[[6.4,[13.4,17.4,21.6],1.15,2.3,s]],w:[[6.4,[23.4],1.1,2.2,s]],n:[[6.4,[11.6],.9,1.8,s]]}});t.roof(0,10,12.8,25,11.8,19.6,{along:'v',ends:[6.4,6.2],over:.45});t.flue(.8,21,1,1.7,11,18);t.house(13,17.6,22.4,24.6,0,5,{kind:RUBBLE,win:{s:[[2,[18],2.6,2.6,{style:'gate',edge:.2}]]}});t.roof(13,17.6,22.4,24.6,5,7.4,{along:'u',ends:[.01,0],over:.2});k.using({ink:'#c9bda2',kind:RUBBLE},()=>k.solid(box(21.6,24.6,22.4,39),0,3.2))
  })
  k.using(story(['Southern wing','Südflügel'],['The southern wing closes the court. Its windows lie scattered over the wall in several rows.','Der Südflügel schließt den Hof ab. Seine Fenster sind in mehreren Reihen über die Wand verstreut.']),()=>{
    t.house(-25.2,10.6,0,21.6,-1,8,{faces:['n','s'],eaves:'plain',win:{n:[[1.2,[-22,-17,-12.6],.8,1,small],[-.2,[-8.6],1.3,2.3,{style:'low',back:'door',edge:.16,rows:1}],[-.2,[-2.4],1.1,2.1,{style:'low',back:'door',edge:.16,rows:1}],[3.7,[-20,-12.6,-6,-3],.95,1.3,{rows:3,edge:.12}],[5.9,[-20,-15,-10.4,-3],.95,1.3,{rows:3,edge:.12}]],s:[[2.8,[-22,-17.4,-12.8,-8.2,-3.6],1,1.6,s],[5.6,[-19.6,-12.8,-6],1,1.4,s]]}});t.roof(-25.2,10.6,0,21.6,8,13.6,{along:'u',ends:[0,.01],over:.3})
    t.house(-35.2,10.8,-25.2,22.4,-1,7.4,{kind:RUBBLE,win:{n:[[-.2,[-30.2],3,3.4,{style:'gate',edge:.2}]],s:[[2,[-30.2],1.2,1.8,s]]}});t.roof(-35.2,10.8,-25.2,22.4,7.4,9.3,{along:'u',ends:[0,0],over:.2,ink:'#8d8f8e',kind:TILES})
  })
}

function west(k,t){
  k.using(story(['South-western pavilion','Südwestpavillon'],['A second pavilion with a hipped roof marks the south-western corner of the castle.','Ein zweiter Pavillon mit Walmdach markiert die Südwestecke des Schlosses.']),()=>{
    t.house(-69.6,1.6,-64.6,13.2,0,8.4,{win:{w:[[2.6,[4.4,9.6],1,1.7,s],[5.6,[4.4,9.6],1,1.5,s]]}});t.roof(-69.6,1.6,-64.6,13.2,8.4,10.2,{along:'v',ends:[0,.01],over:.2});t.house(-72,13,-62.6,22,0,11,{edge:true,belts:[5.6],win:{s:[[2.4,[-69.6,-65],1.1,2,s],[6.4,[-69.6,-65],1.1,2.1,s]],w:[[2.4,[17.5],1.1,2,s],[6.4,[17.5],1.1,2.1,s]],e:[[2.4,[17.5],1.1,2,s],[6.4,[17.5],1.1,2.1,s]],n:[[6.4,[-64],.8,1.6,small]]}});t.roof(-72,13,-62.6,22,11,14.8,{along:'v',ends:[4.4,4.4],over:.35})
  })
}

function garden(k,t,ground){const g=(u,v)=>ground(...P(u,v));for(const [a,b] of [[-28,-13.6],[-9,-1]])t.hedge(area4(a,-25.6,b,-24.4),g(a,-25)-.1,{h:.9,w:1});for(const u of [-19.4,-13,-9.8,-2])for(const v of [-23,-13.4,-10,-3.2,.2])t.topiary(u,v,g(u,v),.9,.4)}

export const castle=surveyed({
  id:'pimpean',name:['Château de Pimpéan','Schloss Pimpéan'],place:['Grézillé, France','Grézillé, Frankreich'],spot:[-.3419,47.3218],zero:70,survey:200,office:'fr',park:150,reach:230,woods:[60,.2],themes:[['5',['Late Middle Ages','Spätmittelalter']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e4dac4',6],trim:'#d3c8b0',windows:{wide:.9,high:1.3,every:4,story:2.9},parts:[]},
  more,
  about:['The ground, trees and vineyards come from the laser survey of the French mapping agency, and so do the outlines and heights of all buildings. The northern range, the chapel, the eastern wing and the court are drawn by hand after photographs. No usable photographs were found of the southern and western outer sides, so their windows are estimated.','Boden, Bäume und Weinberge stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen aller Gebäude. Nordtrakt, Kapelle, Ostflügel und Hof sind von Hand nach Fotografien gezeichnet. Von den Außenseiten im Süden und Westen fanden sich keine brauchbaren Fotografien, ihre Fenster sind deshalb geschätzt.'],
  stages:[[2026,['Today','Heute'],['The castle among its vineyards, with the garden in the court.','Das Schloss zwischen seinen Weinbergen, mit dem Garten im Hof.']]],
  mini:{view:[[P(-28,-3)[0],3,P(-28,-3)[1]],Q.bear(28),34,170],foot:-2},home:[[P(-28,-2)[0],5,P(-28,-2)[1]],Q.bear(18),20,112],cover:[[P(-32,0)[0],6,P(-32,0)[1]],Q.bear(20),14,92],
  sights:[[['Northern range','Nordtrakt'],[P(-58,-25)[0],5,P(-58,-25)[1]],Q.bear(-24),5,38],[['Chapel and house','Kapelle und Wohnhaus'],[P(-44,2)[0],6,P(-44,2)[1]],Q.bear(48),7,34],[['Gable with crow steps','Stufengiebel'],[P(3,-16)[0],6,P(3,-16)[1]],Q.bear(-42),6,36],[['South side','Südseite'],[P(-14,18)[0],6,P(-14,18)[1]],Q.bear(168),14,74],[['From above','Von oben'],[P(-29,0)[0],2,P(-29,0)[1]],Q.bear(12),55,150]],
  story:[['Bertrand de Beauvau, a friend and counsellor of King René of Anjou, had the castle built from 1435.','Bertrand de Beauvau, ein Freund und Ratgeber König Renés von Anjou, ließ das Schloss ab 1435 bauen.'],
    ['Angels with the instruments of the Passion are painted straight onto the stone of the small chapel. Most of the other buildings date from the 15th to the 17th century.','In der kleinen Kapelle sind Engel mit den Werkzeugen der Passion direkt auf den Stein gemalt. Die meisten übrigen Gebäude stammen aus dem 15. bis 17. Jahrhundert.'],
    ['The castle has been protected since 1959. It became a wine estate again around the year 2000, and the chapel received a new roof of slate from Angers in 2011.','Das Schloss steht seit 1959 unter Schutz. Um das Jahr 2000 wurde es wieder ein Weingut, und 2011 erhielt die Kapelle ein neues Dach aus Schiefer von Angers.']],
  sources:[['French Ministry of Culture, Mérimée: Château de Pimpéan','https://pop.culture.gouv.fr/notice/merimee/IA49009158'],['Parc naturel régional Loire-Anjou-Touraine: Grézillé','https://parc-loire-anjou-touraine.fr/print/169'],['Bonjour Paris: Château de Pimpéan, 2011','https://bonjourparis.com/archives/chateau-pimpean-harvest-wine-tasting-loire/']]
})
