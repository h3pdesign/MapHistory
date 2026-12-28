import {arc,area,ASHLAR,at,CLOTH,DARK,frame,GLASS,grow,IRON,PAVING,PLAIN,PLASTER,rect,ROCK,RUBBLE,SLATE,TILES,within,WOOD} from './kit.js'
import {face,facesOf,mason,side} from './facade.js'
import {along,beside,blend,boulder,cannon,fence,flag,hipped,relief,scarp,turf} from './bastion.js'
import {props} from './props.js'
import {pave,surveyed} from './survey.js'
import {drawTown,townOf} from './town.js'
import ground_ from './rocks/munkholmen.js'
import around from './towns/munkholmen.js'

// Munkholmen in the fjord off Trondheim. Metres around 10.3831 E, 63.45115 N; level 0 is the sea. Walls, ramparts and roofs were measured in the
// open laser survey of Norway (hoydedata.no, 25 cm), outlines of the houses follow OpenStreetMap, their fronts photographs.
const RING=[[-48.4,-40],[-55,-12.8],[-47.4,51.5],[-30.8,69.3],[4.8,81.8],[68.2,31.2],[42.1,-28.6],[-28.9,-50.6]],LANE=[[45,35.4],[13.4,59.7],[9.2,54.2],[25.4,42.4],[30,36.4],[38.4,29]]
// The sunken lane is cut sharply, a little wider than its walls show.
const floor=(x,z)=>4.35+Math.max(0,Math.min(1.3,(40-x)*.045)),bank=(x,z,y)=>{const d=(x-44.2)*.607+(z-35.2)*.795,u=(44.2-x)*.795+(z-35.2)*.607;return d>0&&d<6&&u>-3&&u<40?Math.min(y,7.4+Math.max(0,d-1.6)*1.15):y},fort=relief(ground_,RING,{shape:(x,z,y)=>within(LANE,x,z)?Math.min(y,floor(x,z)):bank(x,z,y)}),{high,inside}=fort,TOWER=[-23.2,.8],GATE=[52,44.2]
const STONE='#a59f90',PALE='#c9c3b4',GRASS=['#5d7340','#6b7f46','#7d7c48','#a19362'],WHITE='#e9e6dd',FRAME='#efece2',RED='#6e2027',ROOF='#97533f',TIN='#42474c'
/* The ring wall around the tower from its southern end to its northern one, and the rounded corner of the guardhouse. */
const BOW=[[-27.5,23.7],[-21.8,24.3],[-14.9,22.7],[-8.4,19],[-3.6,13.5],[-.8,8.2],[.2,2.6],[-.7,-5.7],[-4.2,-12.7],[-8.4,-17.1]]
const QUAY=[[45.4,51.6],[57,67],[73,46],[70,39.5],[66,34.6]],SPIT=[[97,-207],[111,-204],[102,-256],[109,-296],[117,-305],[151,-327],[189,-321],[211,-301],[217,-309],[210,-326],[197,-341],[175,-351],[159,-349],[143,-341],[117,-321],[98,-303],[89,-260]]
const BAR=[[15,-97],[39,-122],[51,-143],[109,-195],[111,-204],[97,-207],[76,-186],[49,-168],[23,-122]],ISLETS=[[[196,-222],[178,-221],[180,-207],[187,-198],[200,-201],[204,-210]],[[145,-185],[161,-178],[159,-174],[166,-164],[172,-164],[171,-158],[181,-171],[179,-179],[165,-179],[159,-191],[148,-191]]]
const PLATFORM=[[47.6,48.3],...QUAY.slice(1),[67.8,32.2]],BED=grow(PLATFORM,2.4)
const town=townOf(around);town.land=town.land.filter(([r])=>!r.some(p=>Math.hypot(...p)<700))
const HOME=2600
/** The fjord and the shore; the flat middle of the town is laid over it by town.js. */
function land(x,z,natural){
  const d=Math.hypot(x,z);if(d<120)return natural<.12?-3:within(BED,x,z)?2.6:fort.land(x,z,natural)
  return z>700&&d<HOME&&natural<17||natural<(Math.max(Math.abs(x),Math.abs(z))>1420?14:.4)?-5:natural
}
const TOP=(x,z)=>8.25+Math.sin(x*.11+z*.07)*.18
const WAYS=beside([[2.6,[[44.5,37],[38,37.5],[26,47.5],[14,55.5]]],[2.4,[[14,55.5],[7,47],[4,40],[9,37]]],[2.6,[[4,41],[1,30],[2,14],[13,7],[20,14],[33,27]]],[2,[[13,7],[15,-6],[8,-20],[-14,-22],[-30,-14],[-38,2],[-36,24],[-20,52],[0,62],[7,47]]],[5,[[27,28],[43,24.5]]]])
const grass=(x,z,y,slope)=>{
  // Where the foot of a wall would show the soil of the bank, and under the tower, nothing is seen.
  const e=Math.sin(x*127.1+z*311.7)*43758.5453,t=((Math.sin(x*.41+Math.sin(z*.27)*2)+Math.sin(z*.53+x*.17))*.25+.5)*.55+(e-Math.floor(e))*.45,way=WAYS(x,z),rim=y>9.6&&!within(grow(RING,-7),x,z)&&!within(BOW,x,z)
  if(slope>1.6)return '#8a8474'
  const green=blend(blend(GRASS[0],GRASS[1],t),slope>.45||rim&&t>.55?GRASS[3]:GRASS[2],slope>.45?.75:rim?.5:t*.35)
  return way<.6?blend('#a59c8a',green,(way+.2)*1.4):green
}

