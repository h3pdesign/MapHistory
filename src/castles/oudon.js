import {surveyed} from './survey.js'
import {clearOf,round,turned} from './valois.js'
import {ruins} from './ruin.js'
import {arc,ASHLAR,CLOTH,grow,PLAIN,RUBBLE} from './kit.js'
import {facesOf} from './facade.js'
import {manor,story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Places are metres to the east and south of the middle;
// the foot of the great tower lies at about 0, 20 m above the sea, the court at 1 to 6, the road in the east at -7.
const Q=turned(0,0,90)
const BARE=[[[-60,-32],[-48,-36],[-18,-37],[14,-14],[14,8],[-14,18],[-30,27],[-40,10]]]
const STONE='#928c80',PALE='#e2d9c4'
/** The breastwork of the great tower, from its western corner on over north, east and south; its walls stand 0.85 m further in. */
const EIGHT=[[-11.3,-2.9],[-10.2,-6.2],[-4.2,-10.7],[.2,-9.7],[5.3,-.4],[4.2,4.4],[-2.4,8],[-7,5.9]]

function more(k,ground){
  const t=manor(k,Q,{wall:[STONE,RUBBLE],trim:PALE,brick:'#9c5b43'}),r=ruins(k,ground)
  k.using({ink:STONE,kind:RUBBLE},()=>{keep(k,t);wards(k,t,r)})
}

function keep(k,t){
  const {loose,block,spot,win,m}=t,TOP=28.6,ring=grow([...EIGHT].reverse(),-.85),faces=facesOf(ring),floors=[8.9,15.2,21.4]
  // The narrow sides alternate with the wide ones. Two of the narrow ones carry the great windows, two the slits of the stairs.
  const near=(x,z)=>faces.reduce((a,f)=>{const d=g=>{const p=g.at(g.long/2);return Math.hypot(p[0]-x,p[1]-z)};return d(f)<d(a)?f:a}),[W,NW,N,NE,E,SE,S,SW]=EIGHT.map((p,i)=>{const q=EIGHT[(i+1)%8];return near((p[0]+q[0])/2,(p[1]+q[1])/2)})
  const open=[],slit=(f,u,y,h=1.3,w=.16)=>{const c=f.long*u;open.push([f.at(c),y,'slit',w,h,.6]);loose(PALE,PLAIN,()=>{for(let i=0;i<4;i++)for(const s of [-1,1])block(f,c+s*(w/2+(i%2?.26:.2))-(i%2?.26:.2),c+s*(w/2+(i%2?.26:.2))+(i%2?.26:.2),y-.12+(h+.24)*i/4,y-.12+(h+.24)*(i+1)/4,.03)})}
  k.using(story(['Great tower','Großer Turm'],['The keep with eight sides was built from 1392 on by the Malestroit family. It has five floors. Dark slate stone is framed by bands and corners of white tuff.','Den achteckigen Wohnturm baute die Familie Malestroit ab 1392. Er hat fünf Geschosse. Dunkles Schiefergestein wird von Bändern und Ecken aus weißem Tuffstein gerahmt.']),()=>{
    for(const f of [E,S])for(const y of [3.9,10.2,16.5,22.7]){
      const u=f.long/2;open.push(...win(f,u,y,1.35,2.15,{style:'cross',edge:.2}));loose(PALE,PLAIN,()=>{m.arch(f,u,y+2.55,y+2.55,.86,.24,.1,8,0,180);for(const s of [-1,1])block(f,u+s*.98-.14,u+s*.98+.14,y-.3,y+2.6,.1);k.polygon([...Array.from({length:9},(_,i)=>spot(f,u+Math.cos(i/8*Math.PI)*.84,.03,y+2.5+Math.sin(i/8*Math.PI)*.84))])})
      if(y>9)loose('#a8674c',PLAIN,()=>{for(let i=0;i<9;i+=2){const a=(20+i*17.5)/57.3;k.beam(spot(f,u+Math.cos(a)*1.14,.03,y+2.55+Math.sin(a)*1.14),spot(f,u+Math.cos(a)*1.5,.03,y+2.55+Math.sin(a)*1.5),.05,.16)}})
    }
    for(const f of [N,W])for(const [u,y,h] of [[.3,4.4,1.3],[.72,4.2,2.3],[.38,10.6,1.3],[.75,10.2,2.4],[.3,17,1.3],[.72,17,1.3],[.5,1.4,1.2],[.72,23.6,1.2],[.3,23.6,1.2]])slit(f,u,y,h)
    for(const [f,list] of [[NE,[[.12,6],[.5,11.2],[.12,17.4],[.35,18.4],[.8,12.8],[.5,24.4],[.14,24.2],[.85,3.4]]],[SE,[[.55,4.6],[.45,17.8],[.88,12.4]]],[SW,[[.1,5.2],[.32,4.8],[.56,5.6],[.1,11.6],[.28,12.6],[.1,18.4],[.1,24.4],[.1,26.2]]],[NW,[[.2,6],[.6,12],[.3,18],[.7,24]]]])for(const [u,y] of list)slit(f,u,y)
    k.solid(ring,-8,TOP,{openings:open})
    for(const f of faces){t.teeth(f,-7,TOP-.1,{w:.62,h:.34,ink:PALE});t.belt(f,floors.map(y=>[y,.3,.05]),PALE)}
  })
  k.using(story(['Walk and turrets','Wehrgang und Türmchen'],['Battlements, machicolation and turrets were restored at the end of the 19th century.','Zinnen, Wurferker und Türmchen wurden Ende des 19. Jahrhunderts erneuert.']),()=>{
    for(const f of faces)loose(PALE,PLAIN,()=>{const n=Math.round(f.long/.95);for(let i=0;i<=n;i++){const u=f.long*i/n;for(let j=0;j<3;j++)block(f,u-.15,u+.15,TOP-.1+j*.42,TOP+.36+j*.42,.32+j*.26,-.1);if(i<n){block(f,u+.15,u+f.long/n-.15,TOP+1,TOP+1.2,.86,.55);for(const e of [.3,.7])block(f,u+f.long/n*e-.14,u+f.long/n*e+.14,TOP+1.45,TOP+1.9,.9,.8)}}})
    k.using({ink:'#bfb9ab',kind:ASHLAR},()=>{k.solid(EIGHT,TOP+1.15,31,{top:['#9aa3aa',CLOTH]});k.parapet(EIGHT,31,{thick:.36,breast:.9,high:.75,merlon:1.7,gap:.8,loops:false})})
    // Stair turret with its own crown, beside it a slender one with a roof of stone; a third stands in the south-east.
    const [x,z]=[-7.4,-4.6];k.using({ink:'#a39c8c',kind:ASHLAR},()=>k.solid(round(x,z,2.15,8),31,35));m.crown(x,z,2.15,35.2,{out:.4,drop:1,n:8,breast:.5,high:.55,merlon:.85,gap:.5,ink:'#bfb9ab'})
    const spike=(a,b,q,y0,y1,y2)=>{k.using({ink:'#bfb8a7',kind:ASHLAR},()=>k.cone(a,b,q,q,y0,y1,8));loose(PALE,PLAIN,()=>k.cone(a,b,q+.12,q+.12,y1-.2,y1,8));loose('#aaa598',PLAIN,()=>{for(let i=0;i<8;i++)k.cone(a,b,(q+.14)*(1-i/8)+.03,(q+.14)*(1-(i+1)/8)+.03,y1+(y2-y1)*i/8,y1+(y2-y1)*(i+1)/8,8)});m.finial(a,y2,b,.5)}
    spike(-7.6,-7.7,1.05,30,37,40);spike(2.9,3.2,.95,31,33.4,36)
    for(const [a,b,l,w,y] of [[-2.2,-7.4,1.9,1.1,35.6],[1.6,-2.4,1.1,2.3,34.8],[-7.2,2.6,2.2,1.1,34.8]])t.flue(a,b,l,w,31,y,{ink:'#c9a596'})
    loose('#7c8287',PLAIN,()=>k.beam([-7.4,35,-4.6],[-7.4,41.5,-4.6],.09));k.using({ink:'#26345c',kind:CLOTH,loose:true},()=>{k.quad([-7.4,40.2,-4.6],[-5.4,40,-4.9],[-5.4,41.2,-4.9],[-7.4,41.4,-4.6]);k.quad([-5.4,40,-4.92],[-7.4,40.2,-4.62],[-7.4,41.4,-4.62],[-5.4,41.2,-4.92])})
  })
}

function wards(k,t,r){
  const {loose}=t
  k.using(story(['Gate and its two towers','Tor mit zwei Türmen'],['Two half-round towers guard the gate. A drawbridge once crossed the ditch in front, and the slits were made for the first guns.','Zwei halbrunde Türme bewachen das Tor. Davor führte einst eine Zugbrücke über den Graben, und die Scharten waren schon für Geschütze gedacht.']),()=>{
    // The eastern tower, open towards the court.
    r.wall([[-43.6,-22.6],...arc(-39.4,-28.9,4.75,-100,50,18),[-32.2,-33.2],[-31.9,-24],[-33.6,-24],[-34,-28.6],...arc(-39.2,-28.6,2.7,55,-95,12),[-41.6,-22.4]],[[-43,-28,9.6],[-39,-33,9.8],[-35,-31,9.2],[-32,-33,9],[-33,-24,6.4],[-42,-23,8.2]],{rag:.35,step:1.2,seed:3,windows:[[-41.6,-32.8,3.6,.4,1.5,'slit','dark'],[-37,-32.8,3.4,.4,1.5,'slit','dark'],[-40,-33.6,.4,.4,.9,'slit','dark'],[-33.4,-32.4,3.2,.4,1.3,'slit','dark'],[-33,-28,2.6,2.6,4,'round']]})
    r.breast(arc(-39.4,-28.9,4.7,-95,48,14),9.3,{high:1.1,low:.2,wide:1.9,gap:.6,thick:.55,rag:.15})
    // The western tower with the guard room between it and the gate.
    r.wall([[-47.8,-20.4],[-47.8,-27.2],...arc(-52,-24.4,5.6,35,-120,18),[-54,-18.6],[-52,-19]],[[-52,-30,10.4],[-57,-25,11],[-48,-27,9.8],[-48,-21,8.6],[-53,-19,9]],{rag:.35,step:1.2,seed:5,inner:[round(-52,-24,3.1,18)],windows:[[-52,-30,5.6,.7,1.7,undefined,'dark'],[-55.6,-28.6,5.4,.4,1.5,'slit','dark'],[-47.8,-24,4.8,1.2,2.2,'round','dark']]})
    r.breast(arc(-52,-24.4,5.6,-115,20,14),10.2,{high:1.2,low:.2,wide:2,gap:.6,thick:.55,rag:.15})
    r.wall([[-48,-27.8],[-43.2,-28.2],[-43.1,-26.6],[-48,-26.2]],[[-48,-27,10.2],[-43,-27,10.4]],{rag:.12,step:1.2,foot:3,windows:[[-45.6,-27.4,4.4,3,4.3,'round']]});r.breast([[-48,-27.8],[-43.2,-28.2]],10.2,{high:1.1,low:.1,wide:1.7,gap:.55,thick:.6,rag:.1})
    loose(PALE,PLAIN,()=>{const f=t.face([-43.6,-28.12],[-47.6,-27.78]);t.m.arch(f,2,7.2,7.2,1.52,.36,.08,10);for(const s of [-1,1])t.block(f,2+s*1.7-.18,2+s*1.7+.18,4.4,7.2,.08);t.block(f,.05,f.long,9.1,9.3,.12)})
    k.using({ink:'#b9ad97',kind:ASHLAR},()=>k.solid([[-52.4,-42.4],[-48.2,-43.4],[-43.6,-28.2],[-47.4,-28]],2.9,5.05,{top:['#d8cbb0',CLOTH]}));loose('#3f444a',PLAIN,()=>{for(const [a,b] of [[[-52.2,-42.4],[-47.5,-28.4]],[[-48.3,-43.2],[-43.8,-28.6]]])for(let i=0;i<9;i++){const p=j=>[a[0]+(b[0]-a[0])*j/9,5.05,a[1]+(b[1]-a[1])*j/9],q=p(i),s=p(i+1);k.beam(q,[q[0],6.1,q[2]],.07);for(const h of [.35,.7,1.05])k.beam([q[0],5.05+h,q[2]],[s[0],5.05+h,s[2]],.04)}})
  })
  k.using(story(['Outer wall','Ringmauer'],['The wall with its walk follows the edge of the rock down to a bastion under the tower. Three slits for guns look over the road.','Die Mauer mit ihrem Gang folgt dem Felsrand bis zu einer Bastion unter dem Turm. Drei Geschützscharten blicken auf die Straße.']),()=>{
    const run=(a,b,y,o)=>r.line(a,b,1.7,y,{rag:.22,sink:3,...o});run([-32,-32.4],[-18.6,-33],[[-32,-32,4.8],[-18,-33,4]]);run([-19,-33.2],[-9,-25],[[-19,-33,4],[-9,-25,3.6]],{seed:2});run([-9.6,-25.4],[2,-15.4],[[-9,-25,3.6],[2,-15,2.6]],{seed:4});run([1.6,-16],[8.4,-4.2],[[2,-15,2.4],[8,-4,2]],{seed:6})
    r.wall([[8.9,-4.8],[9.3,1.4],[6.4,6.8],[-1.6,10.4],[-2.4,8.8],[5,5.6],[7.4,.8],[7,-4.4]].reverse(),[[9,-5,1.8],[9,1,2.8],[6,7,2.2],[-2,10,1]],{rag:.25,step:1.1,seed:8,sink:4,windows:[[9.1,-1.8,-2.6,.4,1.2,'slit','dark'],[8.4,3,-2.6,.4,1.2,'slit','dark'],[7.2,5.3,-2.6,.4,1.2,'slit','dark']]})
    const q=t.face([9.3,1.4],[8.9,-4.8]);t.teeth(q,-8,1.8,{w:.8,h:.42,ink:PALE});const s=t.face([6.4,6.8],[9.3,1.4]);t.teeth(s,-8,2,{w:.8,h:.42,ink:PALE})
    r.line([-1.4,9.8],[-9.4,11.6],1.2,[[-2,10,1],[-9,11,-1]],{rag:.5,seed:9,sink:3});r.line([-9,11.4],[-18.4,17.4],1.3,[[-9,11,-.6],[-13,14,1.6],[-18,17,4]],{rag:.4,seed:10,sink:3});r.line([-18,17.2],[-31,23.6],1.3,[[-18,17,5.6],[-31,23,5.4]],{rag:.25,seed:12,sink:3})
  })
  k.using(story(['Court','Hof'],['Remains of older houses stand on the upper court. A narrow walk leads across the ditch to the great tower.','Auf dem oberen Hof stehen Reste älterer Häuser. Ein schmaler Gang führt über den Graben zum großen Turm.']),()=>{
    r.line([-48.8,-17.2],[-36.6,7.6],1.7,[[-48.6,-17,8],[-47,-13,11.6],[-44,-7,9.4],[-42,-3,11.8],[-40,1,10.8],[-38,5,8.4],[-36.6,7.6,6.6]],{rag:.9,seed:14,sink:2});r.line([-36.8,7.2],[-30,24],1.1,[[-36,8,6.6],[-30,24,6]],{rag:.3,seed:15,sink:2})
    r.wall([[-31.4,-7.2],[-28,-8.6],[-25.8,-6.4],[-26.8,-3.4],[-29.6,-2.6]],[[-31,-7,9.4],[-28,-8,10.6],[-26,-4,10.2]],{rag:.6,step:.9,seed:16,windows:[]});r.line([-27.2,-3.4],[-18.4,16.8],1.1,[[-27,-3,6],[-18.4,16.8,5.6]],{rag:.18,seed:17,sink:3});r.line([-26,-7],[-22.4,-9.6],1,[[-26,-7,7.6],[-22,-10,3.6]],{rag:.5,seed:18})
    r.line([-21.2,9.6],[-6.6,3.6],1.5,[[-21,9.6,5],[-7,4,4.4]],{rag:.06,seed:19,sink:3,windows:[[-14,6.6,-1.6,3.2,4.4,'round']]});for(const s of [-.6,.6])r.line([-21.2+s*.4,9.6+s],[-9.8+s*.4,4.9+s],.24,[[-21,9.6,5.9],[-10,5,5.5]],{rag:.02,foot:4})
  })
}

export const castle=surveyed({
  id:'oudon',name:['Château d’Oudon','Burg Oudon'],place:['Oudon, France','Oudon, Frankreich'],spot:[-1.2891,47.3455],zero:20,survey:200,office:'fr',park:150,reach:200,woods:[60,.2],themes:[['5',['Middle Ages','Mittelalter']]],
  clear:clearOf(BARE),
  look:{loose:true,wall:['#e9e2d2',6],trim:'#d2c7b0',windows:{wide:.9,high:1.2,every:4,story:2.8},parts:[]},
  more,
  about:['The rock, the river bank, trees and houses of the town come from the laser survey of the French mapping agency, and so do the outlines and heights of tower and walls. The sides of the great tower are drawn by hand after photographs: bands, corners, windows, machicolation and turrets. Estimated are its broad north-western side and the slits that no photograph shows clearly. The ruins on the court are simplified, and the inside is not shown.','Fels, Flussufer, Bäume und Häuser der Stadt stammen aus der Laservermessung des französischen Kartenamts, ebenso Umrisse und Höhen von Turm und Mauern. Die Seiten des großen Turms sind von Hand nach Fotografien gezeichnet: Bänder, Ecken, Fenster, Wurferker und Türmchen. Geschätzt sind seine breite Nordwestseite und die Scharten, die kein Foto deutlich zeigt. Die Ruinen im Hof sind vereinfacht, das Innere fehlt.'],
  stages:[[2026,['Today','Heute'],['The great tower above the town, with the ruined walls of the court.','Der große Turm über der Stadt mit den Mauerresten des Hofs.']]],
  mini:{view:[[-14,8,-6],170,30,130],foot:-8},home:[[-8,12,-4],128,14,104],cover:[[-8,13,-4],124,12,96],
  sights:[[['Great tower from the road','Großer Turm von der Straße'],[0,13,0],112,3,54],[['Windows of the lords','Fenster der Herren'],[-4,13,3],200,6,44],[['Walk and turrets','Wehrgang und Türmchen'],[-3,33,-1],150,28,30],[['Gate towers','Tortürme'],[-45,5,-27],8,14,40],[['Court','Hof'],[-30,4,-10],190,38,58],[['From above','Von oben'],[-18,0,-6],150,55,120]],
  story:[['A first castle stood above the little town in the early 12th century.','Eine erste Burg stand im frühen 12. Jahrhundert über der kleinen Stadt.'],
    ['From 1392 the Malestroit family rebuilt it, with the great tower of eight sides as their dwelling. Under King Francis I Jean and Julien de Malestroit were convicted of making false coins here.','Ab 1392 baute die Familie Malestroit sie neu, mit dem achteckigen großen Turm als Wohnung. Unter König Franz I. wurden Jean und Julien de Malestroit verurteilt, weil sie hier Falschgeld geprägt hatten.'],
    ['The castle was seized in 1794, sold in 1807 and used as a quarry until the department bought it in 1820. The tower has been protected since 1866. Its battlements were restored at the end of the 19th century.','Die Burg wurde 1794 beschlagnahmt, 1807 verkauft und als Steinbruch genutzt, bis das Département sie 1820 erwarb. Der Turm steht seit 1866 unter Schutz. Seine Zinnen wurden Ende des 19. Jahrhunderts erneuert.']],
  sources:[['French Ministry of Culture, Mérimée PA00108764','https://pop.culture.gouv.fr/notice/merimee/PA00108764'],['Loire Valley World Heritage: The tower of Oudon','https://loirevalley-worldheritage.org/Know/A-la-carte/Angers-Nantes2/La-Tour-d-Oudon']]
})
