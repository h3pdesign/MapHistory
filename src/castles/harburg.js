import {pave,surveyed} from './survey.js'
import {side} from './facade.js'
import {carpenter,F,front,spot} from './timber.js'
import {arc,ASHLAR,frame,GLASS,IRON,LEAVES,PLAIN,PLASTER,RUBBLE,TILES,within,WOOD} from './kit.js'

// Measured: the ground plan and most roofs. The walls, gables, towers and the great curtain wall, which the survey does not have, are drawn by hand after photographs and the height model.
const WALL='#cbbda3',GREY='#aea38f',WARM='#cdbb98',STONE='#b5aa95',ROCK='#c0b7a2',TRIM='#968b79',PALE='#e2dccd',NEW='#a7634c',MID='#93584a',OLD='#75594f',WORN='#93705d',RED='#80392f',OCHRE='#dfb163',BEAM='#5d4334',MAROON='#7b3a36',PLANK='#6d6256',GRASS='#5c7340'
const plain={windows:null,dormers:false,chimneys:false,finial:0,eaves:0},bare={...plain,bands:()=>[]},gone={skip:true}
// The curtain wall from left to right as seen from outside: [x, z, land before it up to here, land behind it].
const SOUTH=[[-54.3,.6],[-53.3,5.7,-3,.4],[-51.2,19.3,-2.8,.5],[-47.6,27.2,-2.8,.6],[-42,33.1,-2.6,.7],[-34,37.4,-3.1,.9],[-25,40.8,-4.2,1.2],[-17,44.2,-5.2,1.3],[-10.2,46.3,-6,1.2],[-.7,46.9,-6,1]],EAST=[[11.9,46],[21.5,45.4,-6.3,.3],[28.3,42.2,-6.2,.2],[35.2,38.5,-6,-.3],[38.8,25.6,-5,-.6]],NORTH=[[42.4,-44.9],[23.3,-41.6,-1.4,1],[-7,-34,-2.6,1.6],[-28,-26.1,-1.6,1.6],[-31.6,-24.7,-3.5,1.6]]
// The lower wall in front of it.
const OUTER=[[-62.6,-14.9],[-60.6,-9.6,-9],[-59.3,.5,-9.2],[-58.2,13.5,-7.6],[-56.2,24.3,-7]],LOW=[[-44,36.6],[-30,43.2,-6.2],[-17.4,48.2,-8.2]],LAST=[[-8.4,50.6],[4,51.7,-9.7],[19,52.2,-9.4]]
const strips=(path,inside)=>path.slice(1).flatMap((b,i)=>{const f=F(path[i],b);return [[[f.at(-.4,-2.6),f.at(f.long+.4,-2.6),f.at(f.long+.8,3.2),f.at(-.8,3.2)],(x,z,natural)=>Math.min(b[2],natural)],...inside?[[[f.at(-.4,-7),f.at(f.long+.4,-7),f.at(f.long+.4,-2.6),f.at(-.4,-2.6)],(x,z,natural)=>Math.max(b[3],natural)]]:[]]})
const COURT=[[-52,2],[-46,25],[-34,35],[-10,44],[20,43],[35,35],[37,26],[25,20],[26,4],[34,-4],[22,-4],[8,-7],[-21,-1],[-33,-5]],LAWN=[[2,1],[9,-1.5],[17,1],[18,9],[12,14],[2,12],[-1,7]],GARDEN=[[-27,-14],[-24,-25.5],[0,-34.3],[5.5,-34],[6,-9],[-20.5,-2]]
const steps=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1))
// Outlines of curved gables: [part of the half width, part of the height] from the foot to the point.
const CURVE=[[1,0],[1,.07],[.95,.17],[.84,.27],[.7,.35],[.66,.39],[.63,.5],[.55,.6],[.47,.66],[.44,.76],[.33,.87],[.18,.94],[0,1]],SCROLL=[[1,0],[1,.05],[.87,.09],[.85,.19],[.77,.28],[.64,.34],[.62,.45],[.54,.54],[.4,.6],[.38,.71],[.28,.81],[.13,.86],[.12,1]]
const outlineOf=(c,r,y0,y1,shape)=>[...shape.map(([a,b])=>[c-a*r,y0+(y1-y0)*b]),...shape.slice(0,shape.at(-1)[0]?undefined:-1).reverse().map(([a,b])=>[c+a*r,y0+(y1-y0)*b])]