function build(k,ground0){
  const ground=(x,z)=>inside(x,z)?high(x,z):ground0(x,z),p=props(k,ground),{person,tree,loose}=p,m=mason(k,{stone:STONE,trim:FRAME,roof:TIN})
  const {block,arch,ledge}=m,u=(o,f)=>k.using(o,f),named=(name,text,draw)=>u({item:{name,text}},draw),ccw=r=>area(r)<0?r:[...r].reverse()
  const stone=(x,z,y,r)=>boulder(k,x,z,y,r)
  turf(k,fort,grass,{edge:.7,rim:TOP})

  named(['Outer wall and rampart','Außenmauer und Wall'],['A wall of field stones holds the rampart of earth. The fort once had the shape of a star. From 1825 to 1850 it was rebuilt to a plan of Colonel J. C. Ræder with fewer and longer sides, which it still has.','Eine Mauer aus Feldsteinen hält den Erdwall. Die Festung hatte einst die Form eines Sterns. Von 1825 bis 1850 wurde sie nach einem Plan des Obersten J. C. Ræder mit weniger und längeren Seiten umgebaut, die sie bis heute hat.'],()=>{
    const g=along(RING,...GATE)
    scarp(k,RING,{top:TOP,foot:(x,z,on)=>ground0(...on(2.2))-.9,thick:1.6,lean:.1,gaps:[[g-2.5,g+2.5]],ink:STONE})
  })
  /* The gate towards the quay. */
  named(['Gate','Festungstor'],['The portal of dressed stone opens to the landing place. Behind it a vaulted passage leads through the rampart into a sunken lane.','Das Portal aus behauenem Stein öffnet sich zum Anleger. Dahinter führt ein gewölbter Gang durch den Wall in einen vertieften Weg.'],()=>{
    const s=RING[4],e=RING[5],f=face(s,e),c=(GATE[0]-s[0])*f.d[0]+(GATE[1]-s[1])*f.d[1],q=f.part(c-2.5,c+2.5,.25),y=3.95,ring=[q.at(0),q.at(5),q.at(5,-2.4),q.at(0,-2.4)]
    u({ink:PALE,kind:ASHLAR},()=>k.solid(ring,y-1,8.75,{openings:[[q.at(2.5),y,'round',2.25,3.35,2.3,'dark']]}))
    u({ink:'#d2ccbd',kind:PLAIN},()=>{
      for(const a of [.42,4.58]){block(q,a-.4,a+.4,y,7.75,.16);block(q,a-.48,a+.48,y,y+.4,.24);block(q,a-.46,a+.46,7.75,8,.24)}
      block(q,-.1,5.1,8,8.32,.2);ledge(q,-.05,5.05,8.32,.34,.42);block(q,.2,4.8,8.66,8.9,.22)
      arch(q,2.5,y,y+2.22,1.14,.36,.1,14);block(q,2.25,2.75,y+3.2,y+3.95,.22)
    })
    u({ink:'#a03a32',kind:PLAIN,loose:true},()=>{block(q,2.18,2.82,y+3.35,y+4.0,.3)});u({ink:'#d9c06a',kind:PLAIN,loose:true},()=>{block(q,2.3,2.7,y+4,y+4.16,.3);block(q,2.42,2.58,y+3.5,y+3.85,.33)})
    // The passage: open leaves of the door, and its end in the lane.
    u({ink:'#4a3626',kind:WOOD,loose:true},()=>{for(const o of [1.42,3.5])block(q,o,o+.08,y,y+2.3,-.35,-1.4)})
  })
  /* The sunken lane behind the gate with its walls. */
  named(['Sunken lane','Vertiefter Weg'],['From the gate the way runs between the rampart and the gun carriage house, about five metres below the top of the wall.','Vom Tor führt der Weg zwischen Wall und Lafettenhaus entlang, etwa fünf Meter unter der Wallkrone.'],()=>{
    const low=(x,z,on)=>high(...on(1.1))-.5
    scarp(k,[[44.2,35.2],[13.4,58.7],[10,54.4],[24.6,43.2]],{closed:false,top:(x,z,on)=>Math.max(6.6,Math.min(7.7,high(...on(-2.2)))),foot:low,thick:1.3,lean:.05,ink:'#a8a191'})
    u({ink:WHITE,kind:PLASTER},()=>{const f=face([37.6,28.4],[44.4,35.9]);k.solid([f.at(0),f.at(f.long),f.at(f.long,-.9),f.at(0,-.9)],3.8,8.6,{openings:[[f.at(6.2),4.35,'rect',1.2,2,.3,'door']]})
      // The dark mouth of the passage.
      const g=face([45,34.7],[41.2,37.7]);u({ink:PALE,kind:ASHLAR},()=>k.solid([g.at(.4),g.at(4.4),g.at(4.4,-.9),g.at(.4,-.9)],3.7,7.7,{openings:[[g.at(2.4),4.3,'round',2.2,2.9,.8,'dark']]}))})
  })
  /* Quay, beaches, piers. */
  named(['Quay and landing place','Kai und Anleger'],['Rough blocks carry the platform in front of the gate. In summer boats from Ravnkloa in Trondheim land here, and people of the town come to bathe.','Grobe Blöcke tragen die Plattform vor dem Tor. Im Sommer legen hier die Boote von Ravnkloa in Trondheim an, und die Leute aus der Stadt kommen zum Baden.'],()=>{
    const r=ccw(PLATFORM)
    u({ink:'#a39884',kind:ASHLAR},()=>k.solid(r,-1.5,3.93,{out:.35,top:['#a7a08e',PAVING],under:false}))
    fence(k,[[52,60],[57,66.4],[72.4,46],[69.6,40]],()=>3.85,{every:2,ink:'#6a6f70'})
    k.stairs([75.4,49.4,.4],[71.6,46.8,3.85],2.6,{solidTo:-1})
    // Rough blocks along the foot of the platform.
    u({ink:'#988d79',kind:ROCK,loose:true},()=>{const {roll}=k;for(let i=0;i<70;i++){const t=roll(),a=[57,67],b=[73,46],o=1.2+roll()*1.6,s=.35+roll()*.55,x=a[0]+(b[0]-a[0])*t+o*.8,z=a[1]+(b[1]-a[1])*t+o*.6,y=ground0(x,z);stone(x,z,y-s*.3,s*1.3)}})
    const deck=(a,b,w,y)=>{const f=face(a,b);u({ink:'#8d8474',kind:WOOD},()=>k.solid([f.at(0,w/2),f.at(f.long,w/2),f.at(f.long,-w/2),f.at(0,-w/2)],y-.35,y,{under:true}));return f}
    const pier=deck([72.4,21],[97,11.4],3,1.7),pont=deck([96,11.6],[121,1.6],6,.75);u({ink:'#5f564a',kind:WOOD},()=>{for(let s=1;s<pier.long;s+=4)for(const o of [-1.3,1.3]){const [x,z]=pier.at(s,o);k.cone(x,z,.17,.17,-4,1.65,7)}})
    for(const o of [-1.4,1.4])fence(k,[pier.at(0,o),pier.at(pier.long,o)],()=>1.7,{ink:'#d8d6cf',every:2.4})
    u({ink:'#5a5f60',kind:IRON,loose:true},()=>{for(let s=2;s<pont.long;s+=5)for(const o of [-2.7,2.7]){const [x,z]=pont.at(s,o);k.cone(x,z,.12,.16,.75,1.15,7)}})
    u({ink:'#8a9094',kind:PLAIN},()=>{const f=frame(...pont.at(15,0),112);for(const e of [-1.9,1.9])for(const w of [-1,1])k.beam([...[at(f,e,w)[0],.7,at(f,e,w)[1]]],[at(f,e,w)[0],3.1,at(f,e,w)[1]],.1);k.solid(rect(f,4.6,2.8),3.05,3.2)})
    // The old wooden pier in the south.
    const old=deck([4.6,85],[-7,97.6],2.4,1.5);u({ink:'#5b5145',kind:WOOD},()=>{for(let s=0;s<=old.long;s+=2.8)for(const o of [-1.1,1.1]){const [x,z]=old.at(s,o);k.cone(x,z,.16,.14,-4,2.3,7)}})
  })
  /* The bar of stones towards the north-east with its sea mark. */
  named(['Stone bar and sea mark','Steindamm und Seezeichen'],['A long bar of stones and islets runs out from the island into the shallow water and is marked for ships.','Ein langer Damm aus Steinen und kleinen Inseln zieht sich von der Insel ins flache Wasser und ist für Schiffe gekennzeichnet.'],()=>{
    u({ink:'#8d8778',kind:ROCK,loose:true},()=>{const {roll}=k
      for(const [r,h] of [[SPIT,1.35],[BAR,1.1],...ISLETS.map(r=>[r,.9])]){const low=grow(r,-1),a=ccw(r);a.forEach((q,i)=>{const n=(i+1)%a.length,b=ccw(low);k.quad([q[0],-1.5,q[1]],[a[n][0],-1.5,a[n][1]],[b[n][0],h*.55,b[n][1]],[b[i][0],h*.55,b[i][1]])});k.lid(low,h*.55)
        for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<l;s+=2.2){const t=(s+roll()*1.6)/l,o=.7+roll()*1,x=a[0]+(b[0]-a[0])*t+(roll()-.5)*2.4,z=a[1]+(b[1]-a[1])*t+(roll()-.5)*2.4;stone(x,z,h*.35,o)}}}
    })
    u({ink:'#d8d5cb',kind:PLASTER},()=>{k.cone(186,-333,1.7,1.35,.5,4.6,16)});u({ink:'#b63a30',kind:PLAIN},()=>{k.cone(186,-333,1.36,1.3,4.6,5.6,16);k.cone(186,-333,.35,.3,5.6,7.2,10)})
  })

  tower(k,m,u,named)
  houses(k,m,u,named,ccw,p)

  /* Terraces and banks held by low walls. */
  u({ink:'#9d9685',kind:RUBBLE},()=>{
    const wall=path=>scarp(k,path,{closed:false,top:(x,z,on)=>Math.max(high(...on(-1.3)),high(...on(-.6)))+.12,foot:(x,z,on)=>high(...on(1.2))-.4,thick:.7,lean:.06,every:1.6,ink:'#9d9685'})
    wall([[-1.4,10.8],[1.2,11.9],[3.9,11.2],[8.2,5],[11.4,1]]);wall([[11.6,-1],[10.6,-5],[11.6,-9.8],[9.6,-11.8],[-2,-16.4]])
  })
  /* Guns of the Second World War. */
  named(['Anti-aircraft position','Flakstellung'],['From 1940 to 1945 German troops held the island and built six anti-aircraft positions on the rampart. One gun still stands on its concrete bed.','Von 1940 bis 1945 hielten deutsche Truppen die Insel besetzt und bauten sechs Flakstellungen auf dem Wall. Ein Geschütz steht noch auf seinem Bett aus Beton.'],()=>{
    for(const [x,z] of [[57.2,23.2],[15.9,63],[37,-23.6],[-41,-36.8],[-42.6,14.7],[-32.8,54.4]]){const y=Math.max(...[0,60,120,180,240,300].map(a=>high(x+Math.sin(a/57.3)*3,z+Math.cos(a/57.3)*3)))+.1;u({ink:'#a3a096',kind:PLASTER},()=>{k.solid(arc(x,z,4.3,0,360,28),y-1,y+.14,{holes:[arc(x,z,3.7,0,360,28)],under:false});k.lid(arc(x,z,3.75,0,360,28),y+.05);k.cone(x,z,1.1,1.1,y,y+.16,20)})}
    const [x,z]=[-42.6,14.7],y=high(x,z)+.5,f=frame(x,z,262),q=(a,b,h)=>{const [c,d]=at(f,a,b);return [c,y+h,d]}
    u({ink:'#7d9a7c',kind:PLAIN},()=>{
      // Sloping armour: a low hull with six sides and the barrel through its front.
      const low=[[2.5,-1],[2.5,1],[.9,1.75],[-1.9,1.6],[-1.9,-1.6],[.9,-1.75]],top=[[1,-.55],[1,.55],[.5,.9],[-1.5,.85],[-1.5,-.85],[.5,-.9]]
      low.forEach((a,i)=>{const n=(i+1)%6;k.quad(q(...low[n],.25),q(...low[i],.25),q(...top[i],1.75),q(...top[n],1.75))});k.polygon(top.map(a=>q(...a,1.75)).reverse())
      k.solid(arc(x,z,2.1,0,360,20),y-.1,y+.28);k.beam(q(-1.4,.0,1.85),q(-.4,.0,1.85),1.3,.3)
      k.sweep([[1.2,.2],[2.6,.17],[2.7,.12],[6.4,.085],[6.45,.12],[6.75,.12]].map(([a,r])=>Array.from({length:9},(_,i)=>q(a,Math.cos(i*.698)*r,1.1+a*.05+Math.sin(i*.698)*r))))
    })
    u({ink:'#1d211e',kind:DARK,loose:true},()=>{const a=[q(-1.3,1.72,.55),q(-.4,1.75,.55),q(-.5,1.36,1.25),q(-1.2,1.33,1.25)];k.quad(...a);k.quad(...a.reverse())})
  })
  named(['Main sight','Hauptzielstand'],['The concrete house in the northern rampart held the instruments that directed the German guns.','Das Haus aus Beton im nördlichen Wall trug die Geräte, mit denen die deutschen Geschütze gelenkt wurden.'],()=>{
    const r=ccw([[-14.4,-39.3],[-4.5,-34.8],[-2,-42.7],[-13.6,-46.5]]),f=facesOf(r);u({ink:'#9f9c92',kind:PLASTER},()=>k.solid(r,7.5,11.5,{top:['#8f8d82',PLASTER],openings:f.filter(e=>e.n[1]>.5).flatMap(e=>[[e.at(e.long*.3),8.95,'rect',1.1,2,.4,'dark'],[e.at(e.long*.68),9.8,'rect',2,.7,.4,'dark']])}))
    for(const e of f.filter(e=>e.n[1]<-.5))u({ink:'#23231f',kind:DARK,loose:true},()=>block(e,1.5,e.long-1.5,10.3,10.75,.03));u({ink:'#9f9c92',kind:PLASTER},()=>k.solid(grow(r,.25),11.5,11.75))
  })
  named(['Bunker','Bunker'],['A shelter from the years 1940 to 1945 in the southern knoll.','Ein Unterstand aus den Jahren 1940 bis 1945 im südlichen Hügel.'],()=>{
    const r=ccw([[-6.5,47.7],[-12.6,52.3],[-8.2,58.1],[.3,51.8]]);u({ink:'#a19d92',kind:PLASTER},()=>{k.solid(r,9,11.65);const f=facesOf(r).find(e=>e.n[0]>.4&&e.n[1]>.2)||facesOf(r)[0];k.solid([f.at(1),f.at(4),f.at(4,1.4),f.at(1,1.4)],8.5,11.3,{openings:[[f.at(2.5,1.4),9.2,'rect',1,1.8,.6,'dark']]})})
  })
  /* Bare rock on the knoll south of the tower. */
  u({ink:'#7f7a6e',kind:ROCK,loose:true},()=>{const {roll}=k;for(const [x,z,n] of [[-27,28,9],[-22,42,8],[-14,46,7],[-32,17,6],[-12,58,5]])for(let i=0;i<n;i++){const a=x+(roll()-.5)*5,b=z+(roll()-.5)*6,s=.5+roll()*1.1;stone(a,b,high(a,b)-s*.35,s*1.25)}})
  /* Fences on the rampart, flag, trees, people. */
  const walk=grow(RING,-2.6);fence(k,walk,high,{closed:true,every:3,high:1.25,rails:[.4,.8,1.2],thin:.022,post:.06,ink:'#5b5a55'})
  flag(k,-31.5,27,high(-31.5,27),{high:15,wide:3.6,wind:64})
  const {roll}=k,leaf=['#4f6a34','#5a743a','#476030','#637a40'],green=()=>leaf[Math.floor(roll()*4)]
  for(const [x,z,h] of [[-10,-33.5,6.5],[-6,-31,7],[-3,-34,6],[2,15,10],[5,18,11],[1,19,9],[10,25,9],[12,30,8.5],[14,22,8],[20,24,9],[22,20,8],[24,9,9],[29,15,10.5],[32,18,9],[27,22,8],[20.5,45.5,5.5],[44.5,27.5,5.5],[1,-12.5,6],[5.4,-3.5,7],[-9.5,25,3.6],[-7,30,4.4],[-3.4,37.5,4]])tree(x,z,{h,kind:'round',ink:green()})
  for(const [x,z,h] of [[-14,53,1.6],[-12,57,1.8],[-3,60,2],[-26,38,1.5],[-29,31,1.6],[4.5,44,1.5],[13,43,1.6],[-41,14,1.4],[34,-1,1.7]])tree(x,z,{h,kind:'bush',ink:green()})
  // Tall grass on the crest of the wall.
  u({ink:'#a59a58',kind:LEAF,loose:true},()=>{const n=RING.length;for(let i=0;i<n;i++){const f=face(RING[i],RING[(i+1)%n]);for(let s=.6;s<f.long;s+=.4){const [x,z]=f.at(s,-1.2-roll()*1.2),y=Math.min(high(x,z),TOP(x,z)+.5),h=.35+roll()*.45,w=.05+roll()*.07,t=roll()*3,a=Math.cos(t)*w,b=Math.sin(t)*w;for(const e of [1,-1])k.tri([x-a*e,y-.3,z-b*e],[x+a*e,y-.3,z+b*e],[x+(roll()-.5)*.3,y+h,z+(roll()-.5)*.3],[[0,0],[1,0],[.5,1]])}}})
  const coats=['#b84a3a','#3f6a94','#e0d9c8','#4a4f58','#d8a94a','#6f8f7a'];for(const [x,z,t] of [[59,56,120],[60.5,57,300],[66,44,30],[51,50,140],[35,25.5,200],[38,23,90],[12,8,60],[13.5,9,240],[4,38,150],[-36,20,100],[-38,8,280],[-14,-24,40],[60,61,200],[2,31,20],[-37.5,18,250],[28,44,310]])person(x,z,t,{y:within(ccw(QUAY),x,z)||z>40&&x>50?3.85:high(x,z),coat:coats[Math.floor(roll()*6)],size:.95+roll()*.08})
  p.boat(128,12,0,110,{long:7})

  /* The town across the water. */
  named(['Trondheim','Trondheim'],['The town on the southern shore: the harbour of Brattøra in front, behind it the old town with the cathedral of Nidaros. The quays, streets and outlines of the houses are those of today.','Die Stadt am Südufer: vorn der Hafen von Brattøra, dahinter die Altstadt mit dem Nidarosdom. Kais, Straßen und Umrisse der Häuser sind die von heute.'],()=>drawTown(k,town,{y:2.8,sea:0,clear:(x,z)=>Math.hypot(x,z)<700,ground:'#8d9170',walls:['#d9d2c2','#b98268','#e2ddd0','#a8533f','#cbbd9c','#c9b27c','#8f9698'],roofs:[['#6b4a40',TILES],['#4a4a4f',SLATE],['#8a4d3a',TILES]]}))
}
const LEAF=CLOTH

