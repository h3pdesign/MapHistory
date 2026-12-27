import {ASHLAR,grow,IRON,PAVING,PLAIN,WOOD,within} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/tortosa.js'

// Tortosa, today Tartus. The plan follows that of Rey of 1871, laid over a satellite picture by its hall, its corners and its ditch;
// heights are from photographs. Houses stand in, on and against the ruin, as they do today. Level 0 is the road by the sea.
const town=flat(townOf(around))
const KEEP=[[-57.6,-12.2],[-40.8,-16.4],[-40,-11.6],[-16.9,-15.3],[-7.9,27.6],[-28,33],[-27,40.9],[-43.1,44.5],[-47.2,28],[-42,27.1],[-47.2,2.4],[-53.9,4.2]]
const HALL=[[-42.7,-57.8],[5.6,-72.4],[14.7,-54.6],[-40.8,-38.4]],NORTH=[[-11.9,-78.8],[1.1,-83],[.1,-86.6],[9.7,-89.6],[10.6,-86],[19.4,-88.6],[23.7,-75.3],[-11.9,-68.6]],NW=[[-52.9,-72.1],[-26.9,-79.8],[-18.1,-79.7],[-15,-68.8],[-43.4,-60]]
const CORNER=[[-85.3,-65.4],[-56,-71.4],[-53.6,-62.6],[-81.4,-54]],WEST=[[-67.5,-53.8],[-52.9,-58.3],[-42.4,-25],[-57,-20.7]],CHAPEL=[[14.1,-46.2],[38.5,-58.6],[44.5,-46.1],[20.5,-33.3]],GATE=[[3.5,-131.7],[15.4,-133.3],[17.6,-113.9],[5.9,-112.3]]
const EAST=[[39,-35.4],[54.4,-38.3],[56.8,-27.1],[64.3,-28.5],[67.1,-18.9],[59.6,-17.3],[65.9,12.6],[69,12.1],[71.1,20.9],[67.7,21.5],[68,33.7],[65.4,41.6],[69.1,45.8],[63.7,56.5],[58,53.8],[47.4,84.3],[51.2,87.7],[46.9,95.1],[41.1,91.3],[21.1,108.4],[25.8,114],[18.7,120.6],[13.5,115.5],[5.2,124],[-2.2,112.5],[29.3,82.9],[52.3,30.7]]
const OUTER=[[-73.9,-67.8],[-80,-83.8],[-48.8,-91.3],[5.4,-113.6],[17.2,-115],[62.9,-127.8],[74.9,-87.3],[79.5,-88.3],[82.4,-77.1],[78.4,-76.1],[90.2,-44.2],[94.6,-24.8],[100.8,-26],[101.1,-13.7],[96.7,-15.8],[95.4,6.1],[95.8,32.5],[99.8,32.5],[99.4,51.3],[91.8,50.4],[73.9,94.9],[78.8,95.7],[74.2,105.8],[69.6,103.3],[65.4,112.1],[41.9,133.3],[44.4,136.1],[34.8,143.2],[32.4,139.9],[-3.2,160.5]]
const SEA=[[-43.1,44.5],[-27.7,105.2],[-9.4,166.4]],INSIDE=[...OUTER,[-9.4,166.4],[-27.7,105.2],[-43.1,44.5],[-57.6,-12.2],[-67.5,-53.8]]
// The shore from north to south, after the satellite picture.
const SHORE=[[-303,4],[-259,33],[-185,18],[-151,62],[-112,165],[-87,190],[-63,278]]
const shore=z=>{if(z<=4)return -303;for(let i=1;i<SHORE.length;i++){const [a,b]=[SHORE[i-1],SHORE[i]];if(z<=b[1])return a[0]+(b[0]-a[0])*Math.max(0,(z-a[1])/(b[1]-a[1]||1))}return -63+(z-278)*.1}
export function land(x,z,natural){
  const r=Math.hypot(x,z);if(r>=890&&natural<1)return -8
  if(r<460){const e=x-shore(z);if(e<0&&z>4)return Math.max(-6,-3+e*.12);if(e<14&&z>4)return -3+e*.2;if(z<=4&&natural<-2.2)return Math.max(-3,natural)}
  const far=natural<0?natural:natural*.75
  if(within(INSIDE,x,z)){const d=apart(INSIDE,x,z);return x>-40?Math.min(2.4,d*.25+.8):Math.max(.4,2.4-(-40-x)*.12)}
  const d=apart(INSIDE,x,z);if(d>70)return far
  // The outer ditch lies open in the east and north.
  const near=x>20&&z>-150&&z<120?(d<16?-1.8:-1.8+(d-16)*.35):.2,t=Math.min(1,Math.max(0,(d-24)/46))
  return Math.min(near,3)*(1-t)+Math.max(0,far)*t
}

