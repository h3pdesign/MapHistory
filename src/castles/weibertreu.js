import {inValley} from './valley.js'
import {townOf} from './town.js'
import town from './towns/weibertreu.js'
import {PAVED,SIDE,pave} from './survey.js'
import {broken,builder} from './upper.js'
import {turned} from './roofs.js'
import {ASHLAR,DARK,EARTH,LEAVES,PAVING,PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD,within} from './kit.js'

// Weibertreu Castle above Weinsberg in metres around 9.28297 E, 49.15394 N; level 0 is 260 m above the sea, the court lies at 12.
// Walls and towers of today after the laser survey and aerial pictures of Baden-Württemberg, openings after photographs. The castle of about 1515
// stands on the same lines, with the towers, windows and roofs that Hans Baldung Grien drew from the east in that year.
const STONE='#c0ae88',WARM='#c4ae82',CORE='#aea38c',TILE='#8a5340',SHINGLE='#5f5850',OAK='#5d4636',LIME='#d9cdb2',OLD={span:[1450,1525]},NOW={span:[1526,1e4]}
const SE=[14.4,23.9],SW=[-17.2,24.8],THICK=[20.9,-25.7],MID=[34.2,4.2]
// The ring wall as seen from outside, from left to right: [x, z, top today].
const EAST=[[24.2,20,7.9],[28.5,14.2,7.9],[33.4,7.6,7.9],[36.2,4,8],[33.2,0,8.5],[31.1,-3.6,9.4],[32.3,-10.5,8.8],[34.5,-20.5,8.2],[35.1,-28.7,8.1],[30.8,-36.4,7.6],[26.4,-43.9,7.6]]
const NORTH=[[26.4,-43.9,7.4],[12,-43.3,7.3],[2,-42.8,7.9],[-8,-42,8.3],[-17,-41.1,8.9],[-26,-37.8,8.8],[-33.7,-35,8.8],[-35.2,-25.2,9.4]]
const WEST=[[-38.6,-9.5,12.8],[-36.2,-2.4,12.5],[-33,6.3,12.5],[-29.8,13.7,12.3],[-26.2,21.7,12.2],[-22.8,27.4,12],[-21.6,29.2,9.3],[-17.6,34.6,9.8],[-14,38.6,9.4]]
const SOUTH=[[-8.6,42.6,8.4],[-3,44.9,8.4],[2,44.9,8],[6,44.4,8.2],[10.4,42.2,8.2],[13.6,43.2,7.2],[17.6,39.3,6.8],[20.6,36.5,6.6],[23.4,33.8,6.4]]
const RING=[...EAST,...NORTH.slice(1),[-39.2,-23.6],[-40.6,-15],...WEST,...SOUTH].map(([x,z])=>[x,z])
const WIDE=RING.map(([x,z])=>[x*1.35,z*1.35]),inRing=(x,z)=>within(RING,x,z)
const VINES=townOf(town).vines,inVines=(x,z)=>VINES.some(([r])=>within(r,x,z))