/** The round tower and what is left of the ring wall around it. */
function tower(k,m,u,named){
  const [X,Z]=TOWER,R=10.25,{block}=m,rad=Math.PI/180,on=(r,b)=>[X+Math.sin(b*rad)*r,Z-Math.cos(b*rad)*r]
  named(['Tower','Turm'],['The round tower was built about 1675 as the core of the fort, with walls several metres thick, a vaulted cellar, a store for powder and prison cells on the upper floor. The statesman Peder Schumacher Griffenfeld was held on the island from 1680 to 1698.','Der runde Turm entstand um 1675 als Kern der Festung, mit mehrere Meter dicken Mauern, gewölbtem Keller, Pulverkammer und Gefängniszellen im Obergeschoss. Der Staatsmann Peder Schumacher Griffenfeld war von 1680 bis 1698 auf der Insel gefangen.'],()=>{
    u({ink:'#8b897f',kind:RUBBLE},()=>{k.cone(X,Z,R+.28,R,8,20,72,{over:false,under:false});k.cone(X,Z,R+.02,R+.02,20,20.15,72,{under:false})})
    // The sloping foot in the north and west, laid in long flat stones.
    u({ink:'#97917f',kind:RUBBLE},()=>{const n=34,a0=196,a1=392;for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,q=(r,c,y)=>{const [x,z]=on(r,c);return [x,y,z]},w=(b-a)*rad*R;k.quad(q(R+1.55,b,7.6),q(R+1.55,a,7.6),q(R+1.15,a,12.15),q(R+1.15,b,12.15),[[w*i+w,0],[w*i,0],[w*i,4.5],[w*i+w,4.5]]);k.quad(q(R+1.15,b,12.15),q(R+1.15,a,12.15),q(R,a,12.3),q(R,b,12.3))}
      for(const [a,s] of [[a0,1],[a1,-1]]){const q=[[R+1.55,7.6],[R+1.15,12.15],[R-.2,12.3],[R-.2,7.6]].map(([r,y])=>{const [x,z]=on(r,a);return [x,y,z]});k.quad(...(s>0?q:q.reverse()))}})
    // Iron anchors in two rows and small windows with frames of stone.
    u({ink:'#5e4334',kind:IRON,loose:true},()=>{for(let i=0;i<34;i++){const b=i*360/34+3;if(b>32&&b<195&&i%2)continue;for(const y of i%2?[13.6,17.4]:[14.6,18.3]){const f=side(X,Z,R+.12,b,1);block(f,.46,.54,y,y+.95,.07)}}})
    for(const [b,y,w,h] of [[352,17,.8,1.15],[318,14.8,.75,1.1],[290,17,.8,1.15],[262,14.6,.8,1.1],[238,17.2,.75,1.1],[214,15,.8,1.15],[20,16.9,.75,1.1]]){const f=side(X,Z,R+.1,b,2);u({ink:'#a9a493',kind:PLAIN,loose:true},()=>{block(f,1-w/2-.22,1-w/2,y-.2,y+h+.2,.12);block(f,1+w/2,1+w/2+.22,y-.2,y+h+.2,.12);block(f,1-w/2-.22,1+w/2+.22,y+h,y+h+.24,.12);block(f,1-w/2-.22,1+w/2+.22,y-.24,y,.16)});u({ink:'#15130f',kind:DARK,loose:true},()=>block(f,1-w/2,1+w/2,y,y+h,.05));u({ink:'#4a4038',kind:IRON,loose:true},()=>{for(const q of [.35,.65])block(f,1-w/2+w*q-.02,1-w/2+w*q+.02,y,y+h,.09)})}
    // The band of dark boards below the roof with little windows.
    u({ink:'#2c2a28',kind:WOOD},()=>k.cone(X,Z,R+.12,R+.12,20,21.45,72,{under:true,over:false}))
    u({ink:'#383532',kind:WOOD,loose:true},()=>{for(let i=0;i<144;i++){const b=i*2.5*rad,x=Math.sin(b),z=-Math.cos(b);k.beam([X+x*(R+.13),20,Z+z*(R+.13)],[X+x*(R+.13),21.45,Z+z*(R+.13)],.07,.07)}})
    for(let i=0;i<12;i++){const f=side(X,Z,R+.12,i*30+7,1.6);u({ink:'#e6e3d9',kind:PLAIN,loose:true},()=>block(f,.35,1.25,20.35,21.2,.09));u({ink:'#39444c',kind:GLASS,loose:true},()=>{for(const a of [.42,.83])for(const y of [20.42,20.8])block(f,a,a+.35,y,y+.34,.11)})}
  })
  named(['Roof of the tower','Turmdach'],['The low cone of the roof was renewed after the war, when the tower had stood open as a platform.','Der flache Kegel des Daches wurde nach dem Krieg erneuert, nachdem der Turm als offene Plattform gedient hatte.'],()=>{
    u({ink:TIN,kind:IRON},()=>{k.cone(X,Z,R+.95,0,21.35,26.15,72,{under:true})});u({ink:'#383d41',kind:PLAIN,loose:true},()=>{for(let i=0;i<48;i++){const a=i*7.5*rad,r=i%4===0?.3:i%2?5:2.6,q=(d,y)=>[X+Math.sin(a)*d,y,Z-Math.cos(a)*d];k.beam(q(R+.93,21.4),q(r,26.17-r*.429),.05,.07)}})
    u({ink:'#8a8f91',kind:PLAIN,loose:true},()=>{for(let i=0;i<72;i++){const q=b=>{const [x,z]=on(R+1,b);return [x,21.32,z]};k.beam(q(i*5),q(i*5+5),.13,.12)}for(const b of [28,150,205,300]){const [x,z]=on(R+.55,b),[c,d]=on(R+.3,b);k.beam([x,21.2,z],[c,20.4,d],.1);k.beam([c,20.4,d],[c,9.5,d],.1)}});u({ink:'#55595b',kind:IRON},()=>k.cone(X,Z,.12,.02,26,27,8))
  })
  named(['Ring wall','Ringmauer'],['A ring wall of about 1672 once ran all around the tower. Two thirds of it were pulled down in the early 19th century. The rest, with a roof between wall and tower, shelters a hall that is used for theatre.','Eine Ringmauer von etwa 1672 zog sich einst ganz um den Turm. Zwei Drittel davon wurden Anfang des 19. Jahrhunderts abgetragen. Der Rest birgt unter einem Dach zwischen Mauer und Turm einen Raum, in dem Theater gespielt wird.'],()=>{
    // Round the outer wall off between its measured corners.
    const path=[];BOW.forEach((a,i)=>{const b=BOW[i+1];if(!b)return path.push(a);const p=BOW[i-1]||a,q=BOW[i+2]||b;for(let j=0;j<3;j++){const t=j/3,h=(e)=>.5*(2*a[e]+(b[e]-p[e])*t+(2*p[e]-5*a[e]+4*b[e]-q[e])*t*t+(3*a[e]-p[e]-3*b[e]+q[e])*t*t*t);path.push([h(0),h(1)])}})
    const n=path.length,high_=i=>15.75-.35*Math.sin(i/(n-1)*Math.PI),tower=i=>{const t=i/(n-1);return [on(R-.05,197-t*167),t<.12?18.2+t*8:19.2+Math.min(1,(t-.12)*4)*.7]}
    u({ink:'#908c7f',kind:RUBBLE},()=>k.solid([...path,...Array.from({length:14},(_,i)=>on(R-.4,30+i*167/13))],7.4,15.35,{under:false,openings:[]}))
    // The ends: stone in the south, red boards over stone in the north.
    const end=(a,b,ya,yb,look)=>u(look,()=>{const f=face(a,b),p=(s,o,y)=>{const [x,z]=f.at(s,o);return [x,y,z]},l=f.long;k.quad(p(0,0,15.2),p(l,0,15.2),p(l,0,yb),p(0,0,ya),[[0,15],[l,15],[l,yb],[0,ya]])})
    const [s]=path,t0=tower(0)[0],t1=tower(n-1)[0],e=path[n-1]
    end(t0,s,18.1,15.75,{ink:'#908c7f',kind:RUBBLE});end(e,t1,15.75,19.8,{ink:'#8c2f2a',kind:PLAIN})
    const g=face(e,t1);u({ink:'#752521',kind:PLAIN,loose:true},()=>{for(let a=.15;a<g.long;a+=.24)block(g,a,a+.05,15.2,15.72+a/g.long*4,.035)})
    for(const a of [g.long*.52,g.long*.74]){u({ink:'#efece2',kind:PLAIN,loose:true},()=>block(g,a-.62,a+.62,16.05,17.25,.09));u({ink:'#39444c',kind:GLASS,loose:true},()=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++)block(g,a-.52+i*.36,a-.2+i*.36,16.15+j*.53,16.62+j*.53,.11)})}
    // The gate to the court at the southern end, close to the tower.
    const f=face(t0,s);u({ink:'#a39d8d',kind:PLAIN},()=>m.arch(f,3.1,11.6,13.6,1.35,.42,.12,12));u({ink:'#5a3a26',kind:WOOD},()=>{block(f,1.76,4.44,11.6,13.6,.06);for(let i=0;i<8;i++){const c=1.35*Math.sqrt(1-((i+.5)/8)**2);block(f,3.1-c,3.1+c,13.6+i*.168,13.6+(i+1)*.168,.06)}});u({ink:'#2c241d',kind:IRON,loose:true},()=>{for(const y of [12,13.2])block(f,1.8,4.4,y,y+.09,.1);block(f,3.07,3.13,11.6,14.8,.09)})
    // Broken masonry that still stands above the roof at the southern corner.
    u({ink:'#908c7f',kind:RUBBLE},()=>{const h=face(path[0],path[2]);k.solid([h.at(0,.02),h.at(3.1,.02),h.at(3.1,-1.5),h.at(0,-1.5)],14.5,17);k.solid([h.at(3.1,.02),h.at(4.6,.02),h.at(4.6,-1.5),h.at(3.1,-1.5)],14.5,16.3)})
    u({ink:'#5b4334',kind:IRON,loose:true},()=>{for(let i=2;i<n-1;i+=2){const w=face(path[i],path[i+1]);block(w,.4,.48,12+i%4*.4,13+i%4*.4,.07)}})
    const out=grow([...path,...Array.from({length:14},(_,i)=>on(R-.4,30+i*167/13))],.45)
    u({ink:'#4a4d50',kind:IRON},()=>{for(let i=0;i<n-1;i++){const [a,ya]=tower(i),[b,yb]=tower(i+1),c=out[i],d=out[i+1],q=[[c[0],high_(i)-.15,c[1]],[d[0],high_(i+1)-.15,d[1]],[b[0],yb,b[1]],[a[0],ya,a[1]]];k.quad(...q);k.quad(...q.map(([x,y,z])=>[x,y-.16,z]).reverse());k.quad([c[0],high_(i)-.31,c[1]],[d[0],high_(i+1)-.31,d[1]],[d[0],high_(i+1)-.15,d[1]],[c[0],high_(i)-.15,c[1]])}})
    u({ink:'#3e4143',kind:PLAIN,loose:true},()=>{for(let i=0;i<n;i++)for(const t of [0,.5]){if(i+t>n-1)continue;const j=Math.min(n-1,i+1),[a,ya]=tower(i),[b,yb]=tower(j),c=out[i],d=out[j],w=(p,q)=>p+(q-p)*t;k.beam([w(c[0],d[0]),w(high_(i),high_(j))-.12,w(c[1],d[1])],[w(a[0],b[0]),w(ya,yb)+.03,w(a[1],b[1])],.05,.07)}})
  })
  named(['Lighthouse','Leuchtturm'],['A light has guided ships into the harbour from here since 1797. The small tower with the red roof took the place of older ones.','Seit 1797 weist hier ein Licht den Schiffen den Weg in den Hafen. Der kleine Turm mit dem roten Dach trat an die Stelle älterer Lichter.'],()=>{
    const [x,z]=[-31,20.6],y=high(x,z);u({ink:'#a29d91',kind:PLASTER},()=>k.cone(x,z,1.5,1.5,y-.6,y+.35,8));u({ink:'#efede6',kind:PLAIN},()=>{k.cone(x,z,1.2,1.12,y+.35,y+2.5,8);k.cone(x,z,1.3,1.3,y+2.5,y+2.64,8);k.cone(x,z,1.2,1.28,y+3.42,y+3.55,8)});u({ink:'#8fa3ab',kind:GLASS},()=>k.cone(x,z,1.02,1.02,y+2.6,y+3.45,8));u({ink:'#efede6',kind:PLAIN,loose:true},()=>{for(let i=0;i<8;i++){const a=i*45*rad;k.beam([x+Math.sin(a)*1.05,y+2.6,z-Math.cos(a)*1.05],[x+Math.sin(a)*1.05,y+3.45,z-Math.cos(a)*1.05],.1)}});u({ink:'#b8322b',kind:PLAIN},()=>{k.cone(x,z,1.5,.3,y+3.5,y+4.35,8);k.cone(x,z,.3,.24,y+4.35,y+4.7,8)});u({ink:'#5d6062',kind:IRON},()=>k.cone(x,z,.05,.02,y+4.7,y+5.5,6))
    const f=side(x,z,1.18,150,1);u({ink:'#7f8a8c',kind:PLAIN,loose:true},()=>block(f,.2,.8,y+.4,y+2.05,.05))
  })
}

