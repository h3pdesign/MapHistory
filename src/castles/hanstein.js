import {caps} from './caps.js'
import {face,facesOf,side} from './facade.js'
import {arc,area,frame,grow,IRON,LEAVES,PAVING,PLAIN,PLASTER,rect,ROCK,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {between,chance,nearest,ruins} from './ruin.js'
import {pave,surveyed} from './survey.js'
import {carpenter} from './timber.js'

// Burg Hanstein in metres around 9.940192 E, 51.339264 N; level 0 is 398 m above the sea, the inner court lies at 9.6.
// The lines of the walls were read off the aerial picture and the ground plan, their broken tops off the surface model of one metre,
// both of the Hessian survey, which reaches across the border. Windows are after photographs.
const WALL='#b39a8c',WARM='#b39486',PALE='#c3b0a2',CLIFF='#a38778',TILE='#b5573a',OAK='#5b4636',LIME='#d9cbae',LEAF='#4c6a35',COURT=9.6
// Walls: their width and, along their middle, [x, z, height of the top]; 0: 1.4 m above the ground.
const WALLS={west:[1.4,[-9.4,-9,11.5,-9.7,-7.7,11.5,-10,-6.4,11.4,-10.4,-5.1,11.4,-10.7,-3.8,11.5,-11,-2.5,11.5,-11.2,-1.3,11.5,-11.3,-0.2,11.1,-11.5,1,11.5,-11.7,2.4,11.5,-11.9,3.7,11.5,-12.1,5.1,11.5,-12.3,6.4,11.5]],
hof:[1.5,[-1,-4.2,21.4,-1.2,-2.9,21,-1.5,-1.6,21.1,-1.7,-0.4,21.1,-2,0.9,21.2,-2.2,2.2,21.2]],
six:[1.3,[-10.6,1.4,13.3,-9.4,1.8,14.3,-8.2,2.3,16.7,-7,2.7,17.5,-5.5,2.7,19.8,-3.9,2.8,20.5,-2.4,2.8,21.1]],
rooms:[1.4,[-2.6,2.4,21.2,-1.2,2.8,21.1,0.1,3.1,21.1,1.5,3.5,21.1,2.9,3.9,21.1,4.2,4.2,21.1,5.6,4.6,21.1]],
north:[1.2,[5.6,4.5,21.1,7,4.3,19.6,8.4,4.1,19.4,9.8,3.9,18.9]],
tall:[1.4,[6.1,5,21.1,5.8,6.4,23.5,5.5,7.8,24.4,5.2,9.2,25.6,4.8,10.6,28,4.5,12,28,4.2,13.4,25.5]],
south5:[1.2,[2.6,16,13,3.9,16,12.6,5.3,16,12,6.6,16,10.4,7.9,16,10.5,9.3,15.9,10.6,10.6,15.9,11.6,11.9,15.9,12.5,13.3,15.9,14,14.6,15.9,18]],
gable:[1.3,[14.2,16.4,20.9,15.6,16.1,21.9,17,15.8,21.9,18.4,15.5,22.3,19.8,15.2,22.3,21.2,14.9,22.3,22.6,14.6,22,24,14.3,21.2]],
east:[1.5,[20.7,-1.2,15.8,21.1,0.2,14.6,21.6,1.6,13.9,22,3,13.9,22.1,4.2,13.8,22.3,5.5,15.8,22.5,6.8,17.3,22.6,8,17.7,22.8,9.5,18.7,23,11,22,23.2,12.5,22,23.4,14,22]],
gate:[1.6,[20.6,-7,13.9,20.7,-5.5,13.8,20.8,-4,14.4,20.8,-2.5,14.4,20.9,-1,14.4]],
hallN:[1.1,[12.4,-6.6,20.3,13.7,-6.5,17,15,-6.4,13.6,16.3,-6.3,13.6,17.6,-6.3,13.6,18.9,-6.2,13.5,20.2,-6.1,13.8]],
hallS:[1.1,[13.2,-0.6,11.2,14.7,-0.7,11.2,16.2,-0.8,10.3,17.6,-0.8,10.3,19.1,-0.9,10.5,20.6,-1,11.2]],
court:[1.3,[12.3,-6.6,20.9,12.3,-5.2,20.7,12.3,-3.8,20.4,12.3,-2.4,20.4,12.3,-1,20.3,12.6,0.5,19.2,13,1.9,17.7,13.3,3.4,18.3]],
threeN:[1.2,[11,-19.4,12.5,12.1,-18.9,10.5,13.2,-18.4,9.4,14.4,-17.9,9.2,15.5,-17.4,9.3,16.9,-17,11.7,18.2,-16.6,12.1]],
threeE:[1.6,[18.4,-16.8,12.1,18.9,-15.4,13.4,19.5,-14,13.8,19.7,-12.6,14.7,19.8,-11.2,14.7,20,-9.8,13.9,20.1,-8.4,13.9,20.3,-7,13.9]],
two:[1.1,[14.8,8,13,14.8,9.5,13.8,14.9,11,15,14.9,12.4,15.9,15,13.9,18.7,15,15.4,20.9]],
eightN:[1.3,[-20.8,12,10.3,-19.9,10.8,10.1,-19.1,9.6,10.5,-18.2,8.4,25.6,-17.6,6.6,26.3,-16.2,6.1,26.3,-14.8,5.6,25.2,-13.6,6.4,25.4,-12.3,7.2,25.4,-11.7,8.1,23.6,-11,9,21.1]],
eightE:[1.2,[-14.4,18.6,25.4,-13.3,17.5,24.7,-12.1,16.3,24.7,-11,15.2,24.7,-9.8,14.1,25.1,-8.6,13,25.1]],
eightS:[1.3,[-14.6,18.6,25.4,-15.7,17.6,25.4,-16.7,16.5,25,-17.8,15.5,12.2,-18.9,14.5,10,-19.9,13.4,10.3,-21,12.4,9.9]],
sixS:[1.3,[-11.4,8.6,21.1,-10.4,9.1,21.1,-9.4,9.7,21,-8.3,10.4,20.4,-7.1,11.2,20.4,-6,11.9,20.8,-4.9,12.6,20.6,-3.7,13.2,20.6,-2.6,13.9,20.6]],
nine:[1,[23,6.5,14,24.4,6.2,11.1,25.7,5.8,10.9,27.1,5.5,10.9,28.5,5.1,11.8,29.8,4.8,11.8,31.2,4.4,11.7,31.8,5.8,11.5,32.3,7.1,11.5,32.9,8.5,11.2,33.4,9.8,11.2]],
nineS:[1.2,[24,14.2,14,25.3,13.6,14,26.7,12.9,10.4,28,12.3,8.5,29.4,11.7,7.4,30.7,11.1,8.6,32.1,10.4,10.1,33.4,9.8,11.2]],
fourth:[1.5,[-42,1,3,-40.6,0.9,3,-39.2,0.7,3,-37.7,0.6,3,-36.3,0.4,4.5,-34.9,0.3,6.2,-33.5,0.1,6.5,-32,-0,6.3,-30.6,-0.2,6.3,-29.2,-0.3,6.3]],
fourthS:[1.4,[-29.5,0.2,5.2,-28.9,1.4,3.6,-28.3,2.5,4.5,-27.6,3.7,5.1,-27,4.8,3.6,-26.4,6,3.9,-25.5,7,4,-24.6,8.1,3.6,-23.7,9.1,3.7,-22.8,10.1,5.1,-21.9,11.2,5.1,-21,12.2,5.1]],
ring:[1.2,[33.4,9.8,9.8,40,7.6,8.1,44,5.9,7.8,48,4.1,11,52,2.4,10.2,55.2,-0.6,7.3,58.4,-3.5,6.6,59.7,-7.8,4.3,61,-12,3.5,61.2,-17.3,4.7,61.3,-22.7,4.7,61.5,-28,0,59.8,-32,0,58,-36,0,54.6,-40,0,51.2,-44,0,47.8,-48,0,44.4,-52,0,41,-56,0,36.3,-59,0,31.7,-62,0,27,-65,0,22.4,-64.8,0,17.8,-64.5,0,13.1,-64.2,0,8.5,-64,0,4,-62,0,-0.5,-60,0,-5,-58,0,-9.5,-56,0,-14,-54,0,-18.5,-52,0,-23,-50,0,-26.8,-46.2,0,-30.6,-42.4,0,-34.4,-38.6,0,-38.2,-34.8,0,-42,-31,0,-46,-25,0.4,-46.5,-20.7,0.9,-47,-16.3,0.3,-47.5,-12,0.5,-46.2,-8,0.8,-45,-4,0.9,-42,1,1.6]],
zw1:[1.2,[-60,-40,0,-56.7,-44,0,-53.3,-48,0,-50,-52,0,-46.7,-56,0,-43.3,-60,0,-40,-64,0,-35.2,-67,0,-30.5,-70,0]],
zw2:[1.2,[-24,-73.5,0,-20,-75.4,0,-16,-77.2,0,-12,-79.1,0,-8,-81,0,-2.5,-81.8,0,3,-82.5,0,8.5,-83.2,0,14,-84,0]],
zw3:[1.2,[20,-84,0,24.4,-82.8,0,28.8,-81.6,0,33.2,-80.4,0,37.6,-79.2,0,42,-78,0,46,-76,0,50,-74,0,54,-72,0]],
zw4:[1.2,[59,-68,0,62.6,-63.9,0,66.2,-59.8,0,69.8,-55.7,0,73.4,-51.6,0,77,-47.5,0]],
zw5:[1.2,[79.3,-42,0,80.9,-36.7,0,82.4,-31.3,0,84,-26,-0.2,85.1,-21.5,-0.1,86.2,-17,-0.2,87.4,-12.5,-0.3,88.5,-8,-0.5]],
zw6:[1.2,[85,-3.6,-1.5,81.8,1.4,-2.1,78.7,6.4,-3.1,74.6,8.9,-3,70.5,11.3,-1.6,66.4,13.8,-1.4,62.4,16.2,-1.7,58.3,18.6,-1.3,54.2,21.1,-1.6,50.1,23.6,-1.8,46,26,-3.5]],
zw7:[1.1,[-60,-40,0,-59.8,-34.8,0,-59.6,-29.6,0,-59.4,-24.4,-11.4,-59.2,-19.2,-12.2,-59,-14,-11.4,-57.3,-9.3,-11.3,-55.7,-4.7,-11.9,-54,0,-11.4,-51.7,4,-11,-49.3,8,-9.7,-47,12,-9.4,-42.5,16,-9.1,-38,20,-9.8]],
zw8:[1.1,[-38,20,-10,-33.5,22.6,-9.2,-29,25.2,-8.4,-24.5,27.9,-7.7,-20,30.5,-6.9,-16,32.5,-6.2,-12,34.5,-5.9,-8,36.5,-6,-2.9,37.5,-5.8,2.2,38.4,-5.4,7.3,39.4,-6.1,12.4,40.3,-6.1,17.5,41.3,-7.3]]}
// Houses of the village: middle, length, width, turn of the ridge, ground, eaves, ridge, colour of the roof from above.
const VILLAGE=[[228.0,-9.3,17.6,10.7,0,-22.4,-18.5,-13.7,'#6d5558'],
[183.5,9.5,26,9,67,-26.5,-22.6,-18.7,'#a97e66'],
[195,20,15,9,157,-26.5,-22.6,-18.9,'#a97e66'],
[238.4,11.9,20.1,14.0,144,-20.1,-14.2,-7.2,'#996f5f'],
[160.8,16.9,9.6,9.2,0,-24.9,-22.7,-20.1,'#82695e'],
[143.1,18.6,14.6,8.7,90,-23.7,-20.4,-16.3,'#d0aa85'],
[185.5,35.4,13.4,13.3,84,-28.5,-24.5,-19.7,'#b99e89'],
[141.0,39.7,18.6,13.9,162,-26.7,-23.0,-18.5,'#8e6760'],
[107,54,17,9.5,15,-26.8,-22.4,-16.9,'#b89679'],
[116.5,48,19,9,15,-26.8,-22.4,-17.299999999999997,'#b89679'],
[235.2,62.6,12.5,8.3,153,-26.2,-23.1,-19.3,'#947864'],
[136.5,66.6,19.6,11.2,171,-29.5,-25.8,-21.3,'#b08f77'],
[159.5,63.8,13.8,8.9,69,-30.6,-26.7,-22.2,'#9d8570'],
[114.2,70.5,15.6,8.3,69,-29.6,-27.1,-24.1,'#a2806e'],
[145.5,86,25,10,165,-32.4,-27.7,-22.1,'#b18670'],
[154.5,90,12,9,75,-32.4,-27.7,-22.400000000000002,'#b18670'],
[110.6,82.6,15.6,9.8,72,-31.1,-27.9,-24.0,'#9a645c'],
[45.2,96.1,16.8,12.3,171,-31.6,-24.2,-18.1,'#ae806f'],
[121,103,19,10,57,-33.1,-29.6,-25.4,'#a2816b'],
[129,96,12,9,147,-33.1,-29.6,-25.799999999999997,'#a2816b'],
[71.1,95.4,9.6,5.1,69,-32.3,-28.7,-26.1,'#d1b393'],
[95.4,97.6,8.7,7.2,153,-34.2,-30.9,-27.3,'#b68e6f'],
[107.3,133.0,21.1,10.1,156,-36.8,-32.1,-27.0,'#a97562']]
// What stands within the ring of rock: here the ground is laid by hand, since the survey runs a slope through the walls.
const CORE=[[-10.4,-14.6],[5.2,-23],[11.6,-20.6],[19,-17.6],[21.4,-8.4],[21.8,-1],[23.4,4],[24.6,15.2],[14.4,17.5],[3.6,17.2],[1.8,18.4],[-.4,18.9],[-2.6,18],[-4,15.4],[-7.8,14.2],[-14.6,20],[-22,12.6],[-19.6,8.4],[-18.4,5.6],[-14.8,4.6],[-13,4.6],[-12.4,1],[-11.8,-3],[-10.2,-9]]
const FOOT=between([[-18,-17,.2],[-8,-24,.7],[5,-27,1],[14,-24,1],[22,-20,1.6],[26,-12,1.8],[27,-5,3.4],[26,2,4.2],[27,8,6.4],[28,16,-1.6],[20,20,-4],[12,20,-3.4],[4,21,-3.8],[-3,21,-5],[-9,18,-5],[-14.5,23,-5],[-21,18,-4.4],[-25,11,-2.4],[-23,6,.2],[-18,0,1],[-15,-5,1.2],[-14,-12,1.2]],2)
const HILL=grow(CORE,2.6),FLOOR=[[-10.4,-5],[-6,-7],[0,-5.5],[12,-7.4],[18.6,-8.6],[20.6,-1],[22.4,6],[23.2,13.6],[14.6,15.8],[3,15.6],[-2.4,13.6],[-9.6,9.4],[-12,6],[-11.4,1]]
const PALAS=[[-6.4,-6.4],[-.5,-4.6],[12.7,-7.4],[10.5,-20.1],[5.2,-22],[-9.6,-14]]
const TOWER=[[10,63.8],[10,74.4],[15,74.4],[15,63.8]],LODGE=[[32.6,20.5],[32.4,35.8],[45.3,35.8],[45.3,21.2]],BARN=[[19.6,25.3],[19.4,37.2],[24.4,37.4],[25,25.4]]
const near=(x,z)=>within(HILL,x,z)||[LODGE,BARN,TOWER,[[15,64],[15,77],[41,77],[41,65]],[[66,13],[88,13],[88,34],[66,34]]].some(r=>within(grow(r,area(r)>0?2:2),x,z))||VILLAGE.some(([a,b,l,w])=>Math.hypot(x-a,z-b)<Math.max(l,w)*.62)||nearest(CORE,x,z,true).d<15||x>22&&x<54&&z>-20&&z<6||x>-46&&x<-18&&z>-36&&z<6
const said=(name,text)=>({item:{name,text}})
const NAMES={
  ring:said(['Outer ward','Äußere Burg'],['A wall on the edge of the rock surrounded the outer ward, where barns, stables and workshops stood. The path climbs along it to the last gate.','Eine Mauer am Rand des Felsens umgab die äußere Burg mit Scheunen, Ställen und Werkstätten. An ihr entlang steigt der Weg zum letzten Tor.']),
  zwinger:said(['Zwinger','Zwinger'],['A second, lower wall with half-round towers ran around the whole hill. Whoever broke through it stood in the narrow strip below the main wall.','Eine zweite, niedrigere Mauer mit halbrunden Türmen lief um den ganzen Berg. Wer sie durchbrach, stand im schmalen Streifen unter der Hauptmauer.']),
  hall:said(['Hall on the court','Saalbau am Hof'],['Three storeys of windows, some with stone seats, look over the inner court. Floors and roof are gone, so the sky stands in the openings.','Drei Geschosse mit Fenstern, manche mit steinernen Sitzen, blicken auf den inneren Hof. Decken und Dach fehlen, so steht der Himmel in den Öffnungen.']),
  gable:said(['South-east house','Südostbau'],['Its south wall still stands to full height above the cliff, with two pairs of narrow Gothic windows and the stone bracket of a privy.','Seine Südwand steht noch in voller Höhe über dem Fels, mit zwei Paaren schmaler gotischer Fenster und der steinernen Konsole eines Aborterkers.']),
  west:said(['West house','Westbau'],['The house on the south-west corner of the rock. Two of its walls still rise fifteen metres, the side towards the way up has fallen.','Das Haus auf der Südwestecke des Felsens. Zwei seiner Wände ragen noch fünfzehn Meter auf, die Seite zum Aufgang ist gefallen.']),
  gate:said(['Fifth gate','Fünftes Tor'],['A stone bridge crosses the ditch to the pointed arch of the innermost gate, between two buttresses.','Eine Steinbrücke führt über den Graben zum Spitzbogen des innersten Tores zwischen zwei Strebepfeilern.']),
  fourth:said(['Fourth gate','Viertes Tor'],['The old way up passed through at least four gates. The arch of the fourth still stands in the western wall.','Der alte Aufgang führte durch mindestens vier Tore. Der Bogen des vierten steht noch in der westlichen Mauer.'])}
const KIND={west:'west',hof:'hall',six:'hall',rooms:'hall',north:'hall',tall:'hall',south5:'gable',gable:'gable',east:'gable',gate:'gate',hallN:'gate',hallS:'gate',court:'gate',threeN:'gate',threeE:'gate',two:'gable',eightN:'west',eightE:'west',eightS:'west',sixS:'hall',nine:'gable',nineS:'gable',fourth:'fourth',fourthS:'fourth',ring:'ring'}
// Openings of the walls: [x, z, sill, width, height, kind, what closes it].
const HOLES={
  hof:[[-1.4,-2.9,COURT+.05,1.2,2.2,'round'],[-1.9,.6,COURT+.05,1.1,2.1,'round'],[-1.6,-1.2,14.4,1,1.5]],
  six:[[-4.6,2.7,COURT+.05,1.3,2.3,'segment'],[-4.4,2.7,14.2,.9,1.4]],
  rooms:[[-.7,2.9,COURT+.05,1.5,2.5,'segment'],[2,3.6,11.2,1,1.9,'segment'],[4.1,4.2,11,1.2,1.7,'rect','stone'],[.2,3.1,14,1.25,2,'segment'],[2,3.6,14,1.25,2,'segment'],[3.8,4.1,14,1.35,2],[.4,3.2,17.4,1.35,1.7,'segment'],[3.7,4.1,17.4,1.4,1.8,'segment']],
  north:[[7.6,4.2,COURT+.05,1.2,2.2,'round'],[7.6,4.2,14.4,.9,1.4]],
  tall:[[5.3,8.6,COURT+.05,1.1,2.1,'round'],[5,10,14.4,.7,1.3],[4.8,11,18.6,.6,1.1]],
  south5:[[7.4,16.6,7.4,.45,1.1,'slit'],[11.4,16.6,7.6,.45,1.1,'slit']],
  gable:[[16.4,16.7,13.4,1,1.2],[18.1,16.3,17.6,.5,1.6,'pointed'],[18.8,16.1,17.6,.5,1.6,'pointed'],[19,16.1,13.9,.5,1.8,'pointed'],[19.7,15.9,13.9,.5,1.8,'pointed'],[20.8,15.7,11.6,1,1.5,'rect','stone'],[15,17,8.6,.45,1,'slit'],[22,15.4,15.2,.3,.9,'slit']],
  east:[[22.8,3.6,10.8,.6,1.2],[22.9,5,10.9,.5,1,'slit'],[23.6,9.4,14.3,.5,1.3,'pointed'],[24,12,17.4,.5,1.4,'pointed'],[24,12.4,12.6,.6,1.2]],
  gate:[[21.6,-4.3,8.4,2.1,3.3,'pointed']],
  hallN:[[17.3,-6.3,COURT+.05,1.2,2.2,'round']],
  court:[[13,-3.4,COURT+.05,2.6,3.6,'round'],[13,-3.2,15.4,1.6,2.2],[13.2,.4,10.6,.7,1.2],[13.2,1.2,14.6,.8,1.3]],
  threeE:[[20.4,-11.9,10.4,2,1.8],[20.6,-9.4,8.8,.5,.7,'rect','dark']],
  two:[[14.4,11.8,COURT+.05,1.2,2.1,'round']],
  eightN:[[-13.6,6.2,19.6,.9,1.3],[-17.4,7.2,14,.4,.9,'slit']],
  eightE:[[-11.8,17,18.4,1.3,1.6],[-12.2,17.4,12,.35,1.1,'slit']],
  sixS:[[-5.2,13.1,13,1.1,2.1],[-7.2,11.8,16.2,1,1.5],[-5.4,12.9,18.4,1,1]],
  nine:[[29.6,4,9.4,2.1,1.4],[26,5.2,7.2,.4,.9,'slit']],
  fourth:[[-33.4,-.7,-.4,2.5,3.6,'pointed']]}
// Roads and paths from the aerial picture: width, then x and z of their middle.
const WAYS=[[3.6,0,28,10,36.6,25,40,42,42.4,60,39.4,80,30.4,95,21,125,10.5,160,10.5,195,-7,210,-9.5,225,13,260,43],[3.4,4,33,4,28.6,9,24.6,16,21,30,15.6,45,11,54,5.6,59,-1,60.4,-10,57,-22,50,-34,38,-44,26,-48],[2,56,-20,46,-19,37,-7.6],[2.4,-1,31,-10,25,-21,15,-33,2.4,-34,-8,-28,-24],[2.2,0,31,-12,33,-24,26,-44,9,-55,-8,-57,-24,-50,-42],
  [3,127,12,128,38,127,73,91,104,92,118,110,148,122,180,160,170,207,148],[2,190,-7,172,53,180,73,207,148],[2.4,91,104,78,92,62,86,49,80,46,68,43,60]]
/** Both sides of a wall along a line, thick metres wide, as one ring. Places in a straight row are left out. */
function strip(line,thick){
  const p=line.filter((q,i)=>{if(!i||i===line.length-1)return true;const [a,b]=[line[i-1],line[i+1]],u=[q[0]-a[0],q[1]-a[1]],v=[b[0]-q[0],b[1]-q[1]];return Math.abs(u[0]*v[1]-u[1]*v[0])>.09*Math.hypot(...u)*Math.hypot(...v)})
  const n=p.map((q,i)=>{const e=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[1]-a[1])/l,(a[0]-b[0])/l]},a=i?e(p[i-1],q):e(q,p[1]),b=i<p.length-1?e(q,p[i+1]):a,k=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/k*thick/2,(a[1]+b[1])/k*thick/2]})
  return [...p.map((q,i)=>[q[0]+n[i][0],q[1]+n[i][1]]),...p.map((q,i)=>[q[0]-n[i][0],q[1]-n[i][1]]).reverse()]
}

