import {inValley} from './valley.js'
import town from './towns/werdenberg.js'
import {builder} from './upper.js'
import {ASHLAR,LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'

// Werdenberg Castle. Outlines, eaves and ridges after the surface model of swisstopo (half a metre), fronts by hand after photographs.
// Level 0 lies at 480 m above the sea, the court at 6. The palace has its own axes: u metres along the front to the south-east from its south-west corner, o metres outwards.
const WHITE='#e9e6de',STONE='#8d877c',TILE='#5d4b41',DARKWOOD='#4c4038',FRAME='#8b7a66',RED='#a55f4c',C0=[-.8,17.8],D=[.547,-.837],N=[.837,.547]
const at=(u,o=0)=>[C0[0]+D[0]*u+N[0]*o,C0[1]+D[1]*u+N[1]*o]
function more(k,ground,p,data){
  const T=builder(k,ground,{stone:STONE,roof:TILE,white:WHITE,trim:'#a89a86',timber:DARKWOOD,shutter:['#33322f','#f0ece2'],bar:'#463f38'}),{m,R,B,u:use,item,P,wall,row,house,chevron,stack,pane,loose,block,F,spot,sides}=T,rub={ink:STONE,kind:RUBBLE},E=(a,b)=>F(at(...a),at(...b)),Y=(a,o,y)=>P(at(a,o),y)
  const hole=(f,u,y,w,h,back='dark',deep=.6)=>[[f.at(u),y,'rect',w,h,deep,back]],three=(f,u,y,w=1.8,h=1.35,o)=>pane(f,u,y,w/(o?.n||3),h,{n:3,bars:[1,3],ink:FRAME,frame:.13,...o}),two=(f,u,y,w=1.35,h=1.45,o)=>pane(f,u,y,w/2,h,{n:2,bars:[1,3],ink:FRAME,frame:.13,...o})
  data.around.trees=data.around.trees.filter(([x,z])=>!within([[-23,2],[-14,-10],[-8,-21],[18,-7],[21,22],[4,32],[-3,39],[-21,18]],x,z))
  // Large stones at a corner; the face starts there (u = 0) or ends there.
  const quoins=(f,u,y0,y1,way=1)=>loose('#a39a8a',ASHLAR,()=>{for(let y=y0,i=0;y<y1;y+=.55,i++){const w=i%2?1:.6;block(f,way>0?u:u-w,way>0?u+w:u,y,y+.48,.05)}})
  item(['Keep','Bergfried'],['Count Hugo of Montfort had the tower built about 1228. After a fire in 1695 its top got the present form, and the little onion turret followed about 1780.','Graf Hugo von Montfort ließ den Turm um 1228 bauen. Nach einem Brand von 1695 bekam er seinen heutigen Abschluss, um 1780 folgte das Türmchen mit der Zwiebelhaube.'],()=>{
    const r=[at(1.6,-14.2),at(13,-14.2),at(13,-25.8),at(1.6,-25)],fs=sides(r)
    fs.forEach((f,i)=>{const L=f.long,ops=[.13,.38,.62,.87].flatMap(t=>hole(f,L*t,36.1,.95,1.9,'dark',.8));wall(f,37.95,i===3?[...ops,...hole(f,L*.45,28.6,.3,.8),...hole(f,L*.55,12,.35,1)]:i===0?[...ops,...hole(f,L*.62,29.6,.35,1.1)]:i===2?[...ops,...hole(f,L*.4,22,1.3,.8)]:ops,{ink:WHITE,kind:PLASTER})
      // The plaster ends where the bare field stones begin; low on the walls towards the court it reaches down to the roof.
      if(i)use({ink:'#918a7e',kind:RUBBLE},()=>{const top=[27.6,28.4,28.1][i-1];k.plate(k.frame?.(0,0,0)??frameOf(f),[[-L/2,4],[L/2,4],[L/2,top],[L/4,top-.6],[0,top+.3],[-L/4,top-.2],[-L/2,top]],[],.12)})
      quoins(f,0,i?6:26,35.4,1);quoins(f,L,i?6:26,35.4,-1)
      loose('#3a322c',WOOD,()=>[.13,.38,.62,.87].forEach(t=>{const c=L*t;block(f,c-.47,c+.47,36.1,36.75,-.3,-.4)}))})
    const [cx,cz]=[-12.4,1.1];R.slates(r,38.05,[[cx,cz,42]],{over:.65});stack(...at(4.6,-16.6),123,39.4,42.6,.8,.7,'#b0705c')
    // Belfry of boards and the onion of shingles.
    const oct=T.arc(cx,cz,1.95,360,0,8);use({ink:'#5b4c40',kind:WOOD},()=>k.solid(oct,40.4,42.6));loose('#2c2825',PLAIN,()=>oct.forEach((q,i)=>{const f=F(q,oct[(i+1)%8]);block(f,f.long*.3,f.long*.7,41.65,42.3,.04)}))
    m.cupola(cx,cz,[[2.75,42.35],[2.3,42.75],[1.5,43.2],[1,43.45],[1.05,43.7],[1.5,44.1],[1.72,44.7],[1.55,45.3],[1.05,45.8],[.5,46.3],[.2,47],[.03,47.7]],{n:16,ink:'#6d6358',kind:SLATE});k.beam([cx,47.5,cz],[cx,49.4,cz],.07)
    loose('#c8a552',PLAIN,()=>{block(F([cx-1,cz],[cx+1,cz]),.9,2,48.9,49.15,.02,-.02);k.ball?.(cx,48.2,cz,.16)})
  })
  item(['Palace','Palas'],['The great dwelling house rose about 1232, at first joined to the keep only by a wooden bridge. Lucerne enlarged it from 1485, and the bailiffs of Glarus lived here from 1517 to 1798.','Das große Wohnhaus entstand um 1232 und war zuerst nur durch einen hölzernen Steg mit dem Bergfried verbunden. Luzern vergrößerte es ab 1485, und von 1517 bis 1798 wohnten hier die Landvögte von Glarus.'],()=>{
    const south=E([0,0],[28,0]),east=E([28,0],[26.6,-25.5]),north=E([26.6,-25.5],[13,-25]),west=E([0,-14.4],[0,0]),s=south
    // Front to the lake: its upper edge follows the lower roof at the left end.
    const arched=[[s.at(15.4),21.9,'round',1.5,2.5,.12,'door']],hatch=[...hole(s,11.2,16.3,1.45,1.35),...hole(s,11.2,14.4,1.45,1.45)]
    wall(s,25.9,[...three(s,7.8,22.9),...three(s,11.7,22.9),...arched,...three(s,20.1,22.9),...three(s,24.2,22.9),...hole(s,3.9,20.8,.6,.75),...three(s,2.5,17.9,1.5,1.25),...three(s,10.2,18.8,1.8,1.45),...three(s,16.1,18.8,1.8,1.4),...three(s,20.4,18.8,1.8,1.4),...three(s,24.6,18.8,1.7,1.4),
      ...pane(s,2.6,15.3,.7,1.45,{n:3,bars:[1,3],ink:RED,frame:.2}),...two(s,8.8,14.8),...hatch,...two(s,12.95,14.8),...two(s,15.4,14.8),...three(s,20.4,14.8,2,1.45),...three(s,23.4,14.8,2.6,1.45,{n:4}),...pane(s,9.1,11.3,1,1.6,{kind:'segment',ink:FRAME}),...pane(s,21.9,11,1.1,1.6,{kind:'segment',ink:FRAME}),...hole(s,2.7,10.5,.45,.7),...hole(s,10.6,10.3,.3,.45),...hole(s,10,7.4,.22,1.2),...hole(s,14.8,7.4,.22,1.1),...[5.4,6.7,8.2,9.6,18.4,20,22.4].flatMap(u=>hole(s,u,18.05,.22,.28,'dark',.3)),
      [s.at(2.2),6.9,'round',1.75,2.9,.8,'door']],{ink:WHITE,top:[[28,25.9],[7,25.9],[3.7,23.2],[0,20.4]]})
    quoins(s,0,6,12,1);quoins(s,4.7,6.4,17.6,1);quoins(s,28,4,14,-1)
    // The closed window with the arms of the Werdenbergs, the painted coat of arms, and two sundials round the corner.
    loose('#2f2e2c',PLAIN,()=>front(s,[[14.65,21.9],[16.15,21.9],[16.15,23.6],[15.9,24.15],[15.4,24.4],[14.9,24.15],[14.65,23.6]],.05));loose('#f0ece2',PLAIN,()=>{for(const y of [22.2,22.9,23.55]){k.quad(spot(s,14.65,.07,y),spot(s,15.4,.07,y+.4),spot(s,15.4,.07,y+.65),spot(s,14.65,.07,y+.28));k.quad(spot(s,15.4,.07,y+.4),spot(s,16.15,.07,y),spot(s,16.15,.07,y+.28),spot(s,15.4,.07,y+.65))}})
    loose('#c9a25a',PLAIN,()=>{for(let i=-3;i<=3;i++)k.beam(spot(s,13.6+i*.08,.05,20.3),spot(s,13.4+i*.36,.05,21.9-Math.abs(i)*.12),.24,.03)});loose('#8f3f34',PLAIN,()=>block(s,13.4,13.8,19.7,20.4,.05));loose('#3b3a38',PLAIN,()=>front(s,[[12.75,18.3],[13.9,17.05],[15.05,17.7],[14.9,18.4],[14.1,19.65],[13.2,19.55]],.03));loose('#f1eee6',PLAIN,()=>front(s,[[12.95,18.3],[13.92,17.25],[14.85,17.8],[14.72,18.35],[14,19.45],[13.3,19.38]],.05));loose('#2f2e2c',PLAIN,()=>{for(const [a,b,c,d] of [[13.5,19,14.5,18.55],[13.35,18.5,14.45,18.05],[13.75,19.1,13.6,17.9],[14.2,18.95,14.1,17.75]])k.beam(spot(s,a,.08,b),spot(s,c,.08,d),.17,.03)})
    const dial=(f,u,y,from,to,r)=>{const fan=(a,b)=>Array.from({length:13},(_,i)=>{const t=(from+(to-from)*i/12)/57.3;return [u+Math.sin(t)*a,y-Math.cos(t)*b]});loose('#c99a4b',PLAIN,()=>front(f,[[u,y],...fan(r,r)],.03));loose('#4a5265',PLAIN,()=>front(f,[[u,y],...fan(r*.8,r*.8)],.05));loose('#c99a4b',PLAIN,()=>front(f,[[u,y],...fan(r*.42,r*.42)],.07));loose('#8f3a30',PLAIN,()=>front(f,[[u,y],...fan(r*.3,r*.3)],.09))}
    dial(s,2.3,14.9,-88,72,2.15);dial(west,12.6,14.9,-60,86,1.9)
    const ch=(f,u,y,w=1,h=1.45)=>{chevron(f,u,y,w,h,.6);return pane(f,u,y,w,h,{ink:FRAME,bars:[2,3]})}
    wall(west,20.4,[...[2.2,5.6,9.6,12.9].flatMap(u=>ch(west,u,17.6)),...[2.2,5.6,9.6].flatMap(u=>ch(west,u,14.6)),...pane(west,12.4,15.4,1,1.35,{ink:FRAME}),...pane(west,4.2,8.2,.62,1.2,{n:3,ink:'#54443a'}),...hole(west,7.2,6.8,1.1,2.1,'door'),...hole(west,10.6,11,.5,.7)],{ink:WHITE})
    wall(east,25.9,[...[3,7.6,12.4,17,21.6].flatMap(u=>three(east,u,22.9,1.6)),...[5,12,19].flatMap(u=>two(east,u,18.8)),...[8.4,15.6].flatMap(u=>two(east,u,14.8)),...[4,11,18].flatMap(u=>hole(east,u,9.6,.25,1.1))],{ink:WHITE});wall(north,25.9,[...[3,7,10.8].flatMap(u=>two(north,u,22.9)),...[4.4,9].flatMap(u=>two(north,u,18.6)),...hole(north,6,11,.3,1)],{ink:WHITE})
    quoins(east,0,3,16,1);quoins(east,east.long,3,16,-1)
    // Roofs: a steep hipped roof with a short ridge, and a lower one to the south-west that slips under it.
    const A=[16.8,-7.6,36.3],Z=[15.3,-13.7,36.3],w=.45,mid=at(16,-11),slab=(...c)=>{const q=c.map(([a,o,y])=>Y(a,o,y));R.up(q);k.polygon(q.map(([x,y,z])=>[x,y-.18,z]).reverse())}
    use({ink:TILE,kind:SLATE},()=>{slab([6.8,w,25.7],[28.4,w,25.7],A);slab([28.4,w,25.7],[27.1,-26,25.7],Z,A);slab([27.1,-26,25.7],[13,-25.7,25.7],[13,-14,36],Z);slab([13,-14,36],[3.4,-14.6,25.75],[3.4,-7,24.5],Z);slab([3.4,-7,24.5],[3.4,w,23.05],[6.8,w,25.7],A);slab([3.4,-7,24.5],A,Z);slab([-.5,w,19.95],[4,w,23.1],[4,-14.6,23.6],[-.5,-14.6,20.4])})
    loose(TILE,PLAIN,()=>{for(const [a,b] of [[A,Z],[A,[28.4,w,25.7]],[Z,[27.1,-26,25.7]],[A,[6.8,w,25.7]]])k.beam(Y(a[0],a[1],a[2]+.04),Y(b[0],b[1],b[2]+.06),.3,.18)});loose(DARKWOOD,WOOD,()=>k.quad(Y(3.5,-14.2,23.2),Y(3.5,.2,22.7),Y(3.5,.2,23.2),Y(3.5,-14.2,25.6)))
    R.vane(...at(16.8,-7.6).flatMap((v,i)=>i?[36.3,v]:[v]),2.4);R.vane(...at(15.3,-13.7).flatMap((v,i)=>i?[36.3,v]:[v]),2);stack(...at(18.2,-6.6),33,34.6,37.6,.75,.7,'#b0705c');stack(...at(1.8,-8.6),33,21.4,24.2,.7,.6,'#b0705c');R.gaube(s,13.6,27.7,2.2,.7,[25.8,36.3,7.6],1)
    // Low plinth with steps along the front.
    use(rub,()=>k.solid([s.at(.6,.05),s.at(28,.05),s.at(28,1.2),s.at(.6,1.2)].reverse(),3,6.45));loose('#a39a8a',ASHLAR,()=>{for(const i of [0,1,2])block(s,.9-.0,3.6,6.4-i*.2,6.95-i*.2,1.2+i*.35,0)})
  })
  item(['Gates and outbuildings','Tore und Nebenbauten'],['The way in leads through a gate in the old ring wall below the keep and a pointed arch into the court. The barn beside it leans on the wall with its battlements.','Der Weg führt durch ein Tor in der alten Ringmauer unter dem Bergfried und durch einen Spitzbogen in den Hof. Die Scheune daneben lehnt sich an die Mauer mit ihren Zinnen.'],()=>{
    // Outer gate and the wall along the way.
    const g=F([-20.9,2.6],[-24.8,11.6]);use(rub,()=>{k.solid([g.at(0,0),g.at(g.long,0),g.at(g.long,-1.1),g.at(0,-1.1)],4.6,11.4,{openings:[]})});loose('#a59a88',ASHLAR,()=>arch(g,6.4,6.7,2.1,2.9,.12));loose('#4a372a',WOOD,()=>front(g,archOf(6.4,6.7,1.9,2.8),.1))
    const w1=F([-24.8,11.6],[-17.4,17.8]);use(rub,()=>k.solid([w1.at(0,0),w1.at(w1.long,0),w1.at(w1.long,-.8),w1.at(0,-.8)],4.6,8.9))
    // Barn: a shed roof that falls from the battlements to the way.
    const b=[[-17.4,18],[-9.2,26.4],[-5.2,21.8],[-13.2,14.6]],[bw,bs,bn,be]=sides(b)
    T.front(k,bw,[[0,3],[bw.long,3],[bw.long,14.6],[0,14.6]],[[1.6,2.6],[4.2,5.6],[6.8,8.6]].flatMap(([u])=>hole(bw,u,12.6,.7,.9,'open')))
    use(rub,()=>{wall(bw,14.8,[...hole(bw,2.4,12.4,.55,.8),...hole(bw,5.8,12.4,.55,.8),...hole(bw,9.2,12.4,.55,.8),...hole(bw,6,6.6,1.6,2.6,'door')],rub);wall(bs,14.4,hole(bs,3,8.4,.6,.8),{...rub,top:[[bs.long,11.2],[0,14.4]]});wall(bn,11.2,[...hole(bn,2.4,6.6,1.1,2.1,'door'),...pane(bn,5.4,7.4,.6,1.3,{n:3,ink:'#54443a'}),...hole(bn,8.8,7.6,.8,.9)],{ink:WHITE,kind:PLASTER});wall(be,11.2,[],{...rub,top:[[be.long,14.4],[0,11.2]]})})
    use({ink:TILE,kind:SLATE},()=>{const o=T.grow(b,.45),q=[[...o[0],14.8],[...o[1],14.8],[...o[2],11],[...o[3],11]].map(([x,z,y])=>[x,y,z]);R.up(q);k.polygon(q.map(([x,y,z])=>[x,y-.15,z]).reverse())})
    // Pointed arch between barn and palace.
    const a=F([-4.6,22.4],[-.6,18]),A=[[1.1,6],[1.1,8.4],[1.5,9.5],[2.2,10.3],[3,10.7],[3.8,10.3],[4.5,9.5],[4.9,8.4],[4.9,6]],arcWall=(f,flip)=>{const L=f.long,x=v=>flip?L-v:v,q=A.map(([v,y])=>[x(v),y]);if(flip)q.reverse();const s=[[0,5],...q.length?[[q[0][0],5],...q,[q.at(-1)[0],5]]:[],[L,5],[L,12.2],[0,12]];front(f,s,0)};const back=F(a.at(a.long,-1.1),a.at(0,-1.1));use(rub,()=>{arcWall(a,false);arcWall(back,true);k.quad(spot(a,0,0,12),spot(a,a.long,0,12.2),spot(a,a.long,-1.1,12.2),spot(a,0,-1.1,12));A.slice(1).forEach(([v,y],i)=>{const [u,w]=A[i];k.quad(spot(a,u,-1.1,w),spot(a,v,-1.1,y),spot(a,v,0,y),spot(a,u,0,w))})})
    // The low house at the corner of the terrace, with battlements towards the court.
    house([[-8.6,27],[-2.4,36.6],[4,30.8],[-4.6,22.8]],[11,10.8,10.6,11.2],[[-6.2,25.2],[-.6,31.6],13],{own:[0,1,1,0],ink:STONE,kind:RUBBLE,ops:{2:f=>[...hole(f,2.6,7.6,.6,.9),...hole(f,6,7.6,.6,.9),...hole(f,9.2,6.4,1.2,2.2,'door')],0:f=>[...hole(f,3,8,.5,.8),...hole(f,7.6,8,.5,.8)]}})
  })
  item(['Court and terraces','Hof und Rebberg'],['The court opens towards the lake. Vines grow on the slope below the wall, as they have for centuries, and the timber houses of the little town of Werdenberg stand at the foot.','Der Hof öffnet sich zum See. Am Hang unter der Mauer wachsen seit Jahrhunderten Reben, und am Fuß stehen die Holzhäuser des Städtchens Werdenberg.'],()=>{
    for(const [q,y0,y1] of [[[[3.8,31],[8,28.4],[12.6,25.2],[17,23.6],[21,23]],-2,7.5],[[[21,23],[21.4,14],[20.6,5]],0,6.8],[[[-21,43],[-12,40.6],[-3,37.6],[-2,36.4]],1.5,8]])for(let i=1;i<q.length;i++){const f=F(q[i-1],q[i]);use(rub,()=>k.solid([f.at(-.1),f.at(f.long+.1),f.at(f.long+.1,-.7),f.at(-.1,-.7)],y0,y1))}
    // Rows of vines on both sides of the long slope.
    loose('#66803a',LEAVES,()=>{for(let j=0;j<9;j++)for(let i=0;i<13;i++){const t=i/13,s=(i+.86)/13,q=v=>[6+j*3.1+v*(46-j*1.5),38+j*3.4-v*(27-j*.4)],a=q(t),b=q(s);k.beam([a[0],ground(...a)+.75,a[1]],[b[0],ground(...b)+.75,b[1]],.55,1.1)}for(let j=0;j<5;j++)for(let i=0;i<9;i++){const q=v=>[-28+v*30,46+j*2.6-v*6],a=q(i/9),b=q((i+.85)/9);k.beam([a[0],ground(...a)+.75,a[1]],[b[0],ground(...b)+.75,b[1]],.55,1.1)}})
    // Fountain basin, benches and the two flags in front of the palace.
    const [fx,fz]=[4,24.4];use({ink:'#9a9387',kind:ASHLAR},()=>k.solid(T.arc(fx,fz,1.3,360,0,14),5.8,6.75));for(const [u,c] of [[1.2,['#3f7a4d','#f0ece2']],[8.2,['#b23a34','#f0ece2']]]){const q=at(u,4);T.flags(q[0],q[1],6,9.5,c,150,1.4,4.4)}
    for(const [x,z,s] of [[24,-8,1.1],[27,10,1.35],[28,18,1.3],[-23.6,-14,1.2],[-19,-19,1.1],[-25,24,.9]])p.tree(x,z,s)
    for(const [x,z,t,c] of [[9,12,60,'#7a4f45'],[10,13.2,230,'#4b6178'],[-1,24,140,'#5a6a4c'],[14,2,300,'#6b5b80']])p.person(x,z,t,{coat:c})
  })
  function front(f,shape,o=0){T.front(k,{...f,at:(u,q=0)=>f.at(u,q+o)},shape,[])}
  function archOf(u,y,w,h){const r=w/2;return [[u-r,y],[u+r,y],...Array.from({length:9},(_,i)=>{const t=Math.PI*i/8;return [u+Math.cos(t)*r,y+h-r+Math.sin(t)*r]})]}
  function arch(f,u,y,w,h,out){const r=w/2+.2;for(let i=0;i<9;i++){const a=Math.PI*i/9,b=Math.PI*(i+1)/9;k.beam(spot(f,u+Math.cos(a)*r,out/2,y+h-w/2+Math.sin(a)*r),spot(f,u+Math.cos(b)*r,out/2,y+h-w/2+Math.sin(b)*r),.42,out)}for(const s of [-1,1])block(f,u+s*r-.2,u+s*r+.2,y,y+h-w/2,out)}
  function frameOf(f){const [x,z]=f.at(f.long/2,.06);return {x,z,ux:f.d[0],uz:f.d[1],nx:f.n[0],nz:f.n[1]}}
}
export const castle=inValley(town,{river:-37,vines:10},{
  id:'werdenberg',name:['Werdenberg Castle','Schloss Werdenberg'],place:['Grabs, Canton of St. Gallen','Grabs, Kanton St. Gallen'],spot:[9.46166,47.16849],zero:480,survey:60,office:'ch',themes:[['A',['Switzerland','Schweiz']],['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[WHITE,PLASTER],trim:'#a89a86',roof:[TILE,SLATE],finial:0,loose:true},
  clear:(x,z)=>within([[-30,-8],[-10,-26],[24,-12],[62,10],[40,64],[4,60],[-34,62]],x,z),
  mini:{view:[[0,17,3],130,12,125],foot:-4},table:[-1,6,30,125],
  more(k,ground,p,data){more(k,ground,p,data)},
  about:['Outlines and heights of walls and roofs were read from the surface model and aerial pictures of swisstopo, to about half a metre. Windows, sundials, coat of arms and gates are drawn by hand after photographs. The front to the north-east stands behind trees, so its windows are partly estimated. The rooms are not shown.','Umrisse und Höhen von Mauern und Dächern sind aus dem Oberflächenmodell und den Luftbildern von swisstopo gelesen, auf etwa einen halben Meter genau. Fenster, Sonnenuhren, Wappen und Tore sind von Hand nach Fotografien gezeichnet. Die Nordostseite steht hinter Bäumen, ihre Fenster sind deshalb teilweise geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The castle, a museum of the canton of St. Gallen.','Das Schloss, heute ein Museum des Kantons St. Gallen.']]],
  home:[[1,18,4],148,8,92],
  sights:[[['Front to the lake','Front zum See'],[8,17,7],123,2,52,null,[120,36]],[['Sundials and coat of arms','Sonnenuhren und Wappen'],[1,14,16],150,4,24],[['Onion roof of the keep','Zwiebelhaube des Bergfrieds'],[-12,40,1],170,6,32],[['Gate below the keep','Tor unter dem Bergfried'],[-19,14,5],238,5,22,null,[238,18]],[['From above','Von oben'],[0,10,8],160,55,90]],
  story:[
    ['Count Hugo of Montfort probably began the castle with its keep about 1228. A branch of his family soon called itself counts of Werdenberg.','Wohl Graf Hugo von Montfort begann die Burg um 1228 mit dem Bergfried. Ein Zweig seiner Familie nannte sich bald Grafen von Werdenberg.'],
    ['The castle was pledged in 1404 and changed hands several times. In 1517 Glarus bought the county for 21,500 guilders and ruled it through a bailiff until 1798.','1404 wurde die Burg verpfändet und wechselte danach mehrmals den Besitzer. 1517 kaufte Glarus die Grafschaft für 21.500 Gulden und regierte sie bis 1798 durch einen Landvogt.'],
    ['In 1695 a fire burnt out the keep and destroyed the roof of the palace. The Hilty family bought the castle in 1835, and Frieda Hilty gave it to the canton in 1956.','1695 brannte der Bergfried aus, und das Dach des Palas wurde zerstört. 1835 kaufte die Familie Hilty das Schloss, und Frieda Hilty schenkte es 1956 dem Kanton.']],
  sources:[['burgenwelt.org: Werdenberg','https://www.burgenwelt.org/schweiz/werdenberg/object.php']]
})