function more(k,ground,p,data){
  const m=carpenter(k,{stone:STONE,trim:TRIM,roof:NEW,beam:BEAM,dark:'#3a332d',bar:'#57514a'}),{block,loose,pane,arch,quoins,truss,sheds}=m
  const wall=(f,ring,list,ink=WALL,kind=PLASTER,o)=>k.using({ink,kind},()=>front(k,f,ring,list,o)),flat=(f,y0,y1,list=[],ink,kind,o)=>wall(f,[[0,y0],[f.long,y0],[f.long,y1],[0,y1]],list,ink,kind,o)
  const item=(name,text,draw)=>k.using({item:{name,text}},draw),cone=([x,z],r,s,y,t,n=10)=>k.cone(x,z,r,s,y,t,n)
  /** A piece of roof, turned upwards whatever the order of its points. */
  const tile=(pts,ink=NEW,kind=TILES)=>{const [a,b,c]=pts,up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);k.using({ink,kind},()=>k.polygon(up>0?pts:pts.slice().reverse()))}
  /** The roof of a tower: rings of the plan, each [part of its size, height]. */
  const mid=r=>[0,1].map(i=>r.reduce((s,q)=>s+q[i],0)/r.length),scaled=(r,s)=>{const c=mid(r);return r.map(q=>q.map((v,i)=>c[i]+(v-c[i])*s))}
  const hood=(r,list,ink=NEW,h=2)=>{for(let i=1;i<list.length;i++){const a=scaled(r,list[i-1][0]),b=scaled(r,list[i][0]);a.forEach((q,j)=>{const n=(j+1)%a.length;tile([[q[0],list[i-1][1],q[1]],[a[n][0],list[i-1][1],a[n][1]],[b[n][0],list[i][1],b[n][1]],[b[j][0],list[i][1],b[j][1]]],ink)})}
    loose('#5b5247',PLAIN,()=>{const a=scaled(r,list[0][0]),b=scaled(r,.97);a.forEach((q,j)=>{const n=(j+1)%a.length,y=list[0][1]-.03,l=[q,a[n],b[n],b[j]].map(([x,z])=>[x,y,z]);k.polygon(l);k.polygon(l.slice().reverse())})});const c=mid(r);spike(c,list.at(-1)[1],h)}
  /** Rod with a green ball. */
  const spike=([x,z],y,h=2)=>loose('#5f7f70',IRON,()=>{k.cone(x,z,.13,.05,y-.35,y+h*.6,7);k.cone(x,z,.06,.24,y+h*.55,y+h*.68,9);k.cone(x,z,.24,.05,y+h*.68,y+h*.84,9);k.cone(x,z,.04,.02,y+h*.8,y+h,6)})
  /** A shutter: red boards with an ochre cross. */
  const leaf=(f,c,y,w,h,ink=RED)=>{loose(ink,PLAIN,()=>block(f,c-w/2,c+w/2,y,y+h,.08));loose(OCHRE,PLAIN,()=>{const q=w/2-.05;for(const s of [-1,1])k.beam(spot(f,c-q*s,.09,y+.05),spot(f,c+q*s,.09,y+h-.05),.12,.05)})}
  /** Windows with shutters. shut: -1 left, 1 right, 2 both, 0 none; n: lights beside each other. */
  const win=(f,y,us,w=1,h=1.4,{shut=2,n=1,bars=[2,2],ink=TRIM,rim=.14,wide,kind,back}={})=>us.flatMap(u=>{const s=wide||Math.min(.8,w*.55+.12),e=w/2+rim+s/2+.04;for(const d of [-1,1])if(shut===2||shut===d)leaf(f,u+d*e,y-.04,s,h+.08);return pane(f,u,y,n>1?(w-(n-1)*.14)/n:w,h,{n,gap:.14,bars,ink,frame:rim,kind,back,deep:.28})})
  const small=(f,y,us,w=.5,h=.6)=>us.flatMap(u=>pane(f,u,y,w,h,{bars:null,frame:.1,back:'dark',deep:.4})),slit=(f,y,us,h=.9)=>us.flatMap(u=>m.slit(f,u,y,h,.16))
  const door=(f,u,y,w,h,{kind='round',back='door',ink=TRIM,deep=.45}={})=>{loose(ink,PLAIN,()=>kind==='rect'?(block(f,u-w/2-.2,u-w/2,y,y+h+.2,.07),block(f,u+w/2,u+w/2+.2,y,y+h+.2,.07),block(f,u-w/2,u+w/2,y+h,y+h+.2,.07)):arch(f,u,y,y+h-w/2,w/2,.24,.07,10));return [[f.at(u),y,kind,w,h,deep,back]]}
  const coped=(f,pts,ink=TRIM)=>{loose(ink,PLAIN,()=>pts.slice(1).forEach((q,i)=>k.beam(spot(f,pts[i][0],-.14,pts[i][1]+.03),spot(f,q[0],-.14,q[1]+.03),.55,.14)))}
  const rear=(f,pts,ink=WALL)=>k.using({ink,kind:PLASTER},()=>k.plate(f.frame(0,-.55),pts,[],.26)),pipe=(f,u,y0,y1)=>loose('#4d453d',IRON,()=>block(f,u-.07,u+.07,y0,y1,.18,.03))
  const gutter=(f,a,b,y,out=.34,ink='#6d6257')=>loose(ink,PLAIN,()=>{block(f,a,b,y-.28,y-.08,out*.5);block(f,a,b,y-.08,y+.05,out)}),course=(f,a,b,y,ink=TRIM)=>loose(ink,PLAIN,()=>{block(f,a,b,y-.12,y+.1,.16);block(f,a,b,y+.1,y+.2,.24)})
  const chimney=(x,z,y,h,turn=0,ink='#a99c89')=>{const q=frame(x,z,turn);loose(ink,PLASTER,()=>{k.box(q,.75,.6,y-1.6,y+h);k.box(q,.95,.8,y+h-.12,y+h+.08)})}
  const drum=(c,r,y0,y1,list=()=>[],n=16,ink=WALL,kind=PLASTER)=>{const w=2*r*Math.tan(Math.PI/n)+.01;for(let i=0;i<n;i++){const f=side(...c,r,i*360/n,w);flat(f,y0,y1,list(i*360/n,f),ink,kind)}}
  const poly=(c,r,n,t=0)=>arc(...c,r,t,t+360,n).slice(0,n)

  princes();church();bakery();bailiff();granary();hall();towers();curtain();gates();yard()

  function princes(){
    item(['Prince’s Building','Fürstenbau'],['The old Palas, enlarged for the counts in the 16th century. Two curved gables stand beside the square stair tower. Red shutters with a yellow cross are found all over the castle.','Der alte Palas, im 16. Jahrhundert für die Grafen erweitert. Zwei geschweifte Giebel stehen neben dem viereckigen Treppenturm. Rote Läden mit gelbem Kreuz trägt die ganze Burg.'],()=>{
      const A=[33.3,22.3,23.6],B=[40.7,22.3,3.8],C=[33.6,22.2,.9]
      tile([[38.9,15.1,25.8],[46.6,15.1,4.5],B,A]);tile([[46.6,15.1,4.5],[48.5,15.1,-.2],B]);tile([[29.7,16.2,22.3],[36.4,16.2,4],B,A]);tile([[48.5,15.1,-.4],[35.5,15.4,-4.2],C,B]);tile([[31.4,16.6,6.2],[40.2,16.6,9.9],B,C])
      const D=[26.6,21.7,17.2],E=[35.6,21.7,20.6];tile([[27.9,16.2,13.4],[36,16.2,16.4],E,D]);tile([[25.2,16.2,20.9],[33.5,16.2,24],E,D])
      // Court side: north gable, stair tower, south gable.
      const n=F([35.1,-4.4],[30.9,5.8]),L=n.long,c=5.45,g=outlineOf(c,5.6,16.1,22.6,CURVE)
      flat(n,-1.5,12.3,[...win(n,10.2,[2.3,5.1,9.2],1.55,1.5,{n:2,bars:[2,3],wide:.72}),...win(n,6.9,[5.3,8.4],.85,1.45,{shut:-1,wide:.85}),...win(n,3.3,[7.3],1.7,1.4,{n:2,bars:[2,4],wide:.78}),...small(n,.7,[8.2],.5,.7)],WARM)
      flat(n,12.3,16.1,win(n,13.5,[2.3,5.1,9.2],1.55,1.5,{n:2,bars:[2,3],wide:.72}),GREY);const gn=win(n,17.1,[4.3,6.7],.85,1.2,{wide:.42,bars:[2,3]});wall(n,g,gn,GREY);rear(n,g,GREY);coped(n,g);course(n,-.1,L,12.3);course(n,-.4,L,16.1);spike([...n.at(c,-.2)],22.6,2.6)
      const s=F([28.1,13.6],[25.4,20.7]),M=s.long,h=outlineOf(M/2,M/2+.1,15.7,21.9,CURVE)
      flat(s,-1.5,12.3,[...win(s,10.2,[2,5.35],1.6,1.45,{n:2,bars:[1,2],wide:.75}),...win(s,6.9,[2.2,5.2],1.25,1.4,{bars:[2,3],wide:.66}),...win(s,3.2,[4.75],1.05,1.45,{wide:.58}),...door(s,2.3,-.35,.85,1.75)],WARM)
      flat(s,12.3,15.7,win(s,13.4,[2,5.35],1.6,1.4,{n:2,bars:[1,2],wide:.75}),GREY);wall(s,h,win(s,16.8,[M/2],1.6,1.4,{n:2,bars:[2,2],wide:.75}),GREY);rear(s,h,GREY);coped(s,h);course(s,0,M+.1,12.3);course(s,0,M+.1,15.7);quoins(s,M,-1.5,9,{ink:'#a89c86'});spike([...s.at(M/2,-.2)],21.9,2.6)
      const R=[[35.4,7.3],[28.1,5],[25.3,12.5],[32.4,15.5]],t=F(R[1],R[2]);flat(t,-1.5,17.9,[...win(t,14.6,[3.75],.65,1.5,{shut:1,wide:.8}),...[4.9,8.4,11.4].flatMap(y=>win(t,y,[2.2],.65,1.5,{shut:-1,wide:.8})),...[3.8,7.7,11.1].flatMap(y=>win(t,y,[5.15],.65,1.5,{shut:1,wide:.8})),...door(t,3.6,-.3,1.2,2.2)],'#b9ac95');quoins(t,0,-1.5,11,{ink:'#a89c86'});quoins(t,t.long,-1.5,11,{ink:'#a89c86'});pipe(t,t.long-.12,0,17.6)
      loose(TRIM,PLAIN,()=>{for(const d of [-1,1]){k.beam(spot(t,3.6+d*.85,.07,1.9),spot(t,3.6+d*.35,.07,2.4),.16,.1);k.beam(spot(t,3.6+d*.35,.07,2.4),spot(t,3.6,.07,3),.14,.1)}});loose('#4d453d',IRON,()=>{for(const u of [2.3,4.9])block(t,u-.12,u+.12,1.5,1.95,.35,.1)})
      flat(F(R[0],R[1]),-1.5,17.9,win(F(R[0],R[1]),11.2,[5.6],.65,1.4,{shut:0}),'#b9ac95');flat(F(R[2],R[3]),-1.5,17.9,[],'#b9ac95');flat(F(R[3],R[0]),15.5,17.9,[],GREY);hood(R,[[1.12,17.75],[.93,18.6],[.7,19.9],[.46,21.6],[.24,23.4],[.05,24.8]],NEW,2.4)
      // South end with the gable of the long range towards the valley.
      const e=F([25.4,20.7],[38.8,25.6]),N=e.long,q=outlineOf(N-4.95,5,15.2,22.8,CURVE);flat(e,-7,15.2,[...win(e,13.4,[2.4,9.6,12.2],.9,1.4,{wide:.5}),...win(e,10.2,[2.4,6.2,9.6,12.2],.9,1.4,{wide:.5}),...win(e,6.9,[2.4,9.6],.9,1.4,{wide:.5}),...win(e,3.3,[4],.9,1.3,{wide:.5})],WARM);wall(e,q,[...win(e,16.8,[N-6.4,N-3.6],.75,1.2,{wide:.42}),...small(e,20,[N-4.95],.45,.7)],GREY);rear(e,q,GREY);coped(e,q);course(e,0,N,15.2);course(e,0,N,12.3);spike([...e.at(N-4.95,-.2)],22.8,2)
      // Valley side, with a stair turret at its left end and the great corner tower.
      const v=F([40.3,20.9],[46.4,4.5]),V=v.long,us=[1.9,5.2,8.5,11.8,15.4];flat(v,-13,15.2,[...win(v,13.1,us,1.35,1.4,{n:2,bars:[1,2],wide:.68}),...win(v,9.8,us,1.35,1.4,{n:2,bars:[1,2],wide:.68}),...win(v,6.6,[1.9,5.2,11.8,15.4],1.3,1.3,{n:2,bars:[1,2],wide:.6}),...win(v,2.9,us,1.15,1.4,{shut:0,bars:[2,3]})],WALL);gutter(v,0,V,15.2);loose(TRIM,PLAIN,()=>block(v,0,V,12.15,12.3,.06))
      const T=[[38.8,25.6],[42.1,24.8],[43.1,22.2],[40.3,20.9]],a=F([39.2,23.9],[42.1,24.9]),b=F([42.1,24.9],[43.1,22.2]),d=F([43.1,22.2],[40.3,21]);flat(a,-14,16.8,win(a,14.6,[1.5],.7,1.3,{wide:.4}));flat(b,-14,16.8,[14.6,11.4,8.2].flatMap(y=>win(b,y,[1.45],.95,1.4,{wide:.6,bars:[2,2]})));flat(d,-14,16.8,[14.6,11.4].flatMap(y=>win(d,y,[1.5],.6,1.2,{wide:.38})));T[0]=[39.2,23.9];hood(T,[[1.16,16.75],[1.02,17.4],[.95,18.1],[.72,18.9],[.35,19.5],[.14,20.3],[.05,21]],NEW,1.4)
      const w=F([48.3,-.2],[35.1,-4.4]),W=w.long;flat(w,-4,15.3,[...win(w,13.4,[4,8,11.8],1,1.4,{wide:.6}),...win(w,10.2,[4,8,11.8],1,1.4,{wide:.6}),...win(w,6.9,[5,8.5],.9,1.3,{wide:.5}),...small(w,3.4,[6,9],.6,.9)],GREY);gutter(w,0,W,15.3)
      const Q=[[46.4,4.5],[54.6,7.3],[55.7,1.8],[54.4,-1.4],[49.4,-3.1],[48.3,-.2]];Q.forEach((z,i)=>{const f=F(z,Q[(i+1)%6]),l=f.long;if(i===5)return;flat(f,-16,16,i===0?[13.6,10.4,7.2,4].flatMap(y=>win(f,y,[6.1],.95,1.45,{wide:.6})):i===1?[13.6,10.4,7.2,4].flatMap(y=>win(f,y,[l/2],1.5,1.45,{n:2,bars:[1,2],wide:.68})):i===2?[13.6,10.4].flatMap(y=>win(f,y,[l/2],.95,1.45,{wide:.6})):i===3?[13.6,10.4].flatMap(y=>win(f,y,[l/2],.95,1.45,{wide:.6})):[],WALL);gutter(f,-.1,l+.1,16,.3)})
      hood([Q[0],Q[1],Q[2],Q[3],Q[4],[47.2,-.9]],[[1.12,15.95],[1.0,16.7],[.97,17.7],[.88,18.9],[.7,20],[.43,20.8],[.2,21.4],[.05,22.6]],NEW,1.8)
      chimney(34.9,5.4,20.4,2.1,20);chimney(31.6,16.2,20.4,2,20);chimney(37.4,14.6,22.1,1.2,20);chimney(45.6,3.9,18.9,2.1,20)
    })
  }
  function church(){
    item(['Church of Saint Michael','Schlosskirche St. Michael'],['Romanesque at its core, burial place of the counts of Oettingen. The curved gable looks over the garden.','Im Kern romanisch, Grablege der Grafen von Oettingen. Der geschweifte Giebel blickt über den Garten.'],()=>{
      const f=F([8.6,-27.6],[8.65,-18.05]),L=f.long,g=outlineOf(L/2,L/2+.1,8.6,17.7,SCROLL),ring=[[0,-.5],[L,-.5],...g.slice().reverse()]
      const c=L/2;loose(TRIM,PLAIN,()=>arch(f,c+.2,11.6,11.6,.72,.2,.08,16,0,360));wall(f,ring,[...win(f,4.7,[3.1,5,7.2],.85,1.5,{ink:PALE,wide:.62,bars:[2,3]}),[f.at(c+.2),10.88,'ring',1.44,1.44,.35,'pane'],...small(f,14.5,[c],.5,1),...door(f,7.9,1.4,1.1,2.1,{kind:'rect'})],'#bdb19b');rear(f,g,GREY);coped(f,g);pipe(f,L,1.5,8.4)
      const e=F([46.5,-16.1],[46.45,-24.2]),q=e.long,G=[[0,9],[q/2,15.6],[q,9]];wall(e,[[0,-2],[q,-2],[q,9],[q/2,15.6],[0,9]],[...win(e,4.2,[2.4,5.7],1.05,3.6,{shut:0,bars:[3,6]}),[e.at(q/2),10,'ring',1.3,1.3,.35,'pane']]);coped(e,G);loose(TRIM,PLAIN,()=>arch(e,q/2,10.65,10.65,.65,.18,.08,14,0,360));chimney(20.4,-17.6,11,1.8);chimney(38,-19.2,14.6,1.6)
      // Bay of timber beside the choir.
      const t=F([40.5,-13],[40.5,-16]);k.using({ink:WALL,kind:PLASTER},()=>k.box(frame(37.6,-14.3,90),3,5.6,4.4,9));wall(t,[[0,4.4],[3,4.4],[3,8.9],[1.5,11.4],[0,8.9]],win(t,6.6,[1.5],1.3,1.3,{n:2,shut:0}));truss(t,7.9,[[0,8.9],[1.5,11.4],[3,8.9]],[7.9],{step:.8,ink:BEAM,w:.14});tile([[40.7,8.7,-12.8],[34,8.7,-12.8],[34,11.5,-14.5],[40.7,11.5,-14.5]],OLD);tile([[40.7,8.7,-16.2],[34,8.7,-16.2],[34,11.5,-14.5],[40.7,11.5,-14.5]],OLD)
    })
  }
  function bakery(){
    item(['Bakery','Pfisterbau'],['The castle’s bakery, today with the shop where the tours begin. The bell tower beside it belongs to the church.','Die Bäckerei der Burg, heute mit dem Laden, bei dem die Führungen beginnen. Der Glockenturm daneben gehört zur Kirche.'],()=>{
      const f=F([8.55,-8],[18.7,-6.75]);flat(f,-1,7.8,[...win(f,4.7,[3,7.9],1.15,1.25,{ink:PALE,wide:.62,bars:[2,3]}),...win(f,1.7,[2.8],.95,1.15,{ink:PALE,wide:.55,bars:[2,3]}),...win(f,1.7,[9.3],.9,1.15,{ink:PALE,wide:.55,shut:-1,bars:[2,3]}),...door(f,6.9,.6,1.25,2.3)]);gutter(f,-.1,f.long,7.8);m.flowers(f,2.2,3.4,1.45);m.flowers(f,8.9,9.8,1.45);loose(TRIM,PLAIN,()=>block(f,0,f.long,4.35,4.45,.05))
      tile([[8.3,7.75,-7.7],[22.7,7.75,-6],[22.4,15.2,-12.1],[8.5,15.2,-12.5]]);tile([[8.5,15.2,-12.5],[22.4,15.2,-12.1],[22.6,8.2,-17.6],[8.5,7.8,-18.1]])
      const w=F([8.65,-18.05],[8.55,-8]),W=w.long,g=outlineOf(5.4,W-5.4,8.2,16,SCROLL);wall(w,[[0,-.5],[W,-.5],...g.slice().reverse(),[0,8.2]],[...win(w,4.7,[1.7],.9,1.4,{ink:PALE,wide:.55}),...win(w,1.9,[1.7],.8,1.2,{ink:PALE,wide:.5}),...win(w,4.7,[9.2],.7,1.4,{ink:PALE,shut:1,wide:.5}),...small(w,10,[2.9],.5,.9)],'#b7ac97');rear(w,g,GREY);coped(w,g)
      const e=F([22.55,-6.2],[22.45,-17.4]),h=[...outlineOf(5.7,5.6,8.2,16,SCROLL).filter(q=>q[0]<5),[5,8.2]];wall(e,h,[],GREY);rear(e,h,GREY);coped(e,h.slice(0,-1))
      const T=[[6.1,-14.1],[6.1,-9.8],[10.4,-9.8],[10.4,-14.1]];T.forEach((a,i)=>{const s=F(a,T[(i+1)%4]),l=s.long;if(i===2)return;k.using({ink:WALL,kind:PLASTER},()=>{const o=.28,q=(u,d,y)=>spot(s,u,d,y);k.quad(q(-o,o,-.5),q(l+o,o,-.5),q(l+.05,.05,7.9),q(-.05,.05,7.9))});flat(s,7.9,12,i===0?small(s,9.9,[2.1],.5,.8):[],WALL);course(s,-.1,l+.1,7.9);gutter(s,-.2,l+.2,12,.3)})
      const a=F([5.95,-14.2],[5.95,-9.7]);for(const [y,z] of [[4.8,1.35],[1.9,1.2]]){leaf(a,1.15,y,.66,z);leaf(a,3.35,y,.66,z);loose(PALE,PLAIN,()=>block(a,1.6,2.9,y-.1,y+z+.1,.03,-.2));loose('#3b444a',GLASS,()=>{block(a,1.72,2.22,y,y+z,.05,-.2);block(a,2.3,2.8,y,y+z,.05,-.2)})}
      hood(T,[[1.16,11.95],[1,12.7],[.62,14.9],[.3,16.9],[.05,18.4]],NEW,2.2)
      const c=[20.5,-4.95],r=2.15;drum(c,r,-1,9.7,(b,s)=>b===210?door(s,s.long/2,.7,.8,2,{ink:'#a89c86'}):b===180?[...small(s,1.7,[s.long/2]),...small(s,3.7,[s.long/2]),...small(s,6.6,[s.long/2],.6,.7)]:[],12);const P=poly(c,r*1.08,8,22.5)
      for(let i=0;i<8;i++){const s=side(...c,r,i*45,1.79);if(i!==5&&i!==4&&i!==6&&i!==3)flat(s,9.7,13.3);else flat(s,9.7,13.3,[[s.at(.9),11.5,'round',.62,1.2,.5,'dark'],...small(s,10.5,[.9],.16,.55)]);loose(TRIM,PLAIN,()=>arch(s,.9,11.5,12.39,.31,.12,.05,8))}loose(TRIM,PLAIN,()=>{k.solid(poly(c,r*1.12,16),9.6,9.76);k.solid(poly(c,r*1.17,8,22.5),13.15,13.4)});hood(P,[[1.22,13.35],[1,13.95],[.66,15.1],[.34,16.6],[.06,18]],NEW,2.2)
      // Arcade to the prince's building.
      const l=F([22.4,-4],[34.9,-3.4]),A=[1.75,6.1,10.6],list=A.map((u,i)=>[l.at(u),.4,'round',2.7,i?5:4.9,1.5,'wall']);loose(TRIM,PLAIN,()=>A.forEach(u=>{for(const d of [-1,1])block(l,u+d*1.65-.3,u+d*1.65+.3,3.9,4.05,.08)}));flat(l,-1,8.6,[...list,...win(l,6.8,[3.6,8.2],.75,1,{shut:0,ink:'#6d5f50',bars:[2,2]}),...small(l,6.8,[11.7],.5,.9)],'#c2b496');gutter(l,0,l.long,8.6);tile([[22.4,8.55,-3.6],[35,8.55,-3],[35,10.6,-7],[22.4,10.6,-7.4]],OLD)
      const b=F(l.at(0,-1.42),l.at(l.long,-1.42));loose('#2e2723',PLAIN,()=>{block(b,.9,2.6,.5,3,.05);arch(b,1.75,3,3,.02,.83,.05,10)});loose('#8f826c',PLASTER,()=>{for(const u of A.slice(1)){arch(b,u,.5,1.9,1.05,.14,.1,10);block(b,u-1.35,u+1.35,2.95,3.1,.14)}});loose('#6d624f',PLASTER,()=>{for(const u of A.slice(1)){block(b,u-1.05,u+1.05,.5,1.9,.04);arch(b,u,1.9,1.9,.02,1.03,.04,10)}})
    })
  }
  /** Timber on a wall between two heights, plastered between its posts. */
  function frames(f,y0,y1,us,{w=.9,h=1.3,sill=.95,step=1.15,ink=BEAM,shut=2,list=[],plaster=WALL}={}){flat(f,y0,y1,[...win(f,y0+sill,us,w,h,{shut,ink,wide:.42,bars:[2,3],rim:.1}),...list],plaster);truss(f,y0,[[0,y1],[f.long,y1]],[y0],{step,ink,w:.17,free:us.map(u=>[u-w/2-.6,u+w/2+.6,y0+sill-.1,y0+sill+h+.1]),rails:[.3]});loose(ink,PLAIN,()=>{const n=Math.round(f.long/step);for(const i of [1,n-2])for(const d of [-1,1]){const u=(i+.5)*f.long/n;if(!us.some(q=>Math.abs(q-u)<1.3))k.beam(spot(f,u-d*.45,.03,y0+.2),spot(f,u+d*.45,.03,y1-.2),.15,.06)}})}
  function bailiff(){
    item(['Bailiff’s house','Burgvogtei'],['House of the officer who ran the castle, today an inn. Its upper storey is half-timbered.','Haus des Vogts, der die Burg verwaltete, heute ein Gasthof. Das Obergeschoss ist aus Fachwerk.'],()=>{
      const f=F([-54.3,.6],[-33.5,-5.4]),L=f.long,us=steps(4,L-2,7);flat(f,-1,6.3,[...win(f,3.7,us,.95,1.4,{wide:.46}),...win(f,.9,us.filter((_,i)=>i!==4),1.3,1.7,{wide:.6,n:2}),...door(f,us[4],.3,1.4,2.3)],'#d6cab2');frames(f,6.3,9.55,us);loose(BEAM,WOOD,()=>block(f,0,L,6.2,6.45,.16));gutter(f,-.2,L+.3,9.6,.42)
      const e=F([-33.5,-5.4],[-36.6,-15]),E=e.long,c=4.5;flat(e,-5,6.3,[...win(e,3.7,[2.4,6.6],1,1.4,{wide:.5}),...win(e,.8,[2.4,6.6],1.5,1.5,{n:2,wide:.7}),...small(e,-2.4,[8.4],.8,1.8)],'#cfc2a8');frames(e,6.3,9.3,[2.4,6.6]);const G=[[0,9.3],[c,12.4],[E,8.9]];wall(e,[[0,8.9],[E,8.9],[c,12.4],[0,9.3]],[]);truss(e,9.3,G,[9.3],{step:1.1,ink:BEAM,w:.17});loose(BEAM,WOOD,()=>{block(e,0,E,6.2,6.45,.16);for(const [a,b] of [[G[0],G[1]],[G[2],G[1]]])k.beam(spot(e,a[0],.2,a[1]+.05),spot(e,b[0],.2,b[1]+.1),.3,.18)})
      const n=F([-36.6,-15],[-54.6,-7.8]),N=n.long;flat(n,-8,8.9,[...win(n,5,[3.2,6.6,11,14.6],.95,1.3,{wide:.5}),...win(n,1.8,[3.2,6.6,11],.95,1.2,{shut:0}),...small(n,-1.6,[2,8],.6,.8)],STONE,RUBBLE);gutter(n,0,N,8.95);const w=F([-54.6,-7.8],[-54.3,.6]);flat(w,-9,8.8,[...win(w,5.4,[3],.8,.9,{shut:0}),...small(w,2,[2,6],.6,.8)],WALL);chimney(-42,-5.9,12.2,1.3,-17);chimney(-49.5,-3.9,12,1.2,-17)
    })
  }
  function granary(){
    item(['Granary and stables','Kastenbau und Marstall'],['Corn above, horses below. A hoist in the dormer lifted the sacks.','Oben Korn, unten Pferde. Ein Aufzug in der Gaube hob die Säcke.'],()=>{
      const f=F([-30.4,22.8],[-39.4,3.8]),L=f.long,c=11.5;flat(f,-.5,11,[...win(f,8.1,[3.4,6.9,10.4,13.1,16.3,19],1.3,1.65,{shut:0,ink:'#5f574c',bars:[2,3]}),...win(f,5.2,[3.1,16.1],.6,.95,{shut:-1,wide:.66}),...win(f,5.2,[6.6,19.3],.6,.95,{shut:1,wide:.66}),...door(f,c,5,.95,1.6),...win(f,1.8,[3.1,16.1],.6,.95,{shut:-1,wide:.66}),...win(f,1.8,[6.6,19.3],.6,.95,{shut:1,wide:.66}),...door(f,c,.6,1.5,2.4)],'#d3c9b5');course(f,0,L,4.45,'#8f8576');gutter(f,-.2,L+.2,11,.4);quoins(f,0,.4,10.6,{ink:'#a59a87',w:.95});quoins(f,L,.4,10.6,{ink:'#a59a87',w:.95});sheds(f,11,19.9,5.7,[[4.4,13.2],[5.2,15.4],[15.6,15.4],[17.4,13.4]],{w:1.3,h:.6,ink:MID});hoist(f,c,11.2,BEAM,MID,1.05,3.4)
      const s=F([-41.3,27.8],[-30.4,22.8]),S=s.long,e=F([-39.4,3.8],[-50.3,8.9]),M=e.long;wall(s,[[0,-.5],[S,-.5],[S,11],[S/2,19.9],[0,11.7]],[...win(s,12.6,[4.2,6.9],.75,.95,{shut:0}),...win(s,15.4,[4.6,6.5],.65,.8,{shut:0}),...win(s,8,[3,8.6],.9,1.3,{shut:0})]);wall(e,[[0,-.5],[M,-.5],[M,11.6],[M/2,19.9],[0,11]],[...win(e,12.4,[4.4,7.4],.8,1,{shut:0}),...win(e,15.4,[5.9],.7,.9,{shut:0}),...win(e,8,[3,7],1,1.4,{shut:0}),...win(e,4.8,[3,7],.8,1,{shut:0})]);coped(s,[[0,11.7],[S/2,20],[S,11]],'#b9ae9a');coped(e,[[0,11],[M/2,20],[M,11.6]],'#b9ae9a');flat(F([-50.3,8.9],[-41.3,27.8]),-.5,11.65,win(F([-50.3,8.9],[-41.3,27.8]),10,[5,10,15],.7,.8,{shut:0}));chimney(-44.5,14,17.4,2,-25)
      const q=[-48.5,6.6];drum(q,1.95,-1,14.6,(b,h)=>b===270||b===330?small(h,12.6,[h.long/2],.5,.7):b===210?small(h,8.6,[h.long/2],.4,.7):[],12);hood(poly(q,2.05,12),[[1.18,14.55],[.95,15.2],[.45,17],[.05,18.8]],NEW,1.6)
    })
  }
  /** A gabled dormer of timber: f along the eaves, u its middle, y its sill, r half its width, h up to its eaves. */
  function hoist(f,u,y,ink,roof,r,h,deep=6,windows=1){
    const g=F(f.at(u-r,.12),f.at(u+r,.12)),w=r*2,top=y+h+r*1.35;wall(g,[[0,y],[w,y],[w,y+h],[r,top],[0,y+h]],windows>1?win(g,y+h*.42,[r],1.1,1.15,{n:2,shut:0,ink,rim:.1}):door(g,r,y+.5,.95,1.8,{ink}),WALL);truss(g,y,[[0,y+h],[r,top],[w,y+h]],[y,y+h-.1],{step:r*.98,ink,w:.17,free:[[r-.65,r+.65,y+h*.36,y+h-.2]],rails:[.3]})
    loose(ink,WOOD,()=>{if(windows>1)for(const d of [-1,1])k.beam(spot(g,r-d*(r-.2),.03,y+.2),spot(g,r+d*(r-.2),.03,y+h*.36),.15,.06);else k.beam(spot(g,r,-.2,top-.5),spot(g,r,1.1,top-.5),.18,.18)})
    k.using({ink:WALL,kind:PLASTER},()=>{for(const d of [0,1]){const v=[spot(g,d*w,0,y),spot(g,d*w,-deep,y),spot(g,d*w,-deep,y+h),spot(g,d*w,0,y+h)];k.polygon(d?v:v.slice().reverse())}});const o=.4,b=y+h-.3;tile([spot(g,-.28,o,b),spot(g,-.28,-deep,b),spot(g,r,-deep,top+.08),spot(g,r,o,top+.08)],roof);tile([spot(g,w+.28,o,b),spot(g,w+.28,-deep,b),spot(g,r,-deep,top+.08),spot(g,r,o,top+.08)],roof);spike(g.at(r,.2),top,.9)
  }
  function hall(){
    item(['Hall building','Saalbau'],['Finished in 1496, with a festival hall on top. The rough blocks of its foot are only plaster.','1496 vollendet, oben mit einem Festsaal. Die groben Quader am Fuß sind nur aus Putz.'],()=>{
      const R=[[.2,24.1],[-.7,46.9],[11.9,46],[12.7,24.7]],ink='#c0b6a4';R.forEach((a,i)=>{
        const f=F(a,R[(i+1)%4]),L=f.long,us=[[2.6,6.9,11.2,15.6,20],[3.2,9.4],[2.6,5.6],[2.9,9.8]][i],low=i===1||i===2
        flat(f,-1,6,[...i===0?[...win(f,2.6,[6.1,12.4],1.6,1.4,{shut:0,ink:'#ece8dd',n:2,rim:.18}),...win(f,2.6,[2.4,17.6],1.1,1.4,{shut:0,ink:'#ece8dd',rim:.18}),...door(f,9.3,.9,1.2,2.6)]:i===3?[...win(f,3,[3.8,9.4],1.7,1.4,{shut:0,ink:'#ece8dd',n:2,rim:.18}),...door(f,3.9,.4,2,2.2,{kind:'rect'})]:[]],low?ink:'#aba291',low?PLASTER:ASHLAR);if(i===1)flat(f,-11,-1,[],ROCK,RUBBLE)
        flat(f,6,16.3,[...i===1?[]:win(f,7,i===2?[2.6]:us,1.1,2.1,{shut:0,ink:PALE,bars:[2,4],rim:.2}),...win(f,11.2,us,1.1,2.6,{shut:0,ink:PALE,bars:[2,5],rim:.2})],ink)
        if(!low)loose('#948a78',PLAIN,()=>{for(let y=.6;y<5.9;y+=.52)block(f,0,L,y,y+.06,.05);for(let y=.62,j=0;y<5.4;y+=.52,j++)for(let u=j%2?.5:1.1;u<L-.3;u+=1.25)block(f,u,u+.05,y,y+.5,.05)});if(!low)course(f,0,L,6,'#a2978a');loose(PALE,PLAIN,()=>{block(f,0,L,15.55,15.65,.06);for(const u of us){for(const y of i===1?[11.2]:[7,11.2]){const t=y===7?9.1:13.8;block(f,u-.95,u-.87,y-.35,t+.35,.04);block(f,u+.87,u+.95,y-.35,t+.35,.04);block(f,u-.95,u+.95,t+.3,t+.38,.04);block(f,u-.95,u+.95,y-.38,y-.3,.04)}for(const d of [-1,1]){k.beam(spot(f,u+d*.95,.04,15.1),spot(f,u+d*.55,.04,14.8),.07,.05);k.beam(spot(f,u+d*.55,.04,14.8),spot(f,u+d*.2,.04,15.1),.07,.05)}block(f,u-.18,u+.18,14.3,14.75,.07)}});gutter(f,-.3,L+.3,16.3,.42)
      });{const G=[[-.2,23.7],[-1.1,47.3],[12.3,46.4],[13.1,24.3]],a=[6.2,23.3,31.3],b=[5.9,23.3,39.1],[p,q,s,t]=G.map(([x,z])=>[x,16.3,z]);tile([p,q,b,a]);tile([q,s,b]);tile([s,t,a,b]);tile([t,p,a])}
      chimney(2.9,32.4,19,2.6);chimney(2.9,38,19,2.6);chimney(9.8,43,18.4,2)
      const s=F([-.7,46.9],[11.9,46]);loose(ROCK,RUBBLE,()=>block(s,5.2,6,-7,-1.5,.7,-.1,1.3))
    })
  }
  function towers(){
    const square=(R,y0,y1,list=()=>[],ink=WALL,kind=PLASTER)=>R.forEach((a,i)=>{const f=F(a,R[(i+1)%4]);flat(f,y0,y1,list(f,i),ink,kind)})
    item(['Western keep','Westlicher Bergfried'],['One of two keeps from before 1200, also called Thieves’ Tower. Its blocks were left rough outside.','Einer von zwei Bergfrieden aus der Zeit vor 1200, auch Diebsturm genannt. Seine Quader blieben außen rau.'],()=>{
      const R=[[-33.9,32.2],[-25.5,36.3],[-21.1,27.8],[-29.7,23.7]];square(R,-1,17.7,(f,i)=>[...slit(f,13.3,[f.long*.45],1.1),...small(f,16.2,[f.long*.3,f.long*.75],.55,.75),...i===3?[...door(f,5.2,5.6,.9,1.9)]:[]],ROCK,RUBBLE);R.forEach((a,i)=>{const f=F(a,R[(i+1)%4]);if(!i)flat(f,17.7,18.1,[],ROCK,RUBBLE);gutter(f,-.2,f.long+.2,i?17.7:18.1,.35);quoins(f,0,.6,17,{ink:'#b9af9b',w:1,h:.62});quoins(f,f.long,.6,17,{ink:'#b9af9b',w:1,h:.62})})
    })
    item(['Eastern keep','Östlicher Bergfried'],['The second keep, beside the hall, also called Faulturm. Its wooden watch room hangs out over the roof.','Der zweite Bergfried, neben dem Saalbau, auch Faulturm genannt. Seine hölzerne Wächterstube kragt über das Dach aus.'],()=>{
      const R=[[21.6,31.4],[12.4,32.8],[14.1,41.9],[23,40.3]],c=mid(R);square(R,-1,9.8,(f,i)=>f.n[1]<-.8?[...door(f,4.6,2.5,1.25,2.3),...win(f,8.2,[5.3],.8,1.2,{shut:0})]:[],'#a2967f',RUBBLE);R.forEach((a,i)=>{const f=F(a,R[(i+1)%4]);for(const u of [0,f.long])quoins(f,u,0,9.6,{ink:'#978c78',w:1,h:.62})});square(R,9.8,18.3,f=>[...win(f,15.9,[2.7,6.8],1.2,1,{shut:0,bars:[2,2]}),...slit(f,12.9,[5.6],1)],'#b7ab94');R.forEach((a,i)=>{const f=F(a,R[(i+1)%4]);gutter(f,-.2,f.long+.2,18.3,.35)})
      const f=F([21.6,31.4],[12.4,32.8]);loose('#a99f8c',PLAIN,()=>{for(let i=0;i<8;i++)block(f,3,6.2,-.6,.44+i*.29,.6+(8-i)*.32)})
      const t=F(R[0],R[1]).turn+22.5,oct=(r,y)=>poly(c,r,8,t).map(([x,z])=>[x,y,z]),band=(a,b,ink,kind)=>k.using({ink,kind},()=>a.forEach((_,i)=>{const n=(i+1)%8,q=[a[i],a[n],b[n],b[i]];k.polygon(q);k.polygon(q.slice().reverse())}));hood(R,[[1.12,18.25],[.93,18.7],[.64,19.6],[.55,20.4]],NEW,0)
      band(oct(2.75,20.1),oct(4.05,21.6),PLANK,WOOD);band(oct(4.05,21.6),oct(4.05,22.7),PLANK,WOOD);loose('#4f463d',WOOD,()=>{const b=oct(4.1,21.6),a=oct(4.1,22.65);b.forEach((q,i)=>{k.beam(q,a[i],.16);k.beam(q,b[(i+1)%8],.2);k.beam(a[i],a[(i+1)%8],.16);k.beam(oct(2.75,20.1)[i],q,.14)})});for(let i=0;i<8;i++){const s=side(...c,4.05*Math.cos(Math.PI/8)+.03,t+22.5+i*45,1.5);loose('#2f2b28',GLASS,()=>block(s,.25,1.25,21.95,22.45,.03,-.02))}
      hood(poly(c,4.05,8,t),[[1.12,22.65],[.9,23.1],[.6,23.7],[.3,24.2],[.12,24.9],[.04,25.8]],MID,1.6)
    })
    item(['White Tower','Weißer Turm'],['Guards the upper gate, whose portcullis still hangs in its slot.','Bewacht das Obere Tor, dessen Fallgitter noch in seinem Schlitz hängt.'],()=>{
      const R=[[-34.1,-21.9],[-31.2,-26.2],[-34,-28.9],[-37.4,-24.4]];square(R,-9,10.1,(f,i)=>small(f,6.6,[f.long/2],.55,.8),'#cfc3ab');square(scaled(R,1.03),10.1,14,(f,i)=>[...win(f,11.7,[f.long/2],1.2,1.3,{n:2,shut:0,bars:[1,3]})],'#cfc3ab');scaled(R,1.03).forEach((a,i,q)=>{const f=F(a,q[(i+1)%4]);course(f,-.05,f.long+.05,10.1);gutter(f,-.1,f.long+.1,14,.3)});hood(R,[[1.2,13.95],[1,14.7],[.68,16.3],[.34,18.2],[.05,19.9]],NEW,1.9)
      // House of timber beside it, and the passage over the gate.
      const s=F([-32.1,-14.8],[-25.5,-17.5]),S=s.long,G=[[0,9.3],[1.2,10.1],[S,5.9]];wall(s,[[0,-3.5],[S,-3.5],[S,5.9],[1.2,10.1],[0,9.3]],[...win(s,2.6,[3.2,5.4],.8,1.1,{wide:.42,ink:BEAM}),...win(s,5.3,[2.6],.8,1.1,{wide:.42,ink:BEAM})]);truss(s,2,G,[2,4.7],{step:1,ink:BEAM,w:.16,free:[[2.2,6.4,2.5,3.8],[1.6,3.6,5.2,6.5]]});const e=F([-25.5,-17.5],[-28.1,-25.9]);flat(e,-1,5.9,[...win(e,2.7,[2.4,5.8],.9,1.2,{wide:.48}),...door(e,4.1,1.5,.9,1.9,{kind:'rect'})]);truss(e,2.2,[[0,5.9],[e.long,5.9]],[2.2],{step:1.1,ink:BEAM,w:.16,free:[[1.4,6.8,2.5,4]]});flat(F([-28.1,-25.9],[-34.1,-21.9]),-3,9.3)
      tile([[-31.1,10.3,-14.5],[-33.4,10.3,-22.6],[-27.6,5.6,-26.3],[-24.9,5.6,-17.2]],MID);tile([[-31.1,10.3,-14.5],[-33.4,10.3,-22.6],[-34.5,9.2,-22],[-36.8,9.2,-14.7]],MID);chimney(-29,-21,7.6,2.8)
      const w=F([-34.1,-21.9],[-36.6,-15]),d=F([-32,-13.6],[-32.8,-16.9]);loose(TRIM,PLAIN,()=>arch(w,4.6,-3.9,-1.55,1.35,.4,.1,14));flat(w,-9,9.2,[...win(w,6.4,[2,5.2],.7,.9,{shut:0}),[w.at(4.6),-3.9,'round',2.7,3.7,2.4,'open']],WALL)
      loose('#4b3c30',WOOD,()=>{for(let u=3.45;u<6;u+=.38)block(w,u,u+.09,-1.7,-.3,-.9,-1);for(const y of [-1.5,-.9])block(w,3.25,5.95,y,y+.08,-.88,-1.02);block(d,-1,3.4,4.4,4.65,.2,-1.2);block(d,-1,3.4,5.5,5.62,.12);for(const u of [-.9,1,3.2])block(d,u-.09,u+.09,4.4,9,.14);for(let u=-.9;u<3.2;u+=.35)block(d,u,u+.07,4.6,5.5,.08)});flat(d,.4,4.4,[],WALL)
    })
    item(['Water tower','Wasserturm'],['Stands out from the wall over the slope of the garden.','Steht über dem Hang des Gartens aus der Mauer vor.'],()=>{const R=[[0,-40.7],[.8,-36.6],[5.9,-37.9],[5,-41.9]];square(R,-7,11,f=>[...small(f,8.8,[f.long*.3,f.long*.7],.45,.6),...small(f,3.4,[f.long/2],.7,.5),...slit(f,6.4,[f.long/2],.6)],'#c3b195');hood(R,[[1.18,10.95],[1,11.6],[.6,13.2],[.05,15.4]],WORN,1.5)})
    item(['Bell tower','Glockenturm'],['The corner of the wall above the Wörnitz, with eight sides and a tiled cap.','Die Ecke der Mauer über der Wörnitz, achteckig und mit einer Haube aus Ziegeln.'],()=>{const c=[44.7,-46],r=3.2,O=poly(c,3.46,8,22.5);for(let i=0;i<8;i++){const s=side(...c,r,i*45,2.67),u=s.long/2;flat(s,-15,15.5,[...i%2?[]:small(s,7.9,[u],.7,1),...i===2||i===4||i===6?small(s,4,[u],.55,.8):[],[s.at(u),12.9,'round',.6,1.1,.4,'dark']]);loose(TRIM,PLAIN,()=>{block(s,-.02,2.69,10.4,10.52,.07);block(s,-.05,2.72,15.25,15.5,.2)})}hood(O,[[1.14,15.5],[1.06,16.2],[1.02,17.2],[.88,18.5],[.62,19.8],[.3,20.9],[.05,21.8]],'#a05a47',1.6)})
    item(['Prison tower','Gefängnisturm'],['The round tower at the corner of the high wall above the gate.','Der runde Turm an der Ecke der hohen Mauer über dem Tor.'],()=>{const c=[-53.85,-11.35],r=3.55;drum(c,r,-13,9,(b,f)=>b===247.5||b===337.5?small(f,4.6,[f.long/2]):b===292.5?[...small(f,-.6,[f.long/2]),...small(f,7,[f.long/2])]:[],16,'#c4b8a0');const O=poly(c,3.75,8,22.5);for(let i=0;i<8;i++){const s=side(...c,3.46,i*45,2.88);flat(s,9,12.9,small(s,10.9,[1.44],.5,.7));loose(TRIM,PLAIN,()=>{block(s,-.05,2.93,8.9,9.08,.14);block(s,-.05,2.93,12.7,12.9,.16)})}hood(O,[[1.16,12.85],[1,13.5],[.55,15.3],[.05,17]],NEW,1.5)})
  }
  function curtain(){
    item(['Curtain wall and wall walk','Ringmauer und Wehrgang'],['Six buildings and two keeps stand behind this wall, up to 16 metres high. A roofed walk of wood runs along its top on the inside. In some slits sit turning balls of wood, called wooden eyes, through which a guard could aim.','Hinter dieser bis zu 16 Meter hohen Mauer stehen sechs Bauten und zwei Bergfriede. Innen läuft oben ein gedeckter hölzerner Wehrgang entlang. In manchen Scharten sitzen drehbare Holzkugeln, die Holzaugen, durch die ein Wächter zielen konnte.'],()=>{
      walk(SOUTH,{ridge:10.6,low:9.5,from:4,ink:MID});walk(EAST,{ridge:9.9,low:9,from:0,ink:NEW,windows:true});walk(NORTH,{ridge:10.3,low:9.2,from:0,ink:WORN})
    })
    // Wall between garden and church, and buttresses of the west side.
    const g=F([8.5,-27.7],[8.7,-37.6]);k.using({ink:WALL,kind:PLASTER},()=>block(g,0,g.long,0,5.3,.3,-.3));loose(MID,TILES,()=>block(g,0,g.long,5.3,5.75,.45,-.45))
    const w=F([-54.3,.6],[-53.3,5.7]);loose(ROCK,RUBBLE,()=>{block(w,-7.8,-6.6,-9,1,.8,-.1,1.4);block(w,1,2,-8,.4,.8,-.1,1.4)});for(const u of [-5,-2.6,1.6,3.2])loose('#3a332d',PLAIN,()=>block(w,u-.35,u+.35,3.2,3.9,.05))
    /** A stretch of wall with its walk. from: the stretch where the arches inside begin. */
    function walk(path,{ridge,low,from,ink,windows}){
      const fs=path.slice(1).map((b,i)=>F(path[i],b)),off=o=>path.map((q,i)=>{const a=fs[Math.max(0,i-1)].n,b=fs[Math.min(fs.length-1,i)].n,n=[a[0]+b[0],a[1]+b[1]],l=n[0]*a[0]+n[1]*a[1];return [q[0]+n[0]*o/l,q[1]+n[1]*o/l]}),wide=off(-3.1),crest=off(-1.5),out=off(.28),back=off(-.85),pier=off(-2.1),yard=off(-4.2),P=(q,y)=>[q[0],y,q[1]]
      fs.forEach((f,i)=>{
        const L=f.long,y=path[i+1][2]-4.5,n=Math.max(1,Math.round(L/5.2)),us=Array.from({length:n},(_,j)=>(j+.5)*L/n),rock=windows?-1.5:[1.4,2.6,1.2,.4,1.6,2.2,.6,1.4,.2][i%9]
        flat(f,y,rock,[],ROCK,RUBBLE);flat(f,rock,low,[...us.flatMap((u,j)=>j%2?pane(f,u,low-1.5,.55,.55,{kind:'rect',bars:null,frame:.08,back:'dark',deep:.4}):slit(f,low-2.4,[u],.8)),...windows&&i<2?small(f,3.6,[L*.3,L*.7],.6,.8):[]],'#c8baa0');loose(ink,TILES,()=>block(f,-.05,L+.05,low-.1,low+.1,.26))
        tile([P(out[i],low),P(out[i+1],low),P(crest[i+1],ridge),P(crest[i],ridge)],ink);tile([P(wide[i],low-.55),P(wide[i+1],low-.55),P(crest[i+1],ridge),P(crest[i],ridge)],ink);loose(ink,TILES,()=>k.beam(P(crest[i],ridge+.03),P(crest[i+1],ridge+.03),.3,.16));loose('#5b4a3c',WOOD,()=>k.quad(P(wide[i+1],low-.6),P(wide[i],low-.6),P(crest[i],ridge-.08),P(crest[i+1],ridge-.08)))
        // Inside: blind arches, a floor on brackets, posts and a railing with crosses.
        const b=F(back[i+1],back[i]),q=F(pier[i+1],pier[i]),e=F(wide[i+1],wide[i]),y0=path[i+1][3],floor=low-4.1,arches=i>=from
        flat(b,floor,low+.6,[],'#b8aa90');tile([P(pier[i],floor+.02),P(pier[i+1],floor+.02),P(back[i+1],floor+.02),P(back[i],floor+.02)],'#7b6b59',WOOD)
        const m1=Math.max(1,Math.round(q.long/3.3)),w=q.long/m1,cs=Array.from({length:m1},(_,j)=>(j+.5)*w),r=Math.min(1.25,w/2-.45),top=floor-.7;flat(q,y0-1.5,floor,arches?cs.map(c=>[q.at(c),y0-.1,'round',r*2,top-y0+.1,.9,'wall']):[],'#cdbfa5')
        tile([P(yard[i],y0-.3),P(yard[i+1],y0-.3),P(pier[i+1],y0),P(pier[i],y0)],'#8d8873',PLASTER)
        if(arches)loose(PLANK,WOOD,()=>{const E=e.long;block(e,0,E,floor-.05,floor+.14,.02,-1);block(e,0,E,floor+1,floor+1.1,.05,-.06);block(e,0,E,floor+.4,floor+.48,.04,-.05);block(e,0,E,low-.75,low-.58,.06,-.1);const N=Math.max(1,Math.round(E/2.7)),s=E/N;for(let j=0;j<=N;j++){const u=j*s;block(e,Math.max(0,u-.08),Math.min(E,u+.08),floor,low-.6,.04,-.12);const u2=Math.min(q.long,Math.max(0,u*q.long/E));k.beam(spot(e,u,-.1,floor-.05),spot(q,u2,.02,floor-1),.14);if(j<N)for(const [a,c] of [[0,.5],[.5,1]])for(const d of [0,1])k.beam(spot(e,u+s*a+.06,0,floor+(d?.46:1)),spot(e,u+s*c-.06,0,floor+(d?1:.46)),.08,.05)}})
      })
    }
  }
  function gates(){
    item(['Red Stables','Rote Stallung'],['Long roof with three dormers of red timber, below the high wall. The inner gate runs through its end.','Langes Dach mit drei Gauben aus rotem Fachwerk unter der hohen Mauer. Durch sein Ende führt das Innere Tor.'],()=>{
      const f=F([-46.5,-12.6],[-50.3,-35.5]),L=f.long,g=y=>({shut:0,ink:MAROON,bars:[2,y]});flat(f,-9,-.8,[...win(f,-3.4,[3.6,6.4,12.6,15,20.4],.75,1.2,g(2)),...door(f,9.4,-4.3,1.5,2.5,{kind:'rect',ink:MAROON}),...door(f,17.6,-5.4,1,2.2,{kind:'rect',ink:MAROON})],'#cbbb98');gutter(f,-.2,L,-.75,.36,'#4d453d');for(const [u,h] of [[9.4,3.3],[17.5,3],[22,2.9]])hoist(f,u,-1.1,MAROON,OLD,1.35,h,4.4,2)
      const w=F([-58.3,-33.2],[-55.3,-14.4]);flat(w,-16,-1.7,small(w,-3.8,[4,9,14],.6,.7),STONE,RUBBLE);for(const [a,b,y] of [[[-58.3,-33.2],[-57.7,-26.8],-1.3],[[-57.7,-26.8],[-56.8,-24.2],-1.2],[[-56.8,-24.2],[-55.2,-14.4],-.8]])flat(F(a,b),-16,y,[],STONE,RUBBLE);loose(STONE,RUBBLE,()=>block(w,6,7.2,-14,-4,.9,-.1,1.6))
      for(const [a,b,y] of [[[-62.4,-38.4],[-58.3,-33.2],-1.25],[[-56.4,-43.9],[-62.4,-38.4],-1.3]]){const s=F(a,b);y===-1.3?wall(s,[[0,-15],[s.long,-15],[s.long,-1.2],[s.long*.45,4.5],[0,-1.4]],[...win(s,-4,[2.5,5.6],.8,1.1,g(2)),...win(s,-.4,[3.6],.8,1,g(2))]):flat(s,-15,-1.25,win(s,-4,[2,4.4],.8,1.1,g(2)))}
      const e=F([-48,-39.8],[-50.4,-46.9]);flat(e,-13,-1.4,[...win(e,-4.6,[1.6,3.6,5.6],.7,1.1,g(2)),...door(e,3.4,-9.4,2,2.3,{kind:'rect',ink:MAROON})],'#c6b594');gutter(e,0,e.long,-1.3,.3);for(const [a,b] of [[[-50.3,-35.5],[-52,-37.7]],[[-52,-37.7],[-48,-39.8]]])flat(F(a,b),-12,-.5)
    })
    item(['Inner Gate','Inneres Tor'],['The second of three gates on the way up.','Das zweite von drei Toren auf dem Weg hinauf.'],()=>{
      const e=F([-50.4,-46.9],[-55.3,-51.8]),w=F([-60.1,-47.2],[-56.8,-43.5]),n=F([-55.3,-51.8],[-60.1,-47.2]);for(const f of [e,w]){const u=f.long*.5,y=f===e?-10.6:-11.6,h=f===e?3.9:4.6;loose(TRIM,PLAIN,()=>arch(f,u,y,y+h-1.4,1.4,.42,.08,14));flat(f,-15,-1.4,[...win(f,-4.6,[u],.85,1.2,{shut:0,ink:MAROON}),[f.at(u),y,'round',2.8,h,3.2,'open']],STONE,PLASTER);gutter(f,0,f.long,-1.4,.3)};wall(n,[[0,-15],[n.long,-15],[n.long,-1.4],[n.long*.42,1.8],[0,-1.4]],win(n,-4.6,[2,4.6],.7,1,{shut:0,ink:MAROON}))
    })
    item(['Lower Gate','Unteres Tor'],['The outer gate with its round tower; above the arch hangs a chute for pitch.','Das äußere Tor mit seinem runden Turm. Über dem Bogen hängt ein Pechwurf.'],()=>{
      const c=[-74.3,-28.75];drum(c,2.5,-22,-5.4,(b,f)=>b>90&&b<290&&b%45===0?[...small(f,-9.2,[f.long/2],.7,.45),...b===180?win(f,-12.4,[f.long/2],.55,.8,{shut:0}):[]]:[],16,'#c5bba7');hood(poly(c,2.6,12),[[1.14,-5.45],[.8,-4.4],[.05,-2.1]],'#6b5550',1.2)
      const f=F([-71.96,-27.35],[-59.46,-24.15]),L=f.long,u=6.6;loose('#a2967f',PLAIN,()=>{const p=(a,y)=>spot(f,u+a,.06,y),q=[[-1.55,-13.2],[-1.5,-10.9],[-1.1,-9.7],[-.55,-8.9],[0,-8.4]];for(const s of [-1,1])q.slice(1).forEach((v,i)=>k.beam(p(q[i][0]*s*1.08,q[i][1]),p(v[0]*s*1.08,v[1]),.4,.22));block(f,u-2.1,u+2.1,-8.1,-7.85,.14)})
      wall(f,[[0,-17],[L,-17],[L,-3.8],[9.4,-4.6],[9.4,-5.6],[1.2,-5.6],[1.2,-6.4],[0,-6.4]],[[f.at(u),-13.2,'pointed',2.9,4.7,1.6,'open'],...win(f,-11.6,[2.6],.5,.75,{shut:0}),...slit(f,-8,[1.9,3.9],.8)],'#cfc6b3');k.using({ink:'#c5bba7',kind:PLASTER},()=>k.plate(f.frame(0,-1),[[0,-6.4],[1.2,-6.4],[1.2,-5.6],[9.4,-5.6],[9.4,-4.6],[L,-3.8],[L,-8.2],[0,-8.2]],[],.4));loose('#5c5a52',IRON,()=>{const [x,z]=f.at(u,.4);k.cone(x,z,.15,.45,-7.5,-7,9);k.cone(x,z,.45,.45,-7,-6.5,9);k.cone(x,z,.45,.1,-6.5,-6.1,9)});loose(PALE,PLAIN,()=>block(f,u-.3,u+.3,-7.7,-7.55+.6,.1));loose(MID,TILES,()=>block(f,1.2,9.4,-5.6,-5.45,.12,-.7))
      tile([spot(f,9,-.1,-4.3),spot(f,L,-.1,-4.3),spot(f,L,-3,-5.8),spot(f,9,-3,-5.8)],MID);{const b=F(f.at(L,-3),f.at(9,-3));flat(b,-9.8,-5.8,small(b,-7.8,[1.6],.7,.8))}
      // The guard's house just inside.
      const e=F([-68.1,-26.8],[-67.8,-33.4]),E=e.long,G=[[0,-9.3],[E/2,-4.6],[E,-6.4]];flat(e,-18,-10.4,[...door(e,1.7,-12.9,.9,1.9,{kind:'rect',ink:MAROON}),...win(e,-12.4,[3.2,5.2],.7,.95,{shut:0,ink:MAROON})],'#cdbd9d',PLASTER,.06);wall(e,[[0,-10.4],[E,-10.4],[E,-6.6],[E/2,-4.7],[0,-9.2]],win(F(e.at(0,.06),e.at(E,.06)),-9.3,[4.4],.75,1,{shut:0,ink:MAROON}),WALL,PLASTER,.06);truss(e,-10.4,[[0,-9.2],[E/2,-4.7],[E,-6.6]],[-10.4,-7.6],{step:1.1,ink:MAROON,w:.16,o:.12,free:[[3.9,4.9,-9.4,-8.2]]})
    })
  }
  function yard(){
    pave(data,COURT,(x,z)=>within(LAWN,x,z))
    item(['Well','Brunnen'],['The well of the court under a green cone of shingles.','Der Brunnen im Hof unter einem grünen Kegel aus Schindeln.'],()=>{
      const c=[-5.2,14.8],y=ground(...c),R=poly(c,1.35,14);k.using({ink:ROCK,kind:RUBBLE},()=>{k.solid(R,y-.6,y+.85,{under:false})});loose(STONE,PLAIN,()=>k.band(arc(...c,1.35,0,360,14),0,8.4,-.4,.1,y+.85,y+1));loose('#23221f',PLAIN,()=>k.solid(poly(c,.95,12),y+.85,y+.9));loose('#6a5c4e',WOOD,()=>{for(let i=0;i<6;i++){const a=i*Math.PI/3,x=c[0]+Math.cos(a)*1.2,z=c[1]+Math.sin(a)*1.2;k.cone(x,z,.13,.11,y+1,y+2.7,7)}k.cone(...c,.05,.2,y+1.9,y+2.2,8)});k.using({ink:'#5c7a5f',kind:TILES},()=>{cone(c,1.95,1.1,y+2.55,y+3.4,14);cone(c,1.1,.12,y+3.4,y+5,14)});spike(c,y+4.9,.8)
    })
    // Garden: hedges along a cross of paths, a basin in the middle.
    const O=[-10.8,-18.1],hedge=(a,b)=>{const f=F(a,b),n=Math.ceil(f.long/4);loose('#466031',LEAVES,()=>{for(let i=0;i<n;i++){const u=f.long*i/n,v=f.long*(i+1)/n,y=ground(...f.at((u+v)/2));block(f,u,v,y-.9,y+.75+(i%3)*.05,.35,-.35)}})}
    const N=[-13.6,-28.6],S=[-6.8,-5.2],W=[-26.5,-15],E=[2.4,-22];for(const [a,b] of [[N,S],[W,E]]){const f=F(a,b);for(const o of [-1.1,1.1]){hedge(f.at(.5,o),f.at(f.long*.5-1.6,o));hedge(f.at(f.long*.5+1.6,o),f.at(f.long-.5,o))}}hedge([-24.5,-12.5],[-19.5,-4]);hedge([-18.8,-3.6],[-8,-5]);hedge([-5.4,-5.2],[3.6,-8.4]);hedge([3.8,-9.2],[2.8,-20.6]);hedge([2.4,-23.4],[1.4,-29.6])
    k.using({ink:PALE,kind:PLASTER},()=>{const y=ground(...O);k.solid(poly(O,1.2,16),y-.3,y+.45);cone(O,.2,.45,y+.4,y+1.1,10)});loose('#84606a',LEAVES,()=>{for(const [s,t] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const q=[N[0]+(S[0]-N[0])*t+(E[0]-W[0])*(s-.5)*.95,N[1]+(S[1]-N[1])*t+(E[1]-W[1])*(s-.5)*.95];for(let i=0;i<6;i++){const a=i*1.047,x=q[0]+Math.cos(a)*1.5,z=q[1]+Math.sin(a)*1.5,y=ground(x,z);k.cone(x,z,.6,.3,y-.1,y+.32,7)}}});
    // Terrace wall of the inn, and small trees.
    const a=F([-32.6,-3.2],[-24.8,4.8]);k.using({ink:ROCK,kind:RUBBLE},()=>{for(let i=0;i<5;i++){const u=i*a.long/5,v=u+a.long/5,y=Math.max(...[-.6,.6].flatMap(o=>[u,v].map(q=>ground(...a.at(q,o)))));block(a,u,v,y-3,y+.8,.25,-.25)}});for(const [x,z,h] of [[4.6,-12.4,5],[4.2,-16.5,4.5],[-31,-1.6,6],[-34.5,1.6,5],[-18,29,6.5],[-7,37,5.5],[29,30,8]])p.tree(x,z,{kind:'round',h,ink:GRASS})
  }
}