/** The white houses in the court. */
function houses(k,m,u,named,ccw,p){
  const {block,lights}=m,EAVE='#4a2f2a',win=(f,s,y,o)=>lights(f,s,y,{n:2,w:.56,h:1.35,gap:.09,kind:'rect',over:false,deep:.14,frame:[FRAME,.12],bars:[2,3],...o}),one=o=>({n:1,w:.95,h:1.2,bars:[3,3],...o})
  const door=(f,s,y,h=2.05,w=1.05)=>{u({ink:RED,kind:WOOD,loose:true},()=>block(f,s-w/2,s+w/2,y,y+h,.05));u({ink:'#5a1a20',kind:PLAIN,loose:true},()=>{block(f,s-w/2-.1,s-w/2,y,y+h+.1,.09);block(f,s+w/2,s+w/2+.1,y,y+h+.1,.09);block(f,s-w/2-.1,s+w/2+.1,y+h,y+h+.12,.09)});return []}
  const stack=(x,z,y0,y1,turn,l=1.25,w=.85)=>u({ink:WHITE,kind:PLASTER},()=>{const f=frame(x,z,turn);k.solid(rect(f,l,w),y0,y1);k.solid(rect(f,l+.16,w+.16),y1-.18,y1);u({ink:'#2c2826',kind:DARK},()=>k.solid(rect(f,l-.35,w-.35),y1,y1+.04))})
  const body=(ring,y0,y1,openings)=>u({ink:WHITE,kind:PLASTER},()=>k.solid(ring,y0,y1,{openings,under:false}))
  named(['Commandant’s house','Kommandantenhaus'],['The long low house of about 1695 was the home of the commandant. Today it is a café in summer.','Das lange niedrige Haus von etwa 1695 war die Wohnung des Kommandanten. Heute ist es im Sommer ein Café.'],()=>{
    const r=[[15,-3.2],[37.7,25.6],[45.6,19.3],[22.9,-9.4]],f=facesOf(r),y=7.75,L=f[0].long,o=[]
    // The front to the court in the south-west, the back to the rampart, and the two short ends.
    for(const [i,list] of [[0,[2.2,5.2,11,14.2,20,23,28.8,31.8]],[2,[3,7,11,15.5,21,25,29,33]]])for(const s of list)o.push(...win(f[i],s*L/36.7,y+.75));for(const s of [2.8,7.2]){o.push(...win(f[1],s,y+.75),...win(f[3],s,y+.75))}
    for(const s of [8.1,17.1,25.9])door(f[0],s*L/36.7,y);door(f[2],18.3,y);body(r,6.8,10.35,o)
    hipped(k,r,10.35,4.35,5,{over:.42,ink:ROOF,kind:TILES,trim:EAVE,ridge:'#a9b3b8'});for(const s of [-13.2,-.4,12.4]){const c=frame(30.3,8.1,141.7),[x,z]=at(c,s,0);stack(x,z,13.6,16.5,141.7)}
    // Slabs, tables and the red gun before the door.
    u({ink:'#a8a498',kind:PAVING},()=>{const g=f[0];k.solid([g.at(4,.05),g.at(29,.05),g.at(29,4.4),g.at(4,4.4)],7,7.95,{under:false})})
    u({ink:'#77695a',kind:WOOD,loose:true},()=>{for(const s of [10,14.5,20.5,24.5,28])for(const w of [2.6]){const c=f[0].frame(s,w);k.box(c,1.8,.75,8.62,8.7);for(const e of [-.62,.62])k.box(frame(...at(c,0,e),c.turn),1.8,.28,8.36,8.43);for(const e of [-.7,.7]){const [x,z]=at(c,e,0);k.beam([x,7.9,z],[x,8.65,z],.09)}}})
    const [x,z]=f[0].at(33.5,3.2);cannon(k,x,z,high(x,z),232,{ink:'#9a3527',long:2.5})
  })
  named(['Falkenskiold’s mess','Falkenskioldmessen'],['A small house of 1772 to 1775. It is named after Colonel Seneca Otto Falkenskiold, who was sent to the island as a prisoner after the fall of Struensee.','Ein kleines Haus von 1772 bis 1775, benannt nach dem Oberst Seneca Otto Falkenskiold, der nach dem Sturz Struensees als Gefangener auf die Insel kam.'],()=>{
    const r=[[24.5,-16.9],[24.4,-7.6],[33.4,-7.3],[33.5,-16.9]],f=facesOf(r),y=7.9,o=[...win(f[1],2.2,y+.75,one()),...win(f[1],6.7,y+.75),...win(f[0],3,y+.75,one()),...win(f[0],6.6,y+.75,one()),...win(f[2],4.6,y+.75,one())];door(f[1],4.4,y)
    body(r,7,10.4,o);hipped(k,r,10.4,2.45,4.4,{over:.38,ink:ROOF,kind:TILES,trim:EAVE,ridge:'#a9b3b8'});stack(29,-17.5,8,14.7,90,1.2,.95)
  })
  named(['Guardhouse and prison','Wach- und Arresthaus'],['The guardhouse of the 1680s stands beside the ring wall. Its rooms also served as cells.','Das Wachhaus aus den 1680er Jahren steht neben der Ringmauer. Seine Räume dienten auch als Arrest.'],()=>{
    const r=[[-9.4,20],[2.9,37],[10.8,30.9],[-1.6,13.8]],f=facesOf(r),y=8,o=[...[3.5,7.5,12.5,17].flatMap(s=>win(f[2],s,y+.55)),...[2.8,7.2].flatMap(s=>win(f[1],s,y+.65,one())),...[14.5,18.5].flatMap(s=>win(f[0],s,y+1.55,one({h:.9})))];door(f[2],10,y-.2);door(f[1],5,y-.25)
    body(r,6.8,10.85,o);hipped(k,r,10.85,2.55,4.7,{over:.4,ink:ROOF,kind:TILES,trim:EAVE,ridge:'#8f979b'});const c=frame(.6,25.4,144);for(const s of [-3.2,4.4]){const [x,z]=at(c,s,0);stack(x,z,12.6,15.6,144,1,.8)}
  })
  named(['Gun carriage house','Lafettenhaus'],['The gun carriages were kept and mended here. The house has one floor towards the court and two towards the sunken lane.','Hier wurden die Lafetten aufbewahrt und ausgebessert. Zum Hof hat das Haus ein Geschoss, zum vertieften Weg zwei.'],()=>{
    const r=[[12,36.8],[17.6,42.7],[26.6,34.4],[29.9,35.6],[38.2,28.4],[37.1,26.4],[27.4,22.2]],f=facesOf(r),o=[]
    for(const s of [2.2,6,9.6])for(const y of [6.9,9.9])o.push(...win(f[1],s,y,{h:1.45}));for(const s of [2.4,5.2,8.6])for(const y of [5.9,9.9])o.push(...win(f[3],s,y,{w:.48,h:1.45}));o.push(...win(f[2],1.8,9.9,{w:.44}),...[3.4,7.4].flatMap(s=>win(f[5],s,9,one())),...[4,8.5,13,17].flatMap(s=>win(f[6],s,8.6,{w:.52})))
    door(f[6],10.8,7.6);door(f[5],5.4,7.6);o.push([f[0].at(3.2),11.3,'segment',.95,.5,.3,'dark'])
    body(r,3.8,12.35,o);hipped(k,r,12.35,1.3,3.6,{over:.45,ink:'#5f5c5b',kind:IRON,trim:'#2f2c2b'})
    u({ink:'#232324',kind:IRON,loose:true},()=>{for(const [i,s] of [[1,.15],[1,f[1].long-.2],[3,f[3].long-.2]])block(f[i],s-.06,s+.06,5.5,12.1,.14)});for(const [x,z] of [[18.6,36.4],[30.5,28.8],[26,29.6]])stack(x,z,12.8,14.6,45,1.1,.75)
  })
  named(['Engine house','Spritzenhaus'],['The fire engine of the fort stood in this shed beside the ring wall.','In diesem Schuppen neben der Ringmauer stand die Feuerspritze der Festung.'],()=>{
    const r=[[.9,-2.5],[.6,2.9],[4.2,3.2],[4.6,-2]],f=facesOf(r);u({ink:'#8a332b',kind:WOOD},()=>k.solid(r,9,12.3,{under:false}));hipped(k,r,12.3,1.3,1.75,{over:.3,ink:ROOF,kind:TILES,trim:EAVE});u({ink:'#e6e2d6',kind:PLAIN,loose:true},()=>{for(const a of [.7,2.9])block(f[1],a-.05,a+.05,9.9,12,.05);block(f[1],.7,2.9,11.95,12.05,.05);block(f[1],1.78,1.82,9.9,12,.05)})
  })
  named(['Shed','Schuppen'],['A small house in the north-western corner of the court.','Ein kleines Haus in der nordwestlichen Ecke des Hofes.'],()=>{
    const r=[[-38.9,-30.3],[-36.9,-26.5],[-31.4,-29.4],[-33.4,-33.2]],f=facesOf(r);u({ink:'#8a332b',kind:WOOD},()=>k.solid(r,8,11,{under:false}));k.using({ink:'#54504d',kind:PLAIN},()=>k.roof(f[1].frame(f[1].long/2,-2.15),6.2,4.3,11,.95,{over:.35,gable:{ink:'#8a332b',kind:WOOD}}));door(f[1],1.6,9.1,1.9,.9);door(f[1],4.4,9.1,1.9,.9)
  })
}

