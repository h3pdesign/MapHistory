import {ASHLAR,EARTH,grow,IRON,PAVING,PLAIN,RUBBLE,within,WOOD} from './kit.js'
import {face} from './facade.js'
import {apart} from './fort.js'
import {crusader,flat,point,turn} from './crusader.js'
import {drawTown,townOf} from './town.js'
import around from './towns/ajloun.js'

// Ajloun Castle, Qal'at ar-Rabad: the castle of Saladin's side against the crusaders. Outline from OpenStreetMap (ODbL), inner walls
// after the plan on the information board at the site, heights from two photographs taken on the square. Level 0 is that square.
const town=flat(townOf(around))
const OUT=[[38.8,-2.9],[10.3,-52.5],[1.8,-45],[6.2,-39.3],[-3,-34.1],[-7.1,-35.1],[-16.5,-27.5],[-15,-23.9],[-41.8,-8.2],[-16.9,45.3],[7.4,28.4],[13.6,39.2],[33.5,29],[22.2,9.7]]
const SQUARE=[[44.5,-34.8],[55.5,-11.1],[63.3,-15],[75.8,-21.8],[69.6,-28.2],[63.1,-44.9]]
// Heights of the rock and the ditch around the walls: x, z, height.
const SPOTS=[[37,-9,12.6],[31,-20,12.8],[24,-32,12.6],[17,-44,12],[40,-14,8],[37,-24,7.6],[30,-34,6.4],[23,-46,6.6],[14,-56,8.6],[44,-9,8.4],[46,-3,7.4],[41,-28,1.6],[36,-39,2.4],[43,-36,.4],[52,-8,.6],[60,-10,0],[28,-52,3],[2,-54,10],[0,-44,11.4],[-8,-40,11.6],[-20,-30,11.4],[-32,-18,11],[-46,-8,8.6],[-40,4,9.6],[-31,22,8.6],[-22,44,6.6],[-17,50,5],[-4,40,8.4],[4,33,8.6],[10,41,5.4],[22,38,4.4],[35,31,3.2],[31,20,6.4],[25,9,8],[36,4,7.6],[42,8,5.4],[46,18,3.4],[-10,58,1],[14,52,.4],[36,42,-1.4],[-34,46,1]]
export function land(x,z,natural){
  if(within(OUT,x,z))return apart(OUT,x,z)<3?6:8
  if(within(SQUARE,x,z))return 0
  const m=apart(OUT,x,z),q=apart(SQUARE,x,z),n=q<14?natural*q/14:natural;if(m>58)return n
  let s=0,w=0;for(const [a,b,h] of SPOTS){const v=1/((x-a)**2+(z-b)**2+.5)**1.7;s+=v*h;w+=v}
  let g=s/w;if(q<4)g*=q/4
  const t=Math.min(1,Math.max(0,(m-16)/42));return g+(n-g)*t*t*(3-2*t)
}

