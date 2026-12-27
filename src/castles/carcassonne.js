import {surveyed} from './survey.js'
import {face,facesOf,mason,side} from './facade.js'
import {clearOf,round,turned,valois} from './valois.js'
import {arc,area,ASHLAR,CLOTH,DARK,EARTH,GLASS,grow,IRON,LEAVES,PAVING,PLAIN,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'

// Drawn by hand after photographs, on places and heights measured by laser. 0 is 140 m above the sea; the court of the castle lies at 8.5.
const STONE='#d6c9ab',OLD='#c4b89d',GOLD='#d9c69c',TRIM='#e0d6bd',SLATES='#6a727c',MOSS='#75756c',RED='#b9775c',ROMAN='#a68a6d',TIMBERS='#6f6153',GRASS='#7d8a50'
const BARE=[[[-69,-128],[-36,-128],[14,-124],[14,-104],[8,-98],[8,-62],[-4,-28],[-62,-32],[-70,-60]],[[12,-80],[42,-76],[52,-52],[50,-30],[30,-26],[14,-28]],[[-84,120],[-24,116],[-22,168],[-56,168],[-84,150]],[[144,-60],[178,-60],[178,-26],[144,-26]],[[165,-103],[191,-103],[191,-77],[165,-77]],[[190,-101],[204,-101],[204,-87],[190,-87]],[[151,42],[166,42],[166,57],[151,57]],[[119,126],[137,126],[137,144],[119,144]],[[136,10],[146,10],[146,20],[136,20]],[[125,40],[135,40],[135,50],[125,50]],[[117,65],[127,65],[127,75],[117,75]],[[104,106],[117,106],[117,120],[104,120]],[[79,148],[89,148],[89,158],[79,158]],[[55,162],[65,162],[65,172],[55,172]],[[29,170],[42,170],[42,183],[29,183]],[[-18,179],[-4,179],[-4,193],[-18,193]],[[-46,182],[-30,182],[-30,198],[-46,198]],[[-97,200],[-83,200],[-83,214],[-97,214]],[[-146,196],[-132,196],[-132,210],[-146,210]],[[-148,152],[-135,152],[-135,165],[-148,165]],[[-129,93],[-115,93],[-115,107],[-129,107]],[[-105,59],[-91,59],[-91,73],[-105,73]],[[-90,44],[-80,44],[-80,54],[-90,54]],[[-58,-16],[-46,-16],[-46,-4],[-58,-4]],[[-157,151],[-147,151],[-147,161],[-157,161]],[[-106,50],[-96,50],[-96,60],[-106,60]],[[-164,224],[-148,224],[-148,240],[-164,240]],[[-97,224],[-83,224],[-83,238],[-97,238]],[[38,194],[52,194],[52,208],[38,208]],[[80,172],[94,172],[94,186],[80,186]],[[-3,-166],[7,-166],[7,-156],[-3,-156]],[[60,-202],[70,-202],[70,-192],[60,-192]],[[85,-194],[95,-194],[95,-184],[85,-184]],[[112,-186],[122,-186],[122,-176],[112,-176]],[[125,-169],[135,-169],[135,-159],[125,-159]],[[136,-146],[146,-146],[146,-136],[136,-136]],[[-18,-178],[-6,-178],[-6,-166],[-18,-166]],[[22,-207],[34,-207],[34,-195],[22,-195]],[[66,-219],[78,-219],[78,-207],[66,-207]],[[162,-158],[176,-158],[176,-144],[162,-144]],[[148,-16],[154,-16],[154,-10],[148,-10]],[[135,23],[145,23],[145,33],[135,33]],[[-42,206],[-20,206],[-20,228],[-42,228]],[[171,-48],[193,-48],[193,-26],[171,-26]]]
// The walls from outside: [x, z, top of the merlons, walk, ground outside, ground inside], round the hill with the clock.
const OUTER=[
  [[-47.7,-124.5,5.2,3,-9,3],[-47.3,-142.7,4.9,3.9,-6,2.8],[-15.4,-171.4,4.6,3.4,-6.4,2]],
  [[-8.7,-174.7,1.6,.1,-6.4,.1],[24.7,-200.5,.8,-.5,-7.8,-1.7]],
  [[31.6,-202.7,.1,-.2,-7.8,-2.4],[69.4,-213.5,-1.7,-3.1,-9.4,-3.3]],
  [[75.6,-212.9,-1,-2.3,-11,-4.3],[120.6,-206.5,-2.2,-3.6,-12.6,-6.6]],
  [[130,-198.1,-3.4,-4.2,-14.2,-5],[140,-187,-3.5,-4,-14.4,-4.8],[150.2,-174.2,-2.1,-2.9,-14,-4],[165.3,-153.1,-.9,-1.6,-12.9,-2.7]],
  [[172,-146.7,.1,-.5,-12.5,-2.3],[195.2,-97.9,.3,-.3,-10.4,-1.8]],
  [[195,-91.1,2.7,1.5,-9.5,-1.6],[184.9,-46.1,3.6,3.1,-8.5,-.4]],
  [[179.1,-26.2,2.4,1.5,-2.9,-.1],[171.6,-1.8,2.7,2.5,-5.4,.8],[165.5,15.2,3.3,3.3,-5,1.7],[157.1,44.5,4.7,4.5,-3.7,3]],
  [[152.7,51.7,4.8,4.7,-2.1,4.6],[147.2,66.1,5.5,5.5,-1.8,5.4],[142.5,84.1,7,6.9,-1.1,6.7],[137.8,103.2,8.1,8.1,.2,7.5],[133.9,115.4,9.6,9.1,.9,7.9],[127.1,126.8,10.6,10,1.1,8.1]],
  [[121.4,134.9,13.5,12.4,1.7,8.2],[111.3,147.2,13.8,12.9,1.5,8.5],[116.8,157.2,12,11.7,1.3,8.5]],
  [[115.6,156.7,13.2,12.3,.7,8.4],[91.2,174.5,13,11.7,.4,7.5]],
  [[82.4,180.5,10.7,10.7,.1,6.6],[49.8,198.9,10.6,9.8,-.4,5.5]],
  [[41.9,201.3,6.6,6.6,-.7,5],[20.3,206.3,5.3,5.2,-1.2,4.3],[-20.3,215.3,3.5,3.4,-2.5,2.6]],
  [[-40,219.9,3.5,2.7,-4,.2],[-59.5,224.1,4,2.5,-4.3,-.7],[-87.1,230.2,3,2.1,-4.6,-1.8]],
  [[-93.5,232.5,4,3.3,-6.1,1.1],[-151.5,232.5,-.4,-.6,-9.3,-3.5]],
  [[-154.4,226.5,.9,-.4,-10.5,-4.3],[-154.6,195,-4.2,-5,-10.7,-5.4],[-153.2,158.5,-4.2,-5.4,-12.2,-5.6]],
  [[-150.6,152.4,-4.4,-5.6,-12.8,-5.9],[-144.8,143.1,-4.4,-5.7,-13,-6],[-140.4,133.2,-4.4,-5.8,-13.5,-6],[-134,121.5,-4.4,-5.8,-13.4,-6],[-124.6,103.1,-4.1,-5.6,-13.2,-6]],
  [[-121.7,96.2,-4.3,-5.8,-13,-6],[-111.4,77.3,-4.3,-5.7,-12.8,-6],[-101.9,57.9,-4,-5.2,-12.5,-5.4]],
  [[-99.1,52.9,-3.8,-5,-12.2,-5.2],[-89,40.8,-3.8,-5.2,-12.6,-5.5],[-79.9,30.9,-3.6,-5,-12.2,-5.2]],
  [[-86.6,30.4,-3.1,-4.3,-13.4,-9],[-77.5,20.4,-3.2,-4.4,-13.5,-8.1],[-68.3,8.3,-2,-3.2,-12.6,-5.5],[-65.3,-1.8,-.2,-2.8,-12.8,-3.3],[-61.9,-14.2,1.3,-.4,-11.6,-.4]],
  [[-59,-13.5,4.3,1.9,-4.4,0],[-59,-38.5,4.9,3.3,-4.9,2.1]],
  [[-60.4,-44.5,4.7,3.5,-5,3.5],[-61.6,-63.5,4.7,4,-6.7,3.8]],
  [[-54.1,-98.7,4.9,4.1,-9,3.8],[-50.7,-125.7,6.2,5.3,-9.2,3.4]]
]
const INNER=[
  [[157.5,-26.5,13.6,11.5,.2,8],[155.1,-15,15.5,13,.5,8.6],[152.7,-6.3,16.5,15,1.1,9],[144.2,6.5,18,16,1.6,11]],
  [[145.1,17.5,18.4,17,2.5,13],[135.8,33.4,20,18,3.2,14],[133.3,41.6,20,18,3.8,14]],
  [[129.4,47.6,19.1,18.9,4.9,13.7],[124.6,65.4,20.6,19.3,5.6,15]],
  [[122.9,72.7,21.5,20,6.6,14.4],[117.7,90.2,21.8,20.6,7.2,15],[114.2,107.7,22.2,21,7.5,15]],
  [[110.4,118.6,22.4,21.3,8.3,15],[95,138.3,22.9,21.3,8.6,15],[88.4,149.2,22.8,21,8.4,15]],
  [[81.3,155,22.5,21.7,7.2,15],[62.7,165.4,22,21,6.6,14.5]],
  [[57,168.8,22.5,21.5,5.7,14],[40.2,176,22.2,21,5.4,13]],
  [[32.7,181,20.2,19,4.8,10.7],[-6.3,185.4,20.3,18.5,3.5,8.5]],
  [[-15.1,187.7,18.8,17.3,2.6,7],[-34.1,191.3,17.9,17,2,5.5]],
  [[-41.9,195.3,18.2,17.8,.4,4],[-84.7,207.1,16.5,15,-1,3]],
  [[-93.6,209.1,15,13,0,-.8],[-135.6,206.9,11.4,10.5,-2.1,-.8]],
  [[-140.9,197.6,10.5,10,-3.2,-.8],[-143.6,161.6,11.8,10,-5.5,2]],
  [[-140.7,152.9,9.5,9,-5.8,3.4],[-134,137.6,9.8,9,-6,5.8],[-127.1,117.6,11,9.2,-6,6],[-121.5,101.9,10.8,9.2,-6,4]],
  [[-119,98.5,11.2,9.6,-6,5],[-108.5,80.7,11.2,9.5,-6,6],[-100.9,67.3,11.2,9.8,-6,3.2]],
  [[-95.9,62.2,7,6.2,-5,2.9],[-87.1,50.8,4.7,4.3,-5.2,2.8]],
  [[-83.5,46.5,4.6,4.2,-6,3.5],[-75.6,36.3,5.2,4.3,-7,3.5],[-70.9,29.1,4.2,4.1,-8.4,2.8],[-60.7,16.1,6,5.7,-6.4,4.5]],
  [[-61,18,7,6.5,-5,4.5],[-55.4,6.9,11.5,11,-3.5,.5],[-52.7,-6.5,11.4,11,-2.8,4.9]],
  [[-53,-12.5,12,10,1,4.5],[-53,-39.5,12.1,10,1,4]],
  [[-38,-122.8,12.1,10.9,2.9,4],[-33,-136.4,11.9,11,2.8,3.5],[-26.2,-143.2,12.4,11.2,2.7,4.5],[-10.6,-152.9,12.1,11.2,2.8,7],[-.4,-160.7,13.5,12,2.6,8]],
  [[3.9,-164.3,14,12.5,2.1,8],[27.8,-181.2,13.7,12.3,.5,8],[61.7,-198.8,10,8,-.7,4.5]],
  [[66.8,-199.2,8,6.7,-2.1,6],[87.6,-193.4,7.9,6.3,-2.7,5.7]],
  [[93.6,-189.5,7.3,6.8,-2.8,3.4],[114.4,-183.7,7,6.9,-2.9,3]],
  [[121.3,-180.1,9,8,-4.1,5],[130.1,-168.7,9,8,-4,6]],
  [[133.1,-161.7,10.4,9.5,-2.5,7],[140.3,-144.9,11.1,10,-2,7]],
  [[143,-140.1,13.1,12.2,-1.7,5],[160.1,-121.1,13.8,12.2,-1.5,1],[176.2,-100,13.6,12.2,-1.5,2]],
  [[181.1,-83.2,14.2,12,-1.1,5],[178.7,-74.8,14.5,12.5,-.9,5],[176.3,-66.2,14.5,13,-.5,5],[171.2,-63.6,13.2,11.5,-.4,2.5],[169,-56.2,13,11.5,-.4,2]]
]
// The ground at the edges of the square, metres above 0 every 10 m, from the laser survey: rows from north to south.
const rows=s=>s.split(' ').map(r=>r.split(',').map(Number))
const EDGE={n:rows('-36,-36,-37,-37,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-35,-35,-33,-32,-32,-32,-33,-31,-28,-25,-25,-25,-23,-21,-21,-20,-18,-18,-18,-19,-21,-22,-21,-20,-20,-19,-19,-19,-19,-20,-22,-23,-22 -36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-35,-35,-34,-32,-32,-32,-31,-30,-26,-25,-24,-22,-20,-18,-17,-15,-13,-12,-12,-12,-12,-14,-16,-20,-21,-19,-19,-19,-19,-19,-18,-18,-19,-21 -36,-36,-36,-36,-36,-36,-37,-36,-36,-36,-36,-36,-36,-35,-35,-35,-35,-35,-34,-33,-31,-30,-31,-29,-27,-24,-23,-21,-18,-15,-14,-13,-12,-13,-12,-11,-11,-11,-11,-11,-14,-18,-19,-19,-19,-18,-18,-18,-18,-18,-17 -36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-35,-35,-34,-32,-32,-31,-30,-29,-26,-24,-20,-17,-15,-12,-10,-10,-10,-11,-13,-14,-14,-14,-14,-15,-14,-10,-12,-17,-18,-18,-18,-18,-18,-17,-17,-17 -36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-35,-35,-34,-34,-31,-31,-30,-28,-26,-22,-19,-15,-12,-9,-8,-8,-8,-6,-4,-5,-7,-10,-12,-12,-9,-15,-12,-10,-12,-17,-17,-17,-17,-17,-17,-17,-17 -36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-34,-33,-33,-33,-30,-28,-24,-20,-17,-14,-11,-8,-7,-3,-2,-2,-1,-1,-3,-3,-4,-5,-6,-9,-15,-15,-10,-10,-12,-16,-16,-17,-16,-16,-16,-16 -36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-32,-31,-32,-30,-28,-23,-19,-16,-12,-9,-7,-6,-1,-1,1,5,3,5,6,2,-2,-3,-4,-5,-14,-14,-14,-9,-9,-11,-16,-16,-16,-16,-16,-16 -36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-36,-35,-33,-30,-30,-27,-27,-25,-20,-14,-11,-8,-6,-1,0,1,5,4,6,5,4,4,4,2,3,-2,-4,-5,-14,-14,-13,-8,-8,-13,-15,-15,-15,-15,-15'),s:rows('-32,-30,-29,-27,-26,-23,-20,-16,-13,-12,-5,-4,-2,-1,-1,0,3,6,5,5,5,5,6,7,8,9,9,8,7,5,5,6,6,5,1,0,1,2,3,1,2,3,5,7,7,8,10,12,14,15,16 -31,-29,-26,-25,-24,-21,-18,-15,-12,-11,-5,-4,-2,-1,-1,-1,3,6,6,4,4,4,4,3,3,3,4,5,5,5,5,5,0,0,0,1,2,2,0,1,2,2,4,6,7,8,10,12,14,15,16 -30,-26,-24,-23,-22,-19,-17,-13,-11,-11,-5,-4,-2,-1,-1,-1,4,3,0,0,0,1,2,2,3,3,4,4,5,4,0,0,0,0,1,2,1,-1,1,1,1,2,3,6,7,8,10,12,14,15,16 -30,-25,-23,-23,-19,-17,-15,-12,-11,-11,-6,-4,-3,-3,-2,-2,-2,-2,-1,0,0,1,1,2,2,1,-1,-1,-1,-1,-1,0,1,2,2,-1,-2,0,0,0,1,2,3,5,6,8,9,11,13,15,16 -26,-24,-21,-18,-15,-14,-11,-11,-11,-10,-6,-4,-4,-3,-3,-3,-2,-2,-1,-1,-1,-1,1,-3,-3,-2,-2,-1,-1,-1,0,1,1,-1,-1,-1,-2,-1,0,0,0,1,3,4,5,6,9,10,12,13,14 -25,-24,-21,-15,-13,-12,-12,-11,-11,-10,-8,-4,-4,-4,-3,-3,-3,-4,-4,-4,-4,-4,-3,-3,-3,-2,-1,-1,0,-2,-2,-2,-2,-2,-2,-3,-1,-1,-1,0,0,2,3,3,4,5,8,9,10,12,13 -26,-25,-20,-13,-12,-12,-12,-12,-12,-11,-10,-9,-8,-8,-7,-6,-6,-5,-5,-4,-4,-4,-3,-4,-3,-4,-4,-3,-3,-3,-3,-3,-3,-3,-3,-3,-1,-1,-1,-1,0,2,3,3,4,5,5,8,9,10,11 -28,-26,-20,-14,-13,-14,-15,-14,-13,-11,-10,-9,-9,-8,-7,-7,-6,-5,-5,-5,-5,-5,-7,-7,-6,-5,-4,-4,-4,-4,-4,-4,-3,-3,-3,-3,-1,0,-1,-1,2,2,3,3,4,4,5,5,6,7,8'),w:rows('-36,-36,-37,-37,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-37,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -35,-36,-36,-36,-36,-36,-36,-36 -35,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-35,-36,-36 -36,-36,-36,-36,-36,-36,-36,-36 -36,-36,-36,-36,-36,-36,-35,-35 -36,-36,-36,-36,-36,-36,-35,-35 -35,-35,-36,-36,-36,-35,-35,-35 -35,-36,-35,-35,-36,-35,-35,-35 -36,-36,-36,-36,-36,-35,-35,-35 -36,-36,-37,-36,-36,-35,-35,-35 -35,-35,-36,-36,-36,-35,-35,-35 -35,-36,-35,-36,-36,-36,-35,-35 -35,-35,-36,-36,-36,-36,-35,-35 -35,-35,-35,-36,-36,-36,-35,-35 -35,-35,-35,-36,-36,-36,-35,-35 -35,-35,-35,-35,-35,-35,-35,-35 -35,-35,-35,-35,-35,-35,-35,-34 -35,-35,-35,-35,-35,-35,-35,-34 -35,-35,-35,-35,-35,-35,-34,-34 -35,-35,-35,-35,-35,-34,-33,-33 -34,-35,-35,-35,-35,-34,-33,-32 -34,-35,-35,-34,-34,-34,-33,-32 -34,-35,-34,-34,-34,-33,-33,-33 -34,-34,-35,-34,-34,-33,-33,-32 -34,-34,-34,-33,-33,-33,-32,-32 -34,-34,-33,-33,-33,-31,-31,-28 -34,-34,-33,-33,-32,-31,-31,-28 -34,-34,-33,-33,-32,-30,-27,-25 -34,-34,-33,-32,-30,-27,-25,-23 -33,-33,-32,-30,-29,-26,-24,-21 -33,-31,-31,-28,-28,-25,-22,-18 -32,-30,-29,-27,-26,-23,-20,-16 -31,-29,-26,-25,-24,-21,-18,-15 -30,-26,-24,-23,-22,-19,-17,-13 -30,-25,-23,-23,-19,-17,-15,-12 -26,-24,-21,-18,-15,-14,-11,-11 -25,-24,-21,-15,-13,-12,-12,-11 -26,-25,-20,-13,-12,-12,-12,-12 -28,-26,-20,-14,-13,-14,-15,-14'),e:rows('-19,-19,-19,-19,-20,-22,-23,-22 -19,-19,-19,-19,-18,-18,-19,-21 -19,-19,-18,-18,-18,-18,-18,-17 -18,-18,-18,-18,-18,-17,-17,-17 -17,-17,-17,-17,-17,-17,-17,-17 -12,-16,-16,-17,-16,-16,-16,-16 -9,-11,-16,-16,-16,-16,-16,-16 -8,-8,-13,-15,-15,-15,-15,-15 -11,-7,-9,-14,-15,-15,-14,-15 -13,-8,-7,-13,-13,-14,-13,-13 -13,-12,-6,-10,-12,-12,-12,-13 -12,-12,-8,-7,-12,-12,-12,-12 -10,-12,-11,-6,-10,-11,-11,-12 -2,-12,-11,-8,-8,-10,-11,-12 -2,-8,-11,-11,-7,-9,-10,-11 -1,-2,-10,-10,-6,-9,-9,-10 -1,-2,-9,-10,-6,-8,-9,-9 0,-2,-10,-9,-4,-5,-8,-10 -1,-6,-9,-8,-5,-4,-7,-10 -1,-9,-9,-6,-3,-3,-6,-8 0,-8,-8,-3,-3,-3,-6,-7 0,-5,-7,-2,-3,-3,-4,-5 -1,-6,-5,-2,-2,-2,-4,-5 -6,-6,-2,-2,-2,-2,-3,-4 -6,-2,-2,-2,-2,-2,-3,-3 -5,-4,-1,-1,-1,-2,-2,-2 -5,-2,0,0,-1,-1,-1,-2 -5,-2,1,0,0,-1,-1,-1 -3,1,1,1,0,0,0,0 -2,3,2,1,1,1,0,0 2,3,3,2,1,1,1,2 4,3,3,2,2,1,2,2 4,4,3,3,2,2,3,3 5,4,3,3,2,4,3,3 5,4,4,4,3,4,4,4 6,5,4,4,5,6,5,5 6,5,5,5,6,6,6,5 6,6,6,6,6,6,6,8 6,6,6,6,10,10,10,10 6,7,6,10,11,11,11,12 6,6,10,10,11,12,12,12 5,7,9,10,12,13,14,14 6,8,9,10,12,13,14,15 7,7,8,10,12,14,15,16 6,7,8,10,12,14,15,16 6,7,8,10,12,14,15,16 5,6,8,9,11,13,15,16 4,5,6,9,10,12,13,14 3,4,5,8,9,10,12,13 3,4,5,5,8,9,10,11 3,4,4,5,5,6,7,8')}
function edgeAt(x,z){
  const i=Math.max(0,Math.min(49.999,(x+250)/10)),j=Math.max(0,Math.min(49.999,(z+250)/10)),v=(a,b)=>b<8?EDGE.n[b][a]:b>42?EDGE.s[b-43][a]:a<8?EDGE.w[b][a]:EDGE.e[b][a-43],a=Math.floor(i),b=Math.floor(j),s=i-a,t=j-b
  return (v(a,b)*(1-s)+v(a+1,b)*s)*(1-t)+(v(a,b+1)*(1-s)+v(a+1,b+1)*s)*t
}
const EVERY=[...OUTER.map(p=>[p,2]),...INNER.map(p=>[p,2.6])],SEGMENTS=EVERY.flatMap(([p,thick])=>p.slice(1).map((b,i)=>({a:p[i],b,thick,f:face(b.slice(0,2),p[i].slice(0,2))})))
/** The ground: that of the laser also at the edges, and cut along the walls, so that they stand on their feet. */
function land(x,z,natural){
  const far=Math.max(Math.abs(x),Math.abs(z));let y=natural,near=9
  if(far>193&&far<249){const t=Math.min(1,(far-193)/7)*Math.min(1,(249-far)/9);y+=(edgeAt(x,z)-y)*t}
  for(const {a,b,thick,f} of SEGMENTS){
    const [x0,z0]=f.at(0),u=(x-x0)*f.d[0]+(z-z0)*f.d[1],o=(x-x0)*f.n[0]+(z-z0)*f.n[1]
    if(u<-1.2||u>f.long+1.2||o>4||o<-thick-2.6)continue
    const d=Math.abs(o+thick*.6);if(d>=near)continue
    near=d;const t=1-u/f.long;y=o>-thick*.95?a[4]+(b[4]-a[4])*t:a[5]+(b[5]-a[5])*t
  }
  return y
}
const outer=ring=>facesOf(area(ring)>0?[...ring].reverse():ring)
const story=(name,text)=>({item:{name,text}}),at=([x,z],y)=>[x,y,z],pos=r=>area(r)<0?[...r].reverse():r,go=(x,z,b,r)=>[x+Math.sin(b/57.2958)*r,z-Math.cos(b/57.2958)*r]

function more(k,ground,p,data){k.using({ink:STONE,kind:ASHLAR},()=>{
  const m=mason(k,{stone:STONE,trim:TRIM,roof:SLATES,metal:'#8b8f8f'}),o=valois(k,m,{stone:STONE,trim:TRIM,slate:SLATES,lead:'#828a92'}),t=tools(k,m,o)
  ramparts(k,m,o,t);towers(k,m,o,t);narbonne(k,m,o,t);aude(k,m,o,t);castleOf(k,m,o,t);church(k,m,o,t);town(k,m,o,t,p,ground);houses(k,ground,data)
})}

function tools(k,m,o){
  const {loose,block}=m
  /** A piece of wall with merlons. pts as in OUTER; low: ink and kind of its older foot up to 3 m under the walk. */
  function rampart(pts,{thick=2,low,merlon=2.1,gap=.75,slits=0,holes=1.7,crown=true,ink=STONE,deep=1.5,inner=true}={}){
    const fs=pts.slice(1).map((b,i)=>face(b.slice(0,2),pts[i].slice(0,2))),n=pts.map((_,i)=>{const a=(fs[i-1]||fs[i]).n,b=(fs[i]||fs[i-1]).n,q=Math.max(.4,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/q,(a[1]+b[1])/q]}),P=(i,off,y)=>[pts[i][0]+n[i][0]*off,y,pts[i][1]+n[i][1]*off]
    const top=i=>crown?Math.max(pts[i][2],pts[i][3]+1.8):pts[i][2],breast=i=>crown?top(i)-.95:pts[i][2],walk=i=>crown?pts[i][3]:pts[i][2]
    fs.forEach((f,i)=>{
      const j=i+1,L=f.long,foot=q=>pts[q][4]-deep,mid=q=>Math.max(foot(q)+1,walk(q)-3)
      k.using({ink:low?low[0]:ink,kind:low?low[1]:RUBBLE},()=>k.quad(P(j,.35,foot(j)),P(i,.35,foot(i)),P(i,0,mid(i)),P(j,0,mid(j))))
      k.using({ink,kind:ASHLAR},()=>k.quad(P(j,0,mid(j)),P(i,0,mid(i)),P(i,0,breast(i)),P(j,0,breast(j))))
      if(inner)k.using({ink,kind:RUBBLE},()=>k.quad(P(i,-thick,Math.min(pts[i][5],pts[i][4])-deep),P(j,-thick,Math.min(pts[j][5],pts[j][4])-deep),P(j,-thick,walk(j)),P(i,-thick,walk(i))))
      k.using({ink:'#b9ae96',kind:PAVING},()=>k.quad(P(j,crown?-.5:0,walk(j)),P(i,crown?-.5:0,walk(i)),P(i,-thick,walk(i)),P(j,-thick,walk(j))))
      if(!crown)return
      k.quad(P(i,-.5,walk(i)),P(j,-.5,walk(j)),P(j,-.5,breast(j)),P(i,-.5,breast(i)));loose('#b3a78d',PLAIN,()=>k.quad(P(j,0,breast(j)),P(i,0,breast(i)),P(i,-.5,breast(i)),P(j,-.5,breast(j))))
      const y=(g,u)=>g(j)+(g(i)-g(j))*u/L,c=Math.max(1,Math.round((L+gap)/(merlon+gap))),e=(L+gap)/c,q=(u,v,s)=>{const [x,z]=f.at(u,s);return [x,v,z]}
      for(let s=0;s<c;s++){
        const a=s*e,b=a+e-gap,lo=Math.min(y(breast,a),y(breast,b))-.03,hi=y(top,(a+b)/2)
        k.quad(q(a,lo,0),q(b,lo,0),q(b,hi,0),q(a,hi,0));k.quad(q(b,lo,-.5),q(a,lo,-.5),q(a,hi,-.5),q(b,hi,-.5));k.quad(q(a,lo,-.5),q(a,lo,0),q(a,hi,0),q(a,hi,-.5));k.quad(q(b,lo,0),q(b,lo,-.5),q(b,hi,-.5),q(b,hi,0))
        loose('#a89d84',PLAIN,()=>k.quad(q(a,hi,0),q(b,hi,0),q(b,hi,-.5),q(a,hi,-.5)))
        if(s%2===0)dark(f,(a+b)/2,hi-1.75,.11,1.45)
      }
      if(holes)for(let u=holes/2;u<L-.2;u+=holes)dark(f,u,y(breast,u)-1.05,.2,.2)
      if(slits)for(let u=slits*.6;u<L-1;u+=slits)dark(f,u,y(walk,u)-3.9,.12,1.4)
    })
  }
  const dark=(f,u,y,w,h,ink='#2f2923')=>loose(ink,DARK,()=>{const a=f.at(u-w/2,.025),b=f.at(u+w/2,.025);k.quad(at(a,y),at(b,y),at(b,y+h),at(a,y+h))})
  /** A roof over any ring that rises to a short ridge a b, with a wider foot. */
  function tent(ring,y,a,b,top,{ink=SLATES,kind=SLATE,over=.4,knee=.16,squeeze=.78,posts=true,lead='#9a9c98'}={}){
    const R=pos(grow(pos(ring),over)),L=(b[0]-a[0])**2+(b[1]-a[1])**2,peak=([x,z])=>{const t=L<.01?0:Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/L));return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
    const low=y-over*.35,mid=y+(top-y)*knee,A=R.map(p=>at(p,low)),B=R.map(p=>{const q=peak(p);return at([q[0]+(p[0]-q[0])*squeeze,q[1]+(p[1]-q[1])*squeeze],mid)}),C=R.map(p=>at(peak(p),top)),n=R.length
    const unit=v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)},normal=(q,r,s)=>{const u=r.map((c,i)=>c-q[i]),v=s.map((c,i)=>c-q[i]);return unit([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]])}
    const N=[[A,B],[B,C]].map(([q,r])=>R.map((_,i)=>normal(q[(i+1)%n],q[i],r[i]))),soft=(l,i,w)=>{const s=N[l][i],q=N[l][w?(i+1)%n:(i+n-1)%n],e=s[0]*q[0]+s[1]*q[1]+s[2]*q[2];return e>.8?unit(s.map((c,d)=>c+q[d])):s}
    let far=0
    k.using({ink,kind},()=>{for(let i=0;i<n;i++){const j=(i+1)%n,w=Math.hypot(R[j][0]-R[i][0],R[j][1]-R[i][1]),s=Math.hypot(...A[i].map((c,d)=>c-B[i][d])),h=s+Math.hypot(...B[i].map((c,d)=>c-C[i][d])),u=[-far-w,-far]
      k.quad(A[j],A[i],B[i],B[j],[[u[0],0],[u[1],0],[u[1],s],[u[0],s]],[soft(0,i,1),soft(0,i,0),soft(0,i,0),soft(0,i,1)])
      const same=Math.hypot(C[i][0]-C[j][0],C[i][2]-C[j][2])<.02;same?k.tri(B[j],B[i],C[i],[[u[0],s],[u[1],s],[(u[0]+u[1])/2,h]],[soft(1,i,1),soft(1,i,0),soft(1,i,0)]):k.quad(B[j],B[i],C[i],C[j],[[u[0],s],[u[1],s],[u[1],h],[u[0],h]],[soft(1,i,1),soft(1,i,0),soft(1,i,0),soft(1,i,1)]);far+=w}
      k.lid(R,low,[],true)})
    if(posts)loose(lead,PLAIN,()=>{for(const q of L<.01?[a]:[a,b]){k.cone(q[0],q[1],.24,.1,top-.35,top+.35,7);k.cone(q[0],q[1],.07,.03,top+.3,top+1.7,5)}if(L>=.01)k.beam(at(a,top+.03),at(b,top+.03),.22,.18)})
  }
  /** The plan of a tower: round to the outside at the bearing b, with straight sides `back` metres to the town. */
  const plan=(x,z,r,b,back,n=14)=>back?pos([...arc(x,z,r,b-90,b+90,n),...[90,-90].map(s=>{const [q,w]=go(x,z,b+180,back);return go(q,w,b+s,r)})]):round(x,z,r,Math.max(18,n+8))
  /** A tower with slits, a crown of openings and a roof or merlons. */
  function tower(x,z,r,b,foot,eave,tip,{back=0,ink=STONE,roof=SLATES,kind=SLATE,windows=[.75,1],row=eave-1.75,slits=[],flat=false,batter=.45,low=OLD,floor,ridge=back?1.1:0,hood=.4,crest=2}={}){
    const ring=plan(x,z,r,b,back),base=foot+Math.min(3.4,(eave-foot)*.3),half=back?76:180,step=360/Math.max(6,Math.round(r*2.1)),open=[]
    if(windows&&!flat)for(let i=0,a=-half+(back?8:step/2);a<half;a+=step/2,i++){if(i%2)open.push([b+a,eave-2.15,'slit',.13,1.4,.35]);else{const g=side(x,z,r,b+a,windows[0]);dark(g,windows[0]/2,row,...windows);loose(TRIM,PLAIN,()=>block(g,-.12,windows[0]+.12,row-.16,row,.09))}}
    for(const [y,...turns] of slits)for(const a of turns)open.push([b+a,y,'slit',.13,1.5,.35])
    k.using({ink,kind:ASHLAR},()=>k.solid(ring,base,eave,{openings:open,centre:[x,z],under:false}));k.using({ink:low,kind:RUBBLE},()=>k.solid(ring,foot-2,base,{out:batter,under:false}))
    if(windows)loose('#332c25',DARK,()=>{const c=Math.round(r*(back?2.6:4.6));for(let i=0;i<c;i++){const a=b+(back?-84+168*(i+.5)/c:360*i/c),f=side(x,z,r-.012,a,.2);k.quad(at(f.at(0,.03),eave-3.1),at(f.at(.2,.03),eave-3.1),at(f.at(.2,.03),eave-2.9),at(f.at(0,.03),eave-2.9))}})
    if(flat){const R=grow(pos(ring),0);k.parapet(R,eave,{thick:.5,breast:1,high:.9,merlon:1.7,gap:.75,loops:false})}
    else{
      loose(TRIM,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.16,eave-.28,eave-.02));const c=back?go(x,z,b+180,back*.35):[x,z],d=ridge/2;tent(ring,eave,go(...c,b+90,d),go(...c,b-90,d),tip,{ink:roof,kind,over:hood})
    }
    return ring
  }
  /** A house of stone: ring, foot, eaves, and a roof between the ridge ends, `r` between corners 3 and 0. */
  function hall(ring,y0,y1,r,s,top,{wins=[],roof=ROMAN,kind=TILES,ink=STONE,over=.4,gables=[0,0],ridge=roof,wall=ASHLAR}={}){
    k.using({ink,kind:wall},()=>k.solid(ring,y0,y1,{openings:wins}));if(r)o.hip(ring,r,s,y1,top,{ink:roof,kind,over,gables,ridge})
    if(r)k.using({ink,kind:wall},()=>[[0,3,0,r],[1,1,2,s]].forEach(([i,a,b,e])=>{if(gables[i]){const A=at(ring[a],y1-.1),B=at(ring[b],y1-.1),C=at(e,top-.1);k.tri(A,B,C,[[0,0],[5,0],[2,5]]);k.tri(B,A,C,[[5,0],[0,0],[2,5]])}}))
  }
  /** A window of the Gothic: lights under one pointed arch, with a wheel in its head. */
  function gothic(f,u,y,w,h,{n=3,deep=.5,rim=.22}={}){
    const p=(a,b,q=.04)=>at(f.at(u+a,q),y+b),s=h-w*.86,e=w/n
    loose(TRIM,PLAIN,()=>{
      for(let i=1;i<n;i++)k.beam(p(-w/2+i*e,0,-.12),p(-w/2+i*e,s,-.12),.13,.2)
      for(let i=0;i<n;i++){const c=-w/2+(i+.5)*e;for(const d of [-1,1])k.beam(p(c+d*e/2,s-e*.7,-.12),p(c,s+e*.12,-.12),.1,.16)}
      const c=s+w*.3,r=w*.24;if(n>1)for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283;k.beam(p(Math.cos(a)*r,c+Math.sin(a)*r,-.12),p(Math.cos(b)*r,c+Math.sin(b)*r,-.12),.1,.14);if(i%2)k.beam(p(0,c,-.12),p(Math.cos(a)*r,c+Math.sin(a)*r,-.12),.07,.1)}
      for(const d of [-1,1]){k.beam(p(d*(w/2+rim/2),0),p(d*(w/2+rim/2),s),rim,.14);for(let i=0;i<5;i++){const g=t=>{const a=t*Math.PI/3;return p(-d*(w/2)+d*(w+rim/2)*Math.cos(a),s+(w+rim/2)*Math.sin(a))};k.beam(g(i/5),g((i+1)/5),rim,.14)}}
    })
    return [[f.at(u),y,'point',w,h,deep,'pane']]
  }
  /** A rose window before the wall. */
  function rose(f,u,y,r,{n=16}={}){
    const p=(a,q,d=.06)=>at(f.at(u+Math.cos(a)*q,d),y+Math.sin(a)*q),c=(q,w,m=28,d=.09)=>{for(let i=0;i<m;i++)k.beam(p(i/m*6.2832,q,d),p((i+1)/m*6.2832,q,d),w,.16)}
    loose('#3a4146',GLASS,()=>k.polygon(Array.from({length:28},(_,i)=>p(i/28*6.2832,r,.03))))
    loose(TRIM,PLAIN,()=>{c(r,.34);c(r*.2,.12,12);c(r*.6,.09,n);for(let i=0;i<n;i++){const a=i/n*6.2832;k.beam(p(a,r*.2),p(a,r*.62),.1,.12);for(const s of [-.5,.5])k.beam(p(a,r*.6),p(a+s*6.2832/n,r*.97),.08,.12)}})
  }
  /** A wall with openings that go right through: holes [u, y, w, h, kind]. */
  function gate(f,u0,u1,y0,y1,thick,holes,out=0){
    const c=(u0+u1)/2,H=holes.map(([u,y,w,h,kind='round'])=>{const q=[[-w/2,0],[w/2,0]],s=h-(kind==='round'?w/2:w*.86);for(let i=0;i<=5;i++)q.push(kind==='round'?[Math.cos(i*Math.PI/10)*w/2,s+Math.sin(i*Math.PI/10)*w/2]:[-w/2+w*Math.cos(i*Math.PI/15),s+w*Math.sin(i*Math.PI/15)]);for(let i=4;i>=0;i--)q.push([-q[2+i][0],q[2+i][1]]);return q.map(([a,b])=>[u-c+a,y+b])})
    k.plate(f.frame(c,out-thick/2),[[u0-c,y0],[u1-c,y0],[u1-c,y1],[u0-c,y1]],H,thick)
  }
  const crenel=(ring,y,own={})=>k.parapet(ring,y,{thick:.45,breast:.95,high:.9,merlon:1.5,gap:.7,loops:false,...own})
  return {rampart,dark,tent,plan,tower,hall,gothic,rose,gate,crenel}
}

