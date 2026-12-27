import {surveyed} from './survey.js'
import {clearOf,round} from './valois.js'
import {chance,ruins} from './ruin.js'
import {side} from './facade.js'
import {arc,DARK,PLAIN,RUBBLE,WOOD} from './kit.js'
import {story} from './loire.js'

// Drawn by hand after photographs, on outlines and heights measured by laser. Places are metres to the east and south of the middle;
// the foot of the walls lies at about -1, the court at 6.7, 109 m above the sea at 0.
const BARE=[[[-24,-23],[18,-24],[26,8],[25,19],[-15,20],[-15,8]],[[29,14],[51,14],[51,25],[29,25]]]
const STONE='#d3c8b2',CLEAN='#ddd3bd',COURT=[[-14,-17],[8,-17.6],[13,-11],[17.4,8.4],[14,13],[-3,13.2],[-11.4,8]]
const TOWERS=[[-17.7,-15.3,4.9,17,[[-17.7,-20,18],[-13.5,-13,18.6],[-22,-15,16.6]]],[11.3,-17,5.1,16.8,[[11,-22,17.4],[13,-13.4,20.6],[7,-17,16],[16,-18,18]]],[19,12.4,5.1,16.8,[[17.5,8,20.3],[22,10,18.4],[19,17,17.6],[14.6,13,17.8]]]]

