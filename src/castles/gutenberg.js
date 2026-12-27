import {inValley} from './valley.js'
import town from './towns/gutenberg.js'
import {builder} from './upper.js'
import {LEAVES,PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'

// Gutenberg Castle above Balzers. Outlines and heights of walls and roofs after the surface model of swisstopo (half a metre), fronts by hand after photographs.
// Level 0 lies at 520 m above the sea; the inner court at 15, the lower court in the north at 3.5.
const PALE='#cfc9bb',STONE='#979084',TILE='#664e43',BOARD='#6b5a49'
// The inner castle, corner by corner against the clock from the gable in the north: x, z, height of the wall.
const CORE=[[-13.2,21.7,28.2],[-28.3,27.2,28.4],[-30.6,32.4,29.6],[-33.4,38,28.4],[-32.8,45,28.4],[-30,51.4,28.6],[-25,54,28.8],[-18.1,58.4,28.8],[-12.6,53.6,28.8],[-8.6,51.4,29],[.9,48.7,29.4],[1.3,38.4,29.4],[-1.6,33,29.4],[-5.2,28.4,29.2]]
const TOWER=[[-19.3,47.9],[-24.6,53.6],[-18.1,58.4],[-12.9,53.4]]
function more(k,ground,p,data){
  const T=builder(k,ground,{stone:STONE,roof:TILE,white:PALE,trim:'#b3aa99',timber:BOARD,shutter:['#a8322f','#ece8de']}),{m,R,B,u:use,item,P,wall,row,house,stack,pane,loose,block,F,spot,sides,arc,grow}=T,rub={ink:STONE,kind:RUBBLE}
  const hole=(f,u,y,w,h,back='dark',deep=.6)=>[[f.at(u),y,'rect',w,h,deep,back]],holes=(f,us,y,w=.5,h=.7)=>us.flatMap(u=>hole(f,u,y,w,h)),win=(f,us,y,w=.8,h=1.1)=>us.flatMap(u=>pane(f,u,y,w,h,{ink:'#a79d8c'}))
  data.around.trees=data.around.trees.filter(([x,z])=>!within([[-24,-14],[-8,-18],[14,-10],[36,6],[36,32],[26,58],[-18,64],[-37,52],[-38,34],[-33,12]],x,z))
  /** A roof with one slope: ring against the clock with its own heights, underside included. */
  const shed=(q,over=.4)=>use({ink:TILE,kind:SLATE},()=>{const o=grow(q.map(([x,z])=>[x,z]),over).map(([x,z],i)=>[x,q[i][2],z]);R.up(o);k.polygon(o.map(([x,y,z])=>[x,y-.16,z]).reverse())})
  /** Closed shutters with red and white lozenges. */
  const lozenge=(f,u,y,w=1.7,h=1.25)=>{loose('#ece8de',PLAIN,()=>block(f,u-w/2,u+w/2,y,y+h,.1));loose('#a8322f',PLAIN,()=>{for(let i=0;i<4;i++){const c=u-w/2+w*(i+.5)/4,r=w/8.6;k.quad(spot(f,c-r,.115,y+h/2),spot(f,c,.115,y+.06),spot(f,c+r,.115,y+h/2),spot(f,c,.115,y+h-.06))}});loose('#6d5a48',PLAIN,()=>{block(f,u-w/2-.1,u+w/2+.1,y+h,y+h+.1,.14);block(f,u-w/2-.1,u+w/2+.1,y-.1,y,.14)})}
  const fs=sides(CORE),top=i=>CORE[i%CORE.length][2],part=(i,ops=[],o)=>wall(fs[i],top(i),ops,{ink:PALE,kind:PLASTER,top:[[fs[i].long,top(i+1)],[0,top(i)]],...o})
  // Openings right under the eaves, as between merlons.
  const gaps=(f,n,y,from=.8,to=f.long-.8)=>Array.from({length:n},(_,i)=>hole(f,from+(to-from)*(i+.5)/n,y,.75,1,'dark',.7)).flat()

  item(['Keep','Bergfried'],['The square tower stands on the southern edge of the rock. It belongs to the medieval castle; its roof and top storey date from the rebuilding of 1905 to 1910.','Der quadratische Turm steht am Südrand des Felsens. Er gehört zur mittelalterlichen Burg, Dach und oberstes Geschoss stammen vom Wiederaufbau von 1905 bis 1910.'],()=>{
    sides(TOWER).forEach((f,i)=>{const L=f.long;wall(f,37.9,[...hole(f,L*.3,36.1,.95,1.15,'pane'),...hole(f,L*.68,36.1,.95,1.15,'pane'),...i===1?[...hole(f,L*.5,33.6,.35,.75),...pane(f,L*.5,30.6,.75,1.1,{kind:'round',ink:'#a79d8c'})]:i===2?[...pane(f,L*.36,32.6,.55,1.3,{kind:'round',ink:'#a79d8c'}),...pane(f,L*.56,32.6,.55,1.3,{kind:'round',ink:'#a79d8c'}),...hole(f,L*.4,29.9,.6,.9)]:hole(f,L*.5,31.5,.4,.9)],{ink:PALE,kind:PLASTER,y0:i===1||i===2?28.6:14})
      loose('#b6ae9e',PLAIN,()=>{if(i===1||i===2)block(f,0,L,28.5,28.75,.1)});loose(BOARD,WOOD,()=>block(f,-.3,L+.3,37.6,37.9,.45,0,.1))})
    R.slates(TOWER,38,[[-18.7,53.4,43.4]],{over:.75});R.vane(-18.7,43.3,53.4,2)
  })
  item(['Palace','Palas'],['The dwelling house closes the inner court to the north. Its high gable was raised again in the years after 1905, when the sculptor Egon Rheinberger rebuilt the ruin after old views and finds.','Das Wohnhaus schließt den inneren Hof nach Norden. Sein hoher Giebel wurde nach 1905 wieder aufgesetzt, als der Bildhauer Egon Rheinberger die Ruine nach alten Ansichten und Funden aufbaute.'],()=>{
    const nw=fs[0],g=F([-5.2,28.4],[-13.2,21.7]),L=nw.long
    part(0,[...win(nw,[3,8.6],24.6,1.1,1),...pane(nw,6.1,24.6,.9,1,{ink:'#a79d8c'}),...win(nw,[11.4,14.2],24.9,.7,.9),...holes(nw,[2.2,7,12.6],20.6,.4,.6)]);loose('#a8322f',PLAIN,()=>{for(const s of [-1,1])block(nw,6.1+s*.78-.25,6.1+s*.78+.25,24.6,25.6,.09)});loose('#d9d5ca',PLASTER,()=>block(nw,3.6,6.9,18.6,23.4,.03))
    // Gable to the east with its hatch: the wall curves up from the lower ring wall.
    const G=g.long;wall(g,28.2,[...hole(g,6.6,31.4,2.1,.7),...holes(g,[4.9,6.1,7.4,8.4],29.5,.45,.7),...holes(g,[5.6,7.6],27.4,.4,.7),...win(g,[7.9],26,.7,1),...hole(g,5.4,25.6,.35,.8),...win(g,[8.4],22.4,.7,.9),...hole(g,6.4,34,.35,.6),...win(g,[8.3],19.2,.65,.9)],{ink:PALE,kind:PLASTER,top:[[G,28.2],[7.1,35.5],[6.3,35.7],[5.9,34.7],[4.6,32.4],[3,30.3],[1.4,29.3],[0,29.2]]});loose('#a8322f',PLAIN,()=>{for(const s of [-1,1])block(g,8.4+s*.62-.2,8.4+s*.62+.2,22.4,23.3,.09)})
    // Roof: steep to both sides, flatter over the gallery on the side of the court.
    const a=g.at(6.7,-.3),b=[-27.2,32.6],e0=nw.at(-.25,.5),e1=nw.at(L+.2,.5),s0=[-7.4,28.8],s1=[-23.6,35.4],c0=[-5.8,33.4],c1=[-20.8,39.2],q=(v,y)=>[v[0],y,v[1]],slab=(...w)=>{R.up(w);k.polygon(w.map(([x,y,z])=>[x,y-.18,z]).reverse())}
    use({ink:TILE,kind:SLATE},()=>{slab(q(e0,27.9),q(e1,27.9),q(b,35.4),q(a,35.4));slab(q(s1,29.2),q(s0,29.2),q(a,35.4),q(b,35.4));slab(q(c1,26.8),q(c0,26.8),q(s0,29.2),q(s1,29.2))});loose(TILE,PLAIN,()=>k.beam(q(a,35.45),q(b,35.45),.28,.18))
    const c=F([-20.4,38.9],[-6.2,33.2]);wall(c,26.7,[...win(c,[2.4,5.2,9,12],23.4,.9,1.3),...win(c,[2.4,5.2,12],19.4,.9,1.4),...hole(c,8.8,15.2,1.3,2.4,'door')],{ink:PALE,kind:PLASTER,y0:14})
    for(const [u,y] of [[4,31.6],[9.6,31.8],[4.4,29.4],[7.4,29.4],[11.4,29.6]])R.gaube(nw,u,y,1.3,.55,[27.9,35.4,5.2],1);for(const [x,z,y] of [[-15.4,24.3,33.2],[-21.4,26.6,33]])stack(x,z,20,28.6,y,.8,.7,'#a59c8c');R.vane(-17.5,35.4,27.9,1.5)
  })
  item(['West range','Westtrakt'],['Rooms along the western wall. Their arched windows look down some sixty metres to the plain of the Rhine.','Räume an der Westmauer. Ihre Bogenfenster blicken rund sechzig Meter tief auf die Rheinebene.'],()=>{
    part(1,[...win(fs[1],[2,4],25.6,.7,1),...holes(fs[1],[3],21,.4,.7)],{ink:'#b3ac9e',kind:RUBBLE});part(2,[...pane(fs[2],2,24.6,.6,1.6,{n:2,kind:'round',ink:'#c1b7a5'}),...pane(fs[2],4.4,24.6,.6,1.6,{n:2,kind:'round',ink:'#c1b7a5'}),...win(fs[2],[3],20.4,.8,1.1)],{ink:'#b3ac9e',kind:RUBBLE})
    part(3,[...pane(fs[3],1.8,25,.6,1.05,{n:2,ink:'#c1b7a5'}),...pane(fs[3],5,25,.6,1.05,{n:3,ink:'#c1b7a5'}),...pane(fs[3],3,21.6,.6,1.6,{n:2,kind:'round',ink:'#c1b7a5'}),...win(fs[3],[5.6],18,.8,1.1)],{ink:'#b3ac9e',kind:RUBBLE});part(4,[...pane(fs[4],2.3,25,.6,1.05,{n:3,ink:'#c1b7a5'}),...pane(fs[4],2.4,21.8,.62,1.75,{n:3,kind:'round',ink:'#c1b7a5'}),...pane(fs[4],5.2,17.6,1.3,1,{kind:'round',ink:'#c1b7a5'})],{ink:'#b3ac9e',kind:RUBBLE})
    const r=[[-29.6,35.4],[-33.4,38],[-32.8,45],[-30,51.4],[-24.4,48.6],[-23.6,36.6]];R.slates(r,28.3,[[-28.4,36.6,32.8],[-27.8,49.2,32.8]],{over:.45,own:[0,0,0,1,1,0]})
    const c=F([-24.2,48.6],[-23.4,36.6]);wall(c,28,[...win(c,[2.6,5.6],23.8,.9,1.3),...win(c,[2.6,5.6],19.8,.9,1.4),...hole(c,4.1,15.4,1.2,2.3,'door')],{ink:PALE,kind:PLASTER,y0:14})
    // Stair turret in the corner of the court, and the pointed roof over the bend of the wall.
    house([[-25.2,36.2],[-25.4,40.6],[-20.6,41],[-20.4,37.6]],[27.4,27.4,27.4,27.4],[[-25,38.6],[-20.6,39.2],31.2],{gables:{2:'plain'},ink:PALE,y0:14,ops:{2:f=>[...win(f,[1.7],23,.8,1.2),...win(f,[1.7],19,.8,1.2)],1:f=>holes(f,[2.4],25,.5,.8)}})
    const t=[[-28.3,27.2],[-30.6,32.4],[-31.8,35],[-27,35.4],[-25,30.6]];R.slates(t,29.4,[[-28.6,31.8,38.8]],{over:.5});R.vane(-28.6,38.7,31.8,1.4);use({ink:PALE,kind:PLASTER},()=>k.solid(t,27,29.4));stack(-31.4,41.2,85,28.8,31.6,.7,.6,'#a59c8c')
    // A broken gable stands up between this range and the keep.
    const w=F([-29.4,50.6],[-23.6,48.2]);use({ink:PALE,kind:PLASTER},()=>{for(const f of [w,F(w.at(w.long,-.8),w.at(0,-.8))]){const s=f===w?v=>v:v=>w.long-v,line=[[0,28.6],[1.6,30.6],[2.2,32.8],[2.4,34.6],[3.2,34.8],[3.5,33.6],[4.2,33.4],[4.5,31],[5.6,28.6]],q=line.map(([u,y])=>[s(u),y]);T.front(k,f,f===w?q.reverse():q,[])}const line=[[1.6,30.6],[2.2,32.8],[2.4,34.6],[3.2,34.8],[3.5,33.6],[4.2,33.4],[4.5,31],[5.6,28.6]];line.slice(1).forEach(([u,y],i)=>{const [a,b]=line[i];k.quad(spot(w,a,0,b),spot(w,u,0,y),spot(w,u,-.8,y),spot(w,a,-.8,b))})})
  })
  item(['Ring wall to the south and east','Ringmauer nach Süden und Osten'],['The ring wall follows the edge of the rock and carries a walk under narrow roofs. Finds suggest that the castle was begun about 1200.','Die Ringmauer folgt dem Rand des Felsens und trägt einen Wehrgang unter schmalen Dächern. Funde sprechen für einen Baubeginn um 1200.'],()=>{
    part(5,[...hole(fs[5],2.6,25.4,.6,1),...hole(fs[5],1.8,19.4,.5,.9)]);part(6,[...hole(fs[6],1.4,18.6,.8,1.4)]);part(7,[...holes(fs[7],[3],26,.6,.9),...holes(fs[7],[4.6],21,.5,.8)]);part(8,[...gaps(fs[8],2,27.6),...holes(fs[8],[2.4],24.4,.5,.8)]);part(9,[...gaps(fs[9],5,27.8),...holes(fs[9],[2,5.4,8.4],25,.45,.8),...holes(fs[9],[3.2,6.8],21.6,.35,.6)]);part(10,[...gaps(fs[10],5,28),...holes(fs[10],[2.8,6.6],24.8,.5,.8),...holes(fs[10],[4],17.4,.8,.7)]);part(11,holes(fs[11],[3],25,.8,1));part(12,[...holes(fs[12],[1.6,4.2],25.4,.35,.6)])
    lozenge(fs[5],3.6,22.4);lozenge(fs[6],5,22.4)
    // Inner faces of the bare wall in the north-east and its top.
    use({ink:PALE,kind:PLASTER},()=>{for(const i of [11,12]){const f=fs[i],b=F(f.at(f.long,-1.4),f.at(0,-1.4));wall(b,29.3,[],{ink:PALE,kind:PLASTER,y0:14});k.quad(P(f.at(0,0),29.4),P(f.at(f.long,0),29.3),P(f.at(f.long,-1.4),29.3),P(f.at(0,-1.4),29.4))}})
    // Roofs over the walk: south, south-east and east.
    shed([[-30,51.4,28.6],[-25,54,28.8],[-22.6,51.4,31],[-28.4,48.8,31]]);R.slates([[-12.8,53.6],[-8.6,51.4],[.9,48.7],[-1.8,44.4],[-8,44.2],[-13.4,47.4],[-15.8,50.2]],29,[[-12.4,50.2,32.2],[-8.2,48,33.4],[-2.6,46.8,31.4]],{over:.45,own:[0,1,2,2,1,0,0]});shed([[.9,48.7,29.5],[1.3,38.4,29.5],[-3.2,38.2,27.2],[-3.4,45,27.2]])
    const c=[F([-3.4,38.2],[-3.4,45]),F([-3.4,44.4],[-13.4,47.4]),F([-13.6,47.2],[-16,50.4])];c.forEach((f,i)=>wall(f,27.2,i===1?[...win(f,[2.4,5.2,8],23.4,.9,1.2),...hole(f,5.2,15.4,1.4,2.4,'door')]:i?[]:win(f,[2,4.8],23.4,.8,1.2),{ink:PALE,kind:PLASTER,y0:14}))
  })
  item(['Lower castle','Vorburg'],['Tower, gate and low houses around the lower court were mostly built anew after 1905. Rheinberger lived here and ran an inn.','Turm, Tor und niedrige Häuser um den unteren Hof entstanden größtenteils nach 1905 neu. Rheinberger wohnte hier und betrieb eine Gastwirtschaft.'],()=>{
    // Square tower in the north-west and the building that joins it to the palace.
    const t=[[-25,9.4],[-29.4,14],[-25,17.8],[-20.8,13]];sides(t).forEach((f,i)=>wall(f,20.6,[...pane(f,f.long*.34,18.8,.55,.9,{n:2,ink:'#a79d8c'}),...holes(f,[f.long*.72],18.9,.5,.8),...holes(f,[f.long*.5],14.6,.35,.8),...holes(f,[f.long*.4],10.4,.3,.8)],rub));R.slates(t,20.7,[[-25,13.6,27.6]],{over:.6});R.tip(-25,27.5,13.6,1.2)
    house([[-22.6,12.8],[-26.6,17.2],[-20.4,24.2],[-15.6,20]],18.2,[[-24.6,15],[-18,22.1],22.4],{gables:{0:'plain',2:'plain'},...rub,bare:[0,2],ops:{1:f=>win(f,[3,6],15,.7,1),3:f=>[...win(f,[2.4,5.4],15,.7,1),...hole(f,4,8,1.4,2.4,'door')]}})
    // Gate below the palace.
    const g=[[-13.8,11],[-13,17.6],[-7.2,16.2],[-8.2,9.6]],gs=sides(g);gs.forEach((f,i)=>wall(f,15,[...gaps(f,3,13.7,.3,f.long-.3),...i===1?[[f.at(3.1),11.4,'round',2,2.1,.8,'door']]:i===3?hole(f,3,6,1.6,2.4,'door'):[]],rub));R.slates(g,15.1,[[-10.6,13.6,17.2]],{over:.5});loose('#b9b09e',PLAIN,()=>{for(let i=0;i<8;i++){const a=Math.PI*i/8,b=Math.PI*(i+1)/8,q=v=>spot(gs[1],3.1+Math.cos(v)*1.2,.08,12.5+Math.sin(v)*1.2);k.beam(q(a),q(b),.32,.16)}})
    // The long low wing.
    house([[-8.4,8.4],[-5.2,11.4],[4.6,3.2],[1.2,-.4]],[10.2,10.2,10.4,10.2],[[-6.8,9.8],[2.9,1.4],12.9],{gables:{0:'plain'},bare:[2],own:[0,0,1,1],...rub,ops:{1:f=>holes(f,[2,4.4,6.8,9.4],8.9,.28,.7),3:f=>[...holes(f,[2,4.4,6.8,9.2],7,1.6,1.7),...hole(f,10.8,3.6,1,2.1,'door')]}})
    // Gatehouse: stone below, timber framing above, with a hoisting dormer and a porch.
    const h=[[5.3,-6.6],[-.9,-1],[4.2,3.6],[11,-2.4]],hs=house(h,12.6,[[2,1.6],[8.6,-4.6],16.9],{gables:{1:'plain',3:'plain'},own:[1,0,0,1],...rub,ops:{2:f=>[...hole(f,2.6,8.3,.3,.8),...pane(f,5.6,8.1,.6,.8,{ink:'#8a5a45'}),[f.at(5.9),3.9,'segment',1.5,2.3,.6,'door']],0:f=>win(f,[2.4,5.4],8.2,.8,1.1),3:f=>win(f,[2.4,4.6],8.2,.7,1),1:f=>[]}})
    const s=hs[2];loose('#c9c0ae',PLAIN,()=>block(s,.1,s.long-.1,9.9,12.4,.05));m.truss(s,9.9,[[0,12.5],[s.long,12.5]],[9.95,12.4],{step:1.7,rails:[]});loose(BOARD,WOOD,()=>{block(s,2,3.9,9.9,12.6,.12);const e=hs[3];block(e,0,e.long,9.9,12.5,.1);front2(e,[[0,12.4],[e.long,12.4],[e.long/2,16.7]],.1);const w=hs[1];front2(w,[[0,12.4],[w.long,12.4],[w.long/2,16.7]],.1)})
    use({ink:TILE,kind:SLATE},()=>{const q=(a,o,y)=>spot(s,a,o,y);for(const [x,y] of [[1.6,2.95],[4.3,2.95]]){const w=[q(x,1.1,12.9),q(x,-1.6,12.9),q(y,-1.6,14.3),q(y,1.1,14.3)];R.up(w);k.polygon(w.map(([a,b,c])=>[a,b-.1,c]).reverse())}for(const [x,y] of [[4.3,5.9],[7.5,5.9]]){const w=[q(x,2.7,6.9),q(x,0,6.9),q(y,0,8.1),q(y,2.7,8.1)];R.up(w);k.polygon(w.map(([a,b,c])=>[a,b-.1,c]).reverse())}});loose(BOARD,WOOD,()=>{for(const u of [4.7,7.1]){k.beam(spot(s,u,2.4,3.4),spot(s,u,2.4,7),.2);k.beam(spot(s,u,2.4,6.95),spot(s,u,0,6.95),.18)}k.beam(spot(s,4.6,2.4,7),spot(s,7.2,2.4,7),.2)})
    // Wings with single slopes on both sides of the eight-sided tower with its cap of shingles.
    const wing=(q,ops={})=>{shed(q);sides(q.map(([x,z])=>[x,z])).forEach((f,i)=>wall(f,q[i][2]-.1,ops[i]?.(f)??[],{...rub,top:[[f.long,q[(i+1)%q.length][2]-.1],[0,q[i][2]-.1]]}))}
    wing([[-2,-11.6,7.6],[-3.4,-7.6,9.6],[1,-3,10.2],[5.4,-6.8,8.2]],{3:f=>win(f,[2.6,5.6],5.2,.8,1),1:f=>win(f,[2,4.4],6.6,.8,1.1)});wing([[-9.8,-11.8,10.8],[-14.8,-6.8,5.8],[-10.8,-2.8,5.6],[-5.4,-8,10.6]],{0:f=>[...pane(f,3,4,.8,1.5,{kind:'round',ink:'#a79d8c'})],2:f=>[...hole(f,3.4,3.4,1.1,2.1,'door')]})
    const [x,z]=[-5.2,-11.6],oct=(r)=>arc(x,z,r,360,0,8);use(rub,()=>k.solid(oct(2.7),-9,9.1,{openings:[[340,6.2],[20,6.2],[60,3]].map(([b,y])=>[[x+Math.sin(b/57.3)*2.6,z-Math.cos(b/57.3)*2.6],y,'rect',.5,.9,.5,'dark'])}));use({ink:BOARD,kind:WOOD},()=>k.solid(oct(2.95),8.9,11));loose('#2c2824',PLAIN,()=>oct(2.8).forEach((q,i,o)=>k.beam([q[0],11,q[1]],[q[0],12.1,q[1]],.22)));m.cupola(x,z,[[3.75,11.8],[1.9,15.8],[.03,20]],{n:8,ink:'#6f665a',kind:SLATE});R.tip(x,19.9,z,1.6)
  })
  item(['Gate wall and terrace','Torwand und Terrasse'],['The road climbs from the vineyards to a gate in a tall bare wall. Behind it a terrace with grass opens, where plays are performed in summer.','Der Weg steigt von den Reben zu einem Tor in einer hohen, kahlen Mauer. Dahinter öffnet sich eine Terrasse mit Rasen, auf der im Sommer Theater gespielt wird.'],()=>{
    const f=F([1.2,47.6],[21.4,54.2]),L=f.long,b=F(f.at(L,-1),f.at(0,-1)),gate=16.4,A=(u,y,s)=>[[u-1.2,y],[u-1.2,y+1.6],[u-.85,y+2.4],[u,y+2.8],[u+.85,y+2.4],[u+1.2,y+1.6],[u+1.2,y]],cut=(g,u,y)=>front2(g,[[0,-1],[u-1.2,-1],...A(u,y),[u+1.2,-1],[L,-1],...(g===f?[[L,12.6],[L*.5,12.9],[0,14.4]]:[[L,14.4],[L*.5,12.9],[0,12.6]])],0),y=ground(...f.at(gate,-.5))
    use(rub,()=>{cut(f,gate,y);cut(b,L-gate,y);const s=A(gate,y);s.slice(1).forEach(([u,v],i)=>{const [a,c]=s[i];k.quad(spot(f,a,-1,c),spot(f,u,-1,v),spot(f,u,0,v),spot(f,a,0,c))});k.quad(spot(f,0,0,14.4),spot(f,L*.5,0,12.9),spot(f,L*.5,-1,12.9),spot(f,0,-1,14.4));k.quad(spot(f,L*.5,0,12.9),spot(f,L,0,12.6),spot(f,L,-1,12.6),spot(f,L*.5,-1,12.9));
      k.solid([[21.2,54.4],[24.2,50.6],[22.8,49.2],[19.6,53]],-6,13.8)});loose('#2b2723',PLAIN,()=>{for(const g of [f,b])for(let i=0;i<11;i++)block(g,1.4+i*1.75,1.62+i*1.75,10.9,11.15,.03)});loose('#c0b7a5',PLAIN,()=>block(f,gate-1.6,gate+1.6,y+3,y+3.2,.08))
    for(const [q] of [[[[23.8,50],[24.8,45.6],[29,39],[32.8,31.4],[28.2,26],[25.8,17],[27.6,14.2],[31.4,12],[32,8.6],[29.4,6.2],[23.4,9],[18.6,3.6],[13,-1.8]]]])for(let i=1;i<q.length;i++){const g=F(q[i-1],q[i]),h=Math.max(ground(...g.at(0,-1.6)),ground(...g.at(g.long,-1.6)))+1;use(rub,()=>k.solid([g.at(-.05),g.at(g.long+.05),g.at(g.long+.05,-.6),g.at(-.05,-.6)],Math.min(ground(...g.at(0,.6)),ground(...g.at(g.long,.6)))-2,h))}
    for(const [x,z,s] of [[-2,13.6,1.25],[13,7,1.15],[5,43,.8],[27,36,.7],[-15,2.5,.6]])p.tree(x,z,s)
    for(const [x,z,t,c] of [[17,46,20,'#7a4f45'],[18.2,45,200,'#4b6178'],[-9,20,300,'#5a6a4c'],[20,24,120,'#6b5b80'],[-6,2,30,'#8a6a4c']])p.person(x,z,t,{coat:c})
  })
  function front2(f,shape,o=0){T.front(k,o?{...f,at:(u,q=0)=>f.at(u,q+o)}:f,shape,[])}
}
export const castle=inValley(town,{river:-50,vines:260},{
  id:'gutenberg',name:['Gutenberg Castle','Burg Gutenberg'],place:['Balzers, Liechtenstein','Balzers, Liechtenstein'],spot:[9.50045,47.06562],zero:520,survey:60,office:'ch',themes:[['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[PALE,PLASTER],trim:'#a79c8c',roof:[TILE,SLATE],finial:0,loose:true},
  clear:(x,z)=>within([[-22,-13],[-8,-18],[14,-10],[36,4],[36,32],[26,58],[-18,64],[-37,52],[-36,34],[-31,12]],x,z),
  mini:{view:[[-6,12,24],215,16,125],foot:-10},table:[-4,24,44,215],
  more(k,ground,p,data){more(k,ground,p,data)},
  about:['Outlines and heights of walls and roofs were read from the surface model and aerial pictures of swisstopo, to about half a metre. Windows, shutters, timber framing and gates are drawn by hand after photographs from all sides. The inner court is hardly photographed, so its fronts are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern und Dächern sind aus dem Oberflächenmodell und den Luftbildern von swisstopo gelesen, auf etwa einen halben Meter genau. Fenster, Läden, Fachwerk und Tore sind von Hand nach Fotografien von allen Seiten gezeichnet. Der innere Hof ist kaum fotografiert, seine Fronten sind deshalb geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The castle after its rebuilding from 1905 to 1910.','Die Burg nach dem Wiederaufbau von 1905 bis 1910.']]],
  home:[[-6,14,26],222,10,115],
  sights:[[['Lower castle and gable','Vorburg und Giebel'],[-8,14,14],40,14,85],[['Keep and arched windows','Bergfried und Bogenfenster'],[-24,24,48],232,2,56],[['Gate wall','Torwand'],[14,10,50],165,8,42],[['Terrace','Terrasse'],[2,12,14],115,12,58],[['From above','Von oben'],[-6,8,24],190,55,110]],
  story:[
    ['People used this hill above the Rhine since the Neolithic Age, and it was a graveyard before the castle was built, probably about 1200. The minnesinger Heinrich von Frauenberg owned it until his death in 1305.','Schon in der Jungsteinzeit nutzten Menschen diesen Hügel über dem Rhein, und bevor hier wohl um 1200 die Burg entstand, war er ein Friedhof. Dem Minnesänger Heinrich von Frauenberg gehörte sie bis zu seinem Tod 1305.'],
    ['Habsburg gained the castle in 1314 and held it as a border fortress against the Confederates. The lords of Ramschwag governed it as bailiffs from 1470 to 1746.','1314 kam die Burg an Habsburg, das sie als Grenzfeste gegen die Eidgenossen hielt. Von 1470 bis 1746 verwalteten die Herren von Ramschwag sie als Vögte.'],
    ['It fell into decay after 1748, and its timber and stones were carried off. The architect and sculptor Egon Rheinberger from Vaduz rebuilt it in a romantic spirit from 1905 to 1910.','Nach 1748 verfiel sie, Balken und Steine wurden weggetragen. Der Architekt und Bildhauer Egon Rheinberger aus Vaduz baute sie von 1905 bis 1910 in romantischem Geist wieder auf.'],
    ['The state of Liechtenstein took over the castle in 1979. Concerts, plays and medieval festivals are held on the terrace and in the courts.','1979 übernahm das Land Liechtenstein die Burg. Auf der Terrasse und in den Höfen finden Konzerte, Theater und Mittelalterfeste statt.']],
  sources:[['60plus.li: Burgen in Liechtenstein und ihre Geschichten','https://60plus.li/2024/06/13/burgen-in-liechtenstein-und-ihre-geschichten/'],['Historical Dictionary of Switzerland: Gutenberg','https://hls-dhs-dss.ch/de/articles/019977/2013-12-12/']]
})
