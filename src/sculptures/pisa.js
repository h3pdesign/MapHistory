import * as T from 'three'
import {block,flipped,loadRelief,loadStatues,many,merged,moulding,reliefWall,slab,solid,stone} from './kit.js'

// The pulpit of Nicola Pisano, a hexagon on seven columns, 4.65 m high. Its sides look to 0 (+z), 60, … degrees, its corners stand between them.
// The side at 180 is open for the stairs. Every relief is 85 by 113 cm.
const SIDE=1.42,FLOOR=3.5,RAD=Math.PI/180
const go=(angle,out,y,across=0)=>[Math.sin(angle*RAD)*out+Math.cos(angle*RAD)*across,y,Math.cos(angle*RAD)*out-Math.sin(angle*RAD)*across]
const corners=deep=>Array.from({length:6},(_,i)=>{const [x,,z]=go(i*60-150,deep/Math.cos(30*RAD),0);return [x,z]})
const turned=rows=>new T.LatheGeometry(rows.map(([r,y])=>new T.Vector2(r,y)),28)
/** The opening of a trefoil arch: three circles that meet in points. */
function trefoil(){
  const lobes=[[-.285,.03],[0,.27],[.285,.03]],r=.232,p=[[-.517,-.02]]
  for(let a=180;a>=0;a-=4){
    const d=[Math.cos(a*RAD),Math.sin(a*RAD)];let far=0
    for(const [x,y] of lobes){const oy=y-.1,b=d[0]*x+d[1]*oy,c=x*x+oy*oy-r*r,q=b*b-c;if(q>=0)far=Math.max(far,b+Math.sqrt(q))}
    p.push([d[0]*far,.1+d[1]*far])
  }
  return [...p,[.517,-.02]].map(([x,y])=>new T.Vector2(x,y))
}
export async function build(){
  const [relief,statues]=await Promise.all([loadRelief('pisa'),loadStatues('pisa-statues')]),group=new T.Group()
  const marble=stone({colour:'#d8cbb0',stain:'#8f7a58',fine:5}),carved=stone({colour:'#ddd0b6',stain:'#8f7a58',carved:relief.normals,fine:5}),red=stone({colour:'#84584b',stain:'#5c3a32',rough:.45,fine:6}),lions=stone({colour:'#b3a992',stain:'#6c6250',fine:6}),wood=stone({colour:'#4a3222',stain:'#2b1b12',rough:.6,fine:6})
  const shades=[['#3f4540','#23282a'],['#7f7d6c','#4d4d42'],['#76604a','#4d3527'],['#5f4b44','#3d2f2b'],['#74746a','#45463f'],['#4e574c','#2c332d'],['#62645b','#3b3d38']].map(([colour,stain])=>stone({colour,stain,rough:.34,grain:3,fine:7}))
  const add=(...list)=>group.add(...list)
  const [charity,fortitude,prudence,faith,baptist,angel,prophet,seer,lion,eagle,man,beast,capital]=statues
  // Columns: every second one stands on a lion.
  const places=[-30,30,90,150,210,270].map((a,i)=>({a,low:i%2?0:1,shade:shades[i]}))
  const foot=y=>[turned([[.3,y],[.3,y+.05],[.27,y+.06],[.285,y+.1],[.27,y+.14],[.22,y+.15],[.205,y+.19],[.22,y+.22],[.225,y+.25],[.2,y+.28],[.165,y+.3],[.158,y+.33]])]
  for(const {a,low,shade} of places){
    const [x,,z]=go(a,SIDE,0),y=low?.87:.13
    add(...foot(y).map(g=>{const m=solid(g,marble);m.position.set(x,0,z);if(low)m.scale.set(.86,1,.86);return m}))
    if(!low){const g=turned([[.36,0],[.36,.1],[.33,.13]]);const m=solid(new T.CylinderGeometry(.33,.36,.13,8).translate(0,.065,0),marble);g.dispose();m.position.set(x,0,z);add(m)}
    const shaft=solid(new T.CylinderGeometry(.128,.145,2.22-y-.32,32).translate(0,(2.22+y+.32)/2,0),shade);shaft.position.set(x,0,z);add(shaft)
  }
  add(many(lion,lions,[-30,90,210].map(a=>[...go(a,SIDE-.02,0),a-90])))
  const middle=solid(new T.CylinderGeometry(.128,.145,1.66,32).translate(0,1.39,0),shades[6]),drum=solid(turned([[.4,0],[.4,.06],[.24,.08],[.2,.4],[.2,.42],[.25,.45],[.25,.49],[.2,.52],[.17,.56]]),marble);add(middle,drum)
  add(many(man,lions,[0,120,240].map(a=>[...go(a+30,.27,.05),a+30,1.25])),many(beast,lions,[60,180,300].map(a=>[...go(a+30,.29,.05),a+30,1.25])))
  const tops=[...places.map(({a})=>[...go(a,SIDE,2.2),a,.38]),[0,2.2,0,30,.38]];add(many(capital,marble,tops))
  add(many(merged([block(-.255,.255,2.585,2.61,-.255,.255),block(-.275,.275,2.61,2.645,-.275,.275)]),marble,tops.map(([x,,z,a])=>[x,0,z,a])))
  // Trefoil arches with a prophet on either side of each, piers with Virtues before them.
  const arch=new T.Shape([[-SIDE/2,0],[-.53,0]].map(p=>new T.Vector2(...p)));arch.absarc(0,0,.53,Math.PI,0,true);arch.lineTo(SIDE/2,0);arch.lineTo(SIDE/2,.64);arch.lineTo(-SIDE/2,.64)
  const cusps=new T.Shape([...new T.Path().absarc(0,0,.54,Math.PI,0,true).getPoints(32),...trefoil().reverse()])
  cusps.holes=[-1,1].map(e=>new T.Path().absarc(e*.32,.345,.05,0,Math.PI*2,true))
  const cut=(shape,z,deep)=>new T.ExtrudeGeometry(shape,{depth:deep,bevelEnabled:false,curveSegments:32}).translate(0,2.645,z)
  const ring=(r,thick,z)=>{const g=new T.TorusGeometry(r,thick,8,48,Math.PI).translate(0,2.645,z).toNonIndexed();return g}
  const half=merged([cut(arch,1.13,.2),cut(cusps,1.19,.07),ring(.545,.022,1.335),ring(.5,.016,1.31)].map(g=>{const f=g.index?g.toNonIndexed():g;f.deleteAttribute('uv');return f}))
  const faces=[-120,-60,0,60,120,180];add(many(half,marble,faces.map(a=>[0,0,0,a])))
  add(many(block(-.13,.13,2.645,3.285,-.17,.14),marble,places.map(({a})=>[...go(a,SIDE,0),a])))
  add(many(prophet,marble,faces.map(a=>[...go(a,1.375,2.93,-.49),a,.72])),many(flipped(seer),marble,faces.map(a=>[...go(a,1.375,2.93,.49),a,.72])))
  for(const [g,a] of [[charity,-150],[fortitude,-90],[faith,-30],[angel,30],[baptist,90],[prudence,150]])add(many(g,marble,[[...go(a,SIDE+.165,2.645),a]]))
  // The floor with its cornice, open to the stairs.
  const out=o=>corners(o).reverse()
  add(solid(moulding(out(1.35),[[-.3,3.28],[.0,3.28],[.02,3.3],[.02,3.33],[.05,3.36],[.05,3.4],[.08,3.42],[.11,3.47],[.11,FLOOR],[-.3,FLOOR]],true),marble),solid(slab(out(1.1),3.29,[],false),marble),solid(slab(out(1.2),FLOOR-.01),marble))
  const beads=[];for(const a of faces)for(let i=-13;i<=13;i++)beads.push([...go(a,1.395,3.345,i*.056),a]);add(many(new T.SphereGeometry(.021,8,6),marble,beads))
  // The reliefs in frames of red marble, and three red columns at every corner.
  const names=[-120,-60,0,60,120],low=FLOOR+.05,high=.85,long=1.13
  names.forEach((a,i)=>{
    const [x,,z]=go(a,1.255,0,-long/2),way=go(a+90,1,0);add(solid(reliefWall(relief,{corner:[x,low,z],way:[way[0],way[2]],long,high,rows:[(i/3|0)/2,((i/3|0)+1)/2],from:i%3/3,to:(i%3+1)/3,deep:.8*long/4.6,step:.0095}),carved))
  })
  add(many(merged([block(-.66,.66,FLOOR,FLOOR+.95,1.12,1.25),block(-.66,.66,FLOOR,low,1.24,1.4),block(-.66,-long/2,low,low+high,1.24,1.36),block(long/2,.66,low,low+high,1.24,1.36)]),marble,names.map(a=>[0,0,0,a])))
  add(many(merged([block(-.6,.6,low-.022,low,1.3,1.415),block(-.6,.6,low+high,low+high+.03,1.24,1.4)]),red,names.map(a=>[0,0,0,a])))
  const rods=[],heads=[],feet=[];for(const a of [-150,-90,-30,30,90,150])for(const [o,c] of [[1.565,0],[1.5,-.085],[1.5,.085]]){const p=go(a,o+(a===90?.06:0),FLOOR,c);(a===90?[]:rods).push([...p,a]);heads.push([p[0],a===90?FLOOR+.36:FLOOR+.78,p[2],a,.12]);feet.push([...p,a]);if(a===90)add(solid(new T.CylinderGeometry(.036,.038,.32,18).translate(p[0],FLOOR+.21,p[2]),red))}
  add(many(new T.CylinderGeometry(.036,.038,.74,18).translate(0,.42,0),red,rods),many(capital,marble,heads),many(turned([[.062,0],[.062,.02],[.055,.03],[.057,.045],[.045,.055],[.04,.07]]),marble,feet))
  add(many(block(-.15,.15,FLOOR,FLOOR+.9,-.16,.03),marble,[-150,-90,-30,30,90,150].map(a=>[...go(a,1.47,0),a])))
  const rail=corners(1.28).reverse(),cornice=[[-.16,4.4],[.09,4.4],[.1,4.43],[.13,4.45],[.13,4.48],[.17,4.52],[.19,4.56],[.19,4.6],[-.16,4.6],[-.16,4.4]];add(solid(moulding(rail,cornice),red))
  add(many(merged([block(-.19,.19,4.41,4.46,-.2,.13),block(-.22,.22,4.46,4.54,-.22,.16),block(-.24,.24,4.54,4.63,-.24,.19)]),red,[-150,-90,-30,30,150].map(a=>[...go(a,1.5,0),a])))
  // St John's eagle under the desk.
  const e=go(90,1.6,0);add(solid(merged([block(e[0]-.17,e[0]+.15,FLOOR+.48,FLOOR+.55,-.19,.19),block(e[0]-.19,e[0]+.17,FLOOR+.55,FLOOR+.6,-.21,.21)]),marble),many(eagle,marble,[[e[0],FLOOR+.6,e[2],90]]))
  const desk=solid(new T.BoxGeometry(.46,.04,.6),red);desk.position.set(e[0]-.12,4.72,0);desk.rotation.z=.36;add(desk,solid(block(e[0]-.34,e[0]-.1,4.58,4.68,-.14,.14),red))
  // The wooden ladder of today at the open side.
  const steps=[];for(let i=0;i<12;i++){const t=(i+1)/13;steps.push(block(-.3,.3,t*3.45-.015,t*3.45+.015,-2.35+t*1.2-.06,-2.35+t*1.2+.06))}
  for(const x of [-.32,.32]){const g=new T.BoxGeometry(.05,3.78,.11).rotateX(Math.atan2(1.2,3.45)).translate(x,1.76,-1.75).toNonIndexed();g.deleteAttribute('uv');steps.push(g)}
  add(solid(merged(steps),wood))
  const view=(a,d=3.6,y=4)=>({eye:go(a,1.3+d,y),at:go(a,1.25,3.95)})
  return {group,box:new T.Box3(new T.Vector3(-1.85,0,-1.9),new T.Vector3(1.85,4.75,1.85)),look:[22,6,1.12],level:'reconstructed',
    note:['The pulpit is 4.65 m high, the reliefs measure 85 by 113 cm, the Virtues about 56 to 58 cm. All other measures are read off photographs. The scenes stand in their real order, and who appears where follows the originals. The figures themselves are carved anew and are not copies. Which Virtue stands at which corner, the marble of the rear columns and the ladder are simplified.',
      'Die Kanzel ist 4,65 m hoch, die Reliefs messen 85 mal 113 cm, die Tugenden etwa 56 bis 58 cm. Alle anderen Maße sind an Fotografien abgelesen. Die Szenen stehen in ihrer wirklichen Reihenfolge, und wer wo erscheint, folgt den Originalen. Die Figuren selbst sind neu geformt und keine Kopien. Welche Tugend an welcher Ecke steht, der Marmor der hinteren Säulen und die Leiter sind vereinfacht.'],
    sources:[['Web Gallery of Art','https://www.wga.hu/html_m/p/pisano/nicola/1pisa/index.html'],['Victoria and Albert Museum','https://collections.vam.ac.uk/item/O127948/pulpit-pisano-nicola/'],['ItalianRenaissance.org','http://www.italianrenaissance.org/nicola-pisanos-baptistery-pulpit-pisa/']],
    stops:[
      {name:['Lions carry the columns','Löwen tragen die Säulen'],text:['Every second column stands on the back of a lion with its prey. The shafts are of different stones, red, green and grey.','Jede zweite Säule steht auf dem Rücken eines Löwen mit seiner Beute. Die Schäfte sind aus verschiedenen Steinen, rot, grün und grau.'],eye:go(48,6.4,1.5),at:go(62,.9,.95)},
      {name:['Trefoil arches and Virtues','Dreipassbögen und Tugenden'],text:['The arches with three lobes are Gothic, the figures look back to Rome. Virtues and saints stand over the capitals, prophets sit in the corners above the arches.','Die Bögen mit drei Pässen sind gotisch, die Figuren blicken auf Rom zurück. Über den Kapitellen stehen Tugenden und Heilige, in den Zwickeln sitzen Propheten.'],eye:go(18,4.4,2.7),at:go(10,1.35,2.95)},
      {name:['Fortitude as Hercules','Die Stärke als Herkules'],text:['A naked hero in a church, in 1260. Nicola gave the Virtue of Fortitude the body of an ancient Hercules, with a lion cub on the shoulder.','Ein nackter Held in einer Kirche, im Jahr 1260. Nicola gab der Tugend der Stärke den Körper eines antiken Herkules, mit einem jungen Löwen auf der Schulter.'],eye:go(-84,3.5,3.05),at:go(-90,1.5,2.95)},
      {name:['Nativity','Geburt Christi'],text:['Four moments in one picture: the angel comes to Mary, the child lies in the crib, the midwives bathe it, the shepherds hear the news. Mary rests in the middle like a Roman matron.','Vier Augenblicke in einem Bild: Der Engel kommt zu Maria, das Kind liegt in der Krippe, die Ammen baden es, die Hirten hören die Botschaft. Maria ruht in der Mitte wie eine römische Matrone.'],...view(-120)},
      {name:['Adoration of the Magi','Anbetung der Könige'],text:['The kings kneel before Mary, their horses wait on the left. Nicola knew Roman sarcophagi, which stood in Pisa.','Die Könige knien vor Maria, ihre Pferde warten links. Nicola kannte römische Sarkophage, die in Pisa standen.'],...view(-60)},
      {name:['Presentation in the Temple','Darbringung im Tempel'],text:['Old Simeon takes the child into his arms. The heads stand close together, one row behind the other.','Der alte Simeon nimmt das Kind in die Arme. Die Köpfe stehen dicht beieinander, eine Reihe hinter der anderen.'],...view(0)},
      {name:['Crucifixion','Kreuzigung'],text:['Mary faints on the left into the arms of the women. On the right those who mocked draw back in fear.','Links sinkt Maria ohnmächtig in die Arme der Frauen. Rechts weichen die Spötter erschrocken zurück.'],...view(60)},
      {name:['Last Judgement','Jüngstes Gericht'],text:['Christ sits in the middle above. The saved stand on his right, on his left the damned are dragged to the devil. Below this side stands the inscription with Nicola’s name and the year 1260.','Oben in der Mitte sitzt Christus. Zu seiner Rechten stehen die Geretteten, zu seiner Linken werden die Verdammten zum Teufel gezerrt. Unter dieser Seite steht die Inschrift mit Nicolas Namen und dem Jahr 1260.'],...view(120)},
      {name:['The eagle','Der Adler'],text:['The eagle of St John carries the desk for the book. From here the Gospel was read.','Der Adler des Johannes trägt das Pult für das Buch. Von hier wurde das Evangelium gelesen.'],eye:go(68,4.4,4.5),at:go(88,1.5,4.3)}],
    dispose(){group.traverse(o=>{o.geometry?.dispose();o.dispose?.()});for(const x of [marble,carved,red,lions,wood,...shades])x.dispose();relief.normals.image.close?.();relief.normals.dispose()}}
}