function ramparts(k,m,o,{rampart,dark}){
  k.using(story(['Outer wall','Äußere Mauer'],['The second ring was added in the 13th century, after a revolt in 1240. The strip between the two walls left attackers without cover.','Der zweite Ring kam im 13. Jahrhundert hinzu, nach einem Aufstand von 1240. Im Streifen zwischen den Mauern fanden Angreifer keine Deckung.']),()=>{
    OUTER.forEach((p,i)=>rampart(p,{thick:2,ink:i%3===1?'#cabd9f':STONE,slits:9,low:[OLD,RUBBLE]}))
  })
  k.using(story(['Inner wall','Innere Mauer'],['The older ring. Its foot in the north goes back to the Roman wall of the 3rd and 4th centuries; the high southern part was rebuilt at the end of the 13th century.','Der ältere Ring. Sein Fuß geht im Norden auf die römische Mauer des 3. und 4. Jahrhunderts zurück, der hohe Südteil wurde Ende des 13. Jahrhunderts neu gebaut.']),()=>{
    INNER.forEach((p,i)=>rampart(p,{thick:2.6,ink:i>7&&i<14||i>14?'#cdbf9f':STONE,slits:i<8?6:9,low:i<8?[GOLD,ASHLAR]:['#bfae8c',RUBBLE]}))
  })
}

