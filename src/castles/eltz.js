import {pave,surveyed} from './survey.js'
import {drum,side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {roofer} from './roofs.js'
import {battler} from './battlements.js'
import {arc,ASHLAR,DARK,frame,PAVING,PLAIN,PLASTER,RUBBLE,SLATE as slateKind,within} from './kit.js'

// The official 3D model has only rough blocks here, so every house is drawn by hand: outlines and heights after the surface model
// (1 m), fronts after photographs. Rings run as on a map against the clock; the paved court lies at 31.5 in the north, 33.4 in the south.
const STONE='#a0937e',DARKER='#8d806d',PALE='#b0a28a',OCHRE='#c9b384',WHITE='#efebe0',BUFF='#cdb698',RED='#9c2f30',FRAME='#8d8171',SLATE='#6c6f72',COURT=33.4
// Paved ways and yards; no measured trees inside the outlines of KEEP.
const WAYS=[[[-4.5,-74],[1.4,-72.5],[3.4,-66],[4,-60],[3.4,-52],[1.3,-42],[1.9,-35],[4.2,-29],[8,-19.5],[11.5,-13.5],[9,-17],[3,-28],[-1.4,-31],[-1.4,-48],[-1.9,-59],[-8.6,-61],[-8.8,-70]],[[8,-19.5],[12,-26],[14,-26],[18,-17.5],[24.5,-18],[28.4,-7.4],[30.4,-2],[31.6,6],[31.6,14],[29,26],[24,25.5],[26.6,14],[26,4],[22,-4],[20,-8],[17.6,-12],[12.6,-12.5]],[[17.4,-11.4],[21,-2],[21,4],[19.2,9.8],[17.4,16.6],[14.2,24.2],[10.5,31.5],[-4,41],[-16,42.6],[-19.5,36],[-15,36],[-4,36],[6,26],[10,24],[13.6,17],[16,9],[16.8,2.4],[16,-4.4],[14,-10.6]],
  [[-21.5,22.5],[-18.5,24],[-18.6,31],[-20.5,41],[-30,43],[-39,41],[-36,34],[-31,21],[-26,20.4]],[[-2,-28.6],[-2.2,-49],[-9.6,-49],[-10,-39],[-15,-37],[-15,-30],[-11,-31.5],[-5,-31.5]],[[4.6,-50.8],[10,-50.6],[12.6,-46],[13.2,-41.4],[19,-40],[21,-37],[24,-29],[26.6,-24],[24,-20],[20,-29],[17.6,-35],[11.2,-32.6],[8.5,-34],[4.8,-41]],[[11.6,8],[12,16],[14.2,16],[15.4,9],[16,2],[15,-5],[13,-11],[11.6,-9]]]
const KEEP=[[[-24,-34],[-24,26],[-18,34],[6,34],[17,18],[17,-8],[6,-34]],[[-20,-76],[-20,-28],[2,-28],[5,-76]],[[9,-38],[13,-20],[28,-18],[22,-42]],[[-19,41],[-19,50],[-3,50],[14,40],[10,31]],[[-64,26],[-64,36],[-44,38],[-44,0],[-54,0]]]

function more(k,ground,p,data){
  data.around.trees=data.around.trees.filter(([x,z])=>!KEEP.some(q=>within(q,x,z)))
  for(const w of WAYS)pave(data,w)
  const m=carpenter(k,{stone:STONE,trim:FRAME,roof:SLATE,beam:RED,dark:'#4a4138',shutter:[RED,RED],bar:'#5b4a40'}),{pane,loose,block,arch,truss,frieze}=m,R=roofer(k,m,{ink:SLATE,edge:'#5d3f38',metal:'#6d7478'}),{slates,cap,tip,up,rampart}=R,{crag}=battler(k,m,R,{stone:STONE,ground})
  const red=carpenter(k,{stone:STONE,trim:RED,roof:SLATE,beam:RED,shutter:[RED,RED],bar:'#6d3a36'}),u=(o,draw)=>k.using(o,draw)
  const item=(name,text,draw)=>u({item:{name,text}},draw),P=([x,z],y)=>[x,y,z]
  const low=f=>Math.min(...[0,.25,.5,.75,1].map(t=>ground(...f.at(f.long*t,.4))))-1.6
  /** A wall from the ground, or from y0, up to y1. */
  const wall=(f,y1,ops=[],{ink=STONE,kind=RUBBLE,y0=low(f)}={})=>u({ink,kind},()=>front(k,f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],ops))
  /** Windows in a row: places u, or [u, options]. */
  const row=(f,us,y,w=.9,h=1.5,o)=>us.flatMap(c=>Array.isArray(c)?pane(f,c[0],y,w,h,{...o,...c[1]}):pane(f,c,y,w,h,o)),shut=c=>[c,{shut:true}]
  /** The same with red frames, as in the half-timbering and the white walls. */
  const rot=(f,us,y,w=.6,h=.9,o)=>us.flatMap(c=>red.pane(f,c,y,w,h,{bars:[2,2],frame:.09,...o}))
  /** Slated faces of a roof with corners of their own heights. */
  const slopes=list=>u({ink:SLATE,kind:slateKind},()=>list.forEach(q=>up(q)))
  const stack=(x,z,turn,y0,y1,l=1.1,w=.75,ink='#c5b591')=>{const g=frame(x,z,turn);u({ink,kind:PLASTER},()=>k.box(g,l,w,y0,y1-.3));loose('#8f8673',PLAIN,()=>{k.box(g,l+.16,w+.16,y1-.55,y1-.4);k.box(g,l*.8,w*.8,y1-.3,y1-.05);k.box(g,l+.12,w+.12,y1-.08,y1+.04)})}
  /** White plaster between red timbers on one face. */
  const frame2=(f,a,b,y0,y1,us=[],{h=.85,sill=.95,w=.55}={})=>{
    const n=Math.max(2,Math.round((b-a)/.8)),e=(b-a)/n,mid=y0+Math.min(sill,(y1-y0)*.5)-.12
    loose(RED,PLAIN,()=>{for(const y of [y0,mid,y1-.18])block(f,a,b,y,y+.17,.06,-.02);for(let i=0;i<=n;i++)block(f,Math.max(a,a+i*e-.09),Math.min(b,a+i*e+.09),y0,y1,.05,-.02);for(let i=0;i<n;i++){const s=i%2?1:-1,c=a+(i+.5)*e;k.beam(spot(f,c-s*e*.4,.03,y0+.1),spot(f,c+s*e*.4,.03,mid),.11,.05);if(e>.6)k.beam(spot(f,c+s*e*.4,.03,y0+.1),spot(f,c-s*e*.4,.03,mid),.11,.05)}})
    return rot(f,us,mid+.17,w,Math.min(h,y1-mid-.4))
  }
  /** A half-timbered turret on a corner: floor, eaves, point; seen: the way the windows look. */
  const turret=(x,z,r,y0,y1,top,{n=8,turn=22.5,foot=1,seen=()=>true,vane}={})=>{
    const ring=arc(x,z,r,turn,turn+360,n),ops=ring.flatMap((p,i)=>{const f=F(ring[(i+1)%n],p),c=f.long/2,on=seen(...f.n);return on?frame2(f,0,f.long,y0,y1,f.long>1.05?[c-f.long*.23,c+f.long*.23]:[c],{w:Math.min(.55,f.long*.42)}):[]})
    u({ink:WHITE,kind:PLASTER},()=>k.solid(ring,y0,y1,{openings:ops}));if(foot)loose(RED,PLAIN,()=>{k.cone(x,z,r*.72,r+.1,y0-.38*foot,y0+.02,n*2)})
    cap(x,z,r,y1,top,{n,turn,lip:.38,knob:vane?0:1.2,foot:.16});if(vane)R.vane(x,top-.1,z,1.9)
  }
  /** A small room that hangs before a wall on corbels, with a pointed slate roof. */
  const oriel=(f,c,w,d,y0,y1,top,{ops,ink=WHITE,kind=PLASTER,corbel='#5e5a55',foot=1}={})=>{
    const q=f.part(c-w/2,c+w/2,d),a=[q.at(0),q.at(w),q.at(w,-d-.1),q.at(0,-d-.1)],sides=[q,F(q.at(w),q.at(w,-d)),F(q.at(0,-d),q.at(0))]
    u({ink,kind},()=>k.solid(a,y0,y1,{openings:sides.flatMap((s,i)=>ops(s,i))}));loose(corbel,PLAIN,()=>{const n=Math.max(2,Math.round(w/.55));for(let i=0;i<n;i++){const b=(i+.5)*w/n;block(f,c-w/2+b-.13,c-w/2+b+.13,y0-.42*foot,y0,d*.9);block(f,c-w/2+b-.13,c-w/2+b+.13,y0-.85*foot,y0-.4*foot,d*.5)}})
    slates(a,y1,[[...f.at(c,d*.35),top]],{over:.22});const [x,z]=f.at(c,d*.35);tip(x,top,z,.9);return q
  }
  const poly=(ring,y0,y1,ops,ink=STONE,kind=RUBBLE)=>u({ink,kind},()=>k.solid(ring,y0,y1,{openings:ops}))
  const sides=ring=>ring.map((p,i)=>F(p,ring[(i+1)%ring.length]))
  /** Dormers with little pointed roofs on the slope over a face. */
  const lucarne=(f,us,y,[e,t,run],w=.6)=>{for(const c of us)R.dormer(f,c,y,[e,t,run],{w,h:.65,deep:1.3,ink:RED})}

  item(['Rübenach House','Haus Rübenach'],['The house of the Silver Lion branch on the west side of the court. Its lower storeys were built in 1311 and 1312, two more in the 1440s, and it was finished in 1472. The oriel with the pointed windows is the choir of its chapel.','Das Haus der Linie vom Silbernen Löwen auf der Westseite des Hofs. Die unteren Geschosse entstanden 1311 und 1312, zwei weitere in den 1440er Jahren, 1472 war es vollendet. Der Erker mit den Spitzbogenfenstern ist der Chor seiner Kapelle.'],ruebenach)
  item(['Platt-Eltz','Platteltz'],['The keep, the oldest part of the castle: its five lower storeys go back to about 1157.','Der Bergfried, der älteste Teil der Burg: Seine fünf unteren Geschosse gehen auf die Zeit um 1157 zurück.'],platteltz)
  item(['Rodendorf Houses','Rodendorfer Häuser'],['The tall houses on the north corner, built between about 1490 and 1540 by the Buffalo Horns branch, which later took the name Eltz-Rodendorf. A vaulted porch leads in from the court.','Die hohen Häuser an der Nordecke, etwa zwischen 1490 und 1540 von der Linie mit den Büffelhörnern gebaut, die sich später Eltz-Rodendorf nannte. Vom Hof führt eine gewölbte Vorhalle hinein.'],rodendorf)
  item(['North front','Nordbau'],['The many-sided building under the keep, with a white oriel and a bell turret on its roof.','Der vielseitige Bau unter dem Bergfried, mit einem weißen Erker und einem Glockentürmchen auf dem Dach.'],north)
  item(['Kempenich Houses','Kempenicher Häuser'],['The houses of the Golden Lion branch on the east and south sides, given their half-timbered storeys from 1604 to 1661. The porch in the court stands on basalt pillars and carries the oriel room with the coat of arms.','Die Häuser der Linie vom Goldenen Löwen auf der Ost- und Südseite, von 1604 bis 1661 mit Fachwerkgeschossen ausgebaut. Die Vorhalle im Hof steht auf Basaltpfeilern und trägt das Erkerzimmer mit dem Wappen.'],kempenich)
  item(['South-west house','Südwesthaus'],['The tower-like house with ochre plaster beside the terrace, with a stair tower on its court side.','Das turmartige Haus mit ockerfarbenem Putz neben der Terrasse, mit einem Treppenturm auf der Hofseite.'],tower)
  court();u({loose:true},rocks)
  item(['Gate and outer houses','Tor und Vorburg'],['The bridge leads through the gate past the houses of the outer ward. Further down stands a gabled house with a round stair tower.','Die Brücke führt durch das Tor an den Häusern der Vorburg vorbei. Weiter unten steht ein Giebelhaus mit rundem Treppenturm.'],ward)
  u({loose:true},walls)

  function ruebenach(){
    const nw=[-15.9,-13.6],sw=[-19.9,4],se=[-8.9,7.7],ne=[-4.8,-10.6],W=F(nw,sw),S=F(sw,se),E=F(se,ne),N=F(ne,nw),b=44.3,e=47.6
    // West front with red shutters.
    wall(W,b,[...row(W,[5.2,8.9,12.6,16],42.2,.55,.75,{bars:null}),...row(W,[4,9,14.2].map(shut),37.8,1.25,1.9),...row(W,[6.6,9.4].map(shut),33.4,1.2,2),...row(W,[14.4],33.6,.8,1.4),...row(W,[4.4,6.4,8.8,11.4,13.2],29.8,.7,.95,{bars:null})])
    wall(S,b,[...row(S,[3.2],38,1.1,1.7),...row(S,[8.4],35,.8,1.3)],{y0:24});wall(N,b,[],{y0:30})
    // Court front: windows between the two oriels.
    wall(E,b,[...rot(E,[6.9,7.8],41.4,.7,1.1),...row(E,[14.6],41.6,.4,.9,{bars:null}),...row(E,[5.6,13.4],33.4,.7,1.3),...row(E,[16.4],37.4,.9,1.8),[E.at(9.4),COURT-2,'round',1.5,3.2,.5,'door'],...row(E,[1.4],36.6,.6,1.1)],{y0:29})
    for(const [f,list] of [[W,[3.4,6.2,12.4,15]],[S,[2.6,8.9]],[E,[4.6,8.1,11.2,14.2]],[N,[]]]){
      const q=f.part(0,f.long,.2);u({ink:WHITE,kind:PLASTER},()=>front(k,q,[[0,b],[f.long,b],[f.long,e],[0,e]],rot(q,list,45.3,.6,.9)));frieze(f,0,f.long,b+.2,{every:.72,drop:.42,out:.18,top:.16,ink:'#a99c86'})
      loose(WHITE,PLASTER,()=>block(f,-.2,f.long+.2,b,b+.1,.2))
    }
    // Oriel of the chapel: five sides on a stem, traceried windows.
    {const c=14.6,q=E.part(c-1.35,c+1.35),ring=[q.at(0,-.1),q.at(.25,.75),q.at(.95,1.35),q.at(1.75,1.35),q.at(2.45,.75),q.at(2.7,-.1)].reverse(),fs=ring.slice(0,-1).map((p,i)=>F(ring[i+1],p)),T='#cfc4a6'
      poly([...ring].reverse(),34.8,39.6,fs.flatMap(f=>f.long>.6?[[f.at(f.long/2),36.5,'pointed',f.long*.6,2.4,.14,'pane']]:[]),T,ASHLAR);const [x,z]=q.at(1.35,.25);loose('#8d8168',PLAIN,()=>{k.cone(x,z,.25,.7,32.6,33.7,10);k.cone(x,z,.7,1.15,33.7,34.8,10)});loose(T,PLAIN,()=>{for(const f of fs){block(f,0,f.long,36.1,36.3,.1);block(f,0,f.long,34.8,35.05,.12);block(f,0,f.long,39.4,39.65,.14);block(f,-.1,.1,34.8,39.5,.12)}})
      slates([...ring].reverse(),39.6,[[x,z,45.4]],{over:.2});tip(x,45.3,z,.5)}
    // Square oriel towards the south end.
    oriel(E,2.9,2.5,1.1,35.6,39.4,41.6,{ops:(s,i)=>i?s.long>.9?row(s,[s.long/2],37.2,.5,1.5):[]:m.lights(s,1.25,37.1,{n:3,w:.52,h:1.7,gap:.1,over:false,ink:'#a48b62',frame:['#a48b62',.12],bars:[1,3,'#6d5c43']})})
    // Red little oriel on the west side and the leaning support beside it.
    oriel(W,3,1.1,.8,33.6,35.6,37.2,{ops:(s,i)=>frame2(s,0,s.long,33.6,35.6,i?[]:[.55])})
    loose(STONE,RUBBLE,()=>{const c=1.2;k.polygon([spot(W,c-.8,3.4,19),spot(W,c+.8,3.4,19),spot(W,c+.8,.1,37),spot(W,c-.8,.1,37)]);for(const [s,t] of [[c-.8,0],[c+.8,1]]){const a=[spot(W,s,-.1,19),spot(W,s,3.4,19),spot(W,s,.1,37)];k.polygon(t?a.reverse():a)}})
    // Roof between two gables; the southern one is white with steps and a chimney.
    const g0=S.at(S.long/2,-.2),g1=N.at(N.long/2,-.2),t=57,Wq=W.part(-.1,W.long+.1,.55),Eq=E.part(-.1,E.long+.1,.55),A=P(g0,t),B=P(g1,t),L=S.long
    slopes([[spot(Wq,0,0,e-.1),spot(Wq,Wq.long,0,e-.1),A,B],[spot(Eq,0,0,e-.1),spot(Eq,Eq.long,0,e-.1),B,A],[P(ne,e),P(nw,e),B]]);loose(SLATE,PLAIN,()=>k.beam(A,B,.24,.16));for(const [x,z] of [[g0[0]+.6,g0[1]-1.4],g1])R.vane(x,t,z,1.8)
    u({ink:WHITE,kind:PLASTER},()=>{const ring=[[0,e-.3],[L,e-.3],[L/2,t]];front(k,S,ring,rot(S,[3.6],49.4,.6,.9));for(let i=1;i<6;i++){const v=e+(t-e)*i/6,h=L/2*(1-i/6);for(const s of [1,-1])if(s<0||i<5)block(S,s<0?L/2-h-.5:L/2+h-.4,s<0?L/2-h+.4:L/2+h+.5,v-1.2,v+.6,.05,-.5)}});stack(...S.at(L/2-.4,-.25),S.turn,48,59.2,1.8,1,WHITE)
    loose('#5d3f38',PLAIN,()=>{for(const f of [Wq,Eq])block(f,0,f.long,e-.28,e-.05,.02,-.5)})
    // Round white turrets on the west corners, half-timbered ones over the court.
    for(const [[x,z],y,top] of [[W.at(1,-.7),50.6,56.8],[W.at(W.long-.9,-.7),50.4,56.4]]){const r=1.65;u({ink:WHITE,kind:PLASTER},()=>k.solid(drum(x,z,r,[[W.turn,1]],24),b-.1,y,{openings:[48.6,45.2].map(v=>[side(x,z,r,W.turn,1).at(.5),v,'rect',.42,.7,.25,'dark'])}));loose('#a99c86',PLAIN,()=>k.cone(x,z,r*.5,r+.02,b-1.4,b-.08,20));cap(x,z,r,y,top,{n:20,turn:0,lip:.32,foot:.14})}
    turret(...E.at(.9,-.6),1.55,48,50.3,55.2,{seen:(a,c)=>a>-.4});u({ink:WHITE,kind:PLASTER},()=>k.cone(...E.at(.9,-.6),1.5,1.5,b,48,20))
    turret(...E.at(8.3,-.35),1.75,47.5,50,55.6,{seen:(a,c)=>a>.1});turret(...E.at(E.long-1.3,-.4),1.75,46.4,49.4,56,{seen:(a,c)=>a>-.3,vane:true})
    stack(...E.at(10.6,-.7),E.turn,45,55.6,1.5,1.1,WHITE);stack(-10.9,-10.2,W.turn,54,59.4,1.3,.9)
    // The dark slated dormer house over the west front.
    {const c=9.6,a=[W.at(c-1.5,.1),W.at(c+1.5,.1),W.at(c+1.5,-3),W.at(c-1.5,-3)];u({ink:'#4b4f55',kind:slateKind},()=>k.solid(a,47,50.2,{openings:row(W.part(c-1.5,c+1.5,.1),[1.5],48.6,.5,.8)}));slates(a,50.2,[[...W.at(c,-1.6),56.2],[...W.at(c,-4),56.2]],{over:.3});tip(...[W.at(c,-1.6)].map(([x,z])=>[x,56.1,z])[0],1)}
    lucarne(W,[4.4,14.8],50.2,[e,t,5.8]);lucarne(W,[6,12.2],53,[e,t,5.8]);lucarne(E,[4.4,12.8],50.2,[e,t,5.8]);lucarne(E,[5.6,11.8],53,[e,t,5.8])
  }

  function platteltz(){
    const nw=[-12.8,-24.8],sw=[-12.6,-12.6],se=[-2.8,-12.2],ne=[-2.9,-25],e=47.8,W=F(nw,sw),N=F(ne,nw),S=F(sw,se),E=F(se,ne),t=58.6
    wall(W,e,[...row(W,[3.4,6.6],45.4,.7,1),...row(W,[3.4,6.8],41.2,1,1.8),...row(W,[3.6,6.8],36.8,1,1.7),...row(W,[7.6],33.4,.7,1.1)]);wall(N,e,[...rot(N,[3],44.4,.8,1.5,{bars:[2,4]})],{ink:BUFF,kind:PLASTER,y0:30});wall(S,e,[],{y0:40});wall(E,e,[],{y0:40})
    u({ink:STONE,kind:RUBBLE},()=>block(N,N.long-1.5,N.long,34,e-.1,.02));loose('#4a4541',PLAIN,()=>{for(const y of [38,41.4])for(const s of [-1,1])k.beam(spot(N,8.1+s*.3,.05,y-.35),spot(N,8.1-s*.1,.05,y+.35),.1,.06)})
    // A slated gable that leans back a little, with red verges.
    const q=[P([-13.4,-25.4],e-.1),P([-13.2,-12.2],e-.1),P([-2.3,-11.8],e-.1),P([-2.3,-25.6],e-.1)],a=[-7.8,t,-23.8],b=[-7.5,t,-13.6]
    slopes([[q[0],q[1],b,a],[q[2],q[3],a,b],[q[3],q[0],a],[q[1],q[2],b]]);loose(RED,PLAIN,()=>{k.beam(q[0],a,.18,.14);k.beam(q[3],a,.18,.14)});loose(SLATE,PLAIN,()=>k.beam(a,b,.24,.16));R.vane(-7.8,t+.1,-23.8,2.6);R.vane(-7.5,t,-13.6,1.8)
    const G=(c,y,w=.55,h=.8)=>{const back=(y-e)/(t-e)*1.7-.5;const f=N.part(c-w/2-.1,c+w/2+.1,-back+.12);loose(RED,PLAIN,()=>block(f,0,w+.2,y-.1,y+h+.1,.02,-.6));loose('#2d3135',DARK,()=>k.polygon([spot(f,.1,.04,y),spot(f,w+.1,.04,y),spot(f,w+.1,.04,y+h),spot(f,.1,.04,y+h)]));loose(SLATE,PLAIN,()=>block(f,-.12,w+.32,y+h+.08,y+h+.2,.2,-.7))}
    G(3.4,50.4);G(6.3,50.4);G(4.9,53.8);{const v=e+(t-e)*.44;loose(SLATE,PLAIN,()=>block(N,2.5,7.5,v,v+.12,-.12,-.8))}
    lucarne(W,[3,6.4,9.4],50,[e,t,5.2]);lucarne(W,[4.6,8],53,[e,t,5.2]);stack(-9.4,-19.6,0,53,60.2,1.3,.9);stack(-5.8,-14.6,0,53,59,1.2,.9)
    // Half-timbered closets in the corner towards the Rübenach house.
    const c=[[-15,-15.6],[-15.2,-13.4],[-12.6,-13.2],[-12.6,-15.6]],fs=sides(c),o=[];for(const i of [0,3])for(const y of [37.4,40.7,44])o.push(...frame2(fs[i],0,fs[i].long,y,y+3.3,i&&y>40?[fs[i].long*.7]:i?[]:y<44?[1.1]:[]));poly(c,37.4,47.3,o,WHITE,PLASTER);loose(RED,PLAIN,()=>{for(const i of [0,3])for(const t of [.15,.5,.85])k.beam(spot(fs[i],fs[i].long*t,-.1,36),spot(fs[i],fs[i].long*t,-.1,37.5),.2,.2)});slopes([[P([-15.5,-16],47.2),P([-15.5,-13],47.2),P([-12.6,-13],48.8),P([-12.6,-16],48.8)]])
  }

  function rodendorf(){
    const ring=[[-4.9,-11.4],[-1.4,-11.4],[-.9,-8.9],[.9,-8.4],[10.9,-9.2],[10.6,-13.6],[9.9,-15.6],[3.7,-26.3],[2.3,-27.6],[.4,-27.3],[-3,-23.6],[-3.4,-16]],e=48.7,f=sides(ring),NE=F(ring[6],ring[7]),K=DARKER
    // North-east front: rows of windows with stone crosses.
    const o=[...row(NE,[1.9,4.8,7.2,9.4,11],46.6,.55,1.1,{bars:[1,2]}),...row(NE,[2.1,4.7,7.2,10.4],40.4,.95,1.9),...row(NE,[4.5,8.6,10.9],36.2,.95,1.7),...row(NE,[4.8,7.9,11],31.6,.85,1.8),...row(NE,[1.6,4.4,8,10.8],27.4,.35,.9,{bars:null})]
    const cw=[f[4],f[5],f[7],f[8],f[9]],own=[row(f[4],[2.4],40.6,.9,1.7),[],[],[...rot(f[8],[.55,1.35],46.6,.45,1),...row(f[8],[.9],42.6,.4,.6,{bars:null})],[]]
    cw.forEach((g,i)=>wall(g,e,own[i],{ink:K,y0:Math.min(low(g),i<2?26:20.5)}));wall(NE,e,o,{ink:K,y0:20.5});wall(f[10],e,[],{ink:K,y0:34})
    // Court side.
    const c1=f[0],c2=f[1],c3=f[2];wall(c1,e+1.6,[...row(c1,[1.3],41,1.1,1.9),...row(c1,[1.3],45.2,.6,1.1),...row(c1,[1.6],37.6,.7,1.3)],{ink:K,y0:29});wall(c2,e,[...row(c2,[1.2],43,.7,1)],{ink:K,y0:29});wall(c3,e,[...row(c3,[.9],41.4,.9,1.8)],{ink:K,y0:29})
    for(const g of [f[4],f[5],NE,f[7],f[8],f[9],c1,c2])frieze(g,0,g.long,44.6,{every:.62,drop:.45,out:.2,top:.18,ink:'#a19077'})
    // White oriel on the north-east front.
    oriel(NE,2.5,1.7,.95,29.6,34.6,39.8,{ops:(s,i)=>i?row(s,[s.long/2],32.2,.35,1.3,{bars:null}):m.lights(s,.85,31.9,{n:3,w:.32,h:1.6,gap:.12,over:false,ink:'#a48b62',frame:['#a48b62',.1]})})
    // Roofs, chimneys and turrets.
    const T=[[.4,-20.8,59.6],[3.2,-14,59]];slates(ring,e,T,{over:.35,own:[1,1,1,1,1,1,1,0,0,0,0,0]});R.vane(.4,59.6,-20.8,2.4);R.vane(3.2,59,-14,2)
    slopes([[P([-3.6,-24],e+3),P([-3.6,-11],e+3.4),[.6,54.4,-12],[-1.2,54.4,-22]]])
    turret(1.9,-26.2,1.8,48.5,51.6,58.4,{seen:(a,b)=>b<.5,vane:true});turret(...NE.at(6.2,-.75),1.45,48.7,51.4,57.6,{seen:(a,b)=>a-b>.4});turret(...NE.at(.6,-.8),1.6,48.4,51.3,57.8,{seen:(a,b)=>a>-.5,vane:true})
    stack(-1.6,-22.6,45,47,60.6,2.1,1.3);stack(6.6,-17.2,60,49,60.4,1.3,1);stack(3.6,-12.4,0,52,61,1.3,1);stack(5.6,-9.8,0,50,58.8,1.1,.9)
    turret(-2.7,-11.2,1.5,46.8,50.8,56.4,{seen:(a,b)=>b>-.3,foot:0});turret(0,-9.6,1.95,45.6,49.8,57.4,{seen:(a,b)=>b>-.4,vane:true});loose('#8a7a64',RUBBLE,()=>k.cone(0,-9.6,1.2,1.95,44.2,45.6,16))
    // Porch in the court on two arches, with a room of pale stone over it.
    {const b=[[-5,-11.2],[-5,-9.2],[-4.4,-8.5],[-1,-8.5],[-1,-11.2]],fs=sides(b),y=31.3,S=fs[2],T='#cbbd9f',q=[[S.at(.85),y,'round',1.35,2.7,2,'wall'],[S.at(2.5),y,'round',1.35,2.7,2,'wall'],...rot(S,[.75,1.55],35.6,.62,1.35),...rot(S,[2.6],35.6,.62,1.35),...rot(fs[0],[1],35.6,.5,1.3),[fs[0].at(1),y,'round',1.2,2.5,1.4,'dark']]
      poly(b,29,38.2,q,T,ASHLAR);loose('#5c564f',PLAIN,()=>{for(const c of [.85,2.5])arch(S,c,y+1.4,y+2.02,.68,.24,.1,9);for(const c of [.05,1.68,3.35])block(S,c-.14,c+.14,y,y+2,.08)});loose(T,PLAIN,()=>{for(const g of fs.slice(0,3))for(const v of [35.2,37.2,37.95])block(g,0,g.long,v,v+.16,.1)})
      slates(b,38.2,[[-3,-10.9,41.6],[-2.6,-10.9,41.6]],{over:.3});R.dormer(S,1.7,39,[38.2,41.6,2.4],{w:1,h:.9,deep:1.4,ink:RED})}
  }

  function north(){
    const ring=[[-12.6,-24.8],[-2.8,-24.6],[.3,-27.1],[-5.2,-30.8],[-11,-31],[-12.7,-26]],f=sides(ring),e=35.9,NE=f[2],N=f[3],W=f[4],y0=18
    wall(NE,e,[[NE.at(4.6),32.4,'pointed',.6,1.8,.3,'pane'],...row(NE,[5.6],28,.5,.9)],{y0});wall(N,e,[...m.lights(N,3,33.6,{n:3,w:.55,h:1.2,gap:.14,over:false,frame:[FRAME,.14],bars:[2,2,'#5b4a40']}),...row(N,[1.9],31.2,.6,1),...row(N,[1.2],27.6,.45,.8,{bars:null})],{y0});wall(W,e,[...row(W,[1.5,3.8],33.4,.8,1.2),...row(W,[2.6],30,.6,1)],{y0});wall(f[5],e,[],{y0:26})
    frieze(N,.2,N.long,33,{every:.7,drop:.5,out:.2,top:.18,ink:'#a19077'})
    oriel(NE,2.1,1.7,1,30.4,34.7,39.4,{ops:(s,i)=>[[s.at(s.long/2),32.5,'pointed',i?.4:1.1,1.9,.18,'pane']]})
    const T=[-6.8,-24.9,47.6];slates(ring,e,[T],{over:.45});for(const c of [2,4.2]){const g=N;lucarne(g,[c],38.6,[e,47.6,6],.55)}
    // Open bell turret on the point of the roof.
    const x=-6.8,z=-25.3;loose(RED,PLAIN,()=>{for(const [a,b] of arc(x,z,.42,45,405,4))k.beam([a,46.6,b],[a,49.3,b],.15,.15);k.cone(x,z,.65,.65,49.2,49.4,8)});loose('#59615c',PLAIN,()=>k.cone(x,z,.24,.1,48.1,48.6,8));cap(x,z,.62,49.4,53.6,{lip:.2,knob:1.4,foot:.12})
    // Low lean-to beside it and the small tower with the chimney on the slope.
    const t=[[-18.5,-25.2],[-18.1,-17],[-14.9,-17],[-14.9,-25.2]],g=sides(t);poly(t,18,33.4,[...row(g[0],[2.1,5.8],31.6,.7,1),...row(g[0],[4,6.6],28.6,.5,.8,{bars:null}),...row(g[3],[1.7],31.4,.7,1),...row(g[3],[1.8],27.6,.45,.8,{bars:null})]);slates(t,33.4,[[-16.6,-22.6,38.2],[-16.4,-19.8,38.2]],{over:.4});tip(-16.6,38.1,-22.6,1.2);tip(-16.4,38.1,-19.8,1.2);stack(-18,-22.8,g[0].turn,20,36.8,1.1,.8)
    const l=[[-14.9,-24.6],[-14.9,-14.6],[-12.6,-14.6],[-12.6,-24.6]];poly(l,18,32.2,row(sides(l)[3],[1.2],30.4,1.4,1.1));slopes([[P([-14.9,-25],32.2),P([-14.9,-14.4],32.2),P([-12.7,-14.4],35),P([-12.7,-25],35)]])
  }

  function kempenich(){
    // Two houses in a line, the northern one a little lower.
    const A=[.9,-8.4],B=[1.5,-1.6],C=[.2,5],D=[-1,9.9],E0=[10.9,-9.2],E1=[11.3,-5],E2=[11.1,-1.6],E3=[10.2,9.8],h1=46.6,h2=48.4,Y='#d2c094'
    const w1=F(A,B),w2=F(B,C),w3=F(C,D),e1=F(E2,E1),e0=F(E1,E0),e2=F(E3,E2)
    wall(w1,h1,[...row(w1,[2.2,5].map(shut),41.6,1,1.8),...row(w1,[1.2,4],45,.55,.8,{bars:null}),...row(w1,[1.8,5],37.2,.8,1.6),...row(w1,[4.4],33.6,.5,1.1,{bars:null})],{ink:Y,kind:PLASTER,y0:29});wall(w2,h2,[...row(w2,[1.9,5].map(shut),42,1,1.8),...row(w2,[2,5.2],46,.6,.9),...row(w2,[1.8,5],37.6,.9,1.7),...m.door(w2,3.4,31.8,1.2,2.6)],{ink:Y,kind:PLASTER,y0:29});wall(w3,h2,row(w3,[2.4],42.4,.9,1.7),{ink:Y,kind:PLASTER,y0:29})
    wall(e2,h2,[...row(e2,[2.5,6].map(shut),46.4,.55,.8),...row(e2,[1.5].map(c=>[c,{shut:true,n:2,gap:.12}]),43,.55,1.1),...row(e2,[5.6].map(shut),43,.55,1),...row(e2,[1.5].map(c=>[c,{shut:true,n:2,gap:.14}]),39.8,.65,1.4),...row(e2,[5.6].map(shut),40,.5,.9),...row(e2,[1.5].map(c=>[c,{shut:true,n:2,gap:.14}]),36.4,.75,1.7),...row(e2,[5.6].map(shut),36.4,.95,1.7),...row(e2,[1.5,5.2],33.4,.6,1,{kind:'round',bars:null})],{ink:PALE})
    wall(e1,h1,[...row(e1,[1.6],44.4,.6,.9),...row(e1,[1.8].map(shut),40.4,1.2,1.9),...row(e1,[1.8].map(shut),36.6,1.2,1.9),...row(e1,[1.8],32.6,1,1.7)],{ink:PALE});wall(e0,h1,[...row(e0,[2].map(shut),44.4,.6,.9),...row(e0,[2.2],40.4,1.1,1.9),...row(e0,[2.2],36.6,1.1,1.9)],{ink:PALE,y0:25})
    slates([A,[1.2,-5],B,E2,E1,E0],h1,[[6,-7.4,53.6],[6.2,-1.8,53.2]],{over:.35,own:[0,0,1,1,0,0]});slates([B,C,D,E3,E2],h2,[[6.2,-.6,55.2],[4.9,10.6,55.2]],{over:.4,own:[0,1,1,1,0]});R.vane(6.2,55.1,-.4,1.6);R.vane(6,53.5,-7.4,1.6)
    lucarne(e2,[2.4,8.6],50.2,[h2,55.2,4.9]);lucarne(e1,[1.8],48.6,[h1,53.4,5]);lucarne(w2,[2,5],50.4,[h2,55.2,4.8]);stack(4.2,1.4,8,52,57,1.1,.8)
    // Half-timbered dormer with its own gable, in line with the wall.
    {const c=5.6,q=e2.part(c-1.7,c+1.7,.15),L=3.4,top=55,ring=[[0,h2-.2],[L,h2-.2],[L,50.4],[L/2,top],[0,50.4]],ops=rot(q,[L/2-.45,L/2+.45],49.2,.6,1);u({ink:WHITE,kind:PLASTER},()=>front(k,q,[...ring],[...ops,...rot(q,[L/2-.4,L/2+.4],51.7,.5,.9)]))
      truss(q,h2-.2,[[0,50.4],[L/2,top],[L,50.4]],[h2-.2,51.2,53],{step:.85,w:.15,rails:[.35]});slopes([[spot(q,-.3,.25,50),spot(q,L/2,.25,top+.2),spot(q,L/2,-4.4,top+.2),spot(q,-.3,-2.4,50.6)],[spot(q,L+.3,.25,50),spot(q,L/2,.25,top+.2),spot(q,L/2,-4.4,top+.2),spot(q,L+.3,-2.4,50.6)]]);tip(...spot(q,L/2,.1,top),1.4)
      u({ink:WHITE,kind:PLASTER},()=>{for(const [a,b] of [[q.at(0,-2.4),q.at(0)],[q.at(L),q.at(L,-2.4)]])front(k,F(a,b),[[0,h2],[2.4,h2],[2.4,50.4],[0,50.4]])})}
    // Slender tower against the wall, its top room half-timbered.
    {const f=e2,s=f.part(7.6,10.6,1.9),b=[s.at(0),s.at(3),s.at(3,-2),s.at(0,-2)],fs=[s,F(s.at(3),s.at(3,-2)),F(s.at(0,-2),s.at(0))],o=fs.flatMap(g=>frame2(g,0,g.long,37.4,39.9,[g.long/2]));poly(b,24,37.4,[...row(s,[1.5],33,.4,1,{bars:null}),...row(s,[1.5],28.6,.4,1,{bars:null})],PALE);poly(b,37.4,39.9,o,WHITE,PLASTER);m.buttress(s,1.5,1.6,24,29,{out:.8,cap:1.2,low:1.4});slates(b,39.9,[[...s.at(1.5,-.95),43.6],[...s.at(1.5,-1.9),43.6]],{over:.35});tip(...spot(s,1.5,-.95,43.5),.9)}
    // The tall house across, its gable to the east in half-timbering.
    const g0=[10.1,16.1],g1=[11.2,9.9],G=F(g0,g1),L=G.long,e=49.6,top=58,S=F([-5.2,15.7],g0),tb=44,gm=L/2
    wall(G,tb,[...row(G,[1.6,4.4].map(shut),42.2,.7,1),...row(G,[1.5,3.2,4.9].map(shut),39.2,.6,1.2),...row(G,[1.6,4.4].map(c=>[c,{shut:true,n:2,gap:.12}]),35.6,.62,1.7),...row(G,[1.8,4.2],32.6,.5,1,{bars:null}),...row(G,[2.2,4.6],28.6,.45,.9,{bars:null})],{ink:PALE})
    wall(F(g1,E3),e,[],{ink:PALE});wall(F([5.4,16.1],g0),tb,row(F([5.4,16.1],g0),[2.6],41.6,.7,1),{ink:PALE,y0:34})
    const lev=[tb,47,e,52.4,54.8],o=[];for(const [y,us] of [[45,[1.5,2.3,4,4.8]],[48,[1.5,2.3,4,4.8]],[50.5,[2.3,3.1,3.9]],[53.2,[2.75,3.5]]])o.push(...rot(G,us,y,.6,1));o.push(...rot(G,[gm],55.6,.5,.8));u({ink:WHITE,kind:PLASTER},()=>front(k,G,[[0,tb],[L,tb],[L,e],[gm,top],[0,e]],o));truss(G,tb,[[0,e],[gm,top],[L,e]],lev,{step:.78,w:.17,o:.07,rails:[.36]})
    const Sq=F([.6,16],g0),so=rot(Sq,[1.4,2.2,4.6,5.4,8,8.8],45,.6,1).concat(rot(Sq,[1.4,2.2,4.6,5.4,8],48,.6,1));u({ink:WHITE,kind:PLASTER},()=>front(k,Sq,[[0,tb],[Sq.long,tb],[Sq.long,e],[0,e]],so));truss(Sq,tb,[[0,e],[Sq.long,e]],[tb,47,e-.25],{step:.8,w:.17,o:.07,rails:[.36]});wall(F([-5.2,15.7],[.6,16]),e,[],{ink:WHITE,kind:PLASTER,y0:40})
    const X=F([-5.2,11],[-5.2,15.7]),nn=F([.1,9.6],[-5.2,11]);wall(X,e,rot(X,[1.6,3],45.4,.6,1),{ink:WHITE,kind:PLASTER,y0:30});wall(nn,e,[...rot(nn,[1.2],47,.7,1),...rot(nn,[1.2],43,.7,1)],{ink:WHITE,kind:PLASTER,y0:30});wall(F(g1,[.1,9.6]),e,[],{ink:WHITE,kind:PLASTER,y0:44})
    truss(nn,43.6,[[0,e],[nn.long,e]],[43.6,46.6,e-.25],{step:.9,w:.16,rails:[.36]})
    const r0=spot(G,gm,.35,top+.15),r1=[-2.4,57.2,12.8];slopes([[spot(G,-.45,.35,e-.4),r0,r1,[-5.7,e-.2,16.1]],[spot(G,L+.45,.35,e-.4),r0,r1,[-5.7,e-.2,10.6]],[[-5.7,e-.2,16.1],[-5.7,e-.2,10.6],r1]]);loose(RED,PLAIN,()=>{for(const c of [-.45,L+.45])k.beam(spot(G,c,.3,e-.45),spot(G,gm,.3,top+.08),.2,.12)});R.vane(...r0,2);tip(...r1,1.3)
    lucarne(S,[5.4,9.4],51.6,[e,57.4,3.4]);lucarne(S,[7.4],54,[e,57.4,3.4]);stack(3.4,16.4,0,40,53.6,1.1,.8)
    // White stair tower in the corner of the court, half-timbered above, under a curved hood.
    {const x=-3.9,z=11.6,r=2.15,a=arc(x,z,r,22.5,382.5,8),fs=a.map((p,i)=>F(a[(i+1)%8],p)),o=[],h=[];for(const f of fs)if(f.n[1]<.4){o.push(...rot(f,[f.long/2],38,.6,1.1),...(f.n[0]<.3?rot(f,[f.long/2],43,.6,1.1):[]));h.push(...frame2(f,0,f.long,46.4,50.2,[f.long*.28,f.long*.72],{h:1.2,sill:1.5}))}poly(a,30,46.4,o,WHITE,PLASTER);poly(a,46.4,50.2,h,WHITE,PLASTER);m.cupola(x,z,[[2.5,50.1],[2.2,51.6],[1.5,53],[.6,54.2],[.05,56.2]],{ink:SLATE});tip(x,56,z,1.2)}
    // Porch with two arches and a coat of arms.
    {const b=[[-2.6,6.2],[-3.3,9.6],[.2,10],[.6,6.6]],fs=sides(b),y=33.2,w=fs[0],o=[[w.at(.95),y,'round',1.35,2.8,1.6,'wall'],[w.at(2.5),y,'round',1.35,2.8,1.6,'wall'],...m.lights(w,1.75,37.4,{n:3,w:.62,h:1.4,gap:.12,over:false,ink:RED,frame:['#5c564f',.14],bars:[2,3,'#6d3a36']}),...rot(fs[3],[1.6],37.4,.7,1.3),[fs[3].at(1.6),y,'round',1.3,2.7,1.3,'dark']]
      poly(b,30,40,o,WHITE,PLASTER);loose('#5c564f',PLAIN,()=>{for(const c of [.95,2.5])arch(w,c,y+1.4,y+2.12,.68,.26,.12,10);for(const c of [.16,1.72,3.3])block(w,c-.16,c+.16,y,y+2.1,.12);block(w,0,w.long,36.7,36.88,.14);block(w,1.4,2.1,36.9,37.3,.1)});slates(b,40,[[-.4,7,43.6],[-.5,9.4,43.6]],{over:.3})}
    // Lower houses towards the south.
    const H=[[-6.7,15.2],[-5.6,21.9],[2.4,24.6],[4.2,16.2]],hs=sides(H),he=43.5;hs.slice(0,3).forEach((f,i)=>wall(f,he,[[...row(f,[1.4,3.4,5.2],41.2,.8,1.3),...row(f,[1.4,2.4,4.4,5.3],37.6,.7,1.3)],[...row(f,[2.2,5.9],41,1.1,1.3),...row(f,[2.4].map(c=>[c,{n:3,gap:.12}]),37.8,.62,1.5)],[...row(f,[1.8,4],41.2,.7,1.2)]][i],{ink:i<2?'#b09a7c':PALE,y0:i<2?32:36}));slates(H,he,[[-1.2,16.4,50.4],[-1.5,19.8,50.4]],{over:.45});tip(-1.5,50.3,19.8,1.3);lucarne(hs[1],[2.6,5.6],45,[he,50.4,3.4]);lucarne(hs[0],[2,4.6],45,[he,50.4,4.4])
    const J=[[2.6,17],[2.6,22],[6.2,25],[8.8,23.6],[10.6,16]],js=sides(J),je=37.5,jo=[[],row(js[1],[2.4],34.4,.6,1),[...row(js[2],[1.5],35,.8,1.4),...row(js[2],[1.5],30.6,.6,1)],[...row(js[3],[1.8,4.4,6.6],35.6,.85,1.3),...row(js[3],[1.4],32.4,.8,1.4,{n:2,gap:.14,kind:'round',bars:null}),...row(js[3],[4.8],32,.7,1.2,{kind:'round',bars:null}),...row(js[3],[1.6,5.4],28.6,.7,1),...row(js[3],[3.4],25.4,.8,1.1)]]
    js.slice(1,4).forEach((f,i)=>wall(f,je,jo[i+1],{ink:PALE}));slates(J,je,[[4.8,19.6,42.2],[7.4,20.4,42]],{over:.4,own:[0,0,1,1,1]});tip(7.4,41.9,20.4,1)
    {const f=js[3].part(.4,3.6,.1),r=[[0,36.4],[3.2,36.4],[3.2,38.2],[1.6,40.6],[0,38.2]];u({ink:PALE,kind:RUBBLE},()=>front(k,f,r,m.lights(f,1.6,37.6,{n:3,w:.42,h:1.1,gap:.1,over:false,frame:[FRAME,.12],bars:[1,2,'#5b4a40']})));slopes([[spot(f,-.3,.3,37.9),spot(f,1.6,.3,40.9),spot(f,1.6,-3.4,40.9),spot(f,-.3,-1.4,38)],[spot(f,3.5,.3,37.9),spot(f,1.6,.3,40.9),spot(f,1.6,-3.4,40.9),spot(f,3.5,-1.4,38)]])}
  }

  function tower(){
    const ring=[[-20.1,13.8],[-21.3,21.9],[-10.9,24.1],[-9.9,15.4]],[W,S,E,N]=sides(ring),e=47.8,o={ink:OCHRE,kind:PLASTER}
    wall(W,e,[...row(W,[2.3,5.8].map(shut),44.4,.6,.9),...[2.3,5.8].flatMap(c=>[[W.at(c),41,'rect',1.2,2.2,.12,'wall'],[W.at(c),37,'rect',1.2,1.9,.12,'wall']]),...row(W,[2.3,5.8],32.6,.55,.9,{bars:null})],o)
    loose(RED,PLAIN,()=>{for(const c of [2.3,5.8])for(const [y,h] of [[41,2.2],[37,1.9]]){block(W,c-.6,c-.02,y,y+h,.05);block(W,c+.02,c+.6,y,y+h,.05)}})
    wall(S,e,[...rot(S,[5.4],45.6,.7,.8),...rot(S,[9.2],36,.6,1)],o);loose('#b9a06b',PLASTER,()=>{for(const [c,y] of [[5.3,42],[5.9,39]]){block(S,c-.55,c+.55,y-.2,y,.4);block(S,c-.55,c+.55,y+1.3,y+1.6,.45);for(const s of [-1,1])block(S,c+s*.5-.08,c+s*.5+.08,y,y+1.3,.35)}});loose('#4a4138',DARK,()=>{for(const [c,y] of [[5.3,42],[5.9,39]])block(S,c-.42,c+.42,y,y+1.3,.03)})
    wall(E,e,[...row(E,[2.6],44,.8,1.2),...row(E,[2.6,6],40,.9,1.5),...m.lights(E,3.4,35.6,{n:4,w:.8,h:1.5,gap:.14,over:false,frame:[FRAME,.14],bars:[2,3,'#5b4a40']})],o);wall(N,e,[...row(N,[4,7.4],44,.8,1.2),...row(N,[4,7.4],40,.9,1.5),...row(N,[6.8],36,.5,1,{n:2,kind:'round',bars:null}),[N.at(2.6),COURT,'round',1.5,3,.5,'dark']],o)
    slates(ring,e,[[-17.7,17.8,57.2],[-13.8,18.9,57.2]],{over:.5});tip(-17.7,57.1,17.8,1.6);tip(-13.8,57.1,18.9,1.6);lucarne(S,[3,7],49.4,[e,57.2,3.8]);lucarne(W,[4],49.6,[e,57.2,3.4]);lucarne(E,[4.4],49.6,[e,57.2,3.2]);lucarne(N,[5],49.6,[e,57.2,3.8])
    stack(-17.8,15,N.turn,46,57.4,1,.8,WHITE);stack(-14.2,15.6,N.turn,46,57.4,1,.8,WHITE)
    turret(-20.6,21.3,1.1,47.4,49.8,54.6,{seen:(a,b)=>a<.5});turret(-10.8,15.2,.9,47.6,49.8,54,{seen:(a,b)=>b<.4})
    // Eight-sided stair tower on the court side.
    const x=-8.7,z=17.2,r=1.95,a=arc(x,z,r,22.5,382.5,8),fs=a.map((p,i)=>F(a[(i+1)%8],p)),q=[];for(const f of fs)if(f.n[0]>-.2)q.push(...(Math.abs(f.n[1])<.5?[43.6,39.6,35.4]:[41.4,37]).flatMap(y=>row(f,[f.long/2],y,.5,.95,{bars:null})));poly(a,31,47,q,OCHRE,PLASTER);turret(x,z,2.1,47,49.8,54.6,{seen:(a,b)=>a>-.8})
  }

  function court(){
    const paved=(ring,y,y0=y-4)=>u({ink:'#8f8574',kind:PAVING},()=>k.solid(ring,y0,y))
    paved([[1.4,-1],[1.2,-8.4],[-5.2,-8.6],[-5.2,-10.8],[-6.6,0]].reverse(),31.45);paved([[-8.8,7.6],[-9.6,15.6],[-4.6,15.6],[-1,9.6],[.4,5],[1,1.6],[-7.2,1.6]],COURT)
    for(let i=0;i<9;i++)u({ink:'#9a9080',kind:PLAIN},()=>k.solid([[-6.2,.1+i*.17],[-6.6,1.7],[-1.4,1.7],[-1.2,.1+i*.17]],31.2,31.45+(i+1)*.21))
    // Terrace between the two western houses, with a breastwork over the slope.
    paved([[-19.8,4.4],[-20.3,14],[-9.6,15.2],[-8.8,7.6]],COURT);const T=F([-19.9,4.3],[-20.4,13.8]);wall(T,34.5,[[T.at(7.4),27.4,'round',1.1,2,.4,'door'],...row(T,[2.2,4.4],30.6,.35,.8,{bars:null})]);loose('#8f8574',PLAIN,()=>block(T,0,T.long,34.4,34.6,.12,-.55));wall(F([-19.4,13.8],[-19,4.6]),34.5,[],{y0:33})
    // Garden terrace in the south with its pavilion.
    const g=[[-17.3,23],[-17.8,30.3],[-9,32.8],[.6,33],[5.3,30.8],[4,25],[2,24.2],[-5.6,21.6],[-10.8,23.8]],s=sides(g);paved(g,34.3,33);s.slice(0,5).forEach(f=>{wall(f,35.2,[],{y0:30});loose('#8f8574',PLAIN,()=>block(f,-.1,f.long+.1,35.1,35.32,.12,-.5));wall(F(f.at(f.long,-.45),f.at(0,-.45)),35.2,[],{y0:34})});u({ink:'#62753f',kind:PLAIN},()=>k.lid([[-14.6,25.2],[-15,29.4],[-9.6,31],[-8.2,25.6]],34.36))
    const p=[[-7.3,27.2],[-7.3,30.8],[-3.7,30.8],[-3.7,27.2]];loose('#6b4c3a',PLAIN,()=>{for(const [x,z] of p)k.beam([x,34.2,z],[x,36.8,z],.2,.2);for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];k.beam([a[0],35.2,a[1]],[b[0],35.2,b[1]],.1,.1)}});slates(p,36.8,[[-5.8,29,39.6],[-5.2,29,39.6]],{over:.5})
  }

  /** Bare rock at the foot of the walls: [ring below, ring above, height below, height above]. */
  function rocks(){
    for(const q of [[[[-20.6,23.5],[-20.6,33],[-10,37],[.5,36.4],[8.6,32.6],[5,25],[-8,24]],[[-17.1,24],[-17.6,30.1],[-9,32.5],[.5,32.7],[5,30.6],[3.4,25.6],[-8,25]],17,31.4],[[[-2,-31.4],[4.4,-30.6],[7.4,-25.4],[3,-23],[-3,-26]],[[-1,-29.4],[3,-28.8],[5.2,-25],[3,-24],[-2,-26]],15,23.4],[[[-18.8,-33],[-19.6,-25],[-13,-25],[-3.6,-29],[-4.4,-33]],[[-14.6,-30.6],[-15.4,-26],[-12.6,-26],[-6,-29.6],[-7,-31.6]],13,27.2],[[[-26,4],[-26.4,14.6],[-20,14.6],[-19.6,4]],[[-20.6,5],[-21,13.6],[-19.6,13.6],[-19.2,5]],15,29],[[[-23.4,-10],[-25,3.6],[-19,3.6],[-15.6,-10]],[[-17.4,-8.6],[-20.4,3],[-18,3],[-15.6,-8.6]],9,24]])crag(...q,['#857a69','#948875','#766c5d'])
  }
  function ward(){
    // First house beside the gate, its gable to the north.
    const a=[-9.4,-60.1],b=[-12.9,-49.6],c=[-2.3,-49.4],d=[-2,-59.2],W=F(a,b),S=F(b,c),E=F(c,d),N=F(d,a),e=27.4,L=N.long,top=33.8
    wall(W,e,[...row(W,[2.6,6,9],25,.65,1),...row(W,[2.2,4.6,8],21.6,.5,.9,{bars:null}),...row(W,[5],18,.7,1.1)]);wall(E,e,[...rot(E,[1.8,5,8.2],24.6,.75,1.1),...rot(E,[2.4,6],21.4,.6,1),...m.door(E,8.4,17.6,1.1,2.2)]);const no=[...rot(N,[1.3,3.4,5.2],24.8,.6,.9),...rot(N,[3.4],22,.65,1),...rot(N,[3.3],28,.7,1),...row(N,[3.6],30.6,.34,.8,{n:2,gap:.1,kind:'pointed',bars:null})]
    u({ink:STONE,kind:RUBBLE},()=>{front(k,N,[[0,low(N)],[L,low(N)],[L,e],[L/2,top+.6],[0,e]],no)});loose('#8f8574',PLAIN,()=>{for(const s of [0,L])k.beam(spot(N,s,-.2,e),spot(N,L/2,-.2,top+.65),.55,.2)});wall(S,e,[],{});const q=F(S.at(0),S.at(S.long));u({ink:WHITE,kind:PLASTER},()=>front(k,q,[[0,e],[q.long,e],[q.long/2,top]],rot(q,[q.long/2-.8,q.long/2+.8],28.6,.7,1)));truss(q,e,[[0,e],[q.long/2,top],[q.long,e]],[e,30],{step:1.1,w:.17,rails:[.45]})
    const r0=spot(N,L/2,-.4,top),r1=spot(q,q.long/2,.3,top);slopes([[spot(W,0,.4,e-.2),spot(W,W.long,.4,e-.2),r1,r0],[spot(E,0,.4,e-.2),spot(E,E.long,.4,e-.2),r0,r1]]);loose(SLATE,PLAIN,()=>k.beam(r0,r1,.24,.16));lucarne(W,[3.4,7.4],29,[e,top,4.4]);lucarne(E,[3,6.8],29,[e,top,4.2]);stack(...E.at(5.2,-.3),E.turn,20,33.6,1.2,.9);turret(...W.at(.2,-.2),1.15,24.6,27.4,33.2,{seen:(x,z)=>x<.6&&z<.8});tip(...r1,1.4)
    // Low link and the steep-roofed tower house on the slope.
    const l=[[-13.2,-49.6],[-14.4,-45.6],[-10.2,-45.8],[-9.6,-49.6]],ls=sides(l);poly(l,13,27,row(ls[0],[2.2].map(x=>[x,{n:2,gap:.12}]),25,.6,1));slates(l,27,[[-11.8,-48.6,28.8],[-12.2,-46.4,28.8]],{over:.3})
    const t=[[-15.9,-45.8],[-16.3,-38.6],[-10,-38.4],[-9.9,-46.2]],ts=sides(t);poly(t,12,28.4,[...rot(ts[0],[1.6,5.4],25.8,.6,1.2),...row(ts[0],[4.6],22,.5,.9),...rot(ts[3],[4.4],25.6,.6,1.3),...rot(ts[2],[2.2,5.4],25.8,.6,1),...row(ts[1],[3],25.6,.7,1.1)]);for(const f of [ts[0],ts[3]])frieze(f,0,f.long,24.4,{every:.66,drop:.45,out:.18,top:.16,ink:'#a19077'});for(const x of [.6,6.4])m.buttress(ts[0],x,1,12,19,{out:.9,cap:1.6,low:1.2});slates(t,28.4,[[-13,-43.6,36.4],[-13.2,-41,36.4]],{over:.45});tip(-13,36.3,-43.6,1.5);tip(-13.2,36.3,-41,1.5);stack(...ts[0].at(3.4,.2),ts[0].turn,23,33.6,1.2,.9);R.dormer(ts[3],3,31,[28.4,36.4,2.6],{w:.6,h:.6,ink:RED})
    // The gate with its saddle roof between the parapets, and the round bastion.
    {const f=F([1.5,-74.4],[-5.2,-74.6]),s=f.long,x=3.7,y=16.3;for(const [g,o] of [[f,0],[F(f.at(s,-2.4),f.at(0,-2.4)),1]]){const c=o?s-x:x;u({ink:STONE,kind:RUBBLE},()=>front(k,g,[[0,8],[s,8],[s,21.2],[0,21.2]],[[g.at(c),y,'round',2.7,3.5,1.1,'open']]));loose('#5c564f',PLAIN,()=>arch(g,c,y+1.6,y+2.15,1.36,.34,.06,12))}
      wall(F(f.at(s),f.at(s,-2.4)),21.2,[],{y0:8});wall(F(f.at(0,-2.4),f.at(0)),21.2,[],{y0:8});u({ink:STONE,kind:RUBBLE},()=>k.solid([f.at(s,-.5),f.at(s,-1.9),f.at(0,-1.9),f.at(0,-.5)].reverse(),20.2,21.2));const g=(v,o,h)=>spot(f,v,o,h);slopes([[g(-.4,.45,21),g(s+.4,.45,21),g(s-.3,-1.2,23.6),g(.3,-1.2,23.6)],[g(-.4,-2.85,21),g(s+.4,-2.85,21),g(s-.3,-1.2,23.6),g(.3,-1.2,23.6)],[g(-.4,.45,21),g(-.4,-2.85,21),g(.3,-1.2,23.6)],[g(s+.4,.45,21),g(s+.4,-2.85,21),g(s-.3,-1.2,23.6)]]);tip(...g(.3,-1.2,23.5),.9);tip(...g(s-.3,-1.2,23.5),.9)}
    const wallAt=(p,o)=>u({loose:true},()=>rampart(p,ground,{thick:.7,ink:STONE,...o}))
    wallAt([[-5.2,-73.2,18.8],[-7,-74.2,18.8],[-9,-73.2,18.8],[-9.6,-70.6,18.8],[-9,-67,18.8],[-9,-60,18.8]]);wallAt([[4,-50.8,19.6],[4.4,-58,18.8],[4.7,-63,18.3],[3.6,-68,17.8],[1.5,-72.4,17.4]])
    // Bridge to the gate with its parapets, one arch under it.
    u({ink:'#9d9382',kind:PAVING},()=>k.lid([[-5,-74],[-.8,-74],[-.8,-90],[-1.6,-106],[-3.8,-124],[-10,-124],[-6.4,-106],[-5,-90]].reverse(),16.15));wallAt([[-4.9,-74.5,17.2],[-5,-90,17.3],[-6.4,-106,17.2],[-10,-124,17]]);wallAt([[-3.6,-124,17],[-1.5,-106,17.2],[-.7,-90,17.3],[-.7,-74.5,17.2]])
    for(const [f,c] of [[F([-5.3,-90],[-5.25,-74.5]),11],[F([-.65,-74.5],[-.65,-90]),4.6]])loose('#2f2b28',DARK,()=>{k.polygon([[c-1.6,5],[c+1.6,5],...Array.from({length:9},(_,i)=>[c+Math.cos(i/8*Math.PI)*1.6,11.6+Math.sin(i/8*Math.PI)*1.6])].map(([v,y])=>spot(f,v,.1,y)))})
    // Way up to the castle between its walls.
    wallAt([[-1.7,-28.6,25.2],[-1.9,-38,24.8],[-1.6,-48.8,24.6]]);wallAt([[8,-19.6,20.6],[4.8,-29,21],[2.4,-35,21.4],[1.8,-42,20.8],[3.9,-50.6,19.8]].reverse())
    // The gabled house below: a tall northern part, a gabled wing and a round stair tower.
    const h=[[11.5,-32.2],[14.1,-26.3],[19.9,-29],[17.4,-34.8]],hs=sides(h);poly(h,8,25.6,[...row(hs[3],[2,4.6],22.6,.6,1,{n:2,gap:.1}),...rot(hs[0],[1.8,4.6],22.4,.7,1.1),...row(hs[2],[1.8,4.4],22.4,.7,1.1),...m.door(hs[3],3.4,15,1.2,2.2)],DARKER);slates(h,25.6,[[14.9,-31.4,33],[16.2,-28.6,33]],{over:.45});tip(14.9,32.9,-31.4,1.5);tip(16.2,32.9,-28.6,1.5);lucarne(hs[3],[1.8,4.6],27.2,[25.6,33,2.8]);lucarne(hs[0],[2,4.4],27.2,[25.6,33,2.6]);stack(18.6,-32.2,65,20,30.6,1,.8);stack(12.9,-29.4,65,20,30.8,1,.8)
    const j=[[14.3,-26.2],[18.2,-17.6],[23.2,-19.8],[19.5,-28.6]],js=sides(j),G=js[1],l2=G.long,ge=23.6,gt=29.2;poly(j,8,ge,[...rot(js[0],[2.4,7],20.6,.7,1.1),...m.door(js[0],5,18.4,1,2),...row(js[2],[2,5,8],20.6,.7,1.1)],DARKER);u({ink:PALE,kind:RUBBLE},()=>front(k,G.part(0,l2,.03),[[0,12],[l2,12],[l2,ge],[l2/2,gt+.5],[0,ge]],[...rot(G,[l2/2],21,.9,1.1),...rot(G,[1.6,3.8],23.6,.5,.8),...rot(G,[l2/2],26,.45,.7)]))
    loose(RED,PLAIN,()=>k.polygon([[-1.1,17.6],[1.1,17.6],...Array.from({length:8},(_,i)=>[Math.cos(i/7*Math.PI)*1.1,18.9+Math.sin(i/7*Math.PI)*1])].map(([v,y])=>spot(G,l2/2+v,.09,y))));loose('#2f2b28',DARK,()=>k.polygon([[-.4,17.6],[.4,17.6],[.4,19.5],[-.4,19.5]].map(([v,y])=>spot(G,l2/2+v,.12,y))));loose(FRAME,PLAIN,()=>arch(G,l2/2,18.9,18.9,1.12,.26,.12,10))
    {const p=spot(G,l2/2,-.4,gt),q=spot(js[3],js[3].long/2,.1,gt);slopes([[spot(js[0],0,.4,ge-.2),spot(js[0],js[0].long,.4,ge-.2),p,q],[spot(js[2],0,.4,ge-.2),spot(js[2],js[2].long,.4,ge-.2),q,p]]);lucarne(js[0],[3,6.4],25,[ge,gt,2.6]);lucarne(js[2],[2.4,6.4],25,[ge,gt,2.6]);tip(...p,1.2)}
    {const x=14.6,z=-24.6,r=1.6;u({ink:STONE,kind:RUBBLE},()=>k.solid(arc(x,z,r,0,360,20),15,24.2,{openings:row(side(x,z,r,290,1),[.5],21.6,.45,.9,{bars:null})}));cap(x,z,r,24.2,30.2,{n:20,turn:0,lip:.4,foot:.2})}
    // Lower terrace with its small round tower.
    wallAt([[4.2,-51.2,15.9],[4.4,-42,15.9]]);wallAt([[4.2,-51.4,16],[10.6,-51.2,16],[13,-46.6,16],[13.6,-41.8,16.3],[19.2,-40.6,16.3],[21.6,-37.4,16.3],[24.6,-29,16.4],[27.4,-23,15.8]].reverse(),{sunk:2.4});const x=27.6,z=-23,r=1.35;u({ink:STONE,kind:RUBBLE},()=>k.solid(arc(x,z,r,0,360,16),4,15.8));cap(x,z,r,15.8,18.4,{n:16,turn:0,lip:.25,foot:.12,knob:.7})
    wallAt([[25,-20,16.6],[23.4,-19.9,18.4]]);loose('#d8cdb4',PLAIN,()=>{for(const [a,b] of [[6.6,-41.4],[9.6,-39.4],[21.8,-31],[23.4,-27],[-6,-44.6],[-5.4,-40]]){const y=ground(a,b);k.cone(a,b,.05,.05,y,y+2.5,5);k.cone(a,b,1.5,.05,y+2.1,y+2.8,8)}})
  }

  function walls(){
    const w=(p,o)=>rampart(p,ground,{thick:.9,ink:STONE,sunk:2,...o})
    // Broken wall round the foot of the eastern houses, the walls of the two ways and the terrace below.
    w([[12.4,17.2,26.2],[14.4,16.6,26.1],[15.6,9,26.1],[16.4,2.4,27.3],[15.6,-4.4,27.2],[14.6,-7,27.4],[13.6,-10.6,27.4],[11.6,-13.8,28.4]],{thick:1.1,merlon:[1.3,.7,.7],ink:DARKER});w([[11.6,-13.8,29],[8.4,-19.4,26],[4,-27.6,24.6]],{thick:1.6,ink:PALE,merlon:[1.5,1.3,1.5]})
    w([[14.6,24.2,22.4],[17.8,16.6,22.4],[19.6,9.8,22],[21.4,3.8,21.4],[21.4,-1.8,21],[20.2,-7,20.2],[17.4,-11.4,19.4]]);w([[15.6,17.6,25.7],[16.6,17.9,25.7],[16.4,18.9,25.7],[15.4,18.6,25.7],[15.6,17.6,25.7]])
    w([[29.6,27,15.2],[32.4,14,15],[32.4,4,15.6],[30.6,-2,17.3],[28.6,-7.4,18.2],[27,-12.6,19.1],[25,-18,19]]);w([[20,25.6,18.2],[25.4,26.2,15.4],[29.6,27.2,15.2]])
    w([[21.4,19.4,20.4],[23.4,16.6,20.4],[22.4,13.6,20]])
    // Roofed sheds on the southern wall.
    for(const [r,h0,h1] of [[[[-16.6,43.2],[-16.6,48.8],[-4.8,48.2],[-4.8,42.6]],24.2,23.4],[[[-4.8,42.6],[-4.8,48.2],[8.2,41.4],[12.2,38],[9.6,33.2]],24.8,23.8]]){const f=sides(r);f.forEach((s,i)=>{if(i<f.length-1)wall(s,h1-.1,[],{})});const n=r.length;loose('#8d9091',PLAIN,()=>{const y=i=>i===0||i===n-1?h0:h1;up(r.map((p,i)=>P(p,y(i)+.12)));k.lid(r,h1-.02,[],true)});loose('#6b4c3a',PLAIN,()=>{const [p,q]=[r[0],r[n-1]],c=Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/3);for(let i=0;i<=c;i++){const x=p[0]+(q[0]-p[0])*i/c,z=p[1]+(q[1]-p[1])*i/c;k.beam([x,ground(x,z)-.2,z],[x,h0,z],.22,.22)}for(let i=0;i<n;i++){const a=r[i],b=r[(i+1)%n],y=j=>j===0||j===n-1?h0:h1;k.beam(P(a,y(i)),P(b,y((i+1)%n)),.14,.26)}})}
    w([[-41.4,41.8,20.2],[-34,46.8,19.8],[-26,48.8,20],[-16.6,49,20.2]]);w([[-31.6,20,25],[-37,34,22],[-41.4,41.6,20.4]]);w([[-21,21.4,25.6],[-26,19.6,25.4],[-31.4,20,25]].reverse())
    w([[-44,46,16.8],[-36,51.6,16.2],[-24,54.6,16],[-14,57.6,15.6]])
    // Outer line in the west: a round tower, a wall with a walk and a lower round tower.
    const slit=(x,z,r,list)=>list.map(([t,y])=>[side(x,z,r,t,.8).at(.4),y,'slit',.24,1.1,.5,'dark'])
    for(const [x,z,r,y0,y1,l] of [[-60,30.2,3.05,-5,18,[[250,4],[250,12],[180,8],[330,9],[330,14]]],[-49.4,3.4,2.9,-4,11.2,[[280,3],[280,7.4],[0,5]]]]){u({ink:STONE,kind:RUBBLE},()=>k.solid(drum(x,z,r,l.map(([t])=>[t,.8]).filter(([t],i,a)=>a.findIndex(q=>q[0]===t)===i),24),y0,y1-1.6,{openings:slit(x,z,r,l),top:['#6f6a58',PLAIN]}));u({ink:STONE,kind:RUBBLE},()=>{k.band(arc(x,z,r,0,360,24),0,2*Math.PI*r*.999,-.75,0,y1-1.7,y1)})}
    u({ink:STONE,kind:RUBBLE},()=>{const f=F([-51.2,6],[-58.4,27.6]);front(k,f,[[0,-5],[f.long,-6],[f.long,9],[0,9]],[3,7,11,15,19].filter(c=>c<f.long-1).map(c=>[f.at(c),4.4,'slit',.26,1.2,.6,'dark']));const g=F(f.at(f.long,-1.9),f.at(0,-1.9));front(k,g,[[0,1],[g.long,1],[g.long,8],[0,8]]);k.polygon([spot(f,0,-1.9,8),spot(f,f.long,-1.9,8),spot(f,f.long,-.6,8),spot(f,0,-.6,8)].reverse());const h=F(f.at(f.long,-.6),f.at(0,-.6));front(k,h,[[0,8],[h.long,8],[h.long,9],[0,9]]);up([spot(f,0,-.6,9),spot(f,f.long,-.6,9),spot(f,f.long,0,9),spot(f,0,0,9)])})
    w([[-57.2,31.4,9],[-48,33.4,9],[-42,35.4,10.6]].reverse(),{thick:1.6});w([[-46.6,4.4,9.2],[-41,6.2,11.4],[-36.6,8.6,12.4]],{thick:1})
  }
}