export function build(k,ground){
  const {u,named,made,R,sides,mass,wedges,hall,arch,block,loose,fallen,path,flag,person,tree,hole,wall,line,palm,roll}=crusader(k,ground,{stone:'#c9b491',trim:'#dcc9a2',roof:'#b9ad97'})
  const WARM='#c8b08a',RED='#b39678',PLASTER='#d5cbb5',facing=(r,x,z)=>sides(r).sort((a,b)=>b.n[0]*x+b.n[1]*z-a.n[0]*x-a.n[1]*z||b.long-a.long)[0]
  const at=(f,v,y,w,h,kind='rect',d=.5)=>[f.at(v),y,kind,w,h,d,'dark'],row=(f,from,to,n,y,w=1,h=1.6,kind='rect')=>Array.from({length:n},(_,i)=>at(f,from+(to-from)*(n>1?i/(n-1):.5),y,w,h,kind))
  const shutters=(f,list,ink='#8a5748')=>loose(ink,WOOD,()=>{for(const [v,y,w,h] of list)block(f,v-w/2,v+w/2,y,y+h,.05,-.05)})
  // Big stones with a rough face, as the Templars laid them.
  const bosses=(f,y0,y1,skip=()=>false)=>{for(let y=y0,j=0;y<y1;y+=.8,j++)for(let v=.05+(j%2)*.6;v<f.long-1.7;){const a=1+roll()*.9;if(roll()<.3&&!skip(v,y,a))loose(['#bfa983','#d2bd96','#b59c78'][j%3],PLAIN,()=>block(f,v,v+a-.07,y,y+.73,.05+roll()*.06));v+=a}}

  named(['Keep by the sea','Wohnturm am Meer'],['The keep of the Templars stood here on the shore, about 35 metres square on a sloping foot, with its own ditch cut in the rock. In 1188 Saladin took the town, but the Templars held out in this tower. In 1291 they blew parts up before they left. What is left was built into houses; the front with the many windows was later a government building.','Hier am Ufer stand der Wohnturm der Templer, rund 35 Meter im Quadrat auf schrägem Sockel, mit einem eigenen, in den Fels gehauenen Graben. 1188 nahm Saladin die Stadt, doch in diesem Turm hielten sich die Templer. 1291 sprengten sie Teile davon, ehe sie abzogen. Der Rest wurde in Häuser verbaut; die Front mit den vielen Fenstern gehörte später zu einem Amtsgebäude.'],()=>{
    const f=face([-47.2,2.4],[-42,27.1]),L=f.long
    mass(KEEP,-1.5,8.5,{high:0,ink:WARM,openings:[at(f,13.6,.35,2.2,2.6,'pointed',1.2),...row(f,2,6.6,3,5.4,.95,1.9),...row(f,11.5,18.4,3,5.4,1,1.9)]})
    const B=[[-46.4,2.5],[-41.2,27],[-30,24.6],[-35.2,.1]],w=face(B[0],B[1])
    mass(B,8.5,14.6,{high:0,ink:'#cfb78e',openings:row(w,1.8,7.4,4,10.6,1,1.9).concat(row(w,11,21.5,4,10.6,1.1,1.9))})
    for(const [v,n] of [[3.6,3]])for(let i=0;i<n;i++)loose('#e2d3b0',PLAIN,()=>arch(w,v+i*1.7,12.9,13.1,.52,.16,.05,8,12,170))
    shutters(f,[...[2,4.3,6.6].map(v=>[v,5.4,.95,1.9]),...[11.5,14.95,18.4].map(v=>[v,5.4,1,1.9])]);shutters(w,[1.8,3.67,7.4,11,14.5,18,21.5].map(v=>[v,10.6,1.05,1.9]),'#a98f7c')
    loose('#ddcba4',PLAIN,()=>{block(w,0,w.long,14.45,14.7,.12);block(w,.6,w.long-.6,12.95,13.05,.05)});bosses(f,-.4,4.4,(v,y,a)=>v+a>12.3&&v<15&&y<3.2)
    // Wings to the north and south of it.
    const N=[[-57.4,-12],[-41,-16],[-37.6,-1.5],[-54,3]],n=face(N[0],N[3]);mass(N,8.4,10.6,{high:.5,rag:.4,ink:WARM});for(const v of [4.2,7.4])loose('#e0cfa8',PLAIN,()=>{arch(n,v,4.4,7,1.1,.3,.06,8,12,170);block(n,v-1.1,v+1.1,4.4,7,.03)});shutters(n,[[4.2,4.5,1.6,2.6],[7.4,4.5,1.6,2.6]])
    const S=[[-47,28.4],[-28.2,33.2],[-27.2,40.7],[-43,44.3]],s=face(S[0],S[3]);mass(S,8.4,16.4,{high:.9,rag:.1,ink:PLASTER,kind:PLAIN,openings:[...row(s,3,13,4,10,1.1,1.7),...row(s,3,13,4,13.2,1.1,1.7)]})
    // Stair to a door between the front and the southern wing.
    const [a,b]=[f.at(L-1.6,.6),f.at(L-1.6,6)];u({ink:'#d8cbaf',kind:PAVING},()=>k.stairs([b[0],b[1],.35],[a[0],a[1],4.2],2));loose('#4a3a2c',WOOD,()=>block(f,L-2.3,L-.9,4.25,6.8,.06))
    flag(-45,4,14.6,5,[['#ce1126',0,.34],['#ffffff',.34,.67],['#111111',.67,1]],[2,1.2])
  })
  named(['Great hall','Großer Saal'],['The hall of the Templars was 44 metres long and 15 wide. A row of five columns carried its vault in two aisles. Its high walls still close the inner square to the north, but the vault has fallen. Houses now lean against the walls and stand between them.','Der Saal der Templer war 44 Meter lang und 15 breit. Eine Reihe von fünf Säulen trug sein Gewölbe in zwei Schiffen. Seine hohen Mauern schließen noch heute den inneren Platz nach Norden ab, das Gewölbe ist eingestürzt. Häuser lehnen heute an den Mauern und stehen dazwischen.'],()=>{
    made(()=>wall(turn(HALL),(x,z)=>x>4?12.4:14.6,{rag:.5,step:2,inner:[grow(turn(HALL),-1.9)],foot:-1}),RED)
    const s=facing(HALL,.25,1)
    // Traces of tall windows, walled up, and what the houses broke through.
    for(const v of [5,29.5,37.5,45.5])if(v<s.long-3)loose('#a78a6b',PLAIN,()=>{arch(s,v,6,9.4,1.5,.35,.06,8,12,170);block(s,v-1.5,v+1.5,5.4,9.4,.025)})
    for(const [v,y] of [[3.6,11],[7,11.6],[24.4,10.4],[27,11.4],[33,8],[41,11]])hole(s,v,y,.7,1.1)
    const H=R(s,11,21,4.4,-.2),h=face(s.at(11,4.4),s.at(21,4.4));mass(H,1,17.6,{high:.3,rag:.05,ink:PLASTER,kind:PLAIN,openings:[...row(h,1.6,8.4,3,14.2,1.7,1.5),...row(h,1.2,8.8,5,8.2,.8,1.4)]});loose('#8c8a84',PLAIN,()=>block(h,2.6,8.9,7,7.9,1.2));loose('#c7bca4',PLAIN,()=>{for(const v of [1.6,5,8.4])block(h,v-1.1,v+1.1,15.8,16,.12)})
    mass(R(s,28.4,40,7,-.2),1,11.8,{high:.9,rag:.5,ink:RED,openings:row(face(s.at(28.4,7),s.at(40,7)),1.6,10.2,4,8.2,.9,1.6)})
    // Springing of the vault on the northern side inside.
    const n=face(HALL[1],HALL[0]);loose('#bda47f',ASHLAR,()=>{for(let i=1;i<6;i++){const v=n.long*i/6;block(n,v-.8,v+.8,5.5,7,-1.85,-2.5,-1.9);block(n,v-1.3,v+1.3,7,8.4,-1.85,-3.1,-2.4);block(n,v-2,v+2,8.4,9.8,-1.85,-3.9,-3)}})
  })
  named(['Northern ranges','Nordflügel'],['Vaulted rooms ran along the inner wall in the north. Broken vaults still hang from the wall above the lane. A pointed gate under stone brackets leads through the ranges to the inner square.','Gewölbte Räume zogen sich im Norden an der inneren Mauer entlang. Zerbrochene Gewölbe hängen noch über der Gasse an der Mauer. Ein spitzbogiges Tor unter steinernen Konsolen führt durch die Bauten zum inneren Platz.'],()=>{
    const n=facing(NORTH,0,-1);mass(NORTH,-1,11.5,{ink:RED,rag:1.2,high:1.4});mass(NW,-1,8.6,{ink:RED,rag:1.2,high:1.2})
    mass([[-14.8,-68.4],[-12.1,-69.2],[-12.1,-79.2],[-17.7,-79.6]],6.2,8.8,{ink:RED,rag:.5,high:.6})
    const g=facing([[1.1,-83],[.1,-86.6],[9.7,-89.6],[10.6,-86]],0,-1);wedges(g,g.long/2,.3,2.6,4.4,{wide:.6,out:.14});loose('#4b3a2c',WOOD,()=>block(g,g.long/2-1.25,g.long/2+1.25,.3,3.2,.05));loose('#dcc9a2',PLAIN,()=>{for(let i=0;i<5;i++){const v=1.2+i*(g.long-2.4)/4;for(let j=0;j<2;j++)block(g,v-.35,v+.35,7.4+j*.55,7.95+j*.55,.5+j*.45)}})
    mass([[1.4,-83],[.4,-86.4],[9.6,-89.3],[10.4,-86]],11.5,14.4,{high:.3,rag:.1,ink:PLASTER,kind:PLAIN,openings:row(face([9.6,-89.3],[.4,-86.4]),1.6,8,4,12.2,.9,1.5)})
    for(const f of [n])bosses(f,0,6)
  })
  named(['Western range and passage','Westflügel und Durchgang'],['A vaulted range closes the castle towards the sea. The lane into the old town runs through it under a high pointed vault.','Ein gewölbter Flügel schließt die Burg zum Meer hin ab. Durch ihn führt die Gasse in die Altstadt unter einem hohen Spitzgewölbe.'],()=>{
    const w=face(WEST[0],WEST[3]),o=face(WEST[2],WEST[1]),v=22,p=w.at(v),q=o.at(o.long-v)
    mass(R(w,0,v-3.2,0,-15.2),-1,11,{ink:WARM,high:1,rag:.8,openings:[...row(w,3,16,4,7.4,.9,1.6),at(w,8.5,1,.3,1.5)]});mass(R(w,v+3.2,w.long,0,-15.2),-1,11,{ink:WARM,high:1,rag:.8,openings:row(w.long>30?face(w.at(v+3.2),w.at(w.long)):w,2,7,2,7.4,.9,1.6)})
    hall(p,q,6.6,{y:.9,high:9.2,crown:6,spring:3.2,ink:WARM});wedges(w,v,1,4.8,6,{wide:.7})
    mass(CORNER,-1,8.6,{ink:WARM,high:.8,rag:.8});bosses(facing(CORNER,-1,.2),0,5)
  })
  named(['Chapel','Kapelle'],['The chapel of the castle is a plain hall of four vaulted bays, built early in the 13th century. Houses have hidden it almost completely.','Die Burgkapelle ist ein schlichter Raum aus vier gewölbten Jochen vom Anfang des 13. Jahrhunderts. Häuser verdecken sie fast ganz.'],()=>{
    const w=face(CHAPEL[0],CHAPEL[3]);mass(CHAPEL,-1.5,10,{ink:RED,high:.6,rag:.5,openings:[at(w,w.long/2,1.2,1.8,3.4,'pointed',1)]});wedges(w,w.long/2,1.2,1.8,3.4,{wide:.6})
    const s=facing(CHAPEL,.45,1);for(let i=0;i<4;i++)loose('#a78a6b',PLAIN,()=>block(s,3.4+i*6.6,4.6+i*6.6,5,8,.03));loose(RED,ASHLAR,()=>{for(let i=0;i<5;i++)block(s,.1+i*6.6,1+i*6.6,1,8,.7,-.1)})
  })
  named(['Inner wall with vaulted halls','Innere Mauer mit Gewölbehallen'],['A chain of vaulted halls, more than 160 metres long, lined the inner wall to the east and south, with square towers in front. Shops, workshops and flats fill them today, and houses stand on their roofs.','Eine Kette gewölbter Hallen von mehr als 160 Metern Länge säumte die innere Mauer im Osten und Süden, davor standen eckige Türme. Heute füllen Läden, Werkstätten und Wohnungen die Hallen, und auf ihren Dächern stehen Häuser.'],()=>{
    const F=sides(EAST),open=[];for(const f of F)if(f.long>16)for(let v=4.5;v<f.long-3;v+=6.4)open.push(at(f,v,(ground(...f.at(v,1))||0)+.3,2.4,3.2,'pointed',1))
    mass(EAST,-3,8.2,{ink:RED,high:.8,rag:.9,openings:open.filter(o=>o[1]>-2.8)})
  })
  named(['Outer wall and ditch','Äußere Mauer und Graben'],['The outer wall with its square towers stands on the edge of a ditch cut into the rock, which still lies open in the east. The inhabitants put their houses straight on top of it.','Die äußere Mauer mit ihren eckigen Türmen steht am Rand eines in den Fels gehauenen Grabens, der im Osten noch offen liegt. Die Bewohner setzten ihre Häuser direkt darauf.'],()=>{
    for(let i=0;i<OUTER.length-1;i++)made(()=>line(OUTER[i],OUTER[i+1],2.4,x=>x>20?5.4:4.6,{rag:1,step:2,sink:3.4}),i%2?RED:'#bda27d')
    fallen(40,()=>{const i=5+Math.floor(roll()*17),[a,b]=[OUTER[i],OUTER[i+1]],t=roll();return [a[0]+(b[0]-a[0])*t+4+roll()*6,a[1]+(b[1]-a[1])*t+roll()*4]},{size:[.25,.7]})
  })
  named(['Gate tower','Torturm'],['The way into the castle led over a bridge in the north to this gate tower. Behind it a second gate opened to the inner ward. Its rooms are lived in.','Der Weg in die Burg führte im Norden über eine Brücke zu diesem Torturm. Dahinter öffnete sich ein zweites Tor zur inneren Burg. Seine Räume sind bewohnt.'],()=>{
    const w=face(GATE[0],GATE[3]),s=facing(GATE,0,1);mass(GATE,-2,11.4,{ink:RED,high:.9,rag:.5,openings:[at(w,4.6,.4,3,4.2,'pointed',1.4),at(s,s.long/2,.6,3,4.2,'pointed',1.4),...row(w,10,17,3,7.4,.9,1.5)]});wedges(w,4.6,.4,3,4.2);wedges(s,s.long/2,.6,3,4.2);bosses(w,-.4,5.4,(v,y,a)=>v+a>2.4&&v<6.9)
  })
  named(['Sea wall','Seemauer'],['The wall along the shore was once washed by the waves. Today a broad road runs in front of it.','Die Mauer am Ufer wurde einst von den Wellen umspült. Heute verläuft davor eine breite Straße.'],()=>{for(let i=0;i<SEA.length-1;i++){made(()=>line(SEA[i],SEA[i+1],2.6,(x,z)=>z<110?7.4:4.6,{rag:.9,step:2.2,sink:3}),WARM);bosses(face(SEA[i],SEA[i+1]),0,3)}})

  // Houses: those on the vaults and towers stand on the roofs, the others on the ground.
  const ROOFS=[[EAST,8.2],[NORTH,11.5],[NW,8.6],[CORNER,8.6],[CHAPEL,10],[KEEP,8.5]],BUSY=[HALL,WEST,GATE,[[-60,-16],[-60,46],[-26,46],[-30,-3],[-36,-18]],[[-24,-40],[14,-51],[20,-30],[28,-12],[24,10],[8,10],[2,-12],[-26,-24]]],mid=r=>[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length]
  const on2=ROOFS.map(()=>[]),low=[],hit=(ring,h)=>within(ring,...mid(h.rings[0]))||h.rings[0].some(p=>within(ring,...p))||ring.some(p=>within(h.rings[0],...p))
  for(const h of town.houses){
    if(BUSY.some(r=>hit(r,h)))continue
    const i=ROOFS.findIndex(([r])=>hit(r,h));if(i>=0){if(h.rings[0].every(p=>within(ROOFS[i][0],...p)&&apart(ROOFS[i][0],...p)>.3))on2[i].push({...h,high:3.2});continue}
    low.push(within(INSIDE,...mid(h.rings[0]))?{...h,high:Math.min(h.high,6.6)+(h.rings[0].length%3)*1.6}:h)
  }
  // The quarter is packed with small houses that the map leaves out: they fill the free places inside the walls.
  const lanes=town.streets.map(([w,l])=>[w,l]),way=(x,z)=>lanes.some(([w,l])=>l.some((a,i)=>{const b=l[i+1];if(!b)return false;const d=[b[0]-a[0],b[1]-a[1]],t=Math.max(0,Math.min(1,((x-a[0])*d[0]+(z-a[1])*d[1])/(d[0]**2+d[1]**2||1)));return Math.hypot(x-a[0]-d[0]*t,z-a[1]-d[1]*t)<w/2+1.2})),D=[Math.cos(.3),-Math.sin(.3)]
  for(let i=-15;i<16;i++)for(let j=-22;j<20;j++){
    const a=i*8.6+roll()*1.6,b=j*8+roll()*1.6,x=D[0]*a-D[1]*b,z=D[1]*a+D[0]*b,w=3.2+roll()*1.3,d=2.9+roll()*1.3,q=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([p,o])=>[x+D[0]*p-D[1]*o,z+D[1]*p+D[0]*o])
    if(roll()<.9&&[...q,[x,z]].every(p=>within(INSIDE,...p)&&apart(INSIDE,...p)>1.6&&!way(...p)&&![...ROOFS.map(r=>r[0]),...BUSY].some(r=>within(r,...p)||apart(r,...p)<1.4)&&!low.some(h=>within(h.rings[0],...p)||apart(h.rings[0],...p)<.8)))low.push({high:3.4+Math.floor(roll()*3)*2.4,lean:0,rings:[[...q].reverse()]})
  }
  const look={sea:-3,tree,trees:0,walls:['#ddd4c0','#cfc3aa','#e6dfd0','#d2c3a4','#c9bda5'],roofs:[['#c8c0b0',PLAIN]],flat:[['#cdc5b5',PLAIN],['#bdb4a2',PLAIN],['#d8d1c2',PLAIN]]}
  drawTown(k,{...town,houses:low},{...look,trees:260,y:(x,z)=>ground(x,z),clear:(x,z)=>ROOFS.some(([r])=>within(r,x,z))||BUSY.some(r=>within(r,x,z)),ground:'#b3a993',street:'#8b8782'})
  ROOFS.forEach(([ring,y],i)=>{drawTown(k,{land:[],green:[],streets:[],trees:[],houses:on2[i],dry:()=>true},{...look,y})
    // Rooms that the inhabitants set on the vaults, where the map shows no single houses.
    const m=[Math.min(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[1]))];if(i<5)for(let x=m[0]+4;x<m[1]-2;x+=7.6)for(let z=m[2]+4;z<m[3]-2;z+=7.6){
      const a=2.4+roll(),b=2.2+roll(),q=[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]];if(roll()<.7&&q.every(p=>within(ring,...p)&&apart(ring,...p)>1)&&!on2[i].some(h=>h.rings[0].some(p=>Math.hypot(p[0]-x,p[1]-z)<5)||within(h.rings[0],x,z)))mass(q,y,y+2.9+roll()*.8,{high:0,ink:['#ddd4c0','#cfc3aa','#e6dfd0'][Math.floor(roll()*3)],kind:PLAIN,openings:[at(face(q[0],q[3]),b,y+1,.9,1.1,'rect',.2),at(face(q[3],q[2]),a,y+.9,.9,1.2,'rect',.2)]})}})

  // The inner square with an old column, trees and people; the road and beach by the sea.
  loose('#a7a197',PAVING,()=>k.lid(turn([[-22,-37],[13,-47],[19,-29],[26,-12],[23,8],[10,8],[3,-12],[-24,-24]]),2.52));path([[-90,-29],[-68,-32],[-44,-36],[-26,-33]],5)
  loose('#c2aa88',PLAIN,()=>{k.cone(22,-22.5,1.7,1.7,2.3,2.95,14);k.cone(22,-22.5,.55,.5,2.9,5.2,14)})
  path([[-112,-170],[-104,-90],[-92,-30],[-76,30],[-58,95],[-36,170],[-10,250]],15,{ink:'#7f7d79'});path([[-124,-170],[-117,-90],[-106,-30],[-90,35],[-72,100],[-50,172],[-24,250]],5,{ink:'#c4a58c'})
  for(let i=0;i<13;i++){const t=i/12,x=-60+t*50,z=-20+t*170;if(i%3!==1)palm(x-3,z,5+roll()*2);else tree(x-3,z,{h:3,kind:'bush',ink:'#5d6f3c'})}
  for(const [x,z,h] of [[-6,-37,5],[4,-41,5],[-14,-35,5],[14,-25,7],[17,-8,7],[20,2,7],[-2,-6,8]])tree(x,z,{h,ink:'#55703a'})
  for(let i=0;i<70;i++){const z=60+roll()*130,x=shore(z)+16+roll()*20;if(x<-22+(z-60)*.2-26){const y=ground(x,z);loose(['#d86a3c','#3f78a8','#e2c24a','#4c8a5c','#c94f5e'][i%5],PLAIN,()=>k.cone(x,z,1.3,.08,y+1.9,y+2.5,8));loose('#8a8a86',IRON,()=>k.beam([x,y,z],[x,y+2,z],.05))}}
  for(let i=0;i<34;i++)i<20?person(-14+roll()*34,-40+roll()*24,roll()*360,{y:2.52,coat:['#3f5a78','#a44b3c','#2d2d32','#e3ddd0'][i%4]}):person(-66+roll()*8,-8+roll()*30,roll()*360,{coat:['#3f5a78','#a44b3c','#e3ddd0'][i%3]})
}

