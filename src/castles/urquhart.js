import {arc,at,frame,PAVING,rect,RUBBLE,within,WOOD} from './kit.js'
import {props} from './props.js'
import {between,chance,nearest,ruins} from './ruin.js'

// Urquhart Castle in metres around 4.442 W, 57.324 N; level 0 is the water of Loch Ness, 16 m above the sea. Outlines of walls, tower,
// gatehouse, paths and shore from OpenStreetMap (ODbL); heights are estimated.
const SHORE=[[-119,160],[-100,121],[-90,101],[-76,93],[-60,79],[-49,72],[-33,67],[-30,64],[-26,63],[-16,55],[-5,53],[-1,50],[0,45],[3,41],[13,35],[19,21],[18,17],[31,11],[31,8],[25,6],[25,4],[31,0],[40,-9],[43,-17],[49,-21],[53,-46],[55,-53],[57,-57],[54,-68],[55,-72],[57,-74],[52,-79],[51,-84],[34,-88],[25,-89],[9,-87],[-2,-88],[-39,-124],[-66,-160]]
const LAND=[...SHORE,[-260,-300],[-260,300]]
const DITCH=[[-6,-90],[-17,-72],[-25,-54],[-31,-41],[-38,-23],[-55,-8],[-66,12],[-68,36],[-62,60],[-56,74]]
const TOP=[[-9,-29,8.2],[-16,-33,7.6],[0,-25,7.4],[-3,-45,7.2],[10,-55,7.6],[22,-60,7.6],[36,-68,6.6],[46,-72,4.6],[20,-42,10],[14,-38,9.6],[24,-34,8.6],[34,-50,6.6],[36,-30,6.4],[10,-22,7],[24,-14,6],[12,-6,6],[-2,-10,7.4],[-14,-14,8],[4,6,5],[18,9,2.6],[-10,4,8],[-24,4,12.4],[-30,16,15],[-38,20,15.6],[-42,34,15],[-28,32,14.6],[-14,32,11],[-2,32,8],[-46,8,13],[-32,-5,10.4],[-50,24,13.6]]
const OUT=[[-34,-60,10],[-44,-44,11],[-52,-26,12],[-70,-8,13],[-82,14,13.4],[-84,40,12],[-76,66,8],[-20,-96,3],[-30,-80,7]]
const soft=(x,a,b)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
const top=between(TOP),out=between(OUT)
export function land(x,z,natural){
  if(Math.abs(x)>150||Math.abs(z)>158)return natural<2?-1:natural // the elevation model is rough on the loch
  const shore=nearest(SHORE,x,z).d,rough=chance(Math.round(x/2.1),Math.round(z/2.1))
  if(!within(LAND,x,z))return Math.min(-.35-shore*.16,-.35)
  const {d}=nearest(DITCH,x,z),west=!within([...DITCH,[200,74],[200,-90]],x,z)
  let y=west?mix(out(x,z),natural,soft(d,16,46)):top(x,z)
  y=mix(west?3.6:3.2,y,soft(d,2.4,west?10:11+rough))
  return mix(.15,y,soft(shore,.4,west?18:9.5+rough*1.6))
}