export function build(k,ground){
  const STONE='#c2ab84',PALE='#d9cbab',DARK='#9c8865',c=crusader(k,ground,{stone:STONE,trim:'#d6c6a0',roof:'#bfae8c',dark:'#8f8672'}),{named,made,loose,block,wedges,hole,R,sides,on,person,tree,roll}=c,WALK=['#bdac8a',EARTH]
  /** Bosses: rough blocks that stand out from a face, in courses, as on most walls of the castle. */
  const boss=(f,y0,y1,n=.55,free=[],inks=[PALE,'#b39d76',DARK,'#c9b48c'])=>{for(let y=y0,j=0;y+.5<y1;y+=.64,j++)for(let v=.15+(j%2)*.5;v+.6<f.long;){const l=Math.min(f.long-v-.1,.6+roll()*.6);if(roll()<n&&!free.some(([a,b,p,q])=>v+l>a&&v<b&&y+.6>p&&y<q)){const o=.08+roll()*.16;loose(inks[Math.floor(roll()*4)],ASHLAR,()=>block(f,v+.05,v+l-.05,y+.05,y+.56,o))}v+=l}}
  const by=(F,x,z)=>F.reduce((a,f)=>f.n[0]*x+f.n[1]*z>a.n[0]*x+a.n[1]*z?f:a)
  /** Block with a ragged crown. wins: [nx, nz, along 0 to 1, y, width, height, kind]. */
  const tower=(ring,y0,y1,{wins=[],rag=.8,high=1.2,n=.5,ink=STONE,from=y0+4,only}={})=>{
    const r=turn(ring),F=sides(r),W=wins.map(([x,z,t,y,w,h,kind='rect'])=>{const f=by(F,x,z);return {f,v:f.long*t,y,w,h,kind}})
    made(()=>k.solid(r,y0,y1,{top:WALK,openings:W.map(o=>[o.f.at(o.v),o.y,o.kind,o.w,o.h,1])}),ink);if(high)made(()=>c.wall(r,y1+high,{rag,step:1.5,inner:[grow(r,-1.2)],foot:y1-1}),ink)
    for(const f of F)if(f.long>2.5&&(!only||only(f)))boss(f,from,y1-.2,n,W.filter(o=>o.f===f).map(o=>[o.v-o.w/2-.3,o.v+o.w/2+.3,o.y-.2,o.y+o.h+.2]));return F
  }
  const rail=(P,y)=>loose('#5f4a38',WOOD,()=>{for(let i=1;i<P.length;i++){const f=face(P[i-1],P[i]),n=Math.max(1,Math.round(f.long/2.2)),h=typeof y==='function'?y:()=>y;for(let j=0;j<n;j++){const a=f.long*j/n,b=f.long*(j+1)/n,p=(v,q)=>{const [x,z]=f.at(v);return [x,h(x,z)+q,z]};k.beam(p(a,0),p(a,1.15),.12);k.beam(p(a,1.1),p(b,1.1),.1);k.beam(p(a,.1),p(b,1.05),.08);k.beam(p(a,1.05),p(b,.1),.08)}}})
  const EAST=face([38.8,-2.9],[10.3,-52.5])

  named(['Tower at the gate','Turm am Tor'],['This tower guards the bridge and the way in. The entrance was moved here when the castle was enlarged in 1214 and again after 1260. Slits for archers lie low, and one window opens above them.','Dieser Turm bewacht die Brücke und den Eingang. Der Zugang wurde hierher verlegt, als man die Burg 1214 und erneut nach 1260 vergrößerte. Unten liegen Scharten für Bogenschützen, darüber öffnet sich ein Fenster.'],()=>{
    const r=[[38.8,-2.9],[30.1,-18],[20.4,-11.4],[28.6,2.4]];tower(r,6,33.6,{wins:[[1,-.6,.5,24.6,1.3,1.5],[1,-.6,.47,16.4,.22,2],[.6,1,.5,17,.2,1.8]],rag:.7,high:1.6,n:.8,from:12.6})
    made(()=>{k.solid(R(EAST,0,3.4,-4,0),33.5,35.9,{top:WALK});k.solid(R(EAST,11.2,17,-5,0),33.5,36.6,{top:WALK});k.solid(R(EAST,9.6,11.3,-3,0),33.5,35)});loose('#6f7376',IRON,()=>{for(let v=3.4;v<11;v+=1.2)k.beam(on(EAST,v,34.4,-1.4),on(EAST,v,36.6,-1.4),.05);k.beam(on(EAST,3.4,36.5,-1.4),on(EAST,10.8,36.5,-1.4),.06)})
  })
  named(['Bridge and gate','Brücke und Tor'],['Visitors climb a ramp and cross the ditch on a bridge; in the Middle Ages part of it could be drawn away. The outer gate has lost its vault. The ditch was cut 11 to 15 metres deep into the rock and gave the stone for the walls.','Besucher steigen eine Rampe hinauf und überqueren den Graben auf einer Brücke; im Mittelalter ließ sich ein Teil davon wegziehen. Das äußere Tor hat sein Gewölbe verloren. Der Graben wurde 11 bis 15 Meter tief in den Fels gehauen und lieferte den Stein für die Mauern.'],()=>{
    // The ramp in steps along the square, then the bridge.
    const P=[[41,-31.5],[44.2,-21.4],[48.8,-11]],Y=[1.4,6.6,12.2];for(let i=1;i<3;i++){const f=face(P[i-1],P[i]),n=10;for(let j=0;j<n;j++)made(()=>k.solid(R(f,j*f.long/n,(j+1)*f.long/n,-1.7,1.7),-4,Y[i-1]+(Y[i]-Y[i-1])*(j+.5)/n,{top:['#cbbd9d',PAVING]}),'#d2c5a6');rail([f.at(0,-1.5),f.at(f.long,-1.5)],(x,z)=>{const t=Math.hypot(x-f.at(0,-1.5)[0],z-f.at(0,-1.5)[1])/f.long;return Y[i-1]+(Y[i]-Y[i-1])*t-.1})}
    made(()=>k.solid(turn([[46.6,-8.6],[51.4,-10.4],[50,-14.4],[45.4,-12.6]]),-3,12.3,{top:['#cbbd9d',PAVING]}),'#d2c5a6')
    const b=face([47.4,-10.6],[37.6,-4.2]);c.arches(b,3.4,4,12.35,12.9,{span:4.2,pier:2,crown:1,out:1.7});for(const o of [1.5,-1.5])rail([b.at(0,o),b.at(b.long-1,o)],12.6)
    // Remains of the gate: two walls of a passage and the arch between them.
    made(()=>{c.line([41.6,-3.4],[30.6,4.6],1.8,20.4,{rag:1.4,step:1.5,foot:6});c.line([30.6,4.6],[24.4,8.4],1.8,17.6,{rag:1.2,step:1.5,foot:6})});const g=face([41.4,-3.2],[38.6,-7.4]);made(()=>k.plate(g.frame(g.long/2,.2),[[-g.long/2-.6,8],[-1.3,8],[-1.3,14.6],...point(0,1.3,14.6,16.5).slice(1,-1),[1.3,14.6],[1.3,8],[g.long/2+.2,8],[g.long/2+.2,21.4],[1,22.2],[-1,20.4],[-g.long/2-.6,20.8]],[],1.3));wedges(g,g.long/2,13,2.6,3.5,{wide:.5,out:.95})
    loose('#c9bb9b',PAVING,()=>k.lid(turn([[38.4,-6],[41,-3.8],[30.2,3.6],[28.8,1.8]]),12.95));made(()=>k.solid(turn([[38.2,-5.6],[40.8,-3.6],[30.2,3.8],[28.4,1.6]]),4,12.9,{top:WALK}))
    // Cistern in the ditch.
    made(()=>k.solid(turn([[29,9],[40.3,1.6],[48.6,15],[36.4,24.6]]),-2,8.8,{top:['#b8a988',PAVING]}),'#c9bb9c',RUBBLE);made(()=>c.wall(turn([[35,10.4],[39.6,6],[44,11.2],[40,16.1]]),9.6,{rag:.2,step:2,inner:[grow(turn([[35,10.4],[39.6,6],[44,11.2],[40,16.1]]),-.6)],foot:7}))
  })
  named(['Eastern wall','Ostmauer'],['The wall between the two eastern towers was added in 1214. It stands directly on the rock, which was cut away steeply below it.','Die Mauer zwischen den beiden Osttürmen kam 1214 hinzu. Sie steht unmittelbar auf dem Fels, der darunter steil abgearbeitet wurde.'],()=>{
    const f=face(EAST.at(16.8,-.7),EAST.at(47.4,-.7)),L=f.long;for(let j=0;j<8;j++)made(()=>k.solid(R(f,j*L/8,(j+1)*L/8,-2.4,0),6,21.2-j*.12,{top:WALK}));made(()=>c.line(f.at(0,-.6),f.at(L,-.6),1,21.7,{rag:.5,step:1.4,foot:19.6}));boss(f,12.6,20.2,.75,[[8,8.8,16,19],[18,18.8,16,19]]);for(const v of [8.4,18.4])hole(f,v,16.6,.18,1.8)
    c.cliff([EAST.at(17,.5),EAST.at(47,.5)],(x,z)=>13.4+1.1*Math.sin(x*.9+z*.4),(x,z)=>Math.min(9,ground(x,z)+1),{ink:['#b9b2a2','#a39c8c','#cac3b3'],rough:1,step:2,rows:4,lip:1,cap:'#a8a08c'})
  })
  named(['North-eastern tower','Nordostturm'],['The outer side of this tower has split from top to bottom. An inscription says that it was restored in 1253. The Mongols held the castle in 1260; Sultan Baybars had it repaired soon afterwards. Earthquakes did the rest.','Die Außenseite dieses Turms ist von oben bis unten gespalten. Eine Inschrift nennt eine Erneuerung im Jahr 1253. 1260 hielten die Mongolen die Burg; Sultan Baibars ließ sie bald darauf ausbessern. Erdbeben taten das Übrige.'],()=>{
    const f=face(EAST.at(45.8),EAST.at(57.2)),L=f.long;made(()=>k.solid(R(f,0,L,-11,0),4,19.6,{top:WALK}));boss(f,9.4,19.4,.85)
    // Two leaning halves with the cleft between them, and the inner wall.
    const half=(v0,v1,o,tops)=>tops.forEach((y,i)=>{const n=tops.length,a=v0+(v1-v0)*i/n,b=v0+(v1-v0)*(i+1)/n;made(()=>k.solid(R(f,a,b,-o,0),19.4,y,{top:WALK}))});half(0,4.6,3,[35.4,36.6,35.9,34.8]);half(7.2,L,4.4,[36.8,38,38.8,38.4]);half(4.6,7.2,1,[21.4,20.8])
    made(()=>{k.solid(R(f,0,2,-11,-3),19.4,34.8,{top:WALK});k.solid(R(f,L-2,L,-11,-4.4),19.4,38,{top:WALK})})
    const w=face(f.at(L,-11),f.at(0,-11));made(()=>k.solid(R(w,0,w.long,-2.2,0),19.4,37.2,{top:WALK,openings:[[w.at(6.8),24.6,'rect',1.1,2.3,1,'door'],[w.at(5),19.6,'rect',1,1.6,.8]]}));made(()=>c.line(w.at(0,-1.1),w.at(w.long,-1.1),2.1,38.4,{rag:1.4,step:1.4,foot:36.2}))
    boss(f,19.6,34.4,.9,[[4.2,12,0,99]]);boss(f,19.6,37.6,.9,[[0,7.2,0,99]]);boss(face(f.at(L),f.at(L,-11)),10,37.6,.8);boss(w,19.8,36.6,.8,[[6,7.6,24,27.4],[4.2,5.8,19,21.6]]);boss(face(f.at(0,-11),f.at(0)),21.6,34.4,.7)
    for(let i=0;i<8;i++)made(()=>k.solid(R(f,-.4-i*.55,.2-i*.55,-4.6,-1),18,33-i*1.75+roll(),{top:WALK}));hole(f,8.6,24,.2,1.8);hole(face(f.at(L),f.at(L,-11)),5,25,.2,1.8)
    made(()=>k.solid(R(f,2.6,8.6,-.2,1.6),3,14.8,{top:WALK}));c.fallen(26,()=>f.at(2+roll()*8,1.4+roll()*4),{size:[.4,.9],inks:['#b9a886','#a4946f','#cdbd98']})
  })
  named(['Inner court and stairs','Innenhof und Treppen'],['Behind the outer wall a narrow court climbs to the oldest part of the castle, a square of about 37 metres with four corner towers from 1184. Two tall arches open in its wall.','Hinter der Außenmauer steigt ein schmaler Hof zum ältesten Teil der Burg an, einem Viereck von etwa 37 Metern mit vier Ecktürmen aus dem Jahr 1184. In seiner Mauer öffnen sich zwei hohe Bögen.'],()=>{
    made(()=>k.solid(turn([[29.6,-17],[15,-42.5],[5.4,-35.2],[19.4,-10.4]]),2,15.4,{top:WALK}))
    c.rooms([[[[24.6,-17],[19.6,-25.4],[13.9,-22],[19.2,-13]],3.4,15.4],[[[19,-26.6],[12.6,-37.4],[7.4,-34],[13.2,-23.4]],3,15.4]],{thick:1.1,rag:1,step:1.3})
    // The old eastern front with its arches, broken towards the north.
    const f=face([18.6,-9.4],[4.2,-34]),L=f.long,D=[[8.4,21.8,2.5,5.2],[15.4,21.8,2.5,5]];made(()=>k.plate(f.frame(L/2,-1),[[-L/2,8],[L/2,8],[L/2,24.4],[L/2-1.6,26.6],[L/2-3.6,28],[L/2-5,30.4],[4,31.6],[-2,32],[-L/2+4,32.4],[-L/2,33]],D.map(([v,y,w,h])=>[[v-L/2-w/2,y],[v-L/2+w/2,y],...point(v-L/2,w/2,y+h-w*.6,y+h).reverse()]),2));for(const [v,y,w,h] of D){wedges(f,v,y,w,h,{wide:.4,out:.08,legs:false});made(()=>k.solid(R(f,v-w/2-.3,v+w/2+.3,-6,-2),8,y+.04,{top:WALK}));hole(face(f.at(v-w/2,-1.15),f.at(v+w/2,-1.15)),w/2,y,w,h)}
    boss(f,15.6,31,.25,D.map(([v,y,w,h])=>[v-w/2-.5,v+w/2+.5,y-.3,y+h+.5]).concat([[L-5,L,24,40]]));loose('#4b4b4a',IRON,()=>{for(const [v,y,w] of D)for(let i=0;i<=6;i++)k.beam(on(f,v-w/2+i*w/6,y,-.3),on(f,v-w/2+i*w/6,y+1.1,-.3),.04)})
    for(let i=0;i<14;i++)made(()=>k.solid(R(f,10+i*.62,10.62+i*.62,.4,2.6),12,16+i*.42,{top:['#cbbd9d',PAVING]}),PALE)
  })
  named(['Oldest castle','Älteste Burg'],['Izz al-Din Usama, a commander of Saladin, built the first castle in 1184 on the ruins of a monastery. From here he could watch the crusaders in Belvoir across the Jordan. Most of its halls lie under the platforms of today.','Izz al-Din Usama, ein Befehlshaber Saladins, baute die erste Burg 1184 auf den Ruinen eines Klosters. Von hier konnte er die Kreuzfahrer in Belvoir jenseits des Jordans beobachten. Die meisten ihrer Säle liegen unter den heutigen Plattformen.'],()=>{
    const r=[[17.4,-9.2],[3.2,-33.6],[-3,-34.1],[-7.1,-35.1],[-16.5,-27.5],[-15,-23.9],[-41.6,-8.3],[-27.4,22],[-14,16],[2.6,9.6],[14,12.6],[20,1]];made(()=>k.solid(turn(r),4,29.6,{top:WALK}));for(const [a,b,h,g] of [[[3.2,-33.6],[-7.1,-35.1],31.4,1],[[-7.1,-35.1],[-16.5,-27.5],32.4,1.2],[[-15,-23.9],[-41.6,-8.3],31.2,1.3],[[-41.6,-8.3],[-27.4,22],31.4,1.2]]){const f=face(a,b);made(()=>c.line(f.at(0,-.8),f.at(f.long,-.8),1.5,h,{rag:g,step:1.7,foot:28.6}));boss(f,10,29.2,.4,[[f.long*.3-.6,f.long*.3+.6,18,24],[f.long*.7-.6,f.long*.7+.6,18,24]]);for(const t of [.3,.7])hole(f,f.long*t,20,.2,1.9)}
    // Rooms on the platform, a vault open to the sky and the highest remnant with its mast.
    c.rooms([[[[-12,-22],[-3,-27],[1,-19.6],[-8,-14.6]],3.2,29.6],[[[-30,-10],[-20,-15.6],[-15.4,-7],[-25.6,-1.6]],2.6,29.6],[[[-22,2],[-12,-3.6],[-7,5],[-17,10.6]],1.6,29.6]],{thick:1.3,rag:1.3,step:1.3})
    made(()=>{k.solid(turn([[3,-28.6],[6.6,-22.4],[2.4,-19.8],[-1.2,-26]]),29.4,34.2,{top:WALK});k.solid(turn([[3.4,-27.8],[5.4,-24.2],[2.4,-22.4],[.4,-26]]),34,37.4,{top:WALK});k.solid(turn([[6,-23.4],[8.6,-19],[4.8,-16.8],[2.2,-21.2]]),29.4,32.2,{top:WALK});k.solid(turn([[3.2,-27.6],[4.6,-25.2],[3.2,-24.4],[1.8,-26.8]]),37.3,38.8,{top:WALK})})
    c.hall([-4,0],[4,-4.6],7,{y:29.6,high:3.6,crown:2.7,spring:.5,inner:.7,rough:.7});loose('#8a8a86',IRON,()=>k.beam([-2,29.6,-13],[-2,43,-13],.1));rail([[17,-8.6],[9.4,-21.6]],31.4);rail([[-8,14],[2,10],[12,11.6]],29.6);rail([[-24,18],[-34,-3]],29.6)
    c.fallen(60,()=>[-30+roll()*40,-20+roll()*30],{size:[.25,.7],y:29.6});for(let i=0;i<18;i++){const x=-26+roll()*36,z=-18+roll()*26;if(within(r,x,z)&&apart(r,x,z)>3)person(x,z,roll()*360,{y:29.6,coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})}
  })
  named(['Southern halls','Südliche Säle'],['Two rows of vaulted halls lie one behind the other here. They served as sleeping rooms, stores and stables. In the Mamluk period the castle was the seat of a governor and a station for carrier pigeons between Damascus and Cairo.','Zwei Reihen gewölbter Säle liegen hier hintereinander. Sie dienten als Schlafräume, Lager und Ställe. In der Mamlukenzeit war die Burg Sitz eines Statthalters und Station für Brieftauben zwischen Damaskus und Kairo.'],()=>{
    const r=turn([[-28.2,21.2],[-16.9,45.3],[7.4,28.4],[20.4,22],[15,11.6],[2.6,9],[-14,15.4]]);made(()=>k.solid(r,0,27.4,{top:WALK}));const s=face([-16.9,45.3],[7.4,28.4]),w=face([-28.2,21.2],[-16.9,45.3]);made(()=>{c.line(s.at(0,-.8),s.at(s.long,-.8),1.5,28.6,{rag:.7,step:1.6,foot:26.4});c.line(w.at(0,-.8),w.at(w.long,-.8),1.5,29.8,{rag:1.2,step:1.6,foot:26.4})})
    // The corner tower rises above the hall.
    const t=turn([[-26,26],[-16.9,45.3],[-9.4,40.1],[-18.4,22.2]]);made(()=>k.solid(t,27.2,32.4,{top:WALK}));made(()=>c.wall(t,34.4,{rag:1.8,step:1.5,inner:[grow(t,-1.4)],foot:31}));for(const f of sides(t))boss(f,27.6,32.2,.6)
    boss(s,8.8,27,.6,[[13,14.2,17,20],[21,22.2,17,20],[8,9.2,17,20]]);boss(w,9.6,27,.6,[[12.4,13.6,17,20]]);for(const v of [8.6,13.6,21.6])hole(s,v,17.4,.2,2);hole(w,13,17.4,.2,2)
    c.rooms([[[[-16,18],[-3,12.6],[-1,17],[-14,22.6]],1.8,27.4],[[[1,12],[12,13],[14,17],[3,19]],1.5,27.4]],{thick:1,rag:.9,step:1.3})
  })
  named(['Tower of Aybak','Turm des Aibak'],['This tower at the south-eastern corner is the only one with a bend in its plan. Its inscription names the builder: “Aybak, son of Abdullah”, in the year 611 of the Islamic calendar, 1214. Soldiers lived below and the governor above.','Dieser Turm an der Südostecke ist der einzige mit geknicktem Grundriss. Seine Inschrift nennt den Bauherrn: „Aibak, Sohn des Abdullah“, im Jahr 611 der islamischen Zeitrechnung, 1214. Unten wohnten Soldaten, oben der Statthalter.'],()=>{
    const r=[[22.2,9.7],[33.5,29],[13.6,39.2],[7.4,28.4],[17.6,22.6],[14,13]],F=tower(r,-1,33,{wins:[[1,-.6,.3,22,.9,1.4],[1,-.6,.7,22,.9,1.4],[1,-.6,.5,13,.2,2],[.5,1,.5,22,.9,1.4],[.5,1,.3,12.6,.2,2],[.5,1,.72,12.6,.2,2],[-1,.6,.5,14,.2,2]],rag:1.2,high:1.8,n:.75,from:5,only:f=>f.long>8});const e=by(F,1,-.6);loose('#e2d6b8',PLAIN,()=>block(e,e.long*.5-.9,e.long*.5+.9,20.2,21,.14))
    made(()=>k.solid(turn([[29,22],[33,28.8],[27,32],[23,25]]),32.8,35.4,{top:WALK}))
  })
  // The square with steps, a wall with rocks towards the road, a flag, a kiosk.
  loose('#ded3ba',PAVING,()=>k.lid(turn(SQUARE),.08));const q=face([44.5,-34.8],[55.5,-11.1]);for(let i=0;i<3;i++)made(()=>k.solid(R(q,1+i*.4,q.long-1-i*.4,.2+i*.8,3.4),-1,.42+i*.36,{top:['#d8ccb0',PAVING]}),'#d8ccb0')
  for(let i=0;i<16;i++){const [x,z]=q.at(2+roll()*20,2.6+roll()*3);c.rock(x,z,.8+roll()*1.2,['#d9d2c2','#c7bfae','#e2dccd'][i%3],.2+roll())}
  made(()=>c.line([63.4,-44.6],[70,-28],.8,1.2,{rag:.1,step:3,foot:-3}));c.flag(74,-20,-1,22,[['#1b1b1b',0,.333],['#f1eee8',.333,.667],['#2a7a3c',.667,1]],[6,3]);loose('#c8202c',PLAIN,()=>{for(const o of [-.05,.05]){const p=(m,v)=>[74+m*.93-o*.36,20.9-3*v-m*.1,-20+m*.36+o*.93],q=[p(0,1),p(2.6,.5),p(0,0)];k.polygon(o>0?q:[...q].reverse())}})
  c.path([[-37.7,-170.6],[2.1,-131.5],[21.3,-108.1],[40.3,-81.1],[55.9,-70.8],[63,-61.4],[69.5,-46.8],[78.9,-22.8],[81,-8.1],[77.1,9.2],[70.2,18],[62,32.5],[47.3,46.4],[34,52.2]],5,{ink:'#8f8c86'});c.path([[-79.2,13.8],[-81.3,-14.7],[-69.5,-46.6],[-50.7,-67.6],[-31.3,-79.7],[-4.4,-82.2],[16.1,-77.3],[40.9,-57.7]],3,{ink:'#b9ab8d',kind:EARTH})
  for(let i=0;i<34;i++){const x=47+roll()*24,z=-42+roll()*30;if(within(SQUARE,x,z))person(x,z,roll()*360,{coat:['#c9824a','#3f5a78','#e3ddd0','#a44b3c'][i%4]})}
  // Rocks at the foot of the walls, pines and oaks on the hill, olive groves below.
  for(let i=0;i<OUT.length;i++){const a=OUT[i],b=OUT[(i+1)%OUT.length],f=face(a,b),out=within(OUT,...f.at(f.long/2,2))?-1:1;for(let v=1;v<f.long;v+=1.7){const [x,z]=f.at(v,out*(1.2+roll()*3.4));if(x>36&&z>-9&&z<4)continue;c.rock(x,z,.7+roll()**2*1.8,['#b9b2a2','#a39c8c','#cac3b3','#948d7e'][Math.floor(roll()*4)],.1+roll()*1.3)}}
  for(let i=0;i<1500;i++){const a=roll()*6.283,r=30+roll()**.8*250,x=Math.cos(a)*r,z=-4+Math.sin(a)*r,m=apart(OUT,x,z);if(within(OUT,x,z)||m<7||within(SQUARE,x,z)||apart(SQUARE,x,z)<3||(x>28&&x<56&&z>-36&&z<26)||Math.hypot(x-74,z+20)<8)continue;const pine=m<75&&i%3;tree(x,z,{h:pine?4+roll()*6:2+roll()*2.6,kind:!pine&&i%2?'bush':undefined,ink:pine?['#3f5a34','#4a6638','#36502f'][i%3]:['#7c8a5c','#87936a','#6c7b4c'][i%3]})}
  for(const [x,z,h] of [[25,-40,9],[29,-37,8],[33,-33,7],[21,-50,9],[56,4,8],[52,24,7]])tree(x,z,{h,ink:'#3f5a34'})
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:-900,clear:(x,z)=>within(OUT,x,z)||within(SQUARE,x,z)||Math.min(apart(OUT,x,z),apart(SQUARE,x,z))<7,tree,trees:120,ground:'#b9ab8d',street:'#8d8880',walls:['#ddd2b8','#cfbf9c','#e4ddcc','#d3c4a4'],roofs:[['#cfc3a8',PLAIN]],flat:[['#cfc3a8',PLAIN],['#bfb296',PLAIN],['#d6ccb6',PLAIN]]})
}

