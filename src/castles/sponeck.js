import {inValley} from './valley.js'
import town from './towns/sponeck.js'
import {broken,builder} from './upper.js'
import {PLAIN,PLASTER,RUBBLE,SLATE,TILES,WOOD,within} from './kit.js'

// Sponeck Castle near Jechtingen. Outlines and heights after the laser survey and aerial pictures of Baden-Württemberg, fronts by hand after photographs.
// Level 0 lies at 180 m above the sea; the tower stands at 26.6, the yard of the lower castle at 17.4.
const STONE='#a3937c',PALE='#cfc4ab',WHITE='#e4dcc7',RED='#8f5748',BAY='#5b2a30',TILE='#5f4038',ORANGE='#96604a',GREY='#5d5650',OAK='#59463a'
// The edge of the tower's roof, and the tower itself, which is open to the north-west behind a wall of 1930.
const ROOF=[[-24.4,-11.6],[-32.3,-4.2],[-26.2,-.9],[-20.4,-6.8],[-21,-10.6]]
const OWN=[[-46,-92],[-66,-30],[-48,-4],[-36,4],[-16,2],[-10,-18],[-8,-44],[-28,-64]]
function more(k,ground,p){
  const T=builder(k,ground,{stone:STONE,roof:TILE,white:WHITE,trim:RED,timber:OAK,shutter:['#8f2f2c','#e9e2d0'],bar:'#efe9dc'}),{R,B,u:use,item,wall,house,stack,pane,loose,block,F,spot,sides,arc,front,grow}=T,{framed}=broken(T,{frame:RED,ink:STONE}),rub={ink:STONE,kind:RUBBLE}
  const hole=(f,u,y,w,h,back='dark',deep=.5,kind='rect')=>[[f.at(u),y,kind,w,h,deep,back]],win=(f,us,y,w=.9,h=1.2,o)=>us.flatMap(u=>pane(f,u,y,w,h,{ink:RED,...o}))
  /** Striped shutters beside a window. */
  const striped=(f,u,y,w,h)=>{for(const s of [-1,1]){const c=u+s*(w/2+.34);loose('#8f2f2c',PLAIN,()=>block(f,c-.25,c+.25,y,y+h,.07));loose('#e9e2d0',PLAIN,()=>{for(let v=y+.1;v<y+h-.1;v+=.34)block(f,c-.25,c+.25,v,v+.16,.09)})}}

  item(['Tower','Turm'],['The keep of about 1300 had lost its side towards the river. When it was made habitable in 1930, a plain wall closed the gap, with a timber storey for a studio above it. The small arches below the top storey are medieval.','Der Bergfried aus der Zeit um 1300 hatte seine Rheinseite verloren. Als er 1930 bewohnbar gemacht wurde, schloss eine glatte Wand die Lücke, darüber ein hölzernes Geschoss als Atelier. Der Bogenfries unter dem Obergeschoss ist mittelalterlich.'],()=>{
    const ring=grow(ROOF,-.95),f=sides(ring),[back,west,south,east,north]=f
    // Two old faces with the frieze, the narrow one beside them, and the ends of the broken walls.
    const three=(g,c,n=3)=>win(g,Array.from({length:n},(_,i)=>c+(i-(n-1)/2)*.78),42.3,.6,.85)
    for(const g of [west,south,east]){
      const L=g.long,ops=g===south?[...win(g,[L*.52],35.4,1.6,2),...win(g,[L*.5],39.1,.75,1),...three(g,L*.5),...hole(g,L*.68,34.9,.25,.3)]:g===west?[...three(g,L*.55),...win(g,[L*.45],36.2,.9,1.3)]:[]
      wall(g,44,ops,rub);T.B.row?.(g,.05,L-.05,41.7,{every:.72,ink:'#8d7f6b',out:.2})
      if(g===south)loose(RED,PLAIN,()=>{block(g,L*.52-.05,L*.52+.05,35.4,37.4,-.12,-.2);block(g,L*.52-.8,L*.52+.8,36.6,36.7,-.12,-.2)})
    }
    wall(north,44,[],rub)
    const L=back.long,edge=[.55,L-1.35]
    use(rub,()=>{B.lump(back,0,edge[0],24.5,44,0,-1.2);B.lump(back,edge[1],L,24.5,44,0,-1.2)})
    // The wall of 1930 lies a little behind them.
    const g=F(back.at(edge[0],-.45),back.at(edge[1],-.45)),W=g.long
    wall(g,40.8,[...hole(g,W*.62,36.9,.5,1.1),...hole(g,W*.17,31,.75,2.3,'dark',.8),...hole(g,W*.66,25.8,3.1,6.6,'dark',1.6,'round')],{ink:PALE,kind:PLASTER})
    loose('#bfb296',PLAIN,()=>{for(let y=33.4;y<40;y+=.62)block(g,.1,W-.1,y,y+.03,.02)})
    use(rub,()=>B.lump(g,0,W*.3,24.5,28.6,.3,-.3))
    // A bird painted in blue.
    loose('#86a8d8',PLAIN,()=>{const q=(...w)=>k.polygon(w.map(([a,y])=>spot(g,W*.72+a,.03,y)));q([-.9,34.2],[-.2,33.6],[.5,33.7],[.7,34.6],[-.3,34.9]);q([.1,34.7],[.6,34.6],[1.1,36.2],[.8,36.3]);q([.8,36.3],[1.1,36.1],[1.25,36.9],[.7,36.6]);q([.4,33.6],[1.2,33.1],[1.3,33.5],[.6,34.1])})
    // The studio, covered with shingles, bends in the middle.
    const o=.5,a=back.at(.75,-.2),b=back.at(W*.36+.5,o),c=back.at(L-1,o),d=back.at(L-1,-.4),bay=[F(a,b),F(b,c),F(c,d)]
    bay.forEach((e,i)=>wall(e,44,i===0?win(e,[e.long*.45],41.8,.9,1.4,{n:1}):[],{ink:BAY,kind:SLATE,y0:40.5}));loose(BAY,PLAIN,()=>{k.lid([a,b,c,d],44);k.polygon([a,b,c,d].map(([x,z])=>[x,40.5,z]).reverse())})
    const e=bay[1],m=e.long*.52,s=F(e.at(m-1.35,.45),e.at(m+1.35,.45));loose('#d9d0ba',PLAIN,()=>{B.lump(e,m-1.45,m+1.45,41.3,41.5,.5,0);B.lump(e,m-1.45,m-1.3,41.5,43.8,.5,0);B.lump(e,m+1.3,m+1.45,41.5,43.8,.5,0)})
    wall(s,43.8,win(s,[1.35],41.65,2.3,1.95,{bars:[4,3]}),{ink:'#d9d0ba',kind:PLASTER,y0:41.5})
    loose(OAK,WOOD,()=>k.beam(spot(e,m+1.1,-.4,44.5),spot(e,m+1.1,2.1,44.7),.34,.34))
    // The roof spreads at its foot.
    const low=grow(ROOF,.05),mid=grow(ROOF,-1.45),tips=[[-27.3,-5.4,49.3],[-23.5,-8.4,49.1]],near=q=>tips.reduce((z,t)=>Math.hypot(t[0]-q[0],t[1]-q[1])<Math.hypot(z[0]-q[0],z[1]-q[1])?t:z)
    use({ink:TILE,kind:SLATE},()=>low.forEach((q,i)=>{const j=(i+1)%5,r=low[j];R.up([[q[0],43.75,q[1]],[r[0],43.75,r[1]],[mid[j][0],45.4,mid[j][1]],[mid[i][0],45.4,mid[i][1]]],[-26,-6.3])}))
    R.slates(mid,45.4,tips,{over:0});loose('#4d3029',PLAIN,()=>k.polygon(low.map(([x,z])=>[x,43.7,z]).reverse()))
    stack(-27.4,-3.9,42,44.6,49.9,.75,.6,'#b39a76')
    const w=F(ROOF[0],ROOF[1]);loose('#8f7a6c',PLAIN,()=>{const q=(a,t)=>{const y=45.7+t*3.3,i=1.62+t*1.95;return spot(w,w.long*.42+a,-i+.12,y+.1)};k.quad(q(-.55,.05),q(.55,.05),q(.55,.95),q(-.55,.95))})
  })
  item(['Walls of the upper castle','Mauern der Oberburg'],['A broken wall with an arched opening leans against the tower. Low walls, partly rebuilt, hold the terraces of the garden.','An den Turm lehnt sich eine gebrochene Mauer mit einer Bogenöffnung. Niedrige, teils neu aufgesetzte Mauern halten die Terrassen des Gartens.'],()=>{
    B.ruin([[-20.6,-9.4,36.4],[-20.2,-11.6,34.4],[-19.6,-15,31.4]],{thick:1.2,rough:.5,holes:[[1,1.6,29,1.2,2.6,1]]})
    B.ruin([[-20.4,-14.6,30.6],[-22.6,-16,28.6],[-27,-17.4,28],[-30.6,-19.4,27.4],[-33.4,-18.6,27.2]],{thick:.7,rough:.3});B.ruin([[-39.6,-15.2,28.4],[-37.6,-12.4,28.2],[-36,-10.2,28]],{thick:.7,rough:.2});B.ruin([[-42.4,-8.6,27.2],[-40.4,-5.6,27.2],[-38.6,-3.4,27]],{thick:.6,rough:.2})
  })
  item(['Ruined house','Hausruine'],['This house of the lower castle lost its roof; the castle was damaged about 1945. Its front with a curved gable and red window frames still stands up to the attic; the rooms behind are open to the sky.','Dieses Haus der Unterburg hat sein Dach verloren; um 1945 wurde die Burg beschädigt. Die Front mit geschweiftem Giebel und roten Fensterrahmen steht noch bis zum Dachgeschoss, die Räume dahinter sind offen.'],()=>{
    const n=[-30.4,-60.1],w=[-37.8,-55.1],f=F(n,w),L=f.long,t=.7,b=F(f.at(L,-t),f.at(0,-t)),line=[[0,22.6],[.7,22.9],[1.6,23.5],[2.6,24.5],[3,24.9],[7.3,24.9],[7.6,24.3],[7.9,23.9],[8.5,23.6],[L,22.8]]
    const list=[[3.9,23.35,1,1.15],[6,23.35,1,1.15],[2.6,21,2.2,1.2],[7,21,2.2,1.2],[2.7,18.7,1.1,1.3],[7,18.7,1.1,1.3]],grey={ink:'#b3aa98',kind:PLASTER},foot=12
    use(grey,()=>{
      front(k,f,[[0,foot],[L,foot],...line.slice().reverse()],list.flatMap(([u,y,w,h])=>hole(f,u,y,w,h,'open',t/2)))
      front(k,b,[[0,foot],[L,foot],...line.map(([u,y])=>[L-u,y])],list.flatMap(([u,y,w,h])=>hole(b,L-u,y,w,h,'open',t/2)))
      line.slice(1).forEach(([u,y],i)=>{const [a,c]=line[i];R.up([spot(f,a,0,c),spot(f,u,0,y),spot(f,u,-t,y),spot(f,a,-t,c)])})
    })
    list.forEach(([u,y,w,h])=>framed(n,[-37.8,-55.1],u,y,w,h,t,{bars:w>2?1:0}))
    B.ruin([[-21.7,-47.2,19.4],[-25,-52.1,19.8],[-26.8,-54.8,21.8],[-29.2,-58.3,22.5],[-30.4,-60.1,22.7]],{thick:.7,rough:.25,ink:'#b3aa98',holes:[[1,1.7,18.4,2.2,1.2],[2,1.5,15.6,.7,.7],[1,1.6,12.9,1.3,1.9,1],[2,2.8,18.7,1.1,1.2]]})
    framed([-25,-52.1],[-26.8,-54.8],1.7,18.4,2.2,1.2,.7,{bars:2});framed([-26.8,-54.8],[-29.2,-58.3],2.8,18.7,1.1,1.2,.7)
    k.lid([[-30.6,-59.4],[-37.2,-54.9],[-29,-42.8],[-22.4,-47.3]],17.5)
  })
  item(['House of the lower castle','Haus der Unterburg'],['The neighbouring house kept its roof. Its open gable towards the ruin shows the beams of the attic.','Das Nachbarhaus hat sein Dach behalten. Der offene Giebel zur Ruine zeigt die Balken des Dachstuhls.'],()=>{
    const r=[[-37.8,-55.1],[-44.7,-50.4],[-38.7,-41.4],[-31.7,-46.1]],h=house(r,22.5,[[-34.7,-50.6],[-41.7,-45.9],27.6],{gables:{1:'plain',3:'plain'},ink:'#d8cdb4',roofInk:GREY,bare:[3],over:.35,own:[0,1,1,0],ops:{
      0:f=>[...win(f,[1.9],20.9,2,1.25,{bars:[4,2]}),...win(f,[5.6],20.9,1,1.25),...win(f,[1.4,6.5],18.4,.85,1.25),...win(f,[4],18.4,1,1.5)],1:f=>[...win(f,[3,7.6],20.9,1,1.2),...win(f,[5.4],24,.8,1)],2:f=>[...win(f,[2,6.2],20.9,1,1.2),...win(f,[6.2],18.4,1,1.2),...hole(f,3.8,17.3,1.1,2.1,'door')]}})
    const g=F(r[3],r[0]);wall(g,22.4,[...hole(g,3,18.2,1,2,'dark'),...hole(g,7.4,18.6,1,1.2,'dark')],{ink:'#b3aa98',kind:PLASTER})
    const i=F(g.at(0,-.7),g.at(g.long,-.7)),L=i.long;loose('#2b2521',PLAIN,()=>k.polygon([spot(i,0,0,22.4),spot(i,L,0,22.4),spot(i,L/2,0,27.4)]))
    loose(OAK,WOOD,()=>{for(const u of [.3,.5,.7])block(g,L*u-.09,L*u+.09,22.4,22.4+5*(1-Math.abs(u-.5)*2)-.2,-.3,-.48);block(g,L*.24,L*.76,24.7,24.9,-.28,-.46);block(g,0,L,22.35,22.55,.02,-.2)})
    use({kind:RUBBLE,ink:'#8f8471'},()=>{const s=h[0];for(let j=0;j<9;j++){const u=7.8-j*.8,y=17.6-j*.42;B.lump(s,u-.4,u+.4,y-2.4,y,1.5,0)}})
  })
  item(['Shed by the yard','Schuppen am Hof'],['A lean roof rests against a taller wall of rubble.','Ein Pultdach lehnt an einer höheren Mauer aus Bruchstein.'],()=>{
    const q=[[-21.7,-47.2,19.4],[-29.2,-42.3,19.4],[-25.2,-36.4,23.4],[-17.7,-41.2,23.4]],o=grow(q.map(([x,z])=>[x,z]),.3)
    use({ink:GREY,kind:SLATE},()=>R.up(o.map(([x,z],i)=>[x,q[i][2],z])));sides(q.map(([x,z])=>[x,z])).forEach((f,i)=>i!==2&&wall(f,19,i===0?[...hole(f,2.6,17.4,2,1.6),...hole(f,6,17.4,1.6,1.6)]:[],{...rub,top:[[f.long,q[(i+1)%4][2]-.1],[0,q[i][2]-.1]]}))
    B.ruin([[-25.6,-36.2,24],[-21.4,-39,24.6],[-17.4,-41.4,24.3]],{thick:.7,rough:.3,holes:[[0,3,21,.7,.9]]})
    const s=[[-14.1,-43.7],[-17.6,-41.3],[-15.7,-38.6],[-12.2,-41]];house(s,19.3,[[-15.9,-42.6],[-13.9,-39.8],20.9],{gables:{0:'plain',2:'plain'},own:[0,0,1,1],...rub,roofInk:'#8f6048',over:.3})
  })
  item(['Mansion','Herrenhaus'],['The house with its hipped roof and striped shutters was built in the 18th century below the tower.','Das Haus mit Walmdach und gestreiften Läden entstand im 18. Jahrhundert unterhalb des Turms.'],()=>{
    const r=[[-51.3,-33.7],[-60.8,-28.5],[-54.9,-17.8],[-45.4,-23]],y=[20.1,23.3],pair=(f,us,shut=[])=>[...y.flatMap((v,i)=>us.flatMap((u,j)=>{if(shut.includes(i*10+j)){loose('#8f2f2c',PLAIN,()=>block(f,u-.5,u+.5,v,v+1.6,.05));return []}striped(f,u,v,1,1.6);return pane(f,u,v,1,1.6,{ink:RED})}))]
    house(r,26.3,[[-54,-27.8],[-51.7,-23.6],31.8],{ink:WHITE,roofInk:ORANGE,over:.55,own:[0,0,1,1],ops:{0:f=>pair(f,[1.9,5.4,8.9],[2,10]),1:f=>pair(f,[1.8,4.8,7.6,10.4]),2:f=>pair(f,[1.6]),
      3:f=>{const L=f.long;loose(RED,PLAIN,()=>{block(f,L*.5-.95,L*.5-.7,19.2,21.9,.1);block(f,L*.5+.7,L*.5+.95,19.2,21.9,.1);block(f,L*.5-1.1,L*.5+1.1,21.9,22.2,.2)});return [...hole(f,L*.5,19.3,1.4,2.6,'door'),...pair(f,[1.7,4,L-4,L-1.7]),...pane(f,L*.5,23.3,1,1.6,{ink:RED})]}}})
    const w=[[-46.6,-22],[-53.7,-18.2],[-51.1,-13.9],[-44.4,-17.8]];house(w,26.2,[[-51.3,-22.4],[-47.8,-15.9],30],{ink:WHITE,roofInk:ORANGE,over:.5,own:[0,0,1,1],bare:[0],ops:{1:f=>pair(f,[2.6]),2:f=>pair(f,[1.8,4,6.1]),3:f=>pair(f,[2.4])}})
    for(const s of [r,w])sides(s).forEach((f,i)=>!(s===w&&!i)&&loose(RED,PLAIN,()=>block(f,-.05,f.long+.05,26,26.25,.16)))
    const [a,b,,d]=sides(r);for(const [f,us] of [[a,[3.4,7.4]],[b,[3,6.2,9.6]],[d,[3.4,8.6]]])for(const u of us)R.gaube(f,u,27.5,1,.85,[26.3,31.8,5],1,{ink:ORANGE})
    stack(-53.8,-27.4,-28,30,33.2,.9,.7,'#8d4f3e');stack(-51.6,-23.4,-28,30,33,.8,.7,'#8d4f3e')
    // Terrace before the house.
    B.ruin([[-51,-34.6,19.6],[-56.4,-37.4,19.4],[-61.8,-33.6,19.2],[-61.4,-28.8,19.1]],{thick:.5,rough:.05})
  })
  item(['Cottage in the meadow','Häuschen in der Wiese'],['A small house with a long tiled roof stands below the castle by the lane.','Ein kleines Haus mit langem Ziegeldach steht unterhalb der Burg am Weg.'],()=>{
    const r=[[-42.3,-85.9],[-48.4,-85.9],[-48.4,-81.1],[-42.3,-81.1]],y=ground(-45,-85.9);house(r,[y+2.1,y+2.1,y+4.3,y+4.3],[[-42.3,-82.4],[-48.4,-82.4],y+6.4],{gables:{1:'plain',3:'plain'},own:[0,1,1,0],ink:'#ded5c0',roofInk:'#7b5547',over:.35,ops:{0:f=>hole(f,3.4,y+.2,1,1.7,'door'),1:f=>[...win(f,[2.4],y+3,.8,1.1,{ink:'#a25a4e'}),...win(f,[1.9],y+.7,.6,1),...win(f,[4],y+2.6,.5,.9)],3:f=>win(f,[2.6],y+2.8,.8,1.1)}})
    const f=F(r[0],r[1]);loose('#efe9dc',PLAIN,()=>block(f,1.9,4.7,y+3.2,y+4.05,-.75,-1.6));loose('#4d5a60',PLAIN,()=>{for(let i=0;i<4;i++)block(f,2.02+i*.67,2.56+i*.67,y+3.3,y+3.95,-.72,-.76)});use({ink:'#7b5547',kind:SLATE},()=>R.up([spot(f,1.7,-.5,y+4.05),spot(f,4.9,-.5,y+4.05),spot(f,4.9,-3.3,y+6.2),spot(f,1.7,-3.3,y+6.2)]))
    stack(-43.6,-82.9,0,y+5.6,y+7.4,.6,.6,'#ded5c0')
  })
  item(['Late Roman fort','Spätrömisches Kastell'],['Romans guarded a crossing of the Rhine here in the 4th century. The foot of the wall with two towers was uncovered in the 1970s and can be seen in the grass.','Im 4. Jahrhundert sicherten Römer hier einen Rheinübergang. Der Mauerfuß mit zwei Türmen wurde in den 1970er Jahren freigelegt und ist in der Wiese zu sehen.'],()=>{
    const low={thick:1,rough:.25,ink:'#a89a86'};B.ruin([[.4,13.6,19.2],[.2,20,18.5],[-1.2,24.4,18.3],[-1.4,29.4,18],[-2,34.6,17.6],[-3,39.6,18.1]],low)
    B.ruin(arc(3,12.2,2.7,200,-120,14).map(([x,z])=>[x,z,19.5]),{...low,thick:.9});B.ruin(arc(-4.6,42.2,2.5,390,60,14).map(([x,z])=>[x,z,18.2]),{...low,thick:.8})
  })
  for(const [x,z,s] of [[-34,-27,.6],[-31,-24,.8],[-36,-22,.7],[-29,-21,.6],[-25,-20,.5],[-33,-13,.6],[-45,-41,1.3],[-41,-68,.6],[-48,-66,.7],[-33,-68,.7],[-52,-46,.8]])p.tree(x,z,s)
  p.person(-31,-39,40,{coat:'#6a7a42'});p.person(5,24,250,{coat:'#46607a'});p.person(6.2,24.6,240,{coat:'#8a3d34'})
}
export const castle=inValley(town,{river:-.6},{
  id:'sponeck',name:['Sponeck Castle','Burg Sponeck'],place:['Sasbach-Jechtingen, Germany','Sasbach-Jechtingen'],spot:[7.5843,48.1139],zero:180,survey:140,office:'bw',themes:[['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[WHITE,PLASTER],trim:RED,roof:[TILE,TILES],finial:0,loose:true,openings:(k,ground,data)=>{for(const b of data)if(b.foot.some(r=>r.some(([x,z])=>Math.hypot(x+30,z+30)<70)))b.skip=true;return []}},
  clear:(x,z)=>within(OWN,x,z)||within([[-8,4],[-12,48],[4,48],[14,6]],x,z),
  mini:{view:[[-32,24,-28],20,24,150],foot:2},table:[-30,-26,58,20],more,
  about:['Outlines and heights of tower, houses and walls were read from the laser survey and aerial pictures of Baden-Württemberg, to about half a metre. Fronts and windows are drawn by hand after photographs. The castle is private; sides that no photograph shows, such as the backs of the houses towards the yard, are assumed.','Umrisse und Höhen von Turm, Häusern und Mauern wurden aus der Laservermessung und Luftbildern von Baden-Württemberg gelesen, auf etwa einen halben Meter genau. Fronten und Fenster sind nach Fotos von Hand gezeichnet. Die Burg ist in Privatbesitz; Seiten, die kein Foto zeigt, etwa die Hofseiten der Häuser, sind angenommen.'],
  stages:[[2025,['Today','Heute'],['Tower, mansion and ruined houses as they stand today.','Turm, Herrenhaus und Hausruinen, wie sie heute stehen.']]],
  home:[[-32,26,-26],18,12,125],
  sights:[[['Tower','Turm'],[-26,37,-6],140,6,42],[['River side of the tower','Rheinseite des Turms'],[-27,37,-7],325,8,40],[['Lower castle','Unterburg'],[-36,20,-50],335,10,44],[['Mansion','Herrenhaus'],[-52,24,-24],10,16,46],[['Roman fort','Römisches Kastell'],[0,17,27],70,48,62]],
  story:[],
  sources:[['Alle Burgen: Sponeck','https://www.alleburgen.de/bd.php?id=11070']]
})