export const castle={
  id:'tortosa',name:['Tortosa Castle (Tartus)','Burg Tortosa (Tartus)'],place:['Tartus, Syria','Tartus, Syrien'],spot:[35.8764,34.8933],zero:3,dem:'tortosa',usual:2010,seed:87,reach:420,
  soil:{uGrass:'#a29a6c',uDry:'#bfa77f',uSoil:'#b8936a',uRock:'#c4b392',uTree:'#5b6d3c'},sun:[236,40],air:['#4f90d4','#e6e8e4'],haze:.0001,
  stages:[[2010,['About 2010','Um 2010'],['The ruin and the houses in it as photographs from before the war in Syria show them.','Die Ruine und die Häuser darin, wie Fotografien aus der Zeit vor dem Krieg in Syrien sie zeigen.']]],
  home:[[-10,4,6],238,24,195],cover:[[-22,6,-2],244,14,120],mini:{view:[[0,4,0],230,40,330],foot:-5},table:[4,8,125,238],
  sights:[
    [['Seafront with the keep','Seeseite mit Wohnturm'],[-46,7,15],258,3,54],[['Great hall and inner square','Großer Saal und innerer Platz'],[-4,8,-46],164,7,56],[['Passage to the sea','Durchgang zum Meer'],[-47,4.4,-33],106,5,27],[['Chapel','Kapelle'],[24,6,-44],214,26,44],[['Vaulted halls','Gewölbehallen'],[52,5,40],276,26,90],[['Outer wall and ditch','Äußere Mauer und Graben'],[94,3,0],76,9,70],[['Gate tower','Torturm'],[8,5,-122],298,12,52],[['From above','Von oben'],[4,0,8],200,70,330]
  ],
  cuts:[],
  story:[['The Templars received Tortosa in 1152 and made it their strongest place on the Syrian coast. A second wall and ditch enclosed the castle, a third the town with its cathedral of Our Lady, a goal of pilgrims. When Saladin came in July 1188, he took the town but not the keep.','Die Templer erhielten Tortosa 1152 und machten es zu ihrem stärksten Platz an der syrischen Küste. Eine zweite Mauer und ein Graben umschlossen die Burg, eine dritte die Stadt mit der Kathedrale Unserer Lieben Frau, einem Ziel von Pilgern. Als Saladin im Juli 1188 kam, nahm er die Stadt, nicht aber den Wohnturm.'],['It was among the last places the crusaders held on the mainland. After the fall of Acre the Templars left Tortosa in August 1291 and kept only the island of Arwad opposite, until 1302. Later families moved into the ruin. Their houses fill it to this day and make it one of the few crusader castles that is still a quarter of a town.','Es gehörte zu den letzten Plätzen der Kreuzfahrer auf dem Festland. Nach dem Fall von Akkon verließen die Templer Tortosa im August 1291 und hielten nur noch die Insel Arwad gegenüber, bis 1302. Später zogen Familien in die Ruine. Ihre Häuser füllen sie bis heute und machen sie zu einer der wenigen Kreuzfahrerburgen, die noch ein Stadtviertel sind.']],
  themes:[['k',['Crusades','Kreuzzüge']],['é',['Knights Templar','Tempelritter']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The plan is that of Emmanuel Guillaume Rey from 1871, laid over a satellite picture; it fits to about five metres. The seafront, the southern side of the hall and the passage were drawn after photographs, heights are good to about two metres. How much of the inner and outer wall still stands behind the houses is hard to see, their heights are our estimate. Larger houses come from maps; the many small ones between the walls and the rooms on the vaults are placed freely. Nothing lost has been rebuilt, and no rooms are drawn inside.','Der Plan stammt von Emmanuel Guillaume Rey aus dem Jahr 1871, über ein Satellitenbild gelegt; er passt auf etwa fünf Meter. Die Seeseite, die Südseite des Saals und der Durchgang wurden nach Fotografien gezeichnet, Höhen stimmen auf etwa zwei Meter. Wie viel von innerer und äußerer Mauer hinter den Häusern noch steht, ist schwer zu erkennen, ihre Höhen sind unsere Schätzung. Größere Häuser stammen aus Karten; die vielen kleinen zwischen den Mauern und die Aufbauten auf den Gewölben sind frei gesetzt. Nichts Verlorenes wurde ergänzt, Räume innen sind nicht gezeichnet.'],
  sources:[['The Templars, the History and the Myth: Outremer','https://erenow.org/postclassical/the-templars-the-history-and-the-myth/17.php'],['Emmanuel Guillaume Rey, plan of Tortosa, 1871','https://commons.wikimedia.org/wiki/File:Chateau-Tortose_Emmanuel_Guillaume-Rey_1871.png'],['OpenStreetMap','https://www.openstreetmap.org/copyright'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Citadel_of_Tartus']],
  land,build
}