function towers(k,m,o,{tower,plan,tent,crenel,gate,rampart,hall}){
  const {loose,block}=m,tiles={roof:'#ad967a',kind:TILES}
  k.using(story(['Vade Tower','Vade-Turm'],['A round tower of the 13th century in the outer wall, taller than its neighbours. With its own well, fireplace and latrines it could hold out alone when the outer wall was lost.','Ein Rundturm des 13. Jahrhunderts in der äußeren Mauer, höher als seine Nachbarn. Mit eigenem Brunnen, Kamin und Aborten konnte er sich allein halten, wenn die äußere Mauer verloren war.']),()=>{
    const [x,z,r]=[128.4,134.9,7.8];tower(x,z,r,125,1,27.2,0,{flat:true,windows:false,batter:.7,slits:[[21,-140,-100,-60,-20,20,60,100,140],[14.5,-120,-80,-40,0,40,80,120],[8,-100,-30,30,100]]});k.using({ink:SLATES,kind:SLATE},()=>k.cone(x,z,r-1.5,.1,27.5,35.4,26));loose('#4a4238',DARK,()=>k.cone(x,z,r-1.6,r-1.6,27.1,27.5,20));loose('#9a9c98',PLAIN,()=>{k.cone(x,z,.24,.1,35.1,35.9,7);k.cone(x,z,.06,.03,35.8,37.4,5)})
  })
  k.using(story(['Outer towers','Äußere Türme'],['Most towers of the outer ring are low and open to the inside, so that the defenders on the inner wall could shoot into a tower that had been lost.','Die meisten Türme des äußeren Rings sind niedrig und zur Stadt hin offen. So konnten die Verteidiger auf der inneren Mauer in einen verlorenen Turm schießen.']),()=>{
    tower(158.8,49.8,5.9,75,-3,9,19.4,{roof:MOSS,row:7.3,windows:[.8,1.2],slits:[[2.5,-70,-25,20,65],[-1,-50,0,50]]})
    tower(197.4,-94.1,5.2,60,-10,5,13,{slits:[[-1.5,-60,-10,40],[-5.5,-30,30]]});tower(-155.6,231.7,6.2,225,-10.5,5,17,{slits:[[-1.5,-70,-20,30,80],[-6,-40,20,70]]})
    tower(-152.4,156.3,3.8,275,-12.5,-.5,6,{slits:[[-6,-50,0,50]]});tower(-101.4,55.4,3.4,315,-12.5,-.5,5,{slits:[[-6,-50,0,50]]})
    // Towers with an open platform
    for(const [x,z,r,b,foot,floor,q] of [[-90.4,231.2,5,190,-6,-2,'low'],[45.3,200.6,5.1,165,-.5,6,'high'],[86.5,179.4,4.9,160,0,10,'flat'],[-12.3,-171.5,4.5,330,-7,3.2,'lump'],[27.8,-201.1,4.8,335,-8,-.1,'lump'],[72.3,-213.4,4.4,355,-11.5,-1.2,'low'],[169,-150.8,5.3,55,-12,.6,'low']]){
      const R=plan(x,z,r,b,2.4);k.using({ink:OLD,kind:RUBBLE},()=>k.solid(R,foot-2,floor,{out:.6,openings:[-55,0,55].map(a=>[b+a,floor-3,'slit',.13,1.4,.35]),centre:[x,z],top:['#a9a08a',PAVING]}))
      const f=face(go(...go(x,z,b+180,2.4),b+90,r),go(...go(x,z,b+180,2.4),b-90,r)),l=k.lengthOf(R);
      const path=arc(x,z,r,b-95,b+95,16);path.left=false;crenel(path,floor,{closed:false,breast:q==='high'?2.4:q==='flat'?.2:1,high:q==='high'?.9:q==='flat'?.05:.85});void f,l
      if(q==='lump')k.using({ink:'#b3a488',kind:RUBBLE},()=>{const w=r*.62,[a,c]=go(x,z,b,r-1.1);k.solid(rot(a,c,b,w,1.2),floor,floor+3,{out:.2});k.solid(rot(a+.2,c,b+8,w*.72,1),floor+2.9,floor+4.6,{out:.2})})
    }
  })
  k.using(story(['Towers of King Philip III','Türme Philipps III.'],['Towers of the end of the 13th century, built of stones with a rough front. They replaced or raised older towers on this side.','Türme vom Ende des 13. Jahrhunderts, gebaut aus Steinen mit rauer Vorderseite. Sie ersetzten oder erhöhten auf dieser Seite ältere Türme.']),()=>{
    const S=(a,b,c)=>[[a,-60,-15,30,70],[b,-40,10,55],...c?[[c,-60,0,60]]:[]]
    for(const [x,z,r,b,back,foot,eave,tip,sl] of [[141.3,14.7,3.6,100,3.6,2,22,27.5,S(16,10)],[130.1,44.9,3.4,105,3.6,4,21.4,27.5,S(16,10.5)],[122.3,69.8,3.6,105,3.8,5.6,23.4,30,S(17,11)],[110.8,113,5.3,125,5,7.8,25.6,35,S(20,15,11)],[83.7,152.6,2.9,140,3.2,7.6,23.6,31,S(18,12)],[59.6,166.8,3.1,155,3.4,6,23.2,30.5,S(17,11)],[35.8,176.9,4.7,165,4.6,5,24.6,32,S(19,13,8)],[-11.1,186.3,5.4,175,5,2.8,21.6,30.5,S(16,10,6)]])tower(x,z,r,b,foot,eave,tip,{back,roof:MOSS,slits:sl,ink:'#d3c4a1',low:GOLD})
  })
  k.using({ink:GOLD},()=>{for(const [x,z,r,b,eave,tip,roof,kind,foot] of [[-11.1,186.3,5.4,320,21.6,27.4,MOSS,SLATE,7],[110.8,113,5.3,250,25.6,31.6,MOSS,SLATE,14],[-139,203.1,5.9,30,18,24.6,RED,TILES,-1],[-141.4,158.1,5.1,50,14.5,19,RED,TILES,3]]){const [q,w]=go(x,z,b,r-.2);k.solid(round(q,w,1.6,14),foot,eave);tent(round(q,w,1.6,14),eave,[q,w],[q,w],tip,{ink:roof,kind,over:.25})}})
  k.using(story(['Saint-Nazaire Tower','Turm Saint-Nazaire'],['A square tower with four turrets that hides a gate to the basilica. The low gate in the outer wall beside it could quickly be walled up in a siege.','Ein viereckiger Turm mit vier Ecktürmchen, in dem sich ein Tor zur Basilika verbirgt. Die niedrige Pforte in der äußeren Mauer daneben ließ sich bei einer Belagerung schnell zumauern.']),()=>{
    const R=pos([[-43.6,186.4],[-33.6,184.2],[-31.6,194.2],[-41.4,196.4]]),fs=outer(R),n=fs.findIndex(f=>f.n[1]<-.7),s=fs.findIndex(f=>f.n[1]>.7),e=fs.findIndex(f=>f.n[0]>.7)
    k.using({ink:GOLD},()=>k.solid(R,-1,27,{openings:[[fs[n].at(3),7,'point',2.2,3.6,1.6,'dark'],[fs[n].at(4.4),14.5,'point',2.4,4.6,.8,'stone'],[fs[n].at(5),22,'slit',.13,1.6,.4],[fs[e].at(4),1.2,'point',1.5,2.9,1,'dark'],...[3,7].flatMap(u=>[11,17,22].map(y=>[fs[s].at(u),y,'slit',.14,1.7,.4]))],top:['#a9a08a',PAVING]}));crenel(R,27,{breast:.6})
    for(const [x,z] of R){k.using({ink:GOLD},()=>{k.cone(x,z,1.15,1.15,8,28.9,12);k.cone(x,z,.4,1.15,6.6,8,12)});k.parapet(round(x,z,1.15,12),28.7,{thick:.3,breast:.3,high:.75,merlon:.9,gap:.5,loops:false})}
    k.solid(pos(grow(R,-2.6)),26.9,30.4);k.box({x:-37.6,z:190.3,ux:1,uz:0,turn:90},3.4,2.6,30.3,32.4)
  })
  k.using(story(['Southern Mill Tower','Turm der Südlichen Mühle'],['Its upper floor, set back behind the merlons, once held the works of a windmill.','Sein oberstes Geschoss hinter den Zinnen trug einst das Werk einer Windmühle.']),()=>{
    tower(-90,206.5,5,195,-2,14.5,0,{back:3.4,flat:true,windows:false,slits:[[8,-50,0,50],[2,-30,30]],low:GOLD});tower(-89.6,205.4,3.2,195,14.8,18.6,24.2,{roof:RED,kind:TILES,windows:[.6,.8],batter:0,low:STONE,row:16.9})
  })
  k.using(story(['Mipadre and Cahuzac Towers','Türme Mipadre und Cahuzac'],['Towers at the south-western corner, high above the slope to the river. Their tile roofs differ from the slate of the other towers; the restorers changed their mind about the right covering.','Türme an der Südwestecke, hoch über dem Hang zum Fluss. Ihre Ziegeldächer unterscheiden sich vom Schiefer der anderen Türme.']),()=>{
    tower(-139,203.1,5.9,225,-4,18,28,{roof:RED,kind:TILES,back:1.4,ridge:0,slits:[[11,-70,-25,20,65],[5,-50,0,50]],low:GOLD});tower(-141.4,158.1,5.1,290,-6,14.5,21,{roof:RED,kind:TILES,back:2.6,ridge:0,slits:[[7,-60,-15,30],[1,-40,20]],low:GOLD})
  })
  k.using(story(['Bishop’s Tower','Bischofsturm'],['A square tower astride both walls. It could cut the strip between them in two. The king let the bishop use its two vaulted halls, but kept the walk on top for the guards.','Ein viereckiger Turm, der quer über beiden Mauern steht. Er konnte den Streifen zwischen ihnen in zwei Teile trennen. Der König überließ dem Bischof die beiden gewölbten Säle, behielt aber den Wehrgang oben den Wachen vor.']),()=>{
    const T=turned(-121.9,100.1,30),R=pos(T.box(-4.2,-5.6,4.2,5.6)),fs=outer(R)
    k.using({ink:GOLD},()=>k.solid(R,-15,14.4,{openings:fs.flatMap(f=>{const c=f.long/2,ends=Math.abs(f.n[0]*.5-f.n[1]*.866)>.5;return [[f.at(c-1.8),9,'slit',.14,1.7,.4],[f.at(c+1.8),9,'slit',.14,1.7,.4],[f.at(c),3.4,'slit',.14,1.7,.4],...ends?[[f.at(c),-6,'point',3,5,2.4,'dark']]:[]]}),top:['#a9a08a',PAVING]}));crenel(R,14.4,{breast:.8});tent(pos(grow(R,-1.7)),16.2,[-121.9,100.1],[-121.9,100.1],22.4,{ink:RED,kind:TILES,over:.2,squeeze:.8});k.solid(pos(grow(R,-1.8)),14.3,16.2)
    for(const [x,z] of R){k.using({ink:GOLD},()=>{k.cone(x,z,1.05,1.05,9.6,16.2,12);k.cone(x,z,.3,1.05,8,9.6,12)});k.parapet(round(x,z,1.05,12),16,{thick:.28,breast:.3,high:.6,merlon:.8,gap:.5,loops:false})}
  })
  k.using(story(['Western towers','Westliche Türme'],['Towers above the river Aude. In the Inquisition Tower the restorer Viollet-le-Duc found a dungeon with a pillar in the middle, hung with chains.','Türme über der Aude. Im Inquisitionsturm fand der Restaurator Viollet-le-Duc ein Verlies mit einem Pfeiler in der Mitte, an dem Ketten hingen.']),()=>{
    tower(-98,65.6,5.2,310,-5,11,20.5,{back:2,ridge:.6,slits:[[5,-60,-10,40],[0,-40,20]]});tower(-93.6,71.2,2.1,40,0,9.6,14,{windows:false,batter:0});tower(-84.9,48.8,3.3,310,-5,9.5,13.8,{back:3,ridge:.8,windows:[1,1.3],slits:[[3,-40,30]]});tower(-51.5,-9.6,3.8,265,-1,15.2,23,{slits:[[9,-60,-10,40],[4,-30,30]]})
  })
  k.using(story(['Roman towers','Römische Türme'],['The oldest towers of the town, on the line of the Roman wall: round outside and flat inside, solid at the foot. Layers of brick run through their small stones.','Die ältesten Türme der Stadt auf der Linie der römischen Mauer: außen rund, innen flach, unten massiv gemauert. Durch ihre kleinen Steine ziehen sich Lagen aus Ziegeln.']),()=>{
    for(const [x,z,r,b,foot,eave,top] of [[2.1,-161.5,2.9,325,2.5,19.6,21.2],[64.7,-196.9,3.7,345,-1.5,13.8,15.4],[90.3,-189,3.8,20,-3,13.7,15.3],[117.5,-180.7,3.7,20,-3.5,12,13.4],[130.1,-163.7,3.7,45,-3.5,13.8,15.4]]){
      const back=2.6,q=go(x,z,b+180,back*.5);tower(x,z,r,b,foot,eave,top,{back,ink:'#c9b893',windows:[1,1.5],row:eave-2,slits:[],...tiles,low:'#b5a78a',ridge:1.4});k.using({ink:OLD,kind:ASHLAR},()=>k.solid(rot(...q,b,r*2+.5,r+back+1.3),foot-2,foot+3));loose('#b9785a',PLAIN,()=>{const R=plan(x,z,r,b,back);for(const y of [foot+5,foot+7.4,foot+9.8])if(y<eave-3)k.band(R,0,k.lengthOf(R),-.05,.025,y,y+.22)})
    }
    const [x,z]=[140.8,-140.8];k.using({ink:'#c9b893'},()=>k.solid(rot(x,z,45,7,7),-4,18.3,{openings:[[x+4,12,'slit',.14,1.5,.4]].map(()=>[45,12,'round',1,2,.5]),top:['#a9a08a',PAVING]}));crenel(rot(x,z,45,7,7),18.3,{breast:.7})
  })
}
/** A box w wide across the bearing b and l long along it. */
function rot(x,z,b,w,l){const T=turned(x,z,b);return pos(T.box(-l/2,-w/2,l/2,w/2))}