function build(k,ground){
  const {wall,line,crag}=ruins(k,ground),{loose,person,tree,rock}=props(k,ground),u=k.using
  const stone='#a39884',red='#a4866f',part=(name,text,draw,ink=stone,kind=RUBBLE)=>u({ink,kind,item:{name,text}},draw)
  /** A wall along places [x, z, height over the ground]. */
  const along=(path,thick=1.9,more={})=>{for(let i=0;i<path.length-1;i++){const [a,b]=[path[i],path[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=thick*.45/l;line([a[0]-(b[0]-a[0])*e,a[1]-(b[1]-a[1])*e],[b[0]+(b[0]-a[0])*e,b[1]+(b[1]-a[1])*e],thick,[[a[0],a[1],ground(a[0],a[1])+a[2]],[b[0],b[1],ground(b[0],b[1])+b[2]]],{rag:.4,...more})}}

  part(['Grant Tower','Grant-Turm'],['The tower house of the Grants, rebuilt in the 16th century on older foundations: a cellar and four floors, with corner turrets. In a storm of 1715 its south side fell down.','Das Turmhaus der Grants, im 16. Jahrhundert auf älteren Fundamenten neu gebaut: Keller und vier Geschosse, mit Ecktürmchen. Bei einem Sturm 1715 stürzte die Südseite ein.'],()=>{
    const r=[[40.6,-74.6],[28.6,-71.4],[31.6,-60.6],[42.6,-63.6]],inn=[[38,-71.6],[31.6,-69.8],[33.6,-63],[40,-64.8]]
    /** One wall of the tower between shares t of an edge, broken off upright at its ends as in the storm. */
    const side=(p,q,t0,t1,h0,h1,windows=[])=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*1.15,(q[0]-p[0])/l*1.15],m=[(p[0]+q[0])/2+n[0]-35.6,(p[1]+q[1])/2+n[1]+67.6],s=Math.hypot(...m)<Math.hypot(m[0]-2*n[0],m[1]-2*n[1])?1:-1,at=t=>[p[0]+(q[0]-p[0])*t+n[0]*s,p[1]+(q[1]-p[1])*t+n[1]*s],a=at(t0),b=at(t1);line(a,b,2.3,[[...a,h0],[...b,h1]],{rag:.3,step:.8,foot:3.6,windows:windows.map(([t,...w])=>[...at(t),...w])})}
    const [ne,nw,sw,se]=r
    side(ne,nw,0,1,21.4,21.2,[[.5,17,.9,1.3],[.3,13,.8,1.2],[.63,9.6,.7,1],[.8,13.4,.5,.9]])
    side(nw,sw,.1,.8,21.2,21,[[.36,17,.9,1.9],[.5,12.4,.85,2.7,'round'],[.52,8.4,1.1,2.4,'round']]);side(nw,sw,.8,1,23.4,22.6,[[.9,17,.4,1.1]])
    side(ne,se,.1,.6,21.2,20.4,[[.44,16.8,.8,1.2],[.36,8.6,.8,1.2],[.3,13,1,2]]);side(ne,se,.6,.8,20,19,[[.7,13,1.1,2.1]]);side(ne,se,.8,.92,18.4,17.6);side(ne,se,.92,1,13,11)
    // The south side fell in 1715: a steep broken edge below the western corner, then the low rest of the wall.
    for(const [t0,t1,h0,h1] of [[.02,.07,18.4,17],[.07,.12,15.8,14.6],[.12,.18,13.4,12.2],[.18,.26,11,10.2],[.26,.4,9.4,8.6],[.4,.64,8,8.4],[.64,.84,9.2,9.8],[.84,.98,10.4,10.8]])side(sw,se,t0,t1,h0,h1)
    // Broken square turrets on the corners, flush with the walls but for a row of corbels.
    for(const [x,z,h] of [[39.4,-73,25],[29.9,-70.2,24.6]]){const f=frame(x,z,166);wall(rect(f,3.4,3.4),h-.8,{rag:.6,step:.8,foot:20.2,inner:[rect(f,2.5,2.5)],windows:[[...at(f,0,1.75),21.4,.6,.9],[...at(f,0,-1.75),21.4,.6,.9]]})}
    k.corbels(r,20,{out:.35,every:.8,high:.6,wide:.3,from:0,to:22});u({ink:'#8d8676',kind:PAVING},()=>{k.solid(inn,6,6.6);k.solid([[38,-71.6],[31.6,-69.8],[33.2,-64],[39.6,-65.8]],10.4,10.8)})
    // The platform for visitors with its white railing, and the wooden steps to the door in the west.
    u({ink:'#e8e6df',kind:WOOD},()=>{const a=[33.3,-63.7],b=[39.7,-65.5];for(let i=0;i<=16;i++){const x=a[0]+(b[0]-a[0])*i/16,z=a[1]+(b[1]-a[1])*i/16;k.beam([x,10.8,z],[x,i%4?11.9:12.2,z],i%4?.07:.14)}k.beam([a[0],11.9,a[1]],[b[0],11.9,b[1]],.1)})
    u({ink:'#6d4438',kind:WOOD},()=>{const f=frame(28,-65.6,255);k.solid(rect(f,3,2.6),8.1,8.35);for(const s of [-1.2,1.2]){k.beam([...at(f,-1.4,s)].flatMap((v,i)=>i?[9.4,v]:[v]),[...at(f,1.4,s)].flatMap((v,i)=>i?[9.4,v]:[v]),.1);for(const d of [-1.4,0,1.4]){const [x,z]=at(f,d,s);k.beam([x,ground(x,z)-.2,z],[x,9.4,z],.12)}}const c=at(f,1.5,0),d=at(f,4.6,0);k.stairs([...c,8.3],[...d,ground(...d)],1.6,{})})
  },red)
  part(['Curtain wall','Ringmauer'],['The wall follows the edge of the rock around both baileys. Much of it dates from the 13th and 14th centuries.','Die Mauer folgt dem Felsrand um beide Höfe. Vieles stammt aus dem 13. und 14. Jahrhundert.'],()=>{
    along([[29,-69,3.4],[19,-66,2.6],[12,-62,2],[1,-50,2.4],[-5,-37,3]])
    along([[-16,-27,3.4],[-24,-18,2.6],[-33,-9,2.8],[-37,-2,3.4],[-46,1,2.4],[-50,14,2],[-54,29,2.2],[-50,34,2],[-51,43,2.6],[-48,47,2.4],[-43,47,2],[-32,41,1.4],[-20,41,1.2],[-12,40,1.6],[-8,44,1.4],[0,36,1],[7,30,1.4],[6,22,1]],1.7)
    along([[1,22,2],[-5,7,4.2],[-2,-1,4.6]],1.5,{windows:[[-4,9.6,ground(-4,9.6)+.1,1.1,2]]})
  })
  part(['Great hall and chambers','Große Halle und Kammern'],['Along the loch stood the hall, the great chamber and the kitchen, on vaulted cellars. The wall above the water is the oldest part that still stands high.','Am See lagen Halle, großes Gemach und Küche über gewölbten Kellern. Die Mauer über dem Wasser ist der älteste noch hoch stehende Teil.'],()=>{
    along([[41.4,-61.4,3.6],[39.4,-54,4.6]],1.9,{windows:[[40.4,-58,8,.8,1.3]]})
    along([[39.4,-54,4.4],[41,-40,5],[40.4,-30,4.4]],1.9,{windows:[[40,-49.6,8.6,1.2,1.7,'round'],[40.6,-44.4,8.6,1.2,1.7,'round'],[40.8,-36.4,8.6,1.2,1.7,'round']]})
    along([[40.4,-30,4],[42,-26,3.4],[34,-16.6,2.6],[27,-9,2.4],[16,-6.4,1.8],[4,-4,2]],1.8,{windows:[[37,-20,8,1,1.4]]})
    along([[31.4,-56,1.6],[32.4,-42,1.4],[31.6,-27,1.6],[24.6,-17,1.2]],1.1,{sink:1.6});for(const [a,b] of [[[31.8,-51,1.4],[39.6,-52,1.8]],[[32.4,-41,1.4],[40.6,-40.4,2]],[[31.6,-29,1.4],[40,-30,2]]])along([a,b],1,{sink:1.6})
  })
  part(['Gatehouse','Torhaus'],['Two round-fronted towers beside a vaulted passage. In 1692 the last garrison blew it up; great blocks still lie where they fell.','Zwei vorn gerundete Türme neben einer gewölbten Durchfahrt. 1692 sprengte die letzte Besatzung sie; große Brocken liegen noch, wo sie hinfielen.'],()=>{
    const f=frame(-9,-30,319),q=(a,b)=>at(f,a,b),tower=(s)=>[q(-5.4,s*7.4),q(1.4,s*7.4),q(3.8,s*6.6),q(5,s*4.8),q(4.2,s*2.6),q(2.6,s*1.6),q(-5.4,s*1.6)],room=s=>[q(-3.8,s*5.8),q(1.2,s*5.8),q(2.8,s*4.6),q(2,s*3.2),q(-3.8,s*3.2)]
    wall(tower(1),[[...q(4,5),12.6],[...q(-5,2),14.4],[...q(-5,7),13],[...q(1,7),11.4]],{rag:.6,step:.9,inner:[room(1)],windows:[[...q(-1,7.4),9.6,.4,1.2,'slit'],[...q(5,4.8),9,.4,1.2,'slit'],[...q(-3,1.6),8.4,1,1.9,'round']]})
    wall(tower(-1),[[...q(4,-5),11],[...q(-5,-2),14.8],[...q(-5,-7),13.4],[...q(1,-7),10.6]],{rag:.7,step:.9,inner:[room(-1)],windows:[[...q(-1,-7.4),9.4,.4,1.2,'slit'],[...q(5,-4.8),9,.4,1.2,'slit'],[...q(-3,-1.6),8.4,1,1.9,'round'],[...q(-5.4,-4.2),8,1.3,2.2,'round'],[...q(-5.4,-4.8),11.4,1.2,1.5]]})
    wall([q(-5.4,1.7),q(-5.4,-1.7),q(-1.2,-1.7),q(-1.2,1.7)],14.4,{rag:.5,step:.9,foot:12.2,windows:[[...q(-5.4,-.4),12.7,.6,1.1]]})
    // The vault of the passage, on its inner half.
    const n=8;for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI,p=(t,r,d)=>[...q(d,-Math.cos(t)*r)],y=(t,r)=>10.6+Math.sin(t)*r;k.sweep([-5.4,-.6].map(d=>[[a,1.62],[b,1.62],[b,2.3],[a,2.3]].map(([t,r])=>{const [x,z]=p(t,r,d);return [x,y(t,r),z]})))}
    for(const [a,b,l,w,h] of [[9,4,3.4,2.4,2.8],[10.4,-3,2.4,2,1.8],[8,8.4,2,1.6,1.4]]){const [x,z]=q(a,b);crag(x,z,l,w,30*a,ground(x,z)-1,ground(x,z)+h,{lean:.35,tip:.5,n:7})}
  },red)
  part(['Bridge','Brücke'],['The way in crosses the ditch on a causeway of stone, once with a drawbridge in the middle.','Der Zugang führt auf einem Steindamm über den Graben, einst mit einer Zugbrücke in der Mitte.'],()=>{
    const a=[-40.4,-50.8],b=[-15.6,-37.6],f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,118),l=28;for(const s of [-1,1])k.solid(rect(frame(...at(f,s*8.6,0),118),l-17.2,4.2),1.6,8.6,{out:.25});u({ink:'#7a6549',kind:WOOD},()=>{k.solid(rect(f,7,3.4),8.2,8.55);for(const s of [-1,1]){for(const c of [-3,0,3]){const [x,z]=at(f,c,s*1.6);k.beam([x,8.4,z],[x,9.7,z],.1)}k.beam([...at(f,-3.4,s*1.6)].flatMap((v,i)=>i?[9.65,v]:[v]),[...at(f,3.4,s*1.6)].flatMap((v,i)=>i?[9.65,v]:[v]),.1)}});for(const s of [-1,1])for(const e of [-1,1])k.solid(rect(frame(...at(f,s*8.6,e*1.9),118),l-17.2,.4),8.5,9.5)
  })
  part(['Foundations in the baileys','Grundmauern in den Höfen'],['A chapel perhaps stood on the knoll of the lower bailey. Beside the water gate lie the round footing of a dovecot and the place of the forge; on the southern hill was the first castle, on the site of a fort of the Picts.','Auf der Kuppe des unteren Hofs stand vielleicht eine Kapelle. Beim Wassertor liegen der runde Sockel eines Taubenhauses und der Platz der Schmiede; auf dem Südhügel stand die erste Burg, an der Stelle einer Festung der Pikten.'],()=>{
    const low=(r,h,t=.9,s=1.2)=>wall(r,(x,z)=>ground(x,z)+h,{rag:.2,sink:1.6,inner:[r.map(([x,z])=>{const c=r.reduce((q,p)=>[q[0]+p[0]/r.length,q[1]+p[1]/r.length],[0,0]),d=Math.hypot(x-c[0],z-c[1]);return [x+(c[0]-x)*t*1.4/d,z+(c[1]-z)*t*1.4/d]})],step:s})
    low(rect(frame(19,-41,72),12.6,6.4),.7);low(rect(frame(10.4,-11,2),5.2,3.2),1.2,.6);low(arc(-1.4,12.4,3.2,0,360,20),.9,.7);low(rect(frame(-37,15,20),16,9),1,1.2);low(rect(frame(-30,33,75),13,7),.8);low(rect(frame(-14,-4,45),9,6),.7)
  })
  // A trebuchet built for a film stands before the castle; people, trees and stones of the shore.
  {const f=frame(-72,-62,40),p=(a,b,h)=>{const [x,z]=at(f,a,b);return [x,ground(-72,-62)+h,z]};loose({ink:'#6a5238',kind:WOOD,item:{name:['Trebuchet','Tribok'],text:['A full-size copy of a siege engine of the Middle Ages, built with old methods and shown on the meadow.','Ein Nachbau eines mittelalterlichen Belagerungsgeräts in voller Größe, mit alten Methoden gebaut und auf der Wiese gezeigt.']}},()=>{for(const s of [-1.5,1.5]){k.beam(p(-4,s,.3),p(4,s,.3),.35);k.beam(p(-2.6,s,.4),p(0,s*.7,5.6),.3);k.beam(p(2.6,s,.4),p(0,s*.7,5.6),.3)}for(const a of [-4,-1.3,1.3,4])k.beam(p(a,-1.7,.3),p(a,1.7,.3),.3);k.beam(p(-5.6,0,2),p(2.4,0,7.4),.32);k.beam(p(0,-1.4,5.6),p(0,1.4,5.6),.3);k.solid(rect(frame(...at(f,2.3,0),40),1.8,1.8),ground(-72,-62)+4.6,ground(-72,-62)+6.6)})}
  for(const [x,z,h] of [[12,-74,7],[2,-72,8],[22,-80,6],[48,-60,5],[47,-40,5],[44,-13,5],[-52,14,6],[-58,24,7],[-44,-3,6],[-60,8,5],[-84,72,12],[-100,70,13],[-94,86,12],[-110,90,14],[-124,72,13],[-136,90,15],[-122,110,14]])tree(x,z,{h,kind:h>10?'crown':'bush'})
  for(let i=0;i<46;i++){const s=k.roll()*(SHORE.length-3)|0,t=k.roll(),[a,b]=[SHORE[s+1],SHORE[s+2]];rock(a[0]+(b[0]-a[0])*t+k.roll()*2,a[1]+(b[1]-a[1])*t+k.roll()*2,.5+k.roll()*1.1,'#8f897c')}
  for(let i=0;i<34;i++){const [x,z,a,b]=[[24,-46,6,8],[-30,24,10,10],[8,-16,8,6],[-62,-56,14,8],[34,-66,2,2],[14,2,8,5]][i%6];person(x+(k.roll()*2-1)*a,z+(k.roll()*2-1)*b,k.roll()*360,{coat:['#39506b','#7d2f2a','#4c5a49','#b0a48f','#2f3138','#8c6f8b'][(i*5+(i/6|0))%6]})}
}

