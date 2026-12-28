import {BRICK,frame,IRON,PAVING,PLAIN,RUBBLE,TILES,within,WOOD} from './kit.js'
import {face,mason,side} from './facade.js'
import {lakes,nordic} from './nordic.js'
import {props} from './props.js'
import {drawTown,townOf} from './town.js'
import around from './towns/nyborg.js'
import {drawFortress,FORTRESS,fortressLand,LAST} from './nyborgTown.js'

// Nyborg. Outlines of the royal wing, the great tower, the waters and the houses from OpenStreetMap in metres around 10.78675 E, 55.31273 N.
// Heights and windows by scale from photographs of the west, the north, the south and the court side. Level 0 is the lawn in the west.
const LAKE=-2.4,LONG=62.1,DEEP=11.6,EAVES=10.5,HIGH=12.7,RIDGE=19.2,PART=23.6
/* The frame of the wing: u along the west front from the north, w across it to the court. */
const Q=(u,w)=>[-15.1+u*.3238+w*.946,-26.98+u*.946-w*.3238]
const moat=[[-212,-65],[-191,-74],[-178,-73],[-156,-32],[-142,4],[-135,36],[-133,92],[-133,160],[-131,171],[-123,180],[-104,185],[-95,182],[-89,175],[-84,100],[-80,73],[-68,57],[-84,-6],[-66,-13],[-66,-15],[-85,-11],[-86,-18],[-106,-87],[-110,-90],[-139,-94],[-146,-99],[-214,-210],[-219,-240],[-217,-245],[-100,-244],[-87,-247],[-74,-243],[-61,-230],[-4,-244],[2,-249],[5,-262],[10,-270],[108,-330],[137,-352],[134,-358],[124,-361],[39,-315],[-2,-286],[-24,-259],[-37,-254],[-52,-253],[-79,-259],[-112,-261],[-223,-264],[-238,-258],[-250,-239],[-255,-219],[-253,-210],[-213,-137],[-188,-98],[-216,-86]]
const lake=[[143,-42],[140,-20],[138,-20],[134,18],[121,53],[100,89],[93,93],[85,91],[80,89],[79,84],[98,51],[104,26],[105,-41],[98,-74],[87,-75],[49,-108],[36,-114],[23,-116],[-18,-118],[-26,-115],[-32,-111],[-34,-99],[-32,-84],[-27,-71],[-12,-55],[-10,-50],[63,-43],[78,-35],[81,-12],[85,3],[79,38],[69,50],[58,56],[32,58],[36,68],[42,75],[70,99],[88,108],[96,109],[108,106],[115,99],[144,18],[147,-11],[143,-16],[146,-42]]
const water=lakes([moat,lake],{water:LAKE,deep:2,bank:4}),pond=lakes([lake],{water:LAKE,deep:2,bank:4})
const soft=(v,a,b)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
/* The ramparts: lines of their crest and their height. */
const crests=[[[-96,-190],[-79,-130],[-38,17],7.6],[[-160,-226],[-96,-190],[-79,-130],7.2]]
const off=([ax,az],[bx,bz],x,z)=>{const ex=bx-ax,ez=bz-az,t=Math.max(0,Math.min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez)));return Math.hypot(ax+ex*t-x,az+ez*t-z)}
const court=[Q(-1.6,DEEP),[9.5,-35],[14.5,-19],[24,14],[25,34],[15.5,30]]
const town=townOf(around)
export function land(x,z,natural,year){
  if(year<=LAST){const low=.9*soft(Math.max(-z,x),30,46);return fortressLand(x,z,natural,within(court,x,z)?.1:pond(x,z,-.2-low*(1-soft(Math.hypot(x-10,z),90,180))))}
  const d=Math.hypot(x-10,z);let y=(Math.max(-1.2,Math.min(2.5,natural))+.2)*soft(d,90,260)-.2
  if(d>300)y=town.dry(x,z)?Math.max(-1.9,y+(natural-y)*soft(d,300,520)):LAKE-3
  if(z<-33||x>30)y-=.9*soft(z<-33?-z:x,30,46)*(1-soft(d,90,180))
  for(const [a,b,c,h] of crests){const q=Math.min(off(a,b,x,z),off(b,c,x,z));y+=h*(1-soft(q,3.5,20))}
  if(within(court,x,z))y=.1
  return water(x,z,y)
}
const RED='#ae8067',OLD='#b7967a',TILE='#bf7250',DARK='#2c2422',BLACK='#33302e',LIME='#e2dccd',STONE='#97938a'

