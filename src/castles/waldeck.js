import {drum,side} from './facade.js'
import {crafts} from './hesse.js'
import {arc,ASHLAR,BRICK,CLOTH,COBBLE,DARK,GLASS,LEAVES,PAVING,PLAIN,PLASTER,ROCK,RUBBLE,SLATE,TILES,TURF,within,WOOD} from './kit.js'
import {F,leaves,spot} from './timber.js'
import {pave} from './survey.js'
import town from './towns/waldeck.js'
import {inValley} from './valley.js'

// Schloss Waldeck above the Edersee. Outlines and heights from the survey of Hesse, fronts read in two aerial photographs that were solved
// as cameras, and in views from the court. The survey cuts its houses off on the rock, so the castle is drawn by hand on their outlines.
// x to the east, z to the south, both in metres. Level 0 is 400 m; the upper court lies at 15 to 17, the lake at -156.
const STONE='#d9cfbf',STONE2='#d4c7b4',BRICKY='#d6bcab',TRIM='#c9c1b2',ROOF='#606773',WHITE='#efece3',YELLOW='#eadcae',RED='#b98273',BOARDS='#3c3937',OAK='#57493d',GREY='#c2bdb2',COPPER='#86b39c',FLAG='#ad8a80',COURT='#a39a8f'
const LEVELS=[[-20,-6,14.8],[-7,6,15.8],[0,14,16.2],[-43,2,16.9],[-27,13,16.2],[15,10,16],[-38,12,16.6]]
/** Height of the upper court, between the places measured. */
const yard=(x,z)=>{let s=0,w=0;for(const [a,b,y] of LEVELS){const q=1/((a-x)**2+(b-z)**2+4)**1.5;s+=q*y;w+=q}return s/w}
// The rock from the lower gate round by the south: upper edge x, z, height, then its foot.
const CLIFF=[[-58.6,-3.4,11,-61.5,-4.5],[-59.7,.6,13.6,-63.4,2.5],[-55.3,6.6,14,-59.4,9.4],[-50,13.4,14,-55,16.4],[-45.8,19.4,13.8,-51,23.4],[-43.6,25,15.4,-46.4,29],[-38.6,28.6,17,-41,32.4,5],[-34.6,29.3,17.4,-37,34.4,5.6],[-31.6,29,10,-33,35.6,2],[-26,31.2,7.4,-27,36.8],[-21,32.1,10.5,-21.4,37],[-17.4,32.7,14.6,-17.6,37.5],[-12,33,15.2,-13,38.6],[-5,33.5,14.6,-5,39.8],[1,33.6,13.2,1.6,41],[7,33,14.4,8.6,40],[13,32.9,12.2,15,39],[19,32.8,13.4,21.4,37.6],[22.6,32.4,12,27.4,34],[27,27.2,12.4,33.6,28.6],[31.2,23,12.4,37,20.6],[33.6,17.4,12,38.2,13],[32.4,11.6,11,37.8,7.6],[31.4,7.4,8.4,35.6,3.2]]
const BASTION=[[22.4,32.4],[23.4,30.5],[27,27.2],[29.4,25.1],[31.2,23],[32.7,20.4],[33.6,17.6],[33.4,14.6],[32.3,11.8],[31.6,9]]
const FOOT=[...CLIFF.slice(2).map(c=>[c[3],c[4]]),[36,-4],[30,-7],[22,-9],[-20,-29],[-40,-38],[-55,-38],[-58,-14],[-78,-14],[-78,4],[-66,8]]