function more(k,ground){
  const r=ruins(k,ground),slit=(x,z,q,b,y,h=1.7)=>{const f=side(x,z,q+.02,b,.5);k.using({ink:'#241d17',kind:DARK,loose:true},()=>{const p=(u,v)=>{const [a,c]=f.at(.25+u,.03);return [a,v,c]};k.quad(p(-.07,y),p(.07,y),p(.07,y+h),p(-.07,y+h))});k.using({ink:CLEAN,kind:PLAIN,loose:true},()=>{for(const s of [-1,1]){const p=(u,v)=>{const [a,c]=f.at(.25+u,.02);return [a,v,c]};k.quad(...(s<0?[[-.32,y+.2],[-.08,y+.2],[-.08,y+h-.2],[-.32,y+h-.2]]:[[.08,y+.2],[.32,y+.2],[.32,y+h-.2],[.08,y+h-.2]]).map(q=>p(...q)))}})}
  k.using({ink:STONE,kind:RUBBLE},()=>{
    k.using(story(['Round towers','Rundtürme'],['Four towers about 18 metres high stand at the corners. They bulge out over the walls, so that archers could shoot along them, and widen at the foot.','Vier rund 18 Meter hohe Türme stehen an den Ecken. Sie treten vor die Mauern, damit Schützen an ihnen entlang schießen konnten, und werden zum Fuß hin breiter.']),()=>{
      TOWERS.forEach(([x,z,q,y,top],i)=>{
        const g=Math.min(...[0,90,180,270].map(b=>ground(x+Math.sin(b/57.3)*q,z-Math.cos(b/57.3)*q)));k.cone(x,z,q+.75,q+.06,g-2,g+5.5,34);k.cone(x,z,q+.02,q,g+5.4,y,34);r.wall(round(x,z,q,34),top,{inner:[round(x,z,q-.95,26)],foot:y-.3,rag:.5,step:1.1,seed:i,windows:i===1?[[x+2,z+q,18.3,.7,1]]:[]})
        for(const [b,h] of [[[300,5],[340,10],[250,10.5]],[[20,4.5],[60,9.5],[330,11]],[[100,4],[150,9],[60,10.5],[185,4]]][i])slit(x,z,q+(h<5?.2:.02),b,h)
      })
      // The tower in the south-west has lost its vault: one looks into it from above.
      const [x,z,q]=[-7.9,13.4,5.3],g=ground(x-3,z+q);k.cone(x,z,q+.8,q+.06,g-2,g+5.5,34);k.cone(x,z,q+.02,q,g+5.4,11.5,34);r.wall(round(x,z,q,34),[[x,z+q,17.2],[x-q,z,17],[x+q,z,18.2],[x-2,z-q,16.4],[x+3,z-q+1,15],[x+4,z+4,16.2]],{inner:[round(x,z,2.7,18)],foot:11.3,rag:.5,step:1.1,seed:7,windows:[[x-3.8,z-3.4,14,.9,1.9]]});for(const [b,h] of [[190,5],[230,10],[160,11],[270,7]])slit(x,z,q+(h<5.5?.15:.02),b,h)
    })
    k.using(story(['Curtain walls','Ringmauern'],['Thick walls link the towers in the shape of a leaning square. Along the south and east one still walks on top of them. The court inside lies some eight metres above the foot of the walls.','Dicke Mauern verbinden die Türme in Form eines schiefen Vierecks. Im Süden und Osten geht man noch heute auf ihnen entlang. Der Hof liegt rund acht Meter über dem Fuß der Mauern.']),()=>{
      const foot=(a,b,t,y)=>r.line(a,b,t,y,{rag:.12,step:2,sink:3})
      r.line([-13.6,-17.2],[7,-18],2.3,[[-13,-17.2,16.6],[-9,-17.2,13.6],[-4,-17.4,12.6],[6,-18,12.3]],{rag:.35,sink:3,seed:2});foot([12.6,-13],[17.9,8.4],2.6,11.9);r.line([13.6,-12.6],[19,8],.6,[[14,-12,13.4],[16,-2,13],[18,6,13.2]],{rag:.25,foot:11.5});foot([-3,13.2],[14.6,12.7],2.2,11);r.line([-2.6,14.1],[14.4,13.5],.55,[[-2,14,12.4],[5,14,12.1],[9,14,12.5],[14,13.6,12.3]],{rag:.3,foot:10.6})
      r.line([-15.8,-11.6],[-10.6,8.6],1.9,[[-15.6,-11,12],[-14.6,-8,14.6],[-13.8,-4,14.4],[-13.2,-1,12.6],[-12.4,2.6,14],[-11.4,5,10.4],[-10.6,8.5,14.5]],{rag:.6,sink:3,seed:4,windows:[[-14.9,-8,11.2,1.2,2.3,'round'],[-14,-4.6,11.2,.9,2.1,'round'],[-12.5,2,10.4,.9,1.6],[-13,-.9,8,.5,1]]})
      // A rail of iron beside the walk.
      k.using({ink:'#4c5256',kind:PLAIN,loose:true},()=>{const run=(a,b,y)=>{const n=10,p=t=>[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t];for(const h of [.55,1.05])k.beam([p(0)[0],y+h,p(0)[2]],[p(1)[0],y+h,p(1)[2]],.05);for(let i=0;i<=n;i++){const q=p(i/n);k.beam(q,[q[0],y+1.05,q[2]],.05)}};run([12,-11],[16.4,7],11.9);run([-1,12.2],[13.6,11.7],11)})
    })
    k.using(story(['Lord’s house','Wohnbau'],['Ruined rooms lean against the west wall. High windows open to the court, and marks of floors and fireplaces are left on the walls.','Verfallene Räume lehnen an der Westmauer. Hohe Fenster öffnen sich zum Hof, an den Wänden sind Spuren von Decken und Kaminen geblieben.']),()=>{
      r.line([-7.6,-15.6],[1.5,11.4],1.3,[[-7.6,-15,12.6],[-6,-11,11.4],[-5.4,-8,13.2],[-4,-4,13],[-3,-1,12.4],[-2,2,10.8],[-1,5,9.4],[.6,9,10.8],[1.4,11,12]],{rag:.6,sink:2,seed:9,windows:[[-6.4,-11.5,7,1.1,2],[-4.9,-7,10,1,2.3,'pointed'],[-4.9,-7,6.9,1.2,2],[-3.7,-3.6,10.4,.9,1.6],[-3.6,-3,7,.9,1.8],[-2.6,-.2,6.8,1.3,2.4,'round'],[-1,4.8,6.9,1,1.8]]})
      r.line([-13.6,-5.6],[-5.4,-7.8],.8,[[-13,-5.6,8.6],[-9,-6.6,7.2],[-6,-7.6,7.8]],{rag:.5,seed:3,sink:2});r.line([-12.2,2],[-3,-.8],1.1,[[-12,2,12.6],[-9,1,11],[-6,0,9],[-3.4,-.8,11.6]],{rag:.7,seed:5,sink:2,windows:[[-8,.9,6.6,1.3,2.1,'round']]});k.using({ink:CLEAN},()=>{for(const [x,z,h] of [[-8.6,4.4,7.6],[-6,6.4,7.2],[-3.4,5,8],[-1.6,-3.4,8.4]])r.crag(x,z,1.2,.6,70+chance(x,z)*30,5,h,{rows:2})})
      // Stairs up to the wall walk in the south-east.
      k.using({ink:CLEAN},()=>{k.stairs([4,-15.6,6.6],[8.6,-14.6,11.6],1.4,{solidTo:6});})
    })
    k.using(story(['Entrance stairs','Aufgang'],['Steps on the outer side lead to a door high in the wall beside the south-east tower.','Stufen an der Außenseite führen zu einer Tür hoch in der Mauer neben dem Südostturm.']),()=>{
      k.stairs([20.4,-.6,-.6],[20.8,6.2,4.4],1.5);k.solid([[19,6],[22,6],[22,8.2],[19,8.2]],-3,4.4);r.line([19.6,-.8],[20.1,8],.35,[[19.6,-.8,.4],[20,6,5.3],[20,8,5.4]],{rag:.02});r.line([21.6,-.8],[22,8],.35,[[21.6,-.8,.4],[22,6,5.3],[22,8,5.4]],{rag:.02});k.using({ink:'#6d5138',kind:WOOD,loose:true},()=>k.solid([[17.7,6.6],[18.9,6.3],[19.1,7.2],[17.9,7.5]],4.4,6.5))
    })
    k.using(story(['Gate of the lower court','Tor der Vorburg'],['Two half-round towers guard the pointed gate to the former lower court, through which a village street still runs.','Zwei halbrunde Türme bewachen das spitzbogige Tor zur einstigen Vorburg, durch das noch immer eine Dorfstraße führt.']),()=>{
      const west=[...arc(34.2,18.9,3.9,180,360,16),[37.7,15.6],[37.7,20.4],[36.6,22.2]].reverse(),east=[[41.1,16.2],[41.1,21],[42.4,22.9],...arc(44.6,19.4,3.9,170,20,14)]
      const wing=(ring,y,seed,cuts)=>{r.wall(ring,y,{rag:.3,step:1.1,seed,sink:2,windows:cuts})}
      wing(west,[[31,17,3.6],[34,23,5],[37.5,17,3.2]],11,[[30.4,20,.6,.35,2,'slit','dark'],[33.6,22.9,.6,.35,2,'slit','dark']]);wing(east,[[42,22.5,5.4],[46,17,3.8],[48.4,19,3.4],[41.3,17,4]],12,[[48.4,20,.6,.35,2,'slit','dark'],[43.6,23.2,.2,.35,2,'slit','dark'],[45.6,23.2,-2.5,1.9,2.4,'round','door']])
      r.wall([[37.6,16.2],[37.6,17.8],[41.2,17.8],[41.2,16.2]],[[37.6,17,3.2],[39.2,17,2.2],[41.2,17,3.6]],{rag:.25,windows:[[39.4,17.8,-2.6,2.9,4.1,'pointed']],foot:-4})
    })
    k.using({ink:'#6b7075',kind:PLAIN,loose:true},()=>k.beam([20.5,16.6,9.6],[20.5,23.4,9.6],.09));k.using({ink:'#2f4f8a',kind:PLAIN,loose:true},()=>{k.quad([20.5,22.2,9.6],[22.3,22,9.9],[22.3,23.1,9.9],[20.5,23.3,9.6]);k.quad([22.3,22,9.88],[20.5,22.2,9.58],[20.5,23.3,9.58],[22.3,23.1,9.88])})
  })
}