export const castle=surveyed({
  id:'eltz',name:['Eltz Castle','Burg Eltz'],place:['Germany','Deutschland'],spot:[7.3366,50.20506],zero:120,survey:170,reach:170,office:'rp',
  look:{wall:[STONE,RUBBLE],trim:FRAME,openings:(k,ground,data)=>{data.forEach(b=>{b.skip=true});return []}},
  more,woods:[300,.75],home:[[-5,34,-18],330,13,112],mini:{view:[[-5,36,-20],322,16,150],foot:14},
  about:['Every house is drawn by hand after photographs of all sides, because the official 3D survey has only rough blocks here. Outlines and heights follow the surface model and the aerial picture of the state survey. Windows and doors in hidden corners of the court, the far sides of some outer houses, small ornaments and the shape of the bare rock are estimated. The woods are set by rule. The inside is not shown.','Jedes Haus ist von Hand nach Fotografien aller Seiten gezeichnet, weil die amtliche 3D-Vermessung hier nur grobe Blöcke enthält. Umrisse und Höhen folgen dem Oberflächenmodell und dem Luftbild der Landesvermessung. Fenster und Türen in verdeckten Ecken des Hofs, abgewandte Seiten einiger Häuser der Vorburg, kleine Zierformen und die Gestalt des nackten Felsens sind geschätzt. Der Wald ist nach Regel gesetzt. Das Innere ist nicht dargestellt.'],
  stages:[[2025,['Today','Heute'],['The castle on its rock in the Elzbach valley as it has grown from about 1157 to 1661, with the outer ward and the ruined outer walls.','Die Burg auf ihrem Felsen im Elzbachtal, wie sie von etwa 1157 bis 1661 gewachsen ist, mit der Vorburg und den Ruinen der äußeren Mauern.']]],
  sights:[[['From the bridge','Von der Brücke'],[-3,36,-20],8,17,100],[['Courtyard','Innenhof'],[-3.4,40.5,-10],172,-21,16],[['Half-timbered gable','Fachwerkgiebel'],[6,42,6],112,8,62],[['White storey and red shutters','Weißes Geschoss und rote Läden'],[-9,40,-6],300,4,72],[['South-west house','Südwesthaus'],[-9,38,14],214,6,75],[['Gate and outer houses','Tor und Vorburg'],[-5,25,-50],20,14,58],[['Rock and garden','Fels und Garten'],[-3,36,14],165,30,90],[['Outer towers','Äußere Türme'],[-50,8,20],300,14,75]],
  story:[['Rudolf of Eltz is named in a charter of Emperor Frederick Barbarossa in 1157. In 1268 the family split into three branches, which shared the castle and built their houses round one court: the Golden Lion, the Silver Lion and the Buffalo Horns. A deed of 1323 set the rules for living together. From 1331 to 1336 Eltz and neighbouring knights fought Archbishop Baldwin of Trier. He built the siege castle Trutzeltz on the hill to the north; Eltz had to give in, but was not destroyed.','Rudolf von Eltz wird 1157 in einer Urkunde Kaiser Friedrich Barbarossas genannt. 1268 teilte sich die Familie in drei Linien, die sich die Burg teilten und ihre Häuser um einen Hof bauten: vom Goldenen Löwen, vom Silbernen Löwen und mit den Büffelhörnern. Ein Burgfrieden von 1323 regelte das Zusammenleben. Von 1331 bis 1336 lagen Eltz und benachbarte Ritter in Fehde mit Erzbischof Balduin von Trier. Er baute auf dem Berg im Norden die Belagerungsburg Trutzeltz; Eltz musste nachgeben, wurde aber nicht zerstört.'],
    ['In the war of 1688 and 1689, when the French destroyed most castles on the Rhine, Hans Anton of Eltz-Üttingen, an officer in the French army, had Eltz taken off the list. Since 1815 it has belonged to one branch alone, and Count Karl restored it carefully from about 1845 to 1888. A fire in 1920 destroyed roofs and half-timbering of several houses; the repairs lasted into the 1930s. The castle was pictured on the 500 mark note from 1961 to 1995 and still belongs to the family.','Im Krieg von 1688 und 1689, als die Franzosen die meisten Burgen am Rhein zerstörten, ließ Hans Anton von Eltz-Üttingen, Offizier im französischen Heer, Eltz von der Liste streichen. Seit 1815 gehört sie einer Linie allein, und Graf Karl stellte sie von etwa 1845 bis 1888 behutsam wieder her. 1920 zerstörte ein Brand Dächer und Fachwerk mehrerer Häuser; die Reparaturen dauerten bis in die 1930er Jahre. Von 1961 bis 1995 war die Burg auf dem 500-Mark-Schein zu sehen, und sie gehört noch immer der Familie.']],
  sources:[['Eltz Castle: history','https://burg-eltz.de/en/history'],['Burgenwelt: Burg Eltz','https://www.burgenwelt.org/deutschland/eltz/burgenwelt-eltz-deutschland.pdf'],['KuLaDig: Burg Eltz','https://www.kuladig.de/Objektansicht/O-54170-20120918-6']]
})