function more(k,ground,p){
  const c=crafts(k,ground,{stone:STONE,trim:TRIM,roof:ROOF,clad:ROOF,bar:'#e9e7e0',red:RED}),{m,a,loose,block,win}=c,{wall,slab}=a
  const slate={ink:ROOF,kind:SLATE},rubble={ink:STONE,kind:RUBBLE},white={ink:WHITE,kind:PLASTER},P=([x,z],y)=>[x,y,z],sides=r=>r.map((q,i)=>F(q,r[(i+1)%r.length]))
  const item=(name,text,draw)=>k.using({item:{name,text}},draw)
  /** Cross windows of white wood in grey stone frames. */
  const tall=(f,u,y,h=2.3)=>win(f,u,y,2,.52,h,{across:.62,ink:GREY,bars:[1,3]}),small=(f,u,y,w=.5,h=.8,o)=>win(f,u,y,1,w,h,{ink:GREY,frame:.1,bars:[2,2],...o}),dark=(f,u,y,w,h,o)=>m.pane(f,u,y,w,h,{ink:'#4a4d52',frame:.08,bars:[1,2],bar:'#4a4d52',deep:.22,...o}),slit=(f,u,y,h=1.3,w=.24)=>m.slit(f,u,y,h,w)
  const pipe=(f,u,y0,y1,ink='#5b5f63')=>loose(ink,PLAIN,()=>{const [x,z]=f.at(u,.14);k.cone(x,z,.07,.07,y0,y1,6)})
  const gables=(f,us,y,d,o)=>{for(const u of us)a.dormer(f,u,y,d,{w:1.1,h:1.2,ink:WHITE,kind:'gable',roof:slate,...o})}
  const thick=(line,w)=>{const f=line.slice(1).map((q,i)=>F(line[i],q)),n=line.map((_,i)=>{const g=f[Math.max(0,i-1)].n,h=f[Math.min(f.length-1,i)].n,x=g[0]+h[0],z=g[1]+h[1],l=Math.hypot(x,z);return [x/l,z/l]});return [...line,...line.map((q,i)=>[q[0]-n[i][0]*w,q[1]-n[i][1]*w]).reverse()]}
  /** A wall w thick behind a line that is seen from the right side, with a coping. */
  const stretch=(line,y0,y1,{ink=STONE2,kind=RUBBLE,w=.7,cope=TRIM,ops=[]}={})=>{k.using({ink,kind},()=>k.solid(thick(line,w),y0,y1,{openings:ops}));if(cope){const r=thick(line.map((q,i)=>{const f=F(line[Math.max(0,i-1)],line[Math.max(1,i)]);return [q[0]+f.n[0]*.06,q[1]+f.n[1]*.06]}),w+.12);loose(cope,PLAIN,()=>k.solid(r,y1,y1+.16))}}
  const ivy=(f,list,inks=['#55713a','#627f42','#4b6534'])=>{for(const [u,y,r] of list)for(let i=0;i<Math.ceil(r*r*6);i++)loose(inks[i%inks.length],LEAVES,()=>{const t=i*2.4,q=r*Math.sqrt(i/r/r/6);leaves(k,f,u+Math.cos(t)*q,y+Math.sin(t)*q,i)})}

  // ---------------------------------------------------------------- North wing
  item(['Wildungen Wing','Wildunger Flügel'],['The counts of the Wildungen line built this wing between 1500 and 1577, when two lines of the family shared the castle. A fire damaged it in 1940. After the war it was rebuilt for the hotel.','Die Grafen der Wildunger Linie bauten diesen Flügel zwischen 1500 und 1577, als sich zwei Linien der Familie die Burg teilten. 1940 beschädigte ihn ein Brand. Nach dem Krieg wurde er für das Hotel wieder aufgebaut.'],()=>{
    const Q=[[-25.8,-10.9],[22.65,13.05],[29,.2],[-21.5,-24.8]],[S,E,N,W]=sides(Q),cut=17.2,s=7.4/7.17
    const ops=[...[3.95,9.25,14.45,19.7,24.2,32.85,36.95].flatMap(u=>tall(S,u,22.05)),...[3.95,9.2,32.85].flatMap(u=>tall(S,u,17.65)),...win(S,14.4,18.95,3,.42,.9,{ink:GREY,bars:[1,1]}),...win(S,19.7,18.95,3,.5,.9,{ink:GREY,bars:[1,1]}),...[[.5,23.9],[.55,21.5],[.55,19.1]].flatMap(([u,y])=>small(S,u,y))]
    wall(S,cut,25,ops,{ink:YELLOW,kind:PLASTER})
    wall(S,13,cut,[[S.at(3.9),15.25,'round',1,1.7,.35,'door'],...small(S,1.45,15.95,.5,.7),[S.at(19.7),15.95,'rect',2.6,1.1,1.4,'dark'],[S.at(14.4),15.75,'rect',1.25,1.4,.3,'door']],{ink:STONE2,kind:RUBBLE})
    loose(GREY,PLAIN,()=>{m.arch(S,3.9,15.25,16.45,.5,.2,.07,8);block(S,13.6,13.78,15.75,18.2,.08);block(S,15.02,15.2,15.75,18.2,.08);block(S,13.55,15.25,18.1,18.32,.12);block(S,0,S.long,20.62,20.8,.1);block(S,0,S.long,24.72,25,.22)})
    loose('#3a332d',PLAIN,()=>block(S,13.8,15,17.1,18.1,.04));pipe(S,11.9,15.4,24.9);pipe(S,30.5,15.4,24.9);pipe(S,.1,14.8,24.9)
    // The canopy of green copper over the entrance.
    slab([spot(S,17.7,2.1,17.85),spot(S,21.3,2.1,17.85),spot(S,21.3,0,18.65),spot(S,17.7,0,18.65)],{ink:COPPER,kind:PLAIN,thick:.1});loose('#4d4a45',PLAIN,()=>{for(const u of [17.9,21.1]){const [x,z]=S.at(u,1.9);k.cone(x,z,.07,.07,yard(x,z)-.1,17.9,6)}block(S,17.8,21.2,17.7,17.86,2.05,1.95)})
    // The front to the north: two rows of cross windows, narrow slits, a ledge above the rock.
    const g=u=>u+3.45,top=[2.2,7.4,13.8,18.2,21.8,27.3,37.6,46.6],second=[2.2,7.5,18.3,27.2,37.8,46.4]
    wall(N,2,25,[...top.flatMap(u=>tall(N,g(u),22.2)),...second.flatMap(u=>tall(N,g(u),17.4,2.4)),...[2,8.2,16,23.6,31.3,39.1,47.3].flatMap(u=>slit(N,g(u),12.7,1.4,.34)),...[33,42.2].flatMap(u=>small(N,g(u),18.4,.6,1))],rubble)
    loose(TRIM,PLAIN,()=>{block(N,0,N.long,16.5,16.72,.14);block(N,0,N.long,10.4,10.65,.3,-.1,.12);block(N,0,N.long,24.72,25,.22)});loose('#b3a58f',RUBBLE,()=>block(N,0,N.long,2,10.4,.28));for(const u of [4.4,19.6,32.4])pipe(N,g(u),8.5,24.9)
    k.using({ink:'#a59c8e',kind:ROCK,loose:true},()=>{for(let u=2;u<50;u+=2.6){const [x,z]=N.at(u,.3),y=ground(x,z),r=.9+k.roll()*.7;k.solid(arc(x,z,r,u*9,u*9+360,6),y-2,y+.6+k.roll()*1.7,{out:r*.4})}})
    ivy(N,[[50,15,1.8],[51.5,19,1.9],[53,22,2],[49.5,18.5,1.4],[53.5,16,1.9],[52,12.5,1.8],[48,21,1.2],[54.5,13,1.7],[50.5,23,1.2]],['#9a4a41','#b0603f','#7f4038'])
    // Glass over the steps at the west end.
    {const u0=g(41.6),u1=g(47.5),y=ground(...N.at(u0,2));loose('#5a6064',PLAIN,()=>{for(let i=0;i<=6;i++){const u=u0+(u1-u0)*i/6;k.beam(spot(N,u,.1,y+5),spot(N,u,3,y+3.6),.07,.1)}for(const u of [u0,u1])for(const o of [3])k.beam(spot(N,u,o,y-.3),spot(N,u,o,y+3.6),.09);k.beam(spot(N,u0,3,y+3.6),spot(N,u1,3,y+3.6),.1)});k.using({ink:'#8fa0a8',kind:GLASS,loose:true},()=>k.quad(spot(N,u0,3,y+3.6),spot(N,u1,3,y+3.6),spot(N,u1,.1,y+5),spot(N,u0,.1,y+5)))}
    wall(E,6,25,[],{...rubble,ring:[[0,6],[E.long,6],[E.long,25],[E.long/2,32.3],[0,25]],ops:[]});
    for(const [u,y] of [[11,23.2],[7.2,28]])loose('#363e45',GLASS,()=>block(E,u-.45,u+.45,y,y+1.3,.05))
    wall(W,6,25,[],{...white,ring:[[0,6],[W.long,6],[W.long,25],[W.long/2,32.3],[0,25]]})
    a.house(Q,{e:25,r:32.4,skip:[0,1,2,3],ends:['gable','gable'],over:.5,verge:.1,roof:slate,plate:null})
    const d=y=>(y-25)/s;gables(S,[1.65,4.3,6.9,9.5,12.3,15.1,17.8,20.1,22.7,25.1,31.1,33.8,36.3],26.35,d);gables(S,[1.4,6.7,12.6,18.7,24.6,30.2,36.1],29.35,d,{w:.75,h:.8})
    const nu=x=>(29-x)/(50.5/N.long);gables(N,[-18.5,-16,-14,-11.5,-9,-6.5,-4,-1.9,.2,2.3,5.6,7.8,10.2,12.5,15,17.4,19.3,21.8,24.2].map(nu),26.35,d);gables(N,[-17,-11,-5,1,7,12,17,22].map(nu),29.35,d,{w:.75,h:.8})
    const R=F([-22.9,-17.2],[26.1,6.8]);for(const [u,o,l,w,h] of [[7.2,1.1,1.1,.9,34],[16.6,.8,.9,.9,33.9],[17.6,-.9,1.2,.8,33.3],[31,-.7,.9,.8,33.9],[42.5,1.3,1,.9,34.1],[46.4,.5,1.3,1,33.8]]){const [x,z]=R.at(u,o);a.chimney(x,z,30,h,{w,l,ink:'#5f6e7d',turn:26})}
    loose('#5f656a',PLAIN,()=>{for(const [u,h] of [[13.2,34.6],[24,35.6]]){const [x,z]=R.at(u);k.cone(x,z,.05,.03,32.3,h,5)}})
  })
  item(['Stair turret','Treppenturm'],['The spiral stair of the north wing. Coats of arms of red sandstone stand above its pointed door.','Die Wendeltreppe des Nordflügels. Über der spitzen Tür sitzen Wappen aus rotem Sandstein.'],()=>{
    const S=F([-25.8,-10.9],[22.65,13.05]),[x,z]=S.at(28.4,-.55),turn=-S.n[0],ring=arc(x,z,2.4,206.3+22.5,206.3+22.5-360,8),y=yard(...S.at(28.4,3))
    k.using({ink:STONE2,kind:ASHLAR},()=>k.solid(ring,13,23.6,{openings:ring.flatMap((q,i)=>{const f=F(q,ring[(i+1)%8]),u=f.long/2,b=Math.atan2(f.n[0],-f.n[1])*57.3;if(Math.abs(b-161)<12){loose(TRIM,PLAIN,()=>{for(const s of [-1,1])block(f,u+s*.62-.09,u+s*.62+.09,y,y+1.7,.08)});loose(RED,PLAIN,()=>{for(const [a0,a1] of [[18.5,20],[21,22.4]]){block(f,u-.55,u+.55,a0,a1,.1);block(f,u-.66,u+.66,a1,a1+.14,.16);block(f,u-.66,u+.66,a0-.14,a0,.14)}});loose('#d9b3a2',PLAIN,()=>{for(const t of [18.6,21.08])for(const e of [-.26,.26]){k.polygon([[-.2,.35],[0,.05],[.2,.35],[.2,.72],[-.2,.72]].map(([p0,q])=>spot(f,u+e+p0,.13,t+q)));block(f,u+e-.12,u+e+.12,t+.78,t+1.02,.15)}});return [[f.at(u),y+.05,'pointed',1.05,2.3,.4,'dark']]}
      if(Math.abs(Math.abs(b)-154)<12&&b<0)return [...small(f,u,17.6,.4,.9),...small(f,u,21.4,.4,.9)];return []})}))
    for(const t of [16.1,20.25,23.35])loose(TRIM,PLAIN,()=>k.solid(arc(x,z,2.52,228.8,228.8-360,8),t,t+.2));a.needle(x,z,[[2.85,23.5],[1.6,25.6],[.01,28.4]],{n:8,turn:228.8,...slate});a.tip(x,28.4,z,.5)
    // The annex with its round gate.
    const f=S.part(23.1,26.2,2.1),b=yard(...f.at(1.5,.5));wall(f,13,17.5,[[f.at(1.55),b,'round',1.5,1.9,.5,'dark']],{ink:STONE2,kind:RUBBLE});loose(GREY,PLAIN,()=>m.arch(f,1.55,b,b+1.15,.75,.28,.07,10));const l=F(f.at(0,-2.1),f.at(0));wall(l,13,17.5,[],{ink:STONE2,kind:RUBBLE,ring:[[0,13],[2.1,13],[2.1,17.5],[0,21.5]]})
    slab([spot(f,-.25,.3,17.25),spot(f,3.1,.3,17.25),spot(f,3.1,-2.1,21.6),spot(f,-.25,-2.1,21.6)],slate)
  })

  // ---------------------------------------------------------------- Keep
  item(['Keep','Bergfried'],['The round keep goes back to the 13th century. Later it held the archive of the princely house and then a water tank.','Der runde Bergfried geht auf das 13. Jahrhundert zurück. Später barg er das Archiv des Fürstenhauses und dann einen Wasserbehälter.'],()=>{
    const [x,z,r]=[13.6,11.4,6.1],look=[[280,17.7],[280,23.3],[280,29.8],[75,30.4]],flats=[[280,1.5],[75,1.5]]
    k.using({ink:STONE,kind:RUBBLE},()=>k.solid(drum(x,z,r,flats,40),12,34.3,{openings:look.flatMap(([b,y])=>{const f=side(x,z,Math.sqrt(r*r-.56),b,1.5);return win(f,.75,y,1,.85,1.7,{ink:GREY,bars:[2,4]})})}))
    loose(TRIM,PLAIN,()=>{k.cone(x,z,r+.16,r+.16,27.4,27.62,40);k.cone(x,z,r+.1,r+.34,33.9,34.3,40)});a.needle(x,z,[[r+.5,34.1],[r*.9,35.4],[r*.45,39.6],[.35,43.3]],{n:40,...slate})
    loose('#7f8894',PLAIN,()=>{for(const b of [30,100,170,240,300])k.solid(arc(x+Math.sin(b/57.3)*4.85,z-Math.cos(b/57.3)*4.85,.34,0,360,4),35.8,36.75)})
    loose(COPPER,PLAIN,()=>{k.cone(x,z,.42,.3,43.1,43.9,10);k.cone(x,z,.12,.1,43.8,44.3,8);k.cone(x,z,.1,.36,44.2,44.5,10);k.cone(x,z,.36,.1,44.5,44.85,10);k.cone(x,z,.05,.04,44.8,46.9,6);k.beam([x-.75,46.3,z+.1],[x+.6,46.3,z-.1],.06,.1)
      k.quad([x-.75,46,z+.1],[x-.15,46,z],[x-.15,46.75,z],[x-.75,46.6,z+.1]);k.quad([x-.15,46,z],[x-.75,46,z+.1],[x-.75,46.6,z+.1],[x-.15,46.75,z])})
  })

  // ---------------------------------------------------------------- South house with the link to the keep
  item(['South house and restaurant','Südbau mit Restaurant'],['The medieval south wing stood here. It was pulled down in 1734. The present building was added for the hotel and looks over the Edersee.','Hier stand der mittelalterliche Südflügel. Er wurde 1734 abgebrochen. Der heutige Bau entstand für das Hotel und blickt über den Edersee.'],()=>{
    const Q=[[.9,32.6],[22.3,32.5],[22.3,21.6],[.9,21.6]],[S,E,N,W]=sides(Q),s=6.1/5.45
    wall(S,11,26.6,[...[2.4,4.65,6.85,9.1,11.35,13.6,15.85,18.05].flatMap(u=>dark(S,u,23.6,1.45,2.05,{bars:[2,2]})),...[4.1,7.6,14.25,17.65].flatMap(u=>tall(S,u,18.7,2.25)),[S.at(14.7),16.55,'rect',.75,.6,.4,'dark']],rubble)
    loose(BRICKY,RUBBLE,()=>{for(const [u,y,w,h] of [[3.2,21.2,4.4,.9],[10.8,15.4,3.6,1.5],[16.5,21.6,3,.7],[1.2,17.4,1.7,1.1],[19.8,17.2,1.9,2.2],[10.6,20.4,2.2,1.2]])block(S,u-w/2,u+w/2,y,y+h,.02)});loose('#55595f',PLAIN,()=>block(S,0,S.long,26.2,26.6,.2));m.quoins(S,0,13,26,{ink:TRIM,w:.7,h:.5});m.quoins(S,S.long,13,26,{ink:TRIM,w:.7,h:.5})
    const gab=[[0,26.6],[5.45,32.65],[E.long,26.6]]
    wall(E,18,22.1,[],rubble);wall(E,22.1,26.5,[1.9,5.45,9].map(u=>[E.at(u),22.15,'rect',3,3.6,2.2,'pane']),{ink:BOARDS,kind:WOOD});loose('#d8cfbe',ASHLAR,()=>{for(const u of [.2,3.67,7.2,10.7]){const [x,z]=E.at(u,.02);k.solid(arc(x,z,.34,0,360,10),22.1,25.9)}})
    wall(E,0,0,[],{...slate,ring:[[0,26.5],[E.long,26.5],gab[1]]});loose('#39434b',GLASS,()=>{k.polygon([[1.9,26.9],[9,26.9],[9,28.3],[5.45,31.7],[1.9,28.3]].map(([u,y])=>spot(E,u,.04,y)))});loose('#e4e1d8',PLAIN,()=>{for(const u of [1.9,3.7,5.45,7.2,9])block(E,u-.06,u+.06,26.9,28.3+(u===5.45?3.3:u===3.7||u===7.2?1.7:0),.1);block(E,1.9,9,28.2,28.34,.1);block(E,1.9,9,26.84,26.98,.14)})
    wall(W,14,26.6,[...[2.6,5.45,8.3].flatMap(u=>m.round(W,u,17.85,1.6,2.9,{bars:[2,4]})),...[2,4.3,6.6,8.9].flatMap(u=>dark(W,u,23.6,1.35,1.9,{bars:[2,2]}))],rubble);wall(W,0,0,[],{...slate,ring:[[0,26.6],[W.long,26.6],[W.long/2,32.65]]});loose('#39434b',GLASS,()=>k.polygon([[3.4,27.2],[7.5,27.2],[7.5,28.7],[5.45,31],[3.4,28.7]].map(([u,y])=>spot(W,u,.04,y))));loose('#4a4d52',PLAIN,()=>{for(const u of [3.4,4.75,6.1,7.5])block(W,u-.05,u+.05,27.2,28.7+(u>4&&u<7?1.5:0),.09);block(W,3.4,7.5,28.65,28.78,.09)})
    wall(N,13,26.6,[...[15.2,18.6].flatMap(u=>dark(N,u,23.4,1.4,2,{bars:[2,2]})),...small(N,17,19,.7,1.2)],rubble)
    a.house(Q,{e:26.6,r:32.7,skip:[0,1,2,3],ends:['gable','gable'],over:.5,verge:.35,roof:slate,plate:null})
    for(const u of [6.7,9,11.2,13.5])a.dormer(S,u,28.1,y=>(y-26.6)/s,{w:1.15,h:1.15,ink:'#4c5158',kind:'shed',roof:slate})
    // The link: high roof between keep and south house, glass to the eastern terrace.
    const L=F([10.8,16.4],[9.2,21.6]),g=F([8.3,15.4],[10.8,16.4]),y=yard(8,19);wall(L,13,26.6,[[L.at(2.6),y,'round',2.5,3.1,1.5,'dark'],...[.9,2.2,3.5,4.7].flatMap(u=>dark(L,u,21.5,1,2.5))],rubble);loose(GREY,PLAIN,()=>m.arch(L,2.6,y,y+1.85,1.25,.35,.08,12));wall(g,13,26.6,[],rubble)
    const G=F([18.6,21.7],[22.4,13.3]);wall(G,18,26.6,[1.5,3.7,5.9,8].map(u=>[G.at(u),22.15,'rect',1.9,3.6,.2,'pane']),{ink:'#50555b',kind:PLAIN});loose('#dcd9d0',PLAIN,()=>{for(let u=.5;u<G.long;u+=1.1)block(G,u-.03,u+.03,22.15,25.7,.05)})
    slab([P(G.at(0,.4),26.3),P(G.at(G.long,.4),26.3),[17.9,31.3,12],[12.6,31.3,25.9]],slate);slab([P([10.9,15.2],26.3),P([8.6,22.6],26.3),[12.6,31.3,25.9],[17.9,31.3,12]],slate);a.ridge([17.9,31.3,12],[12.6,31.3,25.9],ROOF)
    for(const u of [1.6,3.6,5.6,7.6])a.dormer(G,u,27.6,y=>(y-26.6)/1.05,{w:1.1,h:1.05,ink:'#4c5158',kind:'shed',roof:slate});a.dormer(L,2.4,27.4,y=>(y-26.6)/1.1,{w:1.1,h:1.05,ink:'#4c5158',kind:'shed',roof:slate})
  })

  // ---------------------------------------------------------------- White house with the upper gate
  item(['Gatehouse','Amtshaus mit Oberem Tor'],['The gatehouse of 1543 and 1544 was made longer in the 18th century. Today one drives through its arch into the upper court.','Das Torhaus von 1543 und 1544 wurde im 18. Jahrhundert verlängert. Durch seinen Bogen kommt man heute in den oberen Hof.'],()=>{
    const Q=[[-32.4,2.4],[-25.7,-10.9],[-33.4,-15],[-39.5,-1.9]],[E,N,W,S]=sides(Q),eave=27.6,top=32.4,pane=(f,u,y,h)=>win(f,u,y,2,.44,h,{ink:GREY,frame:.16,bars:[1,Math.round(h/.45)]}),d=y=>(y-eave)/(4.8/4.15)
    wall(E,13,eave,[...[3.1,6.75,8.85,12.65].flatMap(u=>[...pane(E,u,26.5,.85),...pane(E,u,24,1.5),...u===12.65?[]:pane(E,u,20.65,1.6)]),[E.at(6.4),yard(...E.at(6.4,1)),'rect',1.2,2.2,.3,'door'],...small(E,8.9,17.2,.8,1.2),[E.at(12.4),yard(...E.at(12.4,1)),'round',3.2,3.6,3,'dark']],white)
    loose(GREY,PLAIN,()=>{const y=yard(...E.at(12.4,1));m.arch(E,12.4,y,y+2,1.6,.42,.1,14);block(E,0,E.long,13,15.6,.06)})
    wall(S,13,eave,[1.45,5.3+.9].flatMap(u=>[...pane(S,u,26.5,.9),...pane(S,u,24,1.35),...pane(S,u,20.55,1.45)]),{...white,ring:[[0,13],[S.long,13],[S.long,eave],[S.long/2+1.75,30.4],[S.long/2-1.75,30.4],[0,eave]]})
    m.truss(S,27.75,[[.1,27.78],[S.long/2-1.75,30.35],[S.long/2+1.75,30.35],[S.long-.1,27.78]],[27.75],{step:1.15,ink:OAK,w:.19,rails:[.3]})
    wall(W,7,eave,[2.2,5.2,8.2,11.2,13.4].flatMap(u=>[...pane(W,u,26.5,.85),...pane(W,u,24,1.5),...pane(W,u,20.65,1.6),...u>11&&u<12?[]:pane(W,u,17.2,1.5)]),white);wall(N,7,eave,[],{...white,ring:[[0,7],[N.long,7],[N.long,eave],[N.long/2,top],[0,eave]]})
    a.house(Q,{e:eave,r:top,skip:[0,1,2,3],ends:['gable',30.4],over:.45,verge:.1,roof:slate,plate:null});for(const f of [E,W])gables(f,[2.6,5.1,7.6,10.1,12.5].map(u=>f===E?u:f.long-u),28.9,d,{w:1.15,h:.95})
    // The sentry box in the black and gold of Waldeck.
    const f=F([-31.9,1.6],[-30.9,2.2]),y=yard(-31.2,2);for(let i=0;i<9;i++)loose(i%2?'#33302d':'#dd9a3c',PLAIN,()=>k.solid(arc(-31.2,1.9,.72,15,375,4),y+i*.27,y+(i+1)*.27));loose('#3b3b3e',PLAIN,()=>{k.cone(-31.2,1.9,.95,.05,y+2.43,y+3.1,4)});loose('#2b2825',DARK,()=>k.solid(arc(-31.05,2.3,.3,0,360,8),y,y+1.9))
    // White link to the hotel's tower house.
    const V=[[-25.8,-11],[-22.6,-21.5],[-29,-22],[-33.4,-15]];sides(V).forEach(f=>wall(f,6,24.6,[],white));slab([P(V[0],24.6),P(V[1],24.6),P(V[2],24.9),P(V[3],24.9)],slate)
  })
  item(['Hotel tower house','Turmhaus des Hotels'],['A modern white house with a pointed slate roof, part of the hotel.','Ein modernes weißes Haus mit spitzem Schieferdach, Teil des Hotels.'],()=>{
    const Q=[[-39.3,-21.7],[-27.2,-21.7],[-27.2,-33.9],[-39.3,-33.9]],[S,E,N,W]=sides(Q),row=[[23.3,1.5],[20.6,1.5],[18,1.3],[15.6,.9]]
    wall(E,5,26.2,[...row.flatMap(([y,h],i)=>[...i===3?dark(E,8.2,y,1.1,h):[...dark(E,3.4,y,1.1,h),...dark(E,8.6,y,1.1,h)]]),...[24.4,21.6,19,16.4].flatMap(y=>dark(E,10.9,y,.55,.7,{bars:0}))],white)
    for(const f of [S,N,W])wall(f,5,26.2,row.flatMap(([y,h])=>[2.4,5.2,9.4].flatMap(u=>dark(f,u,y,1.1,h))),white)
    for(const f of [S,E,N,W]){wall(f.part(0,f.long,-.35),26.2,27.5,[],{ink:'#3b4148',kind:GLASS});loose(WHITE,PLAIN,()=>{for(let u=.3;u<f.long;u+=1.9)block(f,u-.12,u+.12,26.2,27.5,-.1,-.4);block(f,0,f.long,26.05,26.25,.05,-.5)})}
    loose(WHITE,PLASTER,()=>{block(E,4.6,7.6,18.8,26.3,.75);block(E,4.9,7.3,18.3,18.8,.5,-.1,.1)});loose('#39434b',GLASS,()=>block(E,5,7.2,20.3,24.5,.8,.7));loose('#dfe1e0',PLAIN,()=>{for(const u of [5,6.1,7.2])block(E,u-.05,u+.05,20.3,24.5,.86,.78);for(const y of [20.3,21.7,23.1,24.5])block(E,5,7.2,y-.05,y+.05,.86,.78)})
    a.needle(-33.25,-27.8,[[9.25,27.2],[.01,35.4]],{n:4,turn:45,...slate});a.tip(-33.25,35.4,-27.8,.4);loose('#3b4148',GLASS,()=>{for(const [x,z] of [[-29.6,-26],[-34,-24.3]])k.solid(arc(x,z,.4,45,405,4),30,31.2)})
    k.using(white,()=>k.solid(arc(-26.3,-21.6,2.7,0,360,24),5,27.6));loose('#3b4148',GLASS,()=>{for(const y of [13,17,21])k.solid(arc(-23.75,-22.6,.3,0,360,6),y,y+1.6)});a.needle(-26.3,-21.6,[[3,27.5],[1.4,29.8],[.01,31.9]],{n:24,ink:'#747b84',kind:PLAIN})
    // The low building with its green roof.
    const B=[[-53.2,-37],[-51,-23],[-39.3,-23],[-39.3,-35],[-27.2,-35],[-27.2,-32],[-21,-32],[-21,-41],[-38,-41]];k.using(rubble,()=>k.solid(B,4,14.7));loose('#7a8a4c',TURF,()=>k.lid(B,14.75));loose('#6a6e70',PLAIN,()=>sides(B).forEach(f=>block(f,0,f.long,14.5,15.1,.1,-.25)));for(const f of [F(B[6],B[7]),F(B[7],B[8]),F(B[8],B[0])])ivy(f,Array.from({length:Math.floor(f.long/2)},(_,i)=>[1+i*2,11.5+i%3,1.5]))
    loose('#c9d6da',GLASS,()=>k.cone(-27,-37,1.5,.3,15,16.4,8));loose('#f0f0ec',PLAIN,()=>{for(const [x,z] of arc(-27,-37,1.5,0,360,8))k.beam([x,15,z],[-27+(x+27)*.2,16.4,-37+(z+37)*.2],.09);k.cone(-27,-37,1.56,1.56,14.75,15.05,8)})
  })

  // ---------------------------------------------------------------- West side: connecting wing, old stables, clock tower
  item(['Connecting wing','Verbindungsbau'],['A lower house closes the court between the gatehouse and the old stables.','Ein niedrigeres Haus schließt den Hof zwischen Amtshaus und Marstall.'],()=>{
    const Q=[[-47.8,2.6],[-39.2,-1.9],[-37.3,-8.4],[-51.9,-7.2]],[S,E,N]=sides(Q);wall(S,13,25.5,[...[2.2,4.9,7.6].flatMap(u=>small(S,u,18.2,.8,1.1)),[S.at(4.9),yard(...S.at(5,1)),'rect',1.1,1,.3,'dark']].slice(0,-1),white);loose('#3b4148',GLASS,()=>block(S,.3,S.long-.2,23.2,25.1,.05));loose(WHITE,PLAIN,()=>{for(let u=.3;u<S.long;u+=1.05)block(S,u-.05,u+.05,21.4,25.1,.12);for(const y of [21.4,23.15,25.05])block(S,.2,S.long-.1,y-.06,y+.06,.12)});ivy(S,[[1.5,20.5,1],[3.2,22,1],[7.7,21.3,1]])
    wall(N,6,25.5,[2.6,5.6,8.6,11.6].flatMap(u=>[...small(N,u,22.2,.9,1.4),...small(N,u,18.6,.9,1.4)]),white);a.house(Q,{e:25.5,r:29.1,skip:[0,1,2,3],ends:['open','open'],over:.4,roof:slate,plate:null});for(const u of [2.6,6.4])a.dormer(S,u,26.7,y=>(y-25.5)/.9,{w:1.25,h:1,ink:'#3f444a',kind:'gable',roof:slate})
  })
  item(['Old stables','Marstall'],['The stables of 1611 stand on the edge of the rock. Their upper storey, clad in dark boards, is from our time and belongs to hotel and restaurant.','Der Marstall von 1611 steht auf der Kante des Felsens. Das mit dunklen Brettern verkleidete Obergeschoss ist neu und gehört zu Hotel und Restaurant.'],()=>{
    const Q=[[-59.8,.7],[-43.6,22.2],[-39.6,19.5],[-51.9,-6.3]],[W,S,E,N]=sides(Q),pair=(f,u,y,h=1.35,o)=>win(f,u,y,2,.5,h,{ink:GREY,bars:[1,2],...o}),cut=12.3
    wall(W,12.2,23.8,[...pair(W,3.5,21.7),...pair(W,10,21.7,1.2,{back:'wall',bars:undefined}),...[3.4,6.8,10.1].flatMap(u=>pair(W,u,18.6)),...[14.4,17,19.5].flatMap(u=>small(W,u,21.8,.6,.7)),...pair(W,13.6,18.5,1.2)],rubble)
    wall(W,23.8,26.5,[2.3,6.5,10.8].flatMap(u=>win(W,u,24.95,2,.62,1.05,{ink:WHITE,frame:.1,bars:[2,2],gap:.2})),{ink:BOARDS,kind:WOOD,ring:[[0,23.8],[cut,23.8],[cut,26.5],[0,26.5]]});wall(W,0,0,[],{...rubble,ring:[[cut,23.8],[W.long,23.8],[W.long,25.1],[cut,25.1]]})
    wall(W,0,0,[],{ink:'#343a40',kind:GLASS,ring:[[cut,25.1],[W.long,25.1],[W.long,26.5],[cut,26.5]],o:-.12});loose(BOARDS,PLAIN,()=>{for(let u=cut;u<W.long;u+=1.15)block(W,u-.07,u+.07,25.1,26.5,.03);block(W,0,W.long,23.72,23.9,.1);block(W,cut,W.long,25.02,25.14,.1);block(W,0,W.long,26.35,26.55,.15)})
    loose(BRICKY,RUBBLE,()=>{for(const [u,y,w,h] of [[2,16,3.4,1],[9,19.9,4,.8],[16.5,15.4,5,1.6],[22,18,4,1.8],[6,23.1,4,.5]])block(W,u-w/2,u+w/2,y,y+h,.02)});m.quoins(W,0,12,23.6,{ink:TRIM,w:.8,h:.5})
    const g=(f,y0,y1,t,look,ops)=>{wall(f,y0,y1,ops||[],rubble);wall(f,0,0,[],{...look,ring:[[0,y1],[f.long,y1],[f.long,26.5],[f.long/2,t],[0,26.5]]})};g(S,13,21,30.5,{ink:BOARDS,kind:WOOD});g(N,6,23.8,30.5,{ink:BOARDS,kind:WOOD},[3,7.4].flatMap(u=>[...pair(N,u,20.5),...pair(N,u,16.8)]))
    // The court front with its glass band, and the timbered bay at its northern end.
    const y=yard(...E.at(10,1));wall(E,13,23,[...[4.5,9,13].flatMap(u=>win(E,u,20.2,1,1.1,1,{kind:'segment',ink:GREY,frame:0,bars:[2,2]})),[E.at(6.8),y,'round',1.5,2.6,.4,'door'],...m.round(E,11,y+.7,1.3,1.8)],rubble);loose(GREY,PLAIN,()=>m.arch(E,6.8,y,y+1.85,.75,.26,.07,10));wall(E,0,0,[],{ink:'#343a40',kind:GLASS,ring:[[0,23],[20,23],[20,26.5],[0,26.5]],o:-.12});loose(BOARDS,PLAIN,()=>{for(let u=.1;u<20;u+=1.25)block(E,u-.07,u+.07,23,26.5,.03);for(const v of [23,24.5,26.4])block(E,0,20,v-.07,v+.09,.06)})
    wall(E,0,0,[],{...white,ring:[[20,23],[E.long,23],[E.long,26.5],[20,26.5]]});m.beams(E,20,E.long,23,26.5,[20.1,21.9,23.7,25.5,27.3,E.long-.1],{struts:{0:1,4:-1},ink:OAK})
    a.house(Q,{e:26.5,r:30.6,skip:[0,1,2,3],ends:['gable','gable'],over:.35,verge:.35,roof:slate,plate:null});a.dormer(E,23.5,27.6,y=>(y-26.5)/.85,{w:1.2,h:1,ink:WHITE,kind:'gable',roof:slate})
    // The glazed bay above the terrace.
    const B=[W.at(22.9,.1),W.at(26.9,1.7),W.at(28.9,1.5),[-39.8,21.6],[-39.6,19.5],W.at(26.5,-.5)];k.using({ink:BOARDS,kind:WOOD},()=>k.solid(B,18.6,21.6));k.using({ink:'#3b4248',kind:GLASS},()=>k.solid(B,21.6,24.1));loose(BOARDS,PLAIN,()=>{for(const f of sides(B).slice(0,3))for(let u=0;u<=f.long+.01;u+=f.long/4)block(f,u-.07,u+.07,21.5,24.2,.06);k.solid(B,24.1,24.35)});loose('#4a4643',CLOTH,()=>{const f=F(B[0],B[1]);k.quad(spot(f,0,1.3,23.1),spot(f,f.long,1.3,23.1),spot(f,f.long,0,24.1),spot(f,0,0,24.1));k.quad(spot(f,f.long,1.3,23.1),spot(f,0,1.3,23.1),spot(f,0,0,24.05),spot(f,f.long,0,24.05))})
  })
  item(['Clock tower','Uhrturm'],['A small eight-sided tower with a dark clock face towards the court.','Ein kleiner achteckiger Turm mit einem dunklen Zifferblatt zum Hof.'],()=>{
    const [x,z]=[-37.6,17.6];c.octagon(x,z,2.15,12,28.5,{ink:STONE2,kind:RUBBLE,ops:f=>{const b=(Math.atan2(f.n[0],-f.n[1])*57.3+360)%360,u=f.long/2;if(Math.abs(b-45)<2){const q=(t,r,o)=>spot(f,u+Math.sin(t)*r,o,25.6+Math.cos(t)*r);loose('#35363a',PLAIN,()=>k.polygon(Array.from({length:20},(_,i)=>q(-i/20*6.2832,.74,.07))));loose('#d8b45c',PLAIN,()=>{for(let i=0;i<12;i++)k.beam(q(i*.5236,.56,.1),q(i*.5236,.68,.1),.05);k.beam(q(0,0,.12),q(.9,.5,.12),.06);k.beam(q(0,0,.12),q(5.2,.36,.12),.07)});return [[f.at(u),yard(-35,14),'pointed',.95,2.1,.35,'door'],...small(f,u,21.8,.4,.9)]}
      return Math.abs(b-135)<2||Math.abs(b-180)<2?[...small(f,u,22.4,.45,1),...small(f,u,26,.45,.9)]:[]}})
    loose(TRIM,PLAIN,()=>k.solid(arc(x,z,2.3,22.5,-337.5,8),28.2,28.5));a.needle(x,z,[[2.75,28.4],[1.5,30.2],[.01,32.1]],{n:8,turn:22.5,...slate});a.tip(x,32.1,z,.4);{const f=side(x,z,2,150,1.6);m.buttress(f,.8,1.4,17,21.6,{out:.2,low:1.4})}
  })

  // ---------------------------------------------------------------- East tower and bastion
  item(['Round tower and terrace','Runder Turm und Terrasse'],['The eastern tower guarded the way up to the castle. The strong bastion beside it now carries the terrace of the restaurant.','Der östliche Turm bewachte den Weg zur Burg. Die starke Bastion daneben trägt heute die Terrasse des Restaurants.'],()=>{
    const [x,z,r]=[30.4,.2,5.1],b=[20,65,110,150],flats=b.map(t=>[t,1]);k.using(rubble,()=>k.solid(drum(x,z,r,flats,36),1,21.2,{openings:[[20,16],[65,11.2],[110,16],[65,17.5],[150,11.2]].map(([t,y])=>{const f=side(x,z,r,t,1);loose(TRIM,PLAIN,()=>block(f,-.05,1.05,y+.5,y+.68,.07));return [f.at(.5),y,'rect',.85,.4,.5,'dark']})}))
    k.using({ink:'#c07a62',kind:BRICK},()=>k.solid(arc(x,z,5.05,0,360,36),21.2,22.9));loose(TRIM,PLAIN,()=>{k.cone(x,z,5.25,5.25,21.1,21.3,36);k.cone(x,z,5.15,5.3,22.8,23,36)});k.using({ink:'#353b41',kind:GLASS},()=>k.solid(arc(x,z,4.6,0,360,24),22.9,25.3));loose('#4b4f54',PLAIN,()=>{for(const [a0,b0] of arc(x,z,4.85,0,360,18))k.beam([a0,22.9,b0],[a0,25.3,b0],.16)})
    a.needle(x,z,[[5.7,25.2],[3,27.9],[.25,30.1]],{n:36,...slate});loose('#7c8790',PLAIN,()=>{k.cone(x,z,.35,.2,29.9,30.4,8);k.cone(x,z,.05,.03,30.3,31.5,5)})
    // The bastion: two groups of three windows in red stone, a round bulge, the breastwork.
    const body=[...BASTION,[28,6],[22.6,13],[18.4,21.6],[22.3,21.6]],ops=[];for(const [i,u] of [[2,.5],[4,.5]]){const f=F(BASTION[i],BASTION[i+1]),c0=f.long*u;ops.push(...win(f,c0,16.9,3,.5,1.7,{ink:RED,bars:[1,3],gap:.2,frame:.2}));m.oval(f,c0,19.5,.32,.2,{ink:RED})}
    k.using(rubble,()=>k.solid(body,10.4,22.05,{openings:ops,top:[FLAG,PAVING]}));stretch(BASTION,22.05,23,{ink:STONE,w:.5});k.using(rubble,()=>k.solid(arc(30.6,7.2,2.1,0,360,20),4,22.9));loose(TRIM,PLAIN,()=>k.cone(30.6,7.2,2.18,2.18,22.9,23.06,20))
    loose(BRICKY,RUBBLE,()=>{for(const [i,y,h] of [[1,14,1.6],[3,13.2,1.4],[5,18,1.4],[6,15,2],[7,19.4,1]]){const f=F(BASTION[i],BASTION[i+1]);block(f,.1,f.long-.1,y,y+h,.02)}})
    // Tables and chairs in rows along the wall, sun shades.
    const set=(x,z,ink='#f2f1ec')=>{loose(ink,PLAIN,()=>{k.cone(x,z,.42,.42,22.72,22.78,10);k.cone(x,z,.05,.05,22.05,22.75,5);for(const t of [30,150,270]){const q=x+Math.sin(t/57.3)*.82,w=z-Math.cos(t/57.3)*.82;k.box({x:q,z:w,ux:1,uz:0,turn:0},.42,.42,22.42,22.5);k.beam([q+Math.sin(t/57.3)*.2,22.05,w-Math.cos(t/57.3)*.2],[q+Math.sin(t/57.3)*.24,22.95,w-Math.cos(t/57.3)*.24],.36,.05)}})}
    for(const q of [[24.4,28.3],[26.6,26],[29,23.6],[30.8,20.8],[31.8,17.8],[31.5,14.8],[30.4,12],[28.4,20.6],[28.9,17.2],[28.6,14],[26,23],[25.6,18.4],[26,15],[24.4,20.8],[28.4,10.8]])set(...q)
    for(const [sx,sz,w] of [[27.2,18.8,2],[26.9,14.5,2]])loose('#f6f4ec',CLOTH,()=>{k.cone(sx,sz,w,.1,24.6,25.5,4);k.cone(sx,sz,.05,.05,22.05,24.8,5)});for(const [sx,sz] of [[24,25.4],[29.9,16]])loose('#f6f4ec',CLOTH,()=>{k.cone(sx,sz,.13,.3,23.2,24.3,7);k.cone(sx,sz,.3,.03,24.3,25.5,7);k.cone(sx,sz,.05,.05,22.05,23.3,5)})
  })

  // ---------------------------------------------------------------- Rock, terraces, courts
  rock();courts();outside()

  function rock(){
    const n=CLIFF.length-1,steps=8,rows=13,hash=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)},noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
    const INKS=['#827e77','#9d988e','#b6b1a6','#cbc6bb'],mixed=v=>INKS[Math.max(0,Math.min(3,Math.floor(v*4)))]
    const edge=t=>{const i=Math.min(n-1,Math.floor(t)),f=t-i;return [0,1,2,3,4,5].map(j=>{const a=CLIFF[i][j]??1.6;return a+((CLIFF[i+1][j]??1.6)-a)*f})}
    const at=(c0,r)=>{
      const t=c0/steps,[x,z,y,bx,bz,back]=edge(t),low=ground(bx,bz)-1.2,v=Math.min(1,r/rows),h=low+(y-low)*v,l=Math.hypot(bx-x,bz-z),o=[(bx-x)/l,(bz-z)/l]
      if(r>rows)return [[x-o[0]*back,y+.25+(back-1.6)*.5,z-o[1]*back],.6]
      // Upright clefts, beds and blocks; the foot runs out in rubble.
      const lean=t+h*.035*Math.sin(t*1.7),cleft=Math.min(Math.abs(noise(lean*1.7+3,h*.1)-.5),Math.abs(noise(lean*3.9+40,h*.2)-.5)+.07)*2,deep=Math.max(0,.3-cleft)*7,lump=noise(t*2.9+9,h*.3+5)*.6+noise(t*6+2,h*.55)*.4-.5,bed=noise(h*.9+t*.3,t*1.3+20)-.5,swell=Math.sin(Math.min(1,v*1.05)*Math.PI)
      let w=l*(.16+.84*Math.max(0,1-v*1.08)**1.5)*(r===rows?.25:1)+(r===rows||!r?0:(3*lump+1.9*bed-deep)*(.45+.55*swell)+.55)
      // The tall slot, walled up at its left side.
      const slot=x>-18.9&&x<-16.2&&v<.97;if(slot)w=Math.min(w,-2.4)
      return [[x+o[0]*w,h,z+o[1]*w],slot?0:.3+cleft*.55+lump*.5+(v>.85?.1:0)-(v<.15?.1:0)]
    }
    item(['The castle rock','Der Burgfelsen'],['The castle stands on a steep rock above the Edersee; its terrace lies about 170 metres over the full lake. Masonry closes its clefts and grows out of it without a clear seam.','Die Burg steht auf einem steilen Fels über dem Edersee, ihre Terrasse liegt etwa 170 Meter über dem vollen See. Mauerwerk schließt seine Spalten und wächst ohne klare Fuge aus ihm heraus.'],()=>k.using({kind:ROCK,loose:'roof'},()=>{
      const grid=Array.from({length:n*steps+1},(_,i)=>Array.from({length:rows+2},(_,j)=>at(i,j))),face=(...q)=>{const [e,f,g]=q.map(v=>v[0]),l=Math.hypot(g[0]-e[0],g[2]-e[2])||1;k.tri(e,f,g,q.map(([p0,v])=>[p0[0]*.7+p0[2]*.7,p0[1],mixed(v)]))}
      for(let i=0;i<n*steps;i++)for(let j=0;j<=rows;j++){const q=[grid[i][j],grid[i+1][j],grid[i+1][j+1],grid[i][j+1]];if((i+j)%2){face(q[0],q[1],q[2]);face(q[0],q[2],q[3])}else{face(q[0],q[1],q[3]);face(q[1],q[2],q[3])}}
    }))
    // Pier and arch of the slot.
    const S=F([-27.5,32.2],[1,34]),low=ground(...S.at(8.5,4))-1;k.using({ink:STONE2,kind:RUBBLE},()=>{k.solid([S.at(6.6,3.6),S.at(8.7,3.6),S.at(8.7,0),S.at(6.6,0)],low,13.2,{out:.35});k.solid([S.at(6.4,4.9),S.at(8.8,4.9),S.at(8.8,3.2),S.at(6.4,3.2)],low,low+5.4,{out:.3})});loose(BRICKY,RUBBLE,()=>m.arch(S,10.1,13.6,13.7,1.45,.5,.5,10));loose('#2b2724',DARK,()=>k.quad(spot(S,8.6,-1.4,low),spot(S,11.6,-1.4,low),spot(S,11.6,-1.4,15),spot(S,8.6,-1.4,15)))
    // Bushes and ivy that cling to the rock.
    for(const [x,z,y,h] of [[-52,14.5,13.6,1.2],[-47,20.4,13.9,1],[-38,27,14.6,1.1],[-9,34.6,14.2,1.2],[8,34.4,13.2,1],[14.5,34.8,10.8,1.3],[25,31.4,11,1.6],[30.4,26.4,11,2],[34.6,20,9.5,2.2],[35.4,13.6,7.5,2.4],[34.6,8.8,6,2.4],[-57.4,7.4,10,1.3],[21,35.8,6,1.8]])p.tree(x,z,{kind:'bush',h,y,ink:'#6b8044'})
    for(let i=0;i<46;i++){const t=i/45,x=18+t*17+(k.roll()-.5)*3,z=39.4-t*9+(k.roll()-.5)*4.5;p.tree(x,z,{kind:'bush',h:1.5+k.roll()*1.1,ink:['#4f7a34','#5b8a3b','#466d30'][i%3]})}
  }
  function courts(){
    const P0=[-36.2,17],P1=[-26.5,16.4],P2=[-12.5,19.3],P3=[1,21.6],parts=[[[-41,20],P0,P1,[-25,2],[-32.4,2.4],[-39.5,-1.9],[-48.6,1]],[P1,P2,[-9,-2],[-22,-9],[-26.8,-11.6],[-31,-3],[-32.4,2.4],[-25,2]],[P2,P3,[10,22],[9,14],[-2,1],[-9,-2]],[[9,14],[16,16],[24,13.5],[10,6],[-2,1]]]
    k.using({ink:COURT,kind:COBBLE,loose:'roof'},()=>{for(const q of parts)k.lid(q,yard)})
    // Lower terrace towards the lake, western terrace above it.
    const LOW=[[1.2,33.6],[1.2,21.5],P2,P1,[-27,24.8],[-31.6,27.8],[-31.4,28.6],[-22,32.4],[-9,33.4]],HIGH=[[-40.4,19],P0,P1,[-27,24.8],[-43.4,24.7],[-44.4,21.6]].reverse()
    item(['Lower terrace','Untere Terrasse'],['The open terrace above the cliff has a wide view over the lake. Two cannons, cast in Liège in 1862, and a pillory stand here.','Die offene Terrasse über der Felswand bietet einen weiten Blick über den See. Hier stehen zwei Kanonen, 1862 in Lüttich gegossen, und ein Pranger.'],()=>{
      k.using({ink:FLAG,kind:PAVING,loose:'roof'},()=>k.lid(LOW,17.7));stretch([[-32,28.3],[-26,31.1],[-21.6,32.7],[-15.4,33.15]],4,18.6,{ink:BRICKY,w:.9});stretch([[-15.4,33.15],[-9,33.6],[.9,34]],11,18.6,{ink:BRICKY,w:.9,ops:[[[-3.4,33.8],16.2,'rect',.7,.5,.5,'dark']]})
      stretch([P1,P2,P3],13.5,19.2,{w:.75,ink:STONE});{const f=F(P1,P3);loose('#b9a78d',PLAIN,()=>{for(const u of [6,16])m.arch(f,u,17.7,18.1,.75,.18,.06,8)});loose('#2f2b27',DARK,()=>{for(const u of [6,16])block(f,u-.7,u+.7,17.7,18.35,.02)})
        // Gate at the eastern end.
        const g=F([-1.9,21.3],[1,21.8]);wall(g,17,20.9,[[g.at(1.45),17.75,'round',1.4,2.3,1,'dark']],{ink:STONE,kind:RUBBLE,o:.25});loose(GREY,PLAIN,()=>{m.arch(g,1.45,17.75,19.35,.72,.25,.34,10);block(g,0,g.long,20.9,21.05,.35,-.8)});wall(F([1,21.1],[-1.9,20.6]),13.5,20.9,[],{ink:STONE,kind:RUBBLE})}
      // Hedges, flower tub, pillory, cannons, flagpoles.
      const hedge=(x0,z0,x1,z1)=>{const f=F([x0,z0],[x1,z1]);k.using({ink:STONE2,kind:RUBBLE,loose:true},()=>block(f,0,f.long,17.7,18.3,.55,-.55));loose('#4d6b34',LEAVES,()=>{for(let u=.3;u<f.long;u+=.45)k.cone(...f.at(u),.62,.35,18.25,19.1+k.roll()*.2,7)})};hedge(-18.7,19.7,-14.6,20.6);hedge(-7,22.1,-3.4,22.8);k.using({ink:STONE2,kind:RUBBLE,loose:true},()=>k.cone(-11.5,21.6,1.1,1.15,17.7,18.5,14));loose('#4d6b34',LEAVES,()=>k.cone(-11.5,21.6,1.2,.5,18.45,19.4,10))
      loose('#a79a88',PLAIN,()=>{k.solid(arc(-6.6,24.2,.95,0,360,8),17.7,18);k.cone(-6.6,24.2,.2,.17,18,20.2,8);k.cone(-6.6,24.2,.32,.32,20.2,20.4,8)})
      for(const [x,z,t] of [[-28,25.4,150],[-24.2,28.6,165]]){const s0=Math.sin(t/57.3),c0=-Math.cos(t/57.3),q=(l,w,y)=>[x+s0*l-c0*w,y,z+c0*l+s0*w];loose('#6f8078',PLAIN,()=>{k.beam(q(-.9,0,18.55),q(1.3,0,18.85),.34);k.beam(q(-1.05,0,18.52),q(-.85,0,18.56),.2)});loose('#6d5137',WOOD,()=>{for(const w of [-.3,.3])k.beam(q(-1.3,w,17.95),q(.5,w,18.45),.14,.32);for(const w of [-.5,.5])for(let i=0;i<10;i++){const a0=i*.628,a1=a0+.63;k.beam(q(.1+Math.cos(a0)*.5,w,18.22+Math.sin(a0)*.5),q(.1+Math.cos(a1)*.5,w,18.22+Math.sin(a1)*.5),.1)}})}
      for(const [x,z] of [[-12.2,28.7],[-9.3,29.3],[-6.4,29.9]])loose('#e4e4e0',PLAIN,()=>k.cone(x,z,.06,.03,17.7,26.5,6))
      for(const [x,z,t] of [[-19,27,200],[-17.6,27.3,160],[-3,24.6,30],[-2.2,25.4,300],[-9,24,90],[-13,30,180]])p.person(x,z,t,{y:17.72,coat:['#46607a','#8a3d34','#5a5f70','#b9b4a8'][Math.floor(k.roll()*4)]})
    })
    item(['Western terrace','Westliche Terrasse'],['The highest of the terraces, beside the clock tower.','Die höchste der Terrassen, neben dem Uhrturm.'],()=>{
      k.using({ink:FLAG,kind:PAVING,loose:'roof'},()=>k.lid(HIGH,20.9));stretch([P1,P0],13,21.8,{w:.6,ink:STONE});stretch([[-44.6,22.4],[-43.4,24.7],[-27,24.9],P1],13,21.75,{w:.7,ink:STONE2})
      // Steps down to the lower terrace.
      k.using({ink:'#b3a898',kind:PLAIN},()=>k.stairs([-25.5,18.4,20.5],[-25.8,24,17.7],1.5,{solidTo:17.5}))
      const bench=(x,z,y,t,ink)=>{const q=(l,w,h)=>[x+Math.sin(t)*l+Math.cos(t)*w,y+h,z-Math.cos(t)*l+Math.sin(t)*w];loose(ink,WOOD,()=>{k.beam(q(-.95,0,.74),q(.95,0,.74),.7,.07);for(const w of [-.62,.62])k.beam(q(-.95,w,.44),q(.95,w,.44),.26,.06);for(const l of [-.7,.7]){k.beam(q(l,-.6,0),q(l,.25,.74),.08);k.beam(q(l,.6,0),q(l,-.25,.74),.08)}})}
      for(const [x,z] of [[-34.4,18.4],[-31.6,18.2],[-29,17.6],[-34.8,21],[-32.4,21.6],[-36.6,22.6],[-39,22.8]])bench(x,z,20.9,1.3,'#7d8a94')
      for(const [x,z] of [[-7.4,5.4],[-7.1,3.4],[-4.9,4.2],[-4.2,6.6],[-2.9,7.8],[-5.4,7.4]])bench(x,z,yard(x,z),1.1,'#b3a68a')
      // Red stall, information board, people, a car.
      const y=yard(2,8);loose('#96373c',WOOD,()=>k.solid(arc(2,7.4,2.75,71,431,4),y-.2,y+2.3));loose('#e8e4da',PLAIN,()=>{const f=side(2,7.4,1.95,206,2);block(f,.3,1.7,y+.9,y+1.9,.05)});a.needle(2,7.4,[[3.2,y+2.2],[1,y+3.5],[.9,y+3.6]],{n:4,turn:71,ink:'#55504e',kind:SLATE});loose('#77707a',PLAIN,()=>k.solid(arc(.0+2,7.4,.95,71,431,4),y+3.5,y+3.9))
      loose('#6b4a63',PLAIN,()=>k.box({x:-18.6,z:-2.6,ux:.9,uz:.44,turn:0},1.1,.22,yard(-18.6,-2.6)-.1,yard(-18.6,-2.6)+2.2))
      for(const [x,z,t] of [[-21,-3.4,40],[-20,-4.2,220],[-15.6,-3.8,160],[-10,10,300],[-9,10.6,120],[-30,8,200],[2,15,10],[-3.4,16,60]])p.person(x,z,t,{y:yard(x,z),coat:['#46607a','#8a3d34','#5a5f70','#6a7a42','#b9b4a8'][Math.floor(k.roll()*5)]})
    })
  }
  function outside(){
    const INK=['#2f3338','#3b4a63','#8f9498','#7a3330','#dcdcda','#23272c']
    const car=(x,z,t,ink)=>{const y=Math.max(ground(x,z),ground(x+1.2,z),ground(x-1.2,z))+.05,s0=Math.sin(t/57.3),c0=-Math.cos(t/57.3),ring=(l0,l1,w)=>[[l0,-w],[l1,-w],[l1,w],[l0,w]].map(([l,q])=>[x+s0*l-c0*q,z+c0*l+s0*q]);loose(ink,PLAIN,()=>{k.solid(ring(-2.1,2.1,.86),y+.28,y+.86);k.solid(ring(-1.25,.75,.66),y+1.3,y+1.42)});loose('#2c3339',GLASS,()=>k.solid(ring(-1.45,1,.72),y+.86,y+1.32,{under:false}));loose('#1d1d1f',PLAIN,()=>{for(const l of [-1.35,1.35])for(const w of [-.82,.82]){const [q]=ring(l,l,w);for(let i=0;i<4;i++){const e=i*.785;k.beam([q[0]-s0*Math.cos(e)*.3,y+.3-Math.sin(e)*.3,q[1]-c0*Math.cos(e)*.3],[q[0]+s0*Math.cos(e)*.3,y+.3+Math.sin(e)*.3,q[1]+c0*Math.cos(e)*.3],.2,.24)}}})}
    const N=F([29,.2],[-21.5,-24.8]);[6,9.6,13,15.6,22,27.5,32.8,35.6,38.4].forEach((u,i)=>car(...N.at(u,5.4),N.turn+62,INK[(i*5)%6]))
    // Marked places on the road below the cliff.
    const R=F([-10.5,40.8],[15,46.8]),line=(f,u0,u1,o0,o1)=>loose('#e6e3dc',PLAIN,()=>{const q=(u,o)=>{const [x,z]=f.at(u,o);return [x,ground(x,z)+.09,z]};k.quad(q(u0,o0),q(u1,o0),q(u1,o1),q(u0,o1))});for(let u=0;u<24;u+=2.5)line(R,u,u+.12,4.6,0);car(...R.at(16.3,2.2),R.turn+90,'#8f9498');car(...R.at(21.3,2.2),R.turn+90,'#7a3330');[[33,53],[36,53],[42.5,53.5],[45.6,53.6],[52.2,53.4]].forEach(([x,z],i)=>car(x,z,4,INK[(i*2+4)%6]))
    // Railing between road and slope.
    const rail=ROAD.slice(2,10).map((q,i)=>F(q,ROAD[i+3]).at(0,3.5));loose('#a9adb0',PLAIN,()=>{for(let i=1;i<rail.length;i++){const f=F(rail[i-1],rail[i]),q=(u,h)=>{const [x,z]=f.at(u);return [x,ground(x,z)+h,z]},e=Math.ceil(f.long/3);for(let j=0;j<e;j++){k.beam(q(f.long*j/e,.62),q(f.long*(j+1)/e,.62),.06,.3);k.beam(q(f.long*j/e,-.3),q(f.long*j/e,.7),.09)}}})
    item(['Lower gate','Unteres Tor'],['The outer gate of 1637, from the time when the castle was made into a fortress during the Thirty Years’ War.','Das äußere Tor von 1637, aus der Zeit, als die Burg im Dreißigjährigen Krieg zur Festung ausgebaut wurde.'],()=>{
      const Q=[[-71.4,-.8],[-65.4,-.6],[-65.5,-7.6],[-71.2,-7.6]];sides(Q).forEach((f,i)=>wall(f,a.low(f),14.4,[...small(f,f.long/2,11.6,.7,1),...i===1?[[f.at(5.4),Math.max(...[3,6].map(u=>ground(...f.at(u,.5))))+.1,'rect',1,1.9,.3,'door']]:[]],rubble));a.needle(-68.4,-4.1,[[5.2,14.3],[.01,17]],{n:4,turn:45,...slate});ivy(F(Q[3],Q[0]),[[1.5,10,1.6],[3.6,11.5,1.7],[5.6,9.6,1.6],[2.4,13,1.3],[5,13,1.2]]);ivy(F(Q[2],Q[3]),[[1.5,10.5,1.6],[4,11.5,1.6]])
      const g=F([-65.5,-1],[-60.4,.6]),y=Math.min(...[1,2.5,4].map(u=>ground(...g.at(u))));for(const [f,o] of [[g,0],[F(g.at(g.long,-1.3),g.at(0,-1.3)),1]]){wall(f,y-1.5,y+5.6,[[f.at(o?f.long-2.5:2.5),y-.05,'round',3.1,3.7,o?.5:.8,'open']],{...rubble});loose(RED,ASHLAR,()=>m.arch(f,o?f.long-2.5:2.5,y,y+2.15,1.55,.42,.1,14))};loose(TRIM,PLAIN,()=>k.solid([g.at(0,.1),g.at(g.long,.1),g.at(g.long,-1.4),g.at(0,-1.4)],y+5.6,y+5.8))
    })
    for(const [x,z,t] of [[-54,23,140],[-53,24,140],[-2,42.2,90]])p.person(x,z,t)
  }
}