export const castle={
  id:'urquhart',name:['Urquhart Castle','Urquhart Castle'],place:['Scotland','Schottland'],spot:[-4.442,57.324],zero:16,dem:'urquhart',usual:2025,seed:4,reach:120,
  soil:{uGrass:'#5f7d3a',uDry:'#7f8a4c',uSoil:'#6f6552',uRock:'#77716a',uTree:'#3f5631'},sun:[215,40],air:['#7fa3c6','#d7e1e5'],haze:.00012,sea:{y:0,ink:'#2f4550'},farthest:1200,
  stages:[[2025,['Ruin of today','Heutige Ruine'],['Blown up in 1692 and never used again, it lies on a rock above Loch Ness.','1692 gesprengt und nie wieder genutzt, liegt sie auf einem Felsen über Loch Ness.']]],
  home:[[2,7,-26],238,18,150],cover:[[4,7,-28],240,15,140],mini:{view:[[0,4,-15],240,28,260],foot:-4},cuts:[],
  sights:[[['Grant Tower','Grant-Turm'],[35,12,-67],215,14,56],[['Gatehouse and bridge','Torhaus und Brücke'],[-14,9,-34],285,16,58],[['From the loch','Vom See'],[20,6,-36],95,7,150],[['Hall above the water','Halle über dem Wasser'],[36,8,-42],250,24,60],[['Southern hill','Südhügel'],[-32,13,20],60,26,80],[['From above','Von oben'],[0,4,-16],200,62,230]],
  story:[
    ['A fort of the Picts stood here; Saint Columba may have visited it about 580. The castle of the 13th century was taken by Edward I of England in 1296 and changed hands many times. In 1332 it was the only castle of the Highlands that held out against the English.','Hier stand eine Festung der Pikten; der heilige Columba könnte sie um 580 besucht haben. Die Burg des 13. Jahrhunderts nahm 1296 Eduard I. von England ein, danach wechselte sie oft den Besitzer. 1332 hielt sie als einzige Burg der Highlands den Engländern stand.'],
    ['The MacDonalds, Lords of the Isles, raided it again and again, last in 1545. In 1509 the Grants had received it and rebuilt the tower. The last garrison left in 1692 and blew up the gatehouse, so that no Jacobite could use the castle.','Die MacDonalds, Herren der Inseln, überfielen sie immer wieder, zuletzt 1545. 1509 hatten die Grants sie erhalten und bauten den Turm neu. Die letzte Besatzung zog 1692 ab und sprengte das Torhaus, damit kein Jakobit die Burg nutzen konnte.']
  ],
  themes:[['b',['Britain and Scotland','Britannien und Schottland']]],
  about:['The outlines of tower, gatehouse and walls, the shore and the paths come from OpenStreetMap. No open height survey covers this place: heights are estimated and the ground inside the walls is modelled by hand. The west side of the Grant Tower with its fallen southern wall and the inner side of the gatehouse follow photographs; elsewhere the line of the broken tops is invented.','Die Umrisse von Turm, Torhaus und Mauern, das Ufer und die Wege stammen aus OpenStreetMap. Eine offene Höhenvermessung gibt es für diesen Ort nicht: Höhen sind geschätzt, das Gelände in den Mauern ist von Hand geformt. Die Westseite des Grant-Turms mit seiner eingestürzten Südwand und die Innenseite des Torhauses folgen Fotografien; sonst ist der Verlauf der Bruchkanten erfunden.'],
  sources:[['Historic Environment Scotland, SM90309','https://portal.historicenvironment.scot/designation/SM90309'],['Historic Environment Scotland, history of the castle','https://www.historicenvironment.scot/visit-a-place/places/urquhart-castle/history/'],['OpenStreetMap and Overture Maps, ODbL','https://www.openstreetmap.org/copyright']],
  land,build
}