/** Broken tops in courses of stone instead of smooth slopes. */
const steps=tops=>{const at=between(tops);return (x,z)=>{const y=at(x,z)+.3*chance(Math.round(x/.9),Math.round(z/.9),6);return Math.round(y/.62)*.62}}

function more(k,ground,p,data){
  if(data.around){
    data.around.areas=data.around.areas.filter(a=>a[0]<10);data.around.paved.fill(0);data.around.trees=data.around.trees.filter(([x,z])=>!near(x,z))
    for(const [wide,...way] of WAYS)for(let i=2;i<way.length-1;i+=2)pave(data,strip([[way[i-2],way[i-1]],[way[i],way[i+1]]],wide))
  }
  const T=carpenter(k,{stone:PALE,trim:PALE,roof:TILE}),{block,loose,pane,beams}=T,{cap}=caps(k,T),{wall}=ruins(k,ground),{roll}=k,paint=(ink,kind,draw)=>k.using({ink,kind},draw)
  const bars={bars:[2,3,'#dfe3e4'],frame:[PALE,.16],sill:false,kind:'rect',over:false}

  /* ---- The rock ---- */
  k.using({...said(['Rock','Fels'],['The core of the castle stands on bare red sandstone, up to twelve metres high on the south side. The walls follow its edge.','Der Kern der Burg steht auf nacktem rotem Sandstein, an der Südseite bis zu zwölf Meter hoch. Die Mauern folgen seiner Kante.']),ink:CLIFF,kind:ROCK},()=>{
    const line=[...CORE].reverse(),total=k.lengthOf(line),n=Math.round(total/.85),rows=11,high=between([[-10,-12,3.6],[-3,-19,2.6],[5,-23,3.4],[12,-20,3.8],[19,-17,5],[21.5,-8,5.6],[21.5,-1,4],[24,6,6.6],[24.6,15,3.6],[19,16.4,4],[14,17.4,6.2],[8,17.3,7.6],[2,18.2,7.4],[-3,17,6.4],[-7.6,14,6.6],[-14.6,20,5.4],[-22,12.6,4.6],[-18.6,6,4.8],[-12.5,1,4.4],[-11,-6,4]],2.4)
    const spot=s=>{for(let i=0;i<line.length;i++){const a=line[i],b=line[(i+1)%line.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=l+1e-6||i===line.length-1)return {x:a[0]+(b[0]-a[0])*s/l,z:a[1]+(b[1]-a[1])*s/l};s-=l}}
    const turn=area(line)>0?1:-1,shades=['#a48877','#94796b','#ad9384','#9b8274'],grid=[]
    for(let i=0;i<n;i++){
      const s=total*i/n,{x,z}=spot(s),a=spot((s-1.6+total)%total),b=spot((s+1.6)%total),l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=(b.z-a.z)/l*turn,nz=-(b.x-a.x)/l*turn,y0=FOOT(x+nx*3,z+nz*3)-1.4,y1=high(x,z)+.5*chance(x,z)
      grid.push(Array.from({length:rows+1},(_,j)=>{
        const t=j/rows,y=y0+(y1-y0)*t,bed=Math.floor(y/1.7+.4*chance(Math.floor(s/4),1)),block=Math.floor(s/2.6+.5*chance(bed,2)),out=j===rows?-.5:.35+2*(1-t)**1.3+.42*chance(block,bed,7)+.12*chance(i,j,3)-(Math.abs(y/1.7%1)<.14?.22:0)
        return [x+nx*out,y+(j&&j<rows?.12*chance(i,j,5):0),z+nz*out,shades[Math.floor((chance(block,bed,9)+1)*2)%4],s]
      }))
    }
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const a=grid[i],b=grid[(i+1)%n],u=a[0][4],w=u+total/n,q=(g,r,e)=>[e,g[r][1],g[r][3]],[A,B,C,D]=turn>0?[[a[j],q(a,j,u)],[b[j],q(b,j,w)],[b[j+1],q(b,j+1,w)],[a[j+1],q(a,j+1,u)]]:[[b[j],q(b,j,w)],[a[j],q(a,j,u)],[a[j+1],q(a,j+1,u)],[b[j+1],q(b,j+1,w)]]
      const ok=(P,Q,R)=>k.tri(P[0].slice(0,3),R[0].slice(0,3),Q[0].slice(0,3),[P[1],R[1],Q[1]]);ok(A,B,C);ok(A,C,D)
    }
  })
  for(const [x,z,r] of [[-17,22,1.4],[-9,19,1.1],[6,21,1.3],[9,20.4,.9],[-24,14,1.2],[26,-13,1.6],[30,-14.6,1.8],[33.4,-14.4,1.3],[17,-22,1.4],[23,-17,1.5]])p.rock(x,z,r,CLIFF)
  paint('#a99a86',PAVING,()=>k.solid(FLOOR,1,COURT,{under:false}))
  paint('#8b8a5c',PAVING,()=>k.solid([[-19.6,12],[-16.8,8],[-14.6,7],[-10.6,9.6],[-9.4,12.6],[-14.4,17.6]],0,4,{under:false}));paint('#8f9364',PAVING,()=>k.solid([[12.6,-18],[18,-16],[19.2,-8],[13.2,-7]],0,5.2,{under:false}))

  /* ---- Walls ---- */
  for(const [name,[thick,t]] of Object.entries(WALLS)){
    const line=[],tops=[];for(let i=0;i<t.length;i+=3){const [x,z,y]=t.slice(i,i+3);line.push([x,z]);tops.push([x,z,y||ground(x,z)+1.4])}
    const outer=name.startsWith('zw'),far=outer||name==='ring',low=['gate','threeE','threeN','nine','nineS'].includes(name)?1:undefined
    k.using({...NAMES[KIND[name]||'zwinger'],ink:far?'#ab9788':['gable','eightE','eightN','south5'].includes(name)?WARM:WALL,kind:RUBBLE},()=>wall(strip(line,thick),far?tops:steps(tops),{rag:far?.3:.14,step:far?2.2:.55,sink:far?3:2.6,foot:far||name.startsWith('fourth')?undefined:low??(within(CORE,...line[0])||name==='tall'?2:undefined),windows:HOLES[name]||[],seed:thick*7}))
  }
  // Half-round towers of the outer ring, open towards the castle.
  k.using({...NAMES.zwinger,ink:'#ab9788',kind:RUBBLE},()=>{for(const [x,z,a] of [[-27.4,-73,-25],[17,-85.4,2],[57.4,-71,38],[79.6,-45.4,62],[88.4,-4.6,110]]){const out=arc(x,z,3.4,a-105,a+105,14),inn=arc(x,z,2.3,a+105,a-105,14),h=ground(x-Math.sin(a/57.3)*4,z+Math.cos(a/57.3)*4);wall([...out,...inn],h+1.7,{rag:.35,sink:4})}})
  // Bearing buttresses beside the gate and what is left of a corner pier.
  k.using({...NAMES.gate,ink:WALL,kind:RUBBLE},()=>{for(const [r,y] of [[[[21.2,-8.6],[23.2,-8.3],[23,-6.8],[21,-6.9]],12.6],[[[21.4,-2.2],[23.4,-2],[23.4,-.4],[21.4,-.4]],11.6]])wall(r,y,{rag:.3,step:.8,foot:1})})
  k.using({...NAMES.gate,ink:'#6b5442',kind:WOOD,loose:true},()=>{const f=face([20.4,-3.2],[18.8,-2.7]);block(f,0,1.05,8.5,11,.05,-.05);const g=face([18.8,-5.8],[20.4,-5.4]);block(g,.5,1.6,8.5,11,.05,-.05)})
  k.using({...NAMES.gate,ink:WALL,kind:RUBBLE},()=>{
    const N=[[21.6,-6.9],[36.4,-9.7]],S=[[21.6,-2.6],[36.8,-5.4]],y=(x)=>8.4-Math.max(0,x-22)*.06
    wall([[21.6,-6.6],[21.6,-2.9],[36.8,-5.7],[36.4,-9.4]],(x)=>y(x),{rag:0,foot:0,windows:[[24.4,-2.6,2.8,2,3.6,'round'],[27.6,-3.2,3.4,1.7,2.8,'round']]})
    for(const [a,b] of [N,S])wall(strip([a,b],.5),(x)=>y(x)+1.05,{rag:.08,step:2.5,foot:0,windows:[[24.4,-2.4,2.8,2,3.6,'round'],[27.6,-3,3.4,1.7,2.8,'round']].filter(()=>b===S[1])})
    paint('#cdbfae',PLAIN,()=>{for(const [a,b] of [N,S])k.beam([a[0],y(a[0])+1.12,a[1]],[b[0],y(b[0])+1.12,b[1]],.68,.16)})
    for(const [x,z] of [[25.8,-2.2],[29,-2.8]])k.solid(rect(frame(x,z,100),1,1.1),1,6.4)
  })
  // The broken stair shaft on the court.
  k.using({...said(['Stair tower','Treppenturm'],['A round stair in a square block led to the houses on three sides of it.','Eine runde Treppe in einem viereckigen Block erschloss die Häuser auf drei Seiten.']),ink:WALL,kind:RUBBLE},()=>wall([[9.6,3.9],[9.8,8.1],[14.9,7.9],[14.2,3.2]],[[9.6,3.9,18.6],[9.7,8,14.6],[14.9,7.9,15.8],[14.2,3.2,18.4],[12,3.5,17.6],[12,8,14.2]],{rag:.4,step:.8,inner:[arc(12,5.7,1.45,0,360,16)],foot:2,windows:[[12.2,3.4,COURT+.05,1,2.1,'round'],[11.2,3.7,14.2,.45,1.4,'pointed'],[12.1,3.6,14.2,.45,1.4,'pointed'],[12.4,8,11.6,.5,1.1]]}))

  /* ---- Round towers ---- */
  const drumOf=(x,z,r,y0,y1,list=[],from=0)=>k.solid(arc(x,z,r,0,360,36),y0,y1,{openings:list.map(([b,y,w,h,back='dark',kind='rect'])=>[side(x,z,r,b,w).at(w/2),y,kind,w,h,.6,back]),out:from})
  k.using({...said(['North tower','Nordturm'],['The taller of the two round towers, 35 metres above the outer ward, was the watchtower. From the 1950s East German border guards kept a post on top; today visitors look from here over the Werra valley to Ludwigstein.','Der höhere der beiden Rundtürme, 35 Meter über der äußeren Burg, war der Bergfried. Seit den 1950er Jahren hatten DDR-Grenzposten oben eine Wache; heute blicken Besucher von hier über das Werratal bis zur Burg Ludwigstein.']),ink:WALL,kind:RUBBLE},()=>{
    drumOf(-2.7,-7.4,2.95,2,31,[[96,28,.35,1.1],[190,23,.4,1.1],[270,25.4,.35,1],[185,14.4,.7,1.7]]);loose(PALE,PLAIN,()=>k.cone(-2.7,-7.4,3.12,3.12,31,31.25,36))
    drumOf(-2.7,-7.4,2.9,31.2,33.4,[]);wall(arc(-2.7,-7.4,2.9,0,360,28),(x,z)=>34.5+(x<-4?.35:0),{rag:.45,step:.7,inner:[arc(-2.7,-7.4,2.05,0,360,20)],foot:33.3,sink:0})
    // Stones on the west side where a higher house joined it.
    for(let i=0;i<13;i++){const y=21+i*.72,w=.5+.35*chance(i,3);k.solid(rect(frame(-5.7-.2*chance(i,1),-6.2+.12*chance(i,2),8),.9+.3*chance(i,5),.7+w*.4),y,y+.6)}
    loose(PALE,PLAIN,()=>{k.beam([-5.4,30.2,-8.4],[-7,30.1,-9],.3);k.beam([.1,30.4,-6.5],[1.4,30.3,-6.1],.26)})
  })
  k.using({...said(['South tower','Südturm'],['It rises straight from the cliff. A cornice of stone runs around it where the upper drum steps back.','Er wächst unmittelbar aus dem Fels. Ein steinernes Gesims umläuft ihn, wo der obere Teil zurückspringt.']),ink:WARM,kind:RUBBLE},()=>{
    drumOf(-.2,15.3,3.3,1,27.8,[[205,21.6,.95,1,'pane'],[165,24.8,.9,.95,'pane'],[150,17,.8,1.2,'pane'],[200,26.2,.4,.6],[20,22.4,1,1.5],[340,18.6,.6,1],[5,14.4,1,1.5],[30,COURT+.1,1,2]]);loose('#cfb6a6',PLAIN,()=>{k.cone(-.2,15.3,3.36,3.56,27.7,27.95,36);k.cone(-.2,15.3,3.56,3.1,27.95,28.3,36)})
    drumOf(-.2,15.3,3,28,31.7,[[150,29.6,.35,.8],[30,29.2,.35,.8]]);loose('#b8a898',PLAIN,()=>k.cone(-.2,15.3,3.2,3.2,31.7,31.95,36));loose('#5e6469',IRON,()=>k.cone(-.2,15.3,2.5,2.3,31.95,32.1,24))
    p.banner(-.2,15.3,32,{h:5.4,wide:2.2,high:1.4,ink:'#c23b34',turn:80})
  })
  k.using({...NAMES.west,ink:WARM,kind:RUBBLE},()=>{k.solid(arc(-9.4,13.4,1.45,0,360,20),4,17.2,{openings:[[side(-9.4,13.4,1.45,185,.6).at(.3),15.4,'ring',.55,.55,.5,'dark']]});k.cone(-9.4,13.4,1.5,1.05,17.2,18.1,20);k.solid(arc(-18.2,7.2,1.7,200,380,12),2,19.4)
    loose(PALE,PLAIN,()=>{k.beam([-15.2,25.2,18.6],[-15.9,25.6,19.6],.6,.8);k.beam([14.6,20.4,17],[14.3,20.6,18],.55,.7);k.beam([23.6,20.6,15],[24.6,21,15.6],.6,.8);k.beam([15.4,19,16.8],[15.2,18.6,17.6],.8,.45)})})

  /* ---- Palas ---- */
  k.using({...said(['Palas','Palas'],['The house of the lords around the north tower. The family rebuilt this wing from 1838 to 1840 with a reception hall and a knights’ hall. It is the only part with a roof and holds the museum.','Das Wohnhaus der Herren am Nordturm. Die Familie baute diesen Flügel 1838 bis 1840 mit Empfangsraum und Rittersaal neu aus. Er trägt als einziger Teil ein Dach und beherbergt das Museum.']),ink:WALL,kind:RUBBLE},()=>{
    const f=facesOf(PALAS),two=(g,u,y,o)=>T.lights(g,u,y,{n:2,w:.62,h:1.4,gap:.16,back:'pane',...bars,...o}),one=(g,u,y,o)=>T.lights(g,u,y,{n:1,w:.7,h:1.2,back:'pane',...bars,...o})
    k.solid(PALAS,-1,21,{openings:[...two(f[2],4.4,17.4),...two(f[2],9.4,17.4),...two(f[2],4.4,13.2),...two(f[2],9.4,13.2),...one(f[3],2.8,13.6),...one(f[4],3.6,17.2),...one(f[4],8.2,17.2),...one(f[4],12.6,17.2),...one(f[4],4.4,12.6),...one(f[4],12.4,12.6),...two(f[5],2.4,17.6),...two(f[5],2.4,13.4),
      ...two(f[1],5.2,17.6),...two(f[1],10,17.6),...two(f[1],5.2,13.6),...two(f[1],10,13.6),[f[1].at(7.8),COURT+.05,'round',1.2,2.2,.5,'door'],...one(f[1],4,10.6)]})
    const A=[-1.3,-11.3,26.3],B=[6.4,-13.2,26.3],e=PALAS.map(q=>[...q,21]),[a,b,c,d,g,h]=e
    paint(TILE,TILES,()=>{const V=q=>[q[0],q[2],q[1]]
      const over=PALAS.map((_,i)=>[...grow(PALAS,.5)[i],20.75]),[o1,o2,o3,o4,o5,o6]=over
      for(const r of [[o1,o2,A],[o2,o3,B,A],[o3,o4,B],[o4,o5,B],[o5,o6,A,B],[o6,o1,A]]){
        const p=r.map(V),[s,t]=r,l=Math.hypot(t[0]-s[0],t[1]-s[1]),u=q=>((q[0]-s[0])*(t[0]-s[0])+(q[1]-s[1])*(t[1]-s[1]))/l,w=q=>Math.abs((q[0]-s[0])*(t[1]-s[1])-(q[1]-s[1])*(t[0]-s[0]))/l,uv=q=>[u(q),Math.hypot(w(q),q[2]-s[2])]
        for(let i=1;i<p.length-1;i++)k.tri(p[0],p[i],p[i+1],[uv(r[0]),uv(r[i]),uv(r[i+1])])
      }
      k.lid(grow(PALAS,.5),20.7,[],true)})
    loose('#4c4038',WOOD,()=>k.band(PALAS,0,k.lengthOf(PALAS),.34,.52,20.5,20.78));loose('#c06a4c',TILES,()=>{for(const [q,r] of [[A,B],[A,[...grow(PALAS,.5)[5],20.8]],[B,[...grow(PALAS,.5)[2],20.8]],[B,[...grow(PALAS,.5)[4],20.8]],[B,[...grow(PALAS,.5)[3],20.8]]])k.beam([q[0],q[2]+.05,q[1]],[r[0],r[2]+.05,r[1]],.24,.14)})
    for(const [x,z,t] of [[.4,-17.6,60],[5.8,-19.4,20]])paint('#b06a50',RUBBLE,()=>{k.solid(rect(frame(x,z,t),1.2,.85),20,25.4);loose('#6a5e55',PLAIN,()=>k.solid(rect(frame(x,z,t),.7,.4),25.4,25.5))})
    // Ivy on the north-west side.
    k.using({ink:LEAF,kind:LEAVES,loose:true},()=>{const g=f[4];for(let i=0;i<900;i++){const u=g.long*(1-roll()**1.2*.72),t=roll(),y=1.4+t*18.6;if(u<4+t*5*chance(3,i)||roll()<.12)continue;const r=.34+roll()*.3,o=.06+roll()*.16;k.polygon(Array.from({length:5},(_,j)=>{const a=j*1.2566+i,[x,z]=g.at(Math.min(g.long,u)+Math.cos(a)*r,o+.1*Math.sin(a*2));return [x,y+Math.sin(a)*r,z]}))}
      const w=face([-12.2,-1],[-11.9,5]);for(let i=0;i<260;i++){const u=roll()*6,y=3+roll()*7,r=.35+roll()*.3;k.polygon(Array.from({length:5},(_,j)=>{const a=-j*1.2566+i,[x,z]=w.at(u+Math.cos(a)*r,-.15-roll()*.2);return [x,y+Math.sin(a)*r,z]}))}})
  })

  /* ---- Houses below the rock ---- */
  /** A hipped, gabled or lean-to roof over four corners: ridge from and to, heights of eaves and ridge. */
  const lid=(r,y,[a,b],top,ink=TILE)=>{const e=grow(r,.55).map(q=>[q[0],q[1],y-.25]),A=[...a,top],B=b?[...b,top]:null;cap(B?[[e[0],e[1],B,A],[e[1],e[2],B],[e[2],e[3],A,B],[e[3],e[0],A]]:e.map((q,i)=>[q,e[(i+1)%4],A]),y-.3,{ink,over:0})}
  k.using({...said(['Houses at the way up','Häuser am Aufgang'],['Two stone houses at the bend of the road, where the second gate once closed the way.','Zwei Steinhäuser an der Kehre der Straße, wo einst das zweite Tor den Weg verschloss.']),ink:WALL,kind:RUBBLE},()=>{
    let f=facesOf(LODGE);k.solid(LODGE,-11,-3.4,{openings:[...[2.6,6.4,10.2].flatMap(u=>T.lights(f[1],u,-6,{n:2,w:.55,h:1.2,gap:.14,back:'pane',...bars})),...[3,8,12].flatMap(u=>T.lights(f[0],u,-5.6,{n:1,w:.7,h:1.1,back:'pane',...bars})),[f[3].at(6.4),-5.7,'segment',1.6,2,.4,'door'],...[4,10].flatMap(u=>T.lights(f[2],u,-6.4,{n:1,w:.7,h:1.1,back:'pane',...bars}))]})
    lid(LODGE,-3.3,[[38.7,28]],2.3)
    f=facesOf(BARN);k.solid(BARN,-11,-3.4,{openings:[[f[2].at(3),-6.4,'segment',1.4,2.1,.4,'door'],...[6.5,9.6].flatMap(u=>T.lights(f[2],u,-5.7,{n:1,w:.8,h:1.1,back:'pane',...bars})),...[3,7].flatMap(u=>T.lights(f[1],u>4?3.6:1.5,-5.9,{n:1,w:.7,h:1.1,back:'pane',...bars}))]})
    const [a,b,c,d]=grow(BARN,.45);cap([[[...a,-.9],[...b,-.9],[...c,-3.4],[...d,-3.4]]],-3.5,{ink:TILE,over:0,skirt:{ink:WALL,kind:RUBBLE}})
  })
  /** A house with a saddle roof: middle, length, width, turn of the ridge, ground, eaves, ridge, colour of the tiles seen from above. */
  function house(x,z,l,w,t,g,e,top,ink,{timber=roll()<.4,ink:own=['#e6dfd0','#ddd3bf','#e9e5da','#d6c3a5'][Math.floor(roll()*4)],hip=0}={}){
    const f=frame(x,z,t),r=rect(f,l,w),q=area(r)<0?r:[...r].reverse(),F=facesOf(q),low=Math.min(...r.map(c=>ground(...c)))-1,base=Math.max(...r.map(c=>ground(...c)),g)+.4,rows=e-base>4.6?[base+.8,base+3.4]:[Math.min(base+.9,e-1.9)]
    const [R,G,B]=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16)),tile='#'+[R*.5+88,G*.42+36,B*.38+26].map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),open=[]
    for(const h of F){const n=Math.max(1,Math.round(h.long/3.1));for(const y of rows)for(let i=0;i<n;i++)if(y+1.35<e)open.push(...T.lights(h,h.long*(i+.5)/n,y,{n:1,w:.95,h:1.2,back:'pane',bars:[2,2,'#ece9e2'],frame:['#efebe2',.12],sill:false,kind:'rect',over:false,deep:.2}))}
    k.using({ink:own,kind:PLASTER,loose:true},()=>k.solid(q,low,e,{openings:open}))
    if(timber&&e-base>2.4)for(const h of F){const n=Math.max(2,Math.round(h.long/3.1)),y=Math.max(base+.1,e-2.7),posts=Array.from({length:n+1},(_,i)=>[h.long*i/n]).flat();beams(h,0,h.long,y,e,posts,{ink:'#5a4334',w:.17,rails:[.32]})}
    k.using({ink:tile,kind:TILES,loose:true},()=>k.roof(f,l,w,e-.05,top-e,{over:.45,hip,gable:{ink:own,kind:PLASTER}}))
    k.using({ink:'#a8705a',kind:PLAIN,loose:true},()=>k.solid(rect(frame(...[x+f.ux*l*.2,z+f.uz*l*.2],t),.7,.6),top-1.2,top+.9))
  }
  k.using(said(['Rimbach','Rimbach'],['The village below the castle, today part of Bornhagen. Many of its houses are half-timbered.','Das Dorf unter der Burg, heute ein Teil von Bornhagen. Viele seiner Häuser sind Fachwerkbauten.']),()=>{
    for(const v of VILLAGE)house(...v)
    house(75.6,24.6,10.4,9.4,64,-13,-6.4,-1.4,'#b86450',{timber:true,ink:LIME,hip:3});house(72.4,27.6,8,6.6,154,-13,-7.2,-3,'#c06a50',{timber:true,ink:LIME});house(84,16.6,6,4.6,150,-12.5,-10,-7.6,'#8a6456',{timber:true,ink:LIME})
    house(63.4,12.6,6.6,2.6,62,-4,-2.2,-1.1,'#c0664a',{timber:false,ink:'#a8917f'})
  })

  /* ---- Church ---- */
  k.using({...said(['Church of St Mary','Kirche St. Marien'],['The church below the castle has two slender spires side by side on one broad tower with a half-timbered belfry.','Die Kirche unter der Burg trägt zwei schlanke Spitzen nebeneinander auf einem breiten Turm mit Glockengeschoss aus Fachwerk.']),ink:'#b8a088',kind:RUBBLE},()=>{
    const y=-25.4,nave=[[15,65.2],[15,76],[36,77.2],[36,66.4]],choir=[[36,67.6],[36,76.2],[39.6,75.4],[40.6,71.9],[39.8,68.4]]
    let f=facesOf(nave);const tall=(g,u)=>T.lights(g,u,y+2.7,{n:1,w:1,h:2.6,kind:'pointed',back:'pane',sill:true,over:false})
    k.solid(nave,y-3,-19.4,{openings:[...[3.5,8,12.5,17].flatMap(u=>tall(f[1],u)),...[3.5,8,12.5,17].flatMap(u=>tall(f[3],u))]})
    const N=grow(nave,.4).map(q=>[...q,-19.6]),a=[15,70.6,-15],b=[36,71.8,-15];cap([[N[0],N[1],a],[N[1],N[2],b,a],[N[2],N[3],b],[N[3],N[0],a,b]].slice(1).concat([[N[0],N[1],a]]),-19.7,{ink:TILE,over:0,skirt:{ink:'#b8a088',kind:RUBBLE}})
    f=facesOf(choir);k.solid(choir,y-3,-20.2,{openings:f.slice(1,4).flatMap(g=>g.long>2.4?tall(g,g.long/2):[])});const C=grow(choir,.4).map(q=>[...q,-20.4]),top=[36.4,71.9,-16.4];cap(C.map((q,i)=>[q,C[(i+1)%5],top]),-20.5,{ink:TILE,over:0})
    f=facesOf(TOWER);k.solid(TOWER,y-3,-13.4,{openings:[...tall(f[0],5.3),...f.flatMap(g=>[[g.at(g.long/2),-16.4,'slit',.35,1.1,.5]])]})
    const up=grow(TOWER,.18),g=facesOf(up);k.using({ink:'#efe7dc',kind:PLASTER},()=>k.solid(up,-13.4,-10.6,{openings:g.flatMap(h=>(h.long>8?[.3,.7]:[.5]).map(t=>[h.at(h.long*t),-12.5,'rect',1.5,1.1,.3,'dark']))}))
    for(const h of g){const n=h.long>8?5:3;beams(h,0,h.long,-13.4,-10.6,Array.from({length:n+1},(_,i)=>h.long*i/n),{ink:'#8c3b34',w:.18,rails:[.3],struts:n>3?{0:1,4:-1}:{}})}
    const E=grow(TOWER,.6).map(q=>[...q,-10.7]),R=[[12.5,64.6,-8.6],[12.5,73.6,-8.6]];cap([[E[0],E[1],R[1],R[0]],[E[1],E[2],R[1]],[E[2],E[3],R[0],R[1]],[E[3],E[0],R[0]]],-10.8,{ink:'#4b5058',over:0})
    for(const z of [67.2,71.2]){loose('#434852',SLATE,()=>{k.cone(12.5,z,1.75,.95,-9.7,-7.4,8);k.cone(12.5,z,.95,0,-7.4,4.6,8)});loose('#c9a24c',IRON,()=>{k.cone(12.5,z,.05,.05,4.3,6.2,5);k.cone(12.5,z,.22,.22,4.7,5,8)})}
    loose('#5a5550',WOOD,()=>k.solid(rect(frame(29.5,71.4,90),1.1,1.1),-15.8,-13.4));loose('#434852',SLATE,()=>k.cone(29.5,71.4,.9,0,-13.4,-9.4,8))
  })
  for(const [x,z] of [[2,0],[6,-2],[9,1],[16,-3],[17,9],[19,11],[26,-5],[-14,-22],[-22,-26],[30,-8],[8,20],[13,19.6]])p.person(x,z,roll()*360,{coat:['#4f6a86','#9a5a45','#6d7a4a','#c9a96a'][Math.floor(roll()*4)],y:within(FLOOR,x,z)?COURT:x>22&&z>-9&&z<-3?8.2:ground(x,z)})
  for(const [x,z,h] of [[-5,-29,21],[1,-31,19],[8,-32,20],[14,-30,17]])p.tree(x,z,{kind:'fir',h,ink:'#35502f'})
  // Shrubs that grow on the ledges of the cliff and in the ditch.
  for(const [x,z,y,h] of [[5,18.6,4.5,2.6],[7.5,18.8,3.6,3],[10,18.6,4,2.8],[12.6,18.6,3,2.4],[8.8,17.8,6.8,1.6],[3.6,18.6,5.8,1.5],[-20.4,15.6,2,2],[-3.6,17.8,1.4,1.6],[25,10,6.6,1.8],[27.6,2,4,2],[29,0,3.6,1.7]])p.tree(x,z,{kind:'bush',h,y,ink:roll()<.5?'#6f7d3e':'#5d7238'})
}