function more(k,ground,p,data){
  const T=builder(k,ground,{stone:STONE,roof:TILE,white:LIME,trim:'#c4b490',timber:OAK,shutter:['#6d4a38','#6d4a38']}),{m,R,u:use,item,P,house,pane,loose,block,F,sides,arc,grow,flags}=T,{ruin,lump}=T.B,{framed}=broken(T,{frame:'#c0ad86',ink:STONE}),{roll}=k
  const hole=(f,u,y,w,h,back='dark',deep=.8,kind='rect')=>[f.at(u),y,kind,w,h,deep,back],solid=(ring,y0,y,ops=[],own={ink:STONE,kind:RUBBLE})=>use(own,()=>k.solid(turned(ring),y0,y,{openings:ops}))
  const ccw=(x,z,r,n=32)=>arc(x,z,r,360,0,n),face=(ring,b)=>{const a=b/57.2958,d=[Math.sin(a),-Math.cos(a)];return sides(ring).sort((p,q)=>d[0]*(q.n[0]-p.n[0])+d[1]*(q.n[1]-p.n[1]))[0]}
  const lift=(path,y)=>path.map(([x,z,t])=>[x,z,typeof y==='function'?y(x,z,t):y])

  /* ---- Today ---- */
  // The survey knows the trees of the court; they did not stand there in 1515.
  const inner=data.around?.trees.filter(([x,z])=>inRing(x,z))||[]
  if(data.around){
    data.around.trees=data.around.trees.filter(([x,z])=>!inRing(x,z)&&!within(BARE,x,z)&&!within(WIDE,x,z))
    // Ways after the aerial picture; dry grass between the vines had been taken for gravel.
    const e=SIDE/PAVED;for(let i=0;i<PAVED;i++)for(let j=0;j<PAVED;j++){const x=(i+.5)*e-SIDE/2,z=(j+.5)*e-SIDE/2;if(Math.hypot(x,z)<78||inVines(x,z))data.around.paved[j*PAVED+i]=0}
    for(const [w,line] of WAYS)line.slice(1).forEach((b,i)=>{const f=F(line[i],b);pave(data,[f.at(-w/3,w/2),f.at(f.long+w/3,w/2),f.at(f.long+w/3,-w/2),f.at(-w/3,-w/2)])})
  }
  use(NOW,()=>{
    for(const [x,z,h] of inner)if(Math.hypot(x-SE[0],z-SE[1])>6&&Math.hypot(x-THICK[0],z-THICK[1])>11&&!(x<-2&&x>-18&&z<-15&&z>-29))p.tree(x,z,{kind:'round',h,ink:['#58703a','#66793d','#4f6535','#71803f'][Math.floor(roll()*4)]})
    item(['Thick Tower','Dicker Turm'],['Duke Ulrich of Württemberg took the castle in 1504 and built this gun tower by 1519. Its wall is more than six metres thick. The poet Justinus Kerner had wind harps set into its loopholes, and verses and names of guests are carved into the stone inside, the “Stone Album”.','Herzog Ulrich von Württemberg eroberte die Burg 1504 und baute bis 1519 diesen Geschützturm. Seine Mauer ist über sechs Meter dick. Der Dichter Justinus Kerner ließ in die Scharten Windharfen einsetzen, und innen sind Verse und Namen von Gästen in den Stein gehauen, das „Steinerne Album“.'],()=>{
      const r=ccw(...THICK,9.2,48),e=face(r,78),s=face(r,206),n=face(r,8),w=face(r,238),mid=f=>f.long/2
      // The loopholes are wider than one of the flat pieces of the round wall, so they stand in shallow bays.
      solid(r,3.5,15,[],{ink:STONE,kind:ASHLAR})
      use({ink:STONE,kind:ASHLAR},()=>{k.solid(r,15,15.75,{holes:[arc(...THICK,8.5,0,360,48)]});k.solid(ccw(...THICK,3,24),15,15.6,{holes:[arc(...THICK,2.45,0,360,24)]})})
      loose('#9d978c',PAVING,()=>k.lid(ccw(...THICK,8.5,48),15.04,[arc(...THICK,2.95,0,360,24)]));loose('#2e2a25',DARK,()=>k.lid(ccw(...THICK,2.5,24),15.03))
      const slot=(f,y,wide,high,post)=>{const a=mid(f)-wide/2,b=a+wide;loose('#241f1a',DARK,()=>block(f,a,b,y,y+high,.07));loose('#b9a987',ASHLAR,()=>{block(f,a-.35,a,y-.3,y+high+.4,.2);block(f,b,b+.35,y-.3,y+high+.4,.2);block(f,a-.35,b+.35,y+high,y+high+.42,.2);block(f,a-.35,b+.35,y-.35,y,.2);if(post)block(f,a+wide*.46,a+wide*.56,y,y+high,.17)})}
      slot(e,10.6,2.9,1.35,true);slot(s,12.4,2.3,.95);slot(n,10.4,2.6,1.2,true)
      loose('#241f1a',DARK,()=>{const f=w,c=mid(f);k.polygon([[c-.6,11.4],[c+.6,11.4],[c+.6,13],[c+.42,13.42],[c,13.6],[c-.42,13.42],[c-.6,13]].map(([u,y])=>{const [x,z]=f.at(u,.1);return [x,y,z]}))});m.arch(w,mid(w),11.4,13,.6,.28,.14,8);loose('#3b3833',PLAIN,()=>{for(let i=0;i<5;i++)block(w,mid(w)-.5+i*.24,mid(w)-.47+i*.24,11.4,13.4,.14,.11)})
    })
    item(['Keep','Bergfried'],['The oldest and highest tower of the castle. Guns broke it in 1504; two sides of its core of rubble still stand, up to seven metres high, since their smooth facing was carried away.','Der älteste und höchste Turm der Burg. 1504 zerschossen ihn Geschütze; zwei Seiten seines Mauerkerns stehen noch bis zu sieben Meter hoch, ohne die glatte Verkleidung, die abgetragen wurde.'],()=>{
      const o={ink:CORE,rough:1.1};ruin([[-12.9,-26.4,18.2],[-13,-23.6,19.2],[-12.8,-20.8,19],[-12.2,-18.2,18.6]],{...o,thick:2.2});ruin([[-12.4,-18.2,18.7],[-10.4,-18,18.8],[-8.5,-18.2,17.2]],{...o,thick:2})
      ruin([[-2.9,-26.8,16.4],[-6,-27,17.8],[-9.6,-27,18.3],[-13,-26.8,18.6]],{...o,thick:2.6})
      for(let i=0;i<150;i++){const all=[[-12.9,-26,-12.4,-18.4],[-10.9,-24,-10.6,-20.4],[-3.2,-24.3,-11,-24.3],[-3,-26.9,-12.8,-26.9]],[a,b,c,d]=all[i%4],t=roll(),x=a+(c-a)*t,z=b+(d-b)*t,y=12.4+roll()*4.4,s=.18+roll()*.3;loose(['#b09a72','#8f8574','#a78d63','#99907f'][i%4],PLAIN,()=>k.solid(ccw(x,z,s,5),y,y+s*.9))}
      ruin([[-11,-17.3,12.7],[-2.3,-17.3,12.6],[-2.3,-24,12.6]],{thick:.35,rough:0,ink:'#a8a090'})
    })
    item(['Strengthened wall','Verstärkte Mauer'],['After the siege of 1504 the wall between keep and gun tower was made much thicker. The north-western corner with its sally port was strengthened again when Württemberg tried to make the ruin a fortress around 1600.','Nach der Belagerung von 1504 wurde die Mauer zwischen Bergfried und Geschützturm stark verdickt. Die Nordwestecke mit der Ausfallpforte wurde wohl um 1600 nochmals verstärkt, als Württemberg die Ruine zur Festung machen wollte.'],()=>{
      ruin([[13,-27.2,14.5],[8,-27.2,13.9],[2,-27.1,13.8],[-3.2,-27,13.7]],{thick:3.6,rough:.35});ruin([[10,-23.7,14.2],[12.6,-21.4,15.2]],{thick:1.6,rough:.6})
      ruin([[-13,-26.8,14.2],[-22,-26.4,13.2],[-31,-25.6,13.8],[-35.4,-25,14.4],[-39.4,-23.7,14.6]],{thick:2.8,rough:.4})
      ruin([[-39.4,-23.7,14.6],[-40.4,-18.4,14.4],[-40.7,-15,14.2],[-39,-9.6,13.6]],{thick:2.4,rough:.35,holes:[[0,4.7,5.8,1.15,2.2,1],[1,1.8,9.6,1.6,.6]]});framed([-39.4,-23.7],[-40.4,-18.4],4.7,5.8,1.15,2.2,2.4)
    })
    item(['Ring wall with walk','Ringmauer mit Wehrgang'],['On the western side one can still go along the walk behind the breastwork. Vines grow right up to the foot of the wall.','Auf der Westseite kann man noch auf dem Wehrgang hinter der Brustwehr gehen. Die Reben reichen bis an den Fuß der Mauer.'],()=>{
      ruin(WEST.slice(0,6),{thick:.55,rough:.12});ruin(WEST.slice(5),{thick:.8,rough:.25});ruin(lift(WEST.slice(0,6),(x,z,t)=>t-1.25),{thick:1.7,rough:0});loose('#a59a86',PAVING,()=>{for(let i=0;i<5;i++){const f=F(WEST[i],WEST[i+1]),a=WEST[i][2]-1.22,b=WEST[i+1][2]-1.22,q=(u,o,y)=>{const [x,z]=f.at(u,o);return [x,y,z]};k.quad(q(0,-.5,a),q(f.long,-.5,b),q(f.long,-1.72,b),q(0,-1.72,a))}})
      loose('#7b6548',WOOD,()=>{for(let i=0;i<5;i++){const f=F(WEST[i],WEST[i+1]),y=u=>WEST[i][2]-1.2+(WEST[i+1][2]-WEST[i][2])*u/f.long,q=(u,h)=>{const [x,z]=f.at(u,-1.8);return [x,y(u)+h,z]};for(const h of [.5,.95])k.beam(q(0,h),q(f.long,h),.08);for(let u=.3;u<f.long;u+=2)k.beam(q(u,-.8),q(u,1),.1)}})
      ruin(SOUTH,{thick:.6,rough:.15});ruin(EAST,{thick:1.05,rough:.25});ruin(NORTH,{thick:.9,rough:.25})
      solid(ccw(...MID,2.5,18),-.5,7.9)
    })
    item(['South-eastern tower','Südöstlicher Turm'],['Round below and eight-sided above, this tower once held the stairs of the great house and carried two more storeys of timber. Today it is a lookout with a flag.','Unten rund, oben achteckig: Dieser Turm gehörte zum Palas und trug noch zwei Geschosse aus Fachwerk. Heute ist er Aussichtsturm mit einer Fahne.'],()=>{
      const o=ccw(...SE,3.02,8),f=sides(o),v=f.map(e=>e.long/2);solid(ccw(...SE,2.95,26),4,12.2,[],{ink:WARM,kind:RUBBLE});solid(o,12.2,18,[hole(face(o,150),v[0],14.6,.5,1.4,'dark',.6,'round'),hole(face(o,255),v[0],15.2,.5,1.4,'dark',.6,'round'),hole(face(o,20),v[0],14.2,.4,1.2,'dark',.6)],{ink:WARM,kind:RUBBLE})
      use({ink:WARM,kind:RUBBLE},()=>k.solid(o,18,18.55,{holes:[arc(...SE,2.45,0,360,8)]}));loose('#a09a8e',PAVING,()=>k.lid(ccw(...SE,2.5,8),18.05))
      loose('#55524c',PLAIN,()=>k.solid([[15,22.4],[15,23.6],[16.4,23.6],[16.4,22.4]],18,19.5));flags(13.6,24.6,18,6.4,['#e9e8e4','#3b62a6'],70,2,1.5)
      const d=face(ccw(...SE,2.95,26),345);loose('#4a382b',WOOD,()=>block(d,d.long/2-.42,d.long/2+.42,9.3,11.2,.08));loose('#c0ad86',ASHLAR,()=>{for(const s of [-1,1])block(d,d.long/2+s*.5-.1,d.long/2+s*.5+.1,9.3,11.3,.14);block(d,d.long/2-.6,d.long/2+.6,11.2,11.45,.14)})
    })
    item(['South-western tower and wall of the great house','Südwestlicher Turm und Palasmauer'],['Only a stump is left of the second tower, dug out in 1959. A low wall runs from here to the south-eastern tower.','Vom zweiten Turm blieb nur ein Stumpf, 1959 ausgegraben. Eine niedrige Mauer führt von hier zum südöstlichen Turm.'],()=>{
      use({ink:STONE,kind:RUBBLE},()=>k.solid(ccw(...SW,2.9,22),6.5,10.7,{holes:[arc(...SW,1.6,0,360,22)]}));ruin([[-14.4,25,10],[-6,24.7,9.8],[4,24.7,9.7],[11.7,24.6,10]],{thick:1,rough:.25})
    })
    item(['Cistern','Zisterne'],['A large shallow basin collected rain water. It was dug out in 1961.','In dem großen, flachen Becken sammelte sich Regenwasser. Es wurde 1961 ausgegraben.'],()=>{
      ruin([[-8.4,31.6,8.1],[5.4,31.8,7.9]],{thick:.6,rough:.15});ruin([[5.4,31.8,7.9],[5.4,25.6,8.2]],{thick:.6,rough:.15});ruin([[-8.4,25.6,8.8],[-8.4,31.6,8.1]],{thick:.6,rough:.15});loose('#8c8474',PAVING,()=>k.lid([[-7.8,31],[4.8,31.2],[4.8,25.6],[-7.8,25.4]],7.45))
    })
    item(['Chapel','Kapelle'],['Never a chapel of the castle: the women’s association had this room built from the rubble in 1824, when it had received the ruin from King William I. Finds from the digs are shown here.','Nie eine Burgkapelle: Der Frauenverein ließ den Raum 1824 aus Bruchsteinen bauen, als er die Ruine von König Wilhelm I. erhalten hatte. Heute sind hier Funde der Grabungen zu sehen.'],()=>{
      const r=[[-14,38.4],[-8.6,42.2],[-4.6,36.9],[-10.7,33.6]],f=sides(r),L=f.map(e=>e.long);solid(r,3.5,12.45,[...[.33,.67].map(t=>hole(f[0],L[0]*t,9.6,.85,1.9,'pane',.5,'round')),hole(f[1],L[1]*.5,9.6,.85,1.9,'pane',.5,'round'),hole(f[3],L[3]*.5,9.6,.85,1.9,'pane',.5,'round'),hole(f[2],L[2]*.5,8.7,1.2,2.4,'door',.5,'round')],{ink:STONE,kind:RUBBLE});for(const t of [.33,.67])m.arch(f[0],L[0]*t,9.6,11.07,.425,.2,.07)
      loose('#54524e',PLAIN,()=>k.solid(grow(r,.35),12.45,12.75))
    })
    item(['Gatekeeper’s house and wine bar','Pförtnerhaus und Weinausschank'],['Built of wood in 1957 and 1958. In the season wine from the slopes below is poured here.','1957 und 1958 aus Holz gebaut. In der Saison wird hier Wein von den Hängen darunter ausgeschenkt.'],()=>{
      const r=[[8,38.6],[11,41.2],[20.9,31.1],[17.7,28.4]],f=n=>e=>n.flatMap(u=>pane(e,u,7.4,1.1,1,{ink:'#4d3a2c'}));house(r,9.2,[[9.5,39.9],[19.3,29.7],10.4],{gables:{0:'plain',2:'plain'},ink:'#6d5440',kind:WOOD,over:.5,y0:4.6,ops:{3:e=>[...f([2,4.4,6.8,11.6])(e),hole(e,9.2,6.4,1,2.1,'door',.2)],1:f([3,7,11])}})
      for(const [x,z] of [[-4.5,41.6],[-.8,42.3],[2,42.3],[5,40.8],[9.2,33.7],[11.5,31.6]]){const y=ground(x,z);loose('#e8e6e0',PLAIN,()=>k.cone(x,z,.04,.04,y,y+2.8,6));loose('#3f7fc4',PLAIN,()=>k.cone(x,z,1.75,.05,y+2.3,y+3,8));loose('#8a6a48',WOOD,()=>{k.cone(x+.7,z,.5,.5,y+.68,y+.74,10);k.cone(x+.7,z,.05,.05,y,y+.7,5)})}
    })
    item(['Old way up','Treuweiberweg'],['The castle’s old way climbs between two walls. It led through three gates; of the last one the high southern side still stands. The path is called after the loyal women of 1140.','Der alte Burgweg steigt zwischen zwei Mauern an. Er führte durch drei Tore; vom letzten steht noch die hohe südliche Seite. Der Weg heißt nach den treuen Frauen von 1140.'],()=>{
      ruin([[20.8,31.2,11.1],[23.8,28.4,11.4],[26.2,26,10.6]],{thick:1.3,rough:.35});ruin([[26.2,26,9.4],[28,24.2,9.2]],{thick:1.2,rough:.3});ruin([[28,24.2,5.9],[31,21.2,5.3],[34.5,17.2,3.8],[38,13.7,3],[41.6,10,3],[44.8,6.8,1.6],[48.6,2.9,.6]],{thick:.8,rough:.35});solid(ccw(51.8,2.6,2,14),-4.4,-1.4)
      ruin([[23.6,33.7,6.6],[20.8,31.2,9.4]],{thick:.8})
    })
    for(const [x,z,t,c,y] of [[4,-14,200,'#46607a'],[5,-13.4,60,'#8a3d34'],[-2,38.6,90,'#b08a3a'],[1.4,39.4,250,'#5a5f70'],[36,11.6,220,'#7a4a5c'],[17,-8,300,'#4f7a55'],[14.6,25,180,'#a34d3a',18.05]])p.person(x,z,t,{coat:c,...y?{y}:{}})
  })

  /* ---- About 1515 ---- */
  use(OLD,()=>{
    const TH={ink:LIME,kind:PLASTER}
    /** A storey of half-timbering over a ring, standing out a little, with small windows. */
    const timbered=(x,z,r,y,storeys,tipY,n=10,ink=TILE)=>{
      storeys.forEach((h,i)=>{const w=ccw(x,z,r+i*.18,n),f=sides(w),c=f[0].long/2;solid(w,y,y+h,f.flatMap((e,j)=>j%2?[]:[hole(e,c-.33,y+h*.48,.42,.66,'pane',.2),hole(e,c+.33,y+h*.48,.42,.66,'pane',.2)]),TH);for(const e of f)m.beams(e,0,e.long,y,y+h,[.1,c,e.long-.1],{rails:[.42],struts:{0:1,1:-1},w:.17});y+=h})
      const top=ccw(x,z,r+(storeys.length-1)*.18+.4,n);k.using({ink,kind:SLATE},()=>R.peak(top,[x,z],[[0,y-.08],[.42,y+(tipY-y)*.2],[.72,y+(tipY-y)*.5],[.985,tipY]]));R.tip(x,tipY-.1,z,1.8)
    }
    item(['The two towers of the great house','Die beiden Palastürme'],['Baldung drew two storeys of timber framing and slender roofs on both towers. The stone part of the south-eastern one is as high in his drawing as it is today.','Baldung zeichnete auf beiden Türmen zwei Geschosse Fachwerk und schlanke Helme. Der steinerne Teil des südöstlichen Turms ist auf der Zeichnung so hoch wie heute.'],()=>{
      for(const [[x,z],y0,y,tip] of [[SE,4,18.6,36.4],[SW,5,18.2,35.4]]){const s=ccw(x,z,2.95,26);solid(s,y0,12.2,[],{ink:WARM,kind:RUBBLE});const o=ccw(x,z,3.02,8);solid(o,12.2,y,[90,150,255].map(b=>hole(face(o,b),face(o,b).long/2,14.8,.45,1.3,'dark',.6,'round')),{ink:WARM,kind:RUBBLE});timbered(x,z,3.4,y,[3.8,3.8],tip)}
      ruin([[-14.4,25,18],[11.7,24.6,18]],{thick:1.2,rough:0,holes:[[0,7,14.6,.9,1.5,1],[0,13,14.6,.9,1.5,1],[0,19,14.6,.9,1.5,1]]});const y=18;loose(OAK,WOOD,()=>{for(let x=-13;x<11;x+=2.4)k.beam([x,y,24],[x,y+2.2,24],.18)});k.using({ink:TILE,kind:TILES},()=>{k.quad([-14.4,y+2.1,25.4],[11.7,y+2.1,25.4],[11.7,y+4.2,23.2],[-14.4,y+4.2,23.2]);k.quad([11.7,y+2.1,21],[-14.4,y+2.1,21],[-14.4,y+4.2,23.2],[11.7,y+4.2,23.2])})
    })
    item(['Great house','Palas'],['A long stone house of several storeys with rows of coupled arched windows under a high roof. In the drawing its northern end is broken open, eleven years after the siege of 1504. Its height is measured from the drawing, its depth is assumed.','Ein langes, mehrgeschossiges Steinhaus mit Reihen gekuppelter Bogenfenster unter hohem Dach. Auf der Zeichnung ist sein Nordende aufgerissen, elf Jahre nach der Belagerung von 1504. Die Höhe ist aus der Zeichnung gemessen, die Tiefe angenommen.'],()=>{
      const r=[[2.6,18.6],[15.4,18.6],[14.6,-11.6],[1.8,-11.6]],f=sides(r),E=f[1],W=f[3],y=25.4,group=(e,u,b,n=2,w=.62,h=1.7)=>m.lights(e,u,b,{n,w,h,gap:.2,back:'pane',ink:'#c4b490',shaft:'#c4b490'})
      solid(r,3.6,y,[...group(E,3.4,21.4,3),...group(E,7,21.4,3),...group(E,10.4,21.4,2),...group(E,3.6,16.8),...group(E,7.6,16.8),...group(E,20.4,21.6),...group(E,23.4,18.4),...group(E,25.8,18.4),...group(E,28,18.4),...group(E,26,22),...group(E,24,12.6),...[6,12,25].map(u=>hole(E,u,9.4,.4,1.3)),...group(f[0],4,21.4),...group(f[0],9,21.4),...[4,9,14,19,24,28].flatMap(u=>group(W,u,20.6)),...[4,9,19,24].flatMap(u=>group(W,u,15.4)),hole(W,14,12,1.8,3,'door',.6,'pointed')],{ink:'#b9a67f',kind:RUBBLE})
      // The roof, hipped to the south; the northern bay lost its slates and part of its wall.
      const g=grow(r,.5),a=[9,9.6],b=[8.2,-11.9],t=34;k.using({ink:TILE,kind:TILES},()=>{R.up([P(g[1],y-.4),P(g[2],y-.4),P(b,t),P(a,t)],[8,3]);R.up([P(g[3],y-.4),P(g[0],y-.4),P(a,t),P(b,t)],[8,3]);R.up([P(g[0],y-.4),P(g[1],y-.4),P(a,t)],[8,3])})
      use({ink:'#b9a67f',kind:RUBBLE},()=>k.polygon([P(r[2],y),P(r[3],y),P([8.2,-11.6],t-.2)]))
      loose('#2c2723',DARK,()=>{for(const [u,h,w,d] of [[25.6,2.2,2.6,1.1],[27.4,5,2.2,.9],[23,5.8,1.6,.8]]){const s=(t-y+.4)/6.8,q=(c,v)=>{const [x,z]=E.at(c,.5-v/s+.08);return [x,y-.4+v,z]};k.quad(q(u-w/2,h),q(u+w/2,h),q(u+w/2,h+d),q(u-w/2,h+d))}})
      loose(OAK,WOOD,()=>{const s=(t-y+.4)/6.8;for(const [u,h] of [[25.6,2.75],[27.4,5.45]]){const q=(c,v)=>{const [x,z]=E.at(c,.5-v/s+.14);return [x,y-.4+v,z]};k.beam(q(u-1.3,h),q(u+1.3,h),.12);for(const c of [-.6,.1,.7])k.beam(q(u+c,h-.6),q(u+c,h+.6),.12)}})
      // The bay of timber with its pointed gable, small dormers, and the chimney.
      const c=16,B=[E.at(c-3,1.1),E.at(c+3,1.1),E.at(c+3,-3.2),E.at(c-3,-3.2)],e=sides(B)[0];solid(B,21.8,30.4,[...[1.82,4.15].flatMap(u=>[24,28].map(y=>hole(e,u,y,.72,1,'pane',.2)))],TH);m.beams(e,0,e.long,21.8,26.1,[.1,1.25,2.4,3.6,4.7,5.9],{struts:{0:1,4:-1}});m.beams(e,0,e.long,26.1,30.4,[.1,1.25,2.4,3.6,4.7,5.9],{struts:{0:-1,4:1}});loose('#c4b490',ASHLAR,()=>{for(const u of [.5,3,5.5])block(e,u-.2,u+.2,20.6,21.8,0,-1.1,-.9)})
      k.using({ink:TILE,kind:TILES},()=>{const q=(u,o,v)=>{const [x,z]=E.at(c+u,o);return [x,v,z]};for(const s of [-1,1])for(const [u0,y0,u1,y1] of [[3.4,30.1,1.7,32.4],[1.7,32.4,0,36]])R.up([q(s*u0,1.4,y0),q(s*u0,-5,y0),q(s*u1,-5,y1),q(s*u1,1.4,y1)],E.at(c,0))});use(TH,()=>{const q=(u,v)=>{const [x,z]=e.at(u+3);return [x,v,z]};k.polygon([q(-3,30.4),q(3,30.4),q(1.6,32.4),q(0,35.7),q(-1.6,32.4)])});m.gable(e,1.4,e.long-1.4,30.5,34.8,{levels:1})
      R.gaube(E,5.6,26.6,1.6,.8,[y-.4,t,6.8],1,{ink:TILE,frame:[OAK,.1]});R.gaube(E,21.4,26.6,1.5,.8,[y-.4,t,6.8],1,{ink:TILE,frame:[OAK,.1]});T.stack(8.4,-1,0,32,37,1.3,.9,'#b9a67f');T.stack(6,12,0,29,35.4,1.1,.8,'#b9a67f')
      for(const u of [1.6,10,19.6,27.4])use({ink:STONE,kind:RUBBLE},()=>m.buttress(E,u,1.2,3.6,12.6,{out:.8,low:1.9,cap:1.4}))
      // What the siege left at the northern end.
      ruin([[14.4,-11.6,24.4],[13.8,-14.8,19],[12.8,-16.8,14]],{thick:1.2,rough:1.4,holes:[[0,1.7,19.6,.9,1.6,1]]});ruin([[12.8,-16.8,13.6],[7,-17.2,12.8],[2,-16.8,14.4]],{thick:1.1,rough:1.2});ruin([[2,-16.8,14.4],[1.9,-11.6,21]],{thick:1.1,rough:1.3})
      for(let i=0;i<50;i++){const x=3+roll()*13,z=-12-roll()*6,s=.25+roll()*.45;loose(i%2?STONE:CORE,PLAIN,()=>k.solid(ccw(x,z,s,5),ground(x,z)-.2,ground(x,z)+s))}
    })
    item(['Keep','Bergfried'],['The keep towered high over the great house. The guns of Duke Ulrich had torn open its side in 1504, as the drawing shows. It stood about 27 metres above the court.','Der Bergfried überragte den Palas weit. Die Geschütze Herzog Ulrichs hatten 1504 eine Seite aufgerissen, wie die Zeichnung zeigt. Er stand etwa 27 Meter über dem Hof.'],()=>{
      const o={thick:2.1,rough:.9,ink:WARM,foot:9};ruin([[-12.9,-17.3,37],[-8,-17.3,39],[-3.4,-17.3,39.6]],{...o,holes:[[0,2.6,30,.35,1.3],[1,2.4,23,.35,1.3]]});ruin([[-3.4,-17.3,39.4],[-3.4,-19.2,38.6],[-3.4,-20,32],[-3.4,-21.6,30],[-3.4,-22,21],[-3.4,-24.6,18.6],[-3.4,-27,16]],o);ruin([[-3.4,-27,22],[-5.4,-27,28.6],[-8,-27,30],[-12.9,-27,35.6]],o);ruin([[-12.9,-27,35.8],[-12.9,-22,36.4],[-12.9,-17.3,37]],{...o,holes:[[0,2.4,26,.35,1.3]]})
      loose('#2c2723',DARK,()=>k.lid(ccw(-8.1,-22.1,4.2,4),13));for(let i=0;i<60;i++){const x=-3+roll()*7,z=-28+roll()*9,s=.25+roll()*.6;loose(i%2?WARM:CORE,PLAIN,()=>k.solid(ccw(x,z,s,5),ground(x,z)-.2,ground(x,z)+s*1.1))}
    })
    item(['Timber house by the north wall','Fachwerkhaus an der Nordmauer'],['Beside the keep the drawing shows a small house whose timber frame stands bare. Soon after, the gun tower was built about here. Its exact place is assumed.','Neben dem Bergfried zeigt die Zeichnung ein kleines Haus mit offenem Fachwerk. Bald darauf entstand ungefähr hier der Geschützturm. Der genaue Platz ist angenommen.'],()=>{
      const r=[[13,-27],[23,-27],[23,-34],[13,-34]],f=sides(r);solid(r,5,10,[hole(f[1],3.5,7.4,1.3,2.2,'door')],{ink:STONE,kind:RUBBLE});solid(r,10,15.4,[],{ink:'#cdbf9f',kind:PLASTER});for(const e of f)m.beams(e,0,e.long,10,15.4,Array.from({length:Math.round(e.long/1.4)+1},(_,i,q)=>.1+(e.long-.2)*i/Math.round(e.long/1.4)),{rails:[.33,.66],struts:{0:1,3:-1,5:1}});k.using({ink:SHINGLE,kind:SLATE},()=>R.hip(r,[16,-30.5],[23.2,-30.5],15.4,20.6))
    })
    item(['Ring wall','Ringmauer'],['A high smooth wall without battlements surrounds the hilltop. The round tower in its eastern side looks down on the gates.','Eine hohe, glatte Mauer ohne Zinnen umschließt die Kuppe. Der runde Turm in ihrer Ostseite überwacht die Tore.'],()=>{
      const o={thick:1.4,rough:.12},high=y=>(x,z)=>y+Math.max(0,(-z-10)*-.02);ruin(lift(EAST,(x,z)=>12.2-Math.max(0,-z-16)*.07),{...o,holes:[[6,5,8.8,.5,1.1],[8,4,8.6,.4,.7],[8,5.2,8.6,.4,.7]]});ruin(lift(NORTH,high(11)),o);ruin([[-35.2,-25.2,12.6],[-39.2,-23.6,13]],o);ruin([[-39.2,-23.6,13],[-40.6,-15,13.8],[-38.6,-9.5,14.2]],o);ruin([...WEST.slice(0,-1).map(([x,z])=>[x,z,14.2]),[-14,38.6,12.6]],o);ruin([[-14,38.6,12.6],...SOUTH.map(([x,z])=>[x,z,11.6]),[23.9,28.4,11.8]],o);ruin([[-12.9,-26.8,14],[-24,-26.3,13.6],[-35.4,-25,13.4]],{...o,thick:1.8})
      const s=ccw(...MID,2.7,22);solid(s,-2,16,[hole(face(s,95),face(s,95).long/2,9.4,.3,.9),hole(face(s,60),face(s,60).long/2,12.6,.3,.9)],{ink:STONE,kind:RUBBLE});loose('#c4b490',PLAIN,()=>k.solid(ccw(...MID,2.85,22),15.7,16));timbered(...MID,2.95,16,[3.6],23.6)
    })
    item(['The three gates','Die drei Tore'],['Whoever wanted to enter passed three gates and climbed between two walls, always under the eyes of the guards. The outer gate stood between two round towers, the inner one in a tall gatehouse.','Wer hineinwollte, musste durch drei Tore und zwischen zwei Mauern hinauf, immer unter den Augen der Wachen. Das äußere Tor stand zwischen zwei runden Türmen, das innere in einem hohen Torhaus.'],()=>{
      const S=[51.8,2.6],N=[46.6,-2.2],plain={ink:STONE,kind:RUBBLE},a=ccw(...S,2.3,20),b=ccw(...N,2.1,20);solid(a,-6,7.2,[[75,3.4],[110,4.4],[60,.8]].map(([t,y])=>hole(face(a,t),face(a,t).long/2,y,.45,.45)),plain);k.using({ink:TILE,kind:SLATE},()=>R.peak(ccw(...S,2.7,16),S,[[0,7.1],[.985,10]]));solid(b,-6,6,[[80,2.8],[40,.6]].map(([t,y])=>hole(face(b,t),face(b,t).long/2,y,.4,.5)),plain)
      // Outer gate, its wall and the walls beside the way.
      const gate=(f,y,top,wide,high,thick=1.2)=>{const L=f.long,r=[f.at(0),f.at(L),f.at(L,-thick),f.at(0,-thick)];solid(r,y-4,top,[hole(f,L/2,y,wide,high,'dark',thick*.8,'round')],plain);loose('#c4b490',ASHLAR,()=>m.arch(f,L/2,y,y+high-wide/2,wide/2,.3,.1,10))}
      const o1=F([51.6,.9],[48.1,-3]);gate(o1,-1.6,3.6,2,3.2)
      ruin([[23.8,28.4,11.6],[31,21.2,9.2],[38,13.7,7.4],[44.8,6.8,5],[50.4,4.2,3.8]],{thick:1,rough:.1});ruin([[45.4,-.6,4.6],[41,3.2,5.6],[37,5.4,7]],{thick:1,rough:.1})
      // Middle gate with a small lean roof, then the gatehouse.
      const c=F([41.2,10.4],[37,6.2]);gate(c,2.2,7.4,2.4,3.3,1.5);{const L=c.long,q=(u,o,y)=>{const [x,z]=c.at(u,o);return [x,y,z]};k.using({ink:TILE,kind:TILES},()=>{R.up([q(-.4,.6,7.3),q(L+.4,.6,7.3),q(L+.4,-1,8.7),q(-.4,-1,8.7)]);R.up([q(L+.4,-2.4,7.3),q(-.4,-2.4,7.3),q(-.4,-1,8.7),q(L+.4,-1,8.7)])});use(plain,()=>{for(const u of [0,L]){const t=[q(u,.05,7.3),q(u,-1,8.5),q(u,-2,7.3)];k.polygon(t);k.polygon([...t].reverse())}})}
      const G=[[28.2,24.4],[24.4,20.2],[19.8,24.4],[23.6,28.6]],h=sides(turned(G));house(turned(G),16.6,[[26.3,22.3],[21.7,26.5],20.6],{gables:Object.fromEntries(h.map((e,i)=>[i,'plain']).filter(([i])=>Math.abs(h[i].n[0]*.74-h[i].n[1]*.67)>.8)),ink:STONE,kind:RUBBLE,y0:2,over:.4,ops:Object.fromEntries(h.map((e,i)=>[i,x=>Math.abs(e.n[0]*.74-e.n[1]*.67)>.8?[hole(x,x.long/2,e.n[0]>0?4.6:5.6,2.4,4,'dark',2.2,'round'),hole(x,x.long/2,17.4,.6,1,'pane',.3)]:[hole(x,x.long/2,12,.3,1)]]))})
    })
    item(['Palisade','Palisade'],['A fence of stakes ran round the foot of the walls.','Ein Zaun aus Pfählen lief um den Fuß der Mauern.'],()=>{
      loose('#7a6246',WOOD,()=>{const L=[[14,52],[26,46],[35,36],[42,27],[50,17],[58,9],[60,-2],[55,-12],[49,-22],[46,-33],[42,-46],[34,-55]];for(let i=1;i<L.length;i++){const f=F(L[i-1],L[i]);for(let u=0;u<f.long;u+=.62){const [x,z]=f.at(u),y=ground(x,z);if(i===6&&u<f.long*.75)continue;k.beam([x,y-.5,z],[x+(roll()-.5)*.12,y+1.7+roll()*.25,z],.12)}for(const h of [.6,1.3])if(i!==6){const n=Math.round(f.long/3);for(let j=0;j<n;j++){const [a,b]=[f.at(j*f.long/n),f.at((j+1)*f.long/n)];k.beam([a[0],ground(...a)+h,a[1]],[b[0],ground(...b)+h,b[1]],.07)}}}})
    })
    // The pit of a later quarry lies in the court of today: ground of 1515 above it.
    use({ink:'#8b8560',kind:EARTH},()=>k.solid([[-13.5,7],[-13,19.6],[-9,21],[1.9,21],[1.9,5.4],[-9,5]],7,11.35))
    loose(SHINGLE,WOOD,()=>k.cone(-20,2,1.2,1.2,11,11.9,10));loose('#2c2723',DARK,()=>k.cone(-20,2,.9,.9,11.9,11.92,10))
    house([[-31,8],[-25.4,19.4],[-20.6,17],[-26.2,5.6]],14.4,[[-28.6,6.8],[-23,18.2],17.8],{gables:{1:'plain',3:'plain'},y0:8,ink:LIME,kind:PLASTER,ops:{2:f=>[...pane(f,3,12),...pane(f,9,12),hole(f,6,10.2,1.2,2.2,'door')]}})
    for(const [x,z,t,c,o] of [[-6,-6,120,'#8a4a34',{spear:true,helmet:true}],[-2,-2,40,'#5a6a3a',{}],[42,6.8,230,'#7a6a3c',{spear:true,helmet:true}],[54,-3,250,'#7c3f35',{}],[-16,6,200,'#5c5a70',{}]])p.person(x,z,t,{coat:c,...o});p.cart(56,-6,60,ground(56,-6));p.horse(58.4,-7.8,60)
  })

  /* ---- The hill, in both years ---- */
  // Dry walls of the vineyard terraces.
  k.using({loose:true},()=>{for(const L of [[[-47.5,-30],[-47.8,-14],[-46.4,2],[-42,14],[-37,24],[-30,35],[-22,44.5],[-14,50.5],[-3,53.2],[8,53.4],[17.6,52]],[[-60,-6],[-57.6,8],[-53,20],[-46,32],[-37,43.5],[-26,53],[-14,59],[0,63]],[[-9,-49],[2,-50.4],[12,-52],[24,-53.5],[36,-51]]])ruin(L.map(([x,z])=>[x,z,ground(x,z)+.5]),{thick:.6,rough:.15,sunk:2.4,ink:'#9f9071'})})
  // Rows of vines: along the slope in the west and south, up the slope in the east. Further out the valley draws them.
  use({ink:'#6d843f',kind:LEAVES,loose:true},()=>{
    const row=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,o=[-(b[1]-a[1])/l*.42,(b[0]-a[0])/l*.42],y=[ground(...a),ground(...b)],lo=(c,h,i)=>[c[0]+o[0]*i,h+.15,c[1]+o[1]*i],hi=(c,h)=>[c[0],h+1.55,c[1]];k.quad(lo(b,y[1],-1),lo(a,y[0],-1),hi(a,y[0]),hi(b,y[1]));k.quad(lo(a,y[0],1),lo(b,y[1],1),hi(b,y[1]),hi(a,y[0]))}
    const at=(t,r)=>[Math.sin(t)*r,-Math.cos(t)*r],close=p=>Math.max(Math.abs(p[0]),Math.abs(p[1]))<246,near=p=>Math.hypot(...p)<75
    // Rows along the slope from the foot of the ring wall down, on the western half: for each bearing the distance at which the ground falls to a level.
    const N=165,A=160/57.2958,B=366/57.2958,LEVELS=46,far=[];for(let i=0;i<=N;i++){const t=A+(B-A)*i/N;let r=30;while(inRing(...at(t,r)))r++;r+=5;const first=ground(...at(t,r));far.push(Array.from({length:LEVELS},(_,j)=>{const y=5-j*1.6;if(first<y)return;while(r<246&&ground(...at(t,r))>y)r+=.5;return r<246?r:undefined}))}
    const even=(i,j)=>{let n=0,sum=0;for(let d=-3;d<=3;d++){const r=far[i+d]?.[j];if(r&&Math.abs(r-far[i][j])<9){n++;sum+=r}}return sum/n}
    for(let i=0;i<N;i++)for(let j=0;j<LEVELS;j++)if(far[i][j]&&far[i+1][j]&&(j%8||!j)&&i%23){const a=even(i,j),b=even(i+1,j);if(Math.abs(a-b)>5||j&&far[i][j-1]&&a-even(i,j-1)<1.5)continue;const u=at(A+(B-A)*i/N,a),v=at(A+(B-A)*(i+1)/N,b);if([u,v].every(p=>close(p)&&(near(p)||inVines(...p))))row(u,v)}
    // Straight rows on the south-eastern slope.
    const straight=(ok,c,d,gap)=>{for(let q=-110;q<150;q+=gap)for(let u=-160;u<240;u+=6){if((u+160)%48===0)continue;const [a,b]=[u,u+5.7].map(v=>[c[0]-d[1]*q+d[0]*v,c[1]+d[0]*q+d[1]*v]);if([a,b].every(p=>close(p)&&ok(...p)))row(a,b)}}
    k.using(NOW,()=>straight((x,z)=>within(PLOT,x,z),[45,20],[-.17,.985],2.2));straight((x,z)=>x>66&&z>-22&&z<150-x*.25&&inVines(x,z)&&Math.atan2(x,-z)*57.2958<147,[66,10],[.97,.24],2.5)
  })
  use(NOW,()=>{for(const [x,z,h] of [[37,58,7],[42,52,6],[31,61,8],[25,66,7],[47,47,5],[38,3,4]])p.tree(x,z,{kind:'round',h,ink:'#66793d'})})
  // The church of Saint John below the castle: Romanesque, its tower between nave and choir.
  item(['Saint John’s Church, Weinsberg','Johanneskirche Weinsberg'],['The Romanesque town church stands halfway up the hill. The town below is that of today.','Die romanische Stadtkirche steht auf halber Höhe am Hang. Die Stadt darunter ist die heutige.'],()=>k.using({loose:true},()=>{
    const y=Math.max(ground(200,130),ground(225,143)),n=[[190,138.6],[222.5,148.4],[227,133.6],[195.5,122.3]],c={ink:'#c9b48c',kind:ASHLAR},w=(e,us,h,s=1.8)=>us.map(u=>hole(e,u,y+h,.8,s,'dark',.3,'round'));house(n,y+9.4,[[192.8,130.4],[224.8,141],y+16.4],{gables:{1:'plain',3:'plain'},...c,y0:y-6,ops:{0:e=>w(e,[4,9,14,19,24,29],5.4),2:e=>w(e,[4,9,14,19,24,29],5.4),3:e=>[...w(e,[4,8.6,12],6),hole(e,8.6,y,2,3.4,'door',.4,'round')]}})
    const t=[[226.4,145.6],[232.6,147.8],[234.8,141.4],[228.6,139.2]];solid(t,y-6,y+22,sides(t).flatMap(e=>[...w(e,[2.2,4.4],16.6,2.4),...w(e,[3.3],10.5)]),c);k.using({ink:'#4a4d55',kind:SLATE},()=>R.peak(grow(t,.4),[230.6,143.5],[[0,y+22],[.34,y+27],[.985,y+45]]));house([[233.4,148.4],[242.2,150],[243.8,141.6],[235,139.4]],y+8,[[234.2,144],[240,145.4],y+14],{...c,y0:y-6})
  }))
}
// Ways: width, line.
const WAYS=[[5,[[22,25.5],[31,16.5],[38.5,8.5],[45,1],[49.5,-4]]],[3,[[49.5,-4],[59,-15],[68,-28],[77,-43],[79,-51],[99,-82],[138,-95],[172,-102],[191,-114],[241,-137]]],[2.2,[[49,-4],[43.5,-19],[38.5,-31],[33,-43],[28,-49.5],[12,-50.5],[2,-49]]],[2.2,[[79,-51],[72,-71],[62,-82],[45,-89],[26,-92],[3,-93]]],[2,[[59,-15],[60.5,-6],[57,19],[51,43]]],[2,[[29,-22],[30.5,-14],[31,-7],[31,-1.5],[32.6,4],[29,10.5],[23,18],[16,18.6]]],[1.8,[[21,-15.6],[18,-17],[6,-16],[5,-11],[6,-1],[9,17],[8,23],[8,30]]],[2.6,[[-22,25.5],[-18,30],[-9,30.6]]],[1.2,[[24,31],[37,40],[52,43.4],[48,47],[37,57]]]]
const PLOT=[[31,25.5],[56,0],[55.5,18],[50.5,40]]
const BARE=[[-52,-36],[-49,0],[-40,24],[-28,42],[-12,54],[8,57],[24,52],[36,38],[50,18],[64,6],[62,-14],[52,-40],[36,-60],[0,-55],[-30,-50]]
export const castle=inValley(town,{river:-200,vines:900},{
  id:'weibertreu',name:['Weibertreu Castle','Burg Weibertreu'],place:['Weinsberg, Germany','Weinsberg'],spot:[9.28297,49.15394],zero:260,survey:140,office:'bw',themes:[['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[LIME,PLASTER],trim:'#bdb299',roof:[TILE,TILES],finial:0,loose:true,openings:(k,ground,data)=>{for(const b of data)if(b.foot.some(r=>Math.hypot(...r[0])<75))b.skip=true;return []}},
  clear:(x,z)=>(within(BARE,x,z)||within(WIDE,x,z))&&!inRing(x,z)||Math.hypot(x-215,z-138)<24,mini:{view:[[0,10,0],115,26,190],foot:-6},table:[0,2,66,115],more,
  about:['The walls and towers of today were read from the laser survey and aerial pictures of Baden-Württemberg, to about half a metre; under the trees they follow an excavation plan. Openings are drawn after photographs, the northern loophole of the Thick Tower is assumed. The castle of about 1515 is our reconstruction after the drawing by Hans Baldung Grien, who saw it from the east: places and heights fit the remains, but the western side, the depth of the great house and the house in the court are assumed. The town below is always that of today.','Mauern und Türme von heute sind aus der Laservermessung und den Luftbildern Baden-Württembergs gelesen, auf etwa einen halben Meter genau; unter den Bäumen folgen sie einem Grabungsplan. Die Öffnungen sind nach Fotografien gezeichnet, die nördliche Scharte des Dicken Turms ist angenommen. Die Burg um 1515 ist eine eigene Rekonstruktion nach der Zeichnung von Hans Baldung Grien, der sie von Osten sah: Lage und Höhen passen zu den Resten, die Westseite, die Tiefe des Palas und das Haus im Hof sind angenommen. Die Stadt darunter ist immer die heutige.'],
  stages:[[1515,['About 1515','Um 1515'],['As Hans Baldung Grien drew it: the keep and the great house still damaged from the siege of 1504, ten years before the peasants burnt it.','So zeichnete sie Hans Baldung Grien: Bergfried und Palas noch von der Belagerung 1504 beschädigt, zehn Jahre bevor die Bauern sie niederbrannten.']],[2025,['Today','Heute'],['The ruin as the women’s association of Weinsberg and its successors have kept it since 1824.','Die Ruine, wie sie der Weinsberger Frauenverein und seine Nachfolger seit 1824 pflegen.']]],
  home:[[4,8,2],112,17,150],
  sights:[
    [['From Baldung’s side','Von Baldungs Seite'],[6,18,0],88,3,118,1515],[['Gates and way up','Tore und Aufgang'],[38,8,10],70,16,62,1515],[['Great house and court','Palas und Hof'],[0,16,2],285,38,105,1515],
    [['Thick Tower','Dicker Turm'],[20,11,-24],62,14,48,2025],[['Keep','Bergfried'],[-8,14.5,-22],158,10,26,2025],[['South-eastern tower and terrace','Südostturm und Terrasse'],[8,11,31],165,22,58,2025],[['Walk on the west wall','Wehrgang im Westen'],[-31,10,6],244,14,60,2025],[['Vineyards and town','Weinberg und Stadt'],[40,-10,40],305,20,330,2025]],
  story:[
    ['The castle was probably built soon after 1000. Around 1037 it was the seat of Countess Adelheid, mother of Emperor Conrad II. By his marriage to Uta of Calw it came to Welf VI in the 1130s.','Die Burg entstand wohl bald nach 1000. Um 1037 war sie Sitz der Gräfin Adelheid, der Mutter Kaiser Konrads II. Durch seine Ehe mit Uta von Calw kam sie in den 1130er Jahren an Welf VI.'],
    ['In 1140 King Conrad III besieged it, beat the relief force of Welf VI and took the castle in December. The Cologne Royal Chronicle tells that he allowed the women to leave with what they could carry on their shoulders, and that they carried out their husbands. The king kept his word. Whether it happened so is disputed; the name Weibertreu, “loyalty of women”, came up in the 18th century.','1140 belagerte König Konrad III. die Burg, schlug das Entsatzheer Welfs VI. und nahm sie im Dezember ein. Die Kölner Königschronik erzählt, er habe den Frauen erlaubt mitzunehmen, was sie auf den Schultern tragen konnten, und sie hätten ihre Männer hinausgetragen. Der König hielt sein Wort. Ob es so geschah, ist umstritten; der Name Weibertreu kam im 18. Jahrhundert auf.'],
    ['Then the lords of Weinsberg lived here. In 1450 the castle was sold to the Electors Palatine, and in 1504 Duke Ulrich of Württemberg took it after three weeks of siege. On Easter Sunday 1525, 16 April, peasants stormed and burnt it and killed Count Ludwig of Helfenstein and his knights before the town.','Danach saßen hier die Herren von Weinsberg. 1450 wurde die Burg an die Kurpfalz verkauft, 1504 eroberte sie Herzog Ulrich von Württemberg nach dreiwöchiger Belagerung. Am Ostersonntag 1525, dem 16. April, stürmten und verbrannten Bauern die Burg und töteten Graf Ludwig von Helfenstein und seine Ritter vor der Stadt.'],
    ['For three centuries the ruin served as a quarry. In 1823 the poet and doctor Justinus Kerner founded a women’s association to save it, and in 1824 King William I of Württemberg gave it the castle. From 1957 to 1963 the walls were secured and excavated.','Drei Jahrhunderte lang diente die Ruine als Steinbruch. 1823 gründete der Dichter und Arzt Justinus Kerner einen Frauenverein zu ihrer Rettung, 1824 übergab ihm König Wilhelm I. von Württemberg die Burg. Von 1957 bis 1963 wurden die Mauern gesichert und ausgegraben.']],
  sources:[['Town of Weinsberg: Weibertreu Castle (in German)','https://www.weinsberg.de/tourismus/sehenswertes/burgruine-weibertreu/'],['Burgenarchiv: Weinsberg Castle (in German)','https://burgenarchiv.de/burg_weinsberg_in_baden-wuerttemberg'],['ZUM: Weinsberg Castle (in German)','https://www.zum.de/Faecher/G/BW/Landeskunde/schwaben/staedte/weinsberg/burg_weinsberg.pdf'],['Hans Baldung Grien, drawing of the castle, 1515','https://commons.wikimedia.org/wiki/File:Burg_Weibertreu_von_Hans_Baldung_Grien_1515_Original.jpg']]
})