export const castle={...surveyed({
  id:'munkholmen',name:['Munkholmen','Munkholmen'],place:['Norway','Norwegen'],spot:[10.3831,63.45115],zero:0,office:'no',survey:400,seed:61,reach:115,sea:{y:0,ink:'#38545f'},level:[],clear:()=>true,woods:[0,0],look:{wall:['#d8d2c4',PLASTER],parts:[]},
  soil:{uGrass:'#63784a',uDry:'#85845c',uSoil:'#94896f',uRock:'#857f72',uTree:'#4a6038',uPath:'#b7a88a'},sun:[212,34],air:['#83aad0','#dde6e8'],haze:.00005,farthest:900,fields:0,
  stages:[[2025,['Today','Heute'],['The island fort in the Trondheim Fjord as it is today: rampart of 1825 to 1850, tower and ring wall of the 17th century, white houses in the court.','Die Inselfestung im Trondheimfjord, wie sie heute ist: Wall von 1825 bis 1850, Turm und Ringmauer des 17. Jahrhunderts, weiße Häuser im Hof.']]],
  home:[[4,5,18],146,21,215],cover:[[2,7,14],146,17,165],mini:{view:[[4,3,14],146,30,240],foot:-3},table:[8,14,88,146],
  sights:[
    [['Gate and quay','Tor und Kai'],[54,6,46],140,12,52],[['Tower and ring wall','Turm und Ringmauer'],[-16,14,2],352,9,62],[['Court','Hof'],[16,9,12],206,30,72],[['Commandant’s house','Kommandantenhaus'],[27,9,10],236,14,40],
    [['Lighthouse and tower','Leuchtturm und Turm'],[-27,14,14],196,7,42],[['Anti-aircraft gun','Flakgeschütz'],[-42,11.5,14],25,16,22],[['Sunken lane','Vertiefter Weg'],[28,7,41],212,38,36],[['Towards Trondheim','Blick nach Trondheim'],[10,10,40],352,9,190],[['Along the stone bar','Am Steindamm'],[40,2,-70],30,14,330]
  ],
  story:[
    ['Monks lived on the island first: the Benedictine abbey of Nidarholm stood here in the Middle Ages. After the Swedes had held Trondheim in 1658, the island was fortified. The tower was built about 1675, and most of the fort was finished by 1707.','Zuerst lebten Mönche auf der Insel: Im Mittelalter stand hier die Benediktinerabtei Nidarholm. Nachdem die Schweden 1658 Trondheim besetzt hatten, wurde die Insel befestigt. Der Turm entstand um 1675, und 1707 war die Festung im Wesentlichen fertig.'],
    ['From 1680 to 1850 Munkholmen was a prison of the state. Its best known prisoner was Peder Schumacher Griffenfeld, once the most powerful man beside the Danish king, who spent 18 years here.','Von 1680 bis 1850 war Munkholmen Staatsgefängnis. Der bekannteste Gefangene war Peder Schumacher Griffenfeld, einst der mächtigste Mann neben dem dänischen König, der 18 Jahre hier verbrachte.'],
    ['Between 1825 and 1850 the star of bastions gave way to the plain outline of today. German troops placed anti-aircraft guns on the rampart from 1940 to 1945. The fort has been protected since 1934, and since 1967 it has been open to the people of the town.','Zwischen 1825 und 1850 wich der Stern aus Bastionen dem schlichten Umriss von heute. Von 1940 bis 1945 stellten deutsche Truppen Flakgeschütze auf den Wall. Seit 1934 steht die Festung unter Schutz, seit 1967 ist sie den Leuten der Stadt offen.']
  ],
  themes:[],
  sources:[['Riksantikvaren: Munkholmen (PDF)','https://www.riksantikvaren.no/content/uploads/2019/10/3.munkholmen.pdf'],['Store norske leksikon: Munkholmen','https://snl.no/Munkholmen'],['lokalhistoriewiki.no: Munkholmen','https://www.lokalhistoriewiki.no/wiki/Munkholmen']],
  about:['Rampart, walls, tower and roofs were measured in the open laser survey of Norway, with a point every 25 cm. The outlines of the houses follow OpenStreetMap. Windows, doors, gate, lighthouse and gun are drawn after photographs. The back walls of some houses, the engine house and the mouth of the passage in the lane are estimated. The houses of Trondheim stand on their real outlines, with recorded or estimated heights; their windows and colours are only a likeness.','Wall, Mauern, Turm und Dächer sind in der offenen Laservermessung Norwegens mit einem Punkt alle 25 cm gemessen. Die Umrisse der Häuser folgen OpenStreetMap. Fenster, Türen, Tor, Leuchtturm und Geschütz sind nach Fotografien gezeichnet. Die Rückseiten einiger Häuser, das Spritzenhaus und die Mündung des Gangs im vertieften Weg sind geschätzt. Die Häuser von Trondheim stehen auf ihren echten Umrissen, mit erfassten oder geschätzten Höhen, Fenster und Farben sind nur ähnlich.'],
  more:(k,ground,p,data)=>{pave(data,[[-4,-50],[55,-34],[46,-64],[35,-80],[38,-97],[32,-112],[7,-59]]);pave(data,[[80,34],[57,69],[51,61],[39,70],[41,80],[74,70],[81,48]]);build(k,ground)}
}),land}