export const castle=surveyed({
  id:'hanstein',office:'thhe',region:'werra',survey:170,name:['Hanstein Castle','Burg Hanstein'],place:['Bornhagen, Thuringia','Bornhagen, Thüringen'],spot:[9.940192,51.339264],zero:398,reach:110,farthest:1400,
  soil:{uGrass:'#64803f',uDry:'#7f8a4e',uSoil:'#7d6b58',uRock:'#a08a7c',uTree:'#3f5a31'},sun:[205,40],
  stages:[[2025,['Today','Heute'],['The ruin of today: two round towers, broken walls on red sandstone and one wing with a roof.','Die heutige Ruine: zwei Rundtürme, gebrochene Mauern auf rotem Sandstein und ein Flügel mit Dach.']]],
  home:[[4,8,4],158,14,118],mini:{view:[[8,6,0],158,26,136],foot:-6},table:[4,0,62,160],
  sights:[
    [['Hanstein, and Ludwigstein across the Werra','Hanstein und jenseits der Werra Ludwigstein'],[-2,20,6],52,14,150,undefined,[120,40]],
    [['South side above the cliff','Südseite über dem Fels'],[2,11,14],196,2,52],[['Bridge and fifth gate','Brücke und fünftes Tor'],[16,13,-6],72,9,34],[['Inner court','Innerer Hof'],[4,13,-1],112,44,46],[['Palas and north tower','Palas und Nordturm'],[-2,16,-12],318,7,56],
    [['Fourth gate','Viertes Tor'],[-31,3,-1],352,8,34],[['From the village','Vom Dorf'],[20,2,20],138,6,190],[['Church of St Mary','Kirche St. Marien'],[20,-14,68],150,14,62],[['From above','Von oben'],[6,4,-10],170,58,210]],
  story:[
    ['A castle on this hill is first named in 1070, when King Henry IV had it destroyed in his war against Otto of Northeim. It was rebuilt soon after. In 1209 it came to the archbishops of Mainz.','Eine Burg auf diesem Berg wird zuerst 1070 genannt, als König Heinrich IV. sie im Krieg gegen Otto von Northeim zerstören ließ. Bald darauf wurde sie wieder aufgebaut. 1209 kam sie an die Erzbischöfe von Mainz.'],
    ['In 1308 Archbishop Peter of Aspelt allowed the brothers Heinrich and Lippold von Hanstein to build a new castle of stone at their own cost. Work went on until about 1414. The family held the castle for centuries and often fought with its neighbours; across the valley the landgrave of Hesse built Ludwigstein against them.','1308 erlaubte Erzbischof Peter von Aspelt den Brüdern Heinrich und Lippold von Hanstein, auf eigene Kosten eine neue Burg aus Stein zu bauen. Gebaut wurde bis etwa 1414. Die Familie hielt die Burg über Jahrhunderte und lag oft im Streit mit den Nachbarn; auf der anderen Seite des Tals baute der Landgraf von Hessen gegen sie den Ludwigstein.'],
    ['It was plundered in the Thirty Years’ War, in 1632, and stood empty by 1683. From 1838 to 1840 the family rebuilt one wing for its meetings.','Im Dreißigjährigen Krieg wurde sie 1632 geplündert, 1683 stand sie leer. Von 1838 bis 1840 baute die Familie einen Flügel für ihre Treffen neu aus.'],
    ['From 1945 the castle lay on the border between the Soviet and the American zone, later between the two German states. East German border guards kept a post on the north tower, and nobody else could visit. Since 1989 the ruin has been secured and opened. Scenes of the film “The Physician” were shot here in 2012.','Seit 1945 lag die Burg an der Grenze zwischen sowjetischer und amerikanischer Zone, später zwischen den beiden deutschen Staaten. DDR-Grenzposten hielten auf dem Nordturm Wache, Besucher durften nicht hinein. Seit 1989 wird die Ruine gesichert und ist wieder offen. 2012 entstanden hier Szenen des Films „Der Medicus“.']],
  about:['The outlines of the walls were read off an aerial picture and an old ground plan, their broken tops off the official surface model of one metre, and windows, gates and rock follow photographs. Small heights of windows are estimates, and the backs of a few walls that no photograph shows are left plain. The ground beyond the castle to the north and east was derived from the shaded relief of Thuringia and can be several metres off. Houses of the village have their real place, size and height, but windows and timbers by rule. Ludwigstein lies 2.9 km away and is drawn at its true place.','Die Grundrisse der Mauern wurden aus einem Luftbild und einem alten Grundriss abgelesen, ihre gebrochenen Kronen aus dem amtlichen Oberflächenmodell mit einem Meter Raster; Fenster, Tore und Fels folgen Fotografien. Einzelne Fensterhöhen sind geschätzt, und wo kein Foto eine Wand von hinten zeigt, ist sie glatt. Das Gelände nördlich und östlich der Burg wurde aus dem schattierten Relief Thüringens abgeleitet und kann einige Meter abweichen. Die Häuser des Dorfes haben ihren wahren Ort, ihre Größe und Höhe, Fenster und Fachwerk aber nach Regeln. Der Ludwigstein liegt 2,9 km entfernt und steht an seinem wahren Ort.'],
  sources:[['Burgenwelt: Hanstein Castle (in German)','https://burgenwelt.org/deutschland/hanstein/burgenwelt-hanstein-deutschland.pdf'],['Board at the castle, after Josef Keppler, 2008 (in German)','https://www.lg-uder.de/fileadmin/Dateiablage/Sonstige/Panoramatafeln/Die_Burg_Hanstein.pdf']],
  look:{wall:['#ddd3c2',PLASTER],roof:['#a5563f']},clear:near,land:(x,z,natural)=>within(HILL,x,z)?FOOT(x,z):natural,more
})