export function build(k,ground){
  const m=mason(k,{stone:RED,trim:RED,roof:TILE,metal:'#333'}),{rows,ledge,block,arch,loose}=m,n=nordic(k,m,{brick:'#935f4a',pale:LIME,tile:TILE,iron:'#33302e'}),own=props(k,ground),{person,tree,boat,banner}=own,{roll}=k,{patches,boulder,slope,wall}=n
  const story=(name,text,draw)=>k.using({item:{name,text}},draw),brick=(draw,ink=RED)=>k.using({ink,kind:BRICK},draw),mix=(a,b)=>a+(b-a)*roll(),V=([x,z],y)=>[x,y,z]
  const lead={rim:0,frame:null,bars:[3,7,'#4d4a45'],deep:.22,sill:true,ink:'#9d6d58',n:1},big={...lead,w:1.8,h:2.9,kind:'round',over:true},hall={...lead,w:1.15,h:2.1,kind:'round',over:true,bars:[2,5,'#4d4a45']},oak={...lead,w:1.35,h:1.75,kind:'rect',over:false,bars:[2,5,'#4d4a45'],frame:[BLACK,.09],sill:false},gap={n:1,w:.55,h:.55,kind:'round',over:false,sill:false,back:'dark',deep:.5},slit={...gap,w:.24,h:1.1,kind:'rect'},hole={...gap,w:.26,h:.26,kind:'rect'}
  const warm={inks:['#b99679','#a67a63','#bb9a80','#ad866c','#a07060','#b48f74']},cross=(f,u,y,s=.7)=>loose(BLACK,IRON,()=>block(f,u-.035,u+.035,y-s,y+s,.07))
  const W=face(Q(0,0),Q(LONG,0)),S=face(Q(LONG,0),Q(LONG,DEEP)),E=face(Q(LONG,DEEP),Q(0,DEEP)),N=face(Q(0,DEEP),Q(0,0)),north=[...Q(.9,3.4),4.7],south=[...Q(59.2,2.3),4.05]
  const stones=(f,u0,u1,y,out=.35)=>{k.using({ink:STONE,kind:RUBBLE},()=>block(f,u0,u1,-1.4,y,out*.4,-.05,out));for(let u=u0+.3;u<u1;u+=.8){const [x,z]=f.at(u+roll()*.4,out*mix(.4,1)),s=mix(.22,.42);loose('#a5a097',RUBBLE,()=>boulder(x,z,s,mix(-.35,-.1)+Math.min(0,ground(x,z))))}}

  /* ---- The royal wing ---- */
  brick(()=>{
    story(['Royal wing','Königsflügel'],['The house of the kings inside the west wall. The Danehof, the assembly of the great men of the realm, met here until 1413. In 1282 Erik V had to sign a charter in Nyborg that bound the king to the law.','Das Haus der Könige an der Westmauer. Hier tagte bis 1413 der Danehof, die Versammlung der Großen des Reiches. 1282 musste Erik V. in Nyborg eine Handfeste unterzeichnen, die den König an das Recht band.'],()=>{
      const west=[...rows(W,[[8.1,[8.2,11.4,15.6],oak],[7.45,[28.3,32,37.4,45.4,52.6],hall],[7.7,[19],{...oak,w:.9,h:1.3}],[5,[4.4+5.2],{...hall,w:.95,h:1.4,bars:[2,3,'#4d4a45']}],[3.6,[13.8],{...hall,w:1,h:1.6,bars:[2,3,'#4d4a45']}],[2.6,[34.2,49.4],{...gap,w:.4,h:.7}],[.9,[37,51.5],slit],[4.4,[18,48],slit],[5.6,[30,35.5,47.2,51],hole],[3.4,[8,12,17,29,33,39,47,50],hole]])]
      const east=[...rows(E,[[7.6,[25.1,29.6,34.1],{...oak,w:1.9,h:2.2,bars:[3,4,'#4d4a45']}],[7.7,[13,49],hall],[3.1,[17.2],{...hall,w:1.9,h:2.7,bars:[4,6,'#4d4a45']}],[3.1,[21.2,25.1,28.6,32.6,36.4],{...hall,w:1.75,h:1.75,bars:[4,4,'#4d4a45']}],[.2,[39.9],{n:1,w:1.5,h:2.5,kind:'round',over:true,sill:false,back:'door',deep:.4}],[.6,[17,22,27,31.5,36],{...gap,w:.45,h:.4}],[.2,[8.4],{n:1,w:1.3,h:2.3,kind:'round',over:true,sill:false,back:'door',deep:.4}]])]
      const gable=rows(S,[[7.5,[7.5],{...big,w:1.55,h:2.55}],[4.8,[8.6],{...gap,w:.3,h:.4}]]),n0=rows(N,[[7.9,[1.9],oak],[.15,[1.5],{n:1,w:.85,h:2,kind:'rect',over:false,sill:false,back:'dark',deep:.5}]])
      wall([Q(0,0),Q(LONG,0),Q(LONG,DEEP),Q(0,DEEP)],-1.4,EAVES,[...west,...east,...gable,...n0],{under:false})
      // The north part carries a gun floor on small arches; its wall is higher than that of the old hall.
      const guns=[2.6+3.4,8,10.2,12.4,14.6,16.8,19,21.2,23],up=rows(W,[[11.5,guns,gap]]);wall([Q(0,-.12),Q(PART,-.12),Q(PART,1.1),Q(0,1.1)],EAVES,HIGH,up,{under:false})
      k.plate(N.frame(DEEP/2,-.3),[[-DEEP/2,EAVES],[DEEP/2,EAVES],[DEEP/2,HIGH],[-DEEP/2+1.7,HIGH],[-DEEP/2,EAVES+.1]],[],.7)
      loose(LIME,PLAIN,()=>block(W,4,PART,10.3,10.95,.02));n.arches(W,4.2,PART-.05,10.2,{every:.82,out:.13,rise:.3,foot:.22,thick:.16});loose(RED,PLAIN,()=>block(W,4,PART,10.93,11.05,.14));loose(LIME,PLAIN,()=>block(N,.2,3.2,10.3,10.6,.02))
      patches(W,5,PART,.5,10.1,520,west,warm);patches(W,PART,55.4,.6,10.3,900,west,warm);patches(W,30,55.4,6.6,10.3,320,west,{inks:['#c4a98a','#bd9f82','#c9b092']});patches(W,5,PART,11.1,12.5,60,up,warm);patches(E,0,LONG,.4,10.2,1200,east,warm);patches(S,4.6,DEEP,.4,10.3,220,gable,warm);patches(N,0,4,.4,10.1,80,n0,warm)
      stones(W,20,55.2,.5);stones(E,0,LONG,.35,.25);loose('#8c5b47',PLAIN,()=>{block(E,0,LONG,EAVES-.3,EAVES,.16);block(W,PART,55.4,EAVES-.28,EAVES,.14)});for(const u of [6,11.5,19.5,24,43,56])cross(E,u,6.7);for(const [u,y] of [[5.5,9.2],[8.6,9.6],[10,8.2],[6.4,5.2],[9.7,5]])cross(S,u,y,.55)
      // Traces of a house that once leaned against the court side.
      loose('#d3c3a0',PLAIN,()=>n.sheet(E,[[46.6,.35],[61.7,.35],[61.7,4.3],[57.6,7.1],[46.6,3.3]],.05));loose('#a98d72',PLAIN,()=>{k.beam(n.at(E,46.6,3.35,.05),n.at(E,57.6,7.2,.05),.18,.12);k.beam(n.at(E,57.6,7.2,.05),n.at(E,61.8,4.3,.05),.18,.12)})
      // What is left of two round half towers of the old curtain wall.
      for(const [u,r,top,a0] of [[42.4,2.15,7.3,0],[26,1.7,7.1,1]]){const [x,z]=Q(u,r*.55);k.cone(x,z,r+.06,r,-1.2,top,24);slope('#a8694f',...Array.from({length:12},(_,i)=>{const t=(W.turn+90+(i/11-.5)*140)/57.2958;return [x+Math.sin(t)*(r+.18),top-.05,z-Math.cos(t)*(r+.18)]}),V(Q(u+r,-.02),top+.5),V(Q(u-r,-.02),top+.5));void a0}
    })
    story(['Roofs and stepped gable','Dächer und Treppengiebel'],['The restoration by Mogens Clemmensen from 1917 to 1923 brought back the shape of the late Middle Ages after three centuries as a store for grain and weapons. The timber wall shows where the two roofs meet.','Die Restaurierung durch Mogens Clemmensen von 1917 bis 1923 gab dem Haus nach drei Jahrhunderten als Korn- und Waffenlager die Gestalt des späten Mittelalters zurück. Die Fachwerkwand zeigt, wo sich die beiden Dächer treffen.'],()=>{
      const mid=DEEP/2,o=.38,s=(RIDGE-EAVES)/mid,R=(u,w,y)=>V(Q(u,w),y)
      slope(TILE,R(PART,-o,EAVES-o*s),R(LONG-.3,-o,EAVES-o*s),R(LONG-.3,mid,RIDGE),R(PART,mid,RIDGE));slope(TILE,R(0,DEEP+o,EAVES-o*s),R(LONG-.3,DEEP+o,EAVES-o*s),R(LONG-.3,mid,RIDGE),R(5,mid,RIDGE))
      const t=(RIDGE-HIGH)/mid;slope('#b56a4b',R(-.3,-o,HIGH-o*t),R(PART+.25,-o,HIGH-o*t),R(PART+.25,mid,RIDGE),R(5,mid,RIDGE));slope(TILE,R(-.35,-o,HIGH-.35),R(-.35,DEEP-1.7,HIGH-.35),R(5,mid,RIDGE));slope(TILE,R(-.35,DEEP-1.7,HIGH-.35),R(-.2,DEEP+o,EAVES-.5),R(5,mid,RIDGE))
      loose('#a35f45',TILES,()=>k.beam(R(5,mid,RIDGE+.06),R(LONG-.4,mid,RIDGE+.06),.32,.2));loose('#8a4f3a',PLAIN,()=>{for(const [a,b,w,y] of [[PART,LONG-.4,-o,EAVES-o*s],[0,LONG-.4,DEEP+o,EAVES-o*s],[-.2,PART+.2,-o,HIGH-o*t]])k.beam(R(a,w,y-.06),R(b,w,y-.06),.1,.12)})
      // The timber wall between the two roofs.
      const g=face(Q(PART+.12,0),Q(PART+.12,DEEP)),hi=u=>HIGH+u*t,lo=u=>EAVES+u*s;loose('#b08469',PLAIN,()=>n.sheet(g,[[0,lo(0)],[mid,RIDGE],[0,hi(0)]],0));loose('#a99a85',WOOD,()=>{k.beam(n.at(g,-.5,hi(-.5)-.05,.1),n.at(g,mid,RIDGE,.1),.2,.3);for(const u of [.15,1.1,2.1,3.1,4.1])k.beam(n.at(g,u,lo(u),.06),n.at(g,u,hi(u),.06),.13);k.beam(n.at(g,.15,lo(.15)+.1,.06),n.at(g,1.1,hi(1.1)-.1,.06),.11);k.beam(n.at(g,2.1,lo(2.1)+.1,.06),n.at(g,3.1,hi(3.1)-.1,.06),.11)})
      // The gable in the south, of yellower bricks.
      k.using({ink:OLD,kind:BRICK},()=>{m.steps(S,EAVES,20.1,{n:7,ink:'#a0705a',thick:.65,out:.02})});patches(S,1.2,DEEP-1.2,EAVES+.4,14,120,[],{inks:['#c4a98a','#b08a70','#c9b092']})
      loose(DARK,PLAIN,()=>n.sheet(S,[[7.05,12.6],[7.75,12.6],[7.75,13],[7.4,13.3],[7.05,13]],.05));loose('#8f5b47',PLAIN,()=>arch(S,7.4,12.6,12.95,.36,.16,.07,8))
      const top=(x,u,w=.95)=>n.stack(...Q(u,x),W.turn,16.4,21,{l:w,w:.9,ink:'#97654f'});top(4.6,18.4);top(4.6,21.6,1.1)
    })
    story(['Round corner towers','Runde Ecktürme'],['The curtain wall of the late 12th century had a round tower at each corner. The two of the west side were taken into the royal wing and raised.','Die Ringmauer des späten 12. Jahrhunderts hatte an jeder Ecke einen Rundturm. Die beiden der Westseite wurden in den Königsflügel einbezogen und erhöht.'],()=>{
      const cone=(x,z,r,y,list)=>{k.using({ink:TILE,kind:TILES},()=>{let a=[r+.55,y-.15];for(const b of list){k.cone(x,z,a[0],b[0],a[1],b[1],28,{under:a[1]<y,over:false});a=b}});loose('#8a4f3a',PLAIN,()=>k.cone(x,z,r+.6,r+.6,y-.27,y-.13,28))}
      const drum=(x,z,r,y,yf,list,tip,split)=>{if(split)n.round(x,z,r,-1.4,split+.02,list.map(([b,o])=>[b,o.filter(q=>q[0]<split)]).filter(q=>q[1].length),{n:40,ink:RED});n.round(x,z,r,split??-1.4,yf+.35,split?list.map(([b,o])=>[b,o.filter(q=>q[0]>=split)]).filter(q=>q[1].length):list,{n:40});loose(LIME,PLAIN,()=>k.cone(x,z,r+.015,r+.015,yf-.05,yf+.62,40,{under:false,over:false}));n.ringArches(x,z,r,yf-.1,Math.round(r*7.4),{out:.13,rise:.28,foot:.2,thick:.16});n.round(x,z,r+.13,yf+.6,y,Array.from({length:9},(_,i)=>[i*40+10,[[y-1.35,{...gap,w:.62,h:.62}]]]),{n:40});cone(x,z,r+.13,y,[[r*.62,y+(tip-y)*.42],[r*.3,y+(tip-y)*.72],[.1,tip]]);k.using({ink:STONE,kind:RUBBLE},()=>k.cone(x,z,r+.32,r+.08,-1.3,.35,30));loose('#8d9094',IRON,()=>{k.cone(x,z,.16,.05,tip-.25,tip+1.2,7);k.cone(x,z,.05,.17,tip+1.2,tip+1.35,8);k.cone(x,z,.17,.02,tip+1.35,tip+1.5,8)})}
      const b=W.turn+90;brick(()=>drum(...south,13.4,11.35,[[b,[[8.2,big]]],[b-74,[[8.2,{...big,h:2.7}]]],[b-38,[[4.6,slit],[.9,{...slit,h:.7}]]],[b+30,[[4.9,{...slit,h:.8}],[6.9,hole]]]],19.4,6.4),OLD)
      drum(...north,HIGH,10.35,[[b+8,[[7.9,{...oak,w:1.6}],[3.6,slit]]],[b+84,[[7.9,{...oak,w:1.6}]]],[b+48,[[7.7,{...gap,w:.5,h:.8}],[2.2,slit]]]],18.7)
      for(const [[x,z,r],from,to] of [[south,b-105,b+60],[north,b-40,b+125]])for(let i=0;i<460;i++){const f=side(x,z,r+.01,mix(from,to),1.2),y=mix(.5,r>4.5?9.9:7.9),u=mix(.2,.6),w=mix(.2,.5),h=mix(.07,.16);loose((r>4.5?warm.inks:['#a5715b','#b88d77','#ad7c65','#c0a284','#a87058'])[i%5],PLAIN,()=>n.sheet(f,[[u,y],[u+w,y],[u+w,y+h],[u,y+h]],.01))}
    })
    story(['Privy of timber','Fachwerkerker'],['The bay of black timber hangs on curved braces over the lawn, where the moat once lay close to the wall.','Der Erker aus schwarzem Fachwerk hängt auf geschwungenen Streben über der Wiese, wo einst der Graben nah an der Mauer lag.'],()=>{
      const u=22,h=1.45,d=1.75,y0=6.9,y1=10.5,top=12.6,F=W.part(u-h,u+h,d),L=face(W.at(u-h),W.at(u-h,d)),R=face(W.at(u+h,d),W.at(u+h));loose('#ad8068',BRICK,()=>k.solid([W.at(u-h,0),W.at(u+h,0),W.at(u+h,d),W.at(u-h,d)].reverse(),y0,y1));k.using({ink:'#ad8068',kind:BRICK},()=>{k.polygon([n.at(F,0,y1,.0),n.at(F,2*h,y1,0),n.at(F,h,top,0)])})
      loose(BLACK,WOOD,()=>{const bar=(f,a,b,c,e,w=.17)=>k.beam(n.at(f,a,b,.03),n.at(f,c,e,.03),w,.1);for(const f of [F,L,R]){const l=f.long;for(const y of [y0+.08,y0+1.25,y1-.75,y1-.02])bar(f,0,y,l,y);for(const v of f===F?[.08,h,l-.08]:[.08,l*.5,l-.08])bar(f,v,y0,v,y1);if(f===F)for(const [a,b] of [[.1,h-.55],[h-.1,.55],[h+.1,l-.55],[l-.1,h+.55]])bar(f,a,y0+1.2,b,y0+.1,.13);else{bar(f,.1,y0+1.2,l*.45,y0+.1,.12);bar(f,l*.95,y0+1.2,l*.55,y0+.1,.12)}}
        bar(F,-.35,y1-.35,h,top+.12,.24);bar(F,2*h+.35,y1-.35,h,top+.12,.24);bar(F,h,y1,h,top);bar(F,h*.55,y1+.75,h*1.45,y1+.75,.13);bar(F,h,y1+.05,h*.5,y1+.75,.11);bar(F,h,y1+.05,h*1.5,y1+.75,.11);bar(F,h,y1+.75,h*.75,y1+1.4,.1);bar(F,h,y1+.75,h*1.25,y1+1.4,.1)
        for(const v of [.12,h,2*h-.12]){const p=(o,y)=>n.at(W,u-h+v,y,o);k.beam(p(.02,5.1),p(.35,5.9),.2);k.beam(p(.35,5.9),p(d-.35,6.6),.2);k.beam(p(d-.35,6.6),p(d,y0),.22)}})
      loose('#3c4648',PLAIN,()=>{for(const a of [.28,h+.18])n.sheet(F,[[a,y0+1.45],[a+h-.46,y0+1.45],[a+h-.46,y1-.95],[a,y1-.95]],.05)});loose('#5b5a55',PLAIN,()=>{for(const a of [.28,h+.18])for(let i=1;i<4;i++)block(F,a+i*(h-.46)/4-.012,a+i*(h-.46)/4+.012,y0+1.45,y1-.95,.07)})
      const p=(a,o,y)=>n.at(W,u+a,y,o);for(const s of [-1,1])slope(TILE,p(s*(h+.4),d+.35,y1-.5),p(0,d+.35,top+.2),p(0,-1.2,top+.2),p(s*(h+.4),.1,y1-.5))
    })
  })

  /* ---- The great tower, the walls of the court and the yellow houses ---- */
  story(['Knud’s Tower','Knudsturm'],['The stump of the great defence tower that once stood in the middle of the east wall, today under a hipped roof.','Der Stumpf des großen Wehrturms, der einst mitten in der Ostmauer stand, heute unter einem Walmdach.'],()=>brick(()=>{
    const a=[55.1,6.7],b=[69.6,7.5],c=[70.4,-7.2],d=[56,-8.1],F=[face(a,b),face(b,c),face(c,d),face(d,a)],o=[...rows(F[3],[[7.6,[3.2],{...slit,w:.45,h:1.1}],[-.4,[7.2],{n:1,w:1.2,h:2.2,kind:'round',over:true,sill:false,back:'door',deep:.6}]]),...rows(F[1],[[6.4,[4,10.5],slit]]),...rows(F[2],[[5.4,[5,10],slit]])];wall([a,b,c,d],-2.4,9.4,o,{under:false})
    for(const f of F){patches(f,0,f.long,-.8,9.1,420,o,warm);for(let i=0;i<8;i++){cross(f,1.4+i*1.75,mix(5.6,6.4),.35);loose(DARK,PLAIN,()=>{for(const y of [2.4,4.6,7.4])block(f,1.1+i*1.8,1.28+i*1.8,y,y+.18,.012)})}loose('#8c5b47',PLAIN,()=>block(f,0,f.long,9.12,9.4,.14))}
    k.using({ink:'#a97a55',kind:TILES},()=>k.roof(F[0].frame(7.25,-7.4),14.6,14.8,9.3,5,{over:.6,hip:6.2}))
  }))
  // What only stands there today, and the fortress town before the ramparts were razed.
  k.using({span:[-1e4,LAST]},()=>drawFortress(k,(x,z)=>ground(x,z,FORTRESS),own,n))
  k.using({span:[LAST+1,1e4]},today)
  function today(){
  story(['Court wall and guns','Hofmauer und Geschütze'],['Old iron guns look over the low wall towards the castle lake.','Alte Eisenkanonen blicken über die niedrige Mauer auf den Schlosssee.'],()=>{
    const p=[Q(-1,DEEP-.1),[9.5,-35],[14.5,-19]];for(let i=0;i<2;i++){const f=face(p[i],p[i+1]);brick(()=>{k.solid([f.at(0,0),f.at(f.long,0),f.at(f.long,-.55),f.at(0,-.55)],-2.4,.75);patches(f,0,f.long,-1.4,.6,90,[],warm)});loose('#9c6450',TILES,()=>block(f,0,f.long,.75,.87,.06,-.61))}
    for(const [x,z,t] of [[1.5,-29,330],[5.8,-31,350]])n.gun(x,z,t,.1,{wood:'#2b2a2a',barrel:'#34373a'});for(const [x,z,t] of [[27.5,55,60],[30,59,60]])n.gun(x,z,t,ground(x,z),{wood:'#2b2a2a',barrel:'#34373a'})
  })
  story(['Yellow houses','Gelbe Häuser'],['Low yellow houses stand between the castle and the lake. One of them served as the reception of the museum.','Niedrige gelbe Häuser stehen zwischen Schloss und See. Eines diente als Empfang des Museums.'],()=>{
    const pane={n:1,w:1,h:1.25,kind:'rect',over:false,sill:false,rim:0,frame:['#f0ece0',.1],bars:[2,3,'#f0ece0'],deep:.1},look=L=>Array.from({length:Math.floor((L-1.6)/2.5)},(_,i)=>1.8+i*2.5)
    for(const [a,b,d] of [[[11.2,55],[10.7,44],0],[[16,78],[24.1,76.3],0]])void [a,b,d]
    const long=(a,b,d,e=2.8,r=6.1)=>{const f=face(a,b),y=ground(...f.at(f.long/2,-d/2));n.house(a,b,d,y-1,y+e,y+r,{ink:'#d9bf83',roof:TILE,kind:PLAIN,front:[[y+.85,look(f.long),pane]],back:[[y+.85,look(f.long),pane]]});for(const [g,u] of [[f,f.long*.55],[face(f.at(f.long,-d),f.at(0,-d)),f.long*.45]])loose('#8e3b2f',WOOD,()=>block(g,u-.5,u+.5,y,y+2.15,.08));loose('#c8b27a',PLAIN,()=>{const [x,z]=f.at(f.long*.35,-d/2);k.box(frame(x,z,f.turn),.7,.7,y+r-.6,y+r+.9)})}
    long([18.7,50.4],[24.1,76.4],8.2);long([10.7,43.9],[18.7,50.4],7.2,2.8,5.8);long([18.1,82.6],[33.3,94.7],8.2);long([-7.2,88.8],[2.4,91.8],8.6);long([-4.9,80.4],[9.4,82],5,2.6,5.4)
  })

  /* ---- Water, ramparts, ways, town ---- */
  const way=(p,w,ink='#b8b0a0',y=.12)=>k.using({ink,loose:true},()=>{for(let i=0;i<p.length-1;i++){const f=face(p[i],p[i+1]),c=Math.ceil(f.long/3);for(let j=0;j<c;j++)k.polygon([[j,-1],[j+1,-1],[j+1,1],[j,1]].map(([t,o])=>{const q=f.at(t*f.long/c,o*w);return V(q,ground(...q)+y)}).reverse());if(i)k.polygon(Array.from({length:10},(_,j)=>{const a=j*.6283,q=[p[i][0]+Math.sin(a)*w,p[i][1]+Math.cos(a)*w];return V(q,ground(...q)+y)}))}})
  story(['Ramparts and moats','Wälle und Gräben'],['High banks of earth guard the castle in the west. Stairs lead up to the walk under old trees.','Hohe Erdwälle schützen das Schloss im Westen. Treppen führen zum Weg unter alten Bäumen hinauf.'],()=>{
    way([[-79,-130],[-39,14]],1.1,'#a69c80');way([[-103,-90],[-82,-14],[-56,66]],1.1,'#a69c80')
    const f=face([-22,30],[-36,13]);loose('#7c6a53',WOOD,()=>{for(let i=0;i<30;i++){const q=[f.at(i*.72,0),f.at(i*.72+.5,0)],y=ground(...q[0]);k.beam([q[0][0],y+.05,q[0][1]],[q[0][0]-1.1,y+.05,q[0][1]+.9],.4,.14)}for(let i=0;i<=10;i++){const [x,z]=f.at(i*2.1,.2),y=ground(x,z);k.beam([x,y-.2,z],[x,y+1.05,z],.12);if(i<10){const [p,q]=f.at(i*2.1+2.1,.2);k.beam([x,y+1,z],[p,ground(p,q)+1,q],.1)}}})
  })
  way([[-49,-108],[-28,-26],[-11.5,40],[-9,46],[-9.6,76]],1.6);way([[-55,67],[-44,60],[-19,43],[-11,40],[4,39],[10,40],[24,50],[28,66],[33,76],[45,86],[80,112],[120,119]],2.6,'#a9a49a');way([[-28,-26],[-22,-28.5],[-15,-38],[-7,-42.6],[10,-41.8],[58,-38],[68,-33],[73,-25.6],[71,-18],[70.6,18],[66,26],[60,30],[24.6,36],[24,50]],1.1);way([[10,-41.8],[11,-16],[21,17],[24.6,36]],1.3)
  way([[73,-25.6],[106,-34],[122,-40],[150,-20]],1.2);loose('#7c6a53',WOOD,()=>{const f=face([78.5,-26.8],[105,-33.6]);k.solid([f.at(0,-1.4),f.at(f.long,-1.4),f.at(f.long,1.4),f.at(0,1.4)],-1,-.8);for(const o of [-1.35,1.35])for(let u=0;u<=f.long;u+=2.4){k.beam(n.at(f,u,-3.4,o),n.at(f,u,.25,o),.16);if(u+2.4<=f.long)k.beam(n.at(f,u,.2,o),n.at(f,u+2.4,.2,o),.1)}})
  k.using({ink:'#a9a294',kind:PAVING},()=>k.solid([Q(6,DEEP+.2),Q(40,DEEP+.2),Q(40,DEEP+5),Q(6,DEEP+5)].reverse(),-.4,.16))
  n.hedge([Q(24,DEEP+8),Q(38,DEEP+8)],.1,{h:.9,w:.8});n.hedge([Q(12,DEEP+9),Q(20,DEEP+9)],.1,{h:.9,w:.8})
  drawTown(k,town,{y:(x,z)=>ground(x,z),sea:LAKE,clear:(x,z)=>Math.hypot(x+10,z)<88||within(moat,x,z)||within(lake,x,z)||x<-30&&x>-190&&z>-245&&z<60,tree})
  const dry=(x,z)=>!within(moat,x,z)&&!within(lake,x,z)&&water.near(x,z)>3
  for(let i=0;i<34;i++){const t=roll()*.62,s=i%2?1:-1,x=-79+40*t+s*mix(6,13),z=-130+144*t+s*-3;if(dry(x,z)&&Math.hypot(x+20,z-5)>16)tree(x,z,{h:14+roll()*6,ink:['#56693a','#667a42','#4c6234'][i%3]})}
  for(const [x,z,h] of [[-24,-50,15],[43,-26,14],[48,20,8],[30,-30,9],[88,-24,12],[-27,58,13],[-36,72,14],[40,62,7],[36,52,6],[12,-46,5],[26,-46,4],[60,-46,5]])tree(x,z,{h})
  for(const [x,z,t] of [[-30,10,100],[-29,11,280],[-12,42,60],[14,-10,200],[20,8,20],[22,6,200],[30,30,300],[8,44,150],[60,14,10],[-22,-30,170],[24,44,90],[-6,46,0]])person(x,z,t,{coat:['#7d2f2a','#39506b','#6d6a3e','#8a7a66'][Math.floor(roll()*4)]})
  banner(33,28,ground(33,28),{h:11,wide:2.6,high:1.9,ink:'#b3202c',mark:'cross'});boat(40,-80,LAKE,60)
  }
}