function narbonne(k,m,o,{rampart,dark,tent,plan,crenel,gate,gothic,tower}){
  const {loose,block}=m
  k.using(story(['Narbonne Gate','Narbonner Tor'],['The main gate, built at the end of the 13th century: two towers with a beak that point at the attacker, and between them a passage with grates and doors. On the town side its hall has large Gothic windows.','Das Haupttor vom Ende des 13. Jahrhunderts: zwei Türme mit einem Schnabel, der dem Angreifer entgegenragt, dazwischen eine Durchfahrt mit Gittern und Toren. Zur Stadt hin hat sein Saal große gotische Fenster.']),()=>{
    const R=pos([[161.8,-59],[155.4,-43.6],[149.5,-28.9],[155.9,-26.6],[159.3,-26.1],[162.6,-26.7],[165.6,-28.4],[167.7,-30.2],[166.4,-35.4],[163.3,-38.8],[164.9,-42.7],[169.1,-43.5],[171.4,-44.8],[173.4,-46.8],[172.3,-52.3],[170.9,-54.5],[168.6,-56.2]]),fs=outer(R),open=[]
    fs.forEach(f=>{const c=f.long/2;if(f.n[0]<-.7)return
      if(f.long<4.6&&f.n[0]>.85&&Math.abs(f.at(0)[1]+40)<3){open.push([f.at(c),0,'point',2.7,5.4,2,'dark'],[f.at(c),9.4,'point',.9,2,.6,'dark']);return}
      if(f.long>1.6)open.push([f.at(c),22.6,'rect',.75,1.35,.6,'door'],[f.at(c),7,'slit',.14,1.7,.4],[f.at(c),14,'slit',.14,1.7,.4]);if(f.long>3)for(const u of [c-1.3,c+1.3])open.push([f.at(u),22.2,'slit',.13,1.7,.4]);if(f.long>4.5)open.push([f.at(c-1.6),17.6,'point',.7,1.6,.5,'dark'])})
    // The side to the town, 33 m long
    const w=fs.map((f,i)=>[f,i]).filter(([f])=>f.n[0]<-.7).map(([f])=>f),A=face([149.5,-28.9],[161.8,-59]),wins=[]
    void w
    for(const u of [4.6,10.4,22.2,28])wins.push(...gothic(A,u,15.2,2.5,5.2,{n:2}));wins.push([A.at(16.3),16.2,'point',1.6,3.2,.5,'pane'],[A.at(16.3),1,'point',4.6,7,3,'dark'],[A.at(6),1.4,'point',1.2,2.4,.6,'door'],[A.at(27),1.4,'point',1.2,2.4,.6,'door']);for(const u of [3,8,13,19.6,25,30])wins.push([A.at(u),9.6,'slit',.14,1.6,.4])
    for(const u of [2.5,7.5,12.5,20,25,30.4])wins.push([A.at(u),23,'rect',.7,1.1,.5,'dark'])
    const Q=R.filter(([x,z])=>!(x===155.4&&z===-43.6));k.using({ink:GOLD},()=>k.solid(Q,-1,26.5,{openings:[...open,...wins]}));k.using({ink:OLD,kind:RUBBLE},()=>k.solid(Q,-9,-.95,{out:.4}))
    loose('#332c25',DARK,()=>fs.forEach(f=>{if(f.n[0]>-.7)for(let u=.5;u<f.long;u+=1)k.quad(at(f.at(u,.03),21.3),at(f.at(u+.22,.03),21.3),at(f.at(u+.22,.03),21.55),at(f.at(u,.03),21.55))}));loose(TRIM,PLAIN,()=>k.band(Q,0,k.lengthOf(Q),-.05,.2,26.2,26.5))
    const red={ink:RED,kind:TILES,over:.55,knee:.14,squeeze:.8};tent(pos([[161.8,-59],[154.9,-42],[164.4,-40.2],[164.9,-42.7],[169.1,-43.5],[171.4,-44.8],[173.4,-46.8],[172.3,-52.3],[170.9,-54.5],[168.6,-56.2]]),26.5,[165.2,-49.6],[165.2,-49.6],38,red);tent(pos([[155.9,-44.6],[149.5,-28.9],[155.9,-26.6],[159.3,-26.1],[162.6,-26.7],[165.6,-28.4],[167.7,-30.2],[166.4,-35.4],[163.3,-39.6]]),26.5,[159,-33.8],[159,-33.8],37.6,red)
    // Its tall chimney, the figure of Our Lady over the gate and the platform between the towers
    k.using({ink:STONE},()=>{k.box({x:157.2,z:-29.8,ux:1,uz:0,turn:90},1.2,1.5,28,33);k.cone(157.2,-29.8,.42,.36,33,36.6,10);k.cone(157.2,-29.8,.55,.55,33,33.3,10)});const g=face([163.3,-38.8],[164.9,-42.7]);loose(TRIM,PLAIN,()=>{m.arch(g,2.1,6.6,8.8,.75,.16,.14);block(g,1.4,2.8,6.2,6.5,.3)});m.figure(...((q)=>[q[0],6.5,q[1]])(g.at(2.1,.25)),1.7,{ink:TRIM,turn:112})
  })
  k.using(story(['Drawbridge and barbican','Zugbrücke und Vorwerk'],['A bridge over the dry ditch leads through a small outer gate with two arches on each side. It meets the main gate at an angle, so that nobody could run straight at it.','Eine Brücke über den trockenen Graben führt durch ein kleines Vortor mit zwei Bögen auf jeder Seite. Es trifft schräg auf das Haupttor, damit niemand geradewegs darauf zustürmen konnte.']),()=>{
    // The diagonal gatehouse over the ditch: from the barbican to the south-east
    const T=turned(184.8,-20.3,132),B=T.box(-8.2,-3.4,8.2,3.4),y=.2
    for(const s of [-1,1]){const f=s<0?T.F(8.2,-3.4,-8.2,-3.4):T.F(-8.2,3.4,8.2,3.4),holes=[[4.4,y,3,4],[9.2,y,3,4]].map(([u,...q])=>[s<0?16.4-u:u,...q,'point']);gate(f,0,16.4,-1.2,5.2,.9,holes)
      gate(f,0,16.4,-8,-1.15,.9,holes.map(([u])=>[u,-7.4,3,5.2]));for(let i=0;i<7;i++){const u=i*2.45;k.solid(pos([f.at(u,0),f.at(u+1.7,0),f.at(u+1.7,-.45),f.at(u,-.45)]),5.15,6.8);if(i%2)dark(f,u+.85,5.2,.11,1.3)}for(let u=.6;u<16;u+=1.6)dark(f,u,4.5,.2,.2);loose(TRIM,PLAIN,()=>block(f,0,16.4,-1.3,-1,.12))}
    for(const u of [-8.2,8.2]){const f=u<0?T.F(-8.2,-3.4,-8.2,3.4):T.F(8.2,3.4,8.2,-3.4);gate(f,0,6.8,y-1,5.2,.9,[[3.4,y,3.2,4,'point']]);for(let i=0;i<3;i++)k.solid(pos([f.at(i*2.5+.05,0),f.at(i*2.5+1.75,0),f.at(i*2.5+1.75,-.45),f.at(i*2.5+.05,-.45)]),5.15,6.8)}
    loose('#8a7a62',WOOD,()=>k.solid(pos(B),y-.35,y));k.using({ink:'#a9a08a',kind:PAVING},()=>k.solid(pos(T.box(-8.2,-3.2,-3.6,3.2)),-8,y-.02));k.using({ink:OLD,kind:RUBBLE},()=>k.solid(pos(T.box(4.6,-3.2,8.2,3.2)),-8,y-.02))
    // The way on to the road outside, between low walls
    for(let i=0;i<6;i++){const a=8.2+i*3,b=a+3,h=e=>y-(e-8.2)*.105;k.using({ink:'#b5ab96',kind:PAVING},()=>o.up(at(T.P(a,-3.3),h(a)),at(T.P(b,-3.3),h(b)),at(T.P(b,3.3),h(b)),at(T.P(a,3.3),h(a))));k.using({ink:OLD,kind:RUBBLE},()=>{for(const v of [-3.5,3.5])for(const w of [-.25,.25]){const q=[at(T.P(a,v+w),-8),at(T.P(b,v+w),-8),at(T.P(b,v+w),h(b)+.95),at(T.P(a,v+w),h(a)+.95)];w<0?k.quad(...q.reverse()):k.quad(...q)}for(const v of [-3.5,3.5])o.up(at(T.P(a,v-.25),h(a)+.95),at(T.P(b,v-.25),h(b)+.95),at(T.P(b,v+.25),h(b)+.95),at(T.P(a,v+.25),h(a)+.95))})}
    // The round barbican before the gate
    const path=[[182,-46.6],[186.5,-43.6],[189.4,-39.4],[190.2,-34.6],[188.4,-30.2],[184.6,-27.6]];rampart([...path].map(([x,z])=>[x,z,5.2,3.2,-7.4,-.4]),{thick:1.2,ink:OLD,merlon:1.7,holes:1.7});rampart([[178.6,-26.4,5.2,3.2,-5,-.4],[172.6,-27.4,5,3,-4,-.4],[168,-29.2,5,3,-4,-.4]],{thick:1.1,ink:OLD,merlon:1.7})
    k.using({ink:'#b5ab96',kind:PAVING},()=>k.solid(pos([[167.6,-30],[174,-28.4],[184,-27.6],[188,-31],[189,-36],[186,-43],[181,-46],[173.6,-46.6],[165,-42.4],[163.4,-39]]),-8,-.1))
  })
  k.using(story(['Trésau Tower','Trésau-Turm'],['The largest tower of the inner wall stands beside the Narbonne Gate. Built at the same time as the gate, it has four floors, two of them vaulted. Two slim watch turrets flank its high gable to the town.','Der größte Turm der inneren Mauer steht neben dem Narbonner Tor. Er entstand zur gleichen Zeit wie das Tor und hat vier Geschosse, zwei davon gewölbt. Zwei schlanke Wachtürmchen fassen seinen hohen Giebel zur Stadt ein.']),()=>{
    const ring=pos([[168.5,-95.7],[172,-81],[180.9,-82.6],[184.2,-83.8],[186.5,-86],[187.8,-89],[187.8,-92.4],[187.2,-94.1],[184.7,-97.2],[180.6,-98.9]]),fs=outer(ring),f=face([172,-81],[168.5,-95.7]),L=f.long,open=[]
    fs.forEach(g=>{if(g.n[0]<-.7)return;const n=Math.max(1,Math.round(g.long/3.4));for(let i=0;i<n;i++){const u=g.long*(i+.5)/n;open.push([g.at(u),17,'point',.8,1.7,.5,'dark']);open.push([g.at(u),5,'slit',.14,1.7,.4],[g.at(u),11,'slit',.14,1.7,.4])}})
    for(const u of [4.4,L-4.4])open.push(...gothic(f,u,13.4,2.2,4.8,{n:2}));open.push([f.at(L/2),6.4,'point',1.4,2.6,.6,'door'],[f.at(3.5),8.4,'point',.8,1.7,.5,'pane'],[f.at(L-3.5),8.4,'point',.8,1.7,.5,'pane'])
    k.using({ink:GOLD},()=>k.solid(ring,0,21.8,{openings:open,top:['#a9a08a',PAVING]}));k.using({ink:OLD,kind:RUBBLE},()=>k.solid(ring,-6,.05,{out:.5}));loose(TRIM,PLAIN,()=>k.band(ring,0,k.lengthOf(ring),-.05,.3,21.3,21.8))
    const front=[];let s=0;ring.forEach((p,i)=>{const q=ring[(i+1)%ring.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if((p[0]+q[0])/2<172.5)front.push([s,s+l]);s+=l});crenel(ring,21.8,{gaps:front,breast:.8})
    // The flat front with its gable, the roof behind it and two turrets
    const c=L/2;k.using({ink:GOLD},()=>k.plate(f.frame(c,-.5),[[-c,21.7],[c,21.7],[c,24.6],[c-2.4,24.6],[0,33.4],[-c+2.4,24.6],[-c,24.6]],[[[-.55,24],[.55,24],[.55,26],[0,26.7],[-.55,26]]],1));loose(TRIM,PLAIN,()=>{for(const s_ of [-1,1])k.beam(at(f.at(c+s_*(c-2.4),-.5),24.7),at(f.at(c,-.5),33.5),1.2,.25)})
    const r=grow(ring,-1.5),b0=f.at(2.4,-1),b1=f.at(L-2.4,-1),e0=[184.6,-87],e1=[184.2,-94.6],r0=f.at(c,-1),r1=[181.8,-90.4];void r;k.using({ink:'#a4654f',kind:TILES},()=>{o.up(at(b0,22.6),at(e0,22.6),at(r1,33),at(r0,33));o.up(at(b1,22.6),at(e1,22.6),at(r1,33),at(r0,33));o.up(at(e0,22.6),at([186.2,-90.8],22.6),at(r1,33));o.up(at([186.2,-90.8],22.6),at(e1,22.6),at(r1,33))});k.solid(pos([b0,e0,[186.2,-90.8],e1,b1]),21.7,22.7)
    for(const [u,y] of [[.9,33],[L-.9,30.4]]){const [x,z]=f.at(u,-.9);k.using({ink:GOLD},()=>{const q=pos([f.at(u-1.1,.12),f.at(u+1.1,.12),f.at(u+1.1,-2.2),f.at(u-1.1,-2.2)]);k.solid(q,13,y,{openings:[[f.at(u,.12),y-3,'slit',.2,1.5,.3],[f.at(u,.12),y-9,'slit',.2,1.5,.3]]});k.parapet(q,y-.05,{thick:.35,breast:.3,high:.75,merlon:.8,gap:.55,loops:false})})}
  })
}

function aude(k,m,o,{rampart,dark,gate,hall}){
  const {loose,block}=m
  k.using(story(['Aude Gate','Audetor'],['The western gate, reached by a ramp from the river. The way climbs between high walls and turns twice before it comes to a plain round arch below the castle.','Das westliche Tor, zu dem vom Fluss eine Rampe heraufführt. Der Weg steigt zwischen hohen Mauern an und biegt zweimal ab, bis er unter dem Schloss vor einem schlichten Rundbogen steht.']),()=>{
    const f=face([-53,-5],[-55.4,6.9]),g=face([-55.4,6.9],[-60.3,16.7]),u=f.long-3.2
    loose(TRIM,PLAIN,()=>{m.arch(f,u,-.4,2.4,1.55,.5,.2);block(f,u-2.6,u+2.6,5.2,5.5,.2)});loose('#2f2923',DARK,()=>k.polygon([[-1.5,-.4],[1.5,-.4],...Array.from({length:9},(_,i)=>[Math.cos(i*Math.PI/8)*1.5,2.4+Math.sin(i*Math.PI/8)*1.5])].map(([a,b])=>at(f.at(u+a,.05),b))))
    // Tall blind arches on the wall beside it, and a deep buttress
    for(const [h,list,y0,y1] of [[g,[2.8,8],-4.5,3.6],[face([-61.6,17.3],[-70.9,29.1]),[3.4,8.4,12.6],-6,1.2]])for(const c of list){loose(GOLD,ASHLAR,()=>m.arch(h,c,y0,y1,1.7,.5,.45));loose('#9d917a',RUBBLE,()=>k.polygon([[-1.7,y0],[1.7,y0],...Array.from({length:9},(_,i)=>[Math.cos(i*Math.PI/8)*1.7,y1+Math.sin(i*Math.PI/8)*1.7])].map(([a,b])=>at(h.at(c+a,.06),b))))}
    m.buttress(face([-55.4,6.9],[-60.3,16.7]),10.4,1.6,-6,8,{out:1.2,low:1.8,cap:1})
    rampart([[-60.6,12.4,1,.2,-5,-5],[-61.6,3,1,.2,-4.4,-4.4]],{thick:.8,merlon:1.5,holes:0})
    // The wall across the strip that shuts the way to the south
    const h=face([-75.5,36.2],[-84.4,29.8]);gate(h,0,h.long,-10,4.4,1.2,[[4.6,-5.6,2,3.2]]);m.buttress(h,8.6,1.4,-10,1,{out:.9,low:1.6,cap:1.2});for(let i=0;i<4;i++)k.solid(pos([h.at(i*2.7+.3),h.at(i*2.7+2.1),h.at(i*2.7+2.1,-1.2),h.at(i*2.7+.3,-1.2)]),4.35,5.3)
  })
  k.using(story(['Way down to the river','Weg hinab zum Fluss'],['Two walls led down the slope to a round outwork near the river. That outwork, built under Louis IX, is gone.','Zwei Mauern führten den Hang hinab zu einem runden Vorwerk am Fluss. Dieses Vorwerk, unter Ludwig IX. gebaut, ist verschwunden.']),()=>{
    const wall=list=>rampart(list,{thick:1.2,ink:OLD,merlon:1.6,holes:0});wall([[-104,-114,-24.6,-26.4,-30,-29],[-95,-128,-18.4,-20.2,-25,-24],[-70,-121,-9,-10.8,-17,-16],[-55,-118,-4,-5.8,-11,-10]]);wall([[-60,-112,-3.4,-5.2,-11,-10],[-75,-112.5,-9.4,-11.2,-17,-16],[-90,-115.5,-16.4,-18.2,-23,-22],[-101,-108,-23,-24.8,-29,-28]].reverse().map(q=>q))
    wall([[-64.5,-76,-1,-2.8,-11,-9],[-63,-88,-2.4,-4.2,-12,-10],[-62,-110,-4.6,-6.4,-12.6,-11]])
  })
}

function castleOf(k,m,o,t){
  const {loose,block}=m,{rampart,dark,tent,plan,tower,hall,gate,crenel}=t,wide=[1.15,1.9],win=(f,u,y,w,h,own={})=>o.cross(f,u,y,w,h,{n:2,cross:h>1.5?[.6]:[],panes:3,rim:.14,...own})
  const TOWER={ink:GOLD,low:OLD,windows:wide,hood:.55}
  k.using(story(['Gate of the castle','Tor des Schlosses'],['The viscounts of the Trencavel family built their palace here in the 12th century. When the king took over the town, it became a fortress against the town itself: two round towers guard its only gate on this side.','Die Vizegrafen aus dem Haus Trencavel bauten hier im 12. Jahrhundert ihren Palast. Als der König die Stadt übernahm, wurde er zur Festung gegen die Stadt selbst: Zwei Rundtürme bewachen das einzige Tor auf dieser Seite.']),()=>{
    tower(-6.6,-63.7,4.1,90,4.3,25,31.6,{...TOWER,row:22.7,slits:[[17,-60,10],[11.5,-40,30],[8,-10]]});tower(-8.6,-54.6,4.1,95,4.3,25,31.6,{...TOWER,row:22.7,slits:[[17,-30,50],[11.5,-20,60],[8,0]]})
    const f=face([-6.6,-57.9],[-5.6,-60.7]),R=pos([[-7.2,-54.6],[-4.8,-59.4],[-5.6,-63.7],[-12.4,-65],[-14,-55]]);k.using({ink:GOLD},()=>k.solid(R,4,24.6));tent(R,24.8,[-8.6,-57.6],[-8,-61],29.4,{over:.2})
    const g=face([-6.3,-56],[-4.6,-61.2]),c=g.long/2;loose('#2f2923',DARK,()=>{k.polygon([[-1.35,9],[1.35,9],...Array.from({length:9},(_,i)=>[Math.cos(i*Math.PI/8)*1.35,12.2+Math.sin(i*Math.PI/8)*1.35])].map(([a,b])=>at(g.at(c+a,.35),b)))});loose(TRIM,PLAIN,()=>m.arch(g,c,9,12.2,1.35,.4,.5));loose(GOLD,ASHLAR,()=>block(g,c-2.6,c+2.6,14.2,24.4,.3));void f
    for(const y of [17,20.5])dark(g.part(0,g.long,.3),c,y,.6,.9)
  })
  k.using(story(['Bridge to the castle','Brücke zum Schloss'],['The stone bridge over the dry moat ends at the double tower of the gate.','Die Steinbrücke über den trockenen Graben endet am Doppelturm des Tores.']),()=>{
    const f=face([-4.4,-58.5],[19.8,-53.2]),L=f.long,c=L/2,H=[[3.2,1.5,.9],[6.4,1.5,.9],[11.6,2.6,2.6],[18.2,2.6,2.6]].map(([u,r,h])=>[[u-r-c,4],...Array.from({length:11},(_,i)=>[u-c-Math.cos(i*Math.PI/10)*r,4.6+h*.2+Math.sin(i*Math.PI/10)*h]),[u+r-c,4]].reverse())
    k.using({ink:OLD,kind:RUBBLE},()=>k.plate(f.frame(c),[[-c,1.5],[c,1.5],[c,9],[-c,9]],H,4.2));loose('#b5ab96',PAVING,()=>o.up(at(f.at(0,2),9.03),at(f.at(L,2),9.03),at(f.at(L,-2),9.03),at(f.at(0,-2),9.03)));k.using({ink:OLD,kind:RUBBLE},()=>{for(const s of [1.9,-1.9])k.beam(at(f.at(0,s),9.4),at(f.at(L,s),9.4),.4,.9)})
  })
  k.using(story(['Hoardings','Hurden'],['Wooden galleries stand out from the walls. Through gaps in their floor the defenders could drop stones on people at the foot of the wall. These were rebuilt in modern times on the old holes for the beams.','Hölzerne Wehrgänge ragen vor die Mauern. Durch Spalten im Boden konnten die Verteidiger Steine auf Angreifer am Mauerfuß werfen. Diese hier wurden in neuerer Zeit an den alten Balkenlöchern nachgebaut.']),()=>{
    const [x,z,r]=[.6,-87.8,4.2],R=plan(x,z,r,100,6.4);k.using({ink:GOLD},()=>k.solid(R,7,24,{openings:[[60,11,'slit',.14,1.6,.4],[120,14,'slit',.14,1.6,.4],[90,17.4,'rect',.5,.7,.4,'dark'],[140,18,'rect',.5,.7,.4,'dark']]}));k.using({ink:OLD,kind:RUBBLE},()=>k.solid(R,2,7,{out:.4}))
    const out=plan(x,z,r+1.55,100,2.4,16),l=k.lengthOf(out);k.using({ink:TIMBERS,kind:WOOD},()=>{k.solid(out,21.2,21.5);k.solid(out,21.4,23.1,{holes:[grow(out,-.12)]});k.solid(out,23.9,24.2,{holes:[grow(out,-.2)]});for(let i=0;i<20;i++){const a=100-110+i*11.6,[p,q]=go(x,z,a,r+1.5);k.box({x:p,z:q,ux:1,uz:0,turn:90},.16,.16,21,24);const [e,g]=go(x,z,a,r);k.beam([e,20,g],[p,21.2,q],.16)}});loose('#332c25',DARK,()=>k.solid(plan(x,z,r+.9,100,2),23,24));void l
    tent(out,24.1,[x,z],[x-.6,z],31.2,{over:.35})
    // Along the curtain walls to both sides
    for(const [a,b,ink,kind] of [[[4.4,-91.6],[7.4,-110.8],'#7b828b',SLATE],[[-3.6,-67.8],[3.2,-84],'#a58d72',TILES]]){
      const f=kind===SLATE?face(a,b):face(a,b),L=f.long,p=(u,s,y)=>at(f.at(u,s),y);rampart([[...b,14.6,14.6,4.6,8.5],[...a,14.6,14.6,4.6,8.5]],{thick:1.6,crown:false,ink:GOLD,low:[GOLD,RUBBLE]});for(let u=2.4;u<L;u+=5)dark(f,u,8,.13,1.5)
      k.using({ink:TIMBERS,kind:WOOD},()=>{k.solid(pos([f.at(-.4,1.4),f.at(L+.4,1.4),f.at(L+.4,-1.6),f.at(-.4,-1.6)]),14.9,15.15);k.solid(pos([f.at(-.4,1.42),f.at(L+.4,1.42),f.at(L+.4,1.3),f.at(-.4,1.3)]),15.1,16.6);k.solid(pos([f.at(-.4,1.42),f.at(L+.4,1.42),f.at(L+.4,1.3),f.at(-.4,1.3)]),17.5,17.8);k.solid(pos([f.at(-.4,-1.5),f.at(L+.4,-1.5),f.at(L+.4,-1.62),f.at(-.4,-1.62)]),15.1,16.2);for(let u=.4;u<L;u+=1.7){k.beam(p(u,1.36,15),p(u,1.36,17.7),.16);k.beam(p(u,-1.56,15),p(u,-1.56,18.9),.16);k.beam(p(u,0,13.9),p(u,1.3,14.9),.15)}})
      loose('#332c25',DARK,()=>k.quad(p(0,-.2,15.2),p(L,-.2,15.2),p(L,-.2,17.7),p(0,-.2,17.7)));k.using({ink,kind},()=>{o.up(p(-.5,1.75,17.6),p(L+.5,1.75,17.6),p(L+.5,-.3,19.6),p(-.5,-.3,19.6));o.up(p(-.5,-2,18.4),p(L+.5,-2,18.4),p(L+.5,-.3,19.6),p(-.5,-.3,19.6));for(const [s,e,y] of [[1.75,-.3,17.6],[-.3,-2,18.4]])k.quad(p(-.5,s,17.55),p(-.5,e,y),p(L+.5,e,y),p(L+.5,s,17.55))})
    }
  })
  k.using(story(['Towers of the castle','Türme des Schlosses'],['Round towers of the early 13th century at the corners and along the walls. Their slate roofs date from the restoration.','Rundtürme des frühen 13. Jahrhunderts an den Ecken und entlang der Mauern. Ihre Schieferdächer stammen von der Restaurierung.']),()=>{
    tower(5.9,-115,4,45,5,26,33,{...TOWER,row:23.6,slits:[[17,-60,0,60],[11,-30,40]]});tower(-13.8,-34,4.2,135,5,25.5,33,{...TOWER,row:23.1,slits:[[17,-60,0,60],[11,-30,40]]})
    tower(-16.3,-119,3.9,10,2,21,26.6,{...TOWER,row:18.6,back:3,slits:[[12,-40,30]]});tower(-39,-117.6,4,320,2,21,28,{...TOWER,row:18.6,slits:[[13,-60,0,60],[8,-30,40]]});tower(-43.5,-97.6,3.4,275,0,21.5,29,{...TOWER,row:19.2,slits:[[14,-40,30],[9,0]]})
    rampart([[-33.9,-122,17.3,15,2.6,8.5],[-20.4,-120.6,17.3,15,2.6,8.5]],{thick:1.4,ink:GOLD});rampart([[-12.3,-119.8,17.3,15,3,8.5],[2.1,-118,17.3,15,4,8.5]],{thick:1.4,ink:GOLD});rampart([[-10.4,-50.4,15.4,13.3,4.6,6],[-12,-38.4,15.4,13.3,4.6,6]],{thick:1.6,ink:GOLD,slits:4})
    // Round tower at the south-west and the wall along the south court
    rampart([[-18,-34.4,12,10,5.4,5.4],[-19.4,-41,12,10,5.4,5.4]].reverse(),{thick:.8,holes:0})
  })
  k.using(story(['West wing','Westflügel'],['A long building with a low roof leans against the outer wall. The great arch beside it frames the way out to the river side.','Ein langer Bau mit flachem Dach lehnt an der Außenmauer. Der große Bogen daneben rahmt den Ausgang zur Flussseite.']),()=>{
    const f=face([-41,-113],[-47.4,-79]),L=f.long,p=(u,s,y)=>at(f.at(u,s),y);rampart([[-47.4,-79,20.6,18.6,1.6,9],[-41,-113,20.6,18.6,1.6,9]],{thick:.9,ink:GOLD});const B=pos([f.at(.4,-.85),f.at(L-.4,-.85),f.at(L-.4,-10),f.at(.4,-10)]),E=face(f.at(L,-10),f.at(0,-10)),open=[]
    for(let i=0;i<7;i++){open.push([E.at(3+i*4.6),13.6,'rect',.8,1.3,.4,'pane']);if(i%2)open.push([E.at(3+i*4.6),8.6,'rect',1.2,2.3,.4,'door']);else open.push(...win(E,3+i*4.6,9.4,1,1.7))}
    hall(B,7,16.7,null,null,0,{wins:open,wall:RUBBLE,ink:GOLD});k.using({ink:ROMAN,kind:TILES},()=>{o.up(p(0,-.9,19),p(L,-.9,19),p(L,-10.4,16.6),p(0,-10.4,16.6));k.quad(p(0,-.9,18.7),p(L,-.9,18.7),p(L,-10.4,16.3),p(0,-10.4,16.3));k.quad(p(0,-10.4,16.3),p(L,-10.4,16.3),p(L,-10.4,16.6),p(0,-10.4,16.6))});k.using({ink:GOLD},()=>[[.4,0],[L-.4,1]].forEach(([u])=>{o.up;k.polygon([p(u,-.9,16.6),p(u,-10,16.6),p(u,-.9,18.8)]);k.polygon([p(u,-.9,18.8),p(u,-10,16.6),p(u,-.9,16.6)])}))
    // The big arch with a red door and a window
    const c=L-7.4;loose('#a3967d',RUBBLE,()=>k.polygon([[-4.4,2],[4.4,2],...Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/12)*4.4,9+Math.sin(i*Math.PI/12)*3.4])].map(([a,b])=>p(c+a,.03,b))));loose(TRIM,PLAIN,()=>{for(let i=0;i<12;i++){const e=j=>p(c+Math.cos(j*Math.PI/12)*4.6,.1,9+Math.sin(j*Math.PI/12)*3.6);k.beam(e(i),e(i+1),.5,.3)}});loose('#8a4038',WOOD,()=>k.polygon([[-3,2.2],[-1.2,2.2],[-1.2,4.4],[-2.1,5.2],[-3,4.4]].map(([a,b])=>p(c+a,.06,b))));loose('#8a4038',WOOD,()=>k.polygon([[-.8,14],[.8,14],[.8,15.6],[0,16.2],[-.8,15.6]].map(([a,b])=>p(c+a,.05,b))))
    // The spur with a watch turret, and the walled shaft before it
    k.using({ink:GOLD},()=>{const s=(a,b,y0,y1,w=1.1)=>{const h=face(a,b),l=h.long;k.solid(pos([h.at(0,w/2),h.at(l,w/2),h.at(l,-w/2),h.at(0,-w/2)]),y0,y1);for(let u=.2;u<l-.6;u+=2.1)k.solid(pos([h.at(u,w/2),h.at(Math.min(l,u+1.4),w/2),h.at(Math.min(l,u+1.4),w/2-.45),h.at(u,w/2-.45)]),y1-.05,y1+1)}
      s([-52.6,-90.4],[-46,-90.8],-5,15.4,1.5);s([-56.6,-79],[-52.8,-89.8],-7,9);s([-48,-78.4],[-56.6,-79],-7,9)})
    k.using({ink:GOLD},()=>{const [x,z]=[-52.8,-90.3];k.cone(x,z,.9,.9,-5,14.6,12);k.cone(x,z,.9,1.6,14.4,15.8,14);k.solid(round(x,z,1.6,16),15.7,20,{openings:[[250,17,'slit',.25,1.2,.3],[330,17,'slit',.25,1.2,.3]]});k.parapet(round(x,z,1.6,14),19.9,{thick:.3,breast:.35,high:.6,merlon:1,gap:.5,loops:false})})
  })
  k.using(story(['Outwork to the river','Vorwerk zum Fluss'],['A small walled yard covers the way from the castle down to the river.','Ein kleiner ummauerter Hof deckt den Weg vom Schloss hinab zum Fluss.']),()=>{
    rampart([[-57.2,-64.4,4,2.2,-8,-2.6],[-64.8,-64.6,4,2.2,-10.6,-2.6],[-64.4,-75,4,2.2,-11,-2.6],[-56,-75,4,2.2,-8,-2.6]],{thick:1.1,ink:STONE,slits:3})
  })
  k.using(story(['Keep','Wohnturm'],['The oldest wing stands above the river side: a square tower with a pyramid of slate and a hall with a stepped gable.','Der älteste Flügel steht über der Flussseite: ein viereckiger Turm mit einer Pyramide aus Schiefer und ein Saalbau mit Treppengiebel.']),()=>{
    const A=pos([[-49.2,-77],[-36.3,-75.2],[-38,-65.6],[-50.3,-67.5]]),fs=outer(A),wf=fs.find(f=>f.n[0]<-.8),nf=fs.find(f=>f.n[1]<-.8),ef=fs.find(f=>f.n[0]>.8),L=wf.long
    const w=[...win(wf,L*.3,21.6,1.1,1.1,{cross:[]}),...win(wf,L*.72,21.6,1.1,1.1,{cross:[]}),...m.lights(wf,L*.46,13,{n:2,w:.6,h:2,gap:.25}),[wf.at(L*.4),8,'rect',.5,.9,.4,'dark'],...win(nf,3.4,21.4,1.1,1.3,{cross:[]}),...win(nf,8.6,21.4,1.1,1.3,{cross:[]}),...win(nf,8,17,1.1,1.8),...win(ef,3,21.2,1.1,1.3,{cross:[]}),...win(ef,6.8,16.5,1.2,2),...win(ef,3,12.4,1.2,2),[ef.at(6.8),8.5,'point',1.4,2.6,.5,'door']]
    k.using({ink:GOLD},()=>k.solid(A,3,24.4,{openings:w}));tent(A,24.4,[-43.6,-71.4],[-43.6,-71.4],35,{over:.4,knee:.1,squeeze:.86});k.using({ink:STONE},()=>k.solid(pos([[-49.2,-75.9],[-47.2,-75.7],[-47.4,-74.5],[-49.4,-74.7]]),23,29.4))
    const B=pos([[-50.3,-67.5],[-38,-65.6],[-39.3,-55.5],[-53.2,-57.5]]),bw=outer(B).find(f=>f.n[0]<-.8),l=bw.long,open=[]
    for(const u of [1.6,3.9,6.2,8.5])open.push([bw.at(u),22.3,'round',.7,1.2,.4,'pane']);for(const u of [3,7.4])open.push(...m.lights(bw,u,18.4,{n:2,w:.62,h:1.5,gap:.22,kind:'rect',over:false}));open.push(...win(bw,3.6,14.4,1.9,2.4,{hood:'flat'}),...m.lights(bw,7.4,14.2,{n:2,w:.8,h:2.2,gap:.25}),...m.lights(bw,7.6,9.6,{n:1,w:1,h:2.2}),[bw.at(3),8.2,'slit',.2,1.2,.4])
    k.using({ink:GOLD},()=>{k.solid(B,-1,24.6,{openings:open});m.steps(bw,24.5,33,{n:8,mid:l*.52,half:l*.52,out:.1,thick:.8,ink:'#9d927c'})});const e=outer(B).find(f=>f.n[0]>.8);hall([bw.at(l,-.6),e.at(0),e.at(e.long),bw.at(0,-.6)],24,24.65,bw.at(l*.52,-.7),e.at(e.long*.5),31.6,{roof:SLATES,kind:SLATE,over:.2,gables:[1,1]})
    // The way along the foot of the wall
    dark(bw,l-1,1,1.1,2)
  })
  k.using(story(['Pinte Tower','Pinte-Turm'],['About 30 metres high, this square watchtower is the tallest tower of the castle. From its top one sees the whole plain of the Aude.','Mit rund 30 Metern ist dieser viereckige Wachturm der höchste Turm des Schlosses. Von oben überblickt man die ganze Ebene der Aude.']),()=>{
    const R=pos([[-55.2,-51],[-48.2,-50.4],[-47.8,-45.8],[-54.8,-46.4]]),open=outer(R).flatMap((f,i)=>{const c=f.long/2;return [...m.lights(f,c,27.6,{n:2,w:.55,h:1.6,gap:.24}),...m.lights(f,c,19.6,{n:2,w:.55,h:1.6,gap:.24}),...i%2?m.lights(f,c,13.4,{n:2,w:.5,h:1.4,gap:.24}):[],[f.at(c),24.4,'slit',.2,.8,.4]]})
    k.using({ink:GOLD},()=>{k.solid(R,-3,32,{openings:open,top:['#a9a08a',PAVING]});crenel(grow(R,.18),32,{breast:.8,high:.95,merlon:1.1,gap:.8})});for(const f of outer(R))m.frieze(f,0,f.long,31.9,{every:.6,drop:.45,out:.18,top:.3})
  })
  k.using(story(['Main house and south wing','Hauptbau und Südflügel'],['The dwelling of the lords, rebuilt many times, later barracks. Today it holds the museum with sculptures from the town.','Das Wohnhaus der Herren, oft umgebaut, später Kaserne. Heute zeigt hier das Museum Bildwerke aus der Stadt.']),()=>{
    const A=pos([[-39.3,-65],[-12.6,-60.6],[-13.3,-49.6],[-40.3,-55.3]]),fs=outer(A),n=fs.find(f=>f.n[1]<-.8),s=fs.find(f=>f.n[1]>.8),open=[]
    for(let i=0;i<6;i++){const u=2.6+i*4.3;open.push(...win(n,u,18.6,1.1,1.6),...win(n,u,13.8,1.3,2.2),...win(s,u,18.6,1.1,1.6),...win(s,u,13.6,1.3,2.2));i%3===1?open.push([n.at(u),8.5,'round',1.5,2.8,.5,'door']):open.push(...win(n,u,9.4,1.2,2));open.push(...win(s,u,8.6,1.2,2))}
    const g=(q,h)=>[(q[0]+h[0])/2,(q[1]+h[1])/2],N=[[-39.3,-65],[-12.6,-60.6],[-13.3,-49.6],[-40.3,-55.3]];hall(N,4,22.4,g(N[3],N[0]),g(N[1],N[2]),26,{wins:open,gables:[1,1],ink:GOLD})
    for(const [ring,r,q,y,top] of [[[[-52.6,-45.6],[-18.8,-40.6],[-19.2,-34.8],[-52.6,-38.4]],[-52.6,-42],[-19,-37.7],19.8,21.6]]){const P=pos(ring),S=outer(P).find(f=>f.n[1]>.8),T=outer(P).find(f=>f.n[1]<-.8),w=[];for(let i=0;i<7;i++){const u=3+i*4.6;w.push(...win(S,u,15.6,1,1.5),...win(S,u,10.6,1.1,1.8),...win(T,u,15.6,1,1.5));w.push(i%3===2?[T.at(u),6,'round',1.6,3,.5,'door']:[T.at(u),9,'rect',1,1.6,.4,'pane'])}hall(ring,1,y,r,q,top,{wins:w,ink:GOLD,gables:[1,1]})}
    // Between Pinte tower and south wing, and the square gate across the strip
    hall(pos([[-53.6,-57.6],[-46.6,-56.6],[-46.6,-44],[-53,-44]]),-1,21,null,null,0,{ink:GOLD});const G=pos([[-59.6,-45],[-53,-44.4],[-53,-38.4],[-59.8,-38.8]]),GF=outer(G);k.using({ink:GOLD},()=>k.solid(G,-6,15.6,{openings:GF.flatMap(f=>Math.abs(f.n[1])>.8?[[f.at(f.long/2),2.6,'round',3.2,5.6,2.6,'dark']]:f.n[0]<-.8?[[f.at(2),11,'round',.8,1.4,.4,'dark'],[f.at(4.2),11,'round',.8,1.4,.4,'dark']]:[])}));o.hip([[-59.6,-45],[-53,-44.4],[-53,-38.4],[-59.8,-38.8]],[-57.6,-41.8],[-54,-41.5],15.6,20,{ink:SLATES,over:.4})
  })
  k.using(story(['Barbican of the castle','Barbakane des Schlosses'],['A half-round wall shields the bridge from the town. Inside runs a wooden gallery under a roof of slate; the gate tower stands in its middle.','Eine halbrunde Mauer schirmt die Brücke zur Stadt hin ab. Innen verläuft ein hölzerner Gang unter einem Schieferdach, in der Mitte steht der Torturm.']),()=>{
    const N=[[22.6,-74.4],[29.6,-73.2],[36,-70],[42,-63.4],[45.6,-55.4],[46.2,-46.6]],S=[[41.6,-38.2],[36.4,-33.4],[29,-30.8],[20.5,-30.6]]
    for(const list of [N,S]){rampart(list.map(([x,z])=>[x,z,14.4,12.6,8,8.6]),{thick:.9,ink:GOLD})
      // The roofed gallery
      const c=[27,-52],inn=(q,d,y)=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1]);return at([q[0]+(c[0]-q[0])/l*d,q[1]+(c[1]-q[1])/l*d],y)};for(let i=0;i<list.length-1;i++){const [a,b]=[list[i],list[i+1]];k.using({ink:SLATES,kind:SLATE},()=>o.up(inn(a,.6,13.9),inn(b,.6,13.9),inn(b,4.4,12.2),inn(a,4.4,12.2)));k.using({ink:TIMBERS,kind:WOOD},()=>{k.quad(inn(a,.6,13.8),inn(b,.6,13.8),inn(b,4.4,12.1),inn(a,4.4,12.1));k.quad(inn(b,4.2,8.6),inn(a,4.2,8.6),inn(a,4.2,12.1),inn(b,4.2,12.1));k.quad(inn(a,4.2,8.6),inn(b,4.2,8.6),inn(b,4.2,12.1),inn(a,4.2,12.1))})}
    }
    const G=[[41,-47.8],[46.2,-46.3],[42.4,-38],[37,-40.6]],P=pos(G),F=outer(P),e=F.filter(f=>f.long>7);k.using({ink:GOLD},()=>k.solid(P,7,17,{openings:e.flatMap(f=>[[f.at(f.long/2),8.6,'point',3,4.2,1.6,'dark'],[f.at(2.2),14,'slit',.14,1.5,.4],[f.at(f.long-2.2),14,'slit',.14,1.5,.4]])}));const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],a=mid(G[0],G[1],.5),b=mid(G[2],G[3],.5);tent(P,17,mid(a,b,.35),mid(a,b,.65),22.4,{over:.5})
    // The edge of the moat
    k.using({ink:OLD,kind:RUBBLE},()=>{const f=[[23.4,-100],[22.4,-74.4],[20.2,-56],[17.8,-31]];for(let i=0;i<3;i++){const g=face(f[i+1],f[i]);k.solid(pos([g.at(0,.3),g.at(g.long,.3),g.at(g.long,-.3),g.at(0,-.3)]),3,9.4)}})
  })
}