export const castle={
  id:'ajloun',name:['Ajloun Castle','Burg Adschlun'],place:['Ajloun, Jordan','Adschlun, Jordanien'],spot:[35.72736,32.32519],zero:990,dem:'ajloun',usual:2020,seed:79,reach:420,
  soil:{uGrass:'#9a955c',uDry:'#bd9468',uSoil:'#a9714c',uRock:'#b3aa98',uTree:'#5f7046'},sun:[88,40],air:['#4f8fd6','#e6e4d8'],haze:.0001,
  stages:[[2020,['About 2020','Um 2020'],['The castle as photographs from about 2005 to 2022 show it.','Die Burg, wie Fotografien von etwa 2005 bis 2022 sie zeigen.']]],
  home:[[4,20,-12],72,12,140],cover:[[4,20,-14],72,9,122],mini:{view:[[0,18,-4],72,30,200],foot:-6},table:[4,-4,78,72],
  sights:[
    [['From the square','Vom Platz'],[25,20,-26],74,3,66],[['Split tower','Gespaltener Turm'],[13,25,-47],78,6,48],[['Tower at the gate and bridge','Turm am Tor und Brücke'],[37,19,-7],98,8,52],[['Inner court with two arches','Innenhof mit zwei Bögen'],[12,22,-22],64,30,46],[['Platforms on the roofs','Plattformen auf den Dächern'],[-8,31,-6],140,34,72],[['Southern side','Südseite'],[2,17,34],204,4,84],[['Tower of Aybak','Turm des Aibak'],[24,18,28],128,8,72],[['On its hill','Auf seinem Berg'],[0,6,0],50,16,330]
  ],
  cuts:[],
  story:[['This is no crusader castle but the answer to them. Izz al-Din Usama, a commander of Saladin, built it in 1184 on a hill above the Jordan valley, to hold back Belvoir and Kerak and to protect the iron mines nearby. Aybak, who governed here later, enlarged it in 1214. The Mongols took it in 1260; Sultan Baybars drove them out and had it restored. In the early 17th century it was a base of Fakhr al-Din, emir of Lebanon. Earthquakes damaged it, the last great one in 1927. Since then it has been cleared and mended.','Dies ist keine Kreuzfahrerburg, sondern die Antwort auf sie. Izz al-Din Usama, ein Befehlshaber Saladins, baute sie 1184 auf einem Berg über dem Jordantal, um Belvoir und Kerak in Schach zu halten und die Eisengruben in der Nähe zu schützen. Aibak, der später hier regierte, vergrößerte sie 1214. Die Mongolen nahmen sie 1260 ein; Sultan Baibars vertrieb sie und ließ die Burg erneuern. Im frühen 17. Jahrhundert war sie ein Stützpunkt Fachr ad-Dins, des Emirs vom Libanon. Erdbeben beschädigten sie, das letzte große 1927. Seither wurde sie freigelegt und ausgebessert.']],
  themes:[['k',['Crusades','Kreuzzüge']],['ã',['Castles and palaces','Burgen und Schlösser']]],
  about:['The outline is from OpenStreetMap, the inner walls follow the plan on an information board at the castle. The heights of the eastern front were read from two photographs and are good to about two metres. The other sides and the platforms on top are estimates, for the plan leaves the middle of the castle blank. The vaulted halls inside are not drawn. Trees, rocks and visitors are placed freely.','Der Umriss stammt aus OpenStreetMap, die inneren Mauern folgen dem Plan auf einer Tafel an der Burg. Die Höhen der Ostfront wurden aus zwei Fotografien abgelesen und stimmen auf etwa zwei Meter. Die anderen Seiten und die Plattformen oben sind geschätzt, denn der Plan lässt die Mitte der Burg leer. Die gewölbten Säle im Inneren sind nicht gezeichnet. Bäume, Felsen und Besucher sind frei verteilt.'],
  sources:[['Qantara: Fort Ajlun','https://www.qantara-med.org/public/show_document.php?do_id=96&lang=en'],['Museum With No Frontiers: Ajlun Castle','https://islamicart.museumwnf.org/database_item.php?id=monument%3BISL%3Bjo%3BMon01%3B16%3Ben'],['Universes in Universe: Ajloun Castle','https://universes.art/en/art-destinations/jordan/ajloun/ajloun-castle'],['OpenStreetMap','https://www.openstreetmap.org/#map=18/32.3252/35.7274'],['Overture Maps','https://overturemaps.org/'],['Photographs of the castle on Wikimedia Commons','https://commons.wikimedia.org/wiki/Category:Ajlun_Castle']],
  land,build
}