export const castle=surveyed({
  id:'yevrechatel',name:['Château d’Yèvre-le-Châtel','Burg Yèvre-le-Châtel'],place:['Yèvre-la-Ville, France','Yèvre-la-Ville, Frankreich'],spot:[2.3347,48.1604],zero:109,survey:200,office:'fr',park:150,reach:200,woods:[60,.2],themes:[['5',['Middle Ages','Mittelalter']]],
  clear:clearOf(BARE),level:[[COURT,6.7]],
  look:{loose:true,wall:['#ddd0b8',6],trim:'#d2c7b0',windows:{wide:.9,high:1.2,every:4,story:2.8},parts:[]},
  more,
  about:['The ground, trees and houses of the village come from the laser survey of the French mapping agency, and so do the outlines and heights of the towers and walls. The broken tops, windows and arrow slits are drawn by hand after photographs from the towers, from the court and from outside. The arrow slits are set after the visible ones, on the north side by estimate. The rooms against the west wall are simplified.','Gelände, Bäume und Häuser des Dorfes stammen aus der Laservermessung des französischen Kartenamts, ebenso die Umrisse und Höhen von Türmen und Mauern. Die gebrochenen Mauerkronen, Fenster und Schießscharten sind von Hand nach Fotografien von den Türmen, aus dem Hof und von außen gezeichnet. Die Scharten folgen den sichtbaren, im Norden nach Schätzung. Die Räume an der Westmauer sind vereinfacht.'],
  stages:[[2026,['Today','Heute'],['The ruin above the village, with its four towers and the walk on the walls.','Die Ruine über dem Dorf mit ihren vier Türmen und dem Weg auf den Mauern.']]],
  mini:{view:[[2,5,0],150,32,120],foot:-4},home:[[2,6,0],142,17,78],cover:[[2,6,0],140,16,70],
  sights:[[['From the south-east','Von Südosten'],[8,6,2],128,8,64],[['High court','Oberer Hof'],[-2,8,0],118,34,42],[['West wall','Westmauer'],[-13,7,-2],262,6,44],[['Gate of the lower court','Tor der Vorburg'],[39.4,0,18],172,5,26],[['From above','Von oben'],[2,0,0],165,58,100]],
  story:[['King Philip Augustus of France had the fortress built in the early 13th century. It guarded the edge of the royal lands towards the county of Blois.','König Philipp August von Frankreich ließ die Festung im frühen 13. Jahrhundert bauen. Sie bewachte den Rand des Königslands zur Grafschaft Blois.'],
    ['The village was plundered in the Hundred Years’ War and partly rebuilt in the Renaissance. The castle fell into ruin.','Im Hundertjährigen Krieg wurde das Dorf geplündert und in der Renaissance teilweise wieder aufgebaut. Die Burg verfiel.'],
    ['The ruin has been protected since 1862, on one of the first lists of monuments in France. It has been repaired in several campaigns since the 1960s, and its towers can be climbed.','Die Ruine steht seit 1862 unter Schutz, auf einer der ersten Denkmallisten Frankreichs. Seit den 1960er-Jahren wurde sie in mehreren Etappen gesichert, die Türme kann man besteigen.']],
  sources:[['French Ministry of Culture, Mérimée PA00099039','https://pop.culture.gouv.fr/notice/merimee/PA00099039'],['Loire Valley tourism: medieval fortress of Yèvre-le-Châtel','https://www.loirevalley-france.co.uk/cultural-sites/forteresse-medievale-et-village-de-yevre-le-chatel/'],['La Souris Globe-trotteuse: Yèvre-le-Châtel','https://www.lasourisglobe-trotteuse.fr/yevre-le-chatel/']]
})
