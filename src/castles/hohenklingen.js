import {inValley} from './valley.js'
import town from './towns/hohenklingen.js'
import {builder} from './upper.js'
import {mask,townOf} from './town.js'
import {PLAIN,PLASTER,RUBBLE,SLATE,WOOD,within} from './kit.js'

// Hohenklingen Castle above Stein am Rhein. Outlines and heights after the surface model of swisstopo (half a metre), fronts by hand after photographs.
// Level 0 lies at 593.6 m above the sea, in the inner court.
const STONE='#aba592',WHITE='#c2bba8',TILE='#74695a',RED='#8b2f2b',DARK='#5a4636'
function more(k,ground,p,data){
  const T=builder(k,ground,{stone:STONE,roof:TILE,white:WHITE,trim:'#bdb299',timber:DARK,bar:'#e6e1d4',shutter:[RED,RED]}),{m,R,u:use,item,P,wall,house,stack,annulus,flags,pane,loose,block,F,spot,sides,arc}=T,tile={ink:TILE,kind:SLATE},plain={ink:WHITE,kind:PLASTER},rub={ink:STONE,kind:RUBBLE}
  const win=(f,us,y,w=.75,h=1.2,o)=>us.flatMap(u=>pane(f,u,y,w,h,{ink:'#bdb299',bars:[2,2],...o})),hole=(f,u,y,w,h,back='dark',deep=.7,shape='rect')=>[[f.at(u),y,shape,w,h,deep,back]]
  const roof=(q,under)=>use(tile,()=>{R.up(q);if(under)k.polygon([...q].map(a=>[a[0],a[1]-.12,a[2]]).reverse())}),boards=(f,L,y0,y1,ink,gap=.42)=>loose(ink,WOOD,()=>{for(let u=0;u<=L;u+=gap)block(f,Math.max(0,u-.04),Math.min(L,u+.04),y0,y1,.07,0)})
  data.around.areas=data.around.areas.filter(([t])=>t<3);data.around.trees=data.around.trees.filter(([x,z])=>!within([[-36,-10],[-6,-13],[2,-16],[16,-16],[38,-8],[38,14],[14,14],[-4,10],[-36,6]],x,z))
  item(['Palace','Palas'],['The western end of the castle holds the hall. A high shield wall with battlements guards it against the ridge, from where an attack was easiest.','Am westlichen Ende der Burg liegt der Rittersaal. Eine hohe Schildmauer mit Zinnen schützt ihn zum Bergrücken hin, von wo ein Angriff am leichtesten war.'],()=>{
    const r=[[-9.4,-8.9],[-31.6,-7.4],[-31.4,2.2],[-9.2,1.8]];house(r,[9.4,10.6,10.8,9.4],[[-31.5,-2.5],[-13.6,-2.8],15.4],{own:[1,0,0,1],gables:{1:'cut'},bare:[1],over:.35,...plain,ops:{
      2:f=>[...win(f,[3,8.4,13.6,19],8.4,.8,1.1),...hole(f,5.4,3.4,.35,1.1),...hole(f,2.2,5.2,.35,1),...hole(f,16,4.2,.35,1),...win(f,[11],5,.7,1.1)],0:f=>[...win(f,[5,10,15],7.6,.75,1.2),...hole(f,18,4.6,.35,1),...hole(f,8,3.6,.35,1)],3:f=>[...win(f,[2.6,6.4],6.2,.8,1.3),...hole(f,7.6,.2,1.1,2.1,'door')]}})
    // The shield wall, its battlements under tiles.
    const w=F([-31.4,-8],[-31.4,2.9]),L=w.long;use(plain,()=>k.solid([[-31.4,-8],[-33,-7.8],[-32.6,3],[-31.2,2.9]],-6,14.6));for(let i=0;i<4;i++){const a=.1+i*(L-2.1)/3,q=[w.at(a,0),w.at(a+1.9,0),w.at(a+1.9,-1.4),w.at(a,-1.4)].reverse();use(plain,()=>k.solid(q,14.5,i===3||i===0?16.4:16));roof([spot(w,a-.12,.14,i%3?16:16.4),spot(w,a+2,.14,i%3?16:16.4),spot(w,a+2,-1.5,i%3?16.3:16.7),spot(w,a-.12,-1.5,i%3?16.3:16.7)],true)}
    flags(-32,-6.6,14.6,5.4,['#e3c534','#2c2a26'],80,1.5,1.2);stack(-20,-1.4,0,13.8,16.2,.7,.6)
    // Passage across the small court.
    const g=F([-9.2,1.8],[-4.8,2.6]);wall(g,8.8,win(g,[2.2],6.3,.8,1.2),{...plain,y0:-3});wall(F([-4.8,.2],[-9.2,-.4]),8.6,hole(F([-4.8,.2],[-9.2,-.4]),2.2,.2,1.2,2.2,'door'),{...plain,y0:-1});roof([P([-9.3,2.4],8.7),P([-4.7,3.2],8.7),P([-4.7,-.6],9.9),P([-9.3,-.8],9.9)],true)
    const n=F([-4.8,-10.4],[-9.4,-8.9]);wall(n,8.6,[],{...plain,y0:-4});loose('#7f9196',PLAIN,()=>R.up([P([-9.4,-6.2],9),P([-4.8,-6.2],9),P([-4.8,-10.2],8.6),P([-9.4,-8.8],8.6)]))
  })
  item(['Middle house','Mittelbau'],['Upper storeys of boards painted red sit on the old walls beside the court. The bay on the south side looks down on the Rhine and on Stein.','Obergeschosse aus rot gestrichenen Brettern sitzen beim Hof auf den alten Mauern. Der Erker an der Südseite blickt hinab auf den Rhein und auf Stein.'],()=>{
    const r=[[2.6,-11.2],[-5,-10.6],[-4.9,3.4],[7.6,6.2],[8,-6.6]],f=sides(r),y=[9.6,9,9.2,9.4,9.4];
    f.forEach((e,i)=>{const j=(i+1)%5;wall(e,y[i],i===2?[...win(e,[2.2,5],6.8,.75,1.1),...hole(e,3.4,3.4,.35,1),...hole(e,9.4,2.6,.35,1)]:i===3?[...hole(e,8.6,.2,1.1,2.1,'door'),...hole(e,10.2,.2,1.1,2.1,'door'),...win(e,[6.6],1.2,.7,1)]:i===0?win(e,[2,5.4],6.4,.7,1.1):[],{...plain,y0:-3,top:[[e.long,y[j]],[0,y[i]]]})})
    const A=[-4.4,14.9,-3],B=[2.8,14.7,-3],C=[3.6,11.2,-3];
    use(tile,()=>{R.up([P([-5.3,4],8.9),P([3.2,6],8.9),B,A]);R.up([P([3.2,-11.7],9.5),P([-5.4,-11.1],9),A,B]);R.up([P([-5.4,-11.1],9),P([-5.3,4],8.9),A]);R.up([B,P([2.8,6],9.2),P([2.8,-9],10.6)]);R.up([P([2.7,6.2],11.2),P([8.2,6.9],9.2),P([8.7,-7],9.2),P([2.7,-9.4],11.2)])})
    k.using(plain,()=>{k.polygon([P([-5.1,-10.7],8.9),P([-5,3.5],8.9),[-4.5,14.6,-3]])})
    // Red storey towards the court, and the bay.
    const e=F([8.3,4.9],[8.6,-6.4]);use({ink:RED,kind:PLAIN},()=>T.front(k,e,[[0,3.3],[e.long,3.3],[e.long,9.2],[0,9.2]],win(e,[2.4,5.4,8.6],6.3,.6,.95,{ink:'#6c2320'})));boards(e,e.long,3.3,9.2,'#7a2825');loose(DARK,WOOD,()=>{block(e,0,e.long,3.05,3.35,.08,-.3);for(const u of [.2,4,7.4,9.6,e.long-.2])block(e,u-.12,u+.12,.1,3.1,-.1,-.32);k.beam(spot(e,4,-.2,.2),spot(e,6,-.2,3),.18)})
    const b=[[5.6,4.6],[3.2,4.2],[2.9,6.7],[5.3,7.2]];sides(b).forEach((q,i)=>{wall(q,8.9,win(q,i===2?[.7,1.75]:[1.2],7.2,.55,.95,{ink:'#6c2320'}),{ink:RED,kind:PLAIN,y0:5.4});boards(q,q.long,5.4,8.9,'#7a2825',.35)});use({ink:RED,kind:PLAIN},()=>k.polygon(b.map(q=>P(q,5.4)).reverse()));roof([P([2.7,7.1],8.7),P([5.6,7.6],8.7),P([5.9,4.8],10.1),P([3,4.3],10.1)],true)
    loose(DARK,WOOD,()=>{for(const [x,z] of [[3.1,6.6],[5.1,7]])k.beam([x+.4,3.8,z-2],[x,5.5,z],.2)});stack(-2,-1.4,0,13,16.2,.8,.7);stack(1.2,-5,0,12.6,15.6,.7,.6)
    // Lift of 2007 at the north wall.
    const l=[[7,-14.2],[2.8,-13.8],[2.8,-10.6],[7,-10.6]];sides(l).forEach(q=>wall(q,9.6,[],{...plain,y0:-5}));R.slates(l,9.6,[[5,-12.4,11.4]],{over:.25,ink:'#a9b7bb'})
  })
  item(['Court and wall walk','Hof und Wehrgang'],['The court holds a cistern 4.5 metres deep. It gave the castle its water until 1909. A covered walk of timber runs along the ring wall above it.','Im Hof liegt eine 4,5 Meter tiefe Zisterne. Sie versorgte die Burg bis 1909 mit Wasser. Darüber läuft ein gedeckter hölzerner Wehrgang an der Ringmauer entlang.'],()=>{
    // Ring wall north and east.
    const N=[[34.2,-4.6],[27.4,-10.2],[16.8,-13.2],[7.4,-11.4]],y=[7.1,7.9,9.2,9.9];for(let i=0;i<3;i++){const f=F(N[i],N[i+1]);wall(f,y[i],[...hole(f,f.long*.3,y[i]-3.4,.35,1),...hole(f,f.long*.7,y[i]-3.4,.35,1)],{...(i>1?plain:plain),y0:-6,top:[[f.long,y[i+1]],[0,y[i]]]});const g=F(f.at(f.long,-1.5),f.at(0,-1.5));wall(g,y[i]-.4,[],{...rub,y0:-.6})}
    // Its roof falls inwards at the court and outwards beside the keep.
    roof([P([6.8,-7],8.5),P([14.2,-6.9],8.2),P([16.8,-12.9],10.4),P([8,-11.7],10.2)],true);roof([P([17,-13.6],9),P([27.7,-10.6],7.9),P([27,-8.6],8.8),P([17,-10.8],10.3)].reverse(),true);roof([P([17,-10.8],10.2),P([27,-8.6],8.8),P([27,-7.8],8.5),P([17,-9.4],9.2)].reverse(),true)
    const c=F([14.6,-7.4],[7,-7.6]);loose('#a39d8e',WOOD,()=>{block(c,0,c.long,5.5,7,.04,-.08);for(let u=.1;u<c.long;u+=.24)block(c,u-.02,u+.02,5.45,7.05,.08,0)});loose(DARK,WOOD,()=>{block(c,0,c.long,5.2,5.5,0,-3.6);for(let u=.4;u<c.long;u+=1.75){k.beam(spot(c,u,-.1,5.3),spot(c,u,-.1,8.2),.16);k.beam(spot(c,u,0,5.2),spot(c,u,-1.6,3.4),.16)}});loose(DARK,PLAIN,()=>block(c,0,c.long,7,8.3,-1.9,-2.1))
    const q=F([14.8,-9.2],[7.2,-9.6]);wall(q,8.4,[],{...rub,y0:-.6})
    // South wall of the court with its narrow roof.
    const s=F([7.6,5],[15.2,5.2]);wall(s,8.4,[...hole(s,2.4,.2,1.5,2.6,'dark',1,'round'),...hole(s,5.4,5.4,.35,1)],{...plain,y0:-3});wall(F([15.2,3.2],[7.6,3]),8.4,hole(F([15.2,3.2],[7.6,3]),5.2,.2,1.5,2.6,'dark',1,'round'),{...rub,y0:-.4});roof([P([7.4,5.7],8.4),P([15.4,5.9],8.4),P([15.4,3.6],10),P([7.4,3.4],10)],true);roof([P([15.4,2.2],9.4),P([7.4,1.9],9.4),P([7.4,3.4],10),P([15.4,3.6],10)],true)
    // Cistern.
    loose('#a39a86',RUBBLE,()=>k.quad([8.2,.1,3.2],[15.8,.1,3.2],[16.6,.1,-9.2],[7.4,.1,-9.4]))
    annulus([10.6,-1.8,1.35,-.1],[10.6,-1.8,1.35,.95],{...rub,n:16});annulus([10.6,-1.8,1.35,.95],[10.6,-1.8,.9,.95],{ink:'#c2b9a2',kind:RUBBLE,n:16});loose('#dfe3d8',PLAIN,()=>{for(let i=0;i<14;i++)k.cone(10.6+Math.sin(i*2.4)*.6,-1.8+Math.cos(i*2.4)*.6*(i%3+1)/3,.24,.08,.75,1.1,5)});use({ink:'#5d7a3c',kind:PLAIN},()=>k.lid(arc(10.6,-1.8,.95,360,0,12),.8))
  })
  item(['Keep','Wohnturm'],['The tower measures about ten by ten metres. It replaced a first tower that stood on poor ground, in the middle of the 13th century. Its door lies 8.5 metres above the ground, and the old rooms inside have hardly changed.','Der Turm misst rund zehn mal zehn Meter. Er ersetzte in der Mitte des 13. Jahrhunderts einen ersten Turm, der auf schlechtem Grund stand. Seine Tür liegt 8,5 Meter über dem Boden, und die alten Räume im Inneren sind kaum verändert.'],()=>{
    const r=[[26,-6.6],[16.6,-7.4],[15.8,2.6],[25.2,3.6]];sides(r).forEach((f,i)=>{wall(f,20.4,[...[2,4.8,7.6].flatMap(u=>hole(f,u,17.3,.95,1.9,'dark',1)),...(i===2?[...win(f,[4.8],13.4,.42,1.3,{n:2,kind:'round',bars:[1,2]}),...hole(f,2.2,10,1.1,2,'door',.7,'round'),...hole(f,7,10.4,.35,1)]:i%2?[...hole(f,4.6,13.6,.4,1.2),...hole(f,6.6,9.8,.35,1)]:hole(f,5,13.8,.4,1.2))],{...rub,y0:-1});loose('#bdb5a0',PLAIN,()=>{for(const s of [0,f.long-.8])for(let y=0,n=0;y<20;y+=.95,n++)block(f,s+(s?(n%2?.45:.2):0),s+(s?.8:n%2?.6:.35),y,y+.8,.09)})})
    R.slates(r,20.6,[[20.8,-1.9,26.6]],{over:.75});use(tile,()=>k.polygon(T.grow(r,.7).map(q=>P(q,20.5)).reverse()));R.vane(20.8,26.5,-1.9,1.7)
  })
  item(['South terrace and east house','Südterrasse und Osthaus'],['Guards kept watch here for fires and enemies until 1838. In 1499 the castle became part of the chain of beacons of Zurich. An inn opened in 1865.','Bis 1838 hielten hier Wächter Ausschau nach Feuer und Feinden. 1499 wurde die Burg Teil der Kette der Zürcher Feuerzeichen. 1865 öffnete ein Gasthaus.'],()=>{
    const s=F([15.2,6.4],[26.05,8.2]);wall(s,7.6,[...hole(s,1.6,3.4,.35,1),...hole(s,4.6,2.4,.35,1),...hole(s,7.6,3.2,.35,1),...hole(s,10,1.2,.4,1.1)],{...plain,y0:-6});wall(F([15.2,5],[15.2,6.4]),7.6,[],{...plain,y0:-6})
    roof([P([15,8],8.5),P([27.2,8.9],8.5),P([26.4,3.6],10.3),P([15,2.7],10.3)],true)
    loose('#4c5357',PLAIN,()=>{for(let u=.4;u<11.5;u+=1.8)k.beam(spot(s,u,.7,5.6),spot(s,u,.7,8.4),.08);for(const y of [5.8,6.1,6.4,6.7])block(s,.2,s.long-.1,y,y+.04,.76,.72)});loose(DARK,WOOD,()=>{block(s,.1,s.long,5.45,5.65,.85,0);for(let u=.4;u<11.5;u+=1.8)k.beam(spot(s,u,0,4.4),spot(s,u,.8,5.5),.16)});loose('#4a4038',PLAIN,()=>block(s,.3,s.long-.3,5.7,7.5,.05,0))
    // House against the eastern ring wall.
    const e=F([33.4,7.6],[34.4,-4.6]),L=e.long;wall(e,6.6,[...hole(e,3.6,5.4,.8,.5),...hole(e,6.4,6.6,.8,.5),...hole(e,9.4,5.2,.8,.5),...hole(e,5.4,1.2,.7,1.3),...hole(e,8.6,.4,.4,1)],{...plain,y0:-6,top:[[L,7.1],[L*.52,11],[0,6.4]]});const f=F([26,8.1],[33.4,7.6]);wall(f,6.6,[...hole(f,3.6,3.6,.8,.8),...hole(f,5.6,.6,.4,1),...win(f,[1.6],4,.7,1)],{...plain,y0:-6})
    use(tile,()=>{R.up([P([25.8,8.1],6.6),P([34,8.3],6.5),[34.7,11.4,1],[26,12.2,-.8]]);R.up([P([35,-5],7.1),P([27,-9.9],8),[26,12.2,-.8],[34.7,11.4,1]])});loose(DARK,WOOD,()=>{k.beam([33.9,6.4,8.1],[34.6,11.2,1],.18);k.beam([34.6,11.2,1],[34.9,7,-4.9],.18)});stack(30.6,-3.4,0,9.6,12.6,.8,.7)
  })
  item(['Outer ward and gate','Zwinger und Tor'],['The way up leads along the wall through a narrow yard with a gate at either end. The gate was finished in 1226. Whoever forced the first gate stood below the walls of the castle.','Der Weg hinauf führt an der Mauer entlang durch einen engen Zwinger mit einem Tor an jedem Ende. Das Tor war 1226 vollendet. Wer das erste Tor aufbrach, stand unter den Mauern der Burg.'],()=>{
    const cren=(q,step=2.2,thick=.6)=>{for(let i=1;i<q.length;i++){const f=F(q[i-1],q[i]),L=f.long,n=Math.max(1,Math.round(L/step)),Y=u=>q[i-1][2]+(q[i][2]-q[i-1][2])*u/L;use(plain,()=>k.solid([f.at(0),f.at(L),f.at(L,-thick),f.at(0,-thick)],Math.min(ground(...f.at(0,1)),ground(...f.at(L,1)))-3,Math.min(Y(0),Y(L))-.9));for(let j=0;j<n;j++){const a=L*(j+.2)/n,b=L*(j+.8)/n,y=Y((a+b)/2);use(plain,()=>block(f,a,b,Math.min(Y(0),Y(L))-1,y,0,-thick));roof([spot(f,a-.1,.12,y),spot(f,b+.1,.12,y),spot(f,b+.1,-thick-.12,y+.25),spot(f,a-.1,-thick-.12,y+.25)],true)}}}
    cren([[-2,6.8,1.2],[6,8.2,.6],[14.4,9.6,-.2]]);cren([[17.6,11.6,.2],[24,12.4,-.2],[31.4,12.8,-.2]]);cren([[34.8,10.4,.2],[34.6,7.4,1.6]],1.6)
    // Gates across the yard.
    for(const [a,b,w,y,u] of [[[15.4,9.4],[15.2,6.5],2.2,2.2,1.4],[[17.6,11.7],[17.4,8],2.2,1.2,1.9]]){for(const g of [F(a,b),F([b[0]+.8,b[1]],[a[0]+.8,a[1]])])wall(g,y,hole(g,g.long-(g.n[0]<0?g.long-u:u),-3.4,w-.5,2.9,'open',.4,'round'),{...plain,y0:-7});const g=F(a,b);for(const v of [.4,g.long/2,g.long-.4]){const q=[g.at(v-.38),g.at(v+.38),g.at(v+.38,-.8),g.at(v-.38,-.8)];use(plain,()=>k.solid(q,y-.1,y+.8));}}
    const [x,z]=[33.4,11.4];use(plain,()=>k.solid(arc(x,z,1.9,360,0,18),-8,.6,{openings:[100,150,200].map(b=>[[x+Math.sin(b/57.3)*1.9,z-Math.cos(b/57.3)*1.9],-1.4,'rect',.35,.8,.5,'dark'])}));m.cupola(x,z,[[2.25,.5],[1.2,1.5],[.03,2.6]],{n:18,ink:TILE,kind:SLATE})
    for(const [a,b,t,c] of [[9.4,1,20,'#6b4a3a'],[12.6,-4,210,'#46607a'],[23,10.4,90,'#7a6a42'],[29,10,260,'#5a5f70']])p.person(a,b,t,{coat:c});for(const [a,b,s] of [[37.6,-7.6,1.75],[29,-14.4,1.6],[39.6,5,1.3],[-35.6,-7,1.2],[-20,8,.9],[-8,9,.8],[3,13,.8],[-29,9,.9],[-14,-14,1],[8,-19,1.1]])p.tree(a,b,s)
    // The woods around the hill, tree by tree up to where the valley draws them.
    const wood=mask(townOf(town).woods,4).inside,q=v=>{const s=Math.sin(v)*43758.5453;return s-Math.floor(s)};for(let i=-17;i<17;i++)for(let j=-17;j<17;j++){const x=(i+q(i*12.99+j*78.23)*.9)*14.6,z=(j+q(i*39.35+j*11.14)*.9)*14.6;if(Math.max(Math.abs(x),Math.abs(z))<248&&wood(x,z)&&!within([[-46,-15],[-6,-19],[18,-20],[42,-12],[48,14],[30,26],[-4,26],[-44,18]],x,z)&&!(x>-12&&x<26&&z>0&&z<44))p.tree(x,z,1.15+q(i*7+j*3.3)*.8)}
  })
}
export const castle=inValley(town,{river:-198,vines:950},{
  id:'hohenklingen',name:['Hohenklingen Castle','Burg Hohenklingen'],place:['Stein am Rhein, Switzerland','Stein am Rhein, Schweiz'],spot:[8.85807,47.66684],zero:593.6,survey:60,office:'ch',themes:[['A',['Switzerland','Schweiz']],['7',['Holy Roman Empire','Heiliges Römisches Reich']]],
  look:{wall:[WHITE,PLASTER],trim:'#bdb299',roof:[TILE,SLATE],finial:0,loose:true},
  clear:(x,z)=>within([[-40,-12],[-6,-15],[2,-18],[18,-17],[40,-10],[42,14],[14,16],[-4,12],[-40,8]],x,z),
  mini:{view:[[2,3,-1],205,22,120],foot:-20},table:[1,-1,42,200],
  more(k,ground,p,data){more(k,ground,p,data)},
  about:['Outlines and heights of walls and roofs were read from the surface model and aerial pictures of swisstopo, to about half a metre. Windows, timber and gates are drawn by hand after photographs and an old ground plan. The north side is hardly to be seen in photographs, so its windows are estimated. The rooms are not shown.','Umrisse und Höhen von Mauern und Dächern sind aus dem Oberflächenmodell und den Luftbildern von swisstopo gelesen, auf etwa einen halben Meter genau. Fenster, Holzwerk und Tore sind von Hand nach Fotografien und einem alten Grundriss gezeichnet. Die Nordseite ist auf Fotografien kaum zu sehen, ihre Fenster sind geschätzt. Die Räume sind nicht gezeigt.'],
  stages:[[2025,['Today','Heute'],['The castle after its restoration of 2005 to 2007.','Die Burg nach der Restaurierung von 2005 bis 2007.']]],
  home:[[2,4,-1],205,14,120],
  sights:[[['Court with the cistern','Hof mit der Zisterne'],[10.5,2,-3],196,64,34],[['Keep from the south-east','Wohnturm von Südosten'],[22,8,2],140,8,62],[['Shield wall','Schildmauer'],[-26,8,-2],245,10,50],[['Down to Stein and the Rhine','Hinab nach Stein und zum Rhein'],[4,0,30],350,26,150],[['From above','Von oben'],[2,4,-2],190,60,85]],
  story:[
    ['A first castle of timber and earth probably goes back to the dukes of Zähringen. When their line died out in 1218, Emperor Frederick II gave the protection of the abbey in Stein to the lords of Klingen. They began a castle of stone in the spring of 1219.','Eine erste Burg aus Holz und Erde geht wohl auf die Herzöge von Zähringen zurück. Als ihr Geschlecht 1218 ausstarb, gab Kaiser Friedrich II. die Vogtei über das Kloster in Stein den Herren von Klingen. Im Frühjahr 1219 begannen sie mit einer Burg aus Stein.'],
    ['One branch of the family has called itself Hohenklingen since 1327. It ran out of money and sold its shares, and around 1445 it died out. In 1457 the town of Stein am Rhein bought castle and lordship for 24,500 guilders.','Ein Zweig der Familie nannte sich seit 1327 von Hohenklingen. Ihm ging das Geld aus, er verkaufte seine Anteile, und um 1445 starb er aus. 1457 kaufte die Stadt Stein am Rhein Burg und Herrschaft für 24.500 Gulden.'],
    ['For centuries a watchman lived up here. In 1784 Zurich occupied town and castle with 800 soldiers. The castle was never destroyed, and it was restored from 1895 to 1897 and again from 2005 to 2007.','Jahrhundertelang wohnte hier oben ein Wächter. 1784 besetzte Zürich Stadt und Burg mit 800 Soldaten. Die Burg wurde von 1895 bis 1897 und noch einmal von 2005 bis 2007 restauriert.']],
  sources:[['Burgenwelt: Hohenklingen','https://www.burgenwelt.org/schweiz/hohenklingen/object.php']]
})