// Windows of the church towards the walk and the choir, in the measured walls. No photograph shows them from near: their form is an estimate.
function openings(k){
  const {round}=carpenter(k,{trim:TRIM,bar:'#57514a'}),row=(a,b,y,us,w,h)=>{const f=F(a,b);return us.flatMap(u=>round(f,u,y,w,h,{bars:[2,5]}))}
  return [...row([14.2,-27.5],[8.6,-27.6],3.6,[2.6],1.1,3.8),...row([18.7,-27],[15.2,-27.3],3.6,[1.75],1.1,3.8),...row([23.2,-26.6],[19.7,-26.9],3.6,[1.75],1.1,3.8),...row([31.6,-31.1],[24.6,-31.6],3.8,[2.1,4.9],1.1,4.2)]
}

export const castle=surveyed({
  id:'harburg',name:['Harburg Castle','Burg Harburg'],place:['Germany','Deutschland'],spot:[10.687,48.7849],zero:484,survey:140,
  clear:(x,z)=>within([[-57,-12],[-56,8],[-49,30],[-20,45],[24,47],[38,40],[40,24],[50,8],[56,8],[57,-4],[50,-10],[49,-46],[44,-51],[-4,-44],[-34,-31],[-50,-34]],x,z)||x>-80&&x<-60&&z>-45&&z<-14,
  level:[...strips(SOUTH,true),...strips(EAST,true),...strips(NORTH,true),...strips(OUTER),...strips(LOW),...strips(LAST)],
  look:{wall:[WALL,PLASTER],trim:TRIM,openings,windows:{wide:.95,high:1.3,every:3.8,story:3.7},parts:[
    [-37.3,10.2,{...bare,roof:[MID,TILES]}],[.6,32.5,{...bare,roof:[NEW,TILES],paintRoof:()=>false}],[-26.2,32.2,{...bare,roof:[NEW,TILES]}],[-40.2,-4.7,{...bare,roof:[NEW,TILES]}],
    [42.5,-16.6,{...plain,bands:(x,y,z)=>x<8.9||x>16&&x<22.7&&z>-13?[]:x>46.2&&z>-24.6&&z<-15.9?[]:null,paintRoof:(x,y,z)=>x>16&&x<22.7&&z>-13&&y>12?false:y<7.4?[STONE,PLASTER]:x>27&&z<-20.5||x>31?[OLD]:[NEW]}],
    [-56.8,-35.9,{...bare,roof:[OLD,TILES]}],[-49,-40.5,{...bare,roof:[OLD,TILES]}],[-57,-49.7,{...bare,roof:[OLD,TILES]}],
    ...[[-69.5,-36.6],[-58.7,2.1]].map(q=>[...q,{...plain,wall:[ROCK,RUBBLE],roof:['#a79d88',RUBBLE],bands:(x,y,z)=>x>37.5&&z>4&&z<30||x>-72&&x<-60&&z>-30&&z<-23?[]:null,paintRoof:(x,y,z)=>x>37.5&&z>4&&z<30||x>-72&&x<-60&&z>-30&&z<-23?false:null}]),[-71,-31.5,{...plain,roof:[OLD,TILES]}],[-62.7,-46.9,{...plain,roof:[OLD,TILES]}],
    ...[[33.3,15.7],[9.2,-15.7],[-51.2,-11.4],[-49.9,3.3],[-48.4,6.5],[19.8,38.4],[-48.6,-38.9],[4.5,-37.7],[-36.2,-24.4],[-29,-18.5],[46.3,-45],[-21,-28.4],[-72.5,-29],[-62,-26.8]].map(q=>[...q,gone])
  ]},more,
  about:['The ground, the ground plan and most roofs come from the official 3D survey of today. The curtain wall with its walk, which the survey lacks, follows the height model. Walls, windows, gables, towers and gates are drawn by hand after about 60 photographs. The north side of the church, the backs of some houses and small heights are estimated. The survey does not show the inside.','Gelände, Grundriss und die meisten Dächer stammen aus der amtlichen 3D-Vermessung von heute. Die Ringmauer mit ihrem Wehrgang fehlt dort und folgt dem Höhenmodell. Mauern, Fenster, Giebel, Türme und Tore sind von Hand nach etwa 60 Fotografien gezeichnet. Die Nordseite der Kirche, die Rückseiten einiger Häuser und kleine Höhen sind geschätzt. Das Innere zeigt die Vermessung nicht.'],
  stages:[[2025,['Today','Heute'],['One of the best preserved castles of the Hohenstaufen time in southern Germany.','Eine der am besten erhaltenen Burgen der Stauferzeit in Süddeutschland.']]],
  home:[[0,6,2],145,24,190],
  sights:[[['Court with the well','Hof mit dem Brunnen'],[0,4,4],200,50,95],[['From the Wörnitz','Von der Wörnitz'],[20,4,0],95,8,190],[['Wall walk','Wehrgang'],[-30,6,-15],300,22,120],[['From above','Von oben'],[0,0,0],180,60,240]],
  story:[['The castle watched the road between Nuremberg and Augsburg above the Wörnitz. Around 1150 it is named as “castro Horburc”; the two keeps are from before 1200.','Die Burg bewachte über der Wörnitz die Straße zwischen Nürnberg und Augsburg. Um 1150 wird sie als „castro Horburc“ genannt, die beiden Bergfriede stammen aus der Zeit vor 1200.'],
    ['In 1299 the king pawned it to the counts of Oettingen, who never gave it back. From 1493 to 1549 it was their main seat. Since 2000 it belongs to a foundation of the princely house.','1299 verpfändete der König sie an die Grafen von Oettingen, die sie nie zurückgaben. Von 1493 bis 1549 war sie ihr Hauptsitz. Seit 2000 gehört sie einer Stiftung des fürstlichen Hauses.']],
  sources:[['Castles in Bavaria: Harburg','https://hdbg.eu/burgen/detail/burg-harburg/10']]
})