function church(k,m,o,t){
  const {loose,block}=m,{gothic,rose,crenel,hall,tent}=t,B=turned(-52,136,93),{P,F}=B,PALE='#ddd0b2',ring=(a,b,c,d)=>B.box(a,b,c,d)
  // Faces of a box: south and north run along u, east and west along v.
  const S=(v,a,b)=>F(a,v,b,v),N=(v,a,b)=>F(b,v,a,v),E=(u,a,b)=>F(u,b,u,a),W=(u,a,b)=>F(u,a,u,b),rail=(f,y)=>{loose(TRIM,PLAIN,()=>{block(f,0,f.long,y,y+.25,.2);block(f,0,f.long,y+1.15,y+1.35,.12,-.12);const n=Math.max(1,Math.round(f.long/.9));for(let i=0;i<=n;i++){const u=f.long*i/n;block(f,u-.09,u+.09,y+.2,y+1.2,.08,-.08);if(i<n){const c=u+f.long/n/2;k.beam(at(f.at(u,0),y+.35),at(f.at(c,0),y+1.05),.08);k.beam(at(f.at(c,0),y+1.05),at(f.at(u+f.long/n,0),y+.35),.08)}}})}
  /** A pier in two steps with small gables. */
  const pier=(f,u,y0,y1,y2,out=2)=>{const g=(a,b,q0,q1)=>{k.using({ink:PALE},()=>k.solid(pos([f.at(u-.6,b),f.at(u+.6,b),f.at(u+.6,a),f.at(u-.6,a)]),q0,q1));k.using({ink:TRIM,kind:PLAIN},()=>{const p=(i,j,y)=>at(f.at(u+i,j),y);o.up(p(-.75,b+.1,q1),p(0,b+.1,q1+1.3),p(0,a,q1+1.3),p(-.75,a,q1));o.up(p(.75,b+.1,q1),p(0,b+.1,q1+1.3),p(0,a,q1+1.3),p(.75,a,q1));k.polygon([p(-.75,b+.1,q1),p(.75,b+.1,q1),p(0,b+.1,q1+1.3)]);k.polygon([p(.75,a,q1),p(-.75,a,q1),p(0,a,q1+1.3)])});m.finial?.(f.at(u,b)[0],q1+1.1,f.at(u,b)[1],.8)};g(-.1,out,y0,y1);if(y2)g(-.1,out*.55,y1,y2)}
  k.using(story(['Basilica of Saint-Nazaire: nave','Basilika Saint-Nazaire: Langhaus'],['The nave is Romanesque, built from the late 11th century to about 1125, with thick walls and small round windows.','Das romanische Langhaus entstand vom späten 11. Jahrhundert bis etwa 1125, mit dicken Mauern und kleinen Rundbogenfenstern.']),()=>{
    const n=N(-10,-22,4),s=S(10,-22,4),open=[]
    for(const u of [3,8.2,13.4])open.push([s.at(u),14,'round',1.1,3,.6,'pane'],[n.at(n.long-u-6),16.4,'round',1.1,2.4,.6,'pane'])
    k.using({ink:PALE},()=>k.solid(pos(ring(-22,-10,4,10)),4,20.8,{openings:open}));o.hip([P(-22,-10),P(4,-10),P(4,10),P(-22,10)],P(-22,0),P(4,0),20.8,25,{ink:ROMAN,kind:TILES,over:.4,gables:[1,1],ridge:ROMAN});loose(TRIM,PLAIN,()=>{for(const f of [n,s])block(f,0,f.long,20.2,20.8,.3)})
    for(const u of [.6,5.6,10.8,16])m.buttress(s,u,1.3,5,16.6,{out:1.1,low:1.3,cap:1.1});for(const u of [9.6,15,20.6])m.buttress(n,u,1.3,5,17,{out:1,low:1.2,cap:1})
    // Porch with its Romanesque portal
    const p=N(-13.6,-19,-9),c=p.long/2;k.using({ink:PALE},()=>k.solid(pos(ring(-19,-13.6,-9,-9.6)),4,12.6,{openings:[[p.at(c),7.1,'round',2,3.6,1.2,'door'],[p.at(1.6),10,'round',.6,1.2,.4,'dark'],[p.at(8.4),10,'round',.6,1.2,.4,'dark']],top:['#a9a08a',PAVING]}));loose(TRIM,PLAIN,()=>{for(const [r,q] of [[1.1,.18],[1.45,.26],[1.8,.34]])m.arch(p,c,7.1,9.7,r,.22,q);block(p,0,p.long,12.3,12.7,.25)});loose('#8a4038',WOOD,()=>k.polygon([[-1,7.1],[1,7.1],...Array.from({length:7},(_,i)=>[Math.cos(i*Math.PI/6),9.7+Math.sin(i*Math.PI/6)])].map(([a,b])=>at(p.at(c+a,.04),b))))
  })
  k.using(story(['Basilica: west front','Basilika: Westfront'],['The west side looks like a fortress, but never was one: Viollet-le-Duc gave it this look in the 19th century, when he had an older bell tower taken down.','Die Westseite sieht wie eine Festung aus, war aber nie eine: Viollet-le-Duc gab ihr diese Gestalt im 19. Jahrhundert und ließ dafür einen älteren Glockenturm abtragen.']),()=>{
    const w=W(-29,-7,4);k.using({ink:PALE},()=>{k.solid(pos(ring(-29,-7.4,-22,4)),3,32,{openings:[...[1.6,5.7,9.8].map(u=>[w.at(u),25,'round',1,2.6,.6,'dark']),[w.at(5.7),14,'round',.9,2.2,.6,'dark'],[N(-7.4,-29,-22).at(3.5),25,'round',1,2.6,.6,'dark'],[S(4,-29,-22).at(3.5),25,'round',1,2.6,.6,'dark']],top:['#a9a08a',PAVING]});k.solid(pos(ring(-28.4,4,-22,10)),3,28,{top:['#a9a08a',PAVING]});k.solid(pos(ring(-26,-13.6,-21.6,-7.4)),3,25.4,{top:['#a9a08a',PAVING]})})
    k.using({ink:PALE},()=>{crenel(pos(ring(-29,-7.4,-22,4)),32,{breast:.8});crenel(pos(ring(-28.4,4,-22,10)),28,{breast:.8});crenel(pos(ring(-26,-13.6,-21.6,-7.4)),25.4,{breast:.7,merlon:1.1})});for(const u of [.6,5.7,10.8])m.buttress(w,u,1.3,3,29,{out:.8,low:1.1,cap:1})
  })
  k.using(story(['Basilica: transept and choir','Basilika: Querschiff und Chor'],['A new choir and transept followed in the Gothic style, begun around 1270 and finished by about 1330: walls almost entirely of glass, held by slim piers, with a large rose window at each end of the transept.','Chor und Querschiff entstanden neu im gotischen Stil, begonnen um 1270, vollendet um 1330: Wände fast ganz aus Glas, gehalten von schlanken Pfeilern, mit je einer großen Fensterrose an den Enden des Querschiffs.']),()=>{
    // Chapels beside the nave
    const cn=N(-14.6,-5,4),cs=S(14.6,-6,4);k.using({ink:PALE},()=>{k.solid(pos(ring(-5,-14.6,4,-9.6)),4,20,{openings:[...gothic(cn,2.4,11,2.8,6.6,{n:2}),...gothic(cn,6.6,11,2.8,6.6,{n:2})],top:['#a9a08a',PAVING]});k.solid(pos(ring(-6,9.6,4,14.6)),4,20.4,{openings:[...gothic(cs,3,10.6,4,7.6,{n:4}),...gothic(cs,7.9,10.6,2.8,7.6,{n:3})],top:['#a9a08a',PAVING]})})
    rail(cn,20);rail(cs,20.4);rail(W(-6,9.6,14.6),20.4);for(const u of [.3,5.7])pier(cs,u,4,17.4,21.6,1.8);for(const u of [.3,4.5,8.7])pier(cn,u,4,16.6,21.4,1.6)
    const s=S(19.6,4,21),n=N(-18,4,21),e0=E(21,-18,-5.4),e1=E(21,5.4,19.6),w0=W(4,-18,-10),w1=W(4,10,19.6)
    k.using({ink:PALE},()=>k.solid(pos(ring(4,-18,21,19.6)),4,26,{openings:[...[3,6.4].flatMap(u=>[...gothic(e0,u*1.35-1,11,2.5,12.4,{n:2})]),...[4,9.4].flatMap(u=>gothic(e1,u,11,2.5,12.4,{n:2})),...gothic(w0,4,15,2.6,8,{n:2}),...gothic(w1,3,15,2.4,8,{n:2})]}))
    o.hip([P(21,-18),P(21,19.6),P(4,19.6),P(4,-18)],P(12.5,-18),P(12.5,19.6),26,28.4,{ink:ROMAN,kind:TILES,over:-.6,ridge:ROMAN})
    for(const f of [s,n,face(P(21,19.6),P(21,-18)),face(P(4,-18),P(4,19.6))])rail(f,26)
    // The two roses above their windows
    for(const [f,y,r] of [[s,18.2,4.2],[n,18.6,4]]){const c=8.5;rose(f,c,y,r);loose(TRIM,PLAIN,()=>{for(const d of [-1,1])for(let i=0;i<6;i++){const g=t=>{const a=t*Math.PI/3;return at(f.at(c-d*4.6+d*9.2*Math.cos(a),.16),y-.4+9.2*Math.sin(a)*.78)};k.beam(g(i/6),g((i+1)/6),.3,.3)}});rail(f.part(c-4.6,c+4.6,.3),12.2)}
    const g=n;loose('#3a4146',GLASS,()=>{for(let i=0;i<5;i++)k.polygon([[-.6,8.8],[.6,8.8],[.6,11.2],[0,12],[-.6,11.2]].map(([a,b])=>at(g.at(8.5+(i-2)*1.7+a,.05),b)))})
    for(const u of [1,16])for(const f of [s,n])pier(f,u,4,20,26.6,2.4);for(const u of [.4,5.8,11.2])pier(e1,Math.min(u,e1.long-1),4,20,27,2.4);for(const u of [1,6.4,11.6])pier(e0,u,4,20,27,2.4);for(const u of [1,6.6])pier(w0,u,14,20,26.6,1.4)
    // The choir with seven tall windows
    const C=[[21,-5.4],[26,-5.4],[30.2,-3.4],[31.6,0],[30.2,3.4],[26,5.4],[21,5.4]].map(q=>P(...q)),R=pos([...C,P(19,5.4),P(19,-5.4)]),cf=outer(R).filter(f=>f.long>3&&f.long<5.5&&f.at(f.long/2)[0]>-31)
    k.using({ink:PALE},()=>k.solid(R,4,26,{openings:cf.flatMap(f=>gothic(f,f.long/2,10.4,2.3,13.4,{n:2}))}));for(const f of cf){rail(f,26);pier(f,.1,4,21,27,2)}tent(pos(grow(R,-.7)),26.1,P(20,0),P(26,0),28.6,{ink:ROMAN,kind:TILES,over:0,posts:false})
    // Two stair towers: a lantern in the north, a spire in the south
    const [x,z]=P(4.6,-19),[a,b]=P(4.4,20);k.using({ink:PALE},()=>{k.solid(round(x,z,2,8),4,29.4,{openings:[0,90,180,270].map(q=>[q+22.5,20,'slit',.2,1.4,.4])});k.solid(round(x,z,1.8,8),29.3,33.2,{openings:[0,1,2,3,4,5,6,7].map(i=>[i*45+22.5,29.9,'point',.8,2.6,.6,'dark'])});crenel(round(x,z,2.15,8),33.2,{thick:.3,breast:.5,high:.6,merlon:.9,gap:.6})})
    k.using({ink:PALE},()=>{k.solid(round(a,b,2.4,8),4,17.6);k.solid(round(a,b,2.1,8),17.5,29.2,{openings:[0,2,4,6].map(i=>[i*45+22.5,24,'slit',.25,1.8,.4])});k.solid(round(a,b,1.75,8),29.1,33,{openings:[0,1,2,3,4,5,6,7].map(i=>[i*45+22.5,29.7,'point',.75,2.4,.6,'dark'])})});loose(TRIM,PLAIN,()=>{k.cone(a,b,2.1,2.7,28.8,29.3,8);k.cone(x,z,2,2.5,28.9,29.4,8);k.cone(a,b,1.8,.12,33,41.4,8);for(let i=0;i<8;i++){const q=i*45;o.pinnacle(...(([u,v])=>[u,29.4,v])(go(a,b,q,2.2)),4.8,.16);for(let j=0;j<8;j++){const [u,v]=go(a,b,q,1.85*(1-j/8.4));k.box({x:u,z:v,ux:1,uz:0,turn:90},.2,.2,33.3+j,33.6+j)}}k.cone(a,b,.1,.35,41.2,41.8,6);k.cone(a,b,.35,.05,41.8,42.4,6)})
    // Old chapel and chapter building in the south
    hall([P(-1,20.6),P(9,20.6),P(9,31),P(-1,31)],4,13.4,P(-1,25.8),P(9,25.8),16,{ink:OLD,gables:[1,1],wins:[...gothic(S(31,-1,9),5,8,1.8,4,{n:2})]});hall([P(9,20),P(22,20),P(22,28),P(9,28)],4,12,P(9,24),P(22,24),14.4,{ink:PALE,gables:[1,1],wins:[2.6,6.6,10.6].flatMap(u=>gothic(S(28,9,22),u,7.6,1.5,3.4,{n:2}))});for(const u of [.4,4.6,8.6,12.6])m.buttress(S(28,9,22),u,1,4,11,{out:1.5,low:1.8,cap:1})
  })
}