// Roads and yards after the aerial picture: middle of each road from west to east, and the two yards.
const ROAD=[[-67,-6],[-66,2],[-61.5,11.5],[-54,22.5],[-46.5,30.5],[-38,36.8],[-28,41],[-18,44],[-5,48.4],[8,52.8],[20,56],[40,59.5],[62,61.5]],DRIVE=[[32,-8],[38,0],[40,9],[40,18],[37.5,28],[31,37.5],[23,44.5],[16,51]]
const YARDS=[[[-24,-31],[29,-3],[35,-3],[35.6,-9],[27,-17],[18,-22],[10,-25],[0,-30.5],[-7,-34.5],[-16,-40],[-20,-42]],[[-15,40.6],[-13,46],[10,53],[21,53],[17,47.4],[4,43]],[[28,49],[28,58],[62,62],[64,52],[50,49]]]
const strip=(line,w)=>line.slice(1).map((q,i)=>{const f=F(line[i],q);return [f.at(-1,w),f.at(f.long+1,w),f.at(f.long+1,-w),f.at(-1,-w)]}),PAVED=[...strip(ROAD,2.9),...strip(DRIVE,2.7),...YARDS]
const castleGround=(x,z)=>within(FOOT,x,z)||x>-76&&x<-58&&z>-12&&z<5||PAVED.some(r=>within(r,x,z))
export const castle=inValley(town,{river:-156,ink:'#4f8478',roofs:[['#55585f',SLATE],['#9a5a48',TILES],['#63666d',SLATE],['#8a5244',TILES],['#4c4f57',SLATE],['#a5654f',TILES]],walls:['#ece7dc','#e4dac4','#f0ece4','#d8ccb6','#e9dfc9']},{
  survey:170,office:'he',woods:[120,.03],id:'waldeck',name:['Waldeck Castle','Schloss Waldeck'],place:['Edersee, Hesse','Edersee, Hessen'],spot:[9.0558,51.2038],zero:400,sun:[200,42],clear:castleGround,more,
  look:{wall:['#e6dfd0',PLASTER],roof:[ROOF,SLATE],trim:'#8d867b',town:['#ece7dc','#e4dac4','#f0ece4'],windows:{wide:.95,high:1.3,every:2.8,story:2.8},without:FOOT,parts:[[35.8,-14.1],[-26.5,-42.7],[66.8,60]].map(q=>[...q,{windows:null}]),openings(k,ground,data){for(const r of PAVED)pave(data,r);return []}},
  fields:0,soil:{uGrass:'#54703a',uDry:'#687b42',uSoil:'#776c55',uRock:'#938d82',uTree:'#3c5330'},
  about:['Outlines and heights come from the official 3D survey of Hesse. The walls, roofs, windows and the rock are drawn by hand after photographs: two aerial views, from the south and the north-east, were solved as cameras on the survey, and every front was measured in them to about half a metre. Estimated are the northern and western sides of the white tower house, the western side of the gatehouse and the single blocks of the rock. Trees stand where the survey saw them, but they are not the real ones. The lake is shown almost full; its level changes a lot through the year. The houses of the town have windows by rule. The rooms are not shown.','Umrisse und Höhen stammen aus der amtlichen 3D-Vermessung Hessens. Mauern, Dächer, Fenster und der Fels sind von Hand nach Fotografien gezeichnet: Zwei Luftbilder von Süden und Nordosten wurden an der Vermessung als Kameras bestimmt, und jede Fassade wurde darin auf etwa einen halben Meter genau gemessen. Geschätzt sind die Nord- und Westseite des weißen Turmhauses, die Westseite des Amtshauses und die einzelnen Blöcke des Felsens. Die Bäume stehen, wo die Vermessung sie sah, sind aber nicht die echten. Der See ist fast voll gezeigt, sein Stand schwankt im Lauf des Jahres stark. Die Häuser der Stadt haben Fenster nach Regel. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The seat of the counts of Waldeck on its rock above the Edersee, today a hotel and a museum.','Der Stammsitz der Grafen von Waldeck auf seinem Fels über dem Edersee, heute Hotel und Museum.']]],
  home:[[-12,10,12],196,20,118],cover:[[-14,12,14],43,24,142],mini:{view:[[-12,8,10],200,26,210],foot:-3},table:[-12,8,62,202],
  sights:[[['Upper court','Oberer Hof'],[-13,18,0],168,24,52],[['North wing','Nordflügel'],[0,18,-4],28,14,78],[['Terrace above the lake','Terrasse über dem See'],[-13,18,27],352,33,46],[['South house and rock','Südbau und Fels'],[6,12,30],172,12,70],[['Old stables and lower gate','Marstall und Unteres Tor'],[-54,14,8],238,12,62],[['Round tower','Runder Turm'],[27,16,8],82,14,64],[['Gatehouse','Amtshaus'],[-31,20,0],140,14,40],[['Edersee','Edersee'],[-10,8,20],32,17,230],[['Castle on its hill','Burg auf ihrem Berg'],[-10,-20,20],205,10,520]],
  story:[['The castle is first named in 1120. In the later 12th century it came to the counts of Schwalenberg, who soon called themselves counts of Waldeck. From 1228 to 1665 it was one of their seats. King William of Holland issued a charter here on 9 May 1252.','1120 wird die Burg zum ersten Mal genannt. Im späteren 12. Jahrhundert kam sie an die Grafen von Schwalenberg, die sich bald Grafen von Waldeck nannten. Von 1228 bis 1665 war sie eine ihrer Residenzen. König Wilhelm von Holland stellte hier am 9. Mai 1252 eine Urkunde aus.'],
    ['In 1486 the family split, and two lines shared the castle: Eisenberg in the south wing, Wildungen in the north. The north wing was built anew from 1500 to 1577. Walls, bastions and the lower gate of 1637 made the castle a fortress in the Thirty Years’ War.','1486 teilte sich die Familie, und zwei Linien bewohnten die Burg gemeinsam: Eisenberg im Süden, Wildungen im Norden. Der Nordflügel wurde von 1500 bis 1577 neu gebaut. Mauern, Bastionen und das Untere Tor von 1637 machten die Burg im Dreißigjährigen Krieg zur Festung.'],
    ['After the court had left, the south wing was pulled down in 1734. From 1743 to 1869 the castle was a prison, then a place for French prisoners of war. Guests have been received here since 1906. The dam that fills the valley of the Eder with the lake was built from 1908 to 1914. A fire struck the north wing in 1940; it was rebuilt after the war.','Nachdem der Hof fortgezogen war, riss man 1734 den Südflügel ab. Von 1743 bis 1869 war die Burg Gefängnis, danach Lager für französische Kriegsgefangene. Seit 1906 empfängt sie Gäste. Die Staumauer, die das Tal der Eder mit dem See füllt, entstand von 1908 bis 1914. 1940 brannte der Nordflügel; nach dem Krieg wurde er wieder aufgebaut.']],
  sources:[['Residenzenkommission: Waldeck (German, PDF)','https://adw-goe.de/fileadmin/forschungsprojekte/resikom/dokumente/pdfs/HBIV/A_B_C_Waldeck.pdf'],['Burgenwelt: Burg Waldeck (German, PDF)','https://www.burgenwelt.org/deutschland/waldeck/Burgenwelt-Waldeck-Deutschland.pdf'],['edersee.com: The Eder dam','https://www.edersee.com/en/in-the-mood-for/dam']]
})