export const castle={
  id:'nyborg',name:['Nyborg Castle','Schloss Nyborg'],place:['Denmark','Dänemark'],spot:[10.78675,55.31273],zero:4,dem:'nyborg',usual:2015,seed:43,reach:170,wide:9,lands:[LAST],shade:[90,10,300],
  soil:{uGrass:'#6f8c42',uDry:'#83904f',uSoil:'#827a5e',uRock:'#7c7c5a',uTree:'#465d2d'},sun:[238,36],air:['#86acd2','#dbe4e6'],haze:.00016,sea:{y:LAKE,ink:'#46606c'},fade:[600,1050],fields:0,farthest:600,
  stages:[[FORTRESS,['The fortress town, about 1760','Die Festungsstadt, um 1760'],['The town within its ramparts, before the bridge at the land gate gave way to a bank of earth in 1764 and before the fire of 1797. Moats, lanes, church and land gate stand where they are today. The south side, the ravelin, the harbour, all heights and the single houses are reconstructed. The castle is shown as it looks since 1923.','Die Stadt in ihren Wällen, bevor 1764 ein Damm die Brücke am Landtor ersetzte und 1797 ein Brand die halbe Stadt zerstörte. Gräben, Gassen, Kirche und Landtor liegen, wo sie heute sind. Die Südseite, der Ravelin, der Hafen, alle Höhen und die einzelnen Häuser sind rekonstruiert. Das Schloss ist so gezeigt, wie es seit 1923 aussieht.']],
    [2015,['As restored, about 2015','Wie restauriert, um 2015'],['The royal wing, the Knud’s Tower and the yellow houses before the building works that began in the 2010s.','Der Königsflügel, der Knudsturm und die gelben Häuser vor den Bauarbeiten, die in den 2010er Jahren begannen.']]],
  home:[[0,8,4],248,12,88],cover:[[1,8,6],246,11,76],mini:{view:[[4,6,2],240,28,150],foot:-2},
  sights:[
    [['Stepped gable and south tower','Treppengiebel und Südturm'],[7,10,29],205,3,40],[['West front','Westfront'],[-6,8,4],262,5,54],[['Timber privy','Fachwerkerker'],[-8,9,-6],232,2,20],[['North tower','Nordturm'],[-11,9,-27],325,3,44],
    [['Court side','Hofseite'],[6,7,-2],80,9,56],[['Knud’s Tower','Knudsturm'],[62,5,0],242,8,46],[['Castle, ramparts and moats','Schloss, Wälle und Gräben'],[0,0,0],222,40,260],
    [['Fortress town, 1760','Festungsstadt, 1760'],[230,0,0],205,38,800,FORTRESS],[['Land gate, 1760','Landtor, 1760'],[170,4,-177],62,9,75,FORTRESS],[['Market square, 1760','Marktplatz, 1760'],[190,3,0],200,22,110,FORTRESS],
    [['Queen’s Bastion, 1760','Dronningens Bastion, 1760'],[-140,2,-190],300,20,240,FORTRESS],[['Harbour, 1760','Hafen, 1760'],[345,4,330],165,14,230,FORTRESS]
  ],
  cuts:[],
  story:[
    ['Nyborg was founded in the late 12th century as a square of walls with four round corner towers, to guard the Great Belt. The house of the kings stood inside the west wall and a great tower in the middle of the east wall. Until 1413 the Danehof met here, a forerunner of parliament. Christian III made the castle a royal residence in the 1540s with a new hall.','Nyborg entstand im späten 12. Jahrhundert als Mauerviereck mit vier runden Ecktürmen, um den Großen Belt zu bewachen. Das Haus der Könige stand an der Westmauer, ein großer Turm in der Mitte der Ostmauer. Bis 1413 tagte hier der Danehof, ein Vorläufer des Parlaments. Christian III. machte die Burg in den 1540er Jahren mit einem neuen Saal zur königlichen Residenz.'],
    ['The Swedish wars of 1658 to 1660 damaged it badly. Most of the castle was pulled down over the next centuries, and the rest held grain and weapons for the garrison. After the soldiers had left in 1913, Mogens Clemmensen restored the royal wing from 1917 to 1923 and gave it back an older shape. It has been a museum since.','Die Schwedenkriege von 1658 bis 1660 trafen es schwer. In den folgenden Jahrhunderten riss man den größten Teil ab, der Rest diente der Garnison als Lager für Korn und Waffen. Nachdem die Soldaten 1913 abgezogen waren, stellte Mogens Clemmensen den Königsflügel von 1917 bis 1923 wieder her und gab ihm eine ältere Gestalt zurück. Seitdem ist er ein Museum.']
  ],
  themes:[],
  sources:[['lex.dk: Nyborg Slot','https://lex.dk/Nyborg_Slot'],['Trap Danmark: Nyborgs historie','https://trap.lex.dk/Nyborgs_historie'],['Ingeniøren: Fæstning Nyborg','https://ing.dk/artikel/faestning-nyborg'],['Trap Danmark: map of Nyborg, 1899','https://commons.wikimedia.org/wiki/File:Nyborg_1899.jpg'],['VisitNyborg: Town and fortress','https://www.visitnyborg.com/nyborg/highlights/history/town-and-fortress-walkers-guide'],['OpenStreetMap','https://www.openstreetmap.org/copyright']],
  about:['The outlines of the wing, the tower, the waters and the houses follow OpenStreetMap. Heights and windows were read by scale from photographs of the west, north, south and court sides. Expected error: about one metre in height, up to two metres along the long west front. The heights of the ramparts are estimated. The houses of the town stand on their real outlines, their heights are partly recorded and partly estimated, and their windows and colours are only a likeness. The newer buildings of the museum are not shown, nor is the inside. For 1760 the moats, the lanes, the church and the land gate follow OpenStreetMap and a town map of 1899. The King’s Bastion, the south front, the ravelin, the shore, the harbour gate, the town hall, all heights of the works and the houses are reconstructed or invented, and all waters lie on one level, though the eastern moat was about three metres lower.','Die Umrisse des Flügels, des Turms, der Gewässer und der Häuser folgen OpenStreetMap. Höhen und Fenster wurden nach Maßstab aus Fotografien der West-, Nord-, Süd- und Hofseite abgelesen. Erwarteter Fehler: etwa ein Meter in der Höhe, bis zu zwei Meter entlang der langen Westfront. Die Höhen der Wälle sind geschätzt. Die Häuser der Stadt stehen auf ihren wirklichen Umrissen, ihre Höhen sind teils verzeichnet, teils geschätzt, ihre Fenster und Farben nur sinngemäß. Die neueren Bauten des Museums und das Innere sind nicht dargestellt. Für 1760 folgen Gräben, Gassen, Kirche und Landtor OpenStreetMap und einem Stadtplan von 1899. Die Kongens Bastion, die Südfront, der Ravelin, das Ufer, das Strandtor, das Rathaus, alle Höhen der Werke und die Häuser sind rekonstruiert oder erfunden, und alle Gewässer liegen auf einer Höhe, obwohl der östliche Graben etwa drei Meter tiefer lag.'],
  land,build
}