function town(k,m,o,t,p,ground){
  const {loose}=m
  k.using(story(['Open-air theatre','Freilichttheater'],['The stage lies in the south-western corner of the town, below the basilica. A festival fills its rows of seats every summer.','Die Bühne liegt in der Südwestecke der Stadt unterhalb der Basilika. Jeden Sommer füllt ein Festival die Sitzreihen.']),()=>{
    k.using({ink:'#a9a49a',kind:PLAIN},()=>k.solid(pos([[-134,186],[-112,190],[-114,203],[-136,200]]),-3,.4,{top:['#7d776d',WOOD]}))
    k.using({ink:'#8d8f92',kind:PLAIN},()=>{for(let i=0;i<13;i++){const r=13+i*1.9,y=-.6+i*.62,c=[-126,194],q=arc(...c,r,22,104,12),s=arc(...c,r+1.8,22,104,12);k.solid(pos([...q,...s.reverse()]),y-2,y)}})
  })
  // The castle court: two old plane trees. Then trees of the town and on the slope, after the aerial picture.
  for(const [x,z,h] of [[-17,-92,17],[-18,-80,17]])p.tree(x,z,{y:8.4,h,kind:'round',ink:'#6f8f42'})
}

/** Small windows with shutters on the houses of the survey: rows on every wall that stands free. */
function houses(k,ground,data){
  const inside=(b,x,z)=>b.foot.some(r=>within(r,x,z)),near=data.filter(b=>!b.skip).map(b=>{const r=b.foot[0];return [b,Math.min(...r.map(p=>p[0])),Math.min(...r.map(p=>p[1])),Math.max(...r.map(p=>p[0])),Math.max(...r.map(p=>p[1]))]}),shut=['#8d9aa0','#9a8468','#7f8f80','#a9a294','#8a6a5a'],roll=(x,z)=>Math.abs(Math.sin(x*12.9+z*78.2)*43758.5)%1
  for(const [b] of near){const paint=shut[Math.floor(roll(b.foot[0][0][0],b.foot[0][0][1])*5)];for(const [kind,rings] of b.faces){
    if(kind!==1&&kind!==3)continue;const r=rings[0],lo=Math.min(...r.map(p=>p[1])),hi=Math.max(...r.map(p=>p[1]));let far=0,A,B;for(const p of r)for(const q of r){const d=Math.hypot(p[0]-q[0],p[2]-q[2]);if(d>far){far=d;A=[p[0],p[2]];B=[q[0],q[2]]}}
    if(far<2.4||hi-lo<3)continue;let f=face(A,B);const m=f.at(far/2,.3);if(inside(b,...m))f=face(B,A);const n=Math.max(1,Math.floor(far/3.5)),c=f.at(far/2,1),soil=Math.max(lo,ground(...c));
    for(let i=0;i<n;i++)for(let s=0,y=soil+.9;y<hi-1.7;y+=3,s++){
      const u=far*(i+.5)/n,[x,z]=f.at(u,.6);if(near.some(([o,x0,z0,x1,z1])=>o!==b&&x>x0&&x<x1&&z>z0&&z<z1&&o.top>y+1&&inside(o,x,z)))continue
      const w=.42,h=1.35,t=roll(x+s,z),door=!s&&t<.35,q=(a,e,d)=>at(f.at(u+a,d),y+e);k.using({loose:true,ink:door?'#6f5844':'#4b5054',kind:door?WOOD:GLASS},()=>k.quad(q(-w,door?-.9:0,.03),q(w,door?-.9:0,.03),q(w,h,.03),q(-w,h,.03)));if(!door&&t>.45)k.using({loose:true,ink:paint,kind:WOOD},()=>{k.quad(q(-w*2.1,0,.05),q(-w,0,.05),q(-w,h,.05),q(-w*2.1,h,.05));k.quad(q(w,0,.05),q(w*2.1,0,.05),q(w*2.1,h,.05),q(w,h,.05))})
    }}}
}

