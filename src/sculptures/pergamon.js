import * as T from 'three'
import {block,ionic,loadRelief,loadStatues,many,merged,moulding,reliefWall,slab,solid,stone} from './kit.js'

// The Great Altar of Pergamon as it may have stood about 170 BCE. The stairs lead up from +z (west), north is -x. The plan is made of
// bays of 1.408 m between the columns and thirteen wider ones above the stairs (Hoepfner), the steps are 24.
const BAY=1.408,RISE=.2604,TREAD=.4,FLOOR=24*RISE,COLUMN=2.66,AX=10.5*BAY,FRONT=13.35,BACK=FRONT-19*BAY,IN=AX-3*BAY,CROSS=FRONT-5*BAY,OUT=.75
const FX=AX+OUT,FZ=FRONT+OUT,FB=BACK-OUT,IX=IN-OUT,FOOT=2.84,HIGH=2.3
const wing=x=>[[-x[2],CROSS],[-x[2],x[1]],[-x[0],x[1]],[-x[0],x[3]],[x[0],x[3]],[x[0],x[1]],[x[2],x[1]],[x[2],CROSS]]
export async function build(){
  const [relief,statues]=await Promise.all([loadRelief('pergamon'),loadStatues('pergamon-roof')])
  const marble=stone(),walls=stone({joints:[1.408,.5]}),steps=stone({colour:'#ddd4c2',joints:[1.9,RISE]}),carved=stone({colour:'#e9e0cd',carved:relief.normals}),roof=stone({colour:'#b9a184',stain:'#8b6a4c',joints:[.7,.7]}),ash=stone({colour:'#5c544b',stain:'#2f2a26'})
  const group=new T.Group(),add=(...list)=>group.add(...list)
  const foot=wing([FX,FZ,IX,FB]),ring=o=>{const x=AX+o,z=FRONT+o,i=IN-o,b=BACK-o,c=CROSS+o;return [[-i,c],[-i,z],[-x,z],[-x,b],[x,b],[x,z],[i,z],[i,c]]}
  // Four steps all round, then the base, the frieze and its cornice.
  const krepis=[];for(let i=0;i<4;i++){const o=2.29-i*TREAD;krepis.push([o,i*RISE],[o,(i+1)*RISE])}
  add(solid(moulding(foot,[...krepis,[.6,4*RISE]]),steps))
  const base=[[.66,1.04],[.66,1.14],[.7,1.17],[.7,1.23],[.62,1.27],[.58,1.32],[.5,1.36],[.42,1.4],[.42,2.52],[.45,2.55],[.52,2.58],[.55,2.64],[.62,2.67],[.62,2.76],[.54,2.8],[.44,2.82],[.4,FOOT],[-.02,FOOT]]
  add(solid(moulding(foot,base),walls))
  const lid=FOOT+HIGH,crown=[[0,lid-.02],[.05,lid],[.07,lid+.06],[.16,lid+.08],[.16,lid+.2],[.5,lid+.2],[.52,lid+.18],[.56,lid+.2],[.56,lid+.31],[.62,lid+.35],[.7,lid+.44],[.72,lid+.5],[-.33,lid+.56],[-.33,FLOOR-.06],[-.3,FLOOR-.04],[-.3,FLOOR]]
  add(solid(moulding(foot,crown),walls))
  const teeth=(path,o,y,s)=>path.slice(0,-1).flatMap(([x,z],i)=>{const [u,v]=path[i+1],l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l,n=Math.floor(l/(s*1.75));return Array.from({length:n},(_,k)=>{const t=(k+.5)*l/n;return [x+a*t+b*o,y,z+b*t-a*o,Math.atan2(b,-a)*180/Math.PI]})})
  add(many(block(-.05,.05,0,.1,-.04,.08),marble,teeth(foot,.17,lid+.09,.1)))
  // The great frieze: where each wall begins, seen from outside, and the row and part of the picture that belongs to it.
  const row=i=>[i/5,(i+1)/5],w=31.2,wall=(corner,way,long,i,from)=>solid(reliefWall(relief,{corner,way,long,high:HIGH,rows:row(i),from:from/w,to:(from+long)/w,deep:.6}),carved)
  const s=FX-IX,side=5.65
  add(wall([FX,FOOT,FB],[-1,0],2*FX,0,0),wall([-FX,FOOT,FB],[0,1],FZ-FB,1,0),wall([FX,FOOT,FZ],[0,-1],FZ-FB,2,0),
    wall([-FX,FOOT,FZ],[1,0],s,3,0),wall([-IX,FOOT,FZ],[0,-1],side,3,s),wall([IX,FOOT,FZ-side],[0,1],side,3,s+side),wall([IX,FOOT,FZ],[1,0],s,3,s+2*side))
  // The stairs between the wings.
  const start=FZ+2.29,flight=[];for(let i=0;i<24;i++)flight.push(block(-IX-.05,IX+.05,i?i*RISE-.05:0,(i+1)*RISE,CROSS-.6,start-i*TREAD))
  add(solid(merged(flight),steps))
  // Hall: floor, columns, beams, roof, and the walls behind them.
  const inner=[-AX+2,AX-2],n=BACK+2,q=CROSS-2.49,court=[[inner[0],n],[inner[1],n],[inner[1],q],[inner[0],q]]
  add(solid(slab(ring(.45),FLOOR),steps))
  const line=(a,b,k)=>Array.from({length:k},(_,i)=>a+(b-a)*i/(k-1)),posts=[]
  for(const x of line(-AX,AX,22))posts.push([x,FLOOR,BACK,0])
  for(const s of [-1,1]){
    for(let j=1;j<20;j++)posts.push([s*AX,FLOOR,BACK+j*BAY,j<19?90:0])
    for(let i=1;i<4;i++)posts.push([s*(AX-i*BAY),FLOOR,FRONT,0])
    for(let k=1;k<5;k++)posts.push([s*IN,FLOOR,FRONT-k*BAY,90])
  }
  for(const x of line(-IN,IN,14).slice(1,-1))posts.push([x,FLOOR,CROSS,0])
  add(many(ionic(COLUMN,.19),marble,posts))
  const top=FLOOR+COLUMN,beam=[[-.17,top],[.17,top],[.17,top+.11],[.19,top+.11],[.19,top+.22],[.21,top+.22],[.21,top+.31],[.26,top+.34],[.26,top+.47],[.5,top+.47],[.51,top+.45],[.54,top+.47],[.54,top+.55],[.6,top+.6],[.62,top+.68],[.58,top+.69],[-.17,top+.76]]
  add(solid(moulding(ring(0),beam,true),marble),solid(moulding([...ring(0)].reverse(),[[.17,top],[.17,top+.47]],true),marble))
  add(many(block(-.035,.035,0,.08,-.03,.07),marble,teeth([...ring(0),ring(0)[0]],.27,top+.37,.07)))
  // Lions' heads throw the rain off the edge of the roof.
  add(many(merged([new T.SphereGeometry(.075,10,8).toNonIndexed(),new T.SphereGeometry(.045,8,6).translate(0,-.02,.07).toNonIndexed()]),marble,teeth([...ring(0),ring(0)[0]],.62,top+.64,.4)))
  add(solid(slab(ring(.56),top+.76,[court]),roof),solid(slab(ring(-.16),top+.42,[court],false),walls))
  const high=top+.45,socle=(a,b,c,d,o=.07)=>block(a-o,b+o,FLOOR,FLOOR+.62,c-o,d+o),t=.55,wallN=AX-BAY,solids=[]
  const put=(a,b,c,d)=>solids.push(block(a,b,FLOOR,high,c,d),socle(a,b,c,d))
  put(-wallN,wallN,BACK+BAY,n)
  for(const s of [-1,1]){const a=s*wallN,b=s*inner[1];put(Math.min(a,b),Math.max(a,b),n,CROSS-.3);const c=s*(IN+BAY);put(Math.min(a,c),Math.max(a,c),CROSS-.3,FRONT-BAY);solids.push(block(s*IN-.27,s*IN+.27,FLOOR,top,CROSS-.27,CROSS+.27))}
  for(const x of line(-IN,IN,14))solids.push(block(x-.22,x+.22,FLOOR,high,q-t+.1,q),block(x-.27,x+.27,FLOOR,FLOOR+.3,q-t+.05,q+.05))
  add(solid(merged(solids),walls))
  // The court: its edge, the small frieze with the story of Telephos, and the altar for the fire.
  add(solid(moulding([[inner[0],n],[inner[0],q-t],[inner[1],q-t],[inner[1],n]],[[-.02,top+.1],[.1,top+.16],[.1,top+.3],[.28,top+.34],[.3,top+.5],[.26,top+.76],[-.6,top+.76]],true),marble))
  const small=(corner,way,long,from)=>solid(reliefWall(relief,{corner,way,long,high:1.58,rows:row(4),from,to:from+long/1.58*HIGH/w,deep:.28,step:.05}),carved),y=FLOOR+.82,deep=q-t-n
  add(small([inner[0]+.02,y,q-t],[0,-1],deep,0),small([inner[0],y,n+.02],[1,0],inner[1]-inner[0],0),small([inner[1]-.02,y,n],[0,1],deep,.32))
  const m=(n+q)/2;add(solid(merged([block(-3.3,3.3,FLOOR,FLOOR+.2,m-1.7,m+2.3),block(-3,3,FLOOR+.2,FLOOR+.4,m-1.5,m+1.9),block(-2.6,2.6,FLOOR+.4,FLOOR+1.35,m-1.2,m+.9),block(-2.72,2.72,FLOOR+1.35,FLOOR+1.5,m-1.32,m+1.02)]),walls))
  const heap=new T.SphereGeometry(1,28,10,0,Math.PI*2,0,Math.PI/2).scale(2,.17,.7).translate(0,FLOOR+1.5,m-.15);add(solid(heap,ash))
  // On the roof: gods along the edge, teams of four towards the outside, centaurs at the corners of the wings, griffins and Tritons.
  const [goddess,god,horse,centaur,griffin,triton]=statues,up=top+.74,gods=[[],[]],horses=[],beasts=[[],[],[]]
  posts.forEach(([x,,z],i)=>{const edge=z===FRONT||Math.abs(x)===AX||z===BACK;if(!edge||i%3)return;const turn=z===FRONT?0:z===BACK?180:x<0?-90:90;gods[i/3%2].push([x,up,z,turn])})
  for(const [x,z,turn] of [[-AX+3,0,180],[AX-3,0,0],[-6.5,BACK+2.6,90],[6.5,BACK+2.6,90],[-AX+2.4,-8,180],[AX-2.4,-8,0]])for(let k=0;k<4;k++){const o=(k-1.5)*.46;horses.push(turn===90?[x+o,up,z,90]:[x*.955,up,z+o,turn])}
  for(const s of [-1,1]){beasts[0].push([s*(AX-.35),up,FRONT-.3,s<0?-135:-45],[s*(IN+.5),up,CROSS+.4,-90]);beasts[1].push([s*(AX-.3),up,BACK+.3,s<0?135:45]);beasts[2].push([s*4.2,up,CROSS-.8,s<0?-100:-80])}
  for(const [g,p] of [[goddess,gods[0]],[god,gods[1]],[horse,horses],[centaur,beasts[0]],[griffin,beasts[1]],[triton,beasts[2]]])add(many(g,marble,p))
  const e=(m,d=3.4,h=.15)=>({eye:[FX-m,FOOT+1.15+h,FB-d],at:[FX-m,FOOT+1.1,FB]}),no=(m,d=3.4)=>({eye:[-FX-d,FOOT+1.3,FB+m],at:[-FX,FOOT+1.1,FB+m]}),so=(m,d=3.4)=>({eye:[FX+d,FOOT+1.3,FZ-m],at:[FX,FOOT+1.1,FZ-m]})
  return {group,box:new T.Box3(new T.Vector3(-FX-2.29,0,FB-2.29),new T.Vector3(FX+2.29,FLOOR+COLUMN+1.9,start)),look:[-27,17,1],level:'reconstructed',
    note:['Plan, number of steps, bays between the columns, height of the friezes and kinds of roof figures follow published measurements. Heights of base, columns and beams are read off the reconstruction in Berlin. Which god fights where follows the museum. The figures themselves are carved anew after the types on the frieze: they are not copies of the slabs. Place and number of the roof figures, the altar for the fire and the scenes in the court are guesses, and the ancient paint is missing.',
      'Grundriss, Zahl der Stufen, Abstand der Säulen, Höhe der Friese und Arten der Dachfiguren folgen veröffentlichten Maßen. Die Höhen von Sockel, Säulen und Gebälk sind an der Rekonstruktion in Berlin abgelesen. Welcher Gott wo kämpft, folgt dem Museum. Die Figuren selbst sind neu geformt, nach den Typen des Frieses: Sie sind keine Kopien der Platten. Ort und Zahl der Dachfiguren, der Brandaltar und die Szenen im Hof sind angenommen, und die antike Farbe fehlt.'],
    sources:[['Hoepfner, Der vollendete Pergamonaltar (1996)','https://d-nb.info/1270800698/34'],['Smarthistory','https://smarthistory.org/the-pergamon-altar/'],[['Cast Museum Munich','Abgussmuseum München'],'https://abgussmuseum.de/de/infoblaetter/der-grosse-altar-von-pergamon'],['Staatliche Museen zu Berlin','https://artsandculture.google.com/story/vgXxQpMO5o3nKw']],
    stops:[
      {name:['The stairs','Die Freitreppe'],text:['Twenty-four steps, almost 20 m wide, lead between the wings up to the columns. The frieze runs along beside them until the steps swallow it.','Vierundzwanzig Stufen, fast 20 m breit, führen zwischen den Flügeln zu den Säulen hinauf. Der Fries läuft neben ihnen her, bis die Stufen ihn verschlucken.'],eye:[5,3.4,start+17],at:[-2,5.4,CROSS]},
      {name:['Triton','Triton'],text:['On the north wing the gods of the sea fight. Triton is a man, a horse and a fish at once.','Am Nordflügel kämpfen die Götter des Meeres. Triton ist Mensch, Pferd und Fisch zugleich.'],eye:[-FX+2,FOOT+1.2,FZ+7],at:[-FX+2.7,FOOT+1.1,FZ]},
      {name:['Hecate and Artemis','Hekate und Artemis'],text:['Those who came to the altar saw its east side first. Hecate, who has three bodies, presses a giant with snakes for legs. Beside her Artemis draws her bow while her hound bites.','Wer zum Altar kam, sah zuerst die Ostseite. Hekate, die drei Körper hat, bedrängt einen Giganten mit Schlangenbeinen. Neben ihr spannt Artemis den Bogen, während ihr Hund zubeißt.'],...e(3.1,6.6)},
      {name:['Hera’s team','Heras Gespann'],text:['Four winged horses pull the chariot of Hera into the battle, towards Heracles. Without this mortal the gods cannot win.','Vier geflügelte Pferde ziehen Heras Wagen in die Schlacht, auf Herakles zu. Ohne diesen Sterblichen können die Götter nicht siegen.'],...e(16.4,8.6)},
      {name:['Zeus','Zeus'],text:['Zeus fights three at once. The bolt in his right hand is raised for the next throw, the skin of the aegis hangs over his left arm. Before him Porphyrion, the leader of the giants, turns his back to us.','Zeus kämpft gegen drei zugleich. Der Blitz in der Rechten ist zum nächsten Wurf erhoben, das Fell der Ägis hängt über dem linken Arm. Vor ihm kehrt uns Porphyrion, der Anführer der Giganten, den Rücken zu.'],...e(21.5,6.8)},
      {name:['Athena','Athena'],text:['Athena tears Alcyoneus from the ground by his hair, for he can only die away from his earth. His mother Gaia rises from below and begs in vain. Nike already comes with the wreath.','Athena reißt Alkyoneus an den Haaren vom Boden, denn sterben kann er nur fern seiner Erde. Seine Mutter Gaia steigt von unten auf und fleht vergebens. Nike kommt schon mit dem Kranz.'],...e(26,6.6)},
      {name:['Nyx and the Fates','Nyx und die Moiren'],text:['On the north side Aphrodite, the Dioscuri and the gods of night and war fight, down to Poseidon and his sea horses at the end.','An der Nordseite kämpfen Aphrodite, die Dioskuren und die Götter der Nacht und des Krieges, bis zu Poseidon und seinen Meerpferden am Ende.'],...no(15.6,7)},
      {name:['Helios','Helios'],text:['The south side belongs to the lights of heaven. Eos rides ahead, Helios follows with his chariot, and Selene goes before the day.','Die Südseite gehört den Lichtern des Himmels. Eos reitet voran, Helios folgt mit dem Wagen, und Selene zieht dem Tag voraus.'],...so(12,8)},
      {name:['The roof','Das Dach'],text:['Small gods, teams of horses, centaurs and griffins stood on the roof. How they were arranged is disputed.','Auf dem Dach standen kleine Götter, Pferdegespanne, Kentauren und Greifen. Ihre Anordnung ist umstritten.'],eye:[-AX-6,FLOOR+7,FRONT+7],at:[-AX+3,top+.8,FRONT-4]},
      {name:['The court','Der Hof'],text:['Up here burned the fire for the gods. A smaller frieze on the walls told of Telephos, son of Heracles, whom the kings of Pergamon named as their ancestor.','Hier oben brannte das Feuer für die Götter. Ein kleinerer Fries an den Wänden erzählte von Telephos, dem Sohn des Herakles, den die Könige von Pergamon ihren Ahnherrn nannten.'],eye:[4.5,FLOOR+7.6,q+3.5],at:[-1.5,FLOOR+.6,n+2]}],
    dispose(){group.traverse(o=>{o.geometry?.dispose();o.dispose?.()});for(const x of [marble,walls,steps,carved,roof,ash])x.dispose();relief.normals.image.close?.();relief.normals.dispose()}}
}