export const castle={...surveyed({
  id:'carcassonne',name:['Cité of Carcassonne','Cité von Carcassonne'],place:['France','Frankreich'],spot:[2.3635,43.2065],zero:140,survey:250,office:'fr',woods:[160,.12],park:235,reach:250,themes:[['4',['High and Late Middle Ages','Hoch- und Spätmittelalter']]],
  clear:(x,z)=>clearOf(BARE)(x,z)||SEGMENTS.some(({f})=>{const [a,b]=f.at(0),u=(x-a)*f.d[0]+(z-b)*f.d[1],q=(x-a)*f.n[0]+(z-b)*f.n[1];return u>-3&&u<f.long+3&&q>-6&&q<7}),
  look:{loose:true,wall:['#ddcfb2',6],trim:'#e6dcc6',roof:[ROMAN,TILES],eaves:0,finial:0,windows:null,paintRoof:(x,y,z)=>{const t=Math.sin(x*.31+z*.17)+Math.sin(z*.23-x*.11);return [t>1.1?'#a06f55':t>.2?'#8d7058':t>-.8?'#80705d':'#937a62',TILES]},chimneys:false,parts:[[-98,146,{roof:['#b9bcbb',CLOTH],paintRoof:null}]]},
  soil:{uGrass:'#7a824b',uDry:'#a2966a',uSoil:'#8b7c60',uRock:'#a89c80',uTree:'#4a6136',uPath:'#b3a88f'},
  home:[[-10,6,0],305,30,520],mini:{view:[[-30,0,40],305,32,580],foot:-20},
  sights:[[['Narbonne Gate','Narbonner Tor'],[174,12,-38],138,12,62],[['Castle and moat','Schloss und Graben'],[-3,14,-64],84,19,62],[['River side','Flussseite'],[-52,12,-60],275,10,120],[['Basilica','Basilika'],[-42,16,136],168,18,90],[['Between the walls','Zwischen den Mauern'],[150,8,60],60,20,95],[['South-western corner','Südwestecke'],[-138,8,190],240,18,120],[['Old wall in the north','Alte Mauer im Norden'],[80,4,-195],355,16,130],[['From above','Von oben'],[0,4,0],180,62,560]],
  stages:[[2026,['Today','Heute'],['Both rings of walls, the castle, the basilica and the town within, as the restoration of the 19th and early 20th centuries left them.','Beide Mauerringe, das Schloss, die Basilika und die Stadt darin, wie sie die Restaurierung des 19. und frühen 20. Jahrhunderts hinterließ.']]],
  story:[['The hill above the river Aude was settled early. At the end of the 3rd and in the 4th century the Romans put a wall around the town, and its foot still carries much of the inner ring. In the 12th century the viscounts of the Trencavel family built their palace against it.','Der Hügel über der Aude war früh besiedelt. Ende des 3. und im 4. Jahrhundert umgaben die Römer die Stadt mit einer Mauer, deren Fuß noch heute große Teile des inneren Rings trägt. Im 12. Jahrhundert bauten die Vizegrafen aus dem Haus Trencavel ihren Palast daran an.'],
    ['In August 1209 the army of the crusade against the Cathars took the town after a siege of two weeks. It later fell to the king of France. After a revolt in 1240 the crown added the second ring of walls; the Narbonne Gate and the high southern walls followed under Philip III and Philip IV by the end of the century.','Im August 1209 nahm das Heer des Kreuzzugs gegen die Katharer die Stadt nach zwei Wochen Belagerung ein. Später fiel sie an den König von Frankreich. Nach einem Aufstand von 1240 fügte die Krone den zweiten Mauerring hinzu; das Narbonner Tor und die hohen Südmauern folgten unter Philipp III. und Philipp IV. bis zum Ende des Jahrhunderts.'],
    ['The Treaty of the Pyrenees moved the border with Spain south in 1659, and the fortress lost its purpose. In the 19th century it was to be pulled down. Eugène Viollet-le-Duc restored it from the middle of the century until his death in 1879, others went on until 1911. Since 1997 it has been a World Heritage Site.','1659 verschob der Pyrenäenfrieden die Grenze zu Spanien nach Süden, und die Festung verlor ihren Zweck. Im 19. Jahrhundert sollte sie abgerissen werden. Eugène Viollet-le-Duc restaurierte sie von der Mitte des Jahrhunderts bis zu seinem Tod 1879, andere arbeiteten bis 1911 weiter. Seit 1997 gehört sie zum Welterbe.']],
  about:['The place, width and height of the walls, towers, the castle and the basilica and the houses of the town come from the laser survey and maps of the French mapping agency. Roofs, merlons, windows, hoardings and arches are drawn by hand after photographs. The laser misses parts of five western and eastern towers, so their height is read from an aerial photograph. Estimated are the merlons one by one, the backs of some towers, the court fronts of the castle and the small windows of the houses. The rooms are not shown.','Ort, Breite und Höhe von Mauern, Türmen, Schloss und Basilika sowie die Häuser der Stadt stammen aus Laservermessung und Karten der französischen Landesvermessung. Dächer, Zinnen, Fenster, Hurden und Bögen sind nach Fotografien von Hand gezeichnet. Fünf Türme im Westen und Osten hat der Laser nur zum Teil erfasst, ihre Höhe ist aus einem Luftbild gelesen. Geschätzt sind die einzelnen Zinnen, die Rückseiten mancher Türme, die Hofseiten des Schlosses und die kleinen Fenster der Häuser. Das Innere ist nicht dargestellt.'],
  bare:BARE,more,
  sources:[['Centre des monuments nationaux: Château et remparts de la cité de Carcassonne (PDF, French)','https://www.monuments-nationaux.fr/var/cmn_inter/storage/original/application/04c4ac49032d69b1d28487e75f935011.pdf'],['Centre des monuments nationaux: press file 2024 (French)','https://monuments-nationaux.fr/groupes-adultes-et-professionnels-du-tourisme/mediatheque-espace-pro/documents/dossier-de-presse-carcassonne-2024'],['Eugène Viollet-le-Duc: La cité de Carcassonne (Project Gutenberg, French)','https://www.gutenberg.org/ebooks/18940'],['Ministère de la Culture: basilique Saint-Nazaire (PDF, French)','https://www.culture.gouv.fr/content/download/194656/file/DUO%20%20St%20Nazaire%20Carcacassonne-WEB.pdf']]
}),land}
